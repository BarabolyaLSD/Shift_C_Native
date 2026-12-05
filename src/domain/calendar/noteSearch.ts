export type NoteEntry={kind:string;hours:number;note?:string};
export type NoteSearchResult={date:string;note:string};
const validDateKey=(key:string)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return false;const date=new Date(key+"T00:00:00Z");return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===key;};
export function searchDayNotes(days:Record<string,NoteEntry>,query:string):NoteSearchResult[]{
 const needle=query.trim().toLocaleLowerCase();
 if(!needle)return [];
 return Object.entries(days)
  .filter(([date,entry])=>validDateKey(date)&&entry&&typeof entry.note==="string"&&entry.note.trim().toLocaleLowerCase().includes(needle))
  .map(([date,entry])=>({date,note:entry.note!.trim()}))
  .sort((a,b)=>b.date.localeCompare(a.date));
}
