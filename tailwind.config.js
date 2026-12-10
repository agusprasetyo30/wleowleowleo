/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./admin.html",
    "./assets/js/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F4EFE6",
        paperDark: "#E9E1D2",
        ink: "#151412",
        inkMuted: "#4E4A42",
        crimson: "#8B2626",
        desk: "#1B1A18"
      },
      fontFamily: {
        masthead: ['"UnifrakturMaguntia"', "serif"],
        headline: ['"Playfair Display"', "Georgia", "serif"],
        editorial: ['"Newsreader"', "Georgia", "serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"]
      }
    }
  },
  plugins: []
};
