import React from 'react';
import { Skull, RotateCcw, BookOpen, Award, Crown } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export default function GameOverView() {
  const player = useGameStore((s) => s.player);
  const statsSummary = useGameStore((s) => s.statsSummary);
  const journal = useGameStore((s) => s.journal);
  const legacy = useGameStore((s) => s.legacy);
  const resetGame = useGameStore((s) => s.resetGame);

  const earnedInRun =
    legacy?.lastRunReward?.totalRewardForRun ??
    player?.legacyClaimedPoints ??
    1;

  return (
    <div className="max-w-2xl mx-auto my-8 sm:my-10 medieval-parchment border-red-900/70 p-6 sm:p-8 text-center space-y-6 animate-fade-in">
      <div className="w-16 h-16 mx-auto rounded-sm bg-[#2b0f0e] border-2 border-red-700/60 flex items-center justify-center text-red-400 shadow-inner">
        <Skull className="w-9 h-9" />
      </div>

      <div className="space-y-2">
        <span className="font-rpg text-xs uppercase tracking-widest text-red-400 font-bold">
          ✦ Fim da Crônica ✦
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#f6ead7]">
          {player?.name || 'O Herói'} Tombou em Batalha
        </h1>
        <p className="text-sm sm:text-base text-[#cab596] italic">
          Seu nome foi gravado no Salão das Lendas e fortaleceu sua linhagem
          para as próximas jornadas.
        </p>
      </div>

      {/* Destaque de Recompensa de Meta-Progressão (Legado) */}
      <div className="p-4 rounded-sm bg-[#2a1d0f] border border-amber-500/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-left shadow-inner">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-sm bg-[#3b2711] border border-amber-400/50 text-amber-300 shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="font-rpg text-xs uppercase tracking-wider text-amber-300 font-bold">
              Herança Consagrada no Salão das Lendas
            </div>
            <p className="text-xs sm:text-sm text-[#e5d5bc]">
              Use seus Selos na criação do próximo herói para desbloquear bônus
              permanentes!
            </p>
          </div>
        </div>

        <div className="px-3.5 py-2 rounded-sm bg-[#1a1108] border border-amber-400/55 text-amber-300 font-rpg font-extrabold text-sm shrink-0 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-amber-400" />
          <span>+{earnedInRun} Legado</span>
          <span className="text-[11px] text-[#baa282] font-normal">
            (Total: {legacy?.points || 0})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-sm">
        <div className="medieval-subpanel p-3">
          <div className="font-rpg text-[11px] text-[#baa282]">Nível</div>
          <div className="text-xl font-bold text-amber-400 mt-1">
            {player?.level || 1}
          </div>
        </div>
        <div className="medieval-subpanel p-3">
          <div className="font-rpg text-[11px] text-[#baa282]">Vitórias</div>
          <div className="text-xl font-bold text-emerald-400 mt-1">
            {statsSummary?.battlesWon || 0}
          </div>
        </div>
        <div className="medieval-subpanel p-3">
          <div className="font-rpg text-[11px] text-[#baa282]">Decisões</div>
          <div className="text-xl font-bold text-amber-200 mt-1">
            {statsSummary?.choicesMade || 0}
          </div>
        </div>
      </div>

      {journal?.length > 0 && (
        <div className="text-left medieval-subpanel p-4 max-h-48 overflow-y-auto space-y-2 text-sm">
          <div className="font-rpg font-bold text-amber-300 flex items-center gap-1.5 mb-1 text-xs uppercase">
            <BookOpen className="w-4 h-4" />
            Epitáfio da Crônica
          </div>
          {journal.map((j) => (
            <p key={j.id} className="text-[#d9c7ad]">
              • {j.text}
            </p>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={resetGame}
        className="px-6 py-3.5 medieval-btn-primary font-bold inline-flex items-center gap-2 text-sm"
      >
        <RotateCcw className="w-4 h-4" />
        Forjar Novo Herói &amp; Aprimorar Legado
      </button>
    </div>
  );
}
