const FALLBACK_VERSION = '14.23.1';

const PLAYABLE_SPELL_IDS = new Set([1, 3, 4, 6, 7, 11, 12, 13, 14, 21, 32]);

export const ADAPTIVE_ITEM_SPECS = [
  {
    slot: 'antiHealAp',
    id: 3916,
    name: 'Oblivion Orb',
    fallbackIds: [3165],
    preferComponent: true,
    match: (it) => /grievous wounds/i.test(it.description || '') && (it.tags || []).includes('SpellDamage')
  },
  {
    slot: 'antiHealTank',
    id: 3076,
    name: 'Bramble Vest',
    fallbackIds: [3075],
    preferComponent: true,
    match: (it) => /grievous wounds/i.test(it.description || '') && (it.tags || []).includes('Armor')
  },
  {
    slot: 'antiHealAd',
    id: 3123,
    name: "Executioner's Calling",
    fallbackIds: [3033, 6609],
    preferComponent: true,
    match: (it) => /grievous wounds/i.test(it.description || '') && (it.tags || []).includes('Damage')
  },
  {
    slot: 'qss',
    id: 3140,
    name: 'Quicksilver Sash',
    fallbackIds: [3139],
    preferComponent: true,
    match: (it) => /crowd control/i.test(it.description || '') && (it.tags || []).includes('Active')
  },
  {
    slot: 'mercTreads',
    id: 3111,
    name: "Mercury's Treads",
    fallbackIds: [],
    preferComponent: false,
    match: (it) =>
      (it.tags || []).includes('Boots') &&
      ((it.tags || []).includes('Tenacity') || /tenacity/i.test(it.description || ''))
  },
  {
    slot: 'zhonyas',
    id: 3157,
    name: "Zhonya's Hourglass",
    fallbackIds: [2421],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('SpellDamage') && (it.tags || []).includes('Armor')
  },
  {
    slot: 'randuins',
    id: 3143,
    name: "Randuin's Omen",
    fallbackIds: [3110],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('Armor') && /critical strike/i.test(it.description || '')
  },
  {
    slot: 'steelcaps',
    id: 3047,
    name: 'Plated Steelcaps',
    fallbackIds: [],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('Boots') && (it.tags || []).includes('Armor')
  },
  {
    slot: 'guardianAngel',
    id: 3026,
    name: 'Guardian Angel',
    fallbackIds: [6333],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('Damage') && (it.tags || []).includes('Armor')
  },
  {
    slot: 'banshees',
    id: 3102,
    name: "Banshee's Veil",
    fallbackIds: [],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('SpellDamage') && (it.tags || []).includes('SpellBlock')
  },
  {
    slot: 'kaenicRookern',
    id: 2504,
    name: 'Kaenic Rookern',
    fallbackIds: [4401, 3065],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('SpellBlock') && (it.tags || []).includes('Health')
  },
  {
    slot: 'maw',
    id: 3156,
    name: 'Maw of Malmortius',
    fallbackIds: [3155, 3091],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('Damage') && (it.tags || []).includes('SpellBlock')
  },
  {
    slot: 'voidStaff',
    id: 3135,
    name: 'Void Staff',
    fallbackIds: [3137],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('MagicPenetration') && (it.tags || []).includes('SpellDamage')
  },
  {
    slot: 'ldr',
    id: 3036,
    name: "Lord Dominik's Regards",
    fallbackIds: [3033, 6694],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('ArmorPenetration') && (it.tags || []).includes('Damage')
  },
  {
    slot: 'sunfire',
    id: 3068,
    name: 'Sunfire Aegis',
    fallbackIds: [6664],
    preferComponent: false,
    match: (it) =>
      (it.tags || []).includes('Armor') &&
      (it.tags || []).includes('Health') &&
      /immolate/i.test(it.description || '')
  },
  {
    slot: 'infinityEdge',
    id: 3031,
    name: 'Infinity Edge',
    fallbackIds: [3032, 3072],
    preferComponent: false,
    match: (it) => (it.tags || []).includes('Damage') && (it.tags || []).includes('CriticalStrike')
  }
];

function isLiveSrItem(item) {
  return Boolean(
    item &&
      item.maps?.['11'] !== false &&
      item.gold?.purchasable !== false &&
      item.inStore !== false &&
      !item.requiredChampion &&
      !item.requiredAlly
  );
}

/**
 * Validates adaptive counter-items against live Data Dragon item.json, falling back
 * to secondary IDs or tag/effect discovery when an item is removed or renumbered.
 */
export function resolveAdaptiveItems(itemData) {
  const resolved = {};
  if (!itemData || typeof itemData !== 'object') {
    for (const spec of ADAPTIVE_ITEM_SPECS) {
      resolved[spec.slot] = { id: spec.id, name: spec.name, source: 'offline' };
    }
    return resolved;
  }

  const liveEntries = Object.entries(itemData).filter(([, item]) => isLiveSrItem(item));

  for (const spec of ADAPTIVE_ITEM_SPECS) {
    const preferred = itemData[String(spec.id)];
    if (isLiveSrItem(preferred)) {
      resolved[spec.slot] = { id: spec.id, name: preferred.name, source: 'preferred' };
      continue;
    }

    let picked = null;
    for (const fbId of spec.fallbackIds) {
      const fbItem = itemData[String(fbId)];
      if (isLiveSrItem(fbItem)) {
        picked = { id: fbId, name: fbItem.name, source: 'fallback' };
        break;
      }
    }

    if (!picked) {
      const matches = liveEntries
        .filter(([, item]) => spec.match(item))
        .sort((a, b) => {
          const goldA = a[1].gold?.total || 0;
          const goldB = b[1].gold?.total || 0;
          return spec.preferComponent ? goldA - goldB : goldB - goldA;
        });
      if (matches.length > 0) {
        const [foundId, foundItem] = matches[0];
        picked = { id: Number(foundId), name: foundItem.name, source: 'discovered' };
      }
    }

    resolved[spec.slot] = picked || { id: spec.id, name: spec.name, source: 'offline' };
  }

  return resolved;
}

const FALLBACK_CHAMPIONS = [
  { id: 103, key: 'Ahri', name: 'Ahri', title: 'the Nine-Tailed Fox', tags: ['Mage', 'Assassin'] },
  { id: 84, key: 'Akali', name: 'Akali', title: 'the Rogue Assassin', tags: ['Assassin'] },
  { id: 12, key: 'Alistar', name: 'Alistar', title: 'the Minotaur', tags: ['Tank', 'Support'] },
  { id: 22, key: 'Ashe', name: 'Ashe', title: 'the Frost Archer', tags: ['Marksman', 'Support'] },
  { id: 51, key: 'Caitlyn', name: 'Caitlyn', title: 'the Sheriff of Piltover', tags: ['Marksman'] },
  { id: 122, key: 'Darius', name: 'Darius', title: 'the Hand of Noxus', tags: ['Fighter', 'Tank'] },
  { id: 81, key: 'Ezreal', name: 'Ezreal', title: 'the Prodigal Explorer', tags: ['Marksman', 'Mage'] },
  { id: 86, key: 'Garen', name: 'Garen', title: 'The Might of Demacia', tags: ['Fighter', 'Tank'] },
  { id: 222, key: 'Jinx', name: 'Jinx', title: 'the Loose Cannon', tags: ['Marksman'] },
  { id: 145, key: 'Kaisa', name: "Kai'Sa", title: 'Daughter of the Void', tags: ['Marksman', 'Mage'] },
  { id: 64, key: 'LeeSin', name: 'Lee Sin', title: 'the Blind Monk', tags: ['Fighter', 'Assassin'] },
  { id: 99, key: 'Lux', name: 'Lux', title: 'the Lady of Luminosity', tags: ['Mage', 'Support'] },
  { id: 25, key: 'Morgana', name: 'Morgana', title: 'the Fallen', tags: ['Mage', 'Support'] },
  { id: 412, key: 'Thresh', name: 'Thresh', title: 'the Chain Warden', tags: ['Support', 'Tank'] },
  { id: 157, key: 'Yasuo', name: 'Yasuo', title: 'the Unforgiven', tags: ['Fighter', 'Assassin'] },
  { id: 238, key: 'Zed', name: 'Zed', title: 'the Master of Shadows', tags: ['Assassin'] }
].map((c) => ({
  ...c,
  icon: `https://ddragon.leagueoflegends.com/cdn/${FALLBACK_VERSION}/img/champion/${c.key}.png`,
  splash: `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${c.key}_0.jpg`
}));

const FALLBACK_SPELLS = [
  { id: 4, key: 'SummonerFlash', name: 'Flash', description: 'Teleports your champion a short distance toward your cursor.' },
  { id: 14, key: 'SummonerDot', name: 'Ignite', description: 'Ignites target enemy champion, dealing true damage over 5 seconds.' },
  { id: 12, key: 'SummonerTeleport', name: 'Teleport', description: 'After channeling, teleports your champion to target allied structure.' },
  { id: 11, key: 'SummonerSmite', name: 'Smite', description: 'Deals true damage to target epic, large, or medium monster.' },
  { id: 7, key: 'SummonerHeal', name: 'Heal', description: 'Restores Health and grants Move Speed to you and target allied champion.' },
  { id: 21, key: 'SummonerBarrier', name: 'Barrier', description: 'Shields your champion from damage for 2.5 seconds.' },
  { id: 3, key: 'SummonerExhaust', name: 'Exhaust', description: 'Exhausts target enemy champion, reducing Move Speed and damage dealt.' },
  { id: 6, key: 'SummonerHaste', name: 'Ghost', description: 'Grants Move Speed and ignores unit collision.' },
  { id: 1, key: 'SummonerBoost', name: 'Cleanse', description: 'Removes all disables and summoner spell debuffs affecting your champion.' }
].map((s) => ({
  id: s.id,
  name: s.name,
  description: s.description,
  icon: `https://ddragon.leagueoflegends.com/cdn/${FALLBACK_VERSION}/img/spell/${s.key}.png`
}));

const FALLBACK_RUNE_TREES = [
  {
    id: 8000,
    key: 'Precision',
    name: 'Precision',
    icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/7201_Precision.png',
    slots: [[
      { id: 8005, name: 'Press the Attack', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Precision/PressTheAttack/PressTheAttack.png' },
      { id: 8008, name: 'Lethal Tempo', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Precision/LethalTempo/LethalTempoTemp.png' },
      { id: 8021, name: 'Fleet Footwork', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Precision/FleetFootwork/FleetFootwork.png' },
      { id: 8010, name: 'Conqueror', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Precision/Conqueror/Conqueror.png' }
    ]]
  },
  {
    id: 8100,
    key: 'Domination',
    name: 'Domination',
    icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/7200_Domination.png',
    slots: [[
      { id: 8112, name: 'Electrocute', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Domination/Electrocute/Electrocute.png' },
      { id: 8128, name: 'Dark Harvest', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Domination/DarkHarvest/DarkHarvest.png' },
      { id: 9923, name: 'Hail of Blades', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Domination/HailOfBlades/HailOfBlades.png' }
    ]]
  },
  {
    id: 8200,
    key: 'Sorcery',
    name: 'Sorcery',
    icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/7202_Sorcery.png',
    slots: [[
      { id: 8214, name: 'Summon Aery', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Sorcery/SummonAery/SummonAery.png' },
      { id: 8229, name: 'Arcane Comet', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Sorcery/ArcaneComet/ArcaneComet.png' },
      { id: 8230, name: 'Phase Rush', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Sorcery/PhaseRush/PhaseRush.png' }
    ]]
  },
  {
    id: 8400,
    key: 'Resolve',
    name: 'Resolve',
    icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/7204_Resolve.png',
    slots: [[
      { id: 8437, name: 'Grasp of the Undying', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Resolve/GraspOfTheUndying/GraspOfTheUndying.png' },
      { id: 8439, name: 'Aftershock', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Resolve/VeteranAftershock/VeteranAftershock.png' },
      { id: 8465, name: 'Guardian', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Resolve/Guardian/Guardian.png' }
    ]]
  },
  {
    id: 8300,
    key: 'Inspiration',
    name: 'Inspiration',
    icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/7203_Whimsy.png',
    slots: [[
      { id: 8351, name: 'Glacial Augment', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Inspiration/GlacialAugment/GlacialAugment.png' },
      { id: 8360, name: 'Unsealed Spellbook', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Inspiration/UnsealedSpellbook/UnsealedSpellbook.png' },
      { id: 8369, name: 'First Strike', icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Inspiration/FirstStrike/FirstStrike.png' }
    ]]
  }
];

async function fetchJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function loadStaticData() {
  try {
    const versions = await fetchJson('https://ddragon.leagueoflegends.com/api/versions.json');
    const version = Array.isArray(versions) && versions.length > 0 ? versions[0] : FALLBACK_VERSION;

    const [champPayload, spellPayload, runesPayload, itemPayload] = await Promise.all([
      fetchJson(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion.json`),
      fetchJson(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/summoner.json`),
      fetchJson(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/runesReforged.json`),
      fetchJson(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/item.json`).catch(() => null)
    ]);

    const champions = Object.values(champPayload.data)
      .map((c) => ({
        id: Number(c.key),
        key: c.id,
        name: c.name,
        title: c.title,
        tags: c.tags || [],
        info: {
          attack: c.info?.attack || 0,
          magic: c.info?.magic || 0,
          defense: c.info?.defense || 0
        },
        icon: `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${c.image.full}`,
        splash: `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${c.id}_0.jpg`
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const summonerSpells = Object.values(spellPayload.data)
      .filter((s) => PLAYABLE_SPELL_IDS.has(Number(s.key)))
      .map((s) => ({
        id: Number(s.key),
        name: s.name,
        description: s.description,
        icon: `https://ddragon.leagueoflegends.com/cdn/${version}/img/spell/${s.image.full}`
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const runeTrees = Array.isArray(runesPayload)
      ? runesPayload.map((t) => ({
          id: t.id,
          key: t.key,
          name: t.name,
          icon: `https://ddragon.leagueoflegends.com/cdn/img/${t.icon}`,
          slots: (t.slots || []).map((s) =>
            (s.runes || []).map((r) => ({
              id: r.id,
              name: r.name,
              icon: `https://ddragon.leagueoflegends.com/cdn/img/${r.icon}`
            }))
          )
        }))
      : FALLBACK_RUNE_TREES;

    const adaptiveItems = resolveAdaptiveItems(itemPayload?.data);
    const healedSlots = Object.entries(adaptiveItems).filter(
      ([, v]) => v.source !== 'preferred' && v.source !== 'offline'
    );
    if (healedSlots.length > 0) {
      console.warn(
        '[ddragon] Self-healed adaptive items:',
        healedSlots.map(([slot, v]) => `${slot}->${v.name}(${v.id}, ${v.source})`).join(', ')
      );
    }

    return {
      version,
      champions,
      summonerSpells,
      runeTrees,
      adaptiveItems,
      offlineFallback: false
    };
  } catch (err) {
    console.warn('[ddragon] Failed to fetch Data Dragon, using built-in fallback:', err.message);
    return {
      version: FALLBACK_VERSION,
      champions: FALLBACK_CHAMPIONS,
      summonerSpells: FALLBACK_SPELLS,
      runeTrees: FALLBACK_RUNE_TREES,
      adaptiveItems: resolveAdaptiveItems(null),
      offlineFallback: true
    };
  }
}
