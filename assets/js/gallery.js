/**
 * The Wedding Gazette — Photo Essay 2-Column Grid & Lightbox Modal
 */
(function () {
  "use strict";

  window.Gazette = window.Gazette || {};

  const state = {
    items: [],
    currentIndex: 0,
    dialogEl: null,
    imgEl: null,
    captionEl: null,
    metaEl: null,
    touchStartX: 0,
    touchStartY: 0
  };

  function renderLightboxItem() {
    const item = state.items[state.currentIndex];
    if (!item || !state.imgEl) return;

    state.imgEl.src = item.src;
    state.imgEl.alt = item.alt || item.caption || "Foto galeri pernikahan";

    if (state.captionEl) {
      state.captionEl.textContent = item.caption || "";
    }
    if (state.metaEl) {
      const label = item.dateLabel ? item.dateLabel + " · " : "";
      state.metaEl.textContent =
        label + (state.currentIndex + 1) + " / " + state.items.length;
    }
  }

  function openLightbox(index) {
    if (!state.dialogEl || !state.items.length) return;
    state.currentIndex = Math.max(0, Math.min(state.items.length - 1, index));
    renderLightboxItem();

    if (window.Gazette.story) {
      window.Gazette.story.setLightboxOpen(true);
    }

    if (typeof state.dialogEl.showModal === "function") {
      if (!state.dialogEl.open) {
        state.dialogEl.showModal();
      }
    } else {
      state.dialogEl.setAttribute("open", "");
      state.dialogEl.classList.remove("hidden");
    }
  }

  function closeLightbox() {
    if (!state.dialogEl) return;

    if (typeof state.dialogEl.close === "function" && state.dialogEl.open) {
      state.dialogEl.close();
    } else {
      state.dialogEl.removeAttribute("open");
      state.dialogEl.classList.add("hidden");
    }

    if (window.Gazette.story) {
      window.Gazette.story.setLightboxOpen(false);
    }
  }

  function stepLightbox(delta) {
    if (!state.items.length) return;
    state.currentIndex =
      (state.currentIndex + delta + state.items.length) % state.items.length;
    renderLightboxItem();
  }

  function renderGrid(gridEl) {
    const createEl = window.Gazette.utils.createEl;
    gridEl.textContent = "";

    state.items.forEach(function (item, idx) {
      const figure = createEl(
        "figure",
        "group border border-ink bg-paperDark/60 p-1.5 cursor-pointer flex flex-col"
      );

      const trigger = createEl(
        "button",
        "block w-full text-left focus:outline-none focus:ring-2 focus:ring-crimson"
      );
      trigger.type = "button";
      trigger.setAttribute("aria-label", "Buka foto: " + (item.caption || item.alt));

      const imgWrap = createEl("div", "aspect-[4/5] w-full overflow-hidden bg-paperDark border border-ink/80");
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt || "Foto galeri";
      img.loading = "lazy";
      img.decoding = "async";
      img.className = "w-full h-full object-cover gazette-photo group-hover:scale-[1.02] transition-transform duration-300";

      imgWrap.appendChild(img);
      trigger.appendChild(imgWrap);

      const capWrap = createEl("figcaption", "pt-1.5 px-0.5");
      const tag = createEl(
        "span",
        "block font-mono text-[9px] uppercase tracking-wider text-crimson font-semibold",
        item.dateLabel || "ARSIP 0" + (idx + 1)
      );
      const cap = createEl(
        "span",
        "block font-editorial text-[11px] leading-snug text-ink mt-0.5 line-clamp-2",
        item.caption || ""
      );

      capWrap.appendChild(tag);
      capWrap.appendChild(cap);
      trigger.appendChild(capWrap);

      trigger.addEventListener("click", function () {
        openLightbox(idx);
      });

      figure.appendChild(trigger);
      gridEl.appendChild(figure);
    });
  }

  function init(items, refs) {
    state.items = Array.isArray(items) ? items : [];
    state.dialogEl = refs.dialogEl || null;
    state.imgEl = refs.imgEl || null;
    state.captionEl = refs.captionEl || null;
    state.metaEl = refs.metaEl || null;

    if (refs.gridEl) {
      renderGrid(refs.gridEl);
    }

    if (refs.closeBtn) {
      refs.closeBtn.addEventListener("click", closeLightbox);
    }
    if (refs.prevBtn) {
      refs.prevBtn.addEventListener("click", function () {
        stepLightbox(-1);
      });
    }
    if (refs.nextBtn) {
      refs.nextBtn.addEventListener("click", function () {
        stepLightbox(1);
      });
    }

    if (state.dialogEl) {
      state.dialogEl.addEventListener("cancel", function (event) {
        event.preventDefault();
        closeLightbox();
      });

      state.dialogEl.addEventListener("click", function (event) {
        if (event.target === state.dialogEl) {
          closeLightbox();
        }
      });

      state.dialogEl.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          stepLightbox(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          stepLightbox(1);
        } else if (event.key === "Escape") {
          event.preventDefault();
          closeLightbox();
        }
      });

      state.dialogEl.addEventListener(
        "touchstart",
        function (event) {
          if (!event.touches || event.touches.length !== 1) return;
          state.touchStartX = event.touches[0].clientX;
          state.touchStartY = event.touches[0].clientY;
        },
        { passive: true }
      );

      state.dialogEl.addEventListener(
        "touchend",
        function (event) {
          if (!event.changedTouches || !event.changedTouches.length) return;
          const dx = event.changedTouches[0].clientX - state.touchStartX;
          const dy = event.changedTouches[0].clientY - state.touchStartY;
          if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            stepLightbox(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );
    }
  }

  window.Gazette.gallery = {
    init: init,
    open: openLightbox,
    close: closeLightbox
  };
})();
