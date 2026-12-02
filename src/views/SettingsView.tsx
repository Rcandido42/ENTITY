import React, { useState } from 'react';
import { ArrowsClockwise, ShieldCheck } from '@phosphor-icons/react';
import type { OverlaySettings, SyncSummary } from '@shared/types';

interface SettingsViewProps {
  overlay: OverlaySettings;
  syncSummary: SyncSummary;
  onUpdateOverlay: (patch: Partial<OverlaySettings>) => void;
  onTriggerSync: () => void;
}

export function SettingsView({
  overlay,
  syncSummary,
  onUpdateOverlay,
  onTriggerSync,
}: SettingsViewProps) {
  const [toggleShortcut, setToggleShortcut] = useState(overlay.toggleShortcut);
  const [compactShortcut, setCompactShortcut] = useState(overlay.compactShortcut);
  const [lockShortcut, setLockShortcut] = useState(overlay.lockShortcut);
  const [shortcutSaved, setShortcutSaved] = useState(false);

  const saveShortcuts = () => {
    onUpdateOverlay({
      toggleShortcut: toggleShortcut.trim() || 'Alt+E',
      compactShortcut: compactShortcut.trim() || 'Alt+C',
      lockShortcut: lockShortcut.trim() || 'Alt+L',
    });
    setShortcutSaved(true);
    setTimeout(() => setShortcutSaved(false), 2500);
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
          Configurações do Overlay & Fontes de Dados
        </h1>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          Personalize o comportamento da janela flutuante no Windows, os atalhos globais e a sincronização automática do meta.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Desktop Overlay & Hotkeys */}
        <div className="lg:col-span-6 space-y-5">
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-4">
            <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
              Comportamento da Janela Flutuante (Windows)
            </h2>

            <label className="flex cursor-pointer items-center justify-between text-xs">
              <div>
                <div className="font-medium text-[var(--ink-primary)]">Always on Top</div>
                <div className="text-[11px] text-[var(--ink-secondary)]">
                  Mantém a ENTITY visível sobre Dead by Daylight em modo Borderless Windowed.
                </div>
              </div>
              <input
                type="checkbox"
                checked={overlay.alwaysOnTop}
                onChange={(e) => onUpdateOverlay({ alwaysOnTop: e.target.checked })}
                className="accent-[var(--crimson-bright)]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between text-xs">
              <div>
                <div className="font-medium text-[var(--ink-primary)]">Bloquear Posição</div>
                <div className="text-[11px] text-[var(--ink-secondary)]">
                  Impede arrastar ou redimensionar acidentalmente a janela durante a partida.
                </div>
              </div>
              <input
                type="checkbox"
                checked={overlay.lockedPosition}
                onChange={(e) => onUpdateOverlay({ lockedPosition: e.target.checked })}
                className="accent-[var(--crimson-bright)]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between text-xs">
              <div>
                <div className="font-medium text-[var(--ink-primary)]">
                  Click-Through quando Bloqueada (Ghost HUD)
                </div>
                <div className="text-[11px] text-[var(--ink-secondary)]">
                  Os cliques do rato passam através do overlay para o jogo (desbloqueie com {overlay.lockShortcut}).
                </div>
              </div>
              <input
                type="checkbox"
                checked={overlay.clickThroughWhenLocked}
                onChange={(e) =>
                  onUpdateOverlay({ clickThroughWhenLocked: e.target.checked })
                }
                className="accent-[var(--crimson-bright)]"
              />
            </label>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[var(--ink-primary)]">
                  Opacidade Global da Janela
                </span>
                <span className="font-mono text-[var(--ink-secondary)]">
                  {Math.round(overlay.opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                step={5}
                value={Math.round(overlay.opacity * 100)}
                onChange={(e) =>
                  onUpdateOverlay({ opacity: Number(e.target.value) / 100 })
                }
                className="w-full cursor-pointer accent-[var(--crimson-bright)]"
              />
            </div>
          </section>

          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3.5">
            <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
              Atalhos de Teclado Globais
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] text-[var(--ink-tertiary)]">
                  MOSTRAR / ESCONDER
                </label>
                <input
                  type="text"
                  value={toggleShortcut}
                  onChange={(e) => setToggleShortcut(e.target.value)}
                  className="h-8 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 font-mono text-xs text-[var(--ink-primary)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] text-[var(--ink-tertiary)]">
                  COMPACTO / EXPANDIDO
                </label>
                <input
                  type="text"
                  value={compactShortcut}
                  onChange={(e) => setCompactShortcut(e.target.value)}
                  className="h-8 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 font-mono text-xs text-[var(--ink-primary)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] text-[var(--ink-tertiary)]">
                  BLOQUEAR POSIÇÃO
                </label>
                <input
                  type="text"
                  value={lockShortcut}
                  onChange={(e) => setLockShortcut(e.target.value)}
                  className="h-8 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 font-mono text-xs text-[var(--ink-primary)]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-[var(--ink-tertiary)]">
                Formato Electron Accelerator (ex.: Alt+E, CommandOrControl+Shift+D)
              </span>
              <button
                type="button"
                onClick={saveShortcuts}
                className="pressable rounded border border-[var(--border-crimson)] bg-[var(--crimson-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)]"
              >
                {shortcutSaved ? 'Atalhos Aplicados' : 'Guardar Atalhos'}
              </button>
            </div>
          </section>

          {/* Anti-Cheat & Display Mode Safety Disclosure */}
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--emerald-ok)]">
              <ShieldCheck size={16} />
              <span>Segurança Easy Anti-Cheat (EAC) & Compatibilidade de Ecrã</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              A ENTITY funciona exclusivamente como uma janela Win32 DWM padrão independente. Nunca injeta DLLs, nunca lê ou altera memória do processo DeadByDaylight e nunca modifica ficheiros locais do jogo.
            </p>
            <p className="text-xs leading-relaxed text-[var(--ink-tertiary)]">
              Nota técnica: utilize Dead by Daylight em modo <strong>Borderless Windowed</strong> (padrão no PC). Em Fullscreen Exclusivo, o compositor DWM do Windows é contornado pelo jogo, pelo que overlays externos seguros sem hooks gráficos não são desenhados por cima.
            </p>
          </section>
        </div>

        {/* Right: Auto-Sync & Verified Data Sources */}
        <div className="lg:col-span-6 space-y-5">
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Motor de Sincronização Automática do Meta
                </h2>
                <p className="mt-0.5 font-mono text-[10px] text-[var(--ink-tertiary)]">
                  Última sincronização:{' '}
                  {syncSummary.lastSyncAt
                    ? new Date(syncSummary.lastSyncAt).toLocaleString('pt-PT')
                    : 'Nunca'}
                </p>
              </div>

              <button
                type="button"
                disabled={syncSummary.isSyncing}
                onClick={onTriggerSync}
                className="pressable inline-flex h-8 items-center gap-1.5 rounded border border-[var(--border-crimson)] bg-[var(--crimson-core)] px-3 text-xs font-medium text-white hover:bg-[var(--crimson-bright)] disabled:opacity-50"
              >
                <ArrowsClockwise
                  size={14}
                  className={syncSummary.isSyncing ? 'animate-spin' : ''}
                />
                <span>
                  {syncSummary.isSyncing ? 'A Sincronizar...' : 'Sincronizar Agora'}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--ink-secondary)]">
                Intervalo de atualização em segundo plano
              </span>
              <select
                value={overlay.autoSyncIntervalMinutes}
                onChange={(e) =>
                  onUpdateOverlay({ autoSyncIntervalMinutes: Number(e.target.value) })
                }
                className="h-8 rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 font-mono text-xs text-[var(--ink-primary)]"
              >
                <option value={15}>A cada 15 minutos</option>
                <option value={30}>A cada 30 minutos</option>
                <option value={60}>A cada 60 minutos</option>
                <option value={180}>A cada 3 horas</option>
              </select>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-void)]">
              {syncSummary.sources.map((src) => (
                <div key={src.id} className="p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ink-primary)]">
                      {src.name}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                        src.status === 'online'
                          ? 'bg-[var(--emerald-ok)]/15 text-[#9CE8C4]'
                          : src.status === 'restricted_by_robots'
                            ? 'bg-[var(--amber-shrine)]/15 text-[#F2C98A]'
                            : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {src.status === 'online'
                        ? `ONLINE${src.latencyMs ? ` · ${src.latencyMs}ms` : ''}`
                        : src.status === 'restricted_by_robots'
                          ? 'RESPEITADO (ROBOTS.TXT)'
                          : 'CACHE LOCAL'}
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                    {src.endpointLabel}
                  </div>
                  <p className="text-[11px] leading-snug text-[var(--ink-secondary)]">
                    {src.notes}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
