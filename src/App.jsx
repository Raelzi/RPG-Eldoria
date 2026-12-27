import React from 'react';
import {
  BookOpen,
  Backpack,
  GitBranch,
  Shield,
  Store,
  Crown,
} from 'lucide-react';
import { useGameStore } from './store/useGameStore';
import CharacterCreation from './components/CharacterCreation';
import PlayerSidebar from './components/PlayerSidebar';
import StoryView from './components/StoryView';
import BattleView from './components/BattleView';
import LevelUpModal from './components/LevelUpModal';
import InventoryView from './components/InventoryView';
import ShopView from './components/ShopView';
import LegacyView from './components/LegacyView';
import GameOverView from './components/GameOverView';

export default function App() {
  const phase = useGameStore((s) => s.phase);
  const player = useGameStore((s) => s.player);
  const legacyPoints = useGameStore((s) => s.legacy?.points || 0);
  const openInventoryModal = useGameStore((s) => s.openInventoryModal);
  const closeInventoryModal = useGameStore((s) => s.closeInventoryModal);
  const openShopModal = useGameStore((s) => s.openShopModal);
  const closeShopModal = useGameStore((s) => s.closeShopModal);
  const openSkillTreeModal = useGameStore((s) => s.openSkillTreeModal);
  const closeLevelUpModal = useGameStore((s) => s.closeLevelUpModal);
  const openLegacyModal = useGameStore((s) => s.openLegacyModal);
  const closeLegacyModal = useGameStore((s) => s.closeLegacyModal);

  if (phase === 'creation' || !player) {
    return (
      <main className="min-h-screen pb-12">
        <CharacterCreation />
      </main>
    );
  }

  if (phase === 'gameover') {
    return (
      <main className="min-h-screen px-4 py-8">
        <GameOverView />
      </main>
    );
  }

  const unseenCount =
    (player.unseenWeapons?.length || 0) + (player.unseenArmors?.length || 0);
  const skillPts = player.skillPoints || 0;
  const showMainTabs = [
    'story',
    'inventory',
    'shop',
    'levelup',
    'legacy',
  ].includes(phase);

  const goToStory = () => {
    if (phase === 'inventory') closeInventoryModal();
    if (phase === 'shop') closeShopModal();
    if (phase === 'levelup') closeLevelUpModal();
    if (phase === 'legacy') closeLegacyModal();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Cabeçalho Heráldico Rústico */}
      <header className="border-b-2 border-[#7a562c]/65 bg-gradient-to-b from-[#1e150e]/95 to-[#130d08]/95 backdrop-blur shadow-xl sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-15 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-sm bg-[#2a1d12] border border-amber-600/50 flex items-center justify-center text-amber-400 shadow-inner">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <span className="font-display text-base sm:text-xl font-bold tracking-wider text-[#f3e5cc]">
                Crônicas de <span className="text-amber-400">Eldoria</span>
              </span>
            </div>
            <span className="hidden sm:inline-block font-rpg text-[10px] px-2 py-0.5 rounded-sm bg-[#261b11] text-amber-300/80 border border-amber-700/40 uppercase tracking-widest">
              RPG Roguelike
            </span>
          </div>

          <div className="text-xs text-[#c7b293] flex items-center gap-2">
            <span className="hidden sm:inline italic">Estado:</span>
            <strong className="font-rpg text-[11px] text-amber-200 uppercase px-2.5 py-1 rounded-sm bg-[#2b1d10] border border-amber-600/45 shadow-inner">
              {phase === 'battle'
                ? '⚔ Em Combate'
                : phase === 'inventory'
                ? '🎒 Inventário'
                : phase === 'shop'
                ? '⚖ Loja'
                : phase === 'levelup'
                ? '✦ Maestria'
                : phase === 'legacy'
                ? '🏛 Legado'
                : '📜 Crônica'}
            </strong>
          </div>
        </div>
      </header>

      {/* Layout Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-20 order-2 lg:order-1">
          <PlayerSidebar />
        </div>

        <div className="lg:col-span-8 order-1 lg:order-2 space-y-4">
          {/* Abas Principais (Crônica | Inventário | Loja | Habilidades | Legado) */}
          {showMainTabs && (
            <nav className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 medieval-panel p-1.5 text-xs sm:text-sm">
              <button
                type="button"
                onClick={goToStory}
                className={`py-2.5 px-2 rounded-sm font-rpg font-bold flex items-center justify-center gap-1.5 transition ${
                  phase === 'story'
                    ? 'bg-gradient-to-b from-[#3d2b19] to-[#261a0f] text-amber-300 border border-amber-500/60 shadow-inner'
                    : 'text-[#bba689] hover:text-amber-200 hover:bg-[#1e150d]'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span className="truncate">Crônica</span>
              </button>

              <button
                type="button"
                onClick={openInventoryModal}
                className={`py-2.5 px-2 rounded-sm font-rpg font-bold flex items-center justify-center gap-1.5 transition ${
                  phase === 'inventory'
                    ? 'bg-gradient-to-b from-[#3d2b19] to-[#261a0f] text-amber-300 border border-amber-500/60 shadow-inner'
                    : 'text-[#bba689] hover:text-amber-200 hover:bg-[#1e150d]'
                }`}
              >
                <Backpack className="w-4 h-4 shrink-0" />
                <span className="truncate">Inventário</span>
                {unseenCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-sm bg-amber-400 text-[#1a1007] text-[10px] font-extrabold shrink-0">
                    +{unseenCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={openShopModal}
                className={`py-2.5 px-2 rounded-sm font-rpg font-bold flex items-center justify-center gap-1.5 transition ${
                  phase === 'shop'
                    ? 'bg-gradient-to-b from-[#3d2b19] to-[#261a0f] text-amber-300 border border-amber-500/60 shadow-inner'
                    : 'text-[#bba689] hover:text-amber-200 hover:bg-[#1e150d]'
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <span className="truncate">Loja</span>
              </button>

              <button
                type="button"
                onClick={openSkillTreeModal}
                className={`py-2.5 px-2 rounded-sm font-rpg font-bold flex items-center justify-center gap-1.5 transition ${
                  phase === 'levelup'
                    ? 'bg-gradient-to-b from-[#3d2b19] to-[#261a0f] text-amber-300 border border-amber-500/60 shadow-inner'
                    : 'text-[#bba689] hover:text-amber-200 hover:bg-[#1e150d]'
                }`}
              >
                <GitBranch className="w-4 h-4 shrink-0" />
                <span className="truncate">Habilidades</span>
                {skillPts > 0 && (
                  <span className="px-1.5 py-0.2 rounded-sm bg-amber-400 text-[#1a1007] text-[10px] font-extrabold shrink-0">
                    +{skillPts}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={openLegacyModal}
                className={`col-span-2 sm:col-span-1 py-2.5 px-2 rounded-sm font-rpg font-bold flex items-center justify-center gap-1.5 transition ${
                  phase === 'legacy'
                    ? 'bg-gradient-to-b from-[#3d2b19] to-[#261a0f] text-amber-300 border border-amber-500/60 shadow-inner'
                    : 'text-[#bba689] hover:text-amber-200 hover:bg-[#1e150d]'
                }`}
              >
                <Crown className="w-4 h-4 shrink-0" />
                <span className="truncate">Legado</span>
                {legacyPoints > 0 && (
                  <span className="px-1.5 py-0.2 rounded-sm bg-amber-500/30 border border-amber-400/50 text-amber-200 text-[10px] font-extrabold shrink-0">
                    {legacyPoints}
                  </span>
                )}
              </button>
            </nav>
          )}

          {phase === 'story' && <StoryView />}
          {phase === 'inventory' && <InventoryView />}
          {phase === 'shop' && <ShopView />}
          {phase === 'legacy' && <LegacyView />}
          {phase === 'battle' && <BattleView />}
          {phase === 'levelup' && <LevelUpModal />}
        </div>
      </main>
    </div>
  );
}
