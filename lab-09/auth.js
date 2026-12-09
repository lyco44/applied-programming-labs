const jwt = require('jsonwebtoken');
const User = require('./models/User');
const router = require('express').Router();

function session(user) {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: user.id, algorithm: 'HS256', expiresIn: '1h',
  });
  return { token, username: user.username };
}

function readCredentials(body = {}) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  return { email, password };
}

router.post('/register', async (req, res) => {
  const { email, password } = readCredentials(req.body);
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254
    || username.length < 3 || username.length > 40
    || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'Перевірте ім’я, адресу пошти та пароль від 8 символів.' });
  }

  try {
    const user = await User.register(username, email, password);
    res.status(201).json(session(user));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Ім’я або електронна пошта вже зайняті.' });
    }
    throw error;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = readCredentials(req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !password || Buffer.byteLength(password) > 72 || !await user.checkPassword(password)) {
    return res.status(401).json({ error: 'Неправильна пошта або пароль.' });
  }
  res.json(session(user));
});

function requireAuth(req, res, next) {
  const header = req.get('Authorization');
  if (!header) return res.status(401).json({ error: 'Потрібен токен.' });

  const match = /^Bearer (\S+)$/i.exec(header);
  if (!match) return res.status(403).json({ error: 'Потрібен формат Bearer token.' });
  try {
    const claims = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.userId = claims.sub;
  } catch {
    return res.status(403).json({ error: 'Токен недійсний або прострочений.' });
  }
  next();
}

module.exports = { authRouter: router, requireAuth };
