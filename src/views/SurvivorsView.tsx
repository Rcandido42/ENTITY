import React, { useEffect, useMemo, useState } from 'react';
import { BookmarkSimple, MagnifyingGlass } from '@phosphor-icons/react';
import type {
  AppRoute,
  FavoriteRecord,
  MetaBuild,
  PerkRecord,
  SurvivorRecord,
} from '@shared/types';
import { CharacterPortrait } from '../components/ui/CharacterPortrait';
import { PerkDiamond } from '../components/ui/PerkDiamond';
import { ProvenanceBadge } from '../components/ui/ProvenanceBadge';

interface SurvivorsViewProps {
  survivors: SurvivorRecord[];
  perks: PerkRecord[];
  builds: MetaBuild[];
  favorites: FavoriteRecord[];
  focusedEntityId?: string | null;
  onToggleFavorite: (itemType: FavoriteRecord['itemType'], targetId: string) => void;
  onNavigate: (route: AppRoute, entityId?: string) => void;
}

export function SurvivorsView({
  survivors,
  perks,
  builds,
  favorites,
  focusedEntityId,
  onToggleFavorite,
  onNavigate,
}: SurvivorsViewProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    focusedEntityId ||
      survivors.find((s) => s.name === 'Sable Ward')?.id ||
      survivors[0]?.id ||
      ''
  );

  useEffect(() => {
    if (focusedEntityId) {
      setSelectedId(focusedEntityId);
    }
  }, [focusedEntityId]);

  const perkMap = useMemo(() => new Map(perks.map((p) => [p.id, p])), [perks]);
  const favSet = useMemo(
    () => new Set(favorites.filter((f) => f.itemType === 'survivor').map((f) => f.targetId)),
    [favorites]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return survivors.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.roleArchetype.toLowerCase().includes(q)
    );
  }, [survivors, search]);

  const selected =
    filtered.find((s) => s.id === selectedId) ??
    survivors.find((s) => s.id === selectedId) ??
    filtered[0] ??
    null;

  const survivorBuilds = useMemo(
    () => builds.filter((b) => b.role === 'survivor'),
    [builds]
  );

  const bestForSelected = useMemo(() => {
    if (!selected) return [];
    const matched = survivorBuilds.filter((b) =>
      b.recommendedCharacterIds.includes(selected.id)
    );
    return matched.length > 0 ? matched : survivorBuilds.slice(0, 2);
  }, [selected, survivorBuilds]);

  const popularSoloSwfBuilds = useMemo(
    () =>
      survivorBuilds.filter(
        (b) => b.categories.includes('solo_queue') || b.categories.includes('swf')
      ),
    [survivorBuilds]
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-rail)]/60 px-5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h1 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
              Survivor Database
            </h1>
            <span className="font-mono text-xs text-[var(--ink-tertiary)]">
              {filtered.length} Survivors
            </span>
          </div>

          <div className="relative w-64">
            <MagnifyingGlass
              size={14}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--ink-tertiary)]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar Survivor ou arquétipo..."
              className="h-8 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] pr-3 pl-8 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)] focus:border-[var(--crimson-bright)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]">
        {/* Left Roster */}
        <div className="md:col-span-4 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {filtered.map((s) => {
            const active = selected?.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`row-interactive flex w-full items-center gap-3 px-4 py-2.5 text-left ${
                  active ? 'bg-[var(--bg-elevated)]' : ''
                }`}
              >
                <CharacterPortrait
                  name={s.name}
                  portraitUrl={s.portraitUrl}
                  role="survivor"
                  size="sm"
                  dimmed={!active}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                    {s.name}
                  </div>
                  <div className="truncate text-[11px] text-[var(--ink-secondary)]">
                    {s.roleArchetype}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Survivor Dossier */}
        <div className="md:col-span-8 overflow-y-auto p-6">
          {selected && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                <div className="flex items-start gap-4">
                  <CharacterPortrait
                    name={selected.name}
                    portraitUrl={selected.portraitUrl}
                    role="survivor"
                    size="lg"
                  />
                  <div>
                    <h2 className="text-xl font-semibold text-[var(--ink-primary)]">
                      {selected.name}
                    </h2>
                    <div className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
                      {selected.roleArchetype}
                    </div>
                    <p className="selectable-prose mt-2 max-w-xl text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {selected.bioText.split('\n')[0]}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleFavorite('survivor', selected.id)}
                  className={`pressable inline-flex h-8 items-center gap-1.5 rounded border px-3 text-xs ${
                    favSet.has(selected.id)
                      ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <BookmarkSimple
                    size={14}
                    weight={favSet.has(selected.id) ? 'fill' : 'regular'}
                  />
                  <span>{favSet.has(selected.id) ? 'Guardado' : 'Favoritar'}</span>
                </button>
              </div>

              {/* Official BHVR Telemetry when available */}
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--ink-primary)]">
                    Telemetria Oficial Behaviour Interactive ({selected.officialStatsPeriod})
                  </span>
                  <ProvenanceBadge classification="statistical_official" />
                </div>
                {selected.officialPickRateHighMmr !== null ||
                selected.officialEscapeRateHighMmr !== null ||
                selected.officialPickRateBroadMmr !== null ||
                selected.officialEscapeRateBroadMmr !== null ? (
                  <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                    <div>
                      <div className="text-[10px] text-[var(--ink-tertiary)]">PICK (HIGH MMR)</div>
                      <div className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                        {selected.officialPickRateHighMmr !== null
                          ? `${selected.officialPickRateHighMmr}%`
                          : 'Fora do Top 5'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--ink-tertiary)]">ESCAPE (HIGH MMR)</div>
                      <div className="mt-0.5 font-semibold text-[var(--emerald-ok)]">
                        {selected.officialEscapeRateHighMmr !== null
                          ? `${selected.officialEscapeRateHighMmr}%`
                          : 'Fora do Top 5'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--ink-tertiary)]">PICK (BROAD MMR)</div>
                      <div className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                        {selected.officialPickRateBroadMmr !== null
                          ? `${selected.officialPickRateBroadMmr}%`
                          : 'Fora do Top 5'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--ink-tertiary)]">ESCAPE (BROAD MMR)</div>
                      <div className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                        {selected.officialEscapeRateBroadMmr !== null
                          ? `${selected.officialEscapeRateBroadMmr}%`
                          : 'Fora do Top 5'}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
                    Fora do Top 5 divulgado pela Behaviour Interactive neste período; sem percentagem pública individual disponível.
                  </p>
                )}
              </div>

              {/* Exclusive Teachable Perks */}
              <section>
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Perks Exclusivas de {selected.name}
                </h3>
                <div className="mt-2.5 divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  {selected.teachablePerkIds
                    .map((pid) => perkMap.get(pid))
                    .filter((x): x is PerkRecord => Boolean(x))
                    .map((p) => (
                      <div key={p.id} className="flex items-start gap-3.5 p-3.5">
                        <PerkDiamond
                          perk={p}
                          size="sm"
                          showTier
                          onClick={() => onNavigate('perks', p.id)}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => onNavigate('perks', p.id)}
                              className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--crimson-bright)]"
                            >
                              {p.name}
                            </button>
                            <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                              TIER {p.metaTier}
                            </span>
                          </div>
                          <div
                            className="dbd-prose selectable-prose mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]"
                            dangerouslySetInnerHTML={{ __html: p.descriptionHtml }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </section>

              {/* Solo Queue vs SWF Recommendations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Recomendações para Solo Queue
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {selected.soloQueueGuidance}
                  </p>
                </section>

                <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Recomendações para SWF (Com Voz)
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {selected.swfGuidance}
                  </p>
                </section>
              </div>

              {/* Best & Popular Builds */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5">
                <section>
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Melhores Builds Recomendadas
                  </h3>
                  <div className="mt-2 space-y-2">
                    {bestForSelected.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onNavigate('builds', b.id)}
                        className="row-interactive pressable block w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-left"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[var(--ink-primary)]">
                            {b.name}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--crimson-bright)]">
                            TIER {b.tier}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
                          {b.playstyle}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Builds Populares (Solo Queue & SWF)
                  </h3>
                  <div className="mt-2 space-y-2">
                    {popularSoloSwfBuilds.slice(0, 3).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onNavigate('builds', b.id)}
                        className="row-interactive pressable block w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-left"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[var(--ink-primary)]">
                            {b.name}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                            {b.categories.includes('swf') ? 'SWF' : 'SOLO'}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
                          {b.playstyle}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
