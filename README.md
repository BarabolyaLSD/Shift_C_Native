# Shift_C — Native Android app

Native Android rebuild of Shift_C using the React Native + Expo architecture of [iTroy0/ShiftCalendar](https://github.com/iTroy0/ShiftCalendar), while preserving the previous Shift_C web application in `legacy-web/` as the functional reference during migration.

> **Migration status:** this repository is a buildable native foundation, not a completed feature-for-feature port. The native calendar, multi-profile storage, initial payroll engine, monthly bonus/allowance and deduction editing, shift definitions, JSON backup/restore and monthly CSV export are implemented. Exact feature parity and payroll comparison tests are still required before replacing the old app.

## What is included

- Expo Router + React Native + TypeScript.
- Native calendar screen with month navigation and basic shift marking.
- Local persistence using AsyncStorage.
- Starter statistics and settings screens.
- `legacy-web/`: complete uploaded Shift_C web source and its tests, retained as migration reference.
- GitHub Actions workflow that builds an installable **debug APK** and uploads it as an Actions artifact.

## Build APK on GitHub

1. Create a new empty GitHub repository, for example `Shift_C`.
2. Upload/push the contents of this folder to branch `main`.
3. Open **Actions** and enable workflows if GitHub asks.
4. Run **Android APK → Run workflow**, or push a change to `app/`, `src/`, `assets/`, `app.json` or `package.json`.
5. Open the completed workflow run, find **Artifacts**, and download `Shift_C-android-debug-apk`.
6. Extract the artifact; install `app-debug.apk` on an Android device.

The workflow currently builds a debug APK for testing. It is not a signed Google Play release. A production release should use a protected signing key or EAS credentials and produce an AAB.

## Local development

Requirements: Node.js 22, Java 17 and Android SDK for local Android builds.

```bash
npm install
npm run typecheck
npx expo start
```

To build locally:

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleDebug
```

## Migration map

| Existing Shift_C capability | Native migration status |
|---|---|
| Calendar / shift assignment | Basic native calendar shell present; full editing workflow pending |
| Pay categories and calculation rules | Initial native rules engine; full rule editor and parity verification pending |
| Night hours, weekends, holidays, leave, overtime | Initial calculations and per-day overtime/holiday overrides implemented; parity tests pending |
| Monthly bonuses and allowances | Basic editor and month-specific bonuses implemented; allowance modes/overrides need parity verification |
| Quarterly payout and deductions | Pending port |
| Multiple profiles and profile overlays | Pending port |
| JSON backup, restore, merge/replace | JSON export and replace-restore implemented; merge pending |
| Ukrainian, English, Polish | Pending port |
| Themes, styles and accent colors | Pending port |
| ShiftCalendar rotation templates and repeat patterns | Pending integration |
| Leave balances, notes and search | Pending integration |
| Notifications and Android home-screen widget | Pending native implementation |
| CSV/PDF export and import | Monthly payroll CSV implemented; PDF and CSV import pending |
| Week and yearly views | Pending integration |

## Data and migration safety

The previous app source and tests are retained in `legacy-web/`. Do not delete this directory until the native app has parity tests for every migrated feature and a tested import path for existing user backups. The first native build uses a separate storage namespace (`shift-c:native:v1`) and does not automatically import browser `localStorage`.

## Licensing and attribution

- Shift_C's original source archive contains an MIT license. Its original notice is preserved in `legacy-web/LICENSE`.
- The upstream ShiftCalendar repository declares the MIT License, copyright © 2026 iTroy0. Its license text is preserved in `third_party_licenses/ShiftCalendar-MIT.txt`.
- This starter uses the upstream project's publicly documented architecture and dependency choices as a reference. It does not include copied ShiftCalendar source files or artwork. If upstream source code or assets are copied in a later migration, keep the applicable copyright and MIT license notice with those portions.
- The ShiftCalendar name and logo are not being used as the product name or branding. The native app is named Shift_C.

See `THIRD_PARTY_NOTICES.md`.
