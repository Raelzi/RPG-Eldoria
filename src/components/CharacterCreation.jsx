import React, { useState } from 'react';
import {
  Shield,
  Flame,
  Sword,
  Sparkles,
  Dices,
  CheckCircle2,
  ChevronRight,
  Zap,
  Crown,
  Award,
} from 'lucide-react';
import { CLASSES, STARTING_WEAPONS, SKILLS } from '../data/characterData';
import { getLegacyStartingBonuses } from '../data/legacyData';
import { useGameStore } from '../store/useGameStore';
import LegacyView from './LegacyView';

const CLASS_ICONS = {
  Shield,
  Flame,
  Sword,
  Sparkles,
};

const FANTASY_NAMES = [
  'Kaelen Corvo-Cinzento',
  'Lyra do Véu Astral',
  'Theron Quebra-Ferro',
  'Vaelis Lâmina-Noturna',
  'Seraphina Solari',
  'Draven de Eldoria',
  'Elowen Sussurro-Verde',
];

export default function CharacterCreation() {
  const startNewAdventure = useGameStore((s) => s.startNewAdventure);
  const legacy = useGameStore((s) => s.legacy);

  const [name, setName] = useState('Kaelen de Eldoria');
  const [selectedClassId, setSelectedClassId] = useState(CLASSES[0].id);
  const [selectedWeaponId, setSelectedWeaponId] = useState(
    CLASSES[0].recommendedWeapon
  );
  const [selectedSkills, setSelectedSkills] = useState([
    CLASSES[0].recommendedSkills[0],
  ]);
  const [showLegacyPanel, setShowLegacyPanel] = useState(false);

  const legacyBonuses = getLegacyStartingBonuses(legacy);
  const legacyPoints = legacy?.points || 0;
  const hallCount = legacy?.hallOfLegends?.length || 0;

  const currentClass =
    CLASSES.find((c) => c.id === selectedClassId) || CLASSES[0];
  const currentWeapon =
    STARTING_WEAPONS.find((w) => w.id === selectedWeaponId) ||
    STARTING_WEAPONS[0];

  const availableWeapons = STARTING_WEAPONS.filter(
    (w) => w.classId === selectedClassId
  );

  const availableSkills = SKILLS.filter(
    (sk) => sk.classId === selectedClassId
  );

  const handleSelectClass = (cls) => {
    setSelectedClassId(cls.id);
    setSelectedWeaponId(cls.recommendedWeapon);
    setSelectedSkills([cls.recommendedSkills[0]]);
  };

  const handleSelectWeapon = (weaponId) => {
    setSelectedWeaponId(weaponId);
    const compatibleSkill = SKILLS.find(
      (s) => s.classId === selectedClassId && s.requiresWeapon === weaponId
    );
    if (compatibleSkill) {
      setSelectedSkills([compatibleSkill.id]);
    }
  };

  const toggleSkill = (skillId) => {
    const targetSkill = SKILLS.find((s) => s.id === skillId);
    if (
      targetSkill?.requiresWeapon &&
      selectedWeaponId !== targetSkill.requiresWeapon
    ) {
      return;
    }
    setSelectedSkills([skillId]);
  };

  const randomizeName = () => {
    const others = FANTASY_NAMES.filter((n) => n !== name);
    setName(others[Math.floor(Math.random() * others.length)]);
  };

  const previewStats = {
    hp:
      currentClass.baseStats.maxHp +
      (currentWeapon.bonuses.maxHp || 0) +
      legacyBonuses.bonusMaxHp,
    mp:
      currentClass.baseStats.maxMp +
      (currentWeapon.bonuses.maxMp || 0) +
      legacyBonuses.bonusMaxMp,
    str: currentClass.baseStats.str + (currentWeapon.bonuses.str || 0),
    int: currentClass.baseStats.int + (currentWeapon.bonuses.int || 0),
    dex: currentClass.baseStats.dex + (currentWeapon.bonuses.dex || 0),
    def: currentClass.baseStats.def + (currentWeapon.bonuses.def || 0),
    crit:
      currentClass.baseStats.critChance +
      (currentWeapon.bonuses.critChance || 0),
    gold: 35 + legacyBonuses.bonusGold,
  };

  const activeLegacySummary = [
    legacyBonuses.bonusMaxHp > 0 ? `+${legacyBonuses.bonusMaxHp} HP` : null,
    legacyBonuses.bonusMaxMp > 0 ? `+${legacyBonuses.bonusMaxMp} MP` : null,
    legacyBonuses.bonusGold > 0 ? `+${legacyBonuses.bonusGold} Ouro` : null,
    legacyBonuses.extraHealthPotions > 0 ? '+Poções extras' : null,
    legacyBonuses.shopDiscountPct > 0
      ? `-${legacyBonuses.shopDiscountPct}% Loja`
      : null,
    legacyBonuses.xpMultiplier > 1
      ? `+${Math.round((legacyBonuses.xpMultiplier - 1) * 100)}% XP`
      : null,
    legacyBonuses.maxRelics > 3 ? '4 Relíquias' : null,
  ].filter(Boolean);

  const canStart = name.trim().length > 0 && selectedSkills.length === 1;

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-10 animate-fade-in">
      {/* Brasão & Estandarte Inicial */}
      <div className="text-center mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-sm font-rpg text-[10px] sm:text-xs font-bold uppercase tracking-widest bg-[#251a10] text-amber-400 border border-amber-600/45 mb-3 shadow-inner">
          <span>✦</span>
          <span>RPG Roguelike</span>
          <span>✦</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#f6ead7] tracking-wide">
          Crônicas de <span className="text-amber-400">Eldoria</span>
        </h1>
        <div className="flex items-center justify-center gap-3 max-w-xs mx-auto my-3">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-600/60" />
          <span className="text-amber-500 text-xs">⚔</span>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-600/60" />
        </div>
        <p className="text-[#cbb697] max-w-2xl mx-auto text-sm sm:text-base md:text-lg italic px-2">
          Forje seu juramento escolhendo sua linhagem marcial, armamento inicial
          e técnica de combate antes de adentrar as terras sob o Eclipse.
        </p>

        {/* Botão de Acesso Rápido ao Legado & Salão das Lendas */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowLegacyPanel(!showLegacyPanel)}
            className={`px-4 py-2.5 rounded-sm font-rpg text-xs sm:text-sm font-bold border transition flex items-center gap-2 shadow-md ${
              showLegacyPanel
                ? 'bg-[#3b2812] border-amber-400 text-amber-200'
                : legacyPoints > 0
                ? 'medieval-btn-primary'
                : 'medieval-btn text-amber-200 border-amber-600/55'
            }`}
          >
            <Crown className="w-4 h-4 shrink-0" />
            <span>
              {showLegacyPanel
                ? 'Fechar Legado & Salão das Lendas'
                : `Legado & Salão das Lendas (${hallCount})`}
            </span>
            <span
              className={`px-2 py-0.5 rounded-sm text-[10px] font-extrabold flex items-center gap-1 ${
                showLegacyPanel || legacyPoints === 0
                  ? 'bg-[#1a1108] text-amber-300 border border-amber-600/40'
                  : 'bg-[#1a1005] text-amber-300'
              }`}
            >
              <Award className="w-3 h-3" />
              {legacyPoints} Legado
            </span>
          </button>
        </div>
      </div>

      {/* Painel Expansível de Meta-Progressão antes da run */}
      {showLegacyPanel && (
        <div className="mb-6">
          <LegacyView
            isEmbedded={false}
            onClose={() => setShowLegacyPanel(false)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* Coluna Principal: Escolhas */}
        <div className="lg:col-span-2 space-y-5 sm:space-y-6">
          {/* 1. Nome do Personagem */}
          <section className="medieval-panel p-4 sm:p-5">
            <label className="block font-rpg text-xs uppercase tracking-wider text-amber-400 font-bold mb-2.5">
              I. Nome de Batismo
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                maxLength={32}
                onChange={(e) => setName(e.target.value)}
                placeholder="Inscreva o nome do seu herói..."
                className="flex-1 bg-[#110c08] border border-[#6e4f2a] focus:border-amber-400 rounded-sm px-3.5 sm:px-4 py-2 sm:py-2.5 text-base sm:text-lg text-[#f5e8d3] outline-none shadow-inner transition"
              />
              <button
                type="button"
                onClick={randomizeName}
                className="px-3.5 py-2 medieval-btn flex items-center gap-1.5 text-xs shrink-0"
                title="Sortear nome"
              >
                <Dices className="w-4 h-4 text-amber-400" />
                <span>Sortear</span>
              </button>
            </div>
          </section>

          {/* 2. Escolha da Classe */}
          <section className="medieval-panel p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-3.5 pb-2 border-b border-[#6e4f2a]/40">
              <h2 className="font-rpg text-xs sm:text-sm uppercase tracking-wider text-amber-400 font-bold">
                II. Ordem &amp; Vocação
              </h2>
              <span className="text-xs text-[#baa282] italic">
                Define atributos de sangue e dom passivo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CLASSES.map((cls) => {
                const IconComp = CLASS_ICONS[cls.icon] || Shield;
                const isSelected = cls.id === selectedClassId;

                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => handleSelectClass(cls)}
                    className={`text-left p-4 rounded-sm border transition-all ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#332314] to-[#21160c] border-amber-400 shadow-lg ring-1 ring-amber-500/30'
                        : 'medieval-subpanel hover:border-[#9e7340]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-sm border shrink-0 ${
                            isSelected
                              ? 'bg-[#3f2b16] border-amber-500/60 text-amber-300'
                              : 'bg-[#1d140c] border-[#573e21] text-[#b59d7d]'
                          }`}
                        >
                          <IconComp className="w-4 sm:w-5 h-4 sm:h-5" />
                        </div>
                        <div>
                          <h3 className="font-rpg font-bold text-[#f5e8d3] text-sm sm:text-base leading-snug">
                            {cls.name}
                          </h3>
                          <p className="text-xs text-amber-400/90 italic line-clamp-1">
                            {cls.tagline}
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 sm:w-5 h-4 sm:h-5 text-amber-400 shrink-0 mt-0.5" />
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#cbb799] mt-2 leading-relaxed">
                      {cls.description}
                    </p>
                    <div className="mt-2.5 pt-2 border-t border-[#5c4122]/50 text-xs text-[#e2d2b9]">
                      <span className="font-rpg text-amber-300 font-bold text-[10px] uppercase">
                        Dom:{' '}
                      </span>
                      {cls.passive.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Escolha da Arma Inicial */}
          <section className="medieval-panel p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-3.5 pb-2 border-b border-[#6e4f2a]/40">
              <h2 className="font-rpg text-xs sm:text-sm uppercase tracking-wider text-amber-400 font-bold">
                III. Armamento de Juramento
              </h2>
              <span className="text-xs text-[#baa282] italic">
                Define sua especialização inicial
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {availableWeapons.map((wpn) => {
                const isSelected = wpn.id === selectedWeaponId;
                const scaleLabels = {
                  str: 'Força',
                  int: 'Inteligência',
                  dex: 'Destreza',
                };

                return (
                  <button
                    key={wpn.id}
                    type="button"
                    onClick={() => handleSelectWeapon(wpn.id)}
                    className={`text-left p-3.5 sm:p-4 rounded-sm border transition-all ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#332314] to-[#21160c] border-amber-400 shadow-lg ring-1 ring-amber-500/30'
                        : 'medieval-subpanel hover:border-[#9e7340]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-rpg font-bold text-[#f5e8d3] text-sm">
                        {wpn.name}
                      </span>
                      <span className="font-rpg text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#2f2010] text-amber-300 border border-amber-600/45 font-bold">
                        {wpn.subClass}
                      </span>
                    </div>
                    <div className="text-xs text-[#baa282] italic mt-0.5">
                      {wpn.type} • Escala com{' '}
                      <strong className="text-[#f0dfc6] not-italic">
                        {scaleLabels[wpn.scalingStat]}
                      </strong>
                    </div>
                    <p className="text-xs sm:text-sm text-[#cbb799] mt-1.5 leading-snug">
                      {wpn.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {Object.entries(wpn.bonuses)
                        .filter(([, val]) => val > 0)
                        .map(([k, val]) => (
                          <span
                            key={k}
                            className="font-rpg text-[10px] px-2 py-0.5 rounded-sm bg-[#1f160d] border border-[#5d4223] text-emerald-300 font-bold"
                          >
                            +{val} {k.toUpperCase()}
                          </span>
                        ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Habilidades Iniciais */}
          <section className="medieval-panel p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-3.5 pb-2 border-b border-[#6e4f2a]/40">
              <h2 className="font-rpg text-xs sm:text-sm uppercase tracking-wider text-amber-400 font-bold">
                IV. Arte Marcial ou Arcana
              </h2>
              <span className="text-xs text-[#baa282] italic">
                Técnicas vinculadas à arma empunhada
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {availableSkills.map((sk) => {
                const isSelected = selectedSkills.includes(sk.id);
                const reqWeapon = STARTING_WEAPONS.find(
                  (w) => w.id === sk.requiresWeapon
                );
                const isWeaponBlocked = Boolean(
                  sk.requiresWeapon && selectedWeaponId !== sk.requiresWeapon
                );

                return (
                  <button
                    key={sk.id}
                    type="button"
                    disabled={isWeaponBlocked}
                    onClick={() => toggleSkill(sk.id)}
                    className={`text-left p-3.5 sm:p-4 rounded-sm border transition-all ${
                      isWeaponBlocked
                        ? 'opacity-35 cursor-not-allowed bg-[#110c08] border-[#362615] text-[#7a6852]'
                        : isSelected
                        ? 'bg-gradient-to-b from-[#2f2014] to-[#1e140c] border-amber-400 shadow-lg ring-1 ring-amber-400/30'
                        : 'medieval-subpanel hover:border-[#9e7340]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-rpg font-bold text-sm flex items-center gap-1.5 ${
                          isWeaponBlocked ? 'text-[#87745c]' : 'text-[#f5e8d3]'
                        }`}
                      >
                        <Zap
                          className={`w-3.5 h-3.5 ${
                            isWeaponBlocked
                              ? 'text-[#635340]'
                              : 'text-amber-400'
                          }`}
                        />
                        {sk.name}
                      </span>
                      <span
                        className={`font-rpg text-[10px] font-bold px-2 py-0.5 rounded-sm border ${
                          isWeaponBlocked
                            ? 'bg-[#140e09] border-[#382817] text-[#6e5d48]'
                            : 'bg-sky-950/60 text-sky-300 border-sky-700/40'
                        }`}
                      >
                        {sk.cost} MP
                      </span>
                    </div>
                    <p
                      className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${
                        isWeaponBlocked ? 'text-[#75644e]' : 'text-[#cbb799]'
                      }`}
                    >
                      {sk.description}
                    </p>
                    {isWeaponBlocked && (
                      <div className="mt-1.5 font-rpg text-[10px] font-bold text-amber-500/80 uppercase tracking-wider">
                        🔒 Requer {reqWeapon?.name || 'outra arma'}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Coluna Direita: Pergaminho de Ficha e Botão Iniciar */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-6 medieval-parchment p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#78562b]/45">
              <span className="font-rpg text-[10px] uppercase tracking-widest text-amber-400 font-bold">
                ✦ Registro da Guilda
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#f6ead7] mt-0.5 truncate">
                {name || 'Sem Nome'}
              </h2>
              <p className="font-rpg text-xs text-amber-300/90 mt-0.5">
                {currentWeapon.subClass} ({currentClass.name}) • Nível 1
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#281210] border border-red-800/50 rounded-sm p-2.5 shadow-inner">
                <div className="font-rpg text-[10px] text-red-300 uppercase">
                  Sangue Máx
                </div>
                <div className="text-lg font-bold text-red-200">
                  {previewStats.hp} HP
                </div>
              </div>
              <div className="bg-[#101c2e] border border-sky-800/50 rounded-sm p-2.5 shadow-inner">
                <div className="font-rpg text-[10px] text-sky-300 uppercase">
                  Éter Máx
                </div>
                <div className="text-lg font-bold text-sky-200">
                  {previewStats.mp} MP
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between py-1 border-b border-[#6e4f2a]/35">
                <span className="text-[#c5af90]">Força (FOR)</span>
                <span className="font-bold text-[#f5e8d3]">
                  {previewStats.str}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#6e4f2a]/35">
                <span className="text-[#c5af90]">Inteligência (INT)</span>
                <span className="font-bold text-[#f5e8d3]">
                  {previewStats.int}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#6e4f2a]/35">
                <span className="text-[#c5af90]">Destreza (DES)</span>
                <span className="font-bold text-[#f5e8d3]">
                  {previewStats.dex}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#6e4f2a]/35">
                <span className="text-[#c5af90]">Defesa (DEF)</span>
                <span className="font-bold text-[#f5e8d3]">
                  {previewStats.def}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#6e4f2a]/35">
                <span className="text-[#c5af90]">Ouro Inicial</span>
                <span className="font-bold text-amber-300">
                  {previewStats.gold} Ouro
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#c5af90]">Chance Crítica</span>
                <span className="font-bold text-amber-300">
                  {previewStats.crit}%
                </span>
              </div>
            </div>

            {activeLegacySummary.length > 0 && (
              <div className="p-2.5 rounded-sm bg-[#24190e] border border-amber-500/40 text-xs space-y-1">
                <div className="font-rpg text-[10px] uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1">
                  <Crown className="w-3 h-3 text-amber-400" />
                  Bônus de Legado Ativos
                </div>
                <div className="text-emerald-300 font-semibold">
                  {activeLegacySummary.join(' • ')}
                </div>
              </div>
            )}

            <div className="pt-2.5 border-t border-[#78562b]/45 space-y-1 text-sm">
              <div className="truncate">
                <span className="text-[#baa282]">Armamento: </span>
                <span className="text-[#f5e8d3] font-bold">
                  {currentWeapon.name}
                </span>
              </div>
              <div className="truncate">
                <span className="text-[#baa282]">Técnica: </span>
                <span className="text-amber-300 font-bold">
                  {selectedSkills
                    .map((id) => SKILLS.find((s) => s.id === id)?.name)
                    .filter(Boolean)
                    .join(', ') || 'Selecione 1'}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!canStart}
              onClick={() =>
                startNewAdventure({
                  name,
                  classId: selectedClassId,
                  weaponId: selectedWeaponId,
                  skillIds: selectedSkills,
                })
              }
              className="w-full py-3.5 px-4 medieval-btn-primary disabled:opacity-40 disabled:cursor-not-allowed font-bold text-sm sm:text-base flex items-center justify-center gap-2"
            >
              <span>Selar Juramento &amp; Partir</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
