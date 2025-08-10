const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Создать новую задачу
app.post('/tasks', async (req, res) => {
  console.log('POST /tasks вызван');
  console.log('Тело запроса:', req.body);

  const { title, priority, deadline, description, category, startTime, endTime } = req.body;

  if (!title || !priority) {
  return res.status(400).json({ error: 'Ошибка: нет title или priority' });
}

if ((startTime && !endTime) || (!startTime && endTime)) {
  return res.status(400).json({ error: 'Ошибка: startTime и endTime должны быть либо оба заполнены, либо оба пусты' });
}

  try {
    const task = await prisma.task.create({
      data: {
        title,
        priority,
        deadline: deadline ? new Date(deadline) : null,
        category,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
      },
    });
    console.log('Задача успешно создана:', task);
    res.status(201).json(task);
  } catch (error) {
    console.error('Ошибка создания задачи:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получить все задачи
app.get('/tasks', async (req, res) => {
  try {
    const tasks = await prisma.task.findMany();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получить задачу по id
app.get('/tasks/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return res.status(404).json({ error: 'Задача не найдена' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Обновить задачу
app.put('/tasks/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, priority, deadline, description, category, startTime, endTime } = req.body;
    const task = await prisma.task.update({
      where: { id },
      data: {
        title,
        priority,
        deadline: deadline ? new Date(deadline) : null,
        description,
        category,
        startTime: startTime ? new Date(startTime) : null,
        endTime: endTime ? new Date(endTime) : null,
      },
    });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удалить задачу
app.delete('/tasks/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.task.delete({ where: { id } });
    res.json({ message: 'Задача удалена' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Запуск сервера
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
