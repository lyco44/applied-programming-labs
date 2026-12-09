const path = require('node:path');
const http = require('node:http');
const express = require('express');
const { WebSocket, WebSocketServer } = require('ws');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
const port = Number(process.env.PORT || 3010);
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/chat', maxPayload: 4096 });

function send(client, data) {
  if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(data));
}

function broadcast(data) {
  for (const client of wss.clients) send(client, data);
}

function status(text) {
  const online = [...wss.clients].filter(client => client.readyState === WebSocket.OPEN).length;
  broadcast({ type: 'status', text, online });
}

wss.on('connection', (socket, request) => {
  const origin = request.headers.origin;
  if (origin && origin !== 'http://127.0.0.1:' + port && origin !== 'http://localhost:' + port) {
    socket.close(1008, 'Origin is not allowed');
    return;
  }

  const url = new URL(request.url, 'http://127.0.0.1');
  const name = (url.searchParams.get('name') || '').trim().slice(0, 24) || 'Гість';
  console.log('connection: ' + name);
  status(name + ' приєднався до чату.');

  socket.on('message', (raw, isBinary) => {
    try {
      const data = JSON.parse(raw.toString());
      const text = typeof data?.text === 'string' ? data.text.trim() : '';
      if (isBinary || !text || text.length > 400) {
        send(socket, { type: 'error', text: 'Введіть повідомлення від 1 до 400 символів.' });
        return;
      }
      console.log('message: ' + name + ' → ' + text);
      broadcast({ type: 'message', name, text });
    } catch {
      send(socket, { type: 'error', text: 'Некоректний формат повідомлення.' });
    }
  });

  socket.on('close', () => {
    console.log('close: ' + name);
    status(name + ' вийшов з чату.');
  });
  socket.on('error', error => console.error('WebSocket: ' + error.message));
});

server.listen(port, '127.0.0.1', () => console.log('Чат: http://127.0.0.1:' + port));
