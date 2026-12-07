const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync("src/domain/pay/legacyCalculator.ts", "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const moduleRef = { exports: {} };
vm.runInNewContext(compiled, { module: moduleRef, exports: moduleRef.exports });
const { calculateDay, calculateMonth, calculatePeriod } = moduleRef.exports;

const profile = () => ({
  id: "test", name: "Test", color: "#000000", hourlyRate: 41,
  nightStart: "22:00", nightEnd: "06:00", vacationHours: 8,
  quarterPayMonth: 2, easterHolidays: false, holidays: ["11-11"],
  shifts: [
    { id: "S1", key: "S1", name: "Morning", color: "#0000ff", start: "06:00", end: "14:00", breakMinutes: 0 },
    { id: "S2", key: "S2", name: "Evening", color: "#ff0000", start: "14:00", end: "22:00", breakMinutes: 0 },
  ],
  categories: {
    overtime: { value: 100, mode: "pct", period: "m" },
    saturday: { value: 50, mode: "pct", period: "q" },
    sunday: { value: 100, mode: "pct", period: "q" },
    holiday: { value: 100, mode: "pct", period: "m" },
    night: { value: 20, mode: "pct", period: "m" },
    vacation: { value: 100, mode: "pct", period: "m" },
    sick: { value: 80, mode: "pct", period: "m" },
  },
  allowances: [
    { id: "laundry", name: "Laundry", mode: "hour", value: 0.1317, period: "m", scope: "all", overrides: {} },
    { id: "transport", name: "Transport", mode: "day", value: 5, period: "m", scope: "all", overrides: {} },
  ],
  deductions: [
    { id: "pit", name: "PIT", mode: "percent", value: 12 },
    { id: "zus", name: "ZUS", mode: "percent", value: 13.71 },
    { id: "health", name: "Health", mode: "percent", value: 9 },
  ],
  bonuses: {},
  days: {},
});
const line = (calc, name) => calc.lines.find(x => x.name === name);
const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 0.011, `${label}: expected ${expected}, got ${actual}`);

const p = profile();
Object.assign(p.days, {
  "2026-11-02": { kind: "S2", hours: 8, overtime: 3 },
  "2026-11-03": { kind: "S1", hours: 8 },
  "2026-11-07": { kind: "S1", hours: 8 },
  "2026-11-08": { kind: "S2", hours: 8 },
  "2026-11-11": { kind: "S1", hours: 8 },
  "2026-11-12": { kind: "vacation", hours: 8 },
  "2026-11-13": { kind: "vacation", hours: 8 },
  "2026-11-16": { kind: "sick", hours: 8 },
  "2026-11-17": { kind: "sick", hours: 8 },
});
const overtimeDay = calculateDay(p, 2026, 10, 2);
near(overtimeDay.regular, 8, "evening shift regular hours");
near(overtimeDay.overtime, 3, "overtime hours");
near(overtimeDay.night, 3, "overtime overlapping night hours");
const sunday = calculateDay(p, 2026, 10, 8);
assert.equal(sunday.kind, "sun", "Sunday is recognized as Sunday");
near(sunday.regular, 8, "Sunday shift regular hours");
p.days["2026-11-15"] = { kind: "off", hours: 0, overtime: 2 };
const offDayOvertime = calculateDay(p, 2026, 10, 15);
near(offDayOvertime.overtime, 2, "overtime can be assigned on a day off");
near(offDayOvertime.night, 0, "off-day overtime starts at 08:00");
delete p.days["2026-11-15"];

const nov = calculateMonth(p, 2026, 10);
assert.equal(nov.daysWorked, 5);
near(nov.workHours, 43, "total paid work hours");
near(nov.overtimeHours, 3, "monthly overtime");
near(nov.nightHours, 3, "monthly night hours");
near(line(nov, "Morning").amount, 984, "Morning base pay");
near(line(nov, "Evening").amount, 656, "Evening base pay");
near(line(nov, "Надгодини (основа)").amount, 123, "overtime base pay");
near(line(nov, "Понаднормові").amount, 123, "overtime premium");
near(line(nov, "Надгодини (основа)").amount + line(nov, "Понаднормові").amount, 246, "overtime base plus percentage supplement");
near(line(nov, "Morning").amount + line(nov, "Субота").amount, 1148, "Saturday base pay plus percentage supplement");
near(line(nov, "Evening").amount + line(nov, "Неділя").amount, 984, "Sunday base pay plus percentage supplement");
near(line(nov, "Нічні години").amount, 24.6, "night premium");
near(line(nov, "Субота").amount, 164, "Saturday premium");
near(line(nov, "Неділя").amount, 328, "Sunday premium");
near(line(nov, "Свято").amount, 328, "holiday premium");
near(line(nov, "Відпустка").amount, 656, "vacation pay");
near(line(nov, "Лікарняне").amount, 524.8, "sick pay");
near(line(nov, "Laundry").amount, 5.66, "hourly allowance");
near(line(nov, "Transport").amount, 25, "daily allowance");
assert.equal(line(nov, "Transport").days, 5, "daily allowance day count");
near(nov.quarterlyPay, 0, "quarterly premiums are deferred in November");
near(nov.net, nov.gross - nov.deductions, "net equals gross minus deductions");

p.allowances.push({
  id: "selected", name: "Selected month", mode: "month", value: 100,
  period: "m", scope: "selected", overrides: { "2026-11": 250 },
});
near(line(calculateMonth(p, 2026, 10), "Selected month").amount, 250, "selected-month override");
near(line(calculateMonth(p, 2026, 9), "Selected month").amount, 0, "selected-month allowance omitted outside selection");

p.days["2026-10-04"] = { kind: "S2", hours: 8 };
p.days["2026-12-05"] = { kind: "S1", hours: 8 };
p.bonuses["2026-11"] = [
  { id: "monthly", name: "Monthly bonus", value: 500, period: "m" },
  { id: "quarterly", name: "Quarterly bonus", value: 600, period: "q" },
];
const dec = calculateMonth(p, 2026, 11);
near(line(dec, "Субота").amount, 164, "December Saturday premium");
near(line(calculateMonth(p, 2026, 10), "Monthly bonus").amount, 500, "monthly bonus is paid in its month");
near(dec.quarterlyPay, 328 + 656 + 600, "quarterly payout includes three months and quarterly bonus");
near(dec.monthlyPay, dec.lines.filter(x => x.period === "m").reduce((sum, x) => sum + x.amount, 0), "monthly payout breakdown");

const oct = calculateMonth(p, 2026, 9);
const novAgain = calculateMonth(p, 2026, 10);
const quarter = calculatePeriod(p, 2026, 9, 3);
near(quarter.gross, oct.gross + novAgain.gross + dec.gross, "quarter gross equals its three monthly payouts");
near(quarter.net, oct.net + novAgain.net + dec.net, "quarter net equals its three monthly net payouts");
near(quarter.quarterlyPay, dec.quarterlyPay, "quarterly payout is counted once in quarter totals");
assert.equal(quarter.daysWorked, 7, "quarter workday total");
near(line(quarter, "Субота").amount, 328, "quarter Saturday premiums aggregate across all three months");
near(line(quarter, "Неділя").amount, 656, "quarter Sunday premiums aggregate across all three months");

const year = calculatePeriod(p, 2026, 0, 12);
const monthlyResults = Array.from({length:12}, (_,m) => calculateMonth(p, 2026, m));
near(year.gross, monthlyResults.reduce((sum,x)=>sum+x.gross,0), "year gross equals all monthly payouts");
near(year.net, monthlyResults.reduce((sum,x)=>sum+x.net,0), "year net equals all monthly net payouts");
near(year.quarterlyPay, monthlyResults.reduce((sum,x)=>sum+x.quarterlyPay,0), "yearly quarterly payouts are counted once");
console.log("Native payroll parity fixtures passed.");
