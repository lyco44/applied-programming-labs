const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('node:path');
const { createHash, randomBytes, randomUUID, timingSafeEqual } = require('node:crypto');

const app = express();
const port = Number(process.env.PORT || 3020);
const accessTtl = Number(process.env.ACCESS_TTL_SECONDS || 20);
const refreshTtl = Number(process.env.REFRESH_TTL_SECONDS || 600);
const secret = process.env.JWT_SECRET || randomBytes(32).toString('hex');
const issuer = 'refresh-token-demo';
const cookieName = 'refresh_demo20';
const serverUrl = 'http://127.0.0.1:' + port;
const origins = process.env.APP_ORIGIN
  ? [new URL(process.env.APP_ORIGIN).origin]
  : [serverUrl, 'http://localhost:' + port];
const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: origins[0].startsWith('https:'),
  path: '/api/auth',
};

if (!Number.isInteger(accessTtl) || accessTtl < 1
  || !Number.isInteger(refreshTtl) || refreshTtl <= accessTtl) {
  throw new Error('Термін дії refresh-токена має бути довшим за термін дії access-токена.');
}
if (Buffer.byteLength(secret) < 32) throw new Error('JWT_SECRET має містити щонайменше 32 байти.');

const user = { id: 'demo-student', name: 'Демо-студент', email: 'demo@example.test' };
const passwordHash = bcrypt.hashSync('Demo-pass-20!', 10);
const sessions = new Map();

// Сесія зберігає лише хеш refresh-токена. Після перезапуску сховище порожнє.
function hashToken(token) {
  return createHash('sha256').update(token).digest();
}

function activeSession(id) {
  const session = sessions.get(id);
  if (session?.expiresAt <= Date.now()) {
    sessions.delete(id);
    return undefined;
  }
  return session;
}

function sessionFromCookie(req) {
  const token = (req.get('cookie') || '').split(';')
    .map(part => part.trim()).find(part => part.startsWith(cookieName + '='))
    ?.slice(cookieName.length + 1);
  if (!token) return undefined;
  const id = token.split('.', 1)[0];
  const session = activeSession(id);
  if (!session || !timingSafeEqual(session.refreshHash, hashToken(token))) return undefined;
  return session;
}

function issueTokens(res, session) {
  // Синхронна заміна хешу робить попередній refresh-токен недійсним.
  const refresh = session.id + '.' + randomBytes(32).toString('base64url');
  session.refreshHash = hashToken(refresh);
  res.cookie(cookieName, refresh, {
    ...cookieOptions, maxAge: Math.max(0, session.expiresAt - Date.now()),
  });

  const issuedAt = Math.floor(Date.now() / 1000);
  const accessToken = jwt.sign({ sid: session.id, iat: issuedAt }, secret, {
    algorithm: 'HS256', issuer, subject: user.id, expiresIn: accessTtl, jwtid: randomUUID(),
  });
  return res.json({ accessToken, accessExpiresAt: (issuedAt + accessTtl) * 1000, user });
}

function requireAccess(req, res, next) {
  const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: 'Потрібен access-токен.' });
  try {
    const claims = jwt.verify(token, secret, { algorithms: ['HS256'], issuer });
    if (claims.sub !== user.id || !activeSession(claims.sid)) {
      return res.status(401).json({ error: 'Сесію завершено.' });
    }
  } catch (error) {
    const message = error.name === 'TokenExpiredError'
      ? 'Термін дії access-токена минув.' : 'Недійсний access-токен.';
    return res.status(401).json({ error: message });
  }
  next();
}

app.use(express.json({ limit: '8kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const origin = req.get('origin');
  if (origin && !origins.includes(origin)) {
    return res.status(403).json({ error: 'Джерело запиту відхилено.' });
  }
  next();
});

app.post('/api/auth/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (email !== user.email || !password || Buffer.byteLength(password) > 72
    || !await bcrypt.compare(password, passwordHash)) {
    return res.status(401).json({ error: 'Неправильна пошта або пароль.' });
  }

  const previous = sessionFromCookie(req);
  if (previous) sessions.delete(previous.id);
  const session = { id: randomUUID(), expiresAt: Date.now() + refreshTtl * 1000 };
  sessions.set(session.id, session);
  return issueTokens(res, session);
});

app.post('/api/auth/refresh', (req, res) => {
  const session = sessionFromCookie(req);
  if (!session) return res.status(401).json({ error: 'Недійсний або прострочений refresh-токен.' });
  return issueTokens(res, session);
});

app.post('/api/auth/logout', (req, res) => {
  const session = sessionFromCookie(req);
  if (session) sessions.delete(session.id);
  res.clearCookie(cookieName, cookieOptions).status(204).end();
});

app.get('/api/profile', requireAccess, (req, res) => res.json({ user }));

app.use((error, req, res, next) => {
  const status = error.status === 400 || error.status === 413 ? error.status : 500;
  const message = status === 500 ? 'Помилка сервера.' : 'Перевірте формат і розмір JSON-запиту.';
  res.status(status).json({ error: message });
});

setInterval(() => {
  for (const id of sessions.keys()) activeSession(id);
}, 60_000).unref();

app.listen(port, '127.0.0.1', () => {
  console.log('Застосунок: ' + serverUrl);
  console.log('Access: ' + accessTtl + ' с. Refresh-сесія: ' + refreshTtl + ' с.');
});
