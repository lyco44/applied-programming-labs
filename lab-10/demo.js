const { WebSocket } = require('ws');
const { once } = require('node:events');
const port = Number(process.env.PORT || 3010);
const url = 'ws://127.0.0.1:' + port + '/chat';

function waitFor(socket, matches) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off('message', receive);
      reject(new Error('Повідомлення не надійшло за 3 секунди.'));
    }, 3000);
    function receive(raw) {
      const data = JSON.parse(raw.toString());
      if (!matches(data)) return;
      socket.off('message', receive);
      clearTimeout(timer);
      resolve(data);
    }
    socket.on('message', receive);
  });
}

async function main() {
  const first = new WebSocket(url + '?name=Olena');
  let second;
  try {
    await once(first, 'open');
    console.log('Olena: open');
    const joined = waitFor(first, data => data.type === 'status' && data.online === 2);
    second = new WebSocket(url + '?name=Taras');
    await Promise.all([once(second, 'open'), joined]);
    console.log('Taras: open, онлайн 2');

    const message = 'Привіт, Тарасе!';
    const matches = data => data.type === 'message' && data.text === message && data.name === 'Olena';
    const both = Promise.all([waitFor(first, matches), waitFor(second, matches)]);
    first.send(JSON.stringify({ text: message }));
    const [received] = await both;
    console.log('Olena і Taras отримали: ' + received.name + ': ' + received.text);

    const left = waitFor(first, data => data.type === 'status' && data.online === 1);
    second.close();
    console.log('Taras: close, ' + (await left).text);
  } finally {
    first.close();
    second?.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
