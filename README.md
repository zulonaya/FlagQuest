<p align="center">
  <img src="assets/logo/app-icon.svg" alt="FlagQuest app icon: a Q with a flag flying inside it" width="110" />
</p>

<h1 align="center">FlagQuest</h1>

<p align="center">
  A kid-friendly game for learning the flags of all <strong>195 countries</strong>, in 6 languages.
</p>

<p align="center">
  <a href="https://zulonaya.github.io/FlagQuest/"><strong>▶ Play FlagQuest</strong></a>
</p>

![FlagQuest home page with the featured flag and the Flag Passport](docs/images/home.webp)

Explore flags on a world map, take 10-question quizzes, and collect a passport stamp for every country you get right. There are no accounts, timers, leaderboards, or ads, and progress stays in the player's own browser.

It is a static site built with plain HTML, CSS, and JavaScript modules: **no build step, no backend, and nothing to install**.

**Contents:** [Screenshots](#screenshots) · [Setup](#setup) · [Features](#features) · [Project structure](#project-structure) · [Data](#dataset-breakdown) · [Translations](#localization-datalocalesjson) · [Deployment](#deployment) · [Contributing](CONTRIBUTING.md)

## Screenshots

| Choose where to explore | The flag stays hidden until you answer |
| --- | --- |
| ![Region picker with stamps collected in each region](docs/images/region-picker.webp) | ![Quiz question with a mystery card in place of the flag](docs/images/quiz-mystery.webp) |
| **Earn a stamp for each new country** | **Celebrate a score of 8 or more** |
| ![Correct answer with a new passport stamp and the country on the map](docs/images/quiz-answer.webp) | ![Results screen with confetti and the cheering globe mascot](docs/images/results.webp) |

![Flag Dictionary with region and stamp filters, world map, and stamped countries](docs/images/dictionary.webp)

| Made for phones | Right-to-left Arabic |
| --- | --- |
| <img src="docs/images/mobile-home.webp" alt="Home page on a phone" width="300" /> | <img src="docs/images/mobile-arabic.webp" alt="Malaysia details on a phone, in Arabic" width="300" /> |

## Setup

You need [Git](https://git-scm.com/downloads), Python 3, and an internet connection (flags, the map, and fonts load from CDNs).

1. **Get the code**

   ```bash
   git clone https://github.com/zulonaya/FlagQuest.git
   cd FlagQuest
   ```

2. **Start the local server**

   ```bash
   python3 tools/serve.py
   ```

3. **Open <http://localhost:8081>** in your browser. Refresh the page after editing a file. Press `Ctrl+C` in the terminal to stop.

To use another port, add it to the end: `python3 tools/serve.py 9000`.

<details>
<summary>Prefer Node.js or VS Code?</summary>

- **Node.js:** run `npx serve -l 8081 .`
- **VS Code:** install the Live Server extension, open the folder, and click **Go Live**.

</details>

**Troubleshooting**

- **Blank page or missing countries:** opening `index.html` directly will not work, because browsers block modules and data files on `file://`. Use a local server.
- **Page only half loads:** use `tools/serve.py` rather than `python3 -m http.server`, which can drop files when many load at once.
- **No sound:** browsers allow sound only after the first tap. Also check the speaker button in the top bar.

## Features

- **Home View**
  - **Featured Flag Spotlight**: Random country card with SVG flag, localized region/capital metadata, and an auto-zoomed D3 mini-map (with shuffle and detail modal).
  - **Fun Flag Facts**: 3 shuffled trivia cards linked to detailed country modals.
  - **Explore by Region**: Quick navigation tiles for Asia, Europe, Africa, Americas, and Oceania.
- **Interactive Flag Dictionary**
  - Instant search by country name or capital (in the active language).
  - Region filter chips (`All`, `Asia`, `Europe`, `Africa`, `Americas`, `Oceania`).
  - Interactive D3 Natural Earth vector world map that smoothly zooms into the selected country with a pulsing orange pin (including coordinate-based fallback zoom for small island nations not present in the 110m TopoJSON dataset).
  - Country detail modal showing region, capital, stripe count, key symbol, localized trivia, and mini-map.
- **Focused Quiz Mode**
  - Full-screen distraction-free overlay with progress bar, question counter, and live score.
  - **10-question rounds** randomly sampled from **792 generated questions** across 6 types:
    - `identify` (195) — Identify the country from its flag
    - `region` (195) — Identify the region from the flag
    - `capital` (195) — Identify the capital from the flag
    - `identify_by_clue` (195) — Reverse guess from region & capital (flag hidden until answered)
    - `symbol` (8) — Identify the flag's key symbol (flag hidden until answered)
    - `stripes` (4) — Count the stripes on the flag (flag hidden until answered)
  - **Smart Flag Conditioning (`showFlagUpfront`)**: Attribute and clue-based questions display a mystery card (`?`) before answering so the flag never spoils the answer, then reveal the flag and zoomed map inside the explanation panel.
  - Summary screen with tiered feedback messages (`>= 80%`, `>= 50%`, `< 50%`).
  - **Region picker**: play All World, Asia, Europe, Africa, Americas, or Oceania. Each round uses 10 different countries, and region quizzes leave out "which region?" questions.
- **Flag Passport**
  - Every country answered correctly earns a stamp, saved in `localStorage` under `flagquest_passport`.
  - Progress on Home, in the Dictionary, and per region; stamped cards; `Collected` / `Not Collected` filters.
- **Sound, Speech & Celebrations**
  - Sound effects and looping music with one mute button (saved under `flagquest_muted`). Sound starts after the first tap, as browsers require.
  - Read-aloud buttons speak the country and capital in the active language, using the voices on the player's device.
  - Lottie confetti, sparkles, and passport stamps, plus a globe mascot on the results screen. Animations are skipped when the device asks for reduced motion.
- **Multilingual & RTL Support**
  - 6 supported languages: English (`en`), Bahasa Melayu (`bm`), Chinese (`zh`), Spanish (`es`), French (`fr`), and Arabic (`ar`).
  - Automatic `lang` and `dir="rtl"` switching on `<html>` for Arabic, backed by CSS logical properties (`text-align: start`, `inset-inline-end`).

## Project Structure

```text
FlagQuest/
├── index.html          # App shell, views, modal, quiz overlay, CDN imports
├── build-data.mjs      # Standalone Node.js data generator script
├── css/
│   └── styles.css      # Design tokens, responsive grid, modal, quiz, RTL & map pin animations
├── js/
│   ├── app.js          # App state, i18n, navigation, home, dictionary, and modal logic
│   ├── quiz.js         # QuizEngine class (region rounds, smart flag reveal, scoring, summary)
│   ├── map.js          # D3 + TopoJSON world map renderer with auto-zoom and island fallback
│   ├── passport.js     # Flag Passport collection and progress
│   ├── audio.js        # Sound effects, music, mute, and autoplay unlocking
│   ├── speech.js       # Read aloud (SpeechSynthesis)
│   ├── animations.js   # Lottie confetti, sparkle, and stamp toast
│   ├── layers.js       # Modal/quiz focus handling, Escape key, scroll lock
│   └── storage.js      # Safe localStorage access
├── assets/
│   ├── audio/
│   │   ├── sfx/        # tap, correct, wrong, flag_reveal, passport_stamp, fanfare, complete_soft (.mp3)
│   │   └── music/      # bgm_explore.mp3, bgm_quiz.mp3
│   ├── images/         # passport_stamp_badge.svg, mascot_happy.svg, mascot_encourage.svg
│   ├── logo/           # logo.svg, logo-reversed.svg, mark.svg, app-icon.svg
│   └── lottie/         # confetti.json, correct_burst.json, stamp_unlock.json
├── tools/
│   ├── serve.py         # Local test server
│   └── build-lottie.mjs # Regenerates the Lottie files (colors, piece count, timing)
├── docs/images/        # README screenshots
├── data/
│   ├── countries.json  # 195 sovereign countries (ISO codes, coordinates, localized info)
│   ├── questions.json  # 792 localized quiz questions generated by build-data.mjs
│   └── locales.json    # UI copy translations for all 6 languages
├── .gitignore          # Git ignore rules
├── .nojekyll           # Tells GitHub Pages to serve the files as they are
├── CONTRIBUTING.md     # Git workflow, commit conventions, and contribution guide
└── README.md           # Project documentation
```

## External CDN Dependencies

FlagQuest loads the following assets from CDNs at runtime (internet connection required):

| Library | Purpose |
| --- | --- |
| [Quicksand (Google Fonts)](https://fonts.google.com/specimen/Quicksand) | Rounded, friendly UI typography |
| [flag-icons v7.2.3](https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/css/flag-icons.min.css) | Official SVG flags via CSS classes (`fi fi-<code>`) |
| [D3.js v7](https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js) | Vector map projection, rendering, and zoom transitions |
| [topojson-client v3](https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js) | Converts TopoJSON world boundaries to GeoJSON |
| [lottie-web v5](https://cdn.jsdelivr.net/npm/lottie-web@5/build/player/lottie.min.js) | Plays the celebration animations |
| [world-atlas v2 (`countries-110m.json`)](https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json) | Country polygon geometries fetched on demand by `js/map.js` |

## Dataset Breakdown

Current generated dataset (`data/countries.json` & `data/questions.json`):

| Region | Countries |
| --- | ---: |
| Africa | 54 |
| Asia | 47 |
| Europe | 45 |
| Americas | 35 |
| Oceania | 14 |
| **Total** | **195** |

Curated enrichments (custom stripe counts, symbols, and trivia) currently exist in `build-data.mjs` for 8 countries: `au`, `jp`, `my`, `mm`, `tl`, `tv`, `us`, `zw`.

### Rebuilding & Enriching Data

Requires **Node.js 18+** (uses built-in `fetch`, `node:fs`, and `node:path`) and internet access to fetch [`mledoze/countries`](https://github.com/mledoze/countries).

```bash
node build-data.mjs
```

To enrich more countries with custom trivia, symbols, or stripe counts:

1. Open `build-data.mjs` and add an entry under the `ENRICHMENT` object keyed by lowercase ISO 3166-1 alpha-2 code (e.g., `fr`, `br`, `za`).
2. Provide `stripes` (number; `0` if not applicable for stripe-count questions), `symbol`, and `trivia` across all 6 language keys (`en`, `bm`, `zh`, `es`, `fr`, `ar`).
3. Run `node build-data.mjs` to regenerate `data/countries.json` and `data/questions.json`.

> **Note:** `build-data.mjs` uses `Math.random()` when selecting distractor options for generated questions, so re-running it will produce a diff in `data/questions.json` even without content changes.

## Localization (`data/locales.json`)

To add a new language:

1. Add a new language object (e.g., `"ja"`) to `data/locales.json` matching every key in `"en"`.
2. Add an `<option value="ja">JA</option>` entry to `#lang-select` in `index.html`.
3. Add localized `name`, `capital`, `symbol`, `trivia`, and quiz `prompt`/`options` in `build-data.mjs`, then run `node build-data.mjs`.
4. If the language is right-to-left, update the `dir` check in `applyLanguage()` in `js/app.js`.

## Git Quick Reference

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the complete Git workflow, commit message conventions, branching rules, and contribution checklist.

```bash
# Check status and recent history
git status
git log --oneline -n 10

# Create a feature branch
git checkout -b feat/your-feature

# Stage and commit using Conventional Commits
git add <files>
git commit -m "feat(data): add enrichment for France and Brazil"

# Sync and push
git push -u origin feat/your-feature
```

## Deployment

The live site at <https://zulonaya.github.io/FlagQuest/> is served by GitHub Pages from the root of the `main` branch. Every push to `main` updates it, usually within a minute or two.

To host your own copy, fork the repository and choose **Settings → Pages → Deploy from a branch → `main` / `(root)`**. Any static host also works, with no build command and `.` as the output folder.

## Known Limitations & Potential Improvements

- Requires internet access for CDN libraries, flag SVGs, and `world-atlas` map geometry.
- Capital names in `data/countries.json` currently default to the English value across all 6 languages (`mledoze/countries` does not supply localized capital names).
- `build-data.mjs` generates distractor choices non-deterministically via `Math.random()`.
- Country map clicks in the Dictionary view zoom the map and immediately open the detail modal. Escape closes modals, but not a quiz in progress.
- BM country names in `data/countries.json` currently use the English names.
- Read aloud depends on the voices installed on the player's device; quality varies by language.
