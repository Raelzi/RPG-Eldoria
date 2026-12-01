import React from 'react';
import {
  Compass,
  Swords,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  Skull,
  DoorOpen,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { REGIONS } from '../engine/storyGenerator';

function renderFormattedText(text) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-amber-300 font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function StoryView() {
  const currentScene = useGameStore((s) => s.currentScene);
  const dungeonRun = useGameStore((s) => s.dungeonRun);
  const lastDeckCard = useGameStore((s) => s.lastDeckCard);
  const lastOutcome = useGameStore((s) => s.lastOutcome);
  const chooseStoryAction = useGameStore((s) => s.chooseStoryAction);
  const triggerQuickHunt = useGameStore((s) => s.triggerQuickHunt);
  const startRandomDungeon = useGameStore((s) => s.startRandomDungeon);
  const getEffectiveStats = useGameStore((s) => s.getEffectiveStats);

  if (!currentScene) return null;
  const eff = getEffectiveStats();
  const regionInfo = REGIONS[currentScene.region] || REGIONS.crossroads;

  const canEnterRandomDungeon =
    !currentScene.isDungeon && !currentScene.isSpecialEvent;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Banner de resultado da última ação */}
      {lastOutcome?.text && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm flex items-center gap-2.5 ${
            lastOutcome.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
              : lastOutcome.type === 'warning'
              ? 'bg-amber-950/40 border-amber-500/30 text-amber-200'
              : 'bg-stone-900/90 border-stone-700 text-stone-200'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{lastOutcome.text}</span>
        </div>
      )}

      {/* Cartão Principal da Narrativa */}
      <div
        className={`border rounded-xl p-4 sm:p-6 md:p-8 shadow-xl space-y-5 sm:space-y-6 ${
          currentScene.isSpecialEvent
            ? 'bg-gradient-to-b from-purple-950/35 to-stone-900 border-amber-500/40'
            : currentScene.isDungeon
            ? 'bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 border-amber-700/40'
            : 'bg-stone-900/90 border-stone-800'
        }`}
      >
        {/* Cabeçalho da Cena & Região */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-800">
          <div>
            <span className="text-[10px] sm:text-xs uppercase tracking-widest text-amber-400 font-semibold">
              {currentScene.chapter}
            </span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-stone-100 mt-0.5">
              {currentScene.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs bg-stone-950 border border-stone-800 px-3 py-1.5 rounded-lg shrink-0 self-start sm:self-auto">
            <Compass className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="font-semibold text-stone-200">
                {regionInfo.name}
              </div>
              <div className="text-[10px] sm:text-[11px] text-stone-400">
                {regionInfo.dangerLabel}
              </div>
            </div>
          </div>
        </div>

        {/* Indicador Visual de Progresso na Masmorra Aleatória (Apêndice A) */}
        {currentScene.isDungeon && dungeonRun && (
          <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <span className="text-amber-300 font-bold">
                Masmorra Aleatória:{' '}
              </span>
              <span className="text-stone-300">{dungeonRun.theme.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: dungeonRun.totalRooms }).map((_, i) => {
                const roomNum = i + 1;
                const active = roomNum === dungeonRun.currentRoom;
                const done = roomNum < dungeonRun.currentRoom;
                return (
                  <span
                    key={roomNum}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      active
                        ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                        : done
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-stone-900 border-stone-800 text-stone-500'
                    }`}
                  >
                    {roomNum === dungeonRun.totalRooms
                      ? 'Tesouro'
                      : `Sala ${roomNum}`}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Destaque da Carta Revelada do Baralho das Surpresas */}
        {currentScene.isSpecialEvent && lastDeckCard && (
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              lastDeckCard.isGood
                ? 'bg-amber-950/30 border-amber-400/50'
                : 'bg-red-950/35 border-red-500/50'
            }`}
          >
            <div>
              <div className="text-[11px] uppercase tracking-widest text-amber-300 font-bold">
                {lastDeckCard.arcana}
              </div>
              <div className="text-lg font-extrabold text-stone-100">
                Carta Revelada: {lastDeckCard.name}
              </div>
              <p className="text-xs text-stone-300 mt-0.5">
                {lastDeckCard.summary}
              </p>
            </div>
          </div>
        )}

        {/* Texto da História */}
        <div className="space-y-3 sm:space-y-4 text-stone-200 leading-relaxed text-sm sm:text-base md:text-[17px]">
          {currentScene.paragraphs.map((p, idx) => (
            <p
              key={idx}
              className="first-letter:text-xl sm:first-letter:text-2xl first-letter:font-serif first-letter:text-amber-400 first-letter:mr-0.5"
            >
              {renderFormattedText(p)}
            </p>
          ))}
        </div>

        {/* Escolhas de Ação */}
        <div className="pt-4 border-t border-stone-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs uppercase tracking-widest text-stone-400 font-semibold font-sans">
              Escolha sua próxima ação
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {canEnterRandomDungeon && (
                <button
                  type="button"
                  onClick={startRandomDungeon}
                  className="text-[11px] sm:text-xs px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 border border-amber-700/50 flex items-center gap-1.5 transition active:scale-95"
                  title="Explorar uma Masmorra Aleatória de 4 Salas com armadilhas, Mímicos e Pilha de Tesouro (Guia do Mestre, Apêndice A)"
                >
                  <DoorOpen className="w-3.5 h-3.5" />
                  <span>Explorar Masmorra</span>
                </button>
              )}
              <button
                type="button"
                onClick={triggerQuickHunt}
                className="text-[11px] sm:text-xs px-2.5 sm:px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-800/50 flex items-center gap-1.5 transition active:scale-95"
                title="Rastrear monstros do Bestiário (Apêndice B) neste bioma"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>Caçar Monstros</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {currentScene.choices.map((choice) => {
              const hasStatCheck = Boolean(choice.statCheck);
              const statVal = hasStatCheck
                ? eff[choice.statCheck.stat] || 0
                : 0;
              const meetsStat = hasStatCheck
                ? statVal >= choice.statCheck.target
                : true;

              const encounterPct =
                typeof choice.encounterChance === 'number'
                  ? Math.round(choice.encounterChance * 100)
                  : Math.round(regionInfo.encounterRate * 100);

              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => chooseStoryAction(choice)}
                  className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all active:scale-[0.99] group flex items-center justify-between gap-3 ${
                    choice.forceBoss
                      ? 'bg-red-950/25 hover:bg-red-950/40 border-red-800/60 hover:border-red-500'
                      : 'bg-stone-950/70 hover:bg-stone-800/70 border-stone-800 hover:border-amber-500/60'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="font-semibold text-stone-100 group-hover:text-amber-300 transition text-sm sm:text-base flex flex-wrap items-center gap-2">
                      {choice.forceBoss && (
                        <Skull className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                      <span>{choice.label}</span>
                      {hasStatCheck && (
                        <span
                          className={`text-[10px] sm:text-[11px] px-2 py-0.5 rounded font-semibold ${
                            meetsStat
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-red-500/20 text-red-300 border border-red-500/30'
                          }`}
                        >
                          Seu {choice.statCheck.stat.toUpperCase()}: {statVal}/
                          {choice.statCheck.target}
                        </span>
                      )}
                    </div>

                    {choice.hint && (
                      <p className="text-[11px] sm:text-xs text-stone-400 leading-snug">
                        {choice.hint}
                      </p>
                    )}

                    <div className="flex items-center gap-3 pt-0.5 text-[10px] sm:text-[11px] text-stone-500">
                      {choice.forceBoss ? (
                        <span className="text-red-400 font-medium flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Combate Garantido
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Swords className="w-3 h-3 text-stone-500" />
                          Risco de Batalha: {encounterPct}%
                        </span>
                      )}
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-stone-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
