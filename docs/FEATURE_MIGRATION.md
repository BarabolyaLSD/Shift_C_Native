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
- [ ] Month / quarter / year totals and per-category accounting
- [ ] Profile overlay behavior and selected-profile precedence
- [ ] Backup JSON export/import, preview, merge and replace (native import supports legacy Shift_C all/profile JSON; preview/merge still pending)
- [ ] Internal backup storage
- [ ] Ukrainian, English and Polish translations (shared dictionary plus localized tabs, calendar labels, weekday names and date formats implemented; stats and advanced-data screens still need full audit)
- [ ] Themes, interface styles and accent colors (preference is persisted; full light/system palette application remains pending)

## ShiftCalendar — evaluate and integrate

- [ ] Built-in rotation templates
- [x] Repeat arbitrary shift patterns over date ranges (up to 366 days per operation)
- [x] Custom shift definitions (name, color, times; icon selection still pending)
- [ ] Annual / sick / emergency / unpaid leave balances
- [ ] Shift swap sharing
- [ ] Day notes and global note search
- [ ] Month / week / year overview
- [ ] Notifications for upcoming shifts
- [ ] Android home-screen widget
- [ ] CSV import; [x] CSV export and PDF export
- [ ] Currency and week-start preferences
- [ ] Haptic feedback and accessibility labels

## Release gates

- [ ] Native calculation tests match the legacy tests for all supported scenarios (overtime-on-off-day rules aligned; broader parity tests pending)
- [ ] Import existing Shift_C JSON backup into native storage (converter implemented; CI/typecheck and real-file verification pending)
- [ ] Round-trip backup export/import verified
- [ ] Ukrainian / English / Polish UI audit
- [ ] Android small-screen and large-font testing
- [ ] Release signing configured outside the repository
- [ ] Production AAB/APK build verified
