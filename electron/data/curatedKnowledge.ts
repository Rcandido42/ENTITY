import type { MetaBuild, MetaTier } from '../../shared/types';

export interface CuratedPerkIntel {
  tier: MetaTier;
  tags: string[];
  synergies: string[];
  synergyNotes: string;
}

export const CURATED_PERK_INTEL: Record<string, CuratedPerkIntel> = {
  // === SURVIVOR S & A TIER ===
  WindowsOfOpportunity: {
    tier: 'S',
    tags: ['chase', 'info', 'looping', 'solo_queue', 'beginner'],
    synergies: ['Lithe', 'S43P01', 'Resilience', 'Balanced_Landing'],
    synergyNotes:
      'Elimina zonas mortas em perseguição e alimenta ativações imediatas de Lithe, Finesse e Balanced Landing.',
  },
  Lithe: {
    tier: 'S',
    tags: ['chase', 'exhaustion', 'mobility', 'solo_queue', 'beginner'],
    synergyNotes:
      'Converte qualquer salto rápido (janela ou pallet) em reposicionamento entre tiles; excelente com Windows of Opportunity e Finesse.',
    synergies: ['WindowsOfOpportunity', 'S43P01', 'Vigil', 'Dance_with_me'],
  },
  Sprint_Burst: {
    tier: 'S',
    tags: ['chase', 'exhaustion', 'mobility', 'competitive', 'swf'],
    synergies: ['Vigil', 'Adrenaline', 'Resilience', 'SelfSufficient'],
    synergyNotes:
      'Permite reparar geradores em zonas mortas com segurança absoluta; Vigil reduz drasticamente o tempo de Exhausted.',
  },
  DecisiveStrike: {
    tier: 'S',
    tags: ['anti_tunnel', 'survival', 'competitive', 'solo_queue', 'swf'],
    synergies: ['OffTheRecord', 'SelfSufficient', 'DeadHard', 'S33P02'],
    synergyNotes:
      'Principal travão contra tunneling após unhook; força dilema lose-lose quando combinado com Unbreakable.',
  },
  Adrenaline: {
    tier: 'S',
    tags: ['endgame', 'healing', 'chase', 'competitive', 'swf'],
    synergies: ['Hope', 'Sprint_Burst', 'Resilience', 'DecisiveStrike'],
    synergyNotes:
      'Permite investir o tempo final no último gerador ferido, convertendo a conclusão em cura instantânea e velocidade.',
  },
  Resilience: {
    tier: 'S',
    tags: ['chase', 'gen_speed', 'looping', 'competitive', 'solo_queue'],
    synergies: ['WindowsOfOpportunity', 'DeadHard', 'Deja_Vu', 'Iron_Will'],
    synergyNotes:
      'Acelera saltos em 9% e reparação simultaneamente enquanto ferido; extraordinário com Dead Hard ou Iron Will.',
  },
  Deja_Vu: {
    tier: 'S',
    tags: ['gen_speed', 'info', 'anti_3gen', 'solo_queue', 'beginner'],
    synergies: ['Prove_Thyself', 'Resilience', 'Kindred', 'Bond'],
    synergyNotes:
      'Quebra formações de 3-gen desde o primeiro minuto com aura permanente e +6% de velocidade de reparação.',
  },
  OffTheRecord: {
    tier: 'A',
    tags: ['anti_tunnel', 'stealth', 'survival', 'solo_queue'],
    synergies: ['DecisiveStrike', 'S26P02', 'DeadHard', 'Iron_Will'],
    synergyNotes:
      'Oculta aura e gemidos após o gancho com Endurance prolongado, punindo regressos imediatos ao unhook.',
  },
  SelfSufficient: {
    tier: 'S',
    tags: ['anti_slug', 'survival', 'competitive', 'swf'],
    synergies: ['DecisiveStrike', 'S38P03', 'OffTheRecord', 'S33P02'],
    synergyNotes:
      'Anula estratégias de slugging em massa e cria pressão irreversível em conjunto com Decisive Strike.',
  },
  DeadHard: {
    tier: 'A',
    tags: ['chase', 'exhaustion', 'anti_tunnel', 'competitive'],
    synergies: ['Resilience', 'DecisiveStrike', 'MadeForThis', 'Iron_Will'],
    synergyNotes:
      'Terceiro estado de saúde condicional após unhook; brilha em jogadores capazes de ler lunges em pallets curtas.',
  },
  Deliverance: {
    tier: 'S',
    tags: ['survival', 'tempo', 'competitive', 'swf'],
    synergies: ['OffTheRecord', 'DecisiveStrike', 'S33P02', 'S26P02'],
    synergyNotes:
      'Poupa deslocação de toda a equipa no primeiro gancho, mantendo 3 sobreviventes nos geradores.',
  },
  S33P02: {
    tier: 'A',
    tags: ['altruism', 'anti_camp', 'swf', 'competitive'],
    synergies: ['WellMakeIt', 'Kindred', 'Babysitter', 'Deliverance'],
    synergyNotes:
      'Reassurance congela a progressão de sacrifício, comprando 30 segundos cruciais para finalizar geradores contra camping.',
  },
  S43P01: {
    tier: 'A',
    tags: ['chase', 'looping'],
    synergies: ['Lithe', 'WindowsOfOpportunity', 'Vigil', 'S38P01'],
    synergyNotes:
      'Finesse acelera vaults rápidos em 20% enquanto saudável, evitando hits em janelas médias (shack e jungle gyms).',
  },
  Kindred: {
    tier: 'A',
    tags: ['info', 'solo_queue', 'altruism', 'beginner'],
    synergies: ['WellMakeIt', 'Deja_Vu', 'Open_Handed', 'Bond'],
    synergyNotes:
      'Coordena resgates em Solo Queue sem comunicação por voz e revela a direção exata de rotação do Killer.',
  },
  WellMakeIt: {
    tier: 'A',
    tags: ['healing', 'altruism', 'tempo', 'solo_queue', 'beginner'],
    synergies: ['Kindred', 'Botany_Knowledge', 'S33P02', 'Bond'],
    synergyNotes:
      'Cura em 8 segundos debaixo do gancho, resetando a pressão do Killer antes que possa regressar.',
  },
  Bond: {
    tier: 'A',
    tags: ['info', 'solo_queue', 'gen_speed', 'beginner'],
    synergies: ['Prove_Thyself', 'Deja_Vu', 'WellMakeIt', 'WindowsOfOpportunity'],
    synergyNotes:
      'Evita levar o Killer para geradores quase concluídos e facilita curas rápidas e reparações conjuntas.',
  },
  Prove_Thyself: {
    tier: 'A',
    tags: ['gen_speed', 'swf', 'tempo'],
    synergies: ['Bond', 'Deja_Vu', 'Adrenaline', 'Sprint_Burst'],
    synergyNotes:
      'Mitiga a penalização de reparação em dupla para fechar geradores centrais sob alta pressão.',
  },
  S26P02: {
    tier: 'A',
    tags: ['healing', 'anti_tunnel', 'tempo'],
    synergies: ['WellMakeIt', 'Solidarity', 'DeadHard', 'OffTheRecord'],
    synergyNotes:
      'Resurgence entrega 70% da barra de cura imediatamente ao sair do gancho, permitindo reset em menos de 5 segundos.',
  },
  Vigil: {
    tier: 'A',
    tags: ['exhaustion', 'support', 'chase', 'swf'],
    synergies: ['Sprint_Burst', 'Lithe', 'S38P01', 'HeadOn'],
    synergyNotes:
      'Acelera a recuperação de Exhausted, Exposed e Blindness para si e aliados próximos.',
  },
  S36P01: {
    tier: 'A',
    tags: ['altruism', 'saves', 'exhaustion', 'specialized', 'swf'],
    synergies: ['S27P02', 'Saboteur', 'Bond', 'Empathy'],
    synergyNotes:
      'Background Player garante posicionamento instantâneo para flashlight/flashbang ou pallet saves.',
  },
  S27P02: {
    tier: 'B',
    tags: ['altruism', 'saves', 'specialized'],
    synergies: ['S36P01', 'HeadOn', 'Iron_Will', 'Bond'],
    synergyNotes:
      'Cria granadas de luz sem depender de item, ideal com Background Player para saves em ângulos fechados.',
  },
  S38P01: {
    tier: 'A',
    tags: ['chase', 'exhaustion', 'specialized'],
    synergies: ['S43P01', 'Vigil', 'WindowsOfOpportunity', 'Resilience'],
    synergyNotes:
      'Dramaturgy oferece ganho de distância imediato sob comando e itens raros ao longo da partida.',
  },
  S38P03: {
    tier: 'B',
    tags: ['healing', 'stealth', 'specialized'],
    synergies: ['SelfSufficient', 'DecisiveStrike', 'FlipFlop', 'PowerStruggle'],
    synergyNotes:
      'Plot Twist permite cura completa autónoma em silêncio total e nega tokens de perks baseadas em hits/ganchos.',
  },

  // === KILLER S & A TIER ===
  K26P02: {
    tier: 'S',
    tags: ['regression', 'slowdown', 'scourge_hook', 'competitive'],
    synergies: ['DeadMansSwitch', 'K26P01', 'Agitation', 'pop_goes_the_weasel'],
    synergyNotes:
      'Regressão remota instantânea no gerador mais avançado; força grito que ativa Dead Man’s Switch automaticamente.',
  },
  K26P01: {
    tier: 'S',
    tags: ['slowdown', 'gen_block', 'competitive'],
    synergies: ['K26P02', 'CorruptIntervention', 'DeadMansSwitch', 'BBQAndChilli'],
    synergyNotes:
      'Grim Embrace recompensa ganchos únicos bloqueando todos os geradores e culminando num bloqueio global de 40s.',
  },
  CorruptIntervention: {
    tier: 'S',
    tags: ['slowdown', 'early_game', 'gen_block', 'competitive', 'beginner'],
    synergies: ['K26P01', 'K25P01', 'K24P01', 'pop_goes_the_weasel'],
    synergyNotes:
      'Impede a perda de 2 geradores antes da primeira perseguição e afunila sobreviventes para a sua zona inicial.',
  },
  pop_goes_the_weasel: {
    tier: 'S',
    tags: ['regression', 'slowdown', 'mobility'],
    synergies: ['K30P01', 'BBQAndChilli', 'K26P02', 'Eruption'],
    synergyNotes:
      'Aplica regressão pesada dirigida após um gancho e combina diretamente com Nowhere to Hide ao pontapear o gerador.',
  },
  DeadMansSwitch: {
    tier: 'A',
    tags: ['slowdown', 'gen_block', 'info'],
    synergies: ['K26P02', 'K26P01', 'BBQAndChilli', 'K34P02'],
    synergyNotes:
      'Bloqueia o gerador largado após um gancho; letal com Pain Resonance ou Killers de pressão global.',
  },
  K25P01: {
    tier: 'S',
    tags: ['slowdown', 'gen_block', 'passive', 'beginner', 'competitive'],
    synergies: ['CorruptIntervention', 'K26P02', 'Surge', 'No_One_Escapes_Death'],
    synergyNotes:
      'Atraso 100% passivo que impede múltiplos geradores de terminarem em simultâneo sem exigir deslocação.',
  },
  K24P01: {
    tier: 'A',
    tags: ['info', 'aura', 'early_game', 'chase'],
    synergies: ['BBQAndChilli', 'K30P01', 'Im_All_Ears', 'K34P02'],
    synergyNotes:
      'Inicia a primeira chase em menos de 10 segundos e estende todas as leituras de aura da build em +2 segundos.',
  },
  BBQAndChilli: {
    tier: 'A',
    tags: ['info', 'aura', 'mobility'],
    synergies: ['K24P01', 'pop_goes_the_weasel', 'K26P02', 'DeadMansSwitch'],
    synergyNotes:
      'Mantém cadeia contínua de perseguições em Killers de alta mobilidade logo após cada gancho.',
  },
  K30P01: {
    tier: 'A',
    tags: ['info', 'aura', 'gen_kick'],
    synergies: ['pop_goes_the_weasel', 'K24P01', 'K24P03', 'Brutal_Strength'],
    synergyNotes:
      'Nowhere to Hide expõe sobreviventes escondidos junto ao gerador pontapeado com aura móvel ligada ao Killer.',
  },
  Bamboozle: {
    tier: 'A',
    tags: ['chase', 'anti_loop'],
    synergies: ['SuperiorAnatomy', 'Brutal_Strength', 'Surge', 'Enduring'],
    synergyNotes:
      'Desativa janelas fortes (Shack, Main Building) instantaneamente; indispensável em Killers M1 e Chainsaw.',
  },
  Surge: {
    tier: 'A',
    tags: ['regression', 'passive', 'm1_killer'],
    synergies: ['Sloppy_Butcher', 'K25P01', 'Bamboozle', 'K26P02'],
    synergyNotes:
      'Regressão em área sem perder tempo a pontapear geradores em qualquer Killer focado em ataques básicos.',
  },
  K34P02: {
    tier: 'A',
    tags: ['exposed', 'info', 'aura', 'chase'],
    synergies: ['K24P01', 'Nemesis', 'Furtive_Chase', 'DeadMansSwitch'],
    synergyNotes:
      'Friends ’Til the End revela e aplica Exposed à Obsessão, encadeando snowballs rápidos.',
  },
  K25P02: {
    tier: 'A',
    tags: ['hex', 'stealth', 'slowdown', 'specialized'],
    synergies: ['K26P03', 'CorruptIntervention', 'Retribution', 'Thrill_Of_The_Hunt'],
    synergyNotes:
      'Hex: Plaything impõe Oblivious individual e cria totens apagados perfeitos para reacender com Hex: Pentimento.',
  },
  K26P03: {
    tier: 'A',
    tags: ['hex', 'slowdown', 'specialized'],
    synergies: ['K25P02', 'Hex_Ruin', 'Hex_Devour_Hope', 'Undying'],
    synergyNotes:
      'Penaliza em 30% a velocidade de reparação assim que um único totem purificado é reacendido.',
  },
  Sloppy_Butcher: {
    tier: 'B',
    tags: ['anti_heal', 'm1_killer', 'slowdown', 'beginner'],
    synergies: ['Surge', 'Nurses_Calling', 'Coulrophobia', 'Thanatophobia'],
    synergyNotes:
      'Aplica Mangled e Hemorrhage temporários em ataques básicos, punindo curas interrompidas.',
  },
  No_One_Escapes_Death: {
    tier: 'B',
    tags: ['endgame', 'exposed', 'hex', 'beginner', 'specialized'],
    synergies: ['No_Way_Out', 'RememberMe', 'Blood_Warden', 'K25P01'],
    synergyNotes:
      'Converte o endgame em ameaça letal imediata (+4% Haste e Exposed) enquanto o totem permanecer ativo.',
  },
};

export interface KillerTacticalOverride {
  bestPerkIds: string[];
  playstyleTags: string[];
  strategies: string[];
  strengths: string[];
  weaknesses: string[];
  addonNotes: string;
}

export const KILLER_TACTICAL_PROFILES: Record<string, KillerTacticalOverride> = {
  'The Nurse': {
    bestPerkIds: ['K24P01', 'K26P02', 'BBQAndChilli', 'K26P01'],
    playstyleTags: ['Mobilidade Vertical', 'Ignora Loops', 'Alta Precisão', 'Snowball'],
    strategies: [
      'Use o primeiro Blink para ganhar linha de visão até à esquina do obstáculo e o segundo Blink apenas para corrigir a curta distância restante.',
      'Combine Lethal Pursuer e Barbecue & Chili para encadear Blinks diretamente sobre sobreviventes em reparação sem tempos mortos.',
      'Evite Blinks cegos através de dois andares sem leitura de aura ou som de reparação confirmado.',
    ],
    strengths: [
      'Ignora completamente pallets, janelas e estruturas principais.',
      'Pressão de mapa e potencial de snowball mais elevados do jogo em mãos experientes.',
    ],
    weaknesses: [
      'Velocidade base inferior aos sobreviventes (3.85 m/s) exige uso constante do poder.',
      'Quebra de linha de visão (LOS blockers) e duplos recuos punem Blinks precipitados.',
    ],
    addonNotes: 'Priorize add-ons de recuperação de fadiga ou alcance consistente sem alterar a memória muscular.',
  },
  'The Blight': {
    bestPerkIds: ['K26P02', 'K26P01', 'BBQAndChilli', 'CorruptIntervention'],
    playstyleTags: ['Alta Mobilidade', 'Rush Letal', 'Controlo Macro', 'Competitivo'],
    strategies: [
      'Use os primeiros tokens de Lethal Rush para atravessar o mapa entre geradores após cada gancho.',
      'Quebre pallets seguras rapidamente com Rush letal para criar zonas mortas para o meio da partida.',
      'Use colisões curtas em cantos de estruturas (bump logic) para contornar loops redondos.',
    ],
    strengths: [
      'Travessia de mapa quase instantânea com velocidade base de 4.6 m/s.',
      'Destrói recursos de pallets a um ritmo insustentável para a equipa.',
    ],
    weaknesses: [
      'Estruturas com colisão escorregadia ou loops muito fechados interiores dificultam ângulos de Rush.',
      'Consome tokens rapidamente se forçado a respeitar janelas interiores.',
    ],
    addonNotes: 'Add-ons de velocidade de Rush e recuperação de tokens maximizam a pressão contínua entre ganchos.',
  },
  'The Ghoul': {
    bestPerkIds: ['K26P02', 'BBQAndChilli', 'K26P01', 'Bamboozle'],
    playstyleTags: ['Mobilidade Kagune', 'Pressão Agressiva', 'Top Pick High MMR'],
    strategies: [
      'Use os saltos de Kagune para cortar rotas entre tiles antes que o sobrevivente alcance a janela seguinte.',
      'Mantenha o estado Enraged ativo aplicando primeiro dano rápido e transicionando para bloqueio de janelas com Bamboozle.',
      'Aproveite a mobilidade pós-gancho com Pain Resonance e Barbecue para impedir resets seguros.',
    ],
    strengths: [
      'Excelente capacidade de aplicar o primeiro ferimento rapidamente e encurtar distância.',
      'Elevadíssima presença de mapa (#1 Pick Rate em High MMR 8.1% segundo dados oficiais BHVR).',
    ],
    weaknesses: [
      'Loops baixos e curtos com linha de visão partida exigem precisão na finalização após o salto.',
      'Equipas coordenadas com pré-drop disciplinado forçam quebra manual de pallets.',
    ],
    addonNotes: 'Priorize add-ons que reduzam o cooldown de Kagune Leap ou estendam a janela de Enraged.',
  },
  'The Mastermind': {
    bestPerkIds: ['CorruptIntervention', 'K26P02', 'Bamboozle', 'K30P01'],
    playstyleTags: ['Dash Duplo', 'Infeção Uroboros', 'Raio de Terror 40m'],
    strategies: [
      'Use Virulent Bound ao longo de paredes retas de loops longos, forçando o sobrevivente a largar a pallet ou sofrer colisão.',
      'Não limpe infeção gratuitamente fazendo tunnel cego; deixar múltiplos sobreviventes infetados obriga-os a gastar tempo em sprays.',
      'Combine Bamboozle para selar janelas que travam o segundo Bound.',
    ],
    strengths: [
      'Atraso secundário integrado através da infeção Uroboros e caixas de spray.',
      'Forte potencial de zoning e arremesso/slam em estruturas abertas.',
    ],
    weaknesses: [
      'Raio de terror de 40 metros alerta sobreviventes com grande antecedência.',
      'Obstáculos redondos e pequenos interrompem facilmente a hitbox do Bound.',
    ],
    addonNotes: 'Unicorn Medallion e Egg (Gold) afinam o alcance do primeiro Bound e a janela de reposicionamento.',
  },
  'The Huntress': {
    bestPerkIds: ['K24P01', 'BBQAndChilli', 'K26P02', 'Darkness_Revealed'],
    playstyleTags: ['Projéteis Ranged', 'Anti-Pallet', 'Zonamento'],
    strategies: [
      'Segure o machado na animação de salto ou queda de pallet (animation lock) para garantir hits impossíveis de desviar.',
      'Recarregue nos cacifos imediatamente após pendurar quando restarem 2 ou menos machados, tirando partido de Darkness Revealed.',
      'Evite perseguir demasiado tempo em estruturas altas fechadas onde o seu movimento de 4.4 m/s é explorado.',
    ],
    strengths: [
      'Ameaça à distância capaz de derrubar sobreviventes sobre pallets, janelas e a longa distância.',
      'Extremamente letal em defesas de gancho e mapas abertos.',
    ],
    weaknesses: [
      'Velocidade reduzida (4.4 m/s) e Lullaby direcional audível a 45 metros.',
      'Dependência de cacifos para reabastecer projéteis.',
    ],
    addonNotes: 'Oak Haft e Rose Root aumentam a cadência e velocidade de voo sem penalizar a capacidade.',
  },
};

export const CURATED_META_BUILDS: MetaBuild[] = [
  {
    id: 'surv-meta-lithe-windows',
    name: 'Looping de Precisão (Solo & Meta Global)',
    role: 'survivor',
    categories: ['survivor', 'solo_queue', 'beginner'],
    perkIds: ['WindowsOfOpportunity', 'Lithe', 'Resilience', 'Deja_Vu'],
    recommendedCharacterIds: ['Feng_Min', 'Kate_Denson', 'Sable_Ward', 'Lara_Croft'],
    playstyle: 'Equilíbrio total entre chase consistente e quebra de 3-Gen',
    objective: 'Maximizar duração de perseguições e eficiência nos geradores centrais sem depender de voz.',
    rating: 4.9,
    tier: 'S',
    synergyBreakdown:
      'Windows of Opportunity identifica imediatamente a janela ou pallet segura para ativar Lithe; Resilience acelera vaults em +9% quando ferido, enquanto Deja Vu impede 3-gens em Solo Queue.',
    perkRoles: ['Informação de Tiles', 'Exhaustion / Distância', 'Velocidade Ferido (+9%)', 'Anti 3-Gen (+6%)'],
    sourceName: 'Curadoria Editorial ENTITY (alinhada com Top Perks BHVR H1 2026)',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-12-01T18:00:00Z',
  },
  {
    id: 'surv-comp-anti-tunnel',
    name: 'Protocolo Competitivo Anti-Tunnel',
    role: 'survivor',
    categories: ['survivor', 'competitive', 'swf'],
    perkIds: ['Sprint_Burst', 'DecisiveStrike', 'SelfSufficient', 'Adrenaline'],
    recommendedCharacterIds: ['Meg_Thomas', 'Ace_Visconti', 'Quentin_Smith', 'Claudette_Morel'],
    playstyle: 'Sobrevivência de alto MMR e punição de pressão agressiva',
    objective: 'Negar tunneling, slugging e converter o 5.º gerador numa fuga garantida.',
    rating: 5.0,
    tier: 'S',
    synergyBreakdown:
      'Decisive Strike + Unbreakable criam proteção dupla pós-gancho (não pode apanhar nem deixar no chão); Sprint Burst protege reparações expostas e Adrenaline vira o endgame.',
    perkRoles: ['Reposicionamento Seguro', 'Anti-Tunnel', 'Anti-Slug', 'Viragem Endgame'],
    sourceName: 'Curadoria Editorial ENTITY (Meta Scrim / High MMR)',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-12-01T18:00:00Z',
  },
  {
    id: 'surv-solo-command',
    name: 'Radar Autónomo Solo Queue',
    role: 'survivor',
    categories: ['survivor', 'solo_queue'],
    perkIds: ['Kindred', 'Bond', 'WellMakeIt', 'Lithe'],
    recommendedCharacterIds: ['Dwight_Fairfield', 'Feng_Min', 'Rebecca_Chambers'],
    playstyle: 'Informação tática total e resets ultra-rápidos',
    objective: 'Substituir chamadas de voz em Solo Queue com leitura perfeita de equipa e rotações.',
    rating: 4.7,
    tier: 'A',
    synergyBreakdown:
      'Kindred e Bond revelam onde cada colega está e se alguém já vai para o resgate; We’ll Make It cura em 8s após o unhook e Lithe assegura a sua própria sobrevivência.',
    perkRoles: ['Informação de Gancho', 'Aura de Equipa (36m)', 'Cura Pós-Resgate (100%)', 'Fuga em Chase'],
    sourceName: 'Curadoria Editorial ENTITY',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-28T12:00:00Z',
  },
  {
    id: 'surv-swf-tempo-anchor',
    name: 'Âncora Tática SWF (Deliverance + Reassurance)',
    role: 'survivor',
    categories: ['survivor', 'swf', 'competitive'],
    perkIds: ['Deliverance', 'S33P02', 'OffTheRecord', 'Sprint_Burst'],
    recommendedCharacterIds: ['Adam_Francis', 'Rebecca_Chambers', 'Zarina_Kassir'],
    playstyle: 'Controlo de tempo de gancho e eficiência de equipa em voz',
    objective: 'Anular face-camping/proxy-camping e libertar-se sozinho no primeiro gancho.',
    rating: 4.9,
    tier: 'S',
    synergyBreakdown:
      'Após garantir um safe unhook anunciado em voz, Deliverance liberta-o sem tirar colegas dos geradores, ativando Off the Record imediatamente; Reassurance congela ganchos vigiados.',
    perkRoles: ['Auto-Unhook 100%', 'Pausa de Sacrifício (30s)', 'Endurance 80s', 'Mobilidade Imediata'],
    sourceName: 'Curadoria Editorial ENTITY',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-29T15:00:00Z',
  },
  {
    id: 'surv-beginner-core',
    name: 'Fundação Essencial (Sem DLC Licenciado)',
    role: 'survivor',
    categories: ['survivor', 'beginner', 'solo_queue'],
    perkIds: ['Sprint_Burst', 'Deja_Vu', 'Kindred', 'WellMakeIt'],
    recommendedCharacterIds: ['Meg_Thomas', 'Dwight_Fairfield', 'Claudette_Morel'],
    playstyle: 'Aprendizagem acelerada com perks gratuitas do jogo base',
    objective: 'Dominar posicionamento, localização de geradores e altruísmo seguro a custo zero.',
    rating: 4.6,
    tier: 'A',
    synergyBreakdown:
      '100% acessível com personagens base/gerais: Deja Vu guia para os geradores corretos, Kindred evita resgates suicidas, We’ll Make It estabiliza a equipa e Sprint Burst dá margem de erro.',
    perkRoles: ['Mobilidade Base', 'Guia de Geradores', 'Leitura de Mapa', 'Reset Rápido'],
    sourceName: 'Curadoria Editorial ENTITY (Base Roster)',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-25T10:00:00Z',
  },
  {
    id: 'surv-spec-vault-finesse',
    name: 'Especialista de Vaults Rápidos (Finesse Core)',
    role: 'survivor',
    categories: ['survivor', 'specialized'],
    perkIds: ['S43P01', 'Lithe', 'WindowsOfOpportunity', 'Vigil'],
    recommendedCharacterIds: ['Lara_Croft', 'Feng_Min', 'Quentin_Smith'],
    playstyle: 'Greed de janelas e recuperação acelerada de Exhaustion',
    objective: 'Transformar janelas médias em loops intocáveis e reciclar Lithe na mesma chase.',
    rating: 4.7,
    tier: 'A',
    synergyBreakdown:
      'Finesse acelera saltos rápidos em +20% enquanto saudável, Windows garante a rota para a próxima janela, Lithe dispara na saída da estrutura e Vigil reduz o cooldown de Exhausted.',
    perkRoles: ['Vault Rápido +20%', 'Burst Pós-Vault', 'Mapa de Janelas', 'Redução de Exhaustion'],
    sourceName: 'Curadoria Editorial ENTITY',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-30T09:00:00Z',
  },
  {
    id: 'surv-spec-flash-rescuer',
    name: 'Intercetor Altruísta (Background + Flashbang)',
    role: 'survivor',
    categories: ['survivor', 'specialized', 'swf'],
    perkIds: ['S36P01', 'S27P02', 'Bond', 'Iron_Will'],
    recommendedCharacterIds: ['Renato_Lyra', 'Leon_S._Kennedy', 'Jake_Park'],
    playstyle: 'Saves furtivos de pickup em ângulos impossíveis',
    objective: 'Negar ganchos críticos sem precisar de transportar lanterna.',
    rating: 4.4,
    tier: 'B',
    synergyBreakdown:
      'Bond + Iron Will permitem acompanhar a perseguição sem ser ouvido; assim que o Killer apanha o sobrevivente, Background Player projeta-o a 200% de velocidade para largar a Flashbang.',
    perkRoles: ['Sprint no Pickup (200%)', 'Cegueira fabricada', 'Rastreio da Chase', 'Furtividade Sonora'],
    sourceName: 'Curadoria Editorial ENTITY',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-26T14:00:00Z',
  },

  // === KILLER META BUILDS ===
  {
    id: 'killer-meta-painres-grim',
    name: 'Domínio Global de Ganchos (Pain Res + Grim)',
    role: 'killer',
    categories: ['killer', 'competitive'],
    perkIds: ['K26P02', 'K26P01', 'DeadMansSwitch', 'CorruptIntervention'],
    recommendedCharacterIds: ['The_Blight', 'The_Ghoul', 'The_Artist', 'The_Mastermind'],
    playstyle: 'Controlo macro absoluto através de rotações de ganchos frescos',
    objective: 'Travar o avanço de geradores remotamente enquanto mantém perseguições curtas.',
    rating: 5.0,
    tier: 'S',
    synergyBreakdown:
      'Corrupt Intervention garante o primeiro down; Scourge Hook: Pain Resonance explode o gerador mais avançado e o grito força a ativação imediata de Dead Man’s Switch, seguido pelo bloqueio global de Grim Embrace.',
    perkRoles: ['Regressão Remota (#1 BHVR)', 'Bloqueio Global de Gens', 'Combo de Bloqueio no Grito', 'Controlo de Early Game'],
    sourceName: 'Curadoria Editorial ENTITY (Top Meta Global)',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-12-01T18:00:00Z',
  },
  {
    id: 'killer-meta-aura-predator',
    name: 'Predador de Auras Contínuas (Mobility Snowball)',
    role: 'killer',
    categories: ['killer', 'competitive'],
    perkIds: ['K24P01', 'BBQAndChilli', 'K26P02', 'K30P01'],
    recommendedCharacterIds: ['The_Nurse', 'The_Blight', 'The_Ghoul', 'The_Huntress', 'The_Hillbilly'],
    playstyle: 'Hiper-agressividade e zero segundos sem alvo visível',
    objective: 'Encadear downs em menos de 25 segundos através de leitura constante de auras.',
    rating: 4.9,
    tier: 'S',
    synergyBreakdown:
      'Lethal Pursuer inicia a pressão no segundo 1 e amplifica a duração de Barbecue & Chili e Nowhere to Hide em +2s; Pain Resonance assegura slowdown sem travar a velocidade da partida.',
    perkRoles: ['Aura Inicial + Buff (+2s)', 'Alvo Pós-Gancho (40m+)', 'Regressão Sem Parar', 'Aura no Pontapé (24m)'],
    sourceName: 'Curadoria Editorial ENTITY',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-30T20:00:00Z',
  },
  {
    id: 'killer-m1-chase-surge',
    name: 'Executor M1 Anti-Loop (Bamboozle + Surge)',
    role: 'killer',
    categories: ['killer'],
    perkIds: ['Bamboozle', 'Surge', 'K25P01', 'Sloppy_Butcher'],
    recommendedCharacterIds: ['The_Wraith', 'The_Shape', 'The_Ghost_Face', 'The_Clown', 'The_Slasher'],
    playstyle: 'Pressão territorial compacta sem perder tempo a pontapear geradores',
    objective: 'Maximizar letalidade de Killers de ataque básico em loops fortes.',
    rating: 4.7,
    tier: 'A',
    synergyBreakdown:
      'Bamboozle fecha janelas problemáticas; cada down com ataque básico dispara Surge nos geradores próximos e aplica Sloppy Butcher, enquanto Deadlock protege os geradores distantes.',
    perkRoles: ['Bloqueio de Janelas (+15%)', 'Regressão em Área no Down', 'Bloqueio Passivo Distante', 'Penalização de Cura'],
    sourceName: 'Curadoria Editorial ENTITY',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-29T11:00:00Z',
  },
  {
    id: 'killer-beginner-foundation',
    name: 'Controlo Tático Inicial (Base & Acessível)',
    role: 'killer',
    categories: ['killer', 'beginner'],
    perkIds: ['Sloppy_Butcher', 'Brutal_Strength', 'Agitation', 'No_One_Escapes_Death'],
    recommendedCharacterIds: ['The_Trapper', 'The_Wraith', 'The_Huntress', 'The_Hillbilly'],
    playstyle: 'Fundamentos diretos de perseguição, transporte e segurança no endgame',
    objective: 'Reduzir tempo perdido em pallets e ganchos usando apenas perks base gratuitas.',
    rating: 4.4,
    tier: 'B',
    synergyBreakdown:
      'Brutal Strength limpa pallets 20% mais depressa, Sloppy Butcher atrasa curas, Agitation garante chegada a ganchos estratégicos/cave e NOED oferece poder de recuperação no final.',
    perkRoles: ['Atraso de Cura', 'Quebra Rápida (+20%)', 'Transporte Veloz (+18%)', 'Ameaça Endgame (Exposed)'],
    sourceName: 'Curadoria Editorial ENTITY (Base Roster)',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-25T10:00:00Z',
  },
  {
    id: 'killer-spec-pentimento-hex',
    name: 'Ritual de Cinzas (Plaything + Pentimento)',
    role: 'killer',
    categories: ['killer', 'specialized'],
    perkIds: ['K25P02', 'K26P03', 'CorruptIntervention', 'K26P02'],
    recommendedCharacterIds: ['The_Pig', 'The_Onryo', 'The_Dredge', 'The_Cenobite', 'The_Krasue'],
    playstyle: 'Objetivo secundário forçado que pune purificação de totens',
    objective: 'Deixar sobreviventes Oblivious ou forçar -30% de velocidade de reparação global.',
    rating: 4.8,
    tier: 'A',
    synergyBreakdown:
      'Cada primeiro gancho acende um Hex: Plaything pessoal; se os sobreviventes não purificarem ficam vulneráveis a emboscadas, e se purificarem entregam combustível direto para Hex: Pentimento.',
    perkRoles: ['Oblivious por Gancho', 'Totens Reacendidos (-30% Gen)', 'Segurança Inicial', 'Regressão Principal'],
    sourceName: 'Curadoria Editorial ENTITY',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-28T16:00:00Z',
  },
  {
    id: 'killer-spec-obsession-chain',
    name: 'Caça Implacável à Obsessão (Friends ’Til the End)',
    role: 'killer',
    categories: ['killer', 'specialized'],
    perkIds: ['K34P02', 'K24P01', 'pop_goes_the_weasel', 'DeadMansSwitch'],
    recommendedCharacterIds: ['The_Dredge', 'The_Unknown', 'The_Animatronic', 'The_Spirit'],
    playstyle: 'Teletransporte / interceção imediata sobre alvos Exposed',
    objective: 'Converter cada gancho numa perseguição de um só golpe contra a Obsessão.',
    rating: 4.7,
    tier: 'A',
    synergyBreakdown:
      'Pendurar qualquer sobrevivente expõe e revela a Obsessão (estendida por Lethal Pursuer) ou faz a Obsessão gritar trocando de alvo, largando o gerador para ativar Dead Man’s Switch.',
    perkRoles: ['Exposed + Troca de Obsessão', 'Extensão de Aura', 'Regressão no Kick', 'Bloqueio no Grito'],
    sourceName: 'Curadoria Editorial ENTITY',
    classification: 'editorial',
    patchTarget: '10.3.1',
    updatedAt: '2026-11-27T19:00:00Z',
  },
];
