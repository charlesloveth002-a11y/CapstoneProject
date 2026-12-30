/* ==========================================================================
   Qurio — Application Controller & View Renderer
   Pure ES6 JavaScript (classic scripts for full file:// and HTTP compatibility)
   ========================================================================== */

(function (global) {
  "use strict";

  const { TRACKS, PAPERS, getTrackById, getPaperById, getPapersByTrack, getTotalQuestionCount } =
    global.QurioQuestions;
  const {
    OPTION_LETTERS,
    escapeHtml,
    shuffle,
    pad2,
    formatDuration,
    formatDate,
    getStanding,
    downloadCsv,
    uid,
  } = global.QurioUtils;
  const Storage = global.QurioStorage;
  const { createTimer } = global.QurioTimer;
  const { getTrackCertificateData, downloadCertificatePng } = global.QurioCertificate;

  const ICONS = {
    arrowRight:
      '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>',
    arrowLeft:
      '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>',
    clock:
      '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.35"/><path d="M8 4.8V8l2.4 1.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="square"/></svg>',
    flag:
      '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 2v12M3 3h9l-1.8 3.2L12 9.5H3" stroke="currentColor" stroke-width="1.35" stroke-linejoin="miter"/></svg>',
    flagFilled:
      '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 2v12" stroke="currentColor" stroke-width="1.35"/><path d="M3 3h9l-1.8 3.2L12 9.5H3V3z" fill="currentColor" stroke="currentColor" stroke-width="1.2"/></svg>',
    print:
      '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6V2.5h8V6M4 11.5H2.5V6.5h11v5H12" stroke="currentColor" stroke-width="1.3"/><rect x="4" y="9.5" width="8" height="4" stroke="currentColor" stroke-width="1.3"/></svg>',
    download:
      '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.5v8M4.8 7.5L8 10.7l3.2-3.2M2.5 13h11" stroke="currentColor" stroke-width="1.35" stroke-linecap="square"/></svg>',
    pause:
      '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="4" y="3" width="2.8" height="10" fill="currentColor"/><rect x="9.2" y="3" width="2.8" height="10" fill="currentColor"/></svg>',
  };

  const appEl = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const progressRail = document.getElementById("progress-rail");
  const progressFill = document.getElementById("progress-rail-fill");
  const srAnnouncer = document.getElementById("sr-announcer");
  const toastEl = document.getElementById("toast");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileMenuBtn = document.getElementById("btn-mobile-menu");

  const state = {
    route: "home",
    routeParam: null,
    trackFilter: "all",
    reviewFilter: "all",
    historyPaperFilter: "all",
    historyStandingFilter: "all",
    prefs: Storage.getPrefs(),
    session: null,
    toastTimerId: null,
    lastTimerDisplay: "",
    modalOpen: false,
    modalCloseHandler: null,
  };

  const timer = createTimer({
    onTick: handleTimerTick,
    onExpire: handleTimerExpire,
  });

  /* ------------------------------------------------------------------------
     Announcements & Toast
     ------------------------------------------------------------------------ */
  function announce(message) {
    if (!srAnnouncer) return;
    srAnnouncer.textContent = "";
    global.setTimeout(() => {
      srAnnouncer.textContent = message;
    }, 30);
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (state.toastTimerId) global.clearTimeout(state.toastTimerId);
    state.toastTimerId = global.setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     Routing
     ------------------------------------------------------------------------ */
  function navigate(hash, replace) {
    if (replace) {
      global.history.replaceState(null, "", hash);
      handleRouteChange();
    } else if (global.location.hash === hash) {
      handleRouteChange();
    } else {
      global.location.hash = hash;
    }
  }

  function parseHash() {
    const raw = (global.location.hash || "#/").replace(/^#/, "");
    const clean = raw.startsWith("/") ? raw.slice(1) : raw;
    const parts = clean.split("/").filter(Boolean);
    if (!parts.length) return { route: "home", param: null };
    if (parts[0] === "paper" && parts[1]) return { route: "paper", param: parts[1] };
    if (parts[0] === "exam") return { route: "exam", param: null };
    if (parts[0] === "results" && parts[1]) return { route: "results", param: parts[1] };
    if (parts[0] === "certificates") return { route: "certificates", param: null };
    if (parts[0] === "certificate" && parts[1]) return { route: "certificate", param: parts[1] };
    if (parts[0] === "history") return { route: "history", param: null };
    if (parts[0] === "methodology") return { route: "methodology", param: null };
    return { route: "home", param: null };
  }

  function updateNavHighlight(route) {
    const activeKey =
      route === "history"
        ? "history"
        : route === "certificates" || route === "certificate"
        ? "certificates"
        : route === "methodology"
        ? "methodology"
        : route === "home" || route === "paper"
        ? "home"
        : "";
    document.querySelectorAll("[data-route]").forEach((link) => {
      if (link.classList.contains("brand")) return;
      link.classList.toggle("is-active", link.getAttribute("data-route") === activeKey);
    });
  }

  function closeMobileNav() {
    if (mobileNav && !mobileNav.hidden) {
      mobileNav.hidden = true;
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    }
  }

  function handleRouteChange() {
    closeMobileNav();
    closeModal();

    const parsed = parseHash();
    const leavingExam = state.route === "exam" && parsed.route !== "exam";
    if (leavingExam && state.session) {
      checkpointSessionTime();
      timer.stop();
    }

    state.route = parsed.route;
    state.routeParam = parsed.param;
    state.reviewFilter = "all";
    updateNavHighlight(state.route);

    progressRail.hidden = !(state.route === "exam" && Boolean(state.session));

    switch (state.route) {
      case "home":
        renderHome();
        break;
      case "paper":
        renderCoverSheet(state.routeParam);
        break;
      case "exam":
        ensureExamSession();
        break;
      case "results":
        renderResults(state.routeParam);
        break;
      case "certificates":
        renderCertificates();
        break;
      case "certificate":
        renderCertificateView(state.routeParam);
        break;
      case "history":
        renderHistory();
        break;
      case "methodology":
        renderMethodology();
        break;
      default:
        renderHome();
        break;
    }

    global.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ------------------------------------------------------------------------
     Session & Timer Management
     ------------------------------------------------------------------------ */
  function getFilteredPool(paper, difficulty) {
    if (!difficulty || difficulty === "all") return paper.questions.slice();
    return paper.questions.filter((q) => q.difficulty === difficulty);
  }

  function buildSessionQuestions(paper, prefs) {
    const pool = getFilteredPool(paper, prefs.difficulty);
    const chosen = shuffle(pool).slice(0, Math.min(prefs.questionCount, pool.length));
    return chosen.map((q) => {
      const indexedOptions = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
      const shuffledOptions = shuffle(indexedOptions);
      const correctIndex = shuffledOptions.findIndex((item) => item.isCorrect);
      return {
        id: q.id,
        difficulty: q.difficulty,
        prompt: q.prompt,
        code: q.code || null,
        options: shuffledOptions.map((item) => item.text),
        correctIndex,
        explanation: q.explanation,
      };
    });
  }

  function startNewExam(paperId) {
    const paper = getPaperById(paperId);
    if (!paper) {
      navigate("#/");
      return;
    }
    const track = getTrackById(paper.trackId);
    const questions = buildSessionQuestions(paper, state.prefs);
    if (!questions.length) {
      showToast("No questions match the selected difficulty filter.");
      return;
    }

    const totalLimitSeconds =
      state.prefs.timerMode === "paper" ? questions.length * paper.secondsPerQuestion : 0;

    state.session = {
      id: uid("ses"),
      paperId: paper.id,
      paperOrder: paper.order,
      paperCode: paper.code,
      paperTitle: paper.title,
      trackLabel: track ? track.title : "Technical Track",
      passMark: paper.passMark,
      secondsPerQuestion: paper.secondsPerQuestion,
      mode: state.prefs.mode,
      timerMode: state.prefs.timerMode,
      difficulty: state.prefs.difficulty,
      candidateName: (state.prefs.candidateName || "").trim(),
      questions,
      answers: {},
      flagged: {},
      locked: {},
      currentIndex: 0,
      paused: false,
      startedAt: new Date().toISOString(),
      elapsedSeconds: 0,
      perQuestionElapsed: 0,
      totalLimitSeconds,
    };

    Storage.saveActiveSession(state.session);
    navigate("#/exam");
  }

  function resumeSavedSession() {
    const saved = Storage.getActiveSession();
    if (!saved) {
      renderHome();
      return;
    }
    state.session = saved;
    state.session.paused = false;
    navigate("#/exam");
  }

  function discardSavedSession() {
    Storage.clearActiveSession();
    if (state.session) {
      timer.stop();
      state.session = null;
    }
    showToast("Saved assessment discarded.");
    renderHome();
  }

  function checkpointSessionTime() {
    if (!state.session) return;
    if (state.session.timerMode === "question") {
      Storage.saveActiveSession(state.session);
      return;
    }
    state.session.elapsedSeconds = timer.getElapsedSeconds();
    Storage.saveActiveSession(state.session);
  }

  function ensureExamSession() {
    if (!state.session) {
      const saved = Storage.getActiveSession();
      if (saved) {
        state.session = saved;
        state.session.paused = false;
      } else {
        navigate("#/", true);
        return;
      }
    }

    progressRail.hidden = false;
    renderExam();
    syncTimerForCurrentState();
  }

  function syncTimerForCurrentState() {
    const s = state.session;
    if (!s) return;

    if (s.timerMode === "paper") {
      timer.start({
        mode: "countdown",
        limitSeconds: s.totalLimitSeconds,
        initialElapsedSeconds: s.elapsedSeconds || 0,
      });
    } else if (s.timerMode === "question") {
      timer.start({
        mode: "countdown",
        limitSeconds: s.secondsPerQuestion,
        initialElapsedSeconds: s.perQuestionElapsed || 0,
      });
    } else {
      timer.start({
        mode: "elapsed",
        initialElapsedSeconds: s.elapsedSeconds || 0,
      });
    }

    if (s.paused) {
      timer.pause();
    }
  }

  function handleTimerTick(snapshot) {
    const s = state.session;
    if (!s || state.route !== "exam") return;

    const box = document.getElementById("timer-box");
    const textEl = document.getElementById("timer-value");
    if (!box || !textEl) return;

    let display;
    let warn = false;
    let critical = false;

    if (s.timerMode === "untimed") {
      display = formatDuration(snapshot.elapsed);
    } else {
      const rem = snapshot.remaining != null ? snapshot.remaining : 0;
      display = formatDuration(rem);
      if (s.timerMode === "paper") {
        warn = rem <= Math.min(60, Math.round(snapshot.limitSeconds * 0.2)) && rem > 15;
        critical = rem <= 15;
      } else {
        warn = rem <= 12 && rem > 5;
        critical = rem <= 5;
      }
    }

    if (display !== state.lastTimerDisplay) {
      state.lastTimerDisplay = display;
      textEl.textContent = display;
    }

    box.classList.toggle("is-warning", warn);
    box.classList.toggle("is-critical", critical);
  }

  function handleTimerExpire() {
    const s = state.session;
    if (!s) return;

    if (s.timerMode === "paper") {
      announce("Time has expired. Submitting assessment.");
      showToast("Time expired. Your assessment has been submitted.");
      finalizeExam(true);
      return;
    }

    if (s.timerMode === "question") {
      const idx = s.currentIndex;
      s.elapsedSeconds = (s.elapsedSeconds || 0) + s.secondsPerQuestion;
      s.perQuestionElapsed = 0;
      s.locked[idx] = true;

      if (idx < s.questions.length - 1) {
        s.currentIndex += 1;
        Storage.saveActiveSession(s);
        showToast("Time expired for that item. Moved to the next question.");
        announce(`Time expired. Question ${s.currentIndex + 1} of ${s.questions.length}.`);
        renderExam();
        timer.resetCountdown(s.secondsPerQuestion);
      } else {
        showToast("Final timer expired. Submitting assessment.");
        finalizeExam(true);
      }
    }
  }

  function togglePause() {
    const s = state.session;
    if (!s || state.route !== "exam") return;
    s.paused = !s.paused;
    if (s.paused) {
      timer.pause();
      if (s.timerMode === "question") {
        s.perQuestionElapsed = timer.getElapsedSeconds();
      } else {
        s.elapsedSeconds = timer.getElapsedSeconds();
      }
      announce("Assessment paused.");
    } else {
      timer.resume();
      announce("Assessment resumed.");
    }
    Storage.saveActiveSession(s);
    renderExam();
  }

  /* ------------------------------------------------------------------------
     Grading & Finalization
     ------------------------------------------------------------------------ */
  function finalizeExam(autoSubmitted) {
    const s = state.session;
    if (!s) return;

    const liveElapsed = timer.getElapsedSeconds();
    timer.stop();

    const totalSeconds =
      s.timerMode === "question" ? (s.elapsedSeconds || 0) + liveElapsed : liveElapsed;

    const totalQuestions = s.questions.length;
    let correctCount = 0;
    let answeredCount = 0;
    let flaggedCount = 0;
    const difficultyStats = {
      Foundational: { total: 0, correct: 0 },
      Standard: { total: 0, correct: 0 },
      Advanced: { total: 0, correct: 0 },
    };

    const reviewItems = s.questions.map((q, idx) => {
      const chosen = s.answers[idx] != null ? s.answers[idx] : null;
      const isFlagged = Boolean(s.flagged[idx]);
      const isCorrect = chosen !== null && chosen === q.correctIndex;
      if (chosen !== null) answeredCount += 1;
      if (isFlagged) flaggedCount += 1;
      if (isCorrect) correctCount += 1;

      if (!difficultyStats[q.difficulty]) {
        difficultyStats[q.difficulty] = { total: 0, correct: 0 };
      }
      difficultyStats[q.difficulty].total += 1;
      if (isCorrect) difficultyStats[q.difficulty].correct += 1;

      return {
        id: q.id,
        difficulty: q.difficulty,
        prompt: q.prompt,
        code: q.code,
        options: q.options,
        correctIndex: q.correctIndex,
        chosenIndex: chosen,
        isCorrect,
        isFlagged,
        explanation: q.explanation,
      };
    });

    const percentage = totalQuestions ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const accuracy = answeredCount ? Math.round((correctCount / answeredCount) * 1000) / 10 : 0;
    const standing = getStanding(percentage);

    const attempt = {
      id: uid("att"),
      paperId: s.paperId,
      paperOrder: s.paperOrder,
      paperCode: s.paperCode,
      paperTitle: s.paperTitle,
      trackLabel: s.trackLabel,
      candidateName: s.candidateName || "Candidate",
      mode: s.mode,
      timerMode: s.timerMode,
      difficulty: s.difficulty,
      completedAt: new Date().toISOString(),
      autoSubmitted: Boolean(autoSubmitted),
      totalQuestions,
      answeredCount,
      correctCount,
      incorrectCount: answeredCount - correctCount,
      unansweredCount: totalQuestions - answeredCount,
      flaggedCount,
      percentage,
      accuracy,
      passed: standing.passed,
      standingLabel: standing.label,
      timeTakenSeconds: Math.max(1, totalSeconds),
      avgSecondsPerQuestion: Math.max(1, Math.round(totalSeconds / Math.max(1, totalQuestions))),
      difficultyStats,
      items: reviewItems,
    };

    Storage.addAttempt(attempt);
    Storage.clearActiveSession();
    state.session = null;
    progressRail.hidden = true;
    announce(`Assessment graded. Score: ${correctCount} out of ${totalQuestions}, ${percentage} percent.`);
    navigate(`#/results/${attempt.id}`, true);
  }

  /* ------------------------------------------------------------------------
     View 1: Ordered Curriculum Catalogue (Home)
     ------------------------------------------------------------------------ */
  function renderPaperCard(paper, track, stats) {
    const poolCount = getFilteredPool(paper, state.prefs.difficulty).length;
    const effectiveCount = Math.min(state.prefs.questionCount, poolCount);
    const estMinutes = Math.max(1, Math.round((effectiveCount * paper.secondsPerQuestion) / 60));
    const best = stats.bestByPaper[paper.id];
    const topicsHtml = (paper.topics || [])
      .map((topic) => `<span class="topic-chip">${escapeHtml(topic)}</span>`)
      .join("");

    return `
      <article class="paper-card ${track.cardClass}">
        <div class="paper-card__top">
          <span class="paper-card__order">MODULE ${escapeHtml(paper.order)}</span>
          <span class="paper-card__code">${escapeHtml(paper.code)}</span>
        </div>
        <h3 class="paper-card__title">${escapeHtml(paper.title)}</h3>
        <p class="paper-card__desc">${escapeHtml(paper.description)}</p>
        <div class="paper-card__langs">${topicsHtml}</div>
        <div class="paper-card__foot">
          <div class="paper-card__meta">
            <span>${effectiveCount} items &middot; ${state.prefs.timerMode === "untimed" ? "Untimed" : `~${estMinutes} min`}</span>
            ${best != null ? `<span class="paper-card__best">Best: ${best}%</span>` : ""}
          </div>
          <a class="link-action" href="#/paper/${escapeHtml(paper.id)}">
            <span>Start</span>
            ${ICONS.arrowRight}
          </a>
        </div>
      </article>
    `;
  }

  function renderHome() {
    const stats = Storage.getStats();
    const saved = Storage.getActiveSession();
    const recent = Storage.getHistory().slice(0, 5);

    const visibleTracks =
      state.trackFilter === "all"
        ? TRACKS
        : TRACKS.filter((t) => t.id === state.trackFilter);

    const resumeHtml = saved
      ? `
        <div class="resume-banner" role="region" aria-label="Unfinished assessment">
          <div class="resume-banner__text">
            <strong>Unfinished assessment saved:</strong>
            ${escapeHtml(saved.paperCode)} &mdash; ${escapeHtml(saved.paperTitle)}
            <span class="resume-banner__meta">
              ${Object.keys(saved.answers || {}).length} of ${saved.questions.length} answered
              &middot; ${saved.mode === "practice" ? "Practice Mode" : "Examination Mode"}
            </span>
          </div>
          <div class="resume-banner__actions">
            <button type="button" class="btn btn--sm btn--secondary" data-action="discard-session">Discard</button>
            <button type="button" class="btn btn--sm btn--primary" data-action="resume-session">Resume</button>
          </div>
        </div>
      `
      : "";

    const historyAll = Storage.getHistory();
    const tracksHtml = visibleTracks
      .map((track) => {
        const papers = getPapersByTrack(track.id);
        const cert = getTrackCertificateData(track, papers, historyAll);
        const gridClass = papers.length === 2 ? "track-grid track-grid--two" : "track-grid";
        const progressBadge = cert.eligible
          ? `<a class="track-progress-pill track-progress-pill--ready" href="#/certificate/${escapeHtml(track.id)}">Certificate ready &rarr;</a>`
          : `<span class="track-progress-pill">${cert.completedCount}/${cert.totalCount} completed</span>`;
        return `
          <section class="track-group" aria-labelledby="track-${escapeHtml(track.id)}">
            <div class="track-head">
              <div class="track-head__left">
                <span class="track-badge ${track.badgeClass}">${escapeHtml(track.numeral)}</span>
                <h3 id="track-${escapeHtml(track.id)}" class="track-head__title">${escapeHtml(track.title)}</h3>
              </div>
              <div style="display:flex; align-items:baseline; gap:0.85rem; flex-wrap:wrap;">
                <span class="track-head__sub">${escapeHtml(track.subtitle)}</span>
                ${progressBadge}
              </div>
            </div>
            <div class="${gridClass}">
              ${papers.map((paper) => renderPaperCard(paper, track, stats)).join("")}
            </div>
          </section>
        `;
      })
      .join("");

    const recentHtml = recent.length
      ? `
        <section class="recent-section" aria-labelledby="recent-heading">
          <div class="section-head">
            <h2 id="recent-heading" class="section-head__title">Recent Assessment Record</h2>
            <a class="link-action" href="#/history">
              <span>View full ledger</span>
              ${ICONS.arrowRight}
            </a>
          </div>
          <div class="table-wrap">
            <table class="ledger-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Module</th>
                  <th>Mode</th>
                  <th class="num">Score</th>
                  <th>Standing</th>
                </tr>
              </thead>
              <tbody>
                ${recent
                  .map((a) => {
                    const standing = getStanding(a.percentage);
                    return `
                      <tr class="is-clickable" data-open-result="${escapeHtml(a.id)}" tabindex="0" role="link">
                        <td class="mono">${escapeHtml(formatDate(a.completedAt, false))}</td>
                        <td><strong>${escapeHtml(a.paperCode)}</strong> &mdash; ${escapeHtml(a.paperTitle)}</td>
                        <td>${a.mode === "practice" ? "Practice" : "Examination"}</td>
                        <td class="num">${a.correctCount}/${a.totalQuestions} (${a.percentage}%)</td>
                        <td><span class="tag ${standing.tagClass}">${escapeHtml(standing.label)}</span></td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </section>
      `
      : "";

    appEl.innerHTML = `
      <div class="container view">
        ${resumeHtml}

        <section class="hero-band" aria-label="Introduction">
          <div>
            <span class="hero__kicker">Project WD-001 &middot; Structured Curriculum</span>
            <h1 class="hero__title">Engineering mastery, <em>measured in sequence.</em></h1>
            <p class="hero__lead">
              One cohesive path covering Frontend, Backend, Full-Stack architecture, UI/UX design,
              and core programming languages. Progress from HTML5 and CSS3 through JavaScript, Python,
              PHP, SQL, TypeScript, APIs, Java, and C.
            </p>
          </div>
          <aside class="hero-stats" aria-label="Curriculum overview">
            <div class="hero-stats__row">
              <span class="hero-stats__label">Structured tracks</span>
              <span class="hero-stats__value">${TRACKS.length} ordered tracks</span>
            </div>
            <div class="hero-stats__row">
              <span class="hero-stats__label">Assessment modules</span>
              <span class="hero-stats__value">${PAPERS.length} modules</span>
            </div>
            <div class="hero-stats__row">
              <span class="hero-stats__label">Question bank</span>
              <span class="hero-stats__value">${getTotalQuestionCount()} verified items</span>
            </div>
            <div class="hero-stats__row">
              <span class="hero-stats__label">Completed &middot; Avg</span>
              <span class="hero-stats__value">${stats.totalAttempts} &middot; ${stats.averageScore != null ? `${stats.averageScore}%` : "&mdash;"}</span>
            </div>
          </aside>
        </section>

        <section class="config-slip" aria-label="Sitting configuration">
          <div class="field">
            <label class="field__label" for="pref-name">Candidate Name (Optional)</label>
            <input
              id="pref-name"
              type="text"
              class="input"
              maxlength="60"
              placeholder="Printed on results transcript"
              value="${escapeHtml(state.prefs.candidateName)}"
            />
          </div>
          <div class="field">
            <label class="field__label" for="pref-count">Session Length</label>
            <select id="pref-count" class="select">
              <option value="5" ${state.prefs.questionCount === 5 ? "selected" : ""}>5 questions (Quick)</option>
              <option value="8" ${state.prefs.questionCount === 8 ? "selected" : ""}>8 questions (Standard)</option>
              <option value="10" ${state.prefs.questionCount === 10 ? "selected" : ""}>10 questions (Full module)</option>
            </select>
          </div>
          <div class="field">
            <label class="field__label" for="pref-difficulty">Difficulty Filter</label>
            <select id="pref-difficulty" class="select">
              <option value="all" ${state.prefs.difficulty === "all" ? "selected" : ""}>All levels (Mixed)</option>
              <option value="Foundational" ${state.prefs.difficulty === "Foundational" ? "selected" : ""}>Foundational only</option>
              <option value="Standard" ${state.prefs.difficulty === "Standard" ? "selected" : ""}>Standard only</option>
              <option value="Advanced" ${state.prefs.difficulty === "Advanced" ? "selected" : ""}>Advanced only</option>
            </select>
          </div>
          <div class="field">
            <label class="field__label" for="pref-timer">Timer Format</label>
            <select id="pref-timer" class="select">
              <option value="paper" ${state.prefs.timerMode === "paper" ? "selected" : ""}>Full module countdown</option>
              <option value="question" ${state.prefs.timerMode === "question" ? "selected" : ""}>Per-question timer</option>
              <option value="untimed" ${state.prefs.timerMode === "untimed" ? "selected" : ""}>Untimed (stopwatch)</option>
            </select>
          </div>
        </section>

        <section aria-labelledby="curriculum-heading">
          <div class="section-head">
            <h2 id="curriculum-heading" class="section-head__title">Assessment Curriculum</h2>
            <span class="section-head__meta">Ordered sequence: 01 &rarr; ${pad2(PAPERS.length)}</span>
          </div>

          <div class="filter-tabs" role="tablist" aria-label="Filter by career track">
            <button
              type="button"
              role="tab"
              aria-selected="${state.trackFilter === "all"}"
              class="filter-tab ${state.trackFilter === "all" ? "is-active" : ""}"
              data-track="all"
            >All tracks (${PAPERS.length})</button>
            ${TRACKS.map((track) => {
              const count = getPapersByTrack(track.id).length;
              return `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${state.trackFilter === track.id}"
                  class="filter-tab ${state.trackFilter === track.id ? "is-active" : ""}"
                  data-track="${escapeHtml(track.id)}"
                >${escapeHtml(track.label)} (${count})</button>
              `;
            }).join("")}
          </div>

          ${tracksHtml}
        </section>

        ${recentHtml}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     View 2: Pre-Examination Cover Sheet
     ------------------------------------------------------------------------ */
  function renderCoverSheet(paperId) {
    const paper = getPaperById(paperId);
    if (!paper) {
      navigate("#/", true);
      return;
    }

    const track = getTrackById(paper.trackId);
    const poolCount = getFilteredPool(paper, state.prefs.difficulty).length;
    const questionCount = Math.min(state.prefs.questionCount, poolCount);
    const totalSeconds = questionCount * paper.secondsPerQuestion;
    const timerDescription =
      state.prefs.timerMode === "paper"
        ? formatDuration(totalSeconds)
        : state.prefs.timerMode === "question"
        ? `${paper.secondsPerQuestion}s / item`
        : "Untimed";

    const filteredNotice =
      poolCount < state.prefs.questionCount
        ? ` Note: ${poolCount} ${state.prefs.difficulty.toLowerCase()} items are available in this module, so the sitting is adjusted accordingly.`
        : "";

    appEl.innerHTML = `
      <div class="container view">
        <div class="cover-sheet">
          <div class="cover-sheet__back">
            <a class="link-action" href="#/">
              ${ICONS.arrowLeft}
              <span>Return to tracks</span>
            </a>
          </div>

          <header class="cover-sheet__header">
            <span class="kicker">Module ${escapeHtml(paper.order)} &middot; ${escapeHtml(paper.code)} &middot; ${escapeHtml(track ? track.title : "")}</span>
            <h1 class="cover-sheet__title">${escapeHtml(paper.title)}</h1>
            <p class="cover-sheet__desc">${escapeHtml(paper.description)}</p>
          </header>

          <section class="cover-spec" aria-label="Module specifications">
            <div class="cover-spec__cell">
              <span class="cover-spec__label">Items</span>
              <span class="cover-spec__value">${questionCount} questions</span>
            </div>
            <div class="cover-spec__cell">
              <span class="cover-spec__label">Time Allotted</span>
              <span class="cover-spec__value">${escapeHtml(timerDescription)}</span>
            </div>
            <div class="cover-spec__cell">
              <span class="cover-spec__label">Pass Threshold</span>
              <span class="cover-spec__value">${paper.passMark}%</span>
            </div>
            <div class="cover-spec__cell">
              <span class="cover-spec__label">Difficulty</span>
              <span class="cover-spec__value">${state.prefs.difficulty === "all" ? "Mixed" : escapeHtml(state.prefs.difficulty)}</span>
            </div>
          </section>

          <section class="mode-picker" aria-label="Select sitting mode">
            <span class="kicker">Sitting Mode</span>
            <div class="mode-picker__grid">
              <button
                type="button"
                class="mode-card ${state.prefs.mode === "exam" ? "is-selected" : ""}"
                data-select-mode="exam"
                aria-pressed="${state.prefs.mode === "exam"}"
              >
                <div class="mode-card__head">
                  <span class="mode-card__title">Examination Mode</span>
                  <span class="mode-card__radio" aria-hidden="true"></span>
                </div>
                <p class="mode-card__desc">
                  Simulate real assessment conditions. Revise choices, flag items for review, and receive complete grading upon submission.
                </p>
              </button>

              <button
                type="button"
                class="mode-card ${state.prefs.mode === "practice" ? "is-selected" : ""}"
                data-select-mode="practice"
                aria-pressed="${state.prefs.mode === "practice"}"
              >
                <div class="mode-card__head">
                  <span class="mode-card__title">Practice Mode</span>
                  <span class="mode-card__radio" aria-hidden="true"></span>
                </div>
                <p class="mode-card__desc">
                  Get immediate correctness feedback and a concise technical explanation right after answering each question.
                </p>
              </button>
            </div>
          </section>

          <section class="cover-instructions" aria-labelledby="instructions-heading">
            <span id="instructions-heading" class="kicker">Candidate Instructions</span>
            <ul class="cover-instructions__list">
              <li>Each item carries 1 mark with no negative marking for incorrect or blank answers.</li>
              <li>Question and option order are shuffled on every attempt to test genuine comprehension.${escapeHtml(filteredNotice)}</li>
              <li>Progress saves continuously in your browser so refreshing will not discard your work.</li>
              <li>Shortcuts: <span class="kbd">A</span>&ndash;<span class="kbd">D</span> or <span class="kbd">1</span>&ndash;<span class="kbd">4</span> select, <span class="kbd">F</span> flags, <span class="kbd">&larr;</span>/<span class="kbd">&rarr;</span> navigate, <span class="kbd">P</span> pauses.</li>
            </ul>
          </section>

          <div class="cover-actions">
            <a class="btn btn--secondary" href="#/">Adjust preferences</a>
            <button type="button" class="btn btn--primary btn--lg" data-action="start-exam" data-paper-id="${escapeHtml(paper.id)}">
              <span>Commence ${state.prefs.mode === "practice" ? "practice" : "assessment"}</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     View 3: Active Quiz Workspace
     ------------------------------------------------------------------------ */
  function renderExam() {
    const s = state.session;
    if (!s) return;

    const total = s.questions.length;
    const idx = s.currentIndex;
    const q = s.questions[idx];
    const chosen = s.answers[idx] != null ? s.answers[idx] : null;
    const isFlagged = Boolean(s.flagged[idx]);
    const isLocked = Boolean(s.locked[idx]);
    const isPractice = s.mode === "practice";
    const showFeedback = isPractice && isLocked && chosen !== null;

    const answeredCount = Object.keys(s.answers).length;
    const flaggedCount = Object.keys(s.flagged).filter((k) => s.flagged[k]).length;
    const remainingCount = total - answeredCount;
    const pct = total ? Math.round((answeredCount / total) * 100) : 0;
    progressFill.style.width = `${pct}%`;

    const diffClass =
      q.difficulty === "Advanced" ? "tag--warn" : q.difficulty === "Foundational" ? "tag--pass" : "";

    const optionsHtml = q.options
      .map((optText, optIdx) => {
        const isSelected = chosen === optIdx;
        let classes = "option";
        let statusLabel = "";

        if (showFeedback) {
          if (optIdx === q.correctIndex) {
            classes += " is-correct";
            statusLabel = "Correct";
          } else if (isSelected && optIdx !== q.correctIndex) {
            classes += " is-incorrect";
            statusLabel = "Selected";
          }
        } else if (isSelected) {
          classes += " is-selected";
          statusLabel = "Selected";
        }

        return `
          <button
            type="button"
            class="${classes}"
            data-option-index="${optIdx}"
            role="radio"
            aria-checked="${isSelected}"
            ${isLocked ? "disabled" : ""}
          >
            <span class="option__key">${OPTION_LETTERS[optIdx]}</span>
            <span class="option__label">${escapeHtml(optText)}</span>
            <span class="option__status">${statusLabel}</span>
          </button>
        `;
      })
      .join("");

    const rationaleHtml = showFeedback
      ? (() => {
          const isCorrect = chosen === q.correctIndex;
          return `
            <div class="rationale ${isCorrect ? "" : "rationale--incorrect"}" role="status">
              <div class="rationale__head">
                ${isCorrect ? "Correct Response" : `Incorrect — Correct option is ${OPTION_LETTERS[q.correctIndex]}`}
              </div>
              <p class="rationale__body">${escapeHtml(q.explanation)}</p>
            </div>
          `;
        })()
      : "";

    const tilesHtml = s.questions
      .map((item, tIdx) => {
        const tAns = s.answers[tIdx] != null ? s.answers[tIdx] : null;
        const tFlag = Boolean(s.flagged[tIdx]);
        const tLock = Boolean(s.locked[tIdx]);
        let cls = "q-tile";
        if (tIdx === idx) cls += " is-current";
        if (tFlag) cls += " is-flagged";
        if (isPractice && tLock && tAns !== null) {
          cls += tAns === item.correctIndex ? " is-correct" : " is-incorrect";
        } else if (tAns !== null) {
          cls += " is-answered";
        }
        const disableJump = s.timerMode === "question" && tIdx !== idx;
        return `
          <button
            type="button"
            class="${cls}"
            data-jump-index="${tIdx}"
            aria-label="Question ${tIdx + 1}${tAns !== null ? ", answered" : ", blank"}${tFlag ? ", flagged" : ""}"
            ${disableJump ? "disabled" : ""}
          >${pad2(tIdx + 1)}</button>
        `;
      })
      .join("");

    const pauseVeilHtml = s.paused
      ? `
        <div class="pause-veil" role="dialog" aria-label="Assessment paused">
          <span class="kicker">Session Suspended</span>
          <h2 class="pause-veil__title">Assessment Paused</h2>
          <p class="pause-veil__desc">
            Question content is concealed and the clock is stopped. Resume whenever you are ready to continue.
          </p>
          <button type="button" class="btn btn--primary" data-action="toggle-pause">Resume assessment</button>
        </div>
      `
      : "";

    const initialTimerText =
      s.timerMode === "untimed"
        ? formatDuration(timer.getElapsedSeconds())
        : formatDuration(timer.getRemainingSeconds() != null ? timer.getRemainingSeconds() : s.totalLimitSeconds);
    state.lastTimerDisplay = initialTimerText;

    const isLast = idx === total - 1;
    const canGoPrev = idx > 0 && s.timerMode !== "question";

    appEl.innerHTML = `
      <div class="container view">
        <header class="exam-header">
          <div class="exam-header__paper">
            <span class="kicker">Module ${escapeHtml(s.paperOrder)} &middot; ${escapeHtml(s.paperCode)} &middot; ${isPractice ? "Practice Mode" : "Examination Mode"}</span>
            <h1 class="exam-header__title">${escapeHtml(s.paperTitle)}</h1>
          </div>
          <div class="exam-header__controls">
            <div class="timer-box" id="timer-box" aria-label="${s.timerMode === "untimed" ? "Elapsed time" : "Remaining time"}">
              ${ICONS.clock}
              <span id="timer-value">${escapeHtml(initialTimerText)}</span>
            </div>
            <button type="button" class="btn btn--secondary btn--sm" data-action="toggle-pause" aria-pressed="${s.paused}">
              ${ICONS.pause}
              <span>${s.paused ? "Resume" : "Pause"}</span>
            </button>
            <button type="button" class="btn btn--ghost btn--sm" data-action="confirm-exit">
              Exit
            </button>
          </div>
        </header>

        <div class="exam-layout">
          <article class="question-sheet" aria-label="Question ${idx + 1} of ${total}">
            ${pauseVeilHtml}
            <div class="question-sheet__meta">
              <div class="question-sheet__left-meta">
                <span class="kicker">Question ${pad2(idx + 1)} of ${pad2(total)}</span>
                <span class="tag ${diffClass}">${escapeHtml(q.difficulty)}</span>
              </div>
              <button
                type="button"
                class="flag-btn ${isFlagged ? "is-flagged" : ""}"
                data-action="toggle-flag"
                aria-pressed="${isFlagged}"
              >
                ${isFlagged ? ICONS.flagFilled : ICONS.flag}
                <span>${isFlagged ? "Flagged for review" : "Flag question"}</span>
              </button>
            </div>

            <h2 class="question-stem">${escapeHtml(q.prompt)}</h2>
            ${q.code ? `<pre class="code-block"><code>${escapeHtml(q.code)}</code></pre>` : ""}

            <div class="options" role="radiogroup" aria-label="Answer options">
              ${optionsHtml}
            </div>

            ${rationaleHtml}

            <div class="question-foot">
              <div class="question-foot__group">
                <button
                  type="button"
                  class="btn btn--secondary"
                  data-action="prev-question"
                  ${canGoPrev ? "" : "disabled"}
                >
                  ${ICONS.arrowLeft}
                  <span>Previous</span>
                </button>
                ${
                  !isPractice && !isLocked && chosen !== null
                    ? `<button type="button" class="btn btn--ghost btn--sm" data-action="clear-selection">Clear selection</button>`
                    : ""
                }
              </div>

              <div class="question-foot__group">
                ${
                  isLast
                    ? `<button type="button" class="btn btn--primary" data-action="open-submit">
                         <span>Submit assessment</span>
                         ${ICONS.arrowRight}
                       </button>`
                    : `<button type="button" class="btn btn--dark" data-action="next-question">
                         <span>Next question</span>
                         ${ICONS.arrowRight}
                       </button>`
                }
              </div>
            </div>
          </article>

          <aside class="nav-rail" aria-label="Question navigator">
            <div class="nav-rail__head">
              <span class="kicker">Navigator</span>
              <span class="mono" style="font-size: var(--text-xs); color: var(--ink-muted);">${pct}% complete</span>
            </div>

            <div class="nav-rail__grid">
              ${tilesHtml}
            </div>

            <div class="nav-rail__legend" aria-hidden="true">
              <span class="legend-item"><span class="legend-swatch legend-swatch--current"></span> Current</span>
              <span class="legend-item"><span class="legend-swatch legend-swatch--answered"></span> Answered</span>
              <span class="legend-item"><span class="legend-swatch"></span> Blank</span>
              <span class="legend-item"><span class="legend-swatch legend-swatch--flagged"></span> Flagged</span>
            </div>

            <div class="nav-rail__stats">
              <div>${answeredCount} answered &middot; ${remainingCount} remaining</div>
              <div>${flaggedCount} flagged for review</div>
            </div>

            <button type="button" class="btn btn--primary nav-rail__submit" data-action="open-submit">
              Submit assessment
            </button>
            <p class="nav-rail__hint">
              Press <span class="kbd">?</span> for keyboard controls
            </p>
          </aside>
        </div>
      </div>
    `;
  }

  function selectOption(optIndex) {
    const s = state.session;
    if (!s || s.paused) return;
    const idx = s.currentIndex;
    if (s.locked[idx]) return;

    s.answers[idx] = optIndex;
    if (s.mode === "practice") {
      s.locked[idx] = true;
      const isCorrect = optIndex === s.questions[idx].correctIndex;
      announce(
        isCorrect
          ? `Option ${OPTION_LETTERS[optIndex]} selected. Correct.`
          : `Option ${OPTION_LETTERS[optIndex]} selected. Incorrect. Correct answer is ${OPTION_LETTERS[s.questions[idx].correctIndex]}.`
      );
    } else {
      announce(`Option ${OPTION_LETTERS[optIndex]} selected.`);
    }

    Storage.saveActiveSession(s);
    renderExam();
  }

  function clearSelection() {
    const s = state.session;
    if (!s || s.paused) return;
    const idx = s.currentIndex;
    if (s.locked[idx]) return;
    delete s.answers[idx];
    Storage.saveActiveSession(s);
    renderExam();
  }

  function toggleFlag() {
    const s = state.session;
    if (!s || s.paused) return;
    const idx = s.currentIndex;
    if (s.flagged[idx]) {
      delete s.flagged[idx];
      announce(`Flag removed from question ${idx + 1}.`);
    } else {
      s.flagged[idx] = true;
      announce(`Question ${idx + 1} flagged for review.`);
    }
    Storage.saveActiveSession(s);
    renderExam();
  }

  function moveQuestion(targetIdx) {
    const s = state.session;
    if (!s || s.paused) return;
    if (targetIdx < 0 || targetIdx >= s.questions.length || targetIdx === s.currentIndex) return;
    if (s.timerMode === "question") {
      if (targetIdx < s.currentIndex) return;
      s.elapsedSeconds = (s.elapsedSeconds || 0) + timer.getElapsedSeconds();
      s.perQuestionElapsed = 0;
      s.currentIndex = targetIdx;
      Storage.saveActiveSession(s);
      renderExam();
      timer.resetCountdown(s.secondsPerQuestion);
      return;
    }
    s.currentIndex = targetIdx;
    checkpointSessionTime();
    renderExam();
  }

  /* ------------------------------------------------------------------------
     View 4: Results — Formal Statement of Results
     ------------------------------------------------------------------------ */
  function renderResults(attemptId) {
    const attempt = Storage.getAttemptById(attemptId);
    if (!attempt) {
      appEl.innerHTML = `
        <div class="container view">
          <div class="empty-state">
            <h1 class="empty-state__title">Transcript not found</h1>
            <p class="empty-state__desc">This assessment record is not available in local browser storage.</p>
            <a class="btn btn--primary" href="#/">Return to tracks</a>
          </div>
        </div>
      `;
      return;
    }

    const standing = getStanding(attempt.percentage);
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (attempt.percentage / 100) * circumference;

    // Suggest the next sequential module in the curriculum & check track certificate eligibility
    const paperObj = getPaperById(attempt.paperId);
    const trackObj = paperObj ? getTrackById(paperObj.trackId) : null;
    const certInfo = trackObj
      ? getTrackCertificateData(trackObj, getPapersByTrack(trackObj.id), Storage.getHistory())
      : null;
    const paperIdx = PAPERS.findIndex((p) => p.id === attempt.paperId);
    const nextPaper = paperIdx >= 0 && paperIdx < PAPERS.length - 1 ? PAPERS[paperIdx + 1] : null;

    const certBannerHtml =
      certInfo && certInfo.eligible
        ? `
          <div class="cert-banner" role="region" aria-label="Certificate unlocked">
            <div>
              <h2 class="cert-banner__title">${escapeHtml(certInfo.heading)} Unlocked</h2>
              <p class="cert-banner__desc">
                You completed all ${certInfo.totalCount} modules in <strong>${escapeHtml(trackObj.title)}</strong> with an average of ${certInfo.avgScore}%.
              </p>
            </div>
            <a class="btn btn--brass" href="#/certificate/${escapeHtml(trackObj.id)}">
              <span>View &amp; download certificate</span>
              ${ICONS.arrowRight}
            </a>
          </div>
        `
        : "";

    const difficultyOrder = ["Foundational", "Standard", "Advanced"];
    const difficultyRows = difficultyOrder
      .filter((level) => attempt.difficultyStats && attempt.difficultyStats[level] && attempt.difficultyStats[level].total > 0)
      .map((level) => {
        const d = attempt.difficultyStats[level];
        const pct = Math.round((d.correct / d.total) * 100);
        const fillClass = pct >= 70 ? "" : pct >= 50 ? "meter__fill--warn" : "meter__fill--fail";
        return `
          <tr>
            <td>${escapeHtml(level)}</td>
            <td class="num">${d.correct} / ${d.total}</td>
            <td class="num">${pct}%</td>
            <td style="width: 34%;">
              <div class="meter" aria-hidden="true">
                <div class="meter__fill ${fillClass}" style="width: ${pct}%;"></div>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    const filteredItems = (attempt.items || []).filter((item) => {
      if (state.reviewFilter === "incorrect") return !item.isCorrect;
      if (state.reviewFilter === "correct") return item.isCorrect;
      if (state.reviewFilter === "flagged") return item.isFlagged;
      return true;
    });

    const reviewHtml = filteredItems.length
      ? filteredItems
          .map((item) => {
            const origIndex = attempt.items.indexOf(item);
            const hasAnswer = item.chosenIndex != null;
            const statusTag = item.isCorrect
              ? `<span class="tag tag--pass">Correct</span>`
              : hasAnswer
              ? `<span class="tag tag--fail">Incorrect</span>`
              : `<span class="tag tag--warn">Unanswered</span>`;
            return `
              <div class="review-item">
                <div class="review-item__meta">
                  <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                    <span class="kicker">Question ${pad2(origIndex + 1)}</span>
                    <span class="tag">${escapeHtml(item.difficulty)}</span>
                    ${item.isFlagged ? `<span class="tag tag--warn">Flagged</span>` : ""}
                  </div>
                  ${statusTag}
                </div>
                <p class="review-item__stem">${escapeHtml(item.prompt)}</p>
                ${item.code ? `<pre class="code-block"><code>${escapeHtml(item.code)}</code></pre>` : ""}
                <div class="review-item__answers">
                  ${
                    hasAnswer
                      ? `<div class="review-ans ${item.isCorrect ? "review-ans--correct" : "review-ans--wrong"}">
                           <strong>Your response (${OPTION_LETTERS[item.chosenIndex]}):</strong>
                           ${escapeHtml(item.options[item.chosenIndex])}
                         </div>`
                      : `<div class="review-ans"><strong>Your response:</strong> No option selected.</div>`
                  }
                  ${
                    !item.isCorrect
                      ? `<div class="review-ans review-ans--correct">
                           <strong>Correct answer (${OPTION_LETTERS[item.correctIndex]}):</strong>
                           ${escapeHtml(item.options[item.correctIndex])}
                         </div>`
                      : ""
                  }
                </div>
                <p class="review-item__note"><strong>Note:</strong> ${escapeHtml(item.explanation)}</p>
              </div>
            `;
          })
          .join("")
      : `<p style="padding: 1.5rem 0; font-size: var(--text-sm); color: var(--ink-muted);">No items match this filter.</p>`;

    const incorrectCount = attempt.totalQuestions - attempt.correctCount;
    const ringModifier = standing.passed
      ? ""
      : standing.tagClass === "tag--warn"
      ? "score-ring__fill--warn"
      : "score-ring__fill--fail";

    appEl.innerHTML = `
      <div class="container view">
        <article class="transcript">
          <header class="transcript__head">
            <div>
              <span class="kicker">Statement of Results &middot; ${escapeHtml(attempt.paperCode)}</span>
              <h1 class="transcript__title">${escapeHtml(attempt.paperTitle)}</h1>
              <p class="transcript__paper">
                Candidate: <strong>${escapeHtml(attempt.candidateName)}</strong>
                &middot; ${attempt.mode === "practice" ? "Practice Mode" : "Examination Mode"}
                ${attempt.autoSubmitted ? " &middot; Auto-submitted on timer expiry" : ""}
              </p>
            </div>
            <div class="transcript__stamp">
              <div>REF: ${escapeHtml(attempt.id.slice(-8).toUpperCase())}</div>
              <div>${escapeHtml(formatDate(attempt.completedAt, true))}</div>
              <div>Qurio &middot; WD-001</div>
            </div>
          </header>

          <section class="score-band" aria-label="Overall result">
            <div class="score-ring" aria-label="Score ${attempt.percentage} percent">
              <svg width="136" height="136" viewBox="0 0 136 136" aria-hidden="true">
                <circle class="score-ring__track" cx="68" cy="68" r="${radius}" fill="none" stroke-width="6"></circle>
                <circle
                  class="score-ring__fill ${ringModifier}"
                  cx="68"
                  cy="68"
                  r="${radius}"
                  fill="none"
                  stroke-width="6"
                  stroke-dasharray="${circumference.toFixed(2)}"
                  stroke-dashoffset="${dashOffset.toFixed(2)}"
                  stroke-linecap="butt"
                ></circle>
              </svg>
              <div class="score-ring__value">
                <span class="score-ring__pct">${attempt.percentage}%</span>
                <span class="score-ring__sub">${attempt.correctCount} / ${attempt.totalQuestions}</span>
              </div>
            </div>

            <div>
              <span class="tag ${standing.tagClass}">${standing.passed ? "Passed" : "Not Passed"} &middot; ${escapeHtml(standing.label)}</span>
              <h2 class="score-summary__standing">Standing: ${escapeHtml(standing.label)}</h2>
              <p class="score-summary__note">${escapeHtml(standing.summary)}</p>
            </div>
          </section>

          ${certBannerHtml}

          <section class="metrics-strip" aria-label="Detailed metrics">
            <div class="metric-cell">
              <span class="metric-cell__label">Marks Awarded</span>
              <span class="metric-cell__value">${attempt.correctCount} / ${attempt.totalQuestions}</span>
            </div>
            <div class="metric-cell">
              <span class="metric-cell__label">Answer Accuracy</span>
              <span class="metric-cell__value">${attempt.accuracy}%</span>
            </div>
            <div class="metric-cell">
              <span class="metric-cell__label">Time Elapsed</span>
              <span class="metric-cell__value">${escapeHtml(formatDuration(attempt.timeTakenSeconds))}</span>
            </div>
            <div class="metric-cell">
              <span class="metric-cell__label">Mean / Item</span>
              <span class="metric-cell__value">${attempt.avgSecondsPerQuestion}s</span>
            </div>
          </section>

          ${
            difficultyRows
              ? `
                <section class="transcript__section" aria-labelledby="diff-heading">
                  <div class="section-head" style="margin-bottom: var(--space-3);">
                    <h2 id="diff-heading" class="section-head__title" style="font-size: var(--text-lg); font-family: var(--font-serif);">Performance by Difficulty</h2>
                  </div>
                  <div class="table-wrap">
                    <table class="ledger-table">
                      <thead>
                        <tr>
                          <th>Level</th>
                          <th class="num">Marks</th>
                          <th class="num">Score</th>
                          <th>Distribution</th>
                        </tr>
                      </thead>
                      <tbody>${difficultyRows}</tbody>
                    </table>
                  </div>
                </section>
              `
              : ""
          }

          <section class="transcript__section" aria-labelledby="review-heading">
            <div class="section-head" style="margin-bottom: var(--space-3);">
              <h2 id="review-heading" class="section-head__title" style="font-size: var(--text-lg); font-family: var(--font-serif);">Item-by-Item Review</h2>
              <span class="section-head__meta">${attempt.unansweredCount} unanswered &middot; ${attempt.flaggedCount} flagged</span>
            </div>

            <div class="filter-tabs" role="tablist" aria-label="Filter review items">
              <button type="button" role="tab" aria-selected="${state.reviewFilter === "all"}" class="filter-tab ${state.reviewFilter === "all" ? "is-active" : ""}" data-review-filter="all" data-attempt-id="${escapeHtml(attempt.id)}">All (${attempt.totalQuestions})</button>
              <button type="button" role="tab" aria-selected="${state.reviewFilter === "incorrect"}" class="filter-tab ${state.reviewFilter === "incorrect" ? "is-active" : ""}" data-review-filter="incorrect" data-attempt-id="${escapeHtml(attempt.id)}">Missed (${incorrectCount})</button>
              <button type="button" role="tab" aria-selected="${state.reviewFilter === "correct"}" class="filter-tab ${state.reviewFilter === "correct" ? "is-active" : ""}" data-review-filter="correct" data-attempt-id="${escapeHtml(attempt.id)}">Correct (${attempt.correctCount})</button>
              <button type="button" role="tab" aria-selected="${state.reviewFilter === "flagged"}" class="filter-tab ${state.reviewFilter === "flagged" ? "is-active" : ""}" data-review-filter="flagged" data-attempt-id="${escapeHtml(attempt.id)}">Flagged (${attempt.flaggedCount})</button>
            </div>

            <div class="review-list">
              ${reviewHtml}
            </div>
          </section>

          <footer class="transcript__actions">
            <button type="button" class="btn btn--secondary" data-action="print-transcript">
              ${ICONS.print}
              <span>Print transcript</span>
            </button>
            <div class="transcript__actions-group">
              <a class="btn btn--secondary" href="#/paper/${escapeHtml(attempt.paperId)}">Retake module</a>
              ${
                nextPaper
                  ? `<a class="btn btn--primary" href="#/paper/${escapeHtml(nextPaper.id)}">
                       <span>Next: ${escapeHtml(nextPaper.code)}</span>
                       ${ICONS.arrowRight}
                     </a>`
                  : `<a class="btn btn--primary" href="#/">Return to tracks</a>`
              }
            </div>
          </footer>
        </article>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     View 4B: Certificates Hub & Engraved Certificate View
     ------------------------------------------------------------------------ */
  function renderCertificates() {
    const history = Storage.getHistory();
    const cardsHtml = TRACKS.map((track) => {
      const papers = getPapersByTrack(track.id);
      const cert = getTrackCertificateData(track, papers, history);
      const cardMod =
        track.id === "backend"
          ? "cert-card--backend"
          : track.id === "fullstack"
          ? "cert-card--fullstack"
          : track.id === "design"
          ? "cert-card--design"
          : "";
      const nextMissing = cert.modules.find((m) => !m.completed);

      const listHtml = cert.modules
        .map(
          (m) => `
            <li>
              <span class="cert-check ${m.completed ? "is-done" : ""}">
                <span class="cert-dot" aria-hidden="true">${m.completed ? "&#10003;" : ""}</span>
                <span><strong>${escapeHtml(m.code)}</strong> &mdash; ${escapeHtml(m.title)}</span>
              </span>
              <span class="mono" style="font-size: var(--text-xs); color: ${m.completed ? "var(--accent)" : "var(--ink-muted)"};">
                ${m.completed ? `${m.score}%` : "Pending"}
              </span>
            </li>
          `
        )
        .join("");

      return `
        <article class="cert-card ${cardMod}">
          <div class="cert-card__head">
            <span class="track-badge ${track.badgeClass}">${escapeHtml(track.numeral)}</span>
            <span class="tag ${cert.eligible ? "tag--pass" : ""}">
              ${cert.eligible ? escapeHtml(cert.tierKey === "participation" ? "Unlocked" : `${cert.avgScore}% · Ready`) : `${cert.completedCount}/${cert.totalCount} Done`}
            </span>
          </div>
          <h2 class="cert-card__title">${escapeHtml(track.title)}</h2>
          <p class="cert-card__sub">${escapeHtml(track.subtitle)}</p>

          <ul class="cert-checklist">${listHtml}</ul>

          <div class="cert-card__foot">
            <span class="mono" style="font-size: var(--text-xs); color: var(--ink-muted);">
              ${cert.eligible ? `Average: ${cert.avgScore}%` : `${cert.totalCount - cert.completedCount} remaining`}
            </span>
            ${
              cert.eligible
                ? `<a class="btn btn--primary btn--sm" href="#/certificate/${escapeHtml(track.id)}">
                     <span>Open certificate</span>
                     ${ICONS.arrowRight}
                   </a>`
                : `<a class="btn btn--secondary btn--sm" href="#/paper/${escapeHtml(nextMissing ? nextMissing.id : papers[0].id)}">
                     <span>Continue: ${escapeHtml(nextMissing ? nextMissing.code : papers[0].code)}</span>
                     ${ICONS.arrowRight}
                   </a>`
            }
          </div>
        </article>
      `;
    }).join("");

    const earnedCount = TRACKS.filter(
      (track) => getTrackCertificateData(track, getPapersByTrack(track.id), history).eligible
    ).length;

    appEl.innerHTML = `
      <div class="container view">
        <header class="page-header">
          <span class="kicker">Portfolio Credentials &middot; Series WD-001</span>
          <h1 class="page-header__title">Certificates of Participation</h1>
          <p class="page-header__lead">
            Complete every module in a track to unlock a personalised, printable certificate and high-resolution PNG download for your portfolio or LinkedIn.
          </p>
        </header>

        <section class="summary-strip" aria-label="Certificate progress">
          <div class="summary-strip__cell">
            <span class="metric-cell__label">Certificates Earned</span>
            <span class="metric-cell__value">${earnedCount} / ${TRACKS.length}</span>
          </div>
          <div class="summary-strip__cell">
            <span class="metric-cell__label">Recipient Name</span>
            <span class="metric-cell__value" style="font-size: var(--text-base); font-family: var(--font-serif);">
              ${escapeHtml(state.prefs.candidateName || "Not set yet")}
            </span>
          </div>
          <div class="summary-strip__cell">
            <span class="metric-cell__label">Export Formats</span>
            <span class="metric-cell__value" style="font-size: var(--text-sm);">PNG &amp; Print PDF</span>
          </div>
          <div class="summary-strip__cell">
            <span class="metric-cell__label">Honours Threshold</span>
            <span class="metric-cell__value" style="font-size: var(--text-sm);">70% / 80% / 90%</span>
          </div>
        </section>

        <div class="cert-grid">${cardsHtml}</div>
      </div>
    `;
  }

  function renderCertificateView(trackId) {
    const track = getTrackById(trackId);
    if (!track) {
      navigate("#/certificates", true);
      return;
    }

    const papers = getPapersByTrack(track.id);
    const cert = getTrackCertificateData(track, papers, Storage.getHistory());

    if (!cert.eligible) {
      const nextMissing = cert.modules.find((m) => !m.completed);
      appEl.innerHTML = `
        <div class="container view">
          <div class="empty-state">
            <span class="kicker">${escapeHtml(track.numeral)} &middot; In Progress</span>
            <h1 class="empty-state__title" style="margin-top: 0.4rem;">Certificate not yet unlocked</h1>
            <p class="empty-state__desc">
              Complete all ${cert.totalCount} modules in <strong>${escapeHtml(track.title)}</strong> to generate your personalised certificate. You have finished ${cert.completedCount} so far.
            </p>
            <div style="display:flex; justify-content:center; gap:0.5rem; flex-wrap:wrap;">
              <a class="btn btn--secondary" href="#/certificates">View all certificates</a>
              ${
                nextMissing
                  ? `<a class="btn btn--primary" href="#/paper/${escapeHtml(nextMissing.id)}">Start ${escapeHtml(nextMissing.code)}</a>`
                  : ""
              }
            </div>
          </div>
        </div>
      `;
      return;
    }

    const displayName = (state.prefs.candidateName || "").trim() || "Distinguished Candidate";
    const modsHtml = cert.modules
      .map(
        (m) => `
          <div class="diploma__mod">
            <span class="diploma__mod-code">${escapeHtml(m.code)} &middot; ${m.score}%</span>
            <span class="diploma__mod-title">${escapeHtml(m.title)}</span>
          </div>
        `
      )
      .join("");

    appEl.innerHTML = `
      <div class="container view">
        <div class="cover-sheet__back no-print" style="margin-bottom: var(--space-4);">
          <a class="link-action" href="#/certificates">
            ${ICONS.arrowLeft}
            <span>All certificates</span>
          </a>
        </div>

        <div class="cert-toolbar no-print" aria-label="Certificate options">
          <div class="cert-toolbar__name">
            <label class="field__label" for="cert-name-input" style="white-space:nowrap;">Name on Certificate</label>
            <input
              id="cert-name-input"
              type="text"
              class="input"
              maxlength="60"
              placeholder="Enter your full name"
              value="${escapeHtml(state.prefs.candidateName)}"
            />
          </div>
          <div class="cert-toolbar__actions">
            <button type="button" class="btn btn--secondary" data-action="print-transcript">
              ${ICONS.print}
              <span>Print / Save PDF</span>
            </button>
            <button type="button" class="btn btn--primary" data-action="download-cert-png" data-track-id="${escapeHtml(track.id)}">
              ${ICONS.download}
              <span>Download PNG</span>
            </button>
          </div>
        </div>

        <div class="diploma-stage">
          <article class="diploma" aria-label="${escapeHtml(cert.heading)} for ${escapeHtml(displayName)}">
            <div class="diploma__frame">
              <div class="diploma__inner">
                <span class="diploma__corner diploma__corner--tl" aria-hidden="true"></span>
                <span class="diploma__corner diploma__corner--tr" aria-hidden="true"></span>
                <span class="diploma__corner diploma__corner--bl" aria-hidden="true"></span>
                <span class="diploma__corner diploma__corner--br" aria-hidden="true"></span>

                <div class="diploma__crest" aria-hidden="true">
                  <svg width="46" height="46" viewBox="0 0 32 32" fill="none">
                    <rect x="1" y="1" width="30" height="30" rx="2" fill="#12291F" stroke="#C69C53" stroke-width="1.2" />
                    <circle cx="15.2" cy="14.8" r="6.8" stroke="#F4F0E6" stroke-width="1.75" />
                    <circle cx="15.2" cy="14.8" r="1.4" fill="#C69C53" />
                    <path d="M18.6 18.2L23.2 22.8" stroke="#C69C53" stroke-width="1.9" stroke-linecap="square" />
                  </svg>
                </div>

                <div class="diploma__brand">Qurio<span class="brand__dot" aria-hidden="true">.</span></div>
                <div class="diploma__series">Technical Assessment Series &middot; Project WD-001</div>
                <div class="diploma__rule" aria-hidden="true"></div>

                <h1 class="diploma__heading">${escapeHtml(cert.heading)}</h1>
                <p class="diploma__lead">This certifies that</p>
                <div class="diploma__recipient" id="diploma-recipient-name">${escapeHtml(displayName)}</div>

                <p class="diploma__body">has completed every prescribed assessment module in</p>
                <div class="diploma__track">${escapeHtml(track.numeral)} &mdash; ${escapeHtml(track.title)}</div>
                <div class="diploma__honours">${escapeHtml(cert.honours)} &middot; Average Score: ${cert.avgScore}%</div>

                <div class="diploma__modules">${modsHtml}</div>

                <div class="diploma__footer">
                  <div>
                    <div class="diploma__sig-line">Qurio Assessment Board</div>
                    <span class="diploma__sig-label">Issuing Authority &middot; Series WD-001</span>
                  </div>

                  <div class="diploma__seal" aria-label="Track complete average ${cert.avgScore} percent">
                    <span class="diploma__seal-top">VERIFIED</span>
                    <span class="diploma__seal-score">${cert.avgScore}%</span>
                    <span class="diploma__seal-sub">COMPLETE</span>
                  </div>

                  <div>
                    <div class="diploma__sig-line diploma__sig-line--date">${escapeHtml(formatDate(cert.issuedAt, false))}</div>
                    <span class="diploma__sig-label">Ref: ${escapeHtml(cert.refCode)}</span>
                  </div>
                </div>

                <p class="diploma__note">
                  Issued locally by Qurio Front-End Assessment Portal &middot; Suitable for Capstone &amp; Portfolio Records
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     View 5: Assessment History Ledger
     ------------------------------------------------------------------------ */
  function renderHistory() {
    const history = Storage.getHistory();
    const stats = Storage.getStats();

    const filtered = history.filter((entry) => {
      if (state.historyPaperFilter !== "all" && entry.paperId !== state.historyPaperFilter) {
        return false;
      }
      if (state.historyStandingFilter === "passed" && !entry.passed) return false;
      if (state.historyStandingFilter === "failed" && entry.passed) return false;
      return true;
    });

    const contentHtml = !history.length
      ? `
        <div class="empty-state">
          <h2 class="empty-state__title">No assessment records yet</h2>
          <p class="empty-state__desc">
            Completed sittings save locally in your browser so you can inspect past transcripts, compare scores across modules, and export CSV reports.
          </p>
          <a class="btn btn--primary" href="#/">Browse assessment tracks</a>
        </div>
      `
      : `
        <div class="toolbar">
          <div class="toolbar__left">
            <select id="history-paper-filter" class="select" aria-label="Filter by module">
              <option value="all" ${state.historyPaperFilter === "all" ? "selected" : ""}>All modules</option>
              ${PAPERS.map(
                (p) =>
                  `<option value="${escapeHtml(p.id)}" ${state.historyPaperFilter === p.id ? "selected" : ""}>${escapeHtml(p.code)} — ${escapeHtml(p.title)}</option>`
              ).join("")}
            </select>
            <select id="history-standing-filter" class="select" aria-label="Filter by outcome">
              <option value="all" ${state.historyStandingFilter === "all" ? "selected" : ""}>All outcomes</option>
              <option value="passed" ${state.historyStandingFilter === "passed" ? "selected" : ""}>Passed only</option>
              <option value="failed" ${state.historyStandingFilter === "failed" ? "selected" : ""}>Below pass only</option>
            </select>
          </div>
          <div class="toolbar__right">
            <button type="button" class="btn btn--secondary btn--sm" data-action="export-csv">
              ${ICONS.download}
              <span>Export CSV</span>
            </button>
            <button type="button" class="btn btn--danger-outline btn--sm" data-action="confirm-clear-history">
              Clear ledger
            </button>
          </div>
        </div>

        <div class="table-wrap">
          <table class="ledger-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Candidate</th>
                <th>Module</th>
                <th>Mode</th>
                <th class="num">Time</th>
                <th class="num">Score</th>
                <th>Standing</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map((entry) => {
                        const st = getStanding(entry.percentage);
                        return `
                          <tr class="is-clickable" data-open-result="${escapeHtml(entry.id)}" tabindex="0" role="link">
                            <td class="mono">${escapeHtml(formatDate(entry.completedAt, true))}</td>
                            <td>${escapeHtml(entry.candidateName)}</td>
                            <td><strong>${escapeHtml(entry.paperCode)}</strong> &mdash; ${escapeHtml(entry.paperTitle)}</td>
                            <td>${entry.mode === "practice" ? "Practice" : "Exam"}</td>
                            <td class="num">${escapeHtml(formatDuration(entry.timeTakenSeconds))}</td>
                            <td class="num">${entry.correctCount}/${entry.totalQuestions} (${entry.percentage}%)</td>
                            <td><span class="tag ${st.tagClass}">${escapeHtml(st.label)}</span></td>
                          </tr>
                        `;
                      })
                      .join("")
                  : `<tr><td colspan="7" style="text-align:center; padding: 2rem; color: var(--ink-muted);">No records match the selected filters.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      `;

    appEl.innerHTML = `
      <div class="container view">
        <header class="page-header">
          <span class="kicker">Candidate Archive</span>
          <h1 class="page-header__title">Assessment History</h1>
          <p class="page-header__lead">
            Select any row below to reopen its full Statement of Results, difficulty breakdown, and item explanations.
          </p>
        </header>

        <section class="summary-strip" aria-label="Aggregate statistics">
          <div class="summary-strip__cell">
            <span class="metric-cell__label">Modules Completed</span>
            <span class="metric-cell__value">${stats.totalAttempts}</span>
          </div>
          <div class="summary-strip__cell">
            <span class="metric-cell__label">Mean Score</span>
            <span class="metric-cell__value">${stats.averageScore != null ? `${stats.averageScore}%` : "&mdash;"}</span>
          </div>
          <div class="summary-strip__cell">
            <span class="metric-cell__label">Highest Score</span>
            <span class="metric-cell__value">${stats.bestScore != null ? `${stats.bestScore}%` : "&mdash;"}</span>
          </div>
          <div class="summary-strip__cell">
            <span class="metric-cell__label">Cumulative Time</span>
            <span class="metric-cell__value">${escapeHtml(formatDuration(stats.totalSeconds))}</span>
          </div>
        </section>

        ${contentHtml}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     View 6: Methodology
     ------------------------------------------------------------------------ */
  function renderMethodology() {
    appEl.innerHTML = `
      <div class="container view">
        <header class="page-header">
          <span class="kicker">Documentation &middot; Project WD-001</span>
          <h1 class="page-header__title">Curriculum &amp; Methodology</h1>
          <p class="page-header__lead">
            How Qurio structures its progressive software-engineering tracks, grades responses, tracks time, and protects privacy.
          </p>
        </header>

        <div class="prose-grid">
          <article class="prose">
            <h2>Ordered Engineering Curriculum</h2>
            <p>
              All ten modules belong to a single technical track sequenced intentionally from browser fundamentals to server-side engineering, full-stack tooling, UI/UX design, and core computer science languages.
            </p>
            <ul>
              <li><strong>Track I &mdash; Frontend:</strong> HTML5 &rarr; CSS3 &rarr; JavaScript (ES6+)</li>
              <li><strong>Track II &mdash; Backend:</strong> Python &rarr; PHP &rarr; SQL &amp; Relational Databases</li>
              <li><strong>Track III &mdash; Full-Stack:</strong> TypeScript &rarr; Git, REST APIs &amp; Web Security</li>
              <li><strong>Track IV &mdash; UI/UX &amp; Core:</strong> UI/UX &amp; Accessibility &rarr; Java, C &amp; Core CS</li>
            </ul>

            <h2>Grading &amp; Standing Rubric</h2>
            <p>
              Every item carries 1 mark with no negative marking. Question order and option order shuffle on each attempt using a Fisher&ndash;Yates permutation.
            </p>
            <div class="table-wrap" style="margin-bottom: var(--space-5); box-shadow: none;">
              <table class="ledger-table">
                <thead>
                  <tr>
                    <th>Score Range</th>
                    <th>Standing</th>
                    <th>Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td class="mono">90% &ndash; 100%</td><td>Distinction</td><td><span class="tag tag--pass">Pass</span></td></tr>
                  <tr><td class="mono">80% &ndash; 89%</td><td>Merit</td><td><span class="tag tag--pass">Pass</span></td></tr>
                  <tr><td class="mono">70% &ndash; 79%</td><td>Pass</td><td><span class="tag tag--pass">Pass</span></td></tr>
                  <tr><td class="mono">50% &ndash; 69%</td><td>Below Pass</td><td><span class="tag tag--warn">Retake</span></td></tr>
                  <tr><td class="mono">0% &ndash; 49%</td><td>Fail</td><td><span class="tag tag--fail">Retake</span></td></tr>
                </tbody>
              </table>
            </div>

            <h2>Timing, Persistence &amp; Privacy</h2>
            <p>
              Timers calculate wall-clock deltas (<code>Date.now()</code>) to avoid drift when browser tabs are backgrounded. All preferences, active session drafts, and completed transcripts remain strictly inside your browser's <code>localStorage</code>&mdash;no backend server, account login, or tracking script is used.
            </p>
          </article>

          <aside class="aside-card" aria-label="Keyboard shortcut reference">
            <h3 class="aside-card__title">Keyboard Controls</h3>
            <div class="shortcut-row">
              <span>Select option</span>
              <span><span class="kbd">A</span>&ndash;<span class="kbd">D</span> or <span class="kbd">1</span>&ndash;<span class="kbd">4</span></span>
            </div>
            <div class="shortcut-row">
              <span>Next / Previous item</span>
              <span><span class="kbd">&larr;</span> <span class="kbd">&rarr;</span></span>
            </div>
            <div class="shortcut-row">
              <span>Flag for review</span>
              <span><span class="kbd">F</span></span>
            </div>
            <div class="shortcut-row">
              <span>Pause / Resume</span>
              <span><span class="kbd">P</span></span>
            </div>
            <div class="shortcut-row">
              <span>Shortcuts panel</span>
              <span><span class="kbd">?</span></span>
            </div>
            <div class="shortcut-row">
              <span>Close dialog</span>
              <span><span class="kbd">Esc</span></span>
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Modals
     ------------------------------------------------------------------------ */
  function openModal(htmlContent, onClose) {
    state.modalOpen = true;
    state.modalCloseHandler = onClose || null;
    modalRoot.innerHTML = htmlContent;
    modalRoot.hidden = false;
    const focusTarget = modalRoot.querySelector("[data-modal-focus]") || modalRoot.querySelector("button");
    if (focusTarget) focusTarget.focus();
  }

  function closeModal() {
    if (!state.modalOpen) return;
    state.modalOpen = false;
    modalRoot.hidden = true;
    modalRoot.innerHTML = "";
    if (typeof state.modalCloseHandler === "function") {
      const fn = state.modalCloseHandler;
      state.modalCloseHandler = null;
      fn();
    }
  }

  function openShortcutsModal() {
    openModal(`
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-shortcuts-title">
        <div class="modal__head">
          <div>
            <span class="kicker">Accessibility</span>
            <h2 class="modal__title" id="modal-shortcuts-title">Keyboard Shortcuts</h2>
          </div>
          <button type="button" class="modal__close" data-action="close-modal" aria-label="Close dialog">&times;</button>
        </div>
        <div class="modal__body">
          <div class="shortcut-row"><span>Choose option A&ndash;D</span><span><span class="kbd">A</span>&ndash;<span class="kbd">D</span> or <span class="kbd">1</span>&ndash;<span class="kbd">4</span></span></div>
          <div class="shortcut-row"><span>Previous / Next question</span><span><span class="kbd">&larr;</span> <span class="kbd">&rarr;</span></span></div>
          <div class="shortcut-row"><span>Advance</span><span><span class="kbd">Enter</span></span></div>
          <div class="shortcut-row"><span>Toggle review flag</span><span><span class="kbd">F</span></span></div>
          <div class="shortcut-row"><span>Pause / Resume</span><span><span class="kbd">P</span></span></div>
          <div class="shortcut-row"><span>Close dialog</span><span><span class="kbd">Esc</span></span></div>
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--dark" data-action="close-modal" data-modal-focus>Close</button>
        </div>
      </div>
    `);
  }

  function openSubmitModal() {
    const s = state.session;
    if (!s) return;
    const total = s.questions.length;
    const answered = Object.keys(s.answers).length;
    const unanswered = total - answered;
    const flagged = Object.keys(s.flagged).filter((k) => s.flagged[k]).length;

    openModal(`
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-submit-title">
        <div class="modal__head">
          <div>
            <span class="kicker">${escapeHtml(s.paperCode)}</span>
            <h2 class="modal__title" id="modal-submit-title">Submit Assessment?</h2>
          </div>
          <button type="button" class="modal__close" data-action="close-modal" aria-label="Close dialog">&times;</button>
        </div>
        <div class="modal__body">
          <p>
            Once submitted, responses are locked and graded immediately to generate your Statement of Results.
            ${unanswered > 0 ? `<strong>You have ${unanswered} unanswered ${unanswered === 1 ? "item" : "items"}.</strong>` : "All items have been answered."}
          </p>
          <div class="modal__stat-grid">
            <div class="modal__stat">
              <span class="modal__stat-val">${answered}</span>
              <span class="modal__stat-label">Answered</span>
            </div>
            <div class="modal__stat">
              <span class="modal__stat-val">${unanswered}</span>
              <span class="modal__stat-label">Blank</span>
            </div>
            <div class="modal__stat">
              <span class="modal__stat-val">${flagged}</span>
              <span class="modal__stat-label">Flagged</span>
            </div>
          </div>
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--secondary" data-action="close-modal">Return to module</button>
          <button type="button" class="btn btn--primary" data-action="confirm-submit" data-modal-focus>Confirm &amp; submit</button>
        </div>
      </div>
    `);
  }

  function openExitModal() {
    openModal(`
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-exit-title">
        <div class="modal__head">
          <div>
            <span class="kicker">Leave Session</span>
            <h2 class="modal__title" id="modal-exit-title">Save progress and exit?</h2>
          </div>
          <button type="button" class="modal__close" data-action="close-modal" aria-label="Close dialog">&times;</button>
        </div>
        <div class="modal__body">
          Your current answers and elapsed time are saved locally. You may resume this module later from the catalogue, or discard it completely.
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--danger-outline" data-action="exit-discard">Discard</button>
          <button type="button" class="btn btn--secondary" data-action="close-modal">Stay</button>
          <button type="button" class="btn btn--primary" data-action="exit-save" data-modal-focus>Save &amp; exit</button>
        </div>
      </div>
    `);
  }

  function openClearHistoryModal() {
    openModal(`
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-clear-title">
        <div class="modal__head">
          <div>
            <span class="kicker">Permanent Action</span>
            <h2 class="modal__title" id="modal-clear-title">Clear assessment ledger?</h2>
          </div>
          <button type="button" class="modal__close" data-action="close-modal" aria-label="Close dialog">&times;</button>
        </div>
        <div class="modal__body">
          This permanently removes all saved attempt records and past Statements of Results from this browser. Export a CSV copy first if you need a backup.
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--secondary" data-action="close-modal" data-modal-focus>Cancel</button>
          <button type="button" class="btn btn--danger-outline" data-action="clear-history-confirmed">Delete all records</button>
        </div>
      </div>
    `);
  }

  function exportHistoryCsv() {
    const history = Storage.getHistory();
    if (!history.length) {
      showToast("No history records to export.");
      return;
    }
    const header = [
      "Reference",
      "Completed At",
      "Candidate",
      "Module Code",
      "Module Title",
      "Mode",
      "Correct",
      "Total Questions",
      "Percentage",
      "Standing",
      "Time Taken (seconds)",
    ];
    const rows = history.map((a) => [
      a.id,
      a.completedAt,
      a.candidateName,
      a.paperCode,
      a.paperTitle,
      a.mode,
      a.correctCount,
      a.totalQuestions,
      a.percentage,
      a.standingLabel,
      a.timeTakenSeconds,
    ]);
    downloadCsv("qurio-assessment-history.csv", [header].concat(rows));
    showToast("CSV ledger downloaded.");
  }

  /* ------------------------------------------------------------------------
     Event Delegation
     ------------------------------------------------------------------------ */
  document.addEventListener("click", (event) => {
    const target = event.target;

    if (target === modalRoot) {
      closeModal();
      return;
    }

    const actionEl = target.closest("[data-action]");
    if (actionEl) {
      const action = actionEl.getAttribute("data-action");
      switch (action) {
        case "close-modal":
          closeModal();
          return;
        case "start-exam":
          startNewExam(actionEl.getAttribute("data-paper-id"));
          return;
        case "resume-session":
          resumeSavedSession();
          return;
        case "discard-session":
          discardSavedSession();
          return;
        case "toggle-pause":
          togglePause();
          return;
        case "toggle-flag":
          toggleFlag();
          return;
        case "clear-selection":
          clearSelection();
          return;
        case "prev-question":
          if (state.session) moveQuestion(state.session.currentIndex - 1);
          return;
        case "next-question":
          if (state.session) moveQuestion(state.session.currentIndex + 1);
          return;
        case "open-submit":
          openSubmitModal();
          return;
        case "confirm-submit":
          closeModal();
          finalizeExam(false);
          return;
        case "confirm-exit":
          openExitModal();
          return;
        case "exit-save":
          closeModal();
          checkpointSessionTime();
          timer.stop();
          navigate("#/");
          showToast("Assessment progress saved locally.");
          return;
        case "exit-discard":
          closeModal();
          discardSavedSession();
          navigate("#/");
          return;
        case "print-transcript":
          global.print();
          return;
        case "download-cert-png": {
          const track = getTrackById(actionEl.getAttribute("data-track-id"));
          if (track) {
            const cert = getTrackCertificateData(track, getPapersByTrack(track.id), Storage.getHistory());
            if (cert.eligible) {
              downloadCertificatePng(cert, state.prefs.candidateName);
              showToast("Certificate PNG downloaded.");
            }
          }
          return;
        }
        case "export-csv":
          exportHistoryCsv();
          return;
        case "confirm-clear-history":
          openClearHistoryModal();
          return;
        case "clear-history-confirmed":
          Storage.clearHistory();
          closeModal();
          showToast("Assessment history cleared.");
          renderHistory();
          return;
        default:
          break;
      }
    }

    const trackBtn = target.closest("[data-track]");
    if (trackBtn) {
      state.trackFilter = trackBtn.getAttribute("data-track");
      renderHome();
      return;
    }

    const modeCard = target.closest("[data-select-mode]");
    if (modeCard) {
      const mode = modeCard.getAttribute("data-select-mode");
      state.prefs = Storage.savePrefs({ mode });
      renderCoverSheet(state.routeParam);
      return;
    }

    const optBtn = target.closest("[data-option-index]");
    if (optBtn) {
      selectOption(Number(optBtn.getAttribute("data-option-index")));
      return;
    }

    const jumpBtn = target.closest("[data-jump-index]");
    if (jumpBtn) {
      moveQuestion(Number(jumpBtn.getAttribute("data-jump-index")));
      return;
    }

    const revTab = target.closest("[data-review-filter]");
    if (revTab) {
      state.reviewFilter = revTab.getAttribute("data-review-filter");
      renderResults(revTab.getAttribute("data-attempt-id"));
      return;
    }

    const resultRow = target.closest("[data-open-result]");
    if (resultRow) {
      navigate(`#/results/${resultRow.getAttribute("data-open-result")}`);
      return;
    }
  });

  document.addEventListener("change", (event) => {
    const id = event.target.id;
    if (id === "pref-count") {
      state.prefs = Storage.savePrefs({ questionCount: Number(event.target.value) });
      renderHome();
    } else if (id === "pref-difficulty") {
      state.prefs = Storage.savePrefs({ difficulty: event.target.value });
      renderHome();
    } else if (id === "pref-timer") {
      state.prefs = Storage.savePrefs({ timerMode: event.target.value });
      renderHome();
    } else if (id === "history-paper-filter") {
      state.historyPaperFilter = event.target.value;
      renderHistory();
    } else if (id === "history-standing-filter") {
      state.historyStandingFilter = event.target.value;
      renderHistory();
    }
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "pref-name") {
      state.prefs = Storage.savePrefs({ candidateName: event.target.value });
    } else if (event.target.id === "cert-name-input") {
      state.prefs = Storage.savePrefs({ candidateName: event.target.value });
      const target = document.getElementById("diploma-recipient-name");
      if (target) {
        target.textContent = event.target.value.trim() || "Distinguished Candidate";
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    const tag = event.target.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target.isContentEditable;

    if (event.key === "Escape") {
      if (state.modalOpen) closeModal();
      else closeMobileNav();
      return;
    }

    if (event.key === "Enter" && event.target.matches("[data-open-result]")) {
      navigate(`#/results/${event.target.getAttribute("data-open-result")}`);
      return;
    }

    if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === "?") {
      event.preventDefault();
      if (state.modalOpen) closeModal();
      else openShortcutsModal();
      return;
    }

    if (state.modalOpen || state.route !== "exam" || !state.session) return;

    const lower = event.key.toLowerCase();
    if (lower === "p") {
      event.preventDefault();
      togglePause();
      return;
    }

    if (state.session.paused) return;

    const optionMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    if (Object.prototype.hasOwnProperty.call(optionMap, lower)) {
      event.preventDefault();
      selectOption(optionMap[lower]);
      return;
    }

    if (lower === "f") {
      event.preventDefault();
      toggleFlag();
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      if (state.session.currentIndex < state.session.questions.length - 1) {
        moveQuestion(state.session.currentIndex + 1);
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (state.session.currentIndex > 0) {
        moveQuestion(state.session.currentIndex - 1);
      }
      return;
    }

    if (event.key === "Enter" && tag !== "BUTTON" && tag !== "A") {
      event.preventDefault();
      if (state.session.currentIndex < state.session.questions.length - 1) {
        moveQuestion(state.session.currentIndex + 1);
      } else {
        openSubmitModal();
      }
    }
  });

  document.getElementById("btn-shortcuts").addEventListener("click", openShortcutsModal);
  document.getElementById("btn-mobile-shortcuts").addEventListener("click", () => {
    closeMobileNav();
    openShortcutsModal();
  });

  mobileMenuBtn.addEventListener("click", () => {
    const isHidden = mobileNav.hidden;
    mobileNav.hidden = !isHidden;
    mobileMenuBtn.setAttribute("aria-expanded", String(isHidden));
  });

  global.addEventListener("beforeunload", () => {
    if (state.route === "exam" && state.session) {
      if (state.session.timerMode === "question") {
        state.session.perQuestionElapsed = timer.getElapsedSeconds();
      } else {
        state.session.elapsedSeconds = timer.getElapsedSeconds();
      }
      Storage.saveActiveSession(state.session);
    }
  });

  global.addEventListener("hashchange", handleRouteChange);

  handleRouteChange();
})(window);
