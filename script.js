/* =============================================
   ALEX ACADEMY ECOSYSTEM — CORE SYSTEM
   ============================================= */

'use strict';

// ─── CONSTANTS ──────────────────────────────────────────────────────────────

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = [
  'Januari','Februari','Maret','April','Mei','Juni',
  'Juli','Agustus','September','Oktober','November','Desember'
];

const BOOT_LINES = [
  'Initializing Academic Core...',
  'Loading Schedule Matrix...',
  'Synchronizing Temporal Engine...',
  'Verifying Identity...',
];

const DEFAULT_SUBJECTS = [
  {
    id: 'mon-001', name: 'Sejarah dan Memori',
    day: 'Senin', time: '13.00 – 15.30', location: 'FAH 4.17',
    lecturer: 'Ilyas, M.Hum', sks: '3', notes: '', driveLink: '', images: [],
    timeStart: '13:00', timeEnd: '15:30'
  },
  {
    id: 'tue-001', name: 'Sejarah Gender',
    day: 'Selasa', time: '07.30 – 09.10', location: 'FAH 4.10',
    lecturer: 'Dr. Hj. Tati Hartimah, MA', sks: '2', notes: '', driveLink: '', images: [],
    timeStart: '07:30', timeEnd: '09:10'
  },
  {
    id: 'tue-002', name: 'Sejarah Publik',
    day: 'Selasa', time: '10.01 – 12.40', location: 'FAH 4.16',
    lecturer: 'Prof. Drs. H. Amirul Hadi, M.A., Ph.D.', sks: '3', notes: '', driveLink: '', images: [],
    timeStart: '10:01', timeEnd: '12:40'
  },
  {
    id: 'wed-001', name: 'Naskah-Naskah Islam Nusantara',
    day: 'Rabu', time: '13.00 – 16.20', location: 'FAH 4.15',
    lecturer: 'Saiful Umam, M.A., Ph.D.', sks: '4', notes: '', driveLink: '', images: [],
    timeStart: '13:00', timeEnd: '16:20'
  },
  {
    id: 'thu-001', name: 'Sejarah Keseharian',
    day: 'Kamis', time: '07.30 – 09.10', location: 'FAH 4.16',
    lecturer: 'Dr. Awalia Rahma, MA', sks: '2', notes: '', driveLink: '', images: [],
    timeStart: '07:30', timeEnd: '09:10'
  },
  {
    id: 'thu-002', name: 'Sejarah Digital',
    day: 'Kamis', time: '13.00 – 14.40', location: 'FAH 4.10',
    lecturer: 'Faizal Arifin M.Hum', sks: '2', notes: '', driveLink: '', images: [],
    timeStart: '13:00', timeEnd: '14:40'
  },
];

// ─── STATE ───────────────────────────────────────────────────────────────────

let APP = {
  userName: '',
  subjects: [],
};

let notesSaveTimer = null;
let activeSubjectId = null;

// ─── STORAGE ─────────────────────────────────────────────────────────────────

function loadData() {
  try {
    const raw = localStorage.getItem('aae_data');
    if (raw) {
      const parsed = JSON.parse(raw);
      APP.userName = parsed.userName || '';
      APP.subjects = parsed.subjects && parsed.subjects.length ? parsed.subjects : DEFAULT_SUBJECTS.map(s => ({...s}));
    } else {
      APP.subjects = DEFAULT_SUBJECTS.map(s => ({...s}));
    }
  } catch(e) {
    APP.subjects = DEFAULT_SUBJECTS.map(s => ({...s}));
  }
}

function saveData() {
  localStorage.setItem('aae_data', JSON.stringify(APP));
}

// ─── TEMPORAL ENGINE ─────────────────────────────────────────────────────────

function updateClock() {
  const now = new Date();
  const day   = DAYS_ID[now.getDay()];
  const date  = now.getDate();
  const month = MONTHS_ID[now.getMonth()];
  const year  = now.getFullYear();
  const hh    = String(now.getHours()).padStart(2,'0');
  const mm    = String(now.getMinutes()).padStart(2,'0');
  const ss    = String(now.getSeconds()).padStart(2,'0');

  const dateEl = document.getElementById('clock-date');
  const timeEl = document.getElementById('clock-time');
  if (dateEl) dateEl.textContent = `${day}, ${date} ${month} ${year}`;
  if (timeEl) timeEl.textContent = `${hh}:${mm}:${ss}`;

  updateTheme(now.getHours());
  updateStatusBadges();
}

// ─── THEME ENGINE ─────────────────────────────────────────────────────────────

let currentTheme = '';

function updateTheme(hour) {
  const body = document.body;
  const label = document.getElementById('theme-label');
  let theme, labelText;

  if (hour >= 5 && hour < 12) {
    theme = 'morning'; labelText = 'MORNING MODE';
  } else if (hour >= 12 && hour < 18) {
    theme = ''; labelText = 'NEUTRAL FUTURISTIC';
  } else {
    theme = 'deepspace'; labelText = 'DEEP SPACE MODE';
  }

  if (theme !== currentTheme) {
    body.classList.remove('morning', 'deepspace');
    if (theme) body.classList.add(theme);
    currentTheme = theme;
  }

  if (label && label.textContent !== labelText) {
    label.textContent = labelText;
  }
}

// ─── STATUS ENGINE ────────────────────────────────────────────────────────────

function timeToMinutes(t) {
  // t is like "13:00"
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function getSubjectStatus(subject) {
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const todayDay = DAYS_ID[now.getDay()];

  if (subject.day !== todayDay) return null;

  const start = timeToMinutes(subject.timeStart);
  const end   = timeToMinutes(subject.timeEnd);

  if (currentMins >= start && currentMins <= end) return 'ongoing';
  if (currentMins < start) return 'upcoming';
  return 'done';
}

function updateStatusBadges() {
  document.querySelectorAll('[data-subject-id]').forEach(card => {
    const id = card.dataset.subjectId;
    const subj = APP.subjects.find(s => s.id === id);
    if (!subj) return;
    const status = getSubjectStatus(subj);
    if (!status) return;
    const badge = card.querySelector('.status-badge');
    const dot   = card.querySelector('.status-dot');
    if (!badge) return;
    badge.className = `status-badge ${status}`;
    badge.querySelector('span:last-child').textContent =
      status === 'ongoing' ? 'BERLANGSUNG' : status === 'upcoming' ? 'MENDATANG' : 'SELESAI';
    card.className = card.className.replace(/\bstatus-\w+/g, '') + ` status-${status}`;
  });
}

// ─── BOOT SEQUENCE ───────────────────────────────────────────────────────────

async function runBoot() {
  const linesEl = document.getElementById('boot-lines');
  const bootScreen = document.getElementById('boot-screen');

  for (let i = 0; i < BOOT_LINES.length; i++) {
    await delay(600);
    const span = document.createElement('span');
    span.className = 'line';
    span.style.animationDelay = '0ms';
    linesEl.appendChild(span);
    await typeText(span, BOOT_LINES[i], 28);
  }

  await delay(800);

  bootScreen.classList.add('fade-out');
  await delay(800);
  bootScreen.classList.add('hidden');

  if (APP.userName) {
    showApp();
  } else {
    showNameScreen();
  }
}

function delay(ms) {
  return new Promise(res => setTimeout(res, ms));
}

async function typeText(el, text, speed) {
  for (let i = 0; i <= text.length; i++) {
    el.textContent = text.slice(0, i);
    await delay(speed);
  }
}

// ─── NAME SCREEN ──────────────────────────────────────────────────────────────

function showNameScreen() {
  const screen = document.getElementById('name-screen');
  screen.classList.remove('hidden');
  requestAnimationFrame(() => screen.classList.add('visible'));
  document.getElementById('name-input').focus();
}

async function submitName() {
  const input = document.getElementById('name-input');
  const name  = input.value.trim();
  if (!name) {
    input.focus();
    return;
  }

  APP.userName = name;
  saveData();

  // Glitch
  const card = document.querySelector('.name-card');
  card.classList.add('glitch-anim');
  await delay(400);

  const screen = document.getElementById('name-screen');
  screen.classList.add('fade-out');
  await delay(700);
  screen.classList.add('hidden');

  showApp();
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

function showApp() {
  const app = document.getElementById('app');
  app.classList.remove('hidden');
  requestAnimationFrame(() => {
    app.classList.add('visible');
    renderApp();
  });
}

function renderApp() {
  renderGreeting();
  renderTodaySection();
  renderSubjectsGrid();
  updateClock();
}

function renderGreeting() {
  const el = document.getElementById('greeting');
  if (el) {
    el.innerHTML = `Welcome back, <span>${APP.userName}</span>.`;
  }
}

// ─── TODAY SECTION ────────────────────────────────────────────────────────────

function renderTodaySection() {
  const grid    = document.getElementById('today-grid');
  const empty   = document.getElementById('today-empty');
  const todayDay = DAYS_ID[new Date().getDay()];

  const todaySubjects = APP.subjects.filter(s => s.day === todayDay);

  if (!todaySubjects.length) {
    grid.classList.add('hidden');
    empty.classList.remove('hidden');
    return;
  }

  grid.classList.remove('hidden');
  empty.classList.add('hidden');
  grid.innerHTML = '';

  todaySubjects.forEach(subj => {
    const status = getSubjectStatus(subj) || 'upcoming';
    const statusLabel = status === 'ongoing' ? 'BERLANGSUNG' : status === 'upcoming' ? 'MENDATANG' : 'SELESAI';

    const card = document.createElement('div');
    card.className = `today-card status-${status}`;
    card.dataset.subjectId = subj.id;
    card.innerHTML = `
      <div class="status-badge ${status}">
        <span class="status-dot"></span>
        <span>${statusLabel}</span>
      </div>
      <div class="card-subject">${subj.name}</div>
      <div class="card-time">⏱ ${subj.time}</div>
      <div class="card-room">📍 ${subj.location}</div>
    `;
    card.addEventListener('click', () => openModal(subj.id));
    addRipple(card);
    grid.appendChild(card);
  });
}

// ─── SUBJECTS GRID ────────────────────────────────────────────────────────────

function renderSubjectsGrid() {
  const grid = document.getElementById('subjects-grid');
  grid.innerHTML = '';

  APP.subjects.forEach((subj, idx) => {
    const card = document.createElement('div');
    card.className = 'subject-card';
    card.dataset.subjectId = subj.id;
    card.innerHTML = `
      <span class="card-sks">${subj.sks} SKS</span>
      <span class="card-day-badge">${subj.day}</span>
      <div class="card-name">${subj.name}</div>
      <div class="card-meta">
        <span>⏱ ${subj.time}</span>
        <span>📍 ${subj.location}</span>
        <span>👤 ${subj.lecturer}</span>
      </div>
    `;
    card.addEventListener('click', () => openModal(subj.id));
    addRipple(card);
    grid.appendChild(card);

    // Stagger reveal
    setTimeout(() => card.classList.add('revealed'), 60 * idx + 100);
  });
}

// ─── MODAL ────────────────────────────────────────────────────────────────────

function openModal(subjectId) {
  const subj = APP.subjects.find(s => s.id === subjectId);
  if (!subj) return;
  activeSubjectId = subjectId;

  const overlay = document.getElementById('modal-overlay');
  const body    = document.getElementById('modal-body');

  body.innerHTML = buildModalHTML(subj);
  overlay.classList.remove('hidden');
  requestAnimationFrame(() => overlay.classList.add('visible'));

  // Notes autosave
  const notesEl   = body.querySelector('.notes-area');
  const wordCount  = body.querySelector('.word-count');
  const saveInd    = body.querySelector('.save-indicator');

  notesEl.value = subj.notes || '';
  updateWordCount(notesEl, wordCount);

  notesEl.addEventListener('input', () => {
    updateWordCount(notesEl, wordCount);
    clearTimeout(notesSaveTimer);
    saveInd.classList.remove('visible');
    notesSaveTimer = setTimeout(() => {
      subj.notes = notesEl.value;
      saveData();
      saveInd.classList.add('visible');
      setTimeout(() => saveInd.classList.remove('visible'), 2000);
    }, 800);
  });

  // Drive input
  const driveInput = body.querySelector('.drive-input');
  const driveBtn   = body.querySelector('.drive-open-btn');
  if (driveInput) {
    driveInput.value = subj.driveLink || '';
    driveInput.addEventListener('input', () => {
      subj.driveLink = driveInput.value.trim();
      saveData();
    });
  }
  if (driveBtn) {
    driveBtn.addEventListener('click', () => {
      const link = subj.driveLink || driveInput?.value?.trim();
      if (link) {
        window.open(link, '_blank');
      } else {
        showToast('Masukkan link Drive terlebih dahulu.');
      }
    });
  }

  // Lens btn
  const lensBtn = body.querySelector('.lens-btn');
  if (lensBtn) {
    lensBtn.addEventListener('click', () => {
      window.open('https://lens.google.com/', '_blank');
    });
  }

  // Image upload
  const imgInput    = body.querySelector('.img-input');
  const imgGrid     = body.querySelector('.image-preview-grid');
  renderImagePreviews(subj, imgGrid);

  if (imgInput) {
    imgInput.addEventListener('change', async () => {
      const files = Array.from(imgInput.files);
      for (const file of files) {
        const b64 = await fileToBase64(file);
        subj.images.push(b64);
      }
      saveData();
      renderImagePreviews(subj, imgGrid);
      showToast('Gambar berhasil ditambahkan.');
    });
  }
}

function buildModalHTML(subj) {
  return `
    <span class="modal-tag">${subj.day} · ${subj.sks} SKS</span>
    <h2 class="modal-title">${subj.name}</h2>

    <div class="modal-info-grid">
      <div class="modal-info-item">
        <label>Waktu</label>
        <span>${subj.time}</span>
      </div>
      <div class="modal-info-item">
        <label>Ruangan</label>
        <span>${subj.location}</span>
      </div>
      <div class="modal-info-item">
        <label>Dosen</label>
        <span>${subj.lecturer}</span>
      </div>
      <div class="modal-info-item">
        <label>SKS</label>
        <span>${subj.sks} SKS</span>
      </div>
    </div>

    <hr class="modal-divider" />

    <span class="modal-section-label">Catatan Kuliah</span>
    <textarea class="notes-area" placeholder="Tulis catatan Anda di sini..."></textarea>
    <div class="notes-meta">
      <span class="word-count">0 kata</span>
      <span class="save-indicator">✓ Tersimpan</span>
    </div>

    <hr class="modal-divider" />

    <span class="modal-section-label">Aksi Cepat</span>
    <div class="modal-actions">
      <button class="action-btn lens-btn">🔍 Google Lens</button>
      <label class="action-btn" style="cursor:pointer;">
        📷 Upload Foto
        <input type="file" class="img-input" accept="image/*" multiple style="display:none;" />
      </label>
    </div>

    <hr class="modal-divider" />

    <span class="modal-section-label">Link Google Drive</span>
    <div class="drive-input-wrap">
      <input class="drive-input" type="url" placeholder="https://drive.google.com/..." />
      <button class="action-btn drive-open-btn">Buka ↗</button>
    </div>

    <div class="image-preview-grid" style="margin-top:20px;"></div>
  `;
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('visible');
  setTimeout(() => {
    overlay.classList.add('hidden');
    activeSubjectId = null;
  }, 400);
}

function updateWordCount(el, display) {
  const words = el.value.trim() ? el.value.trim().split(/\s+/).length : 0;
  display.textContent = `${words} kata`;
}

function renderImagePreviews(subj, container) {
  if (!container) return;
  container.innerHTML = '';
  (subj.images || []).forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    container.appendChild(img);
  });
}

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload  = e => res(e.target.result);
    reader.onerror = () => rej(new Error('Read failed'));
    reader.readAsDataURL(file);
  });
}

// ─── RIPPLE ───────────────────────────────────────────────────────────────────

function addRipple(el) {
  el.addEventListener('click', e => {
    const rect   = el.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);
    const x      = e.clientX - rect.left - size / 2;
    const y      = e.clientY - rect.top  - size / 2;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
    el.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
}

// ─── TOAST ────────────────────────────────────────────────────────────────────

let toastTimer = null;

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  requestAnimationFrame(() => toast.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 2800);
}

// ─── EVENT BINDINGS ──────────────────────────────────────────────────────────

function bindEvents() {
  // Name submit
  document.getElementById('name-submit').addEventListener('click', submitName);
  document.getElementById('name-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') submitName();
  });

  // Modal close
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });

  // Logout
  document.getElementById('logout-btn').addEventListener('click', () => {
    APP.userName = '';
    saveData();
    location.reload();
  });

  // Sidebar nav (visual only — scroll to sections)
  document.querySelectorAll('.nav-btn[data-section]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const sec = btn.dataset.section === 'dashboard' ? 'hero' : 'schedule-section';
      document.getElementById(sec)?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// ─── CLOCK TICK ──────────────────────────────────────────────────────────────

function startClock() {
  updateClock();
  setInterval(updateClock, 1000);
}

// ─── INIT ─────────────────────────────────────────────────────────────────────

function init() {
  loadData();
  bindEvents();
  startClock();
  runBoot();
}

document.addEventListener('DOMContentLoaded', init);
