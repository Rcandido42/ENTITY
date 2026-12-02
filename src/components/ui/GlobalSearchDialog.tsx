import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MagnifyingGlass, X } from '@phosphor-icons/react';
import type {
  AppRoute,
  KillerRecord,
  MetaBuild,
  PerkRecord,
  SurvivorRecord,
} from '@shared/types';
import { PerkDiamond } from './PerkDiamond';
import { CharacterPortrait } from './CharacterPortrait';

interface GlobalSearchDialogProps {
  open: boolean;
  perks: PerkRecord[];
  killers: KillerRecord[];
  survivors: SurvivorRecord[];
  builds: MetaBuild[];
  onClose: () => void;
  onNavigateEntity: (route: AppRoute, entityId?: string) => void;
}

export function GlobalSearchDialog({
  open,
  perks,
  killers,
  survivors,
  builds,
  onClose,
  onNavigateEntity,
}: GlobalSearchDialogProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        perks: perks.filter((p) => p.metaTier === 'S').slice(0, 6),
        killers: killers.slice(0, 4),
        survivors: survivors.slice(0, 4),
        builds: builds.slice(0, 4),
      };
    }
    return {
      perks: perks
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.characterName.toLowerCase().includes(q) ||
            p.descriptionText.toLowerCase().includes(q)
        )
        .slice(0, 8),
      killers: killers
        .filter((k) => k.name.toLowerCase().includes(q) || k.powerName.toLowerCase().includes(q))
        .slice(0, 5),
      survivors: survivors.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 5),
      builds: builds
        .filter((b) => b.name.toLowerCase().includes(q) || b.playstyle.toLowerCase().includes(q))
        .slice(0, 5),
    };
  }, [query, perks, killers, survivors, builds]);

  if (!open) return null;

  const totalCount =
    results.perks.length +
    results.killers.length +
    results.survivors.length +
    results.builds.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pesquisa global ENTITY"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 pt-16 px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[76vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-rail)] shadow-[0_24px_64px_rgba(0,0,0,0.78)]"
      >
        {/* Instant Raycast-style input (no entry lag per emil-design-eng) */}
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-[var(--border-hairline)] px-4">
          <MagnifyingGlass size={16} className="text-[var(--crimson-bright)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar perk, killer, survivor, poder ou meta build..."
            className="h-full flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pesquisa"
            className="pressable rounded p-1 text-[var(--ink-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {totalCount === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                Nenhum registo encontrado para "{query}"
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Experimente pesquisar pelo nome inglês da perk (ex.: Pain Resonance, Lithe), personagem ou estilo de jogo.
              </p>
            </div>
          )}

          {results.builds.length > 0 && (
            <div className="p-3">
              <div className="mb-1.5 px-2 font-mono text-[10px] font-medium text-[var(--ink-tertiary)]">
                META BUILDS
              </div>
              <div className="flex flex-col gap-0.5">
                {results.builds.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onNavigateEntity('builds', b.id);
                      onClose();
                    }}
                    className="row-interactive flex items-center justify-between rounded px-2.5 py-2 text-left"
                  >
                    <div>
                      <div className="text-xs font-medium text-[var(--ink-primary)]">{b.name}</div>
                      <div className="text-[11px] text-[var(--ink-secondary)]">{b.playstyle}</div>
                    </div>
                    <span className="font-mono text-[10px] text-[var(--ink-tertiary)] uppercase">
                      {b.role} · TIER {b.tier}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.perks.length > 0 && (
            <div className="p-3">
              <div className="mb-1.5 px-2 font-mono text-[10px] font-medium text-[var(--ink-tertiary)]">
                PERKS ({results.perks.length})
              </div>
              <div className="flex flex-col gap-0.5">
                {results.perks.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onNavigateEntity('perks', p.id);
                      onClose();
                    }}
                    className="row-interactive flex items-center justify-between rounded px-2 py-1.5 text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <PerkDiamond perk={p} size="xs" />
                      <div>
                        <div className="text-xs font-medium text-[var(--ink-primary)]">{p.name}</div>
                        <div className="text-[11px] text-[var(--ink-secondary)]">
                          {p.characterName}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-[var(--ink-tertiary)] uppercase">
                      {p.role} · {p.metaTier}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(results.killers.length > 0 || results.survivors.length > 0) && (
            <div className="p-3">
              <div className="mb-1.5 px-2 font-mono text-[10px] font-medium text-[var(--ink-tertiary)]">
                PERSONAGENS
              </div>
              <div className="grid grid-cols-2 gap-1">
                {results.killers.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => {
                      onNavigateEntity('killers', k.id);
                      onClose();
                    }}
                    className="row-interactive flex items-center gap-2.5 rounded px-2 py-1.5 text-left"
                  >
                    <CharacterPortrait
                      name={k.name}
                      portraitUrl={k.portraitUrl}
                      role="killer"
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                        {k.name}
                      </div>
                      <div className="truncate font-mono text-[10px] text-[var(--ink-tertiary)]">
                        KILLER · {k.powerName}
                      </div>
                    </div>
                  </button>
                ))}
                {results.survivors.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onNavigateEntity('survivors', s.id);
                      onClose();
                    }}
                    className="row-interactive flex items-center gap-2.5 rounded px-2 py-1.5 text-left"
                  >
                    <CharacterPortrait
                      name={s.name}
                      portraitUrl={s.portraitUrl}
                      role="survivor"
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-[var(--ink-primary)]">
                        {s.name}
                      </div>
                      <div className="truncate font-mono text-[10px] text-[var(--ink-tertiary)]">
                        SURVIVOR
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
