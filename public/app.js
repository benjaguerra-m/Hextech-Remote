const RING_CIRCUMFERENCE = 2 * Math.PI * 98; // ~615.75

const QUEUE_NAMES = {
  420: "RANKED SOLO/DUO • SUMMONER'S RIFT",
  440: "RANKED FLEX • SUMMONER'S RIFT",
  400: "NORMAL DRAFT • SUMMONER'S RIFT",
  490: "QUICKPLAY • SUMMONER'S RIFT",
  430: "BLIND PICK • SUMMONER'S RIFT",
  450: 'ARAM • HOWLING ABYSS',
  1700: 'ARENA • RINGS OF WRATH',
  900: 'URF • SUMMONER\'S RIFT'
};

const QUEUE_THEMES = {
  420: 'theme-ranked',
  440: 'theme-ranked',
  450: 'theme-aram',
  1700: 'theme-arena',
  900: 'theme-urf'
};

const STAT_SHARD_ROWS = [
  [
    { id: 5008, label: '+9 Adaptive' },
    { id: 5005, label: '+10% Atk Spd' },
    { id: 5007, label: '+8 Haste' }
  ],
  [
    { id: 5008, label: '+9 Adaptive' },
    { id: 5010, label: '+2% Move Spd' },
    { id: 5001, label: '+10-180 HP' }
  ],
  [
    { id: 5011, label: '+65 Health' },
    { id: 5013, label: '+10% Tenacity' },
    { id: 5001, label: '+10-180 HP' }
  ]
];

const appState = {
  staticData: { version: '', champions: [], summonerSpells: [], runeTrees: [] },
  champById: new Map(),
  spellById: new Map(),
  runeTreeById: new Map(),
  runeById: new Map(),
  lcu: null,
  soundEnabled: true,
  rosterTab: 'ally',
  selectedRole: 'All',
  searchQuery: '',
  selectedChampionId: null,
  activeSpellSlot: 1,
  lastPhase: 'None',
  wakeLockEnabled: false,
  wakeLockSentinel: null,
  queueTickBaseMs: 0,
  queueBaseSeconds: 0,
  selectedAdapterUrl: null,
  draftRunePage: null,
  igTab: 'matchup',
  scoutSide: 'enemy',
  token: localStorage.getItem('hextech_token') || '',
  pendingSwap: null,
  favorites: new Set(JSON.parse(localStorage.getItem('hextech_fav_champs') || '[222,157,238,103,412]')),
  lastSeenChatCount: 0
};

const el = {
  summonerName: document.getElementById('summonerName'),
  statusPill: document.getElementById('statusPill'),
  soundToggleBtn: document.getElementById('soundToggleBtn'),
  soundIcon: document.getElementById('soundIcon'),
  qrBtn: document.getElementById('qrBtn'),
  demoBtn: document.getElementById('demoBtn'),
  quitBtn: document.getElementById('quitBtn'),
  startDemoBtn: document.getElementById('startDemoBtn'),
  openQrInlineBtn: document.getElementById('openQrInlineBtn'),

  idleView: document.getElementById('idleView'),
  champSelectView: document.getElementById('champSelectView'),
  queueModeBanner: document.getElementById('queueModeBanner'),
  partyRolePill: document.getElementById('partyRolePill'),
  queueRing: document.getElementById('queueRing'),
  queueBadge: document.getElementById('queueBadge'),
  queueTimerWrap: document.getElementById('queueTimerWrap'),
  queueTimerDisplay: document.getElementById('queueTimerDisplay'),
  queueEstDisplay: document.getElementById('queueEstDisplay'),
  idleTitle: document.getElementById('idleTitle'),
  idleSubtitle: document.getElementById('idleSubtitle'),
  playAgainBtn: document.getElementById('playAgainBtn'),
  findMatchBtn: document.getElementById('findMatchBtn'),
  cancelQueueBtn: document.getElementById('cancelQueueBtn'),
  simMatchPopBtn: document.getElementById('simMatchPopBtn'),
  simPenaltyBtn: document.getElementById('simPenaltyBtn'),
  simMemberBtn: document.getElementById('simMemberBtn'),
  simInGameBtn: document.getElementById('simInGameBtn'),
  penaltyCard: document.getElementById('penaltyCard'),
  penaltyTypeBadge: document.getElementById('penaltyTypeBadge'),
  penaltyCountdown: document.getElementById('penaltyCountdown'),
  penaltyProgressFill: document.getElementById('penaltyProgressFill'),
  autoAcceptToggle: document.getElementById('autoAcceptToggle'),
  wakeLockToggle: document.getElementById('wakeLockToggle'),
  afkBackupToggle: document.getElementById('afkBackupToggle'),
  afkConfigBtn: document.getElementById('afkConfigBtn'),
  afkSummary: document.getElementById('afkSummary'),
  afkModal: document.getElementById('afkModal'),
  afkBan1: document.getElementById('afkBan1'),
  afkBan2: document.getElementById('afkBan2'),
  afkPick1: document.getElementById('afkPick1'),
  afkPick2: document.getElementById('afkPick2'),
  saveAfkBtn: document.getElementById('saveAfkBtn'),

  readyCheckOverlay: document.getElementById('readyCheckOverlay'),
  readyProgressCircle: document.getElementById('readyProgressCircle'),
  readyCountdown: document.getElementById('readyCountdown'),
  readyResponseMsg: document.getElementById('readyResponseMsg'),
  acceptQueueBtn: document.getElementById('acceptQueueBtn'),
  declineQueueBtn: document.getElementById('declineQueueBtn'),

  csPhaseLabel: document.getElementById('csPhaseLabel'),
  csTimerText: document.getElementById('csTimerText'),
  csTimerFill: document.getElementById('csTimerFill'),
  allyBans: document.getElementById('allyBans'),
  enemyBans: document.getElementById('enemyBans'),
  csThreatStrip: document.getElementById('csThreatStrip'),
  draftCoachBar: document.getElementById('draftCoachBar'),
  draftCoachSummary: document.getElementById('draftCoachSummary'),
  draftCoachModal: document.getElementById('draftCoachModal'),
  dcCompCompare: document.getElementById('dcCompCompare'),
  dcWinCondition: document.getElementById('dcWinCondition'),
  dcLaneSection: document.getElementById('dcLaneSection'),
  dcLaneMatchup: document.getElementById('dcLaneMatchup'),
  dcPicksSection: document.getElementById('dcPicksSection'),
  dcPicksTitle: document.getElementById('dcPicksTitle'),
  dcSuggestedPicks: document.getElementById('dcSuggestedPicks'),
  dcRuneRecSection: document.getElementById('dcRuneRecSection'),
  dcRuneSummary: document.getElementById('dcRuneSummary'),
  applyCoachRunesBtn: document.getElementById('applyCoachRunesBtn'),
  favChampsBar: document.getElementById('favChampsBar'),
  favToggleBtn: document.getElementById('favToggleBtn'),
  chatBtn: document.getElementById('chatBtn'),
  chatBadge: document.getElementById('chatBadge'),
  chatModal: document.getElementById('chatModal'),
  chatMessages: document.getElementById('chatMessages'),
  chatQuickReplies: document.getElementById('chatQuickReplies'),
  chatInput: document.getElementById('chatInput'),
  chatSendBtn: document.getElementById('chatSendBtn'),
  csSwapBanner: document.getElementById('csSwapBanner'),
  swapMessage: document.getElementById('swapMessage'),
  swapAcceptBtn: document.getElementById('swapAcceptBtn'),
  swapDeclineBtn: document.getElementById('swapDeclineBtn'),
  tabAllyBtn: document.getElementById('tabAllyBtn'),
  tabEnemyBtn: document.getElementById('tabEnemyBtn'),
  teamRoster: document.getElementById('teamRoster'),
  champSearch: document.getElementById('champSearch'),
  roleFilters: document.getElementById('roleFilters'),
  champGrid: document.getElementById('champGrid'),
  selectedChampImg: document.getElementById('selectedChampImg'),
  selectedChampName: document.getElementById('selectedChampName'),
  selectedActionHint: document.getElementById('selectedActionHint'),
  skinsBtn: document.getElementById('skinsBtn'),
  runesBtn: document.getElementById('runesBtn'),
  runePrimaryImg: document.getElementById('runePrimaryImg'),
  runeSecondaryImg: document.getElementById('runeSecondaryImg'),
  spellsBtn: document.getElementById('spellsBtn'),
  spell1Img: document.getElementById('spell1Img'),
  spell2Img: document.getElementById('spell2Img'),
  lockInBtn: document.getElementById('lockInBtn'),
  lockInLabel: document.getElementById('lockInLabel'),

  runesModal: document.getElementById('runesModal'),
  runePagesList: document.getElementById('runePagesList'),
  runeEditor: document.getElementById('runeEditor'),
  runeEditorTitle: document.getElementById('runeEditorTitle'),
  primaryTreePills: document.getElementById('primaryTreePills'),
  primaryRuneRows: document.getElementById('primaryRuneRows'),
  secondaryTreePills: document.getElementById('secondaryTreePills'),
  secondaryRuneRows: document.getElementById('secondaryRuneRows'),
  statShardRows: document.getElementById('statShardRows'),
  saveRunesBtn: document.getElementById('saveRunesBtn'),

  skinsModal: document.getElementById('skinsModal'),
  skinsGrid: document.getElementById('skinsGrid'),

  qrModal: document.getElementById('qrModal'),
  lanAdapterPills: document.getElementById('lanAdapterPills'),
  qrImage: document.getElementById('qrImage'),
  lanUrlBox: document.getElementById('lanUrlBox'),

  spellsModal: document.getElementById('spellsModal'),
  slot1Btn: document.getElementById('slot1Btn'),
  slot2Btn: document.getElementById('slot2Btn'),
  spellsGrid: document.getElementById('spellsGrid'),

  inGameView: document.getElementById('inGameView'),
  igMyChampImg: document.getElementById('igMyChampImg'),
  igModeLabel: document.getElementById('igModeLabel'),
  igClock: document.getElementById('igClock'),
  igMyStats: document.getElementById('igMyStats'),
  igRefreshBtn: document.getElementById('igRefreshBtn'),
  igTabMatchup: document.getElementById('igTabMatchup'),
  igTabScouting: document.getElementById('igTabScouting'),
  igTabScoreboard: document.getElementById('igTabScoreboard'),
  igPanelMatchup: document.getElementById('igPanelMatchup'),
  igPanelScouting: document.getElementById('igPanelScouting'),
  igPanelScoreboard: document.getElementById('igPanelScoreboard'),
  igLaneCard: document.getElementById('igLaneCard'),
  igCompCard: document.getElementById('igCompCard'),
  igThreatPills: document.getElementById('igThreatPills'),
  igBuildList: document.getElementById('igBuildList'),
  igRuneAdviceList: document.getElementById('igRuneAdviceList'),
  scoutEnemyBtn: document.getElementById('scoutEnemyBtn'),
  scoutAllyBtn: document.getElementById('scoutAllyBtn'),
  igScoutList: document.getElementById('igScoutList'),
  igScoreboardList: document.getElementById('igScoreboardList'),

  toast: document.getElementById('toast')
};

let toastTimer = null;
function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2600);
}

function playMatchFoundChime() {
  if (!appState.soundEnabled) return;
  try {
    if (navigator.vibrate) {
      navigator.vibrate([180, 90, 260]);
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.08;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // AudioContext may be blocked until first user gesture
  }
}

async function apiFetch(url, options = {}) {
  const headers = {
    ...(options.headers || {}),
    ...(appState.token ? { 'X-Hextech-Token': appState.token } : {})
  };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function apiPost(url, body = {}) {
  return apiFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

function getActiveAction(session) {
  if (!session || !Array.isArray(session.actions)) return null;
  const flat = session.actions.flat();
  const myInProgress = flat.find(
    (a) => a.actorCellId === session.localPlayerCellId && a.isInProgress && !a.completed
  );
  if (myInProgress) return myInProgress;
  return null;
}

function getUnavailableIds(session, action) {
  const set = new Set();
  if (!session) return set;
  const allBans = [...(session.bans?.myTeamBans || []), ...(session.bans?.theirTeamBans || [])];
  allBans.forEach((id) => id > 0 && set.add(id));

  if (!action || action.type === 'pick') {
    const allPicks = [...(session.myTeam || []), ...(session.theirTeam || [])];
    allPicks.forEach((p) => {
      if (p.championId > 0) set.add(p.championId);
    });
  }
  return set;
}

function formatMMSS(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds || 0));
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function renderHeader(state) {
  el.summonerName.textContent = state.connected
    ? state.summoner?.displayName || 'Connected to League Client'
    : 'Waiting for League Client...';

  el.statusPill.className = 'status-pill';
  if (state.mode === 'demo') {
    el.statusPill.classList.add('status-demo');
    el.statusPill.textContent = 'DEMO';
    el.demoBtn.classList.add('active');
    el.startDemoBtn.querySelector('span').textContent = 'EXIT DEMO MODE';
  } else if (state.connected) {
    el.statusPill.classList.add('status-live');
    el.statusPill.textContent = 'LIVE';
    el.demoBtn.classList.remove('active');
    el.startDemoBtn.querySelector('span').textContent = 'PREVIEW WAITING FOR QUEUE (DEMO)';
  } else {
    el.statusPill.classList.add('status-waiting');
    el.statusPill.textContent = 'OFFLINE';
    el.demoBtn.classList.remove('active');
    el.startDemoBtn.querySelector('span').textContent = 'PREVIEW WAITING FOR QUEUE (DEMO)';
  }

  el.autoAcceptToggle.checked = Boolean(state.autoAccept);

  const afk = state.afkBackup || { enabled: false, bans: [238, 157], picks: [222, 51], triggerSeconds: 4 };
  el.afkBackupToggle.checked = Boolean(afk.enabled);
  const cName = (id) => appState.champById.get(Number(id))?.name || `#${id}`;
  el.afkSummary.textContent = `At ${afk.triggerSeconds || 4}s: Ban ${cName(afk.bans?.[0])} → ${cName(afk.bans?.[1])} • Pick ${cName(afk.picks?.[0])} → ${cName(afk.picks?.[1])}`;

  const candidates = Array.isArray(state.lanCandidates) && state.lanCandidates.length > 0
    ? state.lanCandidates
    : [{ name: 'LAN', url: state.lanUrl, qrDataUrl: state.qrDataUrl }];

  const activeCandidate =
    candidates.find((c) => c.url === appState.selectedAdapterUrl) || candidates[0];

  if (activeCandidate?.qrDataUrl) el.qrImage.src = activeCandidate.qrDataUrl;
  if (activeCandidate?.url) el.lanUrlBox.textContent = activeCandidate.url;

  if (candidates.length > 1) {
    el.lanAdapterPills.classList.remove('hidden');
    el.lanAdapterPills.innerHTML = '';
    candidates.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `adapter-pill${c.url === activeCandidate.url ? ' active' : ''}`;
      btn.textContent = `${c.name} (${c.address})`;
      btn.addEventListener('click', () => {
        appState.selectedAdapterUrl = c.url;
        renderHeader(state);
      });
      el.lanAdapterPills.appendChild(btn);
    });
  } else {
    el.lanAdapterPills.classList.add('hidden');
  }
}

function getPartyInfo(state) {
  const lobby = state.lobby;
  const hasLobby = Boolean(lobby && lobby.localMember);
  const isLeader = hasLobby ? Boolean(lobby.localMember.isLeader) : true;
  const canStart = hasLobby ? lobby.canStartActivity !== false : true;
  const members = Array.isArray(lobby?.members) ? lobby.members : [];
  const leaderMember = members.find((m) => m.isLeader);
  const leaderName = leaderMember
    ? leaderMember.gameName
      ? `${leaderMember.gameName}${leaderMember.tagLine ? `#${leaderMember.tagLine}` : ''}`
      : leaderMember.summonerName || 'Party Leader'
    : 'Party Leader';
  return { hasLobby, isLeader, canStart, members, leaderName };
}

function renderIdleView(state) {
  const phase = state.gameflowPhase || 'None';
  const isQueuing = phase === 'Matchmaking' || phase === 'ReadyCheck';
  el.queueRing.classList.toggle('is-queuing', isQueuing);

  const { hasLobby, isLeader, canStart, members, leaderName } = getPartyInfo(state);

  const queueId = state.lobby?.gameConfig?.queueId;
  const queueLabel = QUEUE_NAMES[queueId] || (state.lobby ? "LOBBY • SUMMONER'S RIFT" : '');
  el.queueModeBanner.textContent = queueLabel;
  el.queueModeBanner.classList.toggle('hidden', !queueLabel || !state.connected);

  const showPartyPill = Boolean(state.connected && hasLobby && (phase === 'Lobby' || phase === 'Matchmaking'));
  el.partyRolePill.classList.toggle('hidden', !showPartyPill);
  el.partyRolePill.classList.remove('is-leader', 'is-member');
  if (showPartyPill) {
    if (isLeader) {
      el.partyRolePill.classList.add('is-leader');
      el.partyRolePill.textContent = members.length > 1
        ? `★ PARTY LEADER • ${members.length} IN PARTY`
        : '★ PARTY LEADER';
    } else {
      el.partyRolePill.classList.add('is-member');
      el.partyRolePill.textContent = `PARTY MEMBER • LEADER: ${leaderName}`;
    }
  }

  const showTimer = phase === 'Matchmaking';
  el.queueTimerWrap.classList.toggle('hidden', !showTimer);
  el.idleTitle.classList.toggle('hidden', showTimer);

  const isPostGame = ['EndOfGame', 'PreEndOfGame', 'WaitingForStats'].includes(phase);
  el.playAgainBtn.classList.toggle('hidden', !(state.connected && isPostGame));

  const showFindBtn = Boolean(state.connected && phase === 'Lobby');
  el.findMatchBtn.classList.toggle('hidden', !showFindBtn);
  const findSpan = el.findMatchBtn.querySelector('span');
  if (showFindBtn) {
    if (!isLeader) {
      el.findMatchBtn.disabled = true;
      findSpan.textContent = 'LEADER ONLY — WAITING';
    } else if (!canStart) {
      el.findMatchBtn.disabled = true;
      findSpan.textContent = 'PARTY NOT READY';
    } else {
      el.findMatchBtn.disabled = false;
      findSpan.textContent = 'FIND MATCH';
    }
  }

  el.cancelQueueBtn.classList.toggle('hidden', !(state.connected && phase === 'Matchmaking' && isLeader));
  el.simMatchPopBtn.classList.toggle('hidden', !(state.mode === 'demo' && phase === 'Matchmaking'));
  el.simPenaltyBtn.classList.toggle('hidden', !(state.mode === 'demo' && (phase === 'Matchmaking' || phase === 'Lobby')));
  el.simMemberBtn.classList.toggle('hidden', !(state.mode === 'demo' && (phase === 'Matchmaking' || phase === 'Lobby')));
  el.simInGameBtn.classList.toggle('hidden', !(state.mode === 'demo' && (phase === 'Matchmaking' || phase === 'Lobby')));

  const lp = state.matchmakingSearch?.lowPriorityData;
  const isPenalized = Boolean(lp && lp.penaltyTimeRemaining > 0);
  el.penaltyCard.classList.toggle('hidden', !isPenalized);

  // Apply personalized queue theme class
  el.idleView.classList.remove('theme-ranked', 'theme-aram', 'theme-arena', 'theme-urf', 'theme-penalty', 'theme-member');
  if (isPenalized) {
    el.idleView.classList.add('theme-penalty');
  } else if (phase === 'Lobby' && !isLeader) {
    el.idleView.classList.add('theme-member');
  } else if (QUEUE_THEMES[queueId]) {
    el.idleView.classList.add(QUEUE_THEMES[queueId]);
  }

  if (!state.connected) {
    el.queueBadge.textContent = 'DISCONNECTED';
    el.idleTitle.textContent = 'CLIENT NOT FOUND';
    el.idleSubtitle.textContent = 'Launch League of Legends on your PC, or tap Preview Waiting for Queue below.';
  } else if (phase === 'Matchmaking' && isPenalized) {
    const rem = Math.max(0, Math.ceil(lp.penaltyTimeRemaining));
    const total = Math.max(1, Number(lp.penaltyTime || rem));
    el.queueBadge.textContent = 'PENALIZED QUEUE';
    el.queueTimerDisplay.textContent = formatMMSS(rem);
    el.queueEstDisplay.textContent = 'PENALTY WAIT';
    el.penaltyTypeBadge.textContent = (lp.reason || 'LOW PRIORITY QUEUE').replace(/_/g, ' ');
    el.penaltyCountdown.textContent = formatMMSS(rem);
    el.penaltyProgressFill.style.width = `${Math.min(100, (rem / total) * 100)}%`;
    el.idleSubtitle.textContent = state.autoAccept
      ? 'Penalty countdown active. Auto-Accept is ON for when search starts.'
      : 'Waiting out queue penalty before matchmaking begins.';
  } else if (phase === 'Matchmaking') {
    const timeInQueue = Number(state.matchmakingSearch?.timeInQueue || 0);
    const estTime = Number(state.matchmakingSearch?.estimatedQueueTime || 0);
    appState.queueBaseSeconds = timeInQueue;
    appState.queueTickBaseMs = Date.now();

    el.queueBadge.textContent = state.autoAccept ? 'IN QUEUE • AUTO-ACCEPT' : 'IN QUEUE';
    el.queueTimerDisplay.textContent = formatMMSS(timeInQueue);
    el.queueEstDisplay.textContent = estTime > 0 ? `EST ${formatMMSS(estTime)}` : 'SEARCHING...';
    el.idleSubtitle.textContent = state.autoAccept
      ? 'Auto-Accept is ON. You can lock your phone or step away.'
      : !isLeader
        ? `In ${leaderName}'s queue. You will be alerted when match is found.`
        : 'Waiting for match. You will be alerted when queue pops.';
  } else if (phase === 'Lobby') {
    if (!isLeader) {
      el.queueBadge.textContent = 'PARTY MEMBER';
      el.idleTitle.textContent = 'WAITING FOR LEADER';
      el.idleSubtitle.textContent = `Only ${leaderName} can start the match finder. Enable Auto-Accept to step away.`;
    } else {
      el.queueBadge.textContent = 'IN LOBBY';
      el.idleTitle.textContent = 'READY TO QUEUE';
      el.idleSubtitle.textContent = 'Tap Find Match below to start searching from your phone.';
    }
  } else if (phase === 'InProgress') {
    el.queueBadge.textContent = 'IN GAME';
    el.idleTitle.textContent = 'GAME IN PROGRESS';
    el.idleSubtitle.textContent = 'Head back to your PC — good luck on the Rift!';
  } else if (isPostGame) {
    el.queueBadge.textContent = 'MATCH COMPLETE';
    el.idleTitle.textContent = 'GG — MATCH ENDED';
    el.idleSubtitle.textContent = 'Tap Play Again below to return to lobby and queue up.';
  } else {
    el.queueBadge.textContent = phase.toUpperCase();
    el.idleTitle.textContent = "SUMMONER'S RIFT";
    el.idleSubtitle.textContent = 'Connected to League Client. Open a lobby on PC or preview Demo Mode.';
  }
}

function renderReadyCheck(state) {
  const show = state.gameflowPhase === 'ReadyCheck' && state.readyCheck;
  el.readyCheckOverlay.classList.toggle('hidden', !show);
  if (!show) return;

  const rc = state.readyCheck;
  const total = 12;
  const elapsed = Number(rc.timer || 0);
  const remaining = Math.max(0, Math.ceil(total - elapsed));
  el.readyCountdown.textContent = `${remaining}s`;

  const ratio = Math.max(0, Math.min(1, remaining / total));
  el.readyProgressCircle.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));

  const resp = rc.playerResponse || 'None';
  if (resp === 'Accepted') {
    el.readyResponseMsg.textContent = 'ACCEPTED — WAITING FOR PLAYERS';
    el.readyResponseMsg.classList.remove('hidden');
    el.acceptQueueBtn.disabled = true;
    el.declineQueueBtn.disabled = true;
  } else if (resp === 'Declined') {
    el.readyResponseMsg.textContent = 'DECLINED';
    el.readyResponseMsg.classList.remove('hidden');
    el.acceptQueueBtn.disabled = true;
    el.declineQueueBtn.disabled = true;
  } else {
    el.readyResponseMsg.classList.add('hidden');
    el.acceptQueueBtn.disabled = false;
    el.declineQueueBtn.disabled = false;
  }
}

function renderBanSlots(container, banIds) {
  container.innerHTML = '';
  for (let i = 0; i < 5; i += 1) {
    const id = banIds[i] || 0;
    const slot = document.createElement('div');
    slot.className = `ban-slot${id > 0 ? ' has-ban' : ''}`;
    const champ = appState.champById.get(id);
    if (champ) {
      const img = document.createElement('img');
      img.src = champ.icon;
      img.alt = champ.name;
      slot.appendChild(img);
    }
    container.appendChild(slot);
  }
}

function renderRoster(session) {
  const list = appState.rosterTab === 'ally' ? session.myTeam || [] : session.theirTeam || [];
  const activeAction = session.actions?.flat().find((a) => a.isInProgress && !a.completed);

  el.teamRoster.innerHTML = '';
  list.forEach((player) => {
    const card = document.createElement('div');
    const isMe = player.cellId === session.localPlayerCellId;
    const isActing = activeAction && activeAction.actorCellId === player.cellId;
    card.className = `roster-card${isMe ? ' is-me' : ''}${isActing ? ' is-acting' : ''}`;

    const champId = player.championId > 0 ? player.championId : player.championPickIntent || 0;
    const isHover = player.championId === 0 && player.championPickIntent > 0;
    const champ = appState.champById.get(champId);

    const avatar = document.createElement('div');
    avatar.className = `roster-avatar${isHover ? ' is-hover' : ''}`;
    if (champ) {
      const img = document.createElement('img');
      img.src = champ.icon;
      img.alt = champ.name;
      avatar.appendChild(img);
    } else {
      avatar.textContent = '?';
    }

    const role = document.createElement('span');
    role.className = 'roster-role';
    role.textContent = isMe ? 'YOU' : player.assignedPosition || 'FLEX';

    card.appendChild(avatar);
    card.appendChild(role);
    el.teamRoster.appendChild(card);
  });
}

function renderChampGrid(session, activeAction) {
  const unavailable = getUnavailableIds(session, activeAction);
  const query = appState.searchQuery.trim().toLowerCase();
  const role = appState.selectedRole;

  const filtered = appState.staticData.champions.filter((c) => {
    if (role !== 'All' && !c.tags.includes(role)) return false;
    if (query && !c.name.toLowerCase().includes(query)) return false;
    return true;
  });

  el.champGrid.innerHTML = '';
  const frag = document.createDocumentFragment();

  filtered.forEach((champ) => {
    const isUnavailable = unavailable.has(champ.id);
    const isSelected = appState.selectedChampionId === champ.id;

    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `champ-tile${isSelected ? ' selected' : ''}${isUnavailable ? ' unavailable' : ''}`;
    tile.disabled = isUnavailable;

    const img = document.createElement('img');
    img.src = champ.icon;
    img.alt = champ.name;
    img.loading = 'lazy';

    const name = document.createElement('span');
    name.className = 'champ-name';
    name.textContent = champ.name;

    tile.appendChild(img);
    tile.appendChild(name);
    tile.addEventListener('click', () => handleChampionTap(champ));
    frag.appendChild(tile);
  });

  el.champGrid.appendChild(frag);
}

function renderChampSelect(state) {
  const session = state.champSelect;
  if (!session) return;

  const activeAction = getActiveAction(session);
  const timer = session.timer || {};
  const timeLeft = Math.max(0, Math.ceil((timer.adjustedTimeLeftInPhase || 0) / 1000));
  const totalTime = Math.max(1, Math.ceil((timer.totalTimeInPhase || 30000) / 1000));

  el.csTimerText.textContent = String(timeLeft);
  el.csTimerFill.style.width = `${Math.min(100, (timeLeft / totalTime) * 100)}%`;

  el.csPhaseLabel.className = 'cs-phase-label';
  if (activeAction) {
    if (activeAction.type === 'ban') {
      el.csPhaseLabel.textContent = 'BAN A CHAMPION!';
      el.csPhaseLabel.classList.add('your-ban');
    } else {
      el.csPhaseLabel.textContent = 'PICK YOUR CHAMPION!';
      el.csPhaseLabel.classList.add('your-turn');
    }
  } else if (timer.phase === 'FINALIZATION') {
    el.csPhaseLabel.textContent = 'FINALIZE LOADOUT';
  } else {
    el.csPhaseLabel.textContent = 'CHAMPION SELECT';
  }

  renderBanSlots(el.allyBans, session.bans?.myTeamBans || []);
  renderBanSlots(el.enemyBans, session.bans?.theirTeamBans || []);
  renderRoster(session);
  renderChampGrid(session, activeAction);

  // Hextech Coach bar
  const coach = state.draftCoach;
  el.draftCoachBar.classList.toggle('hidden', !coach);
  if (coach) {
    const laneText = coach.laneMatchup ? `${coach.laneMatchup.summary} • ` : '';
    el.draftCoachSummary.textContent = `${laneText}${coach.allyComp.archetype} vs ${coach.enemyComp.archetype}`;
  }

  // Draft threat alerts
  const draftAlerts = Array.isArray(state.champSelectAnalysis) ? state.champSelectAnalysis : [];
  el.csThreatStrip.innerHTML = '';
  el.csThreatStrip.classList.toggle('hidden', draftAlerts.length === 0);
  draftAlerts.forEach((a) => {
    const pill = document.createElement('span');
    pill.className = `cs-threat-pill${a.severity === 'warn' ? ' is-warn' : ''}`;
    pill.textContent = a.text;
    el.csThreatStrip.appendChild(pill);
  });

  // Incoming Trade or Pick-Order Swap prompt
  const incomingTrade = (session.trades || []).find((t) => t.state === 'RECEIVED');
  const incomingPickSwap = (session.pickOrderSwaps || []).find((s) => s.state === 'RECEIVED');
  if (incomingTrade) {
    appState.pendingSwap = { kind: 'trade', id: incomingTrade.id };
    el.swapMessage.textContent = 'Teammate wants to swap CHAMPIONS';
    el.csSwapBanner.classList.remove('hidden');
  } else if (incomingPickSwap) {
    appState.pendingSwap = { kind: 'pickOrder', id: incomingPickSwap.id };
    el.swapMessage.textContent = 'Teammate wants to swap PICK ORDER';
    el.csSwapBanner.classList.remove('hidden');
  } else {
    appState.pendingSwap = null;
    el.csSwapBanner.classList.add('hidden');
  }

  // Update footer spells, skins & runes
  const me = (session.myTeam || []).find((p) => p.cellId === session.localPlayerCellId);
  el.skinsBtn.classList.toggle('hidden', !(me && (me.championId > 0 || me.championPickIntent > 0)));
  if (me) {
    const s1 = appState.spellById.get(me.spell1Id);
    const s2 = appState.spellById.get(me.spell2Id);
    if (s1) el.spell1Img.src = s1.icon;
    if (s2) el.spell2Img.src = s2.icon;
  }

  const activePage = (state.runePages || []).find((p) => p.id === state.currentRunePageId) || state.runePages?.[0];
  const pTree = activePage ? appState.runeTreeById.get(activePage.primaryStyleId) : null;
  const sTree = activePage ? appState.runeTreeById.get(activePage.subStyleId) : null;
  if (pTree?.icon) {
    el.runePrimaryImg.src = pTree.icon;
    el.runePrimaryImg.classList.remove('hidden');
  } else {
    el.runePrimaryImg.classList.add('hidden');
  }
  if (sTree?.icon) {
    el.runeSecondaryImg.src = sTree.icon;
    el.runeSecondaryImg.classList.remove('hidden');
  } else {
    el.runeSecondaryImg.classList.add('hidden');
  }

  // Update footer selected champ & button
  const selectedId = appState.selectedChampionId || activeAction?.championId || 0;
  const selectedChamp = appState.champById.get(selectedId);

  if (selectedChamp) {
    el.selectedChampImg.src = selectedChamp.icon;
    el.selectedChampImg.classList.remove('hidden');
    el.selectedChampName.textContent = selectedChamp.name;
    el.favToggleBtn.classList.remove('hidden');
    const isFav = appState.favorites.has(selectedChamp.id);
    el.favToggleBtn.classList.toggle('active', isFav);
    el.favToggleBtn.textContent = isFav ? '★' : '☆';
  } else {
    el.selectedChampImg.classList.add('hidden');
    el.selectedChampName.textContent = 'Select a Champion';
    el.favToggleBtn.classList.add('hidden');
  }

  // Favorite champions pin bar
  const unavailable = getUnavailableIds(session, activeAction);
  const favChamps = [...appState.favorites]
    .map((id) => appState.champById.get(id))
    .filter(Boolean);
  el.favChampsBar.innerHTML = '';
  el.favChampsBar.classList.toggle('hidden', favChamps.length === 0);
  favChamps.forEach((champ) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'fav-chip';
    chip.disabled = unavailable.has(champ.id);
    chip.innerHTML = `<img src="${champ.icon}" alt="${champ.name}" /><span>★ ${champ.name}</span>`;
    chip.addEventListener('click', () => handleChampionTap(champ));
    el.favChampsBar.appendChild(chip);
  });

  // Unread chat badge
  const msgs = state.champSelectChat || [];
  const unread = Math.max(0, msgs.length - appState.lastSeenChatCount);
  el.chatBadge.textContent = String(unread);
  el.chatBadge.classList.toggle('hidden', unread === 0 || !el.chatModal.classList.contains('hidden'));

  el.lockInBtn.className = 'hex-btn';
  if (activeAction) {
    if (activeAction.type === 'ban') {
      el.lockInBtn.classList.add('hex-btn-ban');
      el.lockInLabel.textContent = 'BAN CHAMPION';
      el.selectedActionHint.textContent = 'Tap a champion, then confirm ban';
    } else {
      el.lockInBtn.classList.add('hex-btn-cyan');
      el.lockInLabel.textContent = 'LOCK IN';
      el.selectedActionHint.textContent = 'Tap a champion, then lock in';
    }
    el.lockInBtn.disabled = !selectedChamp;
  } else {
    el.lockInBtn.classList.add('hex-btn-cyan');
    el.lockInLabel.textContent = 'LOCKED';
    el.selectedActionHint.textContent = timer.phase === 'FINALIZATION' ? 'Adjust summoner spells' : 'Waiting for your turn...';
    el.lockInBtn.disabled = true;
  }
}

function render(state) {
  appState.lcu = state;
  const phase = state.gameflowPhase || 'None';

  if (phase === 'ReadyCheck' && appState.lastPhase !== 'ReadyCheck') {
    playMatchFoundChime();
  }
  appState.lastPhase = phase;

  renderHeader(state);

  const inChampSelect = phase === 'ChampSelect' && state.champSelect;
  const inGame = phase === 'InProgress' && Boolean(state.liveGame?.match);
  el.idleView.classList.toggle('active', !inChampSelect && !inGame);
  el.champSelectView.classList.toggle('active', Boolean(inChampSelect));
  el.inGameView.classList.toggle('active', inGame);

  if (inChampSelect) {
    renderChampSelect(state);
  } else if (inGame) {
    renderInGame(state);
  } else {
    renderIdleView(state);
  }

  renderReadyCheck(state);

  if (!el.runesModal.classList.contains('hidden')) {
    renderRunesModal();
  }
  if (!el.draftCoachModal.classList.contains('hidden')) {
    renderDraftCoachModal();
  }
  if (!el.chatModal.classList.contains('hidden')) {
    renderChatModal();
  }
}

async function handleChampionTap(champ) {
  appState.selectedChampionId = champ.id;
  const session = appState.lcu?.champSelect;
  const activeAction = getActiveAction(session);

  if (activeAction) {
    try {
      await apiPost('/api/champ-select/action', {
        actionId: activeAction.id,
        championId: champ.id,
        completed: false
      });
    } catch (err) {
      showToast(err.message);
    }
  } else if (appState.lcu) {
    render(appState.lcu);
  }
}

async function handleLockIn() {
  const session = appState.lcu?.champSelect;
  const activeAction = getActiveAction(session);
  const champId = appState.selectedChampionId || activeAction?.championId;
  if (!activeAction || !champId) return;

  try {
    await apiPost('/api/champ-select/action', {
      actionId: activeAction.id,
      championId: champId,
      completed: true
    });
    appState.selectedChampionId = null;
  } catch (err) {
    showToast(err.message);
  }
}

function renderSpellsModal() {
  const session = appState.lcu?.champSelect;
  const me = session?.myTeam?.find((p) => p.cellId === session.localPlayerCellId);
  const currentId = appState.activeSpellSlot === 1 ? me?.spell1Id : me?.spell2Id;

  el.slot1Btn.classList.toggle('active', appState.activeSpellSlot === 1);
  el.slot2Btn.classList.toggle('active', appState.activeSpellSlot === 2);

  el.spellsGrid.innerHTML = '';
  appState.staticData.summonerSpells.forEach((spell) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `spell-choice${spell.id === currentId ? ' active' : ''}`;

    const img = document.createElement('img');
    img.src = spell.icon;
    img.alt = spell.name;

    const label = document.createElement('span');
    label.textContent = spell.name;

    btn.appendChild(img);
    btn.appendChild(label);

    btn.addEventListener('click', async () => {
      if (!me) return;
      let spell1Id = me.spell1Id || 4;
      let spell2Id = me.spell2Id || 7;
      if (appState.activeSpellSlot === 1) {
        if (spell2Id === spell.id) spell2Id = spell1Id;
        spell1Id = spell.id;
      } else {
        if (spell1Id === spell.id) spell1Id = spell2Id;
        spell2Id = spell.id;
      }
      try {
        await apiPost('/api/champ-select/spells', { spell1Id, spell2Id });
        el.spellsModal.classList.add('hidden');
      } catch (err) {
        showToast(err.message);
      }
    });

    el.spellsGrid.appendChild(btn);
  });
}

function connectWebSocket() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const tokenQuery = appState.token ? `?token=${encodeURIComponent(appState.token)}` : '';
  const ws = new WebSocket(`${proto}//${location.host}/ws${tokenQuery}`);

  ws.addEventListener('message', (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === 'state' && msg.data) {
        render(msg.data);
      }
    } catch {
      // ignore malformed messages
    }
  });

  ws.addEventListener('close', () => {
    setTimeout(connectWebSocket, 2000);
  });
}

async function toggleDemo() {
  try {
    if (appState.lcu?.mode === 'demo') {
      await apiPost('/api/demo/stop');
      showToast('Demo Mode stopped');
    } else {
      await apiPost('/api/demo/start', { phase: 'Matchmaking' });
      showToast('Demo Mode: Waiting for Queue');
    }
  } catch (err) {
    showToast(err.message);
  }
}

async function requestWakeLock() {
  if (!('wakeLock' in navigator)) {
    el.wakeLockToggle.checked = false;
    appState.wakeLockEnabled = false;
    showToast('Keep Screen Awake is not supported on this browser');
    return;
  }
  try {
    appState.wakeLockSentinel = await navigator.wakeLock.request('screen');
    appState.wakeLockSentinel.addEventListener('release', () => {
      appState.wakeLockSentinel = null;
    });
  } catch {
    el.wakeLockToggle.checked = false;
    appState.wakeLockEnabled = false;
    showToast('Could not acquire screen wake lock');
  }
}

async function releaseWakeLock() {
  if (appState.wakeLockSentinel) {
    await appState.wakeLockSentinel.release().catch(() => {});
    appState.wakeLockSentinel = null;
  }
}

function bindEvents() {
  el.soundToggleBtn.addEventListener('click', () => {
    appState.soundEnabled = !appState.soundEnabled;
    el.soundIcon.textContent = appState.soundEnabled ? '🔔' : '🔕';
    showToast(appState.soundEnabled ? 'Sound & vibration ON' : 'Sound & vibration OFF');
  });

  el.qrBtn.addEventListener('click', () => el.qrModal.classList.remove('hidden'));
  el.openQrInlineBtn.addEventListener('click', () => el.qrModal.classList.remove('hidden'));
  el.demoBtn.addEventListener('click', toggleDemo);
  el.startDemoBtn.addEventListener('click', toggleDemo);

  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    el.quitBtn.classList.remove('hidden');
    el.quitBtn.addEventListener('click', async () => {
      try {
        await apiPost('/api/shutdown');
        showToast('Hextech Remote stopped');
        setTimeout(() => window.close(), 350);
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  el.findMatchBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/queue/start');
    } catch (err) {
      showToast(err.message);
    }
  });

  el.cancelQueueBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/queue/cancel');
    } catch (err) {
      showToast(err.message);
    }
  });

  el.simMatchPopBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/demo/phase', { phase: 'ReadyCheck' });
    } catch (err) {
      showToast(err.message);
    }
  });

  el.simPenaltyBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/demo/phase', { phase: 'LowPriority' });
    } catch (err) {
      showToast(err.message);
    }
  });

  el.simMemberBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/demo/phase', { phase: 'LobbyMember' });
    } catch (err) {
      showToast(err.message);
    }
  });

  el.playAgainBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/game/play-again');
      showToast('Returning to lobby...');
    } catch (err) {
      showToast(err.message);
    }
  });

  el.afkBackupToggle.addEventListener('change', async (e) => {
    try {
      const enabled = e.target.checked;
      await apiPost('/api/settings/afk-backup', { enabled });
      showToast(enabled ? 'AFK Backup enabled (locks at 4s)' : 'AFK Backup disabled');
    } catch (err) {
      e.target.checked = !e.target.checked;
      showToast(err.message);
    }
  });

  el.afkConfigBtn.addEventListener('click', () => {
    const afk = appState.lcu?.afkBackup || { bans: [238, 157], picks: [222, 51] };
    el.afkBan1.value = String(afk.bans?.[0] || 238);
    el.afkBan2.value = String(afk.bans?.[1] || 157);
    el.afkPick1.value = String(afk.picks?.[0] || 222);
    el.afkPick2.value = String(afk.picks?.[1] || 51);
    el.afkModal.classList.remove('hidden');
  });

  el.saveAfkBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/settings/afk-backup', {
        bans: [Number(el.afkBan1.value), Number(el.afkBan2.value)],
        picks: [Number(el.afkPick1.value), Number(el.afkPick2.value)]
      });
      el.afkModal.classList.add('hidden');
      showToast('AFK Backup priority saved');
    } catch (err) {
      showToast(err.message);
    }
  });

  el.simInGameBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/demo/phase', { phase: 'InProgress' });
    } catch (err) {
      showToast(err.message);
    }
  });

  el.igRefreshBtn.addEventListener('click', async () => {
    try {
      const res = await apiPost('/api/live-game/refresh');
      if (appState.lcu && res.liveGame) {
        appState.lcu.liveGame = res.liveGame;
        renderInGame(appState.lcu);
        showToast('Live match synced');
      }
    } catch (err) {
      showToast(err.message);
    }
  });

  const setIgTab = (tab) => {
    appState.igTab = tab;
    if (appState.lcu) renderInGame(appState.lcu);
  };
  el.igTabMatchup.addEventListener('click', () => setIgTab('matchup'));
  el.igTabScouting.addEventListener('click', () => setIgTab('scouting'));
  el.igTabScoreboard.addEventListener('click', () => setIgTab('scoreboard'));

  el.scoutEnemyBtn.addEventListener('click', () => {
    appState.scoutSide = 'enemy';
    if (appState.lcu) renderInGame(appState.lcu);
  });
  el.scoutAllyBtn.addEventListener('click', () => {
    appState.scoutSide = 'ally';
    if (appState.lcu) renderInGame(appState.lcu);
  });

  el.autoAcceptToggle.addEventListener('change', async (e) => {
    try {
      const enabled = e.target.checked;
      await apiPost('/api/settings/auto-accept', { enabled });
      showToast(enabled ? 'Auto-Accept enabled on PC server' : 'Auto-Accept disabled');
    } catch (err) {
      e.target.checked = !e.target.checked;
      showToast(err.message);
    }
  });

  el.wakeLockToggle.addEventListener('change', async (e) => {
    appState.wakeLockEnabled = e.target.checked;
    if (appState.wakeLockEnabled) {
      await requestWakeLock();
      if (appState.wakeLockEnabled) showToast('Screen will stay awake');
    } else {
      await releaseWakeLock();
      showToast('Screen sleep restored');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && appState.wakeLockEnabled && !appState.wakeLockSentinel) {
      requestWakeLock();
    }
  });

  setInterval(() => {
    const lp = appState.lcu?.matchmakingSearch?.lowPriorityData;
    if (appState.lcu?.gameflowPhase === 'Matchmaking' && !(lp && lp.penaltyTimeRemaining > 0) && appState.queueTickBaseMs > 0) {
      const elapsed = Math.floor((Date.now() - appState.queueTickBaseMs) / 1000);
      el.queueTimerDisplay.textContent = formatMMSS(appState.queueBaseSeconds + elapsed);
    }
  }, 1000);

  document.querySelectorAll('[data-close-modal]').forEach((node) => {
    node.addEventListener('click', () => {
      const id = node.getAttribute('data-close-modal');
      document.getElementById(id)?.classList.add('hidden');
    });
  });

  el.acceptQueueBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/ready-check/accept');
    } catch (err) {
      showToast(err.message);
    }
  });

  el.declineQueueBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/ready-check/decline');
    } catch (err) {
      showToast(err.message);
    }
  });

  el.tabAllyBtn.addEventListener('click', () => {
    appState.rosterTab = 'ally';
    el.tabAllyBtn.classList.add('active');
    el.tabEnemyBtn.classList.remove('active');
    if (appState.lcu) render(appState.lcu);
  });

  el.tabEnemyBtn.addEventListener('click', () => {
    appState.rosterTab = 'enemy';
    el.tabEnemyBtn.classList.add('active');
    el.tabAllyBtn.classList.remove('active');
    if (appState.lcu) render(appState.lcu);
  });

  el.champSearch.addEventListener('input', (e) => {
    appState.searchQuery = e.target.value;
    if (appState.lcu) render(appState.lcu);
  });

  el.roleFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.role-pill');
    if (!btn) return;
    appState.selectedRole = btn.dataset.role;
    el.roleFilters.querySelectorAll('.role-pill').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    if (appState.lcu) render(appState.lcu);
  });

  el.lockInBtn.addEventListener('click', handleLockIn);

  el.draftCoachBar.addEventListener('click', () => {
    renderDraftCoachModal();
    el.draftCoachModal.classList.remove('hidden');
  });

  el.applyCoachRunesBtn.addEventListener('click', async () => {
    const rec = appState.lcu?.draftCoach?.recommendedRunes;
    const pages = appState.lcu?.runePages || [];
    const targetId = appState.lcu?.currentRunePageId || pages[0]?.id;
    if (!rec || !targetId) {
      showToast('No rune page available yet');
      return;
    }
    try {
      await apiPost('/api/champ-select/runes/update', {
        pageId: targetId,
        page: {
          name: rec.name,
          primaryStyleId: rec.primaryStyleId,
          subStyleId: rec.subStyleId,
          selectedPerkIds: rec.selectedPerkIds,
          current: true
        }
      });
      showToast(`Applied ${rec.name}`);
      el.draftCoachModal.classList.add('hidden');
    } catch (err) {
      showToast(err.message);
    }
  });

  el.favToggleBtn.addEventListener('click', () => {
    const session = appState.lcu?.champSelect;
    const activeAction = getActiveAction(session);
    const selectedId = appState.selectedChampionId || activeAction?.championId || 0;
    if (!selectedId) return;
    if (appState.favorites.has(selectedId)) {
      appState.favorites.delete(selectedId);
    } else {
      appState.favorites.add(selectedId);
    }
    localStorage.setItem('hextech_fav_champs', JSON.stringify([...appState.favorites]));
    if (appState.lcu) render(appState.lcu);
  });

  const sendChatText = async (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    try {
      await apiPost('/api/champ-select/chat', { body: clean });
      el.chatInput.value = '';
    } catch (err) {
      showToast(err.message);
    }
  };

  el.chatBtn.addEventListener('click', () => {
    renderChatModal();
    el.chatModal.classList.remove('hidden');
    el.chatBadge.classList.add('hidden');
  });

  el.chatQuickReplies.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chat]');
    if (btn) sendChatText(btn.getAttribute('data-chat'));
  });

  el.chatSendBtn.addEventListener('click', () => sendChatText(el.chatInput.value));
  el.chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChatText(el.chatInput.value);
  });

  const respondSwap = async (accept) => {
    if (!appState.pendingSwap) return;
    try {
      await apiPost('/api/champ-select/swap', { ...appState.pendingSwap, accept });
      appState.pendingSwap = null;
      el.csSwapBanner.classList.add('hidden');
      showToast(accept ? 'Swap accepted' : 'Swap declined');
    } catch (err) {
      showToast(err.message);
    }
  };
  el.swapAcceptBtn.addEventListener('click', () => respondSwap(true));
  el.swapDeclineBtn.addEventListener('click', () => respondSwap(false));

  el.skinsBtn.addEventListener('click', async () => {
    renderSkinsModal();
    el.skinsModal.classList.remove('hidden');
    try {
      const res = await apiPost('/api/champ-select/skins/refresh');
      if (appState.lcu && Array.isArray(res.ownedSkins)) {
        appState.lcu.ownedSkins = res.ownedSkins;
        renderSkinsModal();
      }
    } catch {
      // keep existing skins
    }
  });

  el.spellsBtn.addEventListener('click', () => {
    renderSpellsModal();
    el.spellsModal.classList.remove('hidden');
  });

  el.runesBtn.addEventListener('click', async () => {
    appState.draftRunePage = null;
    renderRunesModal();
    el.runesModal.classList.remove('hidden');
    try {
      const refreshed = await apiPost('/api/champ-select/runes/refresh');
      if (appState.lcu && Array.isArray(refreshed.runePages)) {
        appState.lcu.runePages = refreshed.runePages;
        appState.lcu.currentRunePageId = refreshed.currentRunePageId;
        renderRunesModal();
      }
    } catch {
      // keep existing state if refresh fails
    }
  });

  el.saveRunesBtn.addEventListener('click', async () => {
    const draft = appState.draftRunePage;
    if (!draft) return;
    try {
      await apiPost('/api/champ-select/runes/update', {
        pageId: draft.id,
        page: {
          name: draft.name,
          primaryStyleId: draft.primaryStyleId,
          subStyleId: draft.subStyleId,
          selectedPerkIds: draft.selectedPerkIds,
          current: true
        }
      });
      showToast('Rune page updated');
      el.runesModal.classList.add('hidden');
    } catch (err) {
      showToast(err.message);
    }
  });

  el.slot1Btn.addEventListener('click', () => {
    appState.activeSpellSlot = 1;
    renderSpellsModal();
  });

  el.slot2Btn.addEventListener('click', () => {
    appState.activeSpellSlot = 2;
    renderSpellsModal();
  });
}

function renderRunesModal() {
  const pages = appState.lcu?.runePages || [];
  const currentId = appState.lcu?.currentRunePageId;
  const activePage = pages.find((p) => p.id === currentId) || pages[0];

  el.runePagesList.innerHTML = '';
  if (pages.length === 0) {
    el.runeEditor.classList.add('hidden');
    const empty = document.createElement('div');
    empty.className = 'rune-empty';
    empty.innerHTML = '<span>No rune pages loaded from League Client yet.</span>';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'hex-btn hex-btn-secondary';
    retry.innerHTML = '<span>REFRESH RUNES</span>';
    retry.addEventListener('click', async () => {
      try {
        const refreshed = await apiPost('/api/champ-select/runes/refresh');
        if (appState.lcu && Array.isArray(refreshed.runePages)) {
          appState.lcu.runePages = refreshed.runePages;
          appState.lcu.currentRunePageId = refreshed.currentRunePageId;
          renderRunesModal();
        }
      } catch (err) {
        showToast(err.message);
      }
    });
    empty.appendChild(retry);
    el.runePagesList.appendChild(empty);
    return;
  }

  pages.forEach((page) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `rune-page-row${page.id === currentId ? ' active' : ''}`;

    const pTree = appState.runeTreeById.get(page.primaryStyleId);
    const sTree = appState.runeTreeById.get(page.subStyleId);
    const keystone = appState.runeById.get(page.selectedPerkIds?.[0]);

    const left = document.createElement('div');
    left.className = 'rune-page-left';

    const icons = document.createElement('div');
    icons.className = 'rune-page-icons';
    [keystone || pTree, sTree].forEach((item) => {
      if (item?.icon) {
        const img = document.createElement('img');
        img.src = item.icon;
        img.alt = item.name || '';
        icons.appendChild(img);
      }
    });

    const name = document.createElement('span');
    name.className = 'rune-page-name';
    name.textContent = page.name;

    left.appendChild(icons);
    left.appendChild(name);

    const tag = document.createElement('span');
    tag.className = 'rune-page-tag';
    tag.textContent = page.isEditable ? 'CUSTOM' : 'PRESET';

    row.appendChild(left);
    row.appendChild(tag);
    row.addEventListener('click', async () => {
      try {
        await apiPost('/api/champ-select/runes/select', { pageId: page.id });
        if (appState.lcu) {
          appState.lcu.currentRunePageId = page.id;
          if (appState.lcu.gameflowPhase === 'ChampSelect' && appState.lcu.champSelect) {
            renderChampSelect(appState.lcu);
          }
        }
        appState.draftRunePage = null;
        renderRunesModal();
        showToast(`Equipped: ${page.name}`);
      } catch (err) {
        showToast(err.message);
      }
    });

    el.runePagesList.appendChild(row);
  });

  if (!activePage) {
    el.runeEditor.classList.add('hidden');
    return;
  }

  el.runeEditorTitle.textContent = activePage.isEditable
    ? 'EDIT ACTIVE PAGE'
    : 'CUSTOMIZE PRESET (SAVES TO CUSTOM SLOT)';
  el.runeEditor.classList.remove('hidden');
  if (!appState.draftRunePage || appState.draftRunePage.id !== activePage.id) {
    appState.draftRunePage = structuredClone(activePage);
  }
  const draft = appState.draftRunePage;
  const trees = appState.staticData.runeTrees || [];

  const renderTreeChips = (container, list, selectedId, onPick) => {
    container.innerHTML = '';
    list.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `rune-chip${item.id === selectedId ? ' active' : ''}`;
      if (item.icon) {
        const img = document.createElement('img');
        img.src = item.icon;
        img.alt = item.name;
        btn.appendChild(img);
      }
      const span = document.createElement('span');
      span.textContent = item.name;
      btn.appendChild(span);
      btn.addEventListener('click', () => onPick(item));
      container.appendChild(btn);
    });
  };

  const fillPrimaryPerks = (tree) => {
    const perks = Array.isArray(draft.selectedPerkIds) ? [...draft.selectedPerkIds] : [];
    for (let i = 0; i < 4; i += 1) {
      const id = tree.slots?.[i]?.[0]?.id;
      if (id) perks[i] = id;
    }
    if (!perks[6]) perks[6] = 5008;
    if (!perks[7]) perks[7] = 5008;
    if (!perks[8]) perks[8] = 5001;
    draft.selectedPerkIds = perks;
  };

  const fillSecondaryPerks = (tree) => {
    const perks = Array.isArray(draft.selectedPerkIds) ? [...draft.selectedPerkIds] : [];
    if (tree.slots?.[1]?.[0]?.id) perks[4] = tree.slots[1][0].id;
    if (tree.slots?.[2]?.[0]?.id) perks[5] = tree.slots[2][0].id;
    draft.selectedPerkIds = perks;
  };

  renderTreeChips(el.primaryTreePills, trees, draft.primaryStyleId, (tree) => {
    draft.primaryStyleId = tree.id;
    fillPrimaryPerks(tree);
    if (draft.subStyleId === tree.id) {
      const other = trees.find((t) => t.id !== tree.id);
      if (other) {
        draft.subStyleId = other.id;
        fillSecondaryPerks(other);
      }
    }
    renderRunesModal();
  });

  const primaryTree = appState.runeTreeById.get(draft.primaryStyleId) || trees[0];
  const secondaryChoices = trees.filter((t) => t.id !== draft.primaryStyleId);
  const secondaryTree = appState.runeTreeById.get(draft.subStyleId) || secondaryChoices[0];

  const renderRuneRow = (container, runes, selectedIds, isKeystone, onSelect) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'rune-row';

    const orbs = document.createElement('div');
    orbs.className = 'rune-row-orbs';

    let activeName = '';
    runes.forEach((rune) => {
      const isSelected = selectedIds.includes(rune.id);
      if (isSelected) activeName = rune.name;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = rune.name;
      btn.className = `rune-orb${isKeystone ? ' is-keystone' : ''}${isSelected ? ' active' : ''}`;
      if (rune.icon) {
        const img = document.createElement('img');
        img.src = rune.icon;
        img.alt = rune.name;
        btn.appendChild(img);
      }
      btn.addEventListener('click', () => onSelect(rune));
      orbs.appendChild(btn);
    });

    const label = document.createElement('span');
    label.className = 'rune-row-selected';
    label.textContent = activeName;

    rowEl.appendChild(orbs);
    rowEl.appendChild(label);
    container.appendChild(rowEl);
  };

  // All 4 Primary rows (Keystone + 3 minor slots)
  el.primaryRuneRows.innerHTML = '';
  (primaryTree?.slots || []).slice(0, 4).forEach((slot, idx) => {
    renderRuneRow(
      el.primaryRuneRows,
      slot,
      [draft.selectedPerkIds?.[idx]],
      idx === 0,
      (rune) => {
        draft.selectedPerkIds[idx] = rune.id;
        renderRunesModal();
      }
    );
  });

  renderTreeChips(el.secondaryTreePills, secondaryChoices, draft.subStyleId, (tree) => {
    draft.subStyleId = tree.id;
    fillSecondaryPerks(tree);
    renderRunesModal();
  });

  // Secondary minor rows (slots 1..3), enforcing 2 runes from different rows
  el.secondaryRuneRows.innerHTML = '';
  const secSlots = (secondaryTree?.slots || []).slice(1, 4);
  const secRowOf = (perkId) => secSlots.findIndex((s) => s.some((r) => r.id === perkId));

  secSlots.forEach((slot, rowIdx) => {
    renderRuneRow(
      el.secondaryRuneRows,
      slot,
      [draft.selectedPerkIds?.[4], draft.selectedPerkIds?.[5]],
      false,
      (rune) => {
        const p4 = draft.selectedPerkIds[4];
        const p5 = draft.selectedPerkIds[5];
        const r4 = secRowOf(p4);
        const r5 = secRowOf(p5);
        if (r4 === rowIdx) {
          draft.selectedPerkIds[4] = rune.id;
        } else if (r5 === rowIdx) {
          draft.selectedPerkIds[5] = rune.id;
        } else {
          draft.selectedPerkIds[4] = p5;
          draft.selectedPerkIds[5] = rune.id;
        }
        renderRunesModal();
      }
    );
  });

  // 3 Stat Shard rows (indices 6, 7, 8)
  el.statShardRows.innerHTML = '';
  STAT_SHARD_ROWS.forEach((shards, rowIdx) => {
    const perkIdx = 6 + rowIdx;
    const rowEl = document.createElement('div');
    rowEl.className = 'shard-row';
    shards.forEach((shard) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shard-chip${draft.selectedPerkIds?.[perkIdx] === shard.id ? ' active' : ''}`;
      btn.textContent = shard.label;
      btn.addEventListener('click', () => {
        draft.selectedPerkIds[perkIdx] = shard.id;
        renderRunesModal();
      });
      rowEl.appendChild(btn);
    });
    el.statShardRows.appendChild(rowEl);
  });
}

function renderSkinsModal() {
  const session = appState.lcu?.champSelect;
  const me = session?.myTeam?.find((p) => p.cellId === session.localPlayerCellId);
  const currentSkinId = me?.selectedSkinId || 0;
  const champId = me?.championId || me?.championPickIntent || 0;
  const champ = appState.champById.get(champId);
  const skins = appState.lcu?.ownedSkins || [];

  el.skinsGrid.innerHTML = '';
  if (skins.length === 0) {
    el.skinsGrid.innerHTML = '<div class="rune-empty"><span>Lock in a champion to browse owned skins.</span></div>';
    return;
  }

  skins.forEach((skin) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `skin-card${skin.id === currentSkinId ? ' active' : ''}`;

    const img = document.createElement('img');
    const champKey = champ?.key || appState.champById.get(skin.champId)?.key || 'Jinx';
    img.src = `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champKey}_${skin.skinNum}.jpg`;
    img.alt = skin.name;

    const name = document.createElement('span');
    name.className = 'skin-card-name';
    name.textContent = skin.name;

    card.appendChild(img);
    card.appendChild(name);
    card.addEventListener('click', async () => {
      try {
        await apiPost('/api/champ-select/skins/select', { skinId: skin.id });
        if (me) me.selectedSkinId = skin.id;
        el.skinsModal.classList.add('hidden');
        showToast(`Skin: ${skin.name}`);
      } catch (err) {
        showToast(err.message);
      }
    });
    el.skinsGrid.appendChild(card);
  });
}

function renderCompComparison(container, allyComp, enemyComp, winCondition) {
  if (!container || !allyComp || !enemyComp) return;
  container.innerHTML = '';

  const grid = document.createElement('div');
  grid.className = 'dc-comp-grid';

  const makeBox = (title, comp, isEnemy) => {
    const box = document.createElement('div');
    box.className = `dc-comp-box${isEnemy ? ' enemy' : ''}`;
    box.innerHTML = `
      <span class="dc-comp-label">${title}</span>
      <span class="dc-comp-arch">${comp.archetype}</span>
      <span class="dc-comp-split">${comp.adCount} AD • ${comp.apCount} AP • ${comp.tankCount} Tank</span>
      <div class="dc-bar-row"><span>EARLY</span><div class="dc-bar-track"><div class="dc-bar-fill" style="width:${comp.powerCurve?.early || 50}%"></div></div></div>
      <div class="dc-bar-row"><span>MID</span><div class="dc-bar-track"><div class="dc-bar-fill" style="width:${comp.powerCurve?.mid || 50}%"></div></div></div>
      <div class="dc-bar-row"><span>LATE</span><div class="dc-bar-track"><div class="dc-bar-fill" style="width:${comp.powerCurve?.late || 50}%"></div></div></div>
    `;
    return box;
  };

  grid.appendChild(makeBox('YOUR DRAFT', allyComp, false));
  grid.appendChild(makeBox('ENEMY DRAFT', enemyComp, true));
  container.appendChild(grid);

  if (winCondition) {
    const wc = document.createElement('div');
    wc.className = 'dc-win-cond';
    wc.textContent = winCondition;
    container.appendChild(wc);
  }
}

function renderDraftCoachModal() {
  const coach = appState.lcu?.draftCoach;
  if (!coach) return;

  renderCompComparison(el.dcCompCompare, coach.allyComp, coach.enemyComp, null);
  el.dcWinCondition.textContent = coach.winCondition || '';

  if (coach.laneMatchup) {
    el.dcLaneSection.classList.remove('hidden');
    el.dcLaneMatchup.innerHTML = `
      <div class="dc-lane-top">
        <span class="dc-lane-title">${coach.laneMatchup.summary}</span>
        <span class="dc-lane-style">${coach.laneMatchup.style}</span>
      </div>
      <ul class="lane-tips">${(coach.laneMatchup.tips || []).map((t) => `<li>${t}</li>`).join('')}</ul>
      <div class="dc-lane-hint">${coach.laneMatchup.spellRuneHint || ''}</div>
    `;
  } else {
    el.dcLaneSection.classList.add('hidden');
  }

  const picks = coach.suggestedPicks || [];
  el.dcPicksSection.classList.toggle('hidden', picks.length === 0);
  el.dcPicksTitle.textContent = `RECOMMENDED PICKS (${coach.role || 'FLEX'})`;
  el.dcSuggestedPicks.innerHTML = '';

  picks.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dc-pick-card';
    btn.innerHTML = `
      <img src="${p.icon}" alt="${p.name}" />
      <div class="dc-pick-meta">
        <div class="build-top">
          <span class="build-name">${p.name}</span>
          <span class="priority-badge priority-LOW">${p.badge}</span>
        </div>
        <span class="build-reason">${p.reason}</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      const champ = appState.champById.get(p.id);
      el.draftCoachModal.classList.add('hidden');
      if (champ) handleChampionTap(champ);
    });
    el.dcSuggestedPicks.appendChild(btn);
  });

  const rec = coach.recommendedRunes;
  el.dcRuneRecSection.classList.toggle('hidden', !rec);
  if (rec) {
    el.dcRuneSummary.textContent = `${rec.name}: ${rec.summary}`;
  }
}

function renderChatModal() {
  const msgs = appState.lcu?.champSelectChat || [];
  appState.lastSeenChatCount = msgs.length;
  el.chatBadge.classList.add('hidden');
  el.chatMessages.innerHTML = '';

  if (msgs.length === 0) {
    el.chatMessages.innerHTML = '<div class="rune-empty"><span>No team chat messages yet.</span></div>';
    return;
  }

  msgs.forEach((m) => {
    const row = document.createElement('div');
    row.className = `chat-bubble${m.isMe ? ' is-me' : ''}`;
    const author = document.createElement('span');
    author.className = 'chat-author';
    author.textContent = `${m.fromName}:`;
    const body = document.createElement('span');
    body.textContent = m.body;
    row.appendChild(author);
    row.appendChild(body);
    el.chatMessages.appendChild(row);
  });
  el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
}

function getChampIcon(player) {
  const version = appState.staticData.version || '14.23.1';
  const byId = player.championId ? appState.champById.get(player.championId) : null;
  if (byId?.icon) return byId.icon;
  const key = (player.championKey || player.championName || '').replace(/[^a-zA-Z0-9]/g, '');
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${key}.png`;
}

function getItemIcon(itemId) {
  const version = appState.staticData.version || '14.23.1';
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/item/${itemId}.png`;
}

function renderInGame(state) {
  const live = state.liveGame;
  const match = live?.match;
  if (!match) return;

  const me = match.myTeam?.find((p) => p.isLocal) || match.myTeam?.[0];
  if (me) {
    el.igMyChampImg.src = getChampIcon(me);
    const s = me.scores || {};
    el.igMyStats.textContent = `${s.kills || 0}/${s.deaths || 0}/${s.assists || 0} • ${s.creepScore || 0} CS • Lv ${me.level || 1}`;
  }
  el.igModeLabel.textContent = match.gameMode === 'ARAM' ? 'ARAM • HOWLING ABYSS' : "CLASSIC • SUMMONER'S RIFT";
  el.igClock.textContent = formatMMSS(match.gameTime || 0);

  el.igTabMatchup.classList.toggle('active', appState.igTab === 'matchup');
  el.igTabScouting.classList.toggle('active', appState.igTab === 'scouting');
  el.igTabScoreboard.classList.toggle('active', appState.igTab === 'scoreboard');
  el.igPanelMatchup.classList.toggle('active', appState.igTab === 'matchup');
  el.igPanelScouting.classList.toggle('active', appState.igTab === 'scouting');
  el.igPanelScoreboard.classList.toggle('active', appState.igTab === 'scoreboard');

  const analysis = live.analysis;
  if (analysis) {
    const lane = analysis.laneMatchup;
    const opp = lane?.enemy;
    el.igLaneCard.innerHTML = '';

    const vsRow = document.createElement('div');
    vsRow.className = 'lane-vs-row';

    const allySide = document.createElement('div');
    allySide.className = 'lane-side';
    if (me) {
      const img = document.createElement('img');
      img.src = getChampIcon(me);
      img.alt = lane.ally.name;
      allySide.appendChild(img);
    }
    const allyName = document.createElement('span');
    allyName.className = 'lane-champ-name';
    allyName.textContent = lane.ally.name;
    allySide.appendChild(allyName);
    vsRow.appendChild(allySide);

    const vsBadge = document.createElement('span');
    vsBadge.className = 'lane-vs-badge';
    vsBadge.textContent = opp ? 'VS' : lane.ally.position;
    vsRow.appendChild(vsBadge);

    if (opp) {
      const enemyPlayer = match.enemyTeam?.find((p) => p.championKey === opp.key || p.championName === opp.name);
      const enemySide = document.createElement('div');
      enemySide.className = 'lane-side enemy';
      const eName = document.createElement('span');
      eName.className = 'lane-champ-name';
      eName.textContent = opp.name;
      enemySide.appendChild(eName);
      if (enemyPlayer) {
        const img = document.createElement('img');
        img.src = getChampIcon(enemyPlayer);
        img.alt = opp.name;
        enemySide.appendChild(img);
      }
      vsRow.appendChild(enemySide);
    }
    el.igLaneCard.appendChild(vsRow);

    if (Array.isArray(lane.tips) && lane.tips.length > 0) {
      const ul = document.createElement('ul');
      ul.className = 'lane-tips';
      lane.tips.forEach((tip) => {
        const li = document.createElement('li');
        li.textContent = tip;
        ul.appendChild(li);
      });
      el.igLaneCard.appendChild(ul);
    }

    if (analysis.compComparison) {
      el.igCompCard.classList.remove('hidden');
      renderCompComparison(
        el.igCompCard,
        analysis.compComparison.allyComp,
        analysis.compComparison.enemyComp,
        analysis.compComparison.winCondition
      );
    } else {
      el.igCompCard.classList.add('hidden');
    }

    const th = analysis.teamThreats || {};
    const threats = [
      { label: `${th.adCount || 0} AD`, alert: (th.adCount || 0) >= 3 },
      { label: `${th.apCount || 0} AP`, alert: (th.apCount || 0) >= 2 },
      { label: `${th.tankCount || 0} Tanks`, alert: (th.tankCount || 0) >= 2 },
      { label: `${th.healerCount || 0} Healers`, alert: (th.healerCount || 0) >= 2 },
      { label: `${th.ccCount || 0} Heavy CC`, alert: (th.ccCount || 0) >= 3 }
    ];
    (th.fedEnemies || []).forEach((f) => {
      threats.push({ label: `FED: ${f.championName} (${f.kills}/${f.deaths})`, alert: true });
    });

    el.igThreatPills.innerHTML = '';
    threats.forEach((t) => {
      const pill = document.createElement('span');
      pill.className = `threat-pill${t.alert ? ' is-alert' : ''}`;
      pill.textContent = t.label;
      el.igThreatPills.appendChild(pill);
    });

    el.igBuildList.innerHTML = '';
    (analysis.buildAdvice || []).forEach((b) => {
      const card = document.createElement('div');
      card.className = 'build-card';
      const img = document.createElement('img');
      img.src = getItemIcon(b.itemId);
      img.alt = b.name;
      const meta = document.createElement('div');
      meta.className = 'build-meta';
      const top = document.createElement('div');
      top.className = 'build-top';
      const name = document.createElement('span');
      name.className = 'build-name';
      name.textContent = b.name;
      const badge = document.createElement('span');
      badge.className = `priority-badge priority-${b.priority}`;
      badge.textContent = b.priority;
      top.appendChild(name);
      top.appendChild(badge);
      const reason = document.createElement('span');
      reason.className = 'build-reason';
      reason.textContent = b.reason;
      meta.appendChild(top);
      meta.appendChild(reason);
      card.appendChild(img);
      card.appendChild(meta);
      el.igBuildList.appendChild(card);
    });

    el.igRuneAdviceList.innerHTML = '';
    (analysis.runeAdvice || []).forEach((r) => {
      const card = document.createElement('div');
      card.className = 'advice-card';
      const title = document.createElement('span');
      title.className = 'advice-title';
      title.textContent = r.title;
      const detail = document.createElement('span');
      detail.className = 'advice-detail';
      detail.textContent = r.detail;
      card.appendChild(title);
      card.appendChild(detail);
      el.igRuneAdviceList.appendChild(card);
    });
  }

  el.scoutEnemyBtn.classList.toggle('active', appState.scoutSide === 'enemy');
  el.scoutAllyBtn.classList.toggle('active', appState.scoutSide === 'ally');
  const scoutPlayers = appState.scoutSide === 'enemy' ? match.enemyTeam || [] : match.myTeam || [];
  const scouting = live.scouting || {};

  el.igScoutList.innerHTML = '';
  scoutPlayers.forEach((p) => {
    const info = scouting[p.riotId] || { rank: 'Loading stats...', strengths: [], weaknesses: [] };
    const card = document.createElement('div');
    card.className = 'scout-card';

    const header = document.createElement('div');
    header.className = 'scout-header';
    const img = document.createElement('img');
    img.src = getChampIcon(p);
    img.alt = p.championName;
    const idWrap = document.createElement('div');
    idWrap.className = 'scout-identity';
    const name = document.createElement('span');
    name.className = 'scout-name';
    name.textContent = `${p.championName} • ${p.riotId}`;
    const sub = document.createElement('span');
    sub.className = 'scout-sub';
    sub.textContent = `${p.position && p.position !== 'NONE' ? p.position : 'FLEX'} • ${info.rank}`;
    idWrap.appendChild(name);
    idWrap.appendChild(sub);
    header.appendChild(img);
    header.appendChild(idWrap);
    card.appendChild(header);

    const tags = document.createElement('div');
    tags.className = 'scout-tags';
    (info.strengths || []).forEach((s) => {
      const tag = document.createElement('span');
      tag.className = 'tag-strength';
      tag.textContent = `+ ${s}`;
      tags.appendChild(tag);
    });
    (info.weaknesses || []).forEach((w) => {
      const tag = document.createElement('span');
      tag.className = 'tag-weakness';
      tag.textContent = `! ${w}`;
      tags.appendChild(tag);
    });
    if (tags.children.length > 0) card.appendChild(tags);

    el.igScoutList.appendChild(card);
  });

  el.igScoreboardList.innerHTML = '';
  const renderTeamRows = (labelText, isEnemy, team) => {
    const lbl = document.createElement('div');
    lbl.className = `scoreboard-group-label${isEnemy ? ' enemy' : ''}`;
    lbl.textContent = labelText;
    el.igScoreboardList.appendChild(lbl);

    (team || []).forEach((p) => {
      const row = document.createElement('div');
      row.className = `scoreboard-row${p.isLocal ? ' is-me' : ''}`;
      const left = document.createElement('div');
      left.className = 'sb-left';
      const img = document.createElement('img');
      img.src = getChampIcon(p);
      img.alt = p.championName;
      const info = document.createElement('div');
      info.className = 'sb-info';
      const champ = document.createElement('span');
      champ.className = 'sb-champ';
      champ.textContent = `${p.championName}${p.isLocal ? ' (YOU)' : ''}`;
      const kda = document.createElement('span');
      kda.className = 'sb-kda';
      const s = p.scores || {};
      kda.textContent = `Lv ${p.level || 1} • ${s.kills || 0}/${s.deaths || 0}/${s.assists || 0} • ${s.creepScore || 0} CS`;
      info.appendChild(champ);
      info.appendChild(kda);
      left.appendChild(img);
      left.appendChild(info);

      const items = document.createElement('div');
      items.className = 'sb-items';
      (p.items || []).forEach((it) => {
        const itImg = document.createElement('img');
        itImg.src = getItemIcon(it.id);
        itImg.alt = it.name || '';
        itImg.title = it.name || '';
        items.appendChild(itImg);
      });

      row.appendChild(left);
      row.appendChild(items);
      el.igScoreboardList.appendChild(row);
    });
  };

  renderTeamRows('YOUR TEAM', false, match.myTeam);
  renderTeamRows('ENEMY TEAM', true, match.enemyTeam);
}

async function init() {
  const params = new URLSearchParams(location.search);
  const urlToken = params.get('token');
  if (urlToken) {
    appState.token = urlToken;
    localStorage.setItem('hextech_token', urlToken);
    params.delete('token');
    const nextSearch = params.toString();
    history.replaceState(null, '', nextSearch ? `/?${nextSearch}` : '/');
  }

  bindEvents();

  const [staticRes, stateRes] = await Promise.all([
    apiFetch('/api/static'),
    apiFetch('/api/state')
  ]);

  appState.staticData = staticRes;
  staticRes.champions.forEach((c) => appState.champById.set(c.id, c));
  staticRes.summonerSpells.forEach((s) => appState.spellById.set(s.id, s));
  (staticRes.runeTrees || []).forEach((t) => {
    appState.runeTreeById.set(t.id, t);
    (t.slots || []).flat().forEach((r) => appState.runeById.set(r.id, r));
  });

  [el.afkBan1, el.afkBan2, el.afkPick1, el.afkPick2].forEach((sel) => {
    sel.innerHTML = '';
    staticRes.champions.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = String(c.id);
      opt.textContent = c.name;
      sel.appendChild(opt);
    });
  });

  render(stateRes);
  connectWebSocket();

  if (new URLSearchParams(location.search).get('qr') === '1') {
    el.qrModal.classList.remove('hidden');
    history.replaceState(null, '', '/');
  }
}

init().catch((err) => {
  console.error(err);
  showToast('Failed to initialize app');
});
