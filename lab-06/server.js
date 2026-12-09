const express = require('express');
const Joi = require('joi');
const path = require('node:path');

const app = express();
const port = Number(process.env.PORT || 3000);
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const taskSchema = Joi.object({
  title: Joi.string().trim().min(3).max(100).required().messages({
    'any.required': 'Назва справи обов’язкова.',
    'string.empty': 'Введіть назву справи.',
    'string.base': 'Назва справи має бути рядком.',
    'string.min': 'Назва справи має містити щонайменше 3 символи.',
    'string.max': 'Назва справи має містити не більше 100 символів.',
  }),
});

let tasks = [
  { id: 1, title: 'Перевірити форму', completed: false },
  { id: 2, title: 'Налаштувати Express', completed: true },
];
let nextId = 3;

app.get('/', (req, res) => res.redirect('/tasks'));
app.get('/tasks', (req, res) => res.render('tasks', { tasks }));
app.get('/api/tasks', (req, res) => res.json(tasks));

app.post('/api/tasks', (req, res) => {
  const { error, value } = taskSchema.validate(req.body ?? {});
  if (error) return res.status(400).json({ error: error.details[0].message });

  const task = { id: nextId++, title: value.title, completed: false };
  tasks.push(task);
  res.status(201).json({ message: 'Справу додано.', task });
});

app.put('/api/tasks/:id', (req, res) => {
  const task = tasks.find(item => item.id === Number(req.params.id));
  if (!task) return res.status(404).json({ error: 'Справу не знайдено.' });

  if (req.body !== undefined) {
    const { error, value } = taskSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    task.title = value.title;
  } else {
    task.completed = !task.completed;
  }
  res.json({ message: 'Справу оновлено.', task });
});

app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!tasks.some(task => task.id === id)) {
    return res.status(404).json({ error: 'Справу не знайдено.' });
  }
  tasks = tasks.filter(task => task.id !== id);
  res.json({ message: 'Справу видалено.' });
});

app.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/tasks'));
