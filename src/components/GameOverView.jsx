import React from 'react';
import { Skull, RotateCcw, BookOpen } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export default function GameOverView() {
  const player = useGameStore((s) => s.player);
  const statsSummary = useGameStore((s) => s.statsSummary);
  const journal = useGameStore((s) => s.journal);
  const resetGame = useGameStore((s) => s.resetGame);

  return (
    <div className="max-w-2xl mx-auto my-10 medieval-parchment border-red-900/70 p-8 text-center space-y-6 animate-fade-in">
      <div className="w-16 h-16 mx-auto rounded-sm bg-[#2b0f0e] border-2 border-red-700/60 flex items-center justify-center text-red-400 shadow-inner">
        <Skull className="w-9 h-9" />
      </div>

      <div className="space-y-2">
        <span className="font-rpg text-xs uppercase tracking-widest text-red-400 font-bold">
          ✦ Fim da Crônica ✦
        </span>
        <h1 className="text-3xl font-bold text-[#f6ead7]">
          {player?.name || 'O Herói'} Tombou em Batalha
        </h1>
        <p className="text-base text-[#cab596] italic">
          Mesmo na queda, seu nome permanece entalhado nas lápides de Eldoria.
        </p>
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
        Forjar Novo Personagem
      </button>
    </div>
  );
}
