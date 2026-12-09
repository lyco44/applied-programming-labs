const join = document.querySelector('#join');
const send = document.querySelector('#send');
const name = document.querySelector('#name');
const text = document.querySelector('#text');
const sendButton = document.querySelector('#send-button');
const status = document.querySelector('#status');
const messages = document.querySelector('#messages');
let socket;

function addMessage(value, className = '') {
  const item = document.createElement('li');
  item.textContent = value;
  item.className = className;
  messages.append(item);
  messages.scrollTop = messages.scrollHeight;
}

join.addEventListener('submit', event => {
  event.preventDefault();
  if (socket && socket.readyState < WebSocket.CLOSING) return;
  const nickname = name.value.trim();
  if (!nickname) return;

  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  socket = new WebSocket(protocol + '//' + location.host + '/chat?name=' + encodeURIComponent(nickname));
  status.textContent = 'Підключення…';

  socket.addEventListener('open', () => {
    join.hidden = true;
    text.disabled = false;
    sendButton.disabled = false;
    text.focus();
  });
  socket.addEventListener('message', event => {
    const data = JSON.parse(event.data);
    if (data.type === 'message') addMessage(data.name + ': ' + data.text);
    if (data.type === 'status') {
      status.textContent = 'Онлайн: ' + data.online;
      addMessage(data.text, 'system');
    }
    if (data.type === 'error') addMessage(data.text, 'error');
  });
  socket.addEventListener('close', () => {
    status.textContent = 'З’єднання закрито';
    join.hidden = false;
    text.disabled = true;
    sendButton.disabled = true;
  });
  socket.addEventListener('error', () => addMessage('Помилка з’єднання.', 'error'));
});

send.addEventListener('submit', event => {
  event.preventDefault();
  const value = text.value.trim();
  if (socket?.readyState === WebSocket.OPEN && value) {
    socket.send(JSON.stringify({ text: value }));
    send.reset();
  }
});
