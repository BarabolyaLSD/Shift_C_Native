import {Profile} from "../../storage/types";
const r2=(n:number)=>Math.round((n+Number.EPSILON)*100)/100,pad=(n:number)=>String(n).padStart(2,"0"),dateKey=(y:number,m:number,d:number)=>`${y}-${pad(m+1)}-${pad(d)}`,mins=(s:string)=>{const [h=0,m=0]=s.split(":").map(Number);return h*60+m;};
function easter(y:number){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,z=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*z+114)/31),day=(h+l-7*z+114)%31+1;return new Date(y,mo-1,day);}
function isHoliday(p:Profile,y:number,m:number,d:number){const s=new Set(p.holidays);if(p.easterHolidays){const e=easter(y);[0,1,49,60].forEach(n=>{const x=new Date(e);x.setDate(x.getDate()+n);s.add(`${pad(x.getMonth()+1)}-${pad(x.getDate())}`);});}return s.has(`${pad(m+1)}-${pad(d)}`);}
function nightOverlap(start:number,len:number,p:Profile){const end=start+len,n1=mins(p.nightStart),n2=mins(p.nightEnd);let v=0;for(let k=-1;k<=2;k++){const a=n1+1440*k,b=n1>n2?n2+1440*(k+1):n2+1440*k;v+=Math.max(0,Math.min(end,b)-Math.max(start,a));}return v/60;}
export type DayPay={date:string;kind:"wd"|"sat"|"sun"|"hol";regular:number;overtime:number;night:number;vacation:number;sick:number;shiftName:string};
export function calculateDay(p:Profile,y:number,m:number,d:number):DayPay{const saved=p.days[dateKey(y,m,d)],dow=new Date(y,m,d).getDay(),holiday=saved?.holidayOverride??isHoliday(p,y,m,d),kind=holiday?"hol":dow===0?"sun":dow===6?"sat":"wd";const sh=p.shifts.find(s=>s.id===saved?.kind);let regular=0,night=0,vacation=0,sick=0,shiftName="",end=0;if(sh){const start=mins(sh.start),duration=((mins(sh.end)-start+1440)%1440)||1440;regular=Math.max(0,duration/60-sh.breakMinutes/60);night=Math.min(regular,nightOverlap(start,duration,p));end=start+duration;shiftName=sh.name;}else if(saved?.kind==="vacation")vacation=p.vacationHours;else if(saved?.kind==="sick")sick=p.vacationHours;const overtime=(sh||!saved?.kind||saved.kind==="off")?Math.max(0,saved?.overtime||0):0;if(overtime)night+=nightOverlap(regular?end:480,overtime*60,p);return{date:dateKey(y,m,d),kind,regular,overtime,night,vacation,sick,shiftName};}
// Percentage rules for worked hours are supplements: base pay is recorded separately.
function ruleSupplement(p:Profile,id:string,h:number){const q=p.categories[id];if(!q||h<=0)return 0;return q.mode==="pct"?h*p.hourlyRate*q.value/100:q.mode==="fixh"?h*q.value:q.value;}
type Line={name:string;hours:number;days:Set<number>;amount:number;period:"m"|"q"};
function monthLines(p:Profile,y:number,m:number){const map=new Map<string,Line>(),add=(id:string,name:string,h:number,a:number,period:"m"|"q"="m",d?:number|number[])=>{let x=map.get(id);if(!x){x={name,hours:0,days:new Set(),amount:0,period};map.set(id,x);}x.hours+=h;x.amount+=a;if(Array.isArray(d))d.forEach(day=>x.days.add(day));else if(d!==undefined)x.days.add(d);};let worked=0,work=0,ot=0,night=0,vac=0,sick=0;const workedDays:number[]=[];for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const x=calculateDay(p,y,m,d),total=x.regular+x.overtime;work+=total;ot+=x.overtime;night+=x.night;vac+=x.vacation;sick+=x.sick;if(x.regular){worked++;workedDays.push(d);add("base:"+x.shiftName,x.shiftName,x.regular,x.regular*p.hourlyRate,"m",d);}if(x.overtime){add("otbase","Надгодини (основа)",x.overtime,x.overtime*p.hourlyRate,"m",d);add("overtime","Понаднормові",x.overtime,ruleSupplement(p,"overtime",x.overtime),p.categories.overtime?.period||"m",d);}if(total&&x.kind!=="wd"){const id=x.kind==="sat"?"saturday":x.kind==="sun"?"sunday":"holiday";add(id,id==="saturday"?"Субота":id==="sunday"?"Неділя":"Свято",total,ruleSupplement(p,id,total),p.categories[id]?.period||"m",d);}if(x.night)add("night","Нічні години",x.night,ruleSupplement(p,"night",x.night),p.categories.night?.period||"m",d);if(x.vacation)add("vacation","Відпустка",x.vacation,ruleSupplement(p,"vacation",x.vacation),p.categories.vacation?.period||"m",d);if(x.sick)add("sick","Лікарняне",x.sick,ruleSupplement(p,"sick",x.sick),p.categories.sick?.period||"m",d);}
const mk=`${y}-${pad(m+1)}`;p.allowances.forEach(a=>add("allow:"+a.id,a.name,work,a.overrides[mk]??(a.scope==="selected"?0:a.mode==="hour"?a.value*work:a.mode==="day"?a.value*worked:a.value),a.period,workedDays));(p.bonuses[mk]||[]).forEach(b=>add("bonus:"+b.id,b.name,0,b.value,b.period));return{lines:[...map.values()],worked,work,ot,night,vac,sick};}
export type MonthCalculation={year:number;month:number;daysWorked:number;workHours:number;overtimeHours:number;nightHours:number;vacationHours:number;sickHours:number;gross:number;deductions:number;net:number;monthlyPay:number;quarterlyPay:number;lines:{name:string;hours:number;days:number;amount:number;period:"m"|"q"}[]};
export function calculateMonth(p:Profile,y:number,m:number):MonthCalculation{const cur=monthLines(p,y,m);let monthly=0,quarterly=0;cur.lines.forEach(x=>{if(x.period==="m")monthly+=x.amount;});if(m%3===p.quarterPayMonth){for(let off=2;off>=0;off--){let yy=y,mm=m-off;if(mm<0){mm+=12;yy--;}const ls=off===0?cur.lines:monthLines(p,yy,mm).lines;ls.forEach(x=>{if(x.period==="q")quarterly+=x.amount;});}}const gross=r2(monthly+quarterly),ded=r2(p.deductions.reduce((s,d)=>s+(d.mode==="percent"?gross*d.value/100:d.value),0));return{year:y,month:m,daysWorked:cur.worked,workHours:r2(cur.work),overtimeHours:r2(cur.ot),nightHours:r2(cur.night),vacationHours:r2(cur.vac),sickHours:r2(cur.sick),gross,deductions:ded,net:r2(gross-ded),monthlyPay:r2(monthly),quarterlyPay:r2(quarterly),lines:cur.lines.map(x=>({name:x.name,hours:r2(x.hours),days:x.days.size,amount:r2(x.amount),period:x.period}))};}

export function calculatePeriod(p:Profile,y:number,startMonth:number,count:number):MonthCalculation{
 const months=Array.from({length:Math.max(1,Math.min(12,count))},(_,i)=>{
  const absolute=startMonth+i;
  return calculateMonth(p,y+Math.floor(absolute/12),((absolute%12)+12)%12);
 });
 const sum=(key:"daysWorked"|"workHours"|"overtimeHours"|"nightHours"|"vacationHours"|"sickHours"|"gross"|"deductions"|"net"|"monthlyPay"|"quarterlyPay")=>months.reduce((total,item)=>total+item[key],0);
 const lines=new Map<string,{name:string;hours:number;days:number;amount:number;period:"m"|"q"}>();
 months.forEach(item=>item.lines.forEach(line=>{
  const key=line.period+":"+line.name;
  const current=lines.get(key)||{name:line.name,hours:0,days:0,amount:0,period:line.period};
  current.hours+=line.hours;current.days+=line.days;current.amount+=line.amount;lines.set(key,current);
 }));
 return{
  year:y,month:startMonth,
  daysWorked:sum("daysWorked"),workHours:r2(sum("workHours")),overtimeHours:r2(sum("overtimeHours")),
  nightHours:r2(sum("nightHours")),vacationHours:r2(sum("vacationHours")),sickHours:r2(sum("sickHours")),
  gross:r2(sum("gross")),deductions:r2(sum("deductions")),net:r2(sum("net")),
  monthlyPay:r2(sum("monthlyPay")),quarterlyPay:r2(sum("quarterlyPay")),
  lines:[...lines.values()].map(line=>({...line,hours:r2(line.hours),amount:r2(line.amount)}))
 };
}
