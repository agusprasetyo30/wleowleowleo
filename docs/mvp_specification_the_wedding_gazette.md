# MVP Specification: The Wedding Gazette (Web Wedding Invitation)

This document is the Product Requirements Document (PRD) and technical specification for a **mobile-first** web wedding invitation themed **Vintage Gazette** with **Spotify Wrapped / Instagram Story** interactions (manual-first reading mode).

This specification is structured to be executed directly by an autonomous coding agent in **Google Antigravity**.

*Note: All technical instructions and code comments should follow this English specification, while the end-user UI copy remains in Bahasa Indonesia (as specified in the UI labels below).*

## 1. Project Overview & Core Principles

* **Concept:** Classic vintage newspaper (*The New York Times* / *The New Yorker* special wedding edition) adapted into a vertical, Story-style mobile layout.
* **Target Device:** **Mobile-first** (optimized primarily for WhatsApp in-app browsers on Android & iOS), with a centered mobile frame on desktop (`max-w-[430px]`).
* **Execution Principles:**
  1. **Manual-First:** Slides must **not** auto-advance upon opening; guests read at their own pace (an optional `AUTO` toggle is provided).
  2. **Fast & Lightweight:** No slow preloaders, no heavy 3D/parallax animations, and all image assets must be compressed (WebP).
  3. **Senior-Friendly UX:** Includes an *Escape Hatch* on the opening gate and a clear *Sticky Bottom Index Bar* on every slide.

## 2. Tech Stack & Dependencies

* **Core:** Semantic HTML5, Vanilla JavaScript (ES6+, modular, no heavy frameworks), minimal custom CSS3.
* **Styling:** Tailwind CSS (recommended to use Tailwind CLI / PostCSS for production builds to minimize CSS bundle size, or CDN for rapid prototyping).
* **Typography (Google Fonts):**
  * *Masthead:* `UnifrakturMaguntia`
  * *Headline:* `Playfair Display` (600, 700, 800, 900, italic)
  * *Body Editorial:* `Newsreader` (400, 500, 600, italic)
  * *Metadata / UI:* `IBM Plex Mono` (400, 500, 600)
* **Audio Engine:** Web Audio API (for synthesized paper-flip SFX) + HTML5 `<audio>` (for compressed `.mp3`/`.ogg` background music) or full Web Audio API synthesis.
* **RSVP & Guestbook Storage (Production):** Supabase (PostgreSQL + REST API) or Firebase Firestore *(use `localStorage` as a fallback during local development)*.
* **Hosting / Deployment:** Vercel / Netlify / Cloudflare Pages (static hosting, free tier, automatic HTTPS).

## 3. Recommended Directory Structure

```text
/
├── index.html              # Main invitation page (including OG Meta Tags)
├── admin.html              # (Optional) Internal WA Link Generator & RSVP Moderation page
├── src/
│   ├── css/
│   │   ├── input.css       # Tailwind CSS entry point
│   │   └── custom.css      # Newsprint texture, B&W photo filters, reveal animations
│   └── js/
│       ├── main.js         # App initialization & state management
│       ├── story.js        # Slide navigation engine (tap, swipe, keyboard, progress bar)
│       ├── audio.js        # Background music, paper SFX, & Page Visibility API
│       ├── gallery.js      # Photo Essay grid renderer & Lightbox modal
│       ├── rsvp.js         # RSVP form, anti-spam (honeypot + rate limit), DB integration
│       └── utils.js        # ?to=Guest parser, Countdown, One-Tap Copy, Toast, WA Generator
└── public/
    ├── assets/
    │   ├── images/         # All photos in .webp format (< 150 KB/file, max width 1080px)
    │   ├── og-cover.jpg    # WhatsApp link preview image (1200x630px, < 300 KB)
    │   └── music.mp3       # Vintage background music (< 1.5 MB, 96-128kbps bitrate)
    └── favicon.ico
```

## 4. MVP Feature Specifications (Tier 1)

### 4.1. Open Graph (OG) Meta Tags (WhatsApp Preview)
* Must include `og:title`, `og:description`, `og:image` (`1.91:1` aspect ratio, `1200x630px`, `< 300 KB`), `og:type`, and `theme-color` (`#F4EFE6`) inside `<head>`.

### 4.2. Guest Name Personalization (`?to=Guest+Name`)
* Parse the `?to=...` URL query parameter using `URLSearchParams`.
* Automatically inject the guest name into the **Opening Gate**, **Cover (Slide 01)**, and pre-fill the Name input field in the **RSVP Form**.
* Fallback value if missing: `"Tamu Kehormatan"`.

### 4.3. Opening Gate (Audio Trigger)
* Full-screen overlay styled as a special edition newspaper cover.
* Displays the personalized guest name and two call-to-action buttons:
  1. **Primary CTA (`Buka Undangan →`):** Acts as the required browser *user gesture* to unlock audio, starts background music + paper-flip SFX, and transitions immediately to Slide 01 without preloader delays.
  2. **Escape Hatch (`Lewati langsung ke Jadwal & Lokasi →`):** Unlocks audio and jumps directly to Slide 05 (Event Bulletin) for senior guests.

### 4.4. Story Navigation Engine (Manual-First)
* **Default Mode:** Manual (slides do not auto-advance).
* **Navigation Controls:**
  * **Tap Zones:** Left (< 28% viewport width) = Previous slide; Right (> 72% viewport width) = Next slide. Ignore taps on interactive elements (`button`, `a`, `input`, `textarea`, `select`, `form`, `figure`).
  * **Horizontal Swipe:** Touch swipe for mobile with X-axis dominance detection so it does not conflict with vertical scrolling.
  * **Keyboard:** `ArrowLeft` and `ArrowRight` support for desktop users.
  * **Sticky Bottom Index Bar:** 7 clearly labeled quick-jump buttons (`01 Cover` through `07 Kado`).
  * **Optional `▶ AUTO` Toggle:** Located in the top header. When manually enabled by the guest, the progress bar runs for `7500ms` per slide and **automatically pauses** on interactive slides (Schedule, RSVP, Gift) or whenever the Photo Lightbox is open.

### 4.5. 7 Editorial Slides Structure
1. **Slide 01 — Cover (*Front Page*):** Newspaper masthead, date & location bar, main headline, 1 B&W editorial photo, personalized guest box, and next-page CTA.
2. **Slide 02 — Couple Profile (*Berita Utama*):** Brief introduction, Groom & Bride profiles (photo, full name, parents' names, hometown), and editorial quote/verse.
3. **Slide 03 — Relationship Recap (*Wrapped Edition*):** 2x2 newspaper-style infographic stats grid + 3-milestone timeline.
4. **Slide 04 — Photo Gallery (*Photo Essay*):** 2-column clipping grid with a maximum of **6–9 photos** using `loading="lazy"`. Tapping any photo opens a **Lightbox Modal** (prev/next controls, caption, close button).
5. **Slide 05 — Event Bulletin (*Jadwal & Lokasi*):** Live countdown (Days, Hours, Minutes, Seconds), Akad & Reception schedule blocks, dresscode & venue address, plus **One-Tap Google Maps** and **+ Google Calendar** buttons.
6. **Slide 06 — RSVP & Guestbook (*Surat Pembaca*):** Confirmation form (Name, Guest Count, Attendance Status: `HADIR` / `DOA DARI JAUH`, Message) + live list of recent wishes. Protected by a hidden **honeypot field** and client-side **rate limiting** (15-second cooldown between submissions).
7. **Slide 07 — Digital Gift & Colophon (*Tanda Kasih*):** Bank account details & physical gift address with **One-Tap Copy** buttons (using custom *Toast Notifications*, no native `alert()`), replay button, and quick access to the internal WA Generator.

### 4.6. Audio Engine & Global Controls
* **Auto-ON upon Opening Gate click:** Background music plays at a low ambient volume (`0.20–0.25`) and subtle paper-flip SFX (`~85ms`) triggers on slide transitions.
* **Sticky Global Mute/Unmute Button:** Always accessible in the top-right header to toggle both music and SFX in one tap.
* **Page Visibility API (Mandatory):** Attach `document.addEventListener('visibilitychange', ...)` to automatically pause music when the user switches tabs, exits WhatsApp, or locks their phone screen, and resume when returning (if not muted).

### 4.7. Internal Tool: WhatsApp Link & Message Generator
* Accessible via modal or separate route (`admin.html`) to streamline sending invitations:
  * Guest name input.
  * Tone selector: **Formal** (family/elders/colleagues) and **Casual/Santai** (friends).
  * Auto-generates personalized URL (`?to=EncodedName`) and message preview.
  * **Copy Message** and **Open in WhatsApp (`wa.me/?text=...`)** buttons.

## 5. Design System & Asset Performance Guidelines

* **Color Palette:**
  * Primary Paper (`paper`): `#F4EFE6`
  * Secondary Paper (`paperDark`): `#E9E1D2`
  * Primary Ink (`ink`): `#151412`
  * Muted Ink (`inkMuted`): `#4E4A42`
  * Editorial Accent (`crimson`): `#8B2626`
  * Desktop Background (`desk`): `#1B1A18`
* **Image Optimization Rules:**
  * Mandatory **WebP** format.
  * Max width `1080px`, target file size **< 150 KB per image**.
  * Apply consistent editorial CSS filter (`grayscale(100%) contrast(1.12) sepia(12%)`) to match the vintage newsprint aesthetic.
* **Mobile Viewport:** Use `height: 100dvh` (with `100vh` fallback) so the bottom navigation bar is never clipped by Safari iOS or Chrome Android address bars.

## 6. Database Schema (RSVP & Guestbook)

For **Supabase** (table `rsvp_wishes`):

| Column | Data Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Default `gen_random_uuid()` |
| `guest_name` | `text` | Sender name (required, max 100 chars) |
| `attendance` | `text` | `'HADIR'` or `'DOA DARI JAUH'` |
| `guest_count` | `int2` | Number of guests (`1`–`5`) |
| `message` | `text` | Wishes & blessings (required, max 500 chars) |
| `is_visible` | `boolean` | Default `true` (for lightweight moderation) |
| `created_at` | `timestamptz` | Default `now()` |

*Security Note:* Enable Row Level Security (RLS) with a public `INSERT` policy and a `SELECT` policy restricted to rows where `is_visible = true`.

## 7. Pre-Launch QA Checklist (Test on Real Mobile Devices)

* [ ] Send link to your own WhatsApp: verify OG Image thumbnail, title, and description render properly.
* [ ] Open directly inside the **WhatsApp in-app browser** on both **Android** and **iOS**.
* [ ] Tap `Buka Undangan`: confirm background music and paper SFX play smoothly without errors on iOS Safari.
* [ ] Lock phone screen / switch apps while music is playing: confirm audio **pauses automatically**.
* [ ] Test vertical scrolling on RSVP/Schedule slides: ensure it does not accidentally trigger horizontal slide swipes.
* [ ] Test **One-Tap Copy** for bank accounts, **Google Maps**, and **+ Google Calendar** links.
* [ ] Test URL parameter `?to=Bpk.+Hendra+%26+Keluarga`: verify proper decoding across Opening Gate, Cover, and RSVP Form.

## 8. Starter Prompt for Google Antigravity

Copy and paste the following prompt into Google Antigravity after adding this specification file to your workspace:

> *"Read `mvp-spec-wedding-gazette.md` thoroughly. Create an implementation plan (`/plan`) to build this project using semantic HTML5, modular Vanilla JS (ES6+), and Tailwind CSS. Start by scaffolding the directory structure, configuring Tailwind CSS, and implementing the 7-slide manual-first story engine, Opening Gate audio trigger with Page Visibility API, Photo Essay Lightbox gallery, RSVP form with anti-spam protection, and the WhatsApp Link Generator."*