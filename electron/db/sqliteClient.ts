import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AddonRecord,
  FavoriteRecord,
  GlobalSearchResult,
  KillerRecord,
  MetaBuild,
  OverlaySettings,
  PatchNoteRecord,
  PerkRecord,
  ShrineState,
  SourceHealthItem,
  SurvivorRecord,
} from '../../shared/types';

export const DEFAULT_OVERLAY_SETTINGS: OverlaySettings = {
  alwaysOnTop: true,
  compactMode: false,
  lockedPosition: false,
  clickThroughWhenLocked: false,
  opacity: 0.96,
  toggleShortcut: 'Alt+E',
  compactShortcut: 'Alt+C',
  lockShortcut: 'Alt+L',
  autoSyncIntervalMinutes: 30,
  activeHudBuildId: 'surv-meta-lithe-windows',
  activeHudKillerId: 'The_Ghoul',
};

export class EntityDatabase {
  private db: DatabaseSync;
  public readonly dbPath: string;

  constructor(storageDir: string) {
    fs.mkdirSync(storageDir, { recursive: true });
    this.dbPath = path.join(storageDir, 'entity-companion.sqlite');
    this.db = new DatabaseSync(this.dbPath);
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS kv_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS perks (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        character_name TEXT NOT NULL,
        meta_tier TEXT NOT NULL,
        payload TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_perks_role ON perks(role);
      CREATE INDEX IF NOT EXISTS idx_perks_name ON perks(name);

      CREATE TABLE IF NOT EXISTS killers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        payload TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS survivors (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        payload TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS addons (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        power_item_id TEXT,
        rarity TEXT NOT NULL,
        payload TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_addons_power ON addons(power_item_id);

      CREATE TABLE IF NOT EXISTS builds (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        is_user_created INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL,
        payload TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS patches (
        gid TEXT PRIMARY KEY,
        published_at TEXT NOT NULL,
        payload TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS favorites (
        id TEXT PRIMARY KEY,
        item_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        note TEXT
      );

      CREATE TABLE IF NOT EXISTS source_health (
        id TEXT PRIMARY KEY,
        payload TEXT NOT NULL
      );
    `);
  }

  public getMeta<T>(key: string, fallback: T): T {
    const row = this.db.prepare('SELECT value FROM kv_meta WHERE key = ?').get(key) as
      | { value: string }
      | undefined;
    if (!row) return fallback;
    try {
      return JSON.parse(row.value) as T;
    } catch {
      return fallback;
    }
  }

  public setMeta(key: string, value: unknown): void {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO kv_meta (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      )
      .run(key, JSON.stringify(value), now);
  }

  public getOverlaySettings(): OverlaySettings {
    return {
      ...DEFAULT_OVERLAY_SETTINGS,
      ...this.getMeta<Partial<OverlaySettings>>('overlay_settings', {}),
    };
  }

  public saveOverlaySettings(patch: Partial<OverlaySettings>): OverlaySettings {
    const merged: OverlaySettings = {
      ...this.getOverlaySettings(),
      ...patch,
    };
    this.setMeta('overlay_settings', merged);
    return merged;
  }

  public upsertCatalog(data: {
    perks: PerkRecord[];
    killers: KillerRecord[];
    survivors: SurvivorRecord[];
    addons: AddonRecord[];
  }): { newPerkNames: string[] } {
    const existingIds = new Set(
      (this.db.prepare('SELECT id FROM perks').all() as Array<{ id: string }>).map((r) => r.id)
    );
    const hadExistingCatalog = existingIds.size > 0;
    const newPerkNames: string[] = [];

    this.db.exec('BEGIN');
    try {
      const stmtPerk = this.db.prepare(
        `INSERT INTO perks (id, name, role, character_name, meta_tier, payload)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           role = excluded.role,
           character_name = excluded.character_name,
           meta_tier = excluded.meta_tier,
           payload = excluded.payload`
      );
      for (const perk of data.perks) {
        if (hadExistingCatalog && !existingIds.has(perk.id)) {
          newPerkNames.push(perk.name);
        }
        stmtPerk.run(
          perk.id,
          perk.name,
          perk.role,
          perk.characterName,
          perk.metaTier,
          JSON.stringify(perk)
        );
      }

      const stmtKiller = this.db.prepare(
        `INSERT INTO killers (id, name, difficulty, payload)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           difficulty = excluded.difficulty,
           payload = excluded.payload`
      );
      for (const k of data.killers) {
        stmtKiller.run(k.id, k.name, k.difficulty, JSON.stringify(k));
      }

      const stmtSurv = this.db.prepare(
        `INSERT INTO survivors (id, name, payload)
         VALUES (?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           payload = excluded.payload`
      );
      for (const s of data.survivors) {
        stmtSurv.run(s.id, s.name, JSON.stringify(s));
      }

      const stmtAddon = this.db.prepare(
        `INSERT INTO addons (id, name, role, power_item_id, rarity, payload)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           role = excluded.role,
           power_item_id = excluded.power_item_id,
           rarity = excluded.rarity,
           payload = excluded.payload`
      );
      for (const a of data.addons) {
        stmtAddon.run(
          a.id,
          a.name,
          a.role,
          a.powerItemId ?? null,
          a.rarity,
          JSON.stringify(a)
        );
      }

      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }

    return { newPerkNames };
  }

  public upsertCuratedBuilds(builds: MetaBuild[]): void {
    this.db.exec('BEGIN');
    try {
      const stmt = this.db.prepare(
        `INSERT INTO builds (id, name, role, is_user_created, updated_at, payload)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           role = excluded.role,
           updated_at = excluded.updated_at,
           payload = excluded.payload
         WHERE builds.is_user_created = 0`
      );
      for (const b of builds) {
        stmt.run(b.id, b.name, b.role, b.isUserCreated ? 1 : 0, b.updatedAt, JSON.stringify(b));
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public saveCustomBuild(input: Omit<MetaBuild, 'id' | 'updatedAt' | 'isUserCreated'>): MetaBuild {
    const now = new Date().toISOString();
    const id = `user-build-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const full: MetaBuild = {
      ...input,
      id,
      updatedAt: now,
      isUserCreated: true,
    };
    this.db
      .prepare(
        `INSERT INTO builds (id, name, role, is_user_created, updated_at, payload)
         VALUES (?, ?, ?, 1, ?, ?)`
      )
      .run(full.id, full.name, full.role, full.updatedAt, JSON.stringify(full));

    // Automatically favorite user-created builds for fast overlay access
    const favId = `build:${full.id}`;
    this.db
      .prepare(
        `INSERT OR IGNORE INTO favorites (id, item_type, target_id, created_at)
         VALUES (?, 'build', ?, ?)`
      )
      .run(favId, full.id, now);

    return full;
  }

  public deleteCustomBuild(buildId: string): boolean {
    const res = this.db
      .prepare('DELETE FROM builds WHERE id = ? AND is_user_created = 1')
      .run(buildId);
    this.db.prepare("DELETE FROM favorites WHERE item_type = 'build' AND target_id = ?").run(buildId);
    return Number(res.changes) > 0;
  }

  public upsertPatches(patches: PatchNoteRecord[]): void {
    this.db.exec('BEGIN');
    try {
      const stmt = this.db.prepare(
        `INSERT INTO patches (gid, published_at, payload)
         VALUES (?, ?, ?)
         ON CONFLICT(gid) DO UPDATE SET published_at = excluded.published_at, payload = excluded.payload`
      );
      for (const p of patches) {
        stmt.run(p.gid, p.publishedAt, JSON.stringify(p));
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public saveShrine(shrine: ShrineState): void {
    this.setMeta('shrine_state', shrine);
  }

  public getShrine(): ShrineState | null {
    return this.getMeta<ShrineState | null>('shrine_state', null);
  }

  public saveSourceHealth(items: SourceHealthItem[]): void {
    this.db.exec('BEGIN');
    try {
      const stmt = this.db.prepare(
        `INSERT INTO source_health (id, payload)
         VALUES (?, ?)
         ON CONFLICT(id) DO UPDATE SET payload = excluded.payload`
      );
      for (const item of items) {
        stmt.run(item.id, JSON.stringify(item));
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public getSourceHealth(): SourceHealthItem[] {
    const rows = this.db.prepare('SELECT payload FROM source_health').all() as Array<{
      payload: string;
    }>;
    return rows.map((r) => JSON.parse(r.payload) as SourceHealthItem);
  }

  public getAllPerks(): PerkRecord[] {
    const rows = this.db
      .prepare('SELECT payload FROM perks ORDER BY name ASC')
      .all() as Array<{ payload: string }>;
    return rows.map((r) => JSON.parse(r.payload) as PerkRecord);
  }

  public getAllKillers(): KillerRecord[] {
    const rows = this.db
      .prepare('SELECT payload FROM killers ORDER BY name ASC')
      .all() as Array<{ payload: string }>;
    return rows.map((r) => JSON.parse(r.payload) as KillerRecord);
  }

  public getAllSurvivors(): SurvivorRecord[] {
    const rows = this.db
      .prepare('SELECT payload FROM survivors ORDER BY name ASC')
      .all() as Array<{ payload: string }>;
    return rows.map((r) => JSON.parse(r.payload) as SurvivorRecord);
  }

  public getAllAddons(): AddonRecord[] {
    const rows = this.db
      .prepare('SELECT payload FROM addons ORDER BY name ASC')
      .all() as Array<{ payload: string }>;
    return rows.map((r) => JSON.parse(r.payload) as AddonRecord);
  }

  public getAllBuilds(): MetaBuild[] {
    const rows = this.db
      .prepare('SELECT payload FROM builds ORDER BY is_user_created DESC, updated_at DESC')
      .all() as Array<{ payload: string }>;
    return rows.map((r) => JSON.parse(r.payload) as MetaBuild);
  }

  public getAllPatches(): PatchNoteRecord[] {
    const rows = this.db
      .prepare('SELECT payload FROM patches ORDER BY published_at DESC LIMIT 30')
      .all() as Array<{ payload: string }>;
    return rows.map((r) => JSON.parse(r.payload) as PatchNoteRecord);
  }

  public getFavorites(): FavoriteRecord[] {
    const rows = this.db
      .prepare(
        'SELECT id, item_type, target_id, created_at, note FROM favorites ORDER BY created_at DESC'
      )
      .all() as Array<{
      id: string;
      item_type: FavoriteRecord['itemType'];
      target_id: string;
      created_at: string;
      note: string | null;
    }>;
    return rows.map((r) => ({
      id: r.id,
      itemType: r.item_type,
      targetId: r.target_id,
      createdAt: r.created_at,
      note: r.note ?? undefined,
    }));
  }

  public toggleFavorite(itemType: FavoriteRecord['itemType'], targetId: string): FavoriteRecord[] {
    const id = `${itemType}:${targetId}`;
    const existing = this.db.prepare('SELECT id FROM favorites WHERE id = ?').get(id);
    if (existing) {
      this.db.prepare('DELETE FROM favorites WHERE id = ?').run(id);
    } else {
      this.db
        .prepare(
          'INSERT INTO favorites (id, item_type, target_id, created_at) VALUES (?, ?, ?, ?)'
        )
        .run(id, itemType, targetId, new Date().toISOString());
    }
    return this.getFavorites();
  }

  public globalSearch(rawQuery: string): GlobalSearchResult {
    const q = rawQuery.trim().toLowerCase();
    if (!q) {
      return { perks: [], killers: [], survivors: [], builds: [], addons: [] };
    }

    const perks = this.getAllPerks()
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.characterName.toLowerCase().includes(q) ||
          p.descriptionText.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 12);

    const killers = this.getAllKillers()
      .filter(
        (k) =>
          k.name.toLowerCase().includes(q) ||
          k.powerName.toLowerCase().includes(q) ||
          k.playstyleTags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 8);

    const survivors = this.getAllSurvivors()
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) || s.roleArchetype.toLowerCase().includes(q)
      )
      .slice(0, 8);

    const builds = this.getAllBuilds()
      .filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.playstyle.toLowerCase().includes(q) ||
          b.categories.some((c) => c.toLowerCase().includes(q))
      )
      .slice(0, 8);

    const addons = this.getAllAddons()
      .filter(
        (a) =>
          a.name.toLowerCase().includes(q) || a.descriptionText.toLowerCase().includes(q)
      )
      .slice(0, 8);

    return { perks, killers, survivors, builds, addons };
  }

  public close(): void {
    this.db.close();
  }
}
