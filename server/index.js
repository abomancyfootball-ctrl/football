import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createSeedData } from './seed.js';
import {
  createRateLimiter,
  detectImageExtensionByMagicBytes,
  sanitizeCollectionItem,
  sanitizeId,
  sanitizeSettings,
  securityHeaders,
  stripDangerousKeys,
} from './security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SECRET_FILE = path.join(DATA_DIR, '.secret');
const AUTH_FILE = path.join(DATA_DIR, '.admin-auth.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';

// Load or generate persistent cryptographic HMAC secret
function loadSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 24) {
    return process.env.JWT_SECRET;
  }
  if (fs.existsSync(SECRET_FILE)) {
    const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
    if (existing.length >= 32) return existing;
  }
  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
  return generated;
}

const JWT_SECRET = loadSecret();

// Load or initialize hashed admin credentials (never exposed via any API)
function hashPassword(plain, salt = crypto.randomBytes(32).toString('hex')) {
  const hash = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  return { salt, hash };
}

function loadAuth() {
  if (fs.existsSync(AUTH_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
    } catch {
      // fall through to recreate
    }
  }
  const username = process.env.ADMIN_USERNAME || 'admin';
  const initialPassword = process.env.ADMIN_PASSWORD || 'abumansi2026';
  const { salt, hash } = hashPassword(initialPassword);
  const record = { username, salt, hash, tokenVersion: 1, updatedAt: new Date().toISOString() };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
  return record;
}

function saveAuth(record) {
  const tmp = `${AUTH_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(record, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, AUTH_FILE);
}

let adminAuth = loadAuth();

function verifyPassword(plain, authRecord) {
  if (typeof plain !== 'string' || !plain) return false;
  const derived = crypto.scryptSync(plain, authRecord.salt, 64);
  const stored = Buffer.from(authRecord.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    if (payload.ver !== adminAuth.tokenVersion) return null;
    return payload;
  } catch {
    return null;
  }
}

function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = createSeedData();
    saveDb(initial);
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    // Ensure new 5v5 tournament rule defaults exist on migrated DBs
    parsed.settings = {
      playersPerTeam: 5,
      subsTbd: true,
      maxSubstitutes: 3,
      matchDurationMinutes: 40,
      ...(parsed.settings || {}),
    };
    return parsed;
  } catch {
    const initial = createSeedData();
    saveDb(initial);
    return initial;
  }
}

function saveDb(data) {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

let db = loadDb();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// OWASP Security Headers
app.use(securityHeaders);

// Controlled CORS (allow same-origin, localhost dev, and local LAN phones)
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (/^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      if (process.env.ALLOWED_ORIGIN && origin === process.env.ALLOWED_ORIGIN) {
        return callback(null, true);
      }
      return callback(new Error('CORS origin blocked'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// Rate limiters
const globalLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxAttempts: 180,
  message: 'Too many requests from this IP. Please slow down.',
});

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxAttempts: 8,
  message: 'Too many login attempts. Locked for 15 minutes.',
});

app.use('/api', globalLimiter);
app.use(express.json({ limit: '7mb' }));

// Strip prototype pollution keys globally on incoming JSON
app.use((req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripDangerousKeys(req.body);
  }
  next();
});

// Serve uploaded images safely (prevent MIME sniffing + disable script execution)
app.use(
  '/uploads',
  (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'");
    next();
  },
  express.static(UPLOADS_DIR, { dotfiles: 'deny', index: false }),
);

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = payload;
  next();
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'abu-mansi-cup-api', timestamp: new Date().toISOString() });
});

// Secure Auth endpoints
app.post('/api/auth/login', loginLimiter, (req, res) => {
  const { username, password } = req.body || {};
  const userMatches =
    typeof username === 'string' &&
    username.length === adminAuth.username.length &&
    crypto.timingSafeEqual(Buffer.from(username), Buffer.from(adminAuth.username));

  if (!userMatches || !verifyPassword(password, adminAuth)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  const token = signToken({
    sub: adminAuth.username,
    role: 'admin',
    ver: adminAuth.tokenVersion,
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 3, // 3 days
  });
  res.json({ token, user: { username: adminAuth.username, role: 'admin' } });
});

app.get('/api/auth/verify', requireAuth, (req, res) => {
  res.json({ valid: true, user: { username: req.user.sub, role: 'admin' } });
});

app.post('/api/auth/logout', requireAuth, (_req, res) => {
  adminAuth.tokenVersion = (adminAuth.tokenVersion || 1) + 1;
  saveAuth(adminAuth);
  res.json({ loggedOut: true });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!verifyPassword(currentPassword, adminAuth)) {
    return res.status(403).json({ error: 'Current password is incorrect' });
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
    return res.status(400).json({ error: 'New password must be 8–128 characters' });
  }
  const { salt, hash } = hashPassword(newPassword);
  adminAuth = {
    ...adminAuth,
    salt,
    hash,
    tokenVersion: (adminAuth.tokenVersion || 1) + 1,
    updatedAt: new Date().toISOString(),
  };
  saveAuth(adminAuth);
  const token = signToken({
    sub: adminAuth.username,
    role: 'admin',
    ver: adminAuth.tokenVersion,
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 3,
  });
  res.json({ changed: true, token });
});

// Public full snapshot
app.get('/api/state', (_req, res) => {
  res.json(db);
});

// Strict validated CRUD routes
const COLLECTIONS = ['teams', 'players', 'matches', 'news', 'gallery', 'notifications', 'sponsors'];

for (const name of COLLECTIONS) {
  app.get(`/api/${name}`, (_req, res) => {
    res.json(db[name] || []);
  });

  app.post(`/api/${name}`, requireAuth, (req, res) => {
    const clean = sanitizeCollectionItem(name, req.body);
    if (!clean.id) {
      clean.id = `${name.slice(0, 2)}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    }
    db[name] = [clean, ...(db[name] || [])];
    saveDb(db);
    res.status(201).json(clean);
  });

  app.put(`/api/${name}/:id`, requireAuth, (req, res) => {
    const id = sanitizeId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const list = db[name] || [];
    const idx = list.findIndex((i) => i.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Item not found' });
    const merged = sanitizeCollectionItem(name, { ...list[idx], ...req.body, id });
    list[idx] = merged;
    db[name] = list;
    saveDb(db);
    res.json(merged);
  });

  app.delete(`/api/${name}/:id`, requireAuth, (req, res) => {
    const id = sanitizeId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const before = (db[name] || []).length;
    db[name] = (db[name] || []).filter((i) => i.id !== id);
    if (name === 'teams') {
      db.players = (db.players || []).filter((p) => p.teamId !== id);
    }
    if (db[name].length === before) return res.status(404).json({ error: 'Item not found' });
    saveDb(db);
    res.json({ deleted: true, id });
  });
}

// Settings endpoints
app.get('/api/settings', (_req, res) => {
  res.json(db.settings);
});

app.put('/api/settings', requireAuth, (req, res) => {
  db.settings = sanitizeSettings(req.body, db.settings);
  saveDb(db);
  res.json(db.settings);
});

// Hardened image upload endpoint (magic-byte verification + strict size cap)
app.post('/api/upload', requireAuth, (req, res) => {
  const { dataUrl, prefix = 'img' } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string') {
    return res.status(400).json({ error: 'Missing image data' });
  }
  const match = dataUrl.match(/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return res.status(400).json({ error: 'Invalid image format' });
  }
  const buf = Buffer.from(match[1], 'base64');
  if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
    return res.status(400).json({ error: 'Image must be under 5MB' });
  }
  const realExt = detectImageExtensionByMagicBytes(buf);
  if (!realExt) {
    return res.status(400).json({ error: 'File content is not a valid image' });
  }
  const safePrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'img';
  const filename = path.basename(`${safePrefix}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${realExt}`);
  const outPath = path.join(UPLOADS_DIR, filename);
  if (!outPath.startsWith(UPLOADS_DIR)) {
    return res.status(400).json({ error: 'Invalid upload path' });
  }
  fs.writeFileSync(outPath, buf);
  res.status(201).json({ url: `/uploads/${filename}`, filename });
});

// Reset demo data (admin only)
app.post('/api/reset', requireAuth, (_req, res) => {
  db = createSeedData();
  saveDb(db);
  res.json(db);
});

// Serve production frontend if built
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { dotfiles: 'deny' }));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Global error handler (never leaks stack traces)
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err?.message || err);
  res.status(400).json({ error: 'Request could not be processed' });
});

function getLanAddresses() {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${PORT}`);
      }
    }
  }
  return urls;
}

app.listen(PORT, HOST, () => {
  console.log(`ABU MANSI CUP API running locally:  http://localhost:${PORT}`);
  const lans = getLanAddresses();
  if (lans.length > 0) {
    console.log(`Open from phones on same Wi-Fi:    ${lans.join('  |  ')}`);
  }
});
