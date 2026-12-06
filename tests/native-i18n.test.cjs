const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../src/i18n.ts"),"utf8");
function block(start,end){
 const from=source.indexOf(start);
 const to=source.indexOf(end,from+start.length);
 if(from<0||to<0)throw new Error("Cannot locate translation dictionary boundary "+start+" -> "+end);
 return source.slice(from+start.length,to);
}
function keys(text){return new Set([...text.matchAll(/(?:^|,)([A-Za-z][A-Za-z0-9]*):/g)].map(m=>m[1]));}
const dictionaries={
 uk:keys(block("uk:{","en:{")),
 en:keys(block("en:{","pl:{")),
 pl:keys(block("pl:{","} as const"))
};
const baseline=dictionaries.uk;
for(const language of ["en","pl"]){
 const missing=[...baseline].filter(key=>!dictionaries[language].has(key));
 const extra=[...dictionaries[language]].filter(key=>!baseline.has(key));
 if(missing.length||extra.length)throw new Error(language+" dictionary mismatch; missing: "+missing.join(", ")+"; extra: "+extra.join(", "));
}
const screens=["index.tsx","stats.tsx","settings.tsx","more.tsx"].map(name=>path.join(__dirname,"../app/(tabs)",name));
const used=new Set();
for(const file of screens){
 const text=fs.readFileSync(file,"utf8");
 for(const match of text.matchAll(/t\("([A-Za-z][A-Za-z0-9]*)"\)/g))used.add(match[1]);
}
const absent=[...used].filter(key=>!baseline.has(key));
if(absent.length)throw new Error("UI references missing translation keys: "+absent.join(", "));
console.log("Localization dictionaries match ("+baseline.size+" keys); "+used.size+" UI translation keys are defined in uk/en/pl.");
