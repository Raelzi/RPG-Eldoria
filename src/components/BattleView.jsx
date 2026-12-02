import React, { useEffect, useRef, useState } from 'react';
import {
  Sword,
  Zap,
  FlaskConical,
  Footprints,
  Skull,
  Shield,
  Flame,
} from 'lucide-react';
import {
  useGameStore,
  getSkillRank,
  getEffectiveSkillCost,
  getSummonStats,
} from '../store/useGameStore';
import {
  SKILLS,
  ITEMS_CATALOG,
  getWeaponArchetype,
  resolveWeaponData,
} from '../data/characterData';

export default function BattleView() {
  const player = useGameStore((s) => s.player);
  const battle = useGameStore((s) => s.battle);
  const performBasicAttack = useGameStore((s) => s.performBasicAttack);
  const performSkill = useGameStore((s) => s.performSkill);
  const useBattleItem = useGameStore((s) => s.useBattleItem);
  const attemptFlee = useGameStore((s) => s.attemptFlee);

  const [actionPanel, setActionPanel] = useState('skills'); // 'skills' | 'items'
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [battle?.logs]);

  if (!battle || !player) return null;

  const { enemy, turnCount, logs, isRandomEncounter, minions = 0 } = battle;
  const enemyHpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
  const summonInfo = getSummonStats(player);

  const resolvedWeapon = resolveWeaponData(player.weapon) || player.weapon;
  const activeArchetype = getWeaponArchetype(resolvedWeapon);
  const showMinionBar =
    activeArchetype === 'necro_grimoire' ||
    resolvedWeapon?.allowsNecromancy ||
    minions > 0;

  const availableBattleItems = Object.entries(ITEMS_CATALOG).filter(
    ([id]) => (player.inventory[id] || 0) > 0
  );

  const statusLabels = {
    burn: {
      text: 'Queimando',
      cls: 'bg-orange-950/70 text-orange-300 border-orange-600/40',
    },
    poison: {
      text: 'Envenenado',
      cls: 'bg-emerald-950/70 text-emerald-300 border-emerald-600/40',
    },
    bleed: {
      text: 'Sangrando',
      cls: 'bg-red-950/70 text-red-300 border-red-600/40',
    },
    stun: {
      text: 'Atordoado',
      cls: 'bg-yellow-950/70 text-yellow-300 border-yellow-600/40',
    },
    weaken: {
      text: 'Enfraquecido',
      cls: 'bg-sky-950/70 text-sky-300 border-sky-600/40',
    },
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Arena do Inimigo em Pedra e Ferro */}
      <div
        className={`medieval-panel p-4 sm:p-6 ${
          enemy.isBoss ? 'border-red-700/80' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`font-rpg text-[10px] sm:text-xs uppercase tracking-widest font-bold px-2.5 py-0.5 rounded-sm border ${
                enemy.isBoss
                  ? 'bg-[#361110] text-red-300 border-red-600/50'
                  : 'bg-[#2d1f0e] text-amber-300 border-amber-600/40'
              }`}
            >
              {enemy.isBoss
                ? '⚔ Confronto Decisivo'
                : isRandomEncounter
                ? '⚔ Emboscada'
                : '⚔ Duelo'}
            </span>
            {enemy.creatureType && (
              <span className="font-rpg text-[10px] sm:text-xs px-2.5 py-0.5 rounded-sm bg-[#140e09] border border-[#6b4d29] text-[#decbb0] font-bold">
                {enemy.creatureType} • ND {enemy.ndLabel || '1'}
              </span>
            )}
          </div>
          <span className="font-rpg text-xs text-[#c7b090] font-bold">
            Turno {turnCount}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 sm:w-14 h-12 sm:h-14 rounded-sm flex items-center justify-center border-2 shrink-0 shadow-inner ${
                enemy.isBoss
                  ? 'bg-[#2b0e0d] border-red-600/60 text-red-400'
                  : 'bg-[#1a120b] border-[#78562b] text-amber-400'
              }`}
            >
              {enemy.isBoss ? (
                <Flame className="w-6 sm:w-8 h-6 sm:h-8" />
              ) : (
                <Skull className="w-5 sm:w-7 h-5 sm:h-7" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-bold text-[#f6ead7] truncate">
                {enemy.name}{' '}
                <span className="text-xs sm:text-sm font-normal text-[#bda686]">
                  (Nv. {enemy.level})
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-[#c2ac8d] italic truncate">
                {enemy.title}
              </p>
            </div>
          </div>

          <div className="flex gap-2 sm:gap-3 text-xs self-start sm:self-auto">
            <div className="medieval-subpanel px-3 py-1.5">
              <span className="font-rpg text-[10px] text-[#baa282]">ATK: </span>
              <strong className="text-red-300 text-sm">{enemy.atk}</strong>
            </div>
            <div className="medieval-subpanel px-3 py-1.5">
              <span className="font-rpg text-[10px] text-[#baa282]">DEF: </span>
              <strong className="text-[#f2e2ca] text-sm">{enemy.def}</strong>
            </div>
          </div>
        </div>

        {/* Barra de Vida do Inimigo */}
        <div className="mt-4 sm:mt-5">
          <div className="flex justify-between text-xs mb-1">
            <span className="font-rpg text-[11px] text-[#d6c2a5] uppercase font-bold">
              Vitalidade do Adversário
            </span>
            <span className="font-bold text-red-300 text-xs">
              {enemy.hp} / {enemy.maxHp} HP
            </span>
          </div>
          <div className="w-full h-3.5 medieval-bar-track">
            <div
              className="h-full bg-gradient-to-r from-[#7f1d1d] via-[#dc2626] to-[#d97706] transition-all duration-300"
              style={{ width: `${enemyHpPct}%` }}
            />
          </div>
        </div>

        {enemy.statuses?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {enemy.statuses.map((st, i) => {
              const info = statusLabels[st.type] || {
                text: st.type,
                cls: 'bg-[#241a11] text-[#e8d8bf]',
              };
              return (
                <span
                  key={i}
                  className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold ${info.cls}`}
                >
                  {info.text} ({st.duration}t)
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Legião Invocada (Necromante) */}
      {showMinionBar && (
        <div className="bg-[#112218] border border-emerald-700/50 rounded-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-inner">
          <div className="flex items-center gap-2">
            <Skull className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <div className="font-rpg text-xs font-bold text-emerald-200">
                Legião Necromântica ({minions}/{summonInfo.maxMinions}{' '}
                Esqueletos)
              </div>
              <div className="text-xs text-[#bdd1c4]">
                Cada esqueleto ataca todo turno causando{' '}
                <strong className="text-emerald-300">
                  {summonInfo.minDmg}–{summonInfo.maxDmg}
                </strong>{' '}
                de dano direto
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: summonInfo.maxMinions }).map((_, idx) => {
              const active = idx < minions;
              return (
                <div
                  key={idx}
                  className={`font-rpg px-2.5 py-1 rounded-sm border text-[11px] font-bold flex items-center gap-1 ${
                    active
                      ? 'bg-emerald-900/50 border-emerald-400 text-emerald-200'
                      : 'bg-[#0e1511] border-emerald-950 text-[#5f7868]'
                  }`}
                >
                  <Skull className="w-3.5 h-3.5" />
                  <span>#{idx + 1}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pergaminho de Registro da Batalha */}
      <div className="medieval-subpanel p-3.5 sm:p-4 h-36 sm:h-48 overflow-y-auto space-y-1.5 text-sm sm:text-base">
        {logs.map((line, index) => (
          <div
            key={index}
            className={`${
              index === logs.length - 1
                ? 'text-amber-200 font-bold'
                : 'text-[#bba689]'
            }`}
          >
            {line}
          </div>
        ))}
        <div ref={logEndRef} />
      </div>

      {/* Comandos de Turno do Herói */}
      <div className="medieval-panel p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-rpg text-xs uppercase tracking-widest text-amber-400 font-bold">
            Ordens de Combate
          </h3>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setActionPanel('skills')}
              className={`font-rpg px-3 py-1 rounded-sm text-xs font-bold border transition ${
                actionPanel === 'skills'
                  ? 'bg-[#362515] text-amber-200 border-amber-500/60'
                  : 'bg-[#140e09] text-[#a89274] border-[#523b20]'
              }`}
            >
              Técnicas
            </button>
            <button
              type="button"
              onClick={() => setActionPanel('items')}
              className={`font-rpg px-3 py-1 rounded-sm text-xs font-bold border transition flex items-center gap-1 ${
                actionPanel === 'items'
                  ? 'bg-[#162b1e] text-emerald-200 border-emerald-500/60'
                  : 'bg-[#140e09] text-[#a89274] border-[#523b20]'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Alquimia ({availableBattleItems.length})
            </button>
          </div>
        </div>

        {/* Botões Principais: Golpe de Arma e Retirada */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={performBasicAttack}
            className="sm:col-span-2 p-3.5 medieval-btn-primary text-left flex items-center justify-between group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-sm bg-[#291807]/85 text-amber-300 shrink-0">
                <Sword className="w-4 sm:w-5 h-4 sm:h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-rpg font-extrabold text-[#1a0f05] text-sm sm:text-base truncate">
                  Golpear com {resolvedWeapon.name}
                </div>
                <div className="font-sans text-xs text-[#3b2209] font-semibold">
                  Sem custo • Regenera +
                  {5 + (resolvedWeapon?.magicPassive?.bonusMpOnAttack || 0)}{' '}
                  Éter
                </div>
              </div>
            </div>
            <span className="font-rpg text-xs font-extrabold text-[#1a0f05] shrink-0 ml-2 uppercase">
              Atacar
            </span>
          </button>

          <button
            type="button"
            disabled={enemy.isBoss}
            onClick={attemptFlee}
            className="p-3.5 medieval-btn disabled:opacity-40 disabled:cursor-not-allowed text-left flex items-center gap-2.5"
          >
            <Footprints className="w-4 sm:w-5 h-4 sm:h-5 text-amber-400 shrink-0" />
            <div>
              <div className="font-rpg font-bold text-[#f2e2ca] text-xs sm:text-sm">
                {enemy.isBoss ? 'Sem Retirada' : 'Recuar'}
              </div>
              <div className="font-sans text-xs text-[#b59d7e] italic">
                Teste de Destreza
              </div>
            </div>
          </button>
        </div>

        {/* Painel de Habilidades ou Poções */}
        {actionPanel === 'skills' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-3 border-t border-[#6e4f2a]/40">
            {player.skills.map((skId) => {
              const sk = SKILLS.find((s) => s.id === skId);
              if (!sk) return null;
              const rank = getSkillRank(player, skId) || 1;
              const effCost = getEffectiveSkillCost(player, sk);
              const enoughMp = player.mp >= effCost;
              const isWeaponBlocked = Boolean(
                sk.requiresWeapon && activeArchetype !== sk.requiresWeapon
              );
              const isSummonCapReached =
                sk.type === 'summon' && minions >= summonInfo.maxMinions;
              const canUse =
                enoughMp && !isWeaponBlocked && !isSummonCapReached;

              return (
                <button
                  key={sk.id}
                  type="button"
                  disabled={!canUse}
                  onClick={() => performSkill(sk.id)}
                  className={`p-3.5 rounded-sm border text-left transition ${
                    isWeaponBlocked || isSummonCapReached
                      ? 'opacity-45 cursor-not-allowed bg-[#120d08] border-[#3d2b17]'
                      : !enoughMp
                      ? 'opacity-50 cursor-not-allowed medieval-subpanel'
                      : 'medieval-subpanel hover:bg-[#291d12] hover:border-amber-500/65 active:translate-y-[1px]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-rpg font-bold text-[#f5e8d3] text-xs sm:text-sm flex items-center gap-1.5 truncate">
                      {sk.type === 'buff' ? (
                        <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
                      ) : sk.type === 'summon' ? (
                        <Skull className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                      <span className="truncate">{sk.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-sm bg-[#332211] border border-amber-600/40 text-amber-300 font-bold shrink-0">
                        Nv.{rank}
                      </span>
                    </span>
                    <span
                      className={`font-rpg text-[11px] px-2 py-0.5 rounded-sm font-bold shrink-0 ${
                        !enoughMp
                          ? 'bg-red-950/70 text-red-300 border border-red-800/40'
                          : 'bg-sky-950/70 text-sky-300 border border-sky-700/40'
                      }`}
                    >
                      {effCost} MP
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#c7b293] mt-1 leading-snug">
                    {sk.description}
                  </p>
                  {isSummonCapReached && (
                    <div className="mt-1 font-rpg text-[10px] font-bold text-emerald-400">
                      ✓ Legião Máxima ativa ({minions}/{summonInfo.maxMinions})
                    </div>
                  )}
                  {isWeaponBlocked && (
                    <div className="mt-1 font-rpg text-[10px] font-bold text-amber-400/90">
                      🔒 Incompatível com {resolvedWeapon?.name}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ) : availableBattleItems.length === 0 ? (
          <div className="pt-3 border-t border-[#6e4f2a]/40 text-sm text-[#b8a182] italic text-center py-3">
            Nenhum frasco alquímico restante no bornal.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 pt-3 border-t border-[#6e4f2a]/40">
            {availableBattleItems.map(([id, item]) => {
              const qty = player.inventory[id] || 0;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={qty <= 0}
                  onClick={() => useBattleItem(id)}
                  className="p-3 medieval-subpanel hover:bg-[#19281d] hover:border-emerald-500/55 disabled:opacity-40 text-left transition"
                >
                  <div className="flex justify-between items-center gap-1">
                    <span className="font-rpg font-bold text-[#f4e6cf] text-xs truncate">
                      {item.name}
                    </span>
                    <span className="font-rpg text-xs font-bold text-amber-400 shrink-0">
                      x{qty}
                    </span>
                  </div>
                  <p className="text-xs text-[#c2ac8d] mt-1 leading-tight">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
