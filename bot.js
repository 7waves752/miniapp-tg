const TelegramBot = require('node-telegram-bot-api');

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL;

if (!BOT_TOKEN || !WEBAPP_URL) {
  console.error('Missing required env variables: BOT_TOKEN, WEBAPP_URL');
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name || 'Коллега';

  bot.sendMessage(chatId,
    `Добро пожаловать, ${firstName}!\n\n` +
    `*Legal Academy* — платформа повышения квалификации для адвокатов и юристов.\n\n` +
    `Нажмите кнопку ниже, чтобы открыть приложение.`,
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[
          { text: '📚 Открыть Legal Academy', web_app: { url: WEBAPP_URL } }
        ]]
      }
    }
  );
});

bot.onText(/\/help/, (msg) => {
  bot.sendMessage(msg.chat.id,
    `*Legal Academy — Помощь*\n\n` +
    `/start — Открыть приложение\n` +
    `/help — Справка\n\n` +
    `В приложении вы найдёте:\n` +
    `• Видеолекции от ведущих практиков\n` +
    `• Тесты для проверки знаний\n` +
    `• Методические материалы\n` +
    `• Практические задания\n\n` +
    `Отмечайте пройденные материалы и следите за прогрессом обучения.`,
    { parse_mode: 'Markdown' }
  );
});

console.log('Bot is running...');
