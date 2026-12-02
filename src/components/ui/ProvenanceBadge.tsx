import React from 'react';
import type { DataClassification } from '@shared/types';

interface ProvenanceBadgeProps {
  classification: DataClassification;
  label?: string;
}

export function ProvenanceBadge({ classification, label }: ProvenanceBadgeProps) {
  if (classification === 'statistical_official') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded border border-[var(--border-crimson)] bg-[var(--crimson-surface)] px-2 py-0.5 font-mono text-[10px] font-medium text-[#F4B4B9]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--crimson-bright)]" />
        {label ?? 'TELEMETRIA OFICIAL BHVR'}
      </span>
    );
  }

  if (classification === 'statistical_community') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded border border-[#D48A29]/40 bg-[#D48A29]/12 px-2 py-0.5 font-mono text-[10px] font-medium text-[#F2C98A]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--amber-shrine)]" />
        {label ?? 'COMUNIDADE NIGHTLIGHT'}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--ink-secondary)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--steel-broad)]" />
      {label ?? 'RECOMENDAÇÃO EDITORIAL'}
    </span>
  );
}
