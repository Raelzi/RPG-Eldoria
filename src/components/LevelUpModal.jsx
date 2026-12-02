import React from 'react';
import {
  Sparkles,
  Zap,
  Shield,
  Crown,
  Lock,
  CheckCircle2,
  ArrowDown,
  ArrowLeft,
} from 'lucide-react';
import {
  useGameStore,
  getNodeRank,
} from '../store/useGameStore';
import {
  CLASS_SKILL_TREES,
  SKILL_UPGRADE_NOTES,
} from '../data/skillTreeData';
import { getWeaponArchetype } from '../data/characterData';

export default function LevelUpModal() {
  const player = useGameStore((s) => s.player);
  const investSkillTreeNode = useGameStore((s) => s.investSkillTreeNode);
  const closeLevelUpModal = useGameStore((s) => s.closeLevelUpModal);

  if (!player) return null;

  const tree = CLASS_SKILL_TREES[player.classInfo.id];
  if (!tree) return null;

  const availablePoints = player.skillPoints || 0;

  return (
    <div className="medieval-parchment p-5 sm:p-7 md:p-8 space-y-6 animate-fade-in">
      {/* Cabeçalho da Árvore */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#78562b]/45">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#2b1d0f] text-amber-300 border border-amber-600/45 font-rpg text-[10px] font-bold uppercase tracking-widest mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Grimório de Maestria • {player.classInfo.name}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#f6ead7]">
            Nível {player.level} — Especialização
          </h2>
          <p className="text-sm text-[#cbb799] italic mt-1">
            Aprimore suas técnicas ativas até o Nv. 3 ou desperte passivas e
            talentos lendários do seu caminho.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <div
            className={`px-3.5 py-2 rounded-sm border text-center ${
              availablePoints > 0
                ? 'bg-[#362410] border-amber-400 text-amber-200 shadow-md'
                : 'medieval-subpanel text-[#baa282]'
            }`}
          >
            <div className="font-rpg text-[10px] uppercase tracking-wider font-bold">
              Pontos Livres
            </div>
            <div className="font-rpg text-xl font-extrabold">
              {availablePoints} PH
            </div>
          </div>

          <button
            type="button"
            onClick={closeLevelUpModal}
            className="px-3.5 py-2.5 medieval-btn text-xs sm:text-sm font-bold flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span>Voltar</span>
          </button>
        </div>
      </div>

      {/* 2 Ramos da Classe */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {tree.branches.map((branch) => {
          const isEquippedWeapon =
            getWeaponArchetype(player.weapon) === branch.weaponId;
          const branchPointsSpent = branch.nodes.reduce(
            (acc, n) => acc + getNodeRank(player, n),
            0
          );

          const tier1Nodes = branch.nodes.filter((n) => n.tier === 1);
          const tier2Node = branch.nodes.find((n) => n.tier === 2);
          const tier3Node = branch.nodes.find((n) => n.tier === 3);

          return (
            <div
              key={branch.id}
              className={`rounded-sm p-4 sm:p-5 border flex flex-col gap-4 ${
                isEquippedWeapon
                  ? 'bg-[#1d150d] border-amber-500/55 shadow-lg'
                  : 'medieval-subpanel'
              }`}
            >
              {/* Título do Ramo */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#6e4f2a]/40">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold text-[#f5e8d3]">
                      {branch.name}
                    </h3>
                    {isEquippedWeapon && (
                      <span className="font-rpg text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#382510] text-amber-300 border border-amber-500/45 font-bold">
                        Ramo Ativo
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#baa282] italic mt-0.5">
                    Foco:{' '}
                    <strong className="text-[#eedec6] not-italic">
                      {branch.subtitle}
                    </strong>
                  </p>
                </div>

                <span className="font-rpg text-[11px] px-2.5 py-1 rounded-sm bg-[#120d08] border border-[#5d4223] text-[#decbb0] font-bold shrink-0">
                  {branchPointsSpent} pts
                </span>
              </div>

              {/* TIER 1 */}
              <div className="space-y-2">
                <div className="font-rpg text-[10px] uppercase tracking-widest text-amber-300/90 font-bold">
                  I • Técnicas de Combate
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tier1Nodes.map((node) => {
                    const rank = getNodeRank(player, node);
                    const isMax = rank >= node.maxRank;
                    const canUpgrade = availablePoints > 0 && !isMax;
                    const notes = SKILL_UPGRADE_NOTES[node.skillId] || [];

                    return (
                      <button
                        key={node.id}
                        type="button"
                        disabled={!canUpgrade}
                        onClick={() => investSkillTreeNode(node.id)}
                        className={`text-left p-3.5 rounded-sm border transition-all flex flex-col justify-between gap-2 ${
                          isMax
                            ? 'bg-[#2c1f0f] border-amber-500/60'
                            : rank > 0
                            ? canUpgrade
                              ? 'bg-[#251a11] hover:bg-[#312215] border-amber-500/55'
                              : 'bg-[#1b130c] border-[#6b4d29]'
                            : canUpgrade
                            ? 'bg-[#19120b] hover:bg-[#261b10] border-[#78562b] hover:border-amber-400'
                            : 'bg-[#120d08] border-[#42301a] opacity-75'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-rpg font-bold text-[#f5e8d3] text-xs sm:text-sm flex items-center gap-1.5">
                              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              {node.name}
                            </span>
                            <span
                              className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm font-bold shrink-0 ${
                                isMax
                                  ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                                  : rank > 0
                                  ? 'bg-[#332211] text-amber-200 border border-amber-700/40'
                                  : 'bg-[#1c140c] text-[#9e8769]'
                              }`}
                            >
                              {rank}/{node.maxRank}
                            </span>
                          </div>

                          <div className="mt-2 space-y-1 text-xs">
                            {notes.map((line, idx) => {
                              const tierLvl = idx + 1;
                              const unlocked = rank >= tierLvl;
                              const isNext = rank + 1 === tierLvl;
                              return (
                                <p
                                  key={idx}
                                  className={`leading-snug ${
                                    unlocked
                                      ? 'text-emerald-300 font-semibold'
                                      : isNext
                                      ? 'text-[#dfd0b8]'
                                      : 'text-[#8c775c]'
                                  }`}
                                >
                                  {unlocked ? '✓ ' : isNext ? '→ ' : '• '}
                                  {line}
                                </p>
                              );
                            })}
                          </div>
                        </div>

                        {canUpgrade && (
                          <div className="pt-1.5 border-t border-[#5e4324]/50 font-rpg text-[10px] font-bold text-amber-300 uppercase">
                            {rank === 0
                              ? '+ Desbloquear (1 PH)'
                              : `+ Aprimorar Nv. ${rank + 1} (1 PH)`}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-center text-[#8a6537] -my-1">
                <ArrowDown className="w-4 h-4" />
              </div>

              {/* TIER 2 */}
              {tier2Node &&
                (() => {
                  const rank = getNodeRank(player, tier2Node);
                  const isMax = rank >= tier2Node.maxRank;
                  const meetsReq =
                    branchPointsSpent >= (tier2Node.reqBranchPoints || 2);
                  const canUpgrade = availablePoints > 0 && meetsReq && !isMax;

                  return (
                    <div className="space-y-1.5">
                      <div className="font-rpg text-[10px] uppercase tracking-widest text-cyan-300/90 font-bold">
                        II • Dom de Especialização
                      </div>
                      <button
                        type="button"
                        disabled={!canUpgrade}
                        onClick={() => investSkillTreeNode(tier2Node.id)}
                        className={`w-full text-left p-3.5 rounded-sm border transition-all ${
                          isMax
                            ? 'bg-[#2c1f0f] border-amber-500/60'
                            : !meetsReq
                            ? 'bg-[#120d08] border-[#3d2b17] opacity-60 cursor-not-allowed'
                            : canUpgrade
                            ? 'bg-[#132429] hover:bg-[#193036] border-cyan-600/55'
                            : 'bg-[#17110b] border-[#593f21]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-rpg font-bold text-[#f5e8d3] text-sm flex items-center gap-1.5">
                            {meetsReq ? (
                              <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
                            ) : (
                              <Lock className="w-4 h-4 text-[#8c775c] shrink-0" />
                            )}
                            {tier2Node.name}
                          </span>
                          <span className="font-rpg text-xs px-2 py-0.5 rounded-sm bg-[#120d08] border border-[#523b20] text-cyan-200 font-bold">
                            {rank}/{tier2Node.maxRank}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#d9c8ae] mt-1">
                          {tier2Node.description}
                        </p>
                        {!meetsReq ? (
                          <p className="font-rpg text-[10px] text-amber-400/90 mt-1.5 font-bold">
                            🔒 Requer {tier2Node.reqBranchPoints} pontos neste
                            ramo
                          </p>
                        ) : canUpgrade ? (
                          <p className="font-rpg text-[10px] text-amber-300 mt-1.5 font-bold uppercase">
                            + Aprimorar Passiva (1 PH)
                          </p>
                        ) : null}
                      </button>
                    </div>
                  );
                })()}

              <div className="flex justify-center text-[#8a6537] -my-1">
                <ArrowDown className="w-4 h-4" />
              </div>

              {/* TIER 3 */}
              {tier3Node &&
                (() => {
                  const rank = getNodeRank(player, tier3Node);
                  const isMax = rank >= tier3Node.maxRank;
                  const prevRank = tier2Node
                    ? getNodeRank(player, tier2Node)
                    : 1;
                  const meetsLevel = player.level >= (tier3Node.reqLevel || 4);
                  const meetsPrev = prevRank > 0;
                  const meetsAll = meetsLevel && meetsPrev;
                  const canUpgrade = availablePoints > 0 && meetsAll && !isMax;

                  return (
                    <div className="space-y-1.5">
                      <div className="font-rpg text-[10px] uppercase tracking-widest text-amber-400 font-bold">
                        III • Maestria Lendária
                      </div>
                      <button
                        type="button"
                        disabled={!canUpgrade}
                        onClick={() => investSkillTreeNode(tier3Node.id)}
                        className={`w-full text-left p-3.5 rounded-sm border transition-all ${
                          isMax
                            ? 'bg-gradient-to-r from-[#3b2810] to-[#26190a] border-amber-400 shadow-md'
                            : !meetsAll
                            ? 'bg-[#120d08] border-[#3d2b17] opacity-60 cursor-not-allowed'
                            : canUpgrade
                            ? 'bg-[#33220f] hover:bg-[#422c14] border-amber-400'
                            : 'bg-[#17110b] border-[#593f21]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-rpg font-bold text-[#f5e8d3] text-sm flex items-center gap-1.5">
                            {isMax ? (
                              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                            ) : meetsAll ? (
                              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                            ) : (
                              <Lock className="w-4 h-4 text-[#8c775c] shrink-0" />
                            )}
                            {tier3Node.name}
                          </span>
                          <span className="font-rpg text-xs px-2 py-0.5 rounded-sm bg-[#120d08] border border-[#523b20] text-amber-300 font-bold">
                            {rank}/{tier3Node.maxRank}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#dfd0b8] mt-1 leading-relaxed">
                          {tier3Node.description}
                        </p>
                        {!meetsAll ? (
                          <p className="font-rpg text-[10px] text-amber-400/90 mt-1.5 font-bold">
                            🔒 Requer Nível {tier3Node.reqLevel} e Passiva II
                            desbloqueada
                          </p>
                        ) : canUpgrade ? (
                          <p className="font-rpg text-[10px] text-amber-300 mt-1.5 font-bold uppercase">
                            + Despertar Maestria (1 PH)
                          </p>
                        ) : null}
                      </button>
                    </div>
                  );
                })()}
            </div>
          );
        })}
      </div>
    </div>
  );
}
