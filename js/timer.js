/* ==========================================================================
   Qurio Drift-Corrected Timer
   Wall-clock delta timer using Date.now() to stay accurate across tab switches.
   ========================================================================== */

(function (global) {
  "use strict";

  function createTimer(options) {
    const opts = options || {};
    const onTick = typeof opts.onTick === "function" ? opts.onTick : function () {};
    const onExpire = typeof opts.onExpire === "function" ? opts.onExpire : function () {};

    let intervalId = null;
    let mode = "countdown";
    let limitSeconds = 0;
    let elapsedMs = 0;
    let startedAt = null;
    let running = false;
    let expired = false;

    function currentElapsedSeconds() {
      const liveMs = running && startedAt != null ? Date.now() - startedAt : 0;
      return Math.floor((elapsedMs + liveMs) / 1000);
    }

    function currentRemainingSeconds() {
      if (mode !== "countdown") return null;
      return Math.max(0, limitSeconds - currentElapsedSeconds());
    }

    function emit() {
      const elapsed = currentElapsedSeconds();
      const remaining = currentRemainingSeconds();
      onTick({ elapsed, remaining, limitSeconds, mode, running });

      if (mode === "countdown" && remaining <= 0 && !expired && running) {
        expired = true;
        stop();
        onExpire();
      }
    }

    function start(config) {
      stop();
      mode = config.mode || "countdown";
      limitSeconds = Math.max(0, Number(config.limitSeconds) || 0);
      elapsedMs = Math.max(0, (Number(config.initialElapsedSeconds) || 0) * 1000);
      expired = false;
      startedAt = Date.now();
      running = true;
      emit();
      intervalId = global.setInterval(emit, 250);
    }

    function pause() {
      if (!running) return;
      elapsedMs += Date.now() - startedAt;
      startedAt = null;
      running = false;
      if (intervalId != null) {
        global.clearInterval(intervalId);
        intervalId = null;
      }
      onTick({
        elapsed: currentElapsedSeconds(),
        remaining: currentRemainingSeconds(),
        limitSeconds,
        mode,
        running: false,
      });
    }

    function resume() {
      if (running || expired) return;
      startedAt = Date.now();
      running = true;
      emit();
      intervalId = global.setInterval(emit, 250);
    }

    function stop() {
      if (running && startedAt != null) {
        elapsedMs += Date.now() - startedAt;
        startedAt = null;
      }
      running = false;
      if (intervalId != null) {
        global.clearInterval(intervalId);
        intervalId = null;
      }
    }

    function resetCountdown(newLimitSeconds) {
      stop();
      limitSeconds = Math.max(0, Number(newLimitSeconds) || 0);
      elapsedMs = 0;
      expired = false;
      startedAt = Date.now();
      running = true;
      emit();
      intervalId = global.setInterval(emit, 250);
    }

    return {
      start,
      pause,
      resume,
      stop,
      resetCountdown,
      getElapsedSeconds: currentElapsedSeconds,
      getRemainingSeconds: currentRemainingSeconds,
      isRunning: function () {
        return running;
      },
    };
  }

  global.QurioTimer = { createTimer };
})(window);
