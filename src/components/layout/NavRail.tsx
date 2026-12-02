import React from 'react';
import {
  BookmarkSimple,
  ChartBarHorizontal,
  Compass,
  Diamond,
  Flask,
  GearSix,
  ShieldChevron,
  Skull,
  Stack,
} from '@phosphor-icons/react';
import type { AppRoute } from '@shared/types';

interface NavRailProps {
  activeRoute: AppRoute;
  favoritesCount: number;
  perksCount: number;
  onSelectRoute: (route: AppRoute) => void;
}

const NAV_ITEMS: Array<{
  id: AppRoute;
  label: string;
  shortCode: string;
  icon: React.ComponentType<{ size?: number; weight?: 'regular' | 'fill'; className?: string }>;
}> = [
  { id: 'home', label: 'Home', shortCode: 'PULSO', icon: Compass },
  { id: 'builds', label: 'Meta Builds', shortCode: 'META', icon: Stack },
  { id: 'perks', label: 'Perks', shortCode: 'DB', icon: Diamond },
  { id: 'killers', label: 'Killers', shortCode: '1V4', icon: Skull },
  { id: 'survivors', label: 'Survivors', shortCode: 'SURV', icon: ShieldChevron },
  { id: 'statistics', label: 'Statistics', shortCode: 'BHVR', icon: ChartBarHorizontal },
  { id: 'generator', label: 'Build Generator', shortCode: 'LAB', icon: Flask },
  { id: 'favorites', label: 'Favorites', shortCode: 'GUARD', icon: BookmarkSimple },
  { id: 'settings', label: 'Settings', shortCode: 'OVL', icon: GearSix },
];

export function NavRail({
  activeRoute,
  favoritesCount,
  perksCount,
  onSelectRoute,
}: NavRailProps) {
  return (
    <aside
      aria-label="Navegação principal"
      className="flex w-52 shrink-0 flex-col justify-between border-r border-[var(--border-hairline)] bg-[var(--bg-rail)] py-3"
    >
      <nav className="flex flex-col gap-0.5 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          const badge =
            item.id === 'favorites' && favoritesCount > 0
              ? String(favoritesCount)
              : item.id === 'perks' && perksCount > 0
                ? String(perksCount)
                : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectRoute(item.id)}
              className={`pressable group relative flex h-9 w-full items-center justify-between rounded px-2.5 text-left text-[13px] ${
                isActive
                  ? 'bg-[var(--bg-elevated)] font-medium text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isActive && (
                <span className="absolute top-1.5 bottom-1.5 left-0 w-px bg-[var(--crimson-bright)]" />
              )}
              <span className="flex items-center gap-2.5">
                <Icon
                  size={16}
                  weight="regular"
                  className={
                    isActive
                      ? 'text-[var(--crimson-bright)]'
                      : 'text-[var(--ink-tertiary)] group-hover:text-[var(--ink-secondary)]'
                  }
                />
                <span>{item.label}</span>
              </span>
              <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                {badge ?? item.shortCode}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="mx-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] p-2.5">
        <div className="flex items-center justify-between font-mono text-[10px] text-[var(--ink-secondary)]">
          <span>EAC SAFE OVERLAY</span>
          <span className="text-[var(--emerald-ok)]">PASSIVO</span>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-[var(--ink-tertiary)]">
          Janela DWM independente para Borderless Windowed. Sem injeção ou leitura de memória.
        </p>
      </div>
    </aside>
  );
}
