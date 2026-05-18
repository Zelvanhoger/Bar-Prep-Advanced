// ============ STATE / STORAGE ============
const STORAGE_PREFIX = 'barbri_dc_2026_';
let _storageWarned = false;
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(STORAGE_PREFIX + key);
      return v ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) {
      // Quota atteint ou storage désactivé
      if (!_storageWarned && typeof toast === 'function') {
        _storageWarned = true;
        toast('⚠️ Mémoire navigateur saturée — exporte un backup JSON depuis Tactiques');
        // Auto-reset du flag après 30s pour permettre une nouvelle alerte si besoin
        setTimeout(() => { _storageWarned = false; }, 30000);
      }
      console.warn('localStorage write failed:', key, err);
      return false;
    }
  }
};

let mbeLog = store.get('mbe_log', []);
let essayLog = store.get('essay_log', []);
let simLog = store.get('sim_log', []);
let drillStats = store.get('drill_stats', {}); // {subject_key: {hit: n, miss: n}}
let studyDays = store.get('study_days', []); // ['2026-05-20', '2026-05-21', ...] - dates où il y a eu activité

// v0.5.0 — nouveaux stores
let fsrsState = store.get('fsrs_state', {});       // {cardId: {stability, difficulty, due, lastReview, reps, lapses, history}}
let fsrsHistory = store.get('fsrs_history', []);   // [{ts, cardId, rating, daysSince, success}] - pour rétention
let pomodoroLog = store.get('pomodoro_log', []);   // [{ts, mode, durationMin}]
let goalsByWeek = store.get('goals_by_week', {});  // {"2026-W21": {mbeQ, essays, pomodoros}}
let dailyNotes = store.get('daily_notes', {});     // {"2026-05-20": "texte"}

// ============ CONSTANTS ============
const EXAM_DATE = new Date('2026-07-28T00:00:00');
const START_DATE = new Date('2026-05-20T00:00:00');

const SUBJECTS_MBE = ['Torts', 'Contracts', 'Criminal Law/Pro', 'Evidence', 'Real Property', 'Constitutional Law', 'Civil Procedure'];
const SUBJECT_KEY_MAP = {
  'Torts': 'torts',
  'Contracts': 'contracts',
  'Criminal Law/Pro': 'crim',
  'Evidence': 'evidence',
  'Real Property': 'property',
  'Constitutional Law': 'conlaw',
  'Civil Procedure': 'civpro'
};

// ============ NAVIGATION ============
function navigate(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const sec = document.getElementById(sectionId);
  const nav = document.querySelector(`[data-section="${sectionId}"]`);
  if (sec) sec.classList.add('active');
  if (nav) nav.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  // Re-render contextuel
  if (sectionId === 'analytics') renderAnalytics();
  if (sectionId === 'dashboard') renderDashboard();
  if (sectionId === 'today') { renderToday(); }
  if (sectionId === 'flashcards') refreshSubjectSelectOptions();
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    navigate(item.dataset.section);
  });
});

// ============ CURSOR ============
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');
let cursorX = 0, cursorY = 0;
let ringX = 0, ringY = 0;

if (window.matchMedia('(hover: hover)').matches) {
  document.addEventListener('mousemove', (e) => {
    cursorX = e.clientX;
    cursorY = e.clientY;
    cursorDot.style.left = cursorX + 'px';
    cursorDot.style.top = cursorY + 'px';
  });
  
  function animateRing() {
    ringX += (cursorX - ringX) * 0.15;
    ringY += (cursorY - ringY) * 0.15;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();
  
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest('a, button, .nav-item, .flashcard, .outline-tab, input, select, .phase-week, .card')) {
      cursorRing.classList.add('hover');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest('a, button, .nav-item, .flashcard, .outline-tab, input, select, .phase-week, .card')) {
      cursorRing.classList.remove('hover');
    }
  });
}

// ============ THEME TOGGLE ============
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  store.set('theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#14110D' : '#7C1F2C');
  }
}

function initTheme() {
  const stored = store.get('theme', null);
  if (stored === 'dark' || stored === 'light') {
    applyTheme(stored);
  } else {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

// ============ STREAK TRACKING ============
function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function markStudyDay(dateStr) {
  const key = dateStr || todayKey();
  if (!studyDays.includes(key)) {
    studyDays.push(key);
    studyDays.sort();
    store.set('study_days', studyDays);
  }
}

function computeStreak() {
  if (!studyDays.length) return { current: 0, best: 0, active: false };
  
  // Set unique trié desc
  const set = new Set(studyDays);
  const sorted = [...set].sort();
  
  // Best streak (jamais reset, prend tout l'historique)
  let best = 0, run = 0;
  let prev = null;
  for (const d of sorted) {
    if (prev === null) {
      run = 1;
    } else {
      const diff = (new Date(d) - new Date(prev)) / (1000 * 60 * 60 * 24);
      if (diff === 1) run++;
      else run = 1;
    }
    if (run > best) best = run;
    prev = d;
  }
  
  // Current streak : on remonte depuis aujourd'hui (ou hier si rien aujourd'hui).
  // Si pas d'activité hier ni aujourd'hui → streak cassé
  const today = todayKey();
  const yesterday = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  })();
  
  let current = 0;
  let cursor;
  let active = false;
  if (set.has(today)) {
    cursor = today;
    active = true;
  } else if (set.has(yesterday)) {
    cursor = yesterday;
    active = false; // streak en péril : pas encore étudié aujourd'hui
  } else {
    return { current: 0, best, active: false };
  }
  
  while (set.has(cursor)) {
    current++;
    const d = new Date(cursor);
    d.setDate(d.getDate() - 1);
    cursor = d.toISOString().slice(0, 10);
  }
  
  return { current, best, active };
}

function renderStreak() {
  const { current, active } = computeStreak();
  const el = document.getElementById('streak-mini');
  const num = document.getElementById('streak-num');
  if (!el || !num) return;
  num.textContent = current;
  if (active && current > 0) {
    el.classList.add('active');
  } else {
    el.classList.remove('active');
  }
}
function daysLeft() {
  const now = new Date();
  return Math.max(0, Math.ceil((EXAM_DATE - now) / (1000 * 60 * 60 * 24)));
}

function currentWeekNum() {
  const now = new Date();
  if (now < START_DATE) return 0; // pas encore commencé
  if (now > EXAM_DATE) return 11;
  const dayDiff = Math.floor((now - START_DATE) / (1000 * 60 * 60 * 24));
  return Math.min(10, Math.floor(dayDiff / 7) + 1);
}

function currentDayInWeek() {
  const now = new Date();
  if (now < START_DATE) return null;
  const dayDiff = Math.floor((now - START_DATE) / (1000 * 60 * 60 * 24));
  return dayDiff % 7;
}

function todaysTask() {
  const weekNum = currentWeekNum();
  if (weekNum === 0 || weekNum > 10) return null;
  const week = BARBRI_PLAN.weeks[weekNum - 1];
  if (!week) return null;
  
  // Semaine 1 commence un mercredi (jour 0 = mer)
  // Semaines 2-10 commencent un lundi
  let dayIdx = currentDayInWeek();
  if (weekNum > 1) {
    // Recalcule en partant du lundi de la semaine 2 (25 mai)
    const week2Start = new Date('2026-05-25T00:00:00');
    const now = new Date();
    const daysFromW2 = Math.floor((now - week2Start) / (1000 * 60 * 60 * 24));
    dayIdx = daysFromW2 % 7;
  }
  
  return {
    week,
    weekNum,
    day: week.days[dayIdx] || week.days[week.days.length - 1]
  };
}

// ============ DASHBOARD RENDERS ============
function renderCountdown() {
  const d = daysLeft();
  const w = Math.ceil(d / 7);
  const dl = document.getElementById('days-left');
  const wl = document.getElementById('weeks-left');
  const sb = document.getElementById('sidebar-days');
  if (dl) dl.textContent = d;
  if (wl) wl.textContent = w;
  if (sb) sb.textContent = d;
}

function renderStats() {
  const totalQ = mbeLog.reduce((s, e) => s + e.questions, 0);
  const totalC = mbeLog.reduce((s, e) => s + e.correct, 0);
  const pct = totalQ > 0 ? (totalC / totalQ) * 100 : 0;
  
  document.getElementById('stat-mbe-pct').textContent = totalQ > 0 ? pct.toFixed(1) + '%' : '—';
  document.getElementById('stat-mbe-count').textContent = totalQ > 0 ? `${totalC} / ${totalQ} questions` : 'Aucune session';
  document.getElementById('stat-mbe-total').textContent = totalQ.toLocaleString('fr-FR');
  document.getElementById('stat-essays').textContent = essayLog.length;
  
  const wn = currentWeekNum();
  let phase = 'Pré-démarrage';
  if (wn >= 1 && wn <= 4) phase = 'Learning';
  else if (wn === 5) phase = 'Transition';
  else if (wn >= 6 && wn <= 8) phase = 'Practice';
  else if (wn >= 9 && wn <= 10) phase = 'Finition';
  else if (wn > 10) phase = 'Examen';
  document.getElementById('stat-phase').textContent = phase;
  document.getElementById('stat-week').textContent = wn > 0 && wn <= 10 ? `Semaine ${wn} / 10` : (wn > 10 ? 'Examen' : 'Démarre le 20 mai');
}

function renderTodayCard() {
  const focus = document.getElementById('today-focus');
  const t = todaysTask();
  if (!t) {
    focus.innerHTML = `<div class="today-week-num">Avant le démarrage</div>
      <div class="today-theme">La prep commence le mercredi 20 mai 2026.</div>
      <div class="today-task">Profite des derniers jours. Lis le plan, configure Barbri Premium, booke ton premier coaching call.</div>`;
    return;
  }
  focus.innerHTML = `
    <div class="today-week-num">Semaine ${t.weekNum} · ${t.week.phase}</div>
    <div class="today-theme">${t.week.theme}</div>
    <div class="today-task">
      <span class="today-task-meta">${t.day.d} · ${t.day.h}</span>
      ${t.day.task}
    </div>`;
}

function renderSubjectGrid() {
  const grid = document.getElementById('subject-grid');
  const allSubjects = [...SUBJECTS_MBE, 'Business Associations'];
  grid.innerHTML = allSubjects.map(subj => {
    const sessions = mbeLog.filter(e => e.subject === subj);
    const q = sessions.reduce((s, e) => s + e.questions, 0);
    const c = sessions.reduce((s, e) => s + e.correct, 0);
    const pct = q > 0 ? (c / q) * 100 : 0;
    let cls = 'empty';
    if (q > 0) {
      if (pct >= 65) cls = 'good';
      else if (pct >= 55) cls = 'warn';
      else cls = 'bad';
    }
    return `
      <div class="subject-cell ${cls}">
        <div class="subject-name">${subj}</div>
        <div class="subject-bar"><div class="subject-bar-fill" style="width:${Math.min(100, pct)}%"></div></div>
        <div class="subject-stats">
          <span>${q} questions</span>
          <span class="subject-pct">${q > 0 ? pct.toFixed(0) + '%' : '—'}</span>
        </div>
      </div>`;
  }).join('');
}

function renderPhaseRoadmap() {
  const roadmap = document.getElementById('phase-roadmap');
  const wn = currentWeekNum();
  const labels = ['Lancement', 'Learning', 'Learning', 'Learning', 'Transition', 'Practice', 'Practice', 'Simulé', 'Finition', 'Taper'];
  roadmap.innerHTML = Array.from({ length: 10 }, (_, i) => {
    const n = i + 1;
    let cls = '';
    if (n === wn) cls = 'current';
    else if (n < wn) cls = 'past';
    return `
      <div class="phase-week ${cls}" data-week="${n}">
        <div class="phase-week-num">${n}</div>
        <div class="phase-week-label">${labels[i]}</div>
      </div>`;
  }).join('');
  // click to navigate to plan
  roadmap.querySelectorAll('.phase-week').forEach(el => {
    el.addEventListener('click', () => {
      navigate('plan');
      setTimeout(() => {
        const target = document.querySelector(`#week-${el.dataset.week}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    });
  });
}

function renderDashboard() {
  renderCountdown();
  renderStats();
  renderTodayCard();
  renderSubjectGrid();
  renderPhaseRoadmap();
  renderStreak();
  renderGoalsDashboard();
}

// ============ PLAN ============
function renderPlan() {
  const c = document.getElementById('plan-content');
  const wn = currentWeekNum();
  c.innerHTML = BARBRI_PLAN.weeks.map(w => `
    <div class="week-block ${w.num === wn ? 'current' : ''}" id="week-${w.num}">
      <div class="week-block-header">
        <div>
          <div class="week-block-num">Semaine ${w.num} · ${w.dates}</div>
          <h2 class="week-block-title">${w.label}</h2>
        </div>
        <div class="week-phase-tag">${w.phase}</div>
      </div>
      <div class="week-theme">${w.theme}</div>
      <div class="week-meta">
        <div class="week-meta-item">
          <div class="week-meta-label">Lectures</div>
          <div class="week-meta-value">${w.lectures}</div>
        </div>
        <div class="week-meta-item">
          <div class="week-meta-label">MBE cible</div>
          <div class="week-meta-value">${w.mbeTarget}</div>
        </div>
        <div class="week-meta-item">
          <div class="week-meta-label">Essais</div>
          <div class="week-meta-value">${w.essays}</div>
        </div>
      </div>
      <div class="week-days">
        ${w.days.map(d => `
          <div class="week-day">
            <div class="week-day-name">${d.d}</div>
            <div class="week-day-hours">${d.h}</div>
            <div class="week-day-task">${d.task}</div>
          </div>`).join('')}
      </div>
      ${w.watch ? `<div class="week-watch">${w.watch}</div>` : ''}
    </div>
  `).join('');
}

// ============ TODAY ============
function renderToday() {
  const c = document.getElementById('today-content');
  const t = todaysTask();
  const now = new Date();
  const fmt = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  
  if (!t) {
    c.innerHTML = `
      <div class="today-hero">
        <div class="today-hero-date">${fmt}</div>
        <div class="today-hero-task">La prep commence le mercredi 20 mai 2026.</div>
        <span class="today-hero-hours">Pre-prep</span>
      </div>
      <div class="today-context">
        <div class="today-context-card">
          <div class="today-context-label">À faire d'ici le 20 mai</div>
          <div class="today-context-value">
            Configurer le PSP Barbri avec date de début 20 mai. Tester ExamSoft. Booker le premier coaching call. Récupérer les outlines imprimés. Installer l'app Barbri sur ton téléphone. Définir un espace de travail dédié.
          </div>
        </div>
        <div class="today-context-card">
          <div class="today-context-label">Rythme cible</div>
          <div class="today-context-value">
            6-7 h/jour · 6 jours/7 · ≈ 40 h/semaine. Ce sont les valeurs Barbri standard pour un examen UBE en 10 semaines.
          </div>
        </div>
      </div>`;
    renderTodayExtras();
    return;
  }
  
  c.innerHTML = `
    <div class="today-hero">
      <div class="today-hero-date">${fmt} · ${t.day.d}</div>
      <div class="today-hero-task">${t.day.task}</div>
      <span class="today-hero-hours">${t.day.h}</span>
    </div>
    <div class="today-context">
      <div class="today-context-card">
        <div class="today-context-label">Thème de la semaine ${t.weekNum} — ${t.week.phase}</div>
        <div class="today-context-value">${t.week.theme}</div>
      </div>
      <div class="today-context-card">
        <div class="today-context-label">Objectifs de la semaine</div>
        <div class="today-context-value">
          <strong>Lectures.</strong> ${t.week.lectures}<br><br>
          <strong>MBE.</strong> ${t.week.mbeTarget}<br><br>
          <strong>Essais.</strong> ${t.week.essays}
        </div>
      </div>
    </div>
    ${t.week.watch ? `<div class="week-watch" style="margin-top:24px">${t.week.watch}</div>` : ''}
  `;
  renderTodayExtras();
}

// ============ OUTLINES ============
let currentOutline = 'torts';

function findOutline(id) {
  return BARBRI_OUTLINES.find(o => o.id === id);
}

function renderOutlineTabs() {
  const tabs = document.getElementById('outline-tabs');
  tabs.innerHTML = BARBRI_OUTLINES.map(o => `
    <button class="outline-tab ${o.id === currentOutline ? 'active' : ''}" data-outline="${o.id}">${o.name} <span style="opacity:.5;font-family:var(--f-mono);font-size:11px;margin-left:6px">${o.weight}</span></button>
  `).join('');
  tabs.querySelectorAll('.outline-tab').forEach(t => {
    t.addEventListener('click', () => {
      currentOutline = t.dataset.outline;
      renderOutlineTabs();
      renderOutlineContent();
    });
  });
}

let outlineSearch = '';

function normalize(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function highlightMatches(text, query) {
  if (!query) return text;
  const q = normalize(query);
  // Match insensitive sur le texte d'origine en utilisant la version normalisée pour repérage
  const nText = normalize(text);
  const result = [];
  let i = 0;
  while (i < nText.length) {
    const idx = nText.indexOf(q, i);
    if (idx === -1) {
      result.push(text.slice(i));
      break;
    }
    result.push(text.slice(i, idx));
    result.push(`<mark class="outline-mark">${text.slice(idx, idx + q.length)}</mark>`);
    i = idx + q.length;
  }
  return result.join('');
}

function renderOutlineContent() {
  const c = document.getElementById('outline-content');
  const o = findOutline(currentOutline);
  const countEl = document.getElementById('outline-search-count');
  if (!o) { c.innerHTML = ''; if (countEl) countEl.textContent = ''; return; }

  const q = outlineSearch.trim();
  const qNorm = normalize(q);

  // Filtrage : on garde les sections avec au moins un item match
  let totalItems = 0;
  let matchedItems = 0;
  const filteredSections = o.sections.map(s => {
    const items = s.items.filter(item => {
      totalItems++;
      if (!q) return true;
      const blob = normalize(s.title + ' ' + item.rule + ' ' + item.details);
      const hit = blob.includes(qNorm);
      if (hit) matchedItems++;
      return hit;
    });
    // Si le titre matche, on inclut tous les items de la section
    const titleMatch = q && normalize(s.title).includes(qNorm);
    if (titleMatch && items.length === 0) {
      s.items.forEach(() => matchedItems++);
      return { ...s, items: s.items };
    }
    return { ...s, items };
  }).filter(s => s.items.length > 0);

  // Compteur
  if (countEl) {
    if (q) {
      countEl.textContent = `${matchedItems} / ${totalItems} règles`;
      countEl.classList.toggle('zero', matchedItems === 0);
    } else {
      countEl.textContent = `${totalItems} règles`;
      countEl.classList.remove('zero');
    }
  }

  if (filteredSections.length === 0) {
    c.innerHTML = `
      <div class="outline-meta">${o.tagline}</div>
      <div class="outline-empty">Aucune règle ne contient « ${escapeHtml(q)} » dans cette matière.<br>Essaie un mot-clé plus court ou change de matière.</div>
    `;
    return;
  }

  c.innerHTML = `
    <div class="outline-meta">${o.tagline}</div>
    ${filteredSections.map(s => `
      <div class="outline-section">
        <h3 class="outline-section-title">${q ? highlightMatches(s.title, q) : s.title}</h3>
        ${s.items.map(item => `<div class="outline-rule"><span><strong>${q ? highlightMatches(item.rule, q) : item.rule}.</strong> ${q ? highlightMatches(item.details, q) : item.details}</span></div>`).join('')}
      </div>
    `).join('')}
  `;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function setupOutlineSearch() {
  const input = document.getElementById('outline-search');
  const clearBtn = document.getElementById('outline-search-clear');
  if (!input) return;

  input.addEventListener('input', () => {
    outlineSearch = input.value;
    clearBtn.style.display = input.value ? 'flex' : 'none';
    renderOutlineContent();
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    outlineSearch = '';
    clearBtn.style.display = 'none';
    renderOutlineContent();
    input.focus();
  });

  // Esc pour effacer
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      e.stopPropagation();
      input.value = '';
      outlineSearch = '';
      clearBtn.style.display = 'none';
      renderOutlineContent();
    }
  });
}

// ============ FLASHCARDS — SELECT INDICATORS (v0.5.1) ============
// Le select de matière affiche le nombre de cartes dues SRS quand il y en a
function refreshSubjectSelectOptions() {
  const select = document.getElementById('flashcard-subject');
  if (!select || !window._flashSubjects) return;
  const previousValue = select.value;
  select.innerHTML = Object.entries(window._flashSubjects).map(([k, v]) => {
    const total = (BARBRI_FLASHCARDS[k] || []).length;
    // Compte les cartes dues uniquement parmi celles déjà vues (state existe)
    let due = 0;
    const now = Date.now();
    for (let i = 0; i < total; i++) {
      const s = fsrsGet(k, i);
      if (s && new Date(s.due).getTime() <= now) due++;
    }
    const dueTag = due > 0 ? ` · ${due} dues` : '';
    return `<option value="${k}">${v} (${total} cartes${dueTag})</option>`;
  }).join('');
  if (previousValue) select.value = previousValue;
}

function setupSubjectDueIndicators() {
  // Refresh quand on navigue vers flashcards
  // Le setupFlashcards a déjà fait un premier render, mais on rafraîchit à chaque visite
  // pour refléter les changements SRS faits ailleurs
}

// ============ FLASHCARDS ============
let flashState = {
  subject: 'torts',
  index: 0,
  flipped: false,
  deck: [],
  drillMode: false,
  srsMode: false,
  quizMode: false,
  quizDeck: [],
  quizIdx: 0,
  quizScore: 0,
  quizAnswered: false
};

function shuffleDeck() {
  const cards = (BARBRI_FLASHCARDS[flashState.subject] || []).slice();
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function loadFlashSubject(key, shuffle = false) {
  flashState.subject = key;
  flashState.deck = shuffle ? shuffleDeck() : (BARBRI_FLASHCARDS[key] || []).slice();
  flashState.index = 0;
  flashState.flipped = false;
  renderFlashcard();
  renderDrillStats();
}

function renderFlashcard() {
  const card = document.getElementById('flashcard');
  const front = document.getElementById('flashcard-front');
  const back = document.getElementById('flashcard-back');
  const progress = document.getElementById('flashcard-progress');
  const drillActions = document.getElementById('drill-actions');
  
  if (!flashState.deck.length) {
    front.textContent = 'Aucune carte disponible';
    back.textContent = '—';
    progress.textContent = '0 / 0';
    return;
  }
  
  const c = flashState.deck[flashState.index];
  front.textContent = c.front;
  back.textContent = c.back;
  progress.textContent = `${flashState.index + 1} / ${flashState.deck.length}`;
  
  if (flashState.flipped) card.classList.add('flipped');
  else card.classList.remove('flipped');
  
  // Drill mode : show su/pas-su when flipped
  if (flashState.drillMode && flashState.flipped) {
    drillActions.style.display = 'flex';
  } else {
    drillActions.style.display = 'none';
  }
}

function flipFlash() {
  flashState.flipped = !flashState.flipped;
  renderFlashcard();
}

function nextFlash() {
  flashState.index = (flashState.index + 1) % flashState.deck.length;
  flashState.flipped = false;
  renderFlashcard();
}

function prevFlash() {
  flashState.index = (flashState.index - 1 + flashState.deck.length) % flashState.deck.length;
  flashState.flipped = false;
  renderFlashcard();
}

function recordDrill(hit) {
  const key = flashState.subject;
  if (!drillStats[key]) drillStats[key] = { hit: 0, miss: 0 };
  if (hit) drillStats[key].hit++;
  else drillStats[key].miss++;
  store.set('drill_stats', drillStats);
  markStudyDay();
  renderStreak();
  renderDrillStats();
  // Avance auto à la carte suivante
  nextFlash();
}

function renderDrillStats() {
  const stats = document.getElementById('drill-stats');
  if (!flashState.drillMode) {
    stats.style.display = 'none';
    return;
  }
  stats.style.display = 'flex';
  const d = drillStats[flashState.subject] || { hit: 0, miss: 0 };
  const total = d.hit + d.miss;
  const pct = total > 0 ? Math.round((d.hit / total) * 100) : 0;
  stats.innerHTML = `
    <div class="drill-stat">
      <div class="drill-stat-label">Su</div>
      <div class="drill-stat-value hit">${d.hit}</div>
    </div>
    <div class="drill-stat">
      <div class="drill-stat-label">Pas su</div>
      <div class="drill-stat-value miss">${d.miss}</div>
    </div>
    <div class="drill-stat">
      <div class="drill-stat-label">Réussite</div>
      <div class="drill-stat-value pct">${total > 0 ? pct + '%' : '—'}</div>
    </div>
    <div class="drill-stat">
      <div class="drill-stat-label">Total</div>
      <div class="drill-stat-value">${total}</div>
    </div>
  `;
}

function toggleDrillMode() {
  // v0.5.0 : mutex avec SRS
  if (flashState.srsMode) {
    flashState.srsMode = false;
    const srsBtn = document.getElementById('flashcard-srs');
    if (srsBtn) {
      srsBtn.textContent = 'Révision SRS';
      srsBtn.classList.add('btn-secondary');
      srsBtn.classList.remove('btn-primary');
    }
    document.getElementById('srs-banner').style.display = 'none';
    document.getElementById('srs-actions').style.display = 'none';
    document.getElementById('srs-stats').style.display = 'none';
    // Restaure le deck normal
    flashState.deck = (BARBRI_FLASHCARDS[flashState.subject] || []).slice();
    flashState.index = 0;
    flashState.flipped = false;
  }
  // v0.5.2 : mutex avec quiz
  if (flashState.quizMode) endQuickQuiz();
  
  flashState.drillMode = !flashState.drillMode;
  const btn = document.getElementById('flashcard-drill');
  if (flashState.drillMode) {
    btn.textContent = 'Quitter drill';
    btn.classList.add('btn-primary');
    btn.classList.remove('btn-secondary');
    toast('Mode drill activé — retourne la carte puis marque Su/Pas su');
  } else {
    btn.textContent = 'Mode drill';
    btn.classList.add('btn-secondary');
    btn.classList.remove('btn-primary');
  }
  renderFlashcard();
  renderDrillStats();
}

function setupFlashcards() {
  const select = document.getElementById('flashcard-subject');
  const flashSubjects = {
    torts: 'Torts',
    contracts: 'Contracts',
    crim: 'Criminal Law/Pro',
    evidence: 'Evidence',
    property: 'Real Property',
    conlaw: 'Constitutional Law',
    civpro: 'Civil Procedure',
    ba: 'Business Associations',
    highly_tested: '★ Highly-Tested (cross-matières)'
  };
  // Stocker pour pouvoir re-render avec les indicateurs SRS plus tard
  window._flashSubjects = flashSubjects;
  refreshSubjectSelectOptions();
  
  select.addEventListener('change', () => loadFlashSubject(select.value));
  document.getElementById('flashcard').addEventListener('click', flipFlash);
  document.getElementById('flashcard-flip').addEventListener('click', flipFlash);
  document.getElementById('flashcard-next').addEventListener('click', nextFlash);
  document.getElementById('flashcard-prev').addEventListener('click', prevFlash);
  document.getElementById('flashcard-drill').addEventListener('click', toggleDrillMode);
  document.getElementById('drill-hit').addEventListener('click', () => recordDrill(true));
  document.getElementById('drill-miss').addEventListener('click', () => recordDrill(false));
  document.getElementById('flashcard-shuffle').addEventListener('click', () => {
    flashState.deck = shuffleDeck();
    flashState.index = 0;
    flashState.flipped = false;
    renderFlashcard();
    toast('Deck mélangé');
  });
  document.getElementById('flashcard-reset').addEventListener('click', () => {
    loadFlashSubject(flashState.subject, false);
    toast('Deck remis à zéro');
  });
  
  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (!document.getElementById('flashcards').classList.contains('active')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Space') { e.preventDefault(); nextFlash(); }
    if (e.key === 'r' || e.key === 'R') flipFlash();
    if (e.key === 'ArrowRight') nextFlash();
    if (e.key === 'ArrowLeft') prevFlash();
    if (flashState.drillMode && flashState.flipped) {
      if (e.key === 'j' || e.key === 'J') recordDrill(false);
      if (e.key === 'k' || e.key === 'K') recordDrill(true);
    }
  });
  
  loadFlashSubject('torts');
}

// ============ MBE TRACKER ============
function pctClass(pct) {
  if (pct >= 65) return 'pct-good';
  if (pct >= 55) return 'pct-warn';
  return 'pct-bad';
}

function renderMBETable() {
  const tbody = document.getElementById('mbe-tbody');
  if (!mbeLog.length) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--c-ink-mute);font-style:italic">Aucune session enregistrée. Ajoute ta première au-dessus.</td></tr>';
    return;
  }
  const sorted = [...mbeLog].sort((a, b) => b.date.localeCompare(a.date));
  tbody.innerHTML = sorted.map(e => {
    const pct = e.questions > 0 ? (e.correct / e.questions * 100) : 0;
    return `
      <tr>
        <td>${e.date}</td>
        <td>${e.subject}</td>
        <td class="num">${e.questions}</td>
        <td class="num">${e.correct}</td>
        <td class="num pct-cell ${pctClass(pct)}">${pct.toFixed(0)}%</td>
        <td class="num">${e.time || '—'}</td>
        <td>${e.notes || '—'}</td>
        <td><button class="row-delete" data-id="${e.id}" title="Supprimer">×</button></td>
      </tr>`;
  }).join('');
  tbody.querySelectorAll('.row-delete').forEach(b => {
    b.addEventListener('click', () => {
      mbeLog = mbeLog.filter(x => x.id !== b.dataset.id);
      store.set('mbe_log', mbeLog);
      renderMBETable();
      renderMBEStats();
      renderDashboard();
      toast('Session supprimée');
    });
  });
}

function renderMBEStats() {
  const stats = document.getElementById('mbe-stats');
  const totalQ = mbeLog.reduce((s, e) => s + e.questions, 0);
  const totalC = mbeLog.reduce((s, e) => s + e.correct, 0);
  const pct = totalQ > 0 ? (totalC / totalQ * 100) : 0;
  const totalTime = mbeLog.reduce((s, e) => s + (e.time || 0), 0);
  const avgTime = totalQ > 0 ? (totalTime / totalQ) : 0;
  const sessions = mbeLog.length;
  
  stats.innerHTML = `
    <div class="mbe-stat">
      <div class="mbe-stat-label">Sessions</div>
      <div class="mbe-stat-value">${sessions}</div>
    </div>
    <div class="mbe-stat">
      <div class="mbe-stat-label">Total questions</div>
      <div class="mbe-stat-value">${totalQ}</div>
    </div>
    <div class="mbe-stat">
      <div class="mbe-stat-label">Réussite globale</div>
      <div class="mbe-stat-value">${totalQ > 0 ? pct.toFixed(1) + '%' : '—'}</div>
    </div>
    <div class="mbe-stat">
      <div class="mbe-stat-label">Temps moyen / Q</div>
      <div class="mbe-stat-value">${avgTime > 0 ? avgTime.toFixed(1) + ' min' : '—'}</div>
    </div>
  `;
}

function setupMBEForm() {
  // Date par défaut = aujourd'hui
  document.getElementById('mbe-date').valueAsDate = new Date();
  
  document.getElementById('mbe-add').addEventListener('click', () => {
    const date = document.getElementById('mbe-date').value;
    const subject = document.getElementById('mbe-subject').value;
    const questions = parseInt(document.getElementById('mbe-questions').value);
    const correct = parseInt(document.getElementById('mbe-correct').value);
    const time = parseInt(document.getElementById('mbe-time').value) || 0;
    const notes = document.getElementById('mbe-notes').value.trim();
    
    if (!date || !questions || isNaN(correct)) {
      toast('Date, questions et correctes requis');
      return;
    }
    if (correct > questions) {
      toast('Correctes > Questions impossible');
      return;
    }
    
    mbeLog.push({
      id: 'mbe_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      date, subject, questions, correct, time, notes
    });
    store.set('mbe_log', mbeLog);
    markStudyDay(date);
    
    // Reset partial
    document.getElementById('mbe-questions').value = '';
    document.getElementById('mbe-correct').value = '';
    document.getElementById('mbe-time').value = '';
    document.getElementById('mbe-notes').value = '';
    
    renderMBETable();
    renderMBEStats();
    renderDashboard();
    toast(`Session ajoutée — ${correct}/${questions}`);
  });

  // Export CSV
  document.getElementById('mbe-export').addEventListener('click', () => {
    if (!mbeLog.length) {
      toast('Aucune session à exporter');
      return;
    }
    const headers = ['Date', 'Matière', 'Questions', 'Correctes', 'Pourcentage', 'Temps (min)', 'Notes'];
    const rows = [...mbeLog].sort((a, b) => a.date.localeCompare(b.date)).map(e => {
      const pct = e.questions > 0 ? (e.correct / e.questions * 100).toFixed(1) : '';
      return [e.date, e.subject, e.questions, e.correct, pct, e.time || '', (e.notes || '').replace(/"/g, '""')];
    });
    downloadCSV('mbe_log_' + new Date().toISOString().slice(0, 10) + '.csv', headers, rows);
    toast('CSV téléchargé');
  });

  // Clear all
  document.getElementById('mbe-clear').addEventListener('click', () => {
    if (!mbeLog.length) {
      toast('Déjà vide');
      return;
    }
    if (confirm(`Vraiment effacer ${mbeLog.length} sessions ? Cette action est irréversible.`)) {
      mbeLog = [];
      store.set('mbe_log', mbeLog);
      renderMBETable();
      renderMBEStats();
      renderDashboard();
      toast('Tout effacé');
    }
  });
}

// ============ CSV EXPORT HELPER ============
function downloadCSV(filename, headers, rows) {
  const escape = v => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [
    headers.map(escape).join(','),
    ...rows.map(row => row.map(escape).join(','))
  ].join('\n');
  // BOM pour Excel UTF-8
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============ SIMULÉS ============
function renderSimTable() {
  const tbody = document.getElementById('sim-tbody');
  if (!simLog.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--c-ink-mute);font-style:italic">Aucun simulé enregistré.</td></tr>';
    return;
  }
  const sorted = [...simLog].sort((a, b) => b.date.localeCompare(a.date));
  tbody.innerHTML = sorted.map(s => {
    const mbeCls = s.mbe ? (s.mbe >= 65 ? 'pct-good' : s.mbe >= 55 ? 'pct-warn' : 'pct-bad') : '';
    return `
      <tr>
        <td>${s.date}</td>
        <td>${s.type}</td>
        <td class="num pct-cell ${mbeCls}">${s.mbe ? s.mbe + '%' : '—'}</td>
        <td class="num">${s.mee || '—'}</td>
        <td class="num">${s.mpt || '—'}</td>
        <td>${s.notes || '—'}</td>
        <td><button class="row-delete" data-id="${s.id}" title="Supprimer">×</button></td>
      </tr>`;
  }).join('');
  tbody.querySelectorAll('.row-delete').forEach(b => {
    b.addEventListener('click', () => {
      simLog = simLog.filter(x => x.id !== b.dataset.id);
      store.set('sim_log', simLog);
      renderSimTable();
      toast('Simulé supprimé');
    });
  });
}

function setupSimForm() {
  document.getElementById('sim-date').valueAsDate = new Date();
  document.getElementById('sim-add').addEventListener('click', () => {
    const date = document.getElementById('sim-date').value;
    const type = document.getElementById('sim-type').value;
    const mbe = parseFloat(document.getElementById('sim-mbe').value) || 0;
    const mee = parseInt(document.getElementById('sim-mee').value) || 0;
    const mpt = parseInt(document.getElementById('sim-mpt').value) || 0;
    const notes = document.getElementById('sim-notes').value.trim();
    
    if (!date) {
      toast('Date requise');
      return;
    }
    if (!mbe && !mee && !mpt) {
      toast('Au moins un score requis');
      return;
    }
    
    simLog.push({
      id: 'sim_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      date, type, mbe, mee, mpt, notes
    });
    store.set('sim_log', simLog);
    markStudyDay(date);
    
    document.getElementById('sim-mbe').value = '';
    document.getElementById('sim-mee').value = '';
    document.getElementById('sim-mpt').value = '';
    document.getElementById('sim-notes').value = '';
    
    renderSimTable();
    toast('Simulé enregistré');
  });

  // v0.5.1 — Export CSV
  document.getElementById('sim-export')?.addEventListener('click', () => {
    if (!simLog.length) {
      toast('Aucun simulé à exporter');
      return;
    }
    const headers = ['Date', 'Type', 'MBE %', 'MEE /60', 'MPT /40', 'Score estimé /400', 'Notes'];
    // Calcul score estimé : MBE % × 2 (max 200) + MEE × 2 (max 120 si MEE sur 60) + MPT × 2 (max 80 si MPT sur 40)
    const rows = [...simLog].sort((a, b) => a.date.localeCompare(b.date)).map(s => {
      const mbeScore = (s.mbe || 0) * 2;       // max 200
      const meeScore = (s.mee || 0) * 2;       // MEE /60 → /120
      const mptScore = (s.mpt || 0) * 2;       // MPT /40 → /80
      const total = Math.round(mbeScore + meeScore + mptScore);
      return [s.date, s.type, s.mbe || '', s.mee || '', s.mpt || '', total, s.notes || ''];
    });
    downloadCSV('sim_log_' + new Date().toISOString().slice(0, 10) + '.csv', headers, rows);
    toast('CSV téléchargé');
  });
}

// ============ ESSAYS ============
function renderEssayTable() {
  const tbody = document.getElementById('essay-tbody');
  if (!essayLog.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--c-ink-mute);font-style:italic">Aucun essai enregistré.</td></tr>';
    return;
  }
  const sorted = [...essayLog].sort((a, b) => b.date.localeCompare(a.date));
  tbody.innerHTML = sorted.map(e => `
    <tr>
      <td>${e.date}</td>
      <td>${e.type}</td>
      <td>${e.subject}</td>
      <td>${e.topic}</td>
      <td class="num">${e.score || '—'}</td>
      <td>${e.submitted}</td>
      <td><button class="row-delete" data-id="${e.id}" title="Supprimer">×</button></td>
    </tr>`).join('');
  tbody.querySelectorAll('.row-delete').forEach(b => {
    b.addEventListener('click', () => {
      essayLog = essayLog.filter(x => x.id !== b.dataset.id);
      store.set('essay_log', essayLog);
      renderEssayTable();
      renderDashboard();
      toast('Essai supprimé');
    });
  });
}

function setupEssayForm() {
  document.getElementById('essay-date').valueAsDate = new Date();
  
  document.getElementById('essay-add').addEventListener('click', () => {
    const date = document.getElementById('essay-date').value;
    const type = document.getElementById('essay-type').value;
    const subject = document.getElementById('essay-subject').value;
    const topic = document.getElementById('essay-topic').value.trim();
    const score = parseInt(document.getElementById('essay-score').value) || 0;
    const submitted = document.getElementById('essay-submitted').value;
    
    if (!date || !topic) {
      toast('Date et sujet requis');
      return;
    }
    
    essayLog.push({
      id: 'es_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      date, type, subject, topic, score, submitted
    });
    store.set('essay_log', essayLog);
    markStudyDay(date);
    
    document.getElementById('essay-topic').value = '';
    document.getElementById('essay-score').value = '';
    
    renderEssayTable();
    renderDashboard();
    toast('Essai enregistré');
  });

  // Export CSV
  document.getElementById('essay-export').addEventListener('click', () => {
    if (!essayLog.length) {
      toast('Aucun essai à exporter');
      return;
    }
    const headers = ['Date', 'Type', 'Matière', 'Sujet', 'Score /10', 'Soumis'];
    const rows = [...essayLog].sort((a, b) => a.date.localeCompare(b.date)).map(e =>
      [e.date, e.type, e.subject, e.topic, e.score || '', e.submitted]
    );
    downloadCSV('essay_log_' + new Date().toISOString().slice(0, 10) + '.csv', headers, rows);
    toast('CSV téléchargé');
  });
}

// ============ RESOURCES ============
function renderResources() {
  const c = document.getElementById('resources-content');
  const cards = [
    {
      title: 'MBE — 50 % du score',
      items: [
        '<strong>Volume :</strong> 2 000+ questions sur les 10 semaines. Barbri en propose ~2 500, fais-en au minimum 80 %.',
        '<strong>Stratégie de lecture :</strong> lis la dernière phrase (la question) avant les faits — sinon tu lis avec un biais.',
        '<strong>Élimination :</strong> identifie 2 réponses « clairement fausses » avant de comparer les 2 restantes.',
        '<strong>Timing :</strong> 1 min 48 s par question. Marque, passe, reviens. Jamais blanc — pas de pénalité.',
        '<strong>Erreur log :</strong> pour chaque erreur, écris en 1 ligne POURQUOI. Relis-le toutes les semaines.'
      ]
    },
    {
      title: 'MEE — 30 % du score',
      items: [
        '<strong>IRAC strict :</strong> Issue — Rule — Application — Conclusion pour chaque issue identifiée.',
        '<strong>Roadmap :</strong> commence par « This question raises three issues: (1)..., (2)..., (3)... »',
        '<strong>Rule statement complet :</strong> même sans application parfaite, énoncer la règle te donne la majorité des points.',
        '<strong>Pas de fluff :</strong> va direct à la règle applicable, pas d\'historique common law.',
        '<strong>Highly-tested :</strong> Civil Pro, Business Associations, Contracts/UCC, Con Law, Real Property.'
      ]
    },
    {
      title: 'MPT — 20 % du score',
      items: [
        '<strong>Timing :</strong> 90 min. 30 min lecture File+Library, 10 min plan, 50 min rédaction.',
        '<strong>Format :</strong> memo to senior partner ≠ brief to court ≠ client letter. Le format compte autant que le fond.',
        '<strong>Sources :</strong> UNIQUEMENT le matériel fourni. Jamais une loi ou un cas vu en cours.',
        '<strong>Headings :</strong> sous-titres clairs. Les graders scannent.',
        '<strong>Volume :</strong> 6 MPT complets dans les 10 semaines, dont 4 chronométrés.'
      ]
    },
    {
      title: 'Hygiène mentale & physique',
      items: [
        '<strong>Sommeil :</strong> 7-8 h MINIMUM. Couché avant 23 h. Pas d\'étude après 21 h en S9-S10.',
        '<strong>Sport :</strong> 30 min de marche/sport par jour. Surtout les jours où tu n\'as pas envie.',
        '<strong>Café :</strong> max 2 tasses. Au-delà tu casses ton sommeil.',
        '<strong>Hydratation :</strong> 2 L d\'eau/jour. La fatigue cognitive est souvent une déshydratation.',
        '<strong>Pause :</strong> 1 jour complet de break par semaine. Pas de Barbri, pas de pensée bar.'
      ]
    },
    {
      title: 'Maximiser Barbri Premium',
      items: [
        '<strong>Coaching calls :</strong> semaine 1 (setup), semaine 4 (mid-check), semaine 8 (post-simulé).',
        '<strong>Direct Refresh :</strong> active dès la semaine 7 sur tes points faibles identifiés.',
        '<strong>Essay grading :</strong> soumets le max de ton quota (typiquement 8-12 essais en Premium).',
        '<strong>Dashboard Analytics :</strong> check tous les dimanches soirs, jamais en milieu de semaine.',
        '<strong>Score predictor :</strong> à consulter en semaine 8 seulement (sinon démoralisant).'
      ]
    },
    {
      title: 'Red flags à surveiller',
      items: [
        '<strong>MBE < 50 % en S5 :</strong> recale, 70 % du temps en pratique MBE jusqu\'à l\'examen.',
        '<strong>0 essai pendant 7 jours :</strong> danger. MEE+MPT = 50 % du score. 1 essai dès le lendemain.',
        '<strong>Énergie < 5/10 trois jours :</strong> tu fonces vers le burn-out. 24 h pause obligatoire.',
        '<strong>Sommeil < 6 h trois nuits :</strong> ce n\'est plus un problème d\'étude. Médecin.',
        '<strong>Score simulé S8 décevant :</strong> normal — progression moyenne de 8-12 pts ensuite.'
      ]
    }
  ];
  c.innerHTML = `<div class="resource-grid">${cards.map(card => `
    <div class="resource-card">
      <h3 class="resource-title">${card.title}</h3>
      <ul class="resource-list">${card.items.map(i => `<li>${i}</li>`).join('')}</ul>
    </div>`).join('')}</div>`;
}

// ============ TOAST ============
let toastTimer;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ============ ANALYTICS ============
function dailyActivityLevel(dateStr) {
  // Combine MBE sessions + essais + sim + drill pour scorer le niveau d'activité ce jour
  const mbeCount = mbeLog.filter(e => e.date === dateStr).length;
  const mbeQuestions = mbeLog.filter(e => e.date === dateStr).reduce((s, e) => s + e.questions, 0);
  const essayCount = essayLog.filter(e => e.date === dateStr).length;
  const simCount = simLog.filter(e => e.date === dateStr).length;
  // Pomodoro
  const pomos = (store.get('pomodoro_completed', {})[dateStr] || 0);
  
  // Score : 0 = rien, 1 = activité légère, 2 = modéré, 3 = solide, 4 = très solide
  const score = mbeQuestions * 1 + essayCount * 25 + simCount * 100 + pomos * 10;
  if (score === 0) return 0;
  if (score < 25) return 1;
  if (score < 75) return 2;
  if (score < 150) return 3;
  return 4;
}

function renderHeatmap() {
  const wrap = document.getElementById('heatmap-wrap');
  if (!wrap) return;
  
  // Génère les 71 jours du calendrier de prep (20 mai → 29 juillet)
  // Aligné sur les semaines : commencer par le lundi qui inclut START_DATE
  const start = new Date(START_DATE);
  const dayOfWeek = (start.getDay() + 6) % 7; // 0 = Mon, 6 = Sun
  start.setDate(start.getDate() - dayOfWeek);
  
  const today = todayKey();
  const endDate = new Date(EXAM_DATE);
  endDate.setDate(endDate.getDate() + 2);
  
  const cells = [];
  const cur = new Date(start);
  while (cur <= endDate) {
    const ds = cur.toISOString().slice(0, 10);
    const inPrep = cur >= START_DATE && cur <= EXAM_DATE;
    const isFuture = cur > new Date();
    const level = inPrep && !isFuture ? dailyActivityLevel(ds) : 0;
    const isToday = ds === today;
    
    const labelDate = cur.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
    const tooltipText = !inPrep ? `${labelDate} · hors prep` :
                       isFuture ? `${labelDate} · à venir` :
                       level === 0 ? `${labelDate} · rien` :
                       `${labelDate} · activité ${level}/4`;
    
    cells.push(`
      <div class="heatmap-cell ${isFuture ? 'future' : ''} ${isToday ? 'today' : ''}"
           data-level="${level}" data-date="${ds}">
        <span class="heatmap-cell-tooltip">${tooltipText}</span>
      </div>
    `);
    cur.setDate(cur.getDate() + 1);
  }
  
  wrap.innerHTML = cells.join('');
}

function renderMBEChart() {
  const wrap = document.getElementById('mbe-chart');
  if (!wrap) return;
  
  if (!mbeLog.length) {
    wrap.innerHTML = '<div class="chart-empty-state">Aucune donnée encore</div>';
    return;
  }
  
  // Moyenne mobile sur 7 jours roulants
  const sortedByDate = [...mbeLog].sort((a, b) => a.date.localeCompare(b.date));
  const uniqueDates = [...new Set(sortedByDate.map(e => e.date))];
  
  const points = uniqueDates.map(d => {
    // Tous les sessions jusqu'à cette date (cumulatif)
    const upTo = sortedByDate.filter(e => e.date <= d);
    const totalQ = upTo.reduce((s, e) => s + e.questions, 0);
    const totalC = upTo.reduce((s, e) => s + e.correct, 0);
    return { date: d, pct: totalQ > 0 ? (totalC / totalQ) * 100 : 0 };
  });
  
  if (points.length < 2) {
    // 1 seul point — affiche une barre
    wrap.innerHTML = `<div class="chart-empty-state">Score actuel : ${points[0].pct.toFixed(1)}% (continue, plus de data = plus de tendance)</div>`;
    return;
  }
  
  // SVG chart
  const w = 320, h = 160, padL = 32, padR = 12, padT = 16, padB = 24;
  const xs = (i) => padL + (i / (points.length - 1)) * (w - padL - padR);
  const ys = (v) => padT + (1 - v / 100) * (h - padT - padB);
  
  // Courbe avec smoothing simple (lignes droites entre points)
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xs(i)} ${ys(p.pct)}`).join(' ');
  const areaD = `${pathD} L ${xs(points.length - 1)} ${ys(0)} L ${xs(0)} ${ys(0)} Z`;
  
  // Grid lines à 25, 50, 65 (objectif), 75
  const gridLines = [25, 50, 65, 75].map(g => `
    <line class="chart-grid" x1="${padL}" y1="${ys(g)}" x2="${w - padR}" y2="${ys(g)}"/>
    <text class="chart-label" x="${padL - 6}" y="${ys(g) + 3}" text-anchor="end">${g}%</text>
  `).join('');
  
  const dots = points.map((p, i) => `<circle class="chart-dot" cx="${xs(i)}" cy="${ys(p.pct)}" r="3"/>`).join('');
  
  // Premier et dernier label de date
  const fmt = (d) => {
    const dt = new Date(d);
    return dt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };
  
  wrap.innerHTML = `
    <svg class="chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
      ${gridLines}
      <path class="chart-area" d="${areaD}"/>
      <path class="chart-line" d="${pathD}"/>
      ${dots}
      <text class="chart-label" x="${xs(0)}" y="${h - 6}">${fmt(points[0].date)}</text>
      <text class="chart-label" x="${xs(points.length - 1)}" y="${h - 6}" text-anchor="end">${fmt(points[points.length - 1].date)}</text>
    </svg>
  `;
}

function renderPomodoroChart() {
  const wrap = document.getElementById('pomodoro-chart');
  if (!wrap) return;
  
  const data = store.get('pomodoro_completed', {});
  
  // 14 derniers jours
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    days.push({ date: ds, count: data[ds] || 0 });
  }
  
  const max = Math.max(1, ...days.map(d => d.count));
  
  if (max === 1 && days.every(d => d.count === 0)) {
    wrap.innerHTML = '<div class="chart-empty-state">Aucune session Pomodoro encore</div>';
    return;
  }
  
  const w = 320, h = 160, padL = 24, padR = 8, padT = 16, padB = 24;
  const barWidth = (w - padL - padR) / days.length;
  
  const bars = days.map((d, i) => {
    const x = padL + i * barWidth;
    const barH = (d.count / max) * (h - padT - padB);
    const y = h - padB - barH;
    const isToday = i === days.length - 1;
    return `
      <rect class="chart-bar ${d.count === 0 ? 'empty' : ''}"
            x="${x + 2}" y="${y}" width="${barWidth - 4}" height="${Math.max(2, barH)}" rx="2">
        <title>${new Date(d.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} — ${d.count} session${d.count > 1 ? 's' : ''}</title>
      </rect>
    `;
  }).join('');
  
  wrap.innerHTML = `
    <svg class="chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
      <text class="chart-label" x="${padL - 6}" y="${padT + 6}" text-anchor="end">${max}</text>
      <text class="chart-label" x="${padL - 6}" y="${h - padB + 3}" text-anchor="end">0</text>
      <line class="chart-axis-line" x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}"/>
      ${bars}
    </svg>
  `;
}

function renderAnalyticsStats() {
  const { current, best } = computeStreak();
  
  document.getElementById('analytics-streak').textContent = current;
  document.getElementById('analytics-streak-best').textContent = best;
  document.getElementById('analytics-streak-sub').textContent = current > 0 ? `jour${current > 1 ? 's' : ''} consécutif${current > 1 ? 's' : ''}` : 'commence aujourd\'hui';
  
  // Jours d'étude
  const totalDays = studyDays.length;
  document.getElementById('analytics-days').textContent = totalDays;
  
  // % du calendrier (depuis le démarrage jusqu'à aujourd'hui ou fin)
  const now = new Date();
  const start = new Date(START_DATE);
  if (now >= start) {
    const dayCount = Math.min(71, Math.ceil((now - start) / (1000 * 60 * 60 * 24)) + 1);
    const pct = dayCount > 0 ? Math.round((totalDays / dayCount) * 100) : 0;
    document.getElementById('analytics-days-pct').textContent = `${pct}% du calendrier`;
  } else {
    document.getElementById('analytics-days-pct').textContent = 'avant le démarrage';
  }
  
  // Temps MBE
  const totalMin = mbeLog.reduce((s, e) => s + (e.time || 0), 0);
  const totalQ = mbeLog.reduce((s, e) => s + e.questions, 0);
  const hours = Math.floor(totalMin / 60);
  const min = totalMin % 60;
  document.getElementById('analytics-mbe-time').textContent = totalMin > 0 ? `${hours}h${String(min).padStart(2, '0')}` : '0h';
  document.getElementById('analytics-mbe-time-sub').textContent = totalQ > 0 ? `${(totalMin / totalQ).toFixed(1)} min/question` : '— min / question';
}

function renderAnalyticsPerfTable() {
  const tbody = document.getElementById('analytics-perf-tbody');
  if (!tbody) return;
  
  const subjects = ['Torts', 'Contracts', 'Criminal Law/Pro', 'Evidence', 'Real Property', 'Constitutional Law', 'Civil Procedure', 'Business Associations'];
  const mbeSubjs = ['Torts', 'Contracts', 'Criminal Law/Pro', 'Evidence', 'Real Property', 'Constitutional Law', 'Civil Procedure'];
  
  tbody.innerHTML = subjects.map(subj => {
    const sessions = mbeLog.filter(e => e.subject === subj).sort((a, b) => a.date.localeCompare(b.date));
    const sessionCount = sessions.length;
    const totalQ = sessions.reduce((s, e) => s + e.questions, 0);
    const totalC = sessions.reduce((s, e) => s + e.correct, 0);
    const pct = totalQ > 0 ? (totalC / totalQ) * 100 : 0;
    const target = mbeSubjs.includes(subj) ? 65 : 50;
    const gap = pct - target;
    
    // Tendance : sparkline des 5 dernières sessions
    const last5 = sessions.slice(-5);
    let spark = '<span style="color:var(--c-ink-mute);font-size:11px">—</span>';
    let arrow = '';
    if (last5.length >= 2) {
      const maxBar = 20;
      spark = '<span class="trend-spark">' + last5.map(s => {
        const p = s.correct / s.questions;
        const h = Math.max(3, p * maxBar);
        return `<span class="trend-spark-bar" style="height:${h}px;opacity:${0.4 + p * 0.5}"></span>`;
      }).join('') + '</span>';
      
      // Calcule la tendance
      const firstHalf = last5.slice(0, Math.ceil(last5.length / 2));
      const secondHalf = last5.slice(Math.floor(last5.length / 2));
      const avgFirst = firstHalf.reduce((s, e) => s + e.correct / e.questions, 0) / firstHalf.length;
      const avgSecond = secondHalf.reduce((s, e) => s + e.correct / e.questions, 0) / secondHalf.length;
      const delta = avgSecond - avgFirst;
      
      if (delta > 0.03) arrow = '<span class="trend-arrow up">▲</span>';
      else if (delta < -0.03) arrow = '<span class="trend-arrow down">▼</span>';
      else arrow = '<span class="trend-arrow flat">—</span>';
    }
    
    const pctCls = sessionCount === 0 ? '' : (pct >= target ? 'pct-good' : pct >= target - 10 ? 'pct-warn' : 'pct-bad');
    const gapStr = sessionCount > 0 ? `${gap >= 0 ? '+' : ''}${gap.toFixed(1)}%` : '—';
    
    return `
      <tr>
        <td><strong>${subj}</strong></td>
        <td class="num">${sessionCount}</td>
        <td class="num">${totalQ}</td>
        <td class="num pct-cell ${pctCls}">${sessionCount > 0 ? pct.toFixed(1) + '%' : '—'}</td>
        <td>${spark}${arrow}</td>
        <td class="num">${target}%</td>
        <td class="num ${gap >= 0 ? 'pct-good' : 'pct-bad'}">${gapStr}</td>
      </tr>
    `;
  }).join('');
}

function renderAnalytics() {
  renderHeatmap();
  renderMBEChart();
  renderPomodoroChart();
  renderAnalyticsStats();
  renderAnalyticsPerfTable();
  renderPomodoroLog();
  renderSRSRetention();
}

// ============ BACKUP — GITHUB GIST ============
function collectAllData() {
  return {
    version: 3,
    exportedAt: new Date().toISOString(),
    mbe_log: mbeLog,
    essay_log: essayLog,
    sim_log: simLog,
    drill_stats: drillStats,
    study_days: studyDays,
    pomodoro_completed: store.get('pomodoro_completed', {}),
    theme: store.get('theme', 'light'),
    // v0.5.0
    fsrs_state: fsrsState,
    fsrs_history: fsrsHistory,
    pomodoro_log: pomodoroLog,
    goals_by_week: goalsByWeek,
    daily_notes: dailyNotes,
    // v0.5.2
    outline_bookmarks: outlineBookmarks
  };
}

function applyImportedData(data) {
  if (data.mbe_log) { mbeLog = data.mbe_log; store.set('mbe_log', mbeLog); }
  if (data.essay_log) { essayLog = data.essay_log; store.set('essay_log', essayLog); }
  if (data.sim_log) { simLog = data.sim_log; store.set('sim_log', simLog); }
  if (data.drill_stats) { drillStats = data.drill_stats; store.set('drill_stats', drillStats); }
  if (data.study_days) { studyDays = data.study_days; store.set('study_days', studyDays); }
  if (data.pomodoro_completed) { store.set('pomodoro_completed', data.pomodoro_completed); }
  if (data.theme) { applyTheme(data.theme); }
  // v0.5.0
  if (data.fsrs_state) { fsrsState = data.fsrs_state; store.set('fsrs_state', fsrsState); }
  if (data.fsrs_history) { fsrsHistory = data.fsrs_history; store.set('fsrs_history', fsrsHistory); }
  if (data.pomodoro_log) { pomodoroLog = data.pomodoro_log; store.set('pomodoro_log', pomodoroLog); }
  if (data.goals_by_week) { goalsByWeek = data.goals_by_week; store.set('goals_by_week', goalsByWeek); }
  if (data.daily_notes) { dailyNotes = data.daily_notes; store.set('daily_notes', dailyNotes); }
  // v0.5.2
  if (data.outline_bookmarks) { outlineBookmarks = data.outline_bookmarks; store.set('outline_bookmarks', outlineBookmarks); }
  
  // Re-render everything
  renderMBETable();
  renderMBEStats();
  renderEssayTable();
  renderSimTable();
  renderDashboard();
  renderAnalytics();
  renderTodayExtras();
  renderBookmarksSummary();
}

function setBackupStatus(msg, type = '') {
  const el = document.getElementById('backup-status');
  if (!el) return;
  el.textContent = msg;
  el.style.color = type === 'error' ? 'var(--c-bad)' : type === 'success' ? 'var(--c-good)' : 'var(--c-ink-mute)';
}

async function backupToGist() {
  const token = document.getElementById('backup-token').value.trim();
  let gistId = document.getElementById('backup-gist-id').value.trim();
  
  if (!token) {
    setBackupStatus('Token requis', 'error');
    return;
  }
  
  const data = collectAllData();
  const content = JSON.stringify(data, null, 2);
  
  setBackupStatus('Sauvegarde en cours…');
  
  const body = {
    description: 'Operation Bar — DC July 2026 backup',
    files: { 'operation-bar-backup.json': { content } }
  };
  
  try {
    const isUpdate = !!gistId;
    const url = isUpdate ? `https://api.github.com/gists/${gistId}` : 'https://api.github.com/gists';
    const method = isUpdate ? 'PATCH' : 'POST';
    
    if (!isUpdate) body.public = false;
    
    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setBackupStatus(`Erreur ${res.status} : ${err.message || 'Échec'}`, 'error');
      return;
    }
    
    const result = await res.json();
    gistId = result.id;
    
    // Sauvegarde token + gist id pour réutilisation
    store.set('backup_token', token);
    store.set('backup_gist_id', gistId);
    document.getElementById('backup-gist-id').value = gistId;
    
    const time = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    setBackupStatus(`✓ Sauvegardé à ${time} · Gist ${gistId.slice(0, 8)}…`, 'success');
    toast('Backup réussi');
  } catch (e) {
    setBackupStatus(`Erreur réseau : ${e.message}`, 'error');
  }
}

async function restoreFromGist() {
  const token = document.getElementById('backup-token').value.trim();
  const gistId = document.getElementById('backup-gist-id').value.trim();
  
  if (!token || !gistId) {
    setBackupStatus('Token et Gist ID requis', 'error');
    return;
  }
  
  if (!confirm('Restaurer remplacera toutes tes données actuelles. Continuer ?')) {
    return;
  }
  
  setBackupStatus('Restauration en cours…');
  
  try {
    const res = await fetch(`https://api.github.com/gists/${gistId}`, {
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github+json'
      }
    });
    
    if (!res.ok) {
      setBackupStatus(`Erreur ${res.status}`, 'error');
      return;
    }
    
    const gist = await res.json();
    const file = gist.files['operation-bar-backup.json'];
    if (!file) {
      setBackupStatus('Fichier de backup introuvable dans ce Gist', 'error');
      return;
    }
    
    const data = JSON.parse(file.content);
    applyImportedData(data);
    
    store.set('backup_token', token);
    store.set('backup_gist_id', gistId);
    
    setBackupStatus(`✓ Restauré depuis backup du ${new Date(data.exportedAt).toLocaleString('fr-FR')}`, 'success');
    toast('Données restaurées');
  } catch (e) {
    setBackupStatus(`Erreur : ${e.message}`, 'error');
  }
}

function downloadJSONBackup() {
  const data = collectAllData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `operation-bar-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('JSON téléchargé');
}

function setupBackup() {
  // Pre-fill stored credentials
  const storedToken = store.get('backup_token', '');
  const storedGistId = store.get('backup_gist_id', '');
  if (storedToken) document.getElementById('backup-token').value = storedToken;
  if (storedGistId) {
    document.getElementById('backup-gist-id').value = storedGistId;
    setBackupStatus(`Gist configuré : ${storedGistId.slice(0, 8)}…`);
  }
  
  document.getElementById('backup-save')?.addEventListener('click', backupToGist);
  document.getElementById('backup-restore')?.addEventListener('click', restoreFromGist);
  document.getElementById('backup-download-json')?.addEventListener('click', downloadJSONBackup);
}

// ============ POMODORO ============
const POMODORO = {
  modes: {
    focus: { min: 25, label: 'Focus', class: '' },
    short: { min: 5, label: 'Pause courte', class: 'break' },
    long: { min: 15, label: 'Pause longue', class: 'break' }
  },
  state: {
    mode: 'focus',
    remaining: 25 * 60,
    total: 25 * 60,
    running: false,
    intervalId: null
  }
};

function pomodoroCompletedToday() {
  const data = store.get('pomodoro_completed', {});
  return data[todayKey()] || 0;
}

function pomodoroAddCompleted() {
  const data = store.get('pomodoro_completed', {});
  const k = todayKey();
  data[k] = (data[k] || 0) + 1;
  store.set('pomodoro_completed', data);
  // Compte aussi comme jour d'étude pour le streak
  if (POMODORO.state.mode === 'focus') {
    markStudyDay();
    renderStreak();
  }
  return data[k];
}

function pomodoroOpen() {
  document.getElementById('pomodoro').classList.add('open');
  document.getElementById('pomodoro').setAttribute('aria-hidden', 'false');
  pomodoroRender();
}

function pomodoroClose() {
  document.getElementById('pomodoro').classList.remove('open');
  document.getElementById('pomodoro').setAttribute('aria-hidden', 'true');
}

function pomodoroToggleVisibility() {
  const el = document.getElementById('pomodoro');
  if (el.classList.contains('open')) pomodoroClose();
  else pomodoroOpen();
}

function pomodoroSetMode(mode) {
  pomodoroPause();
  POMODORO.state.mode = mode;
  POMODORO.state.total = POMODORO.modes[mode].min * 60;
  POMODORO.state.remaining = POMODORO.state.total;
  document.querySelectorAll('.pomodoro-mode').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  const wrap = document.getElementById('pomodoro');
  if (POMODORO.modes[mode].class === 'break') wrap.classList.add('break');
  else wrap.classList.remove('break');
  const tag = document.getElementById('pomodoro-phase-tag');
  tag.textContent = POMODORO.modes[mode].label;
  tag.className = 'pomodoro-phase-tag ' + POMODORO.modes[mode].class;
  pomodoroRender();
}

function pomodoroStart() {
  if (POMODORO.state.running) return;
  POMODORO.state.running = true;
  document.getElementById('pomodoro').classList.add('running');
  document.getElementById('pomodoro-start').textContent = 'Pause';
  POMODORO.state.intervalId = setInterval(() => {
    POMODORO.state.remaining--;
    if (POMODORO.state.remaining <= 0) {
      pomodoroFinish();
    } else {
      pomodoroRender();
    }
  }, 1000);
}

function pomodoroPause() {
  POMODORO.state.running = false;
  if (POMODORO.state.intervalId) {
    clearInterval(POMODORO.state.intervalId);
    POMODORO.state.intervalId = null;
  }
  document.getElementById('pomodoro').classList.remove('running');
  const btn = document.getElementById('pomodoro-start');
  if (btn) btn.textContent = POMODORO.state.remaining < POMODORO.state.total ? 'Reprendre' : 'Démarrer';
}

function pomodoroReset() {
  pomodoroPause();
  POMODORO.state.remaining = POMODORO.state.total;
  document.getElementById('pomodoro-start').textContent = 'Démarrer';
  pomodoroRender();
}

function pomodoroFinish() {
  pomodoroPause();
  POMODORO.state.remaining = 0;
  pomodoroRender();
  
  // Compte la session
  const totalToday = pomodoroAddCompleted();
  
  // v0.5.0 — Log détaillé de la session
  pomodoroLog.push({
    ts: new Date().toISOString(),
    mode: POMODORO.state.mode,
    durationMin: POMODORO.modes[POMODORO.state.mode].min
  });
  // Garde les 200 dernières seulement
  if (pomodoroLog.length > 200) pomodoroLog = pomodoroLog.slice(-200);
  store.set('pomodoro_log', pomodoroLog);
  
  // Update goals si on est sur la section Dashboard / Today / Analytics
  renderGoalsAll();
  if (document.getElementById('analytics')?.classList.contains('active')) {
    renderPomodoroLog();
  }
  
  // Notification visuelle + sonore
  const mode = POMODORO.state.mode;
  const msg = mode === 'focus' ? '🎯 Focus terminé — fais une pause' : '✓ Pause terminée — reprends';
  toast(msg);
  pomodoroBeep();
  
  // Auto-switch : focus → short break, short → focus, long → focus
  setTimeout(() => {
    if (mode === 'focus') {
      // Tous les 4 focus, propose une longue pause
      pomodoroSetMode(totalToday % 4 === 0 ? 'long' : 'short');
    } else {
      pomodoroSetMode('focus');
    }
    pomodoroRender();
  }, 1500);
  
  // Browser notification si autorisée
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Operation Bar — Pomodoro', {
      body: msg,
      icon: 'icons/icon-192.png',
      silent: false
    });
  }
}

function pomodoroBeep() {
  // Petit son via Web Audio API (pas de fichier externe)
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.type = 'sine';
    o.frequency.setValueAtTime(880, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
    g.gain.setValueAtTime(0.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    o.start();
    o.stop(ctx.currentTime + 0.5);
    // Deuxième bip
    setTimeout(() => {
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.connect(g2); g2.connect(ctx.destination);
      o2.type = 'sine';
      o2.frequency.setValueAtTime(660, ctx.currentTime);
      o2.frequency.exponentialRampToValueAtTime(330, ctx.currentTime + 0.3);
      g2.gain.setValueAtTime(0.15, ctx.currentTime);
      g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      o2.start();
      o2.stop(ctx.currentTime + 0.5);
    }, 200);
  } catch (e) {}
}

function pomodoroRender() {
  const min = Math.floor(POMODORO.state.remaining / 60);
  const sec = POMODORO.state.remaining % 60;
  const timeStr = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  const timeEl = document.getElementById('pomodoro-time');
  if (timeEl) timeEl.textContent = timeStr;
  
  // Ring progress
  const ring = document.getElementById('pomodoro-ring-progress');
  if (ring) {
    const circumference = 2 * Math.PI * 70; // 439.82
    const progress = 1 - (POMODORO.state.remaining / POMODORO.state.total);
    ring.style.strokeDashoffset = circumference * progress;
  }
  
  // Sidebar mini-label
  const label = document.getElementById('pomodoro-label');
  if (label) {
    if (POMODORO.state.running && POMODORO.state.remaining < POMODORO.state.total) {
      label.textContent = timeStr;
    } else {
      label.textContent = 'Pomodoro';
    }
  }
  
  // Completed count
  const c = document.getElementById('pomodoro-completed');
  if (c) c.textContent = pomodoroCompletedToday();
  
  // Update title bar pendant focus
  if (POMODORO.state.running) {
    document.title = `${timeStr} · Operation Bar`;
  } else {
    document.title = 'Operation Bar — DC July 2026';
  }
}

function setupPomodoro() {
  document.getElementById('pomodoro-toggle')?.addEventListener('click', pomodoroToggleVisibility);
  document.getElementById('pomodoro-close')?.addEventListener('click', pomodoroClose);
  document.getElementById('pomodoro-start')?.addEventListener('click', () => {
    if (POMODORO.state.running) pomodoroPause();
    else {
      // Demande permission notif au premier démarrage
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }
      pomodoroStart();
    }
  });
  document.getElementById('pomodoro-reset')?.addEventListener('click', pomodoroReset);
  document.querySelectorAll('.pomodoro-mode').forEach(b => {
    b.addEventListener('click', () => pomodoroSetMode(b.dataset.mode));
  });
  pomodoroRender();
}
function init() {
  initTheme();
  
  renderDashboard();
  renderPlan();
  renderToday();
  renderOutlineTabs();
  renderOutlineContent();
  setupFlashcards();
  setupMBEForm();
  renderMBETable();
  renderMBEStats();
  setupEssayForm();
  renderEssayTable();
  setupSimForm();
  renderSimTable();
  renderResources();
  setupPomodoro();
  renderAnalytics();
  setupBackup();
  
  // v0.5.0
  setupGoals();
  setupScratchpad();
  setupCommandPalette();
  setupSRS();

  // v0.5.1
  setupOutlineSearch();
  setupSubjectDueIndicators();
  
  // Theme toggle
  document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
  
  // Raccourci clavier global pour basculer thème (Cmd/Ctrl + J)
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'j') {
      e.preventDefault();
      toggleTheme();
    }
    // P pour pomodoro (sauf si dans un input)
    if (e.key === 'p' && !e.metaKey && !e.ctrlKey && !e.altKey
        && e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      pomodoroToggleVisibility();
    }
  });
  
  // Smart open : si on a un hash, on respecte. Sinon, après la phase de prep, on ouvre sur "Aujourd'hui".
  const hash = location.hash.replace('#', '');
  if (hash && document.getElementById(hash)) {
    navigate(hash);
  } else {
    // Si on est dans la prep (entre 20 mai et 28 juillet), ouvrir sur "today"
    const now = new Date();
    if (now >= START_DATE && now < EXAM_DATE) {
      navigate('today');
    }
  }
  
  // Check for bookmarklet data in URL
  handleBookmarkletData();
  
  // Update countdown every minute
  setInterval(() => {
    renderCountdown();
  }, 60000);
  
  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch((err) => {
        console.warn('SW registration failed:', err);
      });
    });
  }
}

// ============ BOOKMARKLET HANDLER ============
// Le bookmarklet peut envoyer des données via paramètres URL :
// ?mbe=1&q=25&c=14&subject=Torts&notes=...
// ?session=quick (juste ouvrir sur MBE form)
function handleBookmarkletData() {
  const params = new URLSearchParams(location.search);
  
  // Quick MBE entry
  if (params.get('mbe') === '1') {
    const q = parseInt(params.get('q'));
    const c = parseInt(params.get('c'));
    const subject = params.get('subject') || 'Mixed';
    const notes = params.get('notes') || '';
    const time = parseInt(params.get('t')) || 0;
    
    if (q && !isNaN(c) && c <= q) {
      mbeLog.push({
        id: 'mbe_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        date: new Date().toISOString().slice(0, 10),
        subject, questions: q, correct: c, time, notes
      });
      store.set('mbe_log', mbeLog);
      renderMBETable();
      renderMBEStats();
      renderDashboard();
      navigate('mbe');
      const pct = Math.round((c / q) * 100);
      toast(`📥 Session importée — ${c}/${q} (${pct}%)`);
      // Clean URL
      history.replaceState({}, '', location.pathname + location.hash);
    }
  } else if (params.get('session') === 'quick') {
    navigate('mbe');
    setTimeout(() => document.getElementById('mbe-questions')?.focus(), 300);
    history.replaceState({}, '', location.pathname + location.hash);
  }
}

// =================================================================
// v0.5.0 — GOALS · SCRATCHPAD · CMD+K · FSRS · POMODORO LOG
// =================================================================

// ============ HELPERS ============
function isoWeekKey(date) {
  // ISO 8601 week. Returns "2026-W21"
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function mondayOf(date) {
  const d = new Date(date);
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - day + 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function sundayOf(date) {
  const m = mondayOf(date);
  m.setDate(m.getDate() + 6);
  m.setHours(23, 59, 59, 999);
  return m;
}

function dateInRange(dateStr, start, end) {
  const t = new Date(dateStr + 'T12:00:00').getTime();
  return t >= start.getTime() && t <= end.getTime();
}

function formatRelativeDate(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const diff = Math.round((d - today) / 86400000);
  if (diff === 0) return "aujourd'hui";
  if (diff === -1) return 'hier';
  if (diff === 1) return 'demain';
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

// ============ GOALS — defaults by phase ============
function defaultGoalsForWeek(weekNum) {
  // weekNum 1-10 selon le plan Barbri
  if (weekNum <= 4) return { mbeQ: 200, essays: 2, pomodoros: 24 }; // Learning - ~10h focus
  if (weekNum === 5) return { mbeQ: 250, essays: 3, pomodoros: 24 }; // Transition
  if (weekNum <= 8) return { mbeQ: 300, essays: 4, pomodoros: 24 }; // Practice
  return { mbeQ: 200, essays: 2, pomodoros: 24 }; // Finition - taper
}

function getGoals(weekKey, weekNum) {
  if (goalsByWeek[weekKey]) return goalsByWeek[weekKey];
  return defaultGoalsForWeek(weekNum);
}

function setGoals(weekKey, goals) {
  goalsByWeek[weekKey] = goals;
  store.set('goals_by_week', goalsByWeek);
}

function resetGoalsToDefault(weekKey) {
  delete goalsByWeek[weekKey];
  store.set('goals_by_week', goalsByWeek);
}

function computeGoalProgress(weekStart, weekEnd) {
  // MBE Q dans la semaine
  const mbeQ = mbeLog
    .filter(e => dateInRange(e.date, weekStart, weekEnd))
    .reduce((s, e) => s + e.questions, 0);
  
  // Essais dans la semaine (date pris en compte, peu importe submitted)
  const essays = essayLog
    .filter(e => dateInRange(e.date, weekStart, weekEnd))
    .length;
  
  // Pomodoros focus terminés dans la semaine
  const pomodoros = pomodoroLog
    .filter(p => {
      if (p.mode !== 'focus') return false;
      const t = new Date(p.ts).getTime();
      return t >= weekStart.getTime() && t <= weekEnd.getTime();
    })
    .length;
  
  return { mbeQ, essays, pomodoros };
}

function getCurrentWeekContext() {
  const now = new Date();
  const weekKey = isoWeekKey(now);
  const weekStart = mondayOf(now);
  const weekEnd = sundayOf(now);
  const weekNum = currentWeekNum();
  return { weekKey, weekStart, weekEnd, weekNum };
}

function renderGoalCard(target, progress, name, unit) {
  const pct = target > 0 ? Math.min(100, Math.round((progress / target) * 100)) : 0;
  const complete = progress >= target && target > 0;
  return `
    <div class="goal-item ${complete ? 'complete' : ''}">
      <div class="goal-head">
        <span class="goal-name">${name}</span>
        <span class="goal-fraction">${progress}<span class="goal-target"> / ${target}</span></span>
      </div>
      <div class="goal-bar">
        <div class="goal-bar-fill ${complete ? 'complete' : ''}" style="transform: scaleX(${pct / 100})"></div>
      </div>
      <div class="goal-meta">
        <span>${unit}</span>
        <span class="goal-pct ${complete ? 'complete' : ''}">${pct}%</span>
      </div>
    </div>
  `;
}

function renderGoalsWidget(elId) {
  const wrap = document.getElementById(elId);
  if (!wrap) return;
  
  const { weekKey, weekStart, weekEnd, weekNum } = getCurrentWeekContext();
  
  // Si on est hors prep, on affiche un placeholder
  if (weekNum === 0 || weekNum > 10) {
    wrap.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:20px;font-family:var(--f-display);font-style:italic;color:var(--c-ink-mute);font-weight:300;font-size:14px">
        ${weekNum === 0 ? 'La prep démarre le 20 mai. Les objectifs hebdo apparaîtront à ce moment.' : 'La prep est terminée. Bonne chance pour l\'examen.'}
      </div>
    `;
    return;
  }
  
  const goals = getGoals(weekKey, weekNum);
  const progress = computeGoalProgress(weekStart, weekEnd);
  
  wrap.innerHTML = [
    renderGoalCard(goals.mbeQ, progress.mbeQ, 'Questions MBE', 'cette semaine'),
    renderGoalCard(goals.essays, progress.essays, 'Essais MEE/MPT', 'cette semaine'),
    renderGoalCard(goals.pomodoros, progress.pomodoros, 'Pomodoros (25\')', `~${Math.round(goals.pomodoros * 25 / 60)}h focus`)
  ].join('');
}

function renderGoalsDashboard() {
  renderGoalsWidget('goals-week');
}

function renderTodayExtras() {
  const wrap = document.getElementById('today-extras');
  if (!wrap) return;
  
  const { weekNum } = getCurrentWeekContext();
  const hasGoals = weekNum >= 1 && weekNum <= 10;
  
  wrap.innerHTML = `
    ${hasGoals ? `
      <div class="today-goals-card">
        <div class="card-label-row">
          <div class="card-label">Objectifs de la semaine</div>
          <button class="btn-ghost goals-edit-btn" id="goals-edit-btn-today">Éditer</button>
        </div>
        <div id="goals-week-today" class="goals-week"></div>
      </div>
    ` : '<div></div>'}
    <div class="scratchpad-card">
      <div class="scratchpad-head">
        <div>
          <div class="card-label">Bloc-notes du jour</div>
          <div class="scratchpad-date">${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </div>
        <div class="scratchpad-status" id="scratchpad-status">Enregistré</div>
      </div>
      <textarea class="scratchpad-textarea" id="scratchpad-textarea" placeholder="Notes du jour : règles oubliées, erreurs récurrentes, questions à poser au coaching call, micro-victoires…"></textarea>
      <div class="scratchpad-history" id="scratchpad-history"></div>
    </div>
  `;
  
  if (hasGoals) {
    renderGoalsWidget('goals-week-today');
    document.getElementById('goals-edit-btn-today')?.addEventListener('click', openGoalsModal);
  }
  
  // Wire scratchpad
  const ta = document.getElementById('scratchpad-textarea');
  if (ta) {
    const todayK = todayKey();
    ta.value = dailyNotes[todayK] || '';
    let saveTimer = null;
    ta.addEventListener('input', () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        dailyNotes[todayK] = ta.value;
        if (!ta.value.trim()) delete dailyNotes[todayK];
        store.set('daily_notes', dailyNotes);
        // Mark study day si on écrit qq chose
        if (ta.value.trim().length > 10) {
          markStudyDay();
          renderStreak();
        }
        const status = document.getElementById('scratchpad-status');
        if (status) {
          status.classList.add('show');
          status.textContent = '✓ Enregistré';
          setTimeout(() => status.classList.remove('show'), 1200);
        }
        renderScratchpadHistory();
      }, 500);
    });
  }
  
  renderScratchpadHistory();
}

function renderGoalsAll() {
  renderGoalsDashboard();
  if (document.getElementById('today')?.classList.contains('active')) {
    const todayWrap = document.getElementById('goals-week-today');
    if (todayWrap) renderGoalsWidget('goals-week-today');
  }
}

// ============ GOALS MODAL ============
function openGoalsModal() {
  const { weekKey, weekNum } = getCurrentWeekContext();
  if (weekNum === 0 || weekNum > 10) {
    toast('Pas d\'objectifs en dehors de la période de prep');
    return;
  }
  const goals = getGoals(weekKey, weekNum);
  document.getElementById('goal-mbe-q').value = goals.mbeQ;
  document.getElementById('goal-essays').value = goals.essays;
  document.getElementById('goal-pomodoros').value = goals.pomodoros;
  
  const modal = document.getElementById('goals-modal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  setTimeout(() => document.getElementById('goal-mbe-q').focus(), 50);
}

function closeGoalsModal() {
  const modal = document.getElementById('goals-modal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function setupGoals() {
  document.getElementById('goals-edit-btn')?.addEventListener('click', openGoalsModal);
  document.getElementById('goals-modal-close')?.addEventListener('click', closeGoalsModal);
  document.getElementById('goals-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'goals-modal') closeGoalsModal();
  });
  
  document.getElementById('goal-save')?.addEventListener('click', () => {
    const { weekKey } = getCurrentWeekContext();
    const mbeQ = parseInt(document.getElementById('goal-mbe-q').value) || 0;
    const essays = parseInt(document.getElementById('goal-essays').value) || 0;
    const pomodoros = parseInt(document.getElementById('goal-pomodoros').value) || 0;
    setGoals(weekKey, { mbeQ, essays, pomodoros });
    renderGoalsAll();
    closeGoalsModal();
    toast('Objectifs enregistrés');
  });
  
  document.getElementById('goal-reset')?.addEventListener('click', () => {
    const { weekKey, weekNum } = getCurrentWeekContext();
    resetGoalsToDefault(weekKey);
    const def = defaultGoalsForWeek(weekNum);
    document.getElementById('goal-mbe-q').value = def.mbeQ;
    document.getElementById('goal-essays').value = def.essays;
    document.getElementById('goal-pomodoros').value = def.pomodoros;
    renderGoalsAll();
    toast('Valeurs Barbri restaurées');
  });
}

// ============ SCRATCHPAD HISTORY ============
function setupScratchpad() {
  // Le rendu se fait via renderTodayExtras
}

function renderScratchpadHistory() {
  const wrap = document.getElementById('scratchpad-history');
  if (!wrap) return;
  
  const today = todayKey();
  const dates = Object.keys(dailyNotes)
    .filter(d => d !== today && dailyNotes[d]?.trim())
    .sort()
    .reverse()
    .slice(0, 5);
  
  if (!dates.length) {
    wrap.innerHTML = '';
    return;
  }
  
  wrap.innerHTML = `
    <span class="scratchpad-history-label">Notes récentes</span>
    ${dates.map(d => {
      const date = new Date(d + 'T12:00:00');
      const label = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      return `<button class="scratchpad-chip" data-date="${d}">${label}</button>`;
    }).join('')}
  `;
  
  wrap.querySelectorAll('.scratchpad-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const date = chip.dataset.date;
      const content = dailyNotes[date] || '';
      const dateLabel = new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      // Affiche la note dans une alerte ou un mini modal en réutilisant l'overlay du modal generic
      // Simple : on copie dans la textarea actuelle après confirmation
      if (confirm(`Note du ${dateLabel} :\n\n${content}\n\n———\nVoir/copier cette note dans le bloc-notes du jour ? (ta note actuelle sera remplacée)`)) {
        const ta = document.getElementById('scratchpad-textarea');
        if (ta) {
          ta.value = content;
          ta.dispatchEvent(new Event('input'));
          toast(`Note du ${new Date(date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} restaurée`);
        }
      }
    });
  });
}

// =================================================================
// FSRS-like Spaced Repetition (simplified)
// =================================================================
// Rating: 1=Again, 2=Hard, 3=Good, 4=Easy
// State per card: { stability (days), difficulty (1-10), due (ISO ts),
//                   lastReview (ISO ts), reps, lapses }

function fsrsCardId(deckKey, cardIdx) {
  return `${deckKey}#${cardIdx}`;
}

function fsrsGet(deckKey, cardIdx) {
  return fsrsState[fsrsCardId(deckKey, cardIdx)] || null;
}

function fsrsUpdateCard(deckKey, cardIdx, rating) {
  const id = fsrsCardId(deckKey, cardIdx);
  const prev = fsrsState[id];
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  
  let stability, difficulty, reps, lapses, daysSinceLast;
  
  if (!prev) {
    // First review
    const initial = { 1: 10 / 1440, 2: 0.5, 3: 1, 4: 3 }[rating]; // 10 min, 0.5d, 1d, 3d
    stability = initial;
    difficulty = rating === 1 ? 7 : rating === 4 ? 3 : 5;
    reps = 1;
    lapses = rating === 1 ? 1 : 0;
    daysSinceLast = 0;
  } else {
    const prevTime = new Date(prev.lastReview).getTime();
    daysSinceLast = (now - prevTime) / 86400000;
    const S = prev.stability || 1;
    const D = prev.difficulty || 5;
    
    if (rating === 1) {
      // Again — retrograde, capped at 10 min minimum
      stability = Math.max(10 / 1440, S * 0.2);
      difficulty = Math.min(10, D + 1.5);
      lapses = (prev.lapses || 0) + 1;
    } else if (rating === 2) {
      // Hard — modest growth
      stability = S * 1.2;
      difficulty = Math.min(10, D + 0.3);
      lapses = prev.lapses || 0;
    } else if (rating === 3) {
      // Good — main growth path, factor depends on difficulty
      const factor = 2.5 - D * 0.12; // ~2.4 (D=1) to ~1.3 (D=10)
      stability = S * Math.max(1.3, factor);
      difficulty = Math.max(1, D - 0.05);
      lapses = prev.lapses || 0;
    } else {
      // Easy — bigger jump
      const factor = 3.5 - D * 0.15;
      stability = S * Math.max(2, factor);
      difficulty = Math.max(1, D - 0.3);
      lapses = prev.lapses || 0;
    }
    reps = (prev.reps || 0) + 1;
  }
  
  const due = new Date(now + stability * 86400000).toISOString();
  
  fsrsState[id] = {
    stability,
    difficulty,
    reps,
    lapses,
    lastReview: nowIso,
    due
  };
  store.set('fsrs_state', fsrsState);
  
  // History (pour rétention)
  fsrsHistory.push({
    ts: nowIso,
    id,
    rating,
    daysSince: daysSinceLast,
    success: rating >= 3
  });
  // Cap history
  if (fsrsHistory.length > 5000) fsrsHistory = fsrsHistory.slice(-5000);
  store.set('fsrs_history', fsrsHistory);
  
  return fsrsState[id];
}

function fsrsPreviewIntervals(deckKey, cardIdx) {
  // Pour les 4 ratings, retourne la prochaine interval-string lisible
  const id = fsrsCardId(deckKey, cardIdx);
  const prev = fsrsState[id];
  const labels = {};
  
  for (const r of [1, 2, 3, 4]) {
    let s;
    if (!prev) {
      s = { 1: 10 / 1440, 2: 0.5, 3: 1, 4: 3 }[r];
    } else {
      const S = prev.stability || 1;
      const D = prev.difficulty || 5;
      if (r === 1) s = Math.max(10 / 1440, S * 0.2);
      else if (r === 2) s = S * 1.2;
      else if (r === 3) s = S * Math.max(1.3, 2.5 - D * 0.12);
      else s = S * Math.max(2, 3.5 - D * 0.15);
    }
    labels[r] = formatInterval(s);
  }
  return labels;
}

function formatInterval(days) {
  if (days < 1 / 24) return Math.round(days * 1440) + ' min';
  if (days < 1) return Math.round(days * 24) + ' h';
  if (days < 30) return Math.round(days) + ' j';
  if (days < 365) return Math.round(days / 30 * 10) / 10 + ' mois';
  return Math.round(days / 365 * 10) / 10 + ' an';
}

// ============ FSRS — Review queue ============
function getDueCards(deckKey) {
  const deck = BARBRI_FLASHCARDS[deckKey] || [];
  const now = Date.now();
  const due = [];
  for (let i = 0; i < deck.length; i++) {
    const state = fsrsGet(deckKey, i);
    if (!state) {
      // Carte jamais vue = nouvelle, due
      due.push({ idx: i, card: deck[i], state: null, isNew: true });
    } else if (new Date(state.due).getTime() <= now) {
      due.push({ idx: i, card: deck[i], state, isNew: false });
    }
  }
  // Order : nouvelles d'abord, puis dues les plus en retard
  return due.sort((a, b) => {
    if (a.isNew && !b.isNew) return -1;
    if (!a.isNew && b.isNew) return 1;
    if (!a.state) return -1;
    if (!b.state) return 1;
    return new Date(a.state.due) - new Date(b.state.due);
  });
}

function getDeckSRSStats(deckKey) {
  const deck = BARBRI_FLASHCARDS[deckKey] || [];
  const total = deck.length;
  let learned = 0, due = 0, newCards = 0;
  // Maturité : young (<7j), growing (7-30j), mature (≥30j)
  let young = 0, growing = 0, mature = 0;
  const now = Date.now();
  for (let i = 0; i < total; i++) {
    const s = fsrsGet(deckKey, i);
    if (!s) newCards++;
    else {
      learned++;
      if (new Date(s.due).getTime() <= now) due++;
      const stab = s.stability || 0;
      if (stab < 7) young++;
      else if (stab < 30) growing++;
      else mature++;
    }
  }
  return { total, learned, due, newCards, young, growing, mature };
}

let srsQueue = [];
let srsQueueIdx = 0;

function srsLoadQueue(deckKey) {
  srsQueue = getDueCards(deckKey);
  srsQueueIdx = 0;
  return srsQueue;
}

function srsCurrent() {
  return srsQueue[srsQueueIdx] || null;
}

function srsAdvance() {
  srsQueueIdx++;
  flashState.flipped = false;
  renderSRSCard();
}

// ============ FSRS — UI ============
function setupSRS() {
  document.getElementById('flashcard-srs')?.addEventListener('click', toggleSRSMode);
  document.querySelectorAll('.btn-srs').forEach(b => {
    b.addEventListener('click', () => {
      const rating = parseInt(b.dataset.rating);
      handleSRSRating(rating);
    });
  });
  
  // Keyboard 1-4 (en mode SRS, carte flipped)
  document.addEventListener('keydown', (e) => {
    if (!flashState.srsMode) return;
    if (!flashState.flipped) return;
    if (!document.getElementById('flashcards').classList.contains('active')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (['1', '2', '3', '4'].includes(e.key)) {
      e.preventDefault();
      handleSRSRating(parseInt(e.key));
    }
  });
}

function toggleSRSMode() {
  // Désactive drill si actif
  if (flashState.drillMode) {
    flashState.drillMode = false;
    const drillBtn = document.getElementById('flashcard-drill');
    drillBtn.textContent = 'Mode drill';
    drillBtn.classList.remove('btn-primary');
    drillBtn.classList.add('btn-secondary');
    document.getElementById('drill-actions').style.display = 'none';
    document.getElementById('drill-stats').style.display = 'none';
  }
  // v0.5.2 : mutex quiz
  if (flashState.quizMode) endQuickQuiz();
  
  flashState.srsMode = !flashState.srsMode;
  const btn = document.getElementById('flashcard-srs');
  
  if (flashState.srsMode) {
    btn.textContent = 'Quitter SRS';
    btn.classList.add('btn-primary');
    btn.classList.remove('btn-secondary');
    srsLoadQueue(flashState.subject);
    renderSRSCard();
    renderSRSBanner();
    renderSRSStats();
    toast('Mode révision SRS — note avec 1/2/3/4 après avoir retourné');
  } else {
    btn.textContent = 'Révision SRS';
    btn.classList.add('btn-secondary');
    btn.classList.remove('btn-primary');
    document.getElementById('srs-banner').style.display = 'none';
    document.getElementById('srs-actions').style.display = 'none';
    document.getElementById('srs-stats').style.display = 'none';
    // Restaure le deck normal
    loadFlashSubject(flashState.subject);
  }
}

function renderSRSCard() {
  if (!flashState.srsMode) return;
  
  const card = document.getElementById('flashcard');
  const front = document.getElementById('flashcard-front');
  const back = document.getElementById('flashcard-back');
  const progress = document.getElementById('flashcard-progress');
  const actions = document.getElementById('srs-actions');
  
  const current = srsCurrent();
  if (!current) {
    // Queue terminée
    front.textContent = "✓ Plus de cartes dues aujourd'hui";
    back.textContent = "Reviens demain ou ajoute du volume avec Mode drill";
    progress.textContent = '0 / 0';
    actions.style.display = 'none';
    card.classList.remove('flipped');
    renderSRSBanner();
    return;
  }
  
  front.textContent = current.card.front;
  back.textContent = current.card.back;
  progress.textContent = `${srsQueueIdx + 1} / ${srsQueue.length}`;
  
  if (flashState.flipped) {
    card.classList.add('flipped');
    actions.style.display = 'grid';
    // Update intervals preview
    const ints = fsrsPreviewIntervals(flashState.subject, current.idx);
    document.getElementById('srs-int-1').textContent = ints[1];
    document.getElementById('srs-int-2').textContent = ints[2];
    document.getElementById('srs-int-3').textContent = ints[3];
    document.getElementById('srs-int-4').textContent = ints[4];
  } else {
    card.classList.remove('flipped');
    actions.style.display = 'none';
  }
}

function handleSRSRating(rating) {
  const current = srsCurrent();
  if (!current) return;
  
  fsrsUpdateCard(flashState.subject, current.idx, rating);
  markStudyDay();
  renderStreak();
  
  srsAdvance();
  renderSRSBanner();
  renderSRSStats();
  refreshSubjectSelectOptions();
}

function renderSRSBanner() {
  const banner = document.getElementById('srs-banner');
  if (!flashState.srsMode) {
    banner.style.display = 'none';
    return;
  }
  banner.style.display = 'flex';
  const stats = getDeckSRSStats(flashState.subject);
  const remaining = srsQueue.length - srsQueueIdx;
  
  if (remaining === 0) {
    banner.innerHTML = `
      <div class="srs-banner-empty">✓ Plus rien à réviser aujourd'hui dans ce deck.</div>
      <div class="srs-banner-counts">
        <span><strong>${stats.learned}</strong> apprises · <strong>${stats.newCards}</strong> nouvelles</span>
      </div>
    `;
  } else {
    banner.innerHTML = `
      <div class="srs-banner-counts">
        <span><strong>${remaining}</strong> à réviser</span>
        <span><strong>${stats.newCards}</strong> nouvelles</span>
        <span><strong>${stats.learned}</strong> apprises</span>
      </div>
      <div style="font-style:italic;color:var(--c-ink-mute)">Note avec 1/2/3/4 après le flip · raccourcis clavier</div>
    `;
  }
}

function computeSRSRetention(daysBack = 30) {
  // % de cartes "bien rappelées" (rating >= 3) parmi les reviews avec daysSince >= 1
  const cutoff = Date.now() - daysBack * 86400000;
  const reviews = fsrsHistory.filter(h => {
    return new Date(h.ts).getTime() >= cutoff && h.daysSince >= 1;
  });
  if (!reviews.length) return null;
  const hits = reviews.filter(r => r.success).length;
  return {
    pct: Math.round((hits / reviews.length) * 100),
    total: reviews.length,
    hits
  };
}

function renderSRSStats() {
  const stats = document.getElementById('srs-stats');
  if (!flashState.srsMode) {
    stats.style.display = 'none';
    return;
  }
  stats.style.display = 'flex';
  
  const deckStats = getDeckSRSStats(flashState.subject);
  const retention = computeSRSRetention(30);
  const retCls = !retention ? '' : retention.pct >= 80 ? 'good' : retention.pct >= 65 ? 'warn' : 'bad';
  
  // Maturité bar : segments stackés des cartes apprises
  const totalLearned = deckStats.learned || 1; // évite div par 0
  const youngPct = (deckStats.young / totalLearned) * 100;
  const growingPct = (deckStats.growing / totalLearned) * 100;
  const maturePct = (deckStats.mature / totalLearned) * 100;
  
  stats.innerHTML = `
    <div class="srs-stat">
      <div class="srs-stat-label">Dues</div>
      <div class="srs-stat-value due">${deckStats.due}</div>
    </div>
    <div class="srs-stat">
      <div class="srs-stat-label">Apprises</div>
      <div class="srs-stat-value">${deckStats.learned}</div>
    </div>
    <div class="srs-stat">
      <div class="srs-stat-label">Nouvelles</div>
      <div class="srs-stat-value">${deckStats.newCards}</div>
    </div>
    <div class="srs-stat">
      <div class="srs-stat-label">Rétention 30j</div>
      <div class="srs-stat-value retention ${retCls}">${retention ? retention.pct + '%' : '—'}</div>
    </div>
    <div class="srs-stat srs-stat-maturity">
      <div class="srs-stat-label">Maturité</div>
      ${deckStats.learned > 0 ? `
        <div class="srs-maturity-bar" title="Apprentissage <7j · Jeune 7-30j · Mature ≥30j">
          <div class="srs-maturity-seg seg-young" style="width:${youngPct}%" title="Apprentissage (<7j) : ${deckStats.young}"></div>
          <div class="srs-maturity-seg seg-growing" style="width:${growingPct}%" title="Jeune (7-30j) : ${deckStats.growing}"></div>
          <div class="srs-maturity-seg seg-mature" style="width:${maturePct}%" title="Mature (≥30j) : ${deckStats.mature}"></div>
        </div>
        <div class="srs-maturity-legend">
          <span><i class="dot dot-young"></i>${deckStats.young}</span>
          <span><i class="dot dot-growing"></i>${deckStats.growing}</span>
          <span><i class="dot dot-mature"></i>${deckStats.mature}</span>
        </div>
      ` : '<div class="srs-stat-value" style="opacity:.4">—</div>'}
    </div>
  `;
}

function renderSRSRetention() {
  const wrap = document.getElementById('srs-retention');
  const rateEl = document.getElementById('srs-retention-rate');
  if (!wrap) return;
  
  // Histogramme journalier de % rétention sur les 30 derniers jours
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);
    const dayReviews = fsrsHistory.filter(h => {
      const t = new Date(h.ts).getTime();
      return t >= d.getTime() && t <= end.getTime() && h.daysSince >= 1;
    });
    if (!dayReviews.length) {
      days.push({ pct: 0, total: 0, empty: true });
    } else {
      const hits = dayReviews.filter(r => r.success).length;
      days.push({ pct: Math.round((hits / dayReviews.length) * 100), total: dayReviews.length, empty: false });
    }
  }
  
  const ret = computeSRSRetention(30);
  if (rateEl) rateEl.textContent = ret ? `${ret.pct}% (n=${ret.total})` : '— (aucune review)';
  
  if (days.every(d => d.empty)) {
    wrap.innerHTML = '<div class="chart-empty-state" style="margin:auto">Aucune review SRS encore</div>';
    return;
  }
  
  wrap.innerHTML = days.map(d => {
    if (d.empty) return `<div class="srs-retention-bar empty" style="height:4px" title="Aucune review"></div>`;
    const h = Math.max(4, d.pct);
    const cls = d.pct >= 80 ? 'good' : '';
    return `<div class="srs-retention-bar ${cls}" style="height:${h}%" title="${d.pct}% (n=${d.total})"></div>`;
  }).join('');
}

// Hook : quand on change de subject en flashcards et qu'on est en SRS mode, recharge la queue
const originalLoadFlashSubject = loadFlashSubject;
loadFlashSubject = function(key, shuffle = false) {
  flashState.subject = key;
  flashState.deck = shuffle ? shuffleDeck() : (BARBRI_FLASHCARDS[key] || []).slice();
  flashState.index = 0;
  flashState.flipped = false;
  if (flashState.srsMode) {
    srsLoadQueue(key);
    renderSRSCard();
    renderSRSBanner();
    renderSRSStats();
  } else {
    renderFlashcard();
    renderDrillStats();
  }
};

// Hook : intercepter le flip et le next/prev en mode SRS
const originalFlipFlash = flipFlash;
flipFlash = function() {
  if (flashState.srsMode) {
    flashState.flipped = !flashState.flipped;
    renderSRSCard();
  } else {
    originalFlipFlash();
  }
};

const originalNextFlash = nextFlash;
nextFlash = function() {
  if (flashState.srsMode) {
    if (srsCurrent()) {
      // En SRS, on n'avance que via les ratings
      toast(flashState.flipped ? 'Note avec 1/2/3/4 pour avancer' : 'Retourne la carte (R ou clic)');
      return;
    }
    // Pas de carte courante → queue terminée, on ne fait rien
    return;
  }
  originalNextFlash();
};

const originalPrevFlash = prevFlash;
prevFlash = function() {
  if (flashState.srsMode) {
    toast('Pas de retour arrière en mode SRS');
    return;
  }
  originalPrevFlash();
};

// =================================================================
// COMMAND PALETTE (Cmd+K / Ctrl+K)
// =================================================================

let cmdkState = {
  open: false,
  results: [],
  active: 0,
  query: ''
};

function getCommands() {
  return [
    // Navigation
    { id: 'nav-dashboard', label: 'Aller au Dashboard', sub: 'Navigation · 01', group: 'Navigation', icon: '01', action: () => navigate('dashboard') },
    { id: 'nav-plan', label: 'Aller au Planning 10 semaines', sub: 'Navigation · 02', group: 'Navigation', icon: '02', action: () => navigate('plan') },
    { id: 'nav-today', label: "Aller à Aujourd'hui", sub: 'Navigation · 03', group: 'Navigation', icon: '03', action: () => navigate('today') },
    { id: 'nav-outlines', label: 'Aller aux Outlines', sub: 'Navigation · 04', group: 'Navigation', icon: '04', action: () => navigate('outlines') },
    { id: 'nav-flashcards', label: 'Aller aux Flashcards', sub: 'Navigation · 05', group: 'Navigation', icon: '05', action: () => navigate('flashcards') },
    { id: 'nav-mbe', label: 'Aller au MBE Tracker', sub: 'Navigation · 06', group: 'Navigation', icon: '06', action: () => navigate('mbe') },
    { id: 'nav-essays', label: 'Aller aux Essais', sub: 'Navigation · 07', group: 'Navigation', icon: '07', action: () => navigate('essays') },
    { id: 'nav-simules', label: 'Aller aux Simulés', sub: 'Navigation · 08', group: 'Navigation', icon: '08', action: () => navigate('simules') },
    { id: 'nav-analytics', label: 'Aller à Analytics', sub: 'Navigation · 09', group: 'Navigation', icon: '09', action: () => navigate('analytics') },
    { id: 'nav-resources', label: 'Aller aux Tactiques', sub: 'Navigation · 10', group: 'Navigation', icon: '10', action: () => navigate('resources') },
    
    // Actions rapides
    { id: 'act-log-mbe', label: 'Logger une session MBE', sub: 'Ouvre le formulaire MBE', group: 'Actions', icon: '+', action: () => {
      navigate('mbe');
      setTimeout(() => document.getElementById('mbe-questions')?.focus(), 200);
    }},
    { id: 'act-new-essay', label: 'Logger un essai', sub: 'Ouvre le formulaire Essais', group: 'Actions', icon: '+', action: () => {
      navigate('essays');
      setTimeout(() => document.getElementById('essay-topic')?.focus(), 200);
    }},
    { id: 'act-new-sim', label: 'Logger un simulé', sub: 'Ouvre le formulaire Simulés', group: 'Actions', icon: '+', action: () => {
      navigate('simules');
      setTimeout(() => document.getElementById('sim-mbe')?.focus(), 200);
    }},
    { id: 'act-srs', label: 'Démarrer une révision SRS', sub: 'Spaced repetition flashcards', group: 'Actions', icon: '✦', action: () => {
      navigate('flashcards');
      setTimeout(() => {
        if (!flashState.srsMode) toggleSRSMode();
      }, 200);
    }},
    { id: 'act-drill', label: 'Démarrer un drill flashcards', sub: 'Mode quiz Su/Pas su', group: 'Actions', icon: '✦', action: () => {
      navigate('flashcards');
      setTimeout(() => {
        if (!flashState.drillMode) toggleDrillMode();
      }, 200);
    }},
    { id: 'act-quiz', label: 'Quick quiz cross-matières', sub: '10 cartes random toutes matières', group: 'Actions', icon: '✦', action: () => {
      navigate('flashcards');
      setTimeout(() => {
        if (!flashState.quizMode) toggleQuickQuiz();
      }, 200);
    }},
    { id: 'act-pomodoro-start', label: 'Démarrer un Pomodoro Focus 25\'', sub: 'Lance le timer', group: 'Actions', icon: '⏱', action: () => {
      const el = document.getElementById('pomodoro');
      if (!el.classList.contains('open')) pomodoroOpen();
      if (POMODORO.state.mode !== 'focus') pomodoroSetMode('focus');
      if (!POMODORO.state.running) {
        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission();
        }
        pomodoroStart();
      }
    }},
    { id: 'act-pomodoro-toggle', label: 'Ouvrir/fermer le Pomodoro widget', sub: 'Raccourci · P', group: 'Actions', icon: '⏱', action: pomodoroToggleVisibility },
    { id: 'act-goals', label: 'Éditer les objectifs de la semaine', sub: 'Custom MBE/essais/Pomodoro', group: 'Actions', icon: '◎', action: openGoalsModal },
    
    // Préférences
    { id: 'pref-theme', label: 'Basculer le thème (clair / sombre)', sub: 'Raccourci · Cmd+J', group: 'Préférences', icon: '◐', action: toggleTheme },
    
    // Backup
    { id: 'backup-json', label: 'Télécharger un backup JSON', sub: 'Toutes tes données en local', group: 'Backup', icon: '↓', action: downloadJSONBackup },
    { id: 'backup-gist', label: 'Sauvegarder sur GitHub Gist', sub: 'Aller à la section backup', group: 'Backup', icon: '↑', action: () => {
      navigate('resources');
      setTimeout(() => {
        document.querySelector('.backup-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    }},
    
    // Outlines rapide (par matière)
    ...['Torts', 'Contracts', 'Criminal Law/Pro', 'Evidence', 'Real Property', 'Constitutional Law', 'Civil Procedure', 'Business Associations'].map(s => {
      const map = {
        'Torts': 'torts',
        'Contracts': 'contracts',
        'Criminal Law/Pro': 'crim',
        'Evidence': 'evidence',
        'Real Property': 'property',
        'Constitutional Law': 'conlaw',
        'Civil Procedure': 'civpro',
        'Business Associations': 'ba'
      };
      return {
        id: 'outline-' + map[s],
        label: `Outline · ${s}`,
        sub: 'Outlines condensés',
        group: 'Outlines',
        icon: '§',
        action: () => {
          currentOutline = map[s];
          navigate('outlines');
          setTimeout(() => {
            renderOutlineTabs();
            renderOutlineContent();
          }, 100);
        }
      };
    })
  ];
}

function fuzzyMatch(needle, hay) {
  // Simple : substring case-insensitive + diacritic-insensitive
  const n = needle.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const h = hay.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!n) return true;
  // Tous les caractères de n doivent apparaître dans l'ordre dans h
  let pos = -1;
  for (const c of n) {
    pos = h.indexOf(c, pos + 1);
    if (pos === -1) return false;
  }
  return true;
}

function cmdkFilter(q) {
  const all = getCommands();
  if (!q.trim()) return all;
  return all.filter(c => fuzzyMatch(q, c.label + ' ' + c.sub + ' ' + c.group));
}

function renderCmdkResults() {
  const results = cmdkState.results;
  const wrap = document.getElementById('cmdk-results');
  if (!results.length) {
    wrap.innerHTML = '<div class="cmdk-empty">Aucune action ne correspond.</div>';
    return;
  }
  
  // Group by group field
  const groups = {};
  results.forEach((r, i) => {
    if (!groups[r.group]) groups[r.group] = [];
    groups[r.group].push({ ...r, globalIdx: i });
  });
  
  wrap.innerHTML = Object.entries(groups).map(([gname, items]) => `
    <div class="cmdk-group">
      <div class="cmdk-group-label">${gname}</div>
      ${items.map(item => `
        <div class="cmdk-item ${item.globalIdx === cmdkState.active ? 'active' : ''}" data-idx="${item.globalIdx}">
          <div class="cmdk-item-icon">${item.icon}</div>
          <div class="cmdk-item-text">
            <div class="cmdk-item-label">${item.label}</div>
            <div class="cmdk-item-sub">${item.sub}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('');
  
  wrap.querySelectorAll('.cmdk-item').forEach(el => {
    el.addEventListener('click', () => {
      cmdkState.active = parseInt(el.dataset.idx);
      cmdkExecute();
    });
    el.addEventListener('mouseenter', () => {
      cmdkState.active = parseInt(el.dataset.idx);
      // Update active class without full rerender
      wrap.querySelectorAll('.cmdk-item').forEach(it => it.classList.toggle('active', parseInt(it.dataset.idx) === cmdkState.active));
    });
  });
  
  // Scroll active into view
  const active = wrap.querySelector('.cmdk-item.active');
  if (active && typeof active.scrollIntoView === 'function') {
    active.scrollIntoView({ block: 'nearest' });
  }
}

function cmdkOpen() {
  cmdkState.open = true;
  cmdkState.query = '';
  cmdkState.results = getCommands();
  cmdkState.active = 0;
  const overlay = document.getElementById('cmdk-overlay');
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  const input = document.getElementById('cmdk-input');
  input.value = '';
  setTimeout(() => input.focus(), 50);
  renderCmdkResults();
}

function cmdkClose() {
  cmdkState.open = false;
  const overlay = document.getElementById('cmdk-overlay');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function cmdkExecute() {
  const cmd = cmdkState.results[cmdkState.active];
  if (!cmd) return;
  cmdkClose();
  setTimeout(() => cmd.action(), 60);
}

function setupCommandPalette() {
  const overlay = document.getElementById('cmdk-overlay');
  const input = document.getElementById('cmdk-input');
  
  // Open via Cmd+K / Ctrl+K
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      if (cmdkState.open) cmdkClose();
      else cmdkOpen();
      return;
    }
    if (cmdkState.open) {
      if (e.key === 'Escape') {
        e.preventDefault();
        cmdkClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdkState.active = Math.min(cmdkState.results.length - 1, cmdkState.active + 1);
        renderCmdkResults();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdkState.active = Math.max(0, cmdkState.active - 1);
        renderCmdkResults();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        cmdkExecute();
      }
    }
  });
  
  // Click outside to close
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) cmdkClose();
  });
  
  // Input filtering
  input?.addEventListener('input', () => {
    cmdkState.query = input.value;
    cmdkState.results = cmdkFilter(input.value);
    cmdkState.active = 0;
    renderCmdkResults();
  });
}

// =================================================================
// POMODORO LOG (analytics view)
// =================================================================
function renderPomodoroLog() {
  const wrap = document.getElementById('pomodoro-log');
  const countEl = document.getElementById('pomodoro-log-count');
  if (!wrap) return;
  
  if (countEl) countEl.textContent = `${pomodoroLog.length} sessions totales`;
  
  if (!pomodoroLog.length) {
    wrap.innerHTML = '<div class="pomodoro-log-empty">Aucune session encore.<br>Lance ton premier Pomodoro avec la touche <kbd style="font-family:var(--f-mono);padding:1px 5px;background:var(--c-bg-deep);border:1px solid var(--c-line-soft);border-radius:3px;font-size:10px">P</kbd></div>';
    return;
  }
  
  // Group by day, ordered desc
  const byDay = {};
  for (const s of pomodoroLog) {
    const d = s.ts.slice(0, 10);
    if (!byDay[d]) byDay[d] = [];
    byDay[d].push(s);
  }
  
  const dates = Object.keys(byDay).sort().reverse().slice(0, 14);
  
  wrap.innerHTML = dates.map(d => {
    const sessions = byDay[d].sort((a, b) => a.ts.localeCompare(b.ts));
    const focusCount = sessions.filter(s => s.mode === 'focus').length;
    const totalMin = sessions.filter(s => s.mode === 'focus').reduce((acc, s) => acc + s.durationMin, 0);
    const date = new Date(d + 'T12:00:00');
    const label = formatRelativeDate(date);
    
    return `
      <div class="pomodoro-log-day">
        <div class="pomodoro-log-day-head">
          <span class="pomodoro-log-day-date">${label}</span>
          <span class="pomodoro-log-day-total">${focusCount} focus · ${totalMin}min</span>
        </div>
        <div class="pomodoro-log-sessions">
          ${sessions.map(s => {
            const time = new Date(s.ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            const isBreak = s.mode !== 'focus';
            const symbol = s.mode === 'focus' ? '◉' : s.mode === 'short' ? '◯' : '◌';
            return `<span class="pomodoro-log-pellet ${isBreak ? 'break' : ''}" title="${s.mode} · ${s.durationMin}min · ${time}">${symbol} ${time}</span>`;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
}

// =================================================================
// v0.5.2 — QUICK QUIZ · BOOKMARKS · REVIEW CALENDAR
// =================================================================

// ============ QUICK QUIZ (10 cartes random cross-matières) ============
const QUIZ_SIZE = 10;

function startQuickQuiz() {
  // Tire QUIZ_SIZE cartes au hasard parmi tous les decks (matières prioritaires MBE + BA)
  const decks = ['torts', 'contracts', 'crim', 'evidence', 'property', 'conlaw', 'civpro', 'ba'];
  const pool = [];
  for (const d of decks) {
    const deck = BARBRI_FLASHCARDS[d] || [];
    for (let i = 0; i < deck.length; i++) pool.push({ deckKey: d, idx: i, card: deck[i] });
  }
  // Shuffle Fisher-Yates puis garde les n premiers
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  flashState.quizDeck = pool.slice(0, QUIZ_SIZE);
  flashState.quizIdx = 0;
  flashState.quizScore = 0;
  flashState.quizAnswered = false;
  flashState.flipped = false;
  flashState.quizMode = true;

  const btn = document.getElementById('flashcard-quiz');
  if (btn) {
    btn.textContent = 'Quitter quiz';
    btn.classList.add('btn-primary');
    btn.classList.remove('btn-secondary');
  }

  renderQuizCard();
}

function endQuickQuiz() {
  flashState.quizMode = false;
  flashState.quizDeck = [];
  flashState.flipped = false;
  const btn = document.getElementById('flashcard-quiz');
  if (btn) {
    btn.textContent = 'Quick quiz';
    btn.classList.add('btn-secondary');
    btn.classList.remove('btn-primary');
  }
  const banner = document.getElementById('quiz-banner');
  if (banner) banner.style.display = 'none';
  document.getElementById('drill-actions').style.display = 'none';
  // Restaure le deck normal
  flashState.deck = (BARBRI_FLASHCARDS[flashState.subject] || []).slice();
  flashState.index = 0;
  renderFlashcard();
}

function toggleQuickQuiz() {
  // Mutex avec drill et SRS
  if (flashState.drillMode) {
    flashState.drillMode = false;
    const drillBtn = document.getElementById('flashcard-drill');
    drillBtn.textContent = 'Mode drill';
    drillBtn.classList.remove('btn-primary');
    drillBtn.classList.add('btn-secondary');
    document.getElementById('drill-actions').style.display = 'none';
    document.getElementById('drill-stats').style.display = 'none';
  }
  if (flashState.srsMode) {
    flashState.srsMode = false;
    const srsBtn = document.getElementById('flashcard-srs');
    if (srsBtn) {
      srsBtn.textContent = 'Révision SRS';
      srsBtn.classList.add('btn-secondary');
      srsBtn.classList.remove('btn-primary');
    }
    document.getElementById('srs-banner').style.display = 'none';
    document.getElementById('srs-actions').style.display = 'none';
    document.getElementById('srs-stats').style.display = 'none';
  }

  if (flashState.quizMode) {
    endQuickQuiz();
  } else {
    startQuickQuiz();
    toast(`Quick quiz · ${QUIZ_SIZE} cartes random — retourne et marque Su/Pas su`);
  }
}

function renderQuizCard() {
  if (!flashState.quizMode) return;
  const card = document.getElementById('flashcard');
  const front = document.getElementById('flashcard-front');
  const back = document.getElementById('flashcard-back');
  const progress = document.getElementById('flashcard-progress');
  const drillActions = document.getElementById('drill-actions');
  const banner = document.getElementById('quiz-banner');

  const isOver = flashState.quizIdx >= flashState.quizDeck.length;

  if (isOver) {
    // Fin du quiz
    const pct = Math.round((flashState.quizScore / flashState.quizDeck.length) * 100);
    const verdict = pct >= 80 ? '🎯 Excellent' : pct >= 60 ? '👌 Solide' : pct >= 40 ? '🔄 À retravailler' : '⚠ Reprends les outlines';
    front.textContent = `Quiz terminé · ${flashState.quizScore} / ${flashState.quizDeck.length}`;
    back.textContent = '';
    progress.textContent = `${pct}%`;
    card.classList.remove('flipped');
    drillActions.style.display = 'none';
    if (banner) {
      banner.style.display = 'flex';
      banner.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-result-pct">${pct}%</div>
          <div class="quiz-result-verdict">${verdict}</div>
        </div>
        <button class="btn-primary" id="quiz-restart">Refaire un quiz</button>
        <button class="btn-secondary" id="quiz-exit">Terminer</button>
      `;
      document.getElementById('quiz-restart')?.addEventListener('click', startQuickQuiz);
      document.getElementById('quiz-exit')?.addEventListener('click', endQuickQuiz);
    }
    return;
  }

  const current = flashState.quizDeck[flashState.quizIdx];
  front.textContent = current.card.front;
  back.textContent = current.card.back;
  progress.textContent = `${flashState.quizIdx + 1} / ${flashState.quizDeck.length}`;

  // Affiche le banner avec le subject
  if (banner) {
    banner.style.display = 'flex';
    const subjMap = window._flashSubjects || {};
    banner.innerHTML = `
      <div class="quiz-banner-counts">
        <span><strong>${flashState.quizIdx + 1} / ${flashState.quizDeck.length}</strong></span>
        <span>Score : <strong>${flashState.quizScore}</strong></span>
        <span class="quiz-banner-subject">${subjMap[current.deckKey] || current.deckKey}</span>
      </div>
      <div style="font-style:italic;color:var(--c-ink-mute);font-size:12px">Retourne (R) puis marque Su / Pas su</div>
    `;
  }

  if (flashState.flipped) {
    card.classList.add('flipped');
    if (!flashState.quizAnswered) drillActions.style.display = 'flex';
  } else {
    card.classList.remove('flipped');
    drillActions.style.display = 'none';
  }
}

function quizAnswer(hit) {
  if (!flashState.quizMode || flashState.quizAnswered) return;
  flashState.quizAnswered = true;
  if (hit) flashState.quizScore++;
  // Avancer après un court délai
  setTimeout(() => {
    flashState.quizIdx++;
    flashState.flipped = false;
    flashState.quizAnswered = false;
    if (flashState.quizIdx >= flashState.quizDeck.length) markStudyDay();
    renderQuizCard();
  }, 250);
}

// Hooks dans les overrides de flip / next / prev
const _originalFlipFlash2 = flipFlash;
flipFlash = function() {
  if (flashState.quizMode) {
    flashState.flipped = !flashState.flipped;
    renderQuizCard();
  } else {
    _originalFlipFlash2();
  }
};

const _originalNextFlash2 = nextFlash;
nextFlash = function() {
  if (flashState.quizMode) {
    // En quiz, on ne peut avancer qu'en répondant
    toast(flashState.flipped ? 'Marque Su / Pas su pour passer à la suivante' : 'Retourne la carte (R)');
    return;
  }
  _originalNextFlash2();
};

const _originalPrevFlash2 = prevFlash;
prevFlash = function() {
  if (flashState.quizMode) {
    toast('Pas de retour arrière en quiz');
    return;
  }
  _originalPrevFlash2();
};

// Hook recordDrill : si on est en quiz, on appelle quizAnswer au lieu d'enregistrer dans drillStats
const _originalRecordDrill = recordDrill;
recordDrill = function(hit) {
  if (flashState.quizMode) {
    quizAnswer(hit);
    return;
  }
  _originalRecordDrill(hit);
};

function setupQuickQuiz() {
  document.getElementById('flashcard-quiz')?.addEventListener('click', toggleQuickQuiz);
}

// =================================================================
// BOOKMARKS — Marque-pages sur les règles des outlines
// =================================================================

let outlineBookmarks = store.get('outline_bookmarks', []);
// Structure: [{outline: 'torts', sectionTitle: 'I. ...', rule: 'Battery', addedAt: ISO}]

function bookmarkKey(outlineId, sectionTitle, rule) {
  return `${outlineId}::${sectionTitle}::${rule}`;
}

function isBookmarked(outlineId, sectionTitle, rule) {
  return outlineBookmarks.some(b => bookmarkKey(b.outline, b.sectionTitle, b.rule) === bookmarkKey(outlineId, sectionTitle, rule));
}

function toggleBookmark(outlineId, sectionTitle, rule) {
  const key = bookmarkKey(outlineId, sectionTitle, rule);
  const existing = outlineBookmarks.findIndex(b => bookmarkKey(b.outline, b.sectionTitle, b.rule) === key);
  if (existing >= 0) {
    outlineBookmarks.splice(existing, 1);
    store.set('outline_bookmarks', outlineBookmarks);
    toast('Marque-page retiré');
  } else {
    outlineBookmarks.push({ outline: outlineId, sectionTitle, rule, addedAt: new Date().toISOString() });
    store.set('outline_bookmarks', outlineBookmarks);
    toast('★ Marque-page ajouté');
  }
  renderOutlineContent();
  renderBookmarksSummary();
}

function renderBookmarksSummary() {
  const wrap = document.getElementById('bookmarks-summary');
  if (!wrap) return;
  if (!outlineBookmarks.length) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = 'block';
  // Group par outline
  const byOutline = {};
  for (const b of outlineBookmarks) {
    if (!byOutline[b.outline]) byOutline[b.outline] = [];
    byOutline[b.outline].push(b);
  }
  const counts = Object.entries(byOutline)
    .map(([k, arr]) => ({ k, count: arr.length, name: findOutline(k)?.name || k }))
    .sort((a, b) => b.count - a.count);

  wrap.innerHTML = `
    <div class="bookmarks-summary-head">
      <span class="bookmarks-summary-label">★ Mes marque-pages</span>
      <span class="bookmarks-summary-count">${outlineBookmarks.length} règle${outlineBookmarks.length > 1 ? 's' : ''}</span>
      <button class="btn-ghost" id="bookmarks-toggle-all">${bookmarksExpanded ? 'Masquer' : 'Afficher'}</button>
    </div>
    ${bookmarksExpanded ? `
      <div class="bookmarks-list">
        ${counts.map(({ k, count, name }) => `
          <div class="bookmarks-group">
            <button class="bookmarks-group-head" data-outline="${k}">
              <span>${name}</span>
              <span class="bookmarks-group-count">${count}</span>
            </button>
            <div class="bookmarks-items">
              ${byOutline[k].slice(0, 12).map(b => `
                <div class="bookmark-pill" data-outline="${k}" data-section="${escapeHtml(b.sectionTitle)}" data-rule="${escapeHtml(b.rule)}" title="Cliquer pour aller à la règle">
                  ${escapeHtml(b.rule)}
                </div>
              `).join('')}
              ${byOutline[k].length > 12 ? `<span class="bookmark-pill bookmark-more">+${byOutline[k].length - 12}</span>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;

  document.getElementById('bookmarks-toggle-all')?.addEventListener('click', () => {
    bookmarksExpanded = !bookmarksExpanded;
    renderBookmarksSummary();
  });

  wrap.querySelectorAll('.bookmarks-group-head').forEach(b => {
    b.addEventListener('click', () => {
      currentOutline = b.dataset.outline;
      renderOutlineTabs();
      renderOutlineContent();
      window.scrollTo({ top: document.querySelector('.outline-search-wrap').offsetTop - 20, behavior: 'smooth' });
    });
  });

  wrap.querySelectorAll('.bookmark-pill').forEach(p => {
    if (p.classList.contains('bookmark-more')) return;
    p.addEventListener('click', () => {
      currentOutline = p.dataset.outline;
      renderOutlineTabs();
      renderOutlineContent();
      setTimeout(() => {
        // Trouve la rule dans le DOM et scroll
        const rule = p.dataset.rule;
        const allRules = document.querySelectorAll('.outline-rule');
        for (const el of allRules) {
          const strong = el.querySelector('strong');
          if (strong && strong.textContent.replace('.', '').trim() === rule) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('outline-rule-flash');
            setTimeout(() => el.classList.remove('outline-rule-flash'), 1600);
            break;
          }
        }
      }, 100);
    });
  });
}

let bookmarksExpanded = false;

// Override renderOutlineContent pour inclure les boutons bookmark
const _originalRenderOutlineContent = renderOutlineContent;
renderOutlineContent = function() {
  const c = document.getElementById('outline-content');
  const o = findOutline(currentOutline);
  const countEl = document.getElementById('outline-search-count');
  if (!o) { c.innerHTML = ''; if (countEl) countEl.textContent = ''; return; }

  const q = outlineSearch.trim();
  const qNorm = normalize(q);

  let totalItems = 0;
  let matchedItems = 0;
  const filteredSections = o.sections.map(s => {
    const items = s.items.filter(item => {
      totalItems++;
      if (!q) return true;
      const blob = normalize(s.title + ' ' + item.rule + ' ' + item.details);
      const hit = blob.includes(qNorm);
      if (hit) matchedItems++;
      return hit;
    });
    const titleMatch = q && normalize(s.title).includes(qNorm);
    if (titleMatch && items.length === 0) {
      s.items.forEach(() => matchedItems++);
      return { ...s, items: s.items };
    }
    return { ...s, items };
  }).filter(s => s.items.length > 0);

  if (countEl) {
    if (q) {
      countEl.textContent = `${matchedItems} / ${totalItems} règles`;
      countEl.classList.toggle('zero', matchedItems === 0);
    } else {
      countEl.textContent = `${totalItems} règles`;
      countEl.classList.remove('zero');
    }
  }

  if (filteredSections.length === 0) {
    c.innerHTML = `
      <div class="outline-meta">${o.tagline}</div>
      <div class="outline-empty">Aucune règle ne contient « ${escapeHtml(q)} » dans cette matière.<br>Essaie un mot-clé plus court ou change de matière.</div>
    `;
    return;
  }

  c.innerHTML = `
    <div class="outline-meta">${o.tagline}</div>
    ${filteredSections.map(s => `
      <div class="outline-section">
        <h3 class="outline-section-title">${q ? highlightMatches(s.title, q) : s.title}</h3>
        ${s.items.map(item => {
          const bookmarked = isBookmarked(currentOutline, s.title, item.rule);
          return `<div class="outline-rule ${bookmarked ? 'is-bookmarked' : ''}">
            <span><strong>${q ? highlightMatches(item.rule, q) : item.rule}.</strong> ${q ? highlightMatches(item.details, q) : item.details}</span>
            <button class="outline-bookmark-btn ${bookmarked ? 'active' : ''}" data-section="${escapeHtml(s.title)}" data-rule="${escapeHtml(item.rule)}" title="${bookmarked ? 'Retirer le marque-page' : 'Ajouter aux marque-pages'}" aria-label="Marque-page">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="${bookmarked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
          </div>`;
        }).join('')}
      </div>
    `).join('')}
  `;

  // Wire les bookmark buttons
  c.querySelectorAll('.outline-bookmark-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleBookmark(currentOutline, btn.dataset.section, btn.dataset.rule);
    });
  });
};

// =================================================================
// REVIEW CALENDAR — vue des reviews SRS à venir (7 jours)
// =================================================================

function computeUpcomingReviews(daysAhead = 7) {
  // Pour chaque deck, compte les cartes due dans chaque jour de la fenêtre
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < daysAhead; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const startMs = d.getTime();
    const endMs = startMs + 86400000;
    let count = 0;
    let overdue = 0; // pour le jour 0 uniquement
    for (const deckKey of Object.keys(BARBRI_FLASHCARDS)) {
      const deck = BARBRI_FLASHCARDS[deckKey];
      for (let j = 0; j < deck.length; j++) {
        const state = fsrsGet(deckKey, j);
        if (!state) continue;
        const dueMs = new Date(state.due).getTime();
        if (i === 0 && dueMs < startMs) {
          overdue++;
          count++;
        } else if (dueMs >= startMs && dueMs < endMs) {
          count++;
        }
      }
    }
    days.push({ date: d, count, overdue });
  }
  return days;
}

function renderReviewCalendar() {
  const wrap = document.getElementById('review-calendar');
  const countEl = document.getElementById('review-calendar-total');
  if (!wrap) return;
  const days = computeUpcomingReviews(7);
  const total = days.reduce((s, d) => s + d.count, 0);
  if (countEl) countEl.textContent = total > 0 ? `${total} reviews sur 7 jours` : 'aucune review prévue';

  if (total === 0) {
    wrap.innerHTML = '<div class="review-calendar-empty">Aucune carte SRS apprise — démarre une révision pour peupler ce calendrier</div>';
    return;
  }

  const maxCount = Math.max(...days.map(d => d.count), 1);
  wrap.innerHTML = days.map((d, i) => {
    const heightPct = Math.max(4, (d.count / maxCount) * 100);
    const isToday = i === 0;
    const dayLabel = isToday ? "Auj." : d.date.toLocaleDateString('fr-FR', { weekday: 'short' });
    const dateLabel = d.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const tooltip = d.count > 0
      ? `${d.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} — ${d.count} review${d.count > 1 ? 's' : ''}${d.overdue ? ` (dont ${d.overdue} en retard)` : ''}`
      : `${d.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} — aucune review`;
    return `
      <div class="review-day ${isToday ? 'today' : ''} ${d.count === 0 ? 'empty' : ''}" title="${tooltip}">
        <div class="review-day-bar-wrap">
          <div class="review-day-bar ${d.overdue ? 'has-overdue' : ''}" style="height:${heightPct}%"></div>
        </div>
        <div class="review-day-count">${d.count || ''}</div>
        <div class="review-day-label">${dayLabel}</div>
        <div class="review-day-date">${dateLabel}</div>
      </div>
    `;
  }).join('');
}

// Hook : re-render le calendrier dès qu'on update une carte
const _originalFsrsUpdateCard = fsrsUpdateCard;
fsrsUpdateCard = function(...args) {
  const r = _originalFsrsUpdateCard(...args);
  if (document.getElementById('analytics')?.classList.contains('active')) {
    renderReviewCalendar();
  }
  return r;
};

// Hook : appel dans renderAnalytics existant
const _originalRenderAnalytics = renderAnalytics;
renderAnalytics = function() {
  _originalRenderAnalytics();
  renderReviewCalendar();
  renderBookmarksSummary();
};

// =================================================================
// SETUP v0.5.2
// =================================================================
function setupV052() {
  setupQuickQuiz();
}

document.addEventListener('DOMContentLoaded', () => setupV052());

document.addEventListener('DOMContentLoaded', init);
