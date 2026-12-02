import { LOOT_WEAPONS, isWeaponCompatible } from '../data/characterData';
import {
  DUNGEON_CHAMBERS,
  DUNGEON_SENSORY,
  DUNGEON_THEMES,
  DUNGEON_TRAPS,
} from '../data/dndContentData';

/**
 * Motor Narrativo Híbrido + Sistemas do Guia do Mestre (D&D 5e):
 * - Campanha ramificada reativa
 * - Masmorras Aleatórias de 4 Salas com Atmosfera, Armadilhas e Mímicos (Cap. 5 & Apêndice A)
 * - O Baralho das Surpresas (Cap. 7, págs. 158–160)
 * - Santuários de Bênçãos Sobrenaturais (Cap. 7, págs. 228–229)
 */

export const REGIONS = {
  crossroads: {
    id: 'crossroads',
    name: 'Encruzilhada das Cinzas',
    dangerLabel: 'ND 1/8–1/2 (30%)',
    encounterRate: 0.3,
    enemyTier: 'tier1',
  },
  whispering_woods: {
    id: 'whispering_woods',
    name: 'Floresta dos Sussurros',
    dangerLabel: 'ND 1/4–3 (45%)',
    encounterRate: 0.45,
    enemyTier: 'tier1',
  },
  sunken_crypts: {
    id: 'sunken_crypts',
    name: 'Catacumbas Submersas',
    dangerLabel: 'ND 1–5 (50%)',
    encounterRate: 0.5,
    enemyTier: 'tier2',
  },
  dungeon: {
    id: 'dungeon',
    name: 'Masmorra Profunda',
    dangerLabel: 'Armadilhas & Monstros',
    encounterRate: 0.5,
    enemyTier: 'tier2',
  },
  eclipse_citadel: {
    id: 'eclipse_citadel',
    name: 'Cidadela do Eclipse',
    dangerLabel: 'ND 2–8 (60%)',
    encounterRate: 0.6,
    enemyTier: 'tier2',
  },
  endless_veil: {
    id: 'endless_veil',
    name: 'Fronteira Infinita do Véu',
    dangerLabel: 'ND 3–9 (55%)',
    encounterRate: 0.55,
    enemyTier: 'tier2',
  },
};

export function buildScene(sceneId, state) {
  const { player, flags } = state;
  const className = player?.classInfo?.name || 'Aventureiro';
  const weaponName = player?.weapon?.name || 'sua arma';

  // Masmorra Aleatória (Apêndice A)
  if (sceneId === 'dungeon_room' || sceneId.startsWith('dungeon_room_')) {
    return generateDungeonRoomScene(state);
  }

  // Cena Interativa do Baralho das Surpresas (Cap. 7)
  if (sceneId.startsWith('deck_scene_')) {
    return generateDeckScene(sceneId, state);
  }

  // Cena Procedural Dinâmica
  if (sceneId.startsWith('proc_')) {
    return generateProceduralScene(sceneId, state);
  }

  const scenes = {
    intro_awakening: () => ({
      id: 'intro_awakening',
      region: 'crossroads',
      chapter: 'Ato I • O Despertar sob Cinzas',
      title: 'O Marco Partidário de Eldoria',
      paragraphs: [
        `O céu cor de chumbo despeja flocos de cinza fria sobre a estrada arruinada. Como ${className}, você ajusta o punho de ${weaponName} ao ouvir gritos abafados vindos além da colina.`,
        `Desde que o Eclipse Eterno engoliu a capital, criaturas espreitam cada trilha. À sua frente, uma carroça tombada fumega ao lado de um marco de pedra antigo: um mercador ferido pede socorro enquanto sombras se movem nos arbustos.`,
      ],
      choices: [
        {
          id: 'help_merchant',
          label: 'Proteger e socorrer o mercador ferido',
          hint: 'Ganha gratidão, uma pista valiosa e chance de emboscada imediata',
          encounterChance: 0.55,
          nextScene: 'crossroads_aftermath',
          consequence: {
            flag: 'saved_merchant',
            gold: 20,
            hpChange: 0,
            journalText: `Você ergueu ${weaponName} e protegeu o mercador Aldren na estrada das cinzas, conquistando um aliado e informações sobre um atalho antigo.`,
          },
        },
        {
          id: 'loot_wagon',
          label: 'Ignorar os apelos e vasculhar os suprimentos da carroça',
          hint: '[Astúcia] Garante ouro e poção extras, mas endurece sua reputação',
          encounterChance: 0.35,
          nextScene: 'crossroads_aftermath',
          consequence: {
            flag: 'looted_merchant',
            gold: 45,
            addItem: 'health_potion',
            journalText: `Priorizando sua própria sobrevivência, você recolheu suprimentos valiosos dos destroços antes que mais feras cercassem a colina.`,
          },
        },
        {
          id: 'inspect_obelisk',
          label: 'Examinar as runas brilhantes no marco de pedra',
          hint: 'Teste de Inteligência (INT >= 11) para absorver poder místico',
          statCheck: { stat: 'int', target: 11 },
          encounterChance: 0.25,
          nextScene: 'crossroads_aftermath',
          consequenceSuccess: {
            flag: 'deciphered_obelisk',
            mpChange: 25,
            xp: 30,
            permanentStat: { stat: 'int', amount: 2 },
            journalText: `Decifrando os glifos ancestrais do marco, sua mente expandiu (+2 INT permanente) ao vislumbrar a origem do Eclipse.`,
          },
          consequenceFail: {
            hpChange: -12,
            xp: 10,
            journalText: `As runas instáveis repeliram seu toque com uma descarga ardente (-12 HP), mas revelaram dois caminhos rumo ao norte.`,
          },
        },
      ],
    }),

    crossroads_aftermath: () => {
      const introLine = flags.saved_merchant
        ? `Grato pela vida salva, o mercador Aldren entrega-lhe um saco de moedas e um mapa rabiscado: "Evite o portão principal da Cidadela. Há uma passagem esquecida se atravessar a floresta ou as catacumbas."`
        : flags.deciphered_obelisk
        ? `Com o eco das runas ainda vibrando em sua mente, você enxerga linhas sutis de energia cortando o horizonte em duas direções distintas.`
        : `Com a mochila mais pesada e o silêncio retornando à estrada, você observa a bifurcação que leva em direção à Cidadela do Eclipse.`;

      return {
        id: 'crossroads_aftermath',
        region: 'crossroads',
        chapter: 'Ato I • A Bifurcação do Destino',
        title: 'Dois Caminhos para a Escuridão',
        paragraphs: [
          introLine,
          `Ao leste estende-se a Floresta dos Sussurros, onde árvores retorcidas ocultam altares feéricos e patrulhas selvagens. Ao oeste, escadarias quebradas descem às Catacumbas Submersas, repletas de relíquias antigas e guardiões mortos-vivos.`,
        ],
        choices: [
          {
            id: 'go_woods',
            label: 'Seguir pelo Leste: Floresta dos Sussurros',
            hint: 'Perigo Moderado • Bestas, Gnolls, Ursos-Coruja e santuários naturais',
            encounterChance: 0.4,
            nextScene: 'woods_heart',
            consequence: {
              flag: 'path_woods',
              journalText: `Você adentrou a névoa esmeralda da Floresta dos Sussurros, onde cada galho parecia murmurar seu nome.`,
            },
          },
          {
            id: 'go_crypts',
            label: 'Descer pelo Oeste: Catacumbas Submersas',
            hint: 'Perigo Alto • Mortos-Vivos, Limos e relíquias mágicas ancestrais',
            encounterChance: 0.5,
            nextScene: 'crypts_sanctum',
            consequence: {
              flag: 'path_crypts',
              journalText: `Você acendeu uma tocha e desceu às Catacumbas Submersas, enfrentando o ar gélido dos reis esquecidos.`,
            },
          },
          {
            id: 'patrol_crossroads',
            label: 'Explorar os arredores em busca de eventos, relíquias e saques',
            hint: 'Pode revelar Santuários Divinos, Mercadores Raros ou até o Baralho das Surpresas!',
            encounterChance: 0.55,
            nextScene: 'proc_explore_return_crossroads',
            consequence: {
              journalText: `Você decidiu vasculhar as ruínas vizinhas da encruzilhada para fortalecer seu equipamento.`,
            },
          },
        ],
      };
    },

    woods_heart: () => ({
      id: 'woods_heart',
      region: 'whispering_woods',
      chapter: 'Ato II • Floresta dos Sussurros',
      title: 'A Clareira do Carvalho Sangrento',
      paragraphs: [
        `Raízes monumentais emergem da névoa como serpentes petrificadas. No centro da clareira repousa uma fonte de águas prateadas guardada por totens rúnicos e teias luminescentes.`,
        flags.saved_merchant
          ? `Seguindo a dica de Aldren, você nota um compartimento oculto sob as raízes do grande carvalho, brilhando com aço encantado.`
          : `Um silêncio tenso paira no ar; beber da fonte pode restaurar seu vigor, purificar maldições e conceder uma bênção ancestral.`,
      ],
      choices: [
        {
          id: 'drink_spring',
          label: 'Beber das águas prateadas da fonte ancestral',
          hint: 'Restaura Vida/Mana 100%, purifica maldições e concede +15 HP Máx',
          encounterChance: 0.35,
          nextScene: 'citadel_gates',
          consequence: {
            flag: 'blessed_by_spring',
            fullRestore: true,
            purifyCurses: true,
            permanentStat: { stat: 'maxHp', amount: 15 },
            journalText: `As águas prateadas revigoraram seu sangue (+15 HP Máx) antes da marcha final rumo à Cidadela.`,
          },
        },
        {
          id: 'climb_roots',
          label: 'Escalar as raízes espinhosas até o relicário oculto',
          hint: 'Teste de Destreza (DES >= 12) para obter uma Arma Mágica!',
          statCheck: { stat: 'dex', target: 12 },
          encounterChance: 0.45,
          nextScene: 'citadel_gates',
          consequenceSuccess: {
            flag: 'found_forest_relic',
            grantRareWeapon: true,
            xp: 45,
            journalText: `Com agilidade impecável, você alcançou o relicário suspenso e reivindicou uma arma mágica ancestral!`,
          },
          consequenceFail: {
            hpChange: -18,
            gold: 30,
            journalText: `Espinhos venenosos rasgaram sua capa (-18 HP), embora você tenha conseguido resgatar uma bolsa de moedas antigas.`,
          },
        },
        {
          id: 'hunt_woods',
          label: 'Explorar trilhas ocultas da mata fechada',
          hint: 'Eventos dinâmicos com chance de Relíquias, Santuários e combates',
          encounterChance: 0.65,
          nextScene: 'proc_explore_return_woods',
          consequence: {
            journalText: `Você seguiu pegadas frescas mata adentro, caçando predadores para afiar seu domínio com ${weaponName}.`,
          },
        },
      ],
    }),

    crypts_sanctum: () => ({
      id: 'crypts_sanctum',
      region: 'sunken_crypts',
      chapter: 'Ato II • Catacumbas Submersas',
      title: 'O Sarcófago do Rei Sem Nome',
      paragraphs: [
        `A água negra bate em seus tornozelos enquanto ecos metálicos ressoam pelas galerias abobadadas. No salão central, um sarcófago de obsidiana está selado por correntes pesadas.`,
        `Inscrições nas colunas prometem armamento mágico e relíquias reais a quem quebrar o selo, mas o ar gélido denuncia sentinelas imortais.`,
      ],
      choices: [
        {
          id: 'shatter_chains',
          label: 'Arrebentar as correntes do sarcófago à força',
          hint: 'Teste de Força (FOR >= 13) para saquear Arma Mágica e Relíquia!',
          statCheck: { stat: 'str', target: 13 },
          encounterChance: 0.6,
          nextScene: 'citadel_gates',
          consequenceSuccess: {
            flag: 'opened_sarcophagus',
            grantRareWeapon: true,
            grantMagicRelic: true,
            gold: 60,
            xp: 55,
            journalText: `Com um golpe estrondoso de ${weaponName}, você partiu as correntes seculares e tomou o tesouro mágico do sarcófago!`,
          },
          consequenceFail: {
            hpChange: -20,
            gold: 25,
            journalText: `As correntes encantadas resistiram e revidaram com um choque cinético (-20 HP), restando apenas moedas espalhadas no altar.`,
          },
        },
        {
          id: 'channel_altar',
          label: 'Canalizar a névoa de almas no braseiro cerimonial',
          hint: 'Ganha uma Bênção Sobrenatural e um Elixir de Éter',
          encounterChance: 0.45,
          nextScene: 'citadel_gates',
          consequence: {
            flag: 'channeled_souls',
            addItem: 'mana_elixir',
            grantBlessing: true,
            xp: 40,
            journalText: `Você absorveu a bênção marcial dos antigos campeões sepultados e seguiu rumo à superfície.`,
          },
        },
        {
          id: 'delve_crypts',
          label: 'Vasculhar câmaras laterais das catacumbas',
          hint: 'Evento dinâmico nas profundezas com chance de Relíquias e batalhas',
          encounterChance: 0.65,
          nextScene: 'proc_explore_return_crypts',
          consequence: {
            journalText: `Você decidiu explorar corredores secundários das catacumbas antes de subir para a Cidadela.`,
          },
        },
      ],
    }),

    citadel_gates: () => {
      const allyText = flags.saved_merchant
        ? `Graças ao mapa de Aldren, você encontra uma fenda lateral na muralha, podendo preparar-se ou infiltrar-se com vantagem tática!`
        : `Diante de você erguem-se os portões titânicos da Cidadela do Eclipse, coroados por relâmpagos carmesins onde Malakor aguarda.`;

      return {
        id: 'citadel_gates',
        region: 'eclipse_citadel',
        chapter: 'Ato III • Cidadela do Eclipse',
        title: 'O Trono sob o Sol Negro',
        paragraphs: [
          `Você finalmente alcança o coração da corrupção. ${allyText}`,
          `No alto da escadaria de basalto, Malakor, o Arauto do Eclipse, ergue sua lâmina sombria ao perceber sua presença. Este confronto decidirá o destino de Eldoria.`,
        ],
        choices: [
          {
            id: 'rest_campfire',
            label: 'Montar acampamento oculto e preparar suprimentos (40 Ouro)',
            hint: 'Custa 40 Ouro (se tiver) ou descansa parcialmente: recupera HP/MP e purifica maldições',
            encounterChance: 0.15,
            nextScene: 'citadel_gates_ready',
            consequence: {
              campRest: true,
              purifyCurses: true,
              journalText: `Sob a sombra das muralhas partidas, você afiou ${weaponName} e recobrou suas forças para o duelo decisivo.`,
            },
          },
          {
            id: 'train_courtyard',
            label: 'Enfrentar a guarda da Cidadela no pátio externo',
            hint: 'Eventos e combates de alto XP e chance de Relíquias antes do Chefe',
            encounterChance: 0.8,
            nextScene: 'proc_explore_return_citadel',
            consequence: {
              journalText: `Você desafiou os guardiões do pátio externo para fortalecer seu nível antes de encarar Malakor.`,
            },
          },
          {
            id: 'confront_boss',
            label: 'Subir a escadaria e enfrentar Malakor, Arauto do Eclipse!',
            hint: 'BATALHA DE CHEFE (ND 8) • Prepare suas poções, relíquias e melhores habilidades!',
            forceBoss: 'malakor_eclipse',
            nextScene: 'victory_epilogue',
            consequence: {
              flag: 'challenged_malakor',
              journalText: `Sem hesitar, você cruzou o salão do trono e desafiou Malakor sob a luz ardente do Sol Negro!`,
            },
          },
        ],
      };
    },

    citadel_gates_ready: () => ({
      id: 'citadel_gates_ready',
      region: 'eclipse_citadel',
      chapter: 'Ato III • O Confronto Final',
      title: 'Às Portas do Salão do Trono',
      paragraphs: [
        `Revigorado e com o espírito focado, você encara os portões abertos do Salão do Trono. As chamas negras tremulam conforme o Arauto do Eclipse aguarda seu avanço.`,
      ],
      choices: [
        {
          id: 'confront_boss_ready',
          label: 'Desembainhar sua arma e enfrentar Malakor!',
          hint: 'BATALHA DE CHEFE (ND 8)',
          forceBoss: 'malakor_eclipse',
          nextScene: 'victory_epilogue',
          consequence: {
            flag: 'challenged_malakor',
            journalText: `Com vigor renovado, você marchou até o trono de basalto para o embate final contra Malakor!`,
          },
        },
        {
          id: 'patrol_more_citadel',
          label: 'Explorar os salões laterais mais uma vez',
          hint: 'Gera encontro dinâmico extra',
          encounterChance: 0.7,
          nextScene: 'proc_explore_return_citadel',
          consequence: {
            journalText: `Você vasculhou mais uma ala da fortaleza em busca de poder adicional.`,
          },
        },
      ],
    }),

    victory_epilogue: () => ({
      id: 'victory_epilogue',
      region: 'endless_veil',
      chapter: 'Epílogo & Modo Infinito • Lenda de Eldoria',
      title: 'A Aurora Restaurada',
      paragraphs: [
        `Com a queda de Malakor, o anel sombrio no céu se desfaz em feixes dourados! A primeira luz da manhã em anos toca as torres partidas de Eldoria enquanto bardos já começam a cantar o nome de ${player?.name || 'um herói'}, ${className} que triunfou empunhando ${weaponName}.`,
        flags.saved_merchant
          ? `Nas estradas reconstruídas, caravanas lideradas por Aldren prosperam sob sua proteção, honrando sua compaixão no início da jornada.`
          : `Seu nome inspira temor e respeito absoluto por todos os reinos sobreviventes.`,
        `Contudo, fragmentos do Véu e masmorras ancestrais ainda pulsam além das montanhas. Continue em Expedições Infinitas colecionando Armas Lendárias, Relíquias e cartas do Baralho das Surpresas!`,
      ],
      choices: [
        {
          id: 'enter_endless',
          label: 'Continuar Jogando: Expedição Infinita Além do Véu',
          hint: 'Gera masmorras, relíquias lendárias, Baralho das Surpresas e monstros de alto ND!',
          encounterChance: 0.45,
          nextScene: 'proc_endless_adventure',
          consequence: {
            fullRestore: true,
            purifyCurses: true,
            grantMagicRelic: true,
            journalText: `Recusando a aposentadoria, você partiu rumo às Terras Além do Véu em busca de novos mistérios e glórias sem fim.`,
          },
        },
      ],
    }),
  };

  const builder = scenes[sceneId] || scenes.intro_awakening;
  return builder();
}

/**
 * Gerador de Salas da Masmorra Aleatória (Guia do Mestre, Cap. 5 & Apêndice A)
 */
function generateDungeonRoomScene(state) {
  const { player, dungeonRun } = state;
  const weaponName = player?.weapon?.name || 'sua arma';

  const run = dungeonRun || {
    theme: DUNGEON_THEMES[0],
    currentRoom: 1,
    totalRooms: 4,
    returnSceneId: 'crossroads_aftermath',
  };

  const { theme, currentRoom, totalRooms, returnSceneId } = run;
  const air =
    DUNGEON_SENSORY.air[Math.floor(Math.random() * DUNGEON_SENSORY.air.length)];
  const odor =
    DUNGEON_SENSORY.odors[
      Math.floor(Math.random() * DUNGEON_SENSORY.odors.length)
    ];
  const sound =
    DUNGEON_SENSORY.sounds[
      Math.floor(Math.random() * DUNGEON_SENSORY.sounds.length)
    ];

  // Sala Final da Masmorra: Guardião & Pilha de Tesouro (Cap. 7)
  if (currentRoom >= totalRooms) {
    const bossId =
      (player?.level || 1) >= 4
        ? Math.random() < 0.5
          ? 'crypt_lich'
          : 'beholder_tyrant'
        : (player?.level || 1) >= 2
        ? 'barrow_wight'
        : 'gelatinous_cube';

    const bossLabel =
      bossId === 'crypt_lich'
        ? 'Arquimago Lich (ND 9)'
        : bossId === 'beholder_tyrant'
        ? 'Observador Tirano — Beholder (ND 8)'
        : bossId === 'barrow_wight'
        ? 'Inumano Guardião (ND 3)'
        : 'Cubo Gelatinoso Ancestral (ND 2)';

    return {
      id: `dungeon_room_boss_${Date.now()}`,
      region: theme.biome || 'dungeon',
      isDungeon: true,
      chapter: `${theme.name} • Câmara Final (${totalRooms}/${totalRooms})`,
      title: 'O Santuário da Pilha de Tesouro',
      paragraphs: [
        `Você alcança o coração subterrâneo de ${theme.name}. Há ${air}, misturado ao ${odor}.`,
        `Sobre um pedestal iluminado por chamas verdes repousa uma Pilha de Tesouro cintilante com ouro cunhado, poções raras e artefatos mágicos — mas o guardião soberano da masmorra desperta diante de você!`,
      ],
      choices: [
        {
          id: 'claim_dungeon_hoard',
          label: `Enfrentar ${bossLabel} e conquistar a Pilha de Tesouro!`,
          hint: 'Recompensa garantida: +90 Ouro, +65 XP e 1 Arma Mágica ou Relíquia Rara!',
          forceBoss: bossId,
          nextScene: returnSceneId,
          consequence: {
            completeDungeon: true,
            gold: 90,
            xp: 65,
            grantDungeonHoard: true,
            journalText: `Você conquistou a Câmara Final de ${theme.name} e saqueou sua Pilha de Tesouro lendária!`,
          },
        },
        {
          id: 'retreat_before_boss',
          label: 'Recuar silenciosamente pela passagem lateral para a superfície',
          hint: 'Encerra a incursão mantendo todo o ouro e itens já coletados',
          encounterChance: 0.0,
          nextScene: returnSceneId,
          consequence: {
            completeDungeon: true,
            xp: 15,
            journalText: `Com prudência, você retornou à superfície trazendo os espólios coletados nas galerias iniciais.`,
          },
        },
      ],
    };
  }

  // Salas Intermediárias (1 a 3): Armadilhas Cap. 5, Baú/Mímico ou Câmara de Encontro
  const chamber =
    DUNGEON_CHAMBERS[Math.floor(Math.random() * DUNGEON_CHAMBERS.length)];
  const roll = Math.random();

  // Variante A: Armadilha Mecânica / Mágica ou Perigo de Masmorra (45%)
  if (roll < 0.45) {
    const trap =
      DUNGEON_TRAPS[Math.floor(Math.random() * DUNGEON_TRAPS.length)];
    const statLabel = { str: 'FOR', dex: 'DES', int: 'INT' }[trap.stat];

    return {
      id: `dungeon_room_${currentRoom}_${Date.now()}`,
      region: theme.biome || 'dungeon',
      isDungeon: true,
      chapter: `${theme.name} • Sala ${currentRoom} de ${totalRooms}`,
      title: `${chamber.name} — ${trap.name}`,
      paragraphs: [
        `${chamber.desc} Você sente ${air}, nota um ${odor} e escuta o ${sound}.`,
        trap.description,
      ],
      choices: [
        {
          id: 'disarm_dungeon_trap',
          label: `Neutralizar o perigo com técnica (${statLabel} >= ${trap.target})`,
          hint: `Sucesso evita dano, rende +${trap.xpSuccess} XP, +${trap.goldSuccess} Ouro e chance de Relíquia!`,
          statCheck: { stat: trap.stat, target: trap.target },
          encounterChance: 0.25,
          nextScene: 'dungeon_room',
          consequenceSuccess: {
            advanceDungeon: true,
            xp: trap.xpSuccess,
            gold: trap.goldSuccess,
            chanceMagicRelic: 0.35,
            journalText: `Você superou ${trap.name} ileso na Sala ${currentRoom} de ${theme.name}.`,
          },
          consequenceFail: {
            advanceDungeon: true,
            hpChange: -trap.damageFail,
            xp: 15,
            journalText: `${trap.name} disparou contra você (-${trap.damageFail} HP) antes que cruzasse a Sala ${currentRoom}.`,
          },
        },
        {
          id: 'rush_dungeon_trap',
          label: `Avançar rapidamente protegendo-se com ${weaponName}`,
          hint: 'Sofre impacto reduzido (-10 HP), mas avança para a próxima sala (50% batalha)',
          encounterChance: 0.5,
          nextScene: 'dungeon_room',
          consequence: {
            advanceDungeon: true,
            hpChange: -10,
            xp: 20,
            journalText: `Você atravessou o mecanismo da Sala ${currentRoom} sob impacto parcial.`,
          },
        },
        {
          id: 'exit_dungeon_early',
          label: 'Deixar a masmorra e retornar à superfície',
          hint: 'Sai em segurança com tudo o que já conquistou',
          encounterChance: 0.0,
          nextScene: returnSceneId,
          consequence: {
            completeDungeon: true,
            journalText: `Você decidiu encerrar a exploração de ${theme.name} e retornar à trilha principal.`,
          },
        },
      ],
    };
  }

  // Variante B: Câmara do Baú Misterioso — Tesouro Cap. 7 ou Mímico Voraz! (30%)
  if (roll < 0.75) {
    const isSecretlyMimic = Math.random() < 0.5;
    return {
      id: `dungeon_room_${currentRoom}_${Date.now()}`,
      region: theme.biome || 'dungeon',
      isDungeon: true,
      chapter: `${theme.name} • Sala ${currentRoom} de ${totalRooms}`,
      title: `${chamber.name} — A Arca Solitária`,
      paragraphs: [
        `${chamber.desc} O local tem ${air} e o ${sound}.`,
        `Bem no centro do ladrilho repousa um baú reforçado com cantoneiras de ferro intactas, estranhamente livre de poeira. Pode guardar uma Relíquia Mágica... ou ser um faminto Mímico em espreita!`,
      ],
      choices: [
        {
          id: 'inspect_mimic_chest',
          label: 'Inspecionar sinais de respiração ou secreção adesiva (INT >= 12)',
          hint: 'Descobre a verdade sem cair em armadilha e garante saque seguro!',
          statCheck: { stat: 'int', target: 12 },
          encounterChance: 0.2,
          nextScene: 'dungeon_room',
          consequenceSuccess: {
            advanceDungeon: true,
            gold: 50,
            xp: 40,
            chanceMagicRelic: 0.5,
            addItem: 'greater_healing_potion',
            journalText: `Sua percepção aguçada garantiu o saque seguro da arca na Sala ${currentRoom}!`,
          },
          consequenceFail: {
            advanceDungeon: true,
            hpChange: -14,
            gold: 25,
            journalText: `Ao tocar a fechadura sem preparo, presas ocultas morderam sua luva (-14 HP)!`,
          },
        },
        {
          id: 'open_chest_boldly',
          label: 'Forçar a tampa do baú imediatamente!',
          hint: isSecretlyMimic
            ? 'Arriscado: pode conter uma Relíquia Mágica ou despertar um Mímico!'
            : 'Arriscado: pode conter uma Relíquia Mágica ou despertar um Mímico!',
          ...(isSecretlyMimic
            ? { forceBoss: 'voracious_mimic' }
            : { encounterChance: 0.2 }),
          nextScene: 'dungeon_room',
          consequence: isSecretlyMimic
            ? {
                advanceDungeon: true,
                chanceMagicRelic: 0.45,
                journalText: `O baú revelou presas serrilhadas e olhos amarelos — era um Mímico Voraz!`,
              }
            : {
                advanceDungeon: true,
                gold: 55,
                grantMagicRelic: true,
                journalText: `Sorte grande! O baú da Sala ${currentRoom} guardava ouro e uma Relíquia Mágica!`,
              },
        },
        {
          id: 'skip_chest_room',
          label: 'Ignorar o baú suspeito e seguir para a próxima galeria',
          hint: 'Evita o risco do Mímico e avança para a próxima sala',
          encounterChance: 0.35,
          nextScene: 'dungeon_room',
          consequence: {
            advanceDungeon: true,
            xp: 15,
            journalText: `Desconfiado da arca impecável, você avançou cautelosamente pela masmorra.`,
          },
        },
      ],
    };
  }

  // Variante C: Fonte / Relicário Subterrâneo & Emboscada (25%)
  return {
    id: `dungeon_room_${currentRoom}_${Date.now()}`,
    region: theme.biome || 'dungeon',
    isDungeon: true,
    chapter: `${theme.name} • Sala ${currentRoom} de ${totalRooms}`,
    title: `${chamber.name} — Braseiro Esquecido`,
    paragraphs: [
      `${chamber.desc} Sente-se ${odor} e uma chama azulada ainda arde em uma pira anã.`,
      `Você pode vasculhar os cadáveres de antigos exploradores em busca de poções raras ou canalizar a chama ancestral para curar suas feridas antes de prosseguir.`,
    ],
    choices: [
      {
        id: 'loot_explorers',
        label: 'Vasculhar as mochilas dos exploradores caídos',
        hint: 'Ganha Poção Rara e Ouro, mas atrai monstros da masmorra (75% batalha)',
        encounterChance: 0.75,
        nextScene: 'dungeon_room',
        consequence: {
          advanceDungeon: true,
          gold: 40,
          addItem: 'potion_heroism',
          xp: 30,
          journalText: `Você recuperou uma Poção de Heroísmo nas profundezas de ${theme.name}!`,
        },
      },
      {
        id: 'rest_brazier',
        label: 'Aquecer-se junto ao braseiro azul e avançar',
        hint: 'Recupera +35 HP, +25 MP e segue para a próxima câmara',
        encounterChance: 0.35,
        nextScene: 'dungeon_room',
        consequence: {
          advanceDungeon: true,
          hpChange: 35,
          mpChange: 25,
          purifyCurses: true,
          journalText: `A chama subterrânea restaurou parte de seu vigor rumo às salas profundas.`,
        },
      },
      {
        id: 'exit_dungeon_brazier',
        label: 'Retornar à superfície agora',
        hint: 'Encerra a masmorra em segurança',
        encounterChance: 0.0,
        nextScene: returnSceneId,
        consequence: {
          completeDungeon: true,
          journalText: `Você emergiu das galerias de ${theme.name} em segurança.`,
        },
      },
    ],
  };
}

/**
 * Cena Interativa Especial: O Baralho das Surpresas (Cap. 7, págs. 158–160)
 */
function generateDeckScene(sceneId, state) {
  const { deckDrawsLeft = 3, lastDeckCard = null } = state;

  let returnScene = 'proc_endless_adventure';
  let regionKey = 'endless_veil';
  if (sceneId.includes('return_crossroads')) {
    returnScene = 'crossroads_aftermath';
    regionKey = 'crossroads';
  } else if (sceneId.includes('return_woods')) {
    returnScene = 'woods_heart';
    regionKey = 'whispering_woods';
  } else if (sceneId.includes('return_crypts')) {
    returnScene = 'crypts_sanctum';
    regionKey = 'sunken_crypts';
  } else if (sceneId.includes('return_citadel')) {
    returnScene = 'citadel_gates';
    regionKey = 'eclipse_citadel';
  }

  const paragraphs = lastDeckCard
    ? [
        `A placa de marfim brilha intensamente em seus dedos revelando a carta **${lastDeckCard.name} (${lastDeckCard.arcana})**! ${lastDeckCard.summary}`,
        deckDrawsLeft > 0
          ? `A caixa de veludo ainda pulsa sobre o altar (${deckDrawsLeft} compra(s) restante(s)). Cada nova carta pode consagrá-lo como lenda ou lançar uma provação mortal.`
          : `As placas restantes do Baralho das Surpresas desaparecem em um clarão etéreo, cumprindo seu fado nesta era.`,
      ]
    : [
        `Sobre um pedestal de ônix repousa uma bolsa de couro contendo vinte e duas placas finas de marfim e pergaminho iluminado: o lendário **Baralho das Surpresas**!`,
        `Reza a lenda que puxar uma carta pode conceder Armas Lendárias, riquezas reais, níveis instantâneos... ou invocar o próprio Avatar da Morte. Quantas vezes você ousa desafiar o acaso?`,
      ];

  const choices = [];
  if (deckDrawsLeft > 0) {
    choices.push({
      id: 'draw_deck_card',
      label: `🃏 Puxar uma Carta do Baralho das Surpresas (${deckDrawsLeft} restante${deckDrawsLeft > 1 ? 's' : ''})`,
      hint: 'Sorteia 1 das 12 cartas oficiais (Sol, Estrela, Chave, Gema, Cometa, Crânio, Ruína...)',
      encounterChance: 0.0,
      nextScene: sceneId,
      consequence: {
        drawDeckOfManyThings: true,
      },
    });
  }

  choices.push({
    id: 'close_deck_box',
    label: 'Fechar a caixa de marfim e seguir viagem',
    hint: 'Guarda seu destino atual e retorna à jornada',
    encounterChance: 0.2,
    nextScene: returnScene,
    consequence: {
      resetDeckSession: true,
      xp: 15,
      journalText: `Você encerrou seu encontro místico com o lendário Baralho das Surpresas.`,
    },
  });

  return {
    id: `${sceneId}_${Date.now()}`,
    region: regionKey,
    isSpecialEvent: true,
    chapter: 'Relíquia Ancestral do Destino',
    title: 'O Baralho das Surpresas',
    paragraphs,
    choices,
  };
}

/**
 * Gerador Procedural de Eventos Dinâmicos (Exploração + Conteúdo D&D):
 */
function generateProceduralScene(sceneId, state) {
  const { player } = state;
  const weaponName = player?.weapon?.name || 'sua arma';

  let returnScene = 'proc_endless_adventure';
  let regionKey = 'endless_veil';
  let suffix = 'endless';

  if (sceneId.includes('return_crossroads')) {
    returnScene = 'crossroads_aftermath';
    regionKey = 'crossroads';
    suffix = 'return_crossroads';
  } else if (sceneId.includes('return_woods')) {
    returnScene = 'woods_heart';
    regionKey = 'whispering_woods';
    suffix = 'return_woods';
  } else if (sceneId.includes('return_crypts')) {
    returnScene = 'crypts_sanctum';
    regionKey = 'sunken_crypts';
    suffix = 'return_crypts';
  } else if (sceneId.includes('return_citadel')) {
    returnScene = 'citadel_gates';
    regionKey = 'eclipse_citadel';
    suffix = 'return_citadel';
  }

  // 18% de chance de surgir o lendário Baralho das Surpresas!
  if (Math.random() < 0.18) {
    return generateDeckScene(`deck_scene_${suffix}`, {
      ...state,
      deckDrawsLeft: 3,
      lastDeckCard: null,
    });
  }

  const templates = [
    {
      title: 'O Mercador Arcano de Raridades',
      paragraphs: [
        `Sob uma tenda iluminada por lanternas flutuantes, um artífice errante exibe poções destiladas e relíquias encantadas trazidas de masmorras distantes.`,
      ],
      choices: [
        {
          id: 'buy_greater_potion',
          label: 'Comprar Poção de Cura Maior (80 Ouro)',
          hint: 'Incomum • Restaura 105 HP imediatamente',
          encounterChance: 0.15,
          nextScene: returnScene,
          consequence: {
            buyItem: { itemId: 'greater_healing_potion', cost: 80 },
            journalText: `Você adquiriu uma Poção de Cura Maior com o artífice errante.`,
          },
        },
        {
          id: 'buy_heroism_potion',
          label: 'Comprar Poção de Heroísmo (115 Ouro)',
          hint: 'Rara • Concede +25 Escudo e +6 ATK em combate',
          encounterChance: 0.15,
          nextScene: returnScene,
          consequence: {
            buyItem: { itemId: 'potion_heroism', cost: 115 },
            journalText: `Você comprou uma rara Poção de Heroísmo para os próximos duelos.`,
          },
        },
        {
          id: 'buy_mystery_relic',
          label: 'Adquirir Relíquia Maravilhosa Lacrada (150 Ouro)',
          hint: 'Obtém uma Relíquia Sintonizável (Anéis, Mantos, Talismãs, Amuletos)!',
          encounterChance: 0.25,
          nextScene: returnScene,
          consequence: {
            buyMagicRelic: 150,
            journalText: `Você investiu seu ouro em uma Relíquia Maravilhosa sintonizável!`,
          },
        },
        {
          id: 'move_on_merchant',
          label:
            returnScene === 'proc_endless_adventure'
              ? 'Seguir adiante pela fronteira'
              : 'Comprar Poção Comum (30 Ouro) ou seguir trilha',
          hint: 'Compra Poção de Cura comum (se tiver 30 Ouro) e continua viagem',
          encounterChance: 0.35,
          nextScene: returnScene,
          consequence: {
            buyItem: { itemId: 'health_potion', cost: 30 },
            journalText: `Você reabasteceu suprimentos básicos e retomou sua marcha.`,
          },
        },
      ],
    },
    {
      title: 'Santuário das Bênçãos Divinas',
      paragraphs: [
        `Entre colunas de mármore intocadas pela corrupção, um raio de luz astral incide sobre um cálice dourado. É um altar consagrado pelos deuses antigos, capaz de conceder Dons Sobrenaturais permanentes.`,
      ],
      choices: [
        {
          id: 'pray_for_blessing',
          label: 'Ajoelhar-se e receber uma Bênção Divina Permanente',
          hint: 'Concede 1 Bênção Sobrenatural permanente e purifica maldições!',
          encounterChance: 0.3,
          nextScene: returnScene,
          consequence: {
            grantBlessing: true,
            purifyCurses: true,
            hpChange: 30,
            journalText: `Os deuses ouviram sua prece no santuário esquecido, concedendo-lhe uma Bênção Sobrenatural!`,
          },
        },
        {
          id: 'offer_gold_shrine',
          label: 'Ofertar 45 Ouro no altar em troca de poder celestial',
          hint: 'Se tiver 45 Ouro: restaura 100% HP/MP e concede +50 XP!',
          encounterChance: 0.2,
          nextScene: returnScene,
          consequence: {
            shrineOffering: 45,
            journalText: `Sua oferenda generosa fez o altar resplandecer em chamas sagradas.`,
          },
        },
      ],
    },
    {
      title: 'Entrada de Masmorra Soterrada',
      paragraphs: [
        `Um deslizamento recente revelou um portão de pedra entalhado com runas de advertência que desce para a escuridão profunda. O ar frio traz o eco de engrenagens e o brilho distante de tesouros antigos.`,
      ],
      choices: [
        {
          id: 'enter_proc_dungeon',
          label: 'Acender uma tocha e explorar a Masmorra Aleatória (4 Salas)',
          hint: 'Incursão completa com armadilhas, Mímicos e Pilha de Tesouro no final!',
          encounterChance: 0.0,
          nextScene: 'dungeon_room',
          consequence: {
            startDungeonFromScene: returnScene,
            journalText: `Você descobriu um complexo subterrâneo oculto e desceu para explorá-lo!`,
          },
        },
        {
          id: 'ignore_dungeon_gate',
          label: 'Marcar o local no mapa e continuar pela superfície',
          hint: 'Ganha +20 XP e segue sua rota atual',
          encounterChance: 0.45,
          nextScene: returnScene,
          consequence: {
            xp: 20,
            journalText: `Você registrou a localização da masmorra e prosseguiu pela superfície.`,
          },
        },
      ],
    },
    {
      title: 'O Baú Acorrentado por Glifos',
      paragraphs: [
        `Em uma ravina silenciosa, você descobre uma arca de campanha protegida por um Glifo de Vigilância pulsante na fechadura de bronze.`,
      ],
      choices: [
        {
          id: 'disarm_chest',
          label: 'Desarmar o mecanismo com precisão cirúrgica (DES >= 11)',
          hint: 'Saqueia Ouro, Elixir e 40% de chance de Relíquia Mágica sem sofrer dano!',
          statCheck: { stat: 'dex', target: 11 },
          encounterChance: 0.35,
          nextScene: returnScene,
          consequenceSuccess: {
            gold: 45,
            addItem: 'mana_elixir',
            chanceMagicRelic: 0.4,
            xp: 35,
            journalText: `Suas mãos firmes desativaram o glifo rúnico, revelando tesouros intactos!`,
          },
          consequenceFail: {
            hpChange: -16,
            gold: 20,
            journalText: `O Glifo de Vigilância explodiu em faíscas (-16 HP), mas restaram moedas no fundo da arca.`,
          },
        },
        {
          id: 'smash_chest',
          label: `Destroçar a fechadura usando ${weaponName}`,
          hint: 'Garante saque rápido (+40 Ouro), mas o estrondo atrai monstros da região (80%)!',
          encounterChance: 0.8,
          nextScene: returnScene,
          consequence: {
            gold: 40,
            xp: 25,
            journalText: `O estrondo de ${weaponName} partiu o baú ao meio — ecoando por toda a região!`,
          },
        },
      ],
    },
  ];

  const chosen = templates[Math.floor(Math.random() * templates.length)];

  const extraChoices =
    returnScene === 'proc_endless_adventure'
      ? [
          ...chosen.choices,
          {
            id: 'hunt_veil_champion',
            label: 'Rastrear Campeão do Véu (Desafio de Alto ND)',
            hint: 'Combate intenso garantido com 40% de chance de Arma Mágica ou Relíquia!',
            encounterChance: 1.0,
            nextScene: 'proc_endless_adventure',
            consequence: {
              xp: 55,
              gold: 50,
              chanceRareWeapon: 0.4,
              chanceMagicRelic: 0.35,
              journalText: `Você mergulhou em uma fenda do Véu para caçar abominações de alto Nível de Desafio.`,
            },
          },
        ]
      : chosen.choices;

  return {
    id: `${sceneId}_${Date.now()}`,
    region: regionKey,
    chapter:
      returnScene === 'proc_endless_adventure'
        ? 'Crônicas Infinitas • Além do Véu'
        : 'Exploração Dinâmica • Terras de Eldoria',
    title: chosen.title,
    paragraphs: chosen.paragraphs,
    choices: extraChoices,
  };
}

function rollWeaponRarity({
  playerLevel = 1,
  ndValue = 0.25,
  isBoss = false,
  isSpecialLoot = false,
}) {
  const r = Math.random();

  if (isBoss || isSpecialLoot) {
    if (playerLevel <= 2) {
      if (r < 0.35) return 'incomum';
      if (r < 0.8) return 'raro';
      if (r < 0.98) return 'epico';
      return 'lendario';
    }
    if (playerLevel <= 4) {
      if (r < 0.15) return 'incomum';
      if (r < 0.57) return 'raro';
      if (r < 0.9) return 'epico';
      return 'lendario';
    }
    if (r < 0.3) return 'raro';
    if (r < 0.75) return 'epico';
    return 'lendario';
  }

  // Drops normais escalados por nível e ND
  if (playerLevel <= 2 && ndValue < 2) {
    if (r < 0.8) return 'incomum';
    if (r < 0.99) return 'raro';
    return 'epico';
  }

  if (playerLevel <= 4 && ndValue < 5) {
    if (r < 0.52) return 'incomum';
    if (r < 0.87) return 'raro';
    if (r < 0.985) return 'epico';
    return 'lendario';
  }

  if (r < 0.25) return 'incomum';
  if (r < 0.67) return 'raro';
  if (r < 0.93) return 'epico';
  return 'lendario';
}

export function pickRandomRareWeapon(
  excludeWeaponIds = [],
  preferredClassId = null,
  dropContext = {}
) {
  const excluded = Array.isArray(excludeWeaponIds)
    ? excludeWeaponIds
    : [excludeWeaponIds];
  const unowned = LOOT_WEAPONS.filter((w) => !excluded.includes(w.id));
  const basePool = unowned.length > 0 ? unowned : LOOT_WEAPONS;

  const targetRarity = rollWeaponRarity(dropContext);
  const rarityMatches = basePool.filter((w) => w.rarity === targetRarity);
  const activePool = rarityMatches.length > 0 ? rarityMatches : basePool;

  if (preferredClassId && Math.random() < 0.62) {
    const classMatches = activePool.filter((w) =>
      isWeaponCompatible(w, preferredClassId)
    );
    if (classMatches.length > 0) {
      return classMatches[Math.floor(Math.random() * classMatches.length)];
    }
  }

  return activePool[Math.floor(Math.random() * activePool.length)];
}
