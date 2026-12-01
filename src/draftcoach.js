export const HEALER_KEYS = new Set([
  'Aatrox', 'Briar', 'DrMundo', 'Fiora', 'Illaoi', 'Irelia', 'Kayn',
  'Maokai', 'Mordekaiser', 'Nami', 'Nunu', 'Olaf', 'Renekton', 'Senna',
  'Sona', 'Soraka', 'Swain', 'Sylas', 'Vladimir', 'Warwick', 'Yuumi', 'Zac'
]);

export const HEAVY_CC_KEYS = new Set([
  'Alistar', 'Amumu', 'Annie', 'Ashe', 'Blitzcrank', 'Braum', 'Cassiopeia',
  'Chogath', 'Fiddlesticks', 'Galio', 'Gnar', 'Gragas', 'Janna', 'JarvanIV',
  'Leona', 'Lissandra', 'Lulu', 'Lux', 'Malphite', 'Malzahar', 'Maokai',
  'Morgana', 'Nautilus', 'Neeko', 'Ornn', 'Pantheon', 'Poppy', 'Rakan',
  'Rammus', 'Rell', 'Renata', 'Sejuani', 'Seraphine', 'Shen', 'Skarner',
  'Sona', 'Swain', 'Syndra', 'TahmKench', 'Taric', 'Thresh', 'TwistedFate',
  'Veigar', 'Velkoz', 'Vi', 'Vex', 'Xerath', 'Yasuo', 'Yone', 'Zac', 'Zyra'
]);

export const CRIT_AS_KEYS = new Set([
  'Aphelios', 'Ashe', 'Caitlyn', 'Draven', 'Jinx', 'Kaisa', 'Kalista',
  'Kindred', 'KogMaw', 'Lucian', 'MasterYi', 'MissFortune', 'Nilah',
  'Samira', 'Sivir', 'Smolder', 'Tristana', 'Tryndamere', 'Twitch',
  'Vayne', 'Xayah', 'Yasuo', 'Yone', 'Zeri'
]);

export const AP_PRIMARY_KEYS = new Set([
  'Ahri', 'Akali', 'Anivia', 'Annie', 'AurelionSol', 'Aurora', 'Azir',
  'Brand', 'Cassiopeia', 'Diana', 'Ekko', 'Elise', 'Evelynn', 'Fiddlesticks',
  'Fizz', 'Galio', 'Gragas', 'Gwen', 'Heimerdinger', 'Hwei', 'Karthus',
  'Kassadin', 'Katarina', 'Kayle', 'Kennen', 'Leblanc', 'Lillia', 'Lissandra',
  'Lux', 'Malzahar', 'Mel', 'Mordekaiser', 'Morgana', 'Neeko', 'Nidalee',
  'Orianna', 'Rumble', 'Ryze', 'Seraphine', 'Shyvana', 'Singed', 'Swain',
  'Sylas', 'Syndra', 'Taliyah', 'Teemo', 'TwistedFate', 'Veigar', 'Velkoz',
  'Vex', 'Viktor', 'Vladimir', 'Xerath', 'Ziggs', 'Zoe', 'Zyra'
]);

const ENGAGE_TEAMFIGHT_KEYS = new Set([
  'Alistar', 'Amumu', 'Diana', 'Galio', 'Gnar', 'Gragas', 'JarvanIV',
  'Kennen', 'Leona', 'Malphite', 'Maokai', 'MonkeyKing', 'Nautilus', 'Neeko', 'Ornn',
  'Rakan', 'Rell', 'Sejuani', 'Seraphine', 'Sion', 'Skarner', 'Zac'
]);

const POKE_SIEGE_KEYS = new Set([
  'Caitlyn', 'Corki', 'Ezreal', 'Hwei', 'Jayce', 'Jhin', 'Lux', 'MissFortune',
  'Nidalee', 'Seraphine', 'Varus', 'Velkoz', 'Xerath', 'Ziggs', 'Zoe'
]);

const PICK_DIVE_KEYS = new Set([
  'Ahri', 'Akali', 'Briar', 'Camille', 'Diana', 'Ekko', 'Elise', 'Evelynn',
  'Fizz', 'Hecarim', 'Kassadin', 'Katarina', 'Kayn', 'Khazix', 'Leblanc',
  'LeeSin', 'Nocturne', 'Pantheon', 'Pyke', 'Qiyana', 'Rengar', 'Shaco',
  'Talon', 'Vi', 'Yone', 'Zed'
]);

const SPLITPUSH_KEYS = new Set([
  'Camille', 'Darius', 'Fiora', 'Garen', 'Gwen', 'Illaoi', 'Irelia',
  'Jax', 'Mordekaiser', 'Nasus', 'Sett', 'Shen', 'Trundle', 'Tryndamere',
  'Urgot', 'Yorick'
]);

const EARLY_GAME_KEYS = new Set([
  'Caitlyn', 'Darius', 'Draven', 'Elise', 'Kalista', 'Leblanc', 'LeeSin',
  'Lucian', 'Nidalee', 'Olaf', 'Pantheon', 'Renekton', 'Rumble', 'Talon', 'XinZhao'
]);

const LATE_GAME_KEYS = new Set([
  'Aphelios', 'AurelionSol', 'Azir', 'Cassiopeia', 'Jinx', 'Kaisa', 'Karthus',
  'Kassadin', 'Kayle', 'KogMaw', 'Nasus', 'Sivir', 'Smolder', 'Sona',
  'Twitch', 'Vayne', 'Veigar', 'Viktor', 'Vladimir'
]);

const ROLE_POOLS = {
  TOP: ['Garen', 'Darius', 'Aatrox', 'Malphite', 'Ornn', 'Jax', 'Fiora', 'Mordekaiser', 'Sett', 'Shen', 'Camille', 'Gwen', 'Rumble'],
  JUNGLE: ['LeeSin', 'Amumu', 'JarvanIV', 'Vi', 'Viego', 'Sejuani', 'Diana', 'Ekko', 'Nocturne', 'Lillia', 'Graves', 'Maokai'],
  MIDDLE: ['Ahri', 'Orianna', 'Lux', 'Syndra', 'Viktor', 'Zed', 'Yasuo', 'Yone', 'Lissandra', 'Galio', 'Sylas', 'Akali', 'Vex'],
  BOTTOM: ['Jinx', 'Caitlyn', 'Ashe', 'Ezreal', 'Kaisa', 'MissFortune', 'Xayah', 'Jhin', 'Vayne', 'Sivir', 'Varus', 'Tristana'],
  UTILITY: ['Thresh', 'Nautilus', 'Leona', 'Lulu', 'Nami', 'Soraka', 'Morgana', 'Braum', 'Rakan', 'Lux', 'Janna', 'Alistar']
};

const ROLE_MATCH_ALIASES = {
  TOP: 'TOP',
  JUNGLE: 'JUNGLE',
  MID: 'MIDDLE',
  MIDDLE: 'MIDDLE',
  BOT: 'BOTTOM',
  BOTTOM: 'BOTTOM',
  ADC: 'BOTTOM',
  SUPPORT: 'UTILITY',
  UTILITY: 'UTILITY'
};

export function normalizeKey(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function buildChampLookup(staticData) {
  const map = new Map();
  for (const c of staticData?.champions || []) {
    map.set(normalizeKey(c.key), c);
    map.set(normalizeKey(c.name), c);
  }
  return map;
}

export function resolveChamp(player, lookup) {
  const found =
    lookup.get(normalizeKey(player.championKey)) ||
    lookup.get(normalizeKey(player.championName));
  return (
    found || {
      id: player.championId || 0,
      key: player.championKey || player.championName || 'Unknown',
      name: player.championName || 'Unknown',
      tags: []
    }
  );
}

export function classifyDamageProfile(champ) {
  if (AP_PRIMARY_KEYS.has(champ.key)) return 'AP';
  const tags = champ.tags || [];
  if (tags.includes('Mage') && !tags.includes('Marksman')) return 'AP';
  if (champ.info && champ.info.magic >= 6 && champ.info.magic > (champ.info.attack || 0) + 2) return 'AP';
  if (tags.includes('Tank') || tags.includes('Support')) return 'TANK_UTIL';
  return 'AD';
}

export function classifyPlayerBuildRole(champ) {
  const dmg = classifyDamageProfile(champ);
  if (dmg === 'AP') return 'AP';
  const tags = champ.tags || [];
  if (tags.includes('Tank') || (tags.includes('Support') && !tags.includes('Marksman'))) {
    return 'TANK';
  }
  return 'AD';
}

function clampScore(n) {
  return Math.max(20, Math.min(95, Math.round(n)));
}

export function evaluateTeamComp(champs) {
  const list = (champs || []).filter(Boolean);
  let adCount = 0;
  let apCount = 0;
  let tankCount = 0;
  let healerCount = 0;
  let ccCount = 0;
  let engageScore = 0;
  let pokeScore = 0;
  let diveScore = 0;
  let splitScore = 0;
  let early = 50;
  let mid = 52;
  let late = 50;

  for (const c of list) {
    const dmg = classifyDamageProfile(c);
    const tags = c.tags || [];
    if (dmg === 'AP') apCount += 1;
    else if (dmg === 'AD') adCount += 1;
    if (tags.includes('Tank')) tankCount += 1;
    if (HEALER_KEYS.has(c.key)) healerCount += 1;
    if (HEAVY_CC_KEYS.has(c.key)) ccCount += 1;

    if (ENGAGE_TEAMFIGHT_KEYS.has(c.key) || (tags.includes('Tank') && HEAVY_CC_KEYS.has(c.key))) engageScore += 1;
    if (POKE_SIEGE_KEYS.has(c.key)) pokeScore += 1;
    if (PICK_DIVE_KEYS.has(c.key) || tags.includes('Assassin')) diveScore += 1;
    if (SPLITPUSH_KEYS.has(c.key)) splitScore += 1;

    if (EARLY_GAME_KEYS.has(c.key)) {
      early += 11;
      mid += 4;
      late -= 5;
    } else if (LATE_GAME_KEYS.has(c.key)) {
      early -= 7;
      mid += 4;
      late += 12;
    } else {
      mid += 6;
    }
  }

  let archetype = 'Balanced';
  if (list.length > 0) {
    const scores = [
      ['Teamfight / Engage', engageScore * 1.2 + (ccCount >= 3 ? 0.8 : 0)],
      ['Pick / Dive', diveScore * 1.15],
      ['Poke / Siege', pokeScore * 1.2],
      ['Splitpush', splitScore * 1.1],
      ['Scaling Hypercarry', list.filter((c) => LATE_GAME_KEYS.has(c.key)).length * 1.25]
    ].sort((a, b) => b[1] - a[1]);
    if (scores[0][1] >= 1.5) archetype = scores[0][0];
  }

  return {
    size: list.length,
    archetype,
    adCount,
    apCount,
    tankCount,
    healerCount,
    ccCount,
    powerCurve: {
      early: clampScore(early),
      mid: clampScore(mid),
      late: clampScore(late)
    }
  };
}

export function buildWinCondition(allyComp, enemyComp) {
  if (!allyComp?.size && !enemyComp?.size) {
    return 'Draft is still forming — look to balance AD/AP damage and secure frontline CC.';
  }

  const parts = [];
  if (allyComp.powerCurve.late >= enemyComp.powerCurve.late + 10) {
    parts.push('You outscale late — avoid risky early skirmishes and farm cleanly to 2–3 item spikes.');
  } else if (allyComp.powerCurve.early >= enemyComp.powerCurve.early + 10) {
    parts.push('Stronger early game — fight for Voidgrubs/Drakes and snowball lane priority before they scale.');
  } else {
    parts.push('Even scaling curve — play around objective setups and mid-game vision control.');
  }

  if (allyComp.archetype === 'Teamfight / Engage') {
    parts.push('Group 5v5 around Dragons/Baron and force clean engages.');
  } else if (allyComp.archetype === 'Poke / Siege') {
    parts.push('Set up vision early and chunk enemies before objectives spawn.');
  } else if (allyComp.archetype === 'Pick / Dive') {
    parts.push('Deny side-lane vision and look for isolated picks before teamfights.');
  } else if (allyComp.archetype === 'Splitpush') {
    parts.push('Apply 1-3-1 / side-lane pressure opposite major objectives.');
  }

  if (enemyComp.healerCount >= 2) {
    parts.push('Prioritize early Grievous Wounds against enemy healing.');
  } else if (enemyComp.ccCount >= 3) {
    parts.push('Respect heavy enemy CC — track engage cooldowns and consider Tenacity/Cleanse.');
  }

  return parts.join(' ');
}

export function analyzeLaneMatchup(allyChamp, enemyChamp, position = 'FLEX') {
  if (!allyChamp) return null;
  if (!enemyChamp) {
    return {
      ally: { name: allyChamp.name, key: allyChamp.key, position },
      enemy: null,
      style: 'Open Lane',
      summary: `${allyChamp.name} (${position})`,
      tips: ['Watch enemy draft picks to adapt your runes and summoner spells.'],
      spellRuneHint: 'Standard setup — adjust defensive shards once lane opponent locks.'
    };
  }

  const tips = [];
  let style = 'Skill Matchup';
  let spellRuneHint = 'Standard setup — match defensive shard to lane damage.';

  const allyLate = LATE_GAME_KEYS.has(allyChamp.key);
  const oppLate = LATE_GAME_KEYS.has(enemyChamp.key);
  const allyEarly = EARLY_GAME_KEYS.has(allyChamp.key);
  const oppEarly = EARLY_GAME_KEYS.has(enemyChamp.key);
  const oppDmg = classifyDamageProfile(enemyChamp);

  if (HEALER_KEYS.has(enemyChamp.key)) {
    style = 'Anti-Heal Lane';
    tips.push(`${enemyChamp.name} sustains heavily — take short burst trades or rush 800g Anti-Heal.`);
    spellRuneHint = 'Consider Ignite (solo lane) or early Executioner / Oblivion Orb.';
  } else if (PICK_DIVE_KEYS.has(enemyChamp.key)) {
    style = 'Survive Dive / Burst';
    tips.push(`Hold key peel/mobility until ${enemyChamp.name} commits onto you.`);
    spellRuneHint = 'Consider Barrier, Exhaust, or Bone Plating to negate all-in burst.';
  } else if (allyLate && oppEarly) {
    style = 'Scale Safely';
    tips.push(`${enemyChamp.name} wants early kills — manage wave near your tower and outscale.`);
    spellRuneHint = 'Fleet Footwork / Second Wind / Biscuit Delivery help survive early pressure.';
  } else if (allyEarly && oppLate) {
    style = 'Early Pressure';
    tips.push(`Punish ${enemyChamp.name} early before their 2-item spike comes online.`);
    spellRuneHint = 'Look for aggressive trading keystones and early wave priority.';
  } else if (HEAVY_CC_KEYS.has(enemyChamp.key)) {
    style = 'Dodge Key CC';
    tips.push(`Bait or sidestep ${enemyChamp.name}'s primary CC before stepping up for CS/trades.`);
    spellRuneHint = 'Cleanse or Legend: Tenacity / Unflinching adds high lane safety.';
  } else {
    tips.push(
      oppDmg === 'AP'
        ? `Expect magic poke/burst from ${enemyChamp.name} — punish cooldown windows.`
        : `Track ${enemyChamp.name}'s summoner spells and wave state before extended trades.`
    );
  }

  if (CRIT_AS_KEYS.has(enemyChamp.key)) {
    tips.push(`${enemyChamp.name} scales hard with crit/AS — contest early spikes and deny free farm.`);
  } else if ((enemyChamp.tags || []).includes('Tank')) {
    tips.push(`${enemyChamp.name} stacks resistances — Cut Down and % Penetration gain huge value.`);
  }

  return {
    ally: { name: allyChamp.name, key: allyChamp.key, position },
    enemy: { name: enemyChamp.name, key: enemyChamp.key, position },
    style,
    summary: `${allyChamp.name} vs ${enemyChamp.name}`,
    tips: tips.slice(0, 3),
    spellRuneHint
  };
}

export function analyzeDraftCoach(session, staticData, pickableIds = []) {
  if (!session || !staticData?.champions) return null;

  const byId = new Map();
  const byKey = new Map();
  for (const c of staticData.champions) {
    byId.set(c.id, c);
    byKey.set(c.key, c);
  }

  const resolveTeam = (team) =>
    (team || [])
      .map((p) => byId.get(p.championId > 0 ? p.championId : p.championPickIntent))
      .filter(Boolean);

  const allies = resolveTeam(session.myTeam);
  const enemies = resolveTeam(session.theirTeam);
  const allyComp = evaluateTeamComp(allies);
  const enemyComp = evaluateTeamComp(enemies);
  const winCondition = buildWinCondition(allyComp, enemyComp);

  const alerts = [];
  if (allies.length >= 4) {
    if (allyComp.adCount >= 4 && allyComp.apCount === 0) alerts.push({ text: 'Ally: Full AD Team', severity: 'warn' });
    if (allyComp.apCount >= 4 && allyComp.adCount === 0) alerts.push({ text: 'Ally: Full AP Team', severity: 'warn' });
    if (allies.length === 5 && allyComp.tankCount === 0) alerts.push({ text: 'Ally: No Tank/Frontline', severity: 'info' });
  }
  if (enemies.length > 0) {
    if (enemyComp.healerCount >= 2) alerts.push({ text: 'Enemy: Heavy Healing', severity: 'warn' });
    if (enemyComp.ccCount >= 3) alerts.push({ text: 'Enemy: Heavy CC (Cleanse/Tenacity)', severity: 'warn' });
    if (enemyComp.tankCount >= 2) alerts.push({ text: 'Enemy: Tank-Heavy (Cut Down / Pen)', severity: 'info' });
    if (enemyComp.adCount >= 3) alerts.push({ text: 'Enemy: Heavy AD', severity: 'info' });
    if (enemyComp.apCount >= 3) alerts.push({ text: 'Enemy: Heavy AP', severity: 'info' });
  }

  const me = (session.myTeam || []).find((p) => p.cellId === session.localPlayerCellId);
  const rawPos = (me?.assignedPosition || '').toUpperCase();
  const normPos = ROLE_MATCH_ALIASES[rawPos] || 'MIDDLE';

  const myChamp = me ? byId.get(me.championId > 0 ? me.championId : me.championPickIntent) : null;
  const matchedEnemyPlayer =
    (session.theirTeam || []).find((p) => (ROLE_MATCH_ALIASES[(p.assignedPosition || '').toUpperCase()] || '') === normPos) ||
    (session.theirTeam || []).find((p) => {
      const ec = byId.get(p.championId > 0 ? p.championId : p.championPickIntent);
      if (!ec) return false;
      return (ROLE_POOLS[normPos] || []).includes(ec.key);
    }) ||
    (session.theirTeam || [])[0];

  const enemyChamp = matchedEnemyPlayer
    ? byId.get(matchedEnemyPlayer.championId > 0 ? matchedEnemyPlayer.championId : matchedEnemyPlayer.championPickIntent)
    : null;

  const laneMatchup = myChamp ? analyzeLaneMatchup(myChamp, enemyChamp, normPos) : null;

  // Recommended picks for the local player's assigned role
  const unavailable = new Set([
    ...(session.bans?.myTeamBans || []),
    ...(session.bans?.theirTeamBans || []),
    ...(session.myTeam || []).map((p) => p.championId).filter((id) => id > 0),
    ...(session.theirTeam || []).map((p) => p.championId).filter((id) => id > 0)
  ]);
  const pickableSet = Array.isArray(pickableIds) && pickableIds.length > 0 ? new Set(pickableIds) : null;
  const otherAllies = (session.myTeam || [])
    .filter((p) => p.cellId !== session.localPlayerCellId)
    .map((p) => byId.get(p.championId > 0 ? p.championId : p.championPickIntent))
    .filter(Boolean);
  const otherComp = evaluateTeamComp(otherAllies);

  const poolKeys = ROLE_POOLS[normPos] || ROLE_POOLS.MIDDLE;
  const scoredPicks = [];

  for (const key of poolKeys) {
    const c = byKey.get(key);
    if (!c || unavailable.has(c.id)) continue;
    if (pickableSet && !pickableSet.has(c.id)) continue;

    let score = 50;
    let badge = 'META PICK';
    const reasons = [];
    const dmg = classifyDamageProfile(c);
    const isTank = (c.tags || []).includes('Tank');

    if (otherComp.adCount >= 2 && otherComp.apCount === 0 && dmg === 'AP') {
      score += 24;
      badge = 'AP FILL';
      reasons.push('Balances heavy AD ally draft with magic damage');
    } else if (otherComp.apCount >= 2 && otherComp.adCount === 0 && dmg === 'AD') {
      score += 24;
      badge = 'AD FILL';
      reasons.push('Balances heavy AP ally draft with physical damage');
    }

    if (otherComp.tankCount === 0 && isTank) {
      score += 18;
      if (badge === 'META PICK') badge = 'FRONTLINE';
      reasons.push('Adds needed frontline & engage for teamfights');
    }

    if (enemyComp.diveScore >= 2 || enemies.some((e) => PICK_DIVE_KEYS.has(e.key))) {
      if (HEAVY_CC_KEYS.has(c.key) || isTank || ['Xayah', 'Ezreal', 'Lissandra', 'Thresh', 'Lulu', 'Janna'].includes(c.key)) {
        score += 14;
        if (badge === 'META PICK') badge = 'ANTI-DIVE';
        reasons.push('Strong peel/safety into enemy dive threats');
      }
    }

    if (enemyComp.tankCount >= 2 && ['Vayne', 'Kaisa', 'Gwen', 'Fiora', 'Brand', 'Lillia', 'Cassiopeia'].includes(c.key)) {
      score += 16;
      badge = 'TANK SHRED';
      reasons.push('Melts enemy frontline tanks');
    }

    if (enemyComp.healerCount >= 2 && ['Katarina', 'Varus', 'Mordekaiser', 'Lux'].includes(c.key)) {
      score += 12;
      reasons.push('Applies strong burst/pressure vs sustain');
    }

    if (reasons.length === 0) {
      reasons.push(
        ENGAGE_TEAMFIGHT_KEYS.has(c.key)
          ? 'Reliable engage and teamfight utility'
          : LATE_GAME_KEYS.has(c.key)
            ? 'Strong scaling insurance for late game'
            : `Solid blind pick for ${normPos}`
      );
    }

    scoredPicks.push({
      id: c.id,
      key: c.key,
      name: c.name,
      icon: c.icon,
      badge,
      reason: reasons[0],
      score
    });
  }

  scoredPicks.sort((a, b) => b.score - a.score);

  const recommendedRunes = myChamp
    ? buildRecommendedRunes(myChamp, enemyComp, staticData)
    : null;

  return {
    role: normPos,
    allyComp,
    enemyComp,
    winCondition,
    alerts,
    laneMatchup,
    recommendedRunes,
    suggestedPicks: scoredPicks.slice(0, 4)
  };
}

export const ROLE_RUNE_PRESETS = {
  Marksman: { primaryKey: 'Precision', keystone: 'Lethal Tempo', subKey: 'Inspiration', summary: 'Precision (Lethal Tempo) + Inspiration' },
  Mage: { primaryKey: 'Sorcery', keystone: 'Arcane Comet', subKey: 'Inspiration', summary: 'Sorcery (Arcane Comet) + Inspiration' },
  Assassin: { primaryKey: 'Domination', keystone: 'Electrocute', subKey: 'Precision', summary: 'Domination (Electrocute) + Precision' },
  Tank: { primaryKey: 'Resolve', keystone: 'Aftershock', subKey: 'Inspiration', summary: 'Resolve (Aftershock) + Inspiration' },
  Support: { primaryKey: 'Sorcery', keystone: 'Summon Aery', subKey: 'Resolve', summary: 'Sorcery (Aery) + Resolve' },
  Fighter: { primaryKey: 'Precision', keystone: 'Conqueror', subKey: 'Resolve', summary: 'Precision (Conqueror) + Resolve' }
};

export const DRAFTCOACH_CHAMPION_KEY_SETS = {
  HEALER_KEYS,
  HEAVY_CC_KEYS,
  CRIT_AS_KEYS,
  AP_PRIMARY_KEYS,
  ENGAGE_TEAMFIGHT_KEYS,
  POKE_SIEGE_KEYS,
  PICK_DIVE_KEYS,
  SPLITPUSH_KEYS,
  EARLY_GAME_KEYS,
  LATE_GAME_KEYS,
  ROLE_POOL_TOP: ROLE_POOLS.TOP,
  ROLE_POOL_JUNGLE: ROLE_POOLS.JUNGLE,
  ROLE_POOL_MIDDLE: ROLE_POOLS.MIDDLE,
  ROLE_POOL_BOTTOM: ROLE_POOLS.BOTTOM,
  ROLE_POOL_UTILITY: ROLE_POOLS.UTILITY
};

export function buildRecommendedRunes(allyChamp, enemyComp, staticData) {
  const trees = staticData?.runeTrees || [];
  if (!allyChamp || trees.length === 0) return null;

  const tags = allyChamp.tags || [];
  const roleKey = tags.includes('Marksman')
    ? 'Marksman'
    : tags.includes('Assassin')
      ? 'Assassin'
      : tags.includes('Mage')
        ? 'Mage'
        : tags.includes('Tank')
          ? 'Tank'
          : tags.includes('Support')
            ? 'Support'
            : 'Fighter';

  const preset = ROLE_RUNE_PRESETS[roleKey];
  const byKey = new Map(trees.map((t) => [t.key, t]));
  const primaryTree = byKey.get(preset.primaryKey) || trees[0];
  let subTree = byKey.get(preset.subKey) || trees.find((t) => t.id !== primaryTree.id) || trees[0];
  if (subTree.id === primaryTree.id) {
    subTree = trees.find((t) => t.id !== primaryTree.id) || subTree;
  }

  const ksSlot = primaryTree.slots?.[0] || [];
  const matchedKs = ksSlot.find((r) => r.name === preset.keystone) || ksSlot[0];

  const p1 = primaryTree.slots?.[1]?.[0]?.id || matchedKs?.id || 8005;
  const p2 = primaryTree.slots?.[2]?.[0]?.id || p1;
  const p3 = primaryTree.slots?.[3]?.[0]?.id || p2;

  const s1 = subTree.slots?.[1]?.[0]?.id || subTree.slots?.[0]?.[0]?.id || 8304;
  const s2 = subTree.slots?.[2]?.[0]?.id || subTree.slots?.[1]?.[0]?.id || s1;

  const shard1 = roleKey === 'Marksman' ? 5005 : 5008;
  const shard2 = 5008;
  const shard3 = (enemyComp?.ccCount || 0) >= 3 ? 5013 : 5001;

  return {
    name: `Hextech: ${allyChamp.name}`,
    primaryStyleId: primaryTree.id,
    subStyleId: subTree.id,
    selectedPerkIds: [
      matchedKs?.id || 8005,
      p1,
      p2,
      p3,
      s1,
      s2,
      shard1,
      shard2,
      shard3
    ],
    summary: `${preset.summary}${shard3 === 5013 ? ' • Tenacity Shard' : ''}`
  };
}
