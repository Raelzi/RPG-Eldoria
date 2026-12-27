import React, { useState } from 'react';
import {
  Award,
  Crown,
  Heart,
  Droplets,
  Coins,
  FlaskConical,
  Store,
  Sparkles,
  Gem,
  Skull,
  Shield,
  ArrowLeft,
  CheckCircle2,
  ScrollText,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import {
  DEFAULT_LEGACY_STATE,
  LEGACY_UPGRADES,
  getLegacyUpgradeRank,
} from '../data/legacyData';

const UPGRADE_ICONS = {
  Heart,
  Droplets,
  Coins,
  FlaskConical,
  Store,
  Sparkles,
  Gem,
};

export default function LegacyView({ onClose, isEmbedded = false }) {
  const legacyRaw = useGameStore((s) => s.legacy);
  const buyLegacyUpgrade = useGameStore((s) => s.buyLegacyUpgrade);
  const closeLegacyModal = useGameStore((s) => s.closeLegacyModal);

  const [tab, setTab] = useState('upgrades'); // 'upgrades' | 'hall'

  const legacy = {
    ...DEFAULT_LEGACY_STATE,
    ...(legacyRaw || {}),
    upgrades: { ...(legacyRaw?.upgrades || {}) },
    hallOfLegends: [...(legacyRaw?.hallOfLegends || [])],
  };

  const handleClose = onClose || closeLegacyModal;

  return (
    <div className="medieval-parchment p-4 sm:p-6 space-y-5 animate-fade-in">
      {/* Cabeçalho do Legado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#78562b]/45">
        <div>
          <span className="font-rpg text-[10px] sm:text-xs uppercase tracking-widest text-amber-400 font-bold">
            ✦ Meta-Progressão Roguelike Permanente
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#f6ead7] mt-0.5 flex items-center gap-2">
            <Crown className="w-6 h-6 text-amber-400 shrink-0" />
            <span>Legado &amp; Salão das Lendas</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#cbb799] italic mt-0.5">
            Cada jornada concluída — na vitória ou na queda — rende Selos de
            Legado para fortalecer permanentemente todas as suas próximas
            linhagens.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
          <div className="px-3.5 py-2 rounded-sm bg-[#2d1e0f] border border-amber-400/65 text-amber-200 flex items-center gap-2 shadow-inner">
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="font-rpg text-[9px] uppercase tracking-wider text-amber-300/90 leading-none">
                Selos de Legado
              </div>
              <div className="font-rpg font-extrabold text-base sm:text-lg leading-tight">
                {legacy.points}
              </div>
            </div>
          </div>

          {!isEmbedded && (
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2.5 medieval-btn text-xs font-bold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Voltar</span>
            </button>
          )}
        </div>
      </div>

      {/* Resumo Estatístico da Dinastia */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-center">
        <div className="medieval-subpanel p-2.5 sm:p-3">
          <div className="font-rpg text-[10px] uppercase text-[#baa282]">
            Jornadas Registradas
          </div>
          <div className="font-rpg text-lg sm:text-xl font-bold text-[#f6ead7] mt-0.5">
            {legacy.totalRuns || 0}
          </div>
        </div>
        <div className="medieval-subpanel p-2.5 sm:p-3">
          <div className="font-rpg text-[10px] uppercase text-[#baa282]">
            Auroras Restauradas
          </div>
          <div className="font-rpg text-lg sm:text-xl font-bold text-emerald-400 mt-0.5">
            {legacy.victories || 0}
          </div>
        </div>
        <div className="medieval-subpanel p-2.5 sm:p-3">
          <div className="font-rpg text-[10px] uppercase text-[#baa282]">
            Legado Total Acumulado
          </div>
          <div className="font-rpg text-lg sm:text-xl font-bold text-amber-400 mt-0.5">
            {legacy.totalEarned || 0}
          </div>
        </div>
      </div>

      {/* Sub-abas: Bênçãos de Linhagem | Salão das Lendas */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('upgrades')}
          className={`font-rpg px-3.5 py-2 rounded-sm text-xs font-bold border flex items-center gap-2 transition ${
            tab === 'upgrades'
              ? 'bg-[#362514] border-amber-400 text-amber-200 shadow-inner'
              : 'medieval-subpanel text-[#bba586] hover:text-amber-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Bênçãos de Linhagem ({LEGACY_UPGRADES.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('hall')}
          className={`font-rpg px-3.5 py-2 rounded-sm text-xs font-bold border flex items-center gap-2 transition ${
            tab === 'hall'
              ? 'bg-[#362514] border-amber-400 text-amber-200 shadow-inner'
              : 'medieval-subpanel text-[#bba586] hover:text-amber-200'
          }`}
        >
          <ScrollText className="w-4 h-4 text-amber-400" />
          <span>Salão das Lendas ({legacy.hallOfLegends.length})</span>
        </button>
      </div>

      {/* ABA 1: MELHORIAS PERMANENTES DE LEGADO */}
      {tab === 'upgrades' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {LEGACY_UPGRADES.map((upg) => {
            const IconComp = UPGRADE_ICONS[upg.icon] || Sparkles;
            const rank = getLegacyUpgradeRank(legacy, upg.id);
            const isMax = rank >= upg.maxRank;
            const nextCost = !isMax ? upg.costs[rank] : null;
            const canAfford = !isMax && legacy.points >= nextCost;

            return (
              <div
                key={upg.id}
                className={`medieval-subpanel p-4 flex flex-col justify-between gap-3 transition ${
                  isMax
                    ? 'border-amber-500/65 bg-gradient-to-b from-[#2b1e10] to-[#1a120a]'
                    : rank > 0
                    ? 'border-[#8a6436]'
                    : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`p-2 rounded-sm border shrink-0 ${
                          rank > 0
                            ? 'bg-[#3b2813] border-amber-500/60 text-amber-300'
                            : 'bg-[#171009] border-[#523b20] text-[#b59d7d]'
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-rpg font-bold text-[#f5e8d3] text-sm sm:text-base">
                          {upg.name}
                        </h3>
                        {rank > 0 && (
                          <span className="text-xs text-emerald-300 font-semibold">
                            Ativo: {upg.shortBonus(rank)}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold shrink-0 ${
                        isMax
                          ? 'bg-amber-500/20 text-amber-300 border-amber-400/60'
                          : 'bg-[#16100a] text-[#cbb596] border-[#543c20]'
                      }`}
                    >
                      Nv. {rank}/{upg.maxRank}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#c7b293] leading-snug">
                    {upg.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#543c20]/45 flex items-center justify-between gap-2">
                  {isMax ? (
                    <span className="font-rpg text-xs text-amber-300 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                      Grau Máximo Desbloqueado
                    </span>
                  ) : (
                    <>
                      <span className="font-rpg text-xs font-bold text-amber-300 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-400" />
                        Custo: {nextCost} Legado
                      </span>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => buyLegacyUpgrade(upg.id)}
                        className="px-3.5 py-1.5 medieval-btn-primary disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold"
                      >
                        Consagrar
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ABA 2: SALÃO DAS LENDAS (PANTEÃO DE HERÓIS) */}
      {tab === 'hall' && (
        <div className="space-y-3">
          {legacy.hallOfLegends.length === 0 ? (
            <div className="medieval-subpanel p-6 text-center space-y-2">
              <Shield className="w-8 h-8 text-amber-500/60 mx-auto" />
              <div className="font-rpg font-bold text-[#f5e8d3] text-sm">
                O Salão das Lendas aguarda seu primeiro nome
              </div>
              <p className="text-xs sm:text-sm text-[#baa282] italic max-w-md mx-auto">
                Quando um herói derrotar Malakor ou tombar heroicamente nas
                masmorras de Eldoria, sua crônica e seus Selos de Legado ficarão
                gravados aqui para sempre.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-1">
              {legacy.hallOfLegends.map((hero) => {
                const isVictory = hero.status === 'victory';
                const isFallen = hero.status === 'fallen';

                return (
                  <div
                    key={hero.runId}
                    className={`medieval-subpanel p-3.5 sm:p-4 border-l-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isVictory
                        ? 'border-l-amber-400 bg-[#261b0e]/90'
                        : isFallen
                        ? 'border-l-red-500'
                        : 'border-l-[#8c6b43]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold uppercase flex items-center gap-1 ${
                            isVictory
                              ? 'bg-amber-500/20 text-amber-300 border-amber-400/60'
                              : isFallen
                              ? 'bg-red-950/70 text-red-300 border-red-700/50'
                              : 'bg-[#21170e] text-[#cbb596] border-[#5e4425]'
                          }`}
                        >
                          {isVictory ? (
                            <>
                              <Crown className="w-3 h-3" />
                              Campeão de Eldoria
                            </>
                          ) : isFallen ? (
                            <>
                              <Skull className="w-3 h-3" />
                              Tombou em Combate
                            </>
                          ) : (
                            'Veterano Retirado'
                          )}
                        </span>
                        <span className="text-xs text-[#9c8669]">
                          {hero.dateLabel}
                        </span>
                      </div>

                      <div className="font-rpg font-bold text-base text-[#f6ead7] truncate">
                        {hero.name}{' '}
                        <span className="text-xs text-amber-300 font-normal">
                          • {hero.subClass} (Nv. {hero.level})
                        </span>
                      </div>

                      <div className="text-xs text-[#c7b293]">
                        Arma: <strong className="text-[#f0dfc6]">{hero.weaponName}</strong>
                        {hero.causeText ? ` — ${hero.causeText}` : ''}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#543c20]/45">
                      <span className="font-rpg text-xs font-bold text-amber-300 px-2.5 py-1 rounded-sm bg-[#2c1e0f] border border-amber-500/45 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-400" />+
                        {hero.legacyEarned} Legado
                      </span>
                      <span className="text-xs text-[#baa282]">
                        {hero.battlesWon} vitórias • {hero.choicesMade} decisões
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
