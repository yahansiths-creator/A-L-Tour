/* AL2027 Pulse — Local Persistence, Auth (SHA-256 salted), Demo Data & Analytics Engine */

window.AL_STORE = (function () {
  const KEYS = {
    USERS: "al2027_users_v1",
    SESSION: "al2027_session_v1",
    THEME: "al2027_theme_v1",
    DATA_PREFIX: "al2027_data_v1_"
  };

  function safeParse(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
  }

  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // Salted SHA-256 password hash via Web Crypto (graceful fallback if unavailable in insecure contexts)
  async function hashPassword(password, salt) {
    const input = `${salt}::${password}`;
    if (window.crypto && window.crypto.subtle) {
      const enc = new TextEncoder().encode(input);
      const buf = await window.crypto.subtle.digest("SHA-256", enc);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    // Simple deterministic fallback for file:// edge cases
    let h = 5381;
    for (let i = 0; i < input.length; i++) h = ((h << 5) + h) ^ input.charCodeAt(i);
    return `fb_${(h >>> 0).toString(16)}`;
  }

  function getUsers() {
    return safeParse(localStorage.getItem(KEYS.USERS), []);
  }

  function saveUsers(users) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  }

  function getSession() {
    return safeParse(localStorage.getItem(KEYS.SESSION), null);
  }

  function setSession(userId) {
    if (!userId) localStorage.removeItem(KEYS.SESSION);
    else localStorage.setItem(KEYS.SESSION, JSON.stringify({ userId, at: new Date().toISOString() }));
  }

  function getCurrentUser() {
    const sess = getSession();
    if (!sess) return null;
    return getUsers().find(u => u.id === sess.userId) || null;
  }

  function updateUser(userId, patch) {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...patch };
    saveUsers(users);
    return users[idx];
  }

  async function registerEmail({ name, email, password }) {
    const normEmail = email.trim().toLowerCase();
    const users = getUsers();
    if (users.some(u => u.email === normEmail)) {
      throw new Error("An account with this email already exists.");
    }
    const salt = Math.random().toString(36).slice(2, 12);
    const passwordHash = await hashPassword(password, salt);
    const user = {
      id: uid("usr"),
      name: name.trim(),
      email: normEmail,
      provider: "email",
      salt,
      passwordHash,
      onboarded: false,
      stream: "Physical Science",
      subjects: [...window.AL_DATA.STREAMS["Physical Science"].defaultSubjects],
      district: "Colombo",
      dailyGoalHours: 6,
      examDate: "2027-08-02T08:30:00+05:30",
      pomoWorkMin: 25,
      pomoShortMin: 5,
      pomoLongMin: 15,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    saveUsers(users);
    setSession(user.id);
    return user;
  }

  async function loginEmail({ email, password }) {
    const normEmail = email.trim().toLowerCase();
    const users = getUsers();
    const user = users.find(u => u.email === normEmail);
    if (!user) throw new Error("No account found for this email.");
    if (user.provider === "google" && !user.passwordHash) {
      throw new Error("This account uses Google Sign-In. Please continue with Google.");
    }
    const hash = await hashPassword(password, user.salt);
    if (hash !== user.passwordHash) throw new Error("Incorrect password. Please try again.");
    setSession(user.id);
    return user;
  }

  function loginGoogleMock({ name, email }) {
    const normEmail = email.trim().toLowerCase();
    const users = getUsers();
    let user = users.find(u => u.email === normEmail);
    if (!user) {
      user = {
        id: uid("usr"),
        name: name.trim(),
        email: normEmail,
        provider: "google",
        salt: null,
        passwordHash: null,
        onboarded: false,
        stream: "Physical Science",
        subjects: [...window.AL_DATA.STREAMS["Physical Science"].defaultSubjects],
        district: "Colombo",
        dailyGoalHours: 6,
        examDate: "2027-08-02T08:30:00+05:30",
        pomoWorkMin: 25,
        pomoShortMin: 5,
        pomoLongMin: 15,
        createdAt: new Date().toISOString()
      };
      users.push(user);
      saveUsers(users);
    }
    setSession(user.id);
    return user;
  }

  function ensureDemoUser() {
    const users = getUsers();
    let demo = users.find(u => u.email === "kavindu.demo@al2027.lk");
    if (!demo) {
      demo = {
        id: "usr_demo_al2027",
        name: "Kavindu Perera",
        email: "kavindu.demo@al2027.lk",
        provider: "google",
        salt: null,
        passwordHash: null,
        onboarded: true,
        stream: "Physical Science",
        subjects: ["Combined Mathematics", "Physics", "Chemistry"],
        district: "Colombo",
        dailyGoalHours: 6,
        examDate: "2027-08-02T08:30:00+05:30",
        pomoWorkMin: 25,
        pomoShortMin: 5,
        pomoLongMin: 15,
        createdAt: new Date().toISOString()
      };
      users.push(demo);
      saveUsers(users);
    }
    const existingData = localStorage.getItem(KEYS.DATA_PREFIX + demo.id);
    if (!existingData) {
      saveUserData(demo.id, buildSampleData(demo.subjects));
    }
    setSession(demo.id);
    return demo;
  }

  function logout() {
    setSession(null);
  }

  function createEmptyData(subjects) {
    const syllabus = {};
    subjects.forEach(s => {
      syllabus[s] = window.AL_DATA.getDefaultUnitsForSubject(s);
    });
    return { sessions: [], syllabus, papers: [] };
  }

  function ensureSyllabusForSubjects(data, subjects) {
    const next = { ...data.syllabus };
    subjects.forEach(s => {
      if (!Array.isArray(next[s]) || next[s].length === 0) {
        next[s] = window.AL_DATA.getDefaultUnitsForSubject(s);
      }
    });
    return { ...data, syllabus: next };
  }

  function getUserData(user) {
    if (!user) return createEmptyData([]);
    const raw = safeParse(localStorage.getItem(KEYS.DATA_PREFIX + user.id), null);
    if (!raw) {
      const fresh = createEmptyData(user.subjects);
      saveUserData(user.id, fresh);
      return fresh;
    }
    return ensureSyllabusForSubjects({
      sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
      syllabus: raw.syllabus || {},
      papers: Array.isArray(raw.papers) ? raw.papers : []
    }, user.subjects);
  }

  function saveUserData(userId, data) {
    localStorage.setItem(KEYS.DATA_PREFIX + userId, JSON.stringify(data));
  }

  // Generate realistic, motivating Sri Lankan A/L sample data relative to TODAY
  function buildSampleData(subjects) {
    const [s1, s2, s3] = subjects;
    const syllabus = {};
    subjects.forEach((s, si) => {
      const units = window.AL_DATA.getDefaultUnitsForSubject(s);
      const doneRatio = si === 0 ? 0.45 : si === 1 ? 0.52 : 0.36;
      const doneCount = Math.max(1, Math.round(units.length * doneRatio));
      syllabus[s] = units.map((u, idx) => ({
        ...u,
        completed: idx < doneCount,
        flagged: idx === doneCount || idx === doneCount + 1,
        completedAt: idx < doneCount ? todayStr(-(doneCount - idx) * 4) : null
      }));
    });

    const notesPool = [
      "Solved past paper structured questions & checked marking scheme",
      "Revised theory summary notes and key formulas",
      "Timed MCQ drill — reviewed weak concepts",
      "Completed tutorial sheet problems step-by-step",
      "Group revision & quick flashcards review",
      "Practiced derivation proofs and graph sketches"
    ];

    const sessions = [];
    // Populate 30 days of realistic sessions with an active 6-day streak meeting >=6h goal!
    for (let d = 29; d >= 0; d--) {
      const date = todayStr(-d);
      // Guarantee last 6 days (including yesterday) meet >=6h, today has ~4.25h in progress
      let dayTargetMins;
      if (d === 0) dayTargetMins = 255; // 4h 15m today so user can watch progress bar grow
      else if (d <= 6) dayTargetMins = 360 + ((d * 17) % 90);
      else if (d === 7) dayTargetMins = 210; // break streak before day 6
      else if (d === 14 || d === 21) dayTargetMins = 180;
      else dayTargetMins = 240 + ((d * 31) % 180);

      const parts = d === 0 ? [
        { subj: s1, min: 105 },
        { subj: s2, min: 90 },
        { subj: s3, min: 60 }
      ] : [
        { subj: s1, min: Math.round(dayTargetMins * (d % 3 === 0 ? 0.44 : 0.38)) },
        { subj: s2, min: Math.round(dayTargetMins * (d % 2 === 0 ? 0.36 : 0.34)) },
        { subj: s3, min: Math.max(30, dayTargetMins - Math.round(dayTargetMins * (d % 3 === 0 ? 0.44 : 0.38)) - Math.round(dayTargetMins * (d % 2 === 0 ? 0.36 : 0.34))) }
      ];

      parts.forEach((p, idx) => {
        const units = syllabus[p.subj];
        const unit = units[(d + idx * 2) % units.length];
        sessions.push({
          id: uid("ses"),
          subject: p.subj,
          unit: unit ? unit.title : "General Revision",
          durationMinutes: p.min,
          date,
          mode: idx === 0 ? "pomodoro" : idx === 1 ? "stopwatch" : "manual",
          notes: notesPool[(d + idx) % notesPool.length],
          createdAt: `${date}T${String(9 + idx * 3).padStart(2, "0")}:00:00`
        });
      });
    }

    // Past paper progression (2015-2026) showing realistic upward growth!
    const papers = [];
    const years = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
    years.forEach((year, i) => {
      const progression = i * 2.8;
      // Subject 1
      const m1 = Math.min(96, Math.round(52 + progression + (i % 2 === 0 ? 3 : -2)));
      const e1 = Math.min(92, Math.round(48 + progression + (i % 3 === 0 ? 2 : -1)));
      const meta1 = window.AL_DATA.getPaperMeta(s1);
      papers.push({
        id: uid("pp"),
        subject: s1,
        year,
        mcqRaw: Math.round((m1 / 100) * meta1.p1Max),
        mcqMax: meta1.p1Max,
        mcqPct: m1,
        essayRaw: Math.round((e1 / 100) * meta1.p2Max),
        essayMax: meta1.p2Max,
        essayPct: e1,
        totalPct: Math.round((m1 + e1) / 2),
        notes: year >= 2023 ? "Completed under exam timing." : "Focused on marking scheme keywords.",
        loggedAt: todayStr(-(years.length - i) * 5)
      });

      // Subject 2 (skip one year for variety)
      if (year !== 2016) {
        const m2 = Math.min(95, Math.round(56 + progression * 0.9 + (i % 3 === 1 ? 3 : -1)));
        const e2 = Math.min(90, Math.round(50 + progression * 0.95));
        const meta2 = window.AL_DATA.getPaperMeta(s2);
        papers.push({
          id: uid("pp"),
          subject: s2,
          year,
          mcqRaw: Math.round((m2 / 100) * meta2.p1Max),
          mcqMax: meta2.p1Max,
          mcqPct: m2,
          essayRaw: Math.round((e2 / 100) * meta2.p2Max),
          essayMax: meta2.p2Max,
          essayPct: e2,
          totalPct: Math.round((m2 + e2) / 2),
          notes: "Reviewed MCQs with conceptual traps.",
          loggedAt: todayStr(-(years.length - i) * 4)
        });
      }

      // Subject 3 (slightly lower to give Smart Insights something realistic to coach on!)
      if (year >= 2017) {
        const m3 = Math.min(90, Math.round(46 + (i - 2) * 3.1 + (i % 2 === 0 ? 2 : -3)));
        const e3 = Math.min(86, Math.round(42 + (i - 2) * 3.0));
        const meta3 = window.AL_DATA.getPaperMeta(s3);
        papers.push({
          id: uid("pp"),
          subject: s3,
          year,
          mcqRaw: Math.round((m3 / 100) * meta3.p1Max),
          mcqMax: meta3.p1Max,
          mcqPct: m3,
          essayRaw: Math.round((e3 / 100) * meta3.p2Max),
          essayMax: meta3.p2Max,
          essayPct: e3,
          totalPct: Math.round((m3 + e3) / 2),
          notes: "Needs extra revision on organic / calculation sections.",
          loggedAt: todayStr(-(years.length - i) * 3)
        });
      }
    });

    return { sessions, syllabus, papers };
  }

  // Standard Sri Lankan G.C.E. A/L Grade helper
  function getGrade(pct) {
    if (pct >= 75) return "A";
    if (pct >= 65) return "B";
    if (pct >= 55) return "C";
    if (pct >= 40) return "S";
    return "W";
  }

  function formatHours(minutes) {
    const hrs = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    if (hrs === 0) return `${mins}m`;
    if (mins === 0) return `${hrs}h`;
    return `${hrs}h ${mins}m`;
  }

  function formatDecimalHours(minutes) {
    return (minutes / 60).toFixed(1);
  }

  // Analytics calculator
  function computeAnalytics(user, data) {
    const goalMins = Math.max(30, Math.round((Number(user.dailyGoalHours) || 6) * 60));
    const today = todayStr(0);

    // Aggregate by date
    const byDate = {};
    const bySubject = {};
    user.subjects.forEach(s => { bySubject[s] = 0; });

    let totalMins = 0;
    data.sessions.forEach(ses => {
      const m = Number(ses.durationMinutes) || 0;
      totalMins += m;
      byDate[ses.date] = (byDate[ses.date] || 0) + m;
      if (bySubject[ses.subject] !== undefined) bySubject[ses.subject] += m;
    });

    const todayMins = byDate[today] || 0;
    const goalPct = Math.min(100, Math.round((todayMins / goalMins) * 100));

    // Daily arrays for 7 and 30 days
    function buildSeries(days) {
      const arr = [];
      for (let i = days - 1; i >= 0; i--) {
        const dt = todayStr(-i);
        const mins = byDate[dt] || 0;
        const dObj = new Date(dt + "T12:00:00");
        arr.push({
          date: dt,
          label: days === 7
            ? dObj.toLocaleDateString("en-LK", { weekday: "short" })
            : `${dObj.getDate()}/${dObj.getMonth() + 1}`,
          fullLabel: dObj.toLocaleDateString("en-LK", { weekday: "short", month: "short", day: "numeric" }),
          minutes: mins,
          hours: +(mins / 60).toFixed(2),
          metGoal: mins >= goalMins
        });
      }
      return arr;
    }

    const last7 = buildSeries(7);
    const last30 = buildSeries(30);
    const avg7Mins = last7.reduce((a, b) => a + b.minutes, 0) / 7;
    const avg30Mins = last30.reduce((a, b) => a + b.minutes, 0) / 30;
    const activeDays = Object.keys(byDate).filter(d => byDate[d] > 0).length;

    // Streak calculation: consecutive days meeting goal up to today (or yesterday if today still in progress)
    let currentStreak = 0;
    let cursor = byDate[today] >= goalMins ? 0 : -1;
    for (let i = 0; i < 400; i++) {
      const dt = todayStr(cursor - i);
      if ((byDate[dt] || 0) >= goalMins) currentStreak++;
      else break;
    }

    // Best streak across all logged dates
    const sortedDates = Object.keys(byDate).filter(d => byDate[d] >= goalMins).sort();
    let bestStreak = 0;
    let run = 0;
    let prevDate = null;
    sortedDates.forEach(dt => {
      if (prevDate) {
        const diff = Math.round((new Date(dt + "T12:00:00") - new Date(prevDate + "T12:00:00")) / 86400000);
        run = diff === 1 ? run + 1 : 1;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prevDate = dt;
    });

    // Subject distribution sorted
    const subjectStats = user.subjects.map((subj, idx) => {
      const mins = bySubject[subj] || 0;
      const pct = totalMins > 0 ? (mins / totalMins) * 100 : 0;
      return {
        subject: subj,
        short: window.AL_DATA.getShortName(subj),
        minutes: mins,
        hours: +(mins / 60).toFixed(1),
        pct: +pct.toFixed(1),
        colorIndex: idx
      };
    });

    const sortedSubj = [...subjectStats].sort((a, b) => b.minutes - a.minutes);
    const mostStudied = totalMins > 0 ? sortedSubj[0] : null;
    const leastStudied = totalMins > 0 ? sortedSubj[sortedSubj.length - 1] : null;

    // Balance score (100 = perfectly equal 33.3% split)
    let balanceScore = 0;
    if (totalMins > 0 && subjectStats.length === 3) {
      const deviation = subjectStats.reduce((sum, s) => sum + Math.abs(s.pct - 33.33), 0);
      balanceScore = Math.max(0, Math.round(100 - deviation * 0.9));
    }

    // Syllabus overall & per subject
    let totalUnits = 0;
    let doneUnits = 0;
    const syllabusStats = user.subjects.map((subj, idx) => {
      const list = data.syllabus[subj] || [];
      const done = list.filter(u => u.completed).length;
      totalUnits += list.length;
      doneUnits += done;
      return {
        subject: subj,
        short: window.AL_DATA.getShortName(subj),
        done,
        total: list.length,
        pct: list.length > 0 ? Math.round((done / list.length) * 100) : 0,
        colorIndex: idx
      };
    });
    const overallSyllabusPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

    // Past paper summary
    const paperCount = data.papers.length;
    const avgPaperScore = paperCount > 0
      ? Math.round(data.papers.reduce((s, p) => s + Number(p.totalPct || 0), 0) / paperCount)
      : null;

    // Days left until exam
    const examMs = new Date(user.examDate || "2027-08-02T08:30:00+05:30").getTime();
    const daysLeft = Math.max(0, Math.ceil((examMs - Date.now()) / 86400000));
    const projectedHoursLeft = Math.round((avg7Mins / 60) * daysLeft);

    return {
      goalMins,
      todayMins,
      goalPct,
      totalMins,
      activeDays,
      currentStreak,
      bestStreak,
      last7,
      last30,
      avg7Mins,
      avg30Mins,
      subjectStats,
      mostStudied,
      leastStudied,
      balanceScore,
      syllabusStats,
      totalUnits,
      doneUnits,
      overallSyllabusPct,
      paperCount,
      avgPaperScore,
      daysLeft,
      projectedHoursLeft
    };
  }

  // Theme
  function getTheme() {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function setTheme(theme) {
    localStorage.setItem(KEYS.THEME, theme);
    document.documentElement.setAttribute("data-theme", theme);
  }

  // CSV Export helper
  function exportSessionsCSV(user, sessions) {
    const header = ["Date", "Subject", "Unit / Lesson", "Duration (Minutes)", "Duration (Hours)", "Mode", "Notes"];
    const rows = sessions.map(s => [
      s.date,
      s.subject,
      s.unit,
      s.durationMinutes,
      (s.durationMinutes / 60).toFixed(2),
      s.mode || "manual",
      (s.notes || "").replace(/\r?\n/g, " ")
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const csv = [header.join(","), ...rows].join("\n");
    downloadBlob(csv, `al2027-study-logs-${todayStr(0)}.csv`, "text/csv;charset=utf-8;");
  }

  function exportBackupJSON(user, data) {
    const payload = { app: "AL2027 Pulse", version: 1, exportedAt: new Date().toISOString(), profile: { name: user.name, stream: user.stream, subjects: user.subjects, district: user.district, dailyGoalHours: user.dailyGoalHours, examDate: user.examDate }, data };
    downloadBlob(JSON.stringify(payload, null, 2), `al2027-backup-${todayStr(0)}.json`, "application/json");
  }

  function downloadBlob(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    todayStr,
    uid,
    getCurrentUser,
    updateUser,
    registerEmail,
    loginEmail,
    loginGoogleMock,
    ensureDemoUser,
    logout,
    getUserData,
    saveUserData,
    createEmptyData,
    buildSampleData,
    getGrade,
    formatHours,
    formatDecimalHours,
    computeAnalytics,
    getTheme,
    setTheme,
    exportSessionsCSV,
    exportBackupJSON
  };
})();
