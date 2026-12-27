import { MAGIC_WEAPONS } from './dndContentData';

export const CLASSES = [
  {
    id: 'warrior',
    name: 'Guerreiro / Berserker',
    tagline: 'Muralha de escudo ou fúria colossal de duas mãos',
    description:
      'Mestre do aço nas fronteiras de Eldoria: defenda a vanguarda com Espada e Escudo como Guerreiro ou dilacere tudo com armas colossais como Berserker.',
    icon: 'Shield',
    color: 'red',
    baseStats: {
      maxHp: 30,
      maxMp: 12,
      str: 4,
      int: 2,
      dex: 2,
      def: 3,
      critChance: 0,
    },
    passive: {
      name: 'Pele de Ferro',
      description: 'Reduz todo o dano físico e mágico recebido em 15%.',
    },
    recommendedWeapon: 'two_handed_sword',
    recommendedSkills: ['circular_slash'],
  },
  {
    id: 'mage',
    name: 'Arcanista / Necromante',
    tagline: 'Mestre das chamas astrais e senhor dos mortos',
    description:
      'Estudioso das artes proibidas: incinera inimigos com seu Cajado como Arcanista ou ergue uma legião de esqueletos usando o Grimório como Necromante.',
    icon: 'Flame',
    color: 'purple',
    baseStats: {
      maxHp: 21,
      maxMp: 24,
      str: 1,
      int: 5,
      dex: 3,
      def: 1,
      critChance: 0,
    },
    passive: {
      name: 'Fluxo Astral',
      description: 'Regenera +2 de Mana adicional ao final de cada turno em combate.',
    },
    recommendedWeapon: 'runic_staff',
    recommendedSkills: ['fireball'],
  },
  {
    id: 'rogue',
    name: 'Ladino / Arqueiro',
    tagline: 'Punhais letais nas sombras ou disparos mortais à distância',
    description:
      'Especialista em precisão letal: execute alvos de perto com veneno e Adagas como Ladino ou domine o campo à distância com seu Arco como Arqueiro.',
    icon: 'Sword',
    color: 'emerald',
    baseStats: {
      maxHp: 24,
      maxMp: 16,
      str: 2,
      int: 2,
      dex: 5,
      def: 2,
      critChance: 15,
    },
    passive: {
      name: 'Golpe Oportuno',
      description: 'Acertos críticos causam dano ampliado e concedem +15% de chance de esquiva.',
    },
    recommendedWeapon: 'twin_daggers',
    recommendedSkills: ['crit_slash'],
  },
  {
    id: 'paladin',
    name: 'Paladino / Pacto Quebrado',
    tagline: 'Campeão sagrado da luz ou cavaleiro profano do perjuro',
    description:
      'Siga a Chama Primeira esmagando o mal com o Martelo Sagrado como Paladino, ou canalize sombras proibidas empunhando a Espada do Pacto Quebrado.',
    icon: 'Sparkles',
    color: 'amber',
    baseStats: {
      maxHp: 27,
      maxMp: 18,
      str: 3,
      int: 3,
      dex: 2,
      def: 3,
      critChance: 0,
    },
    passive: {
      name: 'Voto Imortal',
      description: 'Restaura automaticamente 15% do HP máximo ao vencer qualquer batalha.',
    },
    recommendedWeapon: 'warhammer_shield',
    recommendedSkills: ['stunning_strike'],
  },
];

export const STARTING_WEAPONS = [
  // Guerreiro / Berserker
  {
    id: 'two_handed_sword',
    classId: 'warrior',
    subClass: 'Berserker',
    archetypeId: 'two_handed_sword',
    compatibleClasses: ['warrior'],
    rarity: 'comum',
    name: 'Espada de Duas Mãos',
    type: 'Berserker • Pesada',
    scalingStat: 'str',
    description: 'Montante massivo empunhado com as duas mãos para desferir golpes furiosos em arco.',
    bonuses: { str: 2, def: 0, maxHp: 2, int: 0, dex: 0, maxMp: 0, critChance: 3 },
    flavorVerb: 'desfere um golpe devastador com sua Espada de Duas Mãos',
  },
  {
    id: 'sword_and_shield',
    classId: 'warrior',
    subClass: 'Guerreiro',
    archetypeId: 'sword_and_shield',
    compatibleClasses: ['warrior'],
    rarity: 'comum',
    name: 'Espada e Escudo',
    type: 'Guerreiro • Equilibrada',
    scalingStat: 'str',
    description: 'Combinação clássica do Guerreiro que une corte seguro e sólida proteção metálica.',
    bonuses: { str: 1, def: 2, maxHp: 4, int: 0, dex: 0, maxMp: 0, critChance: 0 },
    flavorVerb: 'golpeia com firmeza alternando sua Espada e Escudo',
  },

  // Arcanista / Necromante
  {
    id: 'runic_staff',
    classId: 'mage',
    subClass: 'Arcanista',
    archetypeId: 'runic_staff',
    compatibleClasses: ['mage'],
    rarity: 'comum',
    name: 'Cajado',
    type: 'Arcanista • Arcana',
    scalingStat: 'int',
    description: 'Cajado entalhado em carvalho com cristal focalizador que intensifica labaredas e lampejos mágicos.',
    bonuses: { str: 0, def: 0, maxHp: 1, int: 2, dex: 0, maxMp: 4, critChance: 0 },
    flavorVerb: 'canaliza poder flamejante com seu Cajado',
  },
  {
    id: 'necro_grimoire',
    classId: 'mage',
    subClass: 'Necromante',
    archetypeId: 'necro_grimoire',
    compatibleClasses: ['mage'],
    allowsNecromancy: true,
    rarity: 'comum',
    name: 'Grimório Necromântico',
    type: 'Necromante • Necromancia',
    scalingStat: 'int',
    description: 'Tomo encadernado em couro sombrio capaz de erguer esqueletos leais e drenar a alma dos vivos.',
    bonuses: { str: 0, def: 1, maxHp: 2, int: 2, dex: 0, maxMp: 5, critChance: 0 },
    flavorVerb: 'projeta sombras necróticas com seu Grimório Necromântico',
  },

  // Ladino / Arqueiro
  {
    id: 'twin_daggers',
    classId: 'rogue',
    subClass: 'Ladino',
    archetypeId: 'twin_daggers',
    compatibleClasses: ['rogue'],
    rarity: 'comum',
    name: 'Adagas de aço',
    type: 'Ladino • Ágil',
    scalingStat: 'dex',
    description: 'Duas lâminas curtas perfeitamente balanceadas para ataques furtivos rápidos e letais.',
    bonuses: { str: 0, def: 0, maxHp: 0, int: 0, dex: 2, maxMp: 2, critChance: 10 },
    flavorVerb: 'corta com rapidez usando suas Adagas de aço',
  },
  {
    id: 'longbow',
    classId: 'rogue',
    subClass: 'Arqueiro',
    archetypeId: 'longbow',
    compatibleClasses: ['rogue'],
    rarity: 'comum',
    name: 'Arco de Madeira',
    type: 'Arqueiro • Distância',
    scalingStat: 'dex',
    description: 'Arco longo flexível entalhado para Arqueiros dominarem o combate à distância.',
    bonuses: { str: 1, def: 0, maxHp: 2, int: 0, dex: 2, maxMp: 0, critChance: 8 },
    flavorVerb: 'dispara uma flecha certeira com seu Arco de Madeira',
  },

  // Paladino / Pacto Quebrado
  {
    id: 'warhammer_shield',
    classId: 'paladin',
    subClass: 'Paladino',
    archetypeId: 'warhammer_shield',
    compatibleClasses: ['paladin'],
    rarity: 'comum',
    name: 'Martelo Meu Consagrado',
    type: 'Paladino • Sagrada',
    scalingStat: 'str',
    description: 'Martelo sagrado empunhado junto a um escudo bento, unindo concussão atordoante e bênção solar.',
    bonuses: { str: 2, def: 1, maxHp: 3, int: 1, dex: 0, maxMp: 2, critChance: 0 },
    flavorVerb: 'esmaga com autoridade usando o Martelo Meu Consagrado',
  },
  {
    id: 'longsword_shield',
    classId: 'paladin',
    subClass: 'Pacto Quebrado',
    archetypeId: 'longsword_shield',
    compatibleClasses: ['paladin'],
    rarity: 'comum',
    name: 'Espada do Pacto Quebrado',
    type: 'Pacto Quebrado • Profana',
    scalingStat: 'str',
    description: 'Espada longa escurecida e escudo de ferro juramentado às sombras, canalizando barreiras e chamas do perjuro.',
    bonuses: { str: 1, def: 2, maxHp: 4, int: 1, dex: 0, maxMp: 2, critChance: 0 },
    flavorVerb: 'desfere um corte sombrio com sua Espada do Pacto Quebrado',
  },
];

export const LOOT_WEAPONS = [
  ...MAGIC_WEAPONS,
  {
    id: 'ember_blade',
    name: 'Lâmina das Brasas Eternas',
    classId: 'warrior',
    subClass: 'Berserker',
    archetypeId: 'two_handed_sword',
    rarity: 'epico',
    sellPrice: 235,
    compatibleClasses: ['warrior'],
    type: 'Berserker • Duas Mãos Épica',
    scalingStat: 'str',
    description: 'Montante rubro incandescente exclusiva de Berserkers (+2 dano de fogo extra).',
    bonuses: { str: 5, def: 1, maxHp: 6, int: 0, dex: 1, maxMp: 0, critChance: 8 },
    flavorVerb: 'rasga o ar em chamas com a Lâmina das Brasas',
    magicPassive: { bonusFlatDmg: 2 },
  },
  {
    id: 'void_scepter',
    name: 'Cetro do Eclipse',
    classId: 'mage',
    subClass: 'Arcanista',
    archetypeId: 'runic_staff',
    rarity: 'raro',
    sellPrice: 105,
    compatibleClasses: ['mage'],
    type: 'Arcanista • Cajado Raro',
    scalingStat: 'int',
    description: 'Cajado astral dos Arcanistas que multiplica o poder místico (+1 dano e +1 MP por ataque).',
    bonuses: { str: 0, def: 1, maxHp: 3, int: 4, dex: 1, maxMp: 7, critChance: 6 },
    flavorVerb: 'canaliza energia abissal pelo Cetro do Eclipse',
    magicPassive: { bonusMpOnAttack: 1, bonusFlatDmg: 1 },
  },
  {
    id: 'whisper_fang',
    name: 'Lâmina da Sorte Sombria',
    classId: 'rogue',
    subClass: 'Ladino',
    archetypeId: 'twin_daggers',
    rarity: 'lendario',
    sellPrice: 380,
    compatibleClasses: ['rogue'],
    type: 'Ladino • Relíquia Lendária',
    scalingStat: 'dex',
    description: 'Adagas lendárias forjadas em sombra condensada (+18% Crítico, +3 dano extra e drena +3 HP em críticos!).',
    bonuses: { str: 2, def: 1, maxHp: 7, int: 0, dex: 6, maxMp: 5, critChance: 18 },
    flavorVerb: 'perfura o destino com a Lâmina da Sorte Sombria',
    magicPassive: { lifestealOnHit: 0, lifestealOnCrit: 3, bonusFlatDmg: 3 },
  },
];

export function resolveWeaponData(weapon) {
  if (!weapon) return null;
  const canonical =
    STARTING_WEAPONS.find((w) => w.id === weapon.id) ||
    LOOT_WEAPONS.find((w) => w.id === weapon.id);
  return canonical
    ? { ...weapon, ...canonical, rarity: canonical.rarity || 'comum' }
    : weapon;
}

export function getWeaponArchetype(weapon) {
  const resolved = resolveWeaponData(weapon);
  if (!resolved) return null;
  return resolved.archetypeId || resolved.id;
}

export function getWeaponCompatibleClasses(weapon) {
  const resolved = resolveWeaponData(weapon);
  if (!resolved) return [];
  if (
    Array.isArray(resolved.compatibleClasses) &&
    resolved.compatibleClasses.length > 0
  ) {
    return resolved.compatibleClasses;
  }
  if (resolved.classId) return [resolved.classId];
  return [];
}

export function isWeaponCompatible(weapon, classId) {
  if (!weapon || !classId) return false;
  return getWeaponCompatibleClasses(weapon).includes(classId);
}

export const SKILLS = [
  // Guerreiro — Espada de Duas Mãos
  {
    id: 'circular_slash',
    name: 'Corte Circular',
    classId: 'warrior',
    requiresWeapon: 'two_handed_sword',
    cost: 4,
    type: 'attack',
    scaling: 'str',
    multiplier: 1.65,
    description: 'Gira a montante de duas mãos em arco varrendo as defesas do inimigo (165% FOR).',
  },
  {
    id: 'cross_slash',
    name: 'Corte Cruzado',
    classId: 'warrior',
    requiresWeapon: 'two_handed_sword',
    cost: 5,
    type: 'attack',
    scaling: 'str',
    multiplier: 1.85,
    bonusCrit: 15,
    description: "Desfere dois golpes brutais em 'X' com a espada pesada (185% FOR) com +15% de chance crítica.",
  },

  // Guerreiro — Espada e Escudo
  {
    id: 'shield_strike',
    name: 'Golpe de escudo',
    classId: 'warrior',
    requiresWeapon: 'sword_and_shield',
    cost: 4,
    type: 'buff',
    scaling: 'def',
    effect: { type: 'shield', duration: 3, defBonus: 2 },
    description: 'Impacto com a borda do escudo: concede Escudo Protetor, +2 DEF e 35% de chance de atordoar.',
  },
  {
    id: 'heavy_strike',
    name: 'Golpe forte',
    classId: 'warrior',
    requiresWeapon: 'sword_and_shield',
    cost: 4,
    type: 'attack',
    scaling: 'str',
    multiplier: 1.65,
    effect: { type: 'stun', chance: 0.35, duration: 1 },
    description: 'Investida com a espada enquanto se protege (165% FOR), com 35% de chance de atordoar.',
  },

  // Mago — Cajado
  {
    id: 'fireball',
    name: 'Bola de fogo',
    classId: 'mage',
    requiresWeapon: 'runic_staff',
    cost: 5,
    type: 'magic',
    scaling: 'int',
    multiplier: 1.75,
    effect: { type: 'burn', chance: 0.8, duration: 3, dotDamage: 2 },
    description: 'Lança uma esfera ardente canalizada pelo cajado (175% INT) com 80% de chance de Queimadura.',
  },
  {
    id: 'flash_step',
    name: 'Lampejo',
    classId: 'mage',
    requiresWeapon: 'runic_staff',
    cost: 4,
    type: 'buff',
    scaling: 'int',
    effect: { type: 'shield', duration: 2, defBonus: 2 },
    description: 'Move-se em um clarão de luz arcana: ganha Escudo protetor, +2 DEF e cura leve.',
  },

  // Mago — Grimório Necromântico (Necromante)
  {
    id: 'summon_skeleton',
    name: 'Invocar Esqueleto',
    classId: 'mage',
    requiresWeapon: 'necro_grimoire',
    cost: 4,
    type: 'summon',
    maxMinions: 3,
    minDmg: 1,
    maxDmg: 3,
    description: 'Gasta o turno para erguer 1 Esqueleto (máx. 3). Seus lacaios atacam todo turno causando 1–3 de dano cada!',
  },
  {
    id: 'soul_drain',
    name: 'Drenar Alma',
    classId: 'mage',
    requiresWeapon: 'necro_grimoire',
    cost: 5,
    type: 'drain',
    scaling: 'int',
    multiplier: 1.5,
    description: 'Drena a essência vital (150% INT + bônus por Esqueleto ativo) e restaura 40% do dano causado como Vida.',
  },

  // Ladino — Adagas de Aço
  {
    id: 'crit_slash',
    name: 'Corte Crítico',
    classId: 'rogue',
    requiresWeapon: 'twin_daggers',
    cost: 4,
    type: 'agile',
    scaling: 'dex',
    multiplier: 1.65,
    bonusCrit: 40,
    description: 'Atinge com precisão cirúrgica em pontos vulneráveis com +40% de chance de crítico.',
  },
  {
    id: 'stab',
    name: 'Facada',
    classId: 'rogue',
    requiresWeapon: 'twin_daggers',
    cost: 3,
    type: 'agile',
    scaling: 'dex',
    multiplier: 1.45,
    effect: { type: 'poison', chance: 0.85, duration: 3, dotDamage: 2 },
    description: 'Golpe traiçoeiro e perfurante (145% DES) que envenena o alvo continuamente.',
  },

  // Ladino — Arco de Madeira
  {
    id: 'sure_shot',
    name: 'Tiro Certo',
    classId: 'rogue',
    requiresWeapon: 'longbow',
    cost: 4,
    type: 'agile',
    scaling: 'dex',
    multiplier: 1.75,
    bonusCrit: 25,
    description: 'Disparo concentrado com o arco (175% DES) que ignora parte da defesa adversária.',
  },
  {
    id: 'triple_shot',
    name: 'Tiro Triplo',
    classId: 'rogue',
    requiresWeapon: 'longbow',
    cost: 5,
    type: 'agile',
    isMultiHit: true,
    hits: 3,
    multiplier: 0.5,
    scaling: 'dex',
    description: 'Dispara 3 flechas em rápida sucessão, cada uma causando 50% do dano base do herói.',
  },

  // Paladino — Martelo Meu Consagrado
  {
    id: 'stunning_strike',
    name: 'Golpe Atordoante',
    classId: 'paladin',
    requiresWeapon: 'warhammer_shield',
    cost: 4,
    type: 'attack',
    scaling: 'str',
    multiplier: 1.65,
    effect: { type: 'stun', chance: 0.8, duration: 1 },
    description: 'Esmaga a guarda inimiga com o martelo sagrado (165% FOR), com 80% de chance de atordoar por 1 turno.',
  },
  {
    id: 'divine_hammer',
    name: 'Martelo Divino',
    classId: 'paladin',
    requiresWeapon: 'warhammer_shield',
    cost: 5,
    type: 'buff',
    scaling: 'str',
    effect: { type: 'atk_buff', duration: 3, atkBonus: 2 },
    description: 'Encanta o martelo com fogo solar: aumenta o poder de ataque por 3 turnos e cura ferimentos.',
  },

  // Paladino — Pacto Quebrado (Espada do Pacto Quebrado)
  {
    id: 'divine_shield',
    name: 'Égide Profana',
    classId: 'paladin',
    requiresWeapon: 'longsword_shield',
    cost: 4,
    type: 'buff',
    scaling: 'def',
    effect: { type: 'shield', duration: 3, defBonus: 3 },
    description: 'Ergue o escudo do perjuro: projeta uma barreira sombria (+3 DEF) que absorve impactos e restaura vigor.',
  },
  {
    id: 'punishing_light',
    name: 'Chama do Pacto Quebrado',
    classId: 'paladin',
    requiresWeapon: 'longsword_shield',
    cost: 5,
    type: 'magic',
    scaling: 'str',
    multiplier: 1.75,
    description: 'Dispara chamas abissais pela espada profana (175% FOR) que punem o inimigo e restauram sua Vida.',
  },
];

export const ITEMS_CATALOG = {
  health_potion: {
    id: 'health_potion',
    name: 'Poção de Cura',
    rarity: 'comum',
    minLevel: 1,
    description: 'Líquido vermelho cintilante que restaura 14 HP imediatamente.',
    type: 'heal_hp',
    value: 14,
    price: 30,
  },
  mana_elixir: {
    id: 'mana_elixir',
    name: 'Elixir de Éter Azul',
    rarity: 'comum',
    minLevel: 1,
    description: 'Restaura 10 pontos de Mana imediatamente.',
    type: 'heal_mp',
    value: 10,
    price: 30,
  },
  smoke_bomb: {
    id: 'smoke_bomb',
    name: 'Garrafa de Fumaça Eterna',
    rarity: 'incomum',
    minLevel: 1,
    description: 'Cria névoa densa e garante fuga imediata de batalhas comuns.',
    type: 'escape',
    value: 100,
    price: 45,
  },
  greater_healing_potion: {
    id: 'greater_healing_potion',
    name: 'Poção de Cura Maior',
    rarity: 'incomum',
    minLevel: 2,
    description: 'Destilado alquímico concentrado que restaura 26 HP imediatamente.',
    type: 'heal_hp',
    value: 26,
    price: 80,
  },
  potion_heroism: {
    id: 'potion_heroism',
    name: 'Poção de Heroísmo',
    rarity: 'raro',
    minLevel: 3,
    description: 'Em combate: concede +7 Escudo temporário e +2 ATK por 3 turnos.',
    type: 'battle_buff',
    buffEffect: { shield: 7, atkBonus: 2, duration: 3 },
    price: 115,
  },
  potion_giant_strength: {
    id: 'potion_giant_strength',
    name: 'Poção de Força do Gigante',
    rarity: 'raro',
    minLevel: 3,
    description: 'Em combate: concede o vigor de um Gigante das Colinas (+4 ATK por 3 turnos).',
    type: 'battle_buff',
    buffEffect: { shield: 0, atkBonus: 4, duration: 3 },
    price: 125,
  },
  superior_healing_potion: {
    id: 'superior_healing_potion',
    name: 'Poção de Cura Superior',
    rarity: 'raro',
    minLevel: 4,
    description: 'Elixir carmesim raro que restaura 42 HP imediatamente.',
    type: 'heal_hp',
    value: 42,
    price: 160,
  },
};
