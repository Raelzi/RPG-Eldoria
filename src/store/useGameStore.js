import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CLASSES,
  STARTING_WEAPONS,
  SKILLS,
  ITEMS_CATALOG,
} from '../data/characterData';
import { CLASS_SKILL_TREES } from '../data/skillTreeData';
import { spawnEnemy } from '../data/enemiesData';
import {
  REGIONS,
  buildScene,
  pickRandomRareWeapon,
} from '../engine/storyGenerator';

function computeEffectiveStats(player) {
  if (!player) return null;
  const b = player.weapon?.bonuses || {
    str: 0,
    int: 0,
    dex: 0,
    def: 0,
    maxHp: 0,
    maxMp: 0,
    critChance: 0,
  };
  const shieldBuff = player.buffs?.find((bf) => bf.type === 'shield');
  const defBonus = shieldBuff ? shieldBuff.defBonus : 0;
  const atkBuff = player.buffs?.find((bf) => bf.type === 'atk_buff');
  const atkBonus = atkBuff ? atkBuff.atkBonus : 0;

  return {
    maxHp: player.baseStats.maxHp + (b.maxHp || 0),
    maxMp: player.baseStats.maxMp + (b.maxMp || 0),
    str: player.baseStats.str + (b.str || 0) + atkBonus,
    int: player.baseStats.int + (b.int || 0),
    dex: player.baseStats.dex + (b.dex || 0),
    def: player.baseStats.def + (b.def || 0) + defBonus,
    critChance: player.baseStats.critChance + (b.critChance || 0),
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
  if (skill.id === 'summon_skeleton' && rank >= 2) return 10;
  if (skill.id === 'circular_slash' && rank >= 2) return 12;
  return skill.cost;
}

export function getSummonStats(player) {
  const rank = getSkillRank(player, 'summon_skeleton') || 1;
  const boneMasteryRank = player?.treeRanks?.passive_bone_mastery || 0;

  const maxMinions = rank >= 3 ? 4 : 3;
  const baseMin = rank >= 3 ? 3 : rank >= 2 ? 2 : 1;
  const baseMax = rank >= 3 ? 5 : rank >= 2 ? 4 : 3;

  return {
    maxMinions,
    minDmg: baseMin + boneMasteryRank,
    maxDmg: baseMax + boneMasteryRank,
  };
}

function applyStartOfBattleEffects(player, baseLogs) {
  const updatedPlayer = { ...player, shield: 0, buffs: [] };
  let initialMinions = 0;
  const logs = [...baseLogs];
  const ranks = player.treeRanks || {};

  if (ranks.keystone_fortress > 0) {
    updatedPlayer.shield += 18;
    updatedPlayer.buffs.push({ type: 'shield', duration: 3, defBonus: 4 });
    logs.push('🛡️ Fortaleza Inabalável: você iniciou o combate com +18 de Escudo!');
  }

  if (ranks.keystone_dawn_aegis > 0) {
    updatedPlayer.shield += 16;
    updatedPlayer.buffs.push({ type: 'shield', duration: 3, defBonus: 4 });
    logs.push('✨ Égide da Aurora: você iniciou o combate com +16 de Escudo Sagrado!');
  }

  if (ranks.keystone_lord_of_dead > 0 && player.weapon?.id === 'necro_grimoire') {
    initialMinions = 1;
    logs.push('💀 Senhor dos Mortos: 1 Esqueleto ergueu-se ao seu lado sem custo de turno!');
  }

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

    updated.baseStats = {
      ...updated.baseStats,
      maxHp: updated.baseStats.maxHp + 14,
      maxMp: updated.baseStats.maxMp + 8,
      str: updated.baseStats.str + 1,
      int: updated.baseStats.int + 1,
      dex: updated.baseStats.dex + 1,
      def: updated.baseStats.def + 1,
    };
  }

  if (levelsGained > 0) {
    const eff = computeEffectiveStats(updated);
    updated.hp = eff.maxHp;
    updated.mp = eff.maxMp;
  }

  return { updatedPlayer: updated, levelsGained };
}

export const useGameStore = create(
  persist(
    (set, get) => ({
      phase: 'creation', // 'creation' | 'story' | 'battle' | 'levelup' | 'gameover'
      player: null,
      flags: {},
      currentSceneId: 'intro_awakening',
      currentScene: null,
      pendingSceneId: null,
      lastOutcome: null,
      journal: [],
      battle: null,
      statsSummary: {
        battlesWon: 0,
        choicesMade: 0,
      },

      // Computed helper
      getEffectiveStats: () => computeEffectiveStats(get().player),

      // 1. Criação de Personagem
      startNewAdventure: ({ name, classId, weaponId, skillIds }) => {
        const classInfo = CLASSES.find((c) => c.id === classId) || CLASSES[0];
        const weapon =
          STARTING_WEAPONS.find((w) => w.id === weaponId) || STARTING_WEAPONS[0];

        const chosenSkills =
          skillIds.length > 0 ? skillIds : classInfo.recommendedSkills;
        const skillLevels = {};
        chosenSkills.forEach((id) => {
          skillLevels[id] = 1;
        });

        const baseStats = { ...classInfo.baseStats };
        const maxHp = baseStats.maxHp + (weapon.bonuses.maxHp || 0);
        const maxMp = baseStats.maxMp + (weapon.bonuses.maxMp || 0);

        const newPlayer = {
          name: name?.trim() || 'Viajante Sem Nome',
          classInfo,
          weapon,
          weaponsOwned: [weapon],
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
          gold: 35,
          inventory: {
            health_potion: 2,
            mana_elixir: 1,
            smoke_bomb: 1,
          },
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

      // Trocar arma equipada fora de combate
      equipWeapon: (weaponId) => {
        const { player } = get();
        if (!player) return;
        const target = player.weaponsOwned.find((w) => w.id === weaponId);
        if (!target) return;

        const updatedPlayer = { ...player, weapon: target };
        const eff = computeEffectiveStats(updatedPlayer);
        updatedPlayer.hp = Math.min(updatedPlayer.hp, eff.maxHp);
        updatedPlayer.mp = Math.min(updatedPlayer.mp, eff.maxMp);

        set({
          player: updatedPlayer,
          lastOutcome: {
            type: 'success',
            text: `Arma equipada: ${target.name}.`,
          },
        });
      },

      // Usar item fora de batalha
      useItemOutOfBattle: (itemId) => {
        const { player } = get();
        if (!player) return;
        const count = player.inventory[itemId] || 0;
        if (count <= 0) return;

        const item = ITEMS_CATALOG[itemId];
        if (!item || item.type === 'escape') return;

        const eff = computeEffectiveStats(player);
        let newHp = player.hp;
        let newMp = player.mp;
        let feedback = '';

        if (item.type === 'heal_hp') {
          if (player.hp >= eff.maxHp) return;
          newHp = Math.min(eff.maxHp, player.hp + item.value);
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

      // 2. Escolher ação na história
      chooseStoryAction: (choice) => {
        const state = get();
        const { player, flags, journal, statsSummary, currentScene } = state;
        if (!player) return;

        const eff = computeEffectiveStats(player);
        let updatedPlayer = {
          ...player,
          baseStats: { ...player.baseStats },
          inventory: { ...player.inventory },
          weaponsOwned: [...player.weaponsOwned],
        };
        let updatedFlags = { ...flags };
        const outcomeNotes = [];
        let outcomeType = 'info';

        let conseq = choice.consequence || {};
        if (choice.statCheck) {
          const statVal = eff[choice.statCheck.stat] || 0;
          const statNames = { str: 'Força', int: 'Inteligência', dex: 'Destreza' };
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

        if (conseq.flag) {
          updatedFlags[conseq.flag] = true;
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
        if (conseq.gambleGold) {
          if (updatedPlayer.gold >= 20) {
            if (Math.random() < 0.55) {
              updatedPlayer.gold += 30;
              outcomeNotes.push(`Sorte grande nos dados! +30 Ouro!`);
              outcomeType = 'success';
            } else {
              updatedPlayer.gold -= 20;
              updatedPlayer.xp += 20;
              outcomeNotes.push(
                `Perdeu 20 Ouro nos dados, mas aprendeu o truque (+20 XP).`
              );
              outcomeType = 'warning';
            }
          } else {
            updatedPlayer.xp += 15;
            outcomeNotes.push(
              `Sem ouro suficiente para apostar; o mercador contou um rumor (+15 XP).`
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
              `Acampamento completo (-40 Ouro): Vida/Mana 100% e +1 Poção Vital!`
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
          const mainStat = updatedPlayer.weapon?.scalingStat || 'str';
          updatedPlayer.baseStats[mainStat] += conseq.permanentBestStat;
          outcomeNotes.push(
            `+${conseq.permanentBestStat} ${mainStat.toUpperCase()} permanente!`
          );
          outcomeType = 'success';
        }
        if (
          conseq.grantRareWeapon ||
          (conseq.chanceRareWeapon && Math.random() < conseq.chanceRareWeapon)
        ) {
          const rare = pickRandomRareWeapon(updatedPlayer.weapon.id);
          const alreadyHas = updatedPlayer.weaponsOwned.some(
            (w) => w.id === rare.id
          );
          if (!alreadyHas) {
            updatedPlayer.weaponsOwned.push(rare);
          }
          updatedPlayer.weapon = rare;
          outcomeNotes.push(`Arma Rara obtida e equipada: ${rare.name}!`);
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

        // Checar se dispara Chefe
        if (choice.forceBoss) {
          const boss = spawnEnemy('boss', updatedPlayer.level, choice.forceBoss);
          const startPrep = applyStartOfBattleEffects(
            updatedPlayer,
            [
              `⚔️ CONFRONTO DECISIVO: ${boss.name} bloqueia seu caminho!`,
              outcomeNotes.length > 0 ? outcomeNotes.join(' • ') : null,
            ].filter(Boolean)
          );

          set({
            player: startPrep.updatedPlayer,
            flags: updatedFlags,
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
          const enemy = spawnEnemy(regionInfo.enemyTier, updatedPlayer.level);
          const startPrep = applyStartOfBattleEffects(
            updatedPlayer,
            [
              `⚠️ Batalha Aleatória em ${regionInfo.name}! Um ${enemy.name} surgiu das sombras!`,
              outcomeNotes.length > 0
                ? `Evento anterior: ${outcomeNotes.join(' • ')}`
                : null,
            ].filter(Boolean)
          );

          set({
            player: startPrep.updatedPlayer,
            flags: updatedFlags,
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

        // Processar Level Up se atingiu o XP necessário
        const lvlCheck = processPendingLevelUps(updatedPlayer);
        updatedPlayer = lvlCheck.updatedPlayer;

        const nextSceneObj = buildScene(nextSceneId, {
          player: updatedPlayer,
          flags: updatedFlags,
        });

        set({
          player: updatedPlayer,
          flags: updatedFlags,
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

      // Disparar patrulha/batalha aleatória voluntária
      triggerQuickHunt: () => {
        const { player, currentScene } = get();
        if (!player) return;
        const regionId = currentScene?.region || 'crossroads';
        const regionInfo = REGIONS[regionId] || REGIONS.crossroads;
        const enemy = spawnEnemy(regionInfo.enemyTier, player.level);

        const startPrep = applyStartOfBattleEffects(player, [
          `🎯 Você patrulhou ${regionInfo.name} e encontrou ${enemy.name}!`,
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

      // 3. Sistema de Combate por Turnos
      performBasicAttack: () => {
        const state = get();
        const { player, battle } = state;
        if (!player || !battle) return;

        const eff = computeEffectiveStats(player);
        const ranks = player.treeRanks || {};
        const scalingStat = player.weapon?.scalingStat || 'str';
        const statPower = eff[scalingStat] || eff.str;

        const isCrit = Math.random() * 100 < eff.critChance;
        const critMult = player.classInfo.id === 'rogue' ? 1.75 : 1.4;

        const baseVariance = Math.random() * 3 - 1;
        let rawDmg = statPower * 0.55 + 3 + baseVariance;
        if (isCrit) rawDmg *= critMult;

        let finalDmg = Math.max(
          3,
          Math.round(rawDmg - battle.enemy.def * 0.4)
        );

        const turnLogs = [];

        // Talento Mestre Paladino: Veredito Solar (+4 dano radiante extra)
        if (ranks.keystone_sun_wrath > 0) {
          finalDmg += 4;
        }

        // Regeneração de Mana do ataque básico (+ bônus de Talentos Mestres)
        let mpRegen = 5;
        if (ranks.keystone_carnage > 0 && player.weapon?.id === 'two_handed_sword') {
          mpRegen += 3;
        }
        if (ranks.keystone_archmage > 0 && player.weapon?.id === 'runic_staff') {
          mpRegen += 4;
        }
        if (ranks.keystone_arrow_storm > 0 && player.weapon?.id === 'longbow') {
          mpRegen += 3;
        }

        const updatedPlayer = {
          ...player,
          mp: Math.min(eff.maxMp, player.mp + mpRegen),
        };

        // Talento Mestre Ladino: Execução Silenciosa (crítico cura +4 HP e +4 MP)
        if (isCrit && ranks.keystone_nightblade > 0) {
          updatedPlayer.hp = Math.min(eff.maxHp, updatedPlayer.hp + 4);
          updatedPlayer.mp = Math.min(eff.maxMp, updatedPlayer.mp + 4);
        }

        const updatedEnemy = {
          ...battle.enemy,
          hp: Math.max(0, battle.enemy.hp - finalDmg),
          statuses: [...(battle.enemy.statuses || [])],
        };

        turnLogs.push(
          `${isCrit ? '💥 CRÍTICO! ' : '🗡️ '}Você ${
            player.weapon.flavorVerb
          } causando ${finalDmg} de dano (+${mpRegen} MP).`
        );

        // Talento Mestre Guerreiro 2M: Avatar da Carnificina (aplica Sangramento)
        if (
          ranks.keystone_carnage > 0 &&
          player.weapon?.id === 'two_handed_sword' &&
          updatedEnemy.hp > 0
        ) {
          updatedEnemy.statuses = [
            ...updatedEnemy.statuses.filter((st) => st.type !== 'bleed'),
            { type: 'bleed', duration: 2, dotDamage: 5 },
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

        // A. Habilidade de Invocação (Necromante — Invocar Esqueleto)
        if (skill.type === 'summon') {
          const { maxMinions, minDmg, maxDmg } = getSummonStats(player);
          if (nextMinions >= maxMinions) return;

          nextMinions += 1;
          turnLogs.push(
            `💀 Você abriu o Grimório e invocou um Esqueleto! (Ativos: ${nextMinions}/${maxMinions} • ${minDmg}–${maxDmg} dano/turno cada)`
          );
        }
        // B. Habilidade de Drenar Alma (Necromante — Drenar Alma)
        else if (skill.type === 'drain') {
          const mult = rank === 3 ? 2.1 : rank === 2 ? 1.8 : 1.55;
          const perMinionBonus = rank === 3 ? 5 : rank === 2 ? 3 : 2;
          const drainHealRatio = rank === 3 ? 0.65 : rank === 2 ? 0.5 : 0.4;

          const variance = Math.random() * 3 - 1;
          const rawDmg =
            eff.int * 0.55 * mult +
            4 +
            nextMinions * perMinionBonus +
            variance;
          const finalDmg = Math.max(
            5,
            Math.round(rawDmg - updatedEnemy.def * 0.25)
          );

          updatedEnemy.hp = Math.max(0, updatedEnemy.hp - finalDmg);
          const healAmt = Math.max(3, Math.round(finalDmg * drainHealRatio));
          const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + healAmt);
          const actualHealed = nextHp - updatedPlayer.hp;
          updatedPlayer.hp = nextHp;

          turnLogs.push(
            `👻 Você usou ${skill.name} (Nv.${rank}) causando ${finalDmg} de dano necrótico e drenando +${actualHealed} HP!`
          );
        }
        // C. Habilidades de Cura Pura
        else if (skill.type === 'heal') {
          const healAmount = Math.round(
            eff.int * (0.9 + (rank - 1) * 0.25) + 16 + player.level * 4
          );
          const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + healAmount);
          turnLogs.push(
            `✨ Você conjurou ${skill.name} (Nv.${rank}) e restaurou +${
              nextHp - updatedPlayer.hp
            } HP!`
          );
          updatedPlayer.hp = nextHp;
        }
        // D. Habilidades de Buff / Escudo
        else if (skill.type === 'buff') {
          if (skill.effect?.type === 'atk_buff') {
            // Martelo Divino (Nv. 1 -> 3)
            const atkBonus = rank === 3 ? 16 : rank === 2 ? 12 : 8;
            const duration = rank === 3 ? 4 : 3;
            const heal = rank === 3 ? 28 : rank === 2 ? 18 : 10;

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
            // Escudos (Golpe de escudo, Lampejo, Escudo Divino)
            const shieldScale = rank === 3 ? 1.65 : rank === 2 ? 1.35 : 1.0;
            const shieldAmt = Math.round((14 + eff.def * 0.9) * shieldScale);
            const defBonus = (skill.effect.defBonus || 8) + (rank - 1) * 3;
            const duration =
              skill.id === 'flash_step' && rank === 3
                ? 3
                : skill.id === 'divine_shield' && rank === 3
                ? 4
                : skill.effect.duration;

            let smallHeal = 6;
            if (skill.id === 'divine_shield') {
              smallHeal = rank === 3 ? 20 : rank === 2 ? 12 : 6;
            } else if (skill.id === 'flash_step' && rank >= 2) {
              smallHeal = 10;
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

            // Efeito secundário de Golpe de escudo (stun + impacto no Nv.2+)
            if (skill.id === 'shield_strike') {
              if (rank >= 2) {
                const bashDmg = Math.max(3, Math.round(eff.def * 0.45 + rank * 2));
                updatedEnemy.hp = Math.max(0, updatedEnemy.hp - bashDmg);
                turnLogs.push(`💥 O impacto do escudo causou ${bashDmg} de dano!`);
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

            // Efeito secundário de Lampejo Nv.3 (choque arcano)
            if (skill.id === 'flash_step' && rank === 3 && updatedEnemy.hp > 0) {
              const zapDmg = Math.max(4, Math.round(eff.int * 0.5));
              updatedEnemy.hp = Math.max(0, updatedEnemy.hp - zapDmg);
              turnLogs.push(`⚡ O clarão arcano causou ${zapDmg} de dano em ${updatedEnemy.name}!`);
            }
          }
        }
        // E. Habilidades Ofensivas (Físicas, Ágeis, Mágicas e Multi-Hit)
        else {
          const scalingStat =
            skill.scaling || player.weapon?.scalingStat || 'str';
          const statPower = eff[scalingStat] || eff.str;
          const statVal = eff[skill.scaling] || eff.str;

          const bonusCritRank =
            (skill.bonusCrit || 0) + (skill.bonusCrit ? (rank - 1) * 10 : 0);
          const critChance = eff.critChance + bonusCritRank;
          const isCrit = Math.random() * 100 < critChance;
          const critMult = player.classInfo.id === 'rogue' ? 1.75 : 1.4;

          if (skill.isMultiHit) {
            // Tiro Triplo (Nv.1: 3x 50% | Nv.2: 3x 62% | Nv.3: 4x 65% | +1 flecha com Tempestade de Flechas)
            let hits = rank === 3 ? 4 : 3;
            if (treeRanks.keystone_arrow_storm > 0) hits += 1;
            const arrowMult = rank === 3 ? 0.65 : rank === 2 ? 0.62 : 0.5;

            let totalDmg = 0;
            const hitValues = [];

            for (let i = 0; i < hits; i++) {
              const variance = Math.random() * 2 - 1;
              let arrowDmg = statPower * 0.55 * arrowMult + 1.5 + variance;
              const arrowCrit = Math.random() * 100 < eff.critChance;
              if (arrowCrit) arrowDmg *= critMult;

              const defReduction = updatedEnemy.def * 0.15;
              const finalArrowDmg = Math.max(
                2,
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
            const skillVariance = Math.random() * 3 - 1;
            let rawDmg = statVal * 0.55 * scaledMult + 4 + skillVariance;
            if (isCrit) rawDmg *= critMult;

            let defFactor = skill.type === 'magic' ? 0.25 : 0.35;
            if (skill.id === 'sure_shot' && rank >= 2) {
              defFactor = rank === 3 ? 0.05 : 0.18;
            }

            const finalDmg = Math.max(
              4,
              Math.round(rawDmg - updatedEnemy.def * defFactor)
            );

            updatedEnemy.hp = Math.max(0, updatedEnemy.hp - finalDmg);
            turnLogs.push(
              `${isCrit ? '💥 CRÍTICO! ' : '🔥 '}Você usou ${
                skill.name
              } (Nv.${rank}) causando ${finalDmg} de dano!`
            );

            if (isCrit && treeRanks.keystone_nightblade > 0) {
              updatedPlayer.hp = Math.min(eff.maxHp, updatedPlayer.hp + 4);
              updatedPlayer.mp = Math.min(eff.maxMp, updatedPlayer.mp + 4);
            }

            // Luz Punitiva restaura Vida
            if (skill.id === 'punishing_light') {
              let lightHeal = rank === 3 ? 24 : rank === 2 ? 15 : 8;
              if (treeRanks.keystone_dawn_aegis > 0) lightHeal += 10;
              const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + lightHeal);
              turnLogs.push(
                `🌟 A luz sagrada restaurou +${nextHp - updatedPlayer.hp} HP!`
              );
              updatedPlayer.hp = nextHp;
            }

            // Corte Circular Nv.3 aplica Sangramento
            if (
              skill.id === 'circular_slash' &&
              rank >= 3 &&
              updatedEnemy.hp > 0
            ) {
              updatedEnemy.statuses = [
                ...updatedEnemy.statuses.filter((st) => st.type !== 'bleed'),
                { type: 'bleed', duration: 2, dotDamage: 6 },
              ];
              turnLogs.push(
                `🩸 ${updatedEnemy.name} sofreu [Sangramento]!`
              );
            }

            // Golpe Atordoante Nv.3 também aplica Enfraquecimento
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

            // Efeitos de status padrão da skill (escalando com Nível da Habilidade)
            if (skill.effect && updatedEnemy.hp > 0) {
              let procChance = skill.effect.chance + (rank - 1) * 0.1;
              if (skill.id === 'fireball' && rank === 3) procChance = 1.0;
              if (skill.id === 'stunning_strike' && rank === 3) procChance = 1.0;

              if (Math.random() < procChance) {
                let dotDamage = skill.effect.dotDamage
                  ? skill.effect.dotDamage + (rank - 1) * 4
                  : undefined;

                if (
                  skill.effect.type === 'burn' &&
                  treeRanks.keystone_archmage > 0
                ) {
                  dotDamage += 5;
                }
                if (
                  skill.effect.type === 'poison' &&
                  treeRanks.keystone_nightblade > 0
                ) {
                  dotDamage += 5;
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
                  `❌ Não é possível usar ${item.name} contra um Chefe!`,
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
            `💨 Você lançou ${item.name} e escapou ileso da batalha!`
          );
          return;
        }

        let updatedPlayer = {
          ...player,
          inventory: { ...player.inventory, [itemId]: count - 1 },
        };
        let logMsg = '';

        if (item.type === 'heal_hp') {
          const nextHp = Math.min(eff.maxHp, player.hp + item.value);
          logMsg = `🧪 Você bebeu ${item.name} (+${nextHp - player.hp} HP).`;
          updatedPlayer.hp = nextHp;
        } else if (item.type === 'heal_mp') {
          const nextMp = Math.min(eff.maxMp, player.mp + item.value);
          logMsg = `🧪 Você bebeu ${item.name} (+${nextMp - player.mp} MP).`;
          updatedPlayer.mp = nextMp;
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
                `❌ As portas do Salão do Trono estão seladas! Não há fuga contra ${battle.enemy.name}!`,
              ],
            },
          });
          return;
        }

        const eff = computeEffectiveStats(player);
        const fleeChance = Math.min(0.85, 0.45 + eff.dex * 0.02);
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
        const { pendingSceneId, currentSceneId, flags } = get();
        const targetId = pendingSceneId || currentSceneId;
        const targetScene = buildScene(targetId, {
          player: updatedPlayer,
          flags,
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
        const { battle, journal } = state;

        // 1. Checar se o inimigo já caiu pelo golpe do jogador
        if (updatedEnemy.hp <= 0) {
          get()._handleBattleVictory(updatedPlayer, updatedEnemy, newLogs);
          return;
        }

        const eff = computeEffectiveStats(updatedPlayer);
        const treeRanks = updatedPlayer.treeRanks || {};

        // 2. Ataque Automático dos Lacaios Invocados (Esqueletos do Necromante: 1–3 dano/turno cada no Nv.1)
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

          // Talento Mestre Senhor dos Mortos: cada golpe de esqueleto cura +1 HP
          if (treeRanks.keystone_lord_of_dead > 0) {
            const nextHp = Math.min(eff.maxHp, updatedPlayer.hp + activeMinions);
            const healed = nextHp - updatedPlayer.hp;
            updatedPlayer.hp = nextHp;
            if (healed > 0) {
              newLogs.push(`🩸 Senhor dos Mortos drenou +${healed} HP para você.`);
            }
          }

          if (updatedEnemy.hp <= 0) {
            get()._handleBattleVictory(updatedPlayer, updatedEnemy, newLogs);
            return;
          }
        }

        // 3. Processar DoTs (Queimadura / Veneno / Sangramento) no inimigo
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
              const dot = st.dotDamage || 8;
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
          const dodgeChance =
            updatedPlayer.classInfo.id === 'rogue' ? 0.15 : 0.04;
          if (Math.random() < dodgeChance) {
            newLogs.push(
              `💨 Você esquivou agilmente do golpe de ${updatedEnemy.name}!`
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
              3,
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

        // Checar Game Over
        if (updatedPlayer.hp <= 0) {
          set({
            player: updatedPlayer,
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

        // Passiva do Arcanista/Necromante: Fluxo Astral (+8 MP por turno)
        if (updatedPlayer.classInfo.id === 'mage') {
          const nextMp = Math.min(eff.maxMp, updatedPlayer.mp + 8);
          if (nextMp > updatedPlayer.mp) {
            updatedPlayer.mp = nextMp;
            newLogs.push(`🔮 Fluxo Astral regenerou +8 de Mana.`);
          }
        }

        // Reduzir duração de buffs do jogador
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
        const {
          pendingSceneId,
          currentSceneId,
          currentScene,
          flags,
          journal,
          statsSummary,
        } = get();

        updatedPlayer.shield = 0;
        updatedPlayer.buffs = [];
        updatedPlayer.xp += defeatedEnemy.xp;
        updatedPlayer.gold += defeatedEnemy.gold;

        const eff = computeEffectiveStats(updatedPlayer);
        const victoryNotes = [
          `Vitória contra ${defeatedEnemy.name}! +${defeatedEnemy.xp} XP, +${defeatedEnemy.gold} Ouro`,
        ];

        // Passiva do Guardião Solar
        if (updatedPlayer.classInfo.id === 'paladin') {
          const heal = Math.round(eff.maxHp * 0.15);
          updatedPlayer.hp = Math.min(eff.maxHp, updatedPlayer.hp + heal);
          victoryNotes.push(`Graça da Aurora: +${heal} HP`);
        }

        // Chance de saque de item
        if (defeatedEnemy.isBoss || Math.random() < 0.35) {
          const dropPool = ['health_potion', 'mana_elixir', 'smoke_bomb'];
          const dropped = dropPool[Math.floor(Math.random() * dropPool.length)];
          updatedPlayer.inventory = {
            ...updatedPlayer.inventory,
            [dropped]: (updatedPlayer.inventory[dropped] || 0) + 1,
          };
          victoryNotes.push(`Saque: +1 ${ITEMS_CATALOG[dropped].name}!`);
        }

        // Processar Level Up (concede +1 Ponto de Habilidade por nível ganho!)
        const lvlCheck = processPendingLevelUps(updatedPlayer);
        const finalPlayer = lvlCheck.updatedPlayer;
        if (lvlCheck.levelsGained > 0) {
          victoryNotes.push(
            `🎉 Subiu para o Nível ${finalPlayer.level}! (+${lvlCheck.levelsGained} Ponto de Habilidade)`
          );
        }

        const targetSceneId = pendingSceneId || currentSceneId;
        const nextSceneObj = pendingSceneId
          ? buildScene(targetSceneId, { player: finalPlayer, flags })
          : currentScene ||
            buildScene(targetSceneId, { player: finalPlayer, flags });

        const updatedJournal = [
          ...journal,
          {
            id: Date.now(),
            title: defeatedEnemy.isBoss ? 'Triunfo Lendário' : 'Batalha Vencida',
            text: `Você derrotou ${defeatedEnemy.name} em combate e conquistou ${defeatedEnemy.xp} XP e ${defeatedEnemy.gold} moedas de ouro.`,
          },
        ];

        set({
          player: finalPlayer,
          battle: null,
          currentSceneId: targetSceneId,
          currentScene: nextSceneObj,
          pendingSceneId: null,
          journal: updatedJournal,
          statsSummary: {
            ...statsSummary,
            battlesWon: statsSummary.battlesWon + 1,
          },
          lastOutcome: {
            type: 'success',
            text: victoryNotes.join(' • '),
          },
          phase: lvlCheck.levelsGained > 0 ? 'levelup' : 'story',
        });
      },

      // 4. Investir Ponto na Árvore de Habilidades da Classe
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

        // Validar pré-requisitos do nó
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
          // Se desbloqueou uma habilidade do 2º ramo de arma e ainda não tinha aquela arma na mochila, adiciona-a!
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
        if (get().phase === 'story') {
          set({ phase: 'levelup' });
        }
      },

      // Resetar para criar novo personagem
      resetGame: () => {
        set({
          phase: 'creation',
          player: null,
          flags: {},
          currentSceneId: 'intro_awakening',
          currentScene: null,
          pendingSceneId: null,
          lastOutcome: null,
          journal: [],
          battle: null,
          statsSummary: { battlesWon: 0, choicesMade: 0 },
        });
      },
    }),
    {
      name: 'cronicas-eldoria-save-v2',
    }
  )
);
