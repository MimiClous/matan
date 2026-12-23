/* ============================================================
   МатАнализ — интерактивная подготовка к зачёту
   Маршрутизация, рендер, прогресс, билеты, задачник, MathJax
   ============================================================ */
(function () {
  "use strict";

  const STORAGE_PROGRESS = "matan.progress.v1";
  const STORAGE_SOLVED = "matan.solved.v1";
  const STORAGE_TABLES = "matan.tables.v1";
  const STORAGE_ANKI = "matan.anki.v1";
  const STORAGE_LAST = "matan.last.v1";
  const STORAGE_GAME = "matan.game.v1";

  const COURSE = window.MATAN_COURSE || [];
  const TASKS = window.MATAN_TASKS || [];
  const flat = [];

  COURSE.forEach((mod, moduleIndex) => {
    mod.lessons.forEach((lesson, lessonIndex) => {
      flat.push({ mod, moduleIndex, lesson, lessonIndex, index: flat.length });
    });
  });

  const totalLessons = flat.length;
  const theoremItems = flat.filter((x) => x.lesson.proof);
  const totalProof = theoremItems.length;

  const STUDY_TABLES = {
    derivatives: {
      headers: ["Функция", "Производная"],
      rows: [
        { id: "const", q: "C", a: "0" },
        { id: "power", q: String.raw`x^\alpha`, a: String.raw`\alpha x^{\alpha-1}` },
        { id: "exp-a", q: String.raw`a^x`, a: String.raw`a^x\ln a` },
        { id: "exp-e", q: String.raw`e^x`, a: String.raw`e^x` },
        { id: "ln", q: String.raw`\ln|x|`, a: String.raw`\dfrac1x` },
        { id: "sin", q: String.raw`\sin x`, a: String.raw`\cos x` },
        { id: "cos", q: String.raw`\cos x`, a: String.raw`-\sin x` },
        { id: "log-a", q: String.raw`\log_a x`, a: String.raw`\dfrac1{x\ln a}` },
        { id: "tg", q: String.raw`\tg x`, a: String.raw`\dfrac1{\cos^2x}` },
        { id: "ctg", q: String.raw`\ctg x`, a: String.raw`-\dfrac1{\sin^2x}` },
        { id: "arcsin", q: String.raw`\arcsin x`, a: String.raw`\dfrac1{\sqrt{1-x^2}}` },
        { id: "arccos", q: String.raw`\arccos x`, a: String.raw`-\dfrac1{\sqrt{1-x^2}}` },
        { id: "arctg", q: String.raw`\arctg x`, a: String.raw`\dfrac1{1+x^2}` },
        { id: "arcctg", q: String.raw`\operatorname{arcctg}x`, a: String.raw`-\dfrac1{1+x^2}` },
        { id: "sh", q: String.raw`\sh x`, a: String.raw`\ch x` },
        { id: "ch", q: String.raw`\ch x`, a: String.raw`\sh x` }
      ]
    },
    integrals: {
      headers: ["Интеграл", "Результат"],
      rows: [
        { id: "power", q: String.raw`\displaystyle\int x^\alpha dx`, a: String.raw`\dfrac{x^{\alpha+1}}{\alpha+1}+C,\ \alpha\ne-1` },
        { id: "inv-x", q: String.raw`\displaystyle\int\frac{dx}{x}`, a: String.raw`\ln|x|+C` },
        { id: "exp-e", q: String.raw`\displaystyle\int e^xdx`, a: String.raw`e^x+C` },
        { id: "exp-a", q: String.raw`\displaystyle\int a^xdx`, a: String.raw`\dfrac{a^x}{\ln a}+C` },
        { id: "sin", q: String.raw`\displaystyle\int\sin x\,dx`, a: String.raw`-\cos x+C` },
        { id: "cos", q: String.raw`\displaystyle\int\cos x\,dx`, a: String.raw`\sin x+C` },
        { id: "sec2", q: String.raw`\displaystyle\int\frac{dx}{\cos^2x}`, a: String.raw`\tg x+C` },
        { id: "csc2", q: String.raw`\displaystyle\int\frac{dx}{\sin^2x}`, a: String.raw`-\ctg x+C` },
        { id: "arctg", q: String.raw`\displaystyle\int\frac{dx}{a^2+x^2}`, a: String.raw`\dfrac1a\arctg\dfrac xa+C` },
        { id: "arcsin", q: String.raw`\displaystyle\int\frac{dx}{\sqrt{a^2-x^2}}`, a: String.raw`\arcsin\dfrac xa+C` },
        { id: "diff-sq", q: String.raw`\displaystyle\int\frac{dx}{x^2-a^2}`, a: String.raw`\dfrac1{2a}\ln\left|\dfrac{x-a}{x+a}\right|+C` },
        { id: "root-sq", q: String.raw`\displaystyle\int\frac{dx}{\sqrt{x^2\pm a^2}}`, a: String.raw`\ln\left|x+\sqrt{x^2\pm a^2}\right|+C` }
      ]
    },
    taylor: {
      headers: ["Функция", "Разложение"],
      rows: [
        { id: "exp", q: String.raw`e^x`, a: String.raw`1+x+\frac{x^2}{2!}+\dots+\frac{x^n}{n!}+o(x^n)` },
        { id: "sin", q: String.raw`\sin x`, a: String.raw`x-\frac{x^3}{3!}+\frac{x^5}{5!}-\dots+(-1)^n\frac{x^{2n+1}}{(2n+1)!}+o(x^{2n+2})` },
        { id: "cos", q: String.raw`\cos x`, a: String.raw`1-\frac{x^2}{2!}+\frac{x^4}{4!}-\dots+(-1)^n\frac{x^{2n}}{(2n)!}+o(x^{2n+1})` },
        { id: "ln", q: String.raw`\ln(1+x)`, a: String.raw`x-\frac{x^2}{2}+\frac{x^3}{3}-\dots+(-1)^{n-1}\frac{x^n}{n}+o(x^n)` },
        { id: "binomial", q: String.raw`(1+x)^\alpha`, a: String.raw`1+\alpha x+\frac{\alpha(\alpha-1)}{2!}x^2+\dots+\frac{\alpha(\alpha-1)\cdots(\alpha-n+1)}{n!}x^n+o(x^n)` },
        { id: "geom-minus", q: String.raw`\frac{1}{1-x}`, a: String.raw`1+x+x^2+\dots+x^n+o(x^n)` },
        { id: "geom-plus", q: String.raw`\frac{1}{1+x}`, a: String.raw`1-x+x^2-\dots+(-1)^nx^n+o(x^n)` },
        { id: "sqrt", q: String.raw`\sqrt{1+x}`, a: String.raw`1+\frac{x}{2}-\frac{x^2}{8}+\frac{x^3}{16}+o(x^3)` }
      ]
    }
  };

  function loadSet(key) {
    try {
      const raw = safeGet(key);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) {
      return new Set();
    }
  }
  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  let completed = loadSet(STORAGE_PROGRESS);
  let solvedTasks = loadSet(STORAGE_SOLVED);
  let knownTableRows = loadSet(STORAGE_TABLES);
  let ankiState = loadAnkiState();
  let gameRecord = loadGameRecord();
  let storageWarned = false;
  const openModules = new Set();
  let currentLessonId = null;
  let currentTicketIndex = null;

  const main = document.getElementById("main");
  const nav = document.getElementById("courseNav");
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("backdrop");
  const searchInput = document.getElementById("searchInput");
  const resetBtn = document.getElementById("resetBtn");
  const menuBtn = document.getElementById("menuBtn");
  const topProgress = document.getElementById("topProgress");
  const sideProgressText = document.getElementById("sideProgressText");
  const sideProgressBar = document.getElementById("sideProgressBar");
  const ticketsLink = document.getElementById("ticketsLink");
  const tasksLink = document.getElementById("tasksLink");
  const tasksLinkMeta = document.getElementById("tasksLinkMeta");
  const cheatsheetLink = document.getElementById("cheatsheetLink");
  const gameLink = document.getElementById("gameLink");

  function toast(text) {
    const old = document.querySelector(".toast");
    if (old) old.remove();
    const el = document.createElement("div");
    el.className = "toast show";
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.classList.remove("show"), 2200);
    setTimeout(() => el.remove(), 2600);
  }

  function warnStorage() {
    if (storageWarned) return;
    storageWarned = true;
    toast("Браузер блокирует локальное хранилище — прогресс не сохранится");
  }

  function saveProgress() {
    if (!safeSet(STORAGE_PROGRESS, JSON.stringify(Array.from(completed)))) warnStorage();
  }
  function saveSolved() {
    if (!safeSet(STORAGE_SOLVED, JSON.stringify(Array.from(solvedTasks)))) warnStorage();
  }
  function saveTableProgress() {
    if (!safeSet(STORAGE_TABLES, JSON.stringify(Array.from(knownTableRows)))) warnStorage();
  }
  function loadAnkiState() {
    const out = {};
    try {
      const raw = safeGet(STORAGE_ANKI);
      const saved = raw ? JSON.parse(raw) : null;
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return out;
      Object.keys(saved).forEach((key) => {
        const c = saved[key];
        if (!c || typeof c !== "object") return;
        const state = ["new", "learn", "review", "relearn"].indexOf(c.state) !== -1 ? c.state : "new";
        out[key] = {
          state: state,
          step: Math.max(0, Math.min(1, Math.floor(Number(c.step) || 0))),
          due: Number(c.due) || 0,
          interval: Math.max(0, Number(c.interval) || 0),
          ease: Math.max(1.3, Math.min(3, Number(c.ease) || 2.5)),
          reps: Math.max(0, Math.floor(Number(c.reps) || 0)),
          lapses: Math.max(0, Math.floor(Number(c.lapses) || 0))
        };
      });
    } catch (e) { /* ignore */ }
    return out;
  }
  function saveAnkiState() {
    if (!safeSet(STORAGE_ANKI, JSON.stringify(ankiState))) warnStorage();
  }

  /* ---------- MathJax ---------- */

  function typesetMath(target) {
    const el = target || main;
    if (window.MathJax && window.MathJax.typesetPromise) {
      const ready = window.MathJax.startup && window.MathJax.startup.promise
        ? window.MathJax.startup.promise
        : Promise.resolve();
      ready.then(() => window.MathJax.typesetPromise([el])).catch(() => {});
    } else {
      setTimeout(() => typesetMath(el), 120);
    }
  }

  /* ---------- progress ---------- */

  function moduleStats(mod) {
    const done = mod.lessons.filter((l) => completed.has(l.id)).length;
    return { done, total: mod.lessons.length };
  }

  function updateTasksLinkMeta() {
    if (!tasksLinkMeta) return;
    const solved = TASKS.filter((t) => solvedTasks.has(t.id)).length;
    tasksLinkMeta.textContent = solved > 0
      ? "решено " + solved + " из " + TASKS.length
      : "задачи с проверкой";
  }

  function updateProgressUI() {
    const done = flat.filter((x) => completed.has(x.lesson.id)).length;
    const pct = totalLessons ? Math.round((done / totalLessons) * 100) : 0;
    if (topProgress) topProgress.textContent = pct + "%";
    if (sideProgressText) sideProgressText.textContent = done + " / " + totalLessons;
    if (sideProgressBar) sideProgressBar.style.width = pct + "%";
    const sideGameBest = document.getElementById("sideGameBest");
    if (sideGameBest) sideGameBest.textContent = gameRecord.best > 0 ? "рекорд " + gameRecord.best : "рекорд —";

    document.querySelectorAll(".nav-lesson").forEach((el) => {
      el.classList.toggle("done", completed.has(el.dataset.lessonId));
    });
    document.querySelectorAll(".nav-module").forEach((el) => {
      const mod = COURSE.find((m) => m.id === el.dataset.moduleId);
      if (!mod) return;
      const stats = moduleStats(mod);
      el.classList.toggle("done", stats.done === stats.total);
    });
    updateTasksLinkMeta();
  }

  function markComplete(lessonId) {
    if (!lessonId || completed.has(lessonId)) return false;
    completed.add(lessonId);
    saveProgress();
    updateProgressUI();
    if (currentLessonId === lessonId) refreshCompleteButton();
    return true;
  }

  function toggleComplete(lessonId) {
    const id = lessonId || currentLessonId;
    if (!id) return;
    if (completed.has(id)) {
      completed.delete(id);
      toast("Отметка снята");
    } else {
      completed.add(id);
      toast("Вопрос отмечен выученным");
    }
    saveProgress();
    updateProgressUI();
    refreshCompleteButton();
    if (location.hash === "#/tickets") paintTicketPanel();
  }

  function refreshCompleteButton() {
    const btn = main.querySelector("[data-complete]");
    if (!btn || !currentLessonId) return;
    const isDone = completed.has(currentLessonId);
    btn.classList.toggle("done", isDone);
    btn.textContent = isDone ? "Вопрос выучен" : "Отметить выученным";
    btn.setAttribute("aria-pressed", isDone ? "true" : "false");
    const badge = main.querySelector("[data-done-badge]");
    if (badge) badge.hidden = !isDone;
  }

  /* ---------- sidebar ---------- */

  function buildSidebar() {
    nav.innerHTML = "";
    COURSE.forEach((mod, moduleIndex) => {
      const wrap = document.createElement("div");
      wrap.className = "nav-module";
      wrap.dataset.moduleId = mod.id;

      const head = document.createElement("button");
      head.type = "button";
      head.className = "nav-module-head";
      head.setAttribute("aria-expanded", "false");

      const num = document.createElement("span");
      num.className = "nav-num";
      num.textContent = String(moduleIndex + 1).padStart(2, "0");

      const title = document.createElement("span");
      title.className = "nav-module-title";
      title.textContent = mod.title;

      const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      chevron.setAttribute("class", "nav-chevron");
      chevron.setAttribute("viewBox", "0 0 24 24");
      chevron.setAttribute("width", "14");
      chevron.setAttribute("height", "14");
      chevron.setAttribute("fill", "none");
      chevron.setAttribute("stroke", "currentColor");
      chevron.setAttribute("stroke-width", "2");
      chevron.setAttribute("stroke-linecap", "round");
      chevron.setAttribute("stroke-linejoin", "round");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "m9 18 6-6-6-6");
      chevron.appendChild(path);

      head.append(num, title, chevron);

      const lessons = document.createElement("div");
      lessons.className = "nav-lessons";

      mod.lessons.forEach((lesson) => {
        const link = document.createElement("a");
        link.className = "nav-lesson";
        link.href = "#/lesson/" + lesson.id;
        link.dataset.lessonId = lesson.id;
        link.dataset.search = (mod.title + " " + lesson.title + " " + lesson.theory)
          .replace(/<[^>]*>/g, " ")
          .toLowerCase();

        const check = document.createElement("span");
        check.className = "nav-check";
        const label = document.createElement("span");
        label.textContent = lesson.title + (lesson.proof ? " ★" : "");

        link.append(check, label);
        link.addEventListener("click", closeMobile);
        lessons.appendChild(link);
      });

      head.addEventListener("click", () => {
        const isOpen = wrap.classList.toggle("open");
        head.setAttribute("aria-expanded", isOpen ? "true" : "false");
        if (isOpen) openModules.add(mod.id);
        else openModules.delete(mod.id);
      });

      wrap.append(head, lessons);
      nav.appendChild(wrap);
    });

    if (COURSE.length) {
      const first = nav.querySelector(".nav-module");
      if (first) {
        first.classList.add("open");
        first.querySelector(".nav-module-head").setAttribute("aria-expanded", "true");
        openModules.add(first.dataset.moduleId);
      }
    }
  }

  function setActiveNav(lessonId) {
    document.querySelectorAll(".nav-lesson").forEach((el) => {
      const active = el.dataset.lessonId === lessonId;
      el.classList.toggle("active", active);
      if (active) {
        const mod = el.closest(".nav-module");
        if (mod) {
          mod.classList.add("open");
          const head = mod.querySelector(".nav-module-head");
          if (head) head.setAttribute("aria-expanded", "true");
          openModules.add(mod.dataset.moduleId);
          el.scrollIntoView({ block: "nearest" });
        }
      }
    });
  }

  function filterNav(query) {
    const q = query.trim().toLowerCase();
    document.querySelectorAll(".nav-module").forEach((mod) => {
      let visible = 0;
      mod.querySelectorAll(".nav-lesson").forEach((link) => {
        const match = !q || link.dataset.search.indexOf(q) !== -1;
        link.classList.toggle("hidden", !match);
        if (match) visible++;
      });
      mod.classList.toggle("hidden", visible === 0);
      if (q) mod.classList.toggle("open", visible > 0);
      else mod.classList.toggle("open", openModules.has(mod.dataset.moduleId));
    });
  }

  /* ---------- mobile ---------- */

  function openMobile() {
    sidebar.classList.add("open");
    backdrop.classList.add("show");
  }
  function closeMobile() {
    sidebar.classList.remove("open");
    backdrop.classList.remove("show");
  }
  menuBtn.addEventListener("click", () => {
    if (sidebar.classList.contains("open")) closeMobile();
    else openMobile();
  });
  backdrop.addEventListener("click", closeMobile);

  function clearActiveLinks() {
    document.querySelectorAll(".nav-lesson").forEach((el) => el.classList.remove("active"));
    [ticketsLink, tasksLink, cheatsheetLink, gameLink].forEach((el) => {
      if (el) el.classList.remove("active");
    });
  }

  /* ---------- home ---------- */

  function homeGameSceneSvg() {
    const rays = [-40, 0, 40, 80, 120, 160, 200, 240, 280, 320, 360]
      .map((x) => '<line x1="160" y1="86" x2="' + x + '" y2="190"/>')
      .join("");
    const rows = [96, 104, 114, 127, 144, 166, 190]
      .map((y) => '<line x1="0" y1="' + y + '" x2="320" y2="' + y + '"/>')
      .join("");
    const stars = [
      [28, 36, 1.1], [58, 52, 0.7], [88, 28, 0.9], [121, 43, 0.6], [153, 31, 1.1],
      [189, 47, 0.8], [224, 29, 1.0], [255, 44, 0.7], [286, 35, 1.2], [301, 58, 0.6],
      [44, 68, 0.7], [271, 70, 0.8], [110, 58, 0.6], [205, 59, 0.7]
    ].map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '"/>').join("");
    const gates = [106, 142, 178, 214].map((cx, i) =>
      '<g class="hg-gate' + (i === 1 ? " hot" : "") + '">' +
        '<path d="M' + (cx - 12) + ' 108 V64 H' + (cx + 12) + ' V108"/>' +
        '<rect x="' + (cx - 15) + '" y="108" width="30" height="3"/>' +
        '<text x="' + cx + '" y="83" text-anchor="middle">0' + (i + 1) + "</text>" +
      "</g>"
    ).join("");
    return (
      '<svg class="hg-scene" viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" role="img" aria-label="3D-арена Matan Rush: корабль летит к вратам">' +
        '<rect width="320" height="190" fill="#050708"/>' +
        '<g class="hg-stars">' + stars + "</g>" +
        '<g class="hg-grid">' + rays + rows + "</g>" +
        '<g class="hg-gates">' + gates + "</g>" +
        '<g transform="translate(160 145)">' +
          '<g class="hg-ship">' +
            '<rect class="hg-flame" x="-2" y="3" width="4" height="8"/>' +
            '<polygon class="hg-ship-body" points="0,-10 9,1 3,3 0,1 -3,3 -9,1"/>' +
            '<polygon class="hg-ship-core" points="0,-7 3,-1 0,0 -3,-1"/>' +
          "</g>" +
        "</g>" +
        '<g class="hg-hud">' +
          '<text x="14" y="18">3D ARENA</text>' +
          '<text x="306" y="18" text-anchor="end">60 SEC</text>' +
          '<line x1="12" y1="27" x2="308" y2="27"/>' +
          '<line class="hg-scanline" x1="14" y1="40" x2="306" y2="40"/>' +
        "</g>" +
      "</svg>"
    );
  }

  function renderHome() {
    currentLessonId = null;
    document.title = "МатАнализ — подготовка к зачёту";
    window.scrollTo({ top: 0 });

    const done = flat.filter((x) => completed.has(x.lesson.id)).length;
    const pct = totalLessons ? Math.round((done / totalLessons) * 100) : 0;
    const lastId = safeGet(STORAGE_LAST);
    const lastItem = lastId ? flat.find((x) => x.lesson.id === lastId) : null;
    const firstIncomplete = flat.find((x) => !completed.has(x.lesson.id));
    const startItem = lastItem && !completed.has(lastItem.lesson.id)
      ? lastItem
      : (firstIncomplete || flat[0]);

    const cards = COURSE.map((mod, index) => {
      const stats = moduleStats(mod);
      const modPct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
      const isDone = stats.done === stats.total;
      const first = mod.lessons.find((l) => !completed.has(l.id)) || mod.lessons[0];
      return (
        '<a class="module-card' + (isDone ? " done" : "") + '" href="#/lesson/' + first.id + '">' +
          '<div class="mc-top">' +
            '<span class="mc-num">РАЗДЕЛ ' + String(index + 1).padStart(2, "0") + "</span>" +
            (isDone ? '<span class="mc-done">Пройден</span>' : "") +
          "</div>" +
          '<h3 class="mc-title">' + escapeHtml(mod.title) + "</h3>" +
          '<p class="mc-desc">' + escapeHtml(mod.desc) + "</p>" +
          '<div class="mc-foot">' +
            '<div class="mc-progress"><div class="mc-bar"><i style="width:' + modPct + '%"></i></div>' +
            "<span>" + stats.done + "/" + stats.total + "</span></div>" +
            '<span class="mc-arrow">&#8594;</span>' +
          "</div>" +
        "</a>"
      );
    }).join("");

    const lastLabel = lastItem && !completed.has(lastItem.lesson.id) ? lastItem.lesson.title : "";
    const gameBest = gameRecord.best > 0
      ? gameRecord.best + " очк."
      : "пока нет";

    main.innerHTML =
      '<div class="page">' +
        '<section class="hero">' +
          '<span class="hero-badge">Зачёт за 1 семестр &middot; 28 вопросов &middot; 11 с доказательством</span>' +
          "<h1>Математический <span class=\"accent\">анализ</span></h1>" +
          "<p>Дифференциальное и интегральное исчисление в одной интерактивной шпаргалке: определения, формулы, " +
          "доказательства ключевых теорем, разбор билетов, задачник с проверкой и прогресс подготовки.</p>" +
          '<div class="hero-actions">' +
            '<a class="btn btn-primary" href="#/lesson/' + startItem.lesson.id + '">' +
              (done === 0 ? "Начать подготовку" : (done === totalLessons ? "Повторить всё" : "Продолжить")) +
            "</a>" +
            '<a class="btn btn-ghost btn-game" href="#/game">Matan Rush <span class="btn-game-tag">3D</span></a>' +
            '<a class="btn btn-ghost" href="#/tickets">Билеты</a>' +
            '<a class="btn btn-ghost" href="#/tasks">Задачник</a>' +
            '<a class="btn btn-ghost" href="#/cheatsheet">Шпаргалка</a>' +
            '<button type="button" class="btn btn-ghost" id="scrollProgram">Программа</button>' +
          "</div>" +
          (lastLabel ? '<p class="hero-last">Последний открытый вопрос: <strong>' + escapeHtml(lastLabel) + "</strong></p>" : "") +
        "</section>" +

        '<div class="stats">' +
          '<div class="stat"><div class="stat-value">' + COURSE.length + "</div><div class=\"stat-label\">разделов</div></div>" +
          '<div class="stat"><div class="stat-value">' + totalLessons + "</div><div class=\"stat-label\">вопросов теории</div></div>" +
          '<div class="stat"><div class="stat-value">' + totalProof + "</div><div class=\"stat-label\">с доказательством</div></div>" +
          '<div class="stat"><div class="stat-value">' + pct + "<small>%</small></div><div class=\"stat-label\">прогресс</div></div>" +
        "</div>" +

        '<a class="home-game" href="#/game">' +
          '<div class="hg-copy">' +
            '<div class="hg-topline">' +
              '<span class="hg-kicker">Новое &middot; 3D WebGL</span>' +
              '<span class="hg-live">арена онлайн</span>' +
            "</div>" +
            '<h2>Matan <span>Rush</span> <em class="hg-ver">3D</em></h2>' +
            "<p>Лети сквозь врата с верным ответом: 15 секунд на вопрос, серия включает overdrive ×3 и щит, а быстрые ответы приносят бонус.</p>" +
            '<div class="hg-chips">' +
              '<span>4 режима</span><span>15 сек на вопрос</span><span>overdrive &times;3</span><span>3 жизни</span>' +
            "</div>" +
          "</div>" +
          '<div class="hg-visual">' + homeGameSceneSvg() + "</div>" +
          '<div class="hg-side">' +
            '<span class="hg-best"><span>рекорд</span><b>' + escapeHtml(gameBest) + "</b></span>" +
            '<span class="btn btn-primary hg-play">Запустить <i>&#8594;</i></span>' +
          "</div>" +
        "</a>" +

        '<h2 class="section-title" id="program">Программа подготовки <span>' + COURSE.length + " разделов &middot; " + totalLessons + " вопросов</span></h2>" +
        '<div class="modules-grid">' + cards + "</div>" +

        '<div class="home-note">' +
          "<div><strong>Как готовиться.</strong> Прочитайте вопрос, ответьте вслух, затем раскройте доказательство и проверьте себя квизом. " +
          "Звёздочкой отмечены вопросы, где нужно знать доказательство. В разделе «Билеты» можно тянуть случайный вопрос, " +
          "а в «Задачнике» — решать задачи с мгновенной проверкой. Прогресс сохраняется в браузере.</div>" +
        "</div>" +
      "</div>";

    const scrollBtn = document.getElementById("scrollProgram");
    if (scrollBtn) {
      scrollBtn.addEventListener("click", () => {
        const program = document.getElementById("program");
        if (program) program.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    clearActiveLinks();
    updateProgressUI();
    typesetMath(main);
  }

  /* ---------- lesson ---------- */

  function wrapTheoryTables(root) {
    if (!root) return;
    root.querySelectorAll("table").forEach((table) => {
      if (table.closest(".table-scroll, .study-table-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "table-scroll";
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
  }

  function renderLesson(item) {
    const { mod, lesson } = item;
    currentLessonId = lesson.id;
    safeSet(STORAGE_LAST, lesson.id);
    document.title = lesson.title + " — МатАнализ";
    resetAnkiRuntime();

    const isDone = completed.has(lesson.id);
    const prev = flat[item.index - 1];
    const next = flat[item.index + 1];
    const number = item.index + 1;

    main.innerHTML =
      '<div class="page">' +
        '<nav class="breadcrumbs" aria-label="Хлебные крошки">' +
          '<a href="#/">Курс</a><span class="sep">/</span>' +
          "<span>" + escapeHtml(mod.title) + "</span><span class=\"sep\">/</span>" +
          "<span>" + escapeHtml(lesson.title) + "</span>" +
        "</nav>" +

        '<header class="lesson-head">' +
          '<span class="lesson-kicker">Вопрос ' + String(number).padStart(2, "0") + " &middot; " + escapeHtml(mod.title) + "</span>" +
          '<h1 class="lesson-title">' + escapeHtml(lesson.title) + "</h1>" +
          '<div class="lesson-meta">' +
            "<span>" + (lesson.minutes || 8) + " минут</span>" +
            (lesson.proof ? '<span class="proof-badge">★ нужно знать с доказательством</span>' : "<span>Базовый вопрос</span>") +
            '<span class="lesson-done-badge" data-done-badge' + (isDone ? "" : " hidden") + ">Вопрос выучен</span>" +
          "</div>" +
        "</header>" +

        '<article class="theory">' + (lesson.theory || "") + "</article>" +
        (lesson.ankiDeck ? ankiPanelHtml(lesson.ankiDeck) : "") +
        '<div data-quiz-slot></div>' +

        '<footer class="lesson-footer">' +
          '<button type="button" class="btn complete-btn' + (isDone ? " done" : "") + '" data-complete aria-pressed="' + (isDone ? "true" : "false") + '">' +
            (isDone ? "Вопрос выучен" : "Отметить выученным") +
          "</button>" +
          (prev
            ? '<a class="lesson-nav-btn prev" href="#/lesson/' + prev.lesson.id + '"><span><span class="lnb-label">Назад</span><span class="lnb-title">' + escapeHtml(prev.lesson.title) + "</span></span></a>"
            : "") +
          (next
            ? '<a class="lesson-nav-btn next" href="#/lesson/' + next.lesson.id + '"><span><span class="lnb-label">Далее</span><span class="lnb-title">' + escapeHtml(next.lesson.title) + "</span></span></a>"
            : "") +
        "</footer>" +
      "</div>";

    wrapTheoryTables(main);
    const quiz = buildQuiz(lesson);
    if (quiz) {
      const slot = main.querySelector("[data-quiz-slot]");
      if (slot) slot.appendChild(quiz);
    }
    if (lesson.ankiDeck) bindAnki(lesson.ankiDeck);

    const completeBtn = main.querySelector("[data-complete]");
    if (completeBtn) completeBtn.addEventListener("click", () => toggleComplete(lesson.id));

    setActiveNav(lesson.id);
    [ticketsLink, tasksLink, cheatsheetLink, gameLink].forEach((el) => {
      if (el) el.classList.remove("active");
    });
    updateProgressUI();
    window.scrollTo({ top: 0 });
    closeMobile();
    typesetMath(main);
  }

  /* ---------- quiz ---------- */

  function buildQuiz(lesson) {
    if (!lesson.quiz || !lesson.quiz.length) return null;
    const section = document.createElement("section");
    section.className = "quiz";

    const head = document.createElement("div");
    head.className = "quiz-head";
    const icon = document.createElement("span");
    icon.className = "q-icon";
    icon.textContent = "?";
    const title = document.createElement("h3");
    title.textContent = "Проверьте себя";
    head.append(icon, title);

    const body = document.createElement("div");
    body.className = "quiz-body";
    let correctCount = 0;

    lesson.quiz.forEach((item) => {
      const wrap = document.createElement("div");
      wrap.className = "quiz-item";

      const q = document.createElement("div");
      q.className = "quiz-q";
      q.textContent = item.q;
      wrap.appendChild(q);

      const options = document.createElement("div");
      options.className = "quiz-options";
      const buttons = [];

      item.options.forEach((option, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-option";

        const key = document.createElement("span");
        key.className = "opt-key";
        key.textContent = String.fromCharCode(65 + index);

        const text = document.createElement("span");
        text.textContent = option;

        btn.append(key, text);
        btn.addEventListener("click", () => {
          const correct = index === item.answer;
          btn.classList.add(correct ? "correct" : "wrong");
          if (!correct) buttons[item.answer].classList.add("correct");
          buttons.forEach((b) => { b.disabled = true; });

          const explain = document.createElement("div");
          explain.className = "quiz-explain show" + (correct ? "" : " bad");
          explain.textContent = item.explain;
          wrap.appendChild(explain);

          if (correct) {
            correctCount++;
            if (correctCount === lesson.quiz.length) {
              const added = markComplete(lesson.id);
              toast(added ? "Верно! Вопрос засчитан" : "Верно!");
            } else {
              toast("Верно!");
            }
          } else {
            const retry = document.createElement("button");
            retry.type = "button";
            retry.className = "quiz-retry";
            retry.textContent = "Попробовать ещё раз";
            retry.addEventListener("click", () => {
              buttons.forEach((b) => {
                b.disabled = false;
                b.classList.remove("correct", "wrong");
              });
              explain.remove();
              retry.remove();
            });
            wrap.appendChild(retry);
          }
        });

        buttons.push(btn);
        options.appendChild(btn);
      });

      wrap.appendChild(options);
      body.appendChild(wrap);
    });

    section.append(head, body);
    return section;
  }

  /* ---------- practice helpers ---------- */

  const DERIVATIVE_TOPICS = ["Производная", "Неявная функция", "Параметрическая функция"];
  const INTEGRAL_TOPICS = ["Интегралы"];
  const ANALYSIS_TOPICS = ["Исследование функций", "Асимптоты", "Лопиталь", "Тейлор"];

  const taskViews = new Map();

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getTaskView(task) {
    if (taskViews.has(task.id)) return taskViews.get(task.id);
    const rng = mulberry32(hashString(task.id));
    const order = task.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    const view = {
      options: order.map((i) => task.options[i]),
      answer: order.indexOf(task.answer)
    };
    taskViews.set(task.id, view);
    return view;
  }

  function pickTaskByTopics(topics, excludeIds) {
    let pool = TASKS.filter((t) => topics.indexOf(t.topic) !== -1 && !excludeIds.has(t.id));
    const unsolved = pool.filter((t) => !solvedTasks.has(t.id));
    if (unsolved.length) pool = unsolved;
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }

  function practiceOptionsHtml(task, solved) {
    const view = getTaskView(task);
    return view.options.map((option, i) => {
      const isCorrect = i === view.answer;
      return (
        '<button type="button" class="quiz-option practice-option' +
          (solved && isCorrect ? " correct" : "") +
        '" data-option="' + i + '">' +
          '<span class="opt-key">' + String.fromCharCode(65 + i) + "</span>" +
          "<span>" + escapeHtml(option) + "</span>" +
        "</button>"
      );
    }).join("");
  }

  function practiceActionsHtml() {
    return (
      '<div class="practice-actions">' +
        '<button type="button" class="quiz-retry practice-show">Показать решение</button>' +
        '<button type="button" class="quiz-retry practice-reset" hidden>Решить заново</button>' +
      "</div>"
    );
  }

  function bindPracticeCard(card, task, onSolved) {
    const view = getTaskView(task);
    const buttons = Array.from(card.querySelectorAll(".practice-option"));
    const explain = card.querySelector(".practice-explain");
    const solution = card.querySelector(".practice-solution");
    const showBtn = card.querySelector(".practice-show");
    const resetBtn = card.querySelector(".practice-reset");
    const status = card.querySelector(".task-status");

    buttons.forEach((btn, index) => {
      btn.addEventListener("click", () => {
        const correct = index === view.answer;
        btn.classList.add(correct ? "correct" : "wrong");
        if (!correct) buttons[view.answer].classList.add("correct");
        buttons.forEach((b) => { b.disabled = true; });

        explain.classList.add("show");
        explain.classList.toggle("bad", !correct);
        explain.textContent = task.explain;
        resetBtn.hidden = false;

        if (correct) {
          card.classList.add("done");
          status.textContent = "Решено";
          const added = !solvedTasks.has(task.id);
          if (added) {
            solvedTasks.add(task.id);
            saveSolved();
            updateTasksLinkMeta();
          }
          if (onSolved) onSolved(added);
          toast(added ? "Задача решена" : "Верно!");
        } else {
          toast("Неверно — посмотрите пояснение");
        }
      });
    });

    resetBtn.addEventListener("click", () => {
      buttons.forEach((b) => {
        b.disabled = false;
        b.classList.remove("correct", "wrong");
      });
      explain.classList.remove("show", "bad");
      explain.textContent = "";
      resetBtn.hidden = true;
    });

    showBtn.addEventListener("click", () => {
      const shown = solution.classList.toggle("show");
      showBtn.textContent = shown ? "Скрыть решение" : "Показать решение";
      if (shown) typesetMath(solution);
    });
  }

  /* ---------- tickets ---------- */

  function ticketMapHtml() {
    return theoremItems.map((item, i) =>
      '<button type="button" class="ticket-map-btn' +
        (completed.has(item.lesson.id) ? " done" : "") +
        '" data-ticket-index="' + item.index + '" title="' + escapeAttr(item.lesson.title) + '">' + (i + 1) + "</button>"
    ).join("");
  }

  function renderTickets() {
    currentLessonId = null;
    document.title = "Билеты — МатАнализ";
    window.scrollTo({ top: 0 });

    const proofDone = theoremItems.filter((x) => completed.has(x.lesson.id)).length;
    const solvedCount = TASKS.filter((t) => solvedTasks.has(t.id)).length;

    main.innerHTML =
      '<div class="page">' +
        '<nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Курс</a><span class="sep">/</span><span>Билеты</span></nav>' +
        '<header class="lesson-head">' +
          '<span class="lesson-kicker">Тренажёр &middot; билет из трёх частей</span>' +
          '<h1 class="lesson-title">Билеты к зачёту</h1>' +
          '<div class="lesson-meta">' +
            "<span>" + totalProof + " теорем с доказательством</span>" +
            "<span>3 части в билете</span>" +
            "<span>" + TASKS.length + " задач с автопроверкой</span>" +
          "</div>" +
        "</header>" +
        '<p class="sandbox-intro">Билет устроен как на зачёте. Часть 1: задания 1.1–1.2 на производную и 2.1–2.2 на интегралы. Часть 2: аналитическое задание — исследование функции, предел или формула Тейлора — и ещё два интеграла. Часть 3: теорема, которую нужно сформулировать и доказать. Задачи проверяются сразу, доказательство раскрывается кнопкой.</p>' +
        '<div class="stats stats-3">' +
          '<div class="stat"><div class="stat-value">' + totalProof + "</div><div class=\"stat-label\">теорем в части 3</div></div>" +
          '<div class="stat"><div class="stat-value" data-ticket-proof>' + proofDone + "<small> / " + totalProof + "</small></div><div class=\"stat-label\">выучено с доказательством</div></div>" +
          '<div class="stat"><div class="stat-value" data-ticket-solved>' + solvedCount + "<small> / " + TASKS.length + "</small></div><div class=\"stat-label\">задач решено</div></div>" +
        "</div>" +
        '<div class="ticket-section-label ticket-map-label">Часть 3. Выберите теорему <span>или вытяните случайный билет</span></div>' +
        '<div class="ticket-map" id="ticketMap">' + ticketMapHtml() + "</div>" +
        '<div class="ticket-actions">' +
          '<button type="button" class="btn btn-primary" id="drawTicket">Вытянуть билет</button>' +
        "</div>" +
        '<section class="ticket-panel" id="ticketPanel" aria-live="polite" hidden>' +
          '<div class="ticket-top">' +
            '<span class="lesson-kicker" id="ticketKicker"></span>' +
            '<span class="ticket-answer-hint">Сначала решите и ответьте вслух</span>' +
          "</div>" +
          '<div class="ticket-section-label">Часть 1. Производная и интеграл <span>задания 1.1–1.2 и 2.1–2.2</span></div>' +
          '<div class="ticket-part" id="ticketPart1"></div>' +
          '<div class="ticket-section-label">Часть 2. Аналитическое задание и интегралы <span>исследование, предел или Тейлор + 2 интеграла</span></div>' +
          '<div class="ticket-part" id="ticketPart2"></div>' +
          '<div class="ticket-section-label">Часть 3. Теорема с доказательством <span>сформулируйте и докажите</span></div>' +
          '<h2 class="ticket-title" id="ticketTitle"></h2>' +
          '<div class="ticket-controls">' +
            '<button type="button" class="btn btn-ghost" id="seeAnswer">Показать доказательство</button>' +
            '<button type="button" class="btn complete-btn" id="ticketGot">Отметить выученным</button>' +
            '<a class="btn btn-ghost" id="ticketOpen" href="#/">Открыть вопрос</a>' +
          "</div>" +
          '<div class="ticket-answer" id="ticketAnswer"></div>' +
        "</section>" +
        '<div class="home-note"><div><strong>Совет.</strong> Сначала решайте задания частей 1 и 2, затем формулируйте и доказывайте теорему из части 3. ' +
        "Все задачи и теоремы берутся из общего прогресса курса и задачника, поэтому прогресс сохраняется между разделами.</div></div>" +
      "</div>";

    clearActiveLinks();
    if (ticketsLink) ticketsLink.classList.add("active");
    updateProgressUI();
    closeMobile();

    const map = document.getElementById("ticketMap");
    map.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-ticket-index]");
      if (!btn) return;
      showTicket(Number(btn.dataset.ticketIndex));
    });

    document.getElementById("drawTicket").addEventListener("click", () => {
      const pool = theoremItems.map((item) => item.index).filter((i) => !completed.has(flat[i].lesson.id));
      if (!pool.length) {
        toast("Все теоремы выучены");
        return;
      }
      let next = pool.length > 1 ? pool.filter((i) => i !== currentTicketIndex) : pool;
      const pick = next[Math.floor(Math.random() * next.length)];
      showTicket(pick);
      const panel = document.getElementById("ticketPanel");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    document.getElementById("seeAnswer").addEventListener("click", () => {
      const answer = document.getElementById("ticketAnswer");
      const btn = document.getElementById("seeAnswer");
      if (answer.firstChild) {
        answer.replaceChildren();
        answer.classList.remove("show");
        btn.textContent = "Показать доказательство";
        return;
      }
      if (currentTicketIndex == null) return;
      const lesson = flat[currentTicketIndex].lesson;
      const holder = document.createElement("div");
      holder.className = "theory";
      holder.innerHTML = lesson.theory || "";
      holder.querySelectorAll("details").forEach((d) => { d.open = true; });
      wrapTheoryTables(holder);
      answer.appendChild(holder);
      answer.classList.add("show");
      btn.textContent = "Скрыть доказательство";
      typesetMath(answer);
    });

    document.getElementById("ticketGot").addEventListener("click", () => {
      if (currentTicketIndex == null) return;
      toggleComplete(flat[currentTicketIndex].lesson.id);
    });
  }

  function ticketTaskHtml(task, label) {
    const solved = solvedTasks.has(task.id);
    const index = TASKS.indexOf(task);
    const caption = label || "ЗАДАЧА " + String(index + 1).padStart(2, "0") + " · " + task.topic;
    return (
      '<article class="practice-card ticket-task' + (solved ? " done" : "") + '" data-task-id="' + escapeAttr(task.id) + '" data-level="' + (task.level || "medium") + '">' +
        '<div class="task-card-top">' +
          '<span class="task-num">' + escapeHtml(caption) + "</span>" +
          '<span class="task-status">' + (solved ? "Решено" : "") + "</span>" +
        "</div>" +
        "<h3>" + escapeHtml(task.title) + "</h3>" +
        '<div class="practice-prompt">' + task.prompt + "</div>" +
        '<div class="quiz-options practice-options">' + practiceOptionsHtml(task, solved) + "</div>" +
        practiceActionsHtml() +
        '<div class="quiz-explain practice-explain"></div>' +
        '<div class="practice-solution"><div class="practice-solution-head">Решение</div><div class="practice-solution-body">' + task.solution + "</div></div>" +
      "</article>"
    );
  }

  function refreshTicketStats() {
    const stat = document.querySelector("[data-ticket-solved]");
    if (!stat) return;
    const solvedCount = TASKS.filter((t) => solvedTasks.has(t.id)).length;
    stat.innerHTML = solvedCount + "<small> / " + TASKS.length + "</small>";
  }

  function fillTicketPart(slotId, entries) {
    const slot = document.getElementById(slotId);
    if (!slot) return;
    slot.innerHTML = entries.filter((e) => e.task).map((e) => ticketTaskHtml(e.task, e.label)).join("");
    slot.querySelectorAll(".practice-card").forEach((card) => {
      const task = TASKS.find((t) => t.id === card.dataset.taskId);
      if (!task) return;
      bindPracticeCard(card, task, (added) => {
        refreshTicketStats();
        if (added) paintTicketPanel();
      });
    });
    typesetMath(slot);
  }

  function showTicket(index) {
    const item = flat[index];
    if (!item || !item.lesson.proof) return;
    currentTicketIndex = index;
    const panel = document.getElementById("ticketPanel");
    const title = document.getElementById("ticketTitle");
    const kicker = document.getElementById("ticketKicker");
    const answer = document.getElementById("ticketAnswer");
    const seeBtn = document.getElementById("seeAnswer");
    const openLink = document.getElementById("ticketOpen");
    const theoremNumber = theoremItems.findIndex((x) => x.index === index) + 1;

    title.textContent = "Теорема " + theoremNumber + ". " + item.lesson.title;
    kicker.textContent = "Билет · " + item.mod.title + " · часть 3";
    answer.replaceChildren();
    answer.classList.remove("show");
    seeBtn.textContent = "Показать доказательство";
    openLink.href = "#/lesson/" + item.lesson.id;

    const used = new Set();
    const take = (topics) => {
      const task = pickTaskByTopics(topics, used);
      if (task) used.add(task.id);
      return task;
    };
    fillTicketPart("ticketPart1", [
      { task: take(DERIVATIVE_TOPICS), label: "1.1 · Производная" },
      { task: take(DERIVATIVE_TOPICS), label: "1.2 · Производная" },
      { task: take(INTEGRAL_TOPICS), label: "2.1 · Интеграл" },
      { task: take(INTEGRAL_TOPICS), label: "2.2 · Интеграл" }
    ]);
    fillTicketPart("ticketPart2", [
      { task: take(ANALYSIS_TOPICS), label: "1 · Аналитическое задание" },
      { task: take(INTEGRAL_TOPICS), label: "2А · Интеграл" },
      { task: take(INTEGRAL_TOPICS), label: "2Б · Интеграл" }
    ]);

    panel.hidden = false;
    paintTicketPanel();
  }

  function paintTicketPanel() {
    if (currentTicketIndex == null) return;
    const item = flat[currentTicketIndex];
    const got = document.getElementById("ticketGot");
    if (!got) return;
    const on = completed.has(item.lesson.id);
    got.classList.toggle("done", on);
    got.textContent = on ? "Выучено ✓" : "Отметить выученным";
    const proofStat = document.querySelector("[data-ticket-proof]");
    if (proofStat) {
      const proofDone = theoremItems.filter((x) => completed.has(x.lesson.id)).length;
      proofStat.innerHTML = proofDone + "<small> / " + totalProof + "</small>";
    }
    document.querySelectorAll(".ticket-map-btn.active").forEach((b) => b.classList.remove("active"));
    const mapBtn = document.querySelector('.ticket-map-btn[data-ticket-index="' + currentTicketIndex + '"]');
    if (mapBtn) {
      mapBtn.classList.add("active");
      mapBtn.classList.toggle("done", on);
    }
  }

  /* ---------- tasks ---------- */

  function taskCardHtml(task, index) {
    const solved = solvedTasks.has(task.id);
    const level = task.level || "medium";
    return (
      '<article class="practice-card' + (solved ? " done" : "") + '" data-task-id="' + escapeAttr(task.id) + '" data-level="' + level + '">' +
        '<div class="task-card-top">' +
          '<span class="task-num">ЗАДАЧА ' + String(index + 1).padStart(2, "0") + " · " + escapeHtml(task.topic) + "</span>" +
          '<span class="task-status">' + (solved ? "Решено" : "") + "</span>" +
        "</div>" +
        "<h3>" + escapeHtml(task.title) + "</h3>" +
        '<div class="practice-prompt">' + task.prompt + "</div>" +
        '<div class="quiz-options practice-options">' + practiceOptionsHtml(task, solved) + "</div>" +
        practiceActionsHtml() +
        '<div class="quiz-explain practice-explain"></div>' +
        '<div class="practice-solution"><div class="practice-solution-head">Решение</div><div class="practice-solution-body">' + task.solution + "</div></div>" +
      "</article>"
    );
  }

  function renderTasks() {
    currentLessonId = null;
    document.title = "Задачник — МатАнализ";
    window.scrollTo({ top: 0 });

    const solved = TASKS.filter((t) => solvedTasks.has(t.id)).length;
    const pct = TASKS.length ? Math.round((solved / TASKS.length) * 100) : 0;
    const cards = TASKS.map((task, i) => taskCardHtml(task, i)).join("");

    main.innerHTML =
      '<div class="page">' +
        '<nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Курс</a><span class="sep">/</span><span>Задачник</span></nav>' +
        '<header class="lesson-head">' +
          '<span class="lesson-kicker">Практика &middot; автопроверка</span>' +
          '<h1 class="lesson-title">Задачник</h1>' +
          '<div class="lesson-meta">' +
            "<span>" + TASKS.length + " задач по всем темам</span>" +
            "<span>Мгновенная проверка ответа</span>" +
          "</div>" +
        "</header>" +
        '<p class="sandbox-intro">Выберите вариант ответа — система сразу проверит его и покажет разбор. Если ошиблись, можно попробовать ещё раз или открыть решение. Решённые задачи сохраняются.</p>' +
        '<div class="stats stats-3">' +
          '<div class="stat"><div class="stat-value">' + TASKS.length + "</div><div class=\"stat-label\">задач</div></div>" +
          '<div class="stat"><div class="stat-value">' + solved + "</div><div class=\"stat-label\">решено</div></div>" +
          '<div class="stat"><div class="stat-value">' + pct + "<small>%</small></div><div class=\"stat-label\">прогресс</div></div>" +
        "</div>" +
        '<div class="tasks-head">' +
          '<h2 class="section-title" id="tasks-list">Все задачи</h2>' +
          '<div class="task-filters" role="group" aria-label="Фильтр по сложности">' +
            '<button type="button" class="task-filter active" data-level="all">Все</button>' +
            '<button type="button" class="task-filter" data-level="easy">Лёгкие</button>' +
            '<button type="button" class="task-filter" data-level="medium">Средние</button>' +
          "</div>" +
        "</div>" +
        '<div class="practice-grid">' + cards + "</div>" +
        '<div class="home-note"><div><strong>Как проверяется ответ.</strong> Нажмите на вариант — правильный подсветится, а пояснение покажет ход решения. ' +
        "Задача засчитывается автоматически при верном ответе; кнопка «Показать решение» доступна в любой момент.</div></div>" +
      "</div>";

    main.querySelectorAll(".task-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        const level = btn.dataset.level;
        main.querySelectorAll(".task-filter").forEach((b) => b.classList.toggle("active", b === btn));
        main.querySelectorAll(".practice-card").forEach((card) => {
          const show = level === "all" || card.dataset.level === level;
          card.classList.toggle("hidden", !show);
        });
      });
    });

    main.querySelectorAll(".practice-card").forEach((card) => {
      const taskId = card.dataset.taskId;
      const task = TASKS.find((t) => t.id === taskId);
      if (!task) return;
      bindPracticeCard(card, task, () => {
        const solvedCount = TASKS.filter((t) => solvedTasks.has(t.id)).length;
        const statValues = main.querySelectorAll(".stats .stat-value");
        if (statValues[1]) statValues[1].textContent = String(solvedCount);
        if (statValues[2]) statValues[2].innerHTML = Math.round((solvedCount / TASKS.length) * 100) + "<small>%</small>";
      });
    });

    clearActiveLinks();
    if (tasksLink) tasksLink.classList.add("active");
    updateProgressUI();
    closeMobile();
    typesetMath(main);
  }

  /* ---------- cheatsheet ---------- */

  function studyTableHtml(kind) {
    const spec = STUDY_TABLES[kind];
    const rows = spec.rows.map((row) => {
      const key = kind + ":" + row.id;
      return (
        '<tr class="study-row" data-study-key="' + escapeAttr(key) + '">' +
          '<td class="study-q">\\(' + row.q + '\\)</td>' +
          '<td class="study-a"><span class="study-a-inner">\\(' + row.a + '\\)</span><span class="study-mask" aria-hidden="true">?</span></td>' +
          '<td class="study-act">' +
            '<button type="button" class="study-btn study-reveal">Показать</button>' +
            '<button type="button" class="study-btn study-know">Знаю</button>' +
            '<button type="button" class="study-btn study-again">Повторить</button>' +
          "</td>" +
        "</tr>"
      );
    }).join("");

    return (
      '<div class="study-table" data-study="' + kind + '">' +
        '<div class="study-bar">' +
          '<div class="study-bar-main">' +
            '<div class="study-progress-text"><span>Заучено</span> <strong data-study-count>0</strong> <span>/ ' + spec.rows.length + "</span></div>" +
            '<div class="study-progress"><span data-study-fill></span></div>' +
          "</div>" +
          '<div class="study-controls">' +
            '<button type="button" class="btn btn-primary study-toggle" aria-pressed="false">Учить таблицу</button>' +
            '<select class="study-filter" data-study-filter aria-label="Какие строки показывать">' +
              '<option value="all">Все строки</option>' +
              '<option value="unknown">Только невыученные</option>' +
              '<option value="known">Только выученные</option>' +
            "</select>" +
            '<button type="button" class="btn btn-ghost study-shuffle">Перемешать</button>' +
          "</div>" +
        "</div>" +
        '<div class="study-table-wrap">' +
          '<table class="study-grid">' +
            "<thead><tr><th>" + spec.headers[0] + "</th><th>" + spec.headers[1] + '</th><th class="study-act-head">Проверка</th></tr></thead>' +
            "<tbody>" + rows + "</tbody>" +
          "</table>" +
        "</div>" +
        '<div class="study-empty" hidden>В этой выборке нет строк — переключите фильтр.</div>' +
      "</div>"
    );
  }

  function updateStudyTable(kind) {
    const wrap = main.querySelector('.study-table[data-study="' + kind + '"]');
    if (!wrap) return;
    const spec = STUDY_TABLES[kind];
    const studying = wrap.classList.contains("studying");
    const filterSel = wrap.querySelector(".study-filter");
    const filter = studying && filterSel ? filterSel.value : "all";
    const rows = Array.from(wrap.querySelectorAll(".study-row"));
    let knownCount = 0;
    let visibleCount = 0;

    rows.forEach((row) => {
      const known = knownTableRows.has(row.dataset.studyKey);
      row.classList.toggle("known", known);
      const mask = row.querySelector(".study-mask");
      if (mask) mask.textContent = known ? "✓" : "?";
      if (known) knownCount++;

      let visible = true;
      if (studying && filter === "unknown") visible = !known;
      if (studying && filter === "known") visible = known;
      row.hidden = !visible;
      if (visible) visibleCount++;
      if (!visible || !studying) row.classList.remove("revealed");
    });

    const count = wrap.querySelector("[data-study-count]");
    if (count) count.textContent = String(knownCount);
    const fill = wrap.querySelector("[data-study-fill]");
    if (fill) fill.style.width = (knownCount / spec.rows.length * 100) + "%";
    const empty = wrap.querySelector(".study-empty");
    if (empty) empty.hidden = !(studying && visibleCount === 0);
    const toggle = wrap.querySelector(".study-toggle");
    if (toggle) {
      toggle.textContent = studying ? "Обычная таблица" : "Учить таблицу";
      toggle.setAttribute("aria-pressed", studying ? "true" : "false");
    }
  }

  function bindStudyTables() {
    main.querySelectorAll(".study-table").forEach((wrap) => {
      const kind = wrap.dataset.study;
      const toggle = wrap.querySelector(".study-toggle");
      const filterSel = wrap.querySelector(".study-filter");
      const shuffle = wrap.querySelector(".study-shuffle");
      if (!kind || !toggle) return;

      toggle.addEventListener("click", () => {
        const on = wrap.classList.toggle("studying");
        if (!on && filterSel) filterSel.value = "all";
        updateStudyTable(kind);
      });

      if (filterSel) {
        filterSel.addEventListener("change", () => updateStudyTable(kind));
      }

      if (shuffle) {
        shuffle.addEventListener("click", () => {
          const tbody = wrap.querySelector("tbody");
          if (!tbody) return;
          const rows = Array.from(tbody.querySelectorAll(".study-row"));
          for (let i = rows.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = rows[i];
            rows[i] = rows[j];
            rows[j] = tmp;
          }
          rows.forEach((row) => tbody.appendChild(row));
          updateStudyTable(kind);
        });
      }

      wrap.addEventListener("click", (event) => {
        const row = event.target.closest(".study-row");
        if (!row || !wrap.classList.contains("studying")) return;
        const btn = event.target.closest("button");
        if (btn) {
          const key = row.dataset.studyKey;
          if (btn.classList.contains("study-reveal")) {
            row.classList.add("revealed");
          } else if (btn.classList.contains("study-know")) {
            knownTableRows.add(key);
            saveTableProgress();
            row.classList.remove("revealed");
            updateStudyTable(kind);
          } else if (btn.classList.contains("study-again")) {
            knownTableRows.delete(key);
            saveTableProgress();
            row.classList.remove("known", "revealed");
            updateStudyTable(kind);
          }
          return;
        }
        if (event.target.closest(".study-q, .study-a")) {
          row.classList.toggle("revealed");
        }
      });

      updateStudyTable(kind);
    });
  }

  /* ---------- Anki cards ---------- */

  const ANKI_DAY_MS = 24 * 60 * 60 * 1000;
  const ANKI_GRADUATING_DAYS = 1;
  const ANKI_EASY_DAYS = 4;
  const ANKI_MIN_EASE = 1.3;
  const ANKI_MAX_EASE = 3.0;
  const ANKI_GRADE_IDS = ["again", "hard", "good", "easy"];
  const ANKI_GRADES = [
    { id: "again", label: "Снова", hint: "1" },
    { id: "hard", label: "Трудно", hint: "2" },
    { id: "good", label: "Хорошо", hint: "3" },
    { id: "easy", label: "Легко", hint: "4" }
  ];
  const ANKI_DECKS = [
    { id: "derivatives", code: "D", title: "Производные" },
    { id: "integrals", code: "I", title: "Интегралы" },
    { id: "taylor", code: "T", title: "Тейлор" },
    { id: "tables", code: "ALL", title: "Все таблицы" }
  ];
  const ANKI_KIND_TITLES = { derivatives: "Производные", integrals: "Интегралы", taylor: "Тейлор" };
  const ANKI_STATE_LABELS = { "new": "Новая", learn: "Изучается", review: "Повторение", relearn: "Переучивание" };
  let ankiDeckId = "derivatives";
  let ankiCurrentKey = null;
  let ankiRevealed = false;
  let ankiRenderedKey = null;
  let ankiRefreshTimer = null;

  function resetAnkiRuntime() {
    if (ankiRefreshTimer) {
      clearTimeout(ankiRefreshTimer);
      ankiRefreshTimer = null;
    }
    ankiCurrentKey = null;
    ankiRenderedKey = null;
    ankiRevealed = false;
  }

  function ankiPanelInView() {
    const panel = document.getElementById("ankiPanel");
    if (!panel) return false;
    const rect = panel.getBoundingClientRect();
    return rect.top < window.innerHeight - 80 && rect.bottom > 80;
  }

  function ankiCountLabel(n, one, few, many) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function ankiDefaultCard() {
    return { state: "new", step: 0, due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0 };
  }

  function ankiGet(key) {
    const saved = ankiState[key];
    return saved ? Object.assign({}, saved) : ankiDefaultCard();
  }

  function ankiDeckCards(deckId) {
    const kinds = deckId === "tables" ? ["derivatives", "integrals", "taylor"] : [deckId];
    const cards = [];
    kinds.forEach((kind) => {
      const spec = STUDY_TABLES[kind];
      if (!spec) return;
      spec.rows.forEach((row) => {
        cards.push({ key: kind + ":" + row.id, kind: kind, row: row, spec: spec });
      });
    });
    return cards;
  }

  function ankiFindCard(key) {
    if (!key) return null;
    const sep = key.indexOf(":");
    if (sep < 0) return null;
    const kind = key.slice(0, sep);
    const id = key.slice(sep + 1);
    const spec = STUDY_TABLES[kind];
    if (!spec) return null;
    const row = spec.rows.find((r) => r.id === id);
    if (!row) return null;
    return { key: key, kind: kind, row: row, spec: spec };
  }

  function ankiApplyGrade(card, grade, now) {
    const c = Object.assign({}, card);
    c.reps = (c.reps || 0) + 1;
    c.last = now;

    if (grade === "again") {
      if (c.state === "review") {
        c.state = "relearn";
        c.lapses = (c.lapses || 0) + 1;
        c.ease = Math.max(ANKI_MIN_EASE, c.ease - 0.2);
        c.interval = ANKI_GRADUATING_DAYS;
        c.step = 0;
        c.due = now + 10 * 60 * 1000;
      } else if (c.state === "relearn") {
        c.step = 0;
        c.due = now + 10 * 60 * 1000;
      } else {
        if (c.state === "new") {
          c.state = "learn";
          c.interval = 0;
          c.ease = 2.5;
        }
        c.step = 0;
        c.due = now + 60 * 1000;
      }
      return c;
    }

    if (c.state === "new" || c.state === "learn") {
      if (c.state === "new") {
        c.state = "learn";
        c.step = 0;
        c.interval = 0;
        c.ease = 2.5;
      }
      if (grade === "hard") {
        c.due = now + (c.step >= 1 ? 10 : 6) * 60 * 1000;
        return c;
      }
      if (grade === "good") {
        if (c.step < 1) {
          c.step = 1;
          c.due = now + 10 * 60 * 1000;
        } else {
          c.state = "review";
          c.step = 0;
          c.interval = ANKI_GRADUATING_DAYS;
          c.due = now + c.interval * ANKI_DAY_MS;
        }
        return c;
      }
      if (grade === "easy") {
        c.state = "review";
        c.step = 0;
        c.interval = ANKI_EASY_DAYS;
        c.due = now + c.interval * ANKI_DAY_MS;
        return c;
      }
    }

    if (c.state === "review") {
      if (grade === "hard") {
        c.ease = Math.max(ANKI_MIN_EASE, c.ease - 0.15);
        c.interval = Math.max(1, Math.ceil(c.interval * 1.2));
      } else if (grade === "good") {
        c.interval = Math.max(2, Math.round(c.interval * c.ease));
      } else if (grade === "easy") {
        c.ease = Math.min(ANKI_MAX_EASE, c.ease + 0.15);
        c.interval = Math.max(4, Math.round(c.interval * c.ease * 1.3));
      }
      c.due = now + c.interval * ANKI_DAY_MS;
      return c;
    }

    if (c.state === "relearn") {
      if (grade === "hard") {
        c.step = 0;
        c.due = now + 10 * 60 * 1000;
      } else if (grade === "good" || grade === "easy") {
        c.state = "review";
        c.step = 0;
        c.interval = grade === "easy" ? ANKI_EASY_DAYS : ANKI_GRADUATING_DAYS;
        c.due = now + c.interval * ANKI_DAY_MS;
      }
      return c;
    }

    return c;
  }

  function ankiIntervalLabel(card, now) {
    if (!card) return "";
    if (card.state === "learn" || card.state === "relearn") {
      const mins = Math.max(1, Math.ceil((card.due - now) / 60000));
      if (mins < 60) return mins + " мин";
      const hours = Math.ceil(mins / 60);
      if (hours < 24) return hours + " ч";
      return Math.ceil(hours / 24) + " дн";
    }
    if (card.state === "review") {
      const days = Math.max(1, Math.round(card.interval));
      if (days >= 30) {
        const months = Math.round((days / 30) * 10) / 10;
        return String(months).replace(".", ",") + " мес";
      }
      return days + " дн";
    }
    return "";
  }

  function ankiWaitLabel(ms) {
    const sec = Math.max(1, Math.ceil(ms / 1000));
    if (sec < 60) return sec + " с";
    const mins = Math.ceil(sec / 60);
    if (mins < 60) return mins + " мин";
    const hours = Math.ceil(mins / 60);
    if (hours < 24) return hours + " ч";
    return Math.ceil(hours / 24) + " дн";
  }

  function ankiPreviewLabels(card, now) {
    const labels = {};
    ANKI_GRADE_IDS.forEach((grade) => {
      labels[grade] = ankiIntervalLabel(ankiApplyGrade(card, grade, now), now);
    });
    return labels;
  }

  function ankiDeckInfo(deckId, now) {
    const info = { total: 0, fresh: 0, due: 0, learning: 0, review: 0 };
    ankiDeckCards(deckId).forEach((card) => {
      info.total++;
      const c = ankiGet(card.key);
      if (c.state === "new") {
        info.fresh++;
      } else if (c.state === "review") {
        info.review++;
        if (c.due <= now) info.due++;
      } else {
        info.learning++;
        if (c.due <= now) info.due++;
      }
    });
    return info;
  }

  function ankiBuildQueue(deckId, now) {
    const due = [];
    const fresh = [];
    ankiDeckCards(deckId).forEach((card) => {
      const c = ankiGet(card.key);
      if (c.state === "new") fresh.push(card.key);
      else if (c.due <= now) due.push({ key: card.key, due: c.due });
    });
    due.sort((a, b) => a.due - b.due || a.key.localeCompare(b.key));
    return due.map((x) => x.key).concat(fresh);
  }

  function ankiNextDue(deckId, now) {
    let next = 0;
    ankiDeckCards(deckId).forEach((card) => {
      const c = ankiGet(card.key);
      if (c.state !== "new" && c.due > now && (!next || c.due < next)) next = c.due;
    });
    return next;
  }

  function ankiDeckButtonsHtml() {
    return ANKI_DECKS.map((deck) =>
      '<button type="button" class="anki-deck" data-anki-deck="' + deck.id + '" aria-pressed="false">' +
        '<span class="anki-deck-code">' + deck.code + "</span>" +
        '<span class="anki-deck-text"><strong>' + deck.title + '</strong><small data-anki-deck-count>—</small></span>' +
      "</button>"
    ).join("");
  }

  function isAnkiLessonDeck(deckId) {
    return deckId === "derivatives" || deckId === "integrals" || deckId === "taylor";
  }

  function ankiPanelHtml(lessonDeck) {
    const fixed = isAnkiLessonDeck(lessonDeck);
    const copy = fixed
      ? {
          derivatives: {
            kicker: "Anki-повторение · таблица производных",
            title: "Карточки производных",
            text: "Закрепи таблицу сразу после теории: вспомни производную, открой ответ и оцени себя. Оценки ставят следующий показ по интервалам, как в Anki; прогресс синхронизируется со шпаргалкой."
          },
          integrals: {
            kicker: "Anki-повторение · таблица интегралов",
            title: "Карточки интегралов",
            text: "Закрепи таблицу сразу после теории: вспомни интеграл, открой ответ и оцени себя. Оценки ставят следующий показ по интервалам, как в Anki; прогресс синхронизируется со шпаргалкой."
          },
          taylor: {
            kicker: "Anki-повторение · Тейлор и Маклорен",
            title: "Карточки Тейлора",
            text: "Закрепи разложения сразу после теории: вспомни формулу, открой ответ и оцени себя. Маклорен — частный случай Тейлора при&nbsp;x₀&nbsp;=&nbsp;0; прогресс синхронизируется со шпаргалкой."
          }
        }[lessonDeck]
      : {
          kicker: "Anki-режим · интервальное повторение",
          title: "Карточки таблиц",
          text: "Вспомни ответ, открой карточку и оцени себя. «Снова», «Трудно», «Хорошо» и «Легко» ставят следующий показ по расписанию — как в Anki."
        };
    return (
      '<section class="anki-panel' + (fixed ? " anki-panel-lesson" : "") + '" id="ankiPanel" aria-labelledby="ankiTitle">' +
        '<div class="anki-head' + (fixed ? " anki-head-single" : "") + '">' +
          '<div class="anki-copy">' +
            '<span class="lesson-kicker">' + copy.kicker + "</span>" +
            '<h2 id="ankiTitle">' + copy.title + "</h2>" +
            '<p>' + copy.text + "</p>" +
          "</div>" +
          (fixed ? "" : '<div class="anki-decks" role="group" aria-label="Колода карточек">' + ankiDeckButtonsHtml() + "</div>") +
        "</div>" +
        '<div class="anki-stats">' +
          '<div class="anki-stat anki-stat-due"><span>К повторению</span><strong data-anki-due>0</strong></div>' +
          '<div class="anki-stat anki-stat-new"><span>Новые</span><strong data-anki-new>0</strong></div>' +
          '<div class="anki-stat"><span>В процессе</span><strong data-anki-learning>0</strong></div>' +
          '<div class="anki-stat"><span>В повторении</span><strong data-anki-review>0</strong></div>' +
        "</div>" +
        '<div class="anki-stage" id="ankiStage">' +
          '<div class="anki-card-top"><span id="ankiCardMeta">—</span><span class="anki-state" id="ankiStateLabel">Новая</span></div>' +
          '<div class="anki-card" id="ankiCard">' +
            '<div class="anki-face anki-front-wrap">' +
              '<span class="anki-face-label" id="ankiFrontLabel">Функция</span>' +
              '<div class="anki-face-body" id="ankiFront"></div>' +
            "</div>" +
            '<div class="anki-face anki-back-wrap" id="ankiBackWrap" hidden>' +
              '<span class="anki-face-label" id="ankiBackLabel">Производная</span>' +
              '<div class="anki-face-body" id="ankiBack"></div>' +
            "</div>" +
          "</div>" +
          '<div class="anki-actions" id="ankiActions">' +
            '<button type="button" class="btn btn-primary anki-reveal" id="ankiReveal">Показать ответ <kbd>Space</kbd></button>' +
            '<div class="anki-grades" id="ankiGrades" hidden>' +
              ANKI_GRADES.map((g) =>
                '<button type="button" class="anki-grade anki-grade-' + g.id + '" data-anki-grade="' + g.id + '">' +
                  "<span>" + g.label + "</span>" +
                  '<small data-anki-interval="' + g.id + '">—</small>' +
                  "<kbd>" + g.hint + "</kbd>" +
                "</button>"
              ).join("") +
            "</div>" +
          "</div>" +
          '<div class="anki-empty" id="ankiEmpty" hidden>' +
            "<strong>На сейчас карточек нет</strong>" +
            '<p id="ankiEmptyText"></p>' +
            '<button type="button" class="btn btn-ghost" id="ankiRefresh">Проверить снова</button>' +
          "</div>" +
          '<p class="anki-hint">Клавиши: <kbd>Space</kbd> — показать ответ, <kbd>1</kbd>–<kbd>4</kbd> — оценить. «Снова» вернёт карточку через минуту, «Хорошо» проведёт через учебные шаги, «Легко» отправит в повторение через несколько дней.</p>' +
        "</div>" +
      "</section>"
    );
  }

  function syncAnkiReveal(cardState, now) {
    const cardEl = document.getElementById("ankiCard");
    const backWrap = document.getElementById("ankiBackWrap");
    const revealBtn = document.getElementById("ankiReveal");
    const grades = document.getElementById("ankiGrades");
    if (cardEl) cardEl.classList.toggle("revealed", ankiRevealed);
    if (backWrap) backWrap.hidden = !ankiRevealed;
    if (revealBtn) revealBtn.hidden = ankiRevealed;
    if (grades) grades.hidden = !ankiRevealed;
    if (ankiRevealed) {
      const labels = ankiPreviewLabels(cardState, now);
      document.querySelectorAll("#ankiGrades [data-anki-interval]").forEach((el) => {
        el.textContent = labels[el.dataset.ankiInterval] || "";
      });
    }
  }

  function revealAnkiCard() {
    if (!ankiCurrentKey || ankiRevealed) return;
    ankiRevealed = true;
    syncAnkiReveal(ankiGet(ankiCurrentKey), Date.now());
    typesetMath(document.getElementById("ankiBackWrap"));
  }

  function rateAnkiCard(grade) {
    if (!ankiRevealed || !ankiCurrentKey) return;
    const key = ankiCurrentKey;
    const card = ankiFindCard(key);
    if (!card) return;
    const now = Date.now();
    const next = ankiApplyGrade(ankiGet(key), grade, now);
    ankiState[key] = next;
    saveAnkiState();
    const known = next.state === "review" && next.interval >= 1;
    if (known) knownTableRows.add(key);
    else knownTableRows.delete(key);
    saveTableProgress();
    updateStudyTable(card.kind);
    ankiRevealed = false;
    ankiRenderedKey = null;
    renderAnkiPanel();
  }

  function renderAnkiPanel() {
    const panel = document.getElementById("ankiPanel");
    if (!panel) return;
    if (ankiRefreshTimer) {
      clearTimeout(ankiRefreshTimer);
      ankiRefreshTimer = null;
    }
    const now = Date.now();

    panel.querySelectorAll("[data-anki-deck]").forEach((btn) => {
      const id = btn.dataset.ankiDeck;
      const info = ankiDeckInfo(id, now);
      btn.classList.toggle("active", id === ankiDeckId);
      btn.setAttribute("aria-pressed", id === ankiDeckId ? "true" : "false");
      const count = btn.querySelector("[data-anki-deck-count]");
      if (count) {
        let label = info.fresh + " " + ankiCountLabel(info.fresh, "новая", "новые", "новых");
        if (!info.fresh) {
          label = info.due ? info.due + " к повторению" : (info.learning ? info.learning + " в процессе" : "готово");
        } else if (info.due) {
          label = info.due + " к повторению · " + info.fresh + " " + ankiCountLabel(info.fresh, "новая", "новые", "новых");
        }
        count.textContent = label;
      }
    });

    const info = ankiDeckInfo(ankiDeckId, now);
    const setCount = (sel, value) => {
      const el = panel.querySelector(sel);
      if (el) el.textContent = String(value);
    };
    setCount("[data-anki-due]", info.due);
    setCount("[data-anki-new]", info.fresh);
    setCount("[data-anki-learning]", info.learning);
    setCount("[data-anki-review]", info.review);

    const queue = ankiBuildQueue(ankiDeckId, now);
    const cardEl = document.getElementById("ankiCard");
    const actions = document.getElementById("ankiActions");
    const empty = document.getElementById("ankiEmpty");
    const meta = document.getElementById("ankiCardMeta");
    const stateLabel = document.getElementById("ankiStateLabel");
    const deck = ANKI_DECKS.find((d) => d.id === ankiDeckId);

    if (!queue.length) {
      ankiCurrentKey = null;
      ankiRenderedKey = null;
      ankiRevealed = false;
      if (cardEl) cardEl.hidden = true;
      if (actions) actions.hidden = true;
      if (empty) empty.hidden = false;
      if (meta) meta.textContent = (deck ? deck.title : "Колода") + " · готово";
      if (stateLabel) {
        stateLabel.textContent = "Готово";
        stateLabel.className = "anki-state state-done";
      }
      const nextDue = ankiNextDue(ankiDeckId, now);
      const emptyText = document.getElementById("ankiEmptyText");
      if (emptyText) {
        emptyText.textContent = nextDue
          ? "Все доступные карточки повторены. Следующая вернётся через " + ankiWaitLabel(nextDue - now) + "."
          : "В этой колоде пока нет карточек.";
      }
      if (nextDue) {
        const delay = Math.max(500, Math.min(60000, nextDue - now + 250));
        ankiRefreshTimer = setTimeout(() => {
          if (document.getElementById("ankiPanel")) renderAnkiPanel();
        }, delay);
      }
      return;
    }

    if (empty) empty.hidden = true;
    if (cardEl) cardEl.hidden = false;
    if (actions) actions.hidden = false;

    const key = queue[0];
    ankiCurrentKey = key;
    const card = ankiFindCard(key);
    if (!card) return;
    const c = ankiGet(key);
    if (meta) meta.textContent = (ANKI_KIND_TITLES[card.kind] || "Таблица") + " · в очереди " + queue.length;
    if (stateLabel) {
      stateLabel.textContent = ANKI_STATE_LABELS[c.state] || "Новая";
      stateLabel.className = "anki-state state-" + c.state;
    }

    if (ankiRenderedKey !== key) {
      ankiRenderedKey = key;
      ankiRevealed = false;
      const frontLabel = document.getElementById("ankiFrontLabel");
      const backLabel = document.getElementById("ankiBackLabel");
      const front = document.getElementById("ankiFront");
      const back = document.getElementById("ankiBack");
      if (frontLabel) frontLabel.textContent = card.spec.headers[0];
      if (backLabel) backLabel.textContent = card.spec.headers[1];
      if (front) front.innerHTML = "\\(" + card.row.q + "\\)";
      if (back) back.innerHTML = "\\(" + card.row.a + "\\)";
      typesetMath(front);
    }
    syncAnkiReveal(c, now);
  }

  function bindAnki(lessonDeck) {
    const panel = document.getElementById("ankiPanel");
    if (!panel) return;
    if (isAnkiLessonDeck(lessonDeck)) ankiDeckId = lessonDeck;
    ankiRevealed = false;
    ankiRenderedKey = null;
    panel.addEventListener("click", (event) => {
      const deckBtn = event.target.closest("[data-anki-deck]");
      if (deckBtn) {
        ankiDeckId = deckBtn.dataset.ankiDeck;
        ankiRevealed = false;
        ankiRenderedKey = null;
        renderAnkiPanel();
        return;
      }
      const gradeBtn = event.target.closest("[data-anki-grade]");
      if (gradeBtn) {
        rateAnkiCard(gradeBtn.dataset.ankiGrade);
        return;
      }
      if (event.target.closest("#ankiReveal")) {
        revealAnkiCard();
        return;
      }
      if (event.target.closest("#ankiRefresh")) {
        ankiRevealed = false;
        ankiRenderedKey = null;
        renderAnkiPanel();
        return;
      }
      if (event.target.closest("#ankiCard")) revealAnkiCard();
    });
    renderAnkiPanel();
  }

  function formulaStudyHtml(key, content, extraClass) {
    return (
      '<div class="cheat-formula study-formula' + (extraClass ? " " + extraClass : "") + '" data-formula-key="formula:' + escapeAttr(key) + '">' +
        '<div class="formula-body">' +
          '<div class="formula-inner">' + content + "</div>" +
          '<span class="study-mask formula-mask" aria-hidden="true">?</span>' +
        "</div>" +
        '<div class="formula-act">' +
          '<button type="button" class="study-btn formula-reveal">Показать</button>' +
          '<button type="button" class="study-btn formula-know">Знаю</button>' +
          '<button type="button" class="study-btn formula-again">Повторить</button>' +
        "</div>" +
      "</div>"
    );
  }

  function updateFormulaStudyUI() {
    const sheet = document.getElementById("cheatSheet");
    if (!sheet) return;
    const on = sheet.classList.contains("study-formulas-on");
    const filterSel = sheet.querySelector(".study-formulas-filter");
    const filter = on && filterSel ? filterSel.value : "all";
    const blocks = Array.from(sheet.querySelectorAll(".study-formula"));
    let knownCount = 0;
    let visibleCount = 0;

    blocks.forEach((block) => {
      const known = knownTableRows.has(block.dataset.formulaKey);
      block.classList.toggle("known", known);
      const mask = block.querySelector(".formula-mask");
      if (mask) mask.textContent = known ? "✓" : "?";
      if (known) knownCount++;

      let visible = true;
      if (on && filter === "unknown") visible = !known;
      if (on && filter === "known") visible = known;
      block.hidden = !visible;
      if (visible) visibleCount++;
      if (!visible || !on) block.classList.remove("revealed");
    });

    const count = sheet.querySelector("[data-formula-count]");
    if (count) count.textContent = String(knownCount);
    const total = sheet.querySelector("[data-formula-total]");
    if (total) total.textContent = "/ " + blocks.length;
    const fill = sheet.querySelector("[data-formula-fill]");
    if (fill) fill.style.width = (blocks.length ? knownCount / blocks.length * 100 : 0) + "%";
    const toggle = sheet.querySelector(".study-formulas-toggle");
    if (toggle) {
      toggle.textContent = on ? "Обычный вид" : "Учить формулы";
      toggle.setAttribute("aria-pressed", on ? "true" : "false");
    }
    const empty = sheet.querySelector("[data-formula-empty]");
    if (empty) empty.hidden = !(on && visibleCount === 0);
  }

  function bindFormulaStudy() {
    const sheet = document.getElementById("cheatSheet");
    if (!sheet) return;
    const toggle = sheet.querySelector(".study-formulas-toggle");
    const filterSel = sheet.querySelector(".study-formulas-filter");

    if (toggle) {
      toggle.addEventListener("click", () => {
        const on = sheet.classList.toggle("study-formulas-on");
        if (!on && filterSel) filterSel.value = "all";
        updateFormulaStudyUI();
      });
    }

    if (filterSel) {
      filterSel.addEventListener("change", () => updateFormulaStudyUI());
    }

    sheet.addEventListener("click", (event) => {
      const block = event.target.closest(".study-formula");
      if (!block || !sheet.classList.contains("study-formulas-on")) return;
      const btn = event.target.closest("button");
      if (btn) {
        const key = block.dataset.formulaKey;
        if (btn.classList.contains("formula-reveal")) {
          block.classList.add("revealed");
        } else if (btn.classList.contains("formula-know")) {
          knownTableRows.add(key);
          saveTableProgress();
          block.classList.remove("revealed");
          updateFormulaStudyUI();
        } else if (btn.classList.contains("formula-again")) {
          knownTableRows.delete(key);
          saveTableProgress();
          block.classList.remove("known", "revealed");
          updateFormulaStudyUI();
        }
        return;
      }
      if (event.target.closest(".formula-body")) {
        block.classList.toggle("revealed");
      }
    });

    updateFormulaStudyUI();
  }

  function renderCheatsheet() {
    currentLessonId = null;
    document.title = "Шпаргалка — МатАнализ";
    window.scrollTo({ top: 0 });
    resetAnkiRuntime();

    main.innerHTML =
      '<div class="page">' +
        '<nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Курс</a><span class="sep">/</span><span>Шпаргалка</span></nav>' +
        '<header class="lesson-head">' +
          '<span class="lesson-kicker">Быстрый повтор &middot; формулы</span>' +
          '<h1 class="lesson-title">Шпаргалка</h1>' +
          '<div class="lesson-meta"><span>Таблицы производных и интегралов</span><span>Anki-карточки</span><span>Разложения Маклорена</span><span>Ключевые теоремы</span></div>' +
        "</header>" +

        ankiPanelHtml() +

        '<article class="theory cheat" id="cheatSheet">' +
          '<p class="study-hint">Карточки Anki выше повторяют таблицы по интервалам. Ниже — быстрый режим: «Учить таблицу» и «Учить формулы» скрывают ответы в таблице, а «Знаю / Повторить» и перемешивание помогают пройтись по строкам. Прогресс сохраняется.</p>' +
          '<div class="study-bar study-formula-bar">' +
            '<div class="study-bar-main">' +
              '<div class="study-progress-text"><span>Формулы</span> <strong data-formula-count>0</strong> <span data-formula-total>/ 0</span></div>' +
              '<div class="study-progress"><span data-formula-fill></span></div>' +
            "</div>" +
            '<div class="study-controls">' +
              '<button type="button" class="btn btn-primary study-formulas-toggle" aria-pressed="false">Учить формулы</button>' +
              '<select class="study-filter study-formulas-filter" aria-label="Какие формулы показывать">' +
                '<option value="all">Все формулы</option>' +
                '<option value="unknown">Только невыученные</option>' +
                '<option value="known">Только выученные</option>' +
              "</select>" +
            "</div>" +
          "</div>" +
          '<div class="study-empty" data-formula-empty hidden>В этой выборке нет формул — переключите фильтр.</div>' +
          '<h2>Производные</h2>' +
          studyTableHtml("derivatives") +
          formulaStudyHtml("deriv-product-quotient-chain", "\\[ (uv)'=u'v+uv',\\qquad \\left(\\frac uv\\right)'=\\frac{u'v-uv'}{v^2},\\qquad (f(g(x)))'=f'(g(x))g'(x). \\]") +
          formulaStudyHtml("deriv-param-inverse-power", "\\[ y'_x=\\frac{\\psi'(t)}{\\varphi'(t)},\\qquad g'(y_0)=\\frac1{f'(x_0)},\\qquad (u^v)'=u^v\\left(v'\\ln u+v\\frac{u'}{u}\\right). \\]") +

          '<h2>Интегралы</h2>' +
          studyTableHtml("integrals") +
          formulaStudyHtml("integral-parts-substitution", "\\[ \\int u\\,dv=uv-\\int v\\,du,\\qquad \\int f(\\varphi(x))\\varphi'(x)\\,dx=F(\\varphi(x))+C. \\]") +

          '<h2>Формулы Маклорена</h2>' +
          formulaStudyHtml("maclaurin-exp", "\\[ e^x=1+x+\\frac{x^2}{2!}+\\dots+\\frac{x^n}{n!}+o(x^n) \\]") +
          formulaStudyHtml("maclaurin-sin", "\\[ \\sin x=x-\\frac{x^3}{3!}+\\frac{x^5}{5!}-\\dots+(-1)^n\\frac{x^{2n+1}}{(2n+1)!}+o(x^{2n+2}) \\]") +
          formulaStudyHtml("maclaurin-cos", "\\[ \\cos x=1-\\frac{x^2}{2!}+\\frac{x^4}{4!}-\\dots+(-1)^n\\frac{x^{2n}}{(2n)!}+o(x^{2n+1}) \\]") +
          formulaStudyHtml("maclaurin-ln", "\\[ \\ln(1+x)=x-\\frac{x^2}{2}+\\frac{x^3}{3}-\\dots+(-1)^{n-1}\\frac{x^n}{n}+o(x^n) \\]") +
          formulaStudyHtml("maclaurin-binomial", "\\[ (1+x)^\\alpha=1+\\alpha x+\\frac{\\alpha(\\alpha-1)}{2!}x^2+\\dots+o(x^n) \\]") +
          formulaStudyHtml("maclaurin-geometric-sqrt", "\\[ \\frac1{1-x}=1+x+x^2+\\dots,\\qquad \\sqrt{1+x}=1+\\frac x2-\\frac{x^2}{8}+\\frac{x^3}{16}+o(x^3) \\]") +

          '<h2>Теоремы о среднем</h2>' +
          formulaStudyHtml("theorem-fermat", '<strong>Ферма:</strong> внутренняя точка экстремума дифференцируемой функции ⇒ \\(f\'(c)=0\\).', "study-theorem") +
          formulaStudyHtml("theorem-rolle", '<strong>Ролль:</strong> \\(f\\) непрерывна на \\([a,b]\\), дифференцируема на \\((a,b)\\), \\(f(a)=f(b)\\) ⇒ \\(\\exists c:\\ f\'(c)=0\\).', "study-theorem") +
          formulaStudyHtml("theorem-cauchy", '<strong>Коши:</strong> \\(\\dfrac{f(b)-f(a)}{g(b)-g(a)}=\\dfrac{f\'(c)}{g\'(c)}\\), \\(g\'\\ne0\\).', "study-theorem") +
          formulaStudyHtml("theorem-lagrange", '<strong>Лагранж:</strong> \\(f(b)-f(a)=f\'(c)(b-a)\\).', "study-theorem") +
          formulaStudyHtml("theorem-lhopital", '<strong>Лопиталь:</strong> при \\(0/0\\) или \\(\\infty/\\infty\\): \\(\\lim\\dfrac fg=\\lim\\dfrac{f\'}{g\'}\\), если последний предел существует.', "study-theorem") +
          formulaStudyHtml("theorem-taylor-peano", '<strong>Тейлор (Пеано):</strong> \\(f(x)=\\sum\\limits_{k=0}^n\\dfrac{f^{(k)}(x_0)}{k!}(x-x_0)^k+o((x-x_0)^n)\\).', "study-theorem") +
          formulaStudyHtml("theorem-lagrange-remainder", '<strong>Остаток Лагранжа:</strong> \\(R_n=\\dfrac{f^{(n+1)}(\\xi)}{(n+1)!}(x-x_0)^{n+1}\\).', "study-theorem") +
          formulaStudyHtml("theorem-convexity", '<strong>Выпуклость:</strong> \\(f\'\'>0\\) — вниз, \\(f\'\'<0\\) — вверх; перегиб — смена знака \\(f\'\'\\).', "study-theorem") +
          '<h2>Асимптоты</h2>' +
          formulaStudyHtml("asymptote-vertical", "\\[ x=a\\ \\text{— вертикальная, если } \\lim_{x\\to a\\pm0}f(x)=\\infty; \\]") +
          formulaStudyHtml("asymptote-oblique", "\\[ y=kx+b:\\quad k=\\lim_{x\\to\\pm\\infty}\\frac{f(x)}{x},\\qquad b=\\lim_{x\\to\\pm\\infty}(f(x)-kx). \\]") +
        "</article>" +
      "</div>";

    clearActiveLinks();
    if (cheatsheetLink) cheatsheetLink.classList.add("active");
    updateProgressUI();
    closeMobile();
    bindAnki();
    bindStudyTables();
    bindFormulaStudy();
    typesetMath(main);
  }

  /* ---------- game ---------- */

  const GAME_DURATION = 60;
  const GAME_LIVES = 3;
  const GAME_QTIME = 15;
  const GAME_MULT_STEP = 5;
  const GAME_MODES = [
    { id: "mix", code: "MIX", title: "Микс", desc: "Формулы, теория и задачи вперемешку — максимальный вызов." },
    { id: "formulas", code: "FX", title: "Формулы", desc: "Таблицы производных и интегралов: найди правильный результат." },
    { id: "theory", code: "TH", title: "Теория", desc: "Определения, свойства и ключевые теоремы курса." },
    { id: "tasks", code: "TT", title: "Задачи", desc: "Практические задачи с расчётами и пределами." }
  ];
  const gamePoolCache = {};
  const GAME_LANES = [-4.5, -1.5, 1.5, 4.5];
  let gameState = null;
  let game3d = null;

  function questionCountLabel(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    return n + (mod10 === 1 && mod100 !== 11 ? " вопрос" : " вопросов");
  }

  function gameStreakMultiplier(streak) {
    return streak >= GAME_MULT_STEP * 2 ? 3 : (streak >= GAME_MULT_STEP ? 2 : 1);
  }

  function gameQuestionBase(q) {
    const category = q && q.category ? q.category : "";
    if (category.indexOf("Задача") === 0) return 130;
    if (category.indexOf("Формулы") === 0) return 110;
    return 100;
  }

  function gameSpeedBonus(qLeft) {
    if (qLeft >= 10) return 50;
    if (qLeft >= 6) return 25;
    return 0;
  }

  function defaultGameRecord() {
    return { best: 0, games: 0, bestStreak: 0, totalCorrect: 0, totalAnswered: 0 };
  }

  function loadGameRecord() {
    const record = defaultGameRecord();
    try {
      const raw = safeGet(STORAGE_GAME);
      const saved = raw ? JSON.parse(raw) : null;
      if (saved && typeof saved === "object") {
        record.best = Number(saved.best) || 0;
        record.games = Number(saved.games) || 0;
        record.bestStreak = Number(saved.bestStreak) || 0;
        record.totalCorrect = Number(saved.totalCorrect) || 0;
        record.totalAnswered = Number(saved.totalAnswered) || 0;
      }
    } catch (e) { /* ignore */ }
    return record;
  }

  function saveGameRecord() {
    if (!safeSet(STORAGE_GAME, JSON.stringify(gameRecord))) warnStorage();
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formulaGameQuestion(prompt, correctTex, allTex, category) {
    const correct = "\\(" + correctTex + "\\)";
    const others = shuffleArray(Array.from(new Set(allTex.filter((tex) => tex !== correctTex))))
      .slice(0, 3)
      .map((tex) => "\\(" + tex + "\\)");
    const options = shuffleArray([correct].concat(others));
    return {
      prompt: prompt,
      options: options,
      answer: options.indexOf(correct),
      explain: "Правило из таблицы " + (category === "Формулы · интегралы" ? "интегралов." : "производных."),
      category: category
    };
  }

  function gamePoolFor(mode) {
    if (gamePoolCache[mode]) return gamePoolCache[mode];
    const pool = [];

    if (mode === "mix" || mode === "formulas") {
      const derivAnswers = STUDY_TABLES.derivatives.rows.map((row) => row.a);
      STUDY_TABLES.derivatives.rows.forEach((row) => {
        pool.push(formulaGameQuestion(
          "Чему равна производная функции \\(" + row.q + "\\)?",
          row.a,
          derivAnswers,
          "Формулы · производные"
        ));
      });
      const integralAnswers = STUDY_TABLES.integrals.rows.map((row) => row.a);
      STUDY_TABLES.integrals.rows.forEach((row) => {
        pool.push(formulaGameQuestion(
          "Чему равен неопределённый интеграл \\(" + row.q + "\\)?",
          row.a,
          integralAnswers,
          "Формулы · интегралы"
        ));
      });
    }

    if (mode === "mix" || mode === "theory") {
      flat.forEach((item) => {
        (item.lesson.quiz || []).forEach((q) => {
          if (!q.options || q.options.length < 2 || q.answer < 0 || q.answer >= q.options.length) return;
          pool.push({
            prompt: escapeHtml(q.q),
            options: q.options.map((option) => escapeHtml(option)),
            answer: q.answer,
            explain: q.explain || "",
            category: "Теория · " + item.mod.title
          });
        });
      });
    }

    if (mode === "mix" || mode === "tasks") {
      TASKS.forEach((task) => {
        if (!task.options || task.options.length < 2 || task.answer < 0 || task.answer >= task.options.length) return;
        pool.push({
          prompt: task.prompt,
          options: task.options.map((option) => escapeHtml(option)),
          answer: task.answer,
          explain: task.explain || "",
          category: "Задача · " + task.topic
        });
      });
    }

    gamePoolCache[mode] = pool;
    return pool;
  }

  function prepareGamePool(mode) {
    return shuffleArray(gamePoolFor(mode)).map((raw) => {
      const order = shuffleArray(raw.options.map((_, i) => i));
      return {
        prompt: raw.prompt,
        options: order.map((i) => raw.options[i]),
        correct: order.indexOf(raw.answer),
        explain: raw.explain,
        category: raw.category
      };
    });
  }

  function leaveGame() {
    stopGame3D();
    if (!gameState) return;
    if (gameState.timerId) clearInterval(gameState.timerId);
    if (gameState.nextId) clearTimeout(gameState.nextId);
    gameState = null;
  }

  function renderGame() {
    currentLessonId = null;
    leaveGame();
    document.title = "Matan Rush — МатАнализ";
    window.scrollTo({ top: 0 });

    const counts = {};
    GAME_MODES.forEach((mode) => { counts[mode.id] = gamePoolFor(mode.id).length; });
    const record = gameRecord;
    const modeCards = GAME_MODES.map((mode, index) =>
      '<button type="button" class="game-mode" data-game-mode="' + mode.id + '">' +
        '<span class="gm-top">' +
          '<span class="gm-code">' + mode.code + "</span>" +
          '<span class="gm-count">' + questionCountLabel(counts[mode.id]) + "</span>" +
        "</span>" +
        "<strong>" + mode.title + "</strong>" +
        "<p>" + mode.desc + "</p>" +
        '<span class="gm-go">Играть <span aria-hidden="true">&#8594;</span></span>' +
      "</button>"
    ).join("");

    main.innerHTML =
      '<div class="page game-page">' +
        '<nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Курс</a><span class="sep">/</span><span>Игра</span></nav>' +
        '<header class="lesson-head game-head">' +
          '<span class="lesson-kicker">3D-игра &middot; Matan Rush</span>' +
          '<h1 class="lesson-title">Matan <span class="accent">Rush</span></h1>' +
          '<div class="lesson-meta"><span>3D-арена</span><span>60 секунд</span><span>15 секунд на вопрос</span><span>3 жизни</span><span>overdrive ×3</span></div>' +
        "</header>" +

        '<div class="game-start-grid">' +
          '<div class="game-rules">' +
            '<div class="game-rule"><span class="gr-n">01</span><div><strong>Веди корабль к вратам</strong><p>Наведи или нажми на вариант — корабль пойдёт к нужным вратам, а корабельная пушка даст залп. На каждый вопрос 15 секунд: не успел — врата закрываются.</p></div></div>' +
            '<div class="game-rule"><span class="gr-n">02</span><div><strong>Собирай overdrive</strong><p>Серия из 5 верных ответов включает множитель ×2 и выдаёт щит, из 10 — ×3. Щит поглощает одну ошибку или таймаут.</p></div></div>' +
            '<div class="game-rule"><span class="gr-n">03</span><div><strong>Будь быстрым и не теряй жизни</strong><p>Ответ за 10+ секунд до закрытия врат даёт +50 к очкам. Ошибка без щита снимает жизнь; три ошибки или ноль на общем таймере — финиш.</p></div></div>' +
          "</div>" +
          '<div class="game-record-card">' +
            '<span class="grc-label">Личный рекорд</span>' +
            '<strong id="gameBest">' + record.best + "</strong>" +
            '<span class="grc-unit">очков</span>' +
            '<div class="grc-stats"><span>Игр: ' + record.games + "</span><span>Лучшая серия: x" + record.bestStreak + "</span></div>" +
          "</div>" +
        "</div>" +

        '<h2 class="section-title">Выбери режим <span>' + GAME_MODES.length + ' режима &middot; ' + questionCountLabel(gamePoolFor("mix").length) + " в миксе</span></h2>" +
        '<div class="game-modes">' + modeCards + "</div>" +
        '<p class="game-hint">Совет: перед стартом можно повторить формулы в <a href="#/cheatsheet">шпаргалке</a>. Рекорд сохраняется в браузере.</p>' +
      "</div>";

    clearActiveLinks();
    if (gameLink) gameLink.classList.add("active");
    updateProgressUI();
    closeMobile();
    main.querySelectorAll("[data-game-mode]").forEach((btn) => {
      btn.addEventListener("click", () => startGame(btn.dataset.gameMode));
    });
  }

  function startGame(mode) {
    leaveGame();
    const pool = prepareGamePool(mode);
    if (!pool.length) {
      toast("В этом режиме пока нет вопросов");
      return;
    }
    gameState = {
      mode: mode,
      pool: pool,
      idx: 0,
      score: 0,
      lives: GAME_LIVES,
      streak: 0,
      bestStreak: 0,
      correct: 0,
      total: 0,
      mistakes: [],
      timeLeft: GAME_DURATION,
      qLeft: GAME_QTIME,
      shield: false,
      ended: false,
      locked: false,
      lastTick: Date.now(),
      timerId: null,
      nextId: null,
      hoverLane: -1,
      shipX: 0,
      shake: 0,
      answerIndex: null,
      correctIndex: null,
      answerCorrect: null,
      shotTime: 0,
      shotLane: 0,
      shotCorrect: false
    };
    renderGamePlay();
    updateGameHud();
    gameState.timerId = setInterval(gameTick, 100);
  }

  function renderGamePlay() {
    const s = gameState;
    if (!s) return;
    document.title = "Игра — Matan Rush";
    window.scrollTo({ top: 0 });

    main.innerHTML =
      '<div class="page game-page">' +
        '<div class="game-hud">' +
          '<div class="game-hud-cell game-timer"><span>Время</span><strong id="gameTime">' + GAME_DURATION + "</strong></div>" +
          '<div class="game-hud-cell"><span>Счёт</span><strong id="gameScore">0</strong></div>' +
          '<div class="game-hud-cell game-streak"><span>Серия</span><strong id="gameStreak">x0</strong></div>' +
          '<div class="game-hud-cell"><span>Жизни</span><strong id="gameLives" class="game-lives"></strong></div>' +
        "</div>" +
        '<div class="game-timebar"><i id="gameTimeFill"></i></div>' +
        '<section class="game-arena" id="gameArena">' +
          '<canvas id="gameCanvas" aria-hidden="true"></canvas>' +
          '<div class="arena-top"><span class="arena-tag">3D ARENA</span><span class="arena-status" id="arenaStatus">ВЫБЕРИ ВРАТА</span></div>' +
          '<div class="arena-labels" id="arenaLabels">' +
            [0, 1, 2, 3].map((i) => '<span class="arena-label" data-lane="' + i + '">0' + (i + 1) + "</span>").join("") +
          "</div>" +
          '<div class="arena-scan" aria-hidden="true"></div>' +
        "</section>" +
        '<section class="game-stage" id="gameStage">' +
          '<div class="game-qbar" id="gameQBar"><i id="gameQFill"></i></div>' +
          '<div class="game-qmeta"><span id="gameCategory"></span><span id="gameProgress"></span></div>' +
          '<div class="game-question" id="gameQuestion"></div>' +
          '<div class="game-options" id="gameOptions"></div>' +
          '<div class="game-feedback" id="gameFeedback" aria-live="polite"></div>' +
        "</section>" +
        '<div class="game-foot">' +
          '<button type="button" class="btn btn-ghost" id="gameQuit">Завершить игру</button>' +
          '<a class="btn btn-ghost" href="#/cheatsheet">Шпаргалка</a>' +
        "</div>" +
      "</div>";

    clearActiveLinks();
    if (gameLink) gameLink.classList.add("active");
    updateProgressUI();
    closeMobile();

    const optionsEl = document.getElementById("gameOptions");
    if (optionsEl) {
      optionsEl.addEventListener("click", (event) => {
        const btn = event.target.closest(".game-option");
        if (!btn) return;
        answerGame(Number(btn.dataset.gameAnswer));
      });
      optionsEl.addEventListener("mouseleave", () => {
        if (gameState && !gameState.locked) gameState.hoverLane = -1;
      });
    }
    const quitBtn = document.getElementById("gameQuit");
    if (quitBtn) {
      quitBtn.addEventListener("click", () => {
        leaveGame();
        renderGame();
      });
    }
    renderGameQuestion();
    const canvas = document.getElementById("gameCanvas");
    if (canvas) startGame3D(canvas);
  }

  function renderGameQuestion() {
    const s = gameState;
    if (!s || s.ended) return;
    const q = s.pool[s.idx];
    if (!q) {
      endGame("pool");
      return;
    }

    const category = document.getElementById("gameCategory");
    const progress = document.getElementById("gameProgress");
    const question = document.getElementById("gameQuestion");
    const options = document.getElementById("gameOptions");
    const feedback = document.getElementById("gameFeedback");
    if (!question || !options) return;

    s.hoverLane = -1;
    s.answerIndex = null;
    s.correctIndex = null;
    s.answerCorrect = null;
    s.qLeft = GAME_QTIME;
    s.shotTime = 0;
    if (category) category.textContent = q.category;
    if (progress) progress.textContent = "Вопрос " + (s.idx + 1);
    const arenaStatus = document.getElementById("arenaStatus");
    if (arenaStatus) arenaStatus.textContent = "ВЫБЕРИ ВРАТА";
    if (feedback) {
      feedback.className = "game-feedback";
      feedback.innerHTML = "";
    }
    question.innerHTML = q.prompt;
    options.innerHTML = q.options.map((option, index) =>
      '<button type="button" class="game-option" data-game-answer="' + index + '">' +
        '<span class="go-key">' + (index + 1) + "</span>" +
        '<span class="go-text">' + option + "</span>" +
      "</button>"
    ).join("");
    Array.from(options.querySelectorAll(".game-option")).forEach((btn, index) => {
      const selectLane = () => {
        if (gameState && !gameState.locked) gameState.hoverLane = index;
      };
      btn.addEventListener("mouseenter", selectLane);
      btn.addEventListener("focus", selectLane);
    });
    updateGameHud();
    typesetMath(document.getElementById("gameStage"));
  }

  function updateGameHud() {
    const s = gameState;
    if (!s) return;
    const timeEl = document.getElementById("gameTime");
    const scoreEl = document.getElementById("gameScore");
    const streakEl = document.getElementById("gameStreak");
    const livesEl = document.getElementById("gameLives");
    const fillEl = document.getElementById("gameTimeFill");
    const timerBox = document.querySelector(".game-timer");
    const mult = gameStreakMultiplier(s.streak);
    if (timeEl) timeEl.textContent = String(Math.ceil(Math.max(0, s.timeLeft)));
    if (scoreEl) scoreEl.textContent = String(s.score);
    if (streakEl) {
      streakEl.innerHTML = "x" + s.streak + (mult > 1 ? '<small class="hud-mult">&times;' + mult + "</small>" : "");
    }
    const streakCell = document.querySelector(".game-streak");
    if (streakCell) streakCell.classList.toggle("overdrive", mult > 1);
    if (livesEl) {
      let html = "";
      for (let i = 0; i < GAME_LIVES; i++) {
        html += '<span class="game-life' + (i < s.lives ? "" : " lost") + '"></span>';
      }
      if (s.shield) html += '<span class="game-shield" title="Щит активен"></span>';
      livesEl.innerHTML = html;
    }
    if (fillEl) {
      fillEl.style.width = Math.max(0, Math.min(100, (s.timeLeft / GAME_DURATION) * 100)) + "%";
    }
    if (timerBox) timerBox.classList.toggle("danger", s.timeLeft <= 10);
    const qFill = document.getElementById("gameQFill");
    const qBar = document.getElementById("gameQBar");
    if (qFill) qFill.style.width = Math.max(0, Math.min(100, (s.qLeft / GAME_QTIME) * 100)) + "%";
    if (qBar) qBar.classList.toggle("danger", !s.locked && s.qLeft <= 5);
    const arena = document.getElementById("gameArena");
    if (arena) {
      arena.classList.toggle("overdrive", mult > 1);
      arena.classList.toggle("urgent", !s.locked && s.qLeft <= 4);
    }
    const arenaStatus = document.getElementById("arenaStatus");
    if (arenaStatus && !s.locked && !s.ended) {
      if (s.qLeft <= 5) arenaStatus.textContent = "ВРАТА ЗАКРЫВАЮТСЯ · " + Math.ceil(s.qLeft);
      else if (mult > 1) arenaStatus.textContent = "OVERDRIVE ×" + mult + " · ВЫБЕРИ ВРАТА";
      else arenaStatus.textContent = "ВЫБЕРИ ВРАТА";
    }
  }

  function gameTick() {
    const s = gameState;
    if (!s || s.ended) return;
    const now = Date.now();
    if (!s.locked) {
      const dt = (now - s.lastTick) / 1000;
      s.timeLeft = Math.max(0, s.timeLeft - dt);
      s.qLeft = Math.max(0, s.qLeft - dt);
    }
    s.lastTick = now;
    updateGameHud();
    if (!s.locked && s.timeLeft <= 0) {
      endGame("time");
      return;
    }
    if (!s.locked && s.qLeft <= 0) timeoutQuestion();
  }

  function markGameAnswerButtons(q, index, correct) {
    const optionsEl = document.getElementById("gameOptions");
    const buttons = optionsEl ? Array.from(optionsEl.querySelectorAll(".game-option")) : [];
    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.correct) btn.classList.add("correct");
      if (i === index && !correct) btn.classList.add("wrong");
    });
  }

  function registerGameMiss(s, q, chosen) {
    s.streak = 0;
    s.total++;
    const shieldUsed = !!s.shield;
    if (shieldUsed) s.shield = false;
    else s.lives = Math.max(0, s.lives - 1);
    s.mistakes.push({
      prompt: q.prompt,
      chosen: chosen,
      correct: q.options[q.correct],
      explain: q.explain || "",
      category: q.category
    });
    return { shieldUsed: shieldUsed };
  }

  function scheduleNextGameQuestion(s, delay) {
    if (s.lives <= 0) {
      s.nextId = setTimeout(() => endGame("lives"), 1100);
      return;
    }
    s.nextId = setTimeout(() => {
      s.nextId = null;
      if (!gameState || gameState !== s || s.ended) return;
      s.idx++;
      if (s.idx >= s.pool.length) {
        endGame("pool");
        return;
      }
      s.locked = false;
      s.lastTick = Date.now();
      renderGameQuestion();
    }, delay);
  }

  function timeoutQuestion() {
    const s = gameState;
    if (!s || s.ended || s.locked) return;
    const q = s.pool[s.idx];
    if (!q) return;
    s.locked = true;
    s.hoverLane = -1;
    s.answerIndex = null;
    s.correctIndex = q.correct;
    s.answerCorrect = false;
    s.shake = 1;
    const miss = registerGameMiss(s, q, "Время вышло");
    markGameAnswerButtons(q, -1, false);
    const arenaStatus = document.getElementById("arenaStatus");
    if (arenaStatus) {
      arenaStatus.textContent = "ВРЕМЯ ВЫШЛО · " + (miss.shieldUsed ? "ЩИТ ПОГЛОТИЛ УДАР" : "−1 ЖИЗНЬ");
    }
    const feedback = document.getElementById("gameFeedback");
    if (feedback) {
      feedback.className = "game-feedback show bad";
      feedback.innerHTML = "<strong>Время вышло" + (miss.shieldUsed ? " · щит поглотил удар" : " · −1 жизнь") + "</strong>" +
        '<div class="game-feedback-tags"><span class="fb-tag bad">врата закрылись</span></div>' +
        (q.explain ? '<div class="game-explain">' + escapeHtml(q.explain) + "</div>" : "");
    }
    updateGameHud();
    scheduleNextGameQuestion(s, 1300);
  }

  function answerGame(index) {
    const s = gameState;
    if (!s || s.ended || s.locked) return;
    const q = s.pool[s.idx];
    if (!q || index < 0 || index >= q.options.length) return;
    s.locked = true;
    const correct = index === q.correct;
    s.hoverLane = index;
    s.answerIndex = index;
    s.correctIndex = q.correct;
    s.answerCorrect = correct;
    s.shotTime = 0.001;
    s.shotLane = index;
    s.shotCorrect = correct;
    if (!correct) s.shake = 1;
    let gain = 0;
    let speed = 0;
    let mult = 1;
    let shieldGained = false;
    let shieldUsed = false;
    if (correct) {
      s.total++;
      s.correct++;
      s.streak++;
      if (s.streak > s.bestStreak) s.bestStreak = s.streak;
      mult = gameStreakMultiplier(s.streak);
      speed = gameSpeedBonus(s.qLeft);
      gain = Math.round((gameQuestionBase(q) + speed) * mult);
      s.score += gain;
      if (s.streak % GAME_MULT_STEP === 0 && !s.shield) {
        s.shield = true;
        shieldGained = true;
      }
    } else {
      const miss = registerGameMiss(s, q, q.options[index]);
      shieldUsed = miss.shieldUsed;
    }

    markGameAnswerButtons(q, index, correct);

    const arenaStatus = document.getElementById("arenaStatus");
    if (arenaStatus) {
      arenaStatus.textContent = correct
        ? "ВЕРНО · +" + gain + (mult > 1 ? " · ×" + mult : "")
        : "ОШИБКА · " + (shieldUsed ? "ЩИТ ПОГЛОТИЛ УДАР" : "−1 ЖИЗНЬ");
    }
    const feedback = document.getElementById("gameFeedback");
    let tags = "";
    if (correct) {
      const chips = [];
      if (mult > 1) chips.push('<span class="fb-tag hot">&times;' + mult + " overdrive</span>");
      if (speed > 0) chips.push('<span class="fb-tag">быстро +' + speed + "</span>");
      if (shieldGained) chips.push('<span class="fb-tag shield">щит +1</span>');
      if (chips.length) tags = '<div class="game-feedback-tags">' + chips.join("") + "</div>";
    } else if (shieldUsed) {
      tags = '<div class="game-feedback-tags"><span class="fb-tag shield">щит поглотил удар</span></div>';
    }
    if (feedback) {
      feedback.className = "game-feedback show " + (correct ? "ok" : "bad");
      feedback.innerHTML = "<strong>" +
        (correct ? "Верно! +" + gain : (shieldUsed ? "Неверно · щит поглотил удар" : "Неверно · −1 жизнь")) +
        "</strong>" + tags +
        (q.explain ? '<div class="game-explain">' + escapeHtml(q.explain) + "</div>" : "");
    }
    updateGameHud();
    scheduleNextGameQuestion(s, correct ? 800 : 1100);
  }

  function endGame(reason) {
    const s = gameState;
    if (!s || s.ended) return;
    s.ended = true;
    stopGame3D();
    if (s.timerId) {
      clearInterval(s.timerId);
      s.timerId = null;
    }
    if (s.nextId) {
      clearTimeout(s.nextId);
      s.nextId = null;
    }
    const isRecord = s.score > gameRecord.best;
    gameRecord.games = (gameRecord.games || 0) + 1;
    gameRecord.totalAnswered = (gameRecord.totalAnswered || 0) + s.total;
    gameRecord.totalCorrect = (gameRecord.totalCorrect || 0) + s.correct;
    if (s.bestStreak > gameRecord.bestStreak) gameRecord.bestStreak = s.bestStreak;
    if (isRecord) gameRecord.best = s.score;
    saveGameRecord();
    renderGameResult(s, reason, isRecord);
  }

  function renderGameResult(s, reason, isRecord) {
    const accuracy = s.total ? Math.round((s.correct / s.total) * 100) : 0;
    const reasonText = reason === "lives"
      ? "Жизни закончились"
      : (reason === "pool" ? "Все вопросы пройдены" : "Время вышло");
    const mistakesHtml = s.mistakes.length
      ? s.mistakes.slice(0, 8).map((m) =>
          '<div class="game-mistake">' +
            '<div class="game-mistake-q">' + m.prompt + "</div>" +
            '<div class="game-mistake-row"><span class="gml bad">Твой ответ</span><span class="gmv">' + m.chosen + "</span></div>" +
            '<div class="game-mistake-row"><span class="gml ok">Верно</span><span class="gmv">' + m.correct + "</span></div>" +
            (m.explain ? '<p class="game-mistake-explain">' + escapeHtml(m.explain) + "</p>" : "") +
          "</div>"
        ).join("")
      : '<p class="game-perfect">Ошибок нет — чистая победа.</p>';
    const moreMistakes = s.mistakes.length > 8
      ? '<p class="game-more-mistakes">И ещё ' + (s.mistakes.length - 8) + " ошибок в этой попытке.</p>"
      : "";

    document.title = "Результат — Matan Rush";
    window.scrollTo({ top: 0 });

    main.innerHTML =
      '<div class="page game-page">' +
        '<nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Курс</a><span class="sep">/</span><a href="#/game" data-game-home>Игра</a><span class="sep">/</span><span>Результат</span></nav>' +
        '<section class="game-result">' +
          '<span class="lesson-kicker">Финиш &middot; ' + reasonText + "</span>" +
          "<h1 class=\"lesson-title\">" + (isRecord ? "Новый рекорд!" : "Игра окончена") + "</h1>" +
          (isRecord ? '<p class="game-record-note">Лучший результат обновлён.</p>' : "") +
          '<div class="game-result-score"><strong id="gameFinalScore">' + s.score + '</strong><span>очков</span></div>' +
          '<div class="game-result-stats">' +
            '<div><span>Верно</span><strong>' + s.correct + " / " + s.total + "</strong></div>" +
            '<div><span>Точность</span><strong>' + accuracy + "%</strong></div>" +
            '<div><span>Лучшая серия</span><strong>x' + s.bestStreak + "</strong></div>" +
            '<div><span>Рекорд</span><strong>' + gameRecord.best + "</strong></div>" +
          "</div>" +
          '<div class="game-result-actions">' +
            '<button type="button" class="btn btn-primary" data-game-again="' + escapeAttr(s.mode) + '">Играть снова</button>' +
            '<button type="button" class="btn btn-ghost" data-game-menu>Другая категория</button>' +
            '<a class="btn btn-ghost" href="#/cheatsheet">Шпаргалка</a>' +
          "</div>" +
        "</section>" +
        '<section class="game-review">' +
          '<h2 class="section-title">Разбор ошибок <span>' + s.mistakes.length + "</span></h2>" +
          '<div class="game-mistakes">' + mistakesHtml + "</div>" +
          moreMistakes +
        "</section>" +
      "</div>";

    clearActiveLinks();
    if (gameLink) gameLink.classList.add("active");
    updateProgressUI();
    closeMobile();
    typesetMath(main);

    main.querySelectorAll("[data-game-again]").forEach((btn) => {
      btn.addEventListener("click", () => startGame(btn.dataset.gameAgain));
    });
    const menuBtn = main.querySelector("[data-game-menu]");
    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        leaveGame();
        renderGame();
      });
    }
    const homeLink = main.querySelector("[data-game-home]");
    if (homeLink) {
      homeLink.addEventListener("click", (event) => {
        event.preventDefault();
        leaveGame();
        renderGame();
      });
    }
  }

  /* ---------- Matan Rush 3D ---------- */

  const GAME_VS_BOX =
    "attribute vec3 aPos;" +
    "attribute vec3 aNormal;" +
    "uniform mat4 uModel;" +
    "uniform mat4 uViewProj;" +
    "uniform mat3 uNormalMat;" +
    "varying vec3 vNormal;" +
    "varying vec3 vWorld;" +
    "void main() {" +
      "vec4 world = uModel * vec4(aPos, 1.0);" +
      "vWorld = world.xyz;" +
      "vNormal = normalize(uNormalMat * aNormal);" +
      "gl_Position = uViewProj * world;" +
    "}";

  const GAME_FS_BOX =
    "precision mediump float;" +
    "uniform vec3 uColor;" +
    "uniform float uGlow;" +
    "varying vec3 vNormal;" +
    "varying vec3 vWorld;" +
    "void main() {" +
      "vec3 n = normalize(vNormal);" +
      "vec3 light = normalize(vec3(0.35, 0.9, 0.55));" +
      "float diff = max(dot(n, light), 0.0);" +
      "float rim = pow(1.0 - max(dot(n, normalize(vec3(0.0, 0.2, 1.0))), 0.0), 2.0);" +
      "float shade = 0.28 + 0.58 * diff + 0.28 * rim;" +
      "vec3 col = uColor * shade + uColor * uGlow * 0.65;" +
      "float dist = length(vWorld - vec3(0.0, 1.4, -2.0));" +
      "float fog = clamp(1.0 - (dist - 8.0) / 20.0, 0.12, 1.0);" +
      "gl_FragColor = vec4(mix(vec3(0.02, 0.025, 0.032), col, fog), 1.0);" +
    "}";

  const GAME_VS_GRID =
    "attribute vec3 aPos;" +
    "uniform mat4 uViewProj;" +
    "varying vec3 vWorld;" +
    "void main() {" +
      "vWorld = aPos;" +
      "gl_Position = uViewProj * vec4(aPos, 1.0);" +
    "}";

  const GAME_FS_GRID =
    "precision mediump float;" +
    "varying vec3 vWorld;" +
    "void main() {" +
      "float gx = smoothstep(0.46, 0.5, abs(fract(vWorld.x + 0.5) - 0.5));" +
      "float gz = smoothstep(0.46, 0.5, abs(fract(vWorld.z + 0.5) - 0.5));" +
      "float line = max(gx, gz);" +
      "float d = length(vWorld.xz - vec2(0.0, -3.0));" +
      "float fade = exp(-d * 0.055);" +
      "vec3 base = vec3(0.022, 0.027, 0.034);" +
      "vec3 glow = vec3(0.85, 0.996, 0.114);" +
      "gl_FragColor = vec4(mix(base, glow, line * 0.42 * fade), 1.0);" +
    "}";

  const GAME_VS_STARS =
    "attribute vec3 aPos;" +
    "attribute float aSize;" +
    "attribute float aTint;" +
    "uniform mat4 uViewProj;" +
    "uniform float uTime;" +
    "uniform float uPixelRatio;" +
    "varying float vTint;" +
    "void main() {" +
      "vec3 p = aPos;" +
      "p.z = mod(aPos.z + uTime * (1.6 + aSize * 2.4) + 24.0, 34.0) - 27.0;" +
      "vec4 clip = uViewProj * vec4(p, 1.0);" +
      "gl_Position = clip;" +
      "gl_PointSize = clamp((1.0 + aSize * 2.8) * 18.0 / max(3.0, clip.w), 1.0, 4.5) * uPixelRatio;" +
      "vTint = aTint;" +
    "}";

  const GAME_FS_STARS =
    "precision mediump float;" +
    "varying float vTint;" +
    "void main() {" +
      "vec2 d = gl_PointCoord - vec2(0.5);" +
      "if (dot(d, d) > 0.25) discard;" +
      "vec3 c = mix(vec3(0.78, 0.82, 0.75), vec3(0.85, 0.996, 0.114), vTint);" +
      "gl_FragColor = vec4(c, 0.72);" +
    "}";

  function m4Identity() {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }

  function m4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[r] * b[c * 4] +
          a[4 + r] * b[c * 4 + 1] +
          a[8 + r] * b[c * 4 + 2] +
          a[12 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function m4Perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function v3Cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function v3Normalize(v) {
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  function v3Dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function m4LookAt(eye, target, up) {
    const z = v3Normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
    const x = v3Normalize(v3Cross(up, z));
    const y = v3Cross(z, x);
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -v3Dot(x, eye), -v3Dot(y, eye), -v3Dot(z, eye), 1
    ]);
  }

  function m4Translate(x, y, z) {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  }

  function m4Scale(x, y, z) {
    return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  }

  function m4RotX(a) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  }

  function m4RotY(a) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  }

  function m4Model(pos, scale, rot) {
    let m = m4Translate(pos[0], pos[1], pos[2]);
    if (rot) {
      if (rot.y) m = m4Multiply(m, m4RotY(rot.y));
      if (rot.x) m = m4Multiply(m, m4RotX(rot.x));
    }
    return m4Multiply(m, m4Scale(scale[0], scale[1], scale[2]));
  }

  function m3FromM4(m) {
    return new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
  }

  function projectPoint3D(p, vp, width, height) {
    const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
    const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
    const z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14];
    const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    if (w <= 0.001) return null;
    return {
      x: (x / w * 0.5 + 0.5) * width,
      y: (1 - (y / w * 0.5 + 0.5)) * height,
      z: z / w
    };
  }

  function game3dCompile(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error("3D shader error: " + log);
    }
    return shader;
  }

  function game3dProgram(gl, vsSource, fsSource) {
    const vs = game3dCompile(gl, gl.VERTEX_SHADER, vsSource);
    const fs = game3dCompile(gl, gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error("3D link error: " + log);
    }
    return program;
  }

  function game3dBoxData() {
    const faces = [
      { n: [0, 0, 1], v: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]] },
      { n: [0, 0, -1], v: [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]] },
      { n: [1, 0, 0], v: [[0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]] },
      { n: [-1, 0, 0], v: [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]] },
      { n: [0, 1, 0], v: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] },
      { n: [0, -1, 0], v: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] }
    ];
    const verts = [];
    const indices = [];
    faces.forEach((face, fi) => {
      face.v.forEach((v) => {
        verts.push(v[0], v[1], v[2], face.n[0], face.n[1], face.n[2]);
      });
      const o = fi * 4;
      indices.push(o, o + 1, o + 2, o, o + 2, o + 3);
    });
    return { verts: new Float32Array(verts), indices: new Uint16Array(indices) };
  }

  function startGame3D(canvas) {
    stopGame3D();
    let gl = null;
    try {
      gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "high-performance" }) ||
        canvas.getContext("experimental-webgl");
    } catch (e) {
      gl = null;
    }
    if (!gl) {
      if (canvas.parentElement) canvas.parentElement.classList.add("no-webgl");
      return;
    }

    let ctx;
    try {
      const boxProg = game3dProgram(gl, GAME_VS_BOX, GAME_FS_BOX);
      const gridProg = game3dProgram(gl, GAME_VS_GRID, GAME_FS_GRID);
      const starsProg = game3dProgram(gl, GAME_VS_STARS, GAME_FS_STARS);

      const box = {
        prog: boxProg,
        aPos: gl.getAttribLocation(boxProg, "aPos"),
        aNormal: gl.getAttribLocation(boxProg, "aNormal"),
        uModel: gl.getUniformLocation(boxProg, "uModel"),
        uViewProj: gl.getUniformLocation(boxProg, "uViewProj"),
        uNormalMat: gl.getUniformLocation(boxProg, "uNormalMat"),
        uColor: gl.getUniformLocation(boxProg, "uColor"),
        uGlow: gl.getUniformLocation(boxProg, "uGlow")
      };
      const grid = {
        prog: gridProg,
        aPos: gl.getAttribLocation(gridProg, "aPos"),
        uViewProj: gl.getUniformLocation(gridProg, "uViewProj")
      };
      const stars = {
        prog: starsProg,
        aPos: gl.getAttribLocation(starsProg, "aPos"),
        aSize: gl.getAttribLocation(starsProg, "aSize"),
        aTint: gl.getAttribLocation(starsProg, "aTint"),
        uViewProj: gl.getUniformLocation(starsProg, "uViewProj"),
        uTime: gl.getUniformLocation(starsProg, "uTime"),
        uPixelRatio: gl.getUniformLocation(starsProg, "uPixelRatio")
      };

      const cube = game3dBoxData();
      const boxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, boxBuf);
      gl.bufferData(gl.ARRAY_BUFFER, cube.verts, gl.STATIC_DRAW);
      const boxIdx = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, boxIdx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, cube.indices, gl.STATIC_DRAW);

      const gridBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, gridBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -16, 0, 8, 16, 0, 8, 16, 0, -26,
        -16, 0, 8, 16, 0, -26, -16, 0, -26
      ]), gl.STATIC_DRAW);

      const starCount = 190;
      const starData = new Float32Array(starCount * 5);
      for (let i = 0; i < starCount; i++) {
        starData[i * 5] = (Math.random() - 0.5) * 30;
        starData[i * 5 + 1] = 0.25 + Math.random() * 8.5;
        starData[i * 5 + 2] = Math.random() * 34 - 27;
        starData[i * 5 + 3] = Math.random();
        starData[i * 5 + 4] = Math.random() < 0.22 ? 1 : 0;
      }
      const starBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, starBuf);
      gl.bufferData(gl.ARRAY_BUFFER, starData, gl.STATIC_DRAW);

      ctx = {
        gl: gl,
        canvas: canvas,
        box: box,
        grid: grid,
        stars: stars,
        boxBuf: boxBuf,
        boxIdx: boxIdx,
        gridBuf: gridBuf,
        starBuf: starBuf,
        starCount: starCount,
        labels: Array.from((canvas.parentElement || document).querySelectorAll(".arena-label")),
        raf: 0,
        observer: null,
        onResize: null,
        width: 0,
        height: 0,
        dpr: 1,
        last: 0,
        time: 0
      };
    } catch (e) {
      if (canvas.parentElement) canvas.parentElement.classList.add("no-webgl");
      return;
    }

    game3d = ctx;
    ctx.onResize = () => resizeGame3D(ctx);
    window.addEventListener("resize", ctx.onResize);
    if (window.ResizeObserver) {
      ctx.observer = new ResizeObserver(ctx.onResize);
      ctx.observer.observe(canvas.parentElement);
    }
    resizeGame3D(ctx);

    const loop = (now) => {
      if (game3d !== ctx) return;
      ctx.raf = requestAnimationFrame(loop);
      renderGame3D(ctx, now);
    };
    ctx.raf = requestAnimationFrame(loop);
  }

  function stopGame3D() {
    if (!game3d) return;
    if (game3d.raf) cancelAnimationFrame(game3d.raf);
    if (game3d.observer) game3d.observer.disconnect();
    if (game3d.onResize) window.removeEventListener("resize", game3d.onResize);
    game3d = null;
  }

  function resizeGame3D(ctx) {
    if (!ctx || !ctx.canvas) return { width: 1, height: 1 };
    const rect = ctx.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (ctx.width !== width || ctx.height !== height || ctx.dpr !== dpr) {
      ctx.width = width;
      ctx.height = height;
      ctx.dpr = dpr;
      ctx.canvas.width = Math.round(width * dpr);
      ctx.canvas.height = Math.round(height * dpr);
      ctx.gl.viewport(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
    return { width: width, height: height };
  }

  function drawGameBox(ctx, model, color, glow) {
    const gl = ctx.gl;
    gl.uniformMatrix4fv(ctx.box.uModel, false, model);
    gl.uniformMatrix3fv(ctx.box.uNormalMat, false, m3FromM4(model));
    gl.uniform3f(ctx.box.uColor, color[0], color[1], color[2]);
    gl.uniform1f(ctx.box.uGlow, glow || 0);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
  }

  function renderGame3D(ctx, now) {
    const gl = ctx.gl;
    const s = gameState;
    if (!s) return;
    const firstFrame = ctx.last === 0;
    const dt = firstFrame ? 0.016 : Math.min(0.05, Math.max(0.001, (now - ctx.last) / 1000));
    ctx.last = now;
    ctx.time += dt;
    const t = ctx.time;
    const overdrive = s.streak >= GAME_MULT_STEP;

    const size = resizeGame3D(ctx);
    const width = size.width;
    const height = size.height;
    const aspect = width / height;

    s.shake = Math.max(0, s.shake * Math.exp(-dt * 7));
    if (s.shotTime > 0) {
      s.shotTime += dt;
      if (s.shotTime > 0.75) s.shotTime = 0;
    }
    const targetX = s.locked && s.answerIndex !== null
      ? GAME_LANES[s.answerIndex]
      : (s.hoverLane >= 0 ? GAME_LANES[s.hoverLane] : 0);
    s.shipX += (targetX - s.shipX) * Math.min(1, dt * (s.locked ? 14 : 7));

    const shakeX = Math.sin(t * 70) * 0.16 * s.shake;
    const shakeY = Math.cos(t * 63) * 0.08 * s.shake;
    const eye = [
      shakeX + Math.sin(t * (overdrive ? 1.1 : 0.35)) * (overdrive ? 0.3 : 0.22),
      2.6 + shakeY,
      7.8
    ];
    const target = [0, 1.15, -4.2];
    const view = m4LookAt(eye, target, [0, 1, 0]);
    const proj = m4Perspective(52 * Math.PI / 180, aspect, 0.1, 60);
    const vp = m4Multiply(proj, view);

    gl.viewport(0, 0, ctx.canvas.width, ctx.canvas.height);
    gl.clearColor(0.02, 0.025, 0.032, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);

    gl.useProgram(ctx.grid.prog);
    gl.uniformMatrix4fv(ctx.grid.uViewProj, false, vp);
    gl.bindBuffer(gl.ARRAY_BUFFER, ctx.gridBuf);
    gl.enableVertexAttribArray(ctx.grid.aPos);
    gl.vertexAttribPointer(ctx.grid.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    gl.useProgram(ctx.box.prog);
    gl.uniformMatrix4fv(ctx.box.uViewProj, false, vp);
    gl.bindBuffer(gl.ARRAY_BUFFER, ctx.boxBuf);
    gl.enableVertexAttribArray(ctx.box.aPos);
    gl.vertexAttribPointer(ctx.box.aPos, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(ctx.box.aNormal);
    gl.vertexAttribPointer(ctx.box.aNormal, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ctx.boxIdx);

    for (let i = 0; i < 4; i++) {
      let state = "idle";
      if (s.locked) {
        if (i === s.correctIndex) state = "correct";
        else if (i === s.answerIndex) state = "wrong";
        else state = "dim";
      } else if (i === s.hoverLane) {
        state = "hover";
      }
      let color = overdrive ? [0.52, 0.64, 0.13] : [0.42, 0.5, 0.1];
      let glow = (overdrive ? 0.28 : 0.18) + 0.08 * Math.sin(t * (overdrive ? 3.2 : 2) + i);
      if (state === "hover") {
        color = [0.85, 0.996, 0.114];
        glow = 0.62 + 0.16 * Math.sin(t * 8 + i);
      } else if (state === "correct") {
        color = [0.85, 1.0, 0.114];
        glow = 0.85 + 0.2 * Math.sin(t * 12);
      } else if (state === "wrong") {
        color = [0.98, 0.3, 0.2];
        glow = 0.72;
      } else if (state === "dim") {
        color = [0.15, 0.18, 0.15];
        glow = 0.04;
      }
      const gx = GAME_LANES[i] + Math.sin(t * 0.8 + i) * 0.015 +
        (state === "wrong" ? Math.sin(t * 60) * 0.05 * s.shake : 0);
      const pump = state === "correct"
        ? 1 + Math.sin(t * 10) * 0.06
        : (state === "hover" ? 1 + Math.sin(t * 7) * 0.025 : 1);
      const gz = -6.0;
      drawGameBox(ctx, m4Model([gx - 0.86, 1.35, gz], [0.22, 2.7 * pump, 0.24]), color, glow);
      drawGameBox(ctx, m4Model([gx + 0.86, 1.35, gz], [0.22, 2.7 * pump, 0.24]), color, glow);
      drawGameBox(ctx, m4Model([gx, 2.75, gz], [1.94, 0.22, 0.24]), color, glow);
      drawGameBox(ctx, m4Model([gx, 0.055, gz + 0.45], [2.2, 0.09, 0.55]), color, glow * 0.8);
      drawGameBox(ctx, m4Model([gx, 3.02, gz], [0.16, 0.16, 0.16]), color, glow + 0.25);
    }

    const shipX = s.shipX;
    const shipY = 0.6 + Math.sin(t * 2.2) * 0.04;
    const shipZ = 1.25;
    const shipColor = s.locked && s.answerCorrect === false
      ? [0.86, 0.82, 0.74]
      : (overdrive ? [0.93, 1.0, 0.32] : [0.85, 0.996, 0.114]);
    const wingColor = s.locked && s.answerCorrect === false
      ? [0.55, 0.52, 0.48]
      : (overdrive ? [0.66, 0.8, 0.16] : [0.55, 0.68, 0.1]);
    const shipGlow = overdrive ? 0.74 : 0.45;
    drawGameBox(ctx, m4Model([shipX, shipY, shipZ], [0.36, 0.18, 0.9]), shipColor, shipGlow);
    drawGameBox(ctx, m4Model([shipX, shipY - 0.01, shipZ + 0.24], [1.18, 0.06, 0.38]), wingColor, overdrive ? 0.4 : 0.22);
    drawGameBox(ctx, m4Model([shipX, shipY + 0.03, shipZ - 0.56], [0.2, 0.12, 0.32]), shipColor, overdrive ? 0.85 : 0.55);
    drawGameBox(ctx, m4Model([shipX - 0.22, shipY + 0.02, shipZ + 0.54], [0.11, 0.12, 0.16]), [1.0, 0.55, 0.18], overdrive ? 0.9 : 0.6);
    drawGameBox(ctx, m4Model([shipX + 0.22, shipY + 0.02, shipZ + 0.54], [0.11, 0.12, 0.16]), [1.0, 0.55, 0.18], overdrive ? 0.9 : 0.6);

    if (s.shotTime > 0 && s.locked) {
      const st = s.shotTime;
      const laneX = GAME_LANES[Math.max(0, Math.min(3, s.shotLane))];
      const start = [shipX, shipY + 0.04, shipZ - 0.55];
      const end = [laneX, 1.25, -5.75];
      const dx = end[0] - start[0];
      const dy = end[1] - start[1];
      const dz = end[2] - start[2];
      const fullLen = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const reach = Math.min(1, st / 0.14);
      const live = st < 0.42 ? 1 : Math.max(0, 1 - (st - 0.42) / 0.18);
      const len = fullLen * reach;
      if (len > 0.05 && live > 0.01) {
        const f = len / fullLen;
        const cx = start[0] + dx * f * 0.5;
        const cy = start[1] + dy * f * 0.5;
        const cz = start[2] + dz * f * 0.5;
        const yaw = Math.atan2(dx, dz);
        const beamColor = s.shotCorrect ? [0.85, 0.996, 0.114] : [1.0, 0.34, 0.22];
        drawGameBox(ctx, m4Model([cx, cy, cz], [0.075 * live, 0.075 * live, len], { y: yaw }), beamColor, 1.5);
      }
      if (st > 0.05 && st < 0.62) {
        const bt = (st - 0.05) / 0.57;
        const sparkColor = s.shotCorrect ? [0.85, 0.996, 0.114] : [1.0, 0.34, 0.22];
        for (let k = 0; k < 10; k++) {
          const ang = k * (Math.PI * 2 / 10) + 0.4;
          const dist = 0.22 + bt * 0.95;
          const sz = 0.13 * (1 - bt * 0.78);
          if (sz <= 0.012) continue;
          const px = laneX + Math.cos(ang) * dist;
          const py = 1.45 + Math.sin(ang * 1.7) * dist * 0.8 + bt * 0.25;
          const pz = -5.7 + Math.sin(ang) * dist * 0.35;
          drawGameBox(ctx, m4Model([px, py, pz], [sz, sz, sz]), sparkColor, 1.1);
        }
      }
    }

    gl.useProgram(ctx.stars.prog);
    gl.uniformMatrix4fv(ctx.stars.uViewProj, false, vp);
    gl.uniform1f(ctx.stars.uTime, t * (overdrive ? 2.2 : 1));
    gl.uniform1f(ctx.stars.uPixelRatio, ctx.dpr);
    gl.bindBuffer(gl.ARRAY_BUFFER, ctx.starBuf);
    gl.enableVertexAttribArray(ctx.stars.aPos);
    gl.vertexAttribPointer(ctx.stars.aPos, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(ctx.stars.aSize);
    gl.vertexAttribPointer(ctx.stars.aSize, 1, gl.FLOAT, false, 20, 12);
    gl.enableVertexAttribArray(ctx.stars.aTint);
    gl.vertexAttribPointer(ctx.stars.aTint, 1, gl.FLOAT, false, 20, 16);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawArrays(gl.POINTS, 0, ctx.starCount);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    ctx.labels.forEach((label, i) => {
      const point = projectPoint3D([GAME_LANES[i], 3.28, -6.0], vp, width, height);
      if (!point) {
        label.style.opacity = "0";
        return;
      }
      let state = "idle";
      if (s.locked) {
        if (i === s.correctIndex) state = "correct";
        else if (i === s.answerIndex) state = "wrong";
        else state = "dim";
      } else if (i === s.hoverLane) {
        state = "hover";
      }
      label.className = "arena-label " + state;
      label.style.transform = "translate(" + point.x.toFixed(1) + "px," + point.y.toFixed(1) + "px) translate(-50%, -50%)";
      label.style.opacity = state === "dim" ? "0.25" : "1";
    });
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function escapeAttr(s) {
    return escapeHtml(String(s)).replace(/'/g, "&#39;");
  }

  /* ---------- routing ---------- */

  function route() {
    const hash = location.hash || "#/";
    resetAnkiRuntime();
    if (hash !== "#/game") leaveGame();
    if (hash === "#/game") {
      renderGame();
      return;
    }
    if (hash === "#/tickets") {
      renderTickets();
      return;
    }
    if (hash === "#/tasks") {
      renderTasks();
      return;
    }
    if (hash === "#/cheatsheet") {
      renderCheatsheet();
      return;
    }
    if (hash.indexOf("#/lesson/") === 0) {
      const id = decodeURIComponent(hash.slice("#/lesson/".length));
      const item = flat.find((x) => x.lesson.id === id);
      if (item) {
        renderLesson(item);
        return;
      }
    }
    renderHome();
  }

  /* ---------- search ---------- */

  searchInput.addEventListener("input", () => {
    filterNav(searchInput.value);
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const first = nav.querySelector(".nav-lesson:not(.hidden)");
      if (first) {
        location.hash = first.getAttribute("href");
        closeMobile();
        searchInput.blur();
      }
    }
    if (event.key === "Escape") {
      searchInput.value = "";
      filterNav("");
      searchInput.blur();
    }
  });

  /* ---------- reset ---------- */

  resetBtn.addEventListener("click", () => {
    if (!completed.size && !solvedTasks.size && !knownTableRows.size && !Object.keys(ankiState).length && !gameRecord.games) {
      toast("Прогресс и так пуст");
      return;
    }
    if (!window.confirm("Сбросить весь прогресс, решённые задачи, выученные формулы, расписание Anki и рекорд игры?")) return;
    completed = new Set();
    solvedTasks = new Set();
    knownTableRows = new Set();
    ankiState = {};
    ankiDeckId = "derivatives";
    resetAnkiRuntime();
    gameRecord = defaultGameRecord();
    saveProgress();
    saveSolved();
    saveTableProgress();
    saveAnkiState();
    try {
      localStorage.removeItem(STORAGE_LAST);
      localStorage.removeItem(STORAGE_GAME);
    } catch (e) { /* ignore */ }
    leaveGame();
    currentTicketIndex = null;
    route();
    toast("Прогресс сброшен");
  });

  /* ---------- keyboard ---------- */

  function ankiShortcutAllowed(event) {
    if (!ankiCurrentKey || !ankiPanelInView()) return false;
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return false;
    const active = document.activeElement;
    if (!active || active === document.body) return true;
    const tag = active.tagName || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || active.isContentEditable) return false;
    if (active.closest && active.closest("#ankiPanel")) return true;
    if (active.closest && active.closest("button, a, summary, [role='button']")) return false;
    return true;
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobile();
    if (location.hash === "#/game" && gameState && !gameState.ended && !gameState.locked) {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag !== "INPUT" && tag !== "TEXTAREA") {
        const index = Number(event.key) - 1;
        if (event.key >= "1" && event.key <= "4" && index >= 0) {
          event.preventDefault();
          answerGame(index);
          return;
        }
      }
    }
    if (ankiShortcutAllowed(event)) {
      if (!ankiRevealed && (event.key === " " || event.code === "Space")) {
        event.preventDefault();
        revealAnkiCard();
        return;
      }
      if (ankiRevealed && event.key >= "1" && event.key <= "4") {
        event.preventDefault();
        rateAnkiCard(ANKI_GRADE_IDS[Number(event.key) - 1]);
        return;
      }
    }
    if (event.key === "/" && document.activeElement !== searchInput) {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag !== "INPUT" && tag !== "TEXTAREA") {
        event.preventDefault();
        searchInput.focus();
      }
    }
  });

  window.addEventListener("hashchange", route);

  if (gameLink) {
    gameLink.addEventListener("click", (event) => {
      if (location.hash === "#/game") {
        event.preventDefault();
        leaveGame();
        renderGame();
      }
    });
  }

  /* ---------- boot ---------- */

  buildSidebar();
  updateProgressUI();
  route();
})();
