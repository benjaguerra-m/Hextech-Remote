import { EventEmitter } from 'node:events';
import https from 'node:https';
import {
  HEALER_KEYS,
  HEAVY_CC_KEYS,
  CRIT_AS_KEYS,
  buildChampLookup,
  resolveChamp,
  classifyDamageProfile,
  classifyPlayerBuildRole,
  evaluateTeamComp,
  buildWinCondition,
  analyzeLaneMatchup
} from './draftcoach.js';

/**
 * Pure matchup & threat analyzer reused by both Live Mode and Demo Mode.
 */
export function analyzeMatchup(match, staticData) {
  if (!match) return null;

  const lookup = buildChampLookup(staticData);
  const myTeam = match.myTeam || [];
  const enemyTeam = match.enemyTeam || [];

  const localPlayer =
    myTeam.find((p) => p.isLocal) ||
    myTeam.find((p) => p.riotId && p.riotId === match.activePlayer?.riotId) ||
    myTeam[0];

  if (!localPlayer) return null;

  const myChamp = resolveChamp(localPlayer, lookup);
  const myRole = classifyPlayerBuildRole(myChamp);

  const pos = (localPlayer.position || '').toUpperCase();
  const laneOpponent =
    (pos && pos !== 'NONE' && enemyTeam.find((p) => (p.position || '').toUpperCase() === pos)) ||
    enemyTeam[0] ||
    null;
  const oppChamp = laneOpponent ? resolveChamp(laneOpponent, lookup) : null;

  let adCount = 0;
  let apCount = 0;
  let tankCount = 0;
  let healerCount = 0;
  let ccCount = 0;
  let critAsCount = 0;
  const fedEnemies = [];

  for (const enemy of enemyTeam) {
    const champ = resolveChamp(enemy, lookup);
    const dmg = classifyDamageProfile(champ);
    const tags = champ.tags || [];
    if (dmg === 'AP') apCount += 1;
    else if (dmg === 'AD') adCount += 1;
    if (tags.includes('Tank') || tags.includes('Fighter')) {
      if (tags.includes('Tank')) tankCount += 1;
    }
    if (HEALER_KEYS.has(champ.key)) healerCount += 1;
    if (HEAVY_CC_KEYS.has(champ.key)) ccCount += 1;
    if (CRIT_AS_KEYS.has(champ.key)) critAsCount += 1;

    const k = enemy.scores?.kills || 0;
    const d = enemy.scores?.deaths || 0;
    if (k >= 4 && k >= d * 1.5) {
      fedEnemies.push({
        championName: champ.name,
        riotId: enemy.riotId,
        kills: k,
        deaths: d,
        damageType: dmg
      });
    }
  }

  const buildAdvice = [];
  const adaptiveItems = staticData?.adaptiveItems || {};
  const addBuild = (slot, fallbackId, fallbackName, priority, reason) => {
    const resolved = adaptiveItems[slot];
    const itemId = resolved?.id || fallbackId;
    const name = resolved?.name || fallbackName;
    if (!buildAdvice.some((b) => b.itemId === itemId)) {
      buildAdvice.push({ itemId, name, priority, reason });
    }
  };

  if (healerCount >= 2 || (oppChamp && HEALER_KEYS.has(oppChamp.key))) {
    if (myRole === 'AP') {
      addBuild('antiHealAp', 3916, 'Oblivion Orb', 'HIGH', `Cuts healing against ${oppChamp && HEALER_KEYS.has(oppChamp.key) ? oppChamp.name : `${healerCount} enemy healers`}.`);
    } else if (myRole === 'TANK') {
      addBuild('antiHealTank', 3076, 'Bramble Vest', 'HIGH', `Applies Grievous Wounds when attacked by sustain threats.`);
    } else {
      addBuild('antiHealAd', 3123, "Executioner's Calling", 'HIGH', `Early 800g Anti-Heal shuts down enemy sustain.`);
    }
  }

  if (ccCount >= 3 || (oppChamp && HEAVY_CC_KEYS.has(oppChamp.key) && myRole !== 'AD')) {
    if (myRole === 'AD' && (myChamp.tags || []).includes('Marksman')) {
      addBuild('qss', 3140, 'Quicksilver Sash', 'MED', `Removes key crowd control from ${ccCount} high-CC enemies.`);
    } else {
      addBuild('mercTreads', 3111, "Mercury's Treads", 'HIGH', `Tenacity + MR reduces lockdown from ${ccCount} CC-heavy enemies.`);
    }
  }

  const fedAd = fedEnemies.some((e) => e.damageType === 'AD');
  if (adCount >= 3 || fedAd) {
    if (myRole === 'AP') {
      addBuild('zhonyas', 3157, "Zhonya's Hourglass", 'HIGH', `Stasis + Armor counters heavy AD / dive burst.`);
    } else if (myRole === 'TANK') {
      addBuild('randuins', 3143, "Randuin's Omen", critAsCount >= 2 ? 'HIGH' : 'MED', `Armor + crit reduction vs ${critAsCount} crit/AS threats.`);
      addBuild('steelcaps', 3047, 'Plated Steelcaps', 'MED', `Reduces incoming auto-attack damage from heavy AD.`);
    } else {
      addBuild('steelcaps', 3047, 'Plated Steelcaps', 'MED', `Strong defensive boots against ${adCount} AD threats.`);
      addBuild('guardianAngel', 3026, 'Guardian Angel', 'MED', `Revive + Armor helps survive fed AD assassins/divers.`);
    }
  }

  const fedAp = fedEnemies.some((e) => e.damageType === 'AP');
  if (apCount >= 2 || fedAp) {
    if (myRole === 'AP') {
      addBuild('banshees', 3102, "Banshee's Veil", 'MED', `Spell shield blocks engage/burst from ${apCount} AP threats.`);
    } else if (myRole === 'TANK') {
      addBuild('kaenicRookern', 2504, 'Kaenic Rookern', 'HIGH', `Magic shield absorbs heavy poke and AP burst.`);
    } else {
      addBuild('maw', 3156, 'Maw of Malmortius', 'HIGH', `Lifeline magic shield prevents AP one-shots.`);
    }
  }

  if (tankCount >= 2) {
    if (myRole === 'AP') {
      addBuild('voidStaff', 3135, 'Void Staff', 'HIGH', `40% Magic Pen cuts through ${tankCount} tanky frontliners.`);
    } else if (myRole === 'AD') {
      addBuild('ldr', 3036, "Lord Dominik's Regards", 'HIGH', `Armor Penetration melts ${tankCount} frontline tanks.`);
    }
  }

  if (buildAdvice.length === 0) {
    if (myRole === 'AP') {
      addBuild('zhonyas', 3157, "Zhonya's Hourglass", 'LOW', 'Balanced enemy comp — Stasis keeps you safe in teamfights.');
    } else if (myRole === 'TANK') {
      addBuild('sunfire', 3068, 'Sunfire Aegis', 'LOW', 'Balanced frontline Armor + waveclear for skirmishes.');
    } else {
      addBuild('infinityEdge', 3031, 'Infinity Edge', 'LOW', 'Balanced enemy comp — maximize core damage spike.');
    }
  }

  const runeAdvice = [];
  if (ccCount >= 3) {
    runeAdvice.push({
      title: 'Tenacity / Cleanse Value',
      detail: `${ccCount} enemies bring hard CC — prioritize Legend: Bloodline/Haste caution, Unflinching, or Cleanse.`
    });
  }
  if (tankCount >= 2) {
    runeAdvice.push({
      title: 'Anti-Tank Scaling',
      detail: `${tankCount} frontline tanks detected — Cut Down (Precision) and % Penetration scale hard.`
    });
  }
  if (adCount >= 3 || apCount >= 2) {
    const dominant = adCount >= 3 ? 'Heavy AD' : 'Heavy AP';
    runeAdvice.push({
      title: `Defensive Shards (${dominant})`,
      detail: `Scaling Health + Condition/Bone Plating help survive ${dominant.toLowerCase()} burst.`
    });
  }
  if (oppChamp) {
    const oppDmg = classifyDamageProfile(oppChamp);
    runeAdvice.push({
      title: `Lane vs ${oppChamp.name}`,
      detail:
        oppDmg === 'AP'
          ? `Expect magic poke/burst in lane — respect cooldowns and avoid clumping in wave.`
          : `Expect physical trades in lane — track key mobility/CC cooldowns before extending.`
    });
  }

  const allyComp = evaluateTeamComp(myTeam.map((p) => resolveChamp(p, lookup)));
  const enemyComp = evaluateTeamComp(enemyTeam.map((p) => resolveChamp(p, lookup)));
  const laneMatchup = analyzeLaneMatchup(myChamp, oppChamp, pos || 'FLEX');

  return {
    laneMatchup,
    compComparison: {
      allyComp,
      enemyComp,
      winCondition: buildWinCondition(allyComp, enemyComp)
    },
    teamThreats: {
      adCount,
      apCount,
      tankCount,
      healerCount,
      ccCount,
      fedEnemies
    },
    buildAdvice: buildAdvice.slice(0, 5),
    runeAdvice: runeAdvice.slice(0, 4)
  };
}

/**
 * Pure AFK backup champion selector shared by Live LCU & Demo Mode.
 */
export function pickBackupChampion(session, action, afkBackup, pickableIds = [], bannableIds = []) {
  if (!session || !action || !afkBackup?.enabled) return 0;

  const unavailable = new Set([
    ...(session.bans?.myTeamBans || []),
    ...(session.bans?.theirTeamBans || [])
  ]);
  if (action.type === 'pick') {
    for (const p of [...(session.myTeam || []), ...(session.theirTeam || [])]) {
      if (p.championId > 0) unavailable.add(p.championId);
    }
  }

  if (action.championId > 0 && !unavailable.has(action.championId)) {
    return action.championId;
  }

  const list = action.type === 'ban' ? afkBackup.bans || [] : afkBackup.picks || [];
  const allowed = action.type === 'ban' ? bannableIds : pickableIds;
  const allowedSet = Array.isArray(allowed) && allowed.length > 0 ? new Set(allowed) : null;

  for (const rawId of list) {
    const id = Number(rawId);
    if (!id || unavailable.has(id)) continue;
    if (allowedSet && !allowedSet.has(id)) continue;
    return id;
  }
  return 0;
}

function summarizeRecentMatches(matchesData, champId) {
  const games = matchesData?.games?.games || matchesData?.games || [];
  if (!Array.isArray(games) || games.length === 0) {
    return { strengths: ['Active Account'], weaknesses: [] };
  }

  let wins = 0;
  let totalKills = 0;
  let totalDeaths = 0;
  let totalAssists = 0;
  let totalCsPerMin = 0;
  let totalVisionPerMin = 0;
  let sameChampGames = 0;
  let winStreak = 0;
  let lossStreak = 0;

  games.forEach((g, idx) => {
    const p = g.participants?.[0];
    const stats = p?.stats || {};
    const mins = Math.max(1, (g.gameDuration || 1200) / 60);
    const win = Boolean(stats.win);
    if (win) wins += 1;
    if (idx === winStreak && win) winStreak += 1;
    if (idx === lossStreak && !win) lossStreak += 1;

    totalKills += stats.kills || 0;
    totalDeaths += stats.deaths || 0;
    totalAssists += stats.assists || 0;
    const cs = (stats.totalMinionsKilled || 0) + (stats.neutralMinionsKilled || 0);
    totalCsPerMin += cs / mins;
    totalVisionPerMin += (stats.visionScore || 0) / mins;
    if (champId && p?.championId === champId) sameChampGames += 1;
  });

  const n = games.length;
  const kda = (totalKills + totalAssists) / Math.max(1, totalDeaths);
  const avgDeaths = totalDeaths / n;
  const avgCs = totalCsPerMin / n;
  const avgVis = totalVisionPerMin / n;
  const winRate = Math.round((wins / n) * 100);

  const strengths = [];
  const weaknesses = [];

  if (winStreak >= 3) strengths.push(`${winStreak}W Streak`);
  else if (winRate >= 60) strengths.push(`${winRate}% Recent WR`);

  if (kda >= 3.2) strengths.push(`High KDA (${kda.toFixed(1)})`);
  if (avgCs >= 6.8) strengths.push(`Strong CS (${avgCs.toFixed(1)}/m)`);
  if (avgVis >= 1.1) strengths.push('High Vision');
  if (sameChampGames >= 3) strengths.push(`Champ Main (${sameChampGames}/${n})`);

  if (lossStreak >= 3) weaknesses.push(`${lossStreak}L Cold Streak`);
  else if (winRate <= 35 && n >= 5) weaknesses.push(`Low WR (${winRate}%)`);

  if (avgDeaths >= 6.5) weaknesses.push(`Dies Often (${avgDeaths.toFixed(1)}/g)`);
  if (avgCs < 4.5 && avgVis < 0.9) weaknesses.push('Low Farm');
  if (avgVis < 0.6) weaknesses.push('Low Vision (Gankable)');
  if (sameChampGames === 0 && n >= 5) weaknesses.push('First-Timing Champ');

  if (strengths.length === 0) strengths.push('Consistent');
  return { strengths: strengths.slice(0, 3), weaknesses: weaknesses.slice(0, 3) };
}

function formatRank(rankedData) {
  const solo =
    rankedData?.queueMap?.RANKED_SOLO_5x5 ||
    rankedData?.queues?.find((q) => q.queueType === 'RANKED_SOLO_5x5') ||
    rankedData?.highestRankedEntry;
  if (!solo || !solo.tier || solo.tier === 'NONE' || solo.tier === 'NA') {
    return 'Unranked';
  }
  const tier = solo.tier.charAt(0) + solo.tier.slice(1).toLowerCase();
  const div = solo.division && solo.division !== 'NA' ? ` ${solo.division}` : '';
  const total = (solo.wins || 0) + (solo.losses || 0);
  const wr = total > 0 ? ` • ${Math.round((solo.wins / total) * 100)}% WR` : '';
  return `${tier}${div}${wr}`;
}

export class LiveGameClient extends EventEmitter {
  constructor(lcu, staticData) {
    super();
    this.lcu = lcu;
    this.staticData = staticData;
    this.active = false;
    this.pollTimer = null;
    this.polling = false;
    this.scoutingInFlight = false;
    this.scoutedGameKey = null;
    this.state = {
      match: null,
      analysis: null,
      scouting: {}
    };
  }

  getState() {
    return structuredClone(this.state);
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.poll();
    this.pollTimer = setInterval(() => this.poll(), 4000);
  }

  stop() {
    this.active = false;
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.scoutedGameKey = null;
    this.scoutingInFlight = false;
    const hadMatch = Boolean(this.state.match);
    this.state = { match: null, analysis: null, scouting: {} };
    if (hadMatch) this.emit('state', this.getState());
  }

  async refresh() {
    await this.poll(true);
    return this.getState();
  }

  fetchLiveClientData() {
    return new Promise((resolve, reject) => {
      const req = https.get(
        'https://127.0.0.1:2999/liveclientdata/allgamedata',
        { rejectUnauthorized: false, timeout: 2000 },
        (res) => {
          if (res.statusCode !== 200) {
            res.resume();
            return reject(new Error(`LiveClient HTTP ${res.statusCode}`));
          }
          const chunks = [];
          res.on('data', (c) => chunks.push(c));
          res.on('end', () => {
            try {
              resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
            } catch (err) {
              reject(err);
            }
          });
        }
      );
      req.on('timeout', () => {
        req.destroy(new Error('LiveClient timeout'));
      });
      req.on('error', reject);
    });
  }

  normalizeAllGameData(raw) {
    const activeName = raw?.activePlayer?.riotId || raw?.activePlayer?.summonerName || '';
    const allPlayers = Array.isArray(raw?.allPlayers) ? raw.allPlayers : [];
    const lookup = buildChampLookup(this.staticData);

    const localRaw =
      allPlayers.find((p) => (p.riotId || p.summonerName) === activeName) || allPlayers[0];
    const myTeamId = localRaw?.team || 'ORDER';

    const mapPlayer = (p) => {
      const champ = resolveChamp({ championName: p.championName }, lookup);
      const riotId = p.riotId || p.summonerName || 'Summoner';
      return {
        riotId,
        championId: champ.id,
        championKey: champ.key,
        championName: champ.name,
        position: p.position || 'NONE',
        level: p.level || 1,
        isLocal: riotId === activeName,
        scores: {
          kills: p.scores?.kills || 0,
          deaths: p.scores?.deaths || 0,
          assists: p.scores?.assists || 0,
          creepScore: p.scores?.creepScore || 0
        },
        items: (p.items || [])
          .filter((i) => i.itemID > 0 && i.slot !== 6)
          .slice(0, 6)
          .map((i) => ({ id: i.itemID, name: i.displayName }))
      };
    };

    return {
      gameMode: raw?.gameData?.gameMode || 'CLASSIC',
      gameTime: Math.floor(raw?.gameData?.gameTime || 0),
      activePlayer: { riotId: activeName },
      myTeam: allPlayers.filter((p) => p.team === myTeamId).map(mapPlayer),
      enemyTeam: allPlayers.filter((p) => p.team !== myTeamId).map(mapPlayer)
    };
  }

  async poll(forceScouting = false) {
    if (!this.active || this.polling) return;
    this.polling = true;
    try {
      const raw = await this.fetchLiveClientData();
      const match = this.normalizeAllGameData(raw);
      const analysis = analyzeMatchup(match, this.staticData);

      this.state.match = match;
      this.state.analysis = analysis;
      this.emit('state', this.getState());

      const players = [...match.myTeam, ...match.enemyTeam];
      const gameKey = players.map((p) => p.riotId).sort().join('|');
      if (forceScouting || (gameKey && this.scoutedGameKey !== gameKey)) {
        this.scoutPlayers(players, gameKey);
      }
    } catch {
      // Port 2999 may still be loading during loading screen
    } finally {
      this.polling = false;
    }
  }

  async scoutPlayers(players, gameKey) {
    if (this.scoutingInFlight || !this.lcu?.connected) return;
    this.scoutingInFlight = true;
    this.scoutedGameKey = gameKey;

    try {
      const nextScouting = { ...this.state.scouting };
      for (const p of players) {
        if (!this.active) break;
        const [gameName, tagLine] = (p.riotId || '').split('#');
        let summoner = null;
        if (gameName && tagLine) {
          summoner = await this.lcu.safeGet(
            `/lol-summoner/v1/alias/lookup?gameName=${encodeURIComponent(gameName)}&tagLine=${encodeURIComponent(tagLine)}`
          );
        }
        if (!summoner && p.riotId) {
          summoner = await this.lcu.safeGet(
            `/lol-summoner/v1/summoners?name=${encodeURIComponent(gameName || p.riotId)}`
          );
        }

        if (!summoner?.puuid) {
          nextScouting[p.riotId] = {
            rank: 'Private / Unavailable',
            strengths: [],
            weaknesses: []
          };
          continue;
        }

        const [ranked, history] = await Promise.all([
          this.lcu.safeGet(`/lol-ranked/v1/ranked-stats/${summoner.puuid}`),
          this.lcu.safeGet(`/lol-match-history/v1/products/lol/${summoner.puuid}/matches?begIndex=0&endIndex=10`)
        ]);

        const summary = summarizeRecentMatches(history, p.championId);
        nextScouting[p.riotId] = {
          rank: formatRank(ranked),
          strengths: summary.strengths,
          weaknesses: summary.weaknesses
        };
      }

      if (this.active) {
        this.state.scouting = nextScouting;
        this.emit('state', this.getState());
      }
    } finally {
      this.scoutingInFlight = false;
    }
  }
}
