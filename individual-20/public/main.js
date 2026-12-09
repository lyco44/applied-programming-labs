const loginForm = document.querySelector('#login');
const status = document.querySelector('#status');
const expiry = document.querySelector('#expiry');
const journal = document.querySelector('#requests');
const buttons = document.querySelectorAll('button');
let accessToken = '';
let accessExpiresAt = 0;

function logRequest(method, path, code) {
  const item = document.createElement('li');
  item.textContent = method + ' ' + path + ' → ' + code;
  if (code >= 400) item.className = 'error';
  journal.append(item);
  while (journal.children.length > 8) journal.firstElementChild.remove();
}

async function request(method, path, data) {
  const headers = {};
  if (accessToken && path === '/api/profile') headers.Authorization = 'Bearer ' + accessToken;
  if (data) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, { method, headers, body: data && JSON.stringify(data) });
  logRequest(method, path, response.status);
  const body = response.status === 204 ? {} : await response.json();
  return { code: response.status, body };
}

function updateCountdown() {
  const seconds = Math.max(0, Math.ceil((accessExpiresAt - Date.now()) / 1000));
  expiry.textContent = !accessToken ? '' : seconds > 0
    ? 'Access-токен діє ще ' + seconds + ' с.' : 'Термін дії access-токена минув.';
}

function showSession(data, message) {
  accessToken = data.accessToken;
  accessExpiresAt = data.accessExpiresAt;
  status.textContent = message;
  updateCountdown();
}

async function renewSession() {
  const { code, body } = await request('POST', '/api/auth/refresh');
  if (code !== 200) {
    accessToken = '';
    updateCountdown();
    throw new Error(body.error);
  }
  showSession(body, 'Сесію оновлено.');
}

async function run(action) {
  buttons.forEach(button => { button.disabled = true; });
  try {
    await action();
  } catch (error) {
    status.textContent = error.message || 'Не вдалося виконати запит.';
  } finally {
    buttons.forEach(button => { button.disabled = false; });
  }
}

loginForm.addEventListener('submit', event => {
  event.preventDefault();
  run(async () => {
    const { code, body } = await request('POST', '/api/auth/login', Object.fromEntries(new FormData(loginForm)));
    if (code !== 200) throw new Error(body.error);
    showSession(body, 'Вхід виконано. ' + body.user.name + '.');
  });
});

document.querySelector('#profile').addEventListener('click', () => run(async () => {
  let result = await request('GET', '/api/profile');
  let refreshed = false;
  if (result.code === 401) {
    await renewSession();
    refreshed = true;
    result = await request('GET', '/api/profile');
  }
  if (result.code !== 200) throw new Error(result.body.error);
  status.textContent = (refreshed ? 'Сесію оновлено. ' : '') + 'Профіль відкрито. ' + result.body.user.name + '.';
}));

document.querySelector('#refresh').addEventListener('click', () => run(renewSession));

document.querySelector('#logout').addEventListener('click', () => run(async () => {
  const { code, body } = await request('POST', '/api/auth/logout');
  if (code !== 204) throw new Error(body.error);
  accessToken = '';
  status.textContent = 'Сесію завершено.';
  updateCountdown();
}));

setInterval(updateCountdown, 250);
