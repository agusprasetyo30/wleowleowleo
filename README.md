# The Wedding Gazette — Web Wedding Invitation (MVP v2)

Mobile-first, framework-free digital wedding invitation styled as a classic vintage newspaper (*The Wedding Gazette*) with manual-first Story navigation, designed for **WhatsApp in-app browsers** and **GitHub Pages (`github.io`)**.

## 1. Quick Customization Checklist

1. **Edit Content (`./assets/js/wedding-config.js`)**
   - Update `couple`, `event`, `stats`, `timeline`, `gallery`, `gifts`, `admin.pin`, and `api.googleSheetsEndpoint`.
   - Keep all internal image/audio paths relative (`./assets/...`) so GitHub Pages subpath deployments work cleanly.
2. **Replace Media Placeholders**
   - `./assets/img/cover.webp` (`16:10`, `< 150 KB`)
   - `./assets/img/groom.webp` & `./assets/img/bride.webp` (`4:5`, `< 150 KB`)
   - `./assets/img/gallery-01.webp` … `gallery-06.webp` (`< 150 KB` each)
   - `./assets/img/og-image.jpg` (`1200×630px`, **JPG/PNG only**, `< 300 KB`)
   - `./assets/audio/bgm-vintage.mp3` (`< 2 MB`, 96–128 kbps) & `./assets/audio/sfx-paper.mp3` (`< 30 KB`). Until real audio files (`>= 1.5s`) are added, `audio.js` automatically runs a gentle Web Audio API vintage chord + paper-flip fallback with zero console errors.
3. **Update Static Open Graph Meta Tags (`./index.html`)**
   - WhatsApp's preview crawler does **not** execute JavaScript.
   - Replace `https://username.github.io/repo-name/` in `<meta property="og:url">` and `<meta property="og:image">` with your live GitHub Pages HTTPS URL.
   - Keep `?v=1` (bump to `?v=2` whenever replacing `og-image.jpg`) to bust WhatsApp's link preview cache.
4. **Generate Guest Links (`./admin.html`)**
   - Open `https://<user>.github.io/<repo>/admin.html`, enter the PIN from `wedding-config.js` (default: `2027`), enter guest names, choose **Formal** or **Santai**, and copy or open directly in WhatsApp.

---

## 2. Google Sheets Backend Contract (Apps Script `Code.gs`)

### Sheet Columns (`Sheet1`, Row 1 Header)
`timestamp` | `guest_name` | `attendance` | `guest_count` | `message` | `status`

To hide an inappropriate wish, change its `status` cell from `approved` to `hidden` directly in Google Sheets.

### Reference `Code.gs` (with Concurrency Lock & JSON Error Handling)

Deploy as **Web App**:
- **Execute as:** `Me`
- **Who has access:** `Anyone`
- Copy the `/exec` URL (never `/dev`) into `WEDDING_CONFIG.api.googleSheetsEndpoint`.

```javascript
function doGet() {
  try {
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
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    sheet.appendRow([
      new Date().toISOString(),
      String(data.guest_name || '').slice(0, 100),
      data.attendance === 'HADIR' ? 'HADIR' : 'DOA DARI JAUH',
      Math.max(1, Math.min(5, Number(data.guest_count) || 1)),
      String(data.message || '').slice(0, 500),
      'approved'
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
```

> **CORS Note:** The frontend (`./assets/js/rsvp.js`) sends POST requests using `Content-Type: text/plain;charset=utf-8` (never `application/json`) so the browser skips `OPTIONS` preflight checks and follows Apps Script's `302` redirect cleanly.

---

## 3. Production CSS Build (Tailwind Standalone CLI — No Node.js Required)

During UI/UX testing, `index.html` and `admin.html` use Tailwind Play CDN. Before final launch, compile a minified static stylesheet (~15–25 KB) to eliminate FOUC and runtime compilation overhead on mid-range phones:

```bash
# Download Tailwind Standalone CLI for your OS from https://github.com/tailwindlabs/tailwindcss/releases
./tailwindcss -i ./assets/css/input.css -o ./assets/css/output.css --minify
```

Then in `index.html` and `admin.html`, replace the Tailwind CDN `<script>` tags + `./assets/css/custom.css` link with:

```html
<link rel="stylesheet" href="./assets/css/output.css" />
```
