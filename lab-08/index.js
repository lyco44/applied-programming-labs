require('dotenv').config({ quiet: true });
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Category = require('./models/Category');
const Task = require('./models/Task');
const crud = require('./controllers/TaskController');
const uri = process.env.DB_URI || 'mongodb://127.0.0.1:27017/lab08_tasks';

async function main() {
  const created = [];
  let category;
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 7000 });
    const location = uri.startsWith('mongodb+srv:') ? 'Atlas' : 'локальний сервер';
    console.log('MongoDB (' + location + '), база ' + mongoose.connection.name);
    category = await Category.create({ name: 'Навчання' });

    const first = await crud.createTask({
      title: 'Підготувати звіт', description: 'Додати результати запуску',
      priority: 3, dueDate: new Date('2026-12-15'), category: category._id,
    });
    created.push(first._id);
    const second = await crud.createTask({ title: 'Перевірити код', priority: 2 });
    created.push(second._id);
    const temporary = await crud.createTask({ title: 'Чернетка', priority: 1 });
    created.push(temporary._id);
    console.log('CREATE: ' + created.length + ' справи');

    const all = await crud.getAllTasks();
    assert(all.some(task => task.id === first.id));
    console.log('READ усі: ' + all.map(task => task.title).join(', '));
    const found = await crud.getTaskById(first.id);
    assert.equal(found.category.name, 'Навчання');
    console.log('READ за ID + populate: ' + found.title + ' (' + found.category.name + ')');

    const updated = await crud.updateTask(first.id, { priority: 5 });
    assert.equal(updated.priority, 5);
    const done = await crud.markAsCompleted(first.id);
    assert.equal(done.status, 'completed');
    console.log('UPDATE: пріоритет ' + updated.priority + ', статус ' + done.status);
    const completed = await crud.getTasksByStatus('completed');
    assert(completed.some(task => task.id === first.id));
    console.log('READ completed: ' + completed.map(task => task.title).join(', '));

    const removed = await crud.deleteTask(temporary.id);
    assert.equal(await crud.getTaskById(temporary.id), null);
    console.log('DELETE: ' + removed.title);
    const summary = await crud.getTasksSummary();
    assert(summary.pending >= 1 && summary.completed >= 1);
    console.log('AGGREGATE: ' + JSON.stringify(summary));
  } finally {
    try {
      if (created.length) await Task.deleteMany({ _id: { $in: created } });
      if (category) await Category.deleteOne({ _id: category._id });
    } finally {
      await mongoose.disconnect();
    }
  }
}

main().catch(error => {
  console.error('Помилка: ' + error.message);
  process.exitCode = 1;
});
