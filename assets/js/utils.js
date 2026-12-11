/**
 * The Wedding Gazette — Shared Utilities
 * Query parsing, XSS-safe DOM builders, Clipboard copy, Toast, Countdown.
 */
(function () {
  "use strict";

  window.Gazette = window.Gazette || {};

  let toastTimerId = null;

  /**
   * Parse and sanitize the `?to=` guest personalization query parameter.
   * Always returns plain text safe for `.textContent` / `.value`.
   */
  function getGuestName(fallback) {
    const defaultName = fallback || "Tamu Kehormatan";
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("to");
      if (!raw) return defaultName;

      const cleaned = raw
        .replace(/[\u0000-\u001F\u007F<>]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 100);

      return cleaned || defaultName;
    } catch (_err) {
      return defaultName;
    }
  }

  /**
   * Show non-blocking custom Toast notification (never uses window.alert).
   */
  function showToast(message, durationMs) {
    const toastEl = document.getElementById("gazette-toast");
    if (!toastEl) return;

    toastEl.textContent = String(message || "");
    toastEl.classList.remove("is-hidden", "is-visible");
    void toastEl.offsetWidth;
    toastEl.classList.add("is-visible");

    if (toastTimerId) {
      window.clearTimeout(toastTimerId);
    }
    toastTimerId = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
      toastEl.classList.add("is-hidden");
      toastTimerId = null;
    }, durationMs || 2600);
  }

  /**
   * Copy text to clipboard with automatic legacy WebView fallback.
   */
  async function copyText(text, successMessage) {
    const value = String(text || "");
    const okMsg = successMessage || "Berhasil disalin ke papan klip";

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        showToast(okMsg);
        return true;
      } catch (_err) {
        // Fall through to execCommand fallback
      }
    }

    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(ta);

      if (copied) {
        showToast(okMsg);
        return true;
      }
    } catch (_err) {
      // Fall through to error toast
    }

    showToast("Gagal menyalin otomatis. Silakan salin manual.");
    return false;
  }

  /**
   * XSS-safe element factory using textContent only.
   */
  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  /**
   * Live countdown timer toward weddingDateISO.
   */
  function startCountdown(targetISO, refs) {
    if (!refs) return function () {};
    const targetMs = new Date(targetISO).getTime();

    function pad(num) {
      return String(Math.max(0, num)).padStart(2, "0");
    }

    function update() {
      if (!Number.isFinite(targetMs)) return;
      const diff = targetMs - Date.now();

      if (diff <= 0) {
        if (refs.days) refs.days.textContent = "00";
        if (refs.hours) refs.hours.textContent = "00";
        if (refs.minutes) refs.minutes.textContent = "00";
        if (refs.seconds) refs.seconds.textContent = "00";
        if (refs.status) {
          refs.status.textContent = "Hari Bahagia Telah Tiba";
          refs.status.classList.remove("hidden");
        }
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      if (refs.days) refs.days.textContent = String(days);
      if (refs.hours) refs.hours.textContent = pad(hours);
      if (refs.minutes) refs.minutes.textContent = pad(minutes);
      if (refs.seconds) refs.seconds.textContent = pad(seconds);
    }

    update();
    const intervalId = window.setInterval(update, 1000);
    return function stopCountdown() {
      window.clearInterval(intervalId);
    };
  }

  /**
   * Format ISO timestamp into concise Indonesian newspaper dateline.
   */
  function formatWishDate(isoString) {
    if (!isoString) return "Baru saja";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Baru saja";

    const months = [
      "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
      "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
    ];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    return day + " " + month + " " + year + " · " + hh + "." + mm;
  }

  window.Gazette.utils = {
    getGuestName: getGuestName,
    showToast: showToast,
    copyText: copyText,
    createEl: createEl,
    startCountdown: startCountdown,
    formatWishDate: formatWishDate
  };
})();
