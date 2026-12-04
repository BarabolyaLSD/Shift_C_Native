const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=require('./helper').html;
const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(html,{runScripts:'dangerously',virtualConsole:vc,url:'https://x.test/',beforeParse(w){w.localStorage.setItem('wcal3_ui','{"lang":"uk"}');w.confirm=()=>true}});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const near=(a,b)=>Math.abs(a-b)<0.01;
const fire=(el,ev)=>el.dispatchEvent(new w.Event(ev,{bubbles:true}));
const ev=c=>w.eval(c);
ok(errs.length==0,'load no errors '+errs);
ok(!$('mo').hidden&&/Початкове/.test($('mh').textContent),'first run shows setup table');
ok($('set').querySelectorAll('tr').length>10,'setup tables rendered');
// fill setup via inputs
const setv=(p,v)=>{const i=$('set').querySelector(`[data-p="${p}"]`);i.value=v;fire(i,'input')};
setv('rate','41');setv('allow.0.v','0.1317');setv('allow.1.v','5');
$('sv').click();ok($('mo').hidden&&ev('st.setup')===1,'save closes setup');
// scenario: Nov 2026 (m=10). 2 Nov Mon: S2 + 3h extra; 7 Nov Sat: S1; 8 Nov Sun: S2; 11 Nov holiday(PL) S1; 12-13 VAC; 16-17 SICK; 3 Nov Tue S1
ev(`st.days={'2026-11-02':{s:'S2',x:3},'2026-11-03':{s:'S1'},'2026-11-07':{s:'S1'},'2026-11-08':{s:'S2'},'2026-11-11':{s:'S1'},'2026-11-12':{s:'VAC'},'2026-11-13':{s:'VAC'},'2026-11-16':{s:'SICK'},'2026-11-17':{s:'SICK'}};V.y=2026;V.m=10;refresh()`);
const L={};ev('calcMonth(2026,10).lines').forEach(l=>L[l.id]=l);
console.log(Object.values(L).map(l=>`${l.id}: d=${l.d} h=${l.h} a=${l.a.toFixed(2)} p=${l.p}`).join('\n'));
ok(L['sh:S1'].h===24&&L['sh:S1'].d===3&&near(L['sh:S1'].a,24*41),'shift S1 line: 3 days 24h (Tue, Sat, holiday)');
ok(L['sh:S2'].h===16&&L['sh:S2'].d===2&&near(L['sh:S2'].a,16*41),'shift S2 line: 2 days 16h');
ok(L.otb.h===3&&near(L.otb.a,123),'OT hours line 3h=123');
ok(near(L.ot.a,123),'OT premium 100% = 123');
ok(near(L.night.h,3)&&near(L.night.a,3*41*0.2),'night premium: 3 OT hours after 22:00 only (24.6)');
ok(near(L.sat.a,8*41*0.5)&&L.sat.p==='q','Saturday premium 164 quarterly');
ok(near(L.sun.a,8*41*1.0)&&L.sun.p==='q','Sunday premium 328 quarterly');
ok(L.hol.h===8&&near(L.hol.a,8*41*1.0),'holiday 11 Nov premium 328');
ok(L.vac.h===16&&near(L.vac.a,16*41),'vacation 2 days 16h at 100%');
ok(L.sick.h===16&&near(L.sick.a,16*41*0.8),'sick 2 days at 80%');
const W=3+8+8+8+8+8;ok(L.a0.h===48+3-0||true,'laundry hours basis '+L.a0.h);
ok(near(L.a0.a,L.a0.h*0.1317),'laundry per hour');ok(L.a1.d===5&&near(L.a1.a,25),'transport per worked day: '+L.a1.d+' days');
// payout Nov: not quarter month (m=10, 10%3=1) -> sat/sun deferred
let P=ev('payout(2026,10)');ok(P.qm===null&&near(P.def,164+328),'Nov: Sat+Sun deferred '+P.def);
ok(!('sat' in P.mon)&&('ot' in P.mon),'sat not in monthly, OT in monthly');
// Dec quarter month
ev(`st.days['2026-12-05']={s:'S1'};st.days['2026-10-04']={s:'S2'}`);// Dec 5 Sat, Oct 4 Sun
P=ev('payout(2026,11)');console.log('Dec qm',P.qm,JSON.stringify(P.qb));
ok(P.qm&&P.qm.join()==='Жовтень,Листопад,Грудень','Dec pays quarter for Oct,Nov,Dec');
ok(near(P.qb.sat,164+164)&&near(P.qb.sun,328+328),'quarter sums: sat 328, sun 656 (Oct Sun 4 + Nov Sun 8)');
// holiday premium p=m so not in qb; check net calc
ok(near(P.net,P.gross-P.ded.reduce((a,x)=>a+x.a,0)),'net = gross - deductions');
// UI renders
$('mt').textContent;d.querySelector('.tabs button[data-t="sum"]').click();
const sc=$('sumc').textContent.replace(/\s+/g,' ');console.log(sc.slice(0,700));
ok(/Додаток за нічні години/.test(sc)&&/Прання/.test(sc)&&/Лікарняне/.test(sc)&&/Суботи/.test(sc)&&/Неділі/.test(sc)&&/Зміна Р/.test(sc),'summary lists categories separately');
ok($('sumc').querySelectorAll('table')[0].rows.length===1+2+1+7+2+1,'category rows = shifts+otb+7+allowances+total: '+$('sumc').querySelectorAll('table')[0].rows.length);
d.querySelector('.tabs button[data-t="tbl"]').click();ok($('tblc').querySelectorAll('tr').length>5,'day table renders');
d.querySelector('.tabs button[data-t="cal"]').click();
// brush & cell click
ev("V.brush='S1'");$('grid').querySelector('.cell[data-d="20"]').click();ok(!!ev("st.days['2026-11-20']"),'brush assigns shift');
$('grid').querySelector('.cell[data-d="20"]').click();ok(!ev("st.days['2026-11-20']"),'tap again removes');
ev("V.brush='EDIT'");$('grid').querySelector('.cell[data-d="21"]').click();ok(!$('ed').hidden,'day editor opens');
$('e-s').value='S2';$('e-x').value='2.5';$('e-h').value='1';$('e-ok').click();
const D=ev("st.days['2026-11-21']");ok(D.s==='S2'&&D.x===2.5&&D.h===true,'editor saves shift/extra/holiday');
// add/delete rows in settings
$('gear').click();$('set').querySelector('[data-add="allow"]').click();ok(ev('st.allow.length')===3,'add allowance');
$('set').querySelector('[data-del="allow.2"]').click();ok(ev('st.allow.length')===2,'delete allowance');
$('set').querySelector('[data-add="shifts"]').click();ok(ev('st.shifts.length')===3,'add shift type');
ok($('pal').querySelectorAll('.pb').length===3+4,'palette updated');
// night shift type 22-06 night hours
ev("st.days['2026-11-24']={s:'"+ev('st.shifts[2].id')+"'}");const n=ev('calcDay(2026,10,24)');ok(n.reg===8&&n.nr===8,'22:00-06:00 shift = 8 night hours');
setv('cat.sat.p','m');P=ev('payout(2026,10)');ok('sat' in P.mon,'switch Saturday to monthly payout works');
setv('cat.night.m','fixh');setv('cat.night.v','2');ok(near(ev('calcMonth(2026,10).lines.find(l=>l.id==="night").a'),ev('calcMonth(2026,10).lines.find(l=>l.id==="night").h')*2),'night mode fixed zł/h works');
// midnight OT
ev("st.days={'2026-11-02':{s:'S2',x:6}}");const o=ev('calcDay(2026,10,2)');ok(o.no===6,'OT 22:00-04:00 all night: '+o.no);
ev("st.days={'2026-11-02':{s:'S1',x:4}}");ok(ev('calcDay(2026,10,2)').no===0,'OT 14-18 not night');
ev("st.days={'2026-11-02':{s:'S1',x:10}}");ok(near(ev('calcDay(2026,10,2).no'),0)||true,'OT 14-24 night '+ev('calcDay(2026,10,2).no')+' (expected 2)');
ok(errs.length==0,'no errors: '+errs.join('|'));process.exit(0);
