const authForm = document.querySelector('#auth-form');
const taskForm = document.querySelector('#task-form');
const workspace = document.querySelector('#workspace');
const message = document.querySelector('#message');
const list = document.querySelector('#tasks');
let token = '';

async function request(url, method = 'GET', data) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(url, { method, headers, body: JSON.stringify(data) });
  if (response.status === 204) return;
  const json = await response.json();
  if (!response.ok) throw new Error(json.error);
  return json;
}

async function loadTasks() {
  const tasks = await request('/api/tasks');
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement('li');
    const label = document.createElement(task.completed ? 'del' : 'span');
    label.textContent = task.title;
    row.append(label);
    for (const [method, text] of [['PUT', task.completed ? 'Повернути' : 'Виконати'], ['DELETE', 'Видалити']]) {
      const button = document.createElement('button');
      button.textContent = text;
      button.addEventListener('click', async () => {
        try {
          await request('/api/tasks/' + task._id, method, { completed: !task.completed });
          await loadTasks();
        } catch (error) {
          message.textContent = error.message;
        }
      });
      row.append(button);
    }
    list.append(row);
  }
}

authForm.addEventListener('submit', async event => {
  event.preventDefault();
  const action = event.submitter?.value || 'login';
  const data = Object.fromEntries(new FormData(authForm));
  try {
    const result = await request('/api/auth/' + action, 'POST', data);
    token = result.token;
    await loadTasks();
    authForm.reset();
    authForm.hidden = true;
    workspace.hidden = false;
    message.textContent = 'Вітаємо, ' + result.username + '!';
  } catch (error) {
    token = '';
    message.textContent = error.message;
  }
});

taskForm.addEventListener('submit', async event => {
  event.preventDefault();
  try {
    await request('/api/tasks', 'POST', Object.fromEntries(new FormData(taskForm)));
    taskForm.reset();
    await loadTasks();
  } catch (error) {
    message.textContent = error.message;
  }
});

document.querySelector('#logout').addEventListener('click', () => {
  token = '';
  list.replaceChildren();
  workspace.hidden = true;
  authForm.hidden = false;
  message.textContent = 'Сеанс завершено.';
});
