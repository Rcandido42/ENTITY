import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowsInSimple,
  BookmarkSimple,
  MagnifyingGlass,
  Trash,
} from '@phosphor-icons/react';
import type {
  AppRoute,
  BuildCategory,
  FavoriteRecord,
  KillerRecord,
  MetaBuild,
  OverlaySettings,
  PerkRecord,
  SurvivorRecord,
} from '@shared/types';
import { DiamondCrucible } from '../components/ui/DiamondCrucible';
import { PerkDiamond } from '../components/ui/PerkDiamond';
import { ProvenanceBadge } from '../components/ui/ProvenanceBadge';

interface MetaBuildsViewProps {
  builds: MetaBuild[];
  perks: PerkRecord[];
  killers: KillerRecord[];
  survivors: SurvivorRecord[];
  favorites: FavoriteRecord[];
  overlay: OverlaySettings;
  focusedEntityId?: string | null;
  onToggleFavorite: (itemType: FavoriteRecord['itemType'], targetId: string) => void;
  onDeleteCustomBuild: (buildId: string) => void;
  onPinHudBuild: (buildId: string) => void;
  onNavigate: (route: AppRoute, entityId?: string) => void;
}

const CATEGORY_TABS: Array<{ id: 'all' | BuildCategory; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'survivor', label: 'Survivor Builds' },
  { id: 'killer', label: 'Killer Builds' },
  { id: 'solo_queue', label: 'Solo Queue' },
  { id: 'swf', label: 'SWF' },
  { id: 'competitive', label: 'Competitivas' },
  { id: 'beginner', label: 'Iniciantes' },
  { id: 'specialized', label: 'Especializadas' },
];

export function MetaBuildsView({
  builds,
  perks,
  killers,
  survivors,
  favorites,
  overlay,
  focusedEntityId,
  onToggleFavorite,
  onDeleteCustomBuild,
  onPinHudBuild,
  onNavigate,
}: MetaBuildsViewProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | BuildCategory>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(focusedEntityId || builds[0]?.id || '');

  useEffect(() => {
    if (focusedEntityId) {
      setSelectedId(focusedEntityId);
      setActiveCategory('all');
    }
  }, [focusedEntityId]);

  const perkMap = useMemo(() => new Map(perks.map((p) => [p.id, p])), [perks]);
  const favSet = useMemo(
    () => new Set(favorites.filter((f) => f.itemType === 'build').map((f) => f.targetId)),
    [favorites]
  );

  const filteredBuilds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return builds.filter((b) => {
      if (activeCategory !== 'all' && !b.categories.includes(activeCategory)) return false;
      if (!q) return true;
      const perkNames = b.perkIds
        .map((pid) => perkMap.get(pid)?.name.toLowerCase() ?? '')
        .join(' ');
      return (
        b.name.toLowerCase().includes(q) ||
        b.playstyle.toLowerCase().includes(q) ||
        perkNames.includes(q)
      );
    });
  }, [builds, activeCategory, search, perkMap]);

  const selectedBuild =
    filteredBuilds.find((b) => b.id === selectedId) ??
    builds.find((b) => b.id === selectedId) ??
    filteredBuilds[0] ??
    null;

  const selectedPerks = useMemo(() => {
    if (!selectedBuild) return null;
    const resolved = selectedBuild.perkIds
      .map((id) => perkMap.get(id))
      .filter((p): p is PerkRecord => Boolean(p));
    return resolved.length === 4
      ? (resolved as [PerkRecord, PerkRecord, PerkRecord, PerkRecord])
      : null;
  }, [selectedBuild, perkMap]);

  const resolveCharName = (cid: string): { name: string; route: AppRoute } => {
    const k = killers.find((x) => x.id === cid);
    if (k) return { name: k.name, route: 'killers' };
    const s = survivors.find((x) => x.id === cid);
    if (s) return { name: s.name, route: 'survivors' };
    return { name: cid.replace(/_/g, ' '), route: 'survivors' };
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Filter Header */}
      <div className="shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-rail)]/60 px-5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
            Meta Builds & Loadouts
          </h1>

          <div className="relative w-64">
            <MagnifyingGlass
              size={14}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--ink-tertiary)]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por nome ou perk..."
              className="h-8 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] pr-3 pl-8 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)] focus:border-[var(--crimson-bright)] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`pressable rounded border px-2.5 py-1 text-xs ${
                  active
                    ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] font-medium text-[var(--ink-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]">
        {/* Left List */}
        <div className="md:col-span-5 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {filteredBuilds.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                Nenhuma build encontrada neste filtro
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Altere a categoria selecionada ou limpe o termo de pesquisa.
              </p>
            </div>
          ) : (
            filteredBuilds.map((build) => {
              const isSelected = selectedBuild?.id === build.id;
              const isFav = favSet.has(build.id);
              const rowPerks = build.perkIds
                .map((pid) => perkMap.get(pid))
                .filter((p): p is PerkRecord => Boolean(p));

              return (
                <button
                  key={build.id}
                  type="button"
                  onClick={() => setSelectedId(build.id)}
                  className={`row-interactive flex w-full items-center justify-between gap-3 px-4 py-3 text-left ${
                    isSelected ? 'bg-[var(--bg-elevated)]' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[13px] font-semibold text-[var(--ink-primary)]">
                        {build.name}
                      </span>
                      {isFav && (
                        <BookmarkSimple
                          size={13}
                          weight="fill"
                          className="shrink-0 text-[var(--crimson-bright)]"
                        />
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">
                      {build.playstyle}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 font-mono text-[10px] text-[var(--ink-tertiary)]">
                      <span className="uppercase">{build.role}</span>
                      <span>· TIER {build.tier}</span>
                      <span>· {build.rating.toFixed(1)}/5.0</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center">
                    {rowPerks.map((p) => (
                      <PerkDiamond key={p.id} perk={p} size="xs" />
                    ))}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Forensic Detail Pane */}
        <div className="md:col-span-7 overflow-y-auto p-6">
          {selectedBuild && selectedPerks ? (
            <div className="space-y-6">
              {/* Header + Actions */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                      {selectedBuild.name}
                    </h2>
                    <span className="rounded border border-[var(--border-crimson)] bg-[var(--crimson-surface)] px-2 py-0.5 font-mono text-xs font-semibold text-[#F4B4B9]">
                      TIER {selectedBuild.tier} · {selectedBuild.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    {selectedBuild.playstyle}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <ProvenanceBadge
                      classification={selectedBuild.classification}
                      label={selectedBuild.sourceName}
                    />
                    <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                      Atualizada: {new Date(selectedBuild.updatedAt).toLocaleDateString('pt-PT')} · Patch {selectedBuild.patchTarget}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPinHudBuild(selectedBuild.id)}
                    className={`pressable inline-flex h-8 items-center gap-1.5 rounded border px-3 text-xs font-medium ${
                      overlay.activeHudBuildId === selectedBuild.id
                        ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <ArrowsInSimple size={14} />
                    <span>
                      {overlay.activeHudBuildId === selectedBuild.id
                        ? 'Ativa no HUD'
                        : 'Fixar no HUD'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite('build', selectedBuild.id)}
                    className={`pressable inline-flex h-8 items-center gap-1.5 rounded border px-3 text-xs ${
                      favSet.has(selectedBuild.id)
                        ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <BookmarkSimple
                      size={14}
                      weight={favSet.has(selectedBuild.id) ? 'fill' : 'regular'}
                    />
                    <span>{favSet.has(selectedBuild.id) ? 'Guardada' : 'Guardar'}</span>
                  </button>

                  {selectedBuild.isUserCreated && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomBuild(selectedBuild.id)}
                      title="Eliminar build personalizada"
                      className="pressable inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--crimson-bright)] hover:text-[var(--crimson-bright)]"
                    >
                      <Trash size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Diamond Crucible + Synergy Thesis */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 flex justify-center">
                  <DiamondCrucible
                    perks={selectedPerks}
                    perkRoles={selectedBuild.perkRoles}
                    onSelectPerk={(p) => onNavigate('perks', p.id)}
                  />
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                      Sinergia Tática & Objetivo
                    </h3>
                    <p className="selectable-prose mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {selectedBuild.synergyBreakdown}
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--ink-tertiary)]">
                      Objetivo: {selectedBuild.objective}
                    </p>
                  </div>

                  {selectedBuild.recommendedCharacterIds.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                        Personagens Recomendados
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {selectedBuild.recommendedCharacterIds.map((cid) => {
                          const resolved = resolveCharName(cid);
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => onNavigate(resolved.route, cid)}
                              className="pressable rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--ink-primary)] hover:border-[var(--border-crimson)]"
                            >
                              {resolved.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Individual Description of All 4 Perks */}
              <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-5">
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Descrição Individual das 4 Perks
                </h3>
                <div className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  {selectedPerks.map((perk, idx) => (
                    <div key={perk.id} className="flex items-start gap-3.5 p-3.5">
                      <PerkDiamond
                        perk={perk}
                        size="sm"
                        showTier
                        onClick={() => onNavigate('perks', perk.id)}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onNavigate('perks', perk.id)}
                            className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--crimson-bright)]"
                          >
                            {perk.name}
                          </button>
                          <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                            {selectedBuild.perkRoles[idx]} · {perk.characterName}
                          </span>
                        </div>
                        <div
                          className="dbd-prose selectable-prose mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]"
                          dangerouslySetInnerHTML={{ __html: perk.descriptionHtml }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
