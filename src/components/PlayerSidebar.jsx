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
import { resolveArmorData } from '../data/armorData';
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
  const unseenTotal =
    (player.unseenWeapons?.length || 0) + (player.unseenArmors?.length || 0);
  const eqHelm = resolveArmorData(player.equippedArmor?.helm);
  const eqChest = resolveArmorData(player.equippedArmor?.chest);
  const eqBoots = resolveArmorData(player.equippedArmor?.boots);

  return (
    <aside className="medieval-panel p-4 sm:p-5 flex flex-col gap-4">
      {/* Brasão de Identificação e Bolsa de Moedas */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#6e4f2a]/45">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-[#f5e8d3] leading-tight truncate">
            {player.name}
          </h2>
          <p className="font-rpg text-[11px] sm:text-xs text-amber-400 font-semibold mt-0.5 truncate">
            {activeSubClass} • Nível {player.level}
          </p>
        </div>
        <div
          className="flex items-center gap-1.5 bg-[#2a1c0e] border border-amber-600/50 px-2.5 py-1 rounded-sm text-amber-300 text-xs font-rpg font-bold shrink-0 shadow-inner"
          title="Peças de Ouro"
        >
          <Coins className="w-3.5 h-3.5 text-amber-400" />
          <span>{player.gold}</span>
        </div>
      </div>

      {/* Barras Forjadas de Vitalidade, Mana e Experiência */}
      <div className="space-y-2.5">
        {/* HP */}
        <div>
          <div className="flex justify-between text-xs sm:text-sm mb-1">
            <span className="font-rpg text-[11px] text-red-300 font-bold flex items-center gap-1 uppercase">
              <Heart className="w-3.5 h-3.5 fill-red-700/60 text-red-400" />
              Sangue
              {player.shield > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-cyan-950/80 border border-cyan-600/40 text-cyan-200 rounded-sm text-[10px]">
                  +{player.shield} Escudo
                </span>
              )}
            </span>
            <span className="text-[#f0dfc8] font-bold text-xs">
              {player.hp} / {eff.maxHp}
            </span>
          </div>
          <div className="w-full h-3 medieval-bar-track">
            <div
              className="h-full bg-gradient-to-r from-[#7f1d1d] via-[#b91c1c] to-[#dc2626] transition-all duration-300"
              style={{ width: `${hpPct}%` }}
            />
          </div>
        </div>

        {/* MP */}
        <div>
          <div className="flex justify-between text-xs sm:text-sm mb-1">
            <span className="font-rpg text-[11px] text-sky-300 font-bold flex items-center gap-1 uppercase">
              <Droplets className="w-3.5 h-3.5 fill-sky-700/60 text-sky-400" />
              Éter
            </span>
            <span className="text-[#f0dfc8] font-bold text-xs">
              {player.mp} / {eff.maxMp}
            </span>
          </div>
          <div className="w-full h-3 medieval-bar-track">
            <div
              className="h-full bg-gradient-to-r from-[#1e3a8a] via-[#2563eb] to-[#38bdf8] transition-all duration-300"
              style={{ width: `${mpPct}%` }}
            />
          </div>
        </div>

        {/* XP */}
        <div>
          <div className="flex justify-between text-xs text-[#bfa888] mb-1">
            <span>Experiência (XP)</span>
            <span className="font-semibold">
              {player.xp} / {player.xpToNext}
            </span>
          </div>
          <div className="w-full h-2 medieval-bar-track">
            <div
              className="h-full bg-gradient-to-r from-[#92400e] via-[#d97706] to-[#fbbf24] transition-all duration-300"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Efeitos Especiais do Baralho das Surpresas */}
      {(flags?.comet_active || hasEuryaleCurse) && (
        <div className="flex flex-wrap gap-1.5">
          {flags?.comet_active && (
            <span className="text-xs px-2.5 py-1 rounded-sm bg-[#2e1f0d] border border-amber-500/50 text-amber-200 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              O Cometa: vença a próxima luta para +1 Nível!
            </span>
          )}
          {hasEuryaleCurse && (
            <span className="text-xs px-2.5 py-1 rounded-sm bg-[#2c1010] border border-red-700/60 text-red-200 font-semibold flex items-center gap-1">
              <AlertOctagon className="w-3 h-3 text-red-400" />
              Maldição de Euríale (-2 DEF)
            </span>
          )}
        </div>
      )}

      {/* Atalhos Forjados: Inventário e Árvore de Habilidades */}
      {phase !== 'battle' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() =>
              phase === 'inventory' ? closeInventoryModal() : openInventoryModal()
            }
            className={`w-full py-2 px-3 text-xs font-bold flex items-center justify-between ${
              unseenTotal > 0
                ? 'medieval-btn border-amber-400 text-amber-200'
                : 'medieval-btn'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Backpack className="w-3.5 h-3.5 text-amber-400" />
              {phase === 'inventory' ? 'Fechar Inventário' : 'Inventário & Equip.'}
            </span>
            {unseenTotal > 0 && (
              <span className="px-2 py-0.5 rounded-sm bg-amber-400 text-[#191006] text-[10px] font-extrabold">
                +{unseenTotal} NOVO
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              phase === 'levelup' ? closeLevelUpModal() : openSkillTreeModal()
            }
            className={`w-full py-2 px-3 text-xs font-bold flex items-center justify-between ${
              (player.skillPoints || 0) > 0
                ? 'medieval-btn-primary'
                : 'medieval-btn'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" />
              {phase === 'levelup' ? 'Fechar Árvore' : 'Árvore de Habilidades'}
            </span>
            {(player.skillPoints || 0) > 0 && (
              <span className="px-2 py-0.5 rounded-sm bg-[#1c1106] text-amber-300 text-[10px] font-extrabold">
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
          className="w-full py-1.5 px-3 medieval-btn text-xs"
        >
          <span>
            {mobileExpanded ? 'Ocultar Ficha e Crônica' : 'Ver Ficha e Crônica'}
          </span>
        </button>
      </div>

      {/* Painel Expansível no Mobile / Sempre Visível no Desktop */}
      <div
        className={`space-y-3.5 ${mobileExpanded ? 'block' : 'hidden lg:block'}`}
      >
        {/* Abas Enxutas (Ficha | Crônica) */}
        <div className="grid grid-cols-2 gap-1 medieval-subpanel p-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`py-1.5 rounded-sm font-rpg font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === 'stats'
                ? 'bg-[#2c1f13] text-amber-300 border border-amber-600/40'
                : 'text-[#b59e7f] hover:text-amber-200'
            }`}
          >
            <Sword className="w-3.5 h-3.5" />
            Ficha
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`py-1.5 rounded-sm font-rpg font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === 'journal'
                ? 'bg-[#2c1f13] text-amber-300 border border-amber-600/40'
                : 'text-[#b59e7f] hover:text-amber-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Diário
          </button>
        </div>

        {/* Conteúdo da Aba: FICHA */}
        {activeTab === 'stats' && (
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div className="medieval-subpanel p-2.5 flex justify-between items-center">
                <span className="font-rpg text-[11px] text-[#baa282]">FOR</span>
                <span className="font-bold text-[#f5e7d0] text-base">
                  {eff.str}
                </span>
              </div>
              <div className="medieval-subpanel p-2.5 flex justify-between items-center">
                <span className="font-rpg text-[11px] text-[#baa282]">INT</span>
                <span className="font-bold text-[#f5e7d0] text-base">
                  {eff.int}
                </span>
              </div>
              <div className="medieval-subpanel p-2.5 flex justify-between items-center">
                <span className="font-rpg text-[11px] text-[#baa282]">DES</span>
                <span className="font-bold text-[#f5e7d0] text-base">
                  {eff.dex}
                </span>
              </div>
              <div className="medieval-subpanel p-2.5 flex justify-between items-center">
                <span className="font-rpg text-[11px] text-[#baa282]">DEF</span>
                <span className="font-bold text-[#f5e7d0] text-base">
                  {eff.def}
                </span>
              </div>
            </div>

            {/* Arma Equipada */}
            <div className="medieval-subpanel p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-rpg text-[10px] uppercase tracking-wider text-amber-400 font-bold">
                  Armamento Empunhado
                </span>
                {weaponRarity && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-sm border font-semibold ${weaponRarity.badgeCls}`}
                  >
                    {weaponRarity.label}
                  </span>
                )}
              </div>
              <div
                className={`font-rpg font-bold mt-1 text-sm ${
                  weaponRarity ? weaponRarity.textCls : 'text-[#f5e8d3]'
                }`}
              >
                {resolvedWeapon.name}
              </div>
              <div className="text-xs text-[#baa282] italic mt-0.5">
                {resolvedWeapon.type} • Crítico: {eff.critChance}%
              </div>
              {(eqHelm || eqChest || eqBoots) && (
                <div className="mt-2 pt-2 border-t border-[#543c20]/45 space-y-0.5 text-xs">
                  {eqHelm && (
                    <div className="truncate text-[#dfd0b8]">
                      <span className="text-[#9c8669]">Elmo: </span>
                      {eqHelm.name}
                    </div>
                  )}
                  {eqChest && (
                    <div className="truncate text-[#dfd0b8]">
                      <span className="text-[#9c8669]">Armadura: </span>
                      {eqChest.name}
                    </div>
                  )}
                  {eqBoots && (
                    <div className="truncate text-[#dfd0b8]">
                      <span className="text-[#9c8669]">Botas: </span>
                      {eqBoots.name}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bênçãos Sobrenaturais */}
            {activeBlessings.length > 0 && (
              <div className="bg-[#291d0e] border border-amber-600/35 rounded-sm p-3 space-y-1.5">
                <div className="font-rpg text-[10px] uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Bênçãos Divinas ({activeBlessings.length})
                </div>
                {activeBlessings.map((bl) => (
                  <div key={bl.id} className="text-xs">
                    <span className="font-bold text-amber-200">
                      {bl.name}:{' '}
                    </span>
                    <span className="text-[#d6c3a8]">{bl.description}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conteúdo da Aba: DIÁRIO / CRÔNICA */}
        {activeTab === 'journal' && (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1 text-xs sm:text-sm">
            {journal
              .slice()
              .reverse()
              .map((entry) => (
                <div
                  key={entry.id}
                  className="medieval-subpanel border-l-2 border-l-amber-500 pl-3 py-2 pr-2.5"
                >
                  <div className="font-rpg font-bold text-amber-300 text-[11px]">
                    {entry.title}
                  </div>
                  <p className="text-[#dfd0b8] mt-0.5 leading-relaxed">
                    {entry.text}
                  </p>
                </div>
              ))}
          </div>
        )}

        {/* Rodapé: Passiva & Novo Herói */}
        <div className="pt-3 border-t border-[#6e4f2a]/45 flex items-center justify-between text-xs text-[#baa282]">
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
                  'Deseja encerrar esta aventura e forjar um novo personagem?'
                )
              ) {
                resetGame();
              }
            }}
            className="font-rpg text-[11px] text-[#cbb393] hover:text-red-300 flex items-center gap-1 shrink-0 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Novo Herói
          </button>
        </div>
      </div>
    </aside>
  );
}
