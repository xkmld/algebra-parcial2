/* ============================================================
   Àlgebra · Parcial 2 — Controlador de la interfície
   ============================================================ */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const VIEWS = ['inici', 'mapa', 'prioritats', 'teoria', 'apunts', 'generador', 'dossier', 'examen', 'anteriors', 'formulari'];
  const TOPICS = ['subespais', 'aplicacions', 'diagonalitzacio', 'qüestions'];
  const DOSSIER_TOPICS = ['espais', 'lineals', 'diag', 'aplicacions'];
  const VIEW_TITLES = {
    inici: 'Àlgebra · Segon Parcial — Teoria i generador',
    mapa: 'Mapa: com es resol cada exercici · Àlgebra',
    prioritats: 'Prioritats pel parcial · Àlgebra',
    teoria: 'Teoria · Àlgebra · Segon Parcial',
    apunts: 'Apunts del curs · Àlgebra',
    generador: 'Generador d\'exercicis · Àlgebra',
    dossier: 'Exercicis guiats · Àlgebra',
    examen: 'Parcial complet · Àlgebra',
    anteriors: 'Exàmens reals · Àlgebra',
    formulari: 'Formulari · Àlgebra'
  };
  const BADGES = { subespais: 'Subespais', aplicacions: 'Aplicacions lineals', diagonalitzacio: 'Diagonalització' };
  const MODES = {
    subespais: [['mix', 'Barrejat'], ['2026', 'Equacions + paràmetre (2026)'], ['2025', 'Ampliar + Steinitz (2025) ★'], ['2024', 'Polinomis generats (2024) ★'], ['2023', 'Polinomis amb condicions (2023) ★']],
    aplicacions: [['mix', 'Barrejat'], ['2026', 'Ker/Im + ampliar (2026)'], ['m2', 'f(A) = AB − BA (2025) ★'], ['2024', 'Matriu en bases R⁴→R³ (2024) ★'], ['2023', 'Matriu en bases R⁴→R⁴ (2023) ★'], ['2021', 'Ker ⊂ G i ampliar (2021)'], ['2016', 'Vector a Im f, S ∩ Im f (2016)'], ['2014', 'Ker + Im, M(B←B) (2014)'], ['2020', 'Vector a la imatge (2020)']],
    diagonalitzacio: [['mix', 'Barrejat'], ['2026', 'fᵏ(v) (2026)'], ['param', 'Amb paràmetre (2025) ★'], ['2024', 'Matriu en base pròpia (2024) ★'], ['2023', 'Triangular, P, D i A⁹⁹v (2023) ★'], ['2022', 'P, D i Aᵏv (2022)'], ['2020', 'Aⁿ general (2020)'], ['nodiag', 'Diagonalitza o no?']],
    'qüestions': [['all', 'Tot'], ['espais', 'Espais vectorials'], ['aplicacions', 'Aplicacions lineals'], ['diagonalitzacio', 'Diagonalització']]
  };
  const EXAM_SECONDS = 150 * 60;
  const STAT_KEY = 'algebra-parcial2-generated';
  const THEME_KEY = 'algebra-parcial-theme';

  const state = {
    view: 'inici',
    theory: 'espais',
    apunts: 'ev',
    topic: 'subespais',
    modes: { subespais: 'mix', aplicacions: 'mix', diagonalitzacio: 'mix', 'qüestions': 'all' },
    quizFilterUsed: null,
    exercise: null,
    quiz: null,
    quizRevealed: false,
    solutionVisible: false,
    exam: null,
    examSolutions: false,
    timer: { seconds: EXAM_SECONDS, running: false, id: null },
    past: null,
    pastRendered: null,
    dossierTopic: 'diag',
    dossierRendered: null,
    renderedExercise: null,
    examPainted: null,
    examDelivered: false,
    // Seeds: el resultat construït de cada exercici actual i els codis pendents de carregar.
    seeds: { gen: null, quiz: null, exam: null },
    pendingGenCode: null,
    pendingExamCode: null
  };

  let generatedCount = 0;

  /* ------------------------------------------------------------
     Utilitats generals
     ------------------------------------------------------------ */
  function safeGet(key, fallback) {
    try {
      const v = global.localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try { global.localStorage.setItem(key, String(value)); } catch (e) { /* file:// o mode privat */ }
  }

  function readCount() {
    const n = Number(safeGet(STAT_KEY, '0'));
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }

  function paintCount() {
    const el = $('stat-generated');
    if (el) el.textContent = String(generatedCount);
  }

  function bumpCount(n) {
    generatedCount += n;
    safeSet(STAT_KEY, generatedCount);
    paintCount();
  }

  function routeHash(view, arg) {
    return '#' + view + (arg ? '/' + String(arg).split('/').map(encodeURIComponent).join('/') : '');
  }

  function updateHashSilently(view, arg) {
    const target = routeHash(view, arg);
    if (global.location.hash === target) return;
    try {
      global.history.replaceState(null, '', target);
    } catch (e) {
      global.location.hash = target;
    }
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function safeRun(fn, fallbackHTML) {
    try { return fn(); } catch (e) {
      if (global.console) console.error(e);
      return fallbackHTML;
    }
  }

  /* ------------------------------------------------------------
     Tema clar / fosc
     ------------------------------------------------------------ */
  function preferredTheme() {
    const stored = safeGet(THEME_KEY, '');
    if (stored === 'dark' || stored === 'light') return stored;
    return global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const icon = document.querySelector('#theme-toggle .theme-icon');
    if (icon) icon.textContent = theme === 'dark' ? '☀' : '☾';
    const btn = $('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Activa el tema clar' : 'Activa el tema fosc');
      btn.title = theme === 'dark' ? 'Tema clar' : 'Tema fosc';
    }
    if (persist) safeSet(THEME_KEY, theme);
  }

  function toggleTheme() {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
  }

  /* ------------------------------------------------------------
     Navegació
     ------------------------------------------------------------ */
  function parseRoute() {
    const raw = global.location.hash.replace(/^#\/?/, '');
    let view = 'inici';
    let parts = [];
    if (raw) {
      try {
        parts = raw.split('/').map(decodeURIComponent);
        view = parts.shift() || 'inici';
      } catch (e) {
        view = 'inici';
        parts = [];
      }
    }
    if (VIEWS.indexOf(view) === -1) { view = 'inici'; parts = []; }
    return { view, arg: parts[0] || '', parts };
  }

  function navigate(view, opts) {
    opts = opts || {};
    if (!VIEWS.includes(view)) view = 'inici';
    if (view === 'teoria' && opts.theory) state.theory = opts.theory;
    if (view === 'apunts' && opts.apunts) state.apunts = opts.apunts;
    if (view === 'generador' && opts.topic && TOPICS.includes(opts.topic) && state.topic !== opts.topic) {
      state.topic = opts.topic;
      state.exercise = null;
      state.quiz = null;
      state.solutionVisible = false;
      state.quizRevealed = false;
    }
    if (view === 'dossier' && opts.topic && DOSSIER_TOPICS.includes(opts.topic)) state.dossierTopic = opts.topic;
    const arg = view === 'teoria' ? state.theory
      : view === 'apunts' ? state.apunts
        : view === 'generador' ? state.topic
          : view === 'dossier' ? state.dossierTopic
            : view === 'anteriors' ? (state.past || '') : '';
    const target = routeHash(view, arg);
    if (global.location.hash === target) handleRoute();
    else global.location.hash = target;
  }

  function handleRoute() {
    const { view, arg, parts } = parseRoute();
    // Codi d'exercici a l'URL: #generador/<tema>/<codi> o #examen/<codi>
    if (view === 'generador' && parts[1]) {
      const r = global.Seeds.parse(parts[1]);
      if (r.ok && r.kind !== 'P' && r.topic === arg) {
        const cur = state.seeds[r.kind === 'Q' ? 'quiz' : 'gen'];
        if (!cur || cur.code !== r.code) state.pendingGenCode = r.code;
      }
    }
    if (view === 'examen' && arg) {
      const r = global.Seeds.parse(arg);
      if (r.ok && r.kind === 'P' && !(state.seeds.exam && state.seeds.exam.code === r.code)) state.pendingExamCode = r.code;
    }
    if (view === 'teoria' && arg && global.TheoryContent.getTheory()[arg]) state.theory = arg;
    if (view === 'apunts' && arg && global.ApuntsContent.getApunts()[arg]) state.apunts = arg;
    if (view === 'generador' && TOPICS.includes(arg)) state.topic = arg;
    if (view === 'dossier' && DOSSIER_TOPICS.includes(arg)) state.dossierTopic = arg;
    if (view === 'anteriors' && arg && global.PastExams.list.some(e => e.id === arg)) state.past = arg;
    if (state.view === 'examen' && view !== 'examen') pauseTimer();
    state.view = view;
    showView(view);
  }

  function showView(view) {
    VIEWS.forEach(v => {
      const section = $('view-' + v);
      if (section) section.hidden = v !== view;
    });
    $$('.nav-link').forEach(btn => {
      const active = btn.dataset.view === view;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    document.title = VIEW_TITLES[view] || VIEW_TITLES.inici;

    if (view === 'mapa' && global.MapaContent) safeRun(() => global.MapaContent.render($('mapa-root')));
    if (view === 'teoria') renderTheory();
    if (view === 'apunts') renderApunts();
    if (view === 'prioritats') renderPriority();
    if (view === 'generador') renderGenerator();
    if (view === 'dossier') renderDossier();
    if (view === 'examen') ensureExam();
    if (view === 'anteriors') renderPast();
    global.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------
     Teoria i apunts
     ------------------------------------------------------------ */
  function selectTheory(id) {
    if (!global.TheoryContent.getTheory()[id]) return;
    state.theory = id;
    renderTheory();
    updateHashSilently('teoria', id);
  }

  function renderArticle(articleId, section) {
    const article = $(articleId);
    if (article) {
      article.innerHTML = '<h2>' + section.title + '</h2>' +
        '<p class="muted theory-subtitle">' + section.subtitle + '</p>' + section.html;
    }
  }

  function renderTheory() {
    renderArticle('theory-article', global.TheoryContent.getSection(state.theory));
    $$('.theory-tab[data-theory]').forEach(tab => {
      const active = tab.dataset.theory === state.theory;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-current', active ? 'true' : 'false');
    });
  }

  function selectApunts(id) {
    if (!global.ApuntsContent.getApunts()[id]) return;
    state.apunts = id;
    renderApunts();
    updateHashSilently('apunts', id);
  }

  function renderApunts() {
    renderArticle('apunts-article', global.ApuntsContent.getSection(state.apunts));
    $$('.apunts-tab').forEach(tab => {
      const active = tab.dataset.apunts === state.apunts;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-current', active ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------
     Prioritats (compte enrere + autotest de preparació)
     ------------------------------------------------------------ */
  const SKILLS_KEY = 'algebra-parcial2-skills';
  const SKILL_TIER = {
    'polinomi': 's', 'vectors-propis': 's', 'potencia': 's', 'ker-im': 's', 'base-dim': 's', 'coordenades': 's', 'justificar-tf': 's',
    'inj-exh': 'a', 'parametre': 'a', 'criteri': 'a', 'ampliar': 'a', 'equacions': 'a',
    'matriu-bases': 'b', 'espais-raros': 'b', 'steinitz': 'b', 'paritat': 'b'
  };
  const SKILL_WEIGHT = { s: 3, a: 2, b: 1 };
  const SKILL_LINK = {
    'polinomi': { go: 'generador', topic: 'diagonalitzacio' },
    'vectors-propis': { go: 'generador', topic: 'diagonalitzacio' },
    'potencia': { go: 'generador', topic: 'diagonalitzacio' },
    'ker-im': { go: 'generador', topic: 'aplicacions' },
    'base-dim': { go: 'generador', topic: 'subespais' },
    'coordenades': { go: 'generador', topic: 'subespais' },
    'justificar-tf': { go: 'generador', topic: 'qüestions' },
    'inj-exh': { go: 'generador', topic: 'aplicacions' },
    'parametre': { go: 'anteriors', topic: '' },
    'criteri': { go: 'dossier', topic: 'diag' },
    'ampliar': { go: 'generador', topic: 'subespais' },
    'equacions': { go: 'generador', topic: 'subespais' },
    'matriu-bases': { go: 'generador', topic: 'aplicacions' },
    'espais-raros': { go: 'anteriors', topic: '' },
    'steinitz': { go: 'generador', topic: 'subespais' },
    'paritat': { go: 'anteriors', topic: '' }
  };

  function readSkills() {
    try { return JSON.parse(global.localStorage.getItem(SKILLS_KEY) || '{}'); } catch (e) { return {}; }
  }
  function writeSkills(map) {
    try { global.localStorage.setItem(SKILLS_KEY, JSON.stringify(map)); } catch (e) { /* sense emmagatzematge */ }
  }
  function toggleSkill(slug) {
    const map = readSkills();
    map[slug] = !map[slug];
    writeSkills(map);
    paintReadiness();
  }

  function paintReadiness() {
    const cards = $$('.mini-card[data-skill]');
    if (!cards.length) return;
    const map = readSkills();
    let num = 0, den = 0;
    const unmastered = [];
    cards.forEach(card => {
      const slug = card.dataset.skill;
      const tier = SKILL_TIER[slug] || 'b';
      const w = SKILL_WEIGHT[tier];
      den += w;
      const done = !!map[slug];
      if (done) num += w;
      else {
        const label = card.querySelector('strong');
        unmastered.push({ slug, tier, w, label: label ? label.textContent : slug });
      }
      let btn = card.querySelector('.skill-toggle');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'skill-toggle';
        card.appendChild(btn);
      }
      btn.textContent = done ? '✓ Ho domino' : 'Marca com a dominat';
      btn.classList.toggle('done', done);
      card.classList.toggle('mastered', done);
    });
    const pct = den ? Math.round(100 * num / den) : 0;
    const fill = $('readiness-fill');
    const pctEl = $('readiness-pct');
    const detail = $('readiness-detail');
    if (fill) fill.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
    if (detail) detail.textContent = '(' + (cards.length - unmastered.length) + ' / ' + cards.length + ' punts marcats com a dominats)';
    const plan = $('readiness-plan');
    if (plan) {
      const order = { s: 0, a: 1, b: 2 };
      unmastered.sort((a, b) => order[a.tier] - order[b.tier]);
      plan.innerHTML = unmastered.length
        ? '<strong>Pla d\'estudi ordenat (el que et falta, per prioritat real):</strong><ol>' +
          unmastered.slice(0, 8).map(u => {
            const link = SKILL_LINK[u.slug] || { go: 'generador', topic: '' };
            const tierTxt = u.tier === 's' ? 'Nivell S' : u.tier === 'a' ? 'Nivell A' : 'Nivell B';
            return '<li><button type="button" class="link-btn" data-go="' + link.go + '" data-topic="' + link.topic + '">' + esc(u.label) + '</button> <span class="muted">(' + tierTxt + ')</span></li>';
          }).join('') + '</ol>'
        : '<strong>🎉 Tot marcat com a dominat. Ara toca cronometrar-te amb un parcial complet a <button type="button" class="link-btn" data-go="examen">Parcial</button>.</strong>';
    }
  }

  function renderPriority() {
    paintReadiness();
  }

  /* ------------------------------------------------------------
     Generador
     ------------------------------------------------------------ */
  function paintModes() {
    const group = $('gen-modes');
    if (!group) return;
    const list = MODES[state.topic] || [];
    const current = state.modes[state.topic];
    group.innerHTML = '<span class="toolbar-label">' + (state.topic === 'qüestions' ? 'Tema:' : 'Model:') + '</span>' +
      list.map(([mode, label]) =>
        '<button type="button" class="mode-chip' + (mode === current ? ' active' : '') + '" data-mode="' + mode + '">' + label + '</button>'
      ).join('') +
      (list.some(([, label]) => label.includes('★')) ? '<span class="mode-legend">★ = model d\'un parcial penjat pel professor (més pes a «Barrejat»)</span>' : '');
  }

  function syncGeneratorTabs() {
    $$('.gen-tab').forEach(tab => {
      const active = tab.dataset.topic === state.topic;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    paintModes();
    const isQuiz = state.topic === 'qüestions';
    const exercise = $('generator-exercise');
    const quizPanel = $('generator-quiz');
    if (exercise) exercise.hidden = isQuiz;
    if (quizPanel) quizPanel.hidden = !isQuiz;
    const newBtn = $('btn-new-exercise');
    if (newBtn) newBtn.textContent = isQuiz ? '↻ Noves qüestions' : '↻ Nou exercici';
  }

  function renderGenerator() {
    const pending = state.pendingGenCode;
    state.pendingGenCode = null;
    if (pending) {
      const r = global.Seeds.parse(pending);
      if (r.ok && r.mode) state.modes[r.topic] = r.mode;
    }
    syncGeneratorTabs();
    if (state.topic === 'qüestions') {
      if (pending) generateQuiz(true, pending);
      else if (!state.quiz || state.quizFilterUsed !== state.modes['qüestions']) generateQuiz(true);
      else { paintSeedBar('gen'); syncGenHash(); }
      return;
    }
    if (pending) generateExercise(true, pending);
    else if (!state.exercise || state.exercise.topicKey !== state.topic) generateExercise(true);
    else { renderExercise(state.exercise); paintSeedBar('gen'); syncGenHash(); }
  }

  function syncGenHash() {
    const b = currentBuilt('gen');
    if (b && state.view === 'generador') updateHashSilently('generador', b.topic + '/' + b.code);
  }

  function selectTopic(topic) {
    if (!TOPICS.includes(topic)) return;
    if (state.topic !== topic) {
      state.topic = topic;
      state.exercise = null;
      state.quiz = null;
      state.solutionVisible = false;
      state.quizRevealed = false;
    }
    renderGenerator();
  }

  function selectMode(mode) {
    if (state.modes[state.topic] === mode) return;
    state.modes[state.topic] = mode;
    paintModes();
    if (state.topic === 'qüestions') generateQuiz(true);
    else generateExercise(true);
  }

  // Tota la generació passa per Seeds: amb codi → l'exercici exacte d'aquell codi;
  // sense codi → seed nova a l'atzar (i per tant un codi nou que el reprodueix).
  function buildFromSeed(kind, mode, code) {
    return safeRun(() => code ? global.Seeds.build(code) : global.Seeds.create(kind, mode), null);
  }

  function generateExercise(countIt, code) {
    if (state.topic === 'qüestions') { generateQuiz(countIt, code); return; }
    const built = buildFromSeed(global.Seeds.kindOfTopic(state.topic), state.modes[state.topic], code);
    if (!built) { seedMessage('gen', 'No s\'ha pogut generar aquest exercici.', 'bad'); return; }
    const ex = built.result;
    ex.topicKey = state.topic;
    state.exercise = ex;
    state.seeds.gen = built;
    state.solutionVisible = false;
    renderExercise(ex);
    afterSeedBuilt('gen', built, !!code);
    if (countIt) bumpCount(1);
  }

  function renderExercise(ex) {
    const badge = $('exercise-badge');
    const title = $('exercise-title');
    const statement = $('exercise-statement');
    const solution = $('exercise-solution');
    if (badge) badge.textContent = BADGES[ex.topicKey] || 'Exercici';
    if (title) title.textContent = ex.title || '';
    const fresh = state.renderedExercise !== ex;
    state.renderedExercise = ex;
    if (statement && fresh) {
      statement.innerHTML = (ex.statementHTML || '') + global.Practice.render(global.ExamGen.spec(ex, { title: 'Resol-ho tu' }));
    }
    if (solution) {
      solution.innerHTML = ex.solutionHTML || '';
      solution.hidden = !state.solutionVisible;
    }
    const toggle = $('btn-toggle-solution');
    if (toggle) toggle.textContent = state.solutionVisible ? 'Amaga la solució' : 'Mostra tota la solució';
  }

  function toggleSolution() {
    state.solutionVisible = !state.solutionVisible;
    if (state.exercise) renderExercise(state.exercise);
  }

  /* ------------------------------------------------------------
     Qüestionari de teoria
     ------------------------------------------------------------ */
  function generateQuiz(countIt, code) {
    const built = buildFromSeed('Q', state.modes['qüestions'], code);
    if (!built) { seedMessage('gen', 'No s\'ha pogut generar aquest qüestionari.', 'bad'); return; }
    const mode = built.mode;
    state.modes['qüestions'] = mode;
    const set = built.result;
    state.seeds.quiz = built;
    state.quiz = set;
    state.quizFilterUsed = mode;
    state.quizRevealed = false;
    const list = $('quiz-list');
    if (list) {
      list.innerHTML = set.map((q, i) =>
        '<div class="quiz-item">' +
          '<div class="q-head">' +
            '<span class="q-letter">' + String.fromCharCode(97 + i) + ')</span>' +
            '<span class="q-text">' + q.statementHTML + '</span>' +
            '<span class="muted" style="font-size:.68rem;letter-spacing:.04em;text-transform:uppercase">' + q.topic + '</span>' +
          '</div>' +
          '<div class="tf-actions" data-answer="' + q.isTrue + '">' +
            '<button type="button" class="btn tiny tf" data-val="true">Certa</button>' +
            '<button type="button" class="btn tiny tf" data-val="false">Falsa</button>' +
          '</div>' +
          '<div class="theory-feedback" hidden></div>' +
          '<div class="theory-explanation" hidden>' + q.explanationHTML + '</div>' +
        '</div>'
      ).join('');
    }
    const reveal = $('btn-reveal-quiz');
    if (reveal) reveal.textContent = 'Mostra solucions';
    afterSeedBuilt('gen', built, !!code);
    if (countIt) bumpCount(1);
  }

  function revealQuiz(force) {
    state.quizRevealed = typeof force === 'boolean' ? force : !state.quizRevealed;
    const list = $('quiz-list');
    if (!list) return;
    $$('.quiz-item', list).forEach(item => {
      const explanation = item.querySelector('.theory-explanation');
      if (explanation) explanation.hidden = !state.quizRevealed;
      const actions = item.querySelector('.tf-actions');
      const old = item.querySelector('.correct-answer');
      if (old) old.classList.remove('correct-answer');
      const feedback = item.querySelector('.theory-feedback');
      if (state.quizRevealed && actions) {
        const correctVal = actions.dataset.answer === 'true';
        const correctBtn = actions.querySelector('[data-val="' + correctVal + '"]');
        if (correctBtn) correctBtn.classList.add('correct-answer');
        if (feedback && !feedback.textContent) {
          feedback.hidden = false;
          feedback.className = 'theory-feedback';
          feedback.textContent = 'Resposta correcta: ' + (correctVal ? 'CERTA' : 'FALSA') + '.';
        }
      } else if (feedback && feedback.textContent.indexOf('Resposta correcta:') === 0) {
        feedback.hidden = true;
        feedback.textContent = '';
        feedback.className = 'theory-feedback';
      }
    });
    const btn = $('btn-reveal-quiz');
    if (btn) btn.textContent = state.quizRevealed ? 'Amaga solucions' : 'Mostra solucions';
  }

  function answerQuiz(e) {
    const btn = e.target.closest('#quiz-list .tf');
    if (!btn) return;
    const actions = btn.closest('.tf-actions');
    const item = btn.closest('.quiz-item');
    if (!actions || !item) return;
    const selected = btn.dataset.val === 'true';
    const correct = actions.dataset.answer === 'true';
    $$('.tf', actions).forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    const feedback = item.querySelector('.theory-feedback');
    if (feedback) {
      feedback.hidden = false;
      feedback.className = 'theory-feedback ' + (selected === correct ? 'good' : 'bad');
      feedback.textContent = selected === correct ? 'Correcte.' : 'Incorrecte. Revisa l\'explicació.';
    }
    const explanation = item.querySelector('.theory-explanation');
    if (explanation) explanation.hidden = false;
  }

  /* ------------------------------------------------------------
     Seeds: barra de codi, copiar, desar i carregar exercicis
     ------------------------------------------------------------ */
  function currentBuilt(scope) {
    if (scope === 'exam') return state.seeds.exam;
    return state.topic === 'qüestions' ? state.seeds.quiz : state.seeds.gen;
  }

  function builtTitle(built) {
    if (!built) return '';
    if (built.kind === 'P') return 'Parcial complet (3 + 3 + 3 + 1)';
    if (built.kind === 'Q') {
      const m = (MODES['qüestions'].find(x => x[0] === built.mode) || [, ''])[1];
      return '4 afirmacions cert/fals · ' + m;
    }
    return built.result.title || '';
  }

  function seedMessage(scope, msg, kind) {
    const box = $(scope + '-seed-msg');
    if (!box) return;
    box.hidden = !msg;
    box.className = 'seed-msg' + (kind ? ' ' + kind : '');
    box.textContent = msg || '';
  }

  function paintSeedBar(scope) {
    const built = currentBuilt(scope);
    const codeEl = $(scope + '-seed-code');
    if (codeEl) codeEl.textContent = built ? built.code : '—';
    const saveBtn = document.querySelector('[data-seed-action="save"][data-scope="' + scope + '"]');
    if (saveBtn) {
      const saved = !!built && global.Seeds.isSaved(built.code);
      saveBtn.textContent = saved ? '★ Desat' : '☆ Desa';
      saveBtn.classList.toggle('active', saved);
      saveBtn.title = saved ? 'Treu-lo dels exercicis desats' : 'Desa aquest exercici per tornar-hi';
    }
  }

  // Després de generar: pinta el codi, el posa a l'URL i, si l'exercici
  // venia d'un codi desat, comprova que surt idèntic (empremta).
  function afterSeedBuilt(scope, built, loaded) {
    paintSeedBar(scope);
    if (scope === 'exam') {
      if (state.view === 'examen') updateHashSilently('examen', built.code);
    } else if (state.view === 'generador') {
      updateHashSilently('generador', built.topic + '/' + built.code);
    }
    if (!loaded) { seedMessage(scope, ''); return; }
    const entry = global.Seeds.savedEntry(built.code);
    if (entry && entry.fpv !== global.Seeds.FP_VERSION) {
      global.Seeds.refreshFingerprint(built.code, built.fingerprint);
      seedMessage(scope, 'Exercici carregat: ' + built.code + ' (desat ✓).', 'good');
    } else if (entry && entry.fp && entry.fp !== built.fingerprint) {
      seedMessage(scope, '⚠ Aquest codi es va desar amb una versió anterior del generador i ara no dona exactament el mateix exercici.', 'bad');
    } else {
      seedMessage(scope, 'Exercici carregat: ' + built.code + (entry ? ' (desat, idèntic a l\'original ✓)' : '') + '.', 'good');
    }
  }

  function copyText(text) {
    if (global.navigator && global.navigator.clipboard && global.isSecureContext !== false) {
      return global.navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  function linkFor(built) {
    const base = global.location.href.split('#')[0];
    return built.kind === 'P' ? base + routeHash('examen', built.code) : base + routeHash('generador', built.topic + '/' + built.code);
  }

  function seedAction(action, scope) {
    const built = currentBuilt(scope);
    if (!built) return;
    if (action === 'copy' || action === 'link') {
      const text = action === 'copy' ? built.code : linkFor(built);
      copyText(text).then(ok => seedMessage(scope, ok
        ? (action === 'copy' ? 'Codi copiat: ' + built.code : 'Enllaç copiat.')
        : 'No s\'ha pogut copiar automàticament. Codi: ' + text, ok ? 'good' : ''));
      return;
    }
    if (action === 'save') {
      if (global.Seeds.isSaved(built.code)) {
        global.Seeds.remove(built.code);
        seedMessage(scope, 'Tret dels desats.');
      } else if (global.Seeds.save(built, builtTitle(built))) {
        seedMessage(scope, 'Desat: ' + built.code + '. El trobaràs a «Exercicis desats».', 'good');
      } else {
        seedMessage(scope, 'No s\'ha pogut desar (el navegador no permet guardar dades). Apunta\'t el codi: ' + built.code, 'bad');
      }
      paintSeedBar(scope);
      renderSavedLists();
    }
  }

  // Obre un codi (o un enllaç) des de qualsevol lloc.
  function openCode(input, scope) {
    const r = global.Seeds.parse(input);
    if (!r.ok) { seedMessage(scope, r.msg, 'bad'); return false; }
    if (r.kind === 'P') {
      state.pendingExamCode = r.code;
      if (state.view === 'examen') ensureExam();
      else navigate('examen');
      return true;
    }
    if (state.topic !== r.topic) {
      state.topic = r.topic;
      state.exercise = null;
      state.quiz = null;
      state.solutionVisible = false;
      state.quizRevealed = false;
    }
    state.pendingGenCode = r.code;
    if (state.view === 'generador') renderGenerator();
    else navigate('generador', { topic: r.topic });
    return true;
  }

  function fmtDate(iso) {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString('ca-ES', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' });
  }

  function renderSavedLists() {
    const list = global.Seeds.readSaved();
    $$('.seed-saved').forEach(box => {
      const sum = box.querySelector('.seed-saved-count');
      if (sum) sum.textContent = String(list.length);
      const ul = box.querySelector('.seed-saved-list');
      if (!ul) return;
      ul.innerHTML = list.length
        ? list.map(e => {
            const k = global.Seeds.KINDS[e.kind] || { label: '' };
            return `<li>
              <code class="seed-inline">${esc(e.code)}</code>
              <span class="seed-saved-title"><strong>${esc(k.label)}</strong>${e.title ? ' · ' + esc(e.title) : ''}</span>
              <span class="muted seed-saved-date">${esc(fmtDate(e.savedAt))}</span>
              <span class="seed-saved-actions">
                <button type="button" class="btn tiny primary" data-seed-open="${esc(e.code)}">Obre</button>
                <button type="button" class="btn tiny ghost" data-seed-del="${esc(e.code)}" title="Esborra'l de la llista">✕</button>
              </span>
            </li>`;
          }).join('')
        : '<li class="muted">Encara no has desat cap exercici. Prem «☆ Desa» en un exercici per guardar-ne el codi.</li>';
    });
  }

  function handleSeedClick(e) {
    const act = e.target.closest('[data-seed-action]');
    if (act) { seedAction(act.dataset.seedAction, act.dataset.scope); return; }
    const open = e.target.closest('[data-seed-open]');
    if (open) {
      const scope = open.closest('#view-examen') ? 'exam' : 'gen';
      openCode(open.dataset.seedOpen, scope);
      return;
    }
    const del = e.target.closest('[data-seed-del]');
    if (del) {
      global.Seeds.remove(del.dataset.seedDel);
      renderSavedLists();
      paintSeedBar('gen');
      paintSeedBar('exam');
    }
  }

  function handleSeedSubmit(e) {
    const form = e.target.closest('.seed-load');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input');
    if (input && openCode(input.value, form.dataset.scope)) input.value = '';
  }

  /* ------------------------------------------------------------
     Examen complet
     ------------------------------------------------------------ */
  function ensureExam() {
    const pending = state.pendingExamCode;
    state.pendingExamCode = null;
    if (pending) newExam(true, pending);
    else if (!state.exam) newExam(false);
    else {
      if (state.examPainted !== state.exam) paintExam();
      paintSeedBar('exam');
      updateHashSilently('examen', state.seeds.exam.code);
    }
  }

  function newExam(countIt, code) {
    const built = buildFromSeed('P', null, code);
    if (!built) { seedMessage('exam', 'No s\'ha pogut generar aquest parcial.', 'bad'); return; }
    const exam = built.result;
    state.seeds.exam = built;
    state.exam = exam;
    state.examSolutions = false;
    state.examDelivered = false;
    paintExam();
    resetTimer();
    afterSeedBuilt('exam', built, !!code);
    if (countIt) bumpCount(4);
  }

  function paintExam() {
    const paper = $('exam-paper');
    const solutions = $('exam-solutions');
    const btn = $('btn-show-exam-solutions');
    if (!state.exam) return;
    if (paper) {
      paper.innerHTML = state.exam.statementHTML;
      const sub = paper.querySelector('.exam-sub');
      if (sub && state.seeds.exam) sub.innerHTML += ' · Seed: <code class="seed-inline">' + state.seeds.exam.code + '</code>';
      state.exam.blocks.forEach(b => {
        const el = paper.querySelector('.practice-slot[data-slot="' + b.key + '"]');
        if (el) el.innerHTML = global.Practice.render(global.ExamGen.spec(b.ex, { exam: true, title: 'Les teves respostes' }));
      });
    }
    state.examPainted = state.exam;
    paintGrade();
    if (solutions) {
      solutions.innerHTML = state.exam.solutionHTML;
      solutions.hidden = !state.examSolutions;
    }
    if (btn) btn.textContent = state.examSolutions ? 'Amaga solucions' : 'Mostra solucions';
    syncExamTheoryReveal();
  }

  function setExamSolutions(show) {
    state.examSolutions = show;
    const solutions = $('exam-solutions');
    if (solutions) solutions.hidden = !show;
    const btn = $('btn-show-exam-solutions');
    if (btn) btn.textContent = show ? 'Amaga solucions' : 'Mostra solucions';
    syncExamTheoryReveal();
  }

  function syncExamTheoryReveal() {
    const paper = $('exam-paper');
    if (!paper) return;
    const reveal = state.examSolutions || state.examDelivered;
    $$('.exam-theory-item', paper).forEach(item => {
      const explanation = item.querySelector('.theory-explanation');
      if (explanation) explanation.hidden = !reveal;
      const actions = item.querySelector('.tf-actions');
      if (actions) {
        const old = actions.querySelector('.correct-answer');
        if (old) old.classList.remove('correct-answer');
        if (reveal) {
          const correctBtn = actions.querySelector('[data-val="' + (actions.dataset.answer === 'true') + '"]');
          if (correctBtn) correctBtn.classList.add('correct-answer');
        }
      }
      updateExamFeedback(item);
    });
  }

  function updateExamFeedback(item) {
    const actions = item.querySelector('.tf-actions');
    const feedback = item.querySelector('.theory-feedback');
    if (!actions || !feedback) return;
    const selected = actions.querySelector('.tf.selected');
    if (!(state.examSolutions || state.examDelivered) || !selected) {
      feedback.hidden = true;
      feedback.textContent = '';
      feedback.className = 'theory-feedback';
      return;
    }
    const ok = (selected.dataset.val === 'true') === (actions.dataset.answer === 'true');
    feedback.hidden = false;
    feedback.className = 'theory-feedback ' + (ok ? 'good' : 'bad');
    feedback.textContent = ok ? 'Correcte.' : 'Incorrecte.';
  }

  // Nota: 3 + 3 + 3 punts repartits per apartats i 1/3 de punt per afirmació.
  function examGrade() {
    const paper = $('exam-paper');
    const blocks = $$('.practice', paper).map(root => global.Practice.score(root));
    const items = $$('.exam-theory-item', paper);
    const theoryOk = items.filter(item => {
      const actions = item.querySelector('.tf-actions');
      const sel = actions && actions.querySelector('.tf.selected');
      return sel && (sel.dataset.val === 'true') === (actions.dataset.answer === 'true');
    }).length;
    const exPts = blocks.map(b => b.total ? 3 * b.correct / b.total : 0);
    const theoryPts = items.length ? theoryOk / items.length : 0;
    const total = exPts.reduce((a, b) => a + b, 0) + theoryPts;
    return { blocks, exPts, theoryOk, theoryTotal: items.length, theoryPts, total };
  }

  function paintGrade() {
    const box = $('exam-grade');
    if (!box) return;
    box.hidden = !state.examDelivered;
    const btn = $('btn-deliver-exam');
    if (btn) btn.disabled = state.examDelivered;
    if (!state.examDelivered) return;
    const g = examGrade();
    const fmt = x => (Math.round(x * 100) / 100).toLocaleString('ca-ES');
    const names = ['Subespai', 'Aplicació lineal', 'Diagonalització'];
    box.innerHTML = `
      <div class="grade-main"><span>Nota</span><strong>${fmt(g.total)}</strong><span>/ 10</span></div>
      <ul class="grade-list">
        ${g.blocks.map((b, i) => `<li>Exercici ${i + 1} (${names[i]}): ${b.correct}/${b.total} apartats → <strong>${fmt(g.exPts[i])}</strong> / 3</li>`).join('')}
        <li>Teoria: ${g.theoryOk}/${g.theoryTotal} → <strong>${fmt(g.theoryPts)}</strong> / 1</li>
      </ul>
      <p class="muted">Correcció automàtica de les respostes finals. A l'examen real també compten la justificació i els passos, i a teoria sense justificació no hi ha punts. Ara pots obrir la solució de cada apartat.</p>`;
  }

  function deliverExam() {
    if (!state.exam || state.examDelivered) return;
    pauseTimer();
    state.examDelivered = true;
    $$('#exam-paper .practice').forEach(root => global.Practice.checkAll(root));
    syncExamTheoryReveal();
    paintGrade();
    const box = $('exam-grade');
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function answerExamTheory(e) {
    const btn = e.target.closest('#exam-paper .tf');
    if (!btn) return;
    const actions = btn.closest('.tf-actions');
    const item = btn.closest('.exam-theory-item');
    if (!actions || !item) return;
    $$('.tf', actions).forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    updateExamFeedback(item);
    if (state.examDelivered) paintGrade();
  }

  /* ------------------------------------------------------------
     Exercicis guiats
     ------------------------------------------------------------ */
  function solToggle(cls, i, label) {
    return `<div class="past-tools"><button type="button" class="btn small ghost ${cls}" data-ex="${i}">${label || 'Mostra la solució'}</button></div>`;
  }

  function renderDossier() {
    const topic = state.dossierTopic;
    $$('#dossier-topics .mode-chip').forEach(chip => chip.classList.toggle('active', chip.dataset.dossier === topic));
    if (state.dossierRendered === topic) return;
    state.dossierRendered = topic;
    const paper = $('dossier-paper');
    if (!paper) return;
    const list = (global.Dossier && global.Dossier[topic]) || [];
    paper.innerHTML = list.map((ex, i) => {
      const note = ex.note ? `<div class="tip">${ex.note}</div>` : '';
      let body;
      if (ex.built) {
        body = ex.built.statementHTML +
          global.Practice.render(global.ExamGen.spec(ex.built, { title: 'Resol-ho tu' })) +
          solToggle('dossier-sol-toggle', i, 'Mostra tota la solució') +
          `<div class="past-solution" data-ex="${i}" hidden>${ex.built.solutionHTML}</div>`;
      } else if (ex.practice) {
        body = ex.statementHTML + global.Practice.render(ex.practice);
      } else {
        body = ex.statementHTML + solToggle('dossier-sol-toggle', i) +
          `<div class="past-solution" data-ex="${i}" hidden>${ex.solutionHTML}</div>`;
      }
      return `<section class="exam-exercise">
        <h2>${ex.num} · ${ex.title}</h2>
        ${body}${note}
      </section>`;
    }).join('');
  }

  function selectDossierTopic(topic) {
    if (!DOSSIER_TOPICS.includes(topic)) return;
    state.dossierTopic = topic;
    renderDossier();
    updateHashSilently('dossier', topic);
  }

  function handleDossierClick(e) {
    const toggle = e.target.closest('.dossier-sol-toggle');
    if (!toggle) return;
    const box = document.querySelector('#dossier-paper .past-solution[data-ex="' + toggle.dataset.ex + '"]');
    if (!box) return;
    box.hidden = !box.hidden;
    toggle.textContent = box.hidden ? 'Mostra la solució' : 'Amaga la solució';
  }

  /* ------------------------------------------------------------
     Exàmens reals
     ------------------------------------------------------------ */
  function pastExam() {
    const list = global.PastExams.list;
    return list.find(e => e.id === state.past) || list[0];
  }

  function renderPast() {
    const exam = pastExam();
    state.past = exam.id;
    if (state.pastRendered === exam.id) return;
    state.pastRendered = exam.id;
    const years = $('past-years');
    if (years) {
      years.innerHTML = '<span class="toolbar-label">Curs:</span>' + global.PastExams.list.map(e =>
        '<button type="button" class="mode-chip' + (e.id === exam.id ? ' active' : '') + '" data-past="' + e.id + '"' + (e.teacher ? ' title="Penjat pel professor"' : '') + '>' + e.course + (e.teacher ? ' ★' : '') + '</button>'
      ).join('') + '<span class="mode-legend">★ = penjat pel professor</span>';
    }
    const paper = $('past-paper');
    if (!paper) return;
    const exercises = exam.exercises.map((ex, i) => `
      <section class="exam-exercise">
        <h2>${i + 1}.– <span class="pts">(${ex.pts} punts)</span> ${ex.title}</h2>
        ${ex.statementHTML}
        ${global.Practice.render(global.ExamGen.spec(ex, { title: 'Resol-ho tu' }))}
        ${solToggle('past-sol-toggle', i, 'Mostra tota la solució')}
        <div class="past-solution" data-ex="${i}" hidden>${ex.solutionHTML}</div>
      </section>`).join('');
    const theory = exam.theory.map((q, i) => q.open ? `
      <div class="exam-theory-item open-q">
        <div class="exam-theory-head"><span class="q-letter">(${String.fromCharCode(97 + i)})</span> <span>${q.statementHTML}</span></div>
        <div class="tf-actions"><button type="button" class="btn tiny open-reveal">Mostra la resposta</button></div>
        <div class="theory-explanation" hidden>${q.explanationHTML}</div>
      </div>` : `
      <div class="exam-theory-item">
        <div class="exam-theory-head"><span class="q-letter">(${String.fromCharCode(97 + i)})</span> <span>${q.statementHTML}</span></div>
        <div class="tf-actions" data-answer="${q.isTrue}">
          <button type="button" class="btn tiny tf" data-val="true">Certa</button>
          <button type="button" class="btn tiny tf" data-val="false">Falsa</button>
        </div>
        <div class="theory-feedback" hidden></div>
        <div class="theory-explanation" hidden>${q.explanationHTML}</div>
      </div>`).join('');
    paper.innerHTML = `
      <div class="exam-paper-head">
        <div class="exam-meta">
          <div><strong>Àlgebra</strong> · Grau en Enginyeria Informàtica</div>
          <div class="muted">Segon parcial</div>
        </div>
        <div class="exam-meta right">
          <div>Curs ${exam.course}</div>
          <div class="muted">${exam.date}</div>
        </div>
      </div>
      <div class="exam-title">SEGON PARCIAL</div>
      ${exam.teacher ? '<p class="past-note teacher-note">★ Aquest parcial l\'ha penjat el professor. Els models d\'aquests exercicis tenen més pes al generador i al simulador.</p>' : ''}
      ${exam.note ? '<p class="past-note">' + exam.note + '</p>' : ''}
      ${exercises}
      <section class="exam-exercise">
        <h2>${exam.exercises.length + 1}.– ${exam.theoryTitle || 'Teoria'}</h2>
        <p class="muted">${exam.theory.some(q => q.open) ? 'Responeu cada pregunta i justifiqueu-la. Escriu-ho tu primer i després obre la resposta.' : 'Per a cadascuna de les afirmacions següents, determineu si és certa o falsa. Justifiqueu la vostra decisió en cada cas amb un breu argument o bé amb un contraexemple. Tria la teva resposta per veure la solució.'}</p>
        ${theory}
      </section>`;
  }

  function selectPast(id) {
    state.past = id;
    renderPast();
    updateHashSilently('anteriors', id);
  }

  function handlePastClick(e) {
    const toggle = e.target.closest('.past-sol-toggle');
    if (toggle) {
      const box = document.querySelector('#past-paper .past-solution[data-ex="' + toggle.dataset.ex + '"]');
      if (!box) return;
      box.hidden = !box.hidden;
      toggle.textContent = box.hidden ? 'Mostra tota la solució' : 'Amaga la solució';
      return;
    }
    const rev = e.target.closest('.open-reveal');
    if (rev) {
      const box = rev.closest('.exam-theory-item').querySelector('.theory-explanation');
      box.hidden = !box.hidden;
      rev.textContent = box.hidden ? 'Mostra la resposta' : 'Amaga la resposta';
      return;
    }
    const btn = e.target.closest('.tf');
    if (!btn) return;
    const actions = btn.closest('.tf-actions');
    const item = btn.closest('.exam-theory-item');
    const correct = actions.dataset.answer === 'true';
    const selected = btn.dataset.val === 'true';
    $$('.tf', actions).forEach(b => b.classList.remove('selected', 'correct-answer'));
    btn.classList.add('selected');
    actions.querySelector('[data-val="' + correct + '"]').classList.add('correct-answer');
    const feedback = item.querySelector('.theory-feedback');
    feedback.hidden = false;
    feedback.className = 'theory-feedback ' + (selected === correct ? 'good' : 'bad');
    feedback.textContent = selected === correct ? 'Correcte.' : 'Incorrecte. Llegeix la justificació.';
    item.querySelector('.theory-explanation').hidden = false;
  }

  /* ------------------------------------------------------------
     Temporitzador
     ------------------------------------------------------------ */
  function formatTimer(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function paintTimer() {
    const value = $('timer-value');
    if (value) value.textContent = formatTimer(state.timer.seconds);
    const toggle = $('timer-toggle');
    if (toggle) {
      toggle.textContent = state.timer.running ? '❚❚' : (state.timer.seconds <= 0 ? '↺' : '▶');
      toggle.setAttribute('aria-label', state.timer.running ? 'Pausar temporitzador' : 'Iniciar temporitzador');
    }
    const timer = $('exam-timer');
    if (timer) timer.title = state.timer.seconds <= 0 ? 'Temps esgotat' : 'Temporitzador de l\'examen';
  }

  function tickTimer() {
    if (!state.timer.running) return;
    state.timer.seconds -= 1;
    if (state.timer.seconds <= 0) {
      state.timer.seconds = 0;
      state.timer.running = false;
      if (state.timer.id) { clearInterval(state.timer.id); state.timer.id = null; }
    }
    paintTimer();
  }

  function startTimer() {
    if (state.timer.running) return;
    if (state.timer.seconds <= 0) state.timer.seconds = EXAM_SECONDS;
    state.timer.running = true;
    if (state.timer.id) clearInterval(state.timer.id);
    state.timer.id = setInterval(tickTimer, 1000);
    paintTimer();
  }

  function pauseTimer() {
    state.timer.running = false;
    if (state.timer.id) { clearInterval(state.timer.id); state.timer.id = null; }
    paintTimer();
  }

  function resetTimer() {
    pauseTimer();
    state.timer.seconds = EXAM_SECONDS;
    paintTimer();
  }

  /* ------------------------------------------------------------
     Esdeveniments
     ------------------------------------------------------------ */
  function on(id, ev, fn) {
    const el = $(id);
    if (el) el.addEventListener(ev, fn);
  }

  function bind() {
    on('theme-toggle', 'click', toggleTheme);

    $$('.nav-link, .footer-links button').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.view));
    });

    document.addEventListener('click', e => {
      const viewLink = e.target.closest('a[data-view-link]');
      if (viewLink) {
        e.preventDefault();
        navigate(viewLink.dataset.viewLink, { theory: viewLink.dataset.theory, apunts: viewLink.dataset.apunts, topic: viewLink.dataset.topic });
        return;
      }
      const go = e.target.closest('[data-go]');
      if (go) {
        navigate(go.dataset.go, { theory: go.dataset.theory, apunts: go.dataset.apunts, topic: go.dataset.topic });
        return;
      }
      const skillBtn = e.target.closest('.skill-toggle');
      if (skillBtn) {
        const card = skillBtn.closest('.mini-card[data-skill]');
        if (card) toggleSkill(card.dataset.skill);
      }
    });

    $$('.theory-tab[data-theory]').forEach(tab => tab.addEventListener('click', () => selectTheory(tab.dataset.theory)));
    $$('.apunts-tab').forEach(tab => tab.addEventListener('click', () => selectApunts(tab.dataset.apunts)));
    $$('.gen-tab').forEach(tab => tab.addEventListener('click', () => selectTopic(tab.dataset.topic)));

    on('gen-modes', 'click', e => {
      const chip = e.target.closest('.mode-chip');
      if (chip) selectMode(chip.dataset.mode);
    });

    on('btn-new-exercise', 'click', () => {
      if (state.topic === 'qüestions') generateQuiz(true);
      else generateExercise(true);
    });
    on('btn-another', 'click', () => generateExercise(true));
    on('btn-toggle-solution', 'click', toggleSolution);
    on('btn-reveal-quiz', 'click', () => revealQuiz());
    on('btn-new-quiz', 'click', () => generateQuiz(true));
    on('quiz-list', 'click', answerQuiz);

    on('btn-new-exam', 'click', () => newExam(true));
    on('btn-show-exam-solutions', 'click', () => setExamSolutions(!state.examSolutions));
    on('btn-print-exam', 'click', () => { ensureExam(); global.print(); });
    on('exam-paper', 'click', answerExamTheory);
    on('exam-paper', 'practice:change', paintGrade);
    on('btn-deliver-exam', 'click', deliverExam);
    on('timer-toggle', 'click', () => { if (state.timer.running) pauseTimer(); else startTimer(); });
    on('timer-reset', 'click', resetTimer);

    on('dossier-topics', 'click', e => {
      const chip = e.target.closest('.mode-chip');
      if (chip) selectDossierTopic(chip.dataset.dossier);
    });
    on('dossier-paper', 'click', handleDossierClick);

    on('past-years', 'click', e => {
      const chip = e.target.closest('[data-past]');
      if (chip) selectPast(chip.dataset.past);
    });
    on('past-paper', 'click', handlePastClick);

    document.addEventListener('click', handleSeedClick);
    document.addEventListener('submit', handleSeedSubmit);

    global.addEventListener('hashchange', handleRoute);
  }

  function init() {
    generatedCount = readCount();
    paintCount();
    applyTheme(preferredTheme(), false);
    bind();
    renderSavedLists();
    paintTimer();
    handleRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
