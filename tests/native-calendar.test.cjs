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
const { buildMondayFirstMonthGrid, buildMonthGrid } = moduleRef.exports;

for (let month = 0; month < 12; month++) {
  const year = 2026;
  const cells = buildMondayFirstMonthGrid(year, month);
  const days = new Date(year, month + 1, 0).getDate();
  assert.equal(cells.length % 7, 0, "grid always contains complete weeks");
  assert.ok(cells.length === 35 || cells.length === 42, "grid has five or six complete weeks");
  assert.deepEqual(Array.from(cells).filter(x => x !== null), Array.from({length: days}, (_,i)=>i+1), "each date appears exactly once and in order");
  for (let i=0;i<cells.length;i++) {
    if (cells[i] !== null) assert.equal((i % 7), (new Date(year,month,cells[i]).getDay()+6)%7, "weekday column matches Monday-first calendar");
  }
}
const november = buildMondayFirstMonthGrid(2026,10);
assert.equal(november[6],1,"Sunday month start is placed in the Sunday column");
assert.equal(november[13],8,"the next Sunday remains in the Sunday column");
assert.equal(november[20],15,"every Sunday stays in the last column");
const sundayFirst=buildMonthGrid(2026,10,"sunday");
assert.equal(sundayFirst[0],1,"Sunday-first grid places a Sunday on the first column");
assert.equal(sundayFirst[1],2,"Monday follows Sunday in Sunday-first layout");
assert.equal(sundayFirst[7],8,"the next Sunday remains in the first column");
console.log("Native calendar grid tests passed.");
