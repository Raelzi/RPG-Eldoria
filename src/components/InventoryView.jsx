import React, { useEffect, useMemo, useState } from 'react';
import {
  Sword,
  CheckCircle2,
  Lock,
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Coins,
  Gem,
  FlaskConical,
  Sparkles,
  Scale,
} from 'lucide-react';
import {
  useGameStore,
  computeStatsWithWeapon,
} from '../store/useGameStore';
import {
  ITEMS_CATALOG,
  SKILLS,
  STARTING_WEAPONS,
  getWeaponArchetype,
  getWeaponCompatibleClasses,
  isWeaponCompatible,
  resolveWeaponData,
} from '../data/characterData';
import {
  CLASS_GROUPS,
  CLASS_LABELS,
  MAX_ATTUNED_RELICS,
  RARITY_CONFIG,
} from '../data/dndContentData';

const STAT_ROWS = [
  { key: 'str', label: 'Força (FOR)', suffix: '' },
  { key: 'int', label: 'Inteligência (INT)', suffix: '' },
  { key: 'dex', label: 'Destreza (DES)', suffix: '' },
  { key: 'def', label: 'Defesa (DEF)', suffix: '' },
  { key: 'maxHp', label: 'Vida Máxima (HP)', suffix: '' },
  { key: 'maxMp', label: 'Mana Máxima (MP)', suffix: '' },
  { key: 'critChance', label: 'Chance Crítica', suffix: '%' },
];

const SCALING_LABELS = {
  str: 'Força (FOR)',
  int: 'Inteligência (INT)',
  dex: 'Destreza (DES)',
};

export default function InventoryView() {
  const player = useGameStore((s) => s.player);
  const lastOutcome = useGameStore((s) => s.lastOutcome);
  const equipWeapon = useGameStore((s) => s.equipWeapon);
  const sellWeapon = useGameStore((s) => s.sellWeapon);
  const markWeaponsSeen = useGameStore((s) => s.markWeaponsSeen);
  const toggleRelicAttunement = useGameStore((s) => s.toggleRelicAttunement);
  const useItemOutOfBattle = useGameStore((s) => s.useItemOutOfBattle);
  const closeInventoryModal = useGameStore((s) => s.closeInventoryModal);

  const [subTab, setSubTab] = useState('weapons'); // 'weapons' | 'relics' | 'potions'
  const [classFilter, setClassFilter] = useState('all'); // 'all' | 'mine' | 'warrior' | 'mage' | 'rogue' | 'paladin'
  const [selectedWeaponId, setSelectedWeaponId] = useState(null);

  const resolvedWeapons = useMemo(() => {
    if (!player?.weaponsOwned) return [];
    return player.weaponsOwned.map((w) => resolveWeaponData(w));
  }, [player?.weaponsOwned]);

  const equippedWeapon = useMemo(
    () => resolveWeaponData(player?.weapon),
    [player?.weapon]
  );

  useEffect(() => {
    if (!resolvedWeapons.length) return;
    const stillExists = resolvedWeapons.some((w) => w.id === selectedWeaponId);
    if (stillExists) return;

    const unseenId = player?.unseenWeapons?.[player.unseenWeapons.length - 1];
    const unseenMatch = unseenId
      ? resolvedWeapons.find((w) => w.id === unseenId)
      : null;
    const firstUnequipped = resolvedWeapons.find(
      (w) => w.id !== equippedWeapon?.id
    );

    setSelectedWeaponId(
      (unseenMatch || firstUnequipped || equippedWeapon || resolvedWeapons[0]).id
    );
  }, [resolvedWeapons, selectedWeaponId, equippedWeapon, player?.unseenWeapons]);

  useEffect(() => {
    return () => {
      markWeaponsSeen();
    };
  }, [markWeaponsSeen]);

  if (!player || !equippedWeapon) return null;

  const playerClassId = player.classInfo.id;
  const playerClassLabel = CLASS_LABELS[playerClassId] || player.classInfo.name;
  const selectedWeapon =
    resolvedWeapons.find((w) => w.id === selectedWeaponId) || equippedWeapon;

  // Ordena os grupos de classes colocando a classe atual do herói em primeiro lugar!
  const orderedClassGroups = [
    ...CLASS_GROUPS.filter((g) => g.classId === playerClassId),
    ...CLASS_GROUPS.filter((g) => g.classId !== playerClassId),
  ].filter((g) => {
    if (classFilter === 'all') return true;
    if (classFilter === 'mine') return g.classId === playerClassId;
    return g.classId === classFilter;
  });

  const currentHeroStats = computeStatsWithWeapon(player, equippedWeapon);
  const previewHeroStats = computeStatsWithWeapon(player, selectedWeapon);

  const isSelectedEquipped = selectedWeapon.id === equippedWeapon.id;
  const isSelectedCompatible = isWeaponCompatible(
    selectedWeapon,
    playerClassId
  );
  const isSelectedStarter = STARTING_WEAPONS.some(
    (w) => w.id === selectedWeapon.id
  );
  const selectedAllowedClasses = getWeaponCompatibleClasses(selectedWeapon).map(
    (cid) => CLASS_LABELS[cid] || cid
  );

  const selectedArchetype = getWeaponArchetype(selectedWeapon);
  const selectedArchetypeSkills = SKILLS.filter(
    (s) => s.requiresWeapon === selectedArchetype
  );

  const selectedRarity =
    RARITY_CONFIG[selectedWeapon.rarity || 'comum'] || RARITY_CONFIG.comum;
  const equippedRarity =
    RARITY_CONFIG[equippedWeapon.rarity || 'comum'] || RARITY_CONFIG.comum;

  const relicsOwned = player.relicsOwned || [];
  const attunedIds = player.attunedRelics || [];

  const renderWeaponCard = (wpn) => {
    const isEq = wpn.id === equippedWeapon.id;
    const isSel = wpn.id === selectedWeapon.id;
    const compat = isWeaponCompatible(wpn, playerClassId);
    const isUnseen = player.unseenWeapons?.includes(wpn.id);
    const rConf = RARITY_CONFIG[wpn.rarity || 'comum'] || RARITY_CONFIG.comum;

    const bonusSummary = Object.entries(wpn.bonuses || {})
      .filter(([, val]) => val !== 0)
      .map(([k, val]) => {
        const shortNames = {
          str: 'FOR',
          int: 'INT',
          dex: 'DES',
          def: 'DEF',
          maxHp: 'HP',
          maxMp: 'MP',
          critChance: '% Crít',
        };
        return `+${val}${k === 'critChance' ? '' : ' '}${shortNames[k] || k}`;
      })
      .join(' • ');

    return (
      <div
        key={wpn.id}
        onClick={() => setSelectedWeaponId(wpn.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            setSelectedWeaponId(wpn.id);
          }
        }}
        className={`p-3.5 sm:p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between gap-3 ${
          isSel
            ? 'bg-stone-800/85 border-amber-400 shadow-lg ring-1 ring-amber-400/30'
            : 'bg-stone-950/75 hover:bg-stone-900 border-stone-800 hover:border-stone-600'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${rConf.badgeCls}`}
              >
                {rConf.label}
              </span>
              {wpn.subClass && (
                <span className="text-[10px] px-2 py-0.5 rounded bg-stone-800 text-amber-200 border border-stone-700 font-semibold">
                  {wpn.subClass}
                </span>
              )}
              {isEq && (
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  Equipada
                </span>
              )}
              {isUnseen && (
                <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500 text-stone-950 font-extrabold">
                  NOVA!
                </span>
              )}
            </div>

            <span
              className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold flex items-center gap-1 ${
                compat
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                  : 'bg-red-500/15 text-red-300 border-red-500/35'
              }`}
            >
              {compat ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  Compatível
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3" />
                  Incompatível
                </>
              )}
            </span>
          </div>

          <div className={`font-bold text-base ${rConf.textCls}`}>
            {wpn.name}
          </div>

          <div className="text-[11px] text-amber-200/90 font-medium">
            {bonusSummary || 'Sem bônus adicionais'}
          </div>

          <p className="text-[11px] text-stone-400 line-clamp-2 leading-snug">
            {wpn.description}
          </p>
        </div>

        <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-stone-400 truncate">
            Ramo:{' '}
            <strong className="text-stone-200">
              {wpn.subClass || CLASS_LABELS[wpn.classId] || 'Geral'}
            </strong>
          </span>

          {!isEq && compat ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                equipWeapon(wpn.id);
              }}
              className="px-2.5 py-1 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/40 font-bold shrink-0 transition"
            >
              Equipar
            </button>
          ) : (
            <span className="text-amber-400 font-semibold shrink-0">
              {isSel ? 'Comparando' : 'Comparar →'}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 animate-fade-in">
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

      <div className="bg-stone-900/95 border border-stone-800 rounded-2xl p-4 sm:p-6 md:p-7 shadow-2xl space-y-6">
        {/* Cabeçalho */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-800">
          <div>
            <span className="text-[10px] sm:text-xs uppercase tracking-widest text-amber-400 font-bold">
              Inventário & Arsenal por Classe
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-100 mt-0.5">
              Equipamentos de {player.name}
            </h2>
            <p className="text-xs sm:text-sm text-stone-400 mt-0.5">
              Sua Classe:{' '}
              <strong className="text-amber-300">{playerClassLabel}</strong> •
              Armas separadas por especialização.
            </p>
          </div>

          <button
            type="button"
            onClick={closeInventoryModal}
            className="self-start sm:self-center px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar à História</span>
          </button>
        </div>

        {/* Sub-abas do Inventário */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('weapons')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border flex items-center gap-2 transition ${
              subTab === 'weapons'
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            <Sword className="w-4 h-4" />
            <span>Armas ({resolvedWeapons.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('relics')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border flex items-center gap-2 transition ${
              subTab === 'relics'
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            <Gem className="w-4 h-4" />
            <span>
              Relíquias ({attunedIds.length}/{MAX_ATTUNED_RELICS})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('potions')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border flex items-center gap-2 transition ${
              subTab === 'potions'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>Poções & Consumíveis</span>
          </button>
        </div>

        {/* ================= ABA 1: ARMAS & COMPARADOR ================= */}
        {subTab === 'weapons' && (
          <div className="space-y-6">
            {/* 1. SELEÇÃO DE ARMAS SEPARADAS POR CLASSE & ESPECIALIZAÇÃO */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs uppercase tracking-widest text-stone-400 font-bold">
                  Selecione uma Arma por Classe & Especialização
                </h3>

                <div className="flex flex-wrap gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setClassFilter('all')}
                    className={`px-2.5 py-1 rounded-lg border font-medium transition ${
                      classFilter === 'all'
                        ? 'bg-stone-800 border-amber-500/50 text-amber-300'
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    Todas ({resolvedWeapons.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setClassFilter('mine')}
                    className={`px-2.5 py-1 rounded-lg border font-medium transition ${
                      classFilter === 'mine'
                        ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300'
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    ✓ Sua Classe (
                    {
                      resolvedWeapons.filter((w) => w.classId === playerClassId)
                        .length
                    }
                    )
                  </button>
                  {CLASS_GROUPS.map((grp) => {
                    const count = resolvedWeapons.filter(
                      (w) => w.classId === grp.classId
                    ).length;
                    return (
                      <button
                        key={grp.classId}
                        type="button"
                        onClick={() => setClassFilter(grp.classId)}
                        className={`px-2.5 py-1 rounded-lg border font-medium transition ${
                          classFilter === grp.classId
                            ? 'bg-stone-800 border-amber-400 text-amber-200'
                            : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        {grp.label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-5">
                {orderedClassGroups.map((grp) => {
                  const groupWeapons = resolvedWeapons.filter(
                    (w) => w.classId === grp.classId
                  );
                  if (groupWeapons.length === 0 && classFilter === 'all') {
                    return null;
                  }

                  const isOwnClass = grp.classId === playerClassId;

                  return (
                    <div
                      key={grp.classId}
                      className={`rounded-2xl p-4 sm:p-5 border space-y-4 ${
                        isOwnClass
                          ? 'bg-emerald-950/10 border-emerald-500/30'
                          : 'bg-stone-950/50 border-stone-800'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-800/80">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-base sm:text-lg text-stone-100">
                            {grp.label}
                          </h4>
                          {isOwnClass ? (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                              Sua Classe
                            </span>
                          ) : (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/30 font-semibold">
                              Outra Classe
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-stone-400">
                          {groupWeapons.length} arma
                          {groupWeapons.length === 1 ? '' : 's'} no inventário
                        </span>
                      </div>

                      {groupWeapons.length === 0 ? (
                        <p className="text-xs text-stone-500 py-2">
                          Você não possui armas de {grp.label} no inventário no
                          momento.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {grp.subClasses.map((subName) => {
                            const subWeapons = groupWeapons.filter(
                              (w) => w.subClass === subName
                            );
                            if (subWeapons.length === 0) return null;

                            return (
                              <div key={subName} className="space-y-2">
                                <div className="text-xs uppercase tracking-wider font-bold text-amber-300 flex items-center gap-1.5">
                                  <Sword className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Especialização: {subName}</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {subWeapons.map((wpn) =>
                                    renderWeaponCard(wpn)
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. PAINEL DE COMPARAÇÃO DIRETA */}
            <div className="bg-stone-950/85 border border-stone-800 rounded-2xl p-4 sm:p-5 space-y-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-300 font-bold">
                <Scale className="w-4 h-4 text-amber-400" />
                <span>Comparador de Armas (Equipada vs. Selecionada)</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Arma Equipada */}
                <div className="p-3.5 rounded-xl bg-stone-900/90 border border-amber-500/35 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                      Equipada • {equippedWeapon.subClass || 'Padrão'}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${equippedRarity.badgeCls}`}
                    >
                      {equippedRarity.label}
                    </span>
                  </div>
                  <div className={`text-base sm:text-lg font-bold ${equippedRarity.textCls}`}>
                    {equippedWeapon.name}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {equippedWeapon.type} • Escala com{' '}
                    <strong className="text-stone-200">
                      {SCALING_LABELS[equippedWeapon.scalingStat] || 'FOR'}
                    </strong>
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    {equippedWeapon.description}
                  </p>
                </div>

                {/* Arma Selecionada */}
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isSelectedEquipped
                      ? 'bg-stone-900/60 border-stone-700'
                      : isSelectedCompatible
                      ? 'bg-emerald-950/15 border-emerald-500/40'
                      : 'bg-red-950/15 border-red-500/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-stone-800 text-stone-300 font-bold">
                      {isSelectedEquipped
                        ? `Equipada • ${selectedWeapon.subClass || ''}`
                        : `Selecionada • ${selectedWeapon.subClass || ''}`}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${selectedRarity.badgeCls}`}
                    >
                      {selectedRarity.label}
                    </span>
                  </div>
                  <div className={`text-base sm:text-lg font-bold ${selectedRarity.textCls}`}>
                    {selectedWeapon.name}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {selectedWeapon.type} • Escala com{' '}
                    <strong className="text-stone-200">
                      {SCALING_LABELS[selectedWeapon.scalingStat] || 'FOR'}
                    </strong>
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    {selectedWeapon.description}
                  </p>
                </div>
              </div>

              {/* Banner de Compatibilidade e Subclasse */}
              <div
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isSelectedCompatible
                    ? 'bg-emerald-950/30 border-emerald-500/35'
                    : 'bg-red-950/30 border-red-500/40'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold">
                    {isSelectedCompatible ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="text-emerald-300">
                          Compatível com {playerClassLabel} (Ramo{' '}
                          {selectedWeapon.subClass})
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-red-400 shrink-0" />
                        <span className="text-red-300">
                          Incompatível com {playerClassLabel}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="text-[11px] sm:text-xs text-stone-300">
                    <span className="text-stone-400">Exclusiva de: </span>
                    <strong className="text-stone-100">
                      {selectedAllowedClasses.join(' • ')}
                      {selectedWeapon.subClass
                        ? ` (${selectedWeapon.subClass})`
                        : ''}
                    </strong>
                  </div>

                  {selectedArchetypeSkills.length > 0 && (
                    <div className="text-[11px] text-stone-400">
                      Habilidades do Ramo {selectedWeapon.subClass}:{' '}
                      <strong className="text-purple-300">
                        {selectedArchetypeSkills.map((s) => s.name).join(' e ')}
                      </strong>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!isSelectedStarter && !isSelectedEquipped && (
                    <button
                      type="button"
                      onClick={() => sellWeapon(selectedWeapon.id)}
                      className="px-3 py-2 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-600/40 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition"
                      title="Vender esta arma por moedas de ouro"
                    >
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      <span>Vender (+{selectedWeapon.sellPrice || 55} Ouro)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isSelectedEquipped || !isSelectedCompatible}
                    onClick={() => equipWeapon(selectedWeapon.id)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                      isSelectedEquipped
                        ? 'bg-stone-800 border-stone-700 text-stone-400 cursor-default'
                        : !isSelectedCompatible
                        ? 'bg-red-950/40 border-red-800/50 text-red-300/70 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-stone-950 shadow-lg shadow-emerald-950/50 active:scale-95'
                    }`}
                  >
                    {isSelectedEquipped
                      ? '✓ Equipada'
                      : !isSelectedCompatible
                      ? '🔒 Outra Classe'
                      : 'Equipar Arma'}
                  </button>
                </div>
              </div>

              {/* Tabela de Comparação de Bônus e Status Totais */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {STAT_ROWS.map(({ key, label, suffix }) => {
                  const curBonus = equippedWeapon.bonuses?.[key] || 0;
                  const selBonus = selectedWeapon.bonuses?.[key] || 0;
                  const diff = selBonus - curBonus;

                  const curTotal = currentHeroStats?.[key] || 0;
                  const nextTotal = previewHeroStats?.[key] || 0;

                  return (
                    <div
                      key={key}
                      className="bg-stone-900/80 border border-stone-800/90 rounded-xl p-2.5 flex flex-col justify-between gap-1"
                    >
                      <div className="text-[11px] text-stone-400 font-medium">
                        {label}
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-stone-300">
                          Arma:{' '}
                          <strong className="text-stone-100">
                            {selBonus >= 0 ? `+${selBonus}` : selBonus}
                            {suffix}
                          </strong>
                        </span>

                        <span
                          className={`text-xs font-extrabold flex items-center gap-0.5 ${
                            diff > 0
                              ? 'text-emerald-400'
                              : diff < 0
                              ? 'text-red-400'
                              : 'text-stone-500'
                          }`}
                        >
                          {diff > 0 ? (
                            <>
                              <ArrowUpRight className="w-3.5 h-3.5" />+{diff}
                              {suffix}
                            </>
                          ) : diff < 0 ? (
                            <>
                              <ArrowDownRight className="w-3.5 h-3.5" />
                              {diff}
                              {suffix}
                            </>
                          ) : (
                            <>
                              <Minus className="w-3 h-3" />0{suffix}
                            </>
                          )}
                        </span>
                      </div>

                      <div className="text-[10px] text-stone-500 pt-1 border-t border-stone-800/70">
                        Total Herói: {curTotal}
                        {suffix} →{' '}
                        <strong
                          className={
                            diff > 0
                              ? 'text-emerald-300'
                              : diff < 0
                              ? 'text-red-300'
                              : 'text-stone-300'
                          }
                        >
                          {nextTotal}
                          {suffix}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= ABA 2: RELÍQUIAS SINTONIZÁVEIS ================= */}
        {subTab === 'relics' && (
          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-stone-400">
              Pelas regras do{' '}
              <strong className="text-stone-200">
                Guia do Mestre (Cap. 7)
              </strong>
              , um herói pode manter até{' '}
              <strong className="text-sky-300">
                {MAX_ATTUNED_RELICS} Relíquias Sintonizadas
              </strong>{' '}
              simultaneamente.
            </p>

            {relicsOwned.length === 0 ? (
              <div className="p-6 rounded-xl bg-stone-950/60 border border-stone-800 text-center text-xs sm:text-sm text-stone-400">
                Você ainda não possui Relíquias Maravilhosas. Explore masmorras,
                derrote chefes ou visite mercadores arcanos!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relicsOwned.map((rel) => {
                  const isAttuned = attunedIds.includes(rel.id);
                  const rConf =
                    RARITY_CONFIG[rel.rarity || 'raro'] || RARITY_CONFIG.raro;
                  return (
                    <div
                      key={rel.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        isAttuned
                          ? 'bg-sky-950/25 border-sky-500/45'
                          : 'bg-stone-950/70 border-stone-800'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className={`font-bold text-sm ${rConf.textCls}`}>
                            {rel.name}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${rConf.badgeCls}`}
                          >
                            {rConf.label}
                          </span>
                        </div>
                        <p className="text-xs text-stone-300 leading-relaxed">
                          {rel.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleRelicAttunement(rel.id)}
                        className={`w-full py-2 rounded-lg border text-xs font-bold transition ${
                          isAttuned
                            ? 'bg-sky-500/20 hover:bg-sky-500/30 border-sky-400/50 text-sky-200'
                            : 'bg-stone-800 hover:bg-stone-700 border-stone-700 text-stone-200'
                        }`}
                      >
                        {isAttuned
                          ? '✓ Sintonizada (Clique para Dessintonizar)'
                          : 'Sintonizar Relíquia'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= ABA 3: POÇÕES & CONSUMÍVEIS ================= */}
        {subTab === 'potions' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(ITEMS_CATALOG)
              .filter(
                ([id]) =>
                  (player.inventory[id] || 0) > 0 ||
                  ['health_potion', 'mana_elixir', 'smoke_bomb'].includes(id)
              )
              .map(([id, item]) => {
                const qty = player.inventory[id] || 0;
                const canUseNow =
                  qty > 0 &&
                  (item.type === 'heal_hp' || item.type === 'heal_mp');
                const rConf =
                  RARITY_CONFIG[item.rarity || 'comum'] || RARITY_CONFIG.comum;

                return (
                  <div
                    key={id}
                    className="p-4 rounded-xl bg-stone-950/75 border border-stone-800 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-sm ${rConf.textCls}`}>
                          {item.name}
                        </span>
                        <span className="text-xs font-extrabold text-amber-400">
                          x{qty}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400">{item.description}</p>
                    </div>

                    {canUseNow && (
                      <button
                        type="button"
                        onClick={() => useItemOutOfBattle(id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/40 text-xs font-bold shrink-0 transition"
                      >
                        Beber
                      </button>
                    )}
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
