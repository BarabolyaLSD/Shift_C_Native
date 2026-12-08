const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const ts=require("typescript");
const source=fs.readFileSync("src/domain/calendar/noteSearch.ts","utf8");
const js=ts.transpile(source,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020});
const sandboxModule={exports:{}};vm.runInNewContext(js,{module:sandboxModule,exports:sandboxModule.exports});
const search=sandboxModule.exports.searchDayNotes;
const days={
 "2026-03-02":{kind:"S1",hours:8,note:"Call the manager"},
 "2026-01-15":{kind:"off",hours:0,note:"Doctor appointment"},
 "2026-02-01":{kind:"S2",hours:8,note:"  CALL supplier  "},
 "2026-02-02":{kind:"S1",hours:8,note:""},
 "2026-02-30":{kind:"S1",hours:8,note:"call impossible date"},
 "2026-02-03":{kind:"S1",hours:8}
};
assert.deepEqual(JSON.parse(JSON.stringify(search(days," call "))),[
 {date:"2026-03-02",note:"Call the manager"},
 {date:"2026-02-01",note:"CALL supplier"}
]);
assert.deepEqual(JSON.parse(JSON.stringify(search(days,"appointment"))),[{date:"2026-01-15",note:"Doctor appointment"}]);
assert.deepEqual(JSON.parse(JSON.stringify(search(days,"   "))),[]);
assert.deepEqual(JSON.parse(JSON.stringify(search({}, "anything"))),[]);
console.log("Native calendar note search tests passed.");
