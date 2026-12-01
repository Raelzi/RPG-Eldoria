// Conteúdo Oficial inspirado no Guia do Mestre (D&D 5e):
// Cap. 5 & Apêndice A (Masmorras e Armadilhas), Cap. 7 (Itens Mágicos, Relíquias, Baralho das Surpresas e Bênçãos).

export const RARITY_CONFIG = {
  comum: {
    id: 'comum',
    label: 'Comum',
    textCls: 'text-stone-300',
    badgeCls: 'bg-stone-800 text-stone-300 border-stone-700',
  },
  incomum: {
    id: 'incomum',
    label: 'Incomum',
    textCls: 'text-emerald-300',
    badgeCls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  },
  raro: {
    id: 'raro',
    label: 'Raro',
    textCls: 'text-sky-300',
    badgeCls: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  },
  muito_raro: {
    id: 'muito_raro',
    label: 'Muito Raro',
    textCls: 'text-purple-300',
    badgeCls: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
  },
  lendario: {
    id: 'lendario',
    label: 'Lendário',
    textCls: 'text-amber-300',
    badgeCls: 'bg-amber-500/20 text-amber-300 border-amber-400/50',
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

// Armas Mágicas separadas exclusivamente por Classe e Subclasse (Cap. 7)
export const MAGIC_WEAPONS = [
  // ================= GUERREIRO / BERSERKER =================
  {
    id: 'sword_wounding',
    name: 'Montante do Sangramento',
    classId: 'warrior',
    subClass: 'Berserker',
    archetypeId: 'two_handed_sword',
    compatibleClasses: ['warrior'],
    rarity: 'raro',
    sellPrice: 55,
    type: 'Berserker • Duas Mãos',
    scalingStat: 'str',
    description:
      'Espada colossal dentada dos Berserkers: ataques básicos têm 55% de chance de abrir Sangramento profundo.',
    bonuses: { str: 10, def: 1, maxHp: 15, int: 0, dex: 2, maxMp: 0, critChance: 8 },
    flavorVerb: 'rasga com fúria usando a Montante do Sangramento',
    magicPassive: {
      procStatus: { type: 'bleed', chance: 0.55, duration: 3, dotDamage: 7 },
    },
  },
  {
    id: 'berserker_greataxe',
    name: 'Machado Carniceiro do Berserker',
    classId: 'warrior',
    subClass: 'Berserker',
    archetypeId: 'two_handed_sword',
    compatibleClasses: ['warrior'],
    rarity: 'lendario',
    sellPrice: 120,
    type: 'Berserker • Machado Pesado',
    scalingStat: 'str',
    description:
      'Relíquia lendária da fúria implacável: causa +6 de dano bruto extra e drena +5 HP em acertos críticos.',
    bonuses: { str: 14, def: 2, maxHp: 25, int: 0, dex: 3, maxMp: 5, critChance: 14 },
    flavorVerb: 'esmaga em frenesi com o Machado Carniceiro do Berserker',
    magicPassive: {
      bonusFlatDmg: 6,
      lifestealOnHit: 2,
      lifestealOnCrit: 8,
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
    sellPrice: 55,
    type: 'Guerreiro • Espada e Escudo',
    scalingStat: 'str',
    description:
      'Espada ígnea empunhada com escudo de aço temperado: +5 de dano de fogo extra e 35% de chance de Queimadura.',
    bonuses: { str: 7, def: 6, maxHp: 20, int: 0, dex: 1, maxMp: 5, critChance: 4 },
    flavorVerb: 'avança protegido cortando com a Língua Flamejante',
    magicPassive: {
      bonusFlatDmg: 5,
      procStatus: { type: 'burn', chance: 0.35, duration: 2, dotDamage: 8 },
    },
  },
  {
    id: 'titan_bulwark',
    name: 'Baluarte do Dragão de Aço',
    classId: 'warrior',
    subClass: 'Guerreiro',
    archetypeId: 'sword_and_shield',
    compatibleClasses: ['warrior'],
    rarity: 'lendario',
    sellPrice: 120,
    type: 'Guerreiro • Armamento Real',
    scalingStat: 'str',
    description:
      'Lâmina dracônica e escudo impenetrável: inicia toda batalha com +14 de Escudo e reduz o ataque inimigo.',
    bonuses: { str: 10, def: 10, maxHp: 35, int: 0, dex: 2, maxMp: 10, critChance: 6 },
    flavorVerb: 'investe com o Baluarte do Dragão de Aço',
    magicPassive: {
      battleStartShield: 14,
      bonusFlatDmg: 4,
    },
  },

  // ================= ARCANISTA / NECROMANTE =================
  {
    id: 'staff_power',
    name: 'Cajado do Poder',
    classId: 'mage',
    subClass: 'Arcanista',
    archetypeId: 'runic_staff',
    compatibleClasses: ['mage'],
    rarity: 'lendario',
    sellPrice: 125,
    type: 'Arcanista • Cajado Supremo',
    scalingStat: 'int',
    description:
      'Artefato de arquimagos: reduz o custo de todas as habilidades em -2 MP e regenera +3 MP extra nos ataques básicos.',
    bonuses: { str: 0, def: 5, maxHp: 20, int: 14, dex: 2, maxMp: 40, critChance: 6 },
    flavorVerb: 'descarrega poder puro com o Cajado do Poder',
    magicPassive: {
      mpCostReduction: 2,
      bonusMpOnAttack: 3,
      bonusFlatDmg: 4,
    },
  },
  {
    id: 'staff_withering',
    name: 'Grimório do Definhamento',
    classId: 'mage',
    subClass: 'Necromante',
    archetypeId: 'necro_grimoire',
    compatibleClasses: ['mage'],
    rarity: 'raro',
    sellPrice: 60,
    type: 'Necromante • Tomo Sombrio',
    scalingStat: 'int',
    allowsNecromancy: true,
    description:
      'Tomo encadernado em ossos antigos: comanda Esqueletos, causa +4 de dano necrótico e 35% de chance de Enfraquecer.',
    bonuses: { str: 0, def: 3, maxHp: 15, int: 10, dex: 0, maxMp: 30, critChance: 0 },
    flavorVerb: 'projeta miasma necrótico com o Grimório do Definhamento',
    magicPassive: {
      bonusFlatDmg: 4,
      procStatus: { type: 'weaken', chance: 0.35, duration: 2 },
    },
  },
  {
    id: 'tome_stilled_tongue',
    name: 'Tomo da Língua Quieta',
    classId: 'mage',
    subClass: 'Necromante',
    archetypeId: 'necro_grimoire',
    compatibleClasses: ['mage'],
    rarity: 'lendario',
    sellPrice: 125,
    type: 'Necromante • Relíquia de Lich',
    scalingStat: 'int',
    allowsNecromancy: true,
    description:
      'Grimório lendário dos mortos: ergue +1 Esqueleto grátis no início da luta e seus lacaios causam +2 de dano cada.',
    bonuses: { str: 0, def: 4, maxHp: 25, int: 14, dex: 2, maxMp: 45, critChance: 8 },
    flavorVerb: 'entoa palavras proibidas do Tomo da Língua Quieta',
    magicPassive: {
      freeStartMinion: 1,
      bonusMinionDmg: 2,
      mpCostReduction: 2,
    },
  },

  // ================= LADINO / ARQUEIRO =================
  {
    id: 'dagger_venom',
    name: 'Adagas de Veneno',
    classId: 'rogue',
    subClass: 'Ladino',
    archetypeId: 'twin_daggers',
    compatibleClasses: ['rogue'],
    rarity: 'raro',
    sellPrice: 55,
    type: 'Ladino • Adagas Gêmeas',
    scalingStat: 'dex',
    description:
      'Lâminas negras gotejando toxina letal (Cap. 7): ataques básicos têm 45% de chance de aplicar Veneno.',
    bonuses: { str: 2, def: 1, maxHp: 10, int: 0, dex: 9, maxMp: 10, critChance: 14 },
    flavorVerb: 'perfura silenciosamente com as Adagas de Veneno',
    magicPassive: {
      procStatus: { type: 'poison', chance: 0.45, duration: 3, dotDamage: 8 },
    },
  },
  {
    id: 'elven_longbow',
    name: 'Arco Longo Élfico',
    classId: 'rogue',
    subClass: 'Arqueiro',
    archetypeId: 'longbow',
    compatibleClasses: ['rogue'],
    rarity: 'raro',
    sellPrice: 55,
    type: 'Arqueiro • Arco Élfico',
    scalingStat: 'dex',
    description:
      'Arco leve de madeira prateada: concede +4 de dano perfurante extra e +12% de Chance Crítica.',
    bonuses: { str: 3, def: 1, maxHp: 10, int: 1, dex: 9, maxMp: 10, critChance: 12 },
    flavorVerb: 'dispara uma flecha veloz com o Arco Longo Élfico',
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
    rarity: 'lendario',
    sellPrice: 125,
    type: 'Arqueiro • Arco Lendário',
    scalingStat: 'dex',
    description:
      '"Morte rápida aos meus inimigos": +16% Crítico e causa +25% de dano contra Chefes e inimigos ND 3+.',
    bonuses: { str: 4, def: 2, maxHp: 15, int: 2, dex: 13, maxMp: 15, critChance: 16 },
    flavorVerb: 'dispara uma flecha juramentada com o Arco do Juramento',
    magicPassive: {
      swornEnemyBonusPct: 0.25,
    },
  },

  // ================= PALADINO / PACTO QUEBRADO =================
  {
    id: 'sun_blade',
    name: 'Martelo Solar da Aurora',
    classId: 'paladin',
    subClass: 'Paladino',
    archetypeId: 'warhammer_shield',
    compatibleClasses: ['paladin'],
    rarity: 'raro',
    sellPrice: 60,
    type: 'Paladino • Martelo Sagrado',
    scalingStat: 'str',
    description:
      'Forjado em ouro radiante acompanhado de escudo bento: causa +9 de dano extra contra Mortos-Vivos e Corruptores.',
    bonuses: { str: 8, def: 5, maxHp: 20, int: 5, dex: 0, maxMp: 15, critChance: 4 },
    flavorVerb: 'esmaga com luz solar usando o Martelo Solar da Aurora',
    magicPassive: {
      slayerTypes: ['Morto-Vivo', 'Corruptor'],
      slayerBonus: 9,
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
    sellPrice: 125,
    type: 'Paladino • Relíquia Divina',
    scalingStat: 'str',
    description:
      'Relíquia sagrada suprema: +6 de dano extra e cada ataque básico tem 30% de chance de Atordoar o inimigo.',
    bonuses: { str: 13, def: 7, maxHp: 35, int: 6, dex: 0, maxMp: 20, critChance: 6 },
    flavorVerb: 'desfere um julgamento trovejante com o Martelo dos Trovões',
    magicPassive: {
      bonusFlatDmg: 6,
      procStatus: { type: 'stun', chance: 0.3, duration: 1 },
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
    sellPrice: 60,
    type: 'Pacto Quebrado • Espada Sombria',
    scalingStat: 'str',
    description:
      'Lâmina profana dos cavaleiros que romperam o juramento: drena +5 HP por ataque básico (+10 HP em críticos).',
    bonuses: { str: 8, def: 5, maxHp: 20, int: 5, dex: 1, maxMp: 15, critChance: 6 },
    flavorVerb: 'suga a alma do alvo com a Espada do Furto de Vidas',
    magicPassive: {
      lifestealOnHit: 5,
      lifestealOnCrit: 10,
    },
  },
  {
    id: 'holy_avenger',
    name: 'Lâmina Negra do Pacto Quebrado',
    classId: 'paladin',
    subClass: 'Pacto Quebrado',
    archetypeId: 'longsword_shield',
    compatibleClasses: ['paladin'],
    rarity: 'lendario',
    sellPrice: 125,
    type: 'Pacto Quebrado • Relíquia Profana',
    scalingStat: 'str',
    description:
      'Armamento lendário do Perjuro (Guia do Mestre, pág. 97): +12 Escudo Abissal inicial e +8 de dano sombrio em todo golpe.',
    bonuses: { str: 12, def: 8, maxHp: 30, int: 9, dex: 2, maxMp: 25, critChance: 8 },
    flavorVerb: 'fende a realidade com a Lâmina Negra do Pacto Quebrado',
    magicPassive: {
      battleStartShield: 12,
      bonusFlatDmg: 8,
    },
  },
];

// Relíquias e Itens Maravilhosos Sintonizáveis (Cap. 7 — Limite de 3 Sintonizações, pág. 138)
export const MAX_ATTUNED_RELICS = 3;

export const MAGIC_RELICS = [
  {
    id: 'boots_elvenkind',
    name: 'Botas Élficas',
    rarity: 'incomum',
    description: 'Passos totalmente silenciosos: +3 DES e +15% de chance de escapar de batalhas.',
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
    description: 'Filigrana arcana com safira: +4 INT e +20 MP Máx.',
    bonuses: { int: 4, maxMp: 20 },
  },
  {
    id: 'bracers_archery',
    name: 'Braçadeiras de Arquearia',
    rarity: 'incomum',
    description: 'Protetores gravados com falcões: +3 DES e +6% de Crítico.',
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
    rarity: 'muito_raro',
    description: 'Restaura tecidos continuamente: regenera +5 HP ao final de todo turno em combate.',
    bonuses: { maxHp: 15 },
    turnRegenHp: 5,
  },
  {
    id: 'ioun_stone_mastery',
    name: 'Pedra Ioun da Maestria',
    rarity: 'lendario',
    description: 'Prisma místico que orbita sua cabeça: +2 em todos os atributos e +6% de Crítico.',
    bonuses: { str: 2, int: 2, dex: 2, def: 2, maxHp: 15, maxMp: 15, critChance: 6 },
  },
];

// Bênçãos Sobrenaturais (Cap. 7, págs. 228–229)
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
    name: 'Bênção de Valhalla',
    description: 'Fúria honrada dos guerreiros eternos (+2 FOR e +8% de Crítico).',
    bonuses: { str: 2, critChance: 8 },
  },
];

// O Baralho das Surpresas — Deck of Many Things (Cap. 7, págs. 158–160)
export const DECK_OF_MANY_THINGS = [
  {
    id: 'sun',
    name: 'O Sol',
    arcana: '☀️ Maravilha Radiante',
    isGood: true,
    summary: 'Você recebe +150 XP imediatamente e um Item Mágico surge diante de seus olhos!',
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
    summary: 'Uma Arma Mágica Rara ou Lendária materializa-se em suas mãos!',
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

// Apêndice A & Cap. 5 — Tabelas de Masmorras Aleatórias e Armadilhas (págs. 120–123 e 291–302)
export const DUNGEON_THEMES = [
  {
    id: 'tomb_kings',
    name: 'Tumba dos Reis Esquecidos',
    subtitle: 'Sarcófagos lacrados, glifos funerários e sentinelas imortais',
    biome: 'sunken_crypts',
  },
  {
    id: 'underdark_lair',
    name: 'Cavernas Profundas da Subterrânea',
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
    name: 'Fosso Oculto com Estacas (Cap. 5)',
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
    name: 'Dardos Envenenados na Parede (Cap. 5)',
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
    name: 'Estátua Cuspindo Fogo (Cap. 5)',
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
    name: 'Esfera de Pedra Rolante (Cap. 5)',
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
    name: 'Perigo de Masmorra: Limo Verde no Teto',
    description:
      'Uma massa cáustica esmeralda pulsa silenciosamente nas fissuras do teto acima de um esqueleto com equipamento.',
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
