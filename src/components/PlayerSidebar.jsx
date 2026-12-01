import React, { useState } from 'react';
import {
  Heart,
  Droplets,
  Coins,
  Sword,
  Backpack,
  BookOpen,
  RotateCcw,
  ShieldAlert,
  GitBranch,
  Sparkles,
  AlertOctagon,
} from 'lucide-react';
import {
  useGameStore,
  getBlessingObjects,
} from '../store/useGameStore';
import { resolveWeaponData } from '../data/characterData';
import { RARITY_CONFIG } from '../data/dndContentData';

export default function PlayerSidebar() {
  const player = useGameStore((s) => s.player);
  const flags = useGameStore((s) => s.flags);
  const phase = useGameStore((s) => s.phase);
  const journal = useGameStore((s) => s.journal);
  const getEffectiveStats = useGameStore((s) => s.getEffectiveStats);
  const openInventoryModal = useGameStore((s) => s.openInventoryModal);
  const closeInventoryModal = useGameStore((s) => s.closeInventoryModal);
  const openSkillTreeModal = useGameStore((s) => s.openSkillTreeModal);
  const closeLevelUpModal = useGameStore((s) => s.closeLevelUpModal);
  const resetGame = useGameStore((s) => s.resetGame);

  const [activeTab, setActiveTab] = useState('stats'); // 'stats' | 'journal'
  const [mobileExpanded, setMobileExpanded] = useState(false);

  if (!player) return null;
  const eff = getEffectiveStats();
  const activeBlessings = getBlessingObjects(player);
  const hasEuryaleCurse = player.curses?.includes('euryale');

  const hpPct = Math.max(0, Math.min(100, (player.hp / eff.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (player.mp / eff.maxMp) * 100));
  const xpPct = Math.max(
    0,
    Math.min(100, (player.xp / player.xpToNext) * 100)
  );

  const resolvedWeapon = resolveWeaponData(player.weapon) || player.weapon;
  const activeSubClass = resolvedWeapon?.subClass || player.classInfo.name;
  const weaponRarity = resolvedWeapon?.rarity
    ? RARITY_CONFIG[resolvedWeapon.rarity]
    : null;

  return (
    <aside className="bg-stone-900/90 border border-stone-800 rounded-xl p-4 sm:p-5 shadow-xl flex flex-col gap-3.5 sm:gap-4">
      {/* Identificação e Nível */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-stone-100 leading-tight truncate">
            {player.name}
          </h2>
          <p className="text-[11px] sm:text-xs text-amber-400 font-medium mt-0.5 truncate">
            {activeSubClass} • Nível {player.level}
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-lg text-amber-300 text-xs font-bold shrink-0">
          <Coins className="w-3.5 h-3.5" />
          <span>{player.gold}</span>
        </div>
      </div>

      {/* Barras de HP, MP e XP */}
      <div className="space-y-2">
        {/* HP */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-red-300 font-medium flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 fill-red-500/40 text-red-400" />
              Vida
              {player.shield > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 rounded text-[10px]">
                  +{player.shield} Escudo
                </span>
              )}
            </span>
            <span className="text-stone-200 font-semibold text-xs">
              {player.hp} / {eff.maxHp}
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-950 rounded-full overflow-hidden border border-stone-800">
            <div
              className="h-full bg-gradient-to-r from-red-600 to-rose-500 transition-all duration-300"
              style={{ width: `${hpPct}%` }}
            />
          </div>
        </div>

        {/* MP */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-blue-300 font-medium flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 fill-blue-500/40 text-blue-400" />
              Mana
            </span>
            <span className="text-stone-200 font-semibold text-xs">
              {player.mp} / {eff.maxMp}
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-950 rounded-full overflow-hidden border border-stone-800">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-indigo-400 transition-all duration-300"
              style={{ width: `${mpPct}%` }}
            />
          </div>
        </div>

        {/* XP */}
        <div>
          <div className="flex justify-between text-[10px] sm:text-[11px] text-stone-400 mb-1">
            <span>Experiência (XP)</span>
            <span>
              {player.xp} / {player.xpToNext}
            </span>
          </div>
          <div className="w-full h-1.5 bg-stone-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Efeitos Especiais do Baralho das Surpresas (Cometa / Euríale) */}
      {(flags?.comet_active || hasEuryaleCurse) && (
        <div className="flex flex-wrap gap-1.5">
          {flags?.comet_active && (
            <span className="text-[10px] px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              O Cometa: vença a próxima luta para +1 Nível!
            </span>
          )}
          {hasEuryaleCurse && (
            <span className="text-[10px] px-2 py-1 rounded-lg bg-red-950/60 border border-red-700/50 text-red-200 font-semibold flex items-center gap-1">
              <AlertOctagon className="w-3 h-3 text-red-400" />
              Maldição de Euríale (-2 DEF)
            </span>
          )}
        </div>
      )}

      {/* Botões Rápidos: Inventário e Árvore de Habilidades */}
      {phase !== 'battle' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() =>
              phase === 'inventory' ? closeInventoryModal() : openInventoryModal()
            }
            className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition ${
              (player.unseenWeapons?.length || 0) > 0
                ? 'bg-purple-500/20 hover:bg-purple-500/30 border-purple-400 text-purple-200 shadow-md'
                : phase === 'inventory'
                ? 'bg-stone-800 border-amber-500/40 text-amber-200'
                : 'bg-stone-950/80 hover:bg-stone-800 border-stone-800 text-stone-300'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Backpack className="w-3.5 h-3.5 text-amber-400" />
              {phase === 'inventory'
                ? 'Fechar Inventário'
                : `Inventário (${player.weaponsOwned?.length || 1})`}
            </span>
            {(player.unseenWeapons?.length || 0) > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-purple-400 text-stone-950 text-[10px] font-extrabold">
                NOVA!
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              phase === 'levelup' ? closeLevelUpModal() : openSkillTreeModal()
            }
            className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition ${
              (player.skillPoints || 0) > 0
                ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400 text-amber-200 shadow-md shadow-amber-950/30'
                : phase === 'levelup'
                ? 'bg-stone-800 border-stone-600 text-stone-200'
                : 'bg-stone-950/80 hover:bg-stone-800 border-stone-800 text-stone-300'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-amber-400" />
              {phase === 'levelup' ? 'Fechar Árvore' : 'Árvore de Habilidades'}
            </span>
            {(player.skillPoints || 0) > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 text-[10px] font-extrabold">
                +{player.skillPoints} PH
              </span>
            )}
          </button>
        </div>
      )}

      {/* Botão de Toggle em Telas Pequenas */}
      <div className="lg:hidden pt-1">
        <button
          type="button"
          onClick={() => setMobileExpanded(!mobileExpanded)}
          className="w-full py-1.5 px-3 rounded-lg bg-stone-800/80 hover:bg-stone-700 text-stone-300 text-xs font-medium flex items-center justify-center gap-1.5 transition"
        >
          <span>
            {mobileExpanded
              ? 'Ocultar Ficha e Crônica'
              : 'Ver Ficha e Crônica'}
          </span>
        </button>
      </div>

      {/* Painel Expansível no Mobile / Sempre Visível no Desktop */}
      <div
        className={`space-y-3.5 ${mobileExpanded ? 'block' : 'hidden lg:block'}`}
      >
        {/* Navegação de Abas Enxuta (Ficha | Crônica) */}
        <div className="grid grid-cols-2 gap-1 bg-stone-950 p-1 rounded-lg border border-stone-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1.5 transition ${
              activeTab === 'stats'
                ? 'bg-stone-800 text-amber-300'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Sword className="w-3.5 h-3.5" />
            Ficha
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1.5 transition ${
              activeTab === 'journal'
                ? 'bg-stone-800 text-amber-300'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Crônica
          </button>
        </div>

        {/* Conteúdo da Aba: FICHA (Atributos, Arma Equipada e Bênçãos) */}
        {activeTab === 'stats' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-stone-950/70 border border-stone-800/80 rounded-lg p-2 flex justify-between">
                <span className="text-stone-400">FOR</span>
                <span className="font-bold text-stone-100">{eff.str}</span>
              </div>
              <div className="bg-stone-950/70 border border-stone-800/80 rounded-lg p-2 flex justify-between">
                <span className="text-stone-400">INT</span>
                <span className="font-bold text-stone-100">{eff.int}</span>
              </div>
              <div className="bg-stone-950/70 border border-stone-800/80 rounded-lg p-2 flex justify-between">
                <span className="text-stone-400">DES</span>
                <span className="font-bold text-stone-100">{eff.dex}</span>
              </div>
              <div className="bg-stone-950/70 border border-stone-800/80 rounded-lg p-2 flex justify-between">
                <span className="text-stone-400">DEF</span>
                <span className="font-bold text-stone-100">{eff.def}</span>
              </div>
            </div>

            {/* Arma Equipada */}
            <div className="bg-stone-950/70 border border-stone-800/80 rounded-lg p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold">
                  Arma Equipada
                </span>
                {weaponRarity && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded border font-semibold ${weaponRarity.badgeCls}`}
                  >
                    {weaponRarity.label}
                  </span>
                )}
              </div>
              <div
                className={`font-semibold mt-0.5 ${
                  weaponRarity ? weaponRarity.textCls : 'text-stone-100'
                }`}
              >
                {resolvedWeapon.name}
              </div>
              <div className="text-[11px] text-stone-400">
                {resolvedWeapon.type} • Crítico Total: {eff.critChance}%
              </div>
            </div>

            {/* Bênçãos Sobrenaturais (Cap. 7) */}
            {activeBlessings.length > 0 && (
              <div className="bg-amber-950/15 border border-amber-500/25 rounded-lg p-2.5 space-y-1.5">
                <div className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Bênçãos Divinas ({activeBlessings.length})
                </div>
                {activeBlessings.map((bl) => (
                  <div key={bl.id} className="text-[11px]">
                    <span className="font-semibold text-amber-200">
                      {bl.name}:{' '}
                    </span>
                    <span className="text-stone-400">{bl.description}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conteúdo da Aba: CRÔNICA */}
        {activeTab === 'journal' && (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1 text-xs">
            {journal
              .slice()
              .reverse()
              .map((entry) => (
                <div
                  key={entry.id}
                  className="bg-stone-950/70 border-l-2 border-amber-500/70 pl-3 py-2 pr-2 rounded-r-lg"
                >
                  <div className="font-semibold text-amber-300 text-[11px]">
                    {entry.title}
                  </div>
                  <p className="text-stone-300 mt-0.5 leading-relaxed">
                    {entry.text}
                  </p>
                </div>
              ))}
          </div>
        )}

        {/* Rodapé: Passiva & Botão Reiniciar */}
        <div className="pt-3 border-t border-stone-800 flex items-center justify-between text-[11px] text-stone-400">
          <span
            className="flex items-center gap-1 truncate"
            title={player.classInfo.passive.description}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            Passiva: {player.classInfo.passive.name}
          </span>
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'Deseja encerrar esta aventura e criar um novo personagem?'
                )
              ) {
                resetGame();
              }
            }}
            className="text-stone-400 hover:text-red-300 flex items-center gap-1 shrink-0 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Novo Herói
          </button>
        </div>
      </div>
    </aside>
  );
}
