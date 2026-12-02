// Arsenal Mágico, Relíquias, Bênçãos, Baralho das Surpresas e Masmorras de Eldoria

export const RARITY_CONFIG = {
  comum: {
    id: 'comum',
    label: 'Comum',
    textCls: 'text-[#dfd3c0]',
    badgeCls: 'bg-[#261d15] text-[#dfd3c0] border-[#6b533b]',
  },
  incomum: {
    id: 'incomum',
    label: 'Incomum',
    textCls: 'text-emerald-400',
    badgeCls: 'bg-emerald-950/75 text-emerald-300 border-emerald-500/55',
  },
  raro: {
    id: 'raro',
    label: 'Raro',
    textCls: 'text-sky-400',
    badgeCls: 'bg-sky-950/75 text-sky-300 border-sky-500/55',
  },
  epico: {
    id: 'epico',
    label: 'Épico',
    textCls: 'text-purple-400',
    badgeCls: 'bg-purple-950/75 text-purple-300 border-purple-500/60',
  },
  muito_raro: {
    id: 'epico',
    label: 'Épico',
    textCls: 'text-purple-400',
    badgeCls: 'bg-purple-950/75 text-purple-300 border-purple-500/60',
  },
  lendario: {
    id: 'lendario',
    label: 'Lendário',
    textCls: 'text-yellow-300',
    badgeCls: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/65',
  },
};

export const CLASS_LABELS = {
  warrior: 'Guerreiro / Berserker',
  mage: 'Arcanista / Necromante',
  rogue: 'Ladino / Arqueiro',
  paladin: 'Paladino / Pacto Quebrado',
};

export const CLASS_GROUPS = [
  {
    classId: 'warrior',
    label: 'Guerreiro / Berserker',
    subClasses: ['Berserker', 'Guerreiro'],
  },
  {
    classId: 'mage',
    label: 'Arcanista / Necromante',
    subClasses: ['Arcanista', 'Necromante'],
  },
  {
    classId: 'rogue',
    label: 'Ladino / Arqueiro',
    subClasses: ['Ladino', 'Arqueiro'],
  },
  {
    classId: 'paladin',
    label: 'Paladino / Pacto Quebrado',
    subClasses: ['Paladino', 'Pacto Quebrado'],
  },
];

export const MAGIC_WEAPONS = [
  // ================= 1. BERSERKER (Guerreiro • Duas Mãos) =================
  {
    id: 'ferocious_greatsword',
    name: 'Montante de Alerta +1',
    classId: 'warrior',
    subClass: 'Berserker',
    archetypeId: 'two_handed_sword',
    compatibleClasses: ['warrior'],
    rarity: 'incomum',
    sellPrice: 50,
    type: 'Berserker • Duas Mãos',
    scalingStat: 'str',
    description:
      'Montante temperada com runas de prontidão que mantém os instintos do Berserker sempre alertas (+2 dano extra).',
    bonuses: { str: 9, def: 1, maxHp: 12, int: 0, dex: 1, maxMp: 0, critChance: 4 },
    flavorVerb: 'desfere um talho alerta com a Montante +1',
    magicPassive: {
      bonusFlatDmg: 2,
    },
  },
  {
    id: 'berserker_battleaxe',
    name: 'Machado Feroz do Berserker',
    classId: 'warrior',
    subClass: 'Berserker',
    archetypeId: 'two_handed_sword',
    compatibleClasses: ['warrior'],
    rarity: 'raro',
    sellPrice: 105,
    type: 'Berserker • Machado Raro',
    scalingStat: 'str',
    description:
      'Machado pesado forjado nas terras bárbaras: amplia sua vitalidade máxima em batalha e causa +4 de dano bruto.',
    bonuses: { str: 11, def: 1, maxHp: 22, int: 0, dex: 2, maxMp: 0, critChance: 6 },
    flavorVerb: 'parte escudos com o Machado Feroz do Berserker',
    magicPassive: {
      bonusFlatDmg: 4,
    },
  },
  {
    id: 'sword_wounding',
    name: 'Montante do Sangramento',
    classId: 'warrior',
    subClass: 'Berserker',
    archetypeId: 'two_handed_sword',
    compatibleClasses: ['warrior'],
    rarity: 'epico',
    sellPrice: 235,
    type: 'Berserker • Duas Mãos Épica',
    scalingStat: 'str',
    description:
      'Lâmina serrilhada encantada: feridas abertas não estancam facilmente, com 55% de chance de Sangramento profundo.',
    bonuses: { str: 13, def: 2, maxHp: 25, int: 0, dex: 2, maxMp: 0, critChance: 10 },
    flavorVerb: 'rasga com fúria usando a Montante do Sangramento',
    magicPassive: {
      bonusFlatDmg: 4,
      procStatus: { type: 'bleed', chance: 0.55, duration: 3, dotDamage: 7 },
    },
  },
  {
    id: 'berserker_greataxe',
    name: 'Espada Vorpal Colossal',
    classId: 'warrior',
    subClass: 'Berserker',
    archetypeId: 'two_handed_sword',
    compatibleClasses: ['warrior'],
    rarity: 'lendario',
    sellPrice: 380,
    type: 'Berserker • Relíquia Lendária',
    scalingStat: 'str',
    description:
      'Lâmina lendária de gume absoluto capaz de fender qualquer armadura (+7 dano letal e drena +8 HP em críticos).',
    bonuses: { str: 16, def: 3, maxHp: 32, int: 0, dex: 3, maxMp: 5, critChance: 16 },
    flavorVerb: 'executa um corte vorpal devastador',
    magicPassive: {
      bonusFlatDmg: 7,
      lifestealOnHit: 2,
      lifestealOnCrit: 8,
    },
  },

  // ================= 2. GUERREIRO (Espada e Escudo) =================
  {
    id: 'sentinel_sword_shield',
    name: 'Espada & Escudo Sentinela',
    classId: 'warrior',
    subClass: 'Guerreiro',
    archetypeId: 'sword_and_shield',
    compatibleClasses: ['warrior'],
    rarity: 'incomum',
    sellPrice: 50,
    type: 'Guerreiro • Espada e Escudo',
    scalingStat: 'str',
    description:
      'Escudo gravado com um olho vigilante eterno: reforça sua postura defensiva (+6 Escudo inicial em batalha).',
    bonuses: { str: 6, def: 6, maxHp: 18, int: 0, dex: 2, maxMp: 5, critChance: 2 },
    flavorVerb: 'avança em guarda com o Escudo Sentinela',
    magicPassive: {
      battleStartShield: 6,
    },
  },
  {
    id: 'flame_tongue',
    name: 'Língua Flamejante & Égide',
    classId: 'warrior',
    subClass: 'Guerreiro',
    archetypeId: 'sword_and_shield',
    compatibleClasses: ['warrior'],
    rarity: 'raro',
    sellPrice: 105,
    type: 'Guerreiro • Espada Ígnea',
    scalingStat: 'str',
    description:
      'Labaredas irrompem da lâmina ao comando do portador, causando +4 de dano de fogo e 35% de chance de Queimadura.',
    bonuses: { str: 8, def: 7, maxHp: 22, int: 0, dex: 1, maxMp: 5, critChance: 4 },
    flavorVerb: 'corta em chamas com a Língua Flamejante',
    magicPassive: {
      bonusFlatDmg: 4,
      procStatus: { type: 'burn', chance: 0.35, duration: 2, dotDamage: 8 },
    },
  },
  {
    id: 'frost_brand_shield',
    name: 'Marca Gélida & Baluarte',
    classId: 'warrior',
    subClass: 'Guerreiro',
    archetypeId: 'sword_and_shield',
    compatibleClasses: ['warrior'],
    rarity: 'epico',
    sellPrice: 235,
    type: 'Guerreiro • Lâmina Glacial',
    scalingStat: 'str',
    description:
      'Forjada em aço ártico ancestral: causa +5 de dano glacial e tem 35% de chance de Enfraquecer o inimigo.',
    bonuses: { str: 10, def: 9, maxHp: 28, int: 0, dex: 2, maxMp: 10, critChance: 5 },
    flavorVerb: 'congela o avanço inimigo com a Marca Gélida',
    magicPassive: {
      bonusFlatDmg: 5,
      procStatus: { type: 'weaken', chance: 0.35, duration: 2 },
    },
  },
  {
    id: 'titan_bulwark',
    name: 'Defensora & Égide Dracônica',
    classId: 'warrior',
    subClass: 'Guerreiro',
    archetypeId: 'sword_and_shield',
    compatibleClasses: ['warrior'],
    rarity: 'lendario',
    sellPrice: 380,
    type: 'Guerreiro • Relíquia Lendária',
    scalingStat: 'str',
    description:
      'Relíquia máxima dos campeões da muralha: concede +16 de Escudo inicial em toda luta e +5 de dano.',
    bonuses: { str: 13, def: 12, maxHp: 38, int: 0, dex: 2, maxMp: 12, critChance: 6 },
    flavorVerb: 'investe inabalável com a Espada Defensora',
    magicPassive: {
      battleStartShield: 16,
      bonusFlatDmg: 5,
    },
  },

  // ================= 3. ARCANISTA (Mago • Cajados) =================
  {
    id: 'wand_war_mage',
    name: 'Varinha do Mago de Guerra',
    classId: 'mage',
    subClass: 'Arcanista',
    archetypeId: 'runic_staff',
    compatibleClasses: ['mage'],
    rarity: 'incomum',
    sellPrice: 50,
    type: 'Arcanista • Foco Arcano',
    scalingStat: 'int',
    description:
      'Foco rúnico de batalha que amplia a precisão de magias ofensivas (+2 dano extra e +1 MP por ataque).',
    bonuses: { str: 0, def: 2, maxHp: 5, int: 9, dex: 2, maxMp: 24, critChance: 4 },
    flavorVerb: 'dispara feixes arcanos com a Varinha de Guerra',
    magicPassive: {
      bonusFlatDmg: 2,
      bonusMpOnAttack: 1,
    },
  },
  {
    id: 'staff_of_fire',
    name: 'Cajado do Fogo',
    classId: 'mage',
    subClass: 'Arcanista',
    archetypeId: 'runic_staff',
    compatibleClasses: ['mage'],
    rarity: 'raro',
    sellPrice: 105,
    type: 'Arcanista • Cajado Elemental',
    scalingStat: 'int',
    description:
      'Entalhado em madeira vulcânica incandescente (+4 dano ígneo e 30% de Queimadura nos ataques básicos).',
    bonuses: { str: 0, def: 3, maxHp: 12, int: 11, dex: 2, maxMp: 30, critChance: 5 },
    flavorVerb: 'incinera o ar com o Cajado do Fogo',
    magicPassive: {
      bonusFlatDmg: 4,
      procStatus: { type: 'burn', chance: 0.3, duration: 2, dotDamage: 8 },
    },
  },
  {
    id: 'staff_power',
    name: 'Cajado do Poder',
    classId: 'mage',
    subClass: 'Arcanista',
    archetypeId: 'runic_staff',
    compatibleClasses: ['mage'],
    rarity: 'epico',
    sellPrice: 235,
    type: 'Arcanista • Cajado Épico',
    scalingStat: 'int',
    description:
      'Cajado épico da Torre Astral: reduz o custo de habilidades em -2 MP e regenera +2 MP extra nos ataques básicos.',
    bonuses: { str: 0, def: 5, maxHp: 20, int: 13, dex: 2, maxMp: 38, critChance: 6 },
    flavorVerb: 'descarrega poder puro com o Cajado do Poder',
    magicPassive: {
      mpCostReduction: 2,
      bonusMpOnAttack: 2,
      bonusFlatDmg: 4,
    },
  },
  {
    id: 'staff_of_the_magi',
    name: 'Cajado dos Magos',
    classId: 'mage',
    subClass: 'Arcanista',
    archetypeId: 'runic_staff',
    compatibleClasses: ['mage'],
    rarity: 'lendario',
    sellPrice: 380,
    type: 'Arcanista • Relíquia Lendária',
    scalingStat: 'int',
    description:
      'Artefato supremo do conclave arcano (-3 MP nos custos, +4 MP por ataque e +6 de dano místico!).',
    bonuses: { str: 0, def: 6, maxHp: 28, int: 16, dex: 3, maxMp: 50, critChance: 10 },
    flavorVerb: 'invoca poder cataclísmico pelo Cajado dos Magos',
    magicPassive: {
      mpCostReduction: 3,
      bonusMpOnAttack: 4,
      bonusFlatDmg: 6,
    },
  },

  // ================= 4. NECROMANTE (Mago • Grimórios) =================
  {
    id: 'codex_bone_whispers',
    name: 'Códice dos Sussurros Ósseos',
    classId: 'mage',
    subClass: 'Necromante',
    archetypeId: 'necro_grimoire',
    compatibleClasses: ['mage'],
    allowsNecromancy: true,
    rarity: 'incomum',
    sellPrice: 50,
    type: 'Necromante • Grimório Incomum',
    scalingStat: 'int',
    description:
      'Tratado necromântico encadernado em pergaminho cinzento: fortalece rituais de invocação e reserva de Éter.',
    bonuses: { str: 0, def: 2, maxHp: 14, int: 9, dex: 0, maxMp: 28, critChance: 0 },
    flavorVerb: 'canaliza ecos fúnebres pelo Códice Ósseo',
    magicPassive: {
      bonusFlatDmg: 2,
    },
  },
  {
    id: 'staff_withering',
    name: 'Grimório do Definhamento',
    classId: 'mage',
    subClass: 'Necromante',
    archetypeId: 'necro_grimoire',
    compatibleClasses: ['mage'],
    allowsNecromancy: true,
    rarity: 'raro',
    sellPrice: 105,
    type: 'Necromante • Tomo Raro',
    scalingStat: 'int',
    description:
      'Tomo encadernado em ossos antigos: comanda Esqueletos, causa +4 de dano necrótico e 35% de chance de Enfraquecer.',
    bonuses: { str: 0, def: 3, maxHp: 18, int: 11, dex: 0, maxMp: 32, critChance: 0 },
    flavorVerb: 'projeta miasma necrótico com o Grimório do Definhamento',
    magicPassive: {
      bonusFlatDmg: 4,
      procStatus: { type: 'weaken', chance: 0.35, duration: 2 },
    },
  },
  {
    id: 'tome_clear_thought_necro',
    name: 'Tomo das Almas Acorrentadas',
    classId: 'mage',
    subClass: 'Necromante',
    archetypeId: 'necro_grimoire',
    compatibleClasses: ['mage'],
    allowsNecromancy: true,
    rarity: 'epico',
    sellPrice: 235,
    type: 'Necromante • Tomo Épico',
    scalingStat: 'int',
    description:
      'Grimório épico das criptas reais: cada Esqueleto causa +1 de dano extra e reduz o custo de magias em -1 MP.',
    bonuses: { str: 0, def: 4, maxHp: 22, int: 13, dex: 1, maxMp: 40, critChance: 5 },
    flavorVerb: 'liberta espectros famintos do Tomo das Almas',
    magicPassive: {
      bonusMinionDmg: 1,
      mpCostReduction: 1,
      bonusFlatDmg: 3,
    },
  },
  {
    id: 'tome_stilled_tongue',
    name: 'Tomo da Língua Quieta',
    classId: 'mage',
    subClass: 'Necromante',
    archetypeId: 'necro_grimoire',
    compatibleClasses: ['mage'],
    allowsNecromancy: true,
    rarity: 'lendario',
    sellPrice: 380,
    type: 'Necromante • Relíquia Sombria',
    scalingStat: 'int',
    description:
      'Relíquia proibida dos senhores mortos-vivos: ergue +1 Esqueleto grátis no início da luta e lacaios causam +2 de dano!',
    bonuses: { str: 0, def: 5, maxHp: 28, int: 16, dex: 2, maxMp: 48, critChance: 8 },
    flavorVerb: 'entoa segredos proibidos do Tomo da Língua Quieta',
    magicPassive: {
      freeStartMinion: 1,
      bonusMinionDmg: 2,
      mpCostReduction: 2,
    },
  },

  // ================= 5. LADINO (Adagas) =================
  {
    id: 'daggers_of_warning',
    name: 'Adagas da Vigilância',
    classId: 'rogue',
    subClass: 'Ladino',
    archetypeId: 'twin_daggers',
    compatibleClasses: ['rogue'],
    rarity: 'incomum',
    sellPrice: 50,
    type: 'Ladino • Adagas Incomuns',
    scalingStat: 'dex',
    description:
      'Lâminas leves encantadas que ampliam seus reflexos furtivos e precisão nos pontos vitais (+2 dano extra).',
    bonuses: { str: 2, def: 1, maxHp: 8, int: 0, dex: 8, maxMp: 8, critChance: 13 },
    flavorVerb: 'golpeia num piscar de olhos com as Adagas da Vigilância',
    magicPassive: {
      bonusFlatDmg: 2,
    },
  },
  {
    id: 'dagger_venom',
    name: 'Adagas de Veneno',
    classId: 'rogue',
    subClass: 'Ladino',
    archetypeId: 'twin_daggers',
    compatibleClasses: ['rogue'],
    rarity: 'raro',
    sellPrice: 105,
    type: 'Ladino • Adagas Raras',
    scalingStat: 'dex',
    description:
      'Lâminas serrilhadas negras que secretam toxina letal com 45% de chance de aplicar Veneno nos ataques básicos.',
    bonuses: { str: 3, def: 1, maxHp: 12, int: 0, dex: 10, maxMp: 10, critChance: 15 },
    flavorVerb: 'perfura silenciosamente com as Adagas de Veneno',
    magicPassive: {
      procStatus: { type: 'poison', chance: 0.45, duration: 3, dotDamage: 8 },
    },
  },
  {
    id: 'dancing_daggers',
    name: 'Punhais Dançarinos',
    classId: 'rogue',
    subClass: 'Ladino',
    archetypeId: 'twin_daggers',
    compatibleClasses: ['rogue'],
    rarity: 'epico',
    sellPrice: 235,
    type: 'Ladino • Lâminas Épicas',
    scalingStat: 'dex',
    description:
      'Punhais encantados que flutuam nas sombras atacando em sincronia (+5 dano ágil extra e +17% Crítico).',
    bonuses: { str: 4, def: 2, maxHp: 16, int: 0, dex: 12, maxMp: 14, critChance: 17 },
    flavorVerb: 'executa uma dança de cortes com os Punhais Dançarinos',
    magicPassive: {
      bonusFlatDmg: 5,
    },
  },

  // ================= 6. ARQUEIRO (Ladino • Arcos) =================
  {
    id: 'hunter_bow_plus1',
    name: 'Arco Élfico +1',
    classId: 'rogue',
    subClass: 'Arqueiro',
    archetypeId: 'longbow',
    compatibleClasses: ['rogue'],
    rarity: 'incomum',
    sellPrice: 50,
    type: 'Arqueiro • Arco Incomum',
    scalingStat: 'dex',
    description:
      'Arco élfico perfeitamente balanceado cuja corda encantada adiciona +2 de dano perfurante a cada flecha.',
    bonuses: { str: 3, def: 1, maxHp: 8, int: 1, dex: 7, maxMp: 6, critChance: 11 },
    flavorVerb: 'dispara com precisão usando o Arco Élfico +1',
    magicPassive: {
      bonusFlatDmg: 2,
    },
  },
  {
    id: 'elven_longbow',
    name: 'Arco da Caçada Selvagem',
    classId: 'rogue',
    subClass: 'Arqueiro',
    archetypeId: 'longbow',
    compatibleClasses: ['rogue'],
    rarity: 'raro',
    sellPrice: 105,
    type: 'Arqueiro • Arco Raro',
    scalingStat: 'dex',
    description:
      'Arco rúnico dos patrulheiros reais: concede +4 de dano perfurante extra e +13% de Chance Crítica.',
    bonuses: { str: 4, def: 1, maxHp: 12, int: 1, dex: 10, maxMp: 10, critChance: 13 },
    flavorVerb: 'dispara uma flecha veloz com o Arco da Caçada Selvagem',
    magicPassive: {
      bonusFlatDmg: 4,
    },
  },
  {
    id: 'oathbow',
    name: 'Arco do Juramento',
    classId: 'rogue',
    subClass: 'Arqueiro',
    archetypeId: 'longbow',
    compatibleClasses: ['rogue'],
    rarity: 'epico',
    sellPrice: 235,
    type: 'Arqueiro • Arco Épico',
    scalingStat: 'dex',
    description:
      '"Morte rápida aos meus inimigos": +16% Crítico e +22% de dano contra Chefes e inimigos de alto desafio.',
    bonuses: { str: 4, def: 2, maxHp: 16, int: 2, dex: 12, maxMp: 15, critChance: 16 },
    flavorVerb: 'dispara uma flecha juramentada com o Arco do Juramento',
    magicPassive: {
      swornEnemyBonusPct: 0.22,
    },
  },
  {
    id: 'solar_slayer_bow',
    name: 'Arco Solar do Extermínio',
    classId: 'rogue',
    subClass: 'Arqueiro',
    archetypeId: 'longbow',
    compatibleClasses: ['rogue'],
    rarity: 'lendario',
    sellPrice: 380,
    type: 'Arqueiro • Relíquia Lendária',
    scalingStat: 'dex',
    description:
      'Arco celestial lendário cujas flechas luminosas causam +6 dano, +25% contra Chefes e 35% de Queimadura Solar!',
    bonuses: { str: 6, def: 3, maxHp: 24, int: 2, dex: 15, maxMp: 20, critChance: 20 },
    flavorVerb: 'rasga os céus com uma flecha do Arco Solar do Extermínio',
    magicPassive: {
      bonusFlatDmg: 6,
      swornEnemyBonusPct: 0.25,
      procStatus: { type: 'burn', chance: 0.35, duration: 2, dotDamage: 9 },
    },
  },

  // ================= 7. PALADINO (Martelos Sagrados) =================
  {
    id: 'mace_of_terror',
    name: 'Maça da Providência +1',
    classId: 'paladin',
    subClass: 'Paladino',
    archetypeId: 'warhammer_shield',
    compatibleClasses: ['paladin'],
    rarity: 'incomum',
    sellPrice: 50,
    type: 'Paladino • Maça Sagrada',
    scalingStat: 'str',
    description:
      'Maça consagrada que emite ondas de autoridade divina com 25% de chance de Enfraquecer o inimigo.',
    bonuses: { str: 7, def: 5, maxHp: 18, int: 4, dex: 0, maxMp: 12, critChance: 2 },
    flavorVerb: 'golpeia com brilho solene usando a Maça da Providência',
    magicPassive: {
      procStatus: { type: 'weaken', chance: 0.25, duration: 2 },
    },
  },
  {
    id: 'sun_blade',
    name: 'Maça da Ruptura Solar',
    classId: 'paladin',
    subClass: 'Paladino',
    archetypeId: 'warhammer_shield',
    compatibleClasses: ['paladin'],
    rarity: 'raro',
    sellPrice: 105,
    type: 'Paladino • Arma Radiante',
    scalingStat: 'str',
    description:
      'Forjada em ouro radiante para expurgar as trevas, causando +9 de dano extra contra Mortos-Vivos e Corruptores.',
    bonuses: { str: 9, def: 6, maxHp: 22, int: 5, dex: 0, maxMp: 16, critChance: 4 },
    flavorVerb: 'expurga as sombras com a Maça da Ruptura Solar',
    magicPassive: {
      slayerTypes: ['Morto-Vivo', 'Corruptor'],
      slayerBonus: 9,
    },
  },
  {
    id: 'dwarven_thrower_holy',
    name: 'Aniquilador Consagrado',
    classId: 'paladin',
    subClass: 'Paladino',
    archetypeId: 'warhammer_shield',
    compatibleClasses: ['paladin'],
    rarity: 'epico',
    sellPrice: 235,
    type: 'Paladino • Martelo Épico',
    scalingStat: 'str',
    description:
      'Martelo de guerra épico dos templos da montanha: concede +8 Escudo Sagrado inicial e +5 dano concussivo.',
    bonuses: { str: 11, def: 7, maxHp: 28, int: 6, dex: 0, maxMp: 20, critChance: 5 },
    flavorVerb: 'esmaga com poder ancestral do Aniquilador Consagrado',
    magicPassive: {
      battleStartShield: 8,
      bonusFlatDmg: 5,
    },
  },
  {
    id: 'thunder_hammer',
    name: 'Martelo dos Trovões',
    classId: 'paladin',
    subClass: 'Paladino',
    archetypeId: 'warhammer_shield',
    compatibleClasses: ['paladin'],
    rarity: 'lendario',
    sellPrice: 380,
    type: 'Paladino • Relíquia Lendária',
    scalingStat: 'str',
    description:
      'Relíquia sagrada das tempestades: +6 dano trovejante e cada ataque básico tem 30% de chance de Atordoar!',
    bonuses: { str: 14, def: 9, maxHp: 36, int: 7, dex: 0, maxMp: 24, critChance: 8 },
    flavorVerb: 'desfere um julgamento trovejante com o Martelo dos Trovões',
    magicPassive: {
      bonusFlatDmg: 6,
      procStatus: { type: 'stun', chance: 0.3, duration: 1 },
    },
  },

  // ================= 8. PACTO QUEBRADO (Paladino • Perjuro) =================
  {
    id: 'sword_of_vengeance',
    name: 'Espada da Vingança Sombria',
    classId: 'paladin',
    subClass: 'Pacto Quebrado',
    archetypeId: 'longsword_shield',
    compatibleClasses: ['paladin'],
    rarity: 'incomum',
    sellPrice: 50,
    type: 'Pacto Quebrado • Lâmina Incomum',
    scalingStat: 'str',
    description:
      'Habitada por um espírito rancoroso que adiciona +2 de dano sombrio implacável a cada golpe.',
    bonuses: { str: 6, def: 7, maxHp: 22, int: 5, dex: 0, maxMp: 12, critChance: 3 },
    flavorVerb: 'golpeia com rancor empunhando a Espada da Vingança',
    magicPassive: {
      bonusFlatDmg: 2,
    },
  },
  {
    id: 'sword_life_stealing',
    name: 'Espada do Furto de Vidas',
    classId: 'paladin',
    subClass: 'Pacto Quebrado',
    archetypeId: 'longsword_shield',
    compatibleClasses: ['paladin'],
    rarity: 'raro',
    sellPrice: 105,
    type: 'Pacto Quebrado • Espada Rara',
    scalingStat: 'str',
    description:
      'Aço negro faminto por vitalidade: drena +5 HP por ataque básico (ou +10 HP em acertos críticos).',
    bonuses: { str: 8, def: 7, maxHp: 24, int: 6, dex: 1, maxMp: 16, critChance: 5 },
    flavorVerb: 'suga a vitalidade inimiga com a Espada do Furto de Vidas',
    magicPassive: {
      lifestealOnHit: 5,
      lifestealOnCrit: 10,
    },
  },
  {
    id: 'nine_lives_stealer',
    name: 'Ladra das Nove Vidas',
    classId: 'paladin',
    subClass: 'Pacto Quebrado',
    archetypeId: 'longsword_shield',
    compatibleClasses: ['paladin'],
    rarity: 'epico',
    sellPrice: 235,
    type: 'Pacto Quebrado • Espada Épica',
    scalingStat: 'str',
    description:
      'Lâmina necrótica épica dos cavaleiros caídos (+5 dano extra e 40% de chance de Sangramento).',
    bonuses: { str: 11, def: 8, maxHp: 28, int: 8, dex: 1, maxMp: 20, critChance: 8 },
    flavorVerb: 'ceifa essências com a Ladra das Nove Vidas',
    magicPassive: {
      bonusFlatDmg: 5,
      procStatus: { type: 'bleed', chance: 0.4, duration: 3, dotDamage: 7 },
    },
  },
  {
    id: 'holy_avenger',
    name: 'Vingadora Profana do Perjuro',
    classId: 'paladin',
    subClass: 'Pacto Quebrado',
    archetypeId: 'longsword_shield',
    compatibleClasses: ['paladin'],
    rarity: 'lendario',
    sellPrice: 380,
    type: 'Pacto Quebrado • Relíquia Lendária',
    scalingStat: 'str',
    description:
      'Armamento lendário do Pacto Quebrado: +12 Escudo Abissal inicial e +8 de dano sombrio em todo golpe!',
    bonuses: { str: 13, def: 10, maxHp: 35, int: 10, dex: 2, maxMp: 26, critChance: 10 },
    flavorVerb: 'fende a realidade com a Vingadora Profana do Perjuro',
    magicPassive: {
      battleStartShield: 12,
      bonusFlatDmg: 8,
    },
  },
];

export const MAX_ATTUNED_RELICS = 3;

export const MAGIC_RELICS = [
  {
    id: 'boots_elvenkind',
    name: 'Talismã dos Passos Silenciosos',
    rarity: 'incomum',
    description: ' Torna seus movimentos quase inaudíveis: +3 DES e +15% de chance de escapar de batalhas.',
    bonuses: { dex: 3 },
    fleeBonus: 0.15,
  },
  {
    id: 'gauntlets_ogre',
    name: 'Manoplas de Força do Ogro',
    rarity: 'incomum',
    description: 'Manoplas de ferro encantado: +4 FOR e +10 HP Máx.',
    bonuses: { str: 4, maxHp: 10 },
  },
  {
    id: 'headband_intellect',
    name: 'Tiara do Intelecto',
    rarity: 'incomum',
    description: 'Filigrana arcana engastada com safira: +4 INT e +20 MP Máx.',
    bonuses: { int: 4, maxMp: 20 },
  },
  {
    id: 'bracers_archery',
    name: 'Braçadeiras do Falcão',
    rarity: 'incomum',
    description: 'Protetores gravados em couro real: +3 DES e +6% de Crítico.',
    bonuses: { dex: 3, critChance: 6 },
  },
  {
    id: 'ring_protection',
    name: 'Anel de Proteção',
    rarity: 'raro',
    description: 'Desvia golpes letais com uma aura invisível: +3 DEF e +15 HP Máx.',
    bonuses: { def: 3, maxHp: 15 },
  },
  {
    id: 'amulet_health',
    name: 'Amuleto de Saúde',
    rarity: 'raro',
    description: 'Pendente rubi pulsante de vigor ancestral: +35 HP Máx.',
    bonuses: { maxHp: 35 },
  },
  {
    id: 'cloak_displacement',
    name: 'Manto de Deslocamento',
    rarity: 'raro',
    description: 'Projeta sua imagem ilusória a centímetros de distância: +12% de Esquiva em combate.',
    bonuses: { dex: 2 },
    dodgeBonus: 0.12,
  },
  {
    id: 'periapt_wound_closure',
    name: 'Periapto de Cicatrização',
    rarity: 'raro',
    description: 'Estanca feridas magicamente: todas as Poções de Cura restauram +35% de Vida extra.',
    bonuses: { maxHp: 12 },
    potionHealMult: 1.35,
  },
  {
    id: 'ring_regeneration',
    name: 'Anel de Regeneração',
    rarity: 'epico',
    description: 'Restaura tecidos continuamente: regenera +5 HP ao final de todo turno em combate.',
    bonuses: { maxHp: 15 },
    turnRegenHp: 5,
  },
  {
    id: 'ioun_stone_mastery',
    name: 'Pedra Astral da Maestria',
    rarity: 'lendario',
    description: 'Prisma místico que orbita sua cabeça: +2 em todos os atributos e +6% de Crítico.',
    bonuses: { str: 2, int: 2, dex: 2, def: 2, maxHp: 15, maxMp: 15, critChance: 6 },
  },
];

export const SUPERNATURAL_BLESSINGS = [
  {
    id: 'blessing_health',
    name: 'Bênção da Saúde',
    description: 'Vigor divino corre em suas veias (+25 HP Máx permanente).',
    bonuses: { maxHp: 25 },
  },
  {
    id: 'blessing_protection',
    name: 'Bênção da Proteção',
    description: 'Escudo astral perene (+2 DEF e inicia toda batalha com +10 de Escudo).',
    bonuses: { def: 2 },
    battleStartShield: 10,
  },
  {
    id: 'blessing_weapon',
    name: 'Bênção do Aprimoramento de Arma',
    description: 'Sua arma reluz com encantamento celestial (+3 FOR, +3 INT e +3 DES).',
    bonuses: { str: 3, int: 3, dex: 3 },
  },
  {
    id: 'blessing_understanding',
    name: 'Bênção da Compreensão',
    description: 'Sabedoria e intelecto ampliados pelos planos superiores (+3 INT e +25 MP Máx).',
    bonuses: { int: 3, maxMp: 25 },
  },
  {
    id: 'blessing_wound_closure',
    name: 'Bênção de Ferimentos Fechados',
    description: 'Restaura automaticamente +10% do HP Máx ao vencer qualquer batalha.',
    bonuses: { maxHp: 10 },
    victoryHealPct: 0.1,
  },
  {
    id: 'blessing_valhalla',
    name: 'Bênção dos Campeões Eternos',
    description: 'Fúria honrada dos guerreiros imortais (+2 FOR e +8% de Crítico).',
    bonuses: { str: 2, critChance: 8 },
  },
];

export const DECK_OF_MANY_THINGS = [
  {
    id: 'sun',
    name: 'O Sol',
    arcana: '☀️ Maravilha Radiante',
    isGood: true,
    summary: 'Você recebe +150 XP imediatamente e uma Relíquia Mágica surge diante de seus olhos!',
  },
  {
    id: 'star',
    name: 'A Estrela',
    arcana: '⭐ Ascensão Astral',
    isGood: true,
    summary: 'Seu atributo principal aumenta permanentemente em +2 pontos!',
  },
  {
    id: 'key',
    name: 'A Chave',
    arcana: '🗝️ Armamento do Destino',
    isGood: true,
    summary: 'Uma Arma Mágica poderosa materializa-se e é guardada em seu Inventário!',
  },
  {
    id: 'gem',
    name: 'A Gema',
    arcana: '💎 Tesouro Real',
    isGood: true,
    summary: 'Vinte e cinco joias cintilantes caem aos seus pés (+200 Ouro)!',
  },
  {
    id: 'throne',
    name: 'O Trono',
    arcana: '👑 Soberania',
    isGood: true,
    summary: 'Autoridade digna da realeza (+15 HP Máx, +2 DEF permanentes e +80 Ouro)!',
  },
  {
    id: 'knight',
    name: 'O Cavaleiro',
    arcana: '🛡️ Espírito Juramentado',
    isGood: true,
    summary: 'O espírito de um guardião leal funde sua técnica à sua (+3 FOR e +2 DEF permanentes)!',
  },
  {
    id: 'comet',
    name: 'O Cometa',
    arcana: '☄️ Presságio de Glória',
    isGood: true,
    summary: 'Se vencer a próxima batalha, você subirá 1 Nível inteiro instantaneamente!',
  },
  {
    id: 'jester',
    name: 'O Bufão',
    arcana: '🃏 Riso do Acaso',
    isGood: true,
    summary: 'Uma gargalhada feérica ecoa pelo ar concedendo +110 XP imediatos!',
  },
  {
    id: 'skull',
    name: 'O Crânio',
    arcana: '💀 Duelo Mortal',
    isGood: false,
    summary: 'Fumaça negra ergue o temido Avatar da Morte para um duelo solitário até o fim!',
  },
  {
    id: 'ruin',
    name: 'A Ruína',
    arcana: '🏚️ Pó Mundano',
    isGood: false,
    summary: 'Todas as suas moedas mundanas viram cinzas (0 Ouro), mas itens mágicos permanecem!',
  },
  {
    id: 'euryale',
    name: 'Euríale',
    arcana: '🐍 Maldição da Medusa',
    isGood: false,
    summary: 'Olhos petrificantes reduzem sua Defesa em -2 até purificar em um Santuário ou vencer um Chefe!',
  },
  {
    id: 'fool',
    name: 'O Tolo',
    arcana: '🎭 Loucura Efêmera',
    isGood: false,
    summary: 'Confusão drena até 50 XP acumulados no nível atual, mas deixa +20 MP astrais.',
  },
];

export const DUNGEON_THEMES = [
  {
    id: 'tomb_kings',
    name: 'Tumba dos Reis Esquecidos',
    subtitle: 'Sarcófagos lacrados, glifos funerários e sentinelas imortais',
    biome: 'sunken_crypts',
  },
  {
    id: 'underdark_lair',
    name: 'Cavernas Abissais Subterrâneas',
    subtitle: 'Fendas bioluminescentes, limos famintos e aberrações psíquicas',
    biome: 'dungeon',
  },
  {
    id: 'profaned_temple',
    name: 'Templo Profanado da Serpente',
    subtitle: 'Altares manchados, ídolos dourados e armadilhas engenhosas',
    biome: 'dungeon',
  },
  {
    id: 'dwarven_hold',
    name: 'Fortaleza Anã Submersa',
    subtitle: 'Salões de forja fria, autômatos rúnicos e cofres trancados',
    biome: 'dungeon',
  },
];

export const DUNGEON_SENSORY = {
  air: [
    'ar gélido e pesado com névoa rasteira',
    'corrente de vento morno trazendo cinzas antigas',
    'atmosfera estagnada carregada de ozônio arcano',
    'umidade cortante pingando das abóbadas de pedra',
  ],
  odors: [
    'cheiro acre de enxofre e metal oxidado',
    'odor adocicado de incenso funerário milenar',
    'fedor úmido de bolor subterrâneo e pedra molhada',
    'aroma metálico de ozônio após uma descarga mágica',
  ],
  sounds: [
    'arranhar distante de garras contra o ladrilho',
    'sussurros abafados ecoando pelos dutos de ventilação',
    'cliques rítmicos de engrenagens ocultas nas paredes',
    'gotejar hipnótico ressoando em uma galeria invisível',
  ],
};

export const DUNGEON_CHAMBERS = [
  {
    name: 'Antecâmara das Estátuas',
    desc: 'Colunas rachadas sustentam efígies de guerreiros sem rosto voltados para o centro do salão.',
  },
  {
    name: 'Galeria do Ossuário',
    desc: 'Milhares de crânios antigos formam mosaicos geométricos ao longo dos arcos góticos.',
  },
  {
    name: 'Laboratório do Alquimista',
    desc: 'Alembiques estilhaçados e círculos de giz prateado ainda brilham fracamente sobre mesas de pedra.',
  },
  {
    name: 'Armorial Inundado',
    desc: 'Suportes de lanças enferrujadas emergem de águas escuras na altura dos joelhos.',
  },
  {
    name: 'Capela do Olho Vigilante',
    desc: 'Um vitral subterrâneo partido ilumina um pódio coberto de velas derretidas.',
  },
];

export const DUNGEON_TRAPS = [
  {
    id: 'spiked_pit',
    name: 'Fosso Oculto com Estacas',
    description:
      'Uma laje falsa cede sob o menor peso, revelando um fosso profundo eriçado de estacas de ferro enferrujado!',
    stat: 'dex',
    target: 11,
    damageFail: 20,
    xpSuccess: 40,
    goldSuccess: 30,
  },
  {
    id: 'poison_darts',
    name: 'Dardos Envenenados na Parede',
    description:
      'Fios de cobre quase invisíveis cruzam o corredor ligados a dezenas de orifícios nas esculturas laterais.',
    stat: 'dex',
    target: 12,
    damageFail: 18,
    xpSuccess: 45,
    goldSuccess: 35,
  },
  {
    id: 'fire_statue',
    name: 'Estátua Cuspindo Fogo',
    description:
      'Os olhos de rubi de um ídolo dracônico acendem-se enquanto runas de ignição aquecem o piso à frente.',
    stat: 'int',
    target: 11,
    damageFail: 22,
    xpSuccess: 45,
    goldSuccess: 35,
  },
  {
    id: 'rolling_sphere',
    name: 'Esfera de Pedra Rolante',
    description:
      'Um estrondo sacode o teto inclinado: uma esfera maciça de granito desce esmagando tudo na galeria estreita!',
    stat: 'str',
    target: 12,
    damageFail: 24,
    xpSuccess: 50,
    goldSuccess: 40,
  },
  {
    id: 'green_slime',
    name: 'Limo Verde Cáustico no Teto',
    description:
      'Uma massa ácida esmeralda pulsa silenciosamente nas fissuras do teto acima de um esqueleto com equipamento.',
    stat: 'int',
    target: 11,
    damageFail: 17,
    xpSuccess: 40,
    goldSuccess: 35,
  },
];

export function pickRandomMagicWeapon(excludeIds = []) {
  const candidates = MAGIC_WEAPONS.filter((w) => !excludeIds.includes(w.id));
  const pool = candidates.length > 0 ? candidates : MAGIC_WEAPONS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickRandomMagicRelic(ownedRelicIds = []) {
  const unowned = MAGIC_RELICS.filter((r) => !ownedRelicIds.includes(r.id));
  const pool = unowned.length > 0 ? unowned : MAGIC_RELICS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickRandomBlessing(activeBlessingIds = []) {
  const unowned = SUPERNATURAL_BLESSINGS.filter(
    (b) => !activeBlessingIds.includes(b.id)
  );
  if (unowned.length === 0) return null;
  return unowned[Math.floor(Math.random() * unowned.length)];
}
