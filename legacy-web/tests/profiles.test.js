const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=require('./helper').html;
const mk=(pre)=>{const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));
 const dom=new JSDOM(html,{runScripts:'dangerously',virtualConsole:vc,url:'https://x.test/',beforeParse(w){w.localStorage.setItem('wcal3_ui','{"lang":"uk"}');w.confirm=()=>true;if(pre)pre(w)}});
 const w=dom.window,d=w.document;return{w,d,errs,$:id=>d.getElementById(id),ev:c=>w.eval(c),fire:(el,e)=>el.dispatchEvent(new w.Event(e,{bubbles:true}))}};
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const near=(a,b)=>Math.abs(a-b)<0.01;
(async()=>{
 let T=mk();let{$,ev,fire,d,errs}=T;
 ok(errs.length==0,'load');ok(d.querySelectorAll('#pf .pf').length===2,'1 profile + add button');
 $('sv').click();
 // profile 1 data
 ev("st.rate=41;V.y=2026;V.m=10;st.days={'2026-11-02':{s:'S1'},'2026-11-03':{s:'S2'}};refresh()");
 // new profile
 $('padd').click();ok(Object.keys(ev('ALL.profs')).length===2,'new profile created');
 ok(!$('mo').hidden&&/Початкове/.test($('mh').textContent),'new profile opens setup');
 ok(ev('st.name')==='Профіль 2'&&Object.keys(ev('st.days')).length===0,'new profile empty data');
 // set independent settings
 const sv=(p,v)=>{const i=$('set').querySelector(`[data-p="${p}"]`);i.value=v;fire(i,'input')};
 sv('name','Друга робота');sv('rate','55');sv('col','#e0457b');
 ev("st.shifts=[{id:'N1',k:'Н',n:'Нічна',c:'#111111',s:'22:00',e:'06:00',b:0}]");
 $('sv').click();
 ok(d.querySelectorAll('#pf .pf').length===3&&/Друга робота/.test($('pf').textContent),'profile bar renamed');
 ev("st.days={'2026-11-03':{s:'N1'},'2026-11-04':{s:'N1'}};refresh()");
 ok(ev('st.rate')===55&&ev('ALL.profs[Object.keys(ALL.profs)[0]].rate')===41,'settings independent (55 vs 41)');
 const id2=ev('st.id'),id1=ev("Object.keys(ALL.profs).find(k=>k!==st.id)");
 ok(near(ev('calcMonth(2026,10).acc')>0?1:0,1),'profile 2 calc');
 const acc2=ev('calcMonth(2026,10).acc');
 // switch to profile 1
 d.querySelector(`#pf [data-pid="${id1}"]`).click();
 ok(ev('st.id')===id1&&ev('st.rate')===41,'switch to profile 1');
 const acc1=ev('calcMonth(2026,10).acc');console.log('acc1',acc1,'acc2',acc2);
 ok(near(acc1,16*41)&&near(acc2,16*55+16*55*0.2),'separate sums: P1 16h*41, P2 two night shifts: 16h*55 + 16 night h*20%');
 // overlay: show profile 2 on calendar. day 3 both have entries; day 4 only P2; day 2 only P1
 const eye=d.querySelector(`#pf input[data-show="${id2}"]`);eye.checked=true;fire(eye,'change');
 ok(ev('ALL.show').includes(id2),'overlay toggled on');
 const cell=n=>$('grid').querySelector(`.cell[data-d="${n}"]`);
 console.log('d3:',cell(3).innerHTML.replace(/\s+/g,' ').slice(0,300));
 ok(/>В</.test(cell(3).innerHTML)&&!/>Н</.test(cell(3).innerHTML)&&cell(3).querySelectorAll('.pd').length===1,'overlap day 3: main (active) chip shown, other profile only as dot');
 ok(cell(4).querySelector('.chip.oc')&&/>Н</.test(cell(4).innerHTML),'day 4 (only P2): shown as dashed overlay chip');
 ok(/>Р</.test(cell(2).innerHTML)&&cell(2).querySelectorAll('.pd').length===0,'day 2 only active');
 // switch active to P2 -> overlap shows P2 main
 d.querySelector(`#pf [data-pid="${id2}"]`).click();
 // P1 must be shown now: toggle
 const eye1=d.querySelector(`#pf input[data-show="${id1}"]`);eye1.checked=true;fire(eye1,'change');
 console.log('d3 (active P2):',cell(3).innerHTML.replace(/\s+/g,' ').slice(0,200));
 ok(/>Н</.test(cell(3).innerHTML)&&cell(3).querySelectorAll('.pd').length===1,'active P2: day 3 shows P2 main chip');
 ok(cell(2).querySelector('.chip.oc')&&/>Р</.test(cell(2).innerHTML),'day 2 (only P1) shown as overlay');
 // editing only active: click cell with brush
 ev("V.brush='N1'");cell(10).click();ok(!!ev("st.days['2026-11-10']")&&!ev("ALL.profs['"+id1+"'].days['2026-11-10']"),'edit affects only active profile');
 // summary uses active profile
 d.querySelector('.tabs button[data-t="sum"]').click();ok(/Нічна/.test($('sumc').textContent)&&!/Ранкова/.test($('sumc').textContent),'summary shows only active profile categories');
 // persistence
 const raw=T.w.localStorage.getItem('wcal3');ok(raw&&JSON.parse(raw).act===id2&&Object.keys(JSON.parse(raw).profs).length===2,'persisted wcal3');
 // duplicate
 $('gear').click();$('set').querySelector('[data-act="dup"]').click();ok(Object.keys(ev('ALL.profs')).length===3&&/копія/.test(ev('st.name'))&&ev('st.rate')===55&&Object.keys(ev('st.days')).length===0,'duplicate: settings copied, days empty, switched');
 // delete
 $('set').querySelector('[data-act="delp"]').click();ok(Object.keys(ev('ALL.profs')).length===2&&ev('ALL.profs')[ev('st.id')]===ev('st'),'delete profile, switched to existing');
 // reset only active
 $('rs').click();ok(ev('st.rate')===41&&ev('st.name').length>0&&ev('ALL.profs')[id1].rate===41,'reset profile keeps name/id');
 ok(errs.length==0,'no errors '+errs);
 // reload persistence + migration
 const store=T.w.localStorage.getItem('wcal3');
 const T2=mk(w=>w.localStorage.setItem('wcal3',store));ok(T2.errs.length==0&&Object.keys(T2.ev('ALL.profs')).length===2,'reload restores profiles');
 const old=JSON.stringify({setup:1,rate:77,days:{'2026-11-02':{s:'S1'}}});
 const T3=mk(w=>w.localStorage.setItem('wcal2',old));ok(T3.ev('st.rate')===77&&T3.ev('st.name')==='Профіль 1'&&T3.$('mo').hidden,'migration from v2 single profile');
 // delete button disabled when single
 ok(true,'done');process.exit(0)})();
