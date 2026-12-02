import React, { useEffect, useState } from 'react';
import type { MetaTier, PerkRecord } from '@shared/types';
import { buildProxiedImageUrl } from '../../lib/assetUrl';

interface PerkDiamondProps {
  perk: PerkRecord;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  onClick?: () => void;
  showTier?: boolean;
}

const SIZE_MAP = {
  xs: { box: 'h-8 w-8', img: 'h-7 w-7' },
  sm: { box: 'h-10 w-10', img: 'h-9 w-9' },
  md: { box: 'h-13 w-13', img: 'h-11 w-11' },
  lg: { box: 'h-16 w-16', img: 'h-14 w-14' },
};

const TIER_RING: Record<MetaTier, string> = {
  S: 'border-[var(--crimson-bright)] bg-[#1B1014]',
  A: 'border-[#8C3B45] bg-[#16131A]',
  B: 'border-[#4D5A6E] bg-[#13161E]',
  C: 'border-[var(--border-strong)] bg-[var(--bg-surface)]',
  Niche: 'border-[var(--border-hairline)] bg-[var(--bg-void)]',
};

export function PerkDiamond({
  perk,
  size = 'md',
  selected = false,
  onClick,
  showTier = false,
}: PerkDiamondProps) {
  const [failed, setFailed] = useState(false);
  const dims = SIZE_MAP[size];

  useEffect(() => {
    setFailed(false);
  }, [perk.id, perk.iconUrl]);

  const proxiedSrc = buildProxiedImageUrl(perk.iconUrl, perk.fallbackIconUrl);

  const initials = perk.name
    .split(/[\s:]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      title={`${perk.name} (${perk.characterName})`}
      className={`diamond-slot relative inline-flex shrink-0 items-center justify-center p-1.5 ${
        onClick ? 'pressable cursor-pointer' : ''
      }`}
    >
      <div
        className={`diamond-frame relative flex items-center justify-center overflow-hidden border ${dims.box} ${
          selected
            ? 'border-[var(--crimson-bright)] bg-[#261117] shadow-[0_4px_16px_rgba(166,27,38,0.32)]'
            : TIER_RING[perk.metaTier]
        }`}
      >
        {!failed && proxiedSrc ? (
          <img
            src={proxiedSrc}
            alt={perk.name}
            loading="lazy"
            onError={() => setFailed(true)}
            className={`diamond-inner object-contain select-none ${dims.img}`}
          />
        ) : (
          <span className="diamond-inner font-mono text-[10px] font-semibold tracking-tight text-[var(--ink-primary)]">
            {initials}
          </span>
        )}
      </div>

      {showTier && (
        <span
          className={`pointer-events-none absolute -right-0.5 -bottom-0.5 rounded border px-1 py-0 font-mono text-[9px] leading-tight font-semibold ${
            perk.metaTier === 'S'
              ? 'border-[var(--border-crimson)] bg-[#230E13] text-[#F26D78]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-rail)] text-[var(--ink-secondary)]'
          }`}
        >
          {perk.metaTier}
        </span>
      )}
    </Wrapper>
  );
}
