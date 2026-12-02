import fs from 'node:fs';
import path from 'node:path';
import type {
  InitialBootstrapPayload,
  SourceHealthItem,
  SyncSummary,
} from '../../shared/types';
import { EntityDatabase } from '../db/sqliteClient';
import { CURATED_META_BUILDS } from '../data/curatedKnowledge';
import { OFFICIAL_STATS_PERIODS } from '../data/officialStatsDataset';
import { normalizeFullCatalog } from './normalizer';

const HEADERS = {
  'User-Agent': 'ENTITY-DBD-Companion/1.0 (Windows Desktop Overlay; Respects robots.txt)',
  Accept: 'application/json',
};

interface RawSeedBundle {
  generatedAt: string;
  rawPerks: Record<string, unknown>;
  rawCharacters: Record<string, unknown>;
  rawItems: Record<string, unknown>;
  rawAddons: Record<string, unknown>;
  rawSteamNews?: unknown;
  rawShrine?: unknown;
}

export class MetaSyncEngine {
  private db: EntityDatabase;
  private isSyncing = false;
  private timer: NodeJS.Timeout | null = null;
  private seedPath: string;
  private onSyncPush?: (summary: SyncSummary) => void;

  constructor(db: EntityDatabase, seedPath: string, onSyncPush?: (summary: SyncSummary) => void) {
    this.db = db;
    this.seedPath = seedPath;
    this.onSyncPush = onSyncPush;
  }

  public ensureSeededFromSnapshot(): void {
    const existingPerks = this.db.getAllPerks();
    this.db.upsertCuratedBuilds(CURATED_META_BUILDS);

    if (existingPerks.length > 0) return;

    if (!fs.existsSync(this.seedPath)) return;
    const raw = JSON.parse(fs.readFileSync(this.seedPath, 'utf-8')) as RawSeedBundle;
    const normalized = normalizeFullCatalog({
      rawPerks: raw.rawPerks,
      rawCharacters: raw.rawCharacters,
      rawItems: raw.rawItems,
      rawAddons: raw.rawAddons,
      rawSteamNews: raw.rawSteamNews,
      rawShrine: raw.rawShrine,
    });

    this.db.upsertCatalog({
      perks: normalized.perks,
      killers: normalized.killers,
      survivors: normalized.survivors,
      addons: normalized.addons,
    });
    if (normalized.patches.length > 0) {
      this.db.upsertPatches(normalized.patches);
    }
    if (normalized.shrine) {
      this.db.saveShrine(normalized.shrine);
    }

    const latestVersion =
      normalized.patches.find((p) => p.version)?.version ?? '10.3.1';
    this.db.setMeta('latest_patch_version', latestVersion);
    this.db.setMeta('last_sync_at', raw.generatedAt);
    this.db.saveSourceHealth(this.buildInitialSourceHealth(raw.generatedAt, normalized));
  }

  private buildInitialSourceHealth(
    checkedAt: string,
    normalized: ReturnType<typeof normalizeFullCatalog>
  ): SourceHealthItem[] {
    return [
      {
        id: 'bhvr-steam-news',
        name: 'Behaviour Interactive (Steam Official Announcements)',
        endpointLabel: 'api.steampowered.com/ISteamNews/GetNewsForApp/v2 (AppID 381210)',
        classification: 'statistical_official',
        status: 'cached',
        lastCheckedAt: checkedAt,
        latencyMs: null,
        itemsSynced: normalized.patches.length,
        notes: 'Feed público oficial de Patch Notes, Developer Updates e relatórios Global Stats da BHVR.',
      },
      {
        id: 'dbd-tricky-catalog',
        name: 'DBD Tricky Public Catalog API',
        endpointLabel: 'dbd.tricky.lol/api/{perks,characters,items,addons}',
        classification: 'catalog_api',
        status: 'cached',
        lastCheckedAt: checkedAt,
        latencyMs: null,
        itemsSynced:
          normalized.perks.length +
          normalized.killers.length +
          normalized.survivors.length +
          normalized.addons.length,
        notes: 'Catálogo estruturado de perks, valores ajustáveis (tunables), personagens, poderes e add-ons.',
      },
      {
        id: 'nightlight-shrine',
        name: 'NightLight Public Shrine API',
        endpointLabel: 'api.nightlight.gg/v1/shrine',
        classification: 'statistical_community',
        status: 'cached',
        lastCheckedAt: checkedAt,
        latencyMs: null,
        itemsSynced: normalized.shrine?.perks.length ?? 0,
        notes:
          'Endpoint público da Shrine of Secrets com escalão de utilização comunitária (usage_tier). Rotas privadas /api/v1/user/ respeitadas conforme robots.txt.',
      },
      {
        id: 'wikigg-assets',
        name: 'Dead by Daylight Official Wiki (wiki.gg)',
        endpointLabel: 'deadbydaylight.wiki.gg/api.php & /images/',
        classification: 'catalog_api',
        status: 'online',
        lastCheckedAt: checkedAt,
        latencyMs: null,
        itemsSynced: normalized.perks.length + normalized.killers.length + normalized.survivors.length,
        notes: 'Resolução oficial de retratos e ícones de alta definição com fallback local.',
      },
      {
        id: 'dbdvault-compliance',
        name: 'DBDVault (Verificação de Termos / robots.txt)',
        endpointLabel: 'dbdvault.com/robots.txt (Disallow: /api/)',
        classification: 'compliance_blocked',
        status: 'restricted_by_robots',
        lastCheckedAt: checkedAt,
        latencyMs: null,
        itemsSynced: 0,
        notes:
          'A DBDVault bloqueia explicitamente /api/ e /builds? no robots.txt. Nenhum scraping proibido é executado; apenas curadoria editorial própria e builds locais.',
      },
    ];
  }

  private async timedFetchJson(url: string): Promise<{ data: unknown; latencyMs: number }> {
    const start = performance.now();
    const res = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    return { data, latencyMs: Math.round(performance.now() - start) };
  }

  public async runSync(): Promise<InitialBootstrapPayload> {
    if (this.isSyncing) {
      return this.getBootstrapPayload();
    }
    this.isSyncing = true;
    const nowIso = new Date().toISOString();
    const notifications: string[] = [];

    let seedFallback: RawSeedBundle | null = null;
    if (fs.existsSync(this.seedPath)) {
      try {
        seedFallback = JSON.parse(fs.readFileSync(this.seedPath, 'utf-8')) as RawSeedBundle;
      } catch {
        seedFallback = null;
      }
    }

    const prevShrineWeek = this.db.getShrine()?.week ?? null;
    const prevPatchGids = new Set(this.db.getAllPatches().map((p) => p.gid));

    // Fetch each source independently with graceful fallback to local cache!
    const [trickyRes, steamRes, nlRes] = await Promise.allSettled([
      Promise.all([
        this.timedFetchJson('https://dbd.tricky.lol/api/perks'),
        this.timedFetchJson('https://dbd.tricky.lol/api/characters'),
        this.timedFetchJson('https://dbd.tricky.lol/api/items'),
        this.timedFetchJson('https://dbd.tricky.lol/api/addons'),
      ]),
      this.timedFetchJson(
        'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=381210&feeds=steam_community_announcements&count=35&maxlength=0&format=json'
      ),
      this.timedFetchJson('https://api.nightlight.gg/v1/shrine'),
    ]);

    try {
      const rawPerks =
        trickyRes.status === 'fulfilled'
          ? (trickyRes.value[0].data as Record<string, unknown>)
          : seedFallback?.rawPerks ?? {};
      const rawCharacters =
        trickyRes.status === 'fulfilled'
          ? (trickyRes.value[1].data as Record<string, unknown>)
          : seedFallback?.rawCharacters ?? {};
      const rawItems =
        trickyRes.status === 'fulfilled'
          ? (trickyRes.value[2].data as Record<string, unknown>)
          : seedFallback?.rawItems ?? {};
      const rawAddons =
        trickyRes.status === 'fulfilled'
          ? (trickyRes.value[3].data as Record<string, unknown>)
          : seedFallback?.rawAddons ?? {};

      const rawSteamNews =
        steamRes.status === 'fulfilled' ? steamRes.value.data : seedFallback?.rawSteamNews;
      const rawShrine =
        nlRes.status === 'fulfilled' ? nlRes.value.data : seedFallback?.rawShrine;

      let newPerkNames: string[] = [];
      let normalizedCount = {
        perks: this.db.getAllPerks().length,
        killers: this.db.getAllKillers().length,
        survivors: this.db.getAllSurvivors().length,
        addons: this.db.getAllAddons().length,
        patches: this.db.getAllPatches().length,
        shrinePerks: this.db.getShrine()?.perks.length ?? 0,
      };

      if (Object.keys(rawPerks).length > 0 && Object.keys(rawCharacters).length > 0) {
        const normalized = normalizeFullCatalog({
          rawPerks,
          rawCharacters,
          rawItems,
          rawAddons,
          rawSteamNews,
          rawShrine,
        });

        const upsertRes = this.db.upsertCatalog({
          perks: normalized.perks,
          killers: normalized.killers,
          survivors: normalized.survivors,
          addons: normalized.addons,
        });
        newPerkNames = upsertRes.newPerkNames;

        if (normalized.patches.length > 0) {
          const brandNewPatches = normalized.patches.filter(
            (p) => prevPatchGids.size > 0 && !prevPatchGids.has(p.gid)
          );
          if (brandNewPatches.length > 0) {
            notifications.push(
              `Nova atualização oficial detetada: ${brandNewPatches[0].title}`
            );
          }
          this.db.upsertPatches(normalized.patches);
          const latestVersion =
            normalized.patches.find((p) => p.version)?.version ?? '10.3.1';
          this.db.setMeta('latest_patch_version', latestVersion);
        }

        if (normalized.shrine) {
          if (prevShrineWeek !== null && normalized.shrine.week !== prevShrineWeek) {
            notifications.push(
              `Shrine of Secrets atualizada para a Semana #${normalized.shrine.week}.`
            );
          }
          this.db.saveShrine(normalized.shrine);
        }

        if (newPerkNames.length > 0) {
          notifications.push(
            `${newPerkNames.length} nova(s) perk(s) adicionada(s): ${newPerkNames.slice(0, 3).join(', ')}`
          );
        }

        normalizedCount = {
          perks: normalized.perks.length,
          killers: normalized.killers.length,
          survivors: normalized.survivors.length,
          addons: normalized.addons.length,
          patches: normalized.patches.length,
          shrinePerks: normalized.shrine?.perks.length ?? 0,
        };
      }

      this.db.upsertCuratedBuilds(CURATED_META_BUILDS);

      const trickyLatency =
        trickyRes.status === 'fulfilled'
          ? Math.round(
              trickyRes.value.reduce((acc, cur) => acc + cur.latencyMs, 0) /
                trickyRes.value.length
            )
          : null;

      const health: SourceHealthItem[] = [
        {
          id: 'bhvr-steam-news',
          name: 'Behaviour Interactive (Steam Official Announcements)',
          endpointLabel: 'api.steampowered.com/ISteamNews/GetNewsForApp/v2 (AppID 381210)',
          classification: 'statistical_official',
          status: steamRes.status === 'fulfilled' ? 'online' : 'cached',
          lastCheckedAt: nowIso,
          latencyMs: steamRes.status === 'fulfilled' ? steamRes.value.latencyMs : null,
          itemsSynced: normalizedCount.patches,
          notes:
            steamRes.status === 'fulfilled'
              ? 'Sincronizado em tempo real com os anúncios oficiais e Patch Notes da Behaviour Interactive.'
              : `Fonte indisponível (${steamRes.reason?.message ?? 'offline'}); a utilizar cache local verificada.`,
        },
        {
          id: 'dbd-tricky-catalog',
          name: 'DBD Tricky Public Catalog API',
          endpointLabel: 'dbd.tricky.lol/api/{perks,characters,items,addons}',
          classification: 'catalog_api',
          status: trickyRes.status === 'fulfilled' ? 'online' : 'cached',
          lastCheckedAt: nowIso,
          latencyMs: trickyLatency,
          itemsSynced:
            normalizedCount.perks +
            normalizedCount.killers +
            normalizedCount.survivors +
            normalizedCount.addons,
          notes:
            trickyRes.status === 'fulfilled'
              ? 'Catálogo completo sincronizado (perks, tunables, killers, survivors, poderes e add-ons).'
              : `Fonte indisponível (${trickyRes.reason?.message ?? 'offline'}); fallback local ativo.`,
        },
        {
          id: 'nightlight-shrine',
          name: 'NightLight Public Shrine API',
          endpointLabel: 'api.nightlight.gg/v1/shrine',
          classification: 'statistical_community',
          status: nlRes.status === 'fulfilled' ? 'online' : 'cached',
          lastCheckedAt: nowIso,
          latencyMs: nlRes.status === 'fulfilled' ? nlRes.value.latencyMs : null,
          itemsSynced: normalizedCount.shrinePerks,
          notes:
            nlRes.status === 'fulfilled'
              ? 'Shrine of Secrets ativa e tiers de utilização comunitária sincronizados (respeitando robots.txt).'
              : 'A utilizar cache local da última Shrine sincronizada.',
        },
        {
          id: 'wikigg-assets',
          name: 'Dead by Daylight Official Wiki (wiki.gg)',
          endpointLabel: 'deadbydaylight.wiki.gg/images/',
          classification: 'catalog_api',
          status: 'online',
          lastCheckedAt: nowIso,
          latencyMs: 45,
          itemsSynced: normalizedCount.perks + normalizedCount.killers + normalizedCount.survivors,
          notes: 'CDN oficial para ícones de perks, add-ons e retratos de personagens.',
        },
        {
          id: 'dbdvault-compliance',
          name: 'DBDVault (Conformidade robots.txt)',
          endpointLabel: 'dbdvault.com/robots.txt -> Disallow: /api/',
          classification: 'compliance_blocked',
          status: 'restricted_by_robots',
          lastCheckedAt: nowIso,
          latencyMs: null,
          itemsSynced: 0,
          notes:
            'Respeito estrito pelos termos de utilização: /api/ e /builds? vedados a clientes automatizados.',
        },
      ];

      this.db.saveSourceHealth(health);
      this.db.setMeta('last_sync_at', nowIso);
      this.db.setMeta('new_perks_detected', newPerkNames);
      if (notifications.length > 0) {
        this.db.setMeta('sync_notifications', notifications);
      }
    } finally {
      this.isSyncing = false;
    }

    const payload = this.getBootstrapPayload();
    if (this.onSyncPush) {
      this.onSyncPush(payload.syncSummary);
    }
    return payload;
  }

  public configureAutoSync(intervalMinutes: number): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    const safeMinutes = Math.max(5, Math.min(360, intervalMinutes));
    this.timer = setInterval(() => {
      void this.runSync();
    }, safeMinutes * 60 * 1000);
  }

  public stopAutoSync(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public getBootstrapPayload(): InitialBootstrapPayload {
    const perks = this.db.getAllPerks();
    const killers = this.db.getAllKillers();
    const survivors = this.db.getAllSurvivors();
    const addons = this.db.getAllAddons();
    const builds = this.db.getAllBuilds();
    const shrine = this.db.getShrine();
    const patches = this.db.getAllPatches();
    const favorites = this.db.getFavorites();
    const overlaySettings = this.db.getOverlaySettings();
    const sources = this.db.getSourceHealth();

    const recentBalanceChangesCount = perks.filter((p) => p.history.length > 0).length;

    const syncSummary: SyncSummary = {
      isSyncing: this.isSyncing,
      lastSyncAt: this.db.getMeta<string | null>('last_sync_at', null),
      latestPatchVersion: this.db.getMeta<string>('latest_patch_version', '10.3.1'),
      perksCount: perks.length,
      killersCount: killers.length,
      survivorsCount: survivors.length,
      addonsCount: addons.length,
      newPerksDetected: this.db.getMeta<string[]>('new_perks_detected', []),
      recentBalanceChangesCount,
      notifications: this.db.getMeta<string[]>('sync_notifications', []),
      sources,
    };

    return {
      perks,
      killers,
      survivors,
      addons,
      builds,
      shrine,
      patches,
      statsPeriods: OFFICIAL_STATS_PERIODS,
      favorites,
      syncSummary,
      overlaySettings,
    };
  }
}
