import express from 'express';
import { EventEmitter } from 'node:events';
import chalk from 'chalk';
import { logger } from './logger.js';

const app = express();
const emitter = new EventEmitter();
const port = Number(process.env.PORT || 3000);

emitter.on('newRequest', url => {
  console.log(chalk.cyan('[newRequest] GET ' + url));
});

app.get('/', (req, res) => {
  emitter.emit('newRequest', req.url);
  res.send('Express працює. Перейдіть на /info для перевірки події.');
});

app.get('/info', (req, res) => {
  emitter.emit('newRequest', req.url);
  logger.emit('log', { level: 'info', message: 'Відкрито /info' });
  res.send('Express, EventEmitter і Chalk працюють.');
});

app.get('/demo-error', (req, res) => {
  logger.emit('log', { level: 'error', message: 'Тестова помилка /demo-error' });
  res.status(500).send('Тестова помилка');
});

app.use((req, res) => {
  logger.emit('log', { level: 'warning', message: 'Невідомий маршрут ' + req.url });
  res.status(404).send('Маршрут не знайдено');
});

app.listen(port, '127.0.0.1', () => {
  logger.emit('log', { level: 'info', message: 'Сервер на http://127.0.0.1:' + port });
});
