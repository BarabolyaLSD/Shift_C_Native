export type NoteEntry={kind:string;hours:number;note?:string};
export type NoteSearchResult={date:string;note:string};
export function searchDayNotes(days:Record<string,NoteEntry>,query:string):NoteSearchResult[]{
 const needle=query.trim().toLocaleLowerCase();
 if(!needle)return [];
 return Object.entries(days)
  .filter(([date,entry])=>/^\\d{4}-\\d{2}-\\d{2}$/.test(date)&&entry&&typeof entry.note==="string"&&entry.note.trim().toLocaleLowerCase().includes(needle))
  .map(([date,entry])=>({date,note:entry.note!.trim()}))
  .sort((a,b)=>b.date.localeCompare(a.date));
}
