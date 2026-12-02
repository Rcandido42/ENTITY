import type {
  AddonRecord,
  KillerRecord,
  MetaTier,
  PatchNoteRecord,
  PerkHistoryItem,
  PerkRecord,
  Role,
  ShrinePerkEntry,
  ShrineState,
  SurvivorRecord,
} from '../../shared/types';
import {
  NightlightShrineSchema,
  SteamNewsSchema,
  TrickyAddonSchema,
  TrickyCharacterSchema,
  TrickyItemSchema,
  TrickyPerkSchema,
} from '../../shared/schemas';
import {
  CURATED_PERK_INTEL,
  KILLER_TACTICAL_PROFILES,
} from '../data/curatedKnowledge';
import {
  OFFICIAL_REGIONAL_TOP_PERKS,
  OFFICIAL_STATS_PERIODS,
  nlPerkImg,
} from '../data/officialStatsDataset';

export function toSlugId(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function toNightlightSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`:]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function resolveWikiImageFromAssetPath(
  rawPath: string | null | undefined,
  kind: 'perk' | 'portrait' | 'addon'
): string {
  if (!rawPath) return '';
  const base = rawPath.split('/').pop()?.replace(/\.png$/i, '') ?? '';
  if (!base) return '';

  if (kind === 'perk') {
    const normalized = base.replace(/^iconPerks_/i, 'IconPerks_');
    return `https://deadbydaylight.wiki.gg/images/${normalized}.png`;
  }
  if (kind === 'addon') {
    const normalized = base.replace(/^iconAddon_/i, 'IconAddon_');
    return `https://deadbydaylight.wiki.gg/images/${normalized}.png`;
  }
  return `https://deadbydaylight.wiki.gg/images/${base}.png`;
}

export function interpolateTunables(
  rawHtml: string,
  tunables?: Record<string, (string | number)[]> | null
): string {
  if (!rawHtml) return '';
  const map = new Map<string, string>();
  const orderedValues: string[] = [];

  if (tunables) {
    for (const [k, arr] of Object.entries(tunables)) {
      const formatted = Array.isArray(arr) ? arr.join('/') : String(arr);
      map.set(k.toLowerCase(), formatted);
      orderedValues.push(formatted);
    }
  }

  let out = rawHtml.replace(/\{Tunable\.([^}]+)\}/gi, (_match, inner: string) => {
    const lastSeg = inner.split('.').pop()?.toLowerCase() ?? '';
    const val =
      map.get(lastSeg) ??
      map.get(`${lastSeg}%`) ??
      map.get(lastSeg.replace(/%$/, '')) ??
      map.get(inner.toLowerCase());
    if (val) return `<b>${val}</b>`;
    // Fallback for minor omitted keys like VaultSpeed when removed in latest patch
    if (lastSeg.includes('speed')) return '<b>0</b>';
    return '<b>—</b>';
  });

  out = out.replace(/\{Keyword\.([^}]+)\}/gi, (_m, kw: string) => {
    const human = kw.replace(/([a-z])([A-Z])/g, '$1 $2');
    return `<b>${human}</b>`;
  });

  const inputMap: Record<string, string> = {
    activatablebutton1: 'Active Ability button 1',
    activatablebutton2: 'Active Ability button 2',
    secondaryaction: 'Secondary Action button',
    interaction: 'Interaction button',
  };
  out = out.replace(/\{Input\.([^}]+)\}/gi, (_m, inp: string) => {
    const label =
      inputMap[inp.toLowerCase()] ?? inp.replace(/([a-z])([A-Z0-9])/g, '$1 $2');
    return `<i>${label}</i>`;
  });

  out = out.replace(/\{(\d+)\}/g, (_m, idxStr: string) => {
    const idx = Number(idxStr);
    return orderedValues[idx] !== undefined ? `<b>${orderedValues[idx]}</b>` : _m;
  });

  return sanitizeDbdHtml(out);
}

export function sanitizeDbdHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/<span[^>]*>/gi, '')
    .replace(/<\/span>/gi, '')
    .trim();
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function stripSteamBbCode(bb: string): string {
  return bb
    .replace(/\[img[^\]]*\][\s\S]*?\[\/img\]/gi, '')
    .replace(/\[url=[^\]]*\]([\s\S]*?)\[\/url\]/gi, '$1')
    .replace(/\[\/?(?:p|b|i|u|h1|h2|h3|h4|list|olist|quote|code|spoiler|strike)[^\]]*\]/gi, '\n')
    .replace(/\[\*\]/g, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/\r/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function inferPerkTagsAndTier(
  id: string,
  name: string,
  role: Role,
  descText: string,
  categories: string[]
): { tier: MetaTier; tags: string[]; synergies: string[]; synergyNotes: string } {
  const curated = CURATED_PERK_INTEL[id];
  if (curated) return curated;

  const lower = `${name} ${descText} ${categories.join(' ')}`.toLowerCase();
  const tags = new Set<string>(categories.map((c) => c.toLowerCase()));

  if (lower.includes('exhausted') || lower.includes('exhaustion')) tags.add('exhaustion');
  if (lower.includes('aura')) tags.add('info');
  if (lower.includes('generator') || lower.includes('repair')) {
    tags.add(role === 'killer' ? 'slowdown' : 'gen_speed');
  }
  if (lower.includes('heal') || lower.includes('mending')) {
    tags.add(role === 'killer' ? 'anti_heal' : 'healing');
  }
  if (lower.includes('vault') || lower.includes('pallet') || lower.includes('haste')) {
    tags.add('chase');
  }
  if (lower.includes('hex:')) tags.add('hex');
  if (lower.includes('scourge hook')) tags.add('scourge_hook');
  if (lower.includes('boon:')) tags.add('boon');
  if (lower.includes('endurance') || lower.includes('unhook')) tags.add('survival');
  if (lower.includes('exposed')) tags.add('exposed');
  if (lower.includes('terror radius') || lower.includes('undetectable') || lower.includes('oblivious')) {
    tags.add('stealth');
  }

  let tier: MetaTier = 'C';
  if (
    tags.has('scourge_hook') ||
    (role === 'killer' && tags.has('slowdown') && tags.has('info')) ||
    (role === 'survivor' && tags.has('exhaustion'))
  ) {
    tier = 'B';
  } else if (lower.includes('invocation:') || lower.includes('teamwork:') || lower.includes('basement')) {
    tier = 'Niche';
  }

  const defaultSynergies =
    role === 'survivor'
      ? tags.has('exhaustion')
        ? ['WindowsOfOpportunity', 'Vigil', 'Resilience']
        : tags.has('healing')
          ? ['WellMakeIt', 'Bond', 'Kindred']
          : ['WindowsOfOpportunity', 'Deja_Vu', 'Resilience']
      : tags.has('hex')
        ? ['K26P03', 'CorruptIntervention', 'K25P02']
        : tags.has('info')
          ? ['K24P01', 'K26P02', 'BBQAndChilli']
          : ['K26P02', 'CorruptIntervention', 'K25P01'];

  return {
    tier,
    tags: Array.from(tags),
    synergies: defaultSynergies,
    synergyNotes:
      role === 'survivor'
        ? 'Combina de forma sólida com ferramentas de leitura de tiles e eficiência de geradores.'
        : 'Integra-se com regressão consistente e controlo inicial para estabilizar o ritmo da partida.',
  };
}

export function normalizeFullCatalog(params: {
  rawPerks: Record<string, unknown>;
  rawCharacters: Record<string, unknown>;
  rawItems: Record<string, unknown>;
  rawAddons: Record<string, unknown>;
  rawSteamNews?: unknown;
  rawShrine?: unknown;
}): {
  perks: PerkRecord[];
  killers: KillerRecord[];
  survivors: SurvivorRecord[];
  addons: AddonRecord[];
  patches: PatchNoteRecord[];
  shrine: ShrineState | null;
} {
  const nowIso = new Date().toISOString();

  // 1. Parse Characters first so we can map numeric character indices -> names/slugs
  const charIndexToName = new Map<string, { slug: string; name: string; role: Role }>();
  const parsedChars: Array<{
    key: string;
    slug: string;
    data: ReturnType<typeof TrickyCharacterSchema.parse>;
  }> = [];

  for (const [key, rawVal] of Object.entries(params.rawCharacters)) {
    const parsed = TrickyCharacterSchema.safeParse(rawVal);
    if (!parsed.success) continue;
    const slug = toSlugId(parsed.data.name);
    charIndexToName.set(String(key), { slug, name: parsed.data.name, role: parsed.data.role });
    parsedChars.push({ key, slug, data: parsed.data });
  }

  // 2. Parse Shrine (NightLight) if available
  let shrine: ShrineState | null = null;
  const shrineTierByPerkName = new Map<string, string>();
  if (params.rawShrine) {
    const parsedShrine = NightlightShrineSchema.safeParse(params.rawShrine);
    if (parsedShrine.success) {
      const sData = parsedShrine.data.data;
      const shrinePerks: ShrinePerkEntry[] = sData.perks.map((p) => {
        shrineTierByPerkName.set(p.name.toLowerCase(), p.usage_tier);
        return {
          id: p.id,
          perkId: null,
          name: p.name,
          character: p.character,
          shards: p.shards,
          bloodpoints: p.bloodpoints,
          usageTier: p.usage_tier,
          iconUrl: `https://cdn.nightlight.gg/img/${p.image}`,
        };
      });
      shrine = {
        week: sData.week,
        start: sData.start,
        end: sData.end,
        perks: shrinePerks,
        sourceName: 'NightLight Public Shrine API (v1)',
        fetchedAt: nowIso,
      };
    }
  }

  // 3. Parse Perks
  const perks: PerkRecord[] = [];
  const perkNameLookup = new Map<string, string>(); // lower name -> perk.id

  for (const [perkId, rawVal] of Object.entries(params.rawPerks)) {
    const parsed = TrickyPerkSchema.safeParse(rawVal);
    if (!parsed.success) continue;
    const p = parsed.data;
    const charMeta =
      p.character !== null && p.character !== undefined
        ? charIndexToName.get(String(p.character))
        : undefined;

    const descriptionHtml = interpolateTunables(p.description, p.tunables);
    const descriptionText = stripHtmlToText(descriptionHtml);
    const categories = p.categories ?? [];
    const intel = inferPerkTagsAndTier(perkId, p.name, p.role, descriptionText, categories);
    const nlSlug = toNightlightSlug(p.name);
    const wikiIcon = resolveWikiImageFromAssetPath(p.image, 'perk');
    const nlIcon = nlPerkImg(nlSlug);
    const regionalTop = OFFICIAL_REGIONAL_TOP_PERKS[perkId] ?? [];
    const nlUsage = shrineTierByPerkName.get(p.name.toLowerCase()) ?? null;

    perkNameLookup.set(p.name.toLowerCase(), perkId);

    const isOfficialTop = regionalTop.length > 0;

    perks.push({
      id: perkId,
      name: p.name,
      role: p.role,
      characterId: charMeta?.slug ?? null,
      characterName:
        charMeta?.name ?? (p.role === 'survivor' ? 'Perk Geral de Survivor' : 'Perk Geral de Killer'),
      categories,
      descriptionHtml,
      descriptionText,
      tunables: p.tunables ?? {},
      teachableLevel: p.teachable ?? null,
      iconUrl: nlIcon || wikiIcon,
      fallbackIconUrl: wikiIcon || nlIcon,
      metaTier: intel.tier,
      tierSource: isOfficialTop
        ? 'statistical_official'
        : nlUsage
          ? 'statistical_community'
          : 'editorial',
      usageNote: isOfficialTop
        ? `Confirmada pela Behaviour Interactive como #1 mais utilizada (${regionalTop.join(', ')}).`
        : nlUsage
          ? `Classificada no escalão de uso "${nlUsage.toUpperCase()}" pela comunidade NightLight (Shrine ativo). Sem percentagem global pública individual.`
          : 'A Behaviour Interactive não publica percentagem individual fora do Top 1 regional; classificação atribuída por análise editorial de meta.',
      nightlightUsageTier: nlUsage,
      bhvrRegionalTopPick: regionalTop,
      synergyPerkIds: intel.synergies,
      synergyNotes: intel.synergyNotes,
      tags: intel.tags,
      isExhaustion: intel.tags.includes('exhaustion'),
      isHex: p.name.startsWith('Hex:'),
      isScourgeHook: p.name.startsWith('Scourge Hook:'),
      isBoon: p.name.startsWith('Boon:'),
      isTeamwork: p.name.startsWith('Teamwork:'),
      isInvocation: p.name.startsWith('Invocation:'),
      history: [],
      updatedAt: nowIso,
    });
  }

  // Link Shrine perkIds now that perks are indexed
  if (shrine) {
    for (const sp of shrine.perks) {
      sp.perkId = perkNameLookup.get(sp.name.toLowerCase()) ?? null;
    }
  }

  // 4. Parse Steam Official Patch Notes & extract real balance mentions!
  const patches: PatchNoteRecord[] = [];
  const historyByPerkId = new Map<string, PerkHistoryItem[]>();

  if (params.rawSteamNews) {
    const parsedNews = SteamNewsSchema.safeParse(params.rawSteamNews);
    if (parsedNews.success) {
      for (const item of parsedNews.data.appnews.newsitems) {
        const cleanBody = stripSteamBbCode(item.contents);
        const pubDate = new Date(item.date * 1000).toISOString();
        const verMatch = item.title.match(/\b(\d+\.\d+\.\d+[a-z]?)\b/i);
        const version = verMatch ? verMatch[1] : null;
        const isBalance = /patch|ptb|update|bugfix|mid-chapter/i.test(item.title);

        const mentionedPerkIds: string[] = [];
        const mentionedCharacterIds: string[] = [];

        if (isBalance && cleanBody.length > 40) {
          const lowerBody = cleanBody.toLowerCase();
          const lines = cleanBody.split('\n').map((l) => l.trim()).filter(Boolean);

          for (const perk of perks) {
            if (perk.name.length < 4) continue;
            const pLower = perk.name.toLowerCase();
            if (lowerBody.includes(pLower)) {
              mentionedPerkIds.push(perk.id);
              const snippetLine =
                lines.find(
                  (ln) => ln.toLowerCase().includes(pLower) && ln.length > perk.name.length + 8
                ) ?? `Mencionada nas notas oficiais "${item.title}".`;
              const arr = historyByPerkId.get(perk.id) ?? [];
              if (arr.length < 5) {
                arr.push({
                  patch: version ?? item.title.slice(0, 22),
                  date: pubDate.slice(0, 10),
                  summary: snippetLine.slice(0, 220),
                  sourceUrl: item.url,
                  sourceName: 'Behaviour Interactive Patch Notes',
                });
                historyByPerkId.set(perk.id, arr);
              }
            }
          }

          for (const c of parsedChars) {
            if (lowerBody.includes(c.data.name.toLowerCase())) {
              mentionedCharacterIds.push(c.slug);
            }
          }
        }

        const firstLines = cleanBody
          .split('\n')
          .filter((l) => l.length > 25)
          .slice(0, 2)
          .join(' ')
          .slice(0, 240);

        patches.push({
          gid: item.gid,
          title: item.title,
          version,
          publishedAt: pubDate,
          url: item.url,
          summary: firstLines || item.title,
          mentionedPerkIds: mentionedPerkIds.slice(0, 25),
          mentionedCharacterIds: mentionedCharacterIds.slice(0, 15),
          isBalanceUpdate: isBalance,
        });
      }
    }
  }

  for (const perk of perks) {
    perk.history = historyByPerkId.get(perk.id) ?? [];
  }

  // 5. Parse Items (for Killer Powers) & Add-ons
  const powerByItemId = new Map<
    string,
    { name: string; descriptionHtml: string; descriptionText: string }
  >();
  for (const [itemId, rawVal] of Object.entries(params.rawItems)) {
    const parsed = TrickyItemSchema.safeParse(rawVal);
    if (!parsed.success) continue;
    if (parsed.data.type === 'power') {
      const cleanHtml = sanitizeDbdHtml(parsed.data.description ?? '');
      powerByItemId.set(itemId, {
        name: parsed.data.name,
        descriptionHtml: cleanHtml,
        descriptionText: stripHtmlToText(cleanHtml),
      });
    }
  }

  const addons: AddonRecord[] = [];
  const addonsByPowerId = new Map<string, AddonRecord[]>();
  const rarityWeight: Record<string, number> = {
    visceral: 5,
    veryrare: 4,
    rare: 3,
    uncommon: 2,
    common: 1,
  };

  for (const [addonId, rawVal] of Object.entries(params.rawAddons)) {
    const parsed = TrickyAddonSchema.safeParse(rawVal);
    if (!parsed.success) continue;
    const a = parsed.data;
    const html = sanitizeDbdHtml(a.description ?? '');
    const powerItemId = a.parents && a.parents.length > 0 ? a.parents[0] : null;
    const rec: AddonRecord = {
      id: addonId,
      name: a.name,
      role: a.role ?? (a.type === 'poweraddon' ? 'killer' : 'survivor'),
      powerItemId,
      itemType: a.item_type ?? null,
      rarity: a.rarity ?? 'common',
      descriptionHtml: html,
      descriptionText: stripHtmlToText(html),
      iconUrl: resolveWikiImageFromAssetPath(a.image, 'addon'),
      inBloodweb: a.bloodweb !== 0,
    };
    addons.push(rec);
    if (powerItemId && rec.role === 'killer') {
      const list = addonsByPowerId.get(powerItemId) ?? [];
      list.push(rec);
      addonsByPowerId.set(powerItemId, list);
    }
  }

  // Latest Official BHVR Stats Lookup
  const latestPeriod = OFFICIAL_STATS_PERIODS[0];
  const findMetric = (arr: typeof latestPeriod.killerPickHighMmr, slug: string, name: string) =>
    arr.find((x) => x.entityId === slug || x.name.toLowerCase() === name.toLowerCase())?.metricValue ??
    null;

  // 6. Build Killers & Survivors
  const killers: KillerRecord[] = [];
  const survivors: SurvivorRecord[] = [];
  const validPerkIds = new Set(perks.map((p) => p.id));

  for (const { key, slug, data: c } of parsedChars) {
    const nlPortrait = `https://cdn.nightlight.gg/img/portraits/${toNightlightSlug(c.name)}.png`;
    const wikiPortrait = resolveWikiImageFromAssetPath(c.image, 'portrait');
    const portraitUrl = nlPortrait || wikiPortrait;
    const teachables = (c.perks ?? []).filter((pid) => validPerkIds.has(pid));
    const bioText = stripHtmlToText(c.bio ?? '');
    const loreText = stripHtmlToText(c.story ?? '');

    if (c.role === 'killer') {
      const rawSpeed = Number(c.tunables?.MaxWalkSpeed ?? 0);
      const speedMs = rawSpeed > 100 ? Number((rawSpeed / 100).toFixed(2)) : 4.6;
      const rawTr = Number(c.tunables?.TerrorRadius ?? 0);
      const terrorRadiusM = rawTr >= 0 && c.tunables?.TerrorRadius !== undefined ? Math.round(rawTr / 100) : 32;

      const power = c.item ? powerByItemId.get(c.item) : undefined;
      const killerAddons = (c.item ? addonsByPowerId.get(c.item) ?? [] : [])
        .filter((ad) => ad.inBloodweb)
        .sort((a, b) => (rarityWeight[b.rarity] ?? 0) - (rarityWeight[a.rarity] ?? 0));

      const recommendedAddonIds = killerAddons
        .filter((ad) => ad.rarity === 'veryrare' || ad.rarity === 'rare' || ad.rarity === 'uncommon')
        .slice(0, 4)
        .map((ad) => ad.id);

      const override = KILLER_TACTICAL_PROFILES[c.name];
      const isRangedOrSlow = speedMs < 4.55;
      const defaultBestPerks = isRangedOrSlow
        ? ['CorruptIntervention', 'K26P02', 'K24P01', 'BBQAndChilli']
        : ['K26P02', 'K26P01', 'Bamboozle', 'K25P01'];

      const powerLower = `${power?.name ?? ''} ${power?.descriptionText ?? ''}`.toLowerCase();
      const autoTags: string[] = [];
      if (speedMs >= 4.6) autoTags.push('Velocidade 4.6 m/s');
      else autoTags.push(`Velocidade ${speedMs} m/s`);
      if (powerLower.includes('teleport') || powerLower.includes('rush') || powerLower.includes('leap')) {
        autoTags.push('Mobilidade de Mapa');
      }
      if (powerLower.includes('undetectable') || terrorRadiusM <= 24) {
        autoTags.push('Pressão Furtiva');
      }
      if (powerLower.includes('projectile') || powerLower.includes('throw') || isRangedOrSlow) {
        autoTags.push('Zonamento / Anti-Loop');
      }
      if (autoTags.length < 2) autoTags.push('Controlo Territorial');

      killers.push({
        id: slug,
        internalKey: key,
        name: c.name,
        difficulty: (c.difficulty ?? 'intermediate').toLowerCase(),
        speedMs,
        terrorRadiusM,
        height: c.height ?? 'average',
        bioText,
        loreText,
        portraitUrl,
        powerId: c.item ?? null,
        powerName: power?.name ?? 'Poder Especial da Entidade',
        powerDescriptionHtml: power?.descriptionHtml ?? sanitizeDbdHtml(c.bio ?? ''),
        powerDescriptionText: power?.descriptionText ?? bioText,
        teachablePerkIds: teachables,
        bestPerkIds: (override?.bestPerkIds ?? defaultBestPerks).filter((id) => validPerkIds.has(id)),
        recommendedAddonIds,
        addonNotes:
          override?.addonNotes ??
          'Combine um add-on de consistência/recuperação (Rare/Uncommon) com um modificador de pressão tática (Very Rare) para manter ritmo sem depender apenas de Iridescents.',
        strategies: override?.strategies ?? [
          `Inicie o trial garantindo controlo de 3–4 geradores próximos para rentabilizar "${power?.name ?? 'o seu poder'}" sem sobre-estender perseguições em estruturas seguras.`,
          isRangedOrSlow
            ? 'Com velocidade base reduzida, force animações de salto ou queda de pallet antes de comprometer o uso do poder especial.'
            : 'Abuse da velocidade base de 4.6 m/s para forçar pré-drops de pallets centrais, convertendo o meio da partida em zonas mortas.',
          'Alterne ganchos frescos para extrair valor máximo de Scourge Hook: Pain Resonance e bloqueadores de gerador.',
        ],
        strengths: override?.strengths ?? [
          `Capacidade de impor pressão direta através de ${power?.name ?? 'habilidade dedicada'} (${speedMs} m/s · TR ${terrorRadiusM}m).`,
          teachables.length > 0
            ? 'Conjunto de perks exclusivas com utilidade tática transferível para builds especializadas.'
            : 'Curva de execução direta em mapas compactos.',
        ],
        weaknesses: override?.weaknesses ?? [
          isRangedOrSlow
            ? 'Loops altos com quebra constante de linha de visão penalizam deslocações a 4.4 m/s ou inferior.'
            : 'Equipas SWF disciplinadas que separam geradores nos extremos do mapa exigem regressão remota.',
          'Perseguições acima de 35 segundos sem pallet destruída ou estado de saúde perdido cedem demasiado tempo nos geradores.',
        ],
        playstyleTags: override?.playstyleTags ?? autoTags,
        officialPickRateHighMmr: findMetric(latestPeriod.killerPickHighMmr, slug, c.name),
        officialPickRateBroadMmr: findMetric(latestPeriod.killerPickBroadMmr, slug, c.name),
        officialKillRateHighMmr: findMetric(latestPeriod.killerKillHighMmr, slug, c.name),
        officialKillRateBroadMmr: findMetric(latestPeriod.killerKillBroadMmr, slug, c.name),
        officialStatsPeriod: latestPeriod.label,
      });
    } else {
      const perkObjs = teachables
        .map((id) => perks.find((p) => p.id === id))
        .filter((x): x is PerkRecord => Boolean(x));
      const joinedTags = perkObjs.flatMap((p) => p.tags);
      let archetype = 'Sobrevivente Versátil';
      if (joinedTags.includes('chase') || joinedTags.includes('exhaustion')) {
        archetype = 'Runner / Especialista em Chase';
      } else if (joinedTags.includes('gen_speed') || joinedTags.includes('info')) {
        archetype = 'Tático / Objetivo & Informação';
      } else if (joinedTags.includes('healing') || joinedTags.includes('altruism')) {
        archetype = 'Suporte / Altruísmo & Reset';
      } else if (joinedTags.includes('stealth')) {
        archetype = 'Evasão & Sobrevivência Furtiva';
      }

      survivors.push({
        id: slug,
        internalKey: key,
        name: c.name,
        difficulty: (c.difficulty ?? 'easy').toLowerCase(),
        gender: c.gender ?? 'unknown',
        bioText,
        loreText,
        portraitUrl,
        teachablePerkIds: teachables,
        roleArchetype: archetype,
        soloQueueGuidance:
          teachables.length > 0
            ? `Integre a melhor perk exclusiva de ${c.name} com Windows of Opportunity, Deja Vu ou Kindred para compensar a ausência de comunicação por voz em Solo Queue.`
            : 'Priorize informação autónoma (Kindred + Deja Vu) e uma perk de Exhaustion consistente.',
        swfGuidance:
          'Em SWF, sincronize chamadas de localização do Killer para prescindir de auras redundantes e investir em Decisive Strike, Unbreakable, Deliverance ou Reassurance.',
        officialPickRateHighMmr: findMetric(latestPeriod.survivorPickHighMmr, slug, c.name),
        officialPickRateBroadMmr: findMetric(latestPeriod.survivorPickBroadMmr, slug, c.name),
        officialEscapeRateHighMmr: findMetric(latestPeriod.survivorEscapeHighMmr, slug, c.name),
        officialEscapeRateBroadMmr: findMetric(latestPeriod.survivorEscapeBroadMmr, slug, c.name),
        officialStatsPeriod: latestPeriod.label,
      });
    }
  }

  perks.sort((a, b) => a.name.localeCompare(b.name));
  killers.sort((a, b) => a.name.localeCompare(b.name));
  survivors.sort((a, b) => a.name.localeCompare(b.name));

  return { perks, killers, survivors, addons, patches, shrine };
}
