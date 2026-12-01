import fs from 'node:fs/promises';
import { ADAPTIVE_ITEM_SPECS, resolveAdaptiveItems } from '../src/ddragon.js';
import { DRAFTCOACH_CHAMPION_KEY_SETS, ROLE_RUNE_PRESETS } from '../src/draftcoach.js';

const STAT_SHARD_IDS = [5001, 5005, 5007, 5008, 5010, 5011, 5013];

function parseArgs(argv) {
  let markdown = false;
  let outPath = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--markdown') markdown = true;
    else if (argv[i] === '--out' && argv[i + 1]) {
      outPath = argv[i + 1];
      i += 1;
    }
  }
  return { markdown, outPath };
}

async function fetchJson(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function formatReport({ version, issues, notes, stats, markdown }) {
  if (markdown) {
    const lines = [
      `## League Patch Watch — Patch \`${version}\``,
      '',
      `- **Adaptive Items Checked**: ${stats.itemsChecked}`,
      `- **Rune Presets Checked**: ${stats.presetsChecked}`,
      `- **Stat Shards Checked**: ${stats.shardsChecked}${stats.shardsSkipped ? ' (skipped — CommunityDragon unreachable)' : ''}`,
      `- **Curated Champion Keys Checked**: ${stats.champKeysChecked} (across ${stats.totalLiveChamps} live champions)`,
      ''
    ];
    if (issues.length === 0) {
      lines.push('✅ **No patch drift detected.** All hardcoded item IDs, rune presets, stat shards, and champion keys match live Data Dragon.');
    } else {
      lines.push(`⚠️ **Detected ${issues.length} patch drift item(s):**`, '');
      for (const issue of issues) lines.push(`- ${issue}`);
      lines.push('', 'Update the preferred IDs/keys in `src/ddragon.js`, `src/draftcoach.js`, or `public/app.js` if needed.');
    }
    if (notes.length > 0) {
      lines.push('', '### Notes', '');
      for (const note of notes) lines.push(`- ${note}`);
    }
    return lines.join('\n');
  }

  const lines = [
    `[patch-check] Live Data Dragon patch: ${version}`,
    `[patch-check] Checked ${stats.itemsChecked} adaptive items, ${stats.presetsChecked} rune presets, ${stats.shardsChecked} stat shards${stats.shardsSkipped ? ' (skipped)' : ''}, ${stats.champKeysChecked} curated champion keys (${stats.totalLiveChamps} live champs).`
  ];
  if (issues.length === 0) {
    lines.push('[patch-check] OK: 0 drift issues found.');
  } else {
    lines.push(`[patch-check] DRIFT DETECTED (${issues.length}):`);
    for (const issue of issues) lines.push(`  - ${issue}`);
  }
  for (const note of notes) lines.push(`[patch-check] Note: ${note}`);
  return lines.join('\n');
}

async function main() {
  const { markdown, outPath } = parseArgs(process.argv.slice(2));
  const versions = await fetchJson('https://ddragon.leagueoflegends.com/api/versions.json');
  const version = Array.isArray(versions) && versions[0] ? versions[0] : null;
  if (!version) throw new Error('Empty versions.json from Data Dragon');

  const [champPayload, itemPayload, runesPayload] = await Promise.all([
    fetchJson(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion.json`),
    fetchJson(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/item.json`),
    fetchJson(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/runesReforged.json`)
  ]);

  let perksPayload = null;
  try {
    perksPayload = await fetchJson(
      'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perks.json'
    );
  } catch (err) {
    perksPayload = { __error: err.message };
  }

  const issues = [];
  const notes = [];

  // 1. Adaptive Counter-Items
  const resolvedItems = resolveAdaptiveItems(itemPayload?.data);
  for (const spec of ADAPTIVE_ITEM_SPECS) {
    const resolved = resolvedItems[spec.slot];
    if (!resolved || resolved.source !== 'preferred') {
      const target = resolved ? `${resolved.name} (${resolved.id}, source: ${resolved.source})` : 'unresolved';
      issues.push(`Adaptive item \`${spec.slot}\`: preferred ${spec.name} (${spec.id}) is unavailable on SR -> ${target}`);
    }
  }

  // 2. Rune Trees & Keystones
  const treeMap = new Map((Array.isArray(runesPayload) ? runesPayload : []).map((t) => [t.key, t]));
  const presetEntries = Object.entries(ROLE_RUNE_PRESETS);
  for (const [role, preset] of presetEntries) {
    const primary = treeMap.get(preset.primaryKey);
    const sub = treeMap.get(preset.subKey);
    if (!primary) {
      issues.push(`Rune preset \`${role}\`: primary tree \`${preset.primaryKey}\` missing in runesReforged.json`);
      continue;
    }
    if (!sub) {
      issues.push(`Rune preset \`${role}\`: secondary tree \`${preset.subKey}\` missing in runesReforged.json`);
    }
    const keystones = primary.slots?.[0]?.runes || [];
    if (!keystones.some((r) => r.name === preset.keystone)) {
      issues.push(`Rune preset \`${role}\`: keystone \`${preset.keystone}\` missing in tree \`${preset.primaryKey}\``);
    }
  }

  // 3. Stat Shards (CommunityDragon perks.json)
  let shardsChecked = 0;
  let shardsSkipped = false;
  if (Array.isArray(perksPayload)) {
    const perkIds = new Set(perksPayload.map((p) => Number(p.id)));
    shardsChecked = STAT_SHARD_IDS.length;
    for (const shardId of STAT_SHARD_IDS) {
      if (!perkIds.has(shardId)) {
        issues.push(`Stat shard ID \`${shardId}\` missing in CommunityDragon perks.json`);
      }
    }
  } else {
    shardsSkipped = true;
    notes.push(`Skipped stat shard check (${perksPayload?.__error || 'unavailable'}).`);
  }

  // 4. Curated Champion Keys
  const liveChamps = champPayload?.data || {};
  const liveKeys = new Set(Object.keys(liveChamps));
  let champKeysChecked = 0;
  for (const [setName, keys] of Object.entries(DRAFTCOACH_CHAMPION_KEY_SETS)) {
    for (const key of keys) {
      champKeysChecked += 1;
      if (!liveKeys.has(key)) {
        issues.push(`Champion key \`${key}\` in \`${setName}\` not found in live champion.json`);
      }
    }
  }

  const report = formatReport({
    version,
    issues,
    notes,
    stats: {
      itemsChecked: ADAPTIVE_ITEM_SPECS.length,
      presetsChecked: presetEntries.length,
      shardsChecked,
      shardsSkipped,
      champKeysChecked,
      totalLiveChamps: liveKeys.size
    },
    markdown
  });

  console.log(report);
  if (outPath) {
    await fs.writeFile(outPath, `${report}\n`, 'utf8');
  }
  process.exit(issues.length > 0 ? 2 : 0);
}

main().catch((err) => {
  console.error(`[patch-check] Fatal error: ${err.message}`);
  process.exit(1);
});
