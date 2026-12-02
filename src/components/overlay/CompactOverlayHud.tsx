import React, { useMemo, useState } from 'react';
import {
  ArrowsOutSimple,
  LockSimple,
  LockSimpleOpen,
  Skull,
  Stack,
} from '@phosphor-icons/react';
import type {
  KillerRecord,
  MetaBuild,
  OverlaySettings,
  PerkRecord,
} from '@shared/types';
import { PerkDiamond } from '../ui/PerkDiamond';
import { EntityMark } from '../ui/EntityMark';

interface CompactOverlayHudProps {
  overlay: OverlaySettings;
  builds: MetaBuild[];
  perks: PerkRecord[];
  killers: KillerRecord[];
  onUpdateOverlay: (patch: Partial<OverlaySettings>) => void;
}

export function CompactOverlayHud({
  overlay,
  builds,
  perks,
  killers,
  onUpdateOverlay,
}: CompactOverlayHudProps) {
  const [hudTab, setHudTab] = useState<'build' | 'killer'>('build');
  const [inspectedIdx, setInspectedIdx] = useState<number>(0);

  const perkMap = useMemo(() => new Map(perks.map((p) => [p.id, p])), [perks]);

  const activeBuild =
    builds.find((b) => b.id === overlay.activeHudBuildId) ?? builds[0] ?? null;
  const activePerks = useMemo(() => {
    if (!activeBuild) return [];
    return activeBuild.perkIds
      .map((id) => perkMap.get(id))
      .filter((x): x is PerkRecord => Boolean(x));
  }, [activeBuild, perkMap]);

  const activeKiller =
    killers.find((k) => k.id === overlay.activeHudKillerId) ?? killers[0] ?? null;

  const focusedPerk = activePerks[inspectedIdx] ?? activePerks[0];

  return (
    <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-md border border-[var(--border-strong)] bg-[#09090CEB] text-[var(--ink-primary)] shadow-[0_12px_36px_rgba(0,0,0,0.8)]">
      {/* Compact Drag Strip */}
      <div className="app-drag flex h-8 shrink-0 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-rail)] px-2.5">
        <div className="flex items-center gap-1.5">
          <EntityMark size={15} />
          <span className="font-mono text-[10px] font-semibold tracking-widest">
            ENTITY HUD
          </span>
        </div>

        <div className="app-no-drag flex items-center gap-1">
          <button
            type="button"
            onClick={() => setHudTab('build')}
            className={`pressable inline-flex h-5 items-center gap-1 rounded px-1.5 font-mono text-[9px] ${
              hudTab === 'build'
                ? 'bg-[var(--crimson-core)] text-white'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Stack size={11} />
            <span>BUILD</span>
          </button>

          <button
            type="button"
            onClick={() => setHudTab('killer')}
            className={`pressable inline-flex h-5 items-center gap-1 rounded px-1.5 font-mono text-[9px] ${
              hudTab === 'killer'
                ? 'bg-[var(--crimson-core)] text-white'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Skull size={11} />
            <span>KILLER</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateOverlay({ lockedPosition: !overlay.lockedPosition })
            }
            title={`Bloquear posição (${overlay.lockShortcut})`}
            className={`pressable flex h-5 w-5 items-center justify-center rounded ${
              overlay.lockedPosition
                ? 'text-[var(--crimson-bright)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            {overlay.lockedPosition ? <LockSimple size={12} /> : <LockSimpleOpen size={12} />}
          </button>

          <button
            type="button"
            onClick={() => onUpdateOverlay({ compactMode: false })}
            title={`Expandir aplicação (${overlay.compactShortcut})`}
            className="pressable flex h-5 items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 font-mono text-[9px] text-[var(--ink-primary)]"
          >
            <ArrowsOutSimple size={11} />
            <span>FULL</span>
          </button>
        </div>
      </div>

      {/* Compact Content Body */}
      {hudTab === 'build' && activeBuild ? (
        <div className="flex flex-1 items-center gap-3 px-3 py-2">
          <div className="flex shrink-0 items-center">
            {activePerks.map((perk, idx) => (
              <PerkDiamond
                key={perk.id}
                perk={perk}
                size="xs"
                selected={inspectedIdx === idx}
                onClick={() => setInspectedIdx(idx)}
              />
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <select
                value={activeBuild.id}
                onChange={(e) => onUpdateOverlay({ activeHudBuildId: e.target.value })}
                aria-label="Selecionar build ativa no HUD"
                className="min-w-0 flex-1 truncate rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-primary)] focus:outline-none"
              >
                {builds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <span className="font-mono text-[9px] text-[var(--crimson-bright)]">
                T-{activeBuild.tier}
              </span>
            </div>

            {focusedPerk && (
              <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-[var(--ink-secondary)]">
                <strong className="text-[var(--ink-primary)]">{focusedPerk.name}:</strong>{' '}
                {focusedPerk.descriptionText}
              </p>
            )}
          </div>
        </div>
      ) : activeKiller ? (
        <div className="flex flex-1 flex-col justify-center px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <select
              value={activeKiller.id}
              onChange={(e) => onUpdateOverlay({ activeHudKillerId: e.target.value })}
              aria-label="Selecionar Killer adversário"
              className="max-w-[200px] truncate rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-primary)] focus:outline-none"
            >
              {killers.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>

            <span className="font-mono text-[10px] text-[var(--crimson-bright)]">
              {activeKiller.speedMs} m/s · TR {activeKiller.terrorRadiusM}m
            </span>
          </div>

          <p className="mt-1.5 line-clamp-2 text-[10px] leading-snug text-[var(--ink-secondary)]">
            <strong className="text-[#E06C75]">Counterplay:</strong>{' '}
            {activeKiller.weaknesses[0] ?? activeKiller.strategies[0]}
          </p>
        </div>
      ) : null}
    </div>
  );
}
