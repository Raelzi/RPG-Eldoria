import React, { useEffect, useMemo, useState } from 'react';
import {
  Sword,
  Shield,
  Crown,
  Shirt,
  Footprints,
  Gem,
  FlaskConical,
  CheckCircle2,
  Lock,
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Coins,
  Sparkles,
  Scale,
  BookOpen,
  Crosshair,
  Wand2,
} from 'lucide-react';
import {
  useGameStore,
  computeStatsWithWeapon,
  computeStatsWithArmor,
  getAttunedRelicObjects,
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
  ARMOR_SLOTS,
  isArmorCompatible,
  resolveArmorData,
} from '../data/armorData';
import {
  CLASS_LABELS,
  RARITY_CONFIG,
} from '../data/dndContentData';
import { getMaxAttunedRelicsForLegacy } from '../data/legacyData';

const STAT_ROWS = [
  { key: 'str', label: 'Força (FOR)', suffix: '' },
  { key: 'int', label: 'Inteligência (INT)', suffix: '' },
  { key: 'dex', label: 'Destreza (DES)', suffix: '' },
  { key: 'def', label: 'Defesa (DEF)', suffix: '' },
  { key: 'maxHp', label: 'Sangue Máx (HP)', suffix: '' },
  { key: 'maxMp', label: 'Éter Máx (MP)', suffix: '' },
  { key: 'critChance', label: 'Chance Crítica', suffix: '%' },
];

const RARITY_SLOT_STYLE = {
  comum: 'border-[#6e563a] bg-[#1a130d]',
  incomum:
    'border-emerald-500/70 bg-gradient-to-b from-emerald-950/55 to-[#131c16] shadow-[inset_0_0_12px_rgba(16,185,129,0.18)]',
  raro: 'border-sky-500/70 bg-gradient-to-b from-sky-950/55 to-[#111922] shadow-[inset_0_0_12px_rgba(56,189,248,0.2)]',
  epico:
    'border-purple-500/75 bg-gradient-to-b from-purple-950/55 to-[#1a1224] shadow-[inset_0_0_14px_rgba(168,85,247,0.24)]',
  muito_raro:
    'border-purple-500/75 bg-gradient-to-b from-purple-950/55 to-[#1a1224] shadow-[inset_0_0_14px_rgba(168,85,247,0.24)]',
  lendario:
    'border-yellow-400/85 bg-gradient-to-b from-yellow-900/45 to-[#22190b] shadow-[inset_0_0_16px_rgba(250,204,21,0.28)]',
};

function renderItemIcon(entry, sizeCls = 'w-6 h-6') {
  if (!entry) return null;
  if (entry.kind === 'weapon') {
    const arch = getWeaponArchetype(entry.data);
    if (arch === 'longbow') return <Crosshair className={sizeCls} />;
    if (arch === 'runic_staff') return <Wand2 className={sizeCls} />;
    if (arch === 'necro_grimoire') return <BookOpen className={sizeCls} />;
    return <Sword className={sizeCls} />;
  }
  if (entry.kind === 'armor') {
    if (entry.data.slot === 'helm') return <Crown className={sizeCls} />;
    if (entry.data.slot === 'boots') return <Footprints className={sizeCls} />;
    return <Shirt className={sizeCls} />;
  }
  if (entry.kind === 'relic') return <Gem className={sizeCls} />;
  return <FlaskConical className={sizeCls} />;
}

export default function InventoryView() {
  const player = useGameStore((s) => s.player);
  const legacy = useGameStore((s) => s.legacy);
  const lastOutcome = useGameStore((s) => s.lastOutcome);
  const getEffectiveStats = useGameStore((s) => s.getEffectiveStats);
  const equipWeapon = useGameStore((s) => s.equipWeapon);
  const sellWeapon = useGameStore((s) => s.sellWeapon);
  const equipArmor = useGameStore((s) => s.equipArmor);
  const unequipArmor = useGameStore((s) => s.unequipArmor);
  const sellArmor = useGameStore((s) => s.sellArmor);
  const markWeaponsSeen = useGameStore((s) => s.markWeaponsSeen);
  const toggleRelicAttunement = useGameStore((s) => s.toggleRelicAttunement);
  const useItemOutOfBattle = useGameStore((s) => s.useItemOutOfBattle);
  const closeInventoryModal = useGameStore((s) => s.closeInventoryModal);

  const [bagFilter, setBagFilter] = useState('all'); // 'all' | 'weapon' | 'armor' | 'relic' | 'potion'
  const [selectedKey, setSelectedKey] = useState(null); // e.g. 'weapon:flame_tongue' | 'armor:mithral_shirt'

  useEffect(() => {
    return () => {
      markWeaponsSeen();
    };
  }, [markWeaponsSeen]);

  const equippedWeapon = useMemo(
    () => resolveWeaponData(player?.weapon),
    [player?.weapon]
  );

  const equippedHelm = useMemo(
    () => resolveArmorData(player?.equippedArmor?.helm),
    [player?.equippedArmor?.helm]
  );
  const equippedChest = useMemo(
    () => resolveArmorData(player?.equippedArmor?.chest),
    [player?.equippedArmor?.chest]
  );
  const equippedBoots = useMemo(
    () => resolveArmorData(player?.equippedArmor?.boots),
    [player?.equippedArmor?.boots]
  );

  const attunedRelics = useMemo(
    () => getAttunedRelicObjects(player),
    [player]
  );

  // Construir todos os itens da Grade de Mochila estilo RPG
  const allBagEntries = useMemo(() => {
    if (!player) return [];
    const list = [];

    (player.weaponsOwned || []).forEach((rawW) => {
      const w = resolveWeaponData(rawW);
      if (w) {
        list.push({
          key: `weapon:${w.id}`,
          kind: 'weapon',
          id: w.id,
          data: w,
          rarity: w.rarity || 'comum',
          isEquipped: w.id === equippedWeapon?.id,
          isCompatible: isWeaponCompatible(w, player.classInfo.id),
          isNew: player.unseenWeapons?.includes(w.id),
        });
      }
    });

    (player.armorsOwned || []).forEach((rawA) => {
      const a = resolveArmorData(rawA);
      if (a) {
        const isEq =
          equippedHelm?.id === a.id ||
          equippedChest?.id === a.id ||
          equippedBoots?.id === a.id;
        list.push({
          key: `armor:${a.id}`,
          kind: 'armor',
          id: a.id,
          data: a,
          rarity: a.rarity || 'comum',
          isEquipped: isEq,
          isCompatible: isArmorCompatible(a, player.classInfo.id),
          isNew: player.unseenArmors?.includes(a.id),
        });
      }
    });

    (player.relicsOwned || []).forEach((rel) => {
      list.push({
        key: `relic:${rel.id}`,
        kind: 'relic',
        id: rel.id,
        data: rel,
        rarity: rel.rarity || 'raro',
        isEquipped: (player.attunedRelics || []).includes(rel.id),
        isCompatible: true,
        isNew: false,
      });
    });

    Object.entries(ITEMS_CATALOG).forEach(([id, item]) => {
      const qty = player.inventory?.[id] || 0;
      if (qty > 0) {
        list.push({
          key: `potion:${id}`,
          kind: 'potion',
          id,
          data: item,
          qty,
          rarity: item.rarity || 'comum',
          isEquipped: false,
          isCompatible: true,
          isNew: false,
        });
      }
    });

    return list;
  }, [player, equippedWeapon, equippedHelm, equippedChest, equippedBoots]);

  useEffect(() => {
    if (!allBagEntries.length) return;
    if (selectedKey && allBagEntries.some((e) => e.key === selectedKey)) return;

    const newest =
      allBagEntries.find((e) => e.isNew) ||
      allBagEntries.find(
        (e) =>
          (e.kind === 'weapon' || e.kind === 'armor') && !e.isEquipped
      ) ||
      allBagEntries[0];

    if (newest) setSelectedKey(newest.key);
  }, [allBagEntries, selectedKey]);

  if (!player || !equippedWeapon) return null;

  const eff = getEffectiveStats();
  const maxRelics = getMaxAttunedRelicsForLegacy(legacy);
  const playerClassId = player.classInfo.id;
  const playerClassLabel = CLASS_LABELS[playerClassId] || player.classInfo.name;

  const filteredEntries = allBagEntries.filter((e) =>
    bagFilter === 'all' ? true : e.kind === bagFilter
  );

  // Completa a grade com slots vazios para manter a aparência clássica de mochila quadriculada de RPG (mín. 18 slots, múltiplo de 6)
  const minGridSlots = Math.max(
    18,
    Math.ceil(filteredEntries.length / 6) * 6
  );
  const emptySlotsCount = Math.max(0, minGridSlots - filteredEntries.length);

  const selectedEntry =
    allBagEntries.find((e) => e.key === selectedKey) || allBagEntries[0];

  const handleDoubleAction = (entry) => {
    if (!entry) return;
    if (entry.kind === 'weapon' && entry.isCompatible && !entry.isEquipped) {
      equipWeapon(entry.id);
    } else if (entry.kind === 'armor') {
      if (entry.isEquipped) {
        unequipArmor(entry.data.slot);
      } else if (entry.isCompatible) {
        equipArmor(entry.id);
      }
    } else if (entry.kind === 'relic') {
      toggleRelicAttunement(entry.id);
    } else if (
      entry.kind === 'potion' &&
      (entry.data.type === 'heal_hp' || entry.data.type === 'heal_mp')
    ) {
      useItemOutOfBattle(entry.id);
    }
  };

  // Renderizador de Slot do Manequim ("Paper Doll")
  const renderPaperDollSlot = ({
    slotTitle,
    itemData,
    kind,
    placeholderIcon: PlaceholderIcon,
    sizeCls = 'w-20 h-20 sm:w-24 sm:h-24',
  }) => {
    const entryKey = itemData ? `${kind}:${itemData.id}` : null;
    const isSel = Boolean(entryKey && selectedKey === entryKey);
    const rConf = itemData
      ? RARITY_CONFIG[itemData.rarity || 'comum'] || RARITY_CONFIG.comum
      : null;
    const slotRarityStyle = itemData
      ? RARITY_SLOT_STYLE[itemData.rarity || 'comum'] || RARITY_SLOT_STYLE.comum
      : 'border-[#573f23] bg-[#120d08]/90 border-dashed';

    return (
      <button
        type="button"
        onClick={() => {
          if (entryKey) setSelectedKey(entryKey);
        }}
        className={`${sizeCls} rounded-sm border-2 p-1.5 flex flex-col items-center justify-between text-center transition relative group ${slotRarityStyle} ${
          isSel ? 'ring-2 ring-amber-400 scale-[1.03]' : 'hover:border-amber-400/70'
        }`}
        title={itemData ? `${slotTitle}: ${itemData.name}` : `${slotTitle} (Vazio)`}
      >
        <span className="font-rpg text-[9px] uppercase tracking-wider text-[#b59d7d] leading-none">
          {slotTitle}
        </span>

        <div
          className={`my-auto flex items-center justify-center ${
            rConf ? rConf.textCls : 'text-[#4f3b22]'
          }`}
        >
          {itemData ? (
            renderItemIcon({ kind, data: itemData }, 'w-7 h-7 sm:w-8 sm:h-8')
          ) : (
            <PlaceholderIcon className="w-7 h-7 sm:w-8 sm:h-8 opacity-35" />
          )}
        </div>

        <span
          className={`w-full truncate text-[10px] font-semibold leading-tight ${
            rConf ? rConf.textCls : 'text-[#6e5538] italic'
          }`}
        >
          {itemData ? itemData.name : 'Vazio'}
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {lastOutcome?.text && (
        <div
          className={`px-4 py-3 rounded-sm border-l-4 border text-sm flex items-center gap-2.5 shadow-md ${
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

      <div className="medieval-parchment p-4 sm:p-6 space-y-6">
        {/* Cabeçalho */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#78562b]/45">
          <div>
            <span className="font-rpg text-[10px] sm:text-xs uppercase tracking-widest text-amber-400 font-bold">
              ✦ Equipamento &amp; Mochila de Aventureiro
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#f6ead7]">
              Inventário de {player.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeInventoryModal}
            className="self-start sm:self-center px-3.5 py-2 medieval-btn text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span>Voltar à Crônica</span>
          </button>
        </div>

        {/* ================= 1. MANEQUIM DE EQUIPAMENTOS ("PAPER DOLL") ================= */}
        <div className="medieval-panel p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Arena Central com Silhueta Medieval e os 7 Slots de Equipamento */}
            <div className="lg:col-span-8 relative rounded-sm bg-[#110c08]/95 border border-[#6b4d29]/60 p-4 sm:p-6 overflow-hidden">
              {/* Silhueta SVG Sutil do Aventureiro ao Fundo */}
              <svg
                viewBox="0 0 200 260"
                className="pointer-events-none absolute inset-0 m-auto h-56 sm:h-64 text-[#3b2a17]/40"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="100" cy="40" r="22" />
                <path d="M64 78 C64 66, 136 66, 136 78 L148 152 L132 156 L124 102 L122 168 L132 246 L108 246 L100 182 L92 246 L68 246 L78 168 L76 102 L68 156 L52 152 Z" />
              </svg>

              <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-4">
                {/* Linha Superior: Relíquia IV (se desbloqueada no Legado) + Elmo + Relíquia I */}
                <div className="grid grid-cols-3 gap-3 sm:gap-6 items-end">
                  {maxRelics >= 4 ? (
                    renderPaperDollSlot({
                      slotTitle: 'Relíquia IV',
                      itemData: attunedRelics[3] || null,
                      kind: 'relic',
                      placeholderIcon: Gem,
                      sizeCls: 'w-16 h-16 sm:w-20 sm:h-20 self-center',
                    })
                  ) : (
                    <div className="w-20 sm:w-24" />
                  )}
                  {renderPaperDollSlot({
                    slotTitle: 'Elmo',
                    itemData: equippedHelm,
                    kind: 'armor',
                    placeholderIcon: Crown,
                  })}
                  {renderPaperDollSlot({
                    slotTitle: 'Relíquia I',
                    itemData: attunedRelics[0] || null,
                    kind: 'relic',
                    placeholderIcon: Gem,
                    sizeCls: 'w-16 h-16 sm:w-20 sm:h-20 self-center',
                  })}
                </div>

                {/* Linha Central: Arma Principal + Peitoral + Escudo/Relíquia II */}
                <div className="grid grid-cols-3 gap-3 sm:gap-6 items-center">
                  {renderPaperDollSlot({
                    slotTitle: 'Arma',
                    itemData: equippedWeapon,
                    kind: 'weapon',
                    placeholderIcon: Sword,
                    sizeCls: 'w-20 h-24 sm:w-24 sm:h-28',
                  })}

                  {renderPaperDollSlot({
                    slotTitle: 'Armadura',
                    itemData: equippedChest,
                    kind: 'armor',
                    placeholderIcon: Shirt,
                    sizeCls: 'w-20 h-24 sm:w-24 sm:h-28',
                  })}

                  {renderPaperDollSlot({
                    slotTitle: 'Relíquia II',
                    itemData: attunedRelics[1] || null,
                    kind: 'relic',
                    placeholderIcon: Gem,
                    sizeCls: 'w-20 h-24 sm:w-24 sm:h-28',
                  })}
                </div>

                {/* Linha Inferior: Status DEF + Botas + Relíquia III */}
                <div className="grid grid-cols-3 gap-3 sm:gap-6 items-start">
                  <div className="w-20 h-16 sm:w-24 sm:h-20 rounded-sm bg-[#18110b]/90 border border-[#543c20] p-1.5 flex flex-col items-center justify-center text-center">
                    <Shield className="w-4 h-4 text-amber-400 mb-0.5" />
                    <span className="font-rpg text-[9px] text-[#b59d7d] uppercase">
                      Defesa
                    </span>
                    <strong className="text-sm text-[#f6ead7]">{eff.def}</strong>
                  </div>

                  {renderPaperDollSlot({
                    slotTitle: 'Botas',
                    itemData: equippedBoots,
                    kind: 'armor',
                    placeholderIcon: Footprints,
                  })}

                  {renderPaperDollSlot({
                    slotTitle: 'Relíquia III',
                    itemData: attunedRelics[2] || null,
                    kind: 'relic',
                    placeholderIcon: Gem,
                    sizeCls: 'w-16 h-16 sm:w-20 sm:h-20 self-center',
                  })}
                </div>
              </div>
            </div>

            {/* Resumo Rápido de Poder Total ao lado do Manequim */}
            <div className="lg:col-span-4 space-y-2.5 text-xs sm:text-sm">
              <div className="font-rpg text-xs uppercase tracking-widest text-amber-300 font-bold pb-1 border-b border-[#6b4d29]/45">
                Atributos Totais Equipados
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                <div className="medieval-subpanel px-3 py-1.5 flex justify-between">
                  <span className="text-[#baa282]">Sangue Máx</span>
                  <strong className="text-red-300">{eff.maxHp} HP</strong>
                </div>
                <div className="medieval-subpanel px-3 py-1.5 flex justify-between">
                  <span className="text-[#baa282]">Éter Máx</span>
                  <strong className="text-sky-300">{eff.maxMp} MP</strong>
                </div>
                <div className="medieval-subpanel px-3 py-1.5 flex justify-between">
                  <span className="text-[#baa282]">Força (FOR)</span>
                  <strong className="text-[#f6ead7]">{eff.str}</strong>
                </div>
                <div className="medieval-subpanel px-3 py-1.5 flex justify-between">
                  <span className="text-[#baa282]">Inteligência (INT)</span>
                  <strong className="text-[#f6ead7]">{eff.int}</strong>
                </div>
                <div className="medieval-subpanel px-3 py-1.5 flex justify-between">
                  <span className="text-[#baa282]">Destreza (DES)</span>
                  <strong className="text-[#f6ead7]">{eff.dex}</strong>
                </div>
                <div className="medieval-subpanel px-3 py-1.5 flex justify-between">
                  <span className="text-[#baa282]">Crítico Total</span>
                  <strong className="text-amber-300">{eff.critChance}%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= 2. GRADE DA MOCHILA (ESTILO RPG CLÁSSICO) ================= */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-rpg text-xs uppercase tracking-widest text-[#cbb596] font-bold">
              Grade da Mochila (Clique para comparar • Duplo clique para equipar)
            </h3>

            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                { id: 'all', label: `Tudo (${allBagEntries.length})` },
                {
                  id: 'weapon',
                  label: `Armas (${
                    allBagEntries.filter((e) => e.kind === 'weapon').length
                  })`,
                },
                {
                  id: 'armor',
                  label: `Armaduras (${
                    allBagEntries.filter((e) => e.kind === 'armor').length
                  })`,
                },
                {
                  id: 'relic',
                  label: `Relíquias (${
                    allBagEntries.filter((e) => e.kind === 'relic').length
                  })`,
                },
                {
                  id: 'potion',
                  label: `Poções (${
                    allBagEntries.filter((e) => e.kind === 'potion').length
                  })`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBagFilter(tab.id)}
                  className={`font-rpg px-2.5 py-1 rounded-sm border text-[11px] font-bold transition ${
                    bagFilter === tab.id
                      ? 'bg-[#362514] border-amber-400 text-amber-200'
                      : 'bg-[#140e09] border-[#523b20] text-[#b59d7d] hover:text-amber-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grade Quadriculada Estilo Diablo / RPG */}
          <div className="p-2.5 sm:p-3 rounded-sm bg-[#0f0a06] border-2 border-[#6b4d29]/75 shadow-inner">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {filteredEntries.map((entry) => {
                const isSel = selectedEntry?.key === entry.key;
                const rConf =
                  RARITY_CONFIG[entry.rarity] || RARITY_CONFIG.comum;
                const slotStyle =
                  RARITY_SLOT_STYLE[entry.rarity] || RARITY_SLOT_STYLE.comum;

                return (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => setSelectedKey(entry.key)}
                    onDoubleClick={() => handleDoubleAction(entry)}
                    className={`aspect-square rounded-sm border-2 p-1.5 flex flex-col items-center justify-between relative transition ${slotStyle} ${
                      isSel
                        ? 'ring-2 ring-amber-300 scale-[1.03] z-10'
                        : 'hover:brightness-125'
                    } ${!entry.isCompatible ? 'opacity-70' : ''}`}
                    title={entry.data.name}
                  >
                    {/* Badges Superiores nos cantos do slot */}
                    <div className="w-full flex items-center justify-between text-[9px] font-rpg font-bold leading-none">
                      {entry.isEquipped ? (
                        <span className="px-1 py-0.5 rounded-sm bg-amber-500 text-[#191006]">
                          E
                        </span>
                      ) : entry.isNew ? (
                        <span className="px-1 py-0.5 rounded-sm bg-amber-300 text-[#191006]">
                          !
                        </span>
                      ) : (
                        <span />
                      )}

                      {!entry.isCompatible ? (
                        <Lock className="w-3 h-3 text-red-400" />
                      ) : entry.qty ? (
                        <span className="text-amber-300">x{entry.qty}</span>
                      ) : null}
                    </div>

                    {/* Ícone Central */}
                    <div className={`${rConf.textCls} my-auto`}>
                      {renderItemIcon(entry, 'w-7 h-7')}
                    </div>

                    {/* Nome Curto na Base do Slot */}
                    <span
                      className={`w-full truncate text-[10px] font-semibold leading-tight text-center ${rConf.textCls}`}
                    >
                      {entry.data.name}
                    </span>
                  </button>
                );
              })}

              {/* Slots Vazios Esculpidos para completar a malha visual */}
              {Array.from({ length: emptySlotsCount }).map((_, idx) => (
                <div
                  key={`empty_${idx}`}
                  className="aspect-square rounded-sm border border-[#362615] bg-[#140e09]/75 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]"
                />
              ))}
            </div>
          </div>
        </div>

        {/* ================= 3. PAINEL DE INSPEÇÃO & COMPARAÇÃO DO ITEM SELECIONADO ================= */}
        {selectedEntry &&
          (() => {
            const { kind, data, isEquipped, isCompatible } = selectedEntry;
            const selRarity =
              RARITY_CONFIG[selectedEntry.rarity] || RARITY_CONFIG.comum;

            // Determinar o item equipado correspondente para comparação direta (Arma vs Arma, ou Armadura do mesmo Slot vs Slot!)
            const comparedEquipped =
              kind === 'weapon'
                ? equippedWeapon
                : kind === 'armor'
                ? data.slot === 'helm'
                  ? equippedHelm
                  : data.slot === 'boots'
                  ? equippedBoots
                  : equippedChest
                : null;

            const showStatComparison = kind === 'weapon' || kind === 'armor';
            const previewStats =
              kind === 'weapon'
                ? computeStatsWithWeapon(player, data)
                : kind === 'armor'
                ? computeStatsWithArmor(player, data)
                : eff;

            const isStarterWeapon =
              kind === 'weapon' &&
              STARTING_WEAPONS.some((w) => w.id === data.id);

            const allowedClassNames =
              kind === 'weapon'
                ? getWeaponCompatibleClasses(data).map(
                    (c) => CLASS_LABELS[c] || c
                  )
                : kind === 'armor'
                ? (data.compatibleClasses || []).map(
                    (c) => CLASS_LABELS[c] || c
                  )
                : [];

            const weaponSkills =
              kind === 'weapon'
                ? SKILLS.filter(
                    (s) => s.requiresWeapon === getWeaponArchetype(data)
                  )
                : [];

            return (
              <div className="medieval-panel p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 font-rpg text-xs uppercase tracking-widest text-amber-300 font-bold">
                  <Scale className="w-4 h-4 text-amber-400" />
                  <span>
                    Inspeção &amp; Comparação:{' '}
                    {kind === 'weapon'
                      ? `Arma (${data.subClass || 'Geral'})`
                      : kind === 'armor'
                      ? ARMOR_SLOTS[data.slot]?.label
                      : kind === 'relic'
                      ? 'Relíquia Sintonizável'
                      : 'Consumível Alquímico'}
                  </span>
                </div>

                {/* Cabeçalho do Item Selecionado + Ações */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-3.5 medieval-subpanel">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold ${selRarity.badgeCls}`}
                      >
                        {selRarity.label}
                      </span>
                      {kind === 'weapon' && data.subClass && (
                        <span className="font-rpg text-[10px] px-2 py-0.5 rounded-sm bg-[#2b1d10] border border-[#6e4f2a] text-amber-200 font-bold">
                          {data.subClass}
                        </span>
                      )}
                      {kind === 'armor' && (
                        <span className="font-rpg text-[10px] px-2 py-0.5 rounded-sm bg-[#2b1d10] border border-[#6e4f2a] text-amber-200 font-bold">
                          {ARMOR_SLOTS[data.slot]?.shortLabel} •{' '}
                          {data.weightLabel}
                        </span>
                      )}
                      {showStatComparison && (
                        <span
                          className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold flex items-center gap-1 ${
                            isCompatible
                              ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/45'
                              : 'bg-red-950/70 text-red-300 border-red-600/45'
                          }`}
                        >
                          {isCompatible ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              Compatível com {playerClassLabel}
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" />
                              Incompatível com {playerClassLabel}
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <h4 className={`font-rpg text-lg font-bold ${selRarity.textCls}`}>
                      {data.name}
                    </h4>

                    <p className="text-xs sm:text-sm text-[#dfd0b8] leading-relaxed">
                      {data.description}
                    </p>

                    {allowedClassNames.length > 0 && (
                      <div className="text-xs text-[#baa282]">
                        Classes permitidas:{' '}
                        <strong className="text-[#f5e8d3]">
                          {allowedClassNames.join(' • ')}
                        </strong>
                      </div>
                    )}

                    {weaponSkills.length > 0 && (
                      <div className="text-xs text-[#baa282]">
                        Habilidades do Ramo:{' '}
                        <strong className="text-amber-300">
                          {weaponSkills.map((s) => s.name).join(' e ')}
                        </strong>
                      </div>
                    )}
                  </div>

                  {/* Botões de Equipar / Desequipar / Vender / Beber */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {kind === 'weapon' && (
                      <>
                        {!isStarterWeapon && !isEquipped && (
                          <button
                            type="button"
                            onClick={() => sellWeapon(data.id)}
                            className="px-3 py-2 medieval-btn text-amber-200 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Coins className="w-3.5 h-3.5 text-amber-400" />
                            <span>Vender (+{data.sellPrice || 50} Ouro)</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isEquipped || !isCompatible}
                          onClick={() => equipWeapon(data.id)}
                          className={`font-rpg px-4 py-2 rounded-sm text-xs font-bold border ${
                            isEquipped
                              ? 'bg-[#261b11] border-[#593f21] text-[#9e8769]'
                              : !isCompatible
                              ? 'bg-red-950/50 border-red-800/50 text-red-300/70 cursor-not-allowed'
                              : 'medieval-btn-primary'
                          }`}
                        >
                          {isEquipped
                            ? '✓ Empunhada'
                            : !isCompatible
                            ? '🔒 Outra Classe'
                            : 'Equipar Arma'}
                        </button>
                      </>
                    )}

                    {kind === 'armor' && (
                      <>
                        {!isEquipped && (
                          <button
                            type="button"
                            onClick={() => sellArmor(data.id)}
                            className="px-3 py-2 medieval-btn text-amber-200 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Coins className="w-3.5 h-3.5 text-amber-400" />
                            <span>Vender (+{data.sellPrice || 20} Ouro)</span>
                          </button>
                        )}
                        {isEquipped ? (
                          <button
                            type="button"
                            onClick={() => unequipArmor(data.slot)}
                            className="px-4 py-2 medieval-btn text-xs font-bold"
                          >
                            Desequipar
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!isCompatible}
                            onClick={() => equipArmor(data.id)}
                            className={`font-rpg px-4 py-2 rounded-sm text-xs font-bold border ${
                              !isCompatible
                                ? 'bg-red-950/50 border-red-800/50 text-red-300/70 cursor-not-allowed'
                                : 'medieval-btn-primary'
                            }`}
                          >
                            {!isCompatible
                              ? '🔒 Outra Classe'
                              : `Equipar ${ARMOR_SLOTS[data.slot]?.shortLabel}`}
                          </button>
                        )}
                      </>
                    )}

                    {kind === 'relic' && (
                      <button
                        type="button"
                        onClick={() => toggleRelicAttunement(data.id)}
                        className={`px-4 py-2 text-xs font-bold ${
                          isEquipped ? 'medieval-btn' : 'medieval-btn-primary'
                        }`}
                      >
                        {isEquipped
                          ? 'Dessintonizar Relíquia'
                          : `Sintonizar (${attunedRelics.length}/${maxRelics})`}
                      </button>
                    )}

                    {kind === 'potion' &&
                      (data.type === 'heal_hp' || data.type === 'heal_mp') && (
                        <button
                          type="button"
                          onClick={() => useItemOutOfBattle(selectedEntry.id)}
                          className="px-4 py-2 medieval-btn-primary text-xs font-bold"
                        >
                          Beber Poção
                        </button>
                      )}
                  </div>
                </div>

                {/* Grade Comparativa de Atributos (para Armas e Armaduras) */}
                {showStatComparison && (
                  <div className="space-y-2">
                    <div className="text-xs text-[#baa282] italic">
                      Comparando com:{' '}
                      <strong className="text-[#f5e8d3] not-italic">
                        {comparedEquipped
                          ? `${comparedEquipped.name} (Equipada)`
                          : `[Slot de ${ARMOR_SLOTS[data.slot]?.shortLabel} Vazio]`}
                      </strong>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {STAT_ROWS.map(({ key, label, suffix }) => {
                        const curBonus = comparedEquipped?.bonuses?.[key] || 0;
                        const selBonus = data.bonuses?.[key] || 0;
                        const diff = selBonus - curBonus;

                        const curTotal = eff?.[key] || 0;
                        const nextTotal = previewStats?.[key] || 0;

                        if (curBonus === 0 && selBonus === 0) return null;

                        return (
                          <div
                            key={key}
                            className="medieval-subpanel p-2.5 flex flex-col justify-between gap-1"
                          >
                            <div className="font-rpg text-[10px] text-[#baa282] font-bold uppercase">
                              {label}
                            </div>

                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs text-[#dfd0b8]">
                                Bônus:{' '}
                                <strong className="text-[#f6ead7]">
                                  +{selBonus}
                                  {suffix}
                                </strong>
                              </span>

                              <span
                                className={`font-rpg text-xs font-extrabold flex items-center gap-0.5 ${
                                  diff > 0
                                    ? 'text-emerald-400'
                                    : diff < 0
                                    ? 'text-red-400'
                                    : 'text-[#8c775c]'
                                }`}
                              >
                                {diff > 0 ? (
                                  <>
                                    <ArrowUpRight className="w-3.5 h-3.5" />+
                                    {diff}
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

                            <div className="text-xs text-[#9c8669] pt-1 border-t border-[#543c20]/45">
                              Herói: {curTotal}
                              {suffix} →{' '}
                              <strong
                                className={
                                  diff > 0
                                    ? 'text-emerald-300'
                                    : diff < 0
                                    ? 'text-red-300'
                                    : 'text-[#dfd0b8]'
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
                )}
              </div>
            );
          })()}
      </div>
    </div>
  );
}
