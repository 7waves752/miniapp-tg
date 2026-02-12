const express = require('express');
const path = require('path');
const { getDb, getOrCreateUser, getCourses, getBlocksByCourse, getUserProgress, toggleBlockCompletion, getCourseProgress } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize database before handling requests
let dbReady = false;

app.use(async (req, res, next) => {
  if (!dbReady) {
    await getDb();
    dbReady = true;
  }
  next();
});

// Get or create user
app.post('/api/auth', (req, res) => {
  const { telegram_id, first_name, last_name } = req.body;
  const tid = telegram_id || 'demo';
  const user = getOrCreateUser(tid, first_name || 'Демо', last_name || 'Пользователь');
  const progress = getUserProgress(user.id);
  res.json({ user, progress });
});

// Get all courses with progress
app.get('/api/courses', (req, res) => {
  const userId = parseInt(req.query.user_id) || 1;
  const courses = getCourses();

  const coursesWithProgress = courses.map(course => {
    const progress = getCourseProgress(userId, course.id);
    return { ...course, progress };
  });

  res.json(coursesWithProgress);
});

// Get blocks for a course
app.get('/api/courses/:id/blocks', (req, res) => {
  const courseId = parseInt(req.params.id);
  const userId = parseInt(req.query.user_id) || 1;
  const blocks = getBlocksByCourse(courseId);
  const progress = getUserProgress(userId);

  const blocksWithStatus = blocks.map(block => ({
    ...block,
    completed: progress.completedBlockIds.includes(block.id)
  }));

  res.json(blocksWithStatus);
});

// Toggle block completion
app.post('/api/progress/toggle', (req, res) => {
  const { user_id, block_id } = req.body;
  const progress = toggleBlockCompletion(user_id || 1, block_id);
  res.json(progress);
});

// Get user progress
app.get('/api/progress', (req, res) => {
  const userId = parseInt(req.query.user_id) || 1;
  const progress = getUserProgress(userId);
  res.json(progress);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
