// Meta-Progressão Roguelike de Eldoria: Legado dos Ancestrais & Salão das Lendas

export const DEFAULT_LEGACY_STATE = {
  points: 0,
  totalEarned: 0,
  totalRuns: 0,
  victories: 0,
  upgrades: {},
  hallOfLegends: [],
  lastRunReward: null,
};

export const LEGACY_UPGRADES = [
  {
    id: 'legacy_vitality',
    name: 'Sangue dos Antigos',
    icon: 'Heart',
    maxRank: 3,
    costs: [2, 4, 6],
    shortBonus: (rank) => `+${rank * 3} HP Máx inicial`,
    description:
      'Fortalece a linhagem vital de todos os seus heróis: concede +3 de Sangue Máximo (HP) inicial por nível.',
  },
  {
    id: 'legacy_ether',
    name: 'Fonte Astral',
    icon: 'Droplets',
    maxRank: 3,
    costs: [2, 4, 6],
    shortBonus: (rank) => `+${rank * 3} MP Máx inicial`,
    description:
      'Amplia a sintonia mística de nascença: concede +3 de Éter Máximo (MP) inicial por nível.',
  },
  {
    id: 'legacy_gold',
    name: 'Cofre da Linhagem',
    icon: 'Coins',
    maxRank: 3,
    costs: [2, 4, 6],
    shortBonus: (rank) => `+${rank * 30} Ouro inicial`,
    description:
      'Herança guardada nos cofres da família: inicia cada jornada com +30 Ouro adicional por nível.',
  },
  {
    id: 'legacy_alchemist',
    name: 'Bornal do Alquimista',
    icon: 'FlaskConical',
    maxRank: 2,
    costs: [2, 5],
    shortBonus: (rank) =>
      rank >= 2
        ? '+1 Poção de Cura & +1 Cura Maior'
        : '+1 Poção de Cura inicial',
    description:
      'Nv. 1: inicia com +1 Poção de Cura extra. Nv. 2: inicia também com +1 Poção de Cura Maior.',
  },
  {
    id: 'legacy_merchant',
    name: 'Prestígio na Guilda',
    icon: 'Store',
    maxRank: 2,
    costs: [3, 6],
    shortBonus: (rank) => `-${rank * 10}% nos preços da Loja`,
    description:
      'Seu renome junto aos ferreiros e boticários garante 10% de desconto permanente na Loja por nível.',
  },
  {
    id: 'legacy_xp',
    name: 'Memória de Guerra',
    icon: 'Sparkles',
    maxRank: 2,
    costs: [3, 6],
    shortBonus: (rank) => `+${rank * 12}% XP em batalhas`,
    description:
      'Os ensinamentos dos heróis passados ecoam em combate, aumentando o XP ganho em batalhas em +12% por nível.',
  },
  {
    id: 'legacy_attunement',
    name: 'Sintonia Expandida',
    icon: 'Gem',
    maxRank: 1,
    costs: [8],
    shortBonus: () => '4 Slots de Relíquias',
    description:
      'Expande permanentemente a alma de seus heróis para sintonizar até 4 Relíquias Mágicas simultâneas (em vez de 3)!',
  },
];

export function getLegacyUpgradeRank(legacy, upgradeId) {
  return legacy?.upgrades?.[upgradeId] || 0;
}

export function getMaxAttunedRelicsForLegacy(legacy) {
  return getLegacyUpgradeRank(legacy, 'legacy_attunement') >= 1 ? 4 : 3;
}

export function getShopDiscountMultiplier(legacy) {
  const rank = getLegacyUpgradeRank(legacy, 'legacy_merchant');
  return Math.max(0.7, 1 - rank * 0.1);
}

export function getShopDiscountedPrice(basePrice, legacy) {
  if (!basePrice) return basePrice;
  const mult = getShopDiscountMultiplier(legacy);
  return Math.max(5, Math.round(basePrice * mult));
}

export function getLegacyStartingBonuses(legacy) {
  const vitRank = getLegacyUpgradeRank(legacy, 'legacy_vitality');
  const ethRank = getLegacyUpgradeRank(legacy, 'legacy_ether');
  const goldRank = getLegacyUpgradeRank(legacy, 'legacy_gold');
  const alchRank = getLegacyUpgradeRank(legacy, 'legacy_alchemist');
  const xpRank = getLegacyUpgradeRank(legacy, 'legacy_xp');

  return {
    bonusMaxHp: vitRank * 3,
    bonusMaxMp: ethRank * 3,
    bonusGold: goldRank * 30,
    extraHealthPotions: alchRank >= 1 ? 1 : 0,
    extraGreaterPotions: alchRank >= 2 ? 1 : 0,
    xpMultiplier: 1 + xpRank * 0.12,
    maxRelics: getMaxAttunedRelicsForLegacy(legacy),
    shopDiscountPct: getLegacyUpgradeRank(legacy, 'legacy_merchant') * 10,
  };
}

/**
 * Calcula quantos Selos de Legado o jogador conquista ao encerrar ou vencer uma jornada.
 */
export function calculateLegacyReward({
  level = 1,
  battlesWon = 0,
  choicesMade = 0,
  isVictory = false,
}) {
  // Se o herói acabou de ser criado e não fez nada ainda, não gera pontos
  if (!isVictory && level <= 1 && battlesWon <= 0 && choicesMade < 2) {
    return 0;
  }

  const levelPts = Math.max(0, level - 1);
  const battlePts = Math.floor(battlesWon / 2);
  const explorePts = choicesMade >= 6 ? 1 : 0;
  const victoryPts = isVictory ? 6 : 0;

  return Math.max(1, levelPts + battlePts + explorePts + victoryPts);
}
