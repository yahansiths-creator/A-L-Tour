/* AL2027 Pulse — Stopwatch & Pomodoro Timer Engine
   Wall-clock accurate, survives tab switches and page reloads, soft Web Audio chime. */

window.AL_TIMER = (function () {
  const STATE_KEY = "al2027_timer_state_v1";
  let intervalId = null;
  let onTickCb = null;
  let onPhaseCompleteCb = null;

  const defaultState = () => ({
    mode: "pomodoro",         // "stopwatch" | "pomodoro"
    phase: "work",            // "work" | "short" | "long"
    running: false,
    startedAt: null,          // ms epoch when currently running segment began
    accumulatedMs: 0,         // ms elapsed before current running segment
    workMin: 25,
    shortMin: 5,
    longMin: 15,
    roundsCompleted: 0,
    subject: "",
    unit: "",
    notes: ""
  });

  let state = loadState();

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STATE_KEY));
      if (!raw) return defaultState();
      return { ...defaultState(), ...raw };
    } catch {
      return defaultState();
    }
  }

  function persist() {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch { /* ignore quota */ }
  }

  function getPhaseDurationMs() {
    if (state.phase === "short") return state.shortMin * 60000;
    if (state.phase === "long") return state.longMin * 60000;
    return state.workMin * 60000;
  }

  function getElapsedMs() {
    return state.accumulatedMs + (state.running && state.startedAt ? Date.now() - state.startedAt : 0);
  }

  function getDisplayMs() {
    const elapsed = getElapsedMs();
    if (state.mode === "stopwatch") return elapsed;
    return Math.max(0, getPhaseDurationMs() - elapsed);
  }

  function getProgress() {
    if (state.mode === "stopwatch") {
      // One full ring per hour in stopwatch mode
      return ((getElapsedMs() % 3600000) / 3600000);
    }
    const dur = getPhaseDurationMs();
    return dur > 0 ? Math.min(1, getElapsedMs() / dur) : 0;
  }

  function formatClock(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // Gentle synthesized chime via Web Audio API (0 KB audio asset!)
  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.11, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.6);
      });
    } catch { /* ignore autoplay restrictions */ }
  }

  function startLoop() {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(() => {
      if (state.mode === "pomodoro" && state.running) {
        if (getElapsedMs() >= getPhaseDurationMs()) {
          handlePomodoroComplete();
          return;
        }
      }
      if (onTickCb) onTickCb(getSnapshot());
    }, 250);
  }

  function stopLoop() {
    if (intervalId) { clearInterval(intervalId); intervalId = null; }
  }

  function handlePomodoroComplete() {
    const finishedPhase = state.phase;
    const finishedMinutes = finishedPhase === "work" ? state.workMin : finishedPhase === "short" ? state.shortMin : state.longMin;
    const meta = {
      phase: finishedPhase,
      minutes: finishedMinutes,
      subject: state.subject,
      unit: state.unit,
      notes: state.notes
    };

    state.running = false;
    state.startedAt = null;
    state.accumulatedMs = 0;

    if (finishedPhase === "work") {
      state.roundsCompleted += 1;
      state.phase = state.roundsCompleted % 4 === 0 ? "long" : "short";
    } else {
      state.phase = "work";
    }

    stopLoop();
    persist();
    playChime();
    if (onPhaseCompleteCb) onPhaseCompleteCb(meta);
    if (onTickCb) onTickCb(getSnapshot());
  }

  function getSnapshot() {
    const displayMs = getDisplayMs();
    return {
      ...state,
      elapsedMs: getElapsedMs(),
      displayMs,
      clock: formatClock(displayMs),
      progress: getProgress(),
      phaseDurationMs: getPhaseDurationMs()
    };
  }

  function init({ onTick, onPhaseComplete }) {
    onTickCb = onTick;
    onPhaseCompleteCb = onPhaseComplete;
    if (state.running) startLoop();
    if (onTickCb) onTickCb(getSnapshot());
  }

  function setConfig(patch) {
    state = { ...state, ...patch };
    persist();
    if (onTickCb) onTickCb(getSnapshot());
  }

  function setMode(mode) {
    if (state.mode === mode) return;
    state.mode = mode;
    state.running = false;
    state.startedAt = null;
    state.accumulatedMs = 0;
    state.phase = "work";
    stopLoop();
    persist();
    if (onTickCb) onTickCb(getSnapshot());
  }

  function setPhase(phase) {
    state.phase = phase;
    state.running = false;
    state.startedAt = null;
    state.accumulatedMs = 0;
    stopLoop();
    persist();
    if (onTickCb) onTickCb(getSnapshot());
  }

  function start() {
    if (state.running) return;
    state.running = true;
    state.startedAt = Date.now();
    persist();
    startLoop();
    if (onTickCb) onTickCb(getSnapshot());
  }

  function pause() {
    if (!state.running) return;
    state.accumulatedMs = getElapsedMs();
    state.running = false;
    state.startedAt = null;
    stopLoop();
    persist();
    if (onTickCb) onTickCb(getSnapshot());
  }

  function reset() {
    state.running = false;
    state.startedAt = null;
    state.accumulatedMs = 0;
    stopLoop();
    persist();
    if (onTickCb) onTickCb(getSnapshot());
  }

  function finishAndExtract() {
    const elapsedMs = getElapsedMs();
    const isWork = state.mode === "stopwatch" || state.phase === "work";
    const minutes = Math.max(0, Math.round(elapsedMs / 60000));
    const result = {
      isWork,
      elapsedMs,
      minutes: elapsedMs >= 30000 ? Math.max(1, minutes) : 0,
      mode: state.mode,
      subject: state.subject,
      unit: state.unit,
      notes: state.notes
    };
    reset();
    return result;
  }

  return { init, getSnapshot, setConfig, setMode, setPhase, start, pause, reset, finishAndExtract, formatClock };
})();
