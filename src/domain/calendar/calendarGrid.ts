/** Builds a complete month grid with configurable first weekday. Null cells are visual blanks. */
export function buildMonthGrid(year:number,month:number,weekStartsOn:"monday"|"sunday"="monday"):Array<number|null>{
 const firstDay=new Date(year,month,1).getDay();
 const leading=weekStartsOn==="monday"?(firstDay+6)%7:firstDay;
 const daysInMonth=new Date(year,month+1,0).getDate();
 const cells:Array<number|null>=[...Array.from({length:leading},()=>null),...Array.from({length:daysInMonth},(_,index)=>index+1)];
 while(cells.length%7!==0)cells.push(null);
 return cells;
}
export function buildMondayFirstMonthGrid(year:number,month:number):Array<number|null>{return buildMonthGrid(year,month,"monday");}
