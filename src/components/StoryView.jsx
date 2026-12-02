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
      {/* Sinete / Pergaminho de Resultado da Última Ação */}
      {lastOutcome?.text && (
        <div
          className={`px-4 py-3 rounded-sm border-l-4 border text-sm sm:text-base flex items-center gap-2.5 shadow-md ${
            lastOutcome.type === 'success'
              ? 'bg-[#17261b]/90 border-emerald-700/50 border-l-emerald-400 text-emerald-100'
              : lastOutcome.type === 'warning'
              ? 'bg-[#2b1d0e]/95 border-amber-700/50 border-l-amber-400 text-amber-100'
              : 'bg-[#1e160f]/95 border-[#6b4c28] border-l-amber-500 text-[#e8dac4]'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{lastOutcome.text}</span>
        </div>
      )}

      {/* Tomo Principal da Narrativa (Pergaminho Medieval Escuro) */}
      <div className="medieval-parchment p-5 sm:p-7 md:p-9 space-y-6">
        {/* Cabeçalho do Capítulo & Região */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#78562b]/45">
          <div>
            <span className="font-rpg text-[11px] sm:text-xs uppercase tracking-widest text-amber-400/95 font-bold">
              ✦ {currentScene.chapter}
            </span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#f6ead7] mt-1">
              {currentScene.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 text-xs medieval-subpanel px-3.5 py-2 shrink-0 self-start sm:self-auto">
            <Compass className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="font-rpg font-bold text-[#f0dfc5] text-[11px] sm:text-xs">
                {regionInfo.name}
              </div>
              <div className="text-[11px] text-[#b9a282] italic">
                {regionInfo.dangerLabel}
              </div>
            </div>
          </div>
        </div>

        {/* Indicador Rústico de Salas da Masmorra */}
        {currentScene.isDungeon && dungeonRun && (
          <div className="medieval-subpanel p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm">
              <span className="font-rpg text-amber-300 font-bold">
                Masmorra:{' '}
              </span>
              <span className="text-[#e6d6be]">{dungeonRun.theme.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: dungeonRun.totalRooms }).map((_, i) => {
                const roomNum = i + 1;
                const active = roomNum === dungeonRun.currentRoom;
                const done = roomNum < dungeonRun.currentRoom;
                return (
                  <span
                    key={roomNum}
                    className={`font-rpg px-2 py-0.5 rounded-sm text-[10px] font-bold border ${
                      active
                        ? 'bg-amber-600/30 border-amber-400 text-amber-200'
                        : done
                        ? 'bg-emerald-900/40 border-emerald-600/50 text-emerald-300'
                        : 'bg-[#140e09] border-[#4d361d] text-[#8c765a]'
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
            className={`p-4 rounded-sm border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-inner ${
              lastDeckCard.isGood
                ? 'bg-[#2d1f0e] border-amber-500/65'
                : 'bg-[#2b1111] border-red-700/65'
            }`}
          >
            <div>
              <div className="font-rpg text-[11px] uppercase tracking-widest text-amber-300 font-bold">
                {lastDeckCard.arcana}
              </div>
              <div className="font-rpg text-lg font-extrabold text-[#f7ebd9]">
                Carta Revelada: {lastDeckCard.name}
              </div>
              <p className="text-sm text-[#dfd0b8] mt-0.5">
                {lastDeckCard.summary}
              </p>
            </div>
          </div>
        )}

        {/* Prosa Literária em Estilo Manuscrito Iluminado */}
        <div className="space-y-4 text-[#ede0cc] leading-relaxed text-base sm:text-lg md:text-[19px]">
          {currentScene.paragraphs.map((p, idx) => (
            <p
              key={idx}
              className={idx === 0 ? 'medieval-dropcap clearfix' : ''}
            >
              {renderFormattedText(p)}
            </p>
          ))}
        </div>

        {/* Divisor Ornamental Medieval */}
        <div className="flex items-center gap-3 pt-2">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#8a6334]/60 to-[#8a6334]/60" />
          <span className="text-amber-500/80 text-xs select-none">❖</span>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#8a6334]/60 to-[#8a6334]/60" />
        </div>

        {/* Escolhas de Ação */}
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-rpg text-xs uppercase tracking-widest text-[#cbb596] font-bold">
              Decida seu Destino
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {canEnterRandomDungeon && (
                <button
                  type="button"
                  onClick={startRandomDungeon}
                  className="medieval-btn text-[11px] sm:text-xs px-3 py-1.5 flex items-center gap-1.5 text-amber-300"
                  title="Explorar uma Masmorra Aleatória de 4 Salas com armadilhas, Mímicos e Pilha de Tesouro"
                >
                  <DoorOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>Explorar Masmorra</span>
                </button>
              )}
              <button
                type="button"
                onClick={triggerQuickHunt}
                className="font-rpg text-[11px] sm:text-xs px-3 py-1.5 rounded-sm bg-[#311311] hover:bg-[#451a17] text-red-200 border border-red-800/65 border-b-2 border-b-black flex items-center gap-1.5 transition"
                title="Rastrear monstros do Bestiário neste bioma"
              >
                <Swords className="w-3.5 h-3.5 text-red-400" />
                <span>Caçar Monstros</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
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
                  className={`w-full text-left p-4 transition-all active:translate-y-[1px] group flex items-center justify-between gap-3 ${
                    choice.forceBoss
                      ? 'bg-gradient-to-r from-[#331210] to-[#1c0d0b] hover:from-[#421715] border border-red-800/70 border-l-4 border-l-red-500 rounded-sm shadow-md'
                      : 'medieval-choice'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="font-rpg font-bold text-[#f4e7d3] group-hover:text-amber-300 transition text-sm sm:text-base flex flex-wrap items-center gap-2">
                      {choice.forceBoss && (
                        <Skull className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                      <span>{choice.label}</span>
                      {hasStatCheck && (
                        <span
                          className={`font-sans text-[11px] px-2 py-0.5 rounded-sm font-bold ${
                            meetsStat
                              ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-600/40'
                              : 'bg-red-950/70 text-red-300 border border-red-700/40'
                          }`}
                        >
                          Seu {choice.statCheck.stat.toUpperCase()}: {statVal}/
                          {choice.statCheck.target}
                        </span>
                      )}
                    </div>

                    {choice.hint && (
                      <p className="text-xs sm:text-sm text-[#bca789] italic leading-snug">
                        {choice.hint}
                      </p>
                    )}

                    <div className="flex items-center gap-3 pt-0.5 text-xs text-[#9c8669]">
                      {choice.forceBoss ? (
                        <span className="text-red-400 font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Combate Garantido
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Swords className="w-3 h-3 text-[#9c8669]" />
                          Perigo na estrada: {encounterPct}%
                        </span>
                      )}
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-[#9e8462] group-hover:text-amber-400 group-hover:translate-x-0.5 transition shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
