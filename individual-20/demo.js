const assert = require('node:assert/strict');
const { setTimeout: wait } = require('node:timers/promises');
const baseUrl = 'http://127.0.0.1:' + (process.env.PORT || 3020);

async function call(method, route, { cookie, token, data, name } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (token) headers.Authorization = 'Bearer ' + token;
  if (data) headers['Content-Type'] = 'application/json';
  const response = await fetch(baseUrl + route, {
    method, headers, body: data && JSON.stringify(data),
  });
  console.log(method + ' ' + route + ' → ' + response.status + (name ? ' · ' + name : ''));
  return response;
}

async function main() {
  const login = await call('POST', '/api/auth/login', {
    data: { email: 'demo@example.test', password: 'Demo-pass-20!' },
  });
  assert.equal(login.status, 200);
  const session = await login.json();
  const cookieHeader = login.headers.get('set-cookie');
  assert.match(cookieHeader, /;\s*HttpOnly/i);
  assert.match(cookieHeader, /;\s*SameSite=Strict/i);
  const originalCookie = cookieHeader.split(';')[0];

  const profile = await call('GET', '/api/profile', { token: session.accessToken });
  assert.equal(profile.status, 200);

  await wait(Math.max(0, session.accessExpiresAt - Date.now()) + 150);
  const expired = await call('GET', '/api/profile', {
    token: session.accessToken, name: 'access прострочено',
  });
  assert.equal(expired.status, 401);

  const refresh = await call('POST', '/api/auth/refresh', { cookie: originalCookie });
  assert.equal(refresh.status, 200);
  const renewed = await refresh.json();
  const rotatedCookie = refresh.headers.get('set-cookie').split(';')[0];
  assert.notEqual(rotatedCookie, originalCookie);
  assert.notEqual(renewed.accessToken, session.accessToken);

  const oldRefresh = await call('POST', '/api/auth/refresh', {
    cookie: originalCookie, name: 'повторне використання старого refresh',
  });
  assert.equal(oldRefresh.status, 401);

  const profileAfterRefresh = await call('GET', '/api/profile', {
    token: renewed.accessToken, name: 'новий access',
  });
  assert.equal(profileAfterRefresh.status, 200);

  const logout = await call('POST', '/api/auth/logout', { cookie: rotatedCookie });
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get('set-cookie'), /^refresh_demo20=;/i);
  const afterLogout = await call('POST', '/api/auth/refresh', { cookie: rotatedCookie, name: 'після виходу' });
  assert.equal(afterLogout.status, 401);
  const profileAfterLogout = await call('GET', '/api/profile', { token: renewed.accessToken });
  assert.equal(profileAfterLogout.status, 401);
  console.log('Усі перевірки пройшли.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
