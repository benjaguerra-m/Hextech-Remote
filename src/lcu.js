import { EventEmitter } from 'node:events';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import https from 'node:https';
import { promisify } from 'node:util';
import WebSocket from 'ws';
import { pickBackupChampion } from './livegame.js';

const execFileAsync = promisify(execFile);

const LOCKFILE_CANDIDATES = [
  process.env.LCU_LOCKFILE,
  'C:\\Riot Games\\League of Legends\\lockfile',
  'D:\\Riot Games\\League of Legends\\lockfile',
  'E:\\Riot Games\\League of Legends\\lockfile',
  '/Applications/League of Legends.app/Contents/LoL/lockfile'
].filter(Boolean);

export class LCUClient extends EventEmitter {
  constructor() {
    super();
    this.credentials = null;
    this.ws = null;
    this.connected = false;
    this.stopped = false;
    this.discovering = false;
    this.retryTimer = null;
    this.autoAccept = false;
    this.autoAcceptPending = false;
    this.afkBackup = { enabled: false, bans: [238, 157], picks: [222, 51], triggerSeconds: 4 };
    this.lastChampSelectTimerAt = 0;
    this.afkLockedActions = new Set();
    this.afkTimer = null;

    this.state = {
      connected: false,
      summoner: null,
      gameflowPhase: 'None',
      lobby: null,
      matchmakingSearch: null,
      readyCheck: null,
      champSelect: null,
      pickableIds: [],
      bannableIds: [],
      runePages: [],
      currentRunePageId: null,
      ownedSkins: [],
      champSelectChat: []
    };
    this.lastLockedChampId = 0;
    this.champSelectChatId = null;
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

  startAfkWatcher() {
    if (this.afkTimer) return;
    this.afkTimer = setInterval(() => this.checkAfkBackup(), 1000);
  }

  stopAfkWatcher() {
    if (this.afkTimer) {
      clearInterval(this.afkTimer);
      this.afkTimer = null;
    }
    this.afkLockedActions.clear();
  }

  checkAfkBackup() {
    if (!this.afkBackup.enabled || this.state.gameflowPhase !== 'ChampSelect' || !this.state.champSelect) {
      return;
    }
    const session = this.state.champSelect;
    const timer = session.timer;
    if (!timer || timer.isInfinite) return;

    const elapsedMs = this.lastChampSelectTimerAt ? Date.now() - this.lastChampSelectTimerAt : 0;
    const remainingMs = Math.max(0, (timer.adjustedTimeLeftInPhase || 0) - elapsedMs);
    if (remainingMs > this.afkBackup.triggerSeconds * 1000) return;

    const action = (session.actions || []).flat().find(
      (a) => a.actorCellId === session.localPlayerCellId && a.isInProgress && !a.completed
    );
    if (!action || this.afkLockedActions.has(action.id)) return;

    const champId = pickBackupChampion(
      session,
      action,
      this.afkBackup,
      this.state.pickableIds,
      this.state.bannableIds
    );
    if (!champId) return;

    this.afkLockedActions.add(action.id);
    this.updateChampSelectAction(action.id, champId, true).catch(() => {
      this.afkLockedActions.delete(action.id);
    });
  }

  start() {
    this.stopped = false;
    this.discoverAndConnect();
  }

  stop() {
    this.stopped = true;
    this.stopAfkWatcher();
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    if (this.ws) {
      this.ws.removeAllListeners();
      this.ws.terminate();
      this.ws = null;
    }
  }

  getState() {
    return { ...this.state };
  }

  scheduleReconnect() {
    if (this.stopped || this.retryTimer) return;
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.discoverAndConnect();
    }, 3000);
  }

  async discoverCredentials() {
    if (process.platform === 'win32') {
      try {
        const { stdout } = await execFileAsync(
          'powershell.exe',
          [
            '-NoProfile',
            '-NonInteractive',
            '-Command',
            "Get-CimInstance Win32_Process -Filter \"Name='LeagueClientUx.exe'\" | Select-Object -ExpandProperty CommandLine"
          ],
          { timeout: 4000, windowsHide: true }
        );
        const portMatch = stdout.match(/--app-port=(\d+)/);
        const tokenMatch = stdout.match(/--remoting-auth-token=([\w-]+)/);
        if (portMatch && tokenMatch) {
          return {
            port: Number(portMatch[1]),
            token: tokenMatch[1],
            protocol: 'https'
          };
        }
      } catch {
        // Fall through to lockfile discovery
      }
    } else if (process.platform === 'darwin') {
      try {
        const { stdout } = await execFileAsync('ps', ['-A', '-o', 'args'], { timeout: 4000 });
        const line = stdout.split('\n').find((l) => l.includes('LeagueClientUx') && l.includes('--app-port='));
        if (line) {
          const portMatch = line.match(/--app-port=(\d+)/);
          const tokenMatch = line.match(/--remoting-auth-token=([\w-]+)/);
          if (portMatch && tokenMatch) {
            return {
              port: Number(portMatch[1]),
              token: tokenMatch[1],
              protocol: 'https'
            };
          }
        }
      } catch {
        // Fall through to lockfile discovery
      }
    }

    for (const filePath of LOCKFILE_CANDIDATES) {
      try {
        const raw = await fs.readFile(filePath, 'utf8');
        const parts = raw.trim().split(':');
        if (parts.length >= 5) {
          return {
            port: Number(parts[2]),
            token: parts[3],
            protocol: parts[4] || 'https'
          };
        }
      } catch {
        // Try next candidate
      }
    }

    return null;
  }

  async discoverAndConnect() {
    if (this.stopped || this.discovering || this.ws) return;
    this.discovering = true;

    try {
      const creds = await this.discoverCredentials();
      if (!creds || !creds.port || !creds.token) {
        this.handleDisconnect();
        this.scheduleReconnect();
        return;
      }

      this.credentials = creds;
      this.connectWebSocket();
    } catch {
      this.handleDisconnect();
      this.scheduleReconnect();
    } finally {
      this.discovering = false;
    }
  }

  getAuthHeader() {
    if (!this.credentials) return '';
    return `Basic ${Buffer.from(`riot:${this.credentials.token}`).toString('base64')}`;
  }

  connectWebSocket() {
    if (!this.credentials || this.stopped) return;

    const url = `wss://127.0.0.1:${this.credentials.port}/`;
    const ws = new WebSocket(url, {
      rejectUnauthorized: false,
      headers: {
        Authorization: this.getAuthHeader()
      }
    });

    this.ws = ws;

    ws.on('open', async () => {
      this.connected = true;
      this.state.connected = true;
      ws.send(JSON.stringify([5, 'OnJsonApiEvent']));
      await this.syncInitialState();
      this.emitState();
    });

    ws.on('message', (data) => {
      this.handleWsMessage(data);
    });

    ws.on('close', () => {
      if (this.ws === ws) {
        this.ws = null;
      }
      this.handleDisconnect();
      this.scheduleReconnect();
    });

    ws.on('error', () => {
      if (this.ws === ws) {
        ws.terminate();
        this.ws = null;
      }
      this.handleDisconnect();
      this.scheduleReconnect();
    });
  }

  handleDisconnect() {
    const wasConnected = this.connected;
    this.connected = false;
    this.credentials = null;
    this.autoAcceptPending = false;
    this.stopAfkWatcher();
    this.state = {
      connected: false,
      summoner: null,
      gameflowPhase: 'None',
      lobby: null,
      matchmakingSearch: null,
      readyCheck: null,
      champSelect: null,
      pickableIds: [],
      bannableIds: [],
      runePages: [],
      currentRunePageId: null,
      ownedSkins: [],
      champSelectChat: []
    };
    this.lastLockedChampId = 0;
    this.champSelectChatId = null;
    if (wasConnected) {
      this.emitState();
    }
  }

  async syncInitialState() {
    const [summoner, phase, lobby, matchmakingSearch, readyCheck, champSelect, pickableIds, bannableIds, runePages, currentRunePage] = await Promise.all([
      this.safeGet('/lol-summoner/v1/current-summoner'),
      this.safeGet('/lol-gameflow/v1/gameflow-phase'),
      this.safeGet('/lol-lobby/v2/lobby'),
      this.safeGet('/lol-matchmaking/v1/search'),
      this.safeGet('/lol-matchmaking/v1/ready-check'),
      this.safeGet('/lol-champ-select/v1/session'),
      this.safeGet('/lol-champ-select/v1/pickable-champion-ids'),
      this.safeGet('/lol-champ-select/v1/bannable-champion-ids'),
      this.safeGet('/lol-perks/v1/pages'),
      this.safeGet('/lol-perks/v1/currentpage')
    ]);

    if (summoner) this.state.summoner = this.normalizeSummoner(summoner);
    if (typeof phase === 'string') this.state.gameflowPhase = phase;
    if (lobby) this.state.lobby = lobby;
    if (matchmakingSearch) this.state.matchmakingSearch = matchmakingSearch;
    if (readyCheck) this.state.readyCheck = readyCheck;
    if (champSelect) this.state.champSelect = champSelect;
    if (Array.isArray(pickableIds)) this.state.pickableIds = pickableIds;
    if (Array.isArray(bannableIds)) this.state.bannableIds = bannableIds;
    if (Array.isArray(runePages)) this.state.runePages = runePages;
    if (currentRunePage?.id) this.state.currentRunePageId = currentRunePage.id;
  }

  normalizeSummoner(raw) {
    if (!raw) return null;
    return {
      displayName: raw.gameName ? `${raw.gameName}#${raw.tagLine || ''}` : raw.displayName || 'Summoner',
      profileIconId: raw.profileIconId || 29,
      summonerLevel: raw.summonerLevel || 1
    };
  }

  handleWsMessage(rawData) {
    let parsed;
    try {
      parsed = JSON.parse(rawData.toString());
    } catch {
      return;
    }

    if (!Array.isArray(parsed) || parsed[0] !== 8 || parsed[1] !== 'OnJsonApiEvent') {
      return;
    }

    const event = parsed[2];
    if (!event || !event.uri) return;

    const { uri, eventType, data } = event;
    let changed = false;

    if (uri === '/lol-gameflow/v1/gameflow-phase') {
      this.state.gameflowPhase = typeof data === 'string' ? data : 'None';
      if (this.state.gameflowPhase !== 'Matchmaking') {
        this.state.matchmakingSearch = null;
      }
      if (this.state.gameflowPhase !== 'ReadyCheck') {
        this.state.readyCheck = null;
        this.autoAcceptPending = false;
      }
      if (this.state.gameflowPhase !== 'ChampSelect') {
        this.state.champSelect = null;
        this.state.champSelectChat = [];
        this.champSelectChatId = null;
        this.stopAfkWatcher();
      } else {
        this.startAfkWatcher();
        this.syncChampSelectChat().catch(() => {});
      }
      if (this.state.gameflowPhase === 'ChampSelect' || this.state.gameflowPhase === 'Lobby') {
        this.syncRuneState().catch(() => {});
      }
      if (this.state.gameflowPhase === 'Lobby' && !this.state.lobby) {
        this.safeGet('/lol-lobby/v2/lobby').then((lobby) => {
          if (lobby) {
            this.state.lobby = lobby;
            this.emitState();
          }
        });
      }
      changed = true;
    } else if (uri === '/lol-lobby/v2/lobby') {
      this.state.lobby = eventType === 'Delete' ? null : data;
      changed = true;
    } else if (uri === '/lol-matchmaking/v1/search') {
      this.state.matchmakingSearch = eventType === 'Delete' ? null : data;
      changed = true;
    } else if (uri === '/lol-matchmaking/v1/ready-check') {
      this.state.readyCheck = eventType === 'Delete' ? null : data;
      if (
        this.autoAccept &&
        !this.autoAcceptPending &&
        data?.state === 'InProgress' &&
        data?.playerResponse === 'None'
      ) {
        this.autoAcceptPending = true;
        this.acceptReadyCheck().catch(() => {});
      }
      changed = true;
    } else if (uri === '/lol-champ-select/v1/session') {
      this.state.champSelect = eventType === 'Delete' ? null : data;
      if (eventType === 'Delete' || !data) {
        this.state.ownedSkins = [];
        this.state.champSelectChat = [];
        this.champSelectChatId = null;
        this.lastLockedChampId = 0;
        this.stopAfkWatcher();
      } else {
        this.lastChampSelectTimerAt = Date.now();
        this.startAfkWatcher();
        if (eventType === 'Create' || this.state.pickableIds.length === 0) {
          this.refreshChampionPools();
        }
        if (this.state.runePages.length === 0) {
          this.syncRuneState().catch(() => {});
        }
        if (!this.champSelectChatId) {
          this.syncChampSelectChat().catch(() => {});
        }
        const me = (data.myTeam || []).find((p) => p.cellId === data.localPlayerCellId);
        const champId = me?.championId || 0;
        if (champId > 0 && champId !== this.lastLockedChampId) {
          this.lastLockedChampId = champId;
          this.syncSkins().catch(() => {});
        }
      }
      changed = true;
    } else if (uri === '/lol-champ-select/v1/pickable-champion-ids' && Array.isArray(data)) {
      this.state.pickableIds = data;
      changed = true;
    } else if (uri === '/lol-champ-select/v1/bannable-champion-ids' && Array.isArray(data)) {
      this.state.bannableIds = data;
      changed = true;
    } else if (uri === '/lol-perks/v1/pages' && Array.isArray(data)) {
      this.state.runePages = data;
      changed = true;
    } else if (uri === '/lol-perks/v1/currentpage' && data?.id) {
      this.state.currentRunePageId = data.id;
      changed = true;
    } else if (uri === '/lol-summoner/v1/current-summoner' && data) {
      this.state.summoner = this.normalizeSummoner(data);
      changed = true;
    } else if (this.champSelectChatId && uri.startsWith(`/lol-chat/v1/conversations/${this.champSelectChatId}/messages`)) {
      this.syncChampSelectChat().catch(() => {});
    }

    if (changed) {
      this.emitState();
    }
  }

  async refreshChampionPools() {
    const [pickableIds, bannableIds] = await Promise.all([
      this.safeGet('/lol-champ-select/v1/pickable-champion-ids'),
      this.safeGet('/lol-champ-select/v1/bannable-champion-ids')
    ]);
    let updated = false;
    if (Array.isArray(pickableIds)) {
      this.state.pickableIds = pickableIds;
      updated = true;
    }
    if (Array.isArray(bannableIds)) {
      this.state.bannableIds = bannableIds;
      updated = true;
    }
    if (updated) this.emitState();
  }

  emitState() {
    this.emit('state', this.getState());
  }

  async safeGet(endpoint) {
    try {
      const res = await this.request('GET', endpoint);
      if (res.status >= 200 && res.status < 300) {
        return res.data;
      }
      return null;
    } catch {
      return null;
    }
  }

  request(method, endpoint, body = null) {
    if (!this.credentials) {
      return Promise.reject(new Error('League Client is not connected'));
    }

    const payload = body !== null ? JSON.stringify(body) : null;

    return new Promise((resolve, reject) => {
      const req = https.request(
        {
          hostname: '127.0.0.1',
          port: this.credentials.port,
          path: endpoint,
          method,
          rejectUnauthorized: false,
          headers: {
            Authorization: this.getAuthHeader(),
            Accept: 'application/json',
            ...(payload !== null
              ? {
                  'Content-Type': 'application/json',
                  'Content-Length': Buffer.byteLength(payload)
                }
              : {})
          }
        },
        (res) => {
          const chunks = [];
          res.on('data', (chunk) => chunks.push(chunk));
          res.on('end', () => {
            const raw = Buffer.concat(chunks).toString('utf8');
            let data = null;
            if (raw) {
              try {
                data = JSON.parse(raw);
              } catch {
                data = raw;
              }
            }
            resolve({ status: res.statusCode || 500, data });
          });
        }
      );

      req.on('error', reject);
      if (payload !== null) req.write(payload);
      req.end();
    });
  }

  acceptReadyCheck() {
    return this.request('POST', '/lol-matchmaking/v1/ready-check/accept');
  }

  declineReadyCheck() {
    return this.request('POST', '/lol-matchmaking/v1/ready-check/decline');
  }

  async startQueue() {
    const lobby = this.state.lobby || (await this.safeGet('/lol-lobby/v2/lobby'));
    if (lobby) this.state.lobby = lobby;
    if (lobby?.localMember && !lobby.localMember.isLeader) {
      return { status: 403, data: { message: 'Only the party leader can start matchmaking' } };
    }
    if (lobby && lobby.canStartActivity === false) {
      return { status: 400, data: { message: 'Party is not ready to start matchmaking' } };
    }
    return this.request('POST', '/lol-lobby/v2/lobby/matchmaking/search');
  }

  async cancelQueue() {
    const lobby = this.state.lobby || (await this.safeGet('/lol-lobby/v2/lobby'));
    if (lobby) this.state.lobby = lobby;
    if (lobby?.localMember && !lobby.localMember.isLeader) {
      return { status: 403, data: { message: 'Only the party leader can cancel matchmaking' } };
    }
    return this.request('DELETE', '/lol-lobby/v2/lobby/matchmaking/search');
  }

  updateChampSelectAction(actionId, championId, completed = false) {
    return this.request('PATCH', `/lol-champ-select/v1/session/actions/${actionId}`, {
      championId: Number(championId),
      completed: Boolean(completed)
    });
  }

  updateMySelection(spell1Id, spell2Id) {
    return this.request('PATCH', '/lol-champ-select/v1/session/my-selection', {
      spell1Id: Number(spell1Id),
      spell2Id: Number(spell2Id)
    });
  }

  async syncRuneState() {
    const [runePages, currentRunePage] = await Promise.all([
      this.safeGet('/lol-perks/v1/pages'),
      this.safeGet('/lol-perks/v1/currentpage')
    ]);
    if (Array.isArray(runePages)) this.state.runePages = runePages;
    if (currentRunePage?.id) this.state.currentRunePageId = currentRunePage.id;
    this.emitState();
    return {
      runePages: this.state.runePages,
      currentRunePageId: this.state.currentRunePageId
    };
  }

  async selectRunePage(pageId) {
    const res = await this.request('PUT', '/lol-perks/v1/currentpage', Number(pageId));
    if (res.status >= 200 && res.status < 300) {
      this.state.currentRunePageId = Number(pageId);
      await this.syncRuneState();
    }
    return res;
  }

  async updateRunePage(pageId, payload) {
    const pages = this.state.runePages.length > 0
      ? this.state.runePages
      : (await this.safeGet('/lol-perks/v1/pages')) || [];
    const targetPage = pages.find((p) => p.id === Number(pageId));

    if (!targetPage || targetPage.isEditable !== false) {
      const res = await this.request('PUT', `/lol-perks/v1/pages/${pageId}`, {
        id: Number(pageId),
        ...payload
      });
      if (res.status >= 200 && res.status < 300) {
        await this.syncRuneState();
      }
      return res;
    }

    // Riot preset pages are read-only on LCU: clone/save into a custom slot & equip it
    const inventory = await this.safeGet('/lol-perks/v1/inventory');
    const editablePages = pages.filter((p) => p.isEditable);
    const maxPages = inventory?.ownedPageCount || Math.max(2, editablePages.length);
    const hextechPage = editablePages.find((p) => String(p.name || '').startsWith('Hextech:'));
    const customName = String(payload.name || targetPage.name || 'Custom').startsWith('Hextech:')
      ? payload.name
      : `Hextech: ${payload.name || targetPage.name || 'Custom'}`;

    let res;
    let equippedId = null;

    if (!hextechPage && editablePages.length < maxPages) {
      res = await this.request('POST', '/lol-perks/v1/pages', {
        name: customName,
        primaryStyleId: Number(payload.primaryStyleId),
        subStyleId: Number(payload.subStyleId),
        selectedPerkIds: (payload.selectedPerkIds || []).map(Number),
        current: true
      });
      equippedId = res.data?.id || null;
    } else {
      const slot = hextechPage || editablePages[editablePages.length - 1];
      if (!slot) {
        return { status: 400, data: { message: 'No editable rune page slot available' } };
      }
      equippedId = slot.id;
      res = await this.request('PUT', `/lol-perks/v1/pages/${slot.id}`, {
        id: slot.id,
        name: hextechPage ? customName : slot.name,
        primaryStyleId: Number(payload.primaryStyleId),
        subStyleId: Number(payload.subStyleId),
        selectedPerkIds: (payload.selectedPerkIds || []).map(Number),
        current: true
      });
      if (res.status >= 200 && res.status < 300) {
        await this.request('PUT', '/lol-perks/v1/currentpage', slot.id).catch(() => {});
      }
    }

    if (res.status >= 200 && res.status < 300) {
      if (equippedId) this.state.currentRunePageId = equippedId;
      await this.syncRuneState();
    }
    return res;
  }

  async syncSkins() {
    const raw = await this.safeGet('/lol-champ-select/v1/skin-carousel-skins');
    if (!Array.isArray(raw)) return this.state.ownedSkins;
    const owned = raw
      .filter((s) => s.ownership?.owned || s.unlocked)
      .map((s) => ({
        id: s.id,
        name: s.name || `Skin ${s.id % 1000}`,
        champId: s.championId || Math.floor(s.id / 1000),
        skinNum: s.id % 1000,
        splashPath: s.splashPath || ''
      }));
    this.state.ownedSkins = owned;
    this.emitState();
    return owned;
  }

  selectSkin(skinId) {
    return this.request('PATCH', '/lol-champ-select/v1/session/my-selection', {
      selectedSkinId: Number(skinId)
    });
  }

  respondTrade(tradeId, accept) {
    return this.request(
      'POST',
      `/lol-champ-select/v1/session/trades/${tradeId}/${accept ? 'accept' : 'decline'}`
    );
  }

  respondPickOrderSwap(swapId, accept) {
    return this.request(
      'POST',
      `/lol-champ-select/v1/pick-order-swaps/${swapId}/${accept ? 'accept' : 'decline'}`
    );
  }

  playAgain() {
    return this.request('POST', '/lol-lobby/v2/play-again');
  }

  async syncChampSelectChat() {
    if (!this.champSelectChatId) {
      const convs = await this.safeGet('/lol-chat/v1/conversations');
      if (Array.isArray(convs)) {
        const csConv = convs.find((c) => c.type === 'championSelect');
        if (csConv?.id) this.champSelectChatId = csConv.id;
      }
    }
    if (!this.champSelectChatId) return [];

    const msgs = await this.safeGet(`/lol-chat/v1/conversations/${this.champSelectChatId}/messages`);
    if (!Array.isArray(msgs)) return this.state.champSelectChat;

    const myName = this.state.summoner?.displayName || '';
    this.state.champSelectChat = msgs
      .filter((m) => m.body && m.type !== 'system')
      .slice(-30)
      .map((m) => ({
        id: m.id,
        body: m.body,
        fromName: m.fromSummonerName || m.fromId || 'Teammate',
        isMe: Boolean(myName && m.fromSummonerName && myName.startsWith(m.fromSummonerName)),
        timestamp: m.timestamp
      }));
    this.emitState();
    return this.state.champSelectChat;
  }

  async sendChampSelectChat(body) {
    const text = String(body || '').trim();
    if (!text) return { status: 400, data: { message: 'Empty message' } };
    if (!this.champSelectChatId) {
      await this.syncChampSelectChat();
    }
    if (!this.champSelectChatId) {
      return { status: 404, data: { message: 'Champ Select chat not active yet' } };
    }
    const res = await this.request('POST', `/lol-chat/v1/conversations/${this.champSelectChatId}/messages`, {
      body: text,
      type: 'chat'
    });
    if (res.status >= 200 && res.status < 300) {
      await this.syncChampSelectChat();
    }
    return res;
  }
}
