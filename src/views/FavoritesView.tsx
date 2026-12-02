import React, { useMemo } from 'react';
import {
  ArrowsInSimple,
  BookmarkSimple,
  Flask,
  Trash,
} from '@phosphor-icons/react';
import type {
  AppRoute,
  FavoriteRecord,
  KillerRecord,
  MetaBuild,
  OverlaySettings,
  PerkRecord,
  SurvivorRecord,
} from '@shared/types';
import { PerkDiamond } from '../components/ui/PerkDiamond';
import { CharacterPortrait } from '../components/ui/CharacterPortrait';

interface FavoritesViewProps {
  favorites: FavoriteRecord[];
  builds: MetaBuild[];
  perks: PerkRecord[];
  killers: KillerRecord[];
  survivors: SurvivorRecord[];
  overlay: OverlaySettings;
  onToggleFavorite: (itemType: FavoriteRecord['itemType'], targetId: string) => void;
  onPinHudBuild: (buildId: string) => void;
  onPinHudKiller: (killerId: string) => void;
  onNavigate: (route: AppRoute, entityId?: string) => void;
}

export function FavoritesView({
  favorites,
  builds,
  perks,
  killers,
  survivors,
  overlay,
  onToggleFavorite,
  onPinHudBuild,
  onPinHudKiller,
  onNavigate,
}: FavoritesViewProps) {
  const perkMap = useMemo(() => new Map(perks.map((p) => [p.id, p])), [perks]);
  const buildMap = useMemo(() => new Map(builds.map((b) => [b.id, b])), [builds]);
  const killerMap = useMemo(() => new Map(killers.map((k) => [k.id, k])), [killers]);
  const survMap = useMemo(() => new Map(survivors.map((s) => [s.id, s])), [survivors]);

  const savedBuilds = favorites
    .filter((f) => f.itemType === 'build')
    .map((f) => buildMap.get(f.targetId))
    .filter((x): x is MetaBuild => Boolean(x));

  const savedPerks = favorites
    .filter((f) => f.itemType === 'perk')
    .map((f) => perkMap.get(f.targetId))
    .filter((x): x is PerkRecord => Boolean(x));

  const savedKillers = favorites
    .filter((f) => f.itemType === 'killer')
    .map((f) => killerMap.get(f.targetId))
    .filter((x): x is KillerRecord => Boolean(x));

  const savedSurvivors = favorites
    .filter((f) => f.itemType === 'survivor')
    .map((f) => survMap.get(f.targetId))
    .filter((x): x is SurvivorRecord => Boolean(x));

  const isEmpty =
    savedBuilds.length === 0 &&
    savedPerks.length === 0 &&
    savedKillers.length === 0 &&
    savedSurvivors.length === 0;

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
            Favoritos & Loadouts Guardados
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Acesso imediato às suas builds, perks e personagens favoritos para fixar no Overlay Compacto antes ou durante a partida.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('generator')}
          className="pressable inline-flex h-8 items-center gap-1.5 rounded border border-[var(--border-crimson)] bg-[var(--crimson-surface)] px-3 text-xs font-medium text-[var(--ink-primary)]"
        >
          <Flask size={14} />
          <span>Criar Nova Build</span>
        </button>
      </div>

      {isEmpty ? (
        <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center space-y-3">
          <BookmarkSimple size={28} className="mx-auto text-[var(--ink-tertiary)]" />
          <div className="text-sm font-semibold text-[var(--ink-primary)]">
            Ainda não guardou itens nos Favoritos
          </div>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-[var(--ink-secondary)]">
            Guarde qualquer Meta Build, gere uma build personalizada no Build Generator ou marque Perks e Killers para os consultar num clique durante as partidas.
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('builds')}
              className="pressable rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
            >
              Ver Meta Builds
            </button>
            <button
              type="button"
              onClick={() => onNavigate('perks')}
              className="pressable rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
            >
              Explorar Perks
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {savedBuilds.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
                Builds Guardadas ({savedBuilds.length})
              </h2>
              <div className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                {savedBuilds.map((b) => {
                  const bPerks = b.perkIds
                    .map((id) => perkMap.get(id))
                    .filter((x): x is PerkRecord => Boolean(x));
                  return (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onNavigate('builds', b.id)}
                          className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--crimson-bright)]"
                        >
                          {b.name}
                        </button>
                        <div className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                          {b.playstyle}
                        </div>
                      </div>

                      <div className="flex items-center">
                        {bPerks.map((p) => (
                          <PerkDiamond key={p.id} perk={p} size="xs" />
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPinHudBuild(b.id)}
                          className={`pressable inline-flex h-7 items-center gap-1 rounded border px-2.5 font-mono text-[10px] ${
                            overlay.activeHudBuildId === b.id
                              ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-void)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          <ArrowsInSimple size={12} />
                          <span>{overlay.activeHudBuildId === b.id ? 'NO HUD' : 'FIXAR HUD'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite('build', b.id)}
                          title="Remover dos favoritos"
                          className="pressable flex h-7 w-7 items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] text-[var(--ink-secondary)] hover:text-[var(--crimson-bright)]"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {savedPerks.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
                Perks Favoritas ({savedPerks.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {savedPerks.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate('perks', p.id)}
                      className="flex min-w-0 items-center gap-2.5 text-left"
                    >
                      <PerkDiamond perk={p} size="xs" showTier />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                          {p.name}
                        </div>
                        <div className="truncate text-[11px] text-[var(--ink-secondary)]">
                          {p.characterName}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite('perk', p.id)}
                      aria-label={`Remover ${p.name} dos favoritos`}
                      className="pressable p-1 text-[var(--ink-tertiary)] hover:text-[var(--crimson-bright)]"
                    >
                      <Trash size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(savedKillers.length > 0 || savedSurvivors.length > 0) && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
                Personagens Guardados ({savedKillers.length + savedSurvivors.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {savedKillers.map((k) => (
                  <div
                    key={k.id}
                    className="flex items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate('killers', k.id)}
                      className="flex min-w-0 items-center gap-2.5 text-left"
                    >
                      <CharacterPortrait
                        name={k.name}
                        portraitUrl={k.portraitUrl}
                        role="killer"
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                          {k.name}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                          {k.speedMs} m/s · {k.terrorRadiusM}m
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onPinHudKiller(k.id)}
                        title="Fixar Contra-Intel no HUD"
                        className="pressable rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2 py-1 font-mono text-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      >
                        HUD
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite('killer', k.id)}
                        aria-label={`Remover ${k.name} dos favoritos`}
                        className="pressable p-1 text-[var(--ink-tertiary)] hover:text-[var(--crimson-bright)]"
                      >
                        <Trash size={13} />
                      </button>
                    </div>
                  </div>
                ))}

                {savedSurvivors.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate('survivors', s.id)}
                      className="flex min-w-0 items-center gap-2.5 text-left"
                    >
                      <CharacterPortrait
                        name={s.name}
                        portraitUrl={s.portraitUrl}
                        role="survivor"
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                          {s.name}
                        </div>
                        <div className="truncate text-[10px] text-[var(--ink-tertiary)]">
                          {s.roleArchetype}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite('survivor', s.id)}
                      aria-label={`Remover ${s.name} dos favoritos`}
                      className="pressable p-1 text-[var(--ink-tertiary)] hover:text-[var(--crimson-bright)]"
                    >
                      <Trash size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
