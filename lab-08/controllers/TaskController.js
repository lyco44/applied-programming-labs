require('../models/Category');
const Task = require('../models/Task');

async function createTask(data) {
  return Task.create(data);
}

async function getAllTasks() {
  return Task.find().sort({ createdAt: -1, _id: -1 }).populate('category', 'name');
}

async function getTaskById(id) {
  return Task.findById(id).populate('category', 'name');
}

async function getTasksByStatus(status) {
  return Task.find({ status }).sort({ createdAt: -1, _id: -1 });
}

async function updateTask(id, updateData) {
  return Task.findByIdAndUpdate(id, updateData, { returnDocument: 'after', runValidators: true });
}

async function markAsCompleted(id) {
  return updateTask(id, { status: 'completed' });
}

async function deleteTask(id) {
  return Task.findByIdAndDelete(id);
}

async function getTasksSummary() {
  const groups = await Task.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const summary = { pending: 0, completed: 0 };
  for (const group of groups) summary[group._id] = group.count;
  return summary;
}

module.exports = {
  createTask, getAllTasks, getTaskById, getTasksByStatus, updateTask,
  markAsCompleted, deleteTask, getTasksSummary,
};
