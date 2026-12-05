import {ShiftCalendarData} from "./types";

function isRecord(value:unknown):value is Record<string,any>{
 return value!==null&&typeof value==="object"&&!Array.isArray(value);
}
const finite=(v:unknown,min=0,max=1_000_000)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
const time=(v:unknown)=>typeof v==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
const monthKey=(v:string)=>/^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const holidayKey=(v:string)=>{const m=/^(\\d{2})-(\\d{2})$/.exec(v);if(!m)return false;const d=new Date(Date.UTC(2000,+m[1]-1,+m[2]));return d.getUTCMonth()===+m[1]-1&&d.getUTCDate()===+m[2];};
const dateKey=(v:string)=>{
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);if(!m)return false;
 const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));
 return d.getUTCFullYear()===+m[1]&&d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3];
};
const validRule=(v:any)=>isRecord(v)&&finite(v.value)&&["pct","fixh","fixd"].includes(v.mode)&&["m","q"].includes(v.period);

export function isValidNativeBackup(raw:unknown):raw is {schema:"shift-c-backup";version:number;data:ShiftCalendarData}{
 if(!isRecord(raw)||raw.schema!=="shift-c-backup"||raw.version!==2||!isRecord(raw.data))return false;
 const data=raw.data;
 if(!isRecord(data.profiles)||Object.keys(data.profiles).length===0||typeof data.activeProfileId!=="string"||!data.profiles[data.activeProfileId])return false;
 if(!isRecord(data.settings)||!["uk","en","pl"].includes(data.settings.language)||!["dark","light","system"].includes(data.settings.theme)||typeof data.settings.accent!=="string"||!data.settings.accent.trim())return false;
 if(data.shownProfileIds!==undefined&&(!Array.isArray(data.shownProfileIds)||data.shownProfileIds.some((id:any)=>typeof id!=="string"||!data.profiles[id])))return false;
 if(data.updatedAt!==undefined&&(typeof data.updatedAt!=="string"||Number.isNaN(Date.parse(data.updatedAt))))return false;
 for(const [id,p] of Object.entries(data.profiles)){
  if(!isRecord(p)||typeof p.id!=="string"||p.id!==id||typeof p.name!=="string"||!p.name.trim()||typeof p.color!=="string"||!p.color.trim())return false;
  if(!finite(p.hourlyRate)||!finite(p.vacationHours)||!time(p.nightStart)||!time(p.nightEnd)||!Number.isInteger(p.quarterPayMonth)||p.quarterPayMonth<0||p.quarterPayMonth>2||typeof p.easterHolidays!=="boolean")return false;
  if(!Array.isArray(p.holidays)||p.holidays.some((h:any)=>typeof h!=="string"||!/^\d{2}-\d{2}$/.test(h)||Number(h.slice(0,2))<1||Number(h.slice(0,2))>12||Number(h.slice(3))<1||Number(h.slice(3))>31))return false;
  if(!Array.isArray(p.shifts)||!isRecord(p.days)||!isRecord(p.categories)||!Array.isArray(p.allowances)||!Array.isArray(p.deductions)||!isRecord(p.bonuses))return false;
  const shiftIds=new Set<string>();
  for(const s of p.shifts){
   if(!isRecord(s)||typeof s.id!=="string"||!s.id||shiftIds.has(s.id)||typeof s.key!=="string"||typeof s.name!=="string"||!s.name.trim()||typeof s.color!=="string"||!s.color.trim()||!time(s.start)||!time(s.end)||!Number.isInteger(s.breakMinutes)||s.breakMinutes<0||s.breakMinutes>1440)return false;
   shiftIds.add(s.id);
  }
  for(const key of ["overtime","saturday","sunday","holiday","night","vacation","sick"])if(!validRule(p.categories[key]))return false;
  for(const rule of Object.values(p.categories))if(!validRule(rule))return false;
  const allowanceIds=new Set<string>();
  for(const a of p.allowances){
   if(!isRecord(a)||typeof a.id!=="string"||!a.id||allowanceIds.has(a.id)||typeof a.name!=="string"||!a.name.trim()||!["hour","day","month"].includes(a.mode)||!finite(a.value)||!["m","q"].includes(a.period)||!["all","selected"].includes(a.scope)||!isRecord(a.overrides))return false;
   allowanceIds.add(a.id);
   for(const [m,v] of Object.entries(a.overrides))if(!monthKey(m)||!finite(v))return false;
  }
  const deductionIds=new Set<string>();
  for(const d of p.deductions){
   if(!isRecord(d)||typeof d.id!=="string"||!d.id||deductionIds.has(d.id)||typeof d.name!=="string"||!d.name.trim()||!["percent","fixed"].includes(d.mode)||!finite(d.value,0,d.mode==="percent"?100:1_000_000))return false;
   deductionIds.add(d.id);
  }
  for(const [m,items] of Object.entries(p.bonuses)){
   if(!monthKey(m)||!Array.isArray(items))return false;
   const ids=new Set<string>();
   for(const b of items)if(!isRecord(b)||typeof b.id!=="string"||!b.id||ids.has(b.id)||typeof b.name!=="string"||!b.name.trim()||!finite(b.value)||!["m","q"].includes(b.period)){return false;}else ids.add(b.id);
  }
  for(const [date,day] of Object.entries(p.days)){
   if(!dateKey(date)||!isRecord(day)||typeof day.kind!=="string"||!day.kind||!finite(day.hours)||day.hours>24*2)return false;
   if(day.note!==undefined&&typeof day.note!=="string")return false;
   if(day.overtime!==undefined&&!finite(day.overtime,0,24))return false;
   if(day.holidayOverride!==undefined&&typeof day.holidayOverride!=="boolean")return false;
  }
 }
 return true;
}
