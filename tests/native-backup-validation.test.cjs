const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const ts=require("typescript");
const source=fs.readFileSync("src/storage/backupValidation.ts","utf8");
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const mod={exports:{}};
vm.runInNewContext(compiled,{module:mod,exports:mod.exports});
const {isValidNativeBackup}=mod.exports;
const profile={id:"p1",name:"Profile",color:"#123456",hourlyRate:41,nightStart:"22:00",nightEnd:"06:00",vacationHours:8,quarterPayMonth:2,easterHolidays:true,holidays:["01-01"],shifts:[{id:"S1",key:"D",name:"Day",color:"#abcdef",start:"08:00",end:"16:00",breakMinutes:30}],days:{"2026-11-01":{kind:"S1",hours:7.5,note:"test",overtime:2,holidayOverride:false}},categories:{overtime:{value:100,mode:"pct",period:"m"},saturday:{value:50,mode:"pct",period:"q"},sunday:{value:100,mode:"pct",period:"q"},holiday:{value:100,mode:"pct",period:"m"},night:{value:20,mode:"pct",period:"m"},vacation:{value:100,mode:"pct",period:"m"},sick:{value:80,mode:"pct",period:"m"}},allowances:[{id:"a1",name:"Travel",mode:"month",value:50,period:"m",scope:"all",overrides:{"2026-11":0}}],deductions:[{id:"d1",name:"Tax",mode:"percent",value:12}],bonuses:{"2026-11":[{id:"b1",name:"Bonus",value:100,period:"m"}]}};
const data={profiles:{p1:profile},activeProfileId:"p1",shownProfileIds:["p1"],settings:{language:"uk",theme:"dark",accent:"#123456"},updatedAt:"2026-11-01T00:00:00.000Z"};
const backup={schema:"shift-c-backup",version:2,data};
assert.equal(isValidNativeBackup(backup),true,"complete native backup accepted");
const invalid=[
 {...backup,version:1},
 {...backup,data:{...data,activeProfileId:"missing"}},
 {...backup,data:{...data,settings:{...data.settings,language:"xx"}}},
 {...backup,data:{...data,shownProfileIds:["missing"]}},
 {...backup,data:{...data,profiles:{p1:{...profile,hourlyRate:NaN}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,nightStart:"25:99"}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,holidays:["02-31"]}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,categories:{overtime:profile.categories.overtime}}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,shifts:[{...profile.shifts[0],breakMinutes:-1}]}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,shifts:[profile.shifts[0],profile.shifts[0]]}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,categories:{bad:{value:10,mode:"unknown",period:"m"}}}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,allowances:[{...profile.allowances[0],overrides:{"2026-13":10}}]}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,deductions:[{...profile.deductions[0],value:101}]}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,bonuses:{"2026-11":[{...profile.bonuses["2026-11"][0],value:-1}]}}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,days:{"2026-02-31":{kind:"S1",hours:8}}}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,days:{"2026-11-01":{kind:"S1",hours:49}}}}}},
 {...backup,data:{...data,profiles:{p1:{...profile,days:{"2026-11-01":{kind:"S1",hours:8,overtime:25}}}}}},
 {...backup,schema:"wrong"},
 null
];
for(const item of invalid)assert.equal(isValidNativeBackup(item),false,"invalid backup rejected");
console.log("Native backup validation tests passed.");
