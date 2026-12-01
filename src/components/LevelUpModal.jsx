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
    <div className="bg-stone-900/95 border border-amber-500/40 rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl space-y-6 animate-fade-in">
      {/* Cabeçalho da Árvore */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-bold uppercase tracking-widest mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Árvore de Habilidades • {player.classInfo.name}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-100">
            Nível {player.level} — Especialização
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Evolua suas técnicas ativas até o Nv. 3 ou desbloqueie passivas e talentos mestres da sua classe.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <div
            className={`px-3.5 py-2 rounded-xl border text-center ${
              availablePoints > 0
                ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-lg shadow-amber-950/40'
                : 'bg-stone-950 border-stone-800 text-stone-400'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider font-semibold">
              Pontos Livres
            </div>
            <div className="text-xl font-extrabold">{availablePoints} PH</div>
          </div>

          <button
            type="button"
            onClick={closeLevelUpModal}
            className="px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Jogo</span>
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
              className={`rounded-2xl p-4 sm:p-5 border flex flex-col gap-4 ${
                isEquippedWeapon
                  ? 'bg-stone-950/85 border-amber-500/40 shadow-lg'
                  : 'bg-stone-950/50 border-stone-800/90'
              }`}
            >
              {/* Título do Ramo */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-stone-800/80">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold text-stone-100">
                      {branch.name}
                    </h3>
                    {isEquippedWeapon && (
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                        Arma Atual
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Foco: <strong className="text-stone-200">{branch.subtitle}</strong>
                  </p>
                </div>

                <span className="text-xs px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-800 text-stone-300 font-semibold shrink-0">
                  {branchPointsSpent} pts no ramo
                </span>
              </div>

              {/* TIER 1: As 2 Habilidades da Arma */}
              <div className="space-y-2">
                <div className="text-[10px] uppercase tracking-widest text-purple-300 font-semibold">
                  Tier 1 • Habilidades de Combate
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
                        className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                          isMax
                            ? 'bg-amber-500/10 border-amber-500/50'
                            : rank > 0
                            ? canUpgrade
                              ? 'bg-purple-950/35 hover:bg-purple-900/40 border-purple-500/60 active:scale-[0.99]'
                              : 'bg-purple-950/20 border-purple-500/30'
                            : canUpgrade
                            ? 'bg-stone-900 hover:bg-stone-800 border-stone-700 hover:border-amber-400 active:scale-[0.99]'
                            : 'bg-stone-900/50 border-stone-800/80 opacity-75'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-bold text-stone-100 text-sm flex items-center gap-1.5">
                              <Zap className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                              {node.name}
                            </span>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded font-bold shrink-0 ${
                                isMax
                                  ? 'bg-amber-500/25 text-amber-300'
                                  : rank > 0
                                  ? 'bg-purple-500/25 text-purple-200'
                                  : 'bg-stone-800 text-stone-400'
                              }`}
                            >
                              {rank}/{node.maxRank}
                            </span>
                          </div>

                          <div className="mt-2 space-y-1 text-[11px]">
                            {notes.map((line, idx) => {
                              const tierLvl = idx + 1;
                              const unlocked = rank >= tierLvl;
                              const isNext = rank + 1 === tierLvl;
                              return (
                                <p
                                  key={idx}
                                  className={`leading-snug ${
                                    unlocked
                                      ? 'text-emerald-300 font-medium'
                                      : isNext
                                      ? 'text-stone-300'
                                      : 'text-stone-500'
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
                          <div className="pt-1.5 border-t border-stone-800/80 text-[11px] font-semibold text-amber-300">
                            {rank === 0
                              ? '+ Desbloquear Habilidade (1 PH)'
                              : `+ Evoluir para Nv. ${rank + 1} (1 PH)`}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-center text-stone-600 -my-1">
                <ArrowDown className="w-4 h-4" />
              </div>

              {/* TIER 2: Passiva do Ramo */}
              {tier2Node && (() => {
                const rank = getNodeRank(player, tier2Node);
                const isMax = rank >= tier2Node.maxRank;
                const meetsReq = branchPointsSpent >= (tier2Node.reqBranchPoints || 2);
                const canUpgrade = availablePoints > 0 && meetsReq && !isMax;

                return (
                  <div className="space-y-1.5">
                    <div className="text-[10px] uppercase tracking-widest text-cyan-300 font-semibold">
                      Tier 2 • Passiva de Especialização
                    </div>
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => investSkillTreeNode(tier2Node.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                        isMax
                          ? 'bg-amber-500/10 border-amber-500/50'
                          : !meetsReq
                          ? 'bg-stone-900/40 border-stone-800/70 opacity-60 cursor-not-allowed'
                          : canUpgrade
                          ? 'bg-cyan-950/30 hover:bg-cyan-900/35 border-cyan-500/50 active:scale-[0.99]'
                          : 'bg-stone-900/70 border-stone-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-100 text-sm flex items-center gap-1.5">
                          {meetsReq ? (
                            <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
                          ) : (
                            <Lock className="w-4 h-4 text-stone-500 shrink-0" />
                          )}
                          {tier2Node.name}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-stone-800 text-cyan-200 font-bold">
                          {rank}/{tier2Node.maxRank}
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 mt-1">
                        {tier2Node.description}
                      </p>
                      {!meetsReq ? (
                        <p className="text-[11px] text-amber-400/90 mt-1.5 font-medium">
                          🔒 Requer {tier2Node.reqBranchPoints} pontos investidos neste ramo
                        </p>
                      ) : canUpgrade ? (
                        <p className="text-[11px] text-amber-300 mt-1.5 font-semibold">
                          + Aprimorar Passiva (1 PH)
                        </p>
                      ) : null}
                    </button>
                  </div>
                );
              })()}

              <div className="flex justify-center text-stone-600 -my-1">
                <ArrowDown className="w-4 h-4" />
              </div>

              {/* TIER 3: Talento Mestre (Keystone) */}
              {tier3Node && (() => {
                const rank = getNodeRank(player, tier3Node);
                const isMax = rank >= tier3Node.maxRank;
                const prevRank = tier2Node ? getNodeRank(player, tier2Node) : 1;
                const meetsLevel = player.level >= (tier3Node.reqLevel || 4);
                const meetsPrev = prevRank > 0;
                const meetsAll = meetsLevel && meetsPrev;
                const canUpgrade = availablePoints > 0 && meetsAll && !isMax;

                return (
                  <div className="space-y-1.5">
                    <div className="text-[10px] uppercase tracking-widest text-amber-400 font-semibold">
                      Tier 3 • Talento Mestre Supremo
                    </div>
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => investSkillTreeNode(tier3Node.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                        isMax
                          ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 border-amber-400 shadow-md'
                          : !meetsAll
                          ? 'bg-stone-900/40 border-stone-800/70 opacity-60 cursor-not-allowed'
                          : canUpgrade
                          ? 'bg-amber-950/35 hover:bg-amber-900/40 border-amber-500/60 active:scale-[0.99]'
                          : 'bg-stone-900/70 border-stone-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-100 text-sm flex items-center gap-1.5">
                          {isMax ? (
                            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                          ) : meetsAll ? (
                            <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                          ) : (
                            <Lock className="w-4 h-4 text-stone-500 shrink-0" />
                          )}
                          {tier3Node.name}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-stone-800 text-amber-300 font-bold">
                          {rank}/{tier3Node.maxRank}
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                        {tier3Node.description}
                      </p>
                      {!meetsAll ? (
                        <p className="text-[11px] text-amber-400/90 mt-1.5 font-medium">
                          🔒 Requer Nível {tier3Node.reqLevel} e Passiva Tier 2 desbloqueada
                        </p>
                      ) : canUpgrade ? (
                        <p className="text-[11px] text-amber-300 mt-1.5 font-semibold">
                          + Desbloquear Talento Mestre (1 PH)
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
