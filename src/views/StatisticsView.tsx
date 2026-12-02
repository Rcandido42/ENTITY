import React, { useState } from 'react';
import { ArrowUpRight, Info } from '@phosphor-icons/react';
import type {
  AppRoute,
  OfficialStatsPeriod,
  RankedStatEntry,
  ShrineState,
} from '@shared/types';
import { ProvenanceBadge } from '../components/ui/ProvenanceBadge';

interface StatisticsViewProps {
  periods: OfficialStatsPeriod[];
  shrine: ShrineState | null;
  onNavigate: (route: AppRoute, entityId?: string) => void;
  onOpenExternal: (url: string) => void;
}

function RankedBarTable({
  title,
  entries,
  maxScale,
  barColor,
  onSelect,
}: {
  title: string;
  entries: RankedStatEntry[];
  maxScale: number;
  barColor: string;
  onSelect: (entry: RankedStatEntry) => void;
}) {
  return (
    <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <h3 className="text-xs font-semibold text-[var(--ink-primary)]">{title}</h3>
      {entries.length === 0 ? (
        <p className="mt-3 text-xs text-[var(--ink-tertiary)]">
          A Behaviour Interactive não publicou dados para esta sub-tabela neste período.
        </p>
      ) : (
        <div className="mt-3.5 space-y-3">
          {entries.map((entry) => {
            const delta =
              entry.previousValue !== undefined && entry.previousValue !== null
                ? Number((entry.metricValue - entry.previousValue).toFixed(1))
                : null;
            const pctWidth = Math.min(100, Math.round((entry.metricValue / maxScale) * 100));

            return (
              <div key={`${entry.rank}-${entry.entityId}`} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => onSelect(entry)}
                    className="flex items-center gap-2 font-medium text-[var(--ink-primary)] hover:text-[var(--crimson-bright)]"
                  >
                    <span className="font-mono text-[11px] text-[var(--ink-tertiary)]">
                      #{entry.rank}
                    </span>
                    <span>{entry.name}</span>
                  </button>

                  <div className="flex items-center gap-2 font-mono text-xs">
                    {delta !== null && (
                      <span
                        className={`text-[10px] ${
                          delta > 0
                            ? 'text-[var(--emerald-ok)]'
                            : delta < 0
                              ? 'text-[#E06C75]'
                              : 'text-[var(--ink-tertiary)]'
                        }`}
                        title={`Anterior (Q1 2025): ${entry.previousValue}%`}
                      >
                        {delta > 0 ? `+${delta}%` : `${delta}%`} vs Q1 25
                      </span>
                    )}
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {entry.metricValue.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-sm bg-[var(--bg-void)]">
                  <div
                    className="h-full rounded-sm transition-[width] duration-200"
                    style={{ width: `${pctWidth}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function StatisticsView({
  periods,
  shrine,
  onNavigate,
  onOpenExternal,
}: StatisticsViewProps) {
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>(periods[0]?.id ?? '');
  const [mmrBracket, setMmrBracket] = useState<'high' | 'broad'>('high');

  const activePeriod =
    periods.find((p) => p.id === selectedPeriodId) ?? periods[0];
  const q1Period = periods.find((p) => p.id === 'bhvr-q1-2025');

  if (!activePeriod) return null;

  const killerPicks =
    mmrBracket === 'high' ? activePeriod.killerPickHighMmr : activePeriod.killerPickBroadMmr;
  const killerKills =
    mmrBracket === 'high' ? activePeriod.killerKillHighMmr : activePeriod.killerKillBroadMmr;
  const survPicks =
    mmrBracket === 'high' ? activePeriod.survivorPickHighMmr : activePeriod.survivorPickBroadMmr;
  const survEscapes =
    mmrBracket === 'high'
      ? activePeriod.survivorEscapeHighMmr
      : activePeriod.survivorEscapeBroadMmr;

  return (
    <div className="h-full overflow-y-auto">
      {/* Header + Period & MMR Controls */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-rail)]/60 px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                Análise Estatística do Meta
              </h1>
              <ProvenanceBadge classification="statistical_official" />
            </div>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {activePeriod.windowLabel} · {activePeriod.highMmrDefinition}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activePeriod.id}
              onChange={(e) => setSelectedPeriodId(e.target.value)}
              aria-label="Selecionar período oficial"
              className="h-8 rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] px-2.5 text-xs text-[var(--ink-primary)] focus:border-[var(--crimson-bright)] focus:outline-none"
            >
              {periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <div className="flex rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] p-0.5">
              <button
                type="button"
                onClick={() => setMmrBracket('high')}
                className={`pressable rounded px-2.5 py-1 font-mono text-[11px] ${
                  mmrBracket === 'high'
                    ? 'bg-[var(--crimson-core)] font-medium text-white'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                HIGH MMR (1.800+)
              </button>
              <button
                type="button"
                onClick={() => setMmrBracket('broad')}
                className={`pressable rounded px-2.5 py-1 font-mono text-[11px] ${
                  mmrBracket === 'broad'
                    ? 'bg-[var(--steel-broad)] font-medium text-white'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                BROAD MMR (500+)
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenExternal(activePeriod.sourceUrl)}
              className="pressable inline-flex h-8 items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <span>Relatório BHVR</span>
              <ArrowUpRight size={12} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Data Integrity & Limitations Notice (Mandatory Requirement) */}
        <div className="flex items-start gap-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <Info size={16} className="mt-0.5 shrink-0 text-[var(--crimson-bright)]" />
          <div className="space-y-1 text-xs text-[var(--ink-secondary)]">
            <div className="font-semibold text-[var(--ink-primary)]">
              Rigor Estatístico & Limitações de Dados Públicos
            </div>
            {activePeriod.methodologyNotes.map((note, idx) => (
              <p key={idx}>{note}</p>
            ))}
          </div>
        </div>

        {/* Regional Most Used Perks & Performance Leaders (H1 2026 Official BHVR) */}
        {activePeriod.regionalHighlights && activePeriod.regionalHighlights.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Perks Mais Utilizadas & Líderes Regionais (Jan – Jun 2026)
              </h2>
              <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                FONTE: BHVR GLOBAL STATS (29/07/2026)
              </span>
            </div>

            <div className="overflow-x-auto rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-rail)] font-mono text-[10px] text-[var(--ink-tertiary)]">
                    <th className="px-4 py-2.5">REGIÃO</th>
                    <th className="px-4 py-2.5">#1 SURVIVOR PERK</th>
                    <th className="px-4 py-2.5">#1 KILLER PERK</th>
                    <th className="px-4 py-2.5">KILLER MAIS USADO</th>
                    <th className="px-4 py-2.5">MAIOR KILL RATE</th>
                    <th className="px-4 py-2.5">MAIOR ESCAPE RATE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {activePeriod.regionalHighlights.map((reg) => (
                    <tr key={reg.region} className="row-interactive">
                      <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">
                        {reg.region}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onNavigate('perks', reg.topSurvivorPerkId)}
                          className="text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--crimson-bright)]"
                        >
                          {reg.topSurvivorPerkName}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onNavigate('perks', reg.topKillerPerkId)}
                          className="text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--crimson-bright)]"
                        >
                          {reg.topKillerPerkName}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-[var(--ink-secondary)]">
                        {reg.mostPickedKillerName}
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--crimson-bright)]">
                        {reg.highestKillRateKillerName} ({reg.highestKillRatePercent}%)
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--emerald-ok)]">
                        {reg.highestEscapeSurvivorName} ({reg.highestEscapePercent}%)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Killers & Survivors Ranked Charts with Period Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <RankedBarTable
            title={`Killers Mais Populares — Pick Rate (${mmrBracket.toUpperCase()} MMR)`}
            entries={killerPicks}
            maxScale={12}
            barColor="#5C7E9E"
            onSelect={(e) => onNavigate('killers', e.entityId)}
          />
          <RankedBarTable
            title={`Killers com Melhores Resultados — Kill Rate (${mmrBracket.toUpperCase()} MMR)`}
            entries={killerKills}
            maxScale={80}
            barColor="#CE2835"
            onSelect={(e) => onNavigate('killers', e.entityId)}
          />
          <RankedBarTable
            title={`Survivors Mais Populares — Pick Rate (${mmrBracket.toUpperCase()} MMR)`}
            entries={survPicks}
            maxScale={12}
            barColor="#7D8CA3"
            onSelect={(e) => onNavigate('survivors', e.entityId)}
          />
          <RankedBarTable
            title={`Survivors com Maior Sobrevivência — Escape Rate (${mmrBracket.toUpperCase()} MMR)`}
            entries={survEscapes}
            maxScale={60}
            barColor="#2E9E6B"
            onSelect={(e) => onNavigate('survivors', e.entityId)}
          />
        </div>

        {/* SWF vs Solo Queue Official Escape Rate Comparison (BHVR Q1 2025 Baseline) */}
        {q1Period?.partyEscapeRates && (
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
                Comparação Solo Queue vs SWF — Taxa de Fuga por Tamanho de Grupo
              </h2>
              <span className="font-mono text-[10px] text-[var(--ink-tertiary)]">
                BHVR JAN–MAR 2025 (OVERALL VS HIGH MMR)
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-4">
              {q1Period.partyEscapeRates.map((p) => (
                <div
                  key={p.partyLabel}
                  className="rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3"
                >
                  <div className="font-mono text-[11px] font-medium text-[var(--ink-primary)]">
                    {p.partyLabel}
                  </div>
                  <div className="mt-2.5 space-y-2 font-mono text-[11px]">
                    <div>
                      <div className="flex justify-between text-[var(--ink-secondary)]">
                        <span>Broad MMR</span>
                        <span>{p.overallEscapeRate}%</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-sm bg-[var(--bg-elevated)]">
                        <div
                          className="h-full rounded-sm bg-[var(--steel-broad)]"
                          style={{ width: `${(p.overallEscapeRate / 60) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[var(--ink-primary)]">
                        <span>High MMR</span>
                        <span className="font-semibold text-[var(--emerald-ok)]">
                          {p.highMmrEscapeRate}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-sm bg-[var(--bg-elevated)]">
                        <div
                          className="h-full rounded-sm bg-[var(--emerald-ok)]"
                          style={{ width: `${(p.highMmrEscapeRate / 60) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* NightLight Live Shrine Usage Tier Snapshot */}
        {shrine && (
          <section className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[var(--ink-primary)]">
                Tendência Comunitária das Perks na Shrine Ativa (Semana #{shrine.week})
              </h2>
              <ProvenanceBadge classification="statistical_community" />
            </div>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {shrine.perks.map((sp) => (
                <div
                  key={sp.id}
                  className="rounded border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3"
                >
                  <div className="text-xs font-medium text-[var(--ink-primary)]">{sp.name}</div>
                  <div className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                    {sp.character}
                  </div>
                  <div className="mt-2 font-mono text-[10px] uppercase text-[var(--amber-shrine)]">
                    TIER DE USO: {sp.usageTier}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
