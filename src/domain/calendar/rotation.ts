import {ShiftDefinition,ShiftDay} from "../../storage/types";

export function createRotationDay(token:string,shifts:ShiftDefinition[],previous?:ShiftDay):ShiftDay|null{
 const shift=shifts.find(item=>item.id===token||item.key===token);
 if(!shift&&token!=="off"&&token!=="vacation"&&token!=="sick")return null;
 let hours=0;
 if(shift){
  const [sh,sm]=shift.start.split(":").map(Number),[eh,em]=shift.end.split(":").map(Number);
  const duration=((eh*60+em)-(sh*60+sm)+1440)%1440||1440;
  if(![sh,sm,eh,em].every(Number.isFinite)||sh<0||sh>23||eh<0||eh>23||sm<0||sm>59||em<0||em>59||!Number.isFinite(shift.breakMinutes)||shift.breakMinutes<0)return null;
  hours=Math.max(0,(duration-shift.breakMinutes)/60);
 }
 return {kind:shift?.id||token,hours,overtime:previous?.overtime,holidayOverride:previous?.holidayOverride,note:previous?.note};
}
