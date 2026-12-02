import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowsInSimple,
  BookmarkSimple,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import type {
  AddonRecord,
  AppRoute,
  FavoriteRecord,
  KillerRecord,
  MetaBuild,
  OverlaySettings,
  PerkRecord,
} from '@shared/types';
import { CharacterPortrait } from '../components/ui/CharacterPortrait';
import { PerkDiamond } from '../components/ui/PerkDiamond';
import { ProvenanceBadge } from '../components/ui/ProvenanceBadge';

interface KillersViewProps {
  killers: KillerRecord[];
  perks: PerkRecord[];
  addons: AddonRecord[];
  builds: MetaBuild[];
  favorites: FavoriteRecord[];
  overlay: OverlaySettings;
  focusedEntityId?: string | null;
  onToggleFavorite: (itemType: FavoriteRecord['itemType'], targetId: string) => void;
  onPinHudKiller: (killerId: string) => void;
  onNavigate: (route: AppRoute, entityId?: string) => void;
}

const RARITY_BADGE: Record<string, string> = {
  visceral: 'border-[#C9264E]/50 bg-[#2A0E17] text-[#F58BA5]',
  veryrare: 'border-[#8D3AC9]/50 bg-[#1E1029] text-[#D7A6FA]',
  rare: 'border-[#2D8B57]/50 bg-[#0E2218] text-[#8CE0B1]',
  uncommon: 'border-[#B89428]/50 bg-[#241E0D] text-[#F0D57F]',
  common: 'border-[var(--border-hairline)] bg-[var(--bg-void)] text-[var(--ink-secondary)]',
};

export function KillersView({
  killers,
  perks,
  addons,
  builds,
  favorites,
  overlay,
  focusedEntityId,
  onToggleFavorite,
  onPinHudKiller,
  onNavigate,
}: KillersViewProps) {
  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(
    focusedEntityId || killers.find((k) => k.name === 'The Ghoul')?.id || killers[0]?.id || ''
  );

  useEffect(() => {
    if (focusedEntityId) {
      setSelectedId(focusedEntityId);
      setDiffFilter('all');
    }
  }, [focusedEntityId]);

  const perkMap = useMemo(() => new Map(perks.map((p) => [p.id, p])), [perks]);
  const addonMap = useMemo(() => new Map(addons.map((a) => [a.id, a])), [addons]);
  const favSet = useMemo(
    () => new Set(favorites.filter((f) => f.itemType === 'killer').map((f) => f.targetId)),
    [favorites]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return killers.filter((k) => {
      if (diffFilter !== 'all' && k.difficulty !== diffFilter) return false;
      if (!q) return true;
      return (
        k.name.toLowerCase().includes(q) ||
        k.powerName.toLowerCase().includes(q) ||
        k.playstyleTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [killers, search, diffFilter]);

  const selectedKiller =
    filtered.find((k) => k.id === selectedId) ??
    killers.find((k) => k.id === selectedId) ??
    filtered[0] ??
    null;

  const recommendedBuilds = useMemo(() => {
    if (!selectedKiller) return [];
    const direct = builds.filter(
      (b) =>
        b.role === 'killer' && b.recommendedCharacterIds.includes(selectedKiller.id)
    );
    if (direct.length > 0) return direct;
    return builds.filter((b) => b.role === 'killer').slice(0, 2);
  }, [selectedKiller, builds]);

  const killerAllAddons = useMemo(() => {
    if (!selectedKiller?.powerId) return [];
    return addons.filter((a) => a.powerItemId === selectedKiller.powerId && a.inBloodweb);
  }, [selectedKiller, addons]);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header & Filter */}
      <div className="shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-rail)]/60 px-5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h1 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
              Killer Database
            </h1>
            <span className="font-mono text-xs text-[var(--ink-tertiary)]">
              {filtered.length} Killers
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value)}
              aria-label="Filtrar por dificuldade"
              className="h-8 rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 text-xs text-[var(--ink-primary)] focus:border-[var(--crimson-bright)] focus:outline-none"
            >
              <option value="all">Todas Dificuldades</option>
              <option value="easy">Easy</option>
              <option value="intermediate">Intermediate</option>
              <option value="hard">Hard</option>
              <option value="very_hard">Very Hard</option>
            </select>

            <div className="relative w-60">
              <MagnifyingGlass
                size={14}
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--ink-tertiary)]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar Killer ou Poder..."
                className="h-8 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] pr-3 pl-8 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)] focus:border-[var(--crimson-bright)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]">
        {/* Left Roster with Focus Dimming */}
        <div className="md:col-span-4 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {filtered.map((k) => {
            const active = selectedKiller?.id === k.id;
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => setSelectedId(k.id)}
                className={`row-interactive flex w-full items-center gap-3 px-4 py-2.5 text-left ${
                  active ? 'bg-[var(--bg-elevated)]' : ''
                }`}
              >
                <CharacterPortrait
                  name={k.name}
                  portraitUrl={k.portraitUrl}
                  role="killer"
                  size="sm"
                  dimmed={!active}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                    {k.name}
                  </div>
                  <div className="truncate text-[11px] text-[var(--ink-secondary)]">
                    {k.powerName}
                  </div>
                </div>
                <div className="text-right font-mono text-[10px] text-[var(--ink-tertiary)]">
                  <div>{k.speedMs} m/s</div>
                  <div>{k.terrorRadiusM}m</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Killer Dossier */}
        <div className="md:col-span-8 overflow-y-auto p-6">
          {selectedKiller && (
            <div className="space-y-6">
              {/* Hero Dossier Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                <div className="flex items-start gap-4">
                  <CharacterPortrait
                    name={selectedKiller.name}
                    portraitUrl={selectedKiller.portraitUrl}
                    role="killer"
                    size="lg"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-semibold text-[var(--ink-primary)]">
                        {selectedKiller.name}
                      </h2>
                      <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-secondary)]">
                        Dificuldade: {selectedKiller.difficulty.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-3 font-mono text-xs text-[var(--ink-secondary)]">
                      <span>Velocidade: {selectedKiller.speedMs} m/s</span>
                      <span>·</span>
                      <span>Raio de Terror: {selectedKiller.terrorRadiusM} m</span>
                      <span>·</span>
                      <span>Estatura: {selectedKiller.height}</span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {selectedKiller.playstyleTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPinHudKiller(selectedKiller.id)}
                    title="Mostrar contra-intel deste Killer no Overlay Compacto"
                    className={`pressable inline-flex h-8 items-center gap-1.5 rounded border px-3 text-xs ${
                      overlay.activeHudKillerId === selectedKiller.id
                        ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <ArrowsInSimple size={14} />
                    <span>
                      {overlay.activeHudKillerId === selectedKiller.id
                        ? 'No HUD'
                        : 'Contra-Intel HUD'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite('killer', selectedKiller.id)}
                    className={`pressable inline-flex h-8 items-center gap-1.5 rounded border px-3 text-xs ${
                      favSet.has(selectedKiller.id)
                        ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <BookmarkSimple
                      size={14}
                      weight={favSet.has(selectedKiller.id) ? 'fill' : 'regular'}
                    />
                    <span>{favSet.has(selectedKiller.id) ? 'Guardado' : 'Favoritar'}</span>
                  </button>
                </div>
              </div>

              {/* Official BHVR Stats Strip (Only if officially published, otherwise clear note) */}
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--ink-primary)]">
                    Telemetria Oficial Behaviour Interactive ({selectedKiller.officialStatsPeriod})
                  </span>
                  <ProvenanceBadge classification="statistical_official" />
                </div>
                {selectedKiller.officialKillRateHighMmr !== null ||
                selectedKiller.officialPickRateHighMmr !== null ||
                selectedKiller.officialKillRateBroadMmr !== null ||
                selectedKiller.officialPickRateBroadMmr !== null ? (
                  <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                    <div>
                      <div className="text-[10px] text-[var(--ink-tertiary)]">PICK (HIGH MMR)</div>
                      <div className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                        {selectedKiller.officialPickRateHighMmr !== null
                          ? `${selectedKiller.officialPickRateHighMmr}%`
                          : 'Fora do Top 5'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--ink-tertiary)]">KILL (HIGH MMR)</div>
                      <div className="mt-0.5 font-semibold text-[var(--crimson-bright)]">
                        {selectedKiller.officialKillRateHighMmr !== null
                          ? `${selectedKiller.officialKillRateHighMmr}%`
                          : 'Fora do Top 5'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--ink-tertiary)]">PICK (BROAD MMR)</div>
                      <div className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                        {selectedKiller.officialPickRateBroadMmr !== null
                          ? `${selectedKiller.officialPickRateBroadMmr}%`
                          : 'Fora do Top 5'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--ink-tertiary)]">KILL (BROAD MMR)</div>
                      <div className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                        {selectedKiller.officialKillRateBroadMmr !== null
                          ? `${selectedKiller.officialKillRateBroadMmr}%`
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

              {/* Power Description */}
              <section>
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Poder: {selectedKiller.powerName}
                </h3>
                <div
                  className="dbd-prose selectable-prose mt-2 max-h-56 overflow-y-auto rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--ink-secondary)]"
                  dangerouslySetInnerHTML={{ __html: selectedKiller.powerDescriptionHtml }}
                />
              </section>

              {/* Teachable Perks & Best Meta Perks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <section>
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Melhores Perks no Meta Atual
                  </h3>
                  <div className="mt-2.5 space-y-1.5">
                    {selectedKiller.bestPerkIds
                      .map((pid) => perkMap.get(pid))
                      .filter((x): x is PerkRecord => Boolean(x))
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onNavigate('perks', p.id)}
                          className="row-interactive flex w-full items-center gap-2.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left"
                        >
                          <PerkDiamond perk={p} size="xs" showTier />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                              {p.name}
                            </div>
                            <div className="truncate text-[11px] text-[var(--ink-secondary)]">
                              {p.characterName}
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Perks Exclusivas ({selectedKiller.name})
                  </h3>
                  <div className="mt-2.5 space-y-1.5">
                    {selectedKiller.teachablePerkIds
                      .map((pid) => perkMap.get(pid))
                      .filter((x): x is PerkRecord => Boolean(x))
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onNavigate('perks', p.id)}
                          className="row-interactive flex w-full items-center gap-2.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left"
                        >
                          <PerkDiamond perk={p} size="xs" showTier />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                              {p.name}
                            </div>
                            <div className="line-clamp-1 text-[11px] text-[var(--ink-secondary)]">
                              {p.descriptionText}
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </section>
              </div>

              {/* Recommended Add-ons */}
              <section>
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Complementos (Add-ons) Recomendados
                  </h3>
                  <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                    {killerAllAddons.length} add-ons registados para este poder
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  {selectedKiller.addonNotes}
                </p>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {selectedKiller.recommendedAddonIds
                    .map((aid) => addonMap.get(aid))
                    .filter((x): x is AddonRecord => Boolean(x))
                    .map((ad) => (
                      <div
                        key={ad.id}
                        className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--ink-primary)]">
                            {ad.name}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                              RARITY_BADGE[ad.rarity] ?? RARITY_BADGE.common
                            }`}
                          >
                            {ad.rarity}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                          {ad.descriptionText}
                        </p>
                      </div>
                    ))}
                </div>
              </section>

              {/* Recommended Builds */}
              <section>
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Builds Recomendadas
                </h3>
                <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {recommendedBuilds.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onNavigate('builds', b.id)}
                      className="row-interactive pressable rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--ink-primary)]">
                          {b.name}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--crimson-bright)]">
                          TIER {b.tier}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">{b.playstyle}</p>
                    </button>
                  ))}
                </div>
              </section>

              {/* Strategies + Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 border-t border-[var(--border-hairline)] pt-5">
                <div className="md:col-span-6 space-y-2">
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Estratégias de Jogo
                  </h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {selectedKiller.strategies.map((st, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-mono text-[var(--crimson-bright)]">·</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-6 space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--emerald-ok)]">
                      Pontos Fortes
                    </h3>
                    <ul className="mt-1.5 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                      {selectedKiller.strengths.map((s, idx) => (
                        <li key={idx}>+ {s}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-[#E06C75]">Pontos Fracos</h3>
                    <ul className="mt-1.5 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                      {selectedKiller.weaknesses.map((w, idx) => (
                        <li key={idx}>- {w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
