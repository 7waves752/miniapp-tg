// ========================================
// Legal Academy — Telegram Mini App
// ========================================

const tg = window.Telegram?.WebApp;
let currentUser = null;
let coursesData = [];

// Icons for block types
const BLOCK_ICONS = {
  video: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M8 14l6-4-6-4v8z" fill="currentColor"/><rect x="2" y="3" width="16" height="14" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>`,
  test: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M6 10l2.5 2.5L14 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>`,
  document: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M6 3h5l5 5v9a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M11 3v5h5" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M7 11h6M7 14h4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  practice: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 2l2.5 5H18l-4.5 3.5 1.5 5.5L10 13l-5 3 1.5-5.5L2 7h5.5L10 2z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>`
};

const TYPE_LABELS = {
  video: 'Видео',
  test: 'Тест',
  document: 'Документ',
  practice: 'Практика'
};

// ========================================
// Initialize
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
  // Configure Telegram WebApp
  if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0a0a0a');
    tg.setBackgroundColor('#0a0a0a');
  }

  await initUser();
  await loadCourses();
  setupEventListeners();
});

// ========================================
// Auth & User
// ========================================

async function initUser() {
  let telegramId = 'demo';
  let firstName = 'Демо';
  let lastName = 'Пользователь';

  if (tg?.initDataUnsafe?.user) {
    const u = tg.initDataUnsafe.user;
    telegramId = String(u.id);
    firstName = u.first_name || 'Пользователь';
    lastName = u.last_name || '';
  }

  try {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telegram_id: telegramId, first_name: firstName, last_name: lastName })
    });
    const data = await res.json();
    currentUser = data.user;

    renderUserInfo(data.user, data.progress);
  } catch (e) {
    console.error('Auth error:', e);
    document.getElementById('userName').textContent = firstName + ' ' + lastName;
  }
}

function renderUserInfo(user, progress) {
  const initials = (user.first_name[0] || '') + (user.last_name?.[0] || '');
  document.getElementById('userAvatar').textContent = initials.toUpperCase();
  document.getElementById('userName').textContent = `${user.first_name} ${user.last_name || ''}`.trim();

  // Format subscription date
  const subDate = new Date(user.subscription_end);
  const formatted = subDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('subscriptionDate').textContent = formatted;

  updateProgress(progress);
}

function updateProgress(progress) {
  const pct = progress.percentage;
  document.getElementById('progressValue').textContent = pct + '%';
  document.getElementById('progressBar').style.width = pct + '%';
  document.getElementById('progressStats').textContent = `${progress.completed} из ${progress.total} материалов`;
}

// ========================================
// Courses
// ========================================

async function loadCourses() {
  const userId = currentUser?.id || 1;

  try {
    const res = await fetch(`/api/courses?user_id=${userId}`);
    coursesData = await res.json();
    renderCourses(coursesData);
  } catch (e) {
    console.error('Load courses error:', e);
  }
}

function renderCourses(courses) {
  const container = document.getElementById('coursesList');
  container.innerHTML = courses.map(course => `
    <div class="course-card" data-course-id="${course.id}">
      <img class="course-card__image" src="${course.image_url}" alt="${course.title}" loading="lazy"
           onerror="this.style.background='var(--bg-elevated)';this.style.height='80px';this.src='';">
      <div class="course-card__body">
        <h3 class="course-card__title">${course.title}</h3>
        <p class="course-card__description">${course.description}</p>
        <div class="course-card__progress">
          <div class="course-card__progress-bar">
            <div class="course-card__progress-fill" style="width: ${course.progress.percentage}%"></div>
          </div>
          <span class="course-card__progress-text">${course.progress.percentage}%</span>
        </div>
      </div>
    </div>
  `).join('');
}

// ========================================
// Course Detail & Blocks
// ========================================

async function openCourse(courseId) {
  const course = coursesData.find(c => c.id === courseId);
  if (!course) return;

  const userId = currentUser?.id || 1;

  try {
    const res = await fetch(`/api/courses/${courseId}/blocks?user_id=${userId}`);
    const blocks = await res.json();

    renderCourseDetail(course, blocks);
    showView('detail');
  } catch (e) {
    console.error('Load blocks error:', e);
  }
}

function renderCourseDetail(course, blocks) {
  const header = document.getElementById('courseDetailHeader');
  header.innerHTML = `
    <img class="course-detail__image" src="${course.image_url}" alt="${course.title}"
         onerror="this.style.background='var(--bg-elevated)';this.style.height='100px';this.src='';">
    <h2 class="course-detail__title">${course.title}</h2>
    <p class="course-detail__description">${course.description}</p>
    <div class="course-detail__progress-row">
      <div class="course-detail__progress-bar">
        <div class="course-detail__progress-fill" style="width: ${course.progress.percentage}%"></div>
      </div>
      <span class="course-detail__progress-text">${course.progress.completed}/${course.progress.total}</span>
    </div>
  `;

  const container = document.getElementById('blocksList');
  container.innerHTML = `
    <h3 class="blocks-list__title">Материалы курса</h3>
    ${blocks.map(block => `
      <div class="block-item ${block.completed ? 'block-item--completed' : ''}" data-block-id="${block.id}" data-course-id="${course.id}">
        <div class="block-item__icon block-item__icon--${block.type}">
          ${BLOCK_ICONS[block.type] || BLOCK_ICONS.document}
        </div>
        <div class="block-item__content">
          <div class="block-item__title">${block.title}</div>
          <div class="block-item__meta">
            <span class="block-item__type-badge">${TYPE_LABELS[block.type] || block.type}</span>
            <span>${block.duration}</span>
          </div>
        </div>
        <div class="block-item__check">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 7l3 3 5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    `).join('')}
  `;
}

// ========================================
// Toggle Block Completion
// ========================================

async function toggleBlock(blockId, courseId) {
  const userId = currentUser?.id || 1;

  try {
    const res = await fetch('/api/progress/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, block_id: blockId })
    });
    const progress = await res.json();

    // Update overall progress
    updateProgress(progress);

    // Reload course detail
    await loadCourses();
    await openCourse(courseId);
  } catch (e) {
    console.error('Toggle error:', e);
  }
}

// ========================================
// View Navigation
// ========================================

function showView(view) {
  const coursesSection = document.querySelector('.courses-section');
  const detailSection = document.getElementById('courseDetail');

  if (view === 'detail') {
    coursesSection.style.display = 'none';
    detailSection.style.display = 'block';
    window.scrollTo(0, 0);
  } else {
    coursesSection.style.display = 'block';
    detailSection.style.display = 'none';
    window.scrollTo(0, 0);
  }
}

// ========================================
// Event Listeners
// ========================================

function setupEventListeners() {
  // Course cards click
  document.getElementById('coursesList').addEventListener('click', (e) => {
    const card = e.target.closest('.course-card');
    if (card) {
      const courseId = parseInt(card.dataset.courseId);
      openCourse(courseId);
    }
  });

  // Back button
  document.getElementById('backBtn').addEventListener('click', () => {
    showView('list');
  });

  // Block items click (toggle completion)
  document.getElementById('blocksList').addEventListener('click', (e) => {
    const item = e.target.closest('.block-item');
    if (item) {
      const blockId = parseInt(item.dataset.blockId);
      const courseId = parseInt(item.dataset.courseId);
      toggleBlock(blockId, courseId);
    }
  });

  // Telegram back button
  if (tg) {
    tg.BackButton.onClick(() => {
      const detail = document.getElementById('courseDetail');
      if (detail.style.display !== 'none') {
        showView('list');
        tg.BackButton.hide();
      }
    });
  }
}
