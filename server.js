const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Раздаем статические файлы из папки registration
app.use(express.static(path.join(__dirname, 'registration')));

// Хранилище пользователей
let users = [];

// Регистрация
app.post('/api/register', (req, res) => {
    const { username, email, password, registeredAt } = req.body;
    
    console.log('Получены данные:', req.body);
    
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    }
    
    const newUser = {
        id: users.length + 1,
        username,
        email,
        password,
        registeredAt,
        createdAt: new Date()
    };
    
    users.push(newUser);
    console.log('Новый пользователь зарегистрирован:', newUser);
    
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({ 
        success: true, 
        message: 'Регистрация успешна',
        user: userWithoutPassword 
    });
});

// Получить всех пользователей (для тестирования)
app.get('/api/users', (req, res) => {
    const usersWithoutPassword = users.map(u => {
        const { password, ...userWithoutPassword } = u;
        return userWithoutPassword;
    });
    res.json(usersWithoutPassword);
});

// Для всех остальных маршрутов отдаем index.html
// Используем регулярное выражение для всех маршрутов, кроме API
app.use((req, res, next) => {
    // Если запрос не начинается с /api, отдаем index.html
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'registration', 'index.html'));
    } else {
        next();
    }
});

// Запуск сервера
app.listen(port, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${port}`);
    console.log(`📝 Регистрация: POST http://localhost:${port}/api/register`);
    console.log(`📋 Список пользователей: GET http://localhost:${port}/api/users`);
    console.log(`🌐 Откройте в браузере: http://localhost:${port}`);
});