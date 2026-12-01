import { EventEmitter } from 'node:events';
import { analyzeMatchup, pickBackupChampion } from './livegame.js';

export class DemoController extends EventEmitter {
  constructor() {
    super();
    this.active = false;
    this.tickTimer = null;
    this.allChampionIds = [];
    this.staticData = { version: '14.23.1', champions: [] };
    this.autoAccept = false;
    this.afkBackup = { enabled: false, bans: [238, 157], picks: [222, 51], triggerSeconds: 4 };
    this.state = this.createIdleState();
  }

  setStaticData(staticData) {
    if (staticData) {
      this.staticData = staticData;
      this.setChampionIds((staticData.champions || []).map((c) => c.id));
    }
  }

  setAutoAccept(enabled) {
    this.autoAccept = Boolean(enabled);
  }

  setAfkBackup(cfg) {
    if (cfg) {
      this.afkBackup = {
        enabled: Boolean(cfg.enabled),
        bans: Array.isArray(cfg.bans) ? cfg.bans.map(Number) : [238, 157],
        picks: Array.isArray(cfg.picks) ? cfg.picks.map(Number) : [222, 51],
        triggerSeconds: Math.max(2, Number(cfg.triggerSeconds || 4))
      };
    }
  }

  setChampionIds(ids) {
    this.allChampionIds = Array.isArray(ids) ? ids : [];
    if (this.active && this.state.champSelect) {
      this.state.pickableIds = this.allChampionIds;
      this.state.bannableIds = this.allChampionIds;
    }
  }

  createIdleState() {
    return {
      connected: true,
      summoner: {
        displayName: 'HextechTester#NA1',
        profileIconId: 29,
        summonerLevel: 247
      },
      gameflowPhase: 'Matchmaking',
      lobby: {
        canStartActivity: true,
        gameConfig: { gameMode: 'CLASSIC', queueId: 420 },
        localMember: {
          isLeader: true,
          firstPositionPreference: 'BOTTOM',
          secondPositionPreference: 'MIDDLE'
        },
        members: [{ summonerName: 'HextechTester#NA1', isLeader: true }]
      },
      matchmakingSearch: null,
      readyCheck: null,
      champSelect: null,
      pickableIds: this.allChampionIds,
      bannableIds: this.allChampionIds,
      runePages: this.runePages || this.createDefaultRunePages(),
      currentRunePageId: this.currentRunePageId || 101,
      ownedSkins: [],
      champSelectChat: [],
      liveGame: null
    };
  }

  createDefaultRunePages() {
    return [
      {
        id: 101,
        name: 'Custom: Lethal ADC',
        primaryStyleId: 8000,
        subStyleId: 8200,
        selectedPerkIds: [8008, 9101, 9104, 8014, 8234, 8236, 5005, 5008, 5001],
        isEditable: true
      },
      {
        id: 102,
        name: 'Custom: Conqueror Fighter',
        primaryStyleId: 8000,
        subStyleId: 8400,
        selectedPerkIds: [8010, 9111, 9104, 8299, 8473, 8451, 5008, 5008, 5001],
        isEditable: true
      },
      {
        id: 201,
        name: 'Preset: Arcane Mage',
        primaryStyleId: 8200,
        subStyleId: 8300,
        selectedPerkIds: [8229, 8226, 8210, 8237, 8304, 8347, 5008, 5008, 5001],
        isEditable: false
      },
      {
        id: 202,
        name: 'Preset: Electrocute Assassin',
        primaryStyleId: 8100,
        subStyleId: 8000,
        selectedPerkIds: [8112, 8143, 8138, 8135, 9111, 8014, 5008, 5008, 5001],
        isEditable: false
      }
    ];
  }

  start(phase = 'ReadyCheck') {
    this.active = true;
    this.setPhase(phase);
    if (!this.tickTimer) {
      this.tickTimer = setInterval(() => this.tick(), 1000);
    }
  }

  stop() {
    this.active = false;
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    this.state = this.createIdleState();
    this.emit('state', this.getState());
  }

  isActive() {
    return this.active;
  }

  getState() {
    return structuredClone(this.state);
  }

  setPhase(phase) {
    if (phase === 'Lobby') {
      this.state = this.createIdleState();
      this.state.gameflowPhase = 'Lobby';
      this.state.matchmakingSearch = null;
    } else if (phase === 'LobbyMember') {
      this.state = this.createIdleState();
      this.state.gameflowPhase = 'Lobby';
      this.state.matchmakingSearch = null;
      this.state.lobby.localMember.isLeader = false;
      this.state.lobby.members = [
        { summonerName: 'PartyHost#NA1', isLeader: true },
        { summonerName: 'HextechTester#NA1', isLeader: false }
      ];
    } else if (phase === 'Matchmaking') {
      this.state = this.createIdleState();
      this.state.gameflowPhase = 'Matchmaking';
      this.state.matchmakingSearch = {
        isCurrentlyInQueue: true,
        searchState: 'Searching',
        timeInQueue: 0,
        estimatedQueueTime: 95
      };
    } else if (phase === 'LowPriority') {
      this.state = this.createIdleState();
      this.state.gameflowPhase = 'Matchmaking';
      this.state.matchmakingSearch = {
        isCurrentlyInQueue: true,
        searchState: 'Searching',
        timeInQueue: 0,
        estimatedQueueTime: 95,
        lowPriorityData: {
          penaltyTime: 15,
          penaltyTimeRemaining: 15,
          reason: 'LEAVER_BUSTER'
        }
      };
    } else if (phase === 'ReadyCheck') {
      this.state = this.createIdleState();
      this.state.gameflowPhase = 'ReadyCheck';
      this.state.readyCheck = {
        state: 'InProgress',
        playerResponse: 'None',
        timer: 0,
        dodgeWarning: 'None',
        declinerIds: []
      };
      this.readyCheckRemaining = 12;
      if (this.autoAccept) {
        setTimeout(() => {
          if (this.active && this.state.gameflowPhase === 'ReadyCheck') {
            this.acceptReadyCheck();
          }
        }, 900);
      }
    } else if (phase === 'ChampSelectBan' || phase === 'ChampSelect') {
      this.initChampSelect('BAN_PICK_BAN');
    } else if (phase === 'ChampSelectPick') {
      this.initChampSelect('BAN_PICK_PICK');
    } else if (phase === 'Finalization') {
      this.initChampSelect('FINALIZATION');
    } else if (phase === 'InProgress') {
      this.initInProgress();
    } else if (phase === 'EndOfGame') {
      this.state = this.createIdleState();
      this.state.gameflowPhase = 'EndOfGame';
      this.state.matchmakingSearch = null;
    }
    this.emit('state', this.getState());
  }

  initInProgress() {
    this.state = this.createIdleState();
    this.state.gameflowPhase = 'InProgress';

    const match = {
      gameMode: 'CLASSIC',
      gameTime: 842,
      activePlayer: { riotId: 'HextechTester#NA1' },
      myTeam: [
        { riotId: 'DemaciaTop#NA1', championKey: 'Garen', championName: 'Garen', position: 'TOP', level: 10, isLocal: false, scores: { kills: 2, deaths: 3, assists: 2, creepScore: 112 }, items: [{ id: 3078, name: 'Trinity Force' }, { id: 3047, name: 'Plated Steelcaps' }] },
        { riotId: 'BlindMonk#NA1', championKey: 'LeeSin', championName: 'Lee Sin', position: 'JUNGLE', level: 9, isLocal: false, scores: { kills: 4, deaths: 2, assists: 5, creepScore: 98 }, items: [{ id: 6692, name: 'Eclipse' }, { id: 3111, name: "Mercury's Treads" }] },
        { riotId: 'FoxFire#NA1', championKey: 'Ahri', championName: 'Ahri', position: 'MIDDLE', level: 10, isLocal: false, scores: { kills: 3, deaths: 2, assists: 4, creepScore: 118 }, items: [{ id: 6655, name: "Luden's Companion" }, { id: 3020, name: "Sorcerer's Shoes" }] },
        { riotId: 'HextechTester#NA1', championKey: 'Jinx', championName: 'Jinx', position: 'BOTTOM', level: 9, isLocal: true, scores: { kills: 3, deaths: 1, assists: 4, creepScore: 129 }, items: [{ id: 3031, name: 'Infinity Edge' }, { id: 3006, name: "Berserker's Greaves" }] },
        { riotId: 'LanternPro#NA1', championKey: 'Thresh', championName: 'Thresh', position: 'UTILITY', level: 8, isLocal: false, scores: { kills: 0, deaths: 2, assists: 7, creepScore: 22 }, items: [{ id: 3869, name: 'Celestial Opposition' }, { id: 3117, name: 'Mobility Boots' }] }
      ],
      enemyTeam: [
        { riotId: 'DarkinBoss#NA1', championKey: 'Aatrox', championName: 'Aatrox', position: 'TOP', level: 11, isLocal: false, scores: { kills: 5, deaths: 1, assists: 2, creepScore: 134 }, items: [{ id: 6692, name: 'Eclipse' }, { id: 3071, name: 'Black Cleaver' }, { id: 3047, name: 'Plated Steelcaps' }] },
        { riotId: 'SadMummy#NA1', championKey: 'Amumu', championName: 'Amumu', position: 'JUNGLE', level: 9, isLocal: false, scores: { kills: 1, deaths: 3, assists: 6, creepScore: 86 }, items: [{ id: 3068, name: 'Sunfire Aegis' }, { id: 3047, name: 'Plated Steelcaps' }] },
        { riotId: 'ShadowMaster#NA1', championKey: 'Zed', championName: 'Zed', position: 'MIDDLE', level: 10, isLocal: false, scores: { kills: 4, deaths: 2, assists: 1, creepScore: 121 }, items: [{ id: 6698, name: 'Profane Hydra' }, { id: 3158, name: 'Ionian Boots' }] },
        { riotId: 'SheriffPilt#NA1', championKey: 'Caitlyn', championName: 'Caitlyn', position: 'BOTTOM', level: 9, isLocal: false, scores: { kills: 2, deaths: 3, assists: 2, creepScore: 119 }, items: [{ id: 3031, name: 'Infinity Edge' }, { id: 3006, name: "Berserker's Greaves" }] },
        { riotId: 'StarChild#NA1', championKey: 'Soraka', championName: 'Soraka', position: 'UTILITY', level: 8, isLocal: false, scores: { kills: 0, deaths: 3, assists: 6, creepScore: 14 }, items: [{ id: 6617, name: 'Moonstone Renewer' }, { id: 3158, name: 'Ionian Boots' }] }
      ]
    };

    const scouting = {
      'DarkinBoss#NA1': { rank: 'Emerald IV • 61% WR', strengths: ['4W Streak', 'Champ Main (7/10)', 'Strong CS (7.6/m)'], weaknesses: [] },
      'SadMummy#NA1': { rank: 'Platinum II • 52% WR', strengths: ['High Vision'], weaknesses: ['Low Farm'] },
      'ShadowMaster#NA1': { rank: 'Platinum I • 54% WR', strengths: ['High KDA (3.8)'], weaknesses: ['Low Vision (Gankable)'] },
      'SheriffPilt#NA1': { rank: 'Platinum III • 49% WR', strengths: ['Strong CS (7.1/m)'], weaknesses: ['Dies Often (6.7/g)'] },
      'StarChild#NA1': { rank: 'Gold I • 46% WR', strengths: ['High Vision'], weaknesses: ['First-Timing Champ', '3L Cold Streak'] },
      'DemaciaTop#NA1': { rank: 'Platinum IV • 50% WR', strengths: ['Consistent'], weaknesses: ['Low Vision (Gankable)'] },
      'BlindMonk#NA1': { rank: 'Emerald IV • 57% WR', strengths: ['High KDA (3.5)', 'Champ Main (5/10)'], weaknesses: [] },
      'FoxFire#NA1': { rank: 'Platinum II • 55% WR', strengths: ['60% Recent WR'], weaknesses: [] },
      'HextechTester#NA1': { rank: 'Emerald III • 58% WR', strengths: ['3W Streak', 'Strong CS (7.9/m)'], weaknesses: [] },
      'LanternPro#NA1': { rank: 'Platinum I • 53% WR', strengths: ['High Vision', 'Champ Main (6/10)'], weaknesses: [] }
    };

    this.state.liveGame = {
      match,
      analysis: analyzeMatchup(match, this.staticData),
      scouting
    };
  }

  initChampSelect(stage) {
    this.state = this.createIdleState();
    this.state.gameflowPhase = 'ChampSelect';

    const myBanAction = {
      id: 1,
      actorCellId: 2,
      championId: 0,
      completed: stage !== 'BAN_PICK_BAN',
      isAllyAction: true,
      isInProgress: stage === 'BAN_PICK_BAN',
      type: 'ban'
    };

    if (stage !== 'BAN_PICK_BAN') {
      myBanAction.championId = 238; // Zed
    }

    const myPickAction = {
      id: 2,
      actorCellId: 2,
      championId: stage === 'FINALIZATION' ? 222 : 0,
      completed: stage === 'FINALIZATION',
      isAllyAction: true,
      isInProgress: stage === 'BAN_PICK_PICK',
      type: 'pick'
    };

    const phaseName = stage === 'FINALIZATION' ? 'FINALIZATION' : 'BAN_PICK';
    const timeLeftMs = stage === 'FINALIZATION' ? 25000 : 28000;

    this.state.ownedSkins = [
      { id: 222000, name: 'Classic Jinx', champId: 222, skinNum: 0 },
      { id: 222004, name: 'Star Guardian Jinx', champId: 222, skinNum: 4 },
      { id: 222037, name: 'Arcane Enemy Jinx', champId: 222, skinNum: 37 }
    ];
    this.state.champSelectChat = [
      { id: 1, fromName: 'DemaciaTop', body: 'gl hf! i can frontline top', isMe: false, timestamp: Date.now() - 12000 },
      { id: 2, fromName: 'LanternPro', body: 'we have good peel for bot', isMe: false, timestamp: Date.now() - 4000 }
    ];

    this.state.champSelect = {
      localPlayerCellId: 2,
      pickOrderSwaps: stage === 'BAN_PICK_PICK' || stage === 'FINALIZATION'
        ? [{ id: 501, cellId: 0, state: 'RECEIVED' }]
        : [],
      trades: [],
      timer: {
        phase: phaseName,
        adjustedTimeLeftInPhase: timeLeftMs,
        totalTimeInPhase: 30000,
        isInfinite: false
      },
      bans: {
        myTeamBans: stage === 'BAN_PICK_BAN' ? [157, 84] : [157, 84, 238, 64, 122],
        theirTeamBans: stage === 'BAN_PICK_BAN' ? [51, 99] : [51, 99, 103, 412, 81]
      },
      myTeam: [
        {
          cellId: 0,
          assignedPosition: 'top',
          championId: stage === 'BAN_PICK_BAN' ? 0 : 86,
          championPickIntent: 86,
          spell1Id: 4,
          spell2Id: 12
        },
        {
          cellId: 1,
          assignedPosition: 'jungle',
          championId: stage === 'BAN_PICK_BAN' ? 0 : 64,
          championPickIntent: 64,
          spell1Id: 4,
          spell2Id: 11
        },
        {
          cellId: 2,
          assignedPosition: 'bottom',
          championId: stage === 'FINALIZATION' ? 222 : 0,
          championPickIntent: 222,
          selectedSkinId: 222000,
          spell1Id: 4,
          spell2Id: 7
        },
        {
          cellId: 3,
          assignedPosition: 'utility',
          championId: 0,
          championPickIntent: 412,
          spell1Id: 4,
          spell2Id: 14
        },
        {
          cellId: 4,
          assignedPosition: 'middle',
          championId: 0,
          championPickIntent: 103,
          spell1Id: 4,
          spell2Id: 14
        }
      ],
      theirTeam: [
        { cellId: 5, assignedPosition: 'top', championId: stage === 'BAN_PICK_BAN' ? 0 : 122 },
        { cellId: 6, assignedPosition: 'jungle', championId: 0 },
        { cellId: 7, assignedPosition: 'middle', championId: stage === 'FINALIZATION' ? 84 : 0 },
        { cellId: 8, assignedPosition: 'bottom', championId: stage === 'FINALIZATION' ? 145 : 0 },
        { cellId: 9, assignedPosition: 'utility', championId: 0 }
      ],
      actions: [
        [
          myBanAction,
          { id: 10, actorCellId: 0, championId: 157, completed: true, isAllyAction: true, isInProgress: false, type: 'ban' },
          { id: 11, actorCellId: 1, championId: 84, completed: true, isAllyAction: true, isInProgress: false, type: 'ban' },
          { id: 12, actorCellId: 5, championId: 51, completed: true, isAllyAction: false, isInProgress: false, type: 'ban' },
          { id: 13, actorCellId: 6, championId: 99, completed: true, isAllyAction: false, isInProgress: false, type: 'ban' }
        ],
        [
          { id: 20, actorCellId: 0, championId: stage === 'BAN_PICK_BAN' ? 0 : 86, completed: stage !== 'BAN_PICK_BAN', isAllyAction: true, isInProgress: false, type: 'pick' },
          { id: 21, actorCellId: 5, championId: stage === 'BAN_PICK_BAN' ? 0 : 122, completed: stage !== 'BAN_PICK_BAN', isAllyAction: false, isInProgress: false, type: 'pick' },
          myPickAction
        ]
      ]
    };
  }

  tick() {
    if (!this.active) return;

    if (this.state.gameflowPhase === 'Matchmaking' && this.state.matchmakingSearch) {
      const lp = this.state.matchmakingSearch.lowPriorityData;
      if (lp && lp.penaltyTimeRemaining > 0) {
        lp.penaltyTimeRemaining = Math.max(0, lp.penaltyTimeRemaining - 1);
        if (lp.penaltyTimeRemaining === 0) {
          delete this.state.matchmakingSearch.lowPriorityData;
        }
      } else {
        this.state.matchmakingSearch.timeInQueue += 1;
      }
      this.emit('state', this.getState());
    } else if (this.state.gameflowPhase === 'ReadyCheck' && this.state.readyCheck) {
      this.readyCheckRemaining = Math.max(0, (this.readyCheckRemaining ?? 12) - 1);
      this.state.readyCheck.timer = 12 - this.readyCheckRemaining;
      if (this.readyCheckRemaining === 0) {
        this.setPhase('Matchmaking');
        return;
      }
      this.emit('state', this.getState());
    } else if (this.state.gameflowPhase === 'ChampSelect' && this.state.champSelect) {
      const timer = this.state.champSelect.timer;
      timer.adjustedTimeLeftInPhase = Math.max(0, timer.adjustedTimeLeftInPhase - 1000);
      if (this.afkBackup.enabled && timer.adjustedTimeLeftInPhase <= this.afkBackup.triggerSeconds * 1000) {
        const action = (this.state.champSelect.actions || []).flat().find(
          (a) => a.actorCellId === this.state.champSelect.localPlayerCellId && a.isInProgress && !a.completed
        );
        if (action) {
          const champId = pickBackupChampion(
            this.state.champSelect,
            action,
            this.afkBackup,
            this.state.pickableIds,
            this.state.bannableIds
          );
          if (champId) {
            this.updateAction(action.id, champId, true);
            return;
          }
        }
      }
      this.emit('state', this.getState());
    } else if (this.state.gameflowPhase === 'InProgress' && this.state.liveGame?.match) {
      this.state.liveGame.match.gameTime += 1;
      this.emit('state', this.getState());
    }
  }

  startQueue() {
    if (!this.active) return { status: 404 };
    if (this.state.lobby?.localMember && !this.state.lobby.localMember.isLeader) {
      return { status: 403, data: { message: 'Only the party leader can start matchmaking' } };
    }
    this.setPhase('Matchmaking');
    return { status: 204 };
  }

  cancelQueue() {
    if (!this.active) return { status: 404 };
    if (this.state.lobby?.localMember && !this.state.lobby.localMember.isLeader) {
      return { status: 403, data: { message: 'Only the party leader can cancel matchmaking' } };
    }
    this.setPhase('Lobby');
    return { status: 204 };
  }

  acceptReadyCheck() {
    if (!this.active || !this.state.readyCheck) return { status: 404 };
    this.state.readyCheck.playerResponse = 'Accepted';
    this.emit('state', this.getState());
    setTimeout(() => {
      if (this.active && this.state.gameflowPhase === 'ReadyCheck') {
        this.setPhase('ChampSelectBan');
      }
    }, 650);
    return { status: 204 };
  }

  declineReadyCheck() {
    if (!this.active || !this.state.readyCheck) return { status: 404 };
    this.state.readyCheck.playerResponse = 'Declined';
    this.emit('state', this.getState());
    setTimeout(() => {
      if (this.active && this.state.gameflowPhase === 'ReadyCheck') {
        this.setPhase('Matchmaking');
      }
    }, 500);
    return { status: 204 };
  }

  updateAction(actionId, championId, completed) {
    if (!this.active || !this.state.champSelect) return { status: 404 };
    const flatActions = this.state.champSelect.actions.flat();
    const action = flatActions.find((a) => a.id === Number(actionId));
    if (!action) return { status: 404 };

    action.championId = Number(championId);

    const localPlayer = this.state.champSelect.myTeam.find(
      (p) => p.cellId === this.state.champSelect.localPlayerCellId
    );

    if (action.type === 'pick' && localPlayer) {
      localPlayer.championPickIntent = Number(championId);
      if (completed) {
        localPlayer.championId = Number(championId);
      }
    }

    if (completed) {
      action.completed = true;
      action.isInProgress = false;

      if (action.type === 'ban') {
        if (!this.state.champSelect.bans.myTeamBans.includes(Number(championId))) {
          this.state.champSelect.bans.myTeamBans.push(Number(championId));
        }
        // Advance to pick phase after a short beat
        setTimeout(() => {
          if (this.active && this.state.gameflowPhase === 'ChampSelect') {
            const pickAction = this.state.champSelect.actions.flat().find((a) => a.id === 2);
            if (pickAction) {
              pickAction.isInProgress = true;
              this.state.champSelect.timer.adjustedTimeLeftInPhase = 28000;
              this.state.champSelect.myTeam[0].championId = 86;
              this.state.champSelect.theirTeam[0].championId = 122;
              this.emit('state', this.getState());
            }
          }
        }, 550);
      } else if (action.type === 'pick') {
        setTimeout(() => {
          if (this.active && this.state.gameflowPhase === 'ChampSelect') {
            this.state.champSelect.timer.phase = 'FINALIZATION';
            this.state.champSelect.timer.adjustedTimeLeftInPhase = 25000;
            this.state.champSelect.theirTeam[2].championId = 84;
            this.state.champSelect.theirTeam[3].championId = 145;
            this.emit('state', this.getState());
          }
        }, 550);
      }
    }

    this.emit('state', this.getState());
    return { status: 204 };
  }

  updateSpells(spell1Id, spell2Id) {
    if (!this.active || !this.state.champSelect) return { status: 404 };
    const localPlayer = this.state.champSelect.myTeam.find(
      (p) => p.cellId === this.state.champSelect.localPlayerCellId
    );
    if (!localPlayer) return { status: 404 };
    localPlayer.spell1Id = Number(spell1Id);
    localPlayer.spell2Id = Number(spell2Id);
    this.emit('state', this.getState());
    return { status: 204 };
  }

  selectRunePage(pageId) {
    if (!this.active) return { status: 404 };
    const found = this.state.runePages.find((p) => p.id === Number(pageId));
    if (!found) return { status: 404 };
    this.currentRunePageId = found.id;
    this.state.currentRunePageId = found.id;
    this.emit('state', this.getState());
    return { status: 204 };
  }

  updateRunePage(pageId, payload) {
    if (!this.active) return { status: 404 };
    const page = this.state.runePages.find((p) => p.id === Number(pageId));
    if (!page) return { status: 404 };
    if (payload.name) page.name = payload.name;
    if (payload.primaryStyleId) page.primaryStyleId = Number(payload.primaryStyleId);
    if (payload.subStyleId) page.subStyleId = Number(payload.subStyleId);
    if (Array.isArray(payload.selectedPerkIds)) page.selectedPerkIds = payload.selectedPerkIds.map(Number);
    page.isEditable = true;
    this.currentRunePageId = page.id;
    this.state.currentRunePageId = page.id;
    this.runePages = this.state.runePages;
    this.emit('state', this.getState());
    return { status: 204 };
  }

  syncSkins() {
    return this.state.ownedSkins || [];
  }

  selectSkin(skinId) {
    if (!this.active || !this.state.champSelect) return { status: 404 };
    const localPlayer = this.state.champSelect.myTeam.find(
      (p) => p.cellId === this.state.champSelect.localPlayerCellId
    );
    if (!localPlayer) return { status: 404 };
    localPlayer.selectedSkinId = Number(skinId);
    this.emit('state', this.getState());
    return { status: 204 };
  }

  respondTrade(tradeId, accept) {
    if (!this.active || !this.state.champSelect) return { status: 404 };
    const trades = this.state.champSelect.trades || [];
    const target = trades.find((t) => t.id === Number(tradeId));
    if (!target) return { status: 404 };
    target.state = accept ? 'ACCEPTED' : 'DECLINED';
    this.emit('state', this.getState());
    return { status: 204 };
  }

  respondPickOrderSwap(swapId, accept) {
    if (!this.active || !this.state.champSelect) return { status: 404 };
    const swaps = this.state.champSelect.pickOrderSwaps || [];
    const target = swaps.find((s) => s.id === Number(swapId));
    if (!target) return { status: 404 };
    target.state = accept ? 'ACCEPTED' : 'DECLINED';
    this.emit('state', this.getState());
    return { status: 204 };
  }

  playAgain() {
    if (!this.active) return { status: 404 };
    this.setPhase('Lobby');
    return { status: 204 };
  }

  sendChampSelectChat(body) {
    if (!this.active || !this.state.champSelect) return { status: 404 };
    const text = String(body || '').trim();
    if (!text) return { status: 400, data: { message: 'Empty message' } };
    this.state.champSelectChat = [
      ...(this.state.champSelectChat || []),
      {
        id: Date.now(),
        fromName: this.state.summoner?.displayName || 'You',
        body: text,
        isMe: true,
        timestamp: Date.now()
      }
    ].slice(-30);
    this.emit('state', this.getState());
    return { status: 204 };
  }
}
