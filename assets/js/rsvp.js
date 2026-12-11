/**
 * The Wedding Gazette — RSVP & Guestbook Engine (Google Sheets Apps Script)
 *
 * CRITICAL CORS CONTRACT:
 * - POST MUST use `Content-Type: text/plain;charset=utf-8` (NEVER `application/json`)
 *   to avoid CORS OPTIONS preflight failures on Google Apps Script Web Apps.
 * - Anti-double-submit mutex + loading state + 12s AbortController timeout.
 * - Anti-spam: hidden `company_url` honeypot + 15s localStorage-persisted cooldown.
 * - XSS-safe: all wish records rendered strictly via DOM textContent.
 */
(function () {
  "use strict";

  window.Gazette = window.Gazette || {};

  const STORAGE_WISHES_KEY = "gazette_local_wishes_v1";
  const STORAGE_COOLDOWN_KEY = "gazette_rsvp_last_submit_v1";
  const DEFAULT_PAGE_SIZE = 6;

  const state = {
    endpoint: "",
    useLocalFallback: true,
    timeoutMs: 12000,
    cooldownMs: 15000,
    pageSize: DEFAULT_PAGE_SIZE,
    allWishes: [],
    renderedCount: 0,
    seedWishes: [],
    isSubmitting: false,
    refs: {}
  };

  function isPlaceholderEndpoint(url) {
    if (!url || typeof url !== "string") return true;
    const trimmed = url.trim();
    return (
      trimmed.length === 0 ||
      trimmed.indexOf("YOUR_DEPLOYMENT_ID") !== -1 ||
      trimmed.indexOf("https://") !== 0
    );
  }

  function useDemoMode() {
    return isPlaceholderEndpoint(state.endpoint) && state.useLocalFallback;
  }

  function readLocalWishes() {
    try {
      const raw = window.localStorage.getItem(STORAGE_WISHES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_err) {}

    const seeded = state.seedWishes.slice();
    try {
      window.localStorage.setItem(STORAGE_WISHES_KEY, JSON.stringify(seeded));
    } catch (_err) {}
    return seeded;
  }

  function saveLocalWish(wish) {
    const existing = readLocalWishes();
    existing.unshift(wish);
    try {
      window.localStorage.setItem(
        STORAGE_WISHES_KEY,
        JSON.stringify(existing.slice(0, 100))
      );
    } catch (_err) {}
    return existing;
  }

  function getCooldownRemainingSec() {
    try {
      const lastMs = Number(window.localStorage.getItem(STORAGE_COOLDOWN_KEY) || "0");
      if (!Number.isFinite(lastMs) || lastMs <= 0) return 0;
      const remainingMs = lastMs + state.cooldownMs - Date.now();
      return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
    } catch (_err) {
      return 0;
    }
  }

  function recordSubmitTimestamp() {
    try {
      window.localStorage.setItem(STORAGE_COOLDOWN_KEY, String(Date.now()));
    } catch (_err) {}
  }

  function createWishCard(item) {
    const createEl = window.Gazette.utils.createEl;
    const formatWishDate = window.Gazette.utils.formatWishDate;

    const card = createEl("article", "border-b border-ink/20 pb-2 last:border-b-0");

    const header = createEl("div", "flex items-center justify-between gap-2 mb-0.5");
    const nameEl = createEl(
      "h4",
      "font-headline font-bold text-xs text-ink truncate",
      item.guest_name || "Tamu Kehormatan"
    );

    const isHadir = item.attendance === "HADIR";
    const badgeClass = isHadir
      ? "font-mono text-[8px] px-1.5 py-0.5 rounded-sm shrink-0 bg-ink text-paper"
      : "font-mono text-[8px] px-1.5 py-0.5 rounded-sm shrink-0 bg-paperDark text-crimson border border-crimson/40";
    const guestCount = Number(item.guest_count) || 1;
    const badgeText = isHadir
      ? "HADIR • " + guestCount + " Org"
      : "DOA DARI JAUH";
    const badgeEl = createEl("span", badgeClass, badgeText);

    header.appendChild(nameEl);
    header.appendChild(badgeEl);

    const msgEl = createEl(
      "p",
      "text-xs text-inkMuted leading-snug break-words whitespace-pre-line",
      "“" + (item.message || "") + "”"
    );

    const dateEl = createEl(
      "span",
      "font-mono text-[8px] text-ink/50 block mt-0.5",
      formatWishDate(item.timestamp)
    );

    card.appendChild(header);
    card.appendChild(msgEl);
    card.appendChild(dateEl);
    return card;
  }

  function updatePaginationUI() {
    const refs = state.refs;
    if (!refs.paginationEl) return;

    const total = state.allWishes.length;
    const remaining = Math.max(0, total - state.renderedCount);
    const hasMore = remaining > 0;
    const canScrollTop = state.renderedCount > state.pageSize;

    const showPagination = hasMore || canScrollTop;
    refs.paginationEl.classList.toggle("hidden", !showPagination);
    refs.paginationEl.classList.toggle("flex", showPagination);

    if (refs.loadMoreBtn) {
      refs.loadMoreBtn.classList.toggle("hidden", !hasMore);
      if (hasMore) {
        const nextBatch = Math.min(state.pageSize, remaining);
        refs.loadMoreBtn.textContent =
          "Muat " +
          nextBatch +
          " Ucapan Lainnya (" +
          state.renderedCount +
          " / " +
          total +
          ")";
      }
    }

    if (refs.scrollTopBtn) {
      refs.scrollTopBtn.classList.toggle("hidden", !canScrollTop);
    }
  }

  function appendNextWishes() {
    const listEl = state.refs.listEl;
    if (!listEl) return;

    const start = state.renderedCount;
    const end = Math.min(state.allWishes.length, start + state.pageSize);
    if (start >= end) {
      updatePaginationUI();
      return;
    }

    const fragment = document.createDocumentFragment();
    for (let i = start; i < end; i += 1) {
      fragment.appendChild(createWishCard(state.allWishes[i]));
    }
    listEl.appendChild(fragment);
    state.renderedCount = end;
    updatePaginationUI();
  }

  function scrollWishesSlideToTop() {
    const listEl = state.refs.listEl;
    const slideEl = listEl ? listEl.closest(".story-slide") : null;
    if (!slideEl) return;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slideEl.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  function renderWishes(wishes) {
    const listEl = state.refs.listEl;
    const countEl = state.refs.countEl;
    if (!listEl) return;

    const createEl = window.Gazette.utils.createEl;

    listEl.textContent = "";

    const safeList = Array.isArray(wishes) ? wishes : [];
    state.allWishes = safeList;
    state.renderedCount = 0;

    if (countEl) {
      countEl.textContent = safeList.length + " UCAPAN";
    }

    if (safeList.length === 0) {
      const empty = createEl(
        "p",
        "font-editorial italic text-xs text-inkMuted text-center py-5 border border-dashed border-ink/30 rounded-sm",
        "Belum ada surat pembaca. Jadilah tamu pertama yang mengirimkan doa restu."
      );
      listEl.appendChild(empty);
      updatePaginationUI();
      return;
    }

    appendNextWishes();
  }

  async function loadWishes() {
    const listEl = state.refs.listEl;
    const modeBadgeEl = state.refs.modeBadgeEl;
    const createEl = window.Gazette.utils.createEl;

    if (useDemoMode()) {
      if (modeBadgeEl) {
        modeBadgeEl.textContent = "MODE PRATINJAU LOKAL";
        modeBadgeEl.classList.remove("hidden");
      }
      renderWishes(readLocalWishes());
      return;
    }

    if (modeBadgeEl) {
      modeBadgeEl.classList.add("hidden");
    }

    if (listEl && !listEl.children.length) {
      state.allWishes = [];
      state.renderedCount = 0;
      updatePaginationUI();
      listEl.textContent = "";
      listEl.appendChild(
        createEl(
          "p",
          "font-mono text-[11px] text-inkMuted text-center py-5",
          "Memuat surat pembaca..."
        )
      );
    }

    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, state.timeoutMs);

    try {
      const response = await fetch(state.endpoint, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }

      const payload = await response.json();
      const rows = Array.isArray(payload)
        ? payload
        : payload && Array.isArray(payload.data)
          ? payload.data
          : [];

      renderWishes(rows);
    } catch (_err) {
      state.allWishes = [];
      state.renderedCount = 0;
      updatePaginationUI();
      if (listEl) {
        listEl.textContent = "";
        listEl.appendChild(
          createEl(
            "p",
            "font-editorial text-xs text-crimson text-center py-4 border border-crimson/30 bg-paperDark/40 px-3",
            "Gagal memuat ucapan dari server. Periksa koneksi lalu ketuk Muat Ulang."
          )
        );
      }
    } finally {
      window.clearTimeout(timer);
    }
  }

  function syncGuestCountField() {
    const refs = state.refs;
    if (!refs.attendanceRadios || !refs.guestCountWrap || !refs.guestCountInput) {
      return;
    }

    const selected = Array.prototype.find.call(refs.attendanceRadios, function (r) {
      return r.checked;
    });
    const isHadir = !selected || selected.value === "HADIR";

    refs.guestCountInput.disabled = !isHadir;
    refs.guestCountWrap.classList.toggle("opacity-50", !isHadir);
    if (!isHadir) {
      refs.guestCountInput.value = "1";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (state.isSubmitting) return;

    const refs = state.refs;
    const utils = window.Gazette.utils;

    // 1. Hidden Honeypot Anti-Spam Check
    if (refs.honeypotInput && refs.honeypotInput.value.trim() !== "") {
      if (refs.messageInput) refs.messageInput.value = "";
      utils.showToast("Terima kasih! Pesan Anda telah diterima.");
      return;
    }

    // 2. Persistent 15-Second Client-Side Cooldown
    const waitSec = getCooldownRemainingSec();
    if (waitSec > 0) {
      utils.showToast("Mohon tunggu " + waitSec + " detik sebelum mengirim pesan lagi.");
      return;
    }

    // 3. Input Validation
    const guestName = (refs.nameInput ? refs.nameInput.value : "").trim().slice(0, 100);
    const message = (refs.messageInput ? refs.messageInput.value : "").trim().slice(0, 500);
    const selectedAttendance = Array.prototype.find.call(
      refs.attendanceRadios || [],
      function (r) {
        return r.checked;
      }
    );
    const attendance =
      selectedAttendance && selectedAttendance.value === "DOA DARI JAUH"
        ? "DOA DARI JAUH"
        : "HADIR";
    const rawCount = refs.guestCountInput ? Number(refs.guestCountInput.value) : 1;
    const guestCount =
      attendance === "HADIR" ? Math.max(1, Math.min(5, rawCount || 1)) : 1;

    if (!guestName) {
      utils.showToast("Mohon isi nama lengkap Anda terlebih dahulu.");
      if (refs.nameInput) refs.nameInput.focus();
      return;
    }

    if (!message) {
      utils.showToast("Mohon tuliskan ucapan atau doa restu Anda.");
      if (refs.messageInput) refs.messageInput.focus();
      return;
    }

    const payload = {
      guest_name: guestName,
      attendance: attendance,
      guest_count: guestCount,
      message: message
    };

    // 4. Anti-Double-Submit Lock & Loading State
    state.isSubmitting = true;
    const originalBtnText = refs.submitBtn ? refs.submitBtn.textContent : "Kirim Ucapan";
    if (refs.submitBtn) {
      refs.submitBtn.disabled = true;
      refs.submitBtn.textContent = "Mengirim...";
    }

    try {
      if (useDemoMode()) {
        // Brief simulated latency so loading state can be verified in UI testing
        await new Promise(function (resolve) {
          window.setTimeout(resolve, 450);
        });
        const updated = saveLocalWish({
          timestamp: new Date().toISOString(),
          guest_name: payload.guest_name,
          attendance: payload.attendance,
          guest_count: payload.guest_count,
          message: payload.message
        });
        recordSubmitTimestamp();
        renderWishes(updated);
      } else {
        const controller = new AbortController();
        const timer = window.setTimeout(function () {
          controller.abort();
        }, state.timeoutMs);

        try {
          // CRITICAL CORS RULE: text/plain;charset=utf-8 prevents OPTIONS preflight
          const response = await fetch(state.endpoint, {
            method: "POST",
            redirect: "follow",
            headers: {
              "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          });

          if (!response.ok) {
            throw new Error("HTTP " + response.status);
          }

          const result = await response.json().catch(function () {
            return { ok: true };
          });
          if (result && result.ok === false) {
            throw new Error(result.error || "Apps Script rejected request");
          }

          recordSubmitTimestamp();
          await loadWishes();
        } finally {
          window.clearTimeout(timer);
        }
      }

      if (refs.messageInput) refs.messageInput.value = "";
      if (refs.charCountEl) refs.charCountEl.textContent = "0 / 500";
      utils.showToast("Terima kasih! Konfirmasi & doa Anda telah tercatat.");
    } catch (_err) {
      utils.showToast("Gagal mengirim. Periksa koneksi internet Anda lalu coba lagi.");
    } finally {
      state.isSubmitting = false;
      if (refs.submitBtn) {
        refs.submitBtn.disabled = false;
        refs.submitBtn.textContent = originalBtnText;
      }
    }
  }

  function init(config, refs) {
    const apiCfg = (config && config.api) || {};
    state.endpoint = apiCfg.googleSheetsEndpoint || "";
    state.useLocalFallback = apiCfg.useLocalFallbackIfEmpty !== false;
    state.timeoutMs = Number(apiCfg.requestTimeoutMs) || 12000;
    state.cooldownMs = (Number(apiCfg.cooldownSeconds) || 15) * 1000;
    state.seedWishes = Array.isArray(config && config.seedWishes)
      ? config.seedWishes
      : [];
    state.refs = refs || {};

    if (refs.formEl) {
      refs.formEl.addEventListener("submit", handleSubmit);
    }

    if (refs.attendanceRadios) {
      Array.prototype.forEach.call(refs.attendanceRadios, function (radio) {
        radio.addEventListener("change", syncGuestCountField);
      });
      syncGuestCountField();
    }

    if (refs.messageInput && refs.charCountEl) {
      refs.messageInput.addEventListener("input", function () {
        refs.charCountEl.textContent = refs.messageInput.value.length + " / 500";
      });
    }

    if (refs.refreshBtn) {
      refs.refreshBtn.addEventListener("click", function () {
        loadWishes();
      });
    }

    if (refs.loadMoreBtn) {
      refs.loadMoreBtn.addEventListener("click", function () {
        appendNextWishes();
      });
    }

    if (refs.scrollTopBtn) {
      refs.scrollTopBtn.addEventListener("click", function () {
        scrollWishesSlideToTop();
      });
    }

    loadWishes();
  }

  window.Gazette.rsvp = {
    init: init,
    loadWishes: loadWishes
  };
})();
