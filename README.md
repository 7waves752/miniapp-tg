# Legal Academy — Telegram Mini App

Мини-приложение для Telegram: курсы повышения квалификации адвокатов и юристов.

## Запуск

```bash
npm install
npm start        # Запуск веб-сервера на порту 3000
npm run bot      # Запуск Telegram бота
```

## Для работы с Telegram

1. Установите [ngrok](https://ngrok.com/) или аналог для туннелирования
2. Запустите сервер: `npm start`
3. Запустите ngrok: `ngrok http 3000`
4. Скопируйте HTTPS-адрес ngrok в `bot.js` → `WEBAPP_URL`
5. Запустите бота: `npm run bot`

## Структура

```
├── server.js      — Express сервер и API
├── database.js    — SQLite база данных
├── bot.js         — Telegram бот
├── public/
│   ├── index.html — Главная страница
│   ├── styles.css — Стили (тёмная тема)
│   └── app.js     — Клиентская логика
```
