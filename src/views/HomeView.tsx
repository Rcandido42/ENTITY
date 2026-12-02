import React from 'react';
import {
  ArrowUpRight,
  ArrowsInSimple,
  BookmarkSimple,
  ChartBarHorizontal,
  Diamond,
  Flask,
  Skull,
  Stack,
} from '@phosphor-icons/react';
import type {
  AppRoute,
  MetaBuild,
  OfficialStatsPeriod,
  OverlaySettings,
  PatchNoteRecord,
  PerkRecord,
  ShrineState,
  SyncSummary,
} from '@shared/types';
import { PerkDiamond } from '../components/ui/PerkDiamond';
import { ProvenanceBadge } from '../components/ui/ProvenanceBadge';

interface HomeViewProps {
  perks: PerkRecord[];
  builds: MetaBuild[];
  shrine: ShrineState | null;
  patches: PatchNoteRecord[];
  statsPeriods: OfficialStatsPeriod[];
  syncSummary: SyncSummary;
  overlay: OverlaySettings;
  onNavigate: (route: AppRoute, entityId?: string) => void;
  onPinHudBuild: (buildId: string) => void;
  onOpenExternal: (url: string) => void;
}

export function HomeView({
  perks,
  builds,
  shrine,
  patches,
  statsPeriods,
  syncSummary,
  overlay,
  onNavigate,
  onPinHudBuild,
  onOpenExternal,
}: HomeViewProps) {
  const perkMap = new Map(perks.map((p) => [p.id, p]));
  const featuredBuilds = builds.slice(0, 4);
  const topOfficialPerks = perks.filter((p) => p.bhvrRegionalTopPick.length > 0 || p.metaTier === 'S').slice(0, 6);
  const latestPeriod = statsPeriods[0];

  return (
    <div className="h-full overflow-y-auto">
      {/* Top Status Strip + Direct Navigation Shortcuts */}
      <section className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-rail)]/60 px-6 py-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Estado Operacional do Meta
            </h1>
            <ProvenanceBadge classification="statistical_official" label={`PATCH ${syncSummary.latestPatchVersion}`} />
          </div>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {syncSummary.perksCount} perks, {syncSummary.killersCount} killers e {syncSummary.survivorsCount} survivors sincronizados na base SQLite local.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('builds')}
            className="pressable inline-flex h-8 items-center gap-1.5 rounded border border-[var(--border-crimson)] bg-[var(--crimson-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:bg-[#A61B26]/30"
          >
            <Stack size={14} />
            <span>Explorar Meta Builds</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('generator')}
            className="pressable inline-flex h-8 items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <Flask size={14} />
            <span>Gerar Build Coerente</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('statistics')}
            className="pressable inline-flex h-8 items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <ChartBarHorizontal size={14} />
            <span>Telemetria BHVR</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('killers')}
            className="pressable inline-flex h-8 items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <Skull size={14} />
            <span>Contra-Intel Killers</span>
          </button>
        </div>
      </section>

      {/*Sync notifications banner when present*/}
      {syncSummary.notifications.length > 0 && (
        <div className="border-b border-[var(--border-hairline)] bg-[#1A1216] px-6 py-2 text-xs text-[#F2B8BE]">
          {syncSummary.notifications.join(' · ')}
        </div>
      )}

      {/* Asymmetric Two-Column Operational Split (7/12 Left, 5/12 Right) */}
      <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]">
        {/* Left Column: Popular Meta Builds + Featured Perks */}
        <div className="md:col-span-7 divide-y divide-[var(--border-hairline)]">
          {/* Popular Meta Loadouts */}
          <section className="p-6">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Builds Populares para o Patch {syncSummary.latestPatchVersion}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('builds')}
                className="pressable text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Ver todas ({builds.length}) →
              </button>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {featuredBuilds.map((b) => {
                const resolvedPerks = b.perkIds
                  .map((id) => perkMap.get(id))
                  .filter((p): p is PerkRecord => Boolean(p));
                const isPinned = overlay.activeHudBuildId === b.id;

                return (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate('builds', b.id)}
                          className="truncate text-left text-[13px] font-semibold text-[var(--ink-primary)] hover:text-[var(--crimson-bright)]"
                        >
                          {b.name}
                        </button>
                        <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-secondary)]">
                          {b.role} · TIER {b.tier}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">
                        {b.playstyle}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      {resolvedPerks.map((perk) => (
                        <PerkDiamond
                          key={perk.id}
                          perk={perk}
                          size="xs"
                          onClick={() => onNavigate('perks', perk.id)}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onPinHudBuild(b.id)}
                      title="Fixar esta build no modo compacto in-game"
                      className={`pressable inline-flex h-7 items-center gap-1 rounded border px-2.5 font-mono text-[10px] ${
                        isPinned
                          ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-void)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <ArrowsInSimple size={12} />
                      <span>{isPinned ? 'NO HUD' : 'FIXAR HUD'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Featured Perks in Current Meta */}
          <section className="p-6">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Perks em Destaque no Meta
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('perks')}
                className="pressable text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Abrir Base Completa ({syncSummary.perksCount}) →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {topOfficialPerks.map((perk) => (
                <button
                  key={perk.id}
                  type="button"
                  onClick={() => onNavigate('perks', perk.id)}
                  className="row-interactive pressable flex items-center gap-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 text-left"
                >
                  <PerkDiamond perk={perk} size="sm" showTier />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                      {perk.name}
                    </div>
                    <div className="truncate text-[11px] text-[var(--ink-secondary)]">
                      {perk.characterName}
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[var(--ink-tertiary)]">
                      {perk.bhvrRegionalTopPick.length > 0
                        ? 'BHVR #1 REGIONAL PICK'
                        : `EDITORIAL TIER ${perk.metaTier}`}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Live Shrine of Secrets + BHVR Telemetry Pulse + Recent Patch Notes */}
        <div className="md:col-span-5 divide-y divide-[var(--border-hairline)]">
          {/* Active Shrine of Secrets (NightLight Public API) */}
          <section className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Shrine of Secrets {shrine ? `· Semana #${shrine.week}` : ''}
              </h2>
              <ProvenanceBadge classification="statistical_community" label="NIGHTLIGHT API" />
            </div>

            {shrine ? (
              <div className="grid grid-cols-2 gap-2">
                {shrine.perks.map((sp) => {
                  const fullPerk = sp.perkId ? perkMap.get(sp.perkId) : undefined;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => fullPerk && onNavigate('perks', fullPerk.id)}
                      className="row-interactive pressable flex items-center gap-2.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 text-left"
                    >
                      {fullPerk ? (
                        <PerkDiamond perk={fullPerk} size="xs" />
                      ) : (
                        <Diamond size={20} className="text-[var(--amber-shrine)]" />
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                          {sp.name}
                        </div>
                        <div className="truncate font-mono text-[10px] text-[var(--ink-tertiary)]">
                          {sp.shards} Shards · Uso {sp.usageTier.toUpperCase()}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[var(--ink-secondary)]">
                Shrine indisponível de momento. Sincronize para atualizar.
              </p>
            )}
          </section>

          {/* Verified BHVR High MMR Leaders */}
          {latestPeriod && (
            <section className="p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                  Líderes Verificados (High MMR 1.800+)
                </h2>
                <ProvenanceBadge classification="statistical_official" label="BHVR STATS" />
              </div>

              <div className="space-y-2.5">
                {latestPeriod.killerKillHighMmr.slice(0, 3).map((entry) => (
                  <div key={entry.entityId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => onNavigate('killers', entry.entityId)}
                        className="font-medium text-[var(--ink-primary)] hover:text-[var(--crimson-bright)]"
                      >
                        #{entry.rank} {entry.name} (Kill Rate)
                      </button>
                      <span className="font-mono text-xs font-semibold text-[var(--ink-primary)]">
                        {entry.metricValue.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-void)]">
                      <div
                        className="h-full rounded-full bg-[var(--crimson-bright)]"
                        style={{ width: `${Math.min(100, entry.metricValue)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 font-mono text-[10px] text-[var(--ink-tertiary)]">
                Janela oficial: {latestPeriod.windowLabel}
              </p>
            </section>
          )}

          {/* Latest Official BHVR Patch Notes */}
          <section className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Últimas Atualizações Oficiais
              </h2>
              <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                BEHAVIOUR FEED
              </span>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {patches.slice(0, 5).map((patch) => (
                <div key={patch.gid} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenExternal(patch.url)}
                      className="group inline-flex items-center gap-1 text-left text-xs font-medium text-[var(--ink-primary)] hover:text-[var(--crimson-bright)]"
                    >
                      <span>{patch.title}</span>
                      <ArrowUpRight
                        size={12}
                        className="shrink-0 text-[var(--ink-tertiary)] group-hover:text-[var(--crimson-bright)]"
                      />
                    </button>
                    <span className="shrink-0 font-mono text-[10px] text-[var(--ink-tertiary)]">
                      {patch.publishedAt.slice(0, 10)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-[var(--ink-secondary)]">
                    {patch.summary}
                  </p>
                  {patch.mentionedPerkIds.length > 0 && (
                    <div className="mt-1.5 font-mono text-[10px] text-[#E699A0]">
                      {patch.mentionedPerkIds.length} perk(s) referenciada(s) nesta nota
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
