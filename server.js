// Balloon Festival — TikTok LIVE overlay server
// Run: npm install && npm start   → open http://localhost:3000/control.html
import express from 'express';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent } from 'tiktok-live-connector';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || __dirname;
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch {}
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const GAMES = ['balloon', 'teashop', 'nightmarket', 'concert', 'rocket', 'redcarpet', 'painter', 'dj', 'airport', 'spacestation3d', 'train3d', 'airport3d', 'talent'];

const DEFAULTS = { username: '', game: 'balloon', lang: 'mm', seats: 30, admitEvery: 4, lite: false, sound: true, music: 40, voice: true, voiceGender: 'female', readComments: false, signApiKey: '' };
let settings = { ...DEFAULTS };
try { settings = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) }; } catch {}
if (process.env.EULER_API_KEY) settings.signApiKey = process.env.EULER_API_KEY;
const saveSettings = () => { try { fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2)); } catch (e) { console.error('save settings', e.message); } };
const publicSettings = () => { const { signApiKey, username, ...rest } = settings; return rest; };

const app = express();
app.use(express.json());
// Password lock for the control panel (only when ADMIN_PASSWORD is set, e.g. on the VPS)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const needsLock = req => req.path === '/' || req.path.startsWith('/control') || req.path === '/api/status' || (req.method !== 'GET' && req.path.startsWith('/api/'));
app.use((req, res, next) => {
  if (!ADMIN_PASSWORD || !needsLock(req)) return next();
  const h = req.headers.authorization || '';
  const pass = h.startsWith('Basic ') ? Buffer.from(h.slice(6), 'base64').toString().split(':').slice(1).join(':') : '';
  if (pass === ADMIN_PASSWORD) return next();
  res.set('WWW-Authenticate', 'Basic realm="LIVE Games", charset="UTF-8"').status(401).send('Password required');
});
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (_req, res) => res.redirect('/control.html'));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const controls = new Set();

function broadcast(msg) {
  const data = JSON.stringify(msg);
  for (const c of wss.clients) if (c.readyState === 1) c.send(data);
}
const log = [];
function pushLog(line) {
  const entry = { t: Date.now(), line };
  log.push(entry); if (log.length > 200) log.shift();
  broadcast({ type: 'log', entry });
}

wss.on('connection', ws => {
  ws.send(JSON.stringify({ type: 'settings', settings: publicSettings() }));
  ws.send(JSON.stringify({ type: 'status', status: statusObj() }));
});

/* ---------- TikTok connection ---------- */
let conn = null;
let status = { state: 'idle', message: 'Not connected', viewers: 0, since: null };
const statusObj = () => ({ ...status, username: settings.username });
function setStatus(s) { status = { ...status, ...s }; broadcast({ type: 'status', status: statusObj() }); }

const userOf = u => ({
  id: String(u?.uniqueId || u?.userId || 'guest'),
  name: String(u?.nickname || u?.uniqueId || 'guest').slice(0, 30),
  pic: u?.profilePicture?.url?.[0] || u?.profilePictureMedium?.url?.[0] || '',
  picBig: u?.profilePictureLarge?.url?.[0] || u?.profilePictureMedium?.url?.[0] || u?.profilePicture?.url?.[0] || ''
});

// likes arrive very often: batch them per user each second
const likeBuf = new Map();
setInterval(() => {
  for (const [id, v] of likeBuf) broadcast({ type: 'like', user: v.user, count: v.count });
  likeBuf.clear();
}, 1000);

function emit(evt) { broadcast(evt); }

async function connectTikTok(username) {
  await disconnectTikTok();
  settings.username = username.replace(/^@/, '').trim();
  saveSettings();
  setStatus({ state: 'connecting', message: `Connecting to @${settings.username}…` });
  const opts = { enableExtendedGiftInfo: true };
  if (settings.signApiKey) opts.signApiKey = settings.signApiKey;
  conn = new TikTokLiveConnection(settings.username, opts);

  conn.on(WebcastEvent.CHAT, d => { const user = userOf(d.user); emit({ type: 'comment', user, text: String(d.comment || '').slice(0, 80) }); pushLog(`💬 ${user.name}: ${d.comment}`); });
  conn.on(WebcastEvent.MEMBER, d => { const user = userOf(d.user); emit({ type: 'join', user }); });
  conn.on(WebcastEvent.LIKE, d => {
    const user = userOf(d.user); const k = user.id;
    const cur = likeBuf.get(k) || { user, count: 0 }; cur.count += Number(d.likeCount || 1); likeBuf.set(k, cur);
  });
  conn.on(WebcastEvent.FOLLOW, d => { const user = userOf(d.user); emit({ type: 'follow', user }); pushLog(`⭐ ${user.name} followed`); });
  conn.on(WebcastEvent.SHARE, d => { const user = userOf(d.user); emit({ type: 'share', user }); pushLog(`🔗 ${user.name} shared`); });
  conn.on(WebcastEvent.GIFT, d => {
    const g = d.giftDetails || {};
    const ext = d.extendedGiftInfo || {};
    if (g.giftType === 1 && !d.repeatEnd) return; // streak still running: wait for the final event
    const user = userOf(d.user);
    const coins = Number(g.diamondCount || ext.diamond_count || 1);
    const repeat = Number(d.repeatCount || 1);
    const name = g.giftName || ext.name || `Gift ${d.giftId}`;
    emit({ type: 'gift', user, gift: { name, coins, repeat, emoji: '🎁' } });
    pushLog(`🎁 ${user.name} sent ${name} ×${repeat} (${coins * repeat} coins)`);
  });
  conn.on(WebcastEvent.ROOM_USER, d => { if (d.viewerCount != null) setStatus({ viewers: d.viewerCount }); });
  conn.on(WebcastEvent.STREAM_END, () => { setStatus({ state: 'ended', message: 'LIVE ended' }); pushLog('■ LIVE ended'); });
  conn.on('disconnected', () => { if (status.state === 'connected') { setStatus({ state: 'reconnecting', message: 'Disconnected — retrying in 10s' }); setTimeout(() => { if (status.state === 'reconnecting') connectTikTok(settings.username).catch(() => {}); }, 10000); } });
  conn.on('error', e => pushLog(`⚠️ ${e?.message || e}`));

  try {
    const state = await conn.connect();
    setStatus({ state: 'connected', message: `Connected to @${settings.username}`, since: Date.now() });
    pushLog(`✅ Connected (room ${state?.roomId || '?'})`);
  } catch (e) {
    const msg = e?.name === 'UserOfflineError' ? `@${settings.username} is not LIVE right now` : (e?.message || String(e));
    setStatus({ state: 'error', message: msg });
    pushLog(`❌ ${msg}`);
    conn = null;
    throw e;
  }
}
async function disconnectTikTok() {
  if (conn) { try { await conn.disconnect(); } catch {} conn = null; }
  setStatus({ state: 'idle', message: 'Not connected', viewers: 0, since: null });
}


/* ---------- announcer voice (Microsoft Edge neural voices) ---------- */
const VOICES = { mm: { female: 'my-MM-NilarNeural', male: 'my-MM-ThihaNeural' }, en: { female: 'en-US-AriaNeural', male: 'en-US-GuyNeural' } };
const ttsCache = new Map();
const xml = t => t.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
async function synth(text, voice) {
  const key = voice + '|' + text;
  if (ttsCache.has(key)) return ttsCache.get(key);
  const tts = new MsEdgeTTS({ connectionTimeoutMs: 8000, synthesisTimeoutMs: 15000 });
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const buf = await new Promise((resolve, reject) => {
      const chunks = []; const { audioStream } = tts.toStream(xml(text), { rate: '+8%' });
      audioStream.on('data', d => chunks.push(d)); audioStream.on('error', reject);
      audioStream.on('close', () => chunks.length ? resolve(Buffer.concat(chunks)) : reject(new Error('empty audio')));
    });
    ttsCache.set(key, buf); if (ttsCache.size > 400) ttsCache.delete(ttsCache.keys().next().value);
    return buf;
  } finally { try { tts.close(); } catch {} }
}
app.get('/api/tts', async (req, res) => {
  const text = String(req.query.text || '').slice(0, 220).trim();
  const lang = req.query.lang === 'en' ? 'en' : 'mm', gender = req.query.g === 'male' ? 'male' : 'female';
  if (!text) return res.status(400).end();
  try { const buf = await synth(text, VOICES[lang][gender]); res.set('Cache-Control', 'public, max-age=86400').type('audio/mpeg').send(buf); }
  catch (e) { res.status(503).json({ error: 'tts unavailable', detail: String(e?.message || e) }); }
});

/* ---------- API ---------- */
app.get('/api/ping', (_req, res) => res.json({ app: 'balloon', ok: true }));
app.get('/api/status', (_req, res) => res.json({ status: statusObj(), settings: { ...publicSettings(), username: settings.username, hasKey: !!settings.signApiKey }, log }));
app.post('/api/connect', async (req, res) => {
  const u = String(req.body?.username || settings.username || '').trim();
  if (!u) return res.status(400).json({ error: 'username required' });
  try { await connectTikTok(u); res.json({ ok: true }); } catch (e) { res.status(500).json({ error: status.message }); }
});
app.post('/api/disconnect', async (_req, res) => { await disconnectTikTok(); res.json({ ok: true }); });
app.post('/api/settings', (req, res) => {
  const b = req.body || {};
  for (const k of ['lang', 'lite', 'sound', 'voice', 'readComments']) if (k in b) settings[k] = b[k];
  if ('music' in b) settings.music = Math.max(0, Math.min(100, Number(b.music) || 0));
  if ('voiceGender' in b && ['female', 'male'].includes(b.voiceGender)) settings.voiceGender = b.voiceGender;
  if ('game' in b && GAMES.includes(b.game)) settings.game = b.game;
  if ('seats' in b) settings.seats = Math.max(5, Math.min(100, Number(b.seats) || 30));
  if ('admitEvery' in b) settings.admitEvery = Math.max(1, Math.min(15, Number(b.admitEvery) || 4));
  if ('signApiKey' in b && typeof b.signApiKey === 'string') settings.signApiKey = b.signApiKey.trim();
  saveSettings();
  broadcast({ type: 'settings', settings: publicSettings() });
  res.json({ ok: true });
});
app.post('/api/control', (req, res) => { broadcast({ type: 'control', action: String(req.body?.action || '') }); res.json({ ok: true }); });
// test events: same shape as real TikTok events
app.post('/api/test', (req, res) => {
  const e = req.body || {};
  if (!e.type) return res.status(400).json({ error: 'type required' });
  emit(e);
  if (e.type === 'gift') pushLog(`🧪 ${e.user?.name} sent ${e.gift?.name} (${(e.gift?.coins || 1) * (e.gift?.repeat || 1)} coins)`);
  res.json({ ok: true });
});

server.on('error', e => { if (e.code === 'EADDRINUSE') { console.log(`\n⚠️  Port ${PORT} is already in use — the server is probably already running.\n   Open http://localhost:${PORT}/control.html\n`); process.exit(0); } throw e; });
server.listen(PORT, () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log('\n🎈 Balloon Festival server is running');
  console.log(`   Control panel : http://localhost:${PORT}/control.html`);
  console.log(`   Overlay (OBS) : http://localhost:${PORT}/overlay.html   (1080 x 1920)`);
  for (const ip of ips) console.log(`   Phone / LAN   : http://${ip}:${PORT}/overlay.html`);
  console.log('');
});
