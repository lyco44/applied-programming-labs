import { EventEmitter } from 'node:events';
import chalk from 'chalk';

const colors = { info: chalk.green, warning: chalk.yellow, error: chalk.red };
export const logger = new EventEmitter();

logger.on('log', ({ level, message }) => {
  const time = new Date().toLocaleString('uk-UA');
  const color = colors[level] || chalk.white;
  console.log(color('[' + time + '] ' + level.toUpperCase() + ': ' + message));
});
