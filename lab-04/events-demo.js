import { EventEmitter } from 'node:events';

const emitter = new EventEmitter();
emitter.on('userLoggedIn', username => {
  console.log('Користувач ' + username + ' увійшов у систему.');
});
emitter.emit('userLoggedIn', 'student01');
