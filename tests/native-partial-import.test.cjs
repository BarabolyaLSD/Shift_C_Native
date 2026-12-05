const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const source = fs.readFileSync("src/storage/legacyImport.ts", "utf8");
const compiled = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const defaults = {id:"profile-1",name:"Profile",color:"#2f6fed",hourlyRate:41,nightStart:"22:00",nightEnd:"06:00",vacationHours:8,quarterPayMonth:2,easterHolidays:true,holidays:[],shifts:[{id:"S1",key:"D",name:"Day",color:"#3b82f6",start:"08:00",end:"20:00",breakMinutes:30}],categories:{},allowances:[],deductions:[],bonuses:{},days:{}};
const empty = {profiles:{"profile-1":defaults},activeProfileId:"profile-1",settings:{language:"uk",theme:"dark",accent:"#2f6fed"},updatedAt:new Date(0).toISOString()};
const moduleRef={exports:{}};
vm.runInNewContext(compiled,{module:moduleRef,exports:moduleRef.exports,require:()=>({DEFAULT_PROFILE:defaults,EMPTY_DATA:empty})});
const {importLegacyDays}=moduleRef.exports;
const profile={...defaults};
const all=importLegacyDays({app:"shift-calendar",kind:"days",period:"all",days:{
 "2026-11-02":{s:"D",x:2,h:true,n:"Note"},
 "2026-11-03":{s:"VAC"},
 "2026-11-04":{s:"SICK"},
 "2026-11-05":{s:"OFF"},
 "2026-11-31":{s:"D"},
 "bad":{s:"D"},
 "2026-11-06":{s:"UNKNOWN"},
 "2026-11-07":"D"
}},profile);
assert.ok(all);
assert.equal(all.period,"all");
assert.equal(Object.keys(all.days).length,4);
assert.deepEqual({...all.days["2026-11-02"]},{kind:"S1",hours:11.5,overtime:2,holidayOverride:true,note:"Note"});
assert.equal(all.days["2026-11-03"].kind,"vacation");
assert.equal(all.days["2026-11-04"].hours,8);
assert.equal(all.days["2026-11-05"].kind,"off");
const month=importLegacyDays({app:"shift-calendar",kind:"month",period:"2026-11",days:{
 "2026-11-01":{s:"D"},"2026-12-01":{s:"D"},"2026-11-31":{s:"D"}
}},profile);
assert.ok(month);
assert.equal(month.period,"2026-11");
assert.deepEqual(Object.keys(month.days),["2026-11-01"]);
assert.equal(importLegacyDays({app:"shift-calendar",kind:"month",period:"2026-13",days:{"2026-11-01":{s:"D"}}},profile),null);
assert.equal(importLegacyDays({app:"other",kind:"days",days:{"2026-11-01":{s:"D"}}},profile),null);
assert.equal(importLegacyDays({app:"shift-calendar",kind:"days",days:{}},profile),null);
console.log("Native legacy partial backup import tests passed.");
