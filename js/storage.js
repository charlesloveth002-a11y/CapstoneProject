/* ==========================================================================
   Qurio Local Persistence Layer
   Safely stores candidate preferences, completed attempts, and active sessions.
   ========================================================================== */

(function (global) {
  "use strict";

  const KEYS = {
    prefs: "qurio_wd001_prefs_v1",
    history: "qurio_wd001_history_v1",
    activeSession: "qurio_wd001_session_v1",
  };

  const DEFAULT_PREFS = {
    candidateName: "",
    questionCount: 10,
    difficulty: "all",
    timerMode: "paper",
    mode: "exam",
  };

  function safeRead(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_err) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function safeRemove(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (_err) {
      // Ignore quota / privacy mode errors
    }
  }

  function getPrefs() {
    return Object.assign({}, DEFAULT_PREFS, safeRead(KEYS.prefs, {}));
  }

  function savePrefs(partial) {
    const merged = Object.assign({}, getPrefs(), partial);
    safeWrite(KEYS.prefs, merged);
    return merged;
  }

  function getHistory() {
    const list = safeRead(KEYS.history, []);
    return Array.isArray(list) ? list : [];
  }

  function addAttempt(attempt) {
    const history = getHistory();
    history.unshift(attempt);
    const trimmed = history.slice(0, 100);
    safeWrite(KEYS.history, trimmed);
    return trimmed;
  }

  function getAttemptById(id) {
    return getHistory().find((entry) => entry.id === id) || null;
  }

  function clearHistory() {
    safeRemove(KEYS.history);
  }

  function getActiveSession() {
    const session = safeRead(KEYS.activeSession, null);
    if (!session || !Array.isArray(session.questions) || !session.questions.length) {
      return null;
    }
    return session;
  }

  function saveActiveSession(session) {
    if (!session) {
      safeRemove(KEYS.activeSession);
      return;
    }
    safeWrite(KEYS.activeSession, session);
  }

  function clearActiveSession() {
    safeRemove(KEYS.activeSession);
  }

  function getStats() {
    const history = getHistory();
    if (!history.length) {
      return {
        totalAttempts: 0,
        averageScore: null,
        bestScore: null,
        totalSeconds: 0,
        bestByPaper: {},
      };
    }
    let sumPct = 0;
    let bestPct = 0;
    let totalSeconds = 0;
    const bestByPaper = {};

    for (let i = 0; i < history.length; i += 1) {
      const a = history[i];
      sumPct += a.percentage;
      if (a.percentage > bestPct) bestPct = a.percentage;
      totalSeconds += a.timeTakenSeconds || 0;
      if (bestByPaper[a.paperId] == null || a.percentage > bestByPaper[a.paperId]) {
        bestByPaper[a.paperId] = a.percentage;
      }
    }

    return {
      totalAttempts: history.length,
      averageScore: Math.round(sumPct / history.length),
      bestScore: bestPct,
      totalSeconds,
      bestByPaper,
    };
  }

  global.QurioStorage = {
    DEFAULT_PREFS,
    getPrefs,
    savePrefs,
    getHistory,
    addAttempt,
    getAttemptById,
    clearHistory,
    getActiveSession,
    saveActiveSession,
    clearActiveSession,
    getStats,
  };
})(window);
