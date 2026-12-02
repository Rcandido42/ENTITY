import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { GeneratedBuildSynergyLink, PerkRecord } from '@shared/types';
import { PerkDiamond } from './PerkDiamond';

gsap.registerPlugin(useGSAP);

interface DiamondCrucibleProps {
  perks: [PerkRecord, PerkRecord, PerkRecord, PerkRecord];
  perkRoles?: [string, string, string, string];
  synergyLinks?: GeneratedBuildSynergyLink[];
  activePerkId?: string | null;
  onSelectPerk?: (perk: PerkRecord, slotIndex: number) => void;
  compact?: boolean;
}

// Coordinates on a 220x220 viewBox for Top (0), Right (1), Bottom (2), Left (3)
const NODE_COORDS: Array<{ x: number; y: number; posClass: string }> = [
  { x: 110, y: 38, posClass: 'top-1 left-1/2 -translate-x-1/2' },
  { x: 182, y: 110, posClass: 'right-1 top-1/2 -translate-y-1/2' },
  { x: 110, y: 182, posClass: 'bottom-1 left-1/2 -translate-x-1/2' },
  { x: 38, y: 110, posClass: 'left-1 top-1/2 -translate-y-1/2' },
];

export function DiamondCrucible({
  perks,
  perkRoles,
  synergyLinks,
  activePerkId,
  onSelectPerk,
  compact = false,
}: DiamondCrucibleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const links: GeneratedBuildSynergyLink[] =
    synergyLinks && synergyLinks.length > 0
      ? synergyLinks
      : [
          { fromIndex: 0, toIndex: 1, label: 'Sinergia tática' },
          { fromIndex: 1, toIndex: 2, label: 'Continuidade de pressão' },
          { fromIndex: 2, toIndex: 3, label: 'Cobertura defensiva' },
          { fromIndex: 3, toIndex: 0, label: 'Ciclo completo' },
        ];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          motionOk: '(prefers-reduced-motion: no-preference)',
        },
        () => {
          gsap.fromTo(
            '.crucible-node',
            { scale: 0.94, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.22,
              stagger: 0.04,
              ease: 'power3.out',
            }
          );
          gsap.fromTo(
            '.crucible-filament',
            { opacity: 0.15 },
            { opacity: 0.7, duration: 0.28, ease: 'power2.out' }
          );
        }
      );
      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [perks.map((p) => p.id).join('|')] }
  );

  const activeIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : activePerkId
        ? perks.findIndex((p) => p.id === activePerkId)
        : 0;

  const focusedPerk = perks[activeIdx >= 0 ? activeIdx : 0];
  const focusedRole = perkRoles?.[activeIdx >= 0 ? activeIdx : 0];

  return (
    <div ref={containerRef} className="flex flex-col items-center">
      <div className={`relative ${compact ? 'h-44 w-44' : 'h-56 w-56'} shrink-0`}>
        <svg
          viewBox="0 0 220 220"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Precision outer calibration ring */}
          <polygon
            points="110,20 200,110 110,200 20,110"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />
          <circle
            cx="110"
            cy="110"
            r="26"
            fill="rgba(14,14,19,0.9)"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />

          {/* Synergy filaments */}
          {links.map((lk, idx) => {
            const a = NODE_COORDS[lk.fromIndex];
            const b = NODE_COORDS[lk.toIndex];
            if (!a || !b) return null;
            const highlighted =
              hoveredIdx === null || hoveredIdx === lk.fromIndex || hoveredIdx === lk.toIndex;
            return (
              <line
                key={`${lk.fromIndex}-${lk.toIndex}-${idx}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={highlighted ? '#CE2835' : 'rgba(255,255,255,0.12)'}
                strokeWidth={highlighted ? '1.6' : '1'}
                strokeDasharray={highlighted ? undefined : '3 3'}
                className="crucible-filament"
              />
            );
          })}
        </svg>

        {/* Center Core Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--crimson-bright)]">
            4/4
          </span>
        </div>

        {/* 4 Rotated Perk Nodes */}
        {perks.map((perk, idx) => (
          <div
            key={`${perk.id}-${idx}`}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`crucible-node absolute ${NODE_COORDS[idx].posClass}`}
          >
            <PerkDiamond
              perk={perk}
              size={compact ? 'sm' : 'md'}
              selected={activePerkId ? activePerkId === perk.id : hoveredIdx === idx}
              onClick={onSelectPerk ? () => onSelectPerk(perk, idx) : undefined}
              showTier={!compact}
            />
          </div>
        ))}
      </div>

      {focusedPerk && !compact && (
        <div className="mt-2 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-3 py-2 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs font-semibold text-[var(--ink-primary)]">
              {focusedPerk.name}
            </span>
            {focusedRole && (
              <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                · {focusedRole}
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--ink-secondary)]">
            {focusedPerk.descriptionText}
          </p>
        </div>
      )}
    </div>
  );
}
