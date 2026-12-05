const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync("src/domain/calendar/calendarGrid.ts", "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const moduleRef = { exports: {} };
vm.runInNewContext(compiled, { module: moduleRef, exports: moduleRef.exports });
const { mondayFirstOffset } = moduleRef.exports;

// JavaScript getDay(): Sunday=0 ... Saturday=6.
for (let day = 0; day < 7; day++) {
  const date = new Date(2026, 10, 1 + day);
  assert.equal(mondayFirstOffset(date), (day + 6) % 7, `weekday ${day} has the correct Monday-first offset`);
}
assert.equal(mondayFirstOffset(new Date(2026, 10, 1)), 6, "a month beginning on Sunday leaves six leading cells");
assert.equal(mondayFirstOffset(new Date(2026, 10, 2)), 0, "a month beginning on Monday has no leading cells");
console.log("Native calendar grid tests passed.");
