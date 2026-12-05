# Feature migration checklist

The legacy web implementation is the behavioral source of truth until a native implementation passes equivalent tests.

## Shift_C — migrate and verify

The current native-vs-legacy payroll parity fixture passes in CI. Release APK build #151 completed successfully before this preferences batch; a fresh build is required for the latest changes. Physical-device checks remain separate.

- [x] Profile creation, editing, deletion, switching and isolated settings
- [x] Calendar days and all shift categories (automated Monday-first grid coverage; on-device Sunday selection still needs confirmation)
- [x] Base pay, overtime, night hours, Saturday/Sunday/holiday rules (direct legacy-vs-native parity test covers daily classification, hours, accrued lines and payout totals)
- [x] Vacation and sick leave accounting (included in direct legacy-vs-native parity fixtures)
- [x] Custom allowances with hour / day / month modes, monthly / quarterly payout and selected-month scope
- [x] Monthly bonus and allowance overrides, including explicit zero
- [x] Quarterly payout/deferred premium logic (recurring quarter cycle verified against the legacy calculator)
- [x] Percent and fixed deductions
- [x] Month / quarter / year totals and per-category accounting (shared period calculator and native regression fixtures added)
- [x] Profile overlay behavior and selected-profile precedence (persisted visibility toggles; active profile remains editable and other profiles appear as secondary markers)
- [x] Backup JSON export/import, preview, merge and replace (legacy all/profile and day-only/month-only imports covered by CI; native backup validation, merge/replace and internal restore implemented; physical-device round-trip still pending)
- [x] Internal backup storage (private app directory, newest 10 snapshots retained, restore/delete controls; device-level round-trip test pending)
- [x] Ukrainian, English and Polish translations (all current dictionary keys covered by tests; final device-level language audit remains pending)
- [x] Themes, interface styles and accent colors (dark/light/system, five accent presets, configurable week start and haptic day selection; full contrast/device audit remains pending)

## ShiftCalendar — evaluate and integrate

- [ ] Built-in rotation templates
- [x] Repeat arbitrary shift patterns over date ranges (up to 366 days per operation; existing overtime, holiday overrides and notes are preserved, with overnight shifts tested)
- [x] Custom shift definitions (name, color, times; icon selection still pending)
- [ ] Annual / sick / emergency / unpaid leave balances
- [ ] Shift swap sharing
- [x] Day notes on calendar entries (global note search implemented and covered by CI)
- [ ] Month / week / year overview
- [ ] Notifications for upcoming shifts
- [ ] Android home-screen widget
- [ ] CSV import; [x] CSV export and PDF export
- [ ] Currency preference (currency conversion/rates need an explicit source); [x] Configurable Monday/Sunday week start
- [x] Haptic feedback preference for calendar day selection; [ ] Full accessibility-label audit

## Release gates

- [x] Native calculation tests match the legacy tests for the supported parity fixture (365-day daily classification plus monthly/annual totals, allowances, bonuses, overtime, night hours and deductions; broader edge-case coverage remains ongoing)
- [ ] Import existing Shift_C JSON backup into native storage (all/profile and day/month import paths covered by CI fixtures; real files from user devices still need an on-device check)
- [ ] Round-trip backup export/import verified
- [ ] Ukrainian / English / Polish UI audit (dictionary completeness tests pass; device-level layout and wording audit remains)
- [ ] Android small-screen and large-font testing
- [ ] Release signing configured outside the repository
- [ ] Production AAB/APK build verified
