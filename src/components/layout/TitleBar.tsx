import React from 'react';
import {
  ArrowsClockwise,
  ArrowsInSimple,
  ArrowsOutSimple,
  LockSimple,
  LockSimpleOpen,
  MagnifyingGlass,
  Minus,
  PushPin,
  PushPinSlash,
  Square,
  X,
} from '@phosphor-icons/react';
import type { OverlaySettings, SyncSummary } from '@shared/types';
import { EntityMark } from '../ui/EntityMark';

interface TitleBarProps {
  overlay: OverlaySettings;
  sync: SyncSummary;
  onOpenSearch: () => void;
  onTriggerSync: () => void;
  onUpdateOverlay: (patch: Partial<OverlaySettings>) => void;
  onWindowControl: (action: 'minimize' | 'maximize' | 'close') => void;
}

export function TitleBar({
  overlay,
  sync,
  onOpenSearch,
  onTriggerSync,
  onUpdateOverlay,
  onWindowControl,
}: TitleBarProps) {
  return (
    <header className="app-drag flex h-11 shrink-0 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-rail)]/95 px-3">
      {/* Brand + Live Patch Status */}
      <div className="flex items-center gap-2.5">
        <EntityMark size={20} className="text-[var(--ink-primary)]" />
        <div className="flex items-baseline gap-2">
          <span className="text-[13px] font-semibold tracking-[0.14em] text-[var(--ink-primary)]">
            ENTITY
          </span>
          <span className="font-mono text-[11px] text-[var(--ink-tertiary)]">
            PATCH {sync.latestPatchVersion || '10.3.1'}
          </span>
        </div>

        <span
          className="ml-1 inline-flex items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]"
          title={
            sync.lastSyncAt
              ? `Última sincronização: ${new Date(sync.lastSyncAt).toLocaleString('pt-PT')}`
              : 'Cache local pronta'
          }
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              sync.isSyncing ? 'animate-pulse bg-[var(--amber-shrine)]' : 'bg-[var(--emerald-ok)]'
            }`}
          />
          {sync.isSyncing ? 'A SINCRONIZAR' : 'META ATIVO'}
        </span>
      </div>

      {/* Global Command Search Trigger */}
      {!overlay.compactMode && (
        <button
          type="button"
          onClick={onOpenSearch}
          className="app-no-drag pressable flex h-7 w-72 items-center justify-between rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 text-xs text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
        >
          <span className="flex items-center gap-2">
            <MagnifyingGlass size={13} weight="regular" />
            <span>Pesquisar perks, killers, builds...</span>
          </span>
          <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-tertiary)]">
            Ctrl+K
          </kbd>
        </button>
      )}

      {/* Overlay Controls + Window Actions */}
      <div className="app-no-drag flex items-center gap-1">
        {!overlay.compactMode && (
          <div
            className="mr-1.5 flex items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2 py-1"
            title="Transparência da janela overlay"
          >
            <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">OPAC</span>
            <input
              type="range"
              min={40}
              max={100}
              step={5}
              value={Math.round(overlay.opacity * 100)}
              onChange={(e) => onUpdateOverlay({ opacity: Number(e.target.value) / 100 })}
              aria-label="Transparência da janela"
              className="h-1 w-14 cursor-pointer accent-[var(--crimson-bright)]"
            />
            <span className="w-7 text-right font-mono text-[10px] text-[var(--ink-secondary)]">
              {Math.round(overlay.opacity * 100)}%
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onTriggerSync}
          disabled={sync.isSyncing}
          title="Sincronizar fontes do meta agora"
          className="pressable flex h-7 w-7 items-center justify-center rounded border border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] disabled:opacity-45"
        >
          <ArrowsClockwise size={14} className={sync.isSyncing ? 'animate-spin' : ''} />
        </button>

        <button
          type="button"
          onClick={() => onUpdateOverlay({ alwaysOnTop: !overlay.alwaysOnTop })}
          title={`Always on Top (${overlay.alwaysOnTop ? 'Ativo' : 'Inativo'})`}
          className={`pressable flex h-7 items-center gap-1 rounded border px-2 font-mono text-[10px] ${
            overlay.alwaysOnTop
              ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
              : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)]'
          }`}
        >
          {overlay.alwaysOnTop ? <PushPin size={13} /> : <PushPinSlash size={13} />}
          <span>TOP</span>
        </button>

        <button
          type="button"
          onClick={() => onUpdateOverlay({ lockedPosition: !overlay.lockedPosition })}
          title={`Bloquear posição (${overlay.lockShortcut})`}
          className={`pressable flex h-7 items-center gap-1 rounded border px-2 font-mono text-[10px] ${
            overlay.lockedPosition
              ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
              : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)]'
          }`}
        >
          {overlay.lockedPosition ? <LockSimple size={13} /> : <LockSimpleOpen size={13} />}
          <span>{overlay.lockedPosition ? 'LOCKED' : 'LOCK'}</span>
        </button>

        <button
          type="button"
          onClick={() => onUpdateOverlay({ compactMode: !overlay.compactMode })}
          title={
            overlay.compactMode
              ? `Expandir workspace (${overlay.compactShortcut})`
              : `Modo compacto in-game (${overlay.compactShortcut})`
          }
          className="pressable flex h-7 items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono text-[10px] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
        >
          {overlay.compactMode ? <ArrowsOutSimple size={13} /> : <ArrowsInSimple size={13} />}
          <span>{overlay.compactMode ? 'EXPANDIR' : 'HUD'}</span>
        </button>

        <div className="mx-1 h-4 w-px bg-[var(--border-hairline)]" />

        <button
          type="button"
          onClick={() => onWindowControl('minimize')}
          aria-label="Minimizar janela"
          className="pressable flex h-7 w-7 items-center justify-center rounded text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
        >
          <Minus size={13} />
        </button>
        {!overlay.compactMode && (
          <button
            type="button"
            onClick={() => onWindowControl('maximize')}
            aria-label="Maximizar ou restaurar janela"
            className="pressable flex h-7 w-7 items-center justify-center rounded text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
          >
            <Square size={12} />
          </button>
        )}
        <button
          type="button"
          onClick={() => onWindowControl('close')}
          aria-label="Fechar aplicação"
          className="pressable flex h-7 w-7 items-center justify-center rounded text-[var(--ink-secondary)] hover:bg-[var(--crimson-core)] hover:text-white"
        >
          <X size={13} />
        </button>
      </div>
    </header>
  );
}
