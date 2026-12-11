# MVP Specification (v2): The Wedding Gazette (Web Wedding Invitation)

This document is the finalized Product Requirements Document (PRD) and technical specification for a **mobile-first**, framework-free web wedding invitation themed **Vintage Gazette** with **Spotify Wrapped / Instagram Story** interactions (manual-first reading mode).

This specification is tailored for direct execution by an autonomous coding agent in **Google Antigravity** and deployment to **GitHub Pages (`github.io`)**.

*Note: All technical instructions, filenames, and code comments follow this English specification, while the end-user UI copy must be written in Bahasa Indonesia.*

---

## 1. Project Overview & Core Constraints

* **Concept:** Classic vintage newspaper (*The New York Times* / *The New Yorker* special wedding edition) adapted into a vertical, Story-style mobile layout.
* **Target Device:** **Mobile-first** (optimized primarily for WhatsApp in-app browsers on Android & iOS), centered inside a mobile frame on desktop (`max-w-[430px]`).
* **Strict Constraints:**
  1. **Zero Frameworks:** Pure Semantic HTML5, modular Vanilla JavaScript (ES6+), and Tailwind CSS. No React, Vue, or heavy bundlers required.
  2. **Manual-First Reading:** Slides must **never** auto-advance upon opening. Guests navigate at their own pace (an optional `▶ AUTO` toggle is provided).
  3. **GitHub Pages Compatible:** Hosted on a subpath (`https://username.github.io/repo-name/`). **Every internal asset path MUST be relative** (`./assets/...`, never `/assets/...`).
  4. **Search Engine Privacy:** Include `<meta name="robots" content="noindex, nofollow" />` in `<head>` so the public repository page is not indexed by search engines.
  5. **Centralized Content:** Zero hardcoded event details in HTML. All names, dates, venues, bank accounts, gallery items, and API URLs must live in `./assets/js/wedding-config.js`.

---

## 2. Tech Stack & Styling Strategy

* **Core:** HTML5, Vanilla JS (ES6 modules or clean IIFE), minimal custom CSS3.
* **Styling (Tailwind CSS):**
  * **UI/UX Testing Phase (`github.io`):** Allowed to use Tailwind Play CDN (`https://cdn.tailwindcss.com`) for rapid iteration.
  * **Production Readiness:** Structure the project with `./assets/css/input.css` and `tailwind.config.js` so it can be compiled into a single static `./assets/css/output.css` (~15–25 KB) via **Tailwind Standalone CLI** (no Node.js required) before final launch to eliminate FOUC and slow runtime compilation on mid-range phones.
* **Typography (Google Fonts):**
  * *Masthead:* `UnifrakturMaguntia`
  * *Headline:* `Playfair Display` (600, 700, 800, 900, italic)
  * *Body Editorial:* `Newsreader` (400, 500, 600, italic)
  * *Metadata / UI:* `IBM Plex Mono` (400, 500, 600)
* **Backend Persistence (RSVP & Guestbook):** **Google Sheets via Google Apps Script Web App** (already created and deployed by the user; endpoint URL configured in `wedding-config.js`).
* **Hosting:** GitHub Pages (`github.io`) with automatic HTTPS.

---

## 3. Directory Structure (GitHub Pages Safe)

```text
/
├── index.html                    # Main invitation page (OG Meta Tags + noindex)
├── admin.html                    # Separate internal WhatsApp Link Generator (PIN-gated)
├── tailwind.config.js            # Tailwind theme config (for Standalone CLI build)
└── assets/
    ├── css/
    │   ├── input.css             # Tailwind entry file
    │   └── custom.css            # Newsprint texture, B&W photo filters, transitions
    ├── js/
    │   ├── wedding-config.js     # SINGLE SOURCE OF TRUTH for all dummy/real data & API URL
    │   ├── main.js               # App bootstrap, DOM injection from config
    │   ├── story.js              # 7-slide manual-first engine (tap, swipe, keyboard, progress)
    │   ├── audio.js              # Background music, paper-flip SFX, & Page Visibility API
    │   ├── gallery.js            # Photo Essay 2-col grid & Lightbox modal
    │   ├── rsvp.js               # Google Sheets Apps Script integration + anti-spam
    │   └── utils.js              # ?to=Guest parser, Countdown, One-Tap Copy, Toast
    ├── img/                      # Local dummy placeholders (overwrite with real WebP later)
    │   ├── cover.webp            # 16:10 editorial cover (< 150 KB)
    │   ├── groom.webp            # 4:5 portrait (< 150 KB)
    │   ├── bride.webp            # 4:5 portrait (< 150 KB)
    │   ├── gallery-01.webp       # ...up to gallery-06.webp (or 09.webp, < 150 KB each)
    │   └── og-image.jpg          # WhatsApp preview (JPG/PNG only, 1200x630px, < 300 KB)
    └── audio/                    # Local dummy audio (overwrite with real files later)
        ├── bgm-vintage.mp3       # Instrumental background music (< 2 MB, 96-128kbps)
        └── sfx-paper.mp3         # Short paper-flip sound (< 30 KB) or Web Audio fallback
```

---

## 4. Data Architecture & Stress-Test Dummy Rules (`wedding-config.js`)

All content must be rendered dynamically from `./assets/js/wedding-config.js`. During the UI/UX testing phase, populate this file with **stress-test dummy data** (long realistic Indonesian names with academic titles and 3-line venue addresses) to ensure the newspaper typography never breaks when real data is swapped in.

```javascript
// Example structure for ./assets/js/wedding-config.js
window.WEDDING_CONFIG = {
  api: {
    // User will paste their deployed Google Apps Script Web App URL here
    googleSheetsEndpoint: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
    useLocalFallbackIfEmpty: true
  },
  meta: {
    siteUrl: "https://username.github.io/repo-name/",
    ogImage: "https://username.github.io/repo-name/assets/img/og-image.jpg?v=1",
    editionNumber: "NO. 01 / 2027",
    city: "Surabaya"
  },
  couple: {
    groomShort: "Arga",
    brideShort: "Nadira",
    groomFull: "Arga Pratama Wijaya, S.Kom., M.T.",
    groomParents: "Putra pertama dari Bpk. Hendra Wijaya Kusuma & Ibu Ratna Sari Dewi",
    brideFull: "Nadira Kusuma Putri, S.Ars.",
    brideParents: "Putri kedua dari Bpk. Ir. Budi Santoso & Ibu Dra. Dewi Lestari",
    quote: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup agar kamu merasa tenteram kepadanya.",
    quoteSource: "Q.S. AR-RUM: 21"
  },
  event: {
    weddingDateISO: "2027-02-20T08:00:00+07:00",
    displayDate: "SABTU, 20 FEBRUARI 2027",
    akadTime: "08.00 – 10.00 WIB",
    akadVenue: "Balai Adika, Hotel Majapahit Surabaya",
    resepsiTime: "11.00 – 14.00 WIB",
    resepsiVenue: "Garden Courtyard, Hotel Majapahit Surabaya",
    fullAddress: "Jl. Tunjungan No. 65, Genteng, Kec. Genteng, Kota Surabaya, Jawa Timur 60275",
    dresscode: "Earth Tone / Monokrom",
    mapsUrl: "https://maps.google.com/?q=Hotel+Majapahit+Surabaya",
    calendarUrl: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=..."
  },
  stats: [ /* 4 Wrapped-style metrics */ ],
  timeline: [ /* 3 concise milestones */ ],
  gallery: [ /* 6-9 local relative paths: ./assets/img/gallery-01.webp */ ],
  gifts: [ /* Bank accounts & physical address */ ],
  audio: {
    bgmPath: "./assets/audio/bgm-vintage.mp3",
    sfxPath: "./assets/audio/sfx-paper.mp3",
    bgmVolume: 0.22
  }
};
```

---

## 5. MVP Feature Specifications

### 5.1. Open Graph & Privacy Meta Tags
* Include `og:type`, `og:url`, `og:title`, `og:description`, `og:image` (absolute HTTPS URL with `?v=1` cache-buster, **JPG/PNG format only**—do not use WebP for OG images), and `<meta name="robots" content="noindex, nofollow" />`.

### 5.2. Guest Personalization (`?to=Guest+Name`)
* Parse `?to=` via `URLSearchParams`.
* Inject into the **Opening Gate**, **Cover (Slide 01)**, and pre-fill the **RSVP Name** input. Default fallback: `"Tamu Kehormatan"`.

### 5.3. Opening Gate (Single-Tap Audio Unlock)
* Full-screen vintage newspaper edition cover.
* **Primary CTA (`Buka Undangan →`):** Unlocks browser audio (`bgm.play()` + `AudioContext.resume()`), transitions immediately to Slide 01 without slow preloaders, and starts in **Manual Mode**.
* **Escape Hatch (`Lewati langsung ke Jadwal & Lokasi →`):** Unlocks audio and jumps directly to Slide 05 (Event Bulletin) for senior guests.

### 5.4. Story Navigation Engine (Manual-First)
* **Default:** Manual navigation only.
* **Controls:**
  * Tap left (< 28% width) = Prev; Tap right (> 72% width) = Next. Ignore taps on interactive elements (`button`, `a`, `input`, `textarea`, `select`, `form`, `figure`).
  * Horizontal touch swipe with X-axis dominance check (must not hijack vertical scrolling).
  * Desktop `ArrowLeft` / `ArrowRight` keyboard support.
  * **Sticky Bottom Index Bar:** 7 clearly labeled buttons (`01 Cover` to `07 Kado`).
  * **Optional `▶ AUTO` Toggle:** Top header button. Runs `7500ms` per slide when enabled, and **auto-pauses** on interactive slides (Schedule, RSVP, Gift) or when the Lightbox is open.

### 5.5. 7 Editorial Slides
1. **Slide 01 — Cover (*Front Page*):** Masthead, date bar, headline, B&W cover photo, personalized guest box, next CTA.
2. **Slide 02 — Couple Profile (*Berita Utama*):** Groom & Bride cards + editorial quote.
3. **Slide 03 — Relationship Recap (*Wrapped Edition*):** 2x2 stats grid + 3-milestone timeline.
4. **Slide 04 — Photo Gallery (*Photo Essay*):** 2-column clipping grid (6–9 local images, `loading="lazy"`). Tapping opens a **Lightbox Modal** with prev/next/close controls.
5. **Slide 05 — Event Bulletin (*Jadwal & Lokasi*):** Live countdown, Akad & Resepsi blocks, address, dresscode, **One-Tap Google Maps**, and **+ Google Calendar**.
6. **Slide 06 — RSVP & Guestbook (*Surat Pembaca*):** Form (Name, Guest Count, Attendance: `HADIR` / `DOA DARI JAUH`, Message) + live wishes feed from Google Sheets.
7. **Slide 07 — Digital Gift & Colophon (*Tanda Kasih*):** Bank accounts & gift address with **One-Tap Copy** (using custom Toast notifications, never `alert()`) + replay button.

### 5.6. Audio Engine & Page Visibility API
* Starts automatically when the guest taps the Opening Gate button.
* Sticky **Mute/Unmute** button in the top-right header controls both BGM and SFX.
* **Mandatory `visibilitychange` listener:** Automatically pauses BGM when the user switches tabs, exits WhatsApp, or locks their phone screen; resumes on return if unmuted.
* Graceful fallback: If local `.mp3` dummy files are missing during early testing, synthesize soft vintage ambient chords & paper-flip noise via Web Audio API so audio never throws console errors.

### 5.7. Separate Admin Tool (`admin.html`)
* Keep the **WhatsApp Link & Message Generator** in a separate `admin.html` file protected by a lightweight client-side PIN prompt (so guests don't accidentally see it in the main invitation).
* Features: Guest name input, tone selector (**Formal** vs **Santai**), live message preview with encoded `?to=` URL, **Copy Message**, and **Open in WhatsApp (`wa.me/?text=...`)**.

---

## 6. Google Sheets Backend Contract (Apps Script)

To prevent CORS preflight (`OPTIONS`) errors in Vanilla JS and duplicate rows during Apps Script cold starts:

### 6.1. Sheet Columns (`Sheet1`)
`timestamp` | `guest_name` | `attendance` | `guest_count` | `message` | `status`

* `status` defaults to `"approved"`. To moderate/hide an inappropriate wish, the user simply changes the cell value to `"hidden"` in Google Sheets.

### 6.2. Frontend Fetch Rules (`rsvp.js`)
* **GET (Load Wishes):** `fetch(endpoint)` -> returns JSON array of rows where `status === "approved"`, sorted newest first.
* **POST (Submit RSVP):**
  * **CRITICAL CORS RULE:** Send JSON stringified body with header `Content-Type: text/plain;charset=utf-8` (NOT `application/json`) to avoid CORS preflight failure.
  * **Anti-Double-Submit:** Immediately disable the submit button and show a `"Mengirim..."` loading state until the response settles.
  * **Anti-Spam:** Include a hidden honeypot input (`company_url`) and a 15-second client-side cooldown.

### 6.3. Reference Apps Script (`Code.gs`)
Include this reference in the repo's `README.md` so the user can verify their deployed Web App (`Execute as: Me`, `Who has access: Anyone`):

```javascript
function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const rows = sheet.getDataRange().getValues();
  const wishes = [];
  for (let i = rows.length - 1; i >= 1; i--) {
    if (rows[i][5] === 'approved') {
      wishes.push({
        timestamp: rows[i][0],
        guest_name: rows[i][1],
        attendance: rows[i][2],
        guest_count: rows[i][3],
        message: rows[i][4]
      });
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true, data: wishes }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.appendRow([
    new Date().toISOString(),
    String(data.guest_name || '').slice(0, 100),
    data.attendance === 'HADIR' ? 'HADIR' : 'DOA DARI JAUH',
    Number(data.guest_count) || 1,
    String(data.message || '').slice(0, 500),
    'approved'
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## 7. Design System & Viewport Guidelines

* **Palette:** `paper` (`#F4EFE6`), `paperDark` (`#E9E1D2`), `ink` (`#151412`), `inkMuted` (`#4E4A42`), `crimson` (`#8B2626`), `desk` (`#1B1A18`).
* **Photo Filter:** `grayscale(100%) contrast(1.12) sepia(12%)`.
* **Mobile Height:** Use `100dvh` with `100vh` fallback so the Sticky Bottom Index Bar is never clipped by mobile browser toolbars.

---

## 8. Starter Prompt for Google Antigravity

Copy and paste this prompt into Google Antigravity after placing `mvp-spec-wedding-gazette.md` in your workspace:

> *"Read `mvp-spec-wedding-gazette.md` carefully. Create an implementation plan (`/plan`) to scaffold and build this framework-free wedding invitation using semantic HTML5, modular Vanilla JS, and Tailwind CSS, ready for GitHub Pages (`github.io`). Ensure all internal paths are relative (`./assets/...`), all content is centralized in `./assets/js/wedding-config.js` with realistic long Indonesian stress-test dummy data, RSVP uses Google Sheets Apps Script via `text/plain` POST with loading states and anti-spam, reading mode defaults to manual, and `admin.html` is separated for the WhatsApp Link Generator."*