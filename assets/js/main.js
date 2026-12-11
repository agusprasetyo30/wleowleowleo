/**
 * The Wedding Gazette — Main Application Bootstrap
 *
 * Hydrates all editorial slides from `window.WEDDING_CONFIG`, personalizes `?to=`,
 * wires synchronous Opening Gate audio unlock, and initializes all modules.
 */
(function () {
  "use strict";

  function resolvePath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : "";
    }, obj);
  }

  function hydrateBindings(config) {
    const boundNodes = document.querySelectorAll("[data-bind]");
    boundNodes.forEach(function (node) {
      const key = node.getAttribute("data-bind");
      const value = resolvePath(config, key);
      if (value !== undefined && value !== null && value !== "") {
        node.textContent = String(value);
      }
    });

    // Document title
    if (config.meta && config.couple) {
      document.title =
        config.meta.publicationName +
        " — " +
        config.couple.groomShort +
        " & " +
        config.couple.brideShort;
    }

    // Core images
    const imgPairs = [
      ["gate-cover-img", config.couple && config.couple.coverPhoto, config.couple && config.couple.coverCaption],
      ["slide1-cover-img", config.couple && config.couple.coverPhoto, config.couple && config.couple.coverCaption],
      ["groom-photo", config.couple && config.couple.groomPhoto, config.couple && config.couple.groomFull],
      ["bride-photo", config.couple && config.couple.bridePhoto, config.couple && config.couple.brideFull]
    ];
    imgPairs.forEach(function (tuple) {
      const el = document.getElementById(tuple[0]);
      if (el && tuple[1]) el.src = tuple[1];
      if (el && tuple[2]) el.alt = tuple[2];
    });

    // External action links
    const mapsBtn = document.getElementById("btn-google-maps");
    if (mapsBtn && config.event && config.event.mapsUrl) {
      mapsBtn.href = config.event.mapsUrl;
    }
    const calBtn = document.getElementById("btn-google-calendar");
    if (calBtn && config.event && config.event.calendarUrl) {
      calBtn.href = config.event.calendarUrl;
    }
  }

  function renderStatsAndTimeline(config) {
    const createEl = window.Gazette.utils.createEl;

    const statsGrid = document.getElementById("stats-grid");
    if (statsGrid && Array.isArray(config.stats)) {
      statsGrid.textContent = "";
      config.stats.forEach(function (stat, idx) {
        const isLast = idx === config.stats.length - 1;
        const isCrimson = idx === 1;
        let cellClass = "p-3";
        if (idx === 0) cellClass = "p-3 border-r border-b border-ink";
        else if (idx === 1) cellClass = "p-3 border-b border-ink";
        else if (idx === 2) cellClass = "p-3 border-r border-ink";
        else if (isLast) cellClass = "p-3 bg-ink text-paper";

        const box = createEl("div", cellClass);
        const label = createEl(
          "span",
          isLast
            ? "font-mono text-[9px] uppercase text-paper/70 block"
            : "font-mono text-[9px] uppercase text-inkMuted block",
          stat.label
        );
        const val = createEl(
          "p",
          isLast
            ? "font-headline font-black text-3xl leading-none mt-1 tabular-nums"
            : isCrimson
              ? "font-headline font-black text-3xl text-crimson leading-none mt-1 tabular-nums"
              : "font-headline font-black text-3xl text-ink leading-none mt-1 tabular-nums",
          stat.value
        );
        const note = createEl(
          "span",
          isLast
            ? "text-xs italic text-paper/85 block mt-0.5 leading-snug"
            : "text-xs italic text-inkMuted block mt-0.5 leading-snug",
          stat.note
        );

        box.appendChild(label);
        box.appendChild(val);
        box.appendChild(note);
        statsGrid.appendChild(box);
      });
    }

    const timelineList = document.getElementById("timeline-list");
    if (timelineList && Array.isArray(config.timeline)) {
      timelineList.textContent = "";
      config.timeline.forEach(function (item) {
        const row = createEl("div", "grid grid-cols-12 gap-2 text-xs");
        const year = createEl(
          "span",
          "col-span-3 font-mono font-semibold text-crimson uppercase",
          item.year
        );
        const content = createEl("p", "col-span-9 text-ink leading-snug");
        const strong = createEl("strong", "", item.title + ": ");
        content.appendChild(strong);
        content.appendChild(document.createTextNode(item.description || ""));

        row.appendChild(year);
        row.appendChild(content);
        timelineList.appendChild(row);
      });

      const rangeEl = document.getElementById("timeline-range-label");
      if (rangeEl && config.timeline.length >= 2) {
        const firstYear = config.timeline[0].year;
        const endYear =
          (config.event && config.event.weddingDateISO && config.event.weddingDateISO.slice(0, 4)) ||
          config.timeline[config.timeline.length - 1].year;
        rangeEl.textContent = firstYear + "–" + endYear;
      }
    }

    const galleryCountEl = document.getElementById("gallery-count-badge");
    if (galleryCountEl && Array.isArray(config.gallery)) {
      galleryCountEl.textContent = config.gallery.length + " KLIPING";
    }
  }

  function renderGifts(config) {
    const createEl = window.Gazette.utils.createEl;
    const copyText = window.Gazette.utils.copyText;
    const gifts = config.gifts || {};

    const accountsEl = document.getElementById("gift-accounts-list");
    if (accountsEl && Array.isArray(gifts.accounts)) {
      accountsEl.textContent = "";
      gifts.accounts.forEach(function (acc) {
        const card = createEl(
          "div",
          "border border-ink p-2.5 bg-paperDark/35 flex items-center justify-between gap-2"
        );

        const info = createEl("div", "min-w-0");
        info.appendChild(
          createEl("span", "font-mono text-[9px] uppercase tracking-widest text-crimson font-semibold block", acc.bank)
        );
        info.appendChild(
          createEl("p", "font-mono font-bold text-base tracking-wider text-ink tabular-nums break-all", acc.accountNumber)
        );
        info.appendChild(
          createEl("p", "text-[11px] text-inkMuted", "a.n. " + acc.accountHolder)
        );

        const copyBtn = createEl(
          "button",
          "px-3 py-2 border border-ink bg-paper hover:bg-ink hover:text-paper font-mono text-[10px] uppercase tracking-wider rounded-sm transition shrink-0 cursor-pointer",
          "Salin"
        );
        copyBtn.type = "button";
        copyBtn.addEventListener("click", function () {
          copyText(acc.accountNumber, "Nomor rekening " + acc.bank + " disalin");
        });

        card.appendChild(info);
        card.appendChild(copyBtn);
        accountsEl.appendChild(card);
      });
    }

    const addrCard = document.getElementById("gift-address-card");
    if (addrCard && gifts.physicalAddress) {
      const p = gifts.physicalAddress;
      addrCard.textContent = "";
      addrCard.className = "border border-dashed border-ink/70 p-2.5 mb-3 flex items-center justify-between gap-2";

      const info = createEl("div", "min-w-0");
      info.appendChild(
        createEl("span", "font-mono text-[9px] uppercase tracking-widest text-inkMuted block", p.title || "KIRIM KADO FISIK")
      );
      info.appendChild(
        createEl("p", "text-xs text-ink leading-snug mt-0.5 break-words", p.address)
      );
      if (p.recipient) {
        info.appendChild(
          createEl("p", "font-mono text-[9px] text-inkMuted mt-0.5 truncate", p.recipient + (p.phone ? " • " + p.phone : ""))
        );
      }

      const copyAddrBtn = createEl(
        "button",
        "px-2.5 py-1.5 border border-ink/50 hover:bg-ink hover:text-paper font-mono text-[10px] uppercase rounded-sm transition shrink-0 cursor-pointer",
        "Salin"
      );
      copyAddrBtn.type = "button";
      copyAddrBtn.addEventListener("click", function () {
        const fullCopy = p.recipient + (p.phone ? " (" + p.phone + ")" : "") + " - " + p.address;
        copyText(fullCopy, "Alamat kirim kado disalin");
      });

      addrCard.appendChild(info);
      addrCard.appendChild(copyAddrBtn);
    }
  }

  function isSafeExternalUrl(url) {
    if (typeof url !== "string") return false;
    return /^(https?:\/\/|mailto:)/i.test(url.trim());
  }

  function renderCredit(config) {
    const asideEl = document.getElementById("maker-credit");
    if (!asideEl) return;

    const credit = config && config.credit;
    if (!credit || credit.enabled === false) {
      asideEl.classList.add("hidden");
      return;
    }

    const kickerEl = document.getElementById("credit-kicker");
    const headlineEl = document.getElementById("credit-headline");
    const bodyEl = document.getElementById("credit-body");
    const ctaEl = document.getElementById("credit-cta");
    const memeWrapEl = document.getElementById("credit-meme-wrap");
    const memeImgEl = document.getElementById("credit-meme-img");
    const memeCaptionEl = document.getElementById("credit-meme-caption");

    if (kickerEl && credit.kicker) kickerEl.textContent = credit.kicker;
    if (headlineEl) headlineEl.textContent = credit.headline || "";
    if (bodyEl) bodyEl.textContent = credit.body || "";

    if (ctaEl) {
      if (isSafeExternalUrl(credit.ctaUrl)) {
        ctaEl.href = credit.ctaUrl.trim();
        ctaEl.textContent = (credit.ctaLabel || "Hubungi Redaksi") + " →";
        ctaEl.classList.remove("hidden");
        ctaEl.classList.add("inline-flex");
      } else {
        ctaEl.classList.add("hidden");
        ctaEl.classList.remove("inline-flex");
      }
    }

    if (memeWrapEl && memeImgEl) {
      const imgPath = typeof credit.memeImage === "string" ? credit.memeImage.trim() : "";
      if (imgPath) {
        memeImgEl.onerror = function () {
          memeWrapEl.classList.add("hidden");
        };
        memeImgEl.alt = credit.memeAlt || "Meme kucing redaksi";
        if (memeCaptionEl) {
          memeCaptionEl.textContent = credit.memeCaption || "";
          memeCaptionEl.classList.toggle("hidden", !credit.memeCaption);
        }
        // Reveal wrapper before assigning src so lazy-loaded images are fetched;
        // onerror collapses it cleanly if the asset is not yet present.
        memeWrapEl.classList.remove("hidden");
        memeImgEl.src = imgPath;
      } else {
        memeWrapEl.classList.add("hidden");
      }
    }

    asideEl.classList.remove("hidden");
  }

  function applyGuestPersonalization() {
    const guestName = window.Gazette.utils.getGuestName("Tamu Kehormatan");
    const gateGuestEl = document.getElementById("gate-guest-name");
    const coverGuestEl = document.getElementById("cover-guest-name");
    const rsvpNameInput = document.getElementById("rsvp-name");

    if (gateGuestEl) gateGuestEl.textContent = guestName;
    if (coverGuestEl) coverGuestEl.textContent = guestName;

    // Pre-fill RSVP name when a personalized ?to= query is present
    if (rsvpNameInput && guestName !== "Tamu Kehormatan") {
      rsvpNameInput.value = guestName;
    }
  }

  function wireOpeningGate() {
    const gateEl = document.getElementById("opening-gate");
    const openBtn = document.getElementById("btn-open-invitation");
    const skipBtn = document.getElementById("btn-skip-schedule");

    function dismissGate(targetSlideIndex) {
      // CRITICAL (iOS Safari / WhatsApp WebView): unlock audio synchronously on tap
      window.Gazette.audio.unlock();

      window.Gazette.story.enter(targetSlideIndex);
      if (gateEl) {
        gateEl.classList.add("is-hidden");
        window.setTimeout(function () {
          gateEl.style.display = "none";
        }, 480);
      }
    }

    if (openBtn) {
      openBtn.addEventListener("click", function () {
        dismissGate(0);
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", function () {
        dismissGate(4); // Slide 05 — Event Bulletin (Jadwal & Lokasi)
      });
    }
  }

  function bootstrap() {
    const config = window.WEDDING_CONFIG;
    if (!config || !window.Gazette) return;

    hydrateBindings(config);
    applyGuestPersonalization();
    renderStatsAndTimeline(config);
    renderGifts(config);
    renderCredit(config);

    // Initialize Audio Engine
    window.Gazette.audio.init(config.audio, {
      muteBtn: document.getElementById("btn-audio-toggle"),
      muteLabelEl: document.getElementById("audio-toggle-label"),
      audioEqEl: document.getElementById("audio-eq")
    });

    // Initialize Manual-First Story Engine
    window.Gazette.story.init({
      frameEl: document.getElementById("gazette-frame"),
      slides: document.querySelectorAll(".story-slide"),
      progressSegments: document.querySelectorAll(".story-progress-segment"),
      indexButtons: document.querySelectorAll(".index-btn"),
      autoToggleBtn: document.getElementById("btn-auto-toggle"),
      autoToggleIcon: document.getElementById("auto-toggle-icon"),
      autoToggleLabel: document.getElementById("auto-toggle-label"),
      headerSectionLabel: document.getElementById("header-section-label")
    });

    // Initialize Photo Essay Gallery & Lightbox
    window.Gazette.gallery.init(config.gallery, {
      gridEl: document.getElementById("gallery-grid"),
      dialogEl: document.getElementById("gazette-lightbox"),
      imgEl: document.getElementById("lightbox-img"),
      captionEl: document.getElementById("lightbox-caption"),
      metaEl: document.getElementById("lightbox-meta"),
      counterEl: document.getElementById("lightbox-counter"),
      closeBtn: document.getElementById("lightbox-close"),
      prevBtn: document.getElementById("lightbox-prev"),
      nextBtn: document.getElementById("lightbox-next")
    });

    // Initialize Live Countdown
    if (config.event && config.event.weddingDateISO) {
      window.Gazette.utils.startCountdown(config.event.weddingDateISO, {
        days: document.getElementById("cd-days"),
        hours: document.getElementById("cd-hours"),
        minutes: document.getElementById("cd-minutes"),
        seconds: document.getElementById("cd-seconds"),
        status: document.getElementById("cd-status")
      });
    }

    // Initialize Google Sheets RSVP & Guestbook
    window.Gazette.rsvp.init(config, {
      formEl: document.getElementById("rsvp-form"),
      nameInput: document.getElementById("rsvp-name"),
      attendanceRadios: document.querySelectorAll('input[name="attendance"]'),
      guestCountWrap: document.getElementById("rsvp-guest-count-wrap"),
      guestCountInput: document.getElementById("rsvp-guest-count"),
      messageInput: document.getElementById("rsvp-message"),
      charCountEl: document.getElementById("rsvp-char-count"),
      honeypotInput: document.getElementById("company_url"),
      submitBtn: document.getElementById("rsvp-submit-btn"),
      listEl: document.getElementById("wishes-list"),
      countEl: document.getElementById("wishes-count"),
      modeBadgeEl: document.getElementById("rsvp-mode-badge"),
      refreshBtn: document.getElementById("btn-refresh-wishes"),
      paginationEl: document.getElementById("wishes-pagination"),
      loadMoreBtn: document.getElementById("btn-wishes-more"),
      scrollTopBtn: document.getElementById("btn-wishes-top")
    });

    // Slide-specific shortcuts & desktop external arrows
    const coverNextBtn = document.getElementById("btn-cover-next");
    if (coverNextBtn) {
      coverNextBtn.addEventListener("click", function () {
        window.Gazette.story.goTo(1);
      });
    }

    const storyNextBtn = document.getElementById("btn-story-next");
    if (storyNextBtn) {
      storyNextBtn.addEventListener("click", function () {
        window.Gazette.story.goTo(3);
      });
    }

    const galleryNextBtn = document.getElementById("btn-gallery-next");
    if (galleryNextBtn) {
      galleryNextBtn.addEventListener("click", function () {
        window.Gazette.story.goTo(4);
      });
    }

    const desktopPrevBtn = document.getElementById("desktop-prev-btn");
    if (desktopPrevBtn) {
      desktopPrevBtn.addEventListener("click", function () {
        window.Gazette.story.prev();
      });
    }

    const desktopNextBtn = document.getElementById("desktop-next-btn");
    if (desktopNextBtn) {
      desktopNextBtn.addEventListener("click", function () {
        window.Gazette.story.next();
      });
    }

    const replayBtn = document.getElementById("btn-replay-edition");
    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        window.Gazette.story.goTo(0);
      });
    }

    wireOpeningGate();
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
