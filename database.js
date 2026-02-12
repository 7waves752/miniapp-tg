const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data.db');

let db = null;

async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
    createTables();
    seedData();
    saveDb();
  }

  return db;
}

function saveDb() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function createTables() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      telegram_id TEXT UNIQUE,
      first_name TEXT,
      last_name TEXT,
      subscription_end TEXT DEFAULT '2026-02-28'
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      image_url TEXT,
      sort_order INTEGER DEFAULT 0
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS blocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER,
      title TEXT,
      type TEXT,
      content_url TEXT,
      description TEXT,
      duration TEXT,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (course_id) REFERENCES courses(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS user_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      block_id INTEGER,
      completed INTEGER DEFAULT 0,
      completed_at TEXT,
      UNIQUE(user_id, block_id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (block_id) REFERENCES blocks(id)
    )
  `);
}

function seedData() {
  // Courses
  const courses = [
    {
      id: 1,
      title: 'Уголовное право: актуальные изменения 2026',
      description: 'Обзор ключевых изменений в уголовном законодательстве и судебной практике',
      image_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80',
      sort_order: 1
    },
    {
      id: 2,
      title: 'Гражданский процесс: стратегия защиты',
      description: 'Эффективные стратегии представления интересов в гражданском судопроизводстве',
      image_url: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?w=800&q=80',
      sort_order: 2
    },
    {
      id: 3,
      title: 'Корпоративное право и M&A',
      description: 'Правовое сопровождение сделок слияния и поглощения, корпоративные споры',
      image_url: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&q=80',
      sort_order: 3
    },
    {
      id: 4,
      title: 'Адвокатская этика и стандарты',
      description: 'Профессиональная этика, дисциплинарная ответственность и стандарты качества',
      image_url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&q=80',
      sort_order: 4
    }
  ];

  const insertCourse = db.prepare('INSERT INTO courses (id, title, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?)');
  courses.forEach(c => {
    insertCourse.run([c.id, c.title, c.description, c.image_url, c.sort_order]);
  });
  insertCourse.free();

  // Blocks (materials for each course)
  const blocks = [
    // Course 1: Уголовное право
    { course_id: 1, title: 'Обзор изменений УК РФ', type: 'video', description: 'Видеолекция о ключевых поправках в УК РФ за 2025-2026 гг.', duration: '45 мин', sort_order: 1 },
    { course_id: 1, title: 'Судебная практика Верховного Суда', type: 'video', description: 'Анализ постановлений Пленума ВС РФ по уголовным делам', duration: '60 мин', sort_order: 2 },
    { course_id: 1, title: 'Тест: Квалификация преступлений', type: 'test', description: '25 вопросов по квалификации преступлений', duration: '30 мин', sort_order: 3 },
    { course_id: 1, title: 'Методические материалы', type: 'document', description: 'Сборник нормативных актов и комментариев', duration: '—', sort_order: 4 },
    { course_id: 1, title: 'Практикум: составление жалоб', type: 'practice', description: 'Практическое задание по составлению апелляционных жалоб', duration: '90 мин', sort_order: 5 },

    // Course 2: Гражданский процесс
    { course_id: 2, title: 'Принципы состязательности', type: 'video', description: 'Лекция о принципе состязательности и равноправия сторон', duration: '50 мин', sort_order: 1 },
    { course_id: 2, title: 'Доказывание в гражданском процессе', type: 'video', description: 'Стратегии сбора и представления доказательств', duration: '55 мин', sort_order: 2 },
    { course_id: 2, title: 'Тест: Процессуальные сроки', type: 'test', description: '20 вопросов по процессуальным срокам и их восстановлению', duration: '25 мин', sort_order: 3 },
    { course_id: 2, title: 'Образцы процессуальных документов', type: 'document', description: 'Шаблоны исков, ходатайств, жалоб', duration: '—', sort_order: 4 },
    { course_id: 2, title: 'Практикум: судебные прения', type: 'practice', description: 'Подготовка речи для судебных прений', duration: '60 мин', sort_order: 5 },

    // Course 3: Корпоративное право
    { course_id: 3, title: 'Структурирование сделок M&A', type: 'video', description: 'Правовые механизмы структурирования сделок', duration: '65 мин', sort_order: 1 },
    { course_id: 3, title: 'Due Diligence', type: 'video', description: 'Методология проведения юридической проверки', duration: '50 мин', sort_order: 2 },
    { course_id: 3, title: 'Тест: Корпоративное управление', type: 'test', description: '30 вопросов по корпоративному управлению', duration: '35 мин', sort_order: 3 },
    { course_id: 3, title: 'Рекомендуемая литература', type: 'document', description: 'Список ключевых монографий и статей', duration: '—', sort_order: 4 },

    // Course 4: Адвокатская этика
    { course_id: 4, title: 'Кодекс профессиональной этики', type: 'video', description: 'Разбор Кодекса профессиональной этики адвоката', duration: '40 мин', sort_order: 1 },
    { course_id: 4, title: 'Дисциплинарная практика', type: 'video', description: 'Обзор решений квалификационных комиссий', duration: '35 мин', sort_order: 2 },
    { course_id: 4, title: 'Тест: Этические дилеммы', type: 'test', description: '15 кейсов для анализа', duration: '20 мин', sort_order: 3 },
    { course_id: 4, title: 'Методические рекомендации', type: 'document', description: 'Рекомендации ФПА по вопросам адвокатской этики', duration: '—', sort_order: 4 },
  ];

  const insertBlock = db.prepare('INSERT INTO blocks (course_id, title, type, description, duration, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
  blocks.forEach(b => {
    insertBlock.run([b.course_id, b.title, b.type, b.description, b.duration, b.sort_order]);
  });
  insertBlock.free();

  // Default demo user
  db.run("INSERT INTO users (telegram_id, first_name, last_name, subscription_end) VALUES ('demo', 'Демо', 'Пользователь', '2026-02-28')");

  // Some progress for demo user
  db.run("INSERT INTO user_progress (user_id, block_id, completed, completed_at) VALUES (1, 1, 1, '2026-01-15')");
  db.run("INSERT INTO user_progress (user_id, block_id, completed, completed_at) VALUES (1, 2, 1, '2026-01-20')");
  db.run("INSERT INTO user_progress (user_id, block_id, completed, completed_at) VALUES (1, 6, 1, '2026-02-01')");
  db.run("INSERT INTO user_progress (user_id, block_id, completed, completed_at) VALUES (1, 11, 1, '2026-02-05')");
  db.run("INSERT INTO user_progress (user_id, block_id, completed, completed_at) VALUES (1, 15, 1, '2026-02-08')");
}

function getOrCreateUser(telegramId, firstName, lastName) {
  const existing = db.exec("SELECT * FROM users WHERE telegram_id = ?", [telegramId]);
  if (existing.length > 0 && existing[0].values.length > 0) {
    const row = existing[0].values[0];
    return { id: row[0], telegram_id: row[1], first_name: row[2], last_name: row[3], subscription_end: row[4] };
  }

  db.run("INSERT INTO users (telegram_id, first_name, last_name, subscription_end) VALUES (?, ?, ?, '2026-02-28')",
    [telegramId, firstName || 'Пользователь', lastName || '']);
  saveDb();

  const newUser = db.exec("SELECT * FROM users WHERE telegram_id = ?", [telegramId]);
  const row = newUser[0].values[0];
  return { id: row[0], telegram_id: row[1], first_name: row[2], last_name: row[3], subscription_end: row[4] };
}

function getCourses() {
  const result = db.exec("SELECT * FROM courses ORDER BY sort_order");
  if (!result.length) return [];
  return result[0].values.map(row => ({
    id: row[0], title: row[1], description: row[2], image_url: row[3], sort_order: row[4]
  }));
}

function getBlocksByCourse(courseId) {
  const result = db.exec("SELECT * FROM blocks WHERE course_id = ? ORDER BY sort_order", [courseId]);
  if (!result.length) return [];
  return result[0].values.map(row => ({
    id: row[0], course_id: row[1], title: row[2], type: row[3],
    content_url: row[4], description: row[5], duration: row[6], sort_order: row[7]
  }));
}

function getUserProgress(userId) {
  const totalResult = db.exec("SELECT COUNT(*) FROM blocks");
  const total = totalResult[0].values[0][0];

  const completedResult = db.exec(
    "SELECT COUNT(*) FROM user_progress WHERE user_id = ? AND completed = 1",
    [userId]
  );
  const completed = completedResult[0].values[0][0];

  const completedBlocks = db.exec(
    "SELECT block_id FROM user_progress WHERE user_id = ? AND completed = 1",
    [userId]
  );
  const completedBlockIds = completedBlocks.length ? completedBlocks[0].values.map(r => r[0]) : [];

  return { total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0, completedBlockIds };
}

function toggleBlockCompletion(userId, blockId) {
  const existing = db.exec(
    "SELECT completed FROM user_progress WHERE user_id = ? AND block_id = ?",
    [userId, blockId]
  );

  if (existing.length > 0 && existing[0].values.length > 0) {
    const current = existing[0].values[0][0];
    if (current === 1) {
      db.run("DELETE FROM user_progress WHERE user_id = ? AND block_id = ?", [userId, blockId]);
    } else {
      db.run("UPDATE user_progress SET completed = 1, completed_at = datetime('now') WHERE user_id = ? AND block_id = ?",
        [userId, blockId]);
    }
  } else {
    db.run("INSERT INTO user_progress (user_id, block_id, completed, completed_at) VALUES (?, ?, 1, datetime('now'))",
      [userId, blockId]);
  }

  saveDb();
  return getUserProgress(userId);
}

function getCourseProgress(userId, courseId) {
  const totalResult = db.exec("SELECT COUNT(*) FROM blocks WHERE course_id = ?", [courseId]);
  const total = totalResult[0].values[0][0];

  const completedResult = db.exec(
    "SELECT COUNT(*) FROM user_progress up JOIN blocks b ON up.block_id = b.id WHERE up.user_id = ? AND b.course_id = ? AND up.completed = 1",
    [userId, courseId]
  );
  const completed = completedResult[0].values[0][0];

  return { total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
}

module.exports = { getDb, getOrCreateUser, getCourses, getBlocksByCourse, getUserProgress, toggleBlockCompletion, getCourseProgress, saveDb };
