require('dotenv').config({ quiet: true });
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const User = require('./models/User');
const Task = require('./models/Task');
const { authRouter, requireAuth } = require('./auth');

const app = express();
const port = Number(process.env.PORT || 3009);
const uri = process.env.DB_URI || 'mongodb://127.0.0.1:27017/lab09_todo';
app.use(cors({ origin: 'http://127.0.0.1:' + port }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/auth', authRouter);
app.use('/api/tasks', requireAuth);

app.get('/api/tasks', async (req, res) => {
  const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(tasks);
});

app.post('/api/tasks', async (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (title.length < 3 || title.length > 100) {
    return res.status(400).json({ error: 'Назва має містити від 3 до 100 символів.' });
  }
  const task = await Task.create({ title, userId: req.userId });
  res.status(201).json(task);
});

app.put('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(404).json({ error: 'Справу не знайдено.' });
  }
  if (typeof req.body?.completed !== 'boolean') {
    return res.status(400).json({ error: 'Поле completed має бути true або false.' });
  }
  const task = await Task.findOneAndUpdate(
    { _id: id, userId: req.userId }, { completed: req.body.completed }, { returnDocument: 'after' },
  );
  if (!task) return res.status(404).json({ error: 'Справу не знайдено.' });
  res.json(task);
});

app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(404).json({ error: 'Справу не знайдено.' });
  }
  const task = await Task.findOneAndDelete({ _id: id, userId: req.userId });
  if (!task) return res.status(404).json({ error: 'Справу не знайдено.' });
  res.sendStatus(204);
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Запит містить невалідний JSON.' });
  }
  res.status(500).json({ error: 'Помилка сервера.' });
});

async function start() {
  if (Buffer.byteLength(process.env.JWT_SECRET || '') < 32) {
    throw new Error('Вкажіть JWT_SECRET довжиною від 32 байтів у файлі .env.');
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 7000 });
  await Promise.all([User.init(), Task.init()]);
  app.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
}

start().catch(async error => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
