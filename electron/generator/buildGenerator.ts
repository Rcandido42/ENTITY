import type {
  BuildGeneratorInput,
  GeneratedBuildResult,
  GeneratedBuildSynergyLink,
  KillerRecord,
  PerkRecord,
  SurvivorRecord,
} from '../../shared/types';

interface PlaystyleRule {
  preferredTags: string[];
  slotBlueprints: [string, string, string, string];
  titlePrefix: string;
}

const SURVIVOR_PLAYSTYLES: Record<string, PlaystyleRule> = {
  chase: {
    preferredTags: ['chase', 'exhaustion', 'looping', 'info'],
    slotBlueprints: ['Motor de Exhaustion', 'Leitura de Loops', 'Acelerador de Vault/Chase', 'Segurança / Endgame'],
    titlePrefix: 'Protocolo de Perseguição',
  },
  objective: {
    preferredTags: ['gen_speed', 'anti_3gen', 'info', 'tempo'],
    slotBlueprints: ['Pressão de Geradores', 'Quebra de 3-Gen / Info', 'Mobilidade Defensiva', 'Estabilidade de Equipa'],
    titlePrefix: 'Cadência de Objetivos',
  },
  survival: {
    preferredTags: ['anti_tunnel', 'anti_slug', 'survival', 'healing'],
    slotBlueprints: ['Escudo Anti-Tunnel', 'Seguro Anti-Slug / Reset', 'Fuga em Perseguição', 'Viragem Tática'],
    titlePrefix: 'Bastião de Sobrevivência',
  },
  altruism: {
    preferredTags: ['altruism', 'healing', 'saves', 'anti_camp', 'info'],
    slotBlueprints: ['Intervenção / Resgate', 'Aceleração de Cura', 'Consciência de Mapa', 'Reposicionamento'],
    titlePrefix: 'Unidade de Extração',
  },
  stealth: {
    preferredTags: ['stealth', 'info', 'survival', 'healing'],
    slotBlueprints: ['Supressão Acústica/Aura', 'Evasão de Raio', 'Recuperação Autónoma', 'Rota de Fuga'],
    titlePrefix: 'Velo Silencioso',
  },
};

const KILLER_PLAYSTYLES: Record<string, PlaystyleRule> = {
  slowdown: {
    preferredTags: ['regression', 'slowdown', 'gen_block', 'scourge_hook', 'early_game'],
    slotBlueprints: ['Regressão Primária', 'Bloqueio / Controlo Macro', 'Segurança de Abertura', 'Pressão Complementar'],
    titlePrefix: 'Domínio de Regressão',
  },
  aura_snowball: {
    preferredTags: ['info', 'aura', 'early_game', 'exposed', 'mobility'],
    slotBlueprints: ['Abertura / Amplificador de Aura', 'Rastreio Pós-Gancho', 'Regressão de Ritmo', 'Deteção de Proximidade'],
    titlePrefix: 'Caçada de Auras',
  },
  chase_m1: {
    preferredTags: ['chase', 'anti_loop', 'm1_killer', 'regression', 'anti_heal'],
    slotBlueprints: ['Neutralizador de Janelas/Pallets', 'Regressão no Down', 'Desgaste de Cura', 'Travão Passivo'],
    titlePrefix: 'Execução Anti-Loop',
  },
  hex_pressure: {
    preferredTags: ['hex', 'slowdown', 'stealth', 'exposed'],
    slotBlueprints: ['Maldição Principal (Hex)', 'Punição de Purificação', 'Proteção Inicial', 'Âncora de Regressão'],
    titlePrefix: 'Liturgia de Totens',
  },
  endgame: {
    preferredTags: ['endgame', 'exposed', 'gen_block', 'passive'],
    slotBlueprints: ['Ameaça Letal Endgame', 'Contenção de Portões/Gens', 'Pressão Intermédia', 'Mobilidade / Transporte'],
    titlePrefix: 'Sentença Final',
  },
};

const TIER_BASE_SCORE: Record<PerkRecord['metaTier'], number> = {
  S: 34,
  A: 26,
  B: 18,
  C: 11,
  Niche: 7,
};

export function generateCoherentBuild(
  input: BuildGeneratorInput,
  allPerks: PerkRecord[],
  killers: KillerRecord[],
  survivors: SurvivorRecord[]
): GeneratedBuildResult {
  const rolePerks = allPerks.filter((p) => p.role === input.role);
  const availableSet =
    input.onlyAvailablePerkIds && input.onlyAvailablePerkIds.length >= 4
      ? new Set(input.onlyAvailablePerkIds)
      : null;
  const excludeSet = new Set(input.excludePerkIds ?? []);

  let candidatePool = rolePerks.filter((p) => {
    if (excludeSet.has(p.id)) return false;
    if (availableSet && !availableSet.has(p.id)) return false;
    return true;
  });

  if (candidatePool.length < 4) {
    candidatePool = rolePerks.slice();
  }

  const ruleMap = input.role === 'survivor' ? SURVIVOR_PLAYSTYLES : KILLER_PLAYSTYLES;
  const rule =
    ruleMap[input.playstyle] ??
    Object.values(ruleMap)[0];

  const killerChar =
    input.role === 'killer' && input.characterId
      ? killers.find((k) => k.id === input.characterId)
      : undefined;
  const survivorChar =
    input.role === 'survivor' && input.characterId
      ? survivors.find((s) => s.id === input.characterId)
      : undefined;

  const objectiveWords = input.objective
    .toLowerCase()
    .split(/[^a-z0-9à-ú_]+/i)
    .filter((w) => w.length >= 3);

  const seed = Math.abs(input.seedOffset ?? 0);

  // Score initial candidates
  const baseScored = candidatePool.map((perk, idx) => {
    let score = TIER_BASE_SCORE[perk.metaTier] ?? 10;

    for (const tag of rule.preferredTags) {
      if (perk.tags.includes(tag)) score += 14;
    }

    for (const w of objectiveWords) {
      if (
        perk.name.toLowerCase().includes(w) ||
        perk.descriptionText.toLowerCase().includes(w) ||
        perk.tags.some((t) => t.includes(w))
      ) {
        score += 9;
      }
    }

    if (killerChar) {
      if (killerChar.bestPerkIds.includes(perk.id)) score += 20;
      if (killerChar.teachablePerkIds.includes(perk.id)) score += 8;
      // Avoid M1-only perks on Nurse!
      if (
        killerChar.name === 'The Nurse' &&
        (perk.id === 'Surge' || perk.id === 'Sloppy_Butcher' || perk.id === 'Bamboozle')
      ) {
        score -= 35;
      }
    }

    if (survivorChar && survivorChar.teachablePerkIds.includes(perk.id)) {
      score += 10;
    }

    // Controlled variation when user clicks "Gerar Nova Combinação" (seed > 0)
    if (seed > 0) {
      const hash = ((idx + 1) * 2654435761 + seed * 40503) % 19;
      score += hash - 7;
    }

    return { perk, score };
  });

  baseScored.sort((a, b) => b.score - a.score);

  const chosen: PerkRecord[] = [];
  // Pick lead perk (allow seed to rotate among top 4 viable anchors so "Regenerate" always gives fresh valid builds!)
  const anchorIdx = seed > 0 ? seed % Math.min(5, baseScored.length) : 0;
  chosen.push(baseScored[anchorIdx].perk);

  while (chosen.length < 4) {
    let bestNext: PerkRecord | null = null;
    let bestComposite = -Infinity;

    for (let i = 0; i < baseScored.length; i++) {
      const { perk, score } = baseScored[i];
      if (chosen.some((c) => c.id === perk.id)) continue;

      // Anti-synergy guardrails: NEVER stack two Exhaustion perks (except Vigil which is NOT an exhaustion activator)
      const alreadyHasExhaustionActivator = chosen.some(
        (c) =>
          c.isExhaustion &&
          c.id !== 'Vigil' &&
          !c.descriptionText.toLowerCase().includes('recover from the exhausted')
      );
      const isExhaustionActivator =
        perk.isExhaustion &&
        perk.id !== 'Vigil' &&
        !perk.descriptionText.toLowerCase().includes('recover from the exhausted');

      if (alreadyHasExhaustionActivator && isExhaustionActivator) {
        continue;
      }

      // Bonus for direct documented synergy with already-picked perks!
      let synBonus = 0;
      for (const existing of chosen) {
        if (existing.synergyPerkIds.includes(perk.id)) synBonus += 24;
        if (perk.synergyPerkIds.includes(existing.id)) synBonus += 20;
      }

      // Encourage tag diversity across the 4 slots
      const existingTags = new Set(chosen.flatMap((c) => c.tags));
      const freshTags = perk.tags.filter((t) => !existingTags.has(t)).length;
      const jitter = seed > 0 ? ((i * 17 + seed * 13 + chosen.length * 7) % 11) - 4 : 0;

      const composite = score + synBonus + freshTags * 4 + jitter;
      if (composite > bestComposite) {
        bestComposite = composite;
        bestNext = perk;
      }
    }

    if (!bestNext) {
      const fallback = candidatePool.find((p) => !chosen.some((c) => c.id === p.id));
      if (!fallback) break;
      bestNext = fallback;
    }
    chosen.push(bestNext);
  }

  const fourPerks = chosen.slice(0, 4) as [PerkRecord, PerkRecord, PerkRecord, PerkRecord];

  // Build pairwise synergy links for the Diamond Crucible visualizer
  const synergyLinks: GeneratedBuildSynergyLink[] = [];
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      const a = fourPerks[i];
      const b = fourPerks[j];
      if (a.synergyPerkIds.includes(b.id) || b.synergyPerkIds.includes(a.id)) {
        synergyLinks.push({
          fromIndex: i,
          toIndex: j,
          label: `${a.name} + ${b.name}: amplificação direta de efeito`,
        });
      } else {
        const shared = a.tags.filter((t) => b.tags.includes(t) && t !== 'survivor' && t !== 'killer');
        if (shared.length > 0 && synergyLinks.length < 4) {
          synergyLinks.push({
            fromIndex: i,
            toIndex: j,
            label: `${a.name} + ${b.name}: eixo comum (${shared[0].replace(/_/g, ' ')})`,
          });
        }
      }
    }
  }

  if (synergyLinks.length === 0) {
    synergyLinks.push({
      fromIndex: 0,
      toIndex: 1,
      label: `${fourPerks[0].name} estabelece o ritmo para ${fourPerks[1].name}`,
    });
  }

  const tierAvg =
    fourPerks.reduce((acc, p) => acc + (TIER_BASE_SCORE[p.metaTier] ?? 12), 0) / 4;
  const coherenceScore = Math.min(
    99,
    Math.max(76, Math.round(62 + tierAvg * 0.85 + synergyLinks.length * 4))
  );

  const charDisplayName = killerChar?.name ?? survivorChar?.name ?? null;
  const buildName = charDisplayName
    ? `${rule.titlePrefix} — ${charDisplayName}`
    : `${rule.titlePrefix} (${fourPerks[0].name.split(':')[0]})`;

  const overallExplanation = [
    charDisplayName
      ? `Configurada especificamente para ${charDisplayName}:`
      : `Configurada para ${input.role === 'killer' ? 'Killer' : 'Survivor'}:`,
    `${fourPerks[0].name} atua como âncora principal (${rule.slotBlueprints[0].toLowerCase()}), apoiada por ${fourPerks[1].name} e ${fourPerks[2].name} para sustentar consistência a meio da partida.`,
    `${fourPerks[3].name} fecha o quarto vértice prevenindo vulnerabilidades críticas sem conflitos de Exhaustion ou redundância mecânica.`,
  ].join(' ');

  return {
    name: buildName,
    role: input.role,
    characterId: input.characterId ?? null,
    playstyle: input.playstyle,
    objective: input.objective,
    perks: fourPerks,
    perkRoles: rule.slotBlueprints,
    coherenceScore,
    overallExplanation,
    synergyLinks,
  };
}
