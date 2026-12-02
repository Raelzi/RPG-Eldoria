// Catálogo de Armaduras (Elmos, Peitorais e Botas) de Eldoria

export const ARMOR_SLOTS = {
  helm: { id: 'helm', label: 'Elmo / Cabeça', shortLabel: 'Elmo' },
  chest: { id: 'chest', label: 'Peitoral / Armadura', shortLabel: 'Peitoral' },
  boots: { id: 'boots', label: 'Botas / Grevas', shortLabel: 'Botas' },
};

export const ARMORS_CATALOG = [
  // ================= ELMOS / CABEÇA (helm) =================
  {
    id: 'iron_bascinet',
    name: 'Bacinete de Ferro',
    slot: 'helm',
    rarity: 'comum',
    minLevel: 1,
    buyPrice: 45,
    sellPrice: 18,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Pesado',
    description: 'Elmo militar de ferro batido que protege o crânio contra golpes contundentes.',
    bonuses: { def: 2, maxHp: 8 },
  },
  {
    id: 'scout_hood',
    name: 'Capuz de Couro Escuro',
    slot: 'helm',
    rarity: 'comum',
    minLevel: 1,
    buyPrice: 45,
    sellPrice: 18,
    compatibleClasses: ['rogue', 'mage'],
    weightLabel: 'Leve',
    description: 'Capuz maleável que oculta o rosto nas sombras sem limitar a visão ou conjuração.',
    bonuses: { def: 1, maxHp: 6, dex: 1, int: 1 },
  },
  {
    id: 'helm_comprehending',
    name: 'Elmo da Compreensão',
    slot: 'helm',
    rarity: 'incomum',
    minLevel: 2,
    buyPrice: 130,
    sellPrice: 48,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Universal',
    description: 'Gravado com runas antigas que clareiam a mente e reforçam a concentração em batalha.',
    bonuses: { def: 3, maxHp: 12, int: 2, maxMp: 10 },
  },
  {
    id: 'crusader_greathelm',
    name: 'Grande Elmo Templário',
    slot: 'helm',
    rarity: 'incomum',
    minLevel: 2,
    buyPrice: 140,
    sellPrice: 52,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Pesado',
    description: 'Elmo fechado reforçado com viseira em cruz de latão para a linha de frente.',
    bonuses: { def: 5, maxHp: 16, str: 1 },
  },
  {
    id: 'helm_teleportation',
    name: 'Elmo Astral dos Ventos',
    slot: 'helm',
    rarity: 'raro',
    minLevel: 4,
    buyPrice: 270,
    sellPrice: 100,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Universal',
    description: 'Engastado com safiras astrais que ampliam seus reflexos e reserva mística.',
    bonuses: { def: 5, maxHp: 18, dex: 3, maxMp: 15 },
  },
  {
    id: 'necromancer_diadem',
    name: 'Diadema de Obsidiana',
    slot: 'helm',
    rarity: 'raro',
    minLevel: 4,
    buyPrice: 280,
    sellPrice: 105,
    compatibleClasses: ['mage'],
    weightLabel: 'Místico',
    description: 'Coroa estreita de vidro vulcânico que canaliza feitiços arcanos e necromânticos.',
    bonuses: { def: 3, maxHp: 15, int: 5, maxMp: 24 },
  },
  {
    id: 'helm_brilliance',
    name: 'Elmo do Brilho Real',
    slot: 'helm',
    rarity: 'epico',
    minLevel: 6,
    buyPrice: 600,
    sellPrice: 225,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Universal',
    description: 'Cravejado de diamantes, rubis e opalas de fogo que irradiam poder majestoso.',
    bonuses: { def: 7, maxHp: 26, str: 3, int: 3, critChance: 4 },
  },
  {
    id: 'dragon_crown_legendary',
    name: 'Coroa Dracônica Ancestral',
    slot: 'helm',
    rarity: 'lendario',
    minLevel: 7,
    buyPrice: null,
    sellPrice: 380,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Relíquia',
    description: 'Forjada com chifres de um dragão ancião: concede soberania absoluta em batalha.',
    bonuses: { def: 10, maxHp: 36, str: 4, int: 4, dex: 4, critChance: 5 },
  },

  // ================= PEITORAIS / ARMADURAS (chest) =================
  {
    id: 'apprentice_robe',
    name: 'Túnica Acolchoada Arcana',
    slot: 'chest',
    rarity: 'comum',
    minLevel: 1,
    buyPrice: 55,
    sellPrice: 20,
    compatibleClasses: ['mage'],
    weightLabel: 'Místico',
    description: 'Veste reforçada com fios de prata simples para estudiosos das artes místicas.',
    bonuses: { def: 2, maxHp: 10, maxMp: 12, int: 1 },
  },
  {
    id: 'studded_leather',
    name: 'Armadura de Couro Batido',
    slot: 'chest',
    rarity: 'comum',
    minLevel: 1,
    buyPrice: 60,
    sellPrice: 22,
    compatibleClasses: ['rogue', 'warrior'],
    weightLabel: 'Leve',
    description: 'Couro endurecido reforçado com rebites metálicos leves que preservam a agilidade.',
    bonuses: { def: 3, maxHp: 12, dex: 2 },
  },
  {
    id: 'iron_chain_shirt',
    name: 'Camisão de Malha de Ferro',
    slot: 'chest',
    rarity: 'comum',
    minLevel: 1,
    buyPrice: 65,
    sellPrice: 24,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Pesado',
    description: 'Anéis entrelaçados de ferro forjado que absorvem estocadas e cortes.',
    bonuses: { def: 5, maxHp: 18 },
  },
  {
    id: 'mithral_shirt',
    name: 'Camisão de Mithral',
    slot: 'chest',
    rarity: 'incomum',
    minLevel: 2,
    buyPrice: 145,
    sellPrice: 54,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Mithral Leve',
    description: 'Malha prateada finíssima e leve que pode ser vestida sob mantos por qualquer aventureiro.',
    bonuses: { def: 5, maxHp: 18, dex: 2 },
  },
  {
    id: 'adamantine_chain',
    name: 'Cota de Malha de Adamante',
    slot: 'chest',
    rarity: 'incomum',
    minLevel: 2,
    buyPrice: 155,
    sellPrice: 58,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Pesado',
    description: 'Forjada em liga metálica negra quase indestrutível que amortece impactos brutais.',
    bonuses: { def: 8, maxHp: 24 },
  },
  {
    id: 'shadow_weave_robe',
    name: 'Veste das Sombras Tecidas',
    slot: 'chest',
    rarity: 'incomum',
    minLevel: 2,
    buyPrice: 140,
    sellPrice: 52,
    compatibleClasses: ['mage'],
    weightLabel: 'Místico',
    description: 'Manto escuro bordado com runas lunares que amplia o fluxo de Éter.',
    bonuses: { def: 4, maxHp: 15, int: 3, maxMp: 20 },
  },
  {
    id: 'stalker_jerkin',
    name: 'Gibão do Espreitador',
    slot: 'chest',
    rarity: 'incomum',
    minLevel: 2,
    buyPrice: 140,
    sellPrice: 52,
    compatibleClasses: ['rogue'],
    weightLabel: 'Leve',
    description: 'Couro tratado em óleo silencioso para emboscadas rápidas à curta e longa distância.',
    bonuses: { def: 5, maxHp: 16, dex: 3, critChance: 4 },
  },
  {
    id: 'elven_chain',
    name: 'Malha Élfica Ancestral',
    slot: 'chest',
    rarity: 'raro',
    minLevel: 4,
    buyPrice: 295,
    sellPrice: 110,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Universal',
    description: 'Obra-prima das florestas antigas que oferece alta proteção sem exigir força pesada.',
    bonuses: { def: 8, maxHp: 24, dex: 3, int: 2 },
  },
  {
    id: 'glamoured_studded_leather',
    name: 'Couro Batido Ilusório',
    slot: 'chest',
    rarity: 'raro',
    minLevel: 4,
    buyPrice: 285,
    sellPrice: 105,
    compatibleClasses: ['rogue'],
    weightLabel: 'Leve',
    description: 'Armadura encantada que confunde a mira adversária e amplia sua precisão letal.',
    bonuses: { def: 7, maxHp: 24, dex: 5, critChance: 6 },
  },
  {
    id: 'robe_of_stars',
    name: 'Manto das Estrelas',
    slot: 'chest',
    rarity: 'raro',
    minLevel: 4,
    buyPrice: 295,
    sellPrice: 110,
    compatibleClasses: ['mage'],
    weightLabel: 'Místico',
    description: 'Manto azul-noturno salpicado de constelações cintilantes que pulsam com energia astral.',
    bonuses: { def: 6, maxHp: 20, int: 5, maxMp: 30 },
  },
  {
    id: 'runic_half_plate',
    name: 'Meia-Armadura Rúnica',
    slot: 'chest',
    rarity: 'raro',
    minLevel: 4,
    buyPrice: 310,
    sellPrice: 115,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Pesado',
    description: 'Placas peitorais gravadas com selos de proteção contra garras e lâminas.',
    bonuses: { def: 11, maxHp: 32, str: 2 },
  },
  {
    id: 'dwarven_plate',
    name: 'Armadura de Placas Anã',
    slot: 'chest',
    rarity: 'epico',
    minLevel: 6,
    buyPrice: 690,
    sellPrice: 245,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Pesado',
    description: 'Forjada nas grandes fornalhas subterrâneas para resistir a investidas colossais.',
    bonuses: { def: 15, maxHp: 42, str: 4 },
  },
  {
    id: 'dragon_scale_mail',
    name: 'Cota de Escamas de Dragão',
    slot: 'chest',
    rarity: 'epico',
    minLevel: 6,
    buyPrice: 720,
    sellPrice: 255,
    compatibleClasses: ['warrior', 'paladin', 'rogue'],
    weightLabel: 'Escamas',
    description: 'Revestida com escamas dracônicas legítimas resistentes ao fogo, ácido e aço.',
    bonuses: { def: 12, maxHp: 36, str: 3, dex: 4, critChance: 4 },
  },
  {
    id: 'robe_scintillating',
    name: 'Manto das Cores Cintilantes',
    slot: 'chest',
    rarity: 'epico',
    minLevel: 6,
    buyPrice: 660,
    sellPrice: 235,
    compatibleClasses: ['mage'],
    weightLabel: 'Místico',
    description: 'Emite cascatas hipnóticos de luz arcana que ofuscam os olhos dos inimigos.',
    bonuses: { def: 9, maxHp: 28, int: 7, maxMp: 40 },
  },
  {
    id: 'armor_invulnerability',
    name: 'Armadura da Invulnerabilidade',
    slot: 'chest',
    rarity: 'lendario',
    minLevel: 7,
    buyPrice: null,
    sellPrice: 390,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Relíquia Pesada',
    description: 'Couraça dourada ancestral capaz de repelir até os golpes mais devastadores.',
    bonuses: { def: 20, maxHp: 55, str: 5 },
  },
  {
    id: 'robe_archmagi',
    name: 'Manto do Arquimago',
    slot: 'chest',
    rarity: 'lendario',
    minLevel: 7,
    buyPrice: null,
    sellPrice: 390,
    compatibleClasses: ['mage'],
    weightLabel: 'Relíquia Mística',
    description: 'Vestimenta suprema bordada em ouro e platina dos soberanos arcanos.',
    bonuses: { def: 12, maxHp: 38, int: 10, maxMp: 55, critChance: 6 },
  },
  {
    id: 'nightstalker_shroud',
    name: 'Mortalha do Mestre das Sombras',
    slot: 'chest',
    rarity: 'lendario',
    minLevel: 7,
    buyPrice: null,
    sellPrice: 390,
    compatibleClasses: ['rogue'],
    weightLabel: 'Relíquia Leve',
    description: 'Armadura lendária tecida com penumbra sólida do Véu para Ladinos e Arqueiros.',
    bonuses: { def: 13, maxHp: 38, dex: 9, str: 3, critChance: 12 },
  },

  // ================= BOTAS / GREVAS (boots) =================
  {
    id: 'traveler_boots',
    name: 'Botas de Couro da Estrada',
    slot: 'boots',
    rarity: 'comum',
    minLevel: 1,
    buyPrice: 45,
    sellPrice: 16,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Universal',
    description: 'Botas resistentes de sola grossa para longas marchas por ruínas e pântanos.',
    bonuses: { def: 1, maxHp: 6, dex: 1 },
  },
  {
    id: 'boots_striding',
    name: 'Botas de Passos Largos',
    slot: 'boots',
    rarity: 'incomum',
    minLevel: 2,
    buyPrice: 125,
    sellPrice: 46,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Universal',
    description: 'Impulsionam seus saltos e impedem que o terreno difícil reduza seu ritmo.',
    bonuses: { def: 2, maxHp: 12, dex: 3 },
  },
  {
    id: 'forged_iron_greaves',
    name: 'Grevas de Ferro Batido',
    slot: 'boots',
    rarity: 'incomum',
    minLevel: 2,
    buyPrice: 135,
    sellPrice: 50,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Pesado',
    description: 'Grevas articuladas de ferro que ancoram sua postura contra investidas pesadas.',
    bonuses: { def: 4, maxHp: 16, str: 1 },
  },
  {
    id: 'winged_boots',
    name: 'Botas Aladas',
    slot: 'boots',
    rarity: 'raro',
    minLevel: 4,
    buyPrice: 275,
    sellPrice: 102,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Universal',
    description: 'Pequenas asas gravadas nos calcanhares concedem agilidade sobrenatural.',
    bonuses: { def: 4, maxHp: 18, dex: 5, critChance: 4 },
  },
  {
    id: 'boots_of_speed',
    name: 'Botas de Velocidade',
    slot: 'boots',
    rarity: 'epico',
    minLevel: 6,
    buyPrice: 580,
    sellPrice: 215,
    compatibleClasses: ['warrior', 'mage', 'rogue', 'paladin'],
    weightLabel: 'Universal',
    description: 'Bater os calcanhares dobra sua velocidade de reação e dificulta ataques inimigos.',
    bonuses: { def: 6, maxHp: 24, dex: 7, critChance: 6 },
  },
  {
    id: 'titan_sabatons',
    name: 'Grevas Lendárias do Colosso',
    slot: 'boots',
    rarity: 'lendario',
    minLevel: 7,
    buyPrice: null,
    sellPrice: 360,
    compatibleClasses: ['warrior', 'paladin'],
    weightLabel: 'Relíquia Pesada',
    description: 'Escarpes de adamante dourado que fazem o chão tremer a cada passo.',
    bonuses: { def: 10, maxHp: 36, str: 5 },
  },
  {
    id: 'phantom_treads',
    name: 'Passos Etéreos do Eclipse',
    slot: 'boots',
    rarity: 'lendario',
    minLevel: 7,
    buyPrice: null,
    sellPrice: 360,
    compatibleClasses: ['rogue', 'mage'],
    weightLabel: 'Relíquia Leve',
    description: 'Botas incorpóreas que atravessam sombras sem deixar pegadas nem ruído.',
    bonuses: { def: 7, maxHp: 28, dex: 7, int: 6, critChance: 8 },
  },
];

export function resolveArmorData(armor) {
  if (!armor) return null;
  const canonical = ARMORS_CATALOG.find((a) => a.id === armor.id);
  return canonical ? { ...armor, ...canonical } : armor;
}

export function isArmorCompatible(armor, classId) {
  const resolved = resolveArmorData(armor);
  if (!resolved || !classId) return false;
  return (resolved.compatibleClasses || []).includes(classId);
}

function rollArmorRarity({
  playerLevel = 1,
  ndValue = 0.25,
  isBoss = false,
}) {
  const r = Math.random();
  if (isBoss) {
    if (playerLevel <= 2) {
      if (r < 0.35) return 'incomum';
      if (r < 0.82) return 'raro';
      if (r < 0.98) return 'epico';
      return 'lendario';
    }
    if (playerLevel <= 4) {
      if (r < 0.15) return 'incomum';
      if (r < 0.58) return 'raro';
      if (r < 0.9) return 'epico';
      return 'lendario';
    }
    if (r < 0.3) return 'raro';
    if (r < 0.75) return 'epico';
    return 'lendario';
  }

  if (playerLevel <= 2 && ndValue < 2) {
    if (r < 0.45) return 'comum';
    if (r < 0.88) return 'incomum';
    if (r < 0.99) return 'raro';
    return 'epico';
  }

  if (playerLevel <= 4 && ndValue < 5) {
    if (r < 0.15) return 'comum';
    if (r < 0.58) return 'incomum';
    if (r < 0.89) return 'raro';
    if (r < 0.985) return 'epico';
    return 'lendario';
  }

  if (r < 0.25) return 'incomum';
  if (r < 0.65) return 'raro';
  if (r < 0.92) return 'epico';
  return 'lendario';
}

export function pickRandomArmorDrop(
  excludeIds = [],
  preferredClassId = null,
  dropContext = {}
) {
  const unowned = ARMORS_CATALOG.filter((a) => !excludeIds.includes(a.id));
  const basePool = unowned.length > 0 ? unowned : ARMORS_CATALOG;

  const targetRarity = rollArmorRarity(dropContext);
  const rarityMatches = basePool.filter((a) => a.rarity === targetRarity);
  const activePool = rarityMatches.length > 0 ? rarityMatches : basePool;

  if (preferredClassId && Math.random() < 0.65) {
    const compat = activePool.filter((a) =>
      isArmorCompatible(a, preferredClassId)
    );
    if (compat.length > 0) {
      return compat[Math.floor(Math.random() * compat.length)];
    }
  }

  return activePool[Math.floor(Math.random() * activePool.length)];
}
