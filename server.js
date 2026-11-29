const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;
const DB_FILE = path.join(__dirname, 'tasks.json');

app.use(express.json());
app.use(express.static(__dirname));

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, '[]', 'utf8');
}

const readTasks = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const writeTasks = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');

app.get('/api/tasks', (req, res) => {
  res.json(readTasks());
});

app.post('/api/tasks', (req, res) => {
  const tasks = readTasks();
  const newTask = {
    ...req.body,
    taskId: String(req.body.id || Date.now())
  };
  tasks.unshift(newTask);
  writeTasks(tasks);
  res.status(201).json(newTask);
});

app.put('/api/tasks', (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex(t => t.taskId === String(req.body.id));
  if (index !== -1) {
    tasks[index] = {
      ...tasks[index],
      ...req.body,
      taskId: String(req.body.id)
    };
    writeTasks(tasks);
    return res.json({ message: 'Tugas diperbarui' });
  }
  res.status(404).json({ error: 'Tugas tidak ditemukan' });
});

app.delete('/api/tasks', (req, res) => {
  const tasks = readTasks().filter(t => t.taskId !== String(req.body.id));
  writeTasks(tasks);
  res.json({ message: 'Tugas dihapus' });
});

app.listen(PORT, () => {
  console.log(`Server TaskFlow berjalan di http://localhost:${PORT}`);
});