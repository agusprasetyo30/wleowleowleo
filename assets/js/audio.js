/**
 * The Wedding Gazette — Audio Engine & Page Visibility API
 *
 * - Synchronous single-tap unlock for iOS Safari / WhatsApp WebView compliance.
 * - Sticky Mute/Unmute controls BGM only (paper-flip SFX stays active).
 * - Automatic BGM looping (native `loop` + `ended` fallback handler).
 * - Mandatory visibilitychange listener pausing audio when hidden and resuming on return.
 * - Graceful Web Audio API vintage ambient chord & paper-flip fallback when local MP3s
 *   are short placeholders or unavailable (zero console errors).
 */
(function () {
  "use strict";

  window.Gazette = window.Gazette || {};

  const state = {
    isUnlocked: false,
    isMuted: false,
    bgmVolume: 0.22,
    sfxVolume: 0.35,
    bgmEl: null,
    sfxEl: null,
    hasRealBgm: false,
    hasRealSfx: false,
    audioCtx: null,
    synthMasterGain: null,
    synthIntervalId: null,
    synthStep: 0,
    muteBtn: null,
    muteLabelEl: null,
    audioEqEl: null
  };

  // Warm vintage jazz-ballad chord progression (Cmaj7 -> Am7 -> Fmaj7 -> G6)
  const VINTAGE_CHORDS = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 329.63]
  ];

  function ensureAudioContext() {
    if (state.audioCtx) return state.audioCtx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    state.audioCtx = new AudioCtx();
    state.synthMasterGain = state.audioCtx.createGain();
    state.synthMasterGain.gain.value = state.isMuted ? 0 : state.bgmVolume * 0.45;
    state.synthMasterGain.connect(state.audioCtx.destination);
    return state.audioCtx;
  }

  function playSynthChord() {
    if (!state.audioCtx || !state.synthMasterGain || state.isMuted || document.hidden) {
      return;
    }
    if (state.audioCtx.state !== "running") return;

    const now = state.audioCtx.currentTime;
    const notes = VINTAGE_CHORDS[state.synthStep % VINTAGE_CHORDS.length];
    state.synthStep += 1;

    notes.forEach(function (freq, idx) {
      const osc = state.audioCtx.createOscillator();
      const filter = state.audioCtx.createBiquadFilter();
      const gain = state.audioCtx.createGain();

      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(880, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08 / notes.length, now + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(state.synthMasterGain);

      osc.start(now + idx * 0.06);
      osc.stop(now + 3.75);
    });
  }

  function startSynthBgm() {
    if (state.synthIntervalId) return;
    ensureAudioContext();
    playSynthChord();
    state.synthIntervalId = window.setInterval(playSynthChord, 3800);
  }

  function stopSynthBgm() {
    if (state.synthIntervalId) {
      window.clearInterval(state.synthIntervalId);
      state.synthIntervalId = null;
    }
  }

  function playSynthPaperFlip() {
    const ctx = ensureAudioContext();
    // Paper-flip SFX ignores BGM mute state (only silenced when tab is hidden)
    if (!ctx || document.hidden) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }

    try {
      const duration = 0.09;
      const sampleRate = ctx.sampleRate;
      const bufferSize = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        const envelope = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * envelope * 0.55;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.value = 1900;
      bandpass.Q.value = 1.1;

      const gain = ctx.createGain();
      gain.gain.value = state.sfxVolume * 0.5;

      source.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    } catch (_err) {
      // Silently ignore Web Audio synthesis failures
    }
  }

  function updateMuteUI() {
    if (!state.muteBtn) return;
    state.muteBtn.setAttribute("aria-pressed", String(state.isMuted));
    state.muteBtn.setAttribute(
      "aria-label",
      state.isMuted ? "Aktifkan musik latar" : "Bisukan musik latar"
    );

    if (state.muteLabelEl) {
      state.muteLabelEl.textContent = state.isMuted ? "MUTE" : "ON";
    }
    if (state.audioEqEl) {
      state.audioEqEl.classList.toggle("eq-paused", state.isMuted);
    }

    state.muteBtn.className = state.isMuted
      ? "flex items-center gap-1.5 px-2 py-0.5 rounded border border-ink/30 bg-transparent text-inkMuted hover:bg-ink hover:text-paper transition cursor-pointer"
      : "flex items-center gap-1.5 px-2 py-0.5 rounded border border-ink bg-ink text-paper hover:bg-crimson hover:border-crimson transition cursor-pointer";
  }

  function startPlayback() {
    if (!state.isUnlocked || state.isMuted || document.hidden) return;

    if (state.hasRealBgm && state.bgmEl) {
      stopSynthBgm();
      state.bgmEl.volume = state.bgmVolume;
      const playPromise = state.bgmEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          startSynthBgm();
        });
      }
    } else {
      const ctx = ensureAudioContext();
      if (ctx && ctx.state === "suspended") {
        ctx.resume().then(startSynthBgm).catch(function () {});
      } else {
        startSynthBgm();
      }
    }
  }

  function pauseBgm(suspendContext) {
    if (state.bgmEl && !state.bgmEl.paused) {
      try {
        state.bgmEl.pause();
      } catch (_err) {}
    }
    stopSynthBgm();
    if (suspendContext && state.audioCtx && state.audioCtx.state === "running") {
      state.audioCtx.suspend().catch(function () {});
    }
  }

  function handleVisibilityChange() {
    if (!state.isUnlocked) return;
    if (document.hidden) {
      pauseBgm(true);
    } else {
      if (state.audioCtx && state.audioCtx.state === "suspended") {
        state.audioCtx
          .resume()
          .then(function () {
            if (!state.isMuted) startPlayback();
          })
          .catch(function () {});
      } else if (!state.isMuted) {
        startPlayback();
      }
    }
  }

  function init(audioConfig, ui) {
    const cfg = audioConfig || {};
    state.bgmVolume = typeof cfg.bgmVolume === "number" ? cfg.bgmVolume : 0.22;
    state.sfxVolume = typeof cfg.sfxVolume === "number" ? cfg.sfxVolume : 0.35;
    state.muteBtn = ui && ui.muteBtn ? ui.muteBtn : null;
    state.muteLabelEl = ui && ui.muteLabelEl ? ui.muteLabelEl : null;
    state.audioEqEl = ui && ui.audioEqEl ? ui.audioEqEl : null;

    if (cfg.bgmPath) {
      const bgm = new Audio();
      bgm.preload = "metadata";
      bgm.loop = true;
      bgm.volume = state.bgmVolume;
      bgm.addEventListener("loadedmetadata", function () {
        // Real user BGM is >= 1.5s; tiny dummy placeholder triggers vintage synth fallback
        if (Number.isFinite(bgm.duration) && bgm.duration >= 1.5) {
          state.hasRealBgm = true;
          if (state.isUnlocked && !state.isMuted && !document.hidden) {
            startPlayback();
          }
        }
      });
      bgm.addEventListener("ended", function () {
        // Explicit loop fallback for mobile WebViews where `loop = true` can stall
        if (!state.isUnlocked || state.isMuted || document.hidden) return;
        bgm.currentTime = 0;
        const p = bgm.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {});
        }
      });
      bgm.addEventListener("error", function () {
        state.hasRealBgm = false;
      });
      bgm.src = cfg.bgmPath;
      state.bgmEl = bgm;
    }

    if (cfg.sfxPath) {
      const sfx = new Audio();
      sfx.preload = "metadata";
      sfx.volume = state.sfxVolume;
      sfx.addEventListener("loadedmetadata", function () {
        if (Number.isFinite(sfx.duration) && sfx.duration >= 0.15) {
          state.hasRealSfx = true;
        }
      });
      sfx.addEventListener("error", function () {
        state.hasRealSfx = false;
      });
      sfx.src = cfg.sfxPath;
      state.sfxEl = sfx;
    }

    if (state.muteBtn) {
      state.muteBtn.addEventListener("click", toggleMute);
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    updateMuteUI();
  }

  /**
   * Must be called synchronously inside the Opening Gate button click handler.
   */
  function unlock() {
    if (state.isUnlocked) return;
    state.isUnlocked = true;

    const ctx = ensureAudioContext();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }

    if (state.bgmEl && state.hasRealBgm && !state.isMuted) {
      const p = state.bgmEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          startSynthBgm();
        });
      }
    } else if (!state.isMuted) {
      startSynthBgm();
    }

    updateMuteUI();
  }

  function playPaperFlip() {
    // Paper-flip SFX stays active even when BGM is muted
    if (!state.isUnlocked || document.hidden) return;

    if (state.hasRealSfx && state.sfxEl) {
      try {
        state.sfxEl.currentTime = 0;
        const p = state.sfxEl.play();
        if (p && typeof p.catch === "function") {
          p.catch(playSynthPaperFlip);
        }
        return;
      } catch (_err) {
        // Fallback to synth
      }
    }
    playSynthPaperFlip();
  }

  function toggleMute() {
    state.isMuted = !state.isMuted;

    if (state.synthMasterGain && state.audioCtx) {
      state.synthMasterGain.gain.setTargetAtTime(
        state.isMuted ? 0 : state.bgmVolume * 0.45,
        state.audioCtx.currentTime,
        0.04
      );
    }

    if (state.isMuted) {
      // Keep AudioContext running so paper-flip SFX remains instant
      pauseBgm(false);
    } else if (state.isUnlocked) {
      if (state.audioCtx && state.audioCtx.state === "suspended") {
        state.audioCtx.resume().then(startPlayback).catch(function () {});
      } else {
        startPlayback();
      }
    }

    updateMuteUI();
  }

  window.Gazette.audio = {
    init: init,
    unlock: unlock,
    playPaperFlip: playPaperFlip,
    toggleMute: toggleMute
  };
})();
