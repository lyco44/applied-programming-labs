const express = require('express');
const path = require('node:path');

const app = express();
const port = Number(process.env.PORT || 3000);
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let tasks = [
  { id: 1, title: 'Прочитати завдання', completed: true },
  { id: 2, title: 'Перевірити маршрути', completed: false },
];
let nextId = 3;

app.get('/', (req, res) => res.redirect('/tasks'));
app.get('/tasks', (req, res) => res.render('tasks', { tasks }));
app.get('/api/tasks', (req, res) => res.json(tasks));

app.post('/api/tasks', (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title) return res.status(400).json({ error: 'Введіть назву справи.' });

  const task = { id: nextId++, title, completed: false };
  tasks.push(task);
  res.status(201).json(task);
});

app.put('/api/tasks/:id', (req, res) => {
  const task = tasks.find(item => item.id === Number(req.params.id));
  if (!task) return res.status(404).json({ error: 'Справу не знайдено.' });

  task.completed = !task.completed;
  res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!tasks.some(task => task.id === id)) {
    return res.status(404).json({ error: 'Справу не знайдено.' });
  }
  tasks = tasks.filter(task => task.id !== id);
  res.sendStatus(204);
});

app.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/tasks'));
