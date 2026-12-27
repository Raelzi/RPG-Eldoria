import React, { useMemo, useState } from 'react';
import {
  Store,
  Coins,
  FlaskConical,
  Shield,
  Sword,
  Crown,
  Shirt,
  Footprints,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import {
  ITEMS_CATALOG,
  STARTING_WEAPONS,
  isWeaponCompatible,
  resolveWeaponData,
} from '../data/characterData';
import {
  ARMORS_CATALOG,
  ARMOR_SLOTS,
  isArmorCompatible,
  resolveArmorData,
} from '../data/armorData';
import { CLASS_LABELS, RARITY_CONFIG } from '../data/dndContentData';
import {
  getLegacyUpgradeRank,
  getShopDiscountedPrice,
} from '../data/legacyData';

function renderArmorSlotIcon(slot, cls = 'w-4 h-4') {
  if (slot === 'helm') return <Crown className={cls} />;
  if (slot === 'boots') return <Footprints className={cls} />;
  return <Shirt className={cls} />;
}

export default function ShopView() {
  const player = useGameStore((s) => s.player);
  const legacy = useGameStore((s) => s.legacy);
  const lastOutcome = useGameStore((s) => s.lastOutcome);
  const buyShopPotion = useGameStore((s) => s.buyShopPotion);
  const buyShopArmor = useGameStore((s) => s.buyShopArmor);
  const sellWeapon = useGameStore((s) => s.sellWeapon);
  const sellArmor = useGameStore((s) => s.sellArmor);
  const sellPotion = useGameStore((s) => s.sellPotion);
  const sellAllIncompatibleGear = useGameStore(
    (s) => s.sellAllIncompatibleGear
  );
  const closeShopModal = useGameStore((s) => s.closeShopModal);

  const [shopTab, setShopTab] = useState('armors'); // 'armors' | 'potions' | 'sell'
  const [slotFilter, setSlotFilter] = useState('all'); // 'all' | 'helm' | 'chest' | 'boots'
  const [onlyCompatible, setOnlyCompatible] = useState(true);

  const shopArmors = useMemo(
    () => ARMORS_CATALOG.filter((a) => a.buyPrice !== null),
    []
  );

  if (!player) return null;

  const classId = player.classInfo.id;
  const classLabel = CLASS_LABELS[classId] || player.classInfo.name;
  const ownedArmorIds = (player.armorsOwned || []).map((a) => a.id);
  const merchantDiscountPct =
    getLegacyUpgradeRank(legacy, 'legacy_merchant') * 10;

  const visibleArmors = shopArmors.filter((a) => {
    if (slotFilter !== 'all' && a.slot !== slotFilter) return false;
    if (onlyCompatible && !isArmorCompatible(a, classId)) return false;
    return true;
  });

  // Itens que podem ser vendidos na aba "Vender Espólios"
  const eqWeaponId = player.weapon?.id;
  const eqArmor = player.equippedArmor || {};

  const sellableWeapons = (player.weaponsOwned || [])
    .map((w) => resolveWeaponData(w))
    .filter(
      (w) =>
        w &&
        w.id !== eqWeaponId &&
        !STARTING_WEAPONS.some((sw) => sw.id === w.id)
    );

  const sellableArmors = (player.armorsOwned || [])
    .map((a) => resolveArmorData(a))
    .filter(
      (a) =>
        a &&
        eqArmor.helm?.id !== a.id &&
        eqArmor.chest?.id !== a.id &&
        eqArmor.boots?.id !== a.id
    );

  const sellablePotions = Object.entries(ITEMS_CATALOG).filter(
    ([id]) => (player.inventory?.[id] || 0) > 0
  );

  const incompatibleSellCount =
    sellableWeapons.filter((w) => !isWeaponCompatible(w, classId)).length +
    sellableArmors.filter((a) => !isArmorCompatible(a, classId)).length;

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
        {/* Cabeçalho do Mercador */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#78562b]/45">
          <div>
            <span className="font-rpg text-[10px] sm:text-xs uppercase tracking-widest text-amber-400 font-bold">
              ✦ Empório &amp; Forja de Eldoria
            </span>
            <h2 className="text-xl sm:text-3xl font-bold text-[#f6ead7] mt-0.5 flex items-center gap-2">
              <Store className="w-6 h-6 text-amber-400 shrink-0" />
              <span>Mercador da Guilda</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#cbb799] italic mt-0.5">
              Adquira armaduras forjadas, reabasteça suas poções ou venda
              espólios conquistados nas masmorras.
              {merchantDiscountPct > 0 && (
                <strong className="not-italic text-emerald-300 ml-1.5">
                  (Prestígio na Guilda: -{merchantDiscountPct}% de desconto!)
                </strong>
              )}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
            <div className="px-3.5 py-2 rounded-sm bg-[#2b1d0f] border border-amber-500/55 text-amber-300 flex items-center gap-2 shadow-inner">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-rpg font-extrabold text-base">
                {player.gold} Ouro
              </span>
            </div>

            <button
              type="button"
              onClick={closeShopModal}
              className="px-3.5 py-2.5 medieval-btn text-xs font-bold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Voltar</span>
            </button>
          </div>
        </div>

        {/* Sub-abas da Loja */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShopTab('armors')}
            className={`font-rpg px-3.5 py-2 rounded-sm text-xs font-bold border flex items-center gap-2 transition ${
              shopTab === 'armors'
                ? 'bg-[#362514] border-amber-400 text-amber-200 shadow-inner'
                : 'medieval-subpanel text-[#bba586] hover:text-amber-200'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Comprar Armaduras</span>
          </button>

          <button
            type="button"
            onClick={() => setShopTab('potions')}
            className={`font-rpg px-3.5 py-2 rounded-sm text-xs font-bold border flex items-center gap-2 transition ${
              shopTab === 'potions'
                ? 'bg-[#15291d] border-emerald-400 text-emerald-200 shadow-inner'
                : 'medieval-subpanel text-[#bba586] hover:text-amber-200'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>Comprar Poções</span>
          </button>

          <button
            type="button"
            onClick={() => setShopTab('sell')}
            className={`font-rpg px-3.5 py-2 rounded-sm text-xs font-bold border flex items-center gap-2 transition ${
              shopTab === 'sell'
                ? 'bg-[#362514] border-amber-400 text-amber-200 shadow-inner'
                : 'medieval-subpanel text-[#bba586] hover:text-amber-200'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span>
              Vender Itens ({sellableWeapons.length + sellableArmors.length})
            </span>
          </button>
        </div>

        {/* ================= ABA 1: COMPRAR ARMADURAS ================= */}
        {shopTab === 'armors' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'all', label: 'Todas as Peças' },
                  { id: 'helm', label: 'Elmos' },
                  { id: 'chest', label: 'Peitorais' },
                  { id: 'boots', label: 'Botas' },
                ].map((flt) => (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setSlotFilter(flt.id)}
                    className={`font-rpg px-2.5 py-1 rounded-sm border text-[11px] font-bold transition ${
                      slotFilter === flt.id
                        ? 'bg-[#362514] border-amber-400 text-amber-200'
                        : 'bg-[#140e09] border-[#523b20] text-[#b59d7d] hover:text-amber-200'
                    }`}
                  >
                    {flt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOnlyCompatible(!onlyCompatible)}
                className={`font-rpg px-3 py-1 rounded-sm border text-[11px] font-bold transition ${
                  onlyCompatible
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                    : 'bg-[#140e09] border-[#523b20] text-[#b59d7d]'
                }`}
              >
                {onlyCompatible
                  ? `✓ Mostrando Compatíveis (${classLabel})`
                  : 'Mostrando Todas as Classes'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {visibleArmors.map((armor) => {
                const rConf =
                  RARITY_CONFIG[armor.rarity || 'comum'] || RARITY_CONFIG.comum;
                const compat = isArmorCompatible(armor, classId);
                const owned = ownedArmorIds.includes(armor.id);
                const reqLvl = armor.minLevel || 1;
                const isLevelLocked = player.level < reqLvl;
                const finalArmorPrice = getShopDiscountedPrice(
                  armor.buyPrice,
                  legacy
                );
                const canAfford = (player.gold || 0) >= finalArmorPrice;

                const bonusSummary = Object.entries(armor.bonuses || {})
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
                    return `+${val}${k === 'critChance' ? '' : ' '}${
                      shortNames[k] || k
                    }`;
                  })
                  .join(' • ');

                return (
                  <div
                    key={armor.id}
                    className={`medieval-subpanel p-4 flex flex-col justify-between gap-3 transition ${
                      isLevelLocked ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold ${rConf.badgeCls}`}
                          >
                            {rConf.label}
                          </span>
                          <span className="font-rpg text-[10px] px-2 py-0.5 rounded-sm bg-[#251a10] border border-[#5e4324] text-amber-200 flex items-center gap-1">
                            {renderArmorSlotIcon(armor.slot, 'w-3 h-3')}
                            {ARMOR_SLOTS[armor.slot]?.shortLabel}
                          </span>
                          {reqLvl > 1 && (
                            <span
                              className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold ${
                                isLevelLocked
                                  ? 'bg-amber-950/70 border-amber-600/50 text-amber-300'
                                  : 'bg-[#1f160d] border-[#523b20] text-[#b59d7d]'
                              }`}
                            >
                              {isLevelLocked
                                ? `🔒 Libera Nv. ${reqLvl}`
                                : `Nv. ${reqLvl}+`}
                            </span>
                          )}
                        </div>

                        <span
                          className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold flex items-center gap-1 ${
                            compat
                              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-600/40'
                              : 'bg-red-950/60 text-red-300 border-red-700/40'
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
                              Outra Classe
                            </>
                          )}
                        </span>
                      </div>

                      <div className={`font-rpg font-bold text-base ${rConf.textCls}`}>
                        {armor.name}
                      </div>

                      <div className="text-xs text-amber-200 font-semibold">
                        {bonusSummary}
                      </div>

                      <p className="text-xs sm:text-sm text-[#c7b293] leading-snug">
                        {armor.description}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#543c20]/45 flex items-center justify-between gap-2">
                      <span className="font-rpg text-xs font-bold text-amber-300 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-400" />
                        {finalArmorPrice} Ouro
                        {finalArmorPrice < armor.buyPrice && (
                          <span className="line-through text-[10px] text-[#9c8669] ml-0.5">
                            {armor.buyPrice}
                          </span>
                        )}
                      </span>

                      {owned ? (
                        <span className="font-rpg text-xs px-3 py-1.5 rounded-sm bg-[#241a10] border border-[#594022] text-[#9c8669] font-bold">
                          ✓ No Inventário
                        </span>
                      ) : isLevelLocked ? (
                        <span className="font-rpg text-xs px-3 py-1.5 rounded-sm bg-[#21170e] border border-amber-700/40 text-amber-300/80 font-bold flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          Requer Nv. {reqLvl}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => buyShopArmor(armor.id)}
                          className="px-3.5 py-1.5 medieval-btn-primary disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold"
                        >
                          Comprar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= ABA 2: COMPRAR POÇÕES ================= */}
        {shopTab === 'potions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {Object.entries(ITEMS_CATALOG).map(([id, item]) => {
              const rConf =
                RARITY_CONFIG[item.rarity || 'comum'] || RARITY_CONFIG.comum;
              const qtyOwned = player.inventory?.[id] || 0;
              const reqLvl = item.minLevel || 1;
              const isLevelLocked = player.level < reqLvl;
              const finalPotionPrice = getShopDiscountedPrice(
                item.price,
                legacy
              );
              const canAfford = (player.gold || 0) >= finalPotionPrice;

              return (
                <div
                  key={id}
                  className={`medieval-subpanel p-4 flex flex-col justify-between gap-3 transition ${
                    isLevelLocked ? 'opacity-65' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold ${rConf.badgeCls}`}
                        >
                          {rConf.label}
                        </span>
                        {reqLvl > 1 && (
                          <span
                            className={`font-rpg text-[10px] px-2 py-0.5 rounded-sm border font-bold ${
                              isLevelLocked
                                ? 'bg-amber-950/70 border-amber-600/50 text-amber-300'
                                : 'bg-[#1f160d] border-[#523b20] text-[#b59d7d]'
                            }`}
                          >
                            {isLevelLocked
                              ? `🔒 Libera Nv. ${reqLvl}`
                              : `Nv. ${reqLvl}+`}
                          </span>
                        )}
                      </div>
                      <span className="font-rpg text-xs text-[#cbb596]">
                        Na mochila:{' '}
                        <strong className="text-amber-300">x{qtyOwned}</strong>
                      </span>
                    </div>

                    <div className={`font-rpg font-bold text-base ${rConf.textCls}`}>
                      {item.name}
                    </div>
                    <p className="text-xs sm:text-sm text-[#c7b293]">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#543c20]/45 flex items-center justify-between gap-2">
                    <span className="font-rpg text-xs font-bold text-amber-300 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      {finalPotionPrice} Ouro
                      {finalPotionPrice < item.price && (
                        <span className="line-through text-[10px] text-[#9c8669] ml-0.5">
                          {item.price}
                        </span>
                      )}
                    </span>

                    {isLevelLocked ? (
                      <span className="font-rpg text-xs px-3 py-1.5 rounded-sm bg-[#21170e] border border-amber-700/40 text-amber-300/80 font-bold flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Requer Nv. {reqLvl}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => buyShopPotion(id)}
                        className="px-4 py-1.5 medieval-btn-primary disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold"
                      >
                        Comprar +1
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ================= ABA 3: VENDER ITENS DROPADOS ================= */}
        {shopTab === 'sell' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 medieval-subpanel">
              <p className="text-xs sm:text-sm text-[#dfd0b8]">
                Equipamentos atualmente equipados e armas iniciais não aparecem
                para venda por segurança.
              </p>

              {incompatibleSellCount > 0 && (
                <button
                  type="button"
                  onClick={sellAllIncompatibleGear}
                  className="px-3.5 py-2 medieval-btn-primary text-xs font-bold flex items-center gap-1.5 shrink-0"
                >
                  <Coins className="w-4 h-4" />
                  <span>
                    Vender Incompatíveis ({incompatibleSellCount})
                  </span>
                </button>
              )}
            </div>

            {sellableWeapons.length === 0 &&
            sellableArmors.length === 0 &&
            sellablePotions.length === 0 ? (
              <div className="p-6 medieval-subpanel text-center text-sm text-[#baa282] italic">
                Você não possui equipamentos sobressalentes ou poções para
                vender no momento.
              </div>
            ) : (
              <div className="space-y-4">
                {/* Armas para Venda */}
                {sellableWeapons.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-rpg text-xs uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1.5">
                      <Sword className="w-3.5 h-3.5" />
                      Armas na Mochila ({sellableWeapons.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sellableWeapons.map((w) => {
                        const rConf =
                          RARITY_CONFIG[w.rarity || 'comum'] ||
                          RARITY_CONFIG.comum;
                        const compat = isWeaponCompatible(w, classId);
                        return (
                          <div
                            key={w.id}
                            className="medieval-subpanel p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div
                                className={`font-rpg font-bold text-sm truncate ${rConf.textCls}`}
                              >
                                {w.name}
                              </div>
                              <div className="text-xs text-[#baa282]">
                                {rConf.label} • {w.subClass || 'Arma'}{' '}
                                {!compat && (
                                  <span className="text-red-300 font-semibold">
                                    (Outra Classe)
                                  </span>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => sellWeapon(w.id)}
                              className="px-3 py-1.5 medieval-btn text-amber-200 text-xs font-bold shrink-0 flex items-center gap-1"
                            >
                              <Coins className="w-3.5 h-3.5 text-amber-400" />
                              +{w.sellPrice || 50}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Armaduras para Venda */}
                {sellableArmors.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-rpg text-xs uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" />
                      Armaduras na Mochila ({sellableArmors.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sellableArmors.map((a) => {
                        const rConf =
                          RARITY_CONFIG[a.rarity || 'comum'] ||
                          RARITY_CONFIG.comum;
                        const compat = isArmorCompatible(a, classId);
                        return (
                          <div
                            key={a.id}
                            className="medieval-subpanel p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div
                                className={`font-rpg font-bold text-sm truncate ${rConf.textCls}`}
                              >
                                {a.name}
                              </div>
                              <div className="text-xs text-[#baa282]">
                                {rConf.label} •{' '}
                                {ARMOR_SLOTS[a.slot]?.shortLabel}{' '}
                                {!compat && (
                                  <span className="text-red-300 font-semibold">
                                    (Outra Classe)
                                  </span>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => sellArmor(a.id)}
                              className="px-3 py-1.5 medieval-btn text-amber-200 text-xs font-bold shrink-0 flex items-center gap-1"
                            >
                              <Coins className="w-3.5 h-3.5 text-amber-400" />
                              +{a.sellPrice || 20}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Poções para Venda */}
                {sellablePotions.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-rpg text-xs uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5" />
                      Poções &amp; Suprimentos
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sellablePotions.map(([id, item]) => {
                        const qty = player.inventory?.[id] || 0;
                        const sellVal = Math.max(
                          10,
                          Math.round(item.price * 0.5)
                        );
                        return (
                          <div
                            key={id}
                            className="medieval-subpanel p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="font-rpg font-bold text-sm text-[#f5e8d3] truncate">
                                {item.name}{' '}
                                <span className="text-amber-400">x{qty}</span>
                              </div>
                              <div className="text-xs text-[#baa282]">
                                Vender 1 unidade
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => sellPotion(id)}
                              className="px-3 py-1.5 medieval-btn text-amber-200 text-xs font-bold shrink-0 flex items-center gap-1"
                            >
                              <Coins className="w-3.5 h-3.5 text-amber-400" />+
                              {sellVal}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
