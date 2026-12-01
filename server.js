import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import QRCode from 'qrcode';
import { WebSocketServer } from 'ws';

import { loadStaticData } from './src/ddragon.js';
import { LCUClient } from './src/lcu.js';
import { DemoController } from './src/demo.js';
import { LiveGameClient } from './src/livegame.js';
import { analyzeDraftCoach } from './src/draftcoach.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const sessionToken = process.env.APP_TOKEN || crypto.randomBytes(8).toString('hex');

function isLocalAddress(addr = '') {
  return ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(addr);
}

function isAuthorized(req) {
  const remoteAddr = req.ip || req.socket?.remoteAddress || '';
  if (isLocalAddress(remoteAddr)) return true;

  const headerToken = req.headers['x-hextech-token'];
  if (headerToken === sessionToken) return true;

  try {
    const u = new URL(req.url, 'http://localhost');
    if (u.searchParams.get('token') === sessionToken) return true;
  } catch {
    // ignore malformed URL
  }
  return false;
}

function scoreInterface(name, address) {
  let score = 0;
  const lowerName = name.toLowerCase();

  if (
    /vethernet|virtualbox|vbox|vmware|wsl|hyper-v|docker|loopback|nordlynx|wireguard|zerotier/.test(lowerName) ||
    address.startsWith('192.168.56.') ||
    address.startsWith('169.254.')
  ) {
    score -= 100;
  }

  if (/wi-fi|wifi|wlan|wireless/.test(lowerName)) {
    score += 30;
  } else if (/ethernet/.test(lowerName)) {
    score += 10;
  }

  if (address.startsWith('192.168.')) score += 20;
  else if (address.startsWith('10.')) score += 18;
  else if (/^172\.(1[6-9]|2\d|3[01])\./.test(address)) score += 15;

  return score;
}

function getLanCandidates() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const [name, list] of Object.entries(nets)) {
    if (!list) continue;
    for (const iface of list) {
      if (iface.family === 'IPv4' && !iface.internal) {
        candidates.push({
          name,
          address: iface.address,
          score: scoreInterface(name, iface.address)
        });
      }
    }
  }

  if (process.env.HOST_IP) {
    candidates.unshift({
      name: 'HOST_IP',
      address: process.env.HOST_IP,
      score: 999
    });
  }

  candidates.sort((a, b) => b.score - a.score);

  if (candidates.length === 0) {
    candidates.push({ name: 'localhost', address: '127.0.0.1', score: 0 });
  }

  return candidates;
}

const rawCandidates = getLanCandidates();
const lanCandidates = await Promise.all(
  rawCandidates.map(async (c) => {
    const url = `http://${c.address}:${PORT}/?token=${sessionToken}`;
    const qr = await QRCode.toDataURL(url, {
      width: 240,
      margin: 2,
      color: {
        dark: '#F0E6D2',
        light: '#010A13'
      }
    });
    return {
      name: c.name,
      address: c.address,
      url,
      qrDataUrl: qr
    };
  })
);

const lanUrl = lanCandidates[0].url;
const qrDataUrl = lanCandidates[0].qrDataUrl;

const SETTINGS_PATH = path.join(__dirname, '.hextech-settings.json');
const DEFAULT_SETTINGS = {
  autoAccept: false,
  afkBackup: {
    enabled: false,
    bans: [238, 157],
    picks: [222, 51],
    triggerSeconds: 4
  }
};

function loadSettings() {
  try {
    const raw = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8'));
    return {
      autoAccept: Boolean(raw.autoAccept),
      afkBackup: {
        enabled: Boolean(raw.afkBackup?.enabled),
        bans: Array.isArray(raw.afkBackup?.bans) ? raw.afkBackup.bans.map(Number) : DEFAULT_SETTINGS.afkBackup.bans,
        picks: Array.isArray(raw.afkBackup?.picks) ? raw.afkBackup.picks.map(Number) : DEFAULT_SETTINGS.afkBackup.picks,
        triggerSeconds: Math.max(2, Number(raw.afkBackup?.triggerSeconds || 4))
      }
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

function saveSettings() {
  try {
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify({ autoAccept, afkBackup }, null, 2), 'utf8');
  } catch {
    // non-fatal if read-only filesystem
  }
}

const initialSettings = loadSettings();
const staticData = await loadStaticData();
const lcu = new LCUClient();
const demo = new DemoController();
demo.setStaticData(staticData);
const liveGame = new LiveGameClient(lcu, staticData);
let autoAccept = initialSettings.autoAccept;
let afkBackup = initialSettings.afkBackup;
lcu.setAutoAccept(autoAccept);
demo.setAutoAccept(autoAccept);
lcu.setAfkBackup(afkBackup);
demo.setAfkBackup(afkBackup);

function buildPublicState() {
  const isDemo = demo.isActive();
  const activeState = isDemo ? demo.getState() : lcu.getState();
  const draftCoach = activeState.champSelect
    ? analyzeDraftCoach(activeState.champSelect, staticData, activeState.pickableIds)
    : null;
  return {
    mode: isDemo ? 'demo' : 'live',
    autoAccept,
    afkBackup,
    lanUrl,
    qrDataUrl,
    lanCandidates,
    ...activeState,
    draftCoach,
    champSelectAnalysis: draftCoach ? draftCoach.alerts : [],
    liveGame: isDemo ? activeState.liveGame : liveGame.getState()
  };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', (req, res, next) => {
  if (!isAuthorized(req)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized — scan the QR code on your PC' });
  }
  next();
});

app.get('/api/state', (_req, res) => {
  res.json(buildPublicState());
});

app.get('/api/static', (_req, res) => {
  res.json(staticData);
});

async function dispatchAction(res, demoFn, lcuFn) {
  try {
    if (demo.isActive()) {
      const result = demoFn();
      const ok = result.status === 204;
      return res.status(ok ? 200 : result.status).json(
        ok ? { ok: true } : { ok: false, error: result.data?.message || `Action unavailable (${result.status})` }
      );
    }
    const result = await lcuFn();
    const ok = result.status >= 200 && result.status < 300;
    if (!ok) {
      return res.status(result.status).json({
        ok: false,
        error: result.data?.message || `League Client error (${result.status})`,
        data: result.data
      });
    }
    res.status(200).json({ ok: true, data: result.data });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
}

app.post('/api/ready-check/accept', (_req, res) =>
  dispatchAction(res, () => demo.acceptReadyCheck(), () => lcu.acceptReadyCheck())
);

app.post('/api/ready-check/decline', (_req, res) =>
  dispatchAction(res, () => demo.declineReadyCheck(), () => lcu.declineReadyCheck())
);

app.post('/api/champ-select/action', (req, res) => {
  const { actionId, championId, completed } = req.body || {};
  if (actionId === undefined || championId === undefined) {
    return res.status(400).json({ ok: false, error: 'actionId and championId are required' });
  }
  return dispatchAction(
    res,
    () => demo.updateAction(actionId, championId, Boolean(completed)),
    () => lcu.updateChampSelectAction(actionId, championId, Boolean(completed))
  );
});

app.post('/api/champ-select/spells', (req, res) => {
  const { spell1Id, spell2Id } = req.body || {};
  if (spell1Id === undefined || spell2Id === undefined) {
    return res.status(400).json({ ok: false, error: 'spell1Id and spell2Id are required' });
  }
  return dispatchAction(
    res,
    () => demo.updateSpells(spell1Id, spell2Id),
    () => lcu.updateMySelection(spell1Id, spell2Id)
  );
});

app.post('/api/champ-select/runes/refresh', async (_req, res) => {
  try {
    if (demo.isActive()) {
      const st = demo.getState();
      return res.json({ ok: true, runePages: st.runePages, currentRunePageId: st.currentRunePageId });
    }
    const data = await lcu.syncRuneState();
    res.json({ ok: true, ...data });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

app.post('/api/champ-select/runes/select', (req, res) => {
  const { pageId } = req.body || {};
  if (pageId === undefined) {
    return res.status(400).json({ ok: false, error: 'pageId is required' });
  }
  return dispatchAction(
    res,
    () => demo.selectRunePage(pageId),
    () => lcu.selectRunePage(pageId)
  );
});

app.post('/api/champ-select/runes/update', (req, res) => {
  const { pageId, page } = req.body || {};
  if (pageId === undefined || !page) {
    return res.status(400).json({ ok: false, error: 'pageId and page are required' });
  }
  return dispatchAction(
    res,
    () => demo.updateRunePage(pageId, page),
    () => lcu.updateRunePage(pageId, page)
  );
});

app.post('/api/champ-select/skins/refresh', async (_req, res) => {
  try {
    if (demo.isActive()) {
      return res.json({ ok: true, ownedSkins: demo.syncSkins() });
    }
    const ownedSkins = await lcu.syncSkins();
    res.json({ ok: true, ownedSkins });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

app.post('/api/champ-select/skins/select', (req, res) => {
  const { skinId } = req.body || {};
  if (skinId === undefined) {
    return res.status(400).json({ ok: false, error: 'skinId is required' });
  }
  return dispatchAction(
    res,
    () => demo.selectSkin(skinId),
    () => lcu.selectSkin(skinId)
  );
});

app.post('/api/champ-select/swap', (req, res) => {
  const { kind, id, accept } = req.body || {};
  if (!kind || id === undefined) {
    return res.status(400).json({ ok: false, error: 'kind and id are required' });
  }
  return dispatchAction(
    res,
    () => (kind === 'trade' ? demo.respondTrade(id, Boolean(accept)) : demo.respondPickOrderSwap(id, Boolean(accept))),
    () => (kind === 'trade' ? lcu.respondTrade(id, Boolean(accept)) : lcu.respondPickOrderSwap(id, Boolean(accept)))
  );
});

app.post('/api/champ-select/chat', (req, res) => {
  const { body } = req.body || {};
  if (!body || !String(body).trim()) {
    return res.status(400).json({ ok: false, error: 'Message cannot be empty' });
  }
  return dispatchAction(
    res,
    () => demo.sendChampSelectChat(body),
    () => lcu.sendChampSelectChat(body)
  );
});

app.post('/api/demo/start', (req, res) => {
  const phase = req.body?.phase || 'Matchmaking';
  demo.start(phase);
  res.json({ ok: true, state: buildPublicState() });
});

app.post('/api/demo/phase', (req, res) => {
  const phase = req.body?.phase || 'ReadyCheck';
  if (!demo.isActive()) {
    demo.start(phase);
  } else {
    demo.setPhase(phase);
  }
  res.json({ ok: true, state: buildPublicState() });
});

app.post('/api/demo/stop', (_req, res) => {
  demo.stop();
  res.json({ ok: true, state: buildPublicState() });
});

app.post('/api/queue/start', (_req, res) =>
  dispatchAction(res, () => demo.startQueue(), () => lcu.startQueue())
);

app.post('/api/queue/cancel', (_req, res) =>
  dispatchAction(res, () => demo.cancelQueue(), () => lcu.cancelQueue())
);

app.post('/api/settings/auto-accept', (req, res) => {
  autoAccept = Boolean(req.body?.enabled);
  lcu.setAutoAccept(autoAccept);
  demo.setAutoAccept(autoAccept);
  saveSettings();
  broadcastState();
  res.json({ ok: true, autoAccept });
});

app.post('/api/settings/afk-backup', (req, res) => {
  const body = req.body || {};
  afkBackup = {
    enabled: body.enabled !== undefined ? Boolean(body.enabled) : afkBackup.enabled,
    bans: Array.isArray(body.bans) ? body.bans.map(Number) : afkBackup.bans,
    picks: Array.isArray(body.picks) ? body.picks.map(Number) : afkBackup.picks,
    triggerSeconds: body.triggerSeconds !== undefined ? Math.max(2, Number(body.triggerSeconds)) : afkBackup.triggerSeconds
  };
  lcu.setAfkBackup(afkBackup);
  demo.setAfkBackup(afkBackup);
  saveSettings();
  broadcastState();
  res.json({ ok: true, afkBackup });
});

app.post('/api/game/play-again', (_req, res) =>
  dispatchAction(res, () => demo.playAgain(), () => lcu.playAgain())
);

app.post('/api/live-game/refresh', async (_req, res) => {
  try {
    if (demo.isActive()) {
      return res.json({ ok: true, liveGame: demo.getState().liveGame });
    }
    const state = await liveGame.refresh();
    res.json({ ok: true, liveGame: state });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

app.post('/api/shutdown', (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || '';
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip)) {
    return res.status(403).json({ ok: false, error: 'Localhost only' });
  }
  res.json({ ok: true });
  liveGame.stop();
  lcu.stop();
  demo.stop();
  wss.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
wss.on('error', () => {});

function broadcastState() {
  const payload = JSON.stringify({ type: 'state', data: buildPublicState() });
  for (const client of wss.clients) {
    if (client.readyState === 1) {
      client.send(payload);
    }
  }
}

wss.on('connection', (ws, req) => {
  if (!isAuthorized(req)) {
    ws.close(4001, 'Unauthorized');
    return;
  }
  ws.send(JSON.stringify({ type: 'state', data: buildPublicState() }));
});

lcu.on('state', (lcuState) => {
  if (!demo.isActive() && lcuState.gameflowPhase === 'InProgress') {
    liveGame.start();
  } else {
    liveGame.stop();
  }
  if (!demo.isActive()) broadcastState();
});

liveGame.on('state', () => {
  if (!demo.isActive()) broadcastState();
});

demo.on('state', (demoState) => {
  if (demo.isActive()) liveGame.stop();
  broadcastState();
});

lcu.start();

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    process.exit(0);
  }
  throw err;
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('  ================================================');
  console.log('   HEXTECH REMOTE — League of Legends LCU Companion');
  console.log('  ================================================');
  console.log(`   PC Browser : http://localhost:${PORT}`);
  console.log(`   Phone (LAN): ${lanUrl} (${lanCandidates[0].name})`);
  if (lanCandidates.length > 1) {
    lanCandidates.slice(1).forEach((c) => {
      console.log(`   Other NIC  : ${c.url} (${c.name})`);
    });
  }
  console.log(`   Data Dragon: v${staticData.version} (${staticData.champions.length} champions)`);
  console.log('  ================================================');
  console.log('');
});
