/* AL2027 Pulse — Main Application Controller */

(function () {
  "use strict";

  const STORE = window.AL_STORE;
  const DATA = window.AL_DATA;
  const CHARTS = window.AL_CHARTS;
  const TIMER = window.AL_TIMER;

  const appState = {
    user: null,
    data: null,
    view: "dashboard",
    authMode: "login",
    obStream: "Physical Science",
    obSubjects: [...DATA.STREAMS["Physical Science"].defaultSubjects],
    dashRange: 7,
    analyticsRange: 7,
    sylActiveSubject: "",
    sylFilter: "all",
    sylSearch: "",
    logsFilterSubj: "all",
    logsSearch: "",
    paperChartSubj: "all",
    paperMetric: "total",
    paperTableFilter: "all",
    countdownTimerId: null
  };

  const RING_CIRCUMFERENCE = 2 * Math.PI * 114;

  const ICONS = {
    sun: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    flame: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2s.5 3.5-2 6c0 0-1.2-1.8-1-3.5C7.2 7 5 10.4 5 13.7 5 18 8.2 21.5 12.2 21.5c3.9 0 6.8-3 6.8-7.2 0-4.4-3-7.6-5.5-12.3Z"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    star: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    starFill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    edit: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    atom: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>`,
    leaf: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    briefcase: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`,
    book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>`,
    cpu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`
  };

  const VIEW_TITLES = {
    dashboard: "Dashboard",
    timer: "Study Timer",
    analytics: "Analytics & Logs",
    syllabus: "Syllabus Tracker",
    papers: "Past Paper Marks",
    settings: "Profile & Settings"
  };

  function $(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function toast(message, type = "ok") {
    const wrap = $("toast-container");
    const el = document.createElement("div");
    el.className = `toast ${type === "error" ? "error" : ""}`;
    el.innerHTML = `<span style="color:${type === "error" ? "#fb7185" : "#5eead4"};font-weight:800;">${type === "error" ? "!" : "✓"}</span><span>${esc(message)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function openModal(id) { $(id).classList.remove("hidden"); }
  function closeModal(id) { $(id).classList.add("hidden"); }

  function updateThemeIcons() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    document.querySelectorAll('[data-action="toggle-theme"]').forEach(btn => {
      if (btn.classList.contains("btn-icon")) {
        btn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
        btn.title = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
      }
    });
  }

  function toggleTheme() {
    const curr = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = curr === "dark" ? "light" : "dark";
    STORE.setTheme(next);
    updateThemeIcons();
    if (appState.user && appState.user.onboarded) {
      renderCurrentCharts();
    }
    toast(`Switched to ${next === "dark" ? "Dark" : "Light"} Mode`);
  }

  function subjectColor(subj) {
    const idx = appState.user ? appState.user.subjects.indexOf(subj) : 0;
    return DATA.SUBJECT_COLORS[Math.max(0, idx) % 3];
  }

  function subjectHex(subj) {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const idx = appState.user ? appState.user.subjects.indexOf(subj) : 0;
    return (isDark ? DATA.SUBJECT_HEX.dark : DATA.SUBJECT_HEX.light)[Math.max(0, idx) % 3];
  }

  function saveData() {
    if (appState.user && appState.data) {
      STORE.saveUserData(appState.user.id, appState.data);
    }
  }

  /* ---------------- Auth & Onboarding ---------------- */
  function routeScreen() {
    CHARTS.hideTooltip();
    const user = STORE.getCurrentUser();
    appState.user = user;

    $("auth-view").classList.add("hidden");
    $("onboard-view").classList.add("hidden");
    $("app-shell").classList.add("hidden");

    if (!user) {
      stopCountdown();
      $("auth-view").classList.remove("hidden");
      return;
    }

    if (!user.onboarded) {
      stopCountdown();
      appState.obStream = user.stream || "Physical Science";
      appState.obSubjects = [...(DATA.STREAMS[appState.obStream]?.defaultSubjects || DATA.STREAMS["Physical Science"].defaultSubjects)];
      renderOnboarding();
      $("onboard-view").classList.remove("hidden");
      return;
    }

    appState.data = STORE.getUserData(user);
    if (!appState.sylActiveSubject || !user.subjects.includes(appState.sylActiveSubject)) {
      appState.sylActiveSubject = user.subjects[0];
    }

    // Seed timer defaults with user's subject/unit if unset or invalid
    const tSnap = TIMER.getSnapshot();
    if (!user.subjects.includes(tSnap.subject)) {
      const s0 = user.subjects[0];
      const u0 = (appState.data.syllabus[s0] || [])[0]?.title || "";
      TIMER.setConfig({ subject: s0, unit: u0 });
    }

    $("app-shell").classList.remove("hidden");
    syncSidebarProfile();
    populateAllSelects();
    switchView(appState.view || "dashboard");
    startCountdown();
  }

  function setAuthMode(mode) {
    appState.authMode = mode;
    const isSignup = mode === "signup";
    $("tab-login").classList.toggle("active", !isSignup);
    $("tab-signup").classList.toggle("active", isSignup);
    $("auth-name-field").classList.toggle("hidden", !isSignup);
    $("auth-name").required = isSignup;
    $("auth-heading").textContent = isSignup ? "Create your account" : "Welcome back";
    $("auth-subheading").textContent = isSignup
      ? "Set up your 2027 A/L stream & subjects in under a minute."
      : "Sign in to continue tracking your 2027 A/L progress.";
    $("auth-submit-btn").textContent = isSignup ? "Create Account" : "Log In";
    $("auth-password").autocomplete = isSignup ? "new-password" : "current-password";
    $("auth-error").classList.add("hidden");
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const errEl = $("auth-error");
    errEl.classList.add("hidden");
    const email = $("auth-email").value.trim();
    const password = $("auth-password").value;
    const name = $("auth-name").value.trim();

    if (!email || !email.includes("@")) {
      errEl.textContent = "Please enter a valid email address.";
      errEl.classList.remove("hidden");
      return;
    }
    if (password.length < 6) {
      errEl.textContent = "Password must be at least 6 characters long.";
      errEl.classList.remove("hidden");
      return;
    }
    if (appState.authMode === "signup" && name.length < 2) {
      errEl.textContent = "Please enter your full name.";
      errEl.classList.remove("hidden");
      return;
    }

    try {
      if (appState.authMode === "signup") {
        await STORE.registerEmail({ name, email, password });
        toast("Account created! Let's select your A/L stream.");
      } else {
        await STORE.loginEmail({ email, password });
        toast("Signed in successfully.");
      }
      routeScreen();
    } catch (err) {
      errEl.textContent = err.message || "Authentication failed.";
      errEl.classList.remove("hidden");
    }
  }

  function renderOnboarding() {
    $("ob-step-1").classList.remove("hidden");
    $("ob-step-2").classList.add("hidden");
    $("ob-dot-1").className = "step-dot active";
    $("ob-dot-2").className = "step-dot";

    const grid = $("stream-grid");
    grid.innerHTML = Object.values(DATA.STREAMS).map(st => `
      <button type="button" class="stream-option ${appState.obStream === st.id ? "selected" : ""}" data-stream-id="${esc(st.id)}">
        <div class="stream-icon">${ICONS[st.icon]}</div>
        <div>
          <strong>${esc(st.label)}</strong>
          <span>${esc(st.shortDesc)}</span>
        </div>
      </button>
    `).join("");

    grid.querySelectorAll(".stream-option").forEach(btn => {
      btn.addEventListener("click", () => {
        appState.obStream = btn.dataset.streamId;
        appState.obSubjects = [...DATA.STREAMS[appState.obStream].defaultSubjects];
        grid.querySelectorAll(".stream-option").forEach(b => b.classList.toggle("selected", b === btn));
      });
    });

    const distSel = $("ob-district");
    distSel.innerHTML = DATA.DISTRICTS.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
  }

  function showObStep2() {
    $("ob-step-1").classList.add("hidden");
    $("ob-step-2").classList.remove("hidden");
    $("ob-dot-1").className = "step-dot done";
    $("ob-dot-2").className = "step-dot active";
    $("ob-subject-err").classList.add("hidden");

    const stream = DATA.STREAMS[appState.obStream];
    $("ob-stream-summary").textContent = `Selected stream: ${stream.label}. Confirm your 3 main subjects below.`;

    const row = $("ob-subjects-row");
    row.innerHTML = [0, 1, 2].map(i => `
      <div class="subj-chip-card">
        <label for="ob-subj-${i}">Subject ${i + 1}</label>
        <select id="ob-subj-${i}" class="select" data-ob-subj-idx="${i}">
          ${stream.allowedSubjects.map(s => `<option value="${esc(s)}" ${appState.obSubjects[i] === s ? "selected" : ""}>${esc(s)}</option>`).join("")}
        </select>
      </div>
    `).join("");

    row.querySelectorAll("select").forEach(sel => {
      sel.addEventListener("change", () => {
        appState.obSubjects[Number(sel.dataset.obSubjIdx)] = sel.value;
      });
    });
  }

  function finishOnboarding() {
    const unique = new Set(appState.obSubjects);
    if (unique.size < 3) {
      $("ob-subject-err").textContent = "Please choose 3 distinct subjects for your A/L stream.";
      $("ob-subject-err").classList.remove("hidden");
      return;
    }

    const goal = Math.min(16, Math.max(1, parseFloat($("ob-goal").value) || 6));
    const district = $("ob-district").value || "Colombo";
    const loadSample = $("ob-load-sample").checked;

    const updated = STORE.updateUser(appState.user.id, {
      stream: appState.obStream,
      subjects: [...appState.obSubjects],
      district,
      dailyGoalHours: goal,
      onboarded: true
    });

    const data = loadSample ? STORE.buildSampleData(updated.subjects) : STORE.createEmptyData(updated.subjects);
    STORE.saveUserData(updated.id, data);
    appState.view = "dashboard";
    toast(`Welcome to AL2027 Pulse, ${updated.name.split(" ")[0]}!`);
    routeScreen();
  }

  /* ---------------- Navigation & Shell ---------------- */
  function syncSidebarProfile() {
    const u = appState.user;
    if (!u) return;
    $("sb-stream-label").textContent = u.stream;
    $("sb-user-name").textContent = u.name;
    $("sb-user-email").textContent = u.email;
    $("sb-avatar").textContent = (u.name || "S").charAt(0).toUpperCase();
    $("sb-goal-text").textContent = `Goal: ${u.dailyGoalHours}h / day`;
  }

  function switchView(view) {
    if (!VIEW_TITLES[view]) view = "dashboard";
    appState.view = view;
    CHARTS.hideTooltip();

    document.querySelectorAll(".view-section").forEach(sec => sec.classList.add("hidden"));
    $(`view-${view}`).classList.remove("hidden");
    $("topbar-title").textContent = VIEW_TITLES[view];

    document.querySelectorAll("#sidebar-nav .nav-item, #bottom-nav button").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });

    window.scrollTo({ top: 0, behavior: "instant" });
    renderActiveView();
  }

  function renderActiveView() {
    if (!appState.user || !appState.data) return;
    const stats = STORE.computeAnalytics(appState.user, appState.data);
    $("sb-streak-text").textContent = `${stats.currentStreak}-day streak`;
    $("sb-goal-text").textContent = `Goal: ${appState.user.dailyGoalHours}h / day`;

    switch (appState.view) {
      case "dashboard": renderDashboard(stats); break;
      case "timer": renderTimerView(); break;
      case "analytics": renderAnalyticsView(stats); break;
      case "syllabus": renderSyllabusView(stats); break;
      case "papers": renderPapersView(); break;
      case "settings": renderSettingsView(); break;
    }
  }

  function renderCurrentCharts() {
    if (!appState.user || !appState.data) return;
    const stats = STORE.computeAnalytics(appState.user, appState.data);
    if (appState.view === "dashboard") {
      CHARTS.renderDonut($("dash-donut"), stats.subjectStats, stats.totalMins);
      CHARTS.renderConsistencyBar($("dash-bar"), appState.dashRange === 7 ? stats.last7 : stats.last30, stats.goalMins);
    } else if (appState.view === "analytics") {
      CHARTS.renderDonut($("analytics-donut"), stats.subjectStats, stats.totalMins);
      CHARTS.renderConsistencyBar($("analytics-bar"), appState.analyticsRange === 7 ? stats.last7 : stats.last30, stats.goalMins);
    } else if (appState.view === "papers") {
      renderPaperChart();
    }
  }

  /* ---------------- Live Exam Countdown ---------------- */
  function updateCountdownDOM() {
    if (!appState.user) return;
    const target = new Date(appState.user.examDate || "2027-08-02T08:30:00+05:30").getTime();
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    const dEl = $("cd-days"), hEl = $("cd-hrs"), mEl = $("cd-mins"), sEl = $("cd-secs");
    if (dEl) dEl.textContent = String(days);
    if (hEl) hEl.textContent = String(hrs).padStart(2, "0");
    if (mEl) mEl.textContent = String(mins).padStart(2, "0");
    if (sEl) sEl.textContent = String(secs).padStart(2, "0");
  }

  function startCountdown() {
    stopCountdown();
    updateCountdownDOM();
    appState.countdownTimerId = setInterval(updateCountdownDOM, 1000);
  }

  function stopCountdown() {
    if (appState.countdownTimerId) {
      clearInterval(appState.countdownTimerId);
      appState.countdownTimerId = null;
    }
  }

  /* ---------------- Populate Dropdowns ---------------- */
  function populateAllSelects() {
    const subjects = appState.user.subjects;
    const subjOpts = subjects.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join("");

    // Timer selects
    const tSubj = $("timer-subject");
    const currSnap = TIMER.getSnapshot();
    tSubj.innerHTML = `<option value="">-- Select Subject --</option>` + subjOpts;
    tSubj.value = subjects.includes(currSnap.subject) ? currSnap.subject : "";
    populateUnitSelect($("timer-unit"), tSubj.value, currSnap.unit, true);

    // Filter selects
    $("logs-filter-subject").innerHTML = `<option value="all">All Subjects</option>` + subjOpts;
    $("logs-filter-subject").value = appState.logsFilterSubj;

    $("paper-chart-subject").innerHTML = `<option value="all">Compare All 3 Subjects</option>` + subjOpts;
    $("paper-chart-subject").value = appState.paperChartSubj;

    $("paper-table-filter").innerHTML = `<option value="all">All Subjects</option>` + subjOpts;
    $("paper-table-filter").value = appState.paperTableFilter;

    // Modal selects
    $("ml-subject").innerHTML = subjOpts;
    $("pp-subject").innerHTML = subjOpts;
    $("pp-year").innerHTML = DATA.PAST_PAPER_YEARS.map(y => `<option value="${y}">${y}</option>`).join("");
    $("au-subject").innerHTML = subjOpts;
  }

  function populateUnitSelect(selectEl, subject, selectedUnit = "", includePlaceholder = false) {
    if (!subject) {
      selectEl.innerHTML = `<option value="">-- Select a subject first --</option>`;
      return;
    }
    const units = appState.data.syllabus[subject] || [];
    const ph = includePlaceholder ? `<option value="">-- Select Lesson / Unit --</option>` : "";
    selectEl.innerHTML = ph + units.map(u => `<option value="${esc(u.title)}">${esc(u.title)}</option>`).join("")
      + `<option value="General Revision / Past Paper Practice">General Revision / Past Paper Practice</option>`;
    if (selectedUnit && Array.from(selectEl.options).some(o => o.value === selectedUnit)) {
      selectEl.value = selectedUnit;
    } else if (!includePlaceholder && units.length > 0) {
      selectEl.value = units[0].title;
    }
  }

  /* ---------------- Insights Renderer ---------------- */
  function buildInsightsHtml(stats) {
    if (stats.totalMins === 0) {
      return `
        <div class="insight-tile">
          <div class="insight-tile-head">Most Studied</div>
          <strong>—</strong>
          <span>Log your first session to unlock subject insights.</span>
        </div>
        <div class="insight-tile">
          <div class="insight-tile-head">Needs Focus</div>
          <strong>—</strong>
          <span>We'll flag your least studied subject automatically.</span>
        </div>
        <div class="insight-tile">
          <div class="insight-tile-head">Daily Average</div>
          <strong>0.0h / day</strong>
          <span>Target: ${appState.user.dailyGoalHours}h every day.</span>
        </div>
        <div class="insight-tile">
          <div class="insight-tile-head">Exam Pace</div>
          <strong>${stats.daysLeft} days left</strong>
          <span>Consistency today compounds massively by Aug 2027.</span>
        </div>
      `;
    }

    const most = stats.mostStudied;
    const least = stats.leastStudied;
    const gapPct = Math.round(most.pct - least.pct);
    const tip = gapPct >= 14
      ? `Add ~1 extra hour to ${least.short} this week to rebalance.`
      : `Great subject balance across your stream!`;

    return `
      <div class="insight-tile">
        <div class="insight-tile-head"><span class="subj-dot" style="background:${subjectColor(most.subject)}"></span>Most Studied</div>
        <strong>${esc(most.short)}</strong>
        <span>${STORE.formatHours(most.minutes)} (${most.pct.toFixed(1)}% of total)</span>
      </div>
      <div class="insight-tile">
        <div class="insight-tile-head"><span class="subj-dot" style="background:${subjectColor(least.subject)}"></span>Least Studied</div>
        <strong>${esc(least.short)}</strong>
        <span>${STORE.formatHours(least.minutes)} (${least.pct.toFixed(1)}%) · ${esc(tip)}</span>
      </div>
      <div class="insight-tile">
        <div class="insight-tile-head">Avg Daily Study</div>
        <strong class="tabular">${(stats.avg7Mins / 60).toFixed(1)}h / day</strong>
        <span>Last 7d · 30d avg: ${(stats.avg30Mins / 60).toFixed(1)}h/day</span>
      </div>
      <div class="insight-tile">
        <div class="insight-tile-head">Projected to Exam</div>
        <strong class="tabular">~${stats.projectedHoursLeft.toLocaleString()}h</strong>
        <span>${stats.daysLeft} days left · Syllabus ${stats.overallSyllabusPct}% done</span>
      </div>
    `;
  }

  /* ---------------- VIEW 1: DASHBOARD ---------------- */
  function renderDashboard(stats) {
    const u = appState.user;
    const hour = new Date().getHours();
    const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const firstName = u.name.split(" ")[0];
    const targetDateLabel = new Date(u.examDate || "2027-08-02T08:30:00+05:30").toLocaleDateString("en-LK", { month: "short", year: "numeric" });

    $("dash-hero").innerHTML = `
      <div class="hero-banner">
        <div>
          <div class="hero-greeting">${greet}, ${esc(firstName)}</div>
          <h2>Stay focused on 2027 A/L success</h2>
          <div class="hero-meta">
            <span class="hero-pill">${esc(u.stream)}</span>
            <span class="hero-pill streak">${ICONS.flame} ${stats.currentStreak}-Day Streak</span>
            ${stats.avgPaperScore !== null ? `<span class="hero-pill">Avg Paper: ${stats.avgPaperScore}% (${STORE.getGrade(stats.avgPaperScore)})</span>` : ""}
          </div>
        </div>
        <div class="countdown-box" aria-live="off">
          <div class="countdown-label">
            <span>2027 A/L Exam Countdown</span>
            <span>${esc(targetDateLabel)}</span>
          </div>
          <div class="countdown-grid">
            <div class="cd-unit"><div class="cd-value" id="cd-days">${stats.daysLeft}</div><div class="cd-name">Days</div></div>
            <div class="cd-unit"><div class="cd-value" id="cd-hrs">00</div><div class="cd-name">Hours</div></div>
            <div class="cd-unit"><div class="cd-value" id="cd-mins">00</div><div class="cd-name">Mins</div></div>
            <div class="cd-unit"><div class="cd-value" id="cd-secs">00</div><div class="cd-name">Secs</div></div>
          </div>
        </div>
      </div>
    `;
    updateCountdownDOM();

    // KPI Grid
    $("dash-kpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Today's Study</span>
          <div class="kpi-icon" style="background:var(--teal-soft);color:var(--teal);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
          </div>
        </div>
        <div class="kpi-value">${STORE.formatHours(stats.todayMins)}</div>
        <div class="kpi-foot">${stats.goalPct}% of ${u.dailyGoalHours}h daily target</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Daily Streak</span>
          <div class="kpi-icon" style="background:var(--amber-soft);color:var(--amber);">${ICONS.flame}</div>
        </div>
        <div class="kpi-value">${stats.currentStreak} <span style="font-size:15px;font-weight:600;color:var(--text-muted);">days</span></div>
        <div class="kpi-foot">Best streak: ${stats.bestStreak} days</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Total Logged</span>
          <div class="kpi-icon" style="background:var(--sky-soft);color:var(--sky);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 5-6"/></svg>
          </div>
        </div>
        <div class="kpi-value">${STORE.formatDecimalHours(stats.totalMins)}h</div>
        <div class="kpi-foot">${stats.activeDays} active study days</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Syllabus Done</span>
          <div class="kpi-icon" style="background:var(--emerald-soft);color:var(--emerald);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </div>
        </div>
        <div class="kpi-value">${stats.overallSyllabusPct}%</div>
        <div class="kpi-foot">${stats.doneUnits} / ${stats.totalUnits} units ticked</div>
      </div>
    `;

    // Daily Goal Progress Bar + Inline setter
    const remMins = Math.max(0, stats.goalMins - stats.todayMins);
    $("dash-goal-card").innerHTML = `
      <div class="goal-card-row">
        <div>
          <h3 class="card-title">Today's Daily Goal</h3>
          <p class="card-subtitle">
            ${remMins === 0
              ? `Goal reached! Amazing discipline today — streak secured.`
              : `${STORE.formatHours(stats.todayMins)} completed · ${STORE.formatHours(remMins)} remaining to reach ${u.dailyGoalHours}h`}
          </p>
        </div>
        <div class="goal-inline-edit">
          <span class="xs muted" style="font-weight:600;">Target (h):</span>
          <input id="dash-goal-input" class="input tabular" type="number" min="1" max="16" step="0.5" value="${u.dailyGoalHours}" aria-label="Daily goal in hours" />
          <button type="button" class="btn btn-secondary btn-sm" id="dash-goal-save">Set</button>
        </div>
      </div>
      <div class="progress-track lg">
        <div class="progress-fill" style="width:${stats.goalPct}%"></div>
      </div>
      <div class="flex-between mt-8 xs muted">
        <span>0h</span>
        <strong style="color:var(--teal);">${stats.goalPct}% Complete</strong>
        <span>${u.dailyGoalHours}h Target</span>
      </div>
    `;
    $("dash-goal-save").addEventListener("click", () => {
      const val = parseFloat($("dash-goal-input").value);
      if (isNaN(val) || val < 1 || val > 16) {
        toast("Enter a daily goal between 1 and 16 hours.", "error");
        return;
      }
      appState.user = STORE.updateUser(appState.user.id, { dailyGoalHours: val });
      syncSidebarProfile();
      renderActiveView();
      toast(`Daily study goal updated to ${val}h.`);
    });

    // Balance badge
    const balBadge = $("dash-balance-badge");
    if (stats.totalMins === 0) {
      balBadge.textContent = "No data yet";
      balBadge.className = "badge badge-neutral";
    } else if (stats.balanceScore >= 75) {
      balBadge.textContent = `${stats.balanceScore}% Balanced`;
      balBadge.className = "badge badge-teal";
    } else {
      balBadge.textContent = `${stats.balanceScore}% Needs Balance`;
      balBadge.className = "badge badge-amber";
    }

    CHARTS.renderDonut($("dash-donut"), stats.subjectStats, stats.totalMins);
    CHARTS.renderConsistencyBar($("dash-bar"), appState.dashRange === 7 ? stats.last7 : stats.last30, stats.goalMins);
    $("dash-insights").innerHTML = buildInsightsHtml(stats);

    // Recent sessions
    const recent = [...appState.data.sessions]
      .sort((a, b) => (b.date + (b.createdAt || "")).localeCompare(a.date + (a.createdAt || "")))
      .slice(0, 6);
    if (recent.length === 0) {
      $("dash-recent-sessions").innerHTML = `<div class="chart-empty" style="min-height:140px;">
        <p class="small">No sessions logged yet. Start the <button type="button" class="btn-ghost" style="color:var(--teal);font-weight:700;text-decoration:underline;" data-action="go-timer">Study Timer</button> or add a manual log.</p>
      </div>`;
    } else {
      $("dash-recent-sessions").innerHTML = recent.map(s => `
        <div class="session-item">
          <div class="session-bar" style="background:${subjectColor(s.subject)}"></div>
          <div class="session-main">
            <div class="session-title">${esc(s.subject)} <span class="badge badge-neutral" style="margin-left:6px;">${esc(s.mode || "manual")}</span></div>
            <div class="session-sub">${esc(s.unit)} · ${esc(s.date)}</div>
            ${s.notes ? `<div class="session-note">${esc(s.notes)}</div>` : ""}
          </div>
          <div class="session-dur">${STORE.formatHours(s.durationMinutes)}</div>
        </div>
      `).join("");
    }

    // Syllabus snapshot
    $("dash-syl-sub").textContent = `${stats.doneUnits} of ${stats.totalUnits} units (${stats.overallSyllabusPct}%)`;
    $("dash-syllabus-snap").innerHTML = stats.syllabusStats.map(s => `
      <div class="mb-12">
        <div class="flex-between small mb-12" style="margin-bottom:5px;">
          <span style="font-weight:600;display:flex;align-items:center;gap:7px;">
            <span class="subj-dot" style="background:${DATA.SUBJECT_COLORS[s.colorIndex % 3]}"></span>
            ${esc(s.short)}
          </span>
          <span class="muted tabular">${s.done}/${s.total} (${s.pct}%)</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${s.pct}%;background:${DATA.SUBJECT_COLORS[s.colorIndex % 3]}"></div>
        </div>
      </div>
    `).join("") + `
      <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);" class="flex-between">
        <span class="small muted">Past Papers Logged</span>
        <button type="button" class="btn btn-secondary btn-sm" data-action="go-papers">${stats.paperCount} papers →</button>
      </div>
    `;
  }

  /* ---------------- VIEW 2: STUDY TIMER ---------------- */
  function renderTimerView() {
    const snap = TIMER.getSnapshot();
    $("timer-mode-pomo").classList.toggle("active", snap.mode === "pomodoro");
    $("timer-mode-sw").classList.toggle("active", snap.mode === "stopwatch");
    $("pomo-phase-tabs").classList.toggle("hidden", snap.mode !== "pomodoro");
    $("pomo-preset-wrap").classList.toggle("hidden", snap.mode !== "pomodoro");
    $("pomo-dots").classList.toggle("hidden", snap.mode !== "pomodoro");

    document.querySelectorAll("[data-pomo-phase]").forEach(b => {
      b.classList.toggle("active", b.dataset.pomoPhase === snap.phase);
    });
    document.querySelectorAll("[data-pomo-preset]").forEach(b => {
      const [w, s, l] = b.dataset.pomoPreset.split(",").map(Number);
      b.classList.toggle("active", w === snap.workMin && s === snap.shortMin && l === snap.longMin);
    });

    const tSubj = $("timer-subject");
    if (tSubj.value !== snap.subject && appState.user.subjects.includes(snap.subject)) {
      tSubj.value = snap.subject;
      populateUnitSelect($("timer-unit"), snap.subject, snap.unit, true);
    }
    if ($("timer-notes").value !== snap.notes) $("timer-notes").value = snap.notes || "";

    updateTimerVisuals(snap);

    // Today's logged sessions
    const today = STORE.todayStr(0);
    const todaySessions = appState.data.sessions.filter(s => s.date === today);
    const totalToday = todaySessions.reduce((a, b) => a + b.durationMinutes, 0);
    $("timer-today-summary").textContent = `${STORE.formatHours(totalToday)} logged today (${todaySessions.length} sessions)`;

    if (todaySessions.length === 0) {
      $("timer-today-list").innerHTML = `<p class="small muted">No sessions logged yet today. Hit Start to begin your first focused block!</p>`;
    } else {
      $("timer-today-list").innerHTML = todaySessions.map(s => `
        <div class="session-item">
          <div class="session-bar" style="background:${subjectColor(s.subject)}"></div>
          <div class="session-main">
            <div class="session-title">${esc(s.subject)} <span class="badge badge-neutral">${esc(s.mode)}</span></div>
            <div class="session-sub">${esc(s.unit)}</div>
            ${s.notes ? `<div class="session-note">${esc(s.notes)}</div>` : ""}
          </div>
          <div class="session-dur">${STORE.formatHours(s.durationMinutes)}</div>
        </div>
      `).join("");
    }
  }

  function updateTimerVisuals(snap) {
    const fg = $("timer-ring-fg");
    if (!fg) return;
    fg.setAttribute("stroke-dasharray", String(RING_CIRCUMFERENCE));
    fg.setAttribute("stroke-dashoffset", String(RING_CIRCUMFERENCE * (1 - snap.progress)));

    const isBreak = snap.mode === "pomodoro" && snap.phase !== "work";
    const ringColor = isBreak ? "var(--sky)" : (snap.subject ? subjectColor(snap.subject) : "var(--teal)");
    fg.style.stroke = ringColor;

    $("timer-display").textContent = snap.clock;
    $("timer-phase-label").textContent = snap.mode === "stopwatch"
      ? (snap.running ? "STOPWATCH RUNNING" : "STOPWATCH READY")
      : snap.phase === "work"
        ? "FOCUS SESSION"
        : snap.phase === "short" ? "SHORT BREAK" : "LONG BREAK";
    $("timer-phase-label").style.color = isBreak ? "var(--sky)" : "var(--teal)";

    $("timer-subject-tag").textContent = snap.subject && snap.unit
      ? `${DATA.getShortName(snap.subject)} · ${snap.unit}`
      : "Select subject & unit";

    $("timer-start-btn").classList.toggle("hidden", snap.running);
    $("timer-start-btn").textContent = snap.elapsedMs > 0 ? "Resume" : "Start";
    $("timer-pause-btn").classList.toggle("hidden", !snap.running);
    $("timer-save-btn").disabled = snap.elapsedMs < 30000 || isBreak;

    // Pomo dots (4 per cycle)
    const filled = snap.roundsCompleted % 4;
    $("pomo-dots").innerHTML = [0, 1, 2, 3].map(i => `<span class="pomo-dot ${i < filled ? "filled" : ""}"></span>`).join("")
      + `<span class="xs muted" style="margin-left:6px;">${snap.roundsCompleted} completed</span>`;

    // Global live indicator pills in topbar & sidebar
    const showGlobal = snap.running || snap.elapsedMs > 0;
    $("topbar-timer-pill").classList.toggle("hidden", !showGlobal);
    $("topbar-timer-clock").textContent = snap.clock;
    $("sb-timer-pill").classList.toggle("hidden", !showGlobal);
    $("sb-timer-pill").textContent = snap.clock;
  }

  function handleTimerStart() {
    const subj = $("timer-subject").value;
    const unit = $("timer-unit").value;
    const errEl = $("timer-validation-err");
    const snap = TIMER.getSnapshot();

    // Enforce subject & unit selection before starting study work timer
    if (!(snap.mode === "pomodoro" && snap.phase !== "work")) {
      if (!subj || !unit) {
        errEl.textContent = "Please select both a Subject and a specific Lesson/Unit before starting the timer.";
        errEl.classList.remove("hidden");
        $("timer-subject").classList.toggle("error", !subj);
        $("timer-unit").classList.toggle("error", !unit);
        return;
      }
    }
    errEl.classList.add("hidden");
    $("timer-subject").classList.remove("error");
    $("timer-unit").classList.remove("error");
    TIMER.setConfig({ subject: subj, unit, notes: $("timer-notes").value.trim() });
    TIMER.start();
  }

  function logStudySession({ subject, unit, durationMinutes, date, mode, notes }) {
    appState.data.sessions.push({
      id: STORE.uid("ses"),
      subject,
      unit,
      durationMinutes: Math.max(1, Math.round(durationMinutes)),
      date: date || STORE.todayStr(0),
      mode: mode || "manual",
      notes: (notes || "").trim(),
      createdAt: new Date().toISOString()
    });
    saveData();
    renderActiveView();
  }

  /* ---------------- VIEW 3: ANALYTICS & LOGS ---------------- */
  function renderAnalyticsView(stats) {
    $("analytics-insights").innerHTML = buildInsightsHtml(stats);
    const balBadge = $("analytics-balance-badge");
    balBadge.textContent = stats.totalMins > 0 ? `${stats.balanceScore}% Balance` : "No data";
    balBadge.className = stats.balanceScore >= 75 ? "badge badge-teal" : "badge badge-amber";

    CHARTS.renderDonut($("analytics-donut"), stats.subjectStats, stats.totalMins);
    CHARTS.renderConsistencyBar($("analytics-bar"), appState.analyticsRange === 7 ? stats.last7 : stats.last30, stats.goalMins);
    renderLogsTable();
  }

  function renderLogsTable() {
    let list = [...appState.data.sessions].sort((a, b) => (b.date + (b.createdAt || "")).localeCompare(a.date + (a.createdAt || "")));
    if (appState.logsFilterSubj !== "all") {
      list = list.filter(s => s.subject === appState.logsFilterSubj);
    }
    const q = appState.logsSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(s => (s.unit || "").toLowerCase().includes(q) || (s.notes || "").toLowerCase().includes(q) || (s.subject || "").toLowerCase().includes(q));
    }

    $("logs-count-label").textContent = `${list.length} session${list.length === 1 ? "" : "s"}`;
    const wrap = $("logs-table-wrap");
    if (list.length === 0) {
      wrap.innerHTML = `<div class="chart-empty" style="min-height:130px;"><p class="small">No matching study logs found.</p></div>`;
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr><th>Date</th><th>Subject</th><th>Unit / Lesson</th><th>Duration</th><th>Mode</th><th>Actions</th></tr>
        </thead>
        <tbody>
          ${list.slice(0, 120).map(s => `
            <tr>
              <td class="tabular" style="white-space:nowrap;">${esc(s.date)}</td>
              <td><span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;white-space:nowrap;">
                <span class="subj-dot" style="background:${subjectColor(s.subject)}"></span>${esc(DATA.getShortName(s.subject))}
              </span></td>
              <td>
                <div style="font-weight:500;">${esc(s.unit)}</div>
                ${s.notes ? `<div class="xs muted">${esc(s.notes)}</div>` : ""}
              </td>
              <td class="tabular" style="font-weight:700;white-space:nowrap;">${STORE.formatHours(s.durationMinutes)}</td>
              <td><span class="badge badge-neutral">${esc(s.mode || "manual")}</span></td>
              <td style="white-space:nowrap;">
                <button type="button" class="btn-icon" data-edit-ses="${esc(s.id)}" title="Edit session">${ICONS.edit}</button>
                <button type="button" class="btn-icon" data-del-ses="${esc(s.id)}" title="Delete session" style="color:var(--rose);">${ICONS.trash}</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll("[data-edit-ses]").forEach(btn => {
      btn.addEventListener("click", () => openManualLogModal(btn.dataset.editSes));
    });
    wrap.querySelectorAll("[data-del-ses]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this study session?")) return;
        appState.data.sessions = appState.data.sessions.filter(s => s.id !== btn.dataset.delSes);
        saveData();
        renderActiveView();
        toast("Study session removed.");
      });
    });
  }

  /* ---------------- VIEW 4: SYLLABUS ---------------- */
  function renderSyllabusView(stats) {
    $("syl-overall-meta").textContent = `${stats.doneUnits} of ${stats.totalUnits} units completed across all 3 subjects`;
    $("syl-overall-pct").textContent = `${stats.overallSyllabusPct}%`;
    $("syl-overall-fill").style.width = `${stats.overallSyllabusPct}%`;

    $("syl-subj-cards").innerHTML = stats.syllabusStats.map(s => `
      <button type="button" class="subj-prog-card ${appState.sylActiveSubject === s.subject ? "active" : ""}" data-syl-subj="${esc(s.subject)}">
        <div class="flex-between mb-12" style="margin-bottom:8px;">
          <strong style="display:flex;align-items:center;gap:7px;">
            <span class="subj-dot" style="background:${DATA.SUBJECT_COLORS[s.colorIndex % 3]};width:10px;height:10px;"></span>
            ${esc(s.short)}
          </strong>
          <strong class="tabular" style="color:${DATA.SUBJECT_COLORS[s.colorIndex % 3]};">${s.pct}%</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${s.pct}%;background:${DATA.SUBJECT_COLORS[s.colorIndex % 3]};"></div>
        </div>
        <div class="xs muted mt-8">${s.done} of ${s.total} units completed</div>
      </button>
    `).join("");

    $("syl-subj-cards").querySelectorAll("[data-syl-subj]").forEach(btn => {
      btn.addEventListener("click", () => {
        appState.sylActiveSubject = btn.dataset.sylSubj;
        renderSyllabusView(stats);
      });
    });

    const active = appState.sylActiveSubject;
    $("syl-active-title").textContent = `${active} Checklist`;
    document.querySelectorAll("[data-syl-filter]").forEach(b => {
      b.classList.toggle("active", b.dataset.sylFilter === appState.sylFilter);
    });

    let units = appState.data.syllabus[active] || [];
    if (appState.sylFilter === "pending") units = units.filter(u => !u.completed);
    else if (appState.sylFilter === "done") units = units.filter(u => u.completed);
    else if (appState.sylFilter === "flagged") units = units.filter(u => u.flagged);

    const q = appState.sylSearch.trim().toLowerCase();
    if (q) units = units.filter(u => u.title.toLowerCase().includes(q));

    const listEl = $("syl-unit-list");
    if (units.length === 0) {
      listEl.innerHTML = `<div class="chart-empty" style="min-height:130px;"><p class="small">No units match this filter.</p></div>`;
      return;
    }

    listEl.innerHTML = units.map(u => `
      <div class="unit-item ${u.completed ? "done" : ""}">
        <button type="button" class="unit-check" data-toggle-unit="${esc(u.id)}" aria-label="Toggle completed">
          ${u.completed ? ICONS.check : ""}
        </button>
        <div class="unit-body">
          <div class="unit-title">${esc(u.title)}</div>
          <div class="unit-meta">
            <span>${u.completed ? `Completed${u.completedAt ? ` · ${esc(u.completedAt)}` : ""}` : "Not completed yet"}</span>
            ${u.flagged ? `<span style="color:var(--amber);font-weight:600;">★ Marked for revision</span>` : ""}
            ${u.custom ? `<span class="badge badge-neutral">Custom</span>` : ""}
          </div>
        </div>
        <div class="unit-actions">
          <button type="button" class="star-btn ${u.flagged ? "active" : ""}" data-flag-unit="${esc(u.id)}" title="Flag for revision">
            ${u.flagged ? ICONS.starFill : ICONS.star}
          </button>
          ${u.custom ? `<button type="button" class="btn-icon" data-del-unit="${esc(u.id)}" title="Remove custom unit" style="color:var(--rose);">${ICONS.trash}</button>` : ""}
        </div>
      </div>
    `).join("");

    listEl.querySelectorAll("[data-toggle-unit]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = (appState.data.syllabus[active] || []).find(u => u.id === btn.dataset.toggleUnit);
        if (!target) return;
        target.completed = !target.completed;
        target.completedAt = target.completed ? STORE.todayStr(0) : null;
        saveData();
        renderActiveView();
        populateUnitSelect($("timer-unit"), $("timer-subject").value, TIMER.getSnapshot().unit, true);
      });
    });

    listEl.querySelectorAll("[data-flag-unit]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = (appState.data.syllabus[active] || []).find(u => u.id === btn.dataset.flagUnit);
        if (!target) return;
        target.flagged = !target.flagged;
        saveData();
        renderActiveView();
      });
    });

    listEl.querySelectorAll("[data-del-unit]").forEach(btn => {
      btn.addEventListener("click", () => {
        appState.data.syllabus[active] = (appState.data.syllabus[active] || []).filter(u => u.id !== btn.dataset.delUnit);
        saveData();
        renderActiveView();
        toast("Custom unit removed.");
      });
    });
  }

  /* ---------------- VIEW 5: PAST PAPERS ---------------- */
  function renderPapersView() {
    const papers = appState.data.papers;
    const total = papers.length;
    const avg = total > 0 ? Math.round(papers.reduce((s, p) => s + p.totalPct, 0) / total) : null;
    const best = total > 0 ? papers.reduce((m, p) => (p.totalPct > m.totalPct ? p : m), papers[0]) : null;
    const aCount = papers.filter(p => p.totalPct >= 75).length;

    $("papers-kpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Papers Logged</div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-foot">Years 2015–2026</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Average Score</div>
        <div class="kpi-value">${avg !== null ? `${avg}%` : "—"}</div>
        <div class="kpi-foot">${avg !== null ? `Grade ${STORE.getGrade(avg)} average` : "Log your first paper"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Highest Score</div>
        <div class="kpi-value">${best ? `${best.totalPct}%` : "—"}</div>
        <div class="kpi-foot">${best ? `${DATA.getShortName(best.subject)} ${best.year}` : "—"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">A-Grade Papers</div>
        <div class="kpi-value">${aCount}</div>
        <div class="kpi-foot">Scores ≥ 75%</div>
      </div>
    `;

    renderPaperChart();
    renderPapersTable();
  }

  function renderPaperChart() {
    const subj = appState.paperChartSubj;
    const papers = appState.data.papers;
    const metricTabs = $("paper-metric-tabs");
    metricTabs.classList.toggle("hidden", subj === "all");

    let datasets = [];
    if (subj === "all") {
      datasets = appState.user.subjects.map(s => ({
        name: DATA.getShortName(s),
        color: subjectHex(s),
        points: papers
          .filter(p => p.subject === s)
          .map(p => ({ year: p.year, value: p.totalPct, mcqPct: p.mcqPct, essayPct: p.essayPct, grade: STORE.getGrade(p.totalPct) }))
      }));
    } else if (appState.paperMetric === "split") {
      const meta = DATA.getPaperMeta(subj);
      const list = papers.filter(p => p.subject === subj);
      datasets = [
        { name: meta.part1, color: "#0284c7", points: list.map(p => ({ year: p.year, value: p.mcqPct })) },
        { name: meta.part2, color: "#0d9488", points: list.map(p => ({ year: p.year, value: p.essayPct })) }
      ];
    } else {
      datasets = [{
        name: `${DATA.getShortName(subj)} Overall`,
        color: subjectHex(subj),
        points: papers
          .filter(p => p.subject === subj)
          .map(p => ({ year: p.year, value: p.totalPct, mcqPct: p.mcqPct, essayPct: p.essayPct, grade: STORE.getGrade(p.totalPct) }))
      }];
    }

    CHARTS.renderPaperLineChart($("paper-line-chart"), datasets, true);
  }

  function renderPapersTable() {
    let list = [...appState.data.papers].sort((a, b) => b.year - a.year || a.subject.localeCompare(b.subject));
    if (appState.paperTableFilter !== "all") {
      list = list.filter(p => p.subject === appState.paperTableFilter);
    }

    $("papers-table-count").textContent = `${list.length} paper${list.length === 1 ? "" : "s"} logged`;
    const wrap = $("papers-table-wrap");
    if (list.length === 0) {
      wrap.innerHTML = `<div class="chart-empty" style="min-height:130px;"><p class="small">No past paper entries yet. Click "Log Paper Marks" to add one.</p></div>`;
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr><th>Year</th><th>Subject</th><th>MCQ / Part I</th><th>Essay / Part II</th><th>Overall</th><th>Grade</th><th>Actions</th></tr>
        </thead>
        <tbody>
          ${list.map(p => {
            const g = STORE.getGrade(p.totalPct);
            return `
              <tr>
                <td class="tabular" style="font-weight:700;">${p.year}</td>
                <td><span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;white-space:nowrap;">
                  <span class="subj-dot" style="background:${subjectColor(p.subject)}"></span>${esc(DATA.getShortName(p.subject))}
                </span></td>
                <td class="tabular">${p.mcqRaw}/${p.mcqMax} <span class="muted xs">(${p.mcqPct}%)</span></td>
                <td class="tabular">${p.essayRaw}/${p.essayMax} <span class="muted xs">(${p.essayPct}%)</span></td>
                <td class="tabular" style="font-weight:800;">${p.totalPct}%</td>
                <td><span class="grade-pill grade-${g}">${g}</span></td>
                <td style="white-space:nowrap;">
                  <button type="button" class="btn-icon" data-edit-pp="${esc(p.id)}" title="Edit">${ICONS.edit}</button>
                  <button type="button" class="btn-icon" data-del-pp="${esc(p.id)}" title="Delete" style="color:var(--rose);">${ICONS.trash}</button>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll("[data-edit-pp]").forEach(btn => {
      btn.addEventListener("click", () => openPaperModal(btn.dataset.editPp));
    });
    wrap.querySelectorAll("[data-del-pp]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!confirm("Delete this past paper record?")) return;
        appState.data.papers = appState.data.papers.filter(p => p.id !== btn.dataset.delPp);
        saveData();
        renderPapersView();
        toast("Past paper record removed.");
      });
    });
  }

  /* ---------------- VIEW 6: SETTINGS ---------------- */
  function renderSettingsView() {
    const u = appState.user;
    $("set-name").value = u.name;
    $("set-district").innerHTML = DATA.DISTRICTS.map(d => `<option value="${esc(d)}" ${d === u.district ? "selected" : ""}>${esc(d)}</option>`).join("");
    $("set-goal").value = u.dailyGoalHours;
    $("set-exam-date").value = (u.examDate || "2027-08-02").slice(0, 10);

    $("set-stream").innerHTML = Object.values(DATA.STREAMS).map(s => `<option value="${esc(s.id)}" ${s.id === u.stream ? "selected" : ""}>${esc(s.label)}</option>`).join("");
    renderSettingsSubjects(u.stream, u.subjects);
  }

  function renderSettingsSubjects(streamId, selectedSubjects) {
    const stream = DATA.STREAMS[streamId] || DATA.STREAMS["Physical Science"];
    const defaults = selectedSubjects && selectedSubjects.every(s => stream.allowedSubjects.includes(s))
      ? selectedSubjects
      : stream.defaultSubjects;

    $("set-subjects-container").innerHTML = [0, 1, 2].map(i => `
      <div class="field">
        <label for="set-subj-${i}">Subject ${i + 1}</label>
        <select id="set-subj-${i}" class="select">
          ${stream.allowedSubjects.map(s => `<option value="${esc(s)}" ${defaults[i] === s ? "selected" : ""}>${esc(s)}</option>`).join("")}
        </select>
      </div>
    `).join("");
  }

  /* ---------------- Modals ---------------- */
  function openManualLogModal(editId = null) {
    $("ml-error").classList.add("hidden");
    const edit = editId ? appState.data.sessions.find(s => s.id === editId) : null;
    $("ml-edit-id").value = edit ? edit.id : "";
    $("ml-title").textContent = edit ? "Edit Study Session" : "Manual Study Log";
    $("ml-submit-btn").textContent = edit ? "Update Session" : "Save Study Session";

    const subj = edit ? edit.subject : appState.user.subjects[0];
    $("ml-subject").value = subj;
    populateUnitSelect($("ml-unit"), subj, edit ? edit.unit : "", false);

    if (edit) {
      $("ml-hours").value = Math.floor(edit.durationMinutes / 60);
      $("ml-mins").value = edit.durationMinutes % 60;
      $("ml-date").value = edit.date;
      $("ml-notes").value = edit.notes || "";
    } else {
      $("ml-hours").value = 1;
      $("ml-mins").value = 0;
      $("ml-date").value = STORE.todayStr(0);
      $("ml-notes").value = "";
    }
    openModal("modal-manual-log");
  }

  function handleManualLogSubmit(e) {
    e.preventDefault();
    const editId = $("ml-edit-id").value;
    const subject = $("ml-subject").value;
    const unit = $("ml-unit").value;
    const hrs = Math.max(0, parseInt($("ml-hours").value || "0", 10));
    const mins = Math.max(0, parseInt($("ml-mins").value || "0", 10));
    const date = $("ml-date").value;
    const notes = $("ml-notes").value.trim();
    const totalMins = hrs * 60 + mins;

    if (totalMins <= 0) {
      $("ml-error").textContent = "Please enter a duration greater than 0 minutes.";
      $("ml-error").classList.remove("hidden");
      return;
    }

    if (editId) {
      const idx = appState.data.sessions.findIndex(s => s.id === editId);
      if (idx !== -1) {
        appState.data.sessions[idx] = { ...appState.data.sessions[idx], subject, unit, durationMinutes: totalMins, date, notes };
      }
      saveData();
      toast("Study session updated.");
    } else {
      logStudySession({ subject, unit, durationMinutes: totalMins, date, mode: "manual", notes });
      toast(`Logged ${STORE.formatHours(totalMins)} for ${DATA.getShortName(subject)}.`);
    }
    closeModal("modal-manual-log");
    renderActiveView();
  }

  function syncPaperMetaLabels() {
    const subj = $("pp-subject").value;
    const meta = DATA.getPaperMeta(subj);
    $("pp-p1-label").textContent = meta.part1;
    $("pp-p1-max").textContent = meta.p1Max;
    $("pp-p1-raw").max = meta.p1Max;
    $("pp-p2-label").textContent = meta.part2;
    $("pp-p2-max").textContent = meta.p2Max;
    $("pp-p2-raw").max = meta.p2Max;
    updatePaperPreview();
  }

  function updatePaperPreview() {
    const meta = DATA.getPaperMeta($("pp-subject").value);
    const r1 = parseFloat($("pp-p1-raw").value || "0");
    const r2 = parseFloat($("pp-p2-raw").value || "0");
    const p1 = meta.p1Max > 0 ? Math.min(100, Math.max(0, Math.round((r1 / meta.p1Max) * 100))) : 0;
    const p2 = meta.p2Max > 0 ? Math.min(100, Math.max(0, Math.round((r2 / meta.p2Max) * 100))) : 0;
    const total = Math.round(p1 * meta.weight1 + p2 * (1 - meta.weight1));
    const grade = STORE.getGrade(total);

    $("pp-p1-pct").textContent = `${p1}%`;
    $("pp-p2-pct").textContent = `${p2}%`;
    $("pp-preview-total").textContent = `${total}%`;
    const gEl = $("pp-preview-grade");
    gEl.textContent = grade;
    gEl.className = `grade-pill grade-${grade}`;
  }

  function openPaperModal(editId = null) {
    $("pp-error").classList.add("hidden");
    const edit = editId ? appState.data.papers.find(p => p.id === editId) : null;
    $("pp-edit-id").value = edit ? edit.id : "";
    $("pp-title").textContent = edit ? "Edit Past Paper Marks" : "Log Past Paper Marks";
    $("pp-submit-btn").textContent = edit ? "Update Marks" : "Save Paper Marks";

    $("pp-subject").value = edit ? edit.subject : appState.user.subjects[0];
    $("pp-year").value = edit ? String(edit.year) : "2025";
    $("pp-p1-raw").value = edit ? edit.mcqRaw : "";
    $("pp-p2-raw").value = edit ? edit.essayRaw : "";
    $("pp-notes").value = edit ? (edit.notes || "") : "";
    syncPaperMetaLabels();
    openModal("modal-paper-log");
  }

  function handlePaperSubmit(e) {
    e.preventDefault();
    const editId = $("pp-edit-id").value;
    const subject = $("pp-subject").value;
    const year = parseInt($("pp-year").value, 10);
    const meta = DATA.getPaperMeta(subject);
    const r1 = parseFloat($("pp-p1-raw").value);
    const r2 = parseFloat($("pp-p2-raw").value);
    const notes = $("pp-notes").value.trim();

    if (isNaN(r1) || isNaN(r2) || r1 < 0 || r2 < 0 || r1 > meta.p1Max || r2 > meta.p2Max) {
      $("pp-error").textContent = `Marks must be between 0–${meta.p1Max} for Part I and 0–${meta.p2Max} for Part II.`;
      $("pp-error").classList.remove("hidden");
      return;
    }

    const mcqPct = Math.round((r1 / meta.p1Max) * 100);
    const essayPct = Math.round((r2 / meta.p2Max) * 100);
    const totalPct = Math.round(mcqPct * meta.weight1 + essayPct * (1 - meta.weight1));

    const entry = {
      id: editId || STORE.uid("pp"),
      subject,
      year,
      mcqRaw: r1,
      mcqMax: meta.p1Max,
      mcqPct,
      essayRaw: r2,
      essayMax: meta.p2Max,
      essayPct,
      totalPct,
      notes,
      loggedAt: STORE.todayStr(0)
    };

    if (editId) {
      const idx = appState.data.papers.findIndex(p => p.id === editId);
      if (idx !== -1) appState.data.papers[idx] = entry;
      toast("Past paper marks updated.");
    } else {
      // Replace if same subject+year already logged, or append
      const dupIdx = appState.data.papers.findIndex(p => p.subject === subject && p.year === year);
      if (dupIdx !== -1) {
        appState.data.papers[dupIdx] = { ...entry, id: appState.data.papers[dupIdx].id };
        toast(`Updated ${DATA.getShortName(subject)} ${year} marks (${totalPct}%).`);
      } else {
        appState.data.papers.push(entry);
        toast(`Saved ${DATA.getShortName(subject)} ${year} — ${totalPct}% (Grade ${STORE.getGrade(totalPct)})`);
      }
    }
    saveData();
    closeModal("modal-paper-log");
    renderPapersView();
  }

  /* ---------------- Event Binding ---------------- */
  function bindEvents() {
    // Theme toggles (delegated)
    document.addEventListener("click", e => {
      const act = e.target.closest("[data-action]");
      if (act) {
        const a = act.dataset.action;
        if (a === "toggle-theme") toggleTheme();
        else if (a === "open-manual-log") openManualLogModal();
        else if (a === "go-timer") switchView("timer");
        else if (a === "go-analytics") switchView("analytics");
        else if (a === "go-syllabus") switchView("syllabus");
        else if (a === "go-papers") switchView("papers");
        else if (a === "go-settings") switchView("settings");
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) closeModal(closeBtn.dataset.closeModal);

      if (e.target.classList.contains("modal-backdrop")) {
        e.target.classList.add("hidden");
      }

      const navBtn = e.target.closest("[data-view]");
      if (navBtn) switchView(navBtn.dataset.view);

      // Chart range toggles (7d / 30d)
      const rangeBtn = e.target.closest("[data-range-group]");
      if (rangeBtn) {
        const grp = rangeBtn.dataset.rangeGroup;
        const val = Number(rangeBtn.dataset.range);
        rangeBtn.parentElement.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === rangeBtn));
        const stats = STORE.computeAnalytics(appState.user, appState.data);
        if (grp === "dash") {
          appState.dashRange = val;
          CHARTS.renderConsistencyBar($("dash-bar"), val === 7 ? stats.last7 : stats.last30, stats.goalMins);
        } else {
          appState.analyticsRange = val;
          CHARTS.renderConsistencyBar($("analytics-bar"), val === 7 ? stats.last7 : stats.last30, stats.goalMins);
        }
      }
    });

    // Escape closes open modal
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach(m => m.classList.add("hidden"));
      }
    });

    // Auth
    $("tab-login").addEventListener("click", () => setAuthMode("login"));
    $("tab-signup").addEventListener("click", () => setAuthMode("signup"));
    $("auth-form").addEventListener("submit", handleAuthSubmit);
    $("btn-google-auth").addEventListener("click", () => openModal("modal-google-auth"));
    $("btn-demo-login").addEventListener("click", () => {
      STORE.ensureDemoUser();
      toast("Loaded demo profile: Kavindu Perera (Physical Science).");
      routeScreen();
    });

    document.querySelectorAll("[data-g-email]").forEach(btn => {
      btn.addEventListener("click", () => {
        STORE.loginGoogleMock({ name: btn.dataset.gName, email: btn.dataset.gEmail });
        closeModal("modal-google-auth");
        toast(`Signed in with Google as ${btn.dataset.gName}.`);
        routeScreen();
      });
    });
    $("google-custom-form").addEventListener("submit", e => {
      e.preventDefault();
      const name = $("ga-custom-name").value.trim();
      const email = $("ga-custom-email").value.trim();
      if (!name || !email.includes("@")) return;
      STORE.loginGoogleMock({ name, email });
      closeModal("modal-google-auth");
      toast(`Signed in with Google as ${name}.`);
      routeScreen();
    });

    // Onboarding
    $("ob-logout-btn").addEventListener("click", () => { STORE.logout(); routeScreen(); });
    $("ob-next-btn").addEventListener("click", showObStep2);
    $("ob-back-btn").addEventListener("click", () => {
      $("ob-step-1").classList.remove("hidden");
      $("ob-step-2").classList.add("hidden");
      $("ob-dot-1").className = "step-dot active";
      $("ob-dot-2").className = "step-dot";
    });
    $("ob-finish-btn").addEventListener("click", finishOnboarding);

    // Timer events
    document.querySelectorAll("[data-timer-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        TIMER.setMode(btn.dataset.timerMode);
        renderTimerView();
      });
    });
    document.querySelectorAll("[data-pomo-phase]").forEach(btn => {
      btn.addEventListener("click", () => {
        TIMER.setPhase(btn.dataset.pomoPhase);
        renderTimerView();
      });
    });
    document.querySelectorAll("[data-pomo-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [w, s, l] = btn.dataset.pomoPreset.split(",").map(Number);
        TIMER.setConfig({ workMin: w, shortMin: s, longMin: l });
        if (!TIMER.getSnapshot().running) TIMER.reset();
        renderTimerView();
        toast(`Pomodoro set to ${w}m focus / ${s}m break.`);
      });
    });
    $("timer-subject").addEventListener("change", e => {
      const subj = e.target.value;
      populateUnitSelect($("timer-unit"), subj, "", true);
      TIMER.setConfig({ subject: subj, unit: "" });
      $("timer-subject").classList.remove("error");
      $("timer-validation-err").classList.add("hidden");
    });
    $("timer-unit").addEventListener("change", e => {
      TIMER.setConfig({ unit: e.target.value });
      $("timer-unit").classList.remove("error");
      $("timer-validation-err").classList.add("hidden");
    });
    $("timer-notes").addEventListener("input", e => TIMER.setConfig({ notes: e.target.value }));
    $("timer-start-btn").addEventListener("click", handleTimerStart);
    $("timer-pause-btn").addEventListener("click", () => TIMER.pause());
    $("timer-reset-btn").addEventListener("click", () => {
      if (TIMER.getSnapshot().elapsedMs > 60000 && !confirm("Reset current timer without saving?")) return;
      TIMER.reset();
    });
    $("timer-save-btn").addEventListener("click", () => {
      const res = TIMER.finishAndExtract();
      if (!res.isWork || res.minutes <= 0) {
        toast("Study at least 30 seconds before logging a session.", "error");
        return;
      }
      logStudySession({
        subject: res.subject,
        unit: res.unit,
        durationMinutes: res.minutes,
        date: STORE.todayStr(0),
        mode: res.mode,
        notes: res.notes
      });
      toast(`Logged ${STORE.formatHours(res.minutes)} for ${DATA.getShortName(res.subject)}!`);
      $("timer-notes").value = "";
      TIMER.setConfig({ notes: "" });
    });

    // Manual Log modal
    $("ml-subject").addEventListener("change", e => populateUnitSelect($("ml-unit"), e.target.value, "", false));
    $("manual-log-form").addEventListener("submit", handleManualLogSubmit);

    // Logs filters & CSV
    $("logs-filter-subject").addEventListener("change", e => { appState.logsFilterSubj = e.target.value; renderLogsTable(); });
    $("logs-search").addEventListener("input", e => { appState.logsSearch = e.target.value; renderLogsTable(); });
    $("btn-export-csv").addEventListener("click", () => {
      if (appState.data.sessions.length === 0) { toast("No study sessions to export yet.", "error"); return; }
      STORE.exportSessionsCSV(appState.user, appState.data.sessions);
      toast("Study logs exported as CSV.");
    });

    // Syllabus controls
    document.querySelectorAll("[data-syl-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        appState.sylFilter = btn.dataset.sylFilter;
        renderSyllabusView(STORE.computeAnalytics(appState.user, appState.data));
      });
    });
    $("syl-search").addEventListener("input", e => {
      appState.sylSearch = e.target.value;
      renderSyllabusView(STORE.computeAnalytics(appState.user, appState.data));
    });
    $("btn-add-unit").addEventListener("click", () => {
      $("au-subject").value = appState.sylActiveSubject;
      $("au-name").value = "";
      openModal("modal-add-unit");
    });
    $("add-unit-form").addEventListener("submit", e => {
      e.preventDefault();
      const subj = $("au-subject").value;
      const title = $("au-name").value.trim();
      if (!title) return;
      if (!appState.data.syllabus[subj]) appState.data.syllabus[subj] = [];
      appState.data.syllabus[subj].push({
        id: STORE.uid("u"),
        title,
        completed: false,
        flagged: false,
        completedAt: null,
        custom: true
      });
      saveData();
      closeModal("modal-add-unit");
      appState.sylActiveSubject = subj;
      renderActiveView();
      populateUnitSelect($("timer-unit"), $("timer-subject").value, TIMER.getSnapshot().unit, true);
      toast(`Added "${title}" to ${DATA.getShortName(subj)}.`);
    });

    // Past Papers controls
    $("btn-open-paper-modal").addEventListener("click", () => openPaperModal());
    $("pp-subject").addEventListener("change", syncPaperMetaLabels);
    $("pp-p1-raw").addEventListener("input", updatePaperPreview);
    $("pp-p2-raw").addEventListener("input", updatePaperPreview);
    $("paper-log-form").addEventListener("submit", handlePaperSubmit);
    $("paper-chart-subject").addEventListener("change", e => { appState.paperChartSubj = e.target.value; renderPaperChart(); });
    $("paper-table-filter").addEventListener("change", e => { appState.paperTableFilter = e.target.value; renderPapersTable(); });
    document.querySelectorAll("[data-paper-metric]").forEach(btn => {
      btn.addEventListener("click", () => {
        appState.paperMetric = btn.dataset.paperMetric;
        btn.parentElement.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === btn));
        renderPaperChart();
      });
    });

    // Settings
    $("settings-profile-form").addEventListener("submit", e => {
      e.preventDefault();
      const name = $("set-name").value.trim();
      const district = $("set-district").value;
      const goal = Math.min(16, Math.max(1, parseFloat($("set-goal").value) || 6));
      const examDateStr = $("set-exam-date").value;
      appState.user = STORE.updateUser(appState.user.id, {
        name: name || appState.user.name,
        district,
        dailyGoalHours: goal,
        examDate: `${examDateStr}T08:30:00+05:30`
      });
      syncSidebarProfile();
      updateCountdownDOM();
      toast("Profile & exam target saved.");
    });

    $("set-stream").addEventListener("change", e => renderSettingsSubjects(e.target.value, null));
    $("settings-stream-form").addEventListener("submit", e => {
      e.preventDefault();
      const stream = $("set-stream").value;
      const subjs = [$("set-subj-0").value, $("set-subj-1").value, $("set-subj-2").value];
      if (new Set(subjs).size < 3) {
        $("set-subjects-err").textContent = "Please select 3 different subjects.";
        $("set-subjects-err").classList.remove("hidden");
        return;
      }
      $("set-subjects-err").classList.add("hidden");
      appState.user = STORE.updateUser(appState.user.id, { stream, subjects: subjs });
      appState.data = STORE.getUserData(appState.user);
      appState.sylActiveSubject = subjs[0];
      appState.logsFilterSubj = "all";
      appState.paperChartSubj = "all";
      appState.paperTableFilter = "all";
      syncSidebarProfile();
      populateAllSelects();
      toast(`Updated stream to ${stream}.`);
    });

    $("btn-export-json").addEventListener("click", () => {
      STORE.exportBackupJSON(appState.user, appState.data);
      toast("Full JSON backup downloaded.");
    });
    $("input-import-json").addEventListener("change", e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed.data || !Array.isArray(parsed.data.sessions)) throw new Error("Invalid backup file.");
          appState.data = parsed.data;
          saveData();
          renderActiveView();
          toast("Backup restored successfully!");
        } catch (err) {
          toast(err.message || "Could not import backup.", "error");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });
    $("btn-load-sample-data").addEventListener("click", () => {
      if (!confirm("Replace current logs with sample data for your 3 subjects?")) return;
      appState.data = STORE.buildSampleData(appState.user.subjects);
      saveData();
      renderActiveView();
      toast("Sample study logs & past paper marks loaded.");
    });
    $("btn-clear-data").addEventListener("click", () => {
      if (!confirm("Are you sure you want to clear all study logs, syllabus ticks, and past paper marks?")) return;
      appState.data = STORE.createEmptyData(appState.user.subjects);
      saveData();
      renderActiveView();
      toast("All study data reset.");
    });
    $("btn-logout").addEventListener("click", () => {
      if (TIMER.getSnapshot().running) TIMER.pause();
      STORE.logout();
      toast("Logged out.");
      routeScreen();
    });
  }

  /* ---------------- Init ---------------- */
  function init() {
    STORE.setTheme(STORE.getTheme());
    updateThemeIcons();

    TIMER.init({
      onTick: snap => updateTimerVisuals(snap),
      onPhaseComplete: meta => {
        if (meta.phase === "work" && appState.user && meta.subject && meta.unit) {
          logStudySession({
            subject: meta.subject,
            unit: meta.unit,
            durationMinutes: meta.minutes,
            date: STORE.todayStr(0),
            mode: "pomodoro",
            notes: meta.notes || "Completed Pomodoro focus round"
          });
          toast(`Focus round complete! Logged ${meta.minutes}m for ${DATA.getShortName(meta.subject)}. Time for a break.`);
        } else {
          toast("Break complete! Ready for your next focus round.");
        }
        if (appState.view === "timer") renderTimerView();
      }
    });

    bindEvents();
    routeScreen();

    // Register lightweight offline service worker when served over http(s)
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
