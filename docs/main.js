const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#title');
const summary = document.querySelector('#summary');
const list = document.querySelector('#tasks');
const storageKey = 'lab08-tasks';

let tasks = JSON.parse(localStorage.getItem(storageKey) || 'null') || [
  { id: '1', title: 'Підготувати звіт', status: 'pending' },
  { id: '2', title: 'Перевірити код', status: 'completed' },
];

function render() {
  const completed = tasks.filter(task => task.status === 'completed').length;
  summary.textContent = 'У роботі: ' + (tasks.length - completed) + '. Виконано: ' + completed + '.';
  list.replaceChildren();

  for (const task of tasks) {
    const row = document.createElement('li');
    const done = task.status === 'completed';
    const label = document.createElement(done ? 'del' : 'span');
    label.textContent = task.title;
    const actions = document.createElement('div');
    actions.className = 'actions';
    for (const [action, text] of [['toggle', done ? 'Повернути' : 'Виконати'], ['delete', 'Видалити']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.addEventListener('click', () => {
        if (action === 'delete') tasks = tasks.filter(item => item.id !== task.id);
        else task.status = done ? 'pending' : 'completed';
        save();
      });
      actions.append(button);
    }
    row.append(label, actions);
    list.append(row);
  }
}

function save() {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
  render();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  tasks.unshift({ id: crypto.randomUUID(), title, status: 'pending' });
  form.reset();
  save();
});

render();
