/*
 * Tiny DOM-level i18n. The source language of every UI string is Ukrainian.
 * Translation maps (js/lang/*.js) are { "ukrainian phrase": "translation" }.
 * Phrases are matched as whole words, longest first, inside text nodes and in the
 * title / placeholder / aria-label attributes; a MutationObserver keeps newly rendered
 * UI translated. Switching language re-translates from the remembered originals.
 */
window.I18N=(function(){
 const LOC={uk:'uk-UA',en:'en-GB',pl:'pl-PL'},D={};
 let lang='uk',re=null,map=null,timer=0,busy=false;
 const CY=/[А-Яа-яІіЇїЄєҐґ]/,TXT=new WeakMap(),ATT=new WeakMap(),ATTRS=['title','placeholder','aria-label'];
 function build(){
  if(lang==='uk'||!D[lang]){re=null;map=null;return}
  map=D[lang];
  const keys=Object.keys(map).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&'));
  re=new RegExp('(?<![\\p{L}\\p{N}])(?:'+keys.join('|')+')(?![\\p{L}\\p{N}])','gu');
 }
 const tr=s=>re?String(s).replace(re,m=>map[m]):s;
 function run(){
  timer=0;if(!document.body)return;obs.disconnect();
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){
   const p=n.parentNode&&n.parentNode.nodeName;if(p==='SCRIPT'||p==='STYLE'||p==='TEXTAREA')continue;
   let r=TXT.get(n);const cur=n.nodeValue;
   if(!r||cur!==r.out)r={o:cur,out:cur};
   if(!CY.test(r.o)&&r.out===r.o)continue;
   const out=tr(r.o);if(out!==cur)n.nodeValue=out;r.out=out;TXT.set(n,r);
  }
  document.querySelectorAll('[title],[placeholder],[aria-label]').forEach(el=>{
   let rec=ATT.get(el);if(!rec){rec={};ATT.set(el,rec)}
   ATTRS.forEach(a=>{if(!el.hasAttribute(a))return;const cur=el.getAttribute(a);let r=rec[a];
    if(!r||cur!==r.out)r={o:cur,out:cur};const out=tr(r.o);if(out!==cur)el.setAttribute(a,out);r.out=out;rec[a]=r});
  });
  const t=document.querySelector('title');if(t){let r=TXT.get(t);if(!r||t.textContent!==r.out)r={o:t.textContent,out:t.textContent};const out=tr(r.o);if(out!==t.textContent)t.textContent=out;r.out=out;TXT.set(t,r)}
  document.documentElement.lang=lang;
  obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
 }
 const obs=new MutationObserver(()=>{if(!timer)timer=setTimeout(run,0)});
 function set(l){lang=D[l]||l==='uk'?l:'uk';build();run()}
 function detect(){const l=String(navigator.language||'uk').toLowerCase();return l.startsWith('pl')?'pl':l.startsWith('en')?'en':'uk'}
 return{add:(l,m)=>{D[l]=Object.assign(D[l]||{},m)},set,tr,detect,loc:()=>LOC[lang],lang:()=>lang};
})();
