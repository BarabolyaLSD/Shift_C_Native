import {DEFAULT_PROFILE,EMPTY_DATA,Profile,ShiftCalendarData,ShiftDay} from "./types";

const categoryMap:Record<string,string>={ot:"overtime",night:"night",sat:"saturday",sun:"sunday",hol:"holiday",vac:"vacation",sick:"sick"};
const number=(v:any,fallback=0)=>Number.isFinite(Number(v))?Number(v):fallback;
const timeMinutes=(v:string)=>{const [h,m]=String(v||"0:0").split(":").map(Number);return (h||0)*60+(m||0);};
const validDateKey=(date:string)=>{if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(date))return false;const d=new Date(date+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===date;};
const shiftHours=(shift:any)=>{const start=timeMinutes(shift.s),end=timeMinutes(shift.e);const duration=((end-start+1440)%1440)||1440;return Math.max(0,duration/60-number(shift.b)/60);};

function mapProfile(old:any,index:number):Profile{
 const p={...DEFAULT_PROFILE};
 const shifts:Profile["shifts"]=(Array.isArray(old.shifts)?old.shifts:DEFAULT_PROFILE.shifts).map((s:any,i:number)=>({id:String(s.id||"S"+(i+1)),key:String(s.k||s.key||s.id||"S"+(i+1)),name:String(s.n||s.name||"Зміна "+(i+1)),color:String(s.c||s.color||"#3b82f6"),start:String(s.s||s.start||"08:00"),end:String(s.e||s.end||"16:00"),breakMinutes:number(s.b??s.breakMinutes)}));
 const categories={...p.categories};
 for(const [oldKey,newKey] of Object.entries(categoryMap)){const c=old.cat?.[oldKey];if(c)categories[newKey]={value:number(c.v),mode:c.m==="fixh"||c.m==="fixd"?c.m:"pct",period:c.p==="q"?"q":"m"};}
 const allowances=(Array.isArray(old.allow)?old.allow:[]).map((a:any,i:number)=>({id:String(a.id||"legacy-allow-"+index+"-"+i),name:String(a.n||a.name||"Надбавка"),mode:a.m==="hour"||a.m==="day"?"hour"===a.m?"hour":"day":"month",value:number(a.v),period:a.p==="q"?"q":"m",scope:a.sc==="sel"||a.sc==="selected"?"selected":"all",overrides:{...(a.ov&&typeof a.ov==="object"?Object.fromEntries(Object.entries(a.ov).map(([k,v])=>[k,number(v)])): {})}}));
 const deductions=(Array.isArray(old.ded)?old.ded:[]).map((d:any,i:number)=>({id:String(d.id||"legacy-ded-"+index+"-"+i),name:String(d.n||d.name||"Відрахування"),mode:d.m==="%"||d.mode==="percent"?"percent":"fixed",value:number(d.v??d.value)}));
 const bonuses:Profile["bonuses"]={};
 for(const [month,items] of Object.entries(old.bonus||{})){if(/^\d{4}-\d{2}$/.test(month)&&Array.isArray(items))bonuses[month]=items.map((b:any,i:number)=>({id:String(b.id||"legacy-bonus-"+month+"-"+i),name:String(b.n||b.name||"Премія"),value:number(b.v??b.value),period:b.p==="q"?"q":"m"}));}
 const days:Record<string,ShiftDay>={};
 for(const [date,raw] of Object.entries(old.days||{})){if(!validDateKey(date)||!raw||typeof raw!=="object"||Array.isArray(raw))continue;const d:any=raw;const token=String(d.s||"OFF");const kind=token==="VAC"?"vacation":token==="SICK"?"sick":token==="OFF"?"off":shifts.some(s=>s.id===token)?token:shifts.find(s=>s.key===token)?.id||token;const shift=shifts.find(s=>s.id===kind);days[date]={kind,hours:shift?shiftHours({s:shift.start,e:shift.end,b:shift.breakMinutes}):kind==="vacation"||kind==="sick"?number(old.vh,p.vacationHours):0,...(number(d.x)>0?{overtime:number(d.x)}:{}),...(d.h!=null?{holidayOverride:!!d.h}:{}),...(typeof d.n==="string"&&d.n.trim()?{note:d.n.trim()}:{})};}
 return {...p,id:String(old.id||"legacy-profile-"+index),name:String(old.name||"Профіль "+(index+1)),color:String(old.col||old.color||p.color),hourlyRate:number(old.rate,p.hourlyRate),nightStart:String(old.nS||p.nightStart),nightEnd:String(old.nE||p.nightEnd),vacationHours:number(old.vh,p.vacationHours),quarterPayMonth:Math.min(2,Math.max(0,number(old.qo,p.quarterPayMonth))),easterHolidays:old.easter==null?p.easterHolidays:!!old.easter,holidays:String(old.hol||p.holidays.join(",")).split(/[ ,;]+/).filter(Boolean),shifts,categories,allowances,deductions,bonuses,days};
}

export function importLegacyBackup(raw:any):ShiftCalendarData|null{
 if(!raw||raw.app!=="shift-calendar"||!["all","profile"].includes(raw.kind)||!Array.isArray(raw.profiles)||!raw.profiles.length)return null;
 const profiles:Record<string,Profile>={};
 const importedIds:Record<string,string>={};
 raw.profiles.forEach((p:any,i:number)=>{
  if(!p||typeof p!=="object"||Array.isArray(p))return;
  const mapped=mapProfile(p,i);
  const originalId=String(p.id||mapped.id);
  let id=mapped.id,duplicate=1;
  while(profiles[id]){duplicate++;id=`${mapped.id}-import-${duplicate}`;}
  mapped.id=id;
  profiles[id]=mapped;
  if(!importedIds[originalId])importedIds[originalId]=id;
 });
 const ids=Object.keys(profiles);
 if(!ids.length)return null;
 const activeOld=String(raw.active||raw.act||"");
 const active=importedIds[activeOld]||ids[0];
 const shownProfileIds:string[]=Array.isArray(raw.show)
  ? Array.from(new Set<string>((raw.show as any[]).map((id:any)=>importedIds[String(id)]).filter((id:string|undefined):id is string=>!!id&&id!==active)))
  : [];
 return {...EMPTY_DATA,profiles,activeProfileId:active,shownProfileIds,updatedAt:new Date().toISOString()};
}


export type LegacyDayImport={days:Record<string,ShiftDay>;period:"all"|string};
export function importLegacyDays(raw:any,profile:Profile):LegacyDayImport|null{
 if(!raw||raw.app!=="shift-calendar"||!(raw.kind==="days"||raw.kind==="month")||!raw.days||typeof raw.days!=="object"||Array.isArray(raw.days))return null;
 const period=raw.kind==="month"?String(raw.period||""):"all";
 if(raw.kind==="month"&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(period))return null;
 const days:Record<string,ShiftDay>={};
 for(const [date,value] of Object.entries(raw.days)){
  if(!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date))continue;
  const parsed=new Date(date+"T00:00:00Z");
  if(Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)continue;
  if(raw.kind==="month"&&date.slice(0,7)!==period)continue;
  if(!value||typeof value!=="object"||Array.isArray(value))continue;
  const d:any=value,token=String(d.s||"OFF");
  const shift=profile.shifts.find(s=>s.id===token||s.key===token);
  const kind=token==="VAC"?"vacation":token==="SICK"?"sick":token==="OFF"?"off":shift?.id;
  if(!kind)continue;
  const hours=shift?shiftHours({s:shift.start,e:shift.end,b:shift.breakMinutes}):kind==="vacation"||kind==="sick"?profile.vacationHours:0;
  days[date]={kind,hours,...(number(d.x)>0?{overtime:number(d.x)}:{}),...(d.h!=null?{holidayOverride:!!d.h}:{}),...(typeof d.n==="string"&&d.n.trim()?{note:d.n.trim()}: {})};
 }
 if(!Object.keys(days).length)return null;
 return {days,period};
}
