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
      config.stats.forEach(function (stat) {
        const box = createEl("div", "border border-ink bg-paperDark/55 p-3 flex flex-col justify-between");
        const val = createEl("p", "font-headline font-black text-[28px] leading-none text-ink tabular-nums", stat.value);
        const label = createEl("p", "font-mono text-[10px] uppercase tracking-wider text-crimson font-semibold mt-1.5", stat.label);
        const note = createEl("p", "font-editorial text-[12px] leading-snug text-inkMuted mt-1", stat.note);

        box.appendChild(val);
        box.appendChild(label);
        box.appendChild(note);
        statsGrid.appendChild(box);
      });
    }

    const timelineList = document.getElementById("timeline-list");
    if (timelineList && Array.isArray(config.timeline)) {
      timelineList.textContent = "";
      config.timeline.forEach(function (item) {
        const li = createEl("li", "relative");
        const dot = createEl(
          "span",
          "absolute -left-[21px] top-1 w-2.5 h-2.5 bg-crimson border border-ink"
        );
        const year = createEl(
          "span",
          "inline-block font-mono text-[10px] font-semibold uppercase tracking-widest bg-ink text-paper px-1.5 py-0.5",
          item.year
        );
        const title = createEl(
          "h4",
          "font-headline font-bold text-[15px] leading-snug text-ink mt-1",
          item.title
        );
        const desc = createEl(
          "p",
          "font-editorial text-[13px] leading-relaxed text-inkMuted mt-0.5",
          item.description
        );

        li.appendChild(dot);
        li.appendChild(year);
        li.appendChild(title);
        li.appendChild(desc);
        timelineList.appendChild(li);
      });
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
        const card = createEl("div", "border border-ink bg-paperDark/55 p-3");
        const topRow = createEl("div", "flex items-start justify-between gap-2");

        const info = createEl("div", "min-w-0");
        info.appendChild(
          createEl("p", "font-mono text-[10px] uppercase tracking-wider text-crimson font-semibold", acc.bank)
        );
        info.appendChild(
          createEl("p", "font-mono font-semibold text-base tracking-wide text-ink mt-1 tabular-nums", acc.accountNumber)
        );
        info.appendChild(
          createEl("p", "font-editorial text-[13px] text-ink mt-0.5", "a.n. " + acc.accountHolder)
        );
        if (acc.note) {
          info.appendChild(
            createEl("p", "font-mono text-[9.5px] text-inkMuted mt-0.5", acc.note)
          );
        }

        const copyBtn = createEl(
          "button",
          "shrink-0 border border-ink bg-paper px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider font-semibold text-ink hover:bg-ink hover:text-paper transition-colors",
          "Salin"
        );
        copyBtn.type = "button";
        copyBtn.addEventListener("click", function () {
          copyText(acc.accountNumber, "Nomor rekening " + acc.bank + " disalin");
        });

        topRow.appendChild(info);
        topRow.appendChild(copyBtn);
        card.appendChild(topRow);
        accountsEl.appendChild(card);
      });
    }

    const addrCard = document.getElementById("gift-address-card");
    if (addrCard && gifts.physicalAddress) {
      const p = gifts.physicalAddress;
      addrCard.textContent = "";

      const header = createEl("div", "flex items-center justify-between gap-2");
      header.appendChild(
        createEl("h3", "font-mono text-[10px] uppercase tracking-wider text-crimson font-semibold", p.title || "Kirim Kado Fisik")
      );

      const copyAddrBtn = createEl(
        "button",
        "border border-ink bg-paper px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider font-semibold text-ink hover:bg-ink hover:text-paper transition-colors",
        "Salin Alamat"
      );
      copyAddrBtn.type = "button";
      copyAddrBtn.addEventListener("click", function () {
        const fullCopy = p.recipient + " (" + p.phone + ") - " + p.address;
        copyText(fullCopy, "Alamat pengiriman kado disalin");
      });

      header.appendChild(copyAddrBtn);
      addrCard.appendChild(header);

      addrCard.appendChild(
        createEl("p", "font-headline font-bold text-sm text-ink mt-1.5", p.recipient)
      );
      if (p.phone) {
        addrCard.appendChild(
          createEl("p", "font-mono text-[10.5px] text-inkMuted mt-0.5", p.phone)
        );
      }
      addrCard.appendChild(
        createEl("p", "font-editorial text-[13px] leading-snug text-ink mt-1 break-words", p.address)
      );
    }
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
        }, 290);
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

    // Initialize Audio Engine
    window.Gazette.audio.init(config.audio, {
      muteBtn: document.getElementById("btn-audio-toggle"),
      muteLabelEl: document.getElementById("audio-toggle-label")
    });

    // Initialize Manual-First Story Engine
    window.Gazette.story.init({
      frameEl: document.getElementById("gazette-frame"),
      slides: document.querySelectorAll(".gazette-slide"),
      progressSegments: document.querySelectorAll(".story-progress-segment"),
      indexButtons: document.querySelectorAll(".index-btn"),
      autoToggleBtn: document.getElementById("btn-auto-toggle"),
      autoToggleLabel: document.getElementById("auto-toggle-label")
    });

    // Initialize Photo Essay Gallery & Lightbox
    window.Gazette.gallery.init(config.gallery, {
      gridEl: document.getElementById("gallery-grid"),
      dialogEl: document.getElementById("gazette-lightbox"),
      imgEl: document.getElementById("lightbox-img"),
      captionEl: document.getElementById("lightbox-caption"),
      metaEl: document.getElementById("lightbox-meta"),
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
      refreshBtn: document.getElementById("btn-refresh-wishes")
    });

    // Slide-specific shortcuts
    const coverNextBtn = document.getElementById("btn-cover-next");
    if (coverNextBtn) {
      coverNextBtn.addEventListener("click", function () {
        window.Gazette.story.goTo(1);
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
