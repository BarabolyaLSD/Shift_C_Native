import {ShiftCalendarData} from "./types";

function isRecord(value:unknown):value is Record<string,any>{
 return value!==null&&typeof value==="object"&&!Array.isArray(value);
}

export function isValidNativeBackup(raw:unknown):raw is {schema:"shift-c-backup";version:number;data:ShiftCalendarData}{
 if(!isRecord(raw)||raw.schema!=="shift-c-backup"||!Number.isInteger(raw.version)||raw.version<1||!isRecord(raw.data))return false;
 const data=raw.data;
 if(!isRecord(data.profiles)||Object.keys(data.profiles).length===0||typeof data.activeProfileId!=="string"||!data.profiles[data.activeProfileId])return false;
 if(!isRecord(data.settings)||!["uk","en","pl"].includes(data.settings.language)||!["dark","light","system"].includes(data.settings.theme)||typeof data.settings.accent!=="string")return false;
 for(const [id,p] of Object.entries(data.profiles)){
  if(!isRecord(p)||typeof p.id!=="string"||p.id!==id||typeof p.name!=="string"||!Array.isArray(p.shifts)||!isRecord(p.days)||!isRecord(p.categories)||!Array.isArray(p.allowances)||!Array.isArray(p.deductions)||!isRecord(p.bonuses))return false;
  for(const [date,day] of Object.entries(p.days)){
   const match=/^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(date);if(!match)return false;const parsed=new Date(Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3])));if(parsed.getUTCFullYear()!==Number(match[1])||parsed.getUTCMonth()!==Number(match[2])-1||parsed.getUTCDate()!==Number(match[3]))return false;if(!isRecord(day)||typeof day.kind!=="string"||typeof day.hours!=="number"||!Number.isFinite(day.hours))return false;
  }
 }
 return true;
}
