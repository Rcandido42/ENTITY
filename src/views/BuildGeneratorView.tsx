import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowsClockwise,
  BookmarkSimple,
  Check,
  Flask,
} from '@phosphor-icons/react';
import type {
  AppRoute,
  BuildGeneratorInput,
  GeneratedBuildResult,
  KillerRecord,
  MetaBuild,
  PerkRecord,
  Role,
  SurvivorRecord,
} from '@shared/types';
import { DiamondCrucible } from '../components/ui/DiamondCrucible';
import { PerkDiamond } from '../components/ui/PerkDiamond';

interface BuildGeneratorViewProps {
  perks: PerkRecord[];
  killers: KillerRecord[];
  survivors: SurvivorRecord[];
  onGenerate: (input: BuildGeneratorInput) => Promise<GeneratedBuildResult>;
  onSaveBuild: (
    build: Omit<MetaBuild, 'id' | 'updatedAt' | 'isUserCreated'>
  ) => Promise<MetaBuild>;
  onPinHudBuild: (buildId: string) => void;
  onNavigate: (route: AppRoute, entityId?: string) => void;
}

const SURVIVOR_STYLES = [
  { id: 'chase', label: 'Perseguição & Looping' },
  { id: 'objective', label: 'Pressão de Geradores & Anti 3-Gen' },
  { id: 'survival', label: 'Anti-Tunnel & Sobrevivência' },
  { id: 'altruism', label: 'Altruísmo, Saves & Cura Rápida' },
  { id: 'stealth', label: 'Evasão & Furtividade' },
];

const KILLER_STYLES = [
  { id: 'slowdown', label: 'Controlo Macro & Regressão' },
  { id: 'aura_snowball', label: 'Leitura de Auras & Snowball' },
  { id: 'chase_m1', label: 'Anti-Loop & Pressão M1' },
  { id: 'hex_pressure', label: 'Pressão de Totens (Hex)' },
  { id: 'endgame', label: 'Armadilha de Endgame' },
];

export function BuildGeneratorView({
  perks,
  killers,
  survivors,
  onGenerate,
  onSaveBuild,
  onPinHudBuild,
  onNavigate,
}: BuildGeneratorViewProps) {
  const [role, setRole] = useState<Role>('survivor');
  const [characterId, setCharacterId] = useState<string>('');
  const [playstyle, setPlaystyle] = useState<string>('chase');
  const [objective, setObjective] = useState<string>(
    'Prolongar chases em janelas e garantir conclusão do último gerador'
  );
  const [restrictPerks, setRestrictPerks] = useState<boolean>(false);
  const [ownedCharacterIds, setOwnedCharacterIds] = useState<string[]>([]);
  const [seedOffset, setSeedOffset] = useState<number>(0);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [result, setResult] = useState<GeneratedBuildResult | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const charactersForRole = role === 'killer' ? killers : survivors;
  const stylesForRole = role === 'killer' ? KILLER_STYLES : SURVIVOR_STYLES;

  // Reset character & playstyle cleanly when switching role
  const handleRoleSwitch = (nextRole: Role) => {
    setRole(nextRole);
    setCharacterId('');
    setPlaystyle(nextRole === 'killer' ? 'slowdown' : 'chase');
    setObjective(
      nextRole === 'killer'
        ? 'Travar reparações remotamente enquanto encadeio perseguições curtas'
        : 'Prolongar chases em janelas e garantir conclusão do último gerador'
    );
    setOwnedCharacterIds([]);
    setSeedOffset(0);
    setSavedNotice(null);
  };

  const availablePerkIds = useMemo(() => {
    if (!restrictPerks) return null;
    const allowedCharIds = new Set(ownedCharacterIds);
    return perks
      .filter(
        (p) =>
          p.role === role &&
          (p.characterId === null || allowedCharIds.has(p.characterId))
      )
      .map((p) => p.id);
  }, [restrictPerks, ownedCharacterIds, perks, role]);

  const runGenerator = async (nextSeed: number) => {
    setBusy(true);
    setSavedNotice(null);
    try {
      const generated = await onGenerate({
        role,
        characterId: characterId || null,
        playstyle,
        objective,
        onlyAvailablePerkIds: availablePerkIds,
        seedOffset: nextSeed,
      });
      setResult(generated);
      setCustomTitle(generated.name);
      setSeedOffset(nextSeed);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void runGenerator(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const handleSave = async () => {
    if (!result) return;
    const saved = await onSaveBuild({
      name: customTitle.trim() || result.name,
      role: result.role,
      categories: [result.role, 'specialized'],
      perkIds: result.perks.map((p) => p.id) as [string, string, string, string],
      recommendedCharacterIds: result.characterId ? [result.characterId] : [],
      playstyle:
        stylesForRole.find((s) => s.id === result.playstyle)?.label ?? result.playstyle,
      objective: result.objective,
      rating: Number((result.coherenceScore / 20).toFixed(1)),
      tier: result.coherenceScore >= 90 ? 'S' : 'A',
      synergyBreakdown: result.overallExplanation,
      perkRoles: result.perkRoles,
      sourceName: 'Gerador Tático ENTITY (Guardada pelo Utilizador)',
      classification: 'editorial',
      patchTarget: '10.3.1',
    });
    onPinHudBuild(saved.id);
    setSavedNotice(`Build "${saved.name}" guardada nos Favoritos e fixada no HUD.`);
  };

  const toggleOwnedChar = (cid: string) => {
    setOwnedCharacterIds((prev) =>
      prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid]
    );
  };

  return (
    <div className="grid h-full grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[var(--border-hairline)] overflow-hidden">
      {/* Left Configuration Form */}
      <div className="md:col-span-5 overflow-y-auto p-6 space-y-5">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
            Gerador de Builds Coerentes
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Combina quatro perks sem conflitos de Exhaustion, otimizando sinergia direta para o seu estilo e personagem.
          </p>
        </div>

        {/* Role Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-[var(--ink-primary)]">
            Função na Partida
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['survivor', 'killer'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleSwitch(r)}
                className={`pressable h-9 rounded border text-xs font-medium uppercase ${
                  role === r
                    ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Character Selector */}
        <div className="space-y-2">
          <label
            htmlFor="gen-character"
            className="block text-xs font-medium text-[var(--ink-primary)]"
          >
            Personagem Alvo (Opcional)
          </label>
          <select
            id="gen-character"
            value={characterId}
            onChange={(e) => setCharacterId(e.target.value)}
            className="h-9 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-3 text-xs text-[var(--ink-primary)] focus:border-[var(--crimson-bright)] focus:outline-none"
          >
            <option value="">Qualquer {role === 'killer' ? 'Killer' : 'Survivor'}</option>
            {charactersForRole.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Playstyle Selector */}
        <div className="space-y-2">
          <label
            htmlFor="gen-playstyle"
            className="block text-xs font-medium text-[var(--ink-primary)]"
          >
            Estilo de Jogo
          </label>
          <select
            id="gen-playstyle"
            value={playstyle}
            onChange={(e) => setPlaystyle(e.target.value)}
            className="h-9 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-3 text-xs text-[var(--ink-primary)] focus:border-[var(--crimson-bright)] focus:outline-none"
          >
            {stylesForRole.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
        </div>

        {/* Objective Input */}
        <div className="space-y-2">
          <label
            htmlFor="gen-objective"
            className="block text-xs font-medium text-[var(--ink-primary)]"
          >
            Objetivo Tático da Build
          </label>
          <input
            id="gen-objective"
            type="text"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="Ex.: evitar tunnel, proteger 3-gen, vaults rápidos..."
            className="h-9 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)] focus:border-[var(--crimson-bright)] focus:outline-none"
          />
        </div>

        {/* Owned / Available Perks Filter */}
        <div className="space-y-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-[var(--ink-primary)]">
            <span>Filtrar Perks Disponíveis (Personagens Desbloqueados)</span>
            <input
              type="checkbox"
              checked={restrictPerks}
              onChange={(e) => setRestrictPerks(e.target.checked)}
              className="accent-[var(--crimson-bright)]"
            />
          </label>
          <p className="text-[11px] text-[var(--ink-secondary)]">
            As perks gerais gratuitas estão sempre incluídas. Selecione os personagens cujas teachables possui:
          </p>

          {restrictPerks && (
            <div className="mt-2 max-h-36 overflow-y-auto grid grid-cols-2 gap-1.5 pr-1">
              {charactersForRole.map((c) => {
                const checked = ownedCharacterIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleOwnedChar(c.id)}
                    className={`pressable flex items-center justify-between rounded border px-2 py-1 text-left text-[11px] ${
                      checked
                        ? 'border-[var(--border-crimson)] bg-[var(--crimson-surface)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-void)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <span className="truncate">{c.name}</span>
                    {checked && <Check size={11} className="shrink-0 text-[var(--crimson-bright)]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => void runGenerator(0)}
            className="pressable inline-flex h-9 flex-1 items-center justify-center gap-2 rounded border border-[var(--border-crimson)] bg-[var(--crimson-core)] px-4 text-xs font-medium text-white hover:bg-[var(--crimson-bright)] disabled:opacity-50"
          >
            <Flask size={15} />
            <span>Calcular Build Ideal</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => void runGenerator(seedOffset + 1)}
            className="pressable inline-flex h-9 items-center justify-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-xs text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <ArrowsClockwise size={14} />
            <span>Nova Combinação</span>
          </button>
        </div>
      </div>

      {/* Right Result & Synergy Analysis */}
      <div className="md:col-span-7 overflow-y-auto p-6">
        {result ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div className="flex-1 min-w-60 space-y-1.5">
                <label
                  htmlFor="custom-build-name"
                  className="block font-mono text-[10px] text-[var(--ink-tertiary)]"
                >
                  NOME DA BUILD GERADA (EDITÁVEL ANTES DE GUARDAR)
                </label>
                <input
                  id="custom-build-name"
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="h-8 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 text-sm font-semibold text-[var(--ink-primary)] focus:border-[var(--crimson-bright)] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                    ÍNDICE DE SINERGIA
                  </div>
                  <div className="font-mono text-lg font-semibold text-[var(--crimson-bright)]">
                    {result.coherenceScore}/100
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleSave()}
                  className="pressable inline-flex h-9 items-center gap-1.5 rounded border border-[var(--border-crimson)] bg-[var(--crimson-surface)] px-3.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[#A61B26]/30"
                >
                  <BookmarkSimple size={14} />
                  <span>Guardar & Fixar HUD</span>
                </button>
              </div>
            </div>

            {savedNotice && (
              <div className="rounded border border-[var(--emerald-ok)]/40 bg-[var(--emerald-ok)]/10 px-3.5 py-2 text-xs text-[#9CE8C4]">
                {savedNotice}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex justify-center">
                <DiamondCrucible
                  perks={result.perks}
                  perkRoles={result.perkRoles}
                  synergyLinks={result.synergyLinks}
                  onSelectPerk={(p) => onNavigate('perks', p.id)}
                />
              </div>

              <div className="md:col-span-7 space-y-4">
                <div>
                  <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Justificação Tática da Sinergia
                  </h2>
                  <p className="selectable-prose mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {result.overallExplanation}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    Ligações Ativas no Crucible
                  </h3>
                  <ul className="space-y-1 font-mono text-[11px] text-[var(--ink-secondary)]">
                    {result.synergyLinks.map((lk, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--crimson-bright)]" />
                        <span>{lk.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Detailed 4-Perk Breakdown */}
            <div className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {result.perks.map((perk, idx) => (
                <div key={perk.id} className="flex items-start gap-3.5 p-3.5">
                  <PerkDiamond
                    perk={perk}
                    size="sm"
                    showTier
                    onClick={() => onNavigate('perks', perk.id)}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('perks', perk.id)}
                        className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--crimson-bright)]"
                      >
                        {perk.name}
                      </button>
                      <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                        {result.perkRoles[idx]} · {perk.characterName}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                      {perk.descriptionText}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
