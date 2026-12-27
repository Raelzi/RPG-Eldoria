import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CLASSES,
  STARTING_WEAPONS,
  SKILLS,
  ITEMS_CATALOG,
  isWeaponCompatible,
  getWeaponCompatibleClasses,
  getWeaponArchetype,
  resolveWeaponData,
} from '../data/characterData';
import {
  CLASS_LABELS,
  DECK_OF_MANY_THINGS,
  DUNGEON_THEMES,
  MAGIC_RELICS,
  RARITY_CONFIG,
  SUPERNATURAL_BLESSINGS,
  pickRandomBlessing,
  pickRandomMagicRelic,
} from '../data/dndContentData';
import { CLASS_SKILL_TREES } from '../data/skillTreeData';
import {
  ARMORS_CATALOG,
  ARMOR_SLOTS,
  isArmorCompatible,
  pickRandomArmorDrop,
  resolveArmorData,
} from '../data/armorData';
import {
  DEFAULT_LEGACY_STATE,
  LEGACY_UPGRADES,
  calculateLegacyReward,
  getLegacyStartingBonuses,
  getLegacyUpgradeRank,
  getMaxAttunedRelicsForLegacy,
  getShopDiscountedPrice,
} from '../data/legacyData';
import { spawnEnemy } from '../data/enemiesData';
import {
  REGIONS,
  buildScene,
  pickRandomRareWeapon,
} from '../engine/storyGenerator';

export function getAttunedRelicObjects(player) {
  const ids = player?.attunedRelics || [];
  return ids
    .map((id) => MAGIC_RELICS.find((r) => r.id === id))
    .filter(Boolean);
}

export function getBlessingObjects(player) {
  const ids = player?.blessings || [];
  return ids
    .map((id) => SUPERNATURAL_BLESSINGS.find((b) => b.id === id))
    .filter(Boolean);
}

export function computeStatsWithWeapon(player, candidateWeapon) {
  if (!player) return null;
  const resolvedWeapon = resolveWeaponData(candidateWeapon || player.weapon);
  return computeEffectiveStats({
    ...player,
    weapon: resolvedWeapon,
  });
}

export function computeStatsWithArmor(player, candidateArmor) {
  if (!player || !candidateArmor) return computeEffectiveStats(player);
  const resolvedArmor = resolveArmorData(candidateArmor);
  return computeEffectiveStats({
    ...player,
    equippedArmor: {
      ...(player.equippedArmor || {}),
      [resolvedArmor.slot]: resolvedArmor,
    },
  });
}

function computeEffectiveStats(player) {
  if (!player) return null;
  const resolvedWeapon = resolveWeaponData(player.weapon);
  const b = resolvedWeapon?.bonuses || {
    str: 0,
    int: 0,
    dex: 0,
    def: 0,
    maxHp: 0,
    maxMp: 0,
    critChance: 0,
  };

  const gearBonuses = {
    str: 0,
    int: 0,
    dex: 0,
    def: 0,
    maxHp: 0,
    maxMp: 0,
    critChance: 0,
  };

  // Somar bônus das 3 peças de Armadura equipadas (Elmo, Peitoral e Botas)
  const eqArmor = player.equippedArmor || {};
  ['helm', 'chest', 'boots'].forEach((slotKey) => {
    const piece = resolveArmorData(eqArmor[slotKey]);
    if (piece?.bonuses) {
      Object.entries(piece.bonuses).forEach(([k, val]) => {
        gearBonuses[k] = (gearBonuses[k] || 0) + val;
      });
    }
  });

  getAttunedRelicObjects(player).forEach((rel) => {
    Object.entries(rel.bonuses || {}).forEach(([k, val]) => {
      gearBonuses[k] = (gearBonuses[k] || 0) + val;
    });
  });

  getBlessingObjects(player).forEach((bl) => {
    Object.entries(bl.bonuses || {}).forEach(([k, val]) => {
      gearBonuses[k] = (gearBonuses[k] || 0) + val;
    });
  });

  const shieldBuff = player.buffs?.find((bf) => bf.type === 'shield');
  const defBonus = shieldBuff ? shieldBuff.defBonus : 0;
  const atkBuff = player.buffs?.find((bf) => bf.type === 'atk_buff');
  const atkBonus = atkBuff ? atkBuff.atkBonus : 0;
  const curseDefPenalty = player.curses?.includes('euryale') ? 1 : 0;

  return {
    maxHp: player.baseStats.maxHp + (b.maxHp || 0) + gearBonuses.maxHp,
    maxMp: player.baseStats.maxMp + (b.maxMp || 0) + gearBonuses.maxMp,
    str: player.baseStats.str + (b.str || 0) + gearBonuses.str + atkBonus,
    int: player.baseStats.int + (b.int || 0) + gearBonuses.int,
    dex: player.baseStats.dex + (b.dex || 0) + gearBonuses.dex,
    def: Math.max(
      0,
      player.baseStats.def +
        (b.def || 0) +
        gearBonuses.def +
        defBonus -
        curseDefPenalty
    ),
    critChance:
      player.baseStats.critChance +
      (b.critChance || 0) +
      gearBonuses.critChance,
  };
}

export function getSkillRank(player, skillId) {
  if (!player) return 0;
  if (player.skillLevels && typeof player.skillLevels[skillId] === 'number') {
    return player.skillLevels[skillId];
  }
  return player.skills?.includes(skillId) ? 1 : 0;
}

export function getNodeRank(player, node) {
  if (!player || !node) return 0;
  if (node.type === 'skill') {
    return getSkillRank(player, node.skillId);
  }
  return player.treeRanks?.[node.id] || 0;
}

export function getEffectiveSkillCost(player, skill) {
  if (!skill) return 0;
  const rank = getSkillRank(player, skill.id) || 1;
  let cost = skill.cost;
  if (skill.id === 'summon_skeleton' && rank >= 2) cost = 3;
  if (skill.id === 'circular_slash' && rank >= 2) cost = 3;

  const mpReduction =
    resolveWeaponData(player?.weapon)?.magicPassive?.mpCostReduction || 0;
  return Math.max(1, cost - mpReduction);
}

export function getSummonStats(player) {
  const rank = getSkillRank(player, 'summon_skeleton') || 1;
  const boneMasteryRank = player?.treeRanks?.passive_bone_mastery || 0;
  const boneBonus = boneMasteryRank >= 2 ? 1 : 0;
  const weaponMinionBonus =
    resolveWeaponData(player?.weapon)?.magicPassive?.bonusMinionDmg || 0;

  const maxMinions = rank >= 3 ? 4 : 3;
  const baseMin = rank >= 2 ? 2 : 1;
  const baseMax = rank >= 3 ? 4 : 3;

  return {
    maxMinions,
    minDmg: baseMin + boneBonus + weaponMinionBonus,
    maxDmg: baseMax + boneBonus + weaponMinionBonus,
  };
}

function grantWeaponToInventory(player, dropContext = {}) {
  const weaponsOwned = [...(player.weaponsOwned || [])];
  const unseenWeapons = [...(player.unseenWeapons || [])];
  const drop = pickRandomRareWeapon(
    weaponsOwned.map((w) => w.id),
    player.classInfo?.id,
    { playerLevel: player.level || 1, ...dropContext }
  );
  const alreadyHas = weaponsOwned.some((w) => w.id === drop.id);
  const compatible = isWeaponCompatible(drop, player.classInfo?.id);

  if (alreadyHas) {
    const bonusGold = drop.sellPrice || 55;
    return {
      weapon: drop,
      isDuplicate: true,
      compatible,
      bonusGold,
      updatedPlayer: {
        ...player,
        gold: (player.gold || 0) + bonusGold,
      },
    };
  }

  weaponsOwned.push(drop);
  if (!unseenWeapons.includes(drop.id)) {
    unseenWeapons.push(drop.id);
  }

  return {
    weapon: drop,
    isDuplicate: false,
    compatible,
    bonusGold: 0,
    updatedPlayer: {
      ...player,
      weaponsOwned,
      unseenWeapons,
    },
  };
}

function formatWeaponDropNote(res, prefix = '⚔️ Arma saqueada') {
  const rLabel = RARITY_CONFIG[res.weapon.rarity]?.label || 'Comum';
  const sub = res.weapon.subClass ? ` • ${res.weapon.subClass}` : '';
  if (res.isDuplicate) {
    return `${prefix}: ${res.weapon.name} (${rLabel}) repetida (+${res.bonusGold} Ouro)!`;
  }
  if (res.compatible) {
    return `${prefix}: [${res.weapon.name} — ${rLabel}${sub}] no Inventário (Compatível)!`;
  }
  const allowed = getWeaponCompatibleClasses(res.weapon)
    .map((cid) => CLASS_LABELS[cid] || cid)
    .join(', ');
  return `${prefix}: [${res.weapon.name} — ${rLabel}${sub}] no Inventário (Classe: ${allowed})!`;
}

function grantArmorToInventory(player, dropContext = {}) {
  const armorsOwned = [...(player.armorsOwned || [])];
  const unseenArmors = [...(player.unseenArmors || [])];
  const drop = pickRandomArmorDrop(
    armorsOwned.map((a) => a.id),
    player.classInfo?.id,
    { playerLevel: player.level || 1, ...dropContext }
  );
  const alreadyHas = armorsOwned.some((a) => a.id === drop.id);
  const compatible = isArmorCompatible(drop, player.classInfo?.id);

  if (alreadyHas) {
    const bonusGold = drop.sellPrice || 25;
    return {
      armor: drop,
      isDuplicate: true,
      compatible,
      bonusGold,
      updatedPlayer: {
        ...player,
        gold: (player.gold || 0) + bonusGold,
      },
    };
  }

  armorsOwned.push(drop);
  if (!unseenArmors.includes(drop.id)) {
    unseenArmors.push(drop.id);
  }

  return {
    armor: drop,
    isDuplicate: false,
    compatible,
    bonusGold: 0,
    updatedPlayer: {
      ...player,
      armorsOwned,
      unseenArmors,
    },
  };
}

function formatArmorDropNote(res, prefix = '🛡️ Armadura saqueada') {
  const rLabel = RARITY_CONFIG[res.armor.rarity]?.label || 'Comum';
  const slotLabel = ARMOR_SLOTS[res.armor.slot]?.shortLabel || 'Armadura';
  if (res.isDuplicate) {
    return `${prefix}: ${res.armor.name} (${rLabel}) repetida (+${res.bonusGold} Ouro)!`;
  }
  return `${prefix}: [${res.armor.name} — ${slotLabel} ${rLabel}] no Inventário${
    res.compatible ? ' (Compatível)!' : ' (Outra Classe)!'
  }`;
}

function grantRelicToPlayer(player, maxSlots = 3) {
  const relicsOwned = [...(player.relicsOwned || [])];
  const attunedRelics = [...(player.attunedRelics || [])];
  const relic = pickRandomMagicRelic(relicsOwned.map((r) => r.id));

  const alreadyHas = relicsOwned.some((r) => r.id === relic.id);
  if (!alreadyHas) {
    relicsOwned.push(relic);
  }

  let autoAttuned = false;
  if (!attunedRelics.includes(relic.id) && attunedRelics.length < maxSlots) {
    attunedRelics.push(relic.id);
    autoAttuned = true;
  }

  return {
    relic,
    autoAttuned,
    updatedPlayer: {
      ...player,
      relicsOwned,
      attunedRelics,
    },
  };
}

function applyStartOfBattleEffects(player, baseLogs) {
  const updatedPlayer = { ...player, shield: 0, buffs: [] };
  let initialMinions = 0;
  const logs = [...baseLogs];
  const ranks = player.treeRanks || {};
  const resolvedWpn = resolveWeaponData(player.weapon) || player.weapon;
  const wPassive = resolvedWpn?.magicPassive || {};

  if (ranks.keystone_fortress > 0) {
    updatedPlayer.shield += 5;
    updatedPlayer.buffs.push({ type: 'shield', duration: 3, defBonus: 1 });
    logs.push('🛡️ Fortaleza Inabalável: +5 de Escudo inicial!');
  }

  if (ranks.keystone_dawn_aegis > 0) {
    updatedPlayer.shield += 5;
    updatedPlayer.buffs.push({ type: 'shield', duration: 3, defBonus: 1 });
    logs.push('✨ Senhor do Perjuro: +5 de Escudo Profano inicial!');
  }

  if (wPassive.battleStartShield) {
    updatedPlayer.shield += wPassive.battleStartShield;
    if (!updatedPlayer.buffs.some((b) => b.type === 'shield')) {
      updatedPlayer.buffs.push({ type: 'shield', duration: 3, defBonus: 1 });
    }
    logs.push(
      `⚔️ ${resolvedWpn.name}: +${wPassive.battleStartShield} de Escudo!`
    );
  }

  getBlessingObjects(player).forEach((bl) => {
    if (bl.battleStartShield) {
      updatedPlayer.shield += bl.battleStartShield;
      if (!updatedPlayer.buffs.some((b) => b.type === 'shield')) {
        updatedPlayer.buffs.push({ type: 'shield', duration: 3, defBonus: 1 });
      }
      logs.push(`🌟 ${bl.name}: +${bl.battleStartShield} de Escudo Divino!`);
    }
  });

  const isNecroWeapon =
    resolvedWpn?.id === 'necro_grimoire' || resolvedWpn?.allowsNecromancy;

  if (ranks.keystone_lord_of_dead > 0 && isNecroWeapon) {
    initialMinions += 1;
    logs.push('💀 Senhor dos Mortos: +1 Esqueleto ergueu-se sem custo de turno!');
  }

  if (wPassive.freeStartMinion) {
    initialMinions += wPassive.freeStartMinion;
    logs.push(
      `📖 ${resolvedWpn.name}: +${wPassive.freeStartMinion} Esqueleto conjurado no início da luta!`
    );
  }

  const { maxMinions } = getSummonStats(player);
  initialMinions = Math.min(maxMinions, initialMinions);

  return { updatedPlayer, initialMinions, logs };
}

function processPendingLevelUps(player) {
  let updated = {
    ...player,
    baseStats: { ...player.baseStats },
    skillPoints: player.skillPoints || 0,
  };
  let levelsGained = 0;

  while (updated.xp >= updated.xpToNext) {
    updated.xp -= updated.xpToNext;
    updated.level += 1;
    updated.xpToNext = Math.round(updated.xpToNext * 1.45);
    updated.skillPoints += 1;
    levelsGained += 1;

    const resolvedWpn = resolveWeaponData(updated.weapon) || updated.weapon;
    const mainStat = resolvedWpn?.scalingStat || 'str';
    const isEvenLevel = updated.level % 2 === 0;

    updated.baseStats = {
      ...updated.baseStats,
      maxHp: updated.baseStats.maxHp + 4,
      maxMp: updated.baseStats.maxMp + 2,
      str:
        updated.baseStats.str +
        (mainStat === 'str' || isEvenLevel ? 1 : 0),
      int:
        updated.baseStats.int +
        (mainStat === 'int' || isEvenLevel ? 1 : 0),
      dex:
        updated.baseStats.dex +
        (mainStat === 'dex' || isEvenLevel ? 1 : 0),
      def: updated.baseStats.def + (isEvenLevel ? 1 : 0),
    };
  }

  if (levelsGained > 0) {
    const eff = computeEffectiveStats(updated);
    updated.hp = eff.maxHp;
    updated.mp = eff.maxMp;
  }

  return { updatedPlayer: updated, levelsGained };
}

function buildUpdatedLegacyAfterRun({
  legacy,
  player,
  statsSummary,
  status, // 'victory' | 'fallen' | 'retired'
  causeText = '',
  alreadyClaimedPoints = 0,
}) {
  const curLegacy = {
    ...DEFAULT_LEGACY_STATE,
    ...(legacy || {}),
    upgrades: { ...(legacy?.upgrades || {}) },
    hallOfLegends: [...(legacy?.hallOfLegends || [])],
  };

  if (!player) return { nextLegacy: curLegacy, earnedNow: 0 };

  const isVictory = status === 'victory' || Boolean(player.defeatedMalakor);
  const totalRewardForRun = calculateLegacyReward({
    level: player.level || 1,
    battlesWon: statsSummary?.battlesWon || 0,
    choicesMade: statsSummary?.choicesMade || 0,
    isVictory,
  });

  const earnedNow = Math.max(0, totalRewardForRun - alreadyClaimedPoints);
  if (totalRewardForRun <= 0 && status === 'retired') {
    return { nextLegacy: curLegacy, earnedNow: 0 };
  }

  const resolvedWpn = resolveWeaponData(player.weapon) || player.weapon;
  const runId = player.runId || `run_${Date.now()}`;
  const entry = {
    runId,
    name: player.name,
    className: player.classInfo?.name || 'Aventureiro',
    subClass: resolvedWpn?.subClass || player.classInfo?.name || 'Herói',
    weaponName: resolvedWpn?.name || 'Arma',
    level: player.level || 1,
    battlesWon: statsSummary?.battlesWon || 0,
    choicesMade: statsSummary?.choicesMade || 0,
    status: isVictory ? 'victory' : status,
    causeText,
    legacyEarned: totalRewardForRun,
    dateLabel: new Date().toLocaleDateString('pt-BR'),
  };

  const existingIdx = curLegacy.hallOfLegends.findIndex(
    (h) => h.runId === runId
  );
  const isFirstRegistration = existingIdx === -1;

  if (existingIdx >= 0) {
    curLegacy.hallOfLegends[existingIdx] = entry;
  } else {
    curLegacy.hallOfLegends = [entry, ...curLegacy.hallOfLegends].slice(0, 25);
  }

  curLegacy.points = (curLegacy.points || 0) + earnedNow;
  curLegacy.totalEarned = (curLegacy.totalEarned || 0) + earnedNow;
  if (isFirstRegistration) {
    curLegacy.totalRuns = (curLegacy.totalRuns || 0) + 1;
    if (isVictory) {
      curLegacy.victories = (curLegacy.victories || 0) + 1;
    }
  } else if (isVictory && !player.countedVictoryInLegacy) {
    curLegacy.victories = (curLegacy.victories || 0) + 1;
  }

  curLegacy.lastRunReward = {
    heroName: player.name,
    earnedNow,
    totalRewardForRun,
    status: entry.status,
  };

  return { nextLegacy: curLegacy, earnedNow, totalRewardForRun };
}

export const useGameStore = create(
  persist(
    (set, get) => ({
      phase: 'creation', // 'creation' | 'story' | 'battle' | 'levelup' | 'inventory' | 'shop' | 'legacy' | 'gameover'
      player: null,
      flags: {},
      currentSceneId: 'intro_awakening',
      currentScene: null,
      pendingSceneId: null,
      dungeonRun: null,
      deckDrawsLeft: 3,
      lastDeckCard: null,
      lastOutcome: null,
      journal: [],
      battle: null,
      statsSummary: {
        battlesWon: 0,
        choicesMade: 0,
      },
      legacy: { ...DEFAULT_LEGACY_STATE },

      // Computed helpers
      getEffectiveStats: () => computeEffectiveStats(get().player),
      getMaxAttunedRelics: () => getMaxAttunedRelicsForLegacy(get().legacy),

      // Comprar melhoria permanente de Meta-Progressão (Legado)
      buyLegacyUpgrade: (upgradeId) => {
        const { legacy, player } = get();
        const curLegacy = {
          ...DEFAULT_LEGACY_STATE,
          ...(legacy || {}),
          upgrades: { ...(legacy?.upgrades || {}) },
        };

        const upg = LEGACY_UPGRADES.find((u) => u.id === upgradeId);
        if (!upg) return;

        const currentRank = getLegacyUpgradeRank(curLegacy, upgradeId);
        if (currentRank >= upg.maxRank) return;

        const cost = upg.costs[currentRank];
        if ((curLegacy.points || 0) < cost) return;

        curLegacy.points -= cost;
        curLegacy.upgrades[upgradeId] = currentRank + 1;

        // Se houver um herói em andamento e comprou Sintonia/Desconto, já reflete imediatamente!
        set({
          legacy: curLegacy,
          lastOutcome: player
            ? {
                type: 'success',
                text: `🏛️ Legado Ancestral aprimorado: ${upg.name} (Nv. ${
                  currentRank + 1
                })!`,
              }
            : get().lastOutcome,
        });
      },

      // 1. Criação de Personagem (com Bônus Permanentes de Legado!)
      startNewAdventure: ({ name, classId, weaponId, skillIds }) => {
        const { legacy } = get();
        const legacyBonuses = getLegacyStartingBonuses(legacy);

        const classInfo = CLASSES.find((c) => c.id === classId) || CLASSES[0];
        const weapon =
          STARTING_WEAPONS.find((w) => w.id === weaponId) || STARTING_WEAPONS[0];

        const chosenSkills =
          skillIds.length > 0 ? skillIds : classInfo.recommendedSkills;
        const skillLevels = {};
        chosenSkills.forEach((id) => {
          skillLevels[id] = 1;
        });

        const baseStats = {
          ...classInfo.baseStats,
          maxHp: classInfo.baseStats.maxHp + legacyBonuses.bonusMaxHp,
          maxMp: classInfo.baseStats.maxMp + legacyBonuses.bonusMaxMp,
        };
        const maxHp = baseStats.maxHp + (weapon.bonuses.maxHp || 0);
        const maxMp = baseStats.maxMp + (weapon.bonuses.maxMp || 0);

        const startingInventory = {
          health_potion: 2 + legacyBonuses.extraHealthPotions,
          mana_elixir: 1,
          smoke_bomb: 1,
        };
        if (legacyBonuses.extraGreaterPotions > 0) {
          startingInventory.greater_healing_potion =
            legacyBonuses.extraGreaterPotions;
        }

        const newPlayer = {
          runId: `run_${Date.now()}`,
          name: name?.trim() || 'Viajante Sem Nome',
          classInfo,
          weapon,
          weaponsOwned: [weapon],
          unseenWeapons: [],
          equippedArmor: { helm: null, chest: null, boots: null },
          armorsOwned: [],
          unseenArmors: [],
          relicsOwned: [],
          attunedRelics: [],
          blessings: [],
          curses: [],
          skills: chosenSkills,
          skillLevels,
          treeRanks: {},
          skillPoints: 0,
          level: 1,
          xp: 0,
          xpToNext: 100,
          hp: maxHp,
          mp: maxMp,
          shield: 0,
          buffs: [],
          baseStats,
          gold: 35 + legacyBonuses.bonusGold,
          inventory: startingInventory,
          legacyClaimedPoints: 0,
          defeatedMalakor: false,
          countedVictoryInLegacy: false,
        };

        const initialFlags = {};
        const initialScene = buildScene('intro_awakening', {
          player: newPlayer,
          flags: initialFlags,
        });

        set({
          phase: 'story',
          player: newPlayer,
          flags: initialFlags,
          currentSceneId: 'intro_awakening',
          currentScene: initialScene,
          pendingSceneId: null,
          dungeonRun: null,
          deckDrawsLeft: 3,
          lastDeckCard: null,
          lastOutcome: {
            type: 'info',
            text: `${newPlayer.name} (${classInfo.name}) iniciou sua jornada empunhando ${weapon.name}!`,
          },
          journal: [
            {
              id: Date.now(),
              title: 'Início da Crônica',
              text: `${newPlayer.name}, ${classInfo.name}, partiu pelas estradas cobertas de cinza com ${weapon.name}.`,
            },
          ],
          battle: null,
          statsSummary: { battlesWon: 0, choicesMade: 0 },
        });
      },

      // Trocar arma equipada fora de combate (respeitando compatibilidade de classe)
      equipWeapon: (weaponId) => {
        const { player, phase } = get();
        if (!player || phase === 'battle') return;
        const rawTarget = player.weaponsOwned.find((w) => w.id === weaponId);
        if (!rawTarget) return;

        const target = resolveWeaponData(rawTarget);
        if (!isWeaponCompatible(target, player.classInfo.id)) {
          const allowed = getWeaponCompatibleClasses(target)
            .map((cid) => CLASS_LABELS[cid] || cid)
            .join(', ');
          set({
            lastOutcome: {
              type: 'warning',
              text: `🔒 ${target.name} não é compatível com ${player.classInfo.name}! Classes permitidas: ${allowed}.`,
            },
          });
          return;
        }

        const nextUnseen = (player.unseenWeapons || []).filter(
          (id) => id !== weaponId
        );
        const updatedPlayer = {
          ...player,
          weapon: target,
          unseenWeapons: nextUnseen,
        };
        const eff = computeEffectiveStats(updatedPlayer);
        updatedPlayer.hp = Math.min(updatedPlayer.hp, eff.maxHp);
        updatedPlayer.mp = Math.min(updatedPlayer.mp, eff.maxMp);

        set({
          player: updatedPlayer,
          lastOutcome: {
            type: 'success',
            text: `⚔️ Arma equipada: ${target.name}!`,
          },
        });
      },

      sellWeapon: (weaponId) => {
        const { player, phase } = get();
        if (!player || phase === 'battle') return;
        if (player.weapon?.id === weaponId) return;

        const isStarter = STARTING_WEAPONS.some((w) => w.id === weaponId);
        if (isStarter) return;

        const rawTarget = player.weaponsOwned.find((w) => w.id === weaponId);
        if (!rawTarget) return;

        const target = resolveWeaponData(rawTarget);
        const price = target.sellPrice || 55;
        const nextOwned = player.weaponsOwned.filter((w) => w.id !== weaponId);
        const nextUnseen = (player.unseenWeapons || []).filter(
          (id) => id !== weaponId
        );

        set({
          player: {
            ...player,
            gold: (player.gold || 0) + price,
            weaponsOwned: nextOwned,
            unseenWeapons: nextUnseen,
          },
          lastOutcome: {
            type: 'success',
            text: `💰 Você vendeu ${target.name} por +${price} Ouro.`,
          },
        });
      },

      markWeaponsSeen: () => {
        const { player } = get();
        if (
          !player ||
          (!player.unseenWeapons?.length && !player.unseenArmors?.length)
        ) {
          return;
        }
        set({
          player: {
            ...player,
            unseenWeapons: [],
            unseenArmors: [],
          },
        });
      },

      equipArmor: (armorId) => {
        const { player, phase } = get();
        if (!player || phase === 'battle') return;

        const rawTarget = (player.armorsOwned || []).find(
          (a) => a.id === armorId
        );
        if (!rawTarget) return;

        const target = resolveArmorData(rawTarget);
        if (!isArmorCompatible(target, player.classInfo.id)) {
          const allowed = (target.compatibleClasses || [])
            .map((cid) => CLASS_LABELS[cid] || cid)
            .join(', ');
          set({
            lastOutcome: {
              type: 'warning',
              text: `🔒 ${target.name} não é compatível com ${player.classInfo.name}! Permitido para: ${allowed}.`,
            },
          });
          return;
        }

        const nextEquipped = {
          helm: null,
          chest: null,
          boots: null,
          ...(player.equippedArmor || {}),
          [target.slot]: target,
        };
        const nextUnseen = (player.unseenArmors || []).filter(
          (id) => id !== armorId
        );

        const updatedPlayer = {
          ...player,
          equippedArmor: nextEquipped,
          unseenArmors: nextUnseen,
        };
        const eff = computeEffectiveStats(updatedPlayer);
        updatedPlayer.hp = Math.min(updatedPlayer.hp, eff.maxHp);
        updatedPlayer.mp = Math.min(updatedPlayer.mp, eff.maxMp);

        set({
          player: updatedPlayer,
          lastOutcome: {
            type: 'success',
            text: `🛡️ Equipou ${target.name} (${ARMOR_SLOTS[target.slot]?.shortLabel || 'Armadura'})!`,
          },
        });
      },

      unequipArmor: (slot) => {
        const { player, phase } = get();
        if (!player || phase === 'battle') return;
        const currentPiece = player.equippedArmor?.[slot];
        if (!currentPiece) return;

        const nextEquipped = {
          ...(player.equippedArmor || {}),
          [slot]: null,
        };
        const updatedPlayer = {
          ...player,
          equippedArmor: nextEquipped,
        };
        const eff = computeEffectiveStats(updatedPlayer);
        updatedPlayer.hp = Math.min(updatedPlayer.hp, eff.maxHp);
        updatedPlayer.mp = Math.min(updatedPlayer.mp, eff.maxMp);

        set({
          player: updatedPlayer,
          lastOutcome: {
            type: 'info',
            text: `Desequipou ${currentPiece.name}.`,
          },
        });
      },

      sellArmor: (armorId) => {
        const { player, phase } = get();
        if (!player || phase === 'battle') return;

        const eq = player.equippedArmor || {};
        if (
          eq.helm?.id === armorId ||
          eq.chest?.id === armorId ||
          eq.boots?.id === armorId
        ) {
          return;
        }

        const rawTarget = (player.armorsOwned || []).find(
          (a) => a.id === armorId
        );
        if (!rawTarget) return;

        const target = resolveArmorData(rawTarget);
        const price = target.sellPrice || 20;
        const nextOwned = (player.armorsOwned || []).filter(
          (a) => a.id !== armorId
        );
        const nextUnseen = (player.unseenArmors || []).filter(
          (id) => id !== armorId
        );

        set({
          player: {
            ...player,
            gold: (player.gold || 0) + price,
            armorsOwned: nextOwned,
            unseenArmors: nextUnseen,
          },
          lastOutcome: {
            type: 'success',
            text: `💰 Você vendeu ${target.name} por +${price} Ouro.`,
          },
        });
      },

      // === AÇÕES DA LOJA / MERCADOR DA GUILDA (com desconto de Legado!) ===
      buyShopPotion: (itemId) => {
        const { player, phase, legacy } = get();
        if (!player || phase === 'battle') return;
        const item = ITEMS_CATALOG[itemId];
        if (!item) return;

        const reqLvl = item.minLevel || 1;
        if (player.level < reqLvl) {
          set({
            lastOutcome: {
              type: 'warning',
              text: `🔒 ${item.name} só é liberada na loja a partir do Nível ${reqLvl}!`,
            },
          });
          return;
        }

        const finalPrice = getShopDiscountedPrice(item.price, legacy);

        if ((player.gold || 0) < finalPrice) {
          set({
            lastOutcome: {
              type: 'warning',
              text: `Ouro insuficiente para comprar ${item.name} (${finalPrice} Ouro necessários).`,
            },
          });
          return;
        }

        set({
          player: {
            ...player,
            gold: player.gold - finalPrice,
            inventory: {
              ...player.inventory,
              [itemId]: (player.inventory[itemId] || 0) + 1,
            },
          },
          lastOutcome: {
            type: 'success',
            text: `🧪 Comprou +1 ${item.name} (-${finalPrice} Ouro)!`,
          },
        });
      },

      sellPotion: (itemId) => {
        const { player, phase } = get();
        if (!player || phase === 'battle') return;
        const qty = player.inventory[itemId] || 0;
        if (qty <= 0) return;

        const item = ITEMS_CATALOG[itemId];
        if (!item) return;
        const sellVal = Math.max(10, Math.round(item.price * 0.5));

        set({
          player: {
            ...player,
            gold: (player.gold || 0) + sellVal,
            inventory: {
              ...player.inventory,
              [itemId]: qty - 1,
            },
          },
          lastOutcome: {
            type: 'success',
            text: `💰 Vendeu 1x ${item.name} por +${sellVal} Ouro.`,
          },
        });
      },

      buyShopArmor: (armorId) => {
        const { player, phase, legacy } = get();
        if (!player || phase === 'battle') return;

        const armor = ARMORS_CATALOG.find((a) => a.id === armorId);
        if (!armor || !armor.buyPrice) return;

        const reqLvl = armor.minLevel || 1;
        if (player.level < reqLvl) {
          set({
            lastOutcome: {
              type: 'warning',
              text: `🔒 ${armor.name} só é liberada na loja a partir do Nível ${reqLvl}!`,
            },
          });
          return;
        }

        const alreadyOwned = (player.armorsOwned || []).some(
          (a) => a.id === armorId
        );
        if (alreadyOwned) {
          set({
            lastOutcome: {
              type: 'info',
              text: `Você já possui ${armor.name} no seu Inventário!`,
            },
          });
          return;
        }

        const finalPrice = getShopDiscountedPrice(armor.buyPrice, legacy);

        if ((player.gold || 0) < finalPrice) {
          set({
            lastOutcome: {
              type: 'warning',
              text: `Ouro insuficiente para comprar ${armor.name} (${finalPrice} Ouro necessários).`,
            },
          });
          return;
        }

        set({
          player: {
            ...player,
            gold: player.gold - finalPrice,
            armorsOwned: [...(player.armorsOwned || []), armor],
            unseenArmors: [...(player.unseenArmors || []), armor.id],
          },
          lastOutcome: {
            type: 'success',
            text: `🛡️ Comprou ${armor.name} (-${finalPrice} Ouro)! Equipe no Inventário.`,
          },
        });
      },

      sellAllIncompatibleGear: () => {
        const { player, phase } = get();
        if (!player || phase === 'battle') return;

        const classId = player.classInfo.id;
        const eqWeaponId = player.weapon?.id;
        const eqArmor = player.equippedArmor || {};

        let totalGoldGained = 0;
        let itemsSoldCount = 0;

        const keptWeapons = (player.weaponsOwned || []).filter((rawW) => {
          const w = resolveWeaponData(rawW);
          const isStarter = STARTING_WEAPONS.some((sw) => sw.id === w.id);
          if (w.id === eqWeaponId || isStarter) return true;
          if (!isWeaponCompatible(w, classId)) {
            totalGoldGained += w.sellPrice || 50;
            itemsSoldCount += 1;
            return false;
          }
          return true;
        });

        const keptArmors = (player.armorsOwned || []).filter((rawA) => {
          const a = resolveArmorData(rawA);
          const isEquipped =
            eqArmor.helm?.id === a.id ||
            eqArmor.chest?.id === a.id ||
            eqArmor.boots?.id === a.id;
          if (isEquipped) return true;
          if (!isArmorCompatible(a, classId)) {
            totalGoldGained += a.sellPrice || 20;
            itemsSoldCount += 1;
            return false;
          }
          return true;
        });

        if (itemsSoldCount === 0) {
          set({
            lastOutcome: {
              type: 'info',
              text: `Você não possui itens incompatíveis na mochila para vender.`,
            },
          });
          return;
        }

        set({
          player: {
            ...player,
            gold: (player.gold || 0) + totalGoldGained,
            weaponsOwned: keptWeapons,
            armorsOwned: keptArmors,
          },
          lastOutcome: {
            type: 'success',
            text: `💰 Vendeu ${itemsSoldCount} equipamento(s) de outras classes por +${totalGoldGained} Ouro!`,
          },
        });
      },

      // Sintonizar / Dessintonizar Relíquias Mágicas (3 por padrão, ou 4 com Legado!)
      toggleRelicAttunement: (relicId) => {
        const { player, phase, legacy } = get();
        if (!player || phase === 'battle') return;

        const maxRelics = getMaxAttunedRelicsForLegacy(legacy);
        const owned = player.relicsOwned || [];
        const relicObj = owned.find((r) => r.id === relicId);
        if (!relicObj) return;

        const currentAttuned = [...(player.attunedRelics || [])];
        const isAttuned = currentAttuned.includes(relicId);

        if (isAttuned) {
          const nextAttuned = currentAttuned.filter((id) => id !== relicId);
          const updatedPlayer = { ...player, attunedRelics: nextAttuned };
          const eff = computeEffectiveStats(updatedPlayer);
          updatedPlayer.hp = Math.min(updatedPlayer.hp, eff.maxHp);
          updatedPlayer.mp = Math.min(updatedPlayer.mp, eff.maxMp);

          set({
            player: updatedPlayer,
            lastOutcome: {
              type: 'info',
              text: `Relíquia dessintonizada: ${relicObj.name} (${nextAttuned.length}/${maxRelics} sintonizadas).`,
            },
          });
        } else {
          if (currentAttuned.length >= maxRelics) {
            set({
              lastOutcome: {
                type: 'warning',
                text: `Limite de Sintonização atingido (${maxRelics}/${maxRelics})! Dessintonize uma relíquia antes de ativar ${relicObj.name}.`,
              },
            });
            return;
          }
          const nextAttuned = [...currentAttuned, relicId];
          const updatedPlayer = { ...player, attunedRelics: nextAttuned };
          const eff = computeEffectiveStats(updatedPlayer);
          if (relicObj.bonuses?.maxHp) {
            updatedPlayer.hp = Math.min(
              eff.maxHp,
              updatedPlayer.hp + relicObj.bonuses.maxHp
            );
          }
          if (relicObj.bonuses?.maxMp) {
            updatedPlayer.mp = Math.min(
              eff.maxMp,
              updatedPlayer.mp + relicObj.bonuses.maxMp
            );
          }

          set({
            player: updatedPlayer,
            lastOutcome: {
              type: 'success',
              text: `✨ Sintonizado com ${relicObj.name} (${nextAttuned.length}/${maxRelics})!`,
            },
          });
        }
      },

      useItemOutOfBattle: (itemId) => {
        const { player } = get();
        if (!player) return;
        const count = player.inventory[itemId] || 0;
        if (count <= 0) return;

        const item = ITEMS_CATALOG[itemId];
        if (!item || item.type === 'escape' || item.type === 'battle_buff') {
          return;
        }

        const eff = computeEffectiveStats(player);
        const potionMult = getAttunedRelicObjects(player).reduce(
          (m, r) => (r.potionHealMult ? m * r.potionHealMult : m),
          1
        );

        let newHp = player.hp;
        let newMp = player.mp;
        let feedback = '';

        if (item.type === 'heal_hp') {
          if (player.hp >= eff.maxHp) return;
          const healVal = Math.round(item.value * potionMult);
          newHp = Math.min(eff.maxHp, player.hp + healVal);
          feedback = `Usou ${item.name} e recuperou +${newHp - player.hp} HP.`;
        } else if (item.type === 'heal_mp') {
          if (player.mp >= eff.maxMp) return;
          newMp = Math.min(eff.maxMp, player.mp + item.value);
          feedback = `Usou ${item.name} e recuperou +${newMp - player.mp} MP.`;
        }

        set({
          player: {
            ...player,
            hp: newHp,
            mp: newMp,
            inventory: {
              ...player.inventory,
              [itemId]: count - 1,
            },
          },
          lastOutcome: { type: 'success', text: feedback },
        });
      },

      startRandomDungeon: () => {
        const state = get();
        const { player, flags, currentSceneId, currentScene, journal } = state;
        if (!player || currentScene?.isDungeon) return;

        const theme =
          DUNGEON_THEMES[Math.floor(Math.random() * DUNGEON_THEMES.length)];
        const safeReturn =
          currentSceneId.startsWith('deck_scene_') ||
          currentSceneId.startsWith('dungeon_room')
            ? 'crossroads_aftermath'
            : currentSceneId;

        const newDungeonRun = {
          theme,
          currentRoom: 1,
          totalRooms: 4,
          returnSceneId: safeReturn,
        };

        const firstRoom = buildScene('dungeon_room', {
          player,
          flags,
          dungeonRun: newDungeonRun,
        });

        set({
          dungeonRun: newDungeonRun,
          currentSceneId: 'dungeon_room',
          currentScene: firstRoom,
          lastOutcome: {
            type: 'info',
            text: `🗝️ Você adentrou ${theme.name} (Masmorra Aleatória • 4 Salas)!`,
          },
          journal: [
            ...journal,
            {
              id: Date.now(),
              title: `Incursão: ${theme.name}`,
              text: `Você acendeu uma tocha e desceu nas galerias procedurais de ${theme.name}.`,
            },
          ],
        });
      },

      // 2. Escolher ação na história
      chooseStoryAction: (choice) => {
        const state = get();
        const {
          player,
          flags,
          journal,
          statsSummary,
          currentScene,
          dungeonRun,
          deckDrawsLeft,
          legacy,
        } = state;
        if (!player) return;

        const maxRelics = getMaxAttunedRelicsForLegacy(legacy);
        const eff = computeEffectiveStats(player);
        let updatedPlayer = {
          ...player,
          baseStats: { ...player.baseStats },
          inventory: { ...player.inventory },
          weaponsOwned: [...player.weaponsOwned],
          relicsOwned: [...(player.relicsOwned || [])],
          attunedRelics: [...(player.attunedRelics || [])],
          blessings: [...(player.blessings || [])],
          curses: [...(player.curses || [])],
        };
        let updatedFlags = { ...flags };
        let nextDungeonRun = dungeonRun ? { ...dungeonRun } : null;
        let nextDeckDrawsLeft = deckDrawsLeft;
        let nextLastDeckCard = state.lastDeckCard;

        const outcomeNotes = [];
        let outcomeType = 'info';

        let conseq = choice.consequence || {};
        if (choice.statCheck) {
          const statVal = eff[choice.statCheck.stat] || 0;
          const statNames = {
            str: 'Força',
            int: 'Inteligência',
            dex: 'Destreza',
          };
          if (statVal >= choice.statCheck.target) {
            conseq = choice.consequenceSuccess || {};
            outcomeNotes.push(
              `Sucesso em ${statNames[choice.statCheck.stat]} (${statVal}/${choice.statCheck.target})!`
            );
            outcomeType = 'success';
          } else {
            conseq = choice.consequenceFail || {};
            outcomeNotes.push(
              `Falhou no teste de ${statNames[choice.statCheck.stat]} (${statVal}/${choice.statCheck.target}).`
            );
            outcomeType = 'warning';
          }
        }

        if (conseq.startDungeonFromScene) {
          const theme =
            DUNGEON_THEMES[Math.floor(Math.random() * DUNGEON_THEMES.length)];
          nextDungeonRun = {
            theme,
            currentRoom: 1,
            totalRooms: 4,
            returnSceneId: conseq.startDungeonFromScene,
          };
          outcomeNotes.push(`Masmorra descoberta: ${theme.name}`);
        }
        if (conseq.advanceDungeon && nextDungeonRun) {
          nextDungeonRun.currentRoom += 1;
        }
        if (conseq.completeDungeon) {
          nextDungeonRun = null;
        }
        if (conseq.resetDeckSession) {
          nextDeckDrawsLeft = 3;
          nextLastDeckCard = null;
        }

        // === BARALHO DAS SURPRESAS ===
        if (conseq.drawDeckOfManyThings) {
          const card =
            DECK_OF_MANY_THINGS[
              Math.floor(Math.random() * DECK_OF_MANY_THINGS.length)
            ];
          nextDeckDrawsLeft = Math.max(0, deckDrawsLeft - 1);
          nextLastDeckCard = card;
          outcomeType = card.isGood ? 'success' : 'warning';

          if (card.id === 'sun') {
            updatedPlayer.xp += 150;
            const relRes = grantRelicToPlayer(updatedPlayer, maxRelics);
            updatedPlayer = relRes.updatedPlayer;
            outcomeNotes.push(
              `☀️ O Sol: +150 XP e Relíquia [${relRes.relic.name}]!`
            );
          } else if (card.id === 'star') {
            const mainStat =
              resolveWeaponData(updatedPlayer.weapon)?.scalingStat || 'str';
            updatedPlayer.baseStats[mainStat] += 1;
            outcomeNotes.push(
              `⭐ A Estrela: +1 ${mainStat.toUpperCase()} permanente!`
            );
          } else if (card.id === 'key') {
            const wRes = grantWeaponToInventory(updatedPlayer, {
              isSpecialLoot: true,
            });
            updatedPlayer = wRes.updatedPlayer;
            outcomeNotes.push(formatWeaponDropNote(wRes, '🗝️ A Chave'));
          } else if (card.id === 'gem') {
            updatedPlayer.gold += 200;
            outcomeNotes.push(`💎 A Gema: +200 Ouro em joias reais!`);
          } else if (card.id === 'throne') {
            updatedPlayer.baseStats.maxHp += 4;
            updatedPlayer.baseStats.def += 1;
            updatedPlayer.gold += 80;
            outcomeNotes.push(
              `👑 O Trono: +4 HP Máx, +1 DEF permanentes e +80 Ouro!`
            );
          } else if (card.id === 'knight') {
            updatedPlayer.baseStats.str += 1;
            updatedPlayer.baseStats.def += 1;
            outcomeNotes.push(
              `🛡️ O Cavaleiro: +1 FOR e +1 DEF permanentes!`
            );
          } else if (card.id === 'comet') {
            updatedFlags.comet_active = true;
            outcomeNotes.push(
              `☄️ O Cometa: vença a próxima batalha para subir +1 Nível instantâneo!`
            );
          } else if (card.id === 'jester') {
            updatedPlayer.xp += 110;
            outcomeNotes.push(`🃏 O Bufão: +110 XP imediatos!`);
          } else if (card.id === 'ruin') {
            updatedPlayer.gold = 0;
            outcomeNotes.push(
              `🏚️ A Ruína: suas moedas mundanas viraram pó (0 Ouro)!`
            );
          } else if (card.id === 'euryale') {
            if (!updatedPlayer.curses.includes('euryale')) {
              updatedPlayer.curses.push('euryale');
            }
            outcomeNotes.push(
              `🐍 Euríale: maldição aplicada (-1 DEF até purificar em Santuário ou vencer Chefe)!`
            );
          } else if (card.id === 'fool') {
            const lostXp = Math.min(updatedPlayer.xp, 50);
            updatedPlayer.xp -= lostXp;
            const curEff = computeEffectiveStats(updatedPlayer);
            updatedPlayer.mp = Math.min(curEff.maxMp, updatedPlayer.mp + 6);
            outcomeNotes.push(
              `🎭 O Tolo: -${lostXp} XP no nível atual, mas +6 MP!`
            );
          } else if (card.id === 'skull') {
            const curEff = computeEffectiveStats(updatedPlayer);
            const avatar = spawnEnemy(
              'special',
              updatedPlayer.level,
              'avatar_of_death',
              { playerMaxHp: curEff.maxHp }
            );
            const startPrep = applyStartOfBattleEffects(updatedPlayer, [
              `💀 CARTA O CRÂNIO! O Avatar da Morte materializou-se com uma foice espectral!`,
            ]);

            set({
              player: startPrep.updatedPlayer,
              flags: updatedFlags,
              deckDrawsLeft: nextDeckDrawsLeft,
              lastDeckCard: card,
              pendingSceneId: choice.nextScene,
              journal: [
                ...journal,
                {
                  id: Date.now(),
                  title: 'Baralho das Surpresas: O Crânio',
                  text: `Ao virar a carta O Crânio, o Avatar da Morte ergueu-se para um duelo mortal!`,
                },
              ],
              phase: 'battle',
              battle: {
                enemy: avatar,
                turnCount: 1,
                minions: startPrep.initialMinions,
                isRandomEncounter: false,
                logs: startPrep.logs,
              },
            });
            return;
          }

          const deckJournal = [
            ...journal,
            {
              id: Date.now(),
              title: `Carta Puxada: ${card.name}`,
              text: card.summary,
            },
          ];

          const lvlAfterCard = processPendingLevelUps(updatedPlayer);
          updatedPlayer = lvlAfterCard.updatedPlayer;

          const nextDeckScene = buildScene(choice.nextScene, {
            player: updatedPlayer,
            flags: updatedFlags,
            dungeonRun: nextDungeonRun,
            deckDrawsLeft: nextDeckDrawsLeft,
            lastDeckCard: nextLastDeckCard,
          });

          set({
            player: updatedPlayer,
            flags: updatedFlags,
            deckDrawsLeft: nextDeckDrawsLeft,
            lastDeckCard: nextLastDeckCard,
            journal: deckJournal,
            currentSceneId: choice.nextScene,
            currentScene: nextDeckScene,
            lastOutcome: {
              type: lvlAfterCard.levelsGained > 0 ? 'success' : outcomeType,
              text:
                lvlAfterCard.levelsGained > 0
                  ? `${outcomeNotes.join(' • ')} • 🎉 Nível ${updatedPlayer.level}!`
                  : outcomeNotes.join(' • '),
            },
            phase: lvlAfterCard.levelsGained > 0 ? 'levelup' : 'story',
          });
          return;
        }

        // === CONSEQUÊNCIAS PADRÃO ===
        if (conseq.flag) {
          updatedFlags[conseq.flag] = true;
        }
        if (conseq.purifyCurses && updatedPlayer.curses.length > 0) {
          updatedPlayer.curses = [];
          outcomeNotes.push(`✨ Maldições purificadas!`);
          outcomeType = 'success';
        }
        if (conseq.gold) {
          updatedPlayer.gold = Math.max(0, updatedPlayer.gold + conseq.gold);
          outcomeNotes.push(`${conseq.gold > 0 ? '+' : ''}${conseq.gold} Ouro`);
        }
        if (conseq.buyItem) {
          const { itemId, cost } = conseq.buyItem;
          if (updatedPlayer.gold >= cost) {
            updatedPlayer.gold -= cost;
            updatedPlayer.inventory[itemId] =
              (updatedPlayer.inventory[itemId] || 0) + 1;
            outcomeNotes.push(
              `Comprou ${ITEMS_CATALOG[itemId].name} (-${cost} Ouro)`
            );
            outcomeType = 'success';
          } else {
            outcomeNotes.push(`Ouro insuficiente (${cost} necessários)!`);
            outcomeType = 'warning';
          }
        }
        if (conseq.buyMagicRelic) {
          const cost = conseq.buyMagicRelic;
          if (updatedPlayer.gold >= cost) {
            updatedPlayer.gold -= cost;
            const relRes = grantRelicToPlayer(updatedPlayer, maxRelics);
            updatedPlayer = relRes.updatedPlayer;
            outcomeNotes.push(
              `Relíquia adquirida: ${relRes.relic.name}${
                relRes.autoAttuned ? ' (Sintonizada!)' : ''
              }`
            );
            outcomeType = 'success';
          } else {
            outcomeNotes.push(`Ouro insuficiente (${cost} Ouro necessários)!`);
            outcomeType = 'warning';
          }
        }
        if (conseq.shrineOffering) {
          const cost = conseq.shrineOffering;
          const curEff = computeEffectiveStats(updatedPlayer);
          if (updatedPlayer.gold >= cost) {
            updatedPlayer.gold -= cost;
            updatedPlayer.hp = curEff.maxHp;
            updatedPlayer.mp = curEff.maxMp;
            updatedPlayer.xp += 50;
            updatedPlayer.curses = [];
            outcomeNotes.push(
              `Oferenda aceita (-${cost} Ouro): Vida/Mana 100% e +50 XP!`
            );
            outcomeType = 'success';
          } else {
            updatedPlayer.hp = Math.min(curEff.maxHp, updatedPlayer.hp + 7);
            outcomeNotes.push(
              `Sem ouro suficiente, mas o altar curou +7 HP.`
            );
          }
        }
        if (conseq.campRest) {
          if (updatedPlayer.gold >= 40) {
            updatedPlayer.gold -= 40;
            updatedPlayer.hp = eff.maxHp;
            updatedPlayer.mp = eff.maxMp;
            updatedPlayer.inventory.health_potion =
              (updatedPlayer.inventory.health_potion || 0) + 1;
            outcomeNotes.push(
              `Acampamento completo (-40 Ouro): Vida/Mana 100% e +1 Poção de Cura!`
            );
            outcomeType = 'success';
          } else {
            updatedPlayer.hp = Math.min(
              eff.maxHp,
              updatedPlayer.hp + Math.round(eff.maxHp * 0.5)
            );
            updatedPlayer.mp = Math.min(
              eff.maxMp,
              updatedPlayer.mp + Math.round(eff.maxMp * 0.5)
            );
            outcomeNotes.push(
              `Descanso rápido na fogueira: recuperou 50% de HP e MP.`
            );
            outcomeType = 'success';
          }
        }
        if (conseq.addItem) {
          updatedPlayer.inventory[conseq.addItem] =
            (updatedPlayer.inventory[conseq.addItem] || 0) + 1;
          outcomeNotes.push(`+1 ${ITEMS_CATALOG[conseq.addItem]?.name}`);
          outcomeType = 'success';
        }
        if (conseq.permanentStat) {
          const { stat, amount } = conseq.permanentStat;
          updatedPlayer.baseStats[stat] =
            (updatedPlayer.baseStats[stat] || 0) + amount;
          outcomeNotes.push(`+${amount} ${stat.toUpperCase()} permanente!`);
          outcomeType = 'success';
        }
        if (conseq.permanentBestStat) {
          const mainStat =
            resolveWeaponData(updatedPlayer.weapon)?.scalingStat || 'str';
          updatedPlayer.baseStats[mainStat] += conseq.permanentBestStat;
          outcomeNotes.push(
            `+${conseq.permanentBestStat} ${mainStat.toUpperCase()} permanente!`
          );
          outcomeType = 'success';
        }
        if (conseq.grantBlessing) {
          const newBlessing = pickRandomBlessing(updatedPlayer.blessings);
          if (newBlessing) {
            updatedPlayer.blessings.push(newBlessing.id);
            outcomeNotes.push(`🌟 Dom Divino recebido: ${newBlessing.name}!`);
            outcomeType = 'success';
          } else {
            updatedPlayer.xp += 45;
            outcomeNotes.push(
              `🌟 Todas as Bênçãos já obtidas (+45 XP divinos)!`
            );
            outcomeType = 'success';
          }
        }
        if (
          conseq.grantMagicRelic ||
          (conseq.chanceMagicRelic && Math.random() < conseq.chanceMagicRelic)
        ) {
          const relRes = grantRelicToPlayer(updatedPlayer, maxRelics);
          updatedPlayer = relRes.updatedPlayer;
          outcomeNotes.push(
            `💎 Relíquia Mágica: ${relRes.relic.name}${
              relRes.autoAttuned ? ' (Sintonizada!)' : ' (na Mochila)'
            }!`
          );
          outcomeType = 'success';
        }
        if (conseq.grantDungeonHoard) {
          if (Math.random() < 0.55) {
            const wRes = grantWeaponToInventory(updatedPlayer, {
              isSpecialLoot: true,
            });
            updatedPlayer = wRes.updatedPlayer;
            outcomeNotes.push(
              formatWeaponDropNote(wRes, '🏆 Pilha de Tesouro')
            );
          } else {
            const relRes = grantRelicToPlayer(updatedPlayer, maxRelics);
            updatedPlayer = relRes.updatedPlayer;
            outcomeNotes.push(
              `🏆 Pilha de Tesouro: Relíquia [${relRes.relic.name}]!`
            );
          }
          outcomeType = 'success';
        }
        if (
          conseq.grantRareWeapon ||
          (conseq.chanceRareWeapon && Math.random() < conseq.chanceRareWeapon)
        ) {
          const wRes = grantWeaponToInventory(updatedPlayer, {
            isSpecialLoot: Boolean(conseq.grantRareWeapon),
          });
          updatedPlayer = wRes.updatedPlayer;
          outcomeNotes.push(formatWeaponDropNote(wRes, '⚔️ Arma Mágica obtida'));
          outcomeType = 'success';
        }

        const newEff = computeEffectiveStats(updatedPlayer);
        if (conseq.fullRestore) {
          updatedPlayer.hp = newEff.maxHp;
          updatedPlayer.mp = newEff.maxMp;
          outcomeNotes.push(`Vida e Mana totalmente restauradas!`);
          outcomeType = 'success';
        } else {
          if (conseq.hpChange) {
            updatedPlayer.hp = Math.max(
              1,
              Math.min(newEff.maxHp, updatedPlayer.hp + conseq.hpChange)
            );
            outcomeNotes.push(
              `${conseq.hpChange > 0 ? '+' : ''}${conseq.hpChange} HP`
            );
          }
          if (conseq.mpChange) {
            updatedPlayer.mp = Math.max(
              0,
              Math.min(newEff.maxMp, updatedPlayer.mp + conseq.mpChange)
            );
            outcomeNotes.push(
              `${conseq.mpChange > 0 ? '+' : ''}${conseq.mpChange} MP`
            );
          }
        }

        if (conseq.xp) {
          updatedPlayer.xp += conseq.xp;
          outcomeNotes.push(`+${conseq.xp} XP`);
        }

        const newJournal = conseq.journalText
          ? [
              ...journal,
              {
                id: Date.now(),
                title: currentScene?.title || 'Jornada',
                text: conseq.journalText,
              },
            ]
          : journal;

        const nextSceneId = choice.nextScene || 'intro_awakening';
        const regionId = currentScene?.region || 'crossroads';
        const regionInfo = REGIONS[regionId] || REGIONS.crossroads;

        if (choice.forceBoss) {
          const boss = spawnEnemy('boss', updatedPlayer.level, choice.forceBoss, {
            regionId,
            playerMaxHp: newEff.maxHp,
          });
          const startPrep = applyStartOfBattleEffects(
            updatedPlayer,
            [
              `⚔️ CONFRONTO: ${boss.name} (ND ${boss.ndLabel}) ergue-se diante de você!`,
              outcomeNotes.length > 0 ? outcomeNotes.join(' • ') : null,
            ].filter(Boolean)
          );

          set({
            player: startPrep.updatedPlayer,
            flags: updatedFlags,
            dungeonRun: nextDungeonRun,
            deckDrawsLeft: nextDeckDrawsLeft,
            lastDeckCard: nextLastDeckCard,
            journal: newJournal,
            pendingSceneId: nextSceneId,
            statsSummary: {
              ...statsSummary,
              choicesMade: statsSummary.choicesMade + 1,
            },
            phase: 'battle',
            battle: {
              enemy: boss,
              turnCount: 1,
              minions: startPrep.initialMinions,
              isRandomEncounter: false,
              logs: startPrep.logs,
            },
          });
          return;
        }

        const encounterProb =
          typeof choice.encounterChance === 'number'
            ? choice.encounterChance
            : regionInfo.encounterRate;

        const triggersRandomBattle = Math.random() < encounterProb;

        if (triggersRandomBattle) {
          const enemy = spawnEnemy(
            regionInfo.enemyTier,
            updatedPlayer.level,
            null,
            { regionId, playerMaxHp: newEff.maxHp }
          );
          const startPrep = applyStartOfBattleEffects(
            updatedPlayer,
            [
              `⚠️ Encontro em ${regionInfo.name}! Um ${enemy.name} (${enemy.creatureType} • ND ${enemy.ndLabel}) atacou!`,
              outcomeNotes.length > 0
                ? `Evento anterior: ${outcomeNotes.join(' • ')}`
                : null,
            ].filter(Boolean)
          );

          set({
            player: startPrep.updatedPlayer,
            flags: updatedFlags,
            dungeonRun: nextDungeonRun,
            deckDrawsLeft: nextDeckDrawsLeft,
            lastDeckCard: nextLastDeckCard,
            journal: newJournal,
            pendingSceneId: nextSceneId,
            statsSummary: {
              ...statsSummary,
              choicesMade: statsSummary.choicesMade + 1,
            },
            phase: 'battle',
            battle: {
              enemy,
              turnCount: 1,
              minions: startPrep.initialMinions,
              isRandomEncounter: true,
              logs: startPrep.logs,
            },
          });
          return;
        }

        const lvlCheck = processPendingLevelUps(updatedPlayer);
        updatedPlayer = lvlCheck.updatedPlayer;

        const nextSceneObj = buildScene(nextSceneId, {
          player: updatedPlayer,
          flags: updatedFlags,
          dungeonRun: nextDungeonRun,
          deckDrawsLeft: nextDeckDrawsLeft,
          lastDeckCard: nextLastDeckCard,
        });

        set({
          player: updatedPlayer,
          flags: updatedFlags,
          dungeonRun: nextDungeonRun,
          deckDrawsLeft: nextDeckDrawsLeft,
          lastDeckCard: nextLastDeckCard,
          journal: newJournal,
          currentSceneId: nextSceneId,
          currentScene: nextSceneObj,
          lastOutcome: {
            type: lvlCheck.levelsGained > 0 ? 'success' : outcomeType,
            text:
              lvlCheck.levelsGained > 0
                ? `🎉 Subiu para o Nível ${updatedPlayer.level}! (+${lvlCheck.levelsGained} Ponto de Habilidade)`
                : outcomeNotes.join(' • ') || 'Sua história avança...',
          },
          statsSummary: {
            ...statsSummary,
            choicesMade: statsSummary.choicesMade + 1,
          },
          phase: lvlCheck.levelsGained > 0 ? 'levelup' : 'story',
        });
      },

      triggerQuickHunt: () => {
        const { player, currentScene } = get();
        if (!player) return;
        const regionId = currentScene?.region || 'crossroads';
        const regionInfo = REGIONS[regionId] || REGIONS.crossroads;
        const eff = computeEffectiveStats(player);
        const enemy = spawnEnemy(regionInfo.enemyTier, player.level, null, {
          regionId,
          playerMaxHp: eff.maxHp,
        });

        const startPrep = applyStartOfBattleEffects(player, [
          `🎯 Patrulhando ${regionInfo.name}, você rastreou ${enemy.name} (${enemy.creatureType} • ND ${enemy.ndLabel})!`,
        ]);

        set({
          player: startPrep.updatedPlayer,
          pendingSceneId: null,
          phase: 'battle',
          battle: {
            enemy,
            turnCount: 1,
            minions: startPrep.initialMinions,
            isRandomEncounter: true,
            logs: startPrep.logs,
          },
        });
      },

      // 3. Sistema de Combate por Turnos (Escala Tática Compacta!)
      performBasicAttack: () => {
        const state = get();
        const { player, battle } = state;
        if (!player || !battle) return;

        const eff = computeEffectiveStats(player);
        const ranks = player.treeRanks || {};
        const resolvedWpn = resolveWeaponData(player.weapon) || player.weapon;
        const wArchetype = getWeaponArchetype(resolvedWpn);
        const wPassive = resolvedWpn?.magicPassive || {};
        const scalingStat = resolvedWpn?.scalingStat || 'str';
        const statPower = eff[scalingStat] || eff.str;

        const isCrit = Math.random() * 100 < eff.critChance;
        const critMult = player.classInfo.id === 'rogue' ? 1.65 : 1.4;

        const baseVariance = Math.random() * 1.4 - 0.7;
        let rawDmg =
          statPower * 0.7 +
          1.2 +
          (wPassive.bonusFlatDmg || 0) +
          baseVariance;

        if (
          wPassive.swornEnemyBonusPct &&
          (battle.enemy.isBoss || (battle.enemy.ndValue || 0) >= 3)
        ) {
          rawDmg *= 1 + wPassive.swornEnemyBonusPct;
        }

        if (isCrit) rawDmg *= critMult;

        let finalDmg = Math.max(
          1,
          Math.round(rawDmg - battle.enemy.def * 0.45)
        );

        const turnLogs = [];

        if (ranks.keystone_sun_wrath > 0) {
          finalDmg += 1;
        }

        if (
          wPassive.slayerTypes &&
          wPassive.slayerTypes.includes(battle.enemy.creatureType)
        ) {
          finalDmg += wPassive.slayerBonus;
        }

        // Regeneração de Éter no ataque básico (Escala compacta: +2 MP base)
        let mpRegen = 2 + (wPassive.bonusMpOnAttack || 0);
        if (ranks.keystone_carnage > 0 && wArchetype === 'two_handed_sword') {
          mpRegen += 1;
        }
        if (ranks.keystone_archmage > 0 && wArchetype === 'runic_staff') {
          mpRegen += 1;
        }
        if (ranks.keystone_arrow_storm > 0 && wArchetype === 'longbow') {
          mpRegen += 1;
        }

        const updatedPlayer = {
          ...player,
          mp: Math.min(eff.maxMp, player.mp + mpRegen),
        };

        if (isCrit && ranks.keystone_nightblade > 0) {
          updatedPlayer.hp = Math.min(eff.maxHp, updatedPlayer.hp + 2);
          updatedPlayer.mp = Math.min(eff.maxMp, updatedPlayer.mp + 1);
        }

        if (wPassive.lifestealOnHit || (isCrit && wPassive.lifestealOnCrit)) {
          const steal = isCrit
            ? wPassive.lifestealOnCrit || (wPassive.lifestealOnHit || 0) * 2
            : wPassive.lifestealOnHit || 0;
          const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + steal);
          const healed = nextHp - updatedPlayer.hp;
          updatedPlayer.hp = nextHp;
          if (healed > 0) {
            turnLogs.push(
              `🩸 ${resolvedWpn.name} drenou +${healed} HP do inimigo!`
            );
          }
        }

        const updatedEnemy = {
          ...battle.enemy,
          hp: Math.max(0, battle.enemy.hp - finalDmg),
          statuses: [...(battle.enemy.statuses || [])],
        };

        turnLogs.unshift(
          `${isCrit ? '💥 CRÍTICO! ' : '🗡️ '}Você ${
            resolvedWpn.flavorVerb
          } causando ${finalDmg} de dano (+${mpRegen} MP).`
        );

        if (
          wPassive.procStatus &&
          updatedEnemy.hp > 0 &&
          Math.random() < wPassive.procStatus.chance
        ) {
          const st = wPassive.procStatus;
          updatedEnemy.statuses = [
            ...updatedEnemy.statuses.filter((x) => x.type !== st.type),
            {
              type: st.type,
              duration: st.duration,
              dotDamage: st.dotDamage,
            },
          ];
          const names = {
            burn: 'Queimadura',
            poison: 'Veneno',
            bleed: 'Sangramento',
            stun: 'Atordoamento',
            weaken: 'Enfraquecimento',
          };
          turnLogs.push(
            `✨ ${resolvedWpn.name} infligiu [${names[st.type] || st.type}]!`
          );
        }

        if (
          ranks.keystone_carnage > 0 &&
          wArchetype === 'two_handed_sword' &&
          updatedEnemy.hp > 0
        ) {
          updatedEnemy.statuses = [
            ...updatedEnemy.statuses.filter((st) => st.type !== 'bleed'),
            { type: 'bleed', duration: 2, dotDamage: 2 },
          ];
          turnLogs.push(`🩸 Avatar da Carnificina aplicou [Sangramento]!`);
        }

        get()._resolveAfterPlayerTurn(
          updatedPlayer,
          updatedEnemy,
          turnLogs,
          battle.minions || 0
        );
      },

      performSkill: (skillId) => {
        const state = get();
        const { player, battle } = state;
        if (!player || !battle) return;

        const skill = SKILLS.find((s) => s.id === skillId);
        if (!skill) return;

        const actualCost = getEffectiveSkillCost(player, skill);
        if (player.mp < actualCost) return;

        const rank = getSkillRank(player, skillId) || 1;
        const treeRanks = player.treeRanks || {};
        const resolvedWpn = resolveWeaponData(player.weapon) || player.weapon;
        const wPassive = resolvedWpn?.magicPassive || {};
        const eff = computeEffectiveStats(player);

        let updatedPlayer = {
          ...player,
          mp: player.mp - actualCost,
          buffs: [...(player.buffs || [])],
        };
        let updatedEnemy = {
          ...battle.enemy,
          statuses: [...(battle.enemy.statuses || [])],
        };
        let nextMinions = battle.minions || 0;
        const turnLogs = [];

        // A. Invocar Esqueleto
        if (skill.type === 'summon') {
          const { maxMinions, minDmg, maxDmg } = getSummonStats(player);
          if (nextMinions >= maxMinions) return;

          nextMinions += 1;
          turnLogs.push(
            `💀 Você ergueu um Esqueleto! (Ativos: ${nextMinions}/${maxMinions} • ${minDmg}–${maxDmg} dano/turno cada)`
          );
        }
        // B. Drenar Alma
        else if (skill.type === 'drain') {
          const mult = rank === 3 ? 2.05 : rank === 2 ? 1.75 : 1.5;
          const perMinionBonus = rank >= 2 ? 2 : 1;
          const drainHealRatio = rank === 3 ? 0.65 : rank === 2 ? 0.5 : 0.4;

          const variance = Math.random() * 1.4 - 0.7;
          const rawDmg =
            eff.int * 0.65 * mult +
            1.5 +
            nextMinions * perMinionBonus +
            variance;
          const finalDmg = Math.max(
            2,
            Math.round(rawDmg - updatedEnemy.def * 0.3)
          );

          updatedEnemy.hp = Math.max(0, updatedEnemy.hp - finalDmg);
          const healAmt = Math.max(1, Math.round(finalDmg * drainHealRatio));
          const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + healAmt);
          const actualHealed = nextHp - updatedPlayer.hp;
          updatedPlayer.hp = nextHp;

          turnLogs.push(
            `👻 Você usou ${skill.name} (Nv.${rank}) causando ${finalDmg} de dano necrótico e drenando +${actualHealed} HP!`
          );
        }
        // C. Cura Pura
        else if (skill.type === 'heal') {
          const healAmount = Math.round(
            eff.int * (0.7 + (rank - 1) * 0.25) + 4 + player.level
          );
          const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + healAmount);
          turnLogs.push(
            `✨ Você conjurou ${skill.name} (Nv.${rank}) e restaurou +${
              nextHp - updatedPlayer.hp
            } HP!`
          );
          updatedPlayer.hp = nextHp;
        }
        // D. Buff / Escudo
        else if (skill.type === 'buff') {
          if (skill.effect?.type === 'atk_buff') {
            const atkBonus = rank === 3 ? 4 : rank === 2 ? 3 : 2;
            const duration = rank === 3 ? 4 : 3;
            const heal = rank === 3 ? 8 : rank === 2 ? 5 : 3;

            updatedPlayer.hp = Math.min(eff.maxHp, updatedPlayer.hp + heal);
            updatedPlayer.buffs = [
              ...updatedPlayer.buffs.filter((b) => b.type !== 'atk_buff'),
              {
                type: 'atk_buff',
                duration,
                atkBonus,
              },
            ];
            turnLogs.push(
              `⚡ ${skill.name} (Nv.${rank}): +${atkBonus} ATK por ${duration} turnos e +${heal} HP!`
            );
          } else {
            const shieldScale = rank === 3 ? 1.65 : rank === 2 ? 1.35 : 1.0;
            const shieldAmt = Math.max(
              3,
              Math.round((4 + eff.def * 0.85) * shieldScale)
            );
            const defBonus = (skill.effect.defBonus || 2) + (rank - 1);
            const duration =
              skill.id === 'flash_step' && rank === 3
                ? 3
                : skill.id === 'divine_shield' && rank === 3
                ? 4
                : skill.effect.duration;

            let smallHeal = 2;
            if (skill.id === 'divine_shield') {
              smallHeal = rank === 3 ? 6 : rank === 2 ? 4 : 2;
            } else if (skill.id === 'flash_step' && rank >= 2) {
              smallHeal = 3;
            }

            updatedPlayer.shield = (updatedPlayer.shield || 0) + shieldAmt;
            updatedPlayer.hp = Math.min(eff.maxHp, updatedPlayer.hp + smallHeal);
            updatedPlayer.buffs = [
              ...updatedPlayer.buffs.filter((b) => b.type !== 'shield'),
              {
                type: 'shield',
                duration,
                defBonus,
              },
            ];
            turnLogs.push(
              `🛡️ ${skill.name} (Nv.${rank}): +${shieldAmt} de Escudo, +${defBonus} DEF (${duration}t) e +${smallHeal} HP!`
            );

            if (skill.id === 'shield_strike') {
              if (rank >= 2) {
                const bashDmg = Math.max(
                  1,
                  Math.round(eff.def * 0.5 + rank)
                );
                updatedEnemy.hp = Math.max(0, updatedEnemy.hp - bashDmg);
                turnLogs.push(
                  `💥 O impacto do escudo causou ${bashDmg} de dano!`
                );
              }
              const stunChance = rank === 3 ? 0.6 : rank === 2 ? 0.45 : 0.35;
              if (updatedEnemy.hp > 0 && Math.random() < stunChance) {
                updatedEnemy.statuses = [
                  ...updatedEnemy.statuses.filter((st) => st.type !== 'stun'),
                  { type: 'stun', duration: 1 },
                ];
                turnLogs.push(`⚡ ${updatedEnemy.name} ficou [Atordoado]!`);
              }
            }

            if (skill.id === 'flash_step' && rank === 3 && updatedEnemy.hp > 0) {
              const zapDmg = Math.max(2, Math.round(eff.int * 0.55));
              updatedEnemy.hp = Math.max(0, updatedEnemy.hp - zapDmg);
              turnLogs.push(
                `⚡ O clarão arcano causou ${zapDmg} de dano em ${updatedEnemy.name}!`
              );
            }
          }
        }
        // E. Habilidades Ofensivas & Multi-Hit
        else {
          const scalingStat =
            skill.scaling || resolvedWpn?.scalingStat || 'str';
          const statPower = eff[scalingStat] || eff.str;
          const statVal = eff[skill.scaling] || eff.str;

          const bonusCritRank =
            (skill.bonusCrit || 0) + (skill.bonusCrit ? (rank - 1) * 10 : 0);
          const critChance = eff.critChance + bonusCritRank;
          const isCrit = Math.random() * 100 < critChance;
          const critMult = player.classInfo.id === 'rogue' ? 1.65 : 1.4;

          if (skill.isMultiHit) {
            let hits = rank === 3 ? 4 : 3;
            if (treeRanks.keystone_arrow_storm > 0) hits += 1;
            const arrowMult = rank === 3 ? 0.65 : rank === 2 ? 0.62 : 0.5;

            let totalDmg = 0;
            const hitValues = [];

            for (let i = 0; i < hits; i++) {
              const variance = Math.random() * 0.8 - 0.4;
              let arrowDmg =
                (statPower * 0.7 + 1.2 + (wPassive.bonusFlatDmg || 0) * 0.5) *
                  arrowMult +
                variance;
              if (
                wPassive.swornEnemyBonusPct &&
                (updatedEnemy.isBoss || (updatedEnemy.ndValue || 0) >= 3)
              ) {
                arrowDmg *= 1 + wPassive.swornEnemyBonusPct;
              }
              const arrowCrit = Math.random() * 100 < eff.critChance;
              if (arrowCrit) arrowDmg *= critMult;

              const defReduction = updatedEnemy.def * 0.18;
              const finalArrowDmg = Math.max(
                1,
                Math.round(arrowDmg - defReduction)
              );
              hitValues.push(finalArrowDmg);
              totalDmg += finalArrowDmg;
            }

            updatedEnemy.hp = Math.max(0, updatedEnemy.hp - totalDmg);
            turnLogs.push(
              `🏹 ${skill.name} (Nv.${rank}): ${hits} flechas atingiram causando ${totalDmg} de dano (${hitValues.join(' + ')})!`
            );
          } else {
            const scaledMult = skill.multiplier + (rank - 1) * 0.25;
            const skillVariance = Math.random() * 1.4 - 0.7;
            let rawDmg =
              statVal * 0.68 * scaledMult +
              1.6 +
              (wPassive.bonusFlatDmg || 0) +
              skillVariance;

            if (
              wPassive.swornEnemyBonusPct &&
              (updatedEnemy.isBoss || (updatedEnemy.ndValue || 0) >= 3)
            ) {
              rawDmg *= 1 + wPassive.swornEnemyBonusPct;
            }

            if (isCrit) rawDmg *= critMult;

            let defFactor = skill.type === 'magic' ? 0.25 : 0.4;
            if (skill.id === 'sure_shot' && rank >= 2) {
              defFactor = rank === 3 ? 0.05 : 0.18;
            }

            let finalDmg = Math.max(
              2,
              Math.round(rawDmg - updatedEnemy.def * defFactor)
            );

            if (
              wPassive.slayerTypes &&
              wPassive.slayerTypes.includes(updatedEnemy.creatureType)
            ) {
              finalDmg += wPassive.slayerBonus;
            }

            updatedEnemy.hp = Math.max(0, updatedEnemy.hp - finalDmg);
            turnLogs.push(
              `${isCrit ? '💥 CRÍTICO! ' : '🔥 '}Você usou ${
                skill.name
              } (Nv.${rank}) causando ${finalDmg} de dano!`
            );

            if (isCrit && treeRanks.keystone_nightblade > 0) {
              updatedPlayer.hp = Math.min(eff.maxHp, updatedPlayer.hp + 2);
              updatedPlayer.mp = Math.min(eff.maxMp, updatedPlayer.mp + 1);
            }

            if (skill.id === 'punishing_light') {
              let lightHeal = rank === 3 ? 7 : rank === 2 ? 5 : 3;
              if (treeRanks.keystone_dawn_aegis > 0) lightHeal += 3;
              const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + lightHeal);
              turnLogs.push(
                `🌟 A chama profana restaurou +${nextHp - updatedPlayer.hp} HP!`
              );
              updatedPlayer.hp = nextHp;
            }

            if (
              skill.id === 'circular_slash' &&
              rank >= 3 &&
              updatedEnemy.hp > 0
            ) {
              updatedEnemy.statuses = [
                ...updatedEnemy.statuses.filter((st) => st.type !== 'bleed'),
                { type: 'bleed', duration: 2, dotDamage: 2 },
              ];
              turnLogs.push(
                `🩸 ${updatedEnemy.name} sofreu [Sangramento]!`
              );
            }

            if (
              skill.id === 'stunning_strike' &&
              rank >= 3 &&
              updatedEnemy.hp > 0
            ) {
              updatedEnemy.statuses = [
                ...updatedEnemy.statuses.filter((st) => st.type !== 'weaken'),
                { type: 'weaken', duration: 2 },
              ];
            }

            if (skill.effect && updatedEnemy.hp > 0) {
              let procChance = skill.effect.chance + (rank - 1) * 0.1;
              if (skill.id === 'fireball' && rank === 3) procChance = 1.0;
              if (skill.id === 'stunning_strike' && rank === 3) procChance = 1.0;

              if (Math.random() < procChance) {
                let dotDamage = skill.effect.dotDamage
                  ? skill.effect.dotDamage + (rank - 1)
                  : undefined;

                if (
                  skill.effect.type === 'burn' &&
                  treeRanks.keystone_archmage > 0
                ) {
                  dotDamage += 1;
                }
                if (
                  skill.effect.type === 'poison' &&
                  treeRanks.keystone_nightblade > 0
                ) {
                  dotDamage += 1;
                }

                const duration =
                  skill.id === 'stab' && rank === 3
                    ? 4
                    : skill.effect.duration;

                updatedEnemy.statuses = [
                  ...updatedEnemy.statuses.filter(
                    (st) => st.type !== skill.effect.type
                  ),
                  { ...skill.effect, duration, dotDamage },
                ];
                const effectNames = {
                  burn: 'Queimadura',
                  poison: 'Veneno',
                  bleed: 'Sangramento',
                  stun: 'Atordoamento',
                  weaken: 'Enfraquecimento',
                };
                turnLogs.push(
                  `⚡ ${updatedEnemy.name} sofreu [${
                    effectNames[skill.effect.type]
                  }]!`
                );
              }
            }
          }
        }

        get()._resolveAfterPlayerTurn(
          updatedPlayer,
          updatedEnemy,
          turnLogs,
          nextMinions
        );
      },

      useBattleItem: (itemId) => {
        const { player, battle } = get();
        if (!player || !battle) return;
        const count = player.inventory[itemId] || 0;
        if (count <= 0) return;

        const item = ITEMS_CATALOG[itemId];
        const eff = computeEffectiveStats(player);

        if (item.type === 'escape') {
          if (battle.enemy.isBoss) {
            set({
              battle: {
                ...battle,
                logs: [
                  ...battle.logs,
                  `❌ Não é possível usar ${item.name} contra ${battle.enemy.name}!`,
                ],
              },
            });
            return;
          }
          const updatedPlayer = {
            ...player,
            shield: 0,
            buffs: [],
            inventory: { ...player.inventory, [itemId]: count - 1 },
          };
          get()._finishEscape(
            updatedPlayer,
            `💨 Você abriu a ${item.name} e escapou ileso da batalha!`
          );
          return;
        }

        let updatedPlayer = {
          ...player,
          buffs: [...(player.buffs || [])],
          inventory: { ...player.inventory, [itemId]: count - 1 },
        };
        let logMsg = '';

        const potionMult = getAttunedRelicObjects(player).reduce(
          (m, r) => (r.potionHealMult ? m * r.potionHealMult : m),
          1
        );

        if (item.type === 'heal_hp') {
          const healVal = Math.round(item.value * potionMult);
          const nextHp = Math.min(eff.maxHp, player.hp + healVal);
          logMsg = `🧪 Você bebeu ${item.name} (+${nextHp - player.hp} HP).`;
          updatedPlayer.hp = nextHp;
        } else if (item.type === 'heal_mp') {
          const nextMp = Math.min(eff.maxMp, player.mp + item.value);
          logMsg = `🧪 Você bebeu ${item.name} (+${nextMp - player.mp} MP).`;
          updatedPlayer.mp = nextMp;
        } else if (item.type === 'battle_buff' && item.buffEffect) {
          const { shield = 0, atkBonus = 0, duration = 3 } = item.buffEffect;
          if (shield > 0) {
            updatedPlayer.shield = (updatedPlayer.shield || 0) + shield;
            if (!updatedPlayer.buffs.some((b) => b.type === 'shield')) {
              updatedPlayer.buffs.push({
                type: 'shield',
                duration,
                defBonus: 1,
              });
            }
          }
          if (atkBonus > 0) {
            updatedPlayer.buffs = [
              ...updatedPlayer.buffs.filter((b) => b.type !== 'atk_buff'),
              { type: 'atk_buff', duration, atkBonus },
            ];
          }
          logMsg = `🧪 ${item.name}: ${
            shield > 0 ? `+${shield} Escudo e ` : ''
          }+${atkBonus} ATK por ${duration} turnos!`;
        }

        get()._resolveAfterPlayerTurn(
          updatedPlayer,
          battle.enemy,
          [logMsg],
          battle.minions || 0
        );
      },

      attemptFlee: () => {
        const { player, battle } = get();
        if (!player || !battle) return;
        if (battle.enemy.isBoss) {
          set({
            battle: {
              ...battle,
              logs: [
                ...battle.logs,
                `❌ Não há fuga possível diante de ${battle.enemy.name}!`,
              ],
            },
          });
          return;
        }

        const eff = computeEffectiveStats(player);
        const relicFleeBonus = getAttunedRelicObjects(player).reduce(
          (sum, r) => sum + (r.fleeBonus || 0),
          0
        );
        const fleeChance = Math.min(
          0.92,
          0.45 + eff.dex * 0.04 + relicFleeBonus
        );
        if (Math.random() < fleeChance) {
          get()._finishEscape(
            { ...player, shield: 0, buffs: [] },
            `🏃 Você conseguiu despistar ${battle.enemy.name} e recuar!`
          );
        } else {
          get()._resolveAfterPlayerTurn(
            player,
            battle.enemy,
            [
              `⚠️ Tentativa de fuga falhou! ${battle.enemy.name} bloqueou sua saída!`,
            ],
            battle.minions || 0
          );
        }
      },

      _finishEscape: (updatedPlayer, message) => {
        const state = get();
        const {
          pendingSceneId,
          currentSceneId,
          flags,
          dungeonRun,
          deckDrawsLeft,
          lastDeckCard,
        } = state;
        const targetId = pendingSceneId || currentSceneId;
        const targetScene = buildScene(targetId, {
          player: updatedPlayer,
          flags,
          dungeonRun,
          deckDrawsLeft,
          lastDeckCard,
        });

        set({
          player: updatedPlayer,
          phase: 'story',
          battle: null,
          currentSceneId: targetId,
          currentScene: targetScene,
          pendingSceneId: null,
          lastOutcome: { type: 'warning', text: message },
        });
      },

      _resolveAfterPlayerTurn: (
        updatedPlayer,
        updatedEnemy,
        newLogs,
        activeMinions = 0
      ) => {
        const state = get();
        const { battle, journal, statsSummary, legacy } = state;

        if (updatedEnemy.hp <= 0) {
          get()._handleBattleVictory(updatedPlayer, updatedEnemy, newLogs);
          return;
        }

        const eff = computeEffectiveStats(updatedPlayer);
        const treeRanks = updatedPlayer.treeRanks || {};
        const activeRelics = getAttunedRelicObjects(updatedPlayer);

        // 2. Ataque Automático dos Esqueletos do Necromante
        if (activeMinions > 0 && updatedEnemy.hp > 0) {
          const { minDmg, maxDmg } = getSummonStats(updatedPlayer);
          const rolls = [];
          let totalMinionDmg = 0;

          for (let i = 0; i < activeMinions; i++) {
            const roll =
              Math.floor(Math.random() * (maxDmg - minDmg + 1)) + minDmg;
            rolls.push(roll);
            totalMinionDmg += roll;
          }

          updatedEnemy.hp = Math.max(0, updatedEnemy.hp - totalMinionDmg);
          newLogs.push(
            `🦴 Legião de Esqueletos (${activeMinions}x) atacou causando ${totalMinionDmg} de dano (${rolls.join(' + ')})!`
          );

          if (treeRanks.keystone_lord_of_dead > 0) {
            const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + 1);
            const healed = nextHp - updatedPlayer.hp;
            updatedPlayer.hp = nextHp;
            if (healed > 0) {
              newLogs.push(
                `🩸 Senhor dos Mortos drenou +${healed} HP para você.`
              );
            }
          }

          if (updatedEnemy.hp <= 0) {
            get()._handleBattleVictory(updatedPlayer, updatedEnemy, newLogs);
            return;
          }
        }

        // 3. Processar DoTs no inimigo
        let enemyStatuses = [...(updatedEnemy.statuses || [])];
        let isStunned = false;
        let isWeakened = false;

        enemyStatuses = enemyStatuses
          .map((st) => {
            if (
              st.type === 'burn' ||
              st.type === 'poison' ||
              st.type === 'bleed'
            ) {
              const dot = st.dotDamage || 2;
              updatedEnemy.hp = Math.max(0, updatedEnemy.hp - dot);
              const label =
                st.type === 'burn'
                  ? '🔥 Queimadura'
                  : st.type === 'bleed'
                  ? '🩸 Sangramento'
                  : '☠️ Veneno';
              newLogs.push(
                `${label} causou ${dot} de dano em ${updatedEnemy.name}.`
              );
            }
            if (st.type === 'stun') isStunned = true;
            if (st.type === 'weaken') isWeakened = true;
            return { ...st, duration: st.duration - 1 };
          })
          .filter((st) => st.duration > 0);

        updatedEnemy.statuses = enemyStatuses;

        if (updatedEnemy.hp <= 0) {
          get()._handleBattleVictory(updatedPlayer, updatedEnemy, newLogs);
          return;
        }

        // 4. Turno do Inimigo
        if (isStunned) {
          newLogs.push(
            `💫 ${updatedEnemy.name} está atordoado e perdeu o turno!`
          );
        } else {
          const relicDodge = activeRelics.reduce(
            (sum, r) => sum + (r.dodgeBonus || 0),
            0
          );
          const dodgeChance =
            (updatedPlayer.classInfo.id === 'rogue' ? 0.15 : 0.04) + relicDodge;

          if (Math.random() < dodgeChance) {
            newLogs.push(
              `💨 Você esquivou agilmente do ataque de ${updatedEnemy.name}!`
            );
          } else {
            const usesSpecial =
              updatedEnemy.specialMove &&
              Math.random() < updatedEnemy.specialMove.chance;
            const moveMult = usesSpecial
              ? updatedEnemy.specialMove.multiplier
              : 1.0;

            let rawEnemyDmg =
              updatedEnemy.atk * moveMult * (0.9 + Math.random() * 0.2);
            if (isWeakened) rawEnemyDmg *= 0.7;
            if (updatedPlayer.classInfo.id === 'warrior') rawEnemyDmg *= 0.85;

            let dmgToPlayer = Math.max(
              1,
              Math.round(rawEnemyDmg - eff.def * 0.45)
            );

            if (updatedPlayer.shield > 0) {
              const absorbed = Math.min(updatedPlayer.shield, dmgToPlayer);
              updatedPlayer.shield -= absorbed;
              dmgToPlayer -= absorbed;
              newLogs.push(`🛡️ Seu escudo absorveu ${absorbed} de dano.`);
            }

            updatedPlayer.hp = Math.max(0, updatedPlayer.hp - dmgToPlayer);
            newLogs.push(
              usesSpecial
                ? `👹 ${updatedEnemy.name} usou [${updatedEnemy.specialMove.name}] causando ${dmgToPlayer} de dano!`
                : `⚔️ ${updatedEnemy.name} atacou causando ${dmgToPlayer} de dano.`
            );
          }
        }

        // Checar Game Over & Registrar no Salão das Lendas!
        if (updatedPlayer.hp <= 0) {
          const legacyRes = buildUpdatedLegacyAfterRun({
            legacy,
            player: updatedPlayer,
            statsSummary,
            status: 'fallen',
            causeText: `Tombou diante de ${updatedEnemy.name}`,
            alreadyClaimedPoints: updatedPlayer.legacyClaimedPoints || 0,
          });

          updatedPlayer.legacyClaimedPoints =
            (updatedPlayer.legacyClaimedPoints || 0) + legacyRes.earnedNow;

          set({
            player: updatedPlayer,
            legacy: legacyRes.nextLegacy,
            phase: 'gameover',
            journal: [
              ...journal,
              {
                id: Date.now(),
                title: 'Queda em Batalha',
                text: `Sua jornada chegou a um fim trágico diante de ${updatedEnemy.name}.`,
              },
            ],
            battle: {
              ...battle,
              enemy: updatedEnemy,
              minions: activeMinions,
              logs: [...battle.logs, ...newLogs, `💀 Você tombou em combate...`],
            },
          });
          return;
        }

        // Anel de Regeneração
        const regenHpPerTurn = activeRelics.reduce(
          (sum, r) => sum + (r.turnRegenHp || 0),
          0
        );
        if (regenHpPerTurn > 0) {
          const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + regenHpPerTurn);
          if (nextHp > updatedPlayer.hp) {
            newLogs.push(
              `💚 Anel de Regeneração restaurou +${nextHp - updatedPlayer.hp} HP.`
            );
            updatedPlayer.hp = nextHp;
          }
        }

        // Passiva do Arcanista/Necromante: Fluxo Astral (+2 MP por turno na escala compacta)
        if (updatedPlayer.classInfo.id === 'mage') {
          const nextMp = Math.min(eff.maxMp, updatedPlayer.mp + 2);
          if (nextMp > updatedPlayer.mp) {
            updatedPlayer.mp = nextMp;
            newLogs.push(`🔮 Fluxo Astral regenerou +2 de Mana.`);
          }
        }

        updatedPlayer.buffs = (updatedPlayer.buffs || [])
          .map((bf) => ({ ...bf, duration: bf.duration - 1 }))
          .filter((bf) => bf.duration > 0);
        if (!updatedPlayer.buffs.some((bf) => bf.type === 'shield')) {
          updatedPlayer.shield = 0;
        }

        set({
          player: updatedPlayer,
          battle: {
            ...battle,
            enemy: updatedEnemy,
            minions: activeMinions,
            turnCount: battle.turnCount + 1,
            logs: [...battle.logs, ...newLogs].slice(-18),
          },
        });
      },

      _handleBattleVictory: (updatedPlayer, defeatedEnemy) => {
        const state = get();
        const {
          pendingSceneId,
          currentSceneId,
          currentScene,
          flags,
          dungeonRun,
          deckDrawsLeft,
          lastDeckCard,
          journal,
          statsSummary,
          legacy,
        } = state;

        const legacyBonuses = getLegacyStartingBonuses(legacy);
        const maxRelics = legacyBonuses.maxRelics;
        const gainedXp = Math.round(
          defeatedEnemy.xp * legacyBonuses.xpMultiplier
        );

        let updatedFlags = { ...flags };
        updatedPlayer.shield = 0;
        updatedPlayer.buffs = [];
        updatedPlayer.xp += gainedXp;
        updatedPlayer.gold += defeatedEnemy.gold;

        const eff = computeEffectiveStats(updatedPlayer);
        const victoryNotes = [
          `Vitória contra ${defeatedEnemy.name} (ND ${defeatedEnemy.ndLabel || '1'})! +${gainedXp} XP, +${defeatedEnemy.gold} Ouro`,
        ];

        if (updatedFlags.comet_active) {
          updatedFlags.comet_active = false;
          updatedPlayer.xp += updatedPlayer.xpToNext;
          victoryNotes.push(`☄️ Profecia d'O Cometa cumprida: +1 Nível extra!`);
        }

        if (defeatedEnemy.isBoss && updatedPlayer.curses?.length > 0) {
          updatedPlayer.curses = [];
          victoryNotes.push(`✨ Maldição dissipada pelo triunfo!`);
        }

        let healPct = updatedPlayer.classInfo.id === 'paladin' ? 0.15 : 0;
        getBlessingObjects(updatedPlayer).forEach((bl) => {
          if (bl.victoryHealPct) healPct += bl.victoryHealPct;
        });
        if (healPct > 0) {
          const heal = Math.max(1, Math.round(eff.maxHp * healPct));
          updatedPlayer.hp = Math.min(eff.maxHp, updatedPlayer.hp + heal);
          victoryNotes.push(`Cura pós-batalha: +${heal} HP`);
        }

        // Drops de Poções
        if (defeatedEnemy.isBoss || Math.random() < 0.36) {
          const dropPool =
            (defeatedEnemy.ndValue || 0) >= 3 || defeatedEnemy.isBoss
              ? [
                  'greater_healing_potion',
                  'potion_heroism',
                  'potion_giant_strength',
                  'mana_elixir',
                ]
              : [
                  'health_potion',
                  'mana_elixir',
                  'smoke_bomb',
                  'greater_healing_potion',
                ];
          const dropped = dropPool[Math.floor(Math.random() * dropPool.length)];
          updatedPlayer.inventory = {
            ...updatedPlayer.inventory,
            [dropped]: (updatedPlayer.inventory[dropped] || 0) + 1,
          };
          victoryNotes.push(`Saque: +1 ${ITEMS_CATALOG[dropped].name}!`);
        }

        if (defeatedEnemy.isBoss && Math.random() < 0.65) {
          const relRes = grantRelicToPlayer(updatedPlayer, maxRelics);
          updatedPlayer = relRes.updatedPlayer;
          victoryNotes.push(`Relíquia saqueada: ${relRes.relic.name}!`);
        }

        const ndVal = defeatedEnemy.ndValue || 0.25;

        // Drop de Armadura
        const armorDropChance = defeatedEnemy.isBoss
          ? 0.5
          : ndVal >= 4
          ? 0.18
          : ndVal >= 1
          ? 0.12
          : 0.07;
        if (Math.random() < armorDropChance) {
          const aRes = grantArmorToInventory(updatedPlayer, {
            ndValue: ndVal,
            isBoss: Boolean(defeatedEnemy.isBoss),
          });
          updatedPlayer = aRes.updatedPlayer;
          victoryNotes.push(formatArmorDropNote(aRes, '🛡️ Drop de Armadura'));
        }

        // Drop de Arma
        const weaponDropChance = defeatedEnemy.isBoss
          ? 0.45
          : ndVal >= 4
          ? 0.15
          : ndVal >= 1
          ? 0.1
          : 0.05;
        if (Math.random() < weaponDropChance) {
          const wRes = grantWeaponToInventory(updatedPlayer, {
            ndValue: ndVal,
            isBoss: Boolean(defeatedEnemy.isBoss),
          });
          updatedPlayer = wRes.updatedPlayer;
          victoryNotes.push(formatWeaponDropNote(wRes, '⚔️ Drop de Arma'));
        }

        // Processar Level Up
        const lvlCheck = processPendingLevelUps(updatedPlayer);
        const finalPlayer = lvlCheck.updatedPlayer;
        if (lvlCheck.levelsGained > 0) {
          victoryNotes.push(
            `🎉 Subiu para o Nível ${finalPlayer.level}! (+${lvlCheck.levelsGained} PH)`
          );
        }

        const nextStatsSummary = {
          ...statsSummary,
          battlesWon: statsSummary.battlesWon + 1,
        };

        // Consagrar Vitória sobre Malakor no Salão das Lendas!
        let nextLegacy = legacy;
        if (defeatedEnemy.id === 'malakor_eclipse') {
          finalPlayer.defeatedMalakor = true;
          const legacyRes = buildUpdatedLegacyAfterRun({
            legacy,
            player: finalPlayer,
            statsSummary: nextStatsSummary,
            status: 'victory',
            causeText: 'Derrotou Malakor e restaurou a Aurora de Eldoria!',
            alreadyClaimedPoints: finalPlayer.legacyClaimedPoints || 0,
          });
          nextLegacy = legacyRes.nextLegacy;
          finalPlayer.legacyClaimedPoints =
            (finalPlayer.legacyClaimedPoints || 0) + legacyRes.earnedNow;
          finalPlayer.countedVictoryInLegacy = true;
          if (legacyRes.earnedNow > 0) {
            victoryNotes.push(
              `🏛️ +${legacyRes.earnedNow} Selos de Legado conquistados!`
            );
          }
        }

        const targetSceneId = pendingSceneId || currentSceneId;
        const nextSceneObj = pendingSceneId
          ? buildScene(targetSceneId, {
              player: finalPlayer,
              flags: updatedFlags,
              dungeonRun,
              deckDrawsLeft,
              lastDeckCard,
            })
          : currentScene ||
            buildScene(targetSceneId, {
              player: finalPlayer,
              flags: updatedFlags,
              dungeonRun,
              deckDrawsLeft,
              lastDeckCard,
            });

        const updatedJournal = [
          ...journal,
          {
            id: Date.now(),
            title: defeatedEnemy.isBoss ? 'Triunfo Lendário' : 'Batalha Vencida',
            text: `Você derrotou ${defeatedEnemy.name} (${defeatedEnemy.creatureType || 'Inimigo'}) e conquistou ${gainedXp} XP e ${defeatedEnemy.gold} Ouro.`,
          },
        ];

        set({
          player: finalPlayer,
          legacy: nextLegacy,
          flags: updatedFlags,
          battle: null,
          currentSceneId: targetSceneId,
          currentScene: nextSceneObj,
          pendingSceneId: null,
          journal: updatedJournal,
          statsSummary: nextStatsSummary,
          lastOutcome: {
            type: 'success',
            text: victoryNotes.join(' • '),
          },
          phase: lvlCheck.levelsGained > 0 ? 'levelup' : 'story',
        });
      },

      // 4. Investir Ponto na Árvore de Habilidades
      investSkillTreeNode: (nodeId) => {
        const { player, phase } = get();
        if (!player || (player.skillPoints || 0) <= 0) return;

        const tree = CLASS_SKILL_TREES[player.classInfo.id];
        if (!tree) return;

        let targetNode = null;
        let targetBranch = null;
        for (const br of tree.branches) {
          const found = br.nodes.find((n) => n.id === nodeId);
          if (found) {
            targetNode = found;
            targetBranch = br;
            break;
          }
        }
        if (!targetNode || !targetBranch) return;

        const currentRank = getNodeRank(player, targetNode);
        if (currentRank >= targetNode.maxRank) return;

        const branchPointsSpent = targetBranch.nodes.reduce(
          (acc, n) => acc + getNodeRank(player, n),
          0
        );
        if (
          targetNode.reqBranchPoints &&
          branchPointsSpent < targetNode.reqBranchPoints
        ) {
          return;
        }
        if (targetNode.reqLevel && player.level < targetNode.reqLevel) {
          return;
        }
        if (targetNode.reqNodeId) {
          const reqNode = targetBranch.nodes.find(
            (n) => n.id === targetNode.reqNodeId
          );
          if (!reqNode || getNodeRank(player, reqNode) <= 0) return;
        }

        const nextRank = currentRank + 1;
        const newSkillLevels = { ...(player.skillLevels || {}) };
        const newSkills = [...player.skills];
        const newTreeRanks = { ...(player.treeRanks || {}) };
        const newBaseStats = { ...player.baseStats };
        const newWeaponsOwned = [...(player.weaponsOwned || [])];
        let feedback = '';

        if (targetNode.type === 'skill') {
          newSkillLevels[targetNode.skillId] = nextRank;
          if (!newSkills.includes(targetNode.skillId)) {
            newSkills.push(targetNode.skillId);
          }
          if (targetBranch.weaponId) {
            const hasBranchWeapon = newWeaponsOwned.some(
              (w) => w.id === targetBranch.weaponId
            );
            if (!hasBranchWeapon) {
              const wpnObj = STARTING_WEAPONS.find(
                (w) => w.id === targetBranch.weaponId
              );
              if (wpnObj) {
                newWeaponsOwned.push(wpnObj);
              }
            }
          }
          feedback =
            currentRank === 0
              ? `Habilidade desbloqueada: ${targetNode.name} (Nv. 1)!`
              : `${targetNode.name} aprimorada para o Nível ${nextRank}!`;
        } else {
          newTreeRanks[targetNode.id] = nextRank;
          if (targetNode.statBonusPerRank) {
            Object.entries(targetNode.statBonusPerRank).forEach(
              ([stat, bonus]) => {
                newBaseStats[stat] = (newBaseStats[stat] || 0) + bonus;
              }
            );
          }
          feedback =
            targetNode.type === 'keystone'
              ? `Talento Mestre desbloqueado: ${targetNode.name}!`
              : `Talento aprimorado: ${targetNode.name} (${nextRank}/${targetNode.maxRank})!`;
        }

        const remainingPoints = (player.skillPoints || 0) - 1;
        const updatedPlayer = {
          ...player,
          skills: newSkills,
          skillLevels: newSkillLevels,
          treeRanks: newTreeRanks,
          baseStats: newBaseStats,
          weaponsOwned: newWeaponsOwned,
          skillPoints: remainingPoints,
        };

        const eff = computeEffectiveStats(updatedPlayer);
        if (targetNode.statBonusPerRank?.maxHp) {
          updatedPlayer.hp = Math.min(
            eff.maxHp,
            updatedPlayer.hp + targetNode.statBonusPerRank.maxHp
          );
        }
        if (targetNode.statBonusPerRank?.maxMp) {
          updatedPlayer.mp = Math.min(
            eff.maxMp,
            updatedPlayer.mp + targetNode.statBonusPerRank.maxMp
          );
        }

        set({
          player: updatedPlayer,
          phase:
            phase === 'levelup' && remainingPoints <= 0 ? 'story' : phase,
          lastOutcome: {
            type: 'success',
            text: `🌳 Árvore de Habilidades: ${feedback}`,
          },
        });
      },

      closeLevelUpModal: () => {
        if (get().phase === 'levelup') {
          set({ phase: 'story' });
        }
      },

      openSkillTreeModal: () => {
        const currentPhase = get().phase;
        if (['story', 'inventory', 'shop', 'legacy'].includes(currentPhase)) {
          set({ phase: 'levelup' });
        }
      },

      openInventoryModal: () => {
        const currentPhase = get().phase;
        if (['story', 'levelup', 'shop', 'legacy'].includes(currentPhase)) {
          set({ phase: 'inventory' });
        }
      },

      closeInventoryModal: () => {
        if (get().phase === 'inventory') {
          set({ phase: 'story' });
        }
      },

      openShopModal: () => {
        const currentPhase = get().phase;
        if (['story', 'inventory', 'levelup', 'legacy'].includes(currentPhase)) {
          set({ phase: 'shop' });
        }
      },

      closeShopModal: () => {
        if (get().phase === 'shop') {
          set({ phase: 'story' });
        }
      },

      openLegacyModal: () => {
        const currentPhase = get().phase;
        if (
          ['story', 'inventory', 'shop', 'levelup'].includes(currentPhase)
        ) {
          set({ phase: 'legacy' });
        }
      },

      closeLegacyModal: () => {
        if (get().phase === 'legacy') {
          set({ phase: 'story' });
        }
      },

      // Encerra a run atual preservando o Legado & registrando no Salão das Lendas se o herói já progrediu!
      resetGame: () => {
        const { player, statsSummary, legacy, phase } = get();
        let nextLegacy = legacy || { ...DEFAULT_LEGACY_STATE };

        if (player && phase !== 'gameover') {
          const legacyRes = buildUpdatedLegacyAfterRun({
            legacy: nextLegacy,
            player,
            statsSummary,
            status: player.defeatedMalakor ? 'victory' : 'retired',
            causeText: player.defeatedMalakor
              ? 'Aposentou-se como Campeão da Aurora'
              : 'Encerrou a jornada nas terras de Eldoria',
            alreadyClaimedPoints: player.legacyClaimedPoints || 0,
          });
          nextLegacy = legacyRes.nextLegacy;
        }

        set({
          phase: 'creation',
          player: null,
          flags: {},
          currentSceneId: 'intro_awakening',
          currentScene: null,
          pendingSceneId: null,
          dungeonRun: null,
          deckDrawsLeft: 3,
          lastDeckCard: null,
          lastOutcome: null,
          journal: [],
          battle: null,
          statsSummary: { battlesWon: 0, choicesMade: 0 },
          legacy: nextLegacy,
        });
      },
    }),
    {
      name: 'cronicas-eldoria-save-v3',
    }
  )
);
