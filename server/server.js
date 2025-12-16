// nodemon - штука для синхронизации сервера при сохранении (при изменении js файлов перезапускает сервер)

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const dbPath = path.join(__dirname, '..', 'database', 'vki-web.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
    } else {
        console.log('Подключено к базе данных SQLite');
    }
});

const app = express();

app.use(cors());
app.use(bodyParser.json());

// Маршрут для аутентификации пользователя
app.post('/login', async (req, res) => {
    try {
        const { login, password } = req.body;
        const query = 'SELECT * FROM user WHERE login = ?';

        db.get(query, [login], async (err, user) => {
            if (err) {
                console.error('Ошибка запроса к базе данных:', err.message);
                return res.status(500).json({ success: false, message: 'Внутренняя ошибка сервера' });
            }

            if (!user) {
                return res.status(401).json({ success: false, message: 'Неверный логин или пароль' });
            }

            // Сравниваем переданный пароль с хэшированным паролем из базы данных
            const isPasswordValid = await bcrypt.compare(password, user.pass);

            if (isPasswordValid) {
                const { pass, ...userData } = user;
                res.json({ success: true, user: userData });
            } else {
                res.status(401).json({ success: false, message: 'Неверный логин или пароль' });
            }
        });
    } catch (error) {
        console.error('Ошибка при аутентификации:', error);
        res.status(500).json({ success: false, message: 'Внутренняя ошибка сервера' });
    }
});

app.get('/users', (req, res) => {
    const query = 'SELECT id, login, name FROM user';

    db.all(query, [], (err, rows) => {
        if (err) {
            console.error('Ошибка запроса к базе данных:', err.message);
            return res.status(500).json({ success: false, message: 'Внутренняя ошибка сервера' });
        }

        res.json({ success: true, users: rows });
    });
});

app.post('/register', async (req, res) => {
    try {
        const { login, password, name, content } = req.body;
        const checkQuery = 'SELECT * FROM user WHERE login = ?';

        db.get(checkQuery, [login], async (err, existingUser) => {
            if (err) {
                console.error('Ошибка проверки пользователя:', err.message);
                return res.status(500).json({ success: false, message: 'Внутренняя ошибка сервера' });
            }

            if (existingUser) {
                return res.status(409).json({ success: false, message: 'Пользователь с таким логином уже существует' });
            }
            const hashedPassword = await bcrypt.hash(password, 10);

            const insertQuery = 'INSERT INTO user (login, pass, name, content) VALUES (?, ?, ?, ?)';

            db.run(insertQuery, [login, hashedPassword, name, content], function(err) {
                if (err) {
                    console.error('Ошибка добавления пользователя:', err.message);
                    return res.status(500).json({ success: false, message: 'Ошибка регистрации пользователя' });
                }
                res.json({
                    success: true,
                    user: { id: this.lastID, login, name, content }
                });
            });
        });
    } catch (error) {
        console.error('Ошибка при регистрации:', error);
        res.status(500).json({ success: false, message: 'Внутренняя ошибка сервера' });
    }
});

app.listen(PORT, () => {
    console.log(`Soul of machine is alive - http://localhost:${PORT}`);
});