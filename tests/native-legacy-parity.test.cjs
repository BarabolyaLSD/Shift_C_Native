const assert=require("node:assert/strict");
const vm=require("node:vm");
const ts=require("typescript");
const {open}=require("../legacy-web/tests/helper");
function loadTs(path){
 const src=require("node:fs").readFileSync(path,"utf8");
 const out=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
 const mod={exports:{}};
 vm.runInNewContext(out,{module:mod,exports:mod.exports,require});
 return mod.exports;
}
const {calculateDay,calculateMonth,calculatePeriod}=loadTs("src/domain/pay/legacyCalculator.ts");
const {DEFAULT_PROFILE}=loadTs("src/storage/types.ts");
const legacy=open();
assert.equal(legacy.errs.length,0,"legacy app loads without errors");
const ev=legacy.ev;
const native=JSON.parse(JSON.stringify(DEFAULT_PROFILE));
native.shifts=[{id:"S1",key:"Р",name:"Ранкова",color:"#3b82f6",start:"06:00",end:"14:00",breakMinutes:0},{id:"S2",key:"В",name:"Вечірня",color:"#8b5cf6",start:"14:00",end:"22:00",breakMinutes:0}];
native.hourlyRate=41;native.nightStart="22:00";native.nightEnd="06:00";
native.vacationHours=8;native.quarterPayMonth=2;native.easterHolidays=false;
native.allowances=[
 {id:"laundry",name:"Прання",mode:"hour",value:0.1317,period:"m",scope:"all",overrides:{}},
 {id:"transport",name:"Транспортний додаток",mode:"day",value:5,period:"m",scope:"all",overrides:{}},
 {id:"meal",name:"Місячний додаток",mode:"month",value:75,period:"q",scope:"all",overrides:{}},
 {id:"selected",name:"Вибірковий",mode:"month",value:100,period:"m",scope:"selected",overrides:{"2026-11":125}}
];
native.deductions=[
 {id:"pit",name:"Податок PIT",mode:"percent",value:12},
 {id:"zus",name:"Внески ZUS",mode:"percent",value:13.71},
 {id:"health",name:"Zdrowotna",mode:"percent",value:9}
];
native.bonuses={
 "2026-11":[
  {id:"monthly",name:"Щомісячна премія",value:500,period:"m"},
  {id:"quarterly",name:"Квартальна премія",value:600,period:"q"}
 ],
 "2026-12":[{id:"dec",name:"Груднева премія",value:250,period:"m"}]
};
const days={
 "2026-10-04":{kind:"S2",hours:8},
 "2026-11-02":{kind:"S2",hours:8,overtime:3.25,note:"late"},
 "2026-11-03":{kind:"S1",hours:8},
 "2026-11-07":{kind:"S1",hours:8},
 "2026-11-08":{kind:"S2",hours:8},
 "2026-11-11":{kind:"S1",hours:8},
 "2026-11-12":{kind:"vacation",hours:8},
 "2026-11-13":{kind:"vacation",hours:8},
 "2026-11-15":{kind:"off",hours:0,overtime:0.25},
 "2026-11-16":{kind:"sick",hours:8},
 "2026-11-17":{kind:"sick",hours:8},
 "2026-12-05":{kind:"S1",hours:8},
 "2026-12-06":{kind:"S2",hours:8,holidayOverride:true}
};
native.days=days;
const oldDays={};
for(const [date,d] of Object.entries(days)){
 oldDays[date]={s:d.kind==="vacation"?"VAC":d.kind==="sick"?"SICK":d.kind==="off"?"OFF":d.kind,x:d.overtime||0};
 if(d.holidayOverride!==undefined)oldDays[date].h=d.holidayOverride;
}
const setup=[
 'st.shifts=[{id:"S1",k:"Р",n:"Ранкова",c:"#3b82f6",s:"06:00",e:"14:00",b:0},{id:"S2",k:"В",n:"Вечірня",c:"#8b5cf6",s:"14:00",e:"22:00",b:0}];',
 'st.rate=41;st.nS="22:00";st.nE="06:00";st.vh=8;st.qo=2;st.easter=0;',
 'st.hol="01-01,01-06,05-01,05-03,08-15,11-01,11-11,12-24,12-25,12-26";',
 'st.cat={ot:{v:100,m:"pct",p:"m"},sat:{v:50,m:"pct",p:"q"},sun:{v:100,m:"pct",p:"q"},hol:{v:100,m:"pct",p:"m"},night:{v:20,m:"pct",p:"m"},vac:{v:100,m:"pct",p:"m"},sick:{v:80,m:"pct",p:"m"}};',
 'st.allow=[{n:"Прання",m:"hour",v:0.1317,p:"m",sc:"all"},{n:"Транспортний додаток",m:"day",v:5,p:"m",sc:"all"},{n:"Місячний додаток",m:"month",v:75,p:"q",sc:"all"},{n:"Вибірковий",m:"month",v:100,p:"m",sc:"sel",ov:{"2026-11":125}}];',
 'st.bonus={"2026-11":[{n:"Щомісячна премія",v:500,p:"m"},{n:"Квартальна премія",v:600,p:"q"}],"2026-12":[{n:"Груднева премія",v:250,p:"m"}]};',
 'st.ded=[{n:"Податок PIT",m:"%",v:12},{n:"Внески ZUS",m:"%",v:13.71},{n:"Zdrowotna",m:"%",v:9}];',
 'st.days='+JSON.stringify(oldDays)+';'
].join("\n");
ev(setup);
const near=(a,b,label,tol=0.011)=>assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<tol,label+": legacy="+a+", native="+b);
const dayMap={wd:"wd",sat:"sat",sun:"sun",hol:"hol"};
for(let m=0;m<12;m++){
 const nDays=new Date(2026,m+1,0).getDate();
 for(let d=1;d<=nDays;d++){
  const old=ev("calcDay(2026,"+m+","+d+")");
  const cur=calculateDay(native,2026,m,d);
  assert.equal(cur.kind,dayMap[old.kind],"day kind "+(m+1)+"/"+d);
  near(cur.regular,old.reg,"regular hours "+(m+1)+"/"+d);
  near(cur.overtime,old.x,"overtime hours "+(m+1)+"/"+d);
  near(cur.night,old.nr+old.no,"night hours "+(m+1)+"/"+d);
  near(cur.vacation,old.vac,"vacation hours "+(m+1)+"/"+d);
  near(cur.sick,old.sick,"sick hours "+(m+1)+"/"+d);
 }
 const oldMonth=ev("calcMonth(2026,"+m+")");
 const oldPayout=ev("payout(2026,"+m+")");
 const cur=calculateMonth(native,2026,m);
 near(cur.daysWorked,oldMonth.days,"worked days month "+(m+1));
 near(cur.workHours,oldMonth.work,"work hours month "+(m+1));
 near(cur.overtimeHours,oldMonth.h.ot,"overtime total month "+(m+1));
 near(cur.nightHours,oldMonth.h.night,"night total month "+(m+1));
 near(cur.vacationHours,oldMonth.h.vac,"vacation total month "+(m+1));
 near(cur.sickHours,oldMonth.h.sick,"sick total month "+(m+1));
 near(cur.lines.reduce((s,l)=>s+l.amount,0),oldMonth.acc,"all accrued lines month "+(m+1));
 near(cur.gross,oldPayout.gross,"gross payout month "+(m+1));
 near(cur.net,oldPayout.net,"net payout month "+(m+1),0.03);
 near(cur.quarterlyPay,Object.values(oldPayout.qb).reduce((s,v)=>s+v,0),"quarterly payout month "+(m+1));
 near(cur.deductions,oldPayout.ded.reduce((s,x)=>s+x.a,0),"deductions month "+(m+1),0.03);
 const oldById=Object.fromEntries(oldMonth.lines.map(l=>[l.id,l]));
 const nativeToLegacy={
  "Надгодини (основа)":"otb","Понаднормові":"ot","Нічні години":"night","Субота":"sat","Неділя":"sun",
  "Свято":"hol","Відпустка":"vac","Лікарняне":"sick","Прання":"a0",
  "Транспортний додаток":"a1","Місячний додаток":"a2","Вибірковий":"a3",
  "Щомісячна премія":"b:Щомісячна премія","Квартальна премія":"b:Квартальна премія","Груднева премія":"b:Груднева премія"
 };;
 for(const line of cur.lines){
  let legacyId;
  if(line.name==="Ранкова")legacyId="sh:S1";
  else if(line.name==="Вечірня")legacyId="sh:S2";
  else legacyId=nativeToLegacy[line.name];
  const oldLine=oldById[legacyId];
  assert.ok(oldLine,"legacy line exists for "+line.name+" ("+line.id+" -> "+legacyId+") in month "+(m+1));
  near(line.hours,oldLine.h,"line hours "+line.name+" month "+(m+1));
  near(line.days,oldLine.d,"line days "+line.name+" month "+(m+1));
  near(line.amount,oldLine.a,"line amount "+line.name+" month "+(m+1));
  assert.equal(line.period,oldLine.p,"line payout period "+line.name+" month "+(m+1));
 }
}
const year=calculatePeriod(native,2026,0,12);
const oldYear=Array.from({length:12},(_,m)=>ev("payout(2026,"+m+")"));
near(year.gross,oldYear.reduce((s,p)=>s+p.gross,0),"annual gross");
near(year.net,oldYear.reduce((s,p)=>s+p.net,0),"annual net",0.05);
near(year.quarterlyPay,oldYear.reduce((s,p)=>s+Object.values(p.qb).reduce((a,b)=>a+b,0),0),"annual quarterly pay");
console.log("Native vs legacy payroll parity: all 12 months and 365 daily entries matched.");
