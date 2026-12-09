const form = document.querySelector('#task-form');
const title = document.querySelector('#title');
const list = document.querySelector('#tasks');
const status = document.querySelector('#message');
const notyf = window.Notyf ? new window.Notyf({ duration: 8500, dismissible: true }) : null;

function notify(type, text) {
  status.textContent = text;
  status.className = type;
  if (notyf) notyf[type](text);
}

async function request(path, options) {
  const response = await fetch(path, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Помилка запиту.');
  return body;
}

function showTasks(tasks) {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.createElement('li');
    row.dataset.id = task.id;
    const label = document.createElement(task.completed ? 'del' : 'span');
    label.textContent = task.title;
    const buttons = document.createElement('div');
    buttons.className = 'buttons';
    for (const [method, text] of [
      ['PUT', task.completed ? 'Повернути' : 'Виконати'], ['DELETE', 'Видалити'],
    ]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.method = method;
      button.textContent = text;
      buttons.append(button);
    }
    row.append(label, buttons);
    list.append(row);
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  try {
    const result = await request('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.value }),
    });
    form.reset();
    showTasks(await request('/api/tasks'));
    notify('success', result.message);
  } catch (error) {
    notify('error', error.message);
  }
});

list.addEventListener('click', async event => {
  const button = event.target.closest('button[data-method]');
  if (!button) return;
  const id = button.closest('li').dataset.id;
  try {
    const result = await request('/api/tasks/' + id, { method: button.dataset.method });
    showTasks(await request('/api/tasks'));
    notify('success', result.message);
  } catch (error) {
    notify('error', error.message);
  }
});
