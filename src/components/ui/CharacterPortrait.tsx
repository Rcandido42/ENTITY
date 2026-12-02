import React, { useEffect, useState } from 'react';
import { ShieldChevron, Skull } from '@phosphor-icons/react';
import type { Role } from '@shared/types';
import { buildProxiedImageUrl } from '../../lib/assetUrl';

interface CharacterPortraitProps {
  name: string;
  portraitUrl: string;
  role: Role;
  size?: 'sm' | 'md' | 'lg';
  dimmed?: boolean;
}

const DIMS = {
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-24 w-20',
};

export function CharacterPortrait({
  name,
  portraitUrl,
  role,
  size = 'md',
  dimmed = false,
}: CharacterPortraitProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [name, portraitUrl]);

  const proxiedSrc = buildProxiedImageUrl(portraitUrl);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded border border-[var(--border-hairline)] bg-[#0D0D12] transition-opacity duration-150 ${DIMS[size]} ${
        dimmed ? 'opacity-55' : 'opacity-100'
      }`}
    >
      {!failed && proxiedSrc ? (
        <img
          src={proxiedSrc}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top select-none"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[var(--bg-surface)] text-[var(--ink-tertiary)]">
          {role === 'killer' ? <Skull size={18} /> : <ShieldChevron size={18} />}
          <span className="font-mono text-[9px]">
            {name
              .replace(/^The\s+/i, '')
              .slice(0, 3)
              .toUpperCase()}
          </span>
        </div>
      )}
    </div>
  );
}
