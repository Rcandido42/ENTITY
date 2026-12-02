import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookmarkSimple,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import type {
  AppRoute,
  FavoriteRecord,
  MetaTier,
  PerkRecord,
  Role,
} from '@shared/types';
import { PerkDiamond } from '../components/ui/PerkDiamond';
import { ProvenanceBadge } from '../components/ui/ProvenanceBadge';

interface PerksViewProps {
  perks: PerkRecord[];
  favorites: FavoriteRecord[];
  focusedEntityId?: string | null;
  onToggleFavorite: (itemType: FavoriteRecord['itemType'], targetId: string) => void;
  onNavigate: (route: AppRoute, entityId?: string) => void;
  onOpenExternal: (url: string) => void;
}

const CATEGORIES = [
  { id: 'all', label: 'Todas Categorias' },
  { id: 'chase', label: 'Chase / Looping' },
  { id: 'slowdown', label: 'Slowdown / Regressão' },
  { id: 'info', label: 'Informação / Aura' },
  { id: 'exhaustion', label: 'Exhaustion' },
  { id: 'gen_speed', label: 'Velocidade Gerador' },
  { id: 'healing', label: 'Cura / Reset' },
  { id: 'anti_tunnel', label: 'Anti-Tunnel' },
  { id: 'hex', label: 'Hex (Totens)' },
  { id: 'scourge_hook', label: 'Scourge Hook' },
];

export function PerksView({
  perks,
  favorites,
  focusedEntityId,
  onToggleFavorite,
  onNavigate,
  onOpenExternal,
}: PerksViewProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [popularityFilter, setPopularityFilter] = useState<
    'all' | 'official_top' | 'S' | 'A' | 'B'
  >('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    focusedEntityId || 'WindowsOfOpportunity'
  );

  useEffect(() => {
    if (focusedEntityId) {
      setSelectedId(focusedEntityId);
      setRoleFilter('all');
      setCategoryFilter('all');
      setPopularityFilter('all');
    }
  }, [focusedEntityId]);

  const perkMap = useMemo(() => new Map(perks.map((p) => [p.id, p])), [perks]);
  const favSet = useMemo(
    () => new Set(favorites.filter((f) => f.itemType === 'perk').map((f) => f.targetId)),
    [favorites]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const tierOrder: Record<MetaTier, number> = { S: 5, A: 4, B: 3, C: 2, Niche: 1 };

    return perks
      .filter((p) => {
        if (roleFilter !== 'all' && p.role !== roleFilter) return false;
        if (categoryFilter !== 'all' && !p.tags.includes(categoryFilter)) return false;
        if (popularityFilter === 'official_top') {
          if (p.bhvrRegionalTopPick.length === 0 && !p.nightlightUsageTier) return false;
        } else if (popularityFilter !== 'all' && p.metaTier !== popularityFilter) {
          return false;
        }
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.characterName.toLowerCase().includes(q) ||
          p.descriptionText.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const diff = tierOrder[b.metaTier] - tierOrder[a.metaTier];
        return diff !== 0 ? diff : a.name.localeCompare(b.name);
      });
  }, [perks, roleFilter, categoryFilter, popularityFilter, search]);

  const selectedPerk =
    filtered.find((p) => p.id === selectedId) ??
    perkMap.get(selectedId) ??
    filtered[0] ??
    null;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Filter Toolbar */}
      <div className="shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-rail)]/60 px-5 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h1 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
              Base de Dados de Perks
            </h1>
            <span className="font-mono text-xs text-[var(--ink-tertiary)]">
              {filtered.length} de {perks.length} perks
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] p-0.5">
              {(['all', 'survivor', 'killer'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`pressable rounded px-2.5 py-1 text-xs ${
                    roleFilter === r
                      ? 'bg-[var(--crimson-core)] font-medium text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {r === 'all' ? 'Todas' : r === 'survivor' ? 'Survivor' : 'Killer'}
                </button>
              ))}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filtrar por categoria"
              className="h-8 rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 text-xs text-[var(--ink-primary)] focus:border-[var(--crimson-bright)] focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>

            <select
              value={popularityFilter}
              onChange={(e) =>
                setPopularityFilter(e.target.value as typeof popularityFilter)
              }
              aria-label="Filtrar por popularidade e tier"
              className="h-8 rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 text-xs text-[var(--ink-primary)] focus:border-[var(--crimson-bright)] focus:outline-none"
            >
              <option value="all">Qualquer Popularidade / Tier</option>
              <option value="official_top">Com Telemetria BHVR / Shrine</option>
              <option value="S">Meta Tier S</option>
              <option value="A">Meta Tier A</option>
              <option value="B">Meta Tier B</option>
            </select>

            <div className="relative w-56">
              <MagnifyingGlass
                size={14}
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--ink-tertiary)]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nome, personagem ou efeito..."
                className="h-8 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] pr-3 pl-8 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)] focus:border-[var(--crimson-bright)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)]">
        {/* Left Scrollable Perk Index */}
        <div className="md:col-span-5 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {filtered.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                Nenhuma perk corresponde aos filtros ativos
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Experimente limpar a categoria ou pesquisar pelo nome original em inglês.
              </p>
            </div>
          ) : (
            filtered.map((p) => {
              const active = selectedPerk?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`row-interactive flex w-full items-center gap-3 px-4 py-2.5 text-left ${
                    active ? 'bg-[var(--bg-elevated)]' : ''
                  }`}
                >
                  <PerkDiamond perk={p} size="xs" showTier />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                        {p.name}
                      </span>
                      {p.bhvrRegionalTopPick.length > 0 && (
                        <span className="rounded bg-[var(--crimson-surface)] px-1.5 py-0.5 font-mono text-[9px] text-[#F4B4B9]">
                          #1 BHVR
                        </span>
                      )}
                    </div>
                    <div className="truncate text-[11px] text-[var(--ink-secondary)]">
                      {p.characterName}
                    </div>
                  </div>
                  <span className="font-mono text-[10px] uppercase text-[var(--ink-tertiary)]">
                    {p.role}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detailed Dossier */}
        <div className="md:col-span-7 overflow-y-auto p-6">
          {selectedPerk && (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                <div className="flex items-center gap-4">
                  <PerkDiamond perk={selectedPerk} size="lg" selected showTier />
                  <div>
                    <h2 className="text-xl font-semibold text-[var(--ink-primary)]">
                      {selectedPerk.name}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-secondary)]">
                      {selectedPerk.characterId ? (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate(
                              selectedPerk.role === 'killer' ? 'killers' : 'survivors',
                              selectedPerk.characterId ?? undefined
                            )
                          }
                          className="font-medium text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--crimson-bright)]"
                        >
                          {selectedPerk.characterName}
                        </button>
                      ) : (
                        <span>{selectedPerk.characterName}</span>
                      )}
                      <span>·</span>
                      <span className="font-mono text-[11px] uppercase">
                        {selectedPerk.role}
                      </span>
                      <span>·</span>
                      <span className="font-mono text-[11px]">
                        META TIER {selectedPerk.metaTier}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {selectedPerk.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]"
                        >
                          {tag.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleFavorite('perk', selectedPerk.id)}
                  className={`pressable inline-flex h-8 shrink-0 items-center gap-1.5 rounded border px-3 text-xs ${
                    favSet.has(selectedPerk.id)
                      ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <BookmarkSimple
                    size={14}
                    weight={favSet.has(selectedPerk.id) ? 'fill' : 'regular'}
                  />
                  <span>{favSet.has(selectedPerk.id) ? 'Favorita' : 'Favoritar'}</span>
                </button>
              </div>

              {/* Official Mechanics Description */}
              <section>
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Descrição Oficial & Valores de Tier
                </h3>
                <div
                  className="dbd-prose selectable-prose mt-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--ink-secondary)]"
                  dangerouslySetInnerHTML={{ __html: selectedPerk.descriptionHtml }}
                />
              </section>

              {/* Usage Statistics & Provenance Honesty */}
              <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Estatísticas de Utilização & Classificação no Meta
                  </h3>
                  <ProvenanceBadge classification={selectedPerk.tierSource} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {selectedPerk.usageNote}
                </p>
                {selectedPerk.bhvrRegionalTopPick.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {selectedPerk.bhvrRegionalTopPick.map((reg) => (
                      <span
                        key={reg}
                        className="rounded border border-[var(--border-crimson)] bg-[var(--crimson-surface)] px-2 py-0.5 font-mono text-[10px] text-[#F4B4B9]"
                      >
                        {reg}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              {/* Recommended Synergies */}
              <section>
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Sinergias Recomendadas
                </h3>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  {selectedPerk.synergyNotes}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedPerk.synergyPerkIds
                    .map((sid) => perkMap.get(sid))
                    .filter((x): x is PerkRecord => Boolean(x))
                    .map((syn) => (
                      <button
                        key={syn.id}
                        type="button"
                        onClick={() => setSelectedId(syn.id)}
                        className="row-interactive pressable flex items-center gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left"
                      >
                        <PerkDiamond perk={syn} size="xs" />
                        <div>
                          <div className="text-xs font-medium text-[var(--ink-primary)]">
                            {syn.name}
                          </div>
                          <div className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                            TIER {syn.metaTier}
                          </div>
                        </div>
                      </button>
                    ))}
                </div>
              </section>

              {/* Historical Balance Changes */}
              <section className="border-t border-[var(--border-hairline)] pt-5">
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Registo de Alterações nas Patch Notes Recentes
                </h3>
                {selectedPerk.history.length > 0 ? (
                  <div className="mt-2.5 divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                    {selectedPerk.history.map((h, i) => (
                      <div key={`${h.patch}-${i}`} className="p-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-semibold text-[var(--crimson-bright)]">
                            Patch {h.patch} · {h.date}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenExternal(h.sourceUrl)}
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                          >
                            <span>Fonte Oficial</span>
                            <ArrowUpRight size={11} />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-[var(--ink-secondary)]">{h.summary}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[var(--ink-tertiary)]">
                    Sem alterações diretas detetadas nas últimas 35 Patch Notes oficiais sincronizadas da Behaviour Interactive.
                  </p>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
