# Shift Calendar

A zero-dependency web app for planning work shifts and calculating pay — with **multiple profiles**, **8 colour themes**, **4 interface styles** and **three languages** (🇺🇦 Українська · 🇬🇧 English · 🇵🇱 Polski).

Open `index.html` in a browser — no build step, no server. Data stays in your browser (`localStorage`).

## Features

- **Shift calendar** (MyShiftPlanner-style): pick a shift "brush" at the bottom and tap days; ✎ mode edits one day (shift, extra hours, manual holiday).
- **Flexible pay rules** per category: base shifts, overtime, night hours (22:00–06:00 by default), Saturday, Sunday, holidays, vacation, sick leave, plus custom allowances (laundry, transport …). Each rule has a value, a calculation mode (`rate + %`, `+ fixed per hour`, `+ fixed per day`) and a payout period (monthly or every 3 months).
- **Allowances and bonuses per month**: an allowance can apply every month or only in chosen months, any month can override it (including 0), and one-off bonuses can be added to a specific month (🎁 button above the calendar).
- **Per-category accounting** for the month, the quarter and the year; payout month with deferred quarterly premiums; simple deductions (percent or fixed).
- **Profiles**: independent settings and calendar per profile, switch in one tap, overlay other profiles on the calendar (the selected profile wins on overlapping days).
- **Backups**: export to `.json`, copy as text, internal backup storage, import with preview and merge/replace modes.
- **Side menu**, themes (auto, light, dark, ocean, forest, sunset, midnight, high contrast), styles (classic, soft, flat, compact), accent colours.

## Project layout

```
index.html            page skeleton
manifest.webmanifest  PWA manifest
icons/                PWA app icons
css/style.css         base styles (CSS variables)
css/themes.css        colour themes, styles, side menu
js/i18n.js            tiny DOM-level i18n engine
js/lang/en.js, pl.js  translations (key = Ukrainian source phrase)
js/app.js             application logic
tools/build.js        inlines everything into dist/index.html
tests/                jsdom tests (npm test)
```

## Development

```sh
npm install
npm test          # calculation, profiles, backup, i18n/theme tests
npm run build     # dist/index.html (single file)
```

### Add a theme
Add a `:root[data-skin="name"] { --bg … --ac … }` block to `css/themes.css` and an entry to the `TH` array in `js/app.js`.

### Add or fix a translation
The source language is Ukrainian. Add `"ukrainian phrase": "translation"` to `js/lang/en.js` and `js/lang/pl.js`. Phrases are matched as whole words, longest first. `npm test` fails if any Ukrainian text is left untranslated in English or Polish.

## Publish on GitHub

```sh
git init && git add . && git commit -m "Initial commit"
sh tools/publish-github.sh shift-calendar public     # needs GitHub CLI (gh)
```
or create an empty repository on github.com and run `git remote add origin <url> && git push -u origin main`.
Then enable **Settings → Pages → Source: GitHub Actions**: the included workflow tests and deploys the site.

## Українською

Веб-застосунок без залежностей для планування змін і підрахунку зарплати: кілька профілів, 8 тем, 4 стилі, 3 мови. Відкрийте `index.html` у браузері. Налаштування ставок, надбавок, типів змін і відрахувань — у меню ☰ → «Налаштування». Резервні копії — «Резервні копії». Дані зберігаються лише у вашому браузері.

## Po polsku

Aplikacja webowa bez zależności do planowania zmian i liczenia wynagrodzenia: wiele profili, 8 motywów, 4 style, 3 języki. Otwórz `index.html` w przeglądarce. Stawki, dodatki, typy zmian i potrącenia ustawisz w menu ☰ → „Ustawienia”. Kopie zapasowe — „Kopie zapasowe”. Dane są zapisywane tylko w Twojej przeglądarce.

## License

MIT


## Mobile interface update (0.5.0)

- Android-first responsive layout with safe-area spacing and touch-sized controls.
- Full-screen app menu with dedicated navigation, settings, theme, accent and language controls.
- Full-screen mobile editing panels to prevent forms from exceeding the viewport.
- Responsive calendar cells, horizontally scrollable data tables, and reduced-motion support.
- Subtle transitions and interaction feedback.
