const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync("src/storage/legacyImport.ts", "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const defaults = {
  id: "profile-1", name: "Профіль 1", color: "#2f6fed", hourlyRate: 41,
  nightStart: "22:00", nightEnd: "06:00", vacationHours: 8,
  quarterPayMonth: 2, easterHolidays: true,
  holidays: ["01-01", "05-01"],
  shifts: [{ id: "S1", key: "Р", name: "Ранкова", color: "#3b82f6", start: "06:00", end: "14:00", breakMinutes: 0 }],
  categories: {
    overtime: { value: 100, mode: "pct", period: "m" },
    night: { value: 20, mode: "pct", period: "m" },
    saturday: { value: 50, mode: "pct", period: "q" },
    sunday: { value: 100, mode: "pct", period: "q" },
    holiday: { value: 100, mode: "pct", period: "m" },
    vacation: { value: 100, mode: "pct", period: "m" },
    sick: { value: 80, mode: "pct", period: "m" },
  },
  allowances: [], deductions: [], bonuses: {}, days: {},
};
const empty = {
  profiles: { "profile-1": defaults }, activeProfileId: "profile-1",
  settings: { language: "uk", theme: "dark", accent: "#2f6fed" },
  updatedAt: new Date(0).toISOString(),
};
const moduleRef = { exports: {} };
vm.runInNewContext(compiled, {
  module: moduleRef,
  exports: moduleRef.exports,
  require: () => ({ DEFAULT_PROFILE: defaults, EMPTY_DATA: empty }),
});
const { importLegacyBackup } = moduleRef.exports;

assert.equal(importLegacyBackup(null), null);
assert.equal(importLegacyBackup({ app: "other", kind: "all", profiles: [{}] }), null);
assert.equal(importLegacyBackup({ app: "shift-calendar", kind: "days", days: {} }), null,
  "day-only legacy backup is not misread as a full profile backup");

const backup = {
  app: "shift-calendar", ver: 1, kind: "all", act: "worker-a", show: ["worker-b", "worker-a", "missing"],
  profiles: [
    {
      id: "worker-a", name: "Основний", col: "#112233", rate: 52,
      nS: "21:00", nE: "05:00", vh: 7, qo: 1, easter: 0, hol: "01-01,12-25",
      shifts: [{ id: "S1", k: "D", n: "Денна", c: "#abcdef", s: "08:00", e: "20:00", b: 30 }],
      cat: { ot: { v: 150, m: "fixh", p: "q" }, sun: { v: 200, m: "pct", p: "m" } },
      allow: [{ n: "Транспорт", m: "day", v: 8, p: "q", sc: "sel", ov: { "2026-11": 0 } }],
      ded: [{ n: "Податок", m: "%", v: 12 }, { n: "Фікс", m: "fix", v: 50 }],
      bonus: { "2026-11": [{ n: "Премія", v: 300, p: "q" }] },
      days: {
        "2026-11-02": { s: "S1", x: 2, h: true, n: "Нічна заміна" },
        "2026-11-03": { s: "D" },
        "2026-11-04": { s: "VAC" },
        "2026-11-05": { s: "SICK" },
        "2026-11-06": { s: "OFF" },
        "invalid": { s: "S1" },
        "2026-02-31": { s: "S1" },
      },
    },
    { id: "worker-b", name: "Другий", days: { "2026-11-01": { s: "OFF" } } },
  ],
};
const result = importLegacyBackup(backup);
assert.ok(result);
assert.equal(result.activeProfileId, "worker-a");
assert.deepEqual(Array.from(result.shownProfileIds), ["worker-b"],
  "legacy overlay profiles are retained, excluding the active profile");
const p = result.profiles["worker-a"];
assert.equal(p.name, "Основний");
assert.equal(p.hourlyRate, 52);
assert.equal(p.nightStart, "21:00");
assert.equal(p.quarterPayMonth, 1);
assert.equal(p.easterHolidays, false);
assert.deepEqual(Array.from(p.holidays), ["01-01", "12-25"]);
assert.equal(p.shifts[0].start, "08:00");
assert.equal(p.shifts[0].breakMinutes, 30);
assert.deepEqual({ ...p.categories.overtime }, { value: 150, mode: "fixh", period: "q" });
assert.deepEqual({ ...p.categories.sunday }, { value: 200, mode: "pct", period: "m" });
assert.equal(p.allowances[0].mode, "day");
assert.equal(p.allowances[0].scope, "selected");
assert.equal(p.allowances[0].overrides["2026-11"], 0);
assert.equal(p.deductions[0].mode, "percent");
assert.equal(p.deductions[1].mode, "fixed");
assert.equal(p.bonuses["2026-11"][0].value, 300);
assert.equal(p.bonuses["2026-11"][0].period, "q");
assert.deepEqual({ ...p.days["2026-11-02"] }, {
  kind: "S1", hours: 11.5, overtime: 2, holidayOverride: true, note: "Нічна заміна",
});
assert.equal(p.days["2026-11-03"].kind, "S1", "legacy shift keys map back to native shift IDs");
assert.equal(p.days["2026-11-04"].kind, "vacation");
assert.equal(p.days["2026-11-05"].kind, "sick");
assert.equal(p.days["2026-11-06"].kind, "off");
assert.equal(p.days.invalid, undefined);
assert.equal(p.days["2026-02-31"], undefined, "impossible dates are rejected during full backup import");
assert.equal(result.profiles["worker-b"].days["2026-11-01"].kind, "off");

const duplicateIds = importLegacyBackup({
  app: "shift-calendar", kind: "profile",
  profiles: [{ id: "same", name: "One" }, { id: "same", name: "Two" }],
});
assert.equal(Object.keys(duplicateIds.profiles).length, 2,
  "duplicate legacy profile IDs must not silently overwrite profiles");
assert.ok(duplicateIds.profiles["same-import-2"]);
assert.equal(duplicateIds.activeProfileId, "same");

console.log("Native legacy backup import tests passed.");
