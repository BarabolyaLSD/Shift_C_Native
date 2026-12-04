const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=require('./helper').html;
const mk=(pre,cl)=>{const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));
 const saved=[];const dom=new JSDOM(html,{runScripts:'dangerously',virtualConsole:vc,url:'https://x.test/',beforeParse(w){w.localStorage.setItem('wcal3_ui','{"lang":"uk"}');w.confirm=()=>true;if(pre)pre(w);
  if(cl)w.claude={use:async n=>n==='downloads'?{save:async r=>{if(cl==='decline')throw{code:'declined'};saved.push(r);return{status:'saved'}}}:null}}});
 const w=dom.window,d=w.document;return{w,d,errs,saved,$:id=>d.getElementById(id),ev:c=>w.eval(c),fire:(el,e)=>el.dispatchEvent(new w.Event(e,{bubbles:true}))}};
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let T=mk(null,'ok');let{$,ev,fire,d,errs,saved}=T;await sleep(100);
 $('sv').click();
 ev("st.rate=41;V.y=2026;V.m=10;st.days={'2026-11-02':{s:'S1'},'2026-11-03':{s:'S2',x:2},'2026-10-05':{s:'S1'},'2026-11-08':{s:'VAC',h:true}};refresh()");
 ev("ALL.profs.p2=Object.assign(DEF(),{id:'p2',name:'Друга',col:'#e0457b',rate:55,setup:1,days:{'2026-11-04':{s:'S1'}}});");
 $('bkb').click();ok(!$('bm').hidden,'backup modal opens');
 // export file all
 $('bks').value='all';$('bkf').click();await sleep(20);
 ok(saved.length===1&&/\.json$/.test(saved[0].filename)&&typeof saved[0].data==='string','file export via downloads.save with .json');
 const all=JSON.parse(saved[0].data);ok(all.app==='shift-calendar'&&all.kind==='all'&&all.profiles.length===2,'all-profiles backup content');
 $('bks').value='month';$('bkf').click();await sleep(20);
 const mo=JSON.parse(saved[1].data);ok(mo.kind==='month'&&Object.keys(mo.days).length===3&&!('2026-10-05' in mo.days),'month export only Nov days (3)');
 $('bks').value='days';$('bkf').click();await sleep(20);ok(Object.keys(JSON.parse(saved[2].data).days).length===4,'days export all 4 days');
 // storage snapshots
 $('bks').value='profile';$('bkl').click();ok(JSON.parse(T.w.localStorage.getItem('wcal3_bk')).length===1&&/збережено/.test($('bkm').textContent),'snapshot saved to calendar storage');
 ok($('bkL').querySelectorAll('tr').length===1,'snapshot listed');
 // copy text (clipboard missing in jsdom -> fallback textarea)
 $('bkc').click();await sleep(20);ok(!$('bko').hidden&&JSON.parse($('bko').value).kind==='profile'&&/вручну/.test($('bkm').textContent),'copy fallback shows textarea');
 // destroy data then import
 const full=saved[0].data;
 ev("ALL.profs={p1:Object.assign(DEF(),{id:'p1',name:'Нове',setup:1})};ALL.act='p1';st=ALL.profs.p1;refresh()");
 $('bki').value=full;$('bkr').click();ok(!!$('bkgo')&&/Замінити ВСІ/.test($('bkp').textContent),'preview for all-backup with modes');
 ok(/Друга/.test($('bkp').textContent),'preview lists profile names');
 $('bkmode').value='replaceAll';$('bkgo').click();
 ok(Object.keys(ev('ALL.profs')).length===2&&ev('st.days')&&Object.keys(ev('st.days')).length===4&&ev('ALL.profs.p2.rate')===55,'replaceAll restores both profiles with days');
 ok(JSON.parse(T.w.localStorage.getItem('wcal3_bk')).some(b=>/Авто перед імпортом/.test(b.n)),'auto-snapshot before import');
 // add as new
 $('bki').value=full;$('bkr').click();$('bkmode').value='new';$('bkgo').click();ok(Object.keys(ev('ALL.profs')).length===4,'import as new profiles adds 2 (total 4)');
 // days import merge/fill/replace
 ev("st.days={'2026-11-02':{s:'S2'},'2026-11-20':{s:'S1'}}");
 const dayfile=JSON.stringify({app:'shift-calendar',ver:1,kind:'days',at:new Date().toISOString(),profile:{name:'X'},period:'all',days:{'2026-11-02':{s:'S1'},'2026-11-03':{s:'VAC'},'bad':{s:'S1'},'2026-11-05':{x:'abc'}}});
 $('bki').value=dayfile;$('bkr').click();ok(/Об’єднати/.test($('bkp').textContent),'days preview modes');
 $('bkmode').value='fill';$('bkgo').click();ok(ev("st.days['2026-11-02'].s")==='S2'&&ev("st.days['2026-11-03'].s")==='VAC','fill: keeps existing, adds missing');
 ok(!ev("'bad' in st.days")&&!ev("'2026-11-05' in st.days"),'invalid keys/values sanitized');
 $('bki').value=dayfile;$('bkr').click();$('bkmode').value='merge';$('bkgo').click();ok(ev("st.days['2026-11-02'].s")==='S1','merge overwrites collisions, other days kept ('+ev("'2026-11-20' in st.days")+')');
 ok(ev("'2026-11-20' in st.days"),'merge keeps unrelated day');
 $('bki').value=dayfile;$('bkr').click();$('bkmode').value='replace';$('bkgo').click();ok(!ev("'2026-11-20' in st.days")&&ev("st.days['2026-11-03'].s")==='VAC','replace calendar');
 // month replace only that month
 ev("st.days={'2026-10-05':{s:'S1'},'2026-11-20':{s:'S1'}}");
 $('bki').value=JSON.stringify({app:'shift-calendar',ver:1,kind:'month',period:'2026-11',profile:{name:'X'},days:{'2026-11-03':{s:'S2'}}});$('bkr').click();$('bkmode').value='replace';$('bkgo').click();
 ok(ev("'2026-10-05' in st.days")&&!ev("'2026-11-20' in st.days")&&ev("st.days['2026-11-03'].s")==='S2','month replace touches only that month');
 // replaceActive with profile file
 const pf=JSON.stringify(Object.assign(JSON.parse(full),{kind:'profile',profiles:[JSON.parse(full).profiles[1]]}));
 const idA=ev('st.id');$('bki').value=pf;$('bkr').click();$('bkmode').value='replaceActive';$('bkgo').click();
 ok(ev('st.id')===idA&&ev('st.rate')===55&&ev('st.name')==='Друга','replaceActive keeps id, takes data');
 // restore from storage
 $('bkL').querySelector('[data-r]').click();ok(!!$('bkgo'),'restore from storage opens preview');
 // delete snapshot
 const n0=JSON.parse(T.w.localStorage.getItem('wcal3_bk')).length;$('bkL').querySelector('[data-d]').click();ok(JSON.parse(T.w.localStorage.getItem('wcal3_bk')).length===n0-1,'delete snapshot');
 // errors
 for(const [t,m] of [['{oops','не схоже'],[JSON.stringify({app:'other'}),'не є копією'],[JSON.stringify({app:'shift-calendar',kind:'all',profiles:[]}),'немає профілів'],[JSON.stringify({app:'shift-calendar',kind:'days'}),'немає днів']]){$('bki').value=t;$('bkr').click();ok(new RegExp(m).test($('bkm').textContent)&&$('bkp').innerHTML==='','error: '+m)}
 // decline
 const T2=mk(null,'decline');await sleep(100);T2.$('sv').click();T2.$('bkb').click();T2.$('bkf').click();await sleep(30);ok(/скасовано/.test(T2.$('bkm').textContent),'declined save message');
 // no capability (local file) fallback does not crash
 const T3=mk(null,null);await sleep(50);T3.$('sv').click();T3.$('bkb').click();T3.$('bkf').click();await sleep(20);ok(T3.errs.length===0&&T3.$('bkm').textContent.length>0,'local file fallback no crash: '+T3.$('bkm').textContent);
 // file input
 const T4=mk(null,'ok');await sleep(50);T4.$('sv').click();
 const f=new T4.w.File([dayfile],'b.json',{type:'application/json'});Object.defineProperty(T4.$('bkfi'),'files',{value:[f]});T4.fire(T4.$('bkfi'),'change');await sleep(80);
 ok(!!T4.$('bkgo'),'file input read and previewed');
 ok(errs.length===0&&T4.errs.length===0,'no errors '+errs+T4.errs);process.exit(0)})();
