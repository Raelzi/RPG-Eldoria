/**
 * Árvores de Habilidades por Classe (2 Ramos por Classe, vinculados às 2 armas iniciais).
 * Cada nível de personagem concede +1 Ponto de Habilidade (PH).
 *
 * Tipos de nós:
 * - 'skill': Desbloqueia (Nv. 1) ou aprimora (Nv. 2 -> Nv. 3) uma habilidade ativa.
 * - 'passive': Concede bônus passivos acumulativos por nível (máx. 2 níveis).
 * - 'keystone': Talento Mestre do ramo (máx. 1 nível, requer Nível 4+ e passiva do ramo).
 */

export const SKILL_UPGRADE_NOTES = {
  // Guerreiro
  circular_slash: [
    'Nv. 1: 165% FOR em arco amplo.',
    'Nv. 2: Aumenta dano para 190% FOR e reduz custo para 3 MP.',
    'Nv. 3: Aumenta dano para 215% FOR e aplica Sangramento (2 dano/turno por 2t).',
  ],
  cross_slash: [
    'Nv. 1: 185% FOR com +15% de chance crítica.',
    'Nv. 2: Aumenta dano para 210% FOR com +25% de chance crítica.',
    'Nv. 3: Aumenta dano para 240% FOR com +35% de chance crítica.',
  ],
  shield_strike: [
    'Nv. 1: Ganha Escudo, +2 DEF (3t) e 35% de chance de atordoar.',
    'Nv. 2: Escudo +35% mais forte, +3 DEF e causa impacto com o escudo.',
    'Nv. 3: Escudo +65% mais forte, +4 DEF e 60% de chance de atordoar o inimigo.',
  ],
  heavy_strike: [
    'Nv. 1: 165% FOR com 35% de chance de atordoar.',
    'Nv. 2: 190% FOR com 50% de chance de atordoar.',
    'Nv. 3: 220% FOR com 65% de chance de atordoar.',
  ],

  // Mago (Cajado & Necromante)
  fireball: [
    'Nv. 1: 175% INT e 80% de chance de Queimadura (2 dano/t por 3t).',
    'Nv. 2: 200% INT e Queimadura sobe para 3 dano/t.',
    'Nv. 3: 230% INT e 100% de chance de Queimadura intensa (4 dano/t).',
  ],
  flash_step: [
    'Nv. 1: Concede Escudo Arcano e +2 DEF por 2 turnos.',
    'Nv. 2: Escudo +35% maior, +3 DEF e regenera +3 HP.',
    'Nv. 3: Escudo +70% maior, +4 DEF (3t) e causa choque arcano no inimigo.',
  ],
  summon_skeleton: [
    'Nv. 1: Gasta 1 turno para invocar 1 Esqueleto (máx. 3). Cada um causa 1–3 de dano/turno.',
    'Nv. 2: Custo cai para 3 MP e cada Esqueleto passa a causar 2–3 de dano/turno.',
    'Nv. 3: Limite sobe para até 4 Esqueletos ativos, causando 2–4 de dano/turno cada!',
  ],
  soul_drain: [
    'Nv. 1: 150% INT (+1 por Esqueleto ativo) e cura 40% do dano causado.',
    'Nv. 2: 175% INT (+2 por Esqueleto ativo) e cura 50% do dano causado.',
    'Nv. 3: 205% INT (+2 por Esqueleto ativo) e cura 65% do dano causado.',
  ],

  // Ladino
  crit_slash: [
    'Nv. 1: 165% DES com +40% de chance crítica.',
    'Nv. 2: 190% DES com +50% de chance crítica.',
    'Nv. 3: 220% DES com +65% de chance crítica.',
  ],
  stab: [
    'Nv. 1: 145% DES e Veneno (2 dano/t por 3t).',
    'Nv. 2: 170% DES e Veneno letal (3 dano/t por 3t).',
    'Nv. 3: 195% DES e Veneno abissal (4 dano/t por 4t).',
  ],
  sure_shot: [
    'Nv. 1: 175% DES com +25% de crítico.',
    'Nv. 2: 200% DES com +35% de crítico e ignora mais defesa.',
    'Nv. 3: 235% DES com +45% de crítico (perfuração total de armadura).',
  ],
  triple_shot: [
    'Nv. 1: Dispara 3 flechas causando 50% do dano base cada.',
    'Nv. 2: Dispara 3 flechas reforçadas causando 62% do dano base cada.',
    'Nv. 3: Dispara 4 flechas velozes causando 65% do dano base cada!',
  ],

  // Paladino
  stunning_strike: [
    'Nv. 1: 165% FOR com 80% de chance de atordoar por 1 turno.',
    'Nv. 2: 190% FOR com 90% de chance de atordoar.',
    'Nv. 3: 220% FOR com 100% de chance de atordoar e aplica Enfraquecimento.',
  ],
  divine_hammer: [
    'Nv. 1: +2 ATK por 3 turnos e cura +3 HP.',
    'Nv. 2: +3 ATK por 3 turnos e cura +5 HP.',
    'Nv. 3: +4 ATK por 4 turnos e cura +8 HP.',
  ],
  divine_shield: [
    'Nv. 1: Escudo Profano, +3 DEF por 3 turnos e cura +2 HP.',
    'Nv. 2: Escudo +35% maior, +4 DEF e cura +4 HP.',
    'Nv. 3: Escudo +70% maior, +5 DEF (4t) e cura +6 HP.',
  ],
  punishing_light: [
    'Nv. 1: 175% FOR sombria e restaura +3 HP.',
    'Nv. 2: 200% FOR sombria e restaura +5 HP.',
    'Nv. 3: 230% FOR sombria e restaura +7 HP.',
  ],
};

export const CLASS_SKILL_TREES = {
  warrior: {
    classId: 'warrior',
    branches: [
      {
        id: 'warrior_2h',
        name: 'Ramo Berserker',
        subtitle: 'Armas Pesadas de Duas Mãos',
        weaponId: 'two_handed_sword',
        color: 'red',
        nodes: [
          {
            id: 'circular_slash',
            type: 'skill',
            skillId: 'circular_slash',
            name: 'Corte Circular',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'cross_slash',
            type: 'skill',
            skillId: 'cross_slash',
            name: 'Corte Cruzado',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'passive_2h_might',
            type: 'passive',
            name: 'Força Titânica',
            maxRank: 2,
            tier: 2,
            reqBranchPoints: 2,
            description: '+1 FOR e +3 HP Máx permanentes por nível.',
            statBonusPerRank: { str: 1, maxHp: 3 },
          },
          {
            id: 'keystone_carnage',
            type: 'keystone',
            name: 'Avatar da Carnificina',
            maxRank: 1,
            tier: 3,
            reqLevel: 4,
            reqNodeId: 'passive_2h_might',
            description:
              'Ataques básicos com Espada de Duas Mãos aplicam Sangramento (2 dano/t) e recuperam +1 MP extra.',
          },
        ],
      },
      {
        id: 'warrior_shield',
        name: 'Ramo Guerreiro',
        subtitle: 'Espada e Escudo',
        weaponId: 'sword_and_shield',
        color: 'amber',
        nodes: [
          {
            id: 'shield_strike',
            type: 'skill',
            skillId: 'shield_strike',
            name: 'Golpe de escudo',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'heavy_strike',
            type: 'skill',
            skillId: 'heavy_strike',
            name: 'Golpe forte',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'passive_iron_guard',
            type: 'passive',
            name: 'Muralha de Aço',
            maxRank: 2,
            tier: 2,
            reqBranchPoints: 2,
            description: '+1 DEF e +4 HP Máx permanentes por nível.',
            statBonusPerRank: { def: 1, maxHp: 4 },
          },
          {
            id: 'keystone_fortress',
            type: 'keystone',
            name: 'Fortaleza Inabalável',
            maxRank: 1,
            tier: 3,
            reqLevel: 4,
            reqNodeId: 'passive_iron_guard',
            description:
              'Inicia todas as batalhas automaticamente com +5 de Escudo Protetor ativo.',
          },
        ],
      },
    ],
  },

  mage: {
    classId: 'mage',
    branches: [
      {
        id: 'mage_pyro',
        name: 'Ramo Arcanista',
        subtitle: 'Cajados Arcanos',
        weaponId: 'runic_staff',
        color: 'purple',
        nodes: [
          {
            id: 'fireball',
            type: 'skill',
            skillId: 'fireball',
            name: 'Bola de fogo',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'flash_step',
            type: 'skill',
            skillId: 'flash_step',
            name: 'Lampejo',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'passive_arcane_mind',
            type: 'passive',
            name: 'Mente Incandescente',
            maxRank: 2,
            tier: 2,
            reqBranchPoints: 2,
            description: '+1 INT e +3 MP Máx permanentes por nível.',
            statBonusPerRank: { int: 1, maxMp: 3 },
          },
          {
            id: 'keystone_archmage',
            type: 'keystone',
            name: 'Chama Astral Suprema',
            maxRank: 1,
            tier: 3,
            reqLevel: 4,
            reqNodeId: 'passive_arcane_mind',
            description:
              'Queimaduras causam +1 de dano extra por turno e ataques com Cajado regeneram +1 MP adicional.',
          },
        ],
      },
      {
        id: 'mage_necromancer',
        name: 'Ramo Necromante',
        subtitle: 'Grimório Necromântico',
        weaponId: 'necro_grimoire',
        color: 'emerald',
        nodes: [
          {
            id: 'summon_skeleton',
            type: 'skill',
            skillId: 'summon_skeleton',
            name: 'Invocar Esqueleto',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'soul_drain',
            type: 'skill',
            skillId: 'soul_drain',
            name: 'Drenar Alma',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'passive_bone_mastery',
            type: 'passive',
            name: 'Ossos Afiados',
            maxRank: 2,
            tier: 2,
            reqBranchPoints: 2,
            description:
              '+1 INT e +2 HP Máx por nível, e Esqueletos causam +1 de dano extra no Nv. 2.',
            statBonusPerRank: { int: 1, maxHp: 2 },
          },
          {
            id: 'keystone_lord_of_dead',
            type: 'keystone',
            name: 'Senhor dos Mortos',
            maxRank: 1,
            tier: 3,
            reqLevel: 4,
            reqNodeId: 'passive_bone_mastery',
            description:
              'Já inicia toda batalha com 1 Esqueleto invocado gratuitamente e a legião drena +1 HP por turno para você!',
          },
        ],
      },
    ],
  },

  rogue: {
    classId: 'rogue',
    branches: [
      {
        id: 'rogue_assassin',
        name: 'Ramo Ladino',
        subtitle: 'Adagas Furtivas',
        weaponId: 'twin_daggers',
        color: 'emerald',
        nodes: [
          {
            id: 'crit_slash',
            type: 'skill',
            skillId: 'crit_slash',
            name: 'Corte Crítico',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'stab',
            type: 'skill',
            skillId: 'stab',
            name: 'Facada',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'passive_lethal_anatomy',
            type: 'passive',
            name: 'Anatomia Letal',
            maxRank: 2,
            tier: 2,
            reqBranchPoints: 2,
            description: '+1 DES e +5% de Chance Crítica permanente por nível.',
            statBonusPerRank: { dex: 1, critChance: 5 },
          },
          {
            id: 'keystone_nightblade',
            type: 'keystone',
            name: 'Execução Silenciosa',
            maxRank: 1,
            tier: 3,
            reqLevel: 4,
            reqNodeId: 'passive_lethal_anatomy',
            description:
              'Venenos causam +1 de dano por turno e acertos críticos restauram +2 HP e +1 MP.',
          },
        ],
      },
      {
        id: 'rogue_ranger',
        name: 'Ramo Arqueiro',
        subtitle: 'Arcos de Precisão',
        weaponId: 'longbow',
        color: 'amber',
        nodes: [
          {
            id: 'sure_shot',
            type: 'skill',
            skillId: 'sure_shot',
            name: 'Tiro Certo',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'triple_shot',
            type: 'skill',
            skillId: 'triple_shot',
            name: 'Tiro Triplo',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'passive_eagle_eye',
            type: 'passive',
            name: 'Olho de Falcão',
            maxRank: 2,
            tier: 2,
            reqBranchPoints: 2,
            description: '+1 DES e +4% de Chance Crítica permanente por nível.',
            statBonusPerRank: { dex: 1, critChance: 4 },
          },
          {
            id: 'keystone_arrow_storm',
            type: 'keystone',
            name: 'Tempestade de Flechas',
            maxRank: 1,
            tier: 3,
            reqLevel: 4,
            reqNodeId: 'passive_eagle_eye',
            description:
              'Tiro Triplo dispara +1 flecha extra por uso e ataques com Arco regeneram +1 MP adicional.',
          },
        ],
      },
    ],
  },

  paladin: {
    classId: 'paladin',
    branches: [
      {
        id: 'paladin_crusader',
        name: 'Ramo Paladino',
        subtitle: 'Martelos Sagrados',
        weaponId: 'warhammer_shield',
        color: 'amber',
        nodes: [
          {
            id: 'stunning_strike',
            type: 'skill',
            skillId: 'stunning_strike',
            name: 'Golpe Atordoante',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'divine_hammer',
            type: 'skill',
            skillId: 'divine_hammer',
            name: 'Martelo Divino',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'passive_holy_zeal',
            type: 'passive',
            name: 'Zelo Consagrado',
            maxRank: 2,
            tier: 2,
            reqBranchPoints: 2,
            description: '+1 FOR e +3 HP Máx permanentes por nível.',
            statBonusPerRank: { str: 1, maxHp: 3 },
          },
          {
            id: 'keystone_sun_wrath',
            type: 'keystone',
            name: 'Veredito Solar',
            maxRank: 1,
            tier: 3,
            reqLevel: 4,
            reqNodeId: 'passive_holy_zeal',
            description:
              'Todos os seus ataques básicos causam +1 de dano radiante extra que ignora defesa.',
          },
        ],
      },
      {
        id: 'paladin_templar',
        name: 'Ramo Pacto Quebrado',
        subtitle: 'Espadas Profanas & Escudo',
        weaponId: 'longsword_shield',
        color: 'cyan',
        nodes: [
          {
            id: 'divine_shield',
            type: 'skill',
            skillId: 'divine_shield',
            name: 'Égide Profana',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'punishing_light',
            type: 'skill',
            skillId: 'punishing_light',
            name: 'Chama do Pacto Quebrado',
            maxRank: 3,
            tier: 1,
          },
          {
            id: 'passive_sacred_aegis',
            type: 'passive',
            name: 'Juramento Sombrio',
            maxRank: 2,
            tier: 2,
            reqBranchPoints: 2,
            description: '+1 INT e +1 DEF permanentes por nível.',
            statBonusPerRank: { int: 1, def: 1 },
          },
          {
            id: 'keystone_dawn_aegis',
            type: 'keystone',
            name: 'Senhor do Perjuro',
            maxRank: 1,
            tier: 3,
            reqLevel: 4,
            reqNodeId: 'passive_sacred_aegis',
            description:
              'Inicia toda batalha com +5 de Escudo Profano e Chama do Pacto Quebrado restaura +3 HP adicional.',
          },
        ],
      },
    ],
  },
};
