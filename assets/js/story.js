/**
 * The Wedding Gazette — 7-Slide Story Navigation Engine
 *
 * Behavior Contract:
 * - Auto-play starts when the guest opens the invitation (7500ms/slide on narrative slides 01–04).
 * - Silent Hold on interactive slides (Slide 05 Jadwal, Slide 06 RSVP, Slide 07 Kado):
 *   progress segment displays solid 100%, auto-advance pauses silently (no jarring toast/toggle flip),
 *   and seamlessly resumes if the guest navigates back to Slides 01–04.
 * - Left tap (< 28% frame width) = Prev; Right tap (> 72% frame width) = Next.
 * - Ignores taps on interactive elements and text selection.
 * - Horizontal swipe requires X-axis dominance (|dx| >= 48 && |dx| > |dy| * 1.5)
 *   and ignores left-edge touches (x < 24px) to avoid iOS back-swipe conflicts.
 */
(function () {
  "use strict";

  window.Gazette = window.Gazette || {};

  const AUTO_DURATION_MS = 7500;
  // Interactive slides (0-based): Slide 05 (4), Slide 06 (5), Slide 07 (6)
  const INTERACTIVE_SLIDES = new Set([4, 5, 6]);
  const INTERACTIVE_SELECTOR =
    "button, a, input, textarea, select, form, figure, label, [data-no-nav]";

  const state = {
    currentIndex: 0,
    totalSlides: 0,
    isGateOpen: false,
    isAutoPlaying: false,
    isLightboxOpen: false,
    autoTimerId: null,
    lastSwipeAt: 0,
    touchStartX: 0,
    touchStartY: 0,
    touchValid: false,
    frameEl: null,
    slides: [],
    progressSegments: [],
    indexButtons: [],
    autoToggleBtn: null,
    autoToggleIcon: null,
    autoToggleLabel: null,
    headerSectionLabel: null
  };

  function clearAutoTimer() {
    if (state.autoTimerId) {
      window.clearTimeout(state.autoTimerId);
      state.autoTimerId = null;
    }
  }

  function updateAutoToggleUI() {
    if (!state.autoToggleBtn) return;
    state.autoToggleBtn.setAttribute("aria-pressed", String(state.isAutoPlaying));
    if (state.autoToggleIcon) {
      state.autoToggleIcon.textContent = state.isAutoPlaying ? "❚❚" : "▶";
    }
    if (state.autoToggleLabel) {
      state.autoToggleLabel.textContent = state.isAutoPlaying ? "JEDA" : "AUTO";
    }
    state.autoToggleBtn.classList.toggle("bg-ink", state.isAutoPlaying);
    state.autoToggleBtn.classList.toggle("text-paper", state.isAutoPlaying);
    state.autoToggleBtn.classList.toggle("border-ink", state.isAutoPlaying);
  }

  function updateProgressBars() {
    state.progressSegments.forEach(function (seg, idx) {
      seg.classList.remove("is-complete", "is-current", "is-auto-running", "is-auto-paused");

      if (idx < state.currentIndex) {
        seg.classList.add("is-complete");
      } else if (idx === state.currentIndex) {
        const shouldAnimate =
          state.isAutoPlaying &&
          !INTERACTIVE_SLIDES.has(state.currentIndex) &&
          !state.isLightboxOpen &&
          !document.hidden;

        if (shouldAnimate) {
          // Force CSS keyframe restart cleanly
          void seg.offsetWidth;
          seg.classList.add("is-auto-running");
        } else {
          seg.classList.add("is-current");
        }
      }
    });
  }

  function updateIndexButtons() {
    state.indexButtons.forEach(function (btn, idx) {
      const active = idx === state.currentIndex;
      btn.className = active
        ? "index-btn py-1.5 px-0.5 rounded text-center font-mono text-[8px] sm:text-[9px] uppercase tracking-tight transition cursor-pointer bg-ink text-paper"
        : "index-btn py-1.5 px-0.5 rounded text-center font-mono text-[8px] sm:text-[9px] uppercase tracking-tight transition cursor-pointer text-inkMuted hover:bg-ink/10";
      if (active) {
        btn.setAttribute("aria-current", "step");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  function scheduleNextAutoAdvance() {
    clearAutoTimer();
    // Silent Hold on interactive slides (05-07): keep isAutoPlaying ON without advancing
    if (
      !state.isAutoPlaying ||
      state.isLightboxOpen ||
      document.hidden ||
      INTERACTIVE_SLIDES.has(state.currentIndex)
    ) {
      return;
    }

    state.autoTimerId = window.setTimeout(function () {
      if (!state.isAutoPlaying || state.isLightboxOpen || document.hidden) return;
      if (state.currentIndex < state.totalSlides - 1) {
        goTo(state.currentIndex + 1, { silent: false, fromAuto: true });
      } else {
        stopAutoPlay({ notify: false });
      }
    }, AUTO_DURATION_MS);
  }

  function stopAutoPlay(options) {
    const opts = options || {};
    const wasRunning = state.isAutoPlaying;
    state.isAutoPlaying = false;
    clearAutoTimer();
    updateAutoToggleUI();
    updateProgressBars();

    if (wasRunning && opts.notify && window.Gazette.utils) {
      window.Gazette.utils.showToast(
        opts.message || "Mode baca manual aktif"
      );
    }
  }

  function toggleAutoPlay() {
    if (!state.isGateOpen) return;

    if (state.isAutoPlaying) {
      stopAutoPlay({ notify: true, message: "Mode baca manual aktif" });
      return;
    }

    state.isAutoPlaying = true;
    updateAutoToggleUI();
    updateProgressBars();
    scheduleNextAutoAdvance();

    if (window.Gazette.utils) {
      window.Gazette.utils.showToast("Mode story otomatis aktif");
    }
  }

  function goTo(targetIndex, options) {
    const opts = options || {};
    const clamped = Math.max(0, Math.min(state.totalSlides - 1, targetIndex));
    const changed = clamped !== state.currentIndex;

    state.currentIndex = clamped;

    state.slides.forEach(function (slide, idx) {
      const active = idx === clamped;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
      if (active) {
        slide.scrollTop = 0;
        if (state.headerSectionLabel) {
          state.headerSectionLabel.textContent =
            slide.getAttribute("data-title") || "EDISI KHUSUS";
        }
      }
    });

    if (changed && !opts.silent && window.Gazette.audio) {
      window.Gazette.audio.playPaperFlip();
    }

    updateProgressBars();
    if (state.isAutoPlaying) {
      scheduleNextAutoAdvance();
    }

    updateIndexButtons();
  }

  function next() {
    if (!state.isGateOpen) return;
    if (state.currentIndex < state.totalSlides - 1) {
      goTo(state.currentIndex + 1);
    }
  }

  function prev() {
    if (!state.isGateOpen) return;
    if (state.currentIndex > 0) {
      goTo(state.currentIndex - 1);
    }
  }

  function handleFrameClick(event) {
    if (!state.isGateOpen || state.isLightboxOpen) return;
    if (Date.now() - state.lastSwipeAt < 350) return;

    // Ignore clicks inside interactive controls or media figures
    if (event.target.closest(INTERACTIVE_SELECTOR)) return;

    // Ignore clicks when user is selecting text
    const selection = window.getSelection ? window.getSelection().toString() : "";
    if (selection && selection.trim().length > 0) return;

    const rect = state.frameEl.getBoundingClientRect();
    if (rect.width <= 0) return;

    const xRatio = (event.clientX - rect.left) / rect.width;
    if (xRatio < 0.28) {
      prev();
    } else if (xRatio > 0.72) {
      next();
    }
  }

  function handleTouchStart(event) {
    if (!state.isGateOpen || state.isLightboxOpen) {
      state.touchValid = false;
      return;
    }
    if (!event.touches || event.touches.length !== 1) {
      state.touchValid = false;
      return;
    }

    const touch = event.touches[0];
    // Protect iOS Safari / WhatsApp WebView left-edge back gesture
    if (touch.clientX < 24) {
      state.touchValid = false;
      return;
    }

    if (event.target.closest("[data-no-swipe], input, textarea, select")) {
      state.touchValid = false;
      return;
    }

    state.touchStartX = touch.clientX;
    state.touchStartY = touch.clientY;
    state.touchValid = true;
  }

  function handleTouchEnd(event) {
    if (!state.touchValid || !event.changedTouches || !event.changedTouches.length) {
      return;
    }
    state.touchValid = false;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - state.touchStartX;
    const dy = touch.clientY - state.touchStartY;

    // X-axis dominance check: never hijack vertical reading scroll
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      state.lastSwipeAt = Date.now();
      if (dx < 0) {
        next();
      } else {
        prev();
      }
    }
  }

  function handleKeyDown(event) {
    if (!state.isGateOpen || state.isLightboxOpen) return;

    const activeEl = document.activeElement;
    if (activeEl) {
      const tag = activeEl.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        activeEl.isContentEditable
      ) {
        return;
      }
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    }
  }

  function handleVisibilityChange() {
    if (!state.isAutoPlaying) return;
    if (document.hidden) {
      clearAutoTimer();
      const seg = state.progressSegments[state.currentIndex];
      if (seg) seg.classList.add("is-auto-paused");
    } else {
      updateProgressBars();
      scheduleNextAutoAdvance();
    }
  }

  function setLightboxOpen(isOpen) {
    state.isLightboxOpen = Boolean(isOpen);
    if (!state.isAutoPlaying) return;

    if (state.isLightboxOpen) {
      clearAutoTimer();
      const seg = state.progressSegments[state.currentIndex];
      if (seg) seg.classList.add("is-auto-paused");
    } else {
      updateProgressBars();
      scheduleNextAutoAdvance();
    }
  }

  function enter(initialSlideIndex) {
    const startIndex = typeof initialSlideIndex === "number" ? initialSlideIndex : 0;
    state.isGateOpen = true;
    // Start in AUTO mode (interactive slides 05-07 automatically hold silently)
    state.isAutoPlaying = true;
    clearAutoTimer();
    updateAutoToggleUI();
    goTo(startIndex, { silent: true });
  }

  function init(refs) {
    state.frameEl = refs.frameEl;
    state.slides = Array.prototype.slice.call(refs.slides || []);
    state.progressSegments = Array.prototype.slice.call(refs.progressSegments || []);
    state.indexButtons = Array.prototype.slice.call(refs.indexButtons || []);
    state.autoToggleBtn = refs.autoToggleBtn || null;
    state.autoToggleIcon = refs.autoToggleIcon || null;
    state.autoToggleLabel = refs.autoToggleLabel || null;
    state.headerSectionLabel = refs.headerSectionLabel || null;
    state.totalSlides = state.slides.length;

    if (state.autoToggleBtn) {
      state.autoToggleBtn.addEventListener("click", toggleAutoPlay);
    }

    state.progressSegments.forEach(function (seg, idx) {
      seg.addEventListener("click", function () {
        if (state.isGateOpen) goTo(idx);
      });
    });

    state.indexButtons.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        goTo(idx);
      });
    });

    if (state.frameEl) {
      state.frameEl.addEventListener("click", handleFrameClick);
      state.frameEl.addEventListener("touchstart", handleTouchStart, { passive: true });
      state.frameEl.addEventListener("touchend", handleTouchEnd, { passive: true });
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Prepare Slide 01 silently behind the Opening Gate
    goTo(0, { silent: true });
    updateAutoToggleUI();
  }

  window.Gazette.story = {
    init: init,
    enter: enter,
    goTo: goTo,
    next: next,
    prev: prev,
    toggleAutoPlay: toggleAutoPlay,
    stopAutoPlay: stopAutoPlay,
    setLightboxOpen: setLightboxOpen
  };
})();
