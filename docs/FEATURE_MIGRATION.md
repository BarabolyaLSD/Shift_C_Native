# Feature migration checklist

The legacy web implementation is the behavioral source of truth until a native implementation passes equivalent tests.

## Shift_C — migrate and verify

- [ ] Profile creation, editing, deletion, switching and isolated settings
- [ ] Calendar days and all shift categories
- [ ] Base pay, overtime, night hours, Saturday/Sunday/holiday rules
- [ ] Vacation and sick leave accounting
- [x] Custom allowances with hour / day / month modes, monthly / quarterly payout and selected-month scope
- [x] Monthly bonus and allowance overrides, including explicit zero
- [x] Quarterly payout/deferred premium logic (recurring quarter cycle; verification pending)
- [x] Percent and fixed deductions
- [x] Month / quarter / year totals and per-category accounting (shared period calculator and native regression fixtures added)
- [x] Profile overlay behavior and selected-profile precedence (persisted visibility toggles; active profile remains editable and other profiles appear as secondary markers)
- [ ] Backup JSON export/import, preview, merge and replace (legacy all/profile import converter is covered by native regression fixtures; legacy day-only/month-only imports support fill, merge and replace modes; full round-trip validation and internal backup storage remain pending)
- [x] Internal backup storage (private app directory, newest 10 snapshots retained, restore/delete controls; device-level round-trip test pending)
- [ ] Ukrainian, English and Polish translations (shared dictionary covers every key used by the advanced-data screen; labels, validation messages, import/export dialogs and reports are localized. Form fields start empty so switching language cannot leave stale translated placeholder text in saved values; final device-level language audit remains pending)
- [ ] Themes, interface styles and accent colors (preference is persisted; initial light/system palette overrides are applied; full palette and contrast audit remains pending)

## ShiftCalendar — evaluate and integrate

- [ ] Built-in rotation templates
- [x] Repeat arbitrary shift patterns over date ranges (up to 366 days per operation)
- [x] Custom shift definitions (name, color, times; icon selection still pending)
- [ ] Annual / sick / emergency / unpaid leave balances
- [ ] Shift swap sharing
- [x] Day notes on calendar entries (global note search remains pending)
- [ ] Month / week / year overview
- [ ] Notifications for upcoming shifts
- [ ] Android home-screen widget
- [ ] CSV import; [x] CSV export and PDF export
- [ ] Currency and week-start preferences
- [ ] Haptic feedback and accessibility labels

## Release gates

- [ ] Native calculation tests match the legacy tests for all supported scenarios (overtime-on-off-day rules aligned; fixture-based native tests cover standard shifts, Sunday, overtime, night hours, allowances, bonuses and deductions; legacy parity audit still pending)
- [ ] Import existing Shift_C JSON backup into native storage (all/profile and day/month imports covered by CI fixtures; on-device real-file verification and internal backup round-trip remain pending)
- [ ] Round-trip backup export/import verified
- [ ] Ukrainian / English / Polish UI audit
- [ ] Android small-screen and large-font testing
- [ ] Release signing configured outside the repository
- [ ] Production AAB/APK build verified
