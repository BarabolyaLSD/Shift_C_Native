const _cf=window.confirm.bind(window);window.confirm=m=>_cf(I18N.tr(m));
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0');
const F=n=>(+n||0).toLocaleString(I18N.loc(),{minimumFractionDigits:2,maximumFractionDigits:2});
const H=n=>(Math.round((+n||0)*100)/100).toLocaleString(I18N.loc());
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MN=['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'];
const DN=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'];
const CK=['ot','sat','sun','hol','night','vac','sick'];
const CL={ot:'Понаднормові (додаткові) години',sat:'Субота',sun:'Неділя',hol:'Святковий день',night:'Нічні години',vac:'Відпустка',sick:'Лікарняне'};
const MODE={prem:{pct:'ставка + %',fixh:'+ zł за годину',fixd:'+ zł за день'},abs:{pct:'% від ставки',fixh:'zł за годину',fixd:'zł за день'}};
const PAY={m:'щомісяця',q:'раз на 3 міс.'};
const LO=['ot','night','sat','sun','hol','vac','sick'];
const LNM={ot:'Додаток до понаднормових',night:'Додаток за нічні години',sat:'Суботи (надбавка)',sun:'Неділі (надбавка)',hol:'Свята (надбавка)',vac:'Відпустка',sick:'Лікарняне'};

const DEF=()=>({name:'Профіль 1',col:'#2f6fed',setup:0,rate:41,nS:'22:00',nE:'06:00',vh:8,qo:2,easter:1,hol:'01-01,01-06,05-01,05-03,08-15,11-01,11-11,12-24,12-25,12-26',
 cat:{ot:{v:100,m:'pct',p:'m'},sat:{v:50,m:'pct',p:'q'},sun:{v:100,m:'pct',p:'q'},hol:{v:100,m:'pct',p:'m'},night:{v:20,m:'pct',p:'m'},vac:{v:100,m:'pct',p:'m'},sick:{v:80,m:'pct',p:'m'}},
 shifts:[{id:'S1',k:'Р',n:'Ранкова',c:'#3b82f6',s:'06:00',e:'14:00',b:0},{id:'S2',k:'В',n:'Вечірня',c:'#8b5cf6',s:'14:00',e:'22:00',b:0}],
 allow:[{n:'Прання',m:'hour',v:0,p:'m',sc:'all'},{n:'Транспортний додаток',m:'day',v:0,p:'m',sc:'all'}],bonus:{},ded:[{n:'Податок PIT',m:'%',v:12},{n:'Внески ZUS',m:'%',v:13.71},{n:'Zdrowotna',m:'%',v:9}],days:{}});
const PC=['#2f6fed','#e0457b','#16a34a','#f59e0b','#8b5cf6','#0ea5e9'];
let ALL=null;
try{const a=JSON.parse(localStorage.getItem('wcal3')||'null');if(a&&a.profs&&Object.keys(a.profs).length){Object.keys(a.profs).forEach(id=>{a.profs[id]=Object.assign(DEF(),a.profs[id],{id})});if(!a.profs[a.act])a.act=Object.keys(a.profs)[0];a.show=(a.show||[]).filter(id=>a.profs[id]);ALL=a}}catch(e){}
if(!ALL){let o=DEF();try{const s0=JSON.parse(localStorage.getItem('wcal2')||'null');if(s0)o=Object.assign(DEF(),s0)}catch(e){}o.id='p1';ALL={act:'p1',show:[],profs:{p1:o}}}
let st=ALL.profs[ALL.act];
const save=()=>{try{localStorage.setItem('wcal3',JSON.stringify(ALL))}catch(e){}};
const now=new Date();let V={y:now.getFullYear(),m:now.getMonth(),brush:(st.shifts[0]||{}).id||'OFF',tab:'cal'};
const dk=(y,m,d)=>y+'-'+pad(m+1)+'-'+pad(d);

/* свята */
const HC={};
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da)}
function isHol(y,m,d){const key=y+'|'+st.hol+'|'+st.easter;if(!HC[key]){const s=new Set(String(st.hol).split(/[ ,;]+/).filter(Boolean));
  if(st.easter){const e=easter(y);[0,1,49,60].forEach(n=>{const t=new Date(e);t.setDate(t.getDate()+n);s.add(pad(t.getMonth()+1)+'-'+pad(t.getDate()))})}HC[key]=s}
 return HC[key].has(pad(m+1)+'-'+pad(d))}

/* час і ніч */
const tm=s=>{const a=String(s||'0:0').split(':');return(+a[0]||0)*60+(+a[1]||0)};
function nightOv(a,len){const b=a+len,N1=tm(st.nS),N2=tm(st.nE);let t=0;
 for(let k=-1;k<=2;k++){const w1=N1+1440*k,w2=N1>N2?N2+1440*(k+1):N2+1440*k;t+=Math.max(0,Math.min(b,w2)-Math.max(a,w1))}return t/60}

/* підрахунок дня */
function calcDay(y,m,d){const D=st.days[dk(y,m,d)]||{},dow=new Date(y,m,d).getDay();
 const hol=D.h!=null?!!D.h:isHol(y,m,d),kind=hol?'hol':dow===0?'sun':dow===6?'sat':'wd';
 const o={kind,hol,s:D.s||'',reg:0,x:0,nr:0,no:0,vac:0,sick:0},sh=st.shifts.find(z=>z.id===D.s);let xs=480;
 if(sh){const a=tm(sh.s),dur=((tm(sh.e)-a+1440)%1440)||1440;o.reg=Math.max(0,dur/60-(+sh.b||0)/60);o.nr=Math.min(o.reg,nightOv(a,dur));xs=a+dur}
 else if(D.s==='VAC')o.vac=+st.vh||0;else if(D.s==='SICK')o.sick=+st.vh||0;
 if((+D.x>0)&&(sh||!D.s||D.s==='OFF')){o.x=+D.x;o.no=nightOv(xs,o.x*60)}
 return o}

/* додаток за місяць: правило (кожного місяця / лише у вибрані) + ручне значення для конкретного місяця */
function allowAmt(a,M,mk){const v=+a.v||0,base=a.sc==='sel'?0:a.m==='month'?v:a.m==='day'?v*M.days:v*M.work,ov=a.ov&&a.ov[mk];return{base,ov:ov==null?null:+ov,amt:ov==null?base:(+ov||0)}}
/* підрахунок місяця: кожна категорія — окремий рядок (дні, години, сума) */
function calcMonth(y,m){const r=+st.rate||0,n=new Date(y,m+1,0).getDate();
 const LN={},ord=[],g=(id,name,p)=>{ord.push(id);LN[id]={id,n:name,p:p||'m',d:0,h:0,a:0,_d:new Set()}};
 st.shifts.forEach(x=>g('sh:'+x.id,'Зміна '+x.k+' · '+x.n,'m'));
 g('otb','Понаднормові години (за ставкою)','m');
 LO.forEach(k=>g(k,LNM[k],st.cat[k].p));
 st.allow.forEach((a,i)=>g('a'+i,a.n,a.p||'m'));
 const M={h:{wd:0,sat:0,sun:0,hol:0,night:0,ot:0,vac:0,sick:0},days:0,work:0,rows:[]};
 const P=(k,h)=>{const q=st.cat[k];return h<=0?0:q.m==='pct'?h*r*q.v/100:q.m==='fixh'?h*q.v:q.v};
 for(let d=1;d<=n;d++){const o=calcDay(y,m,d);let ds=0;const W=o.reg+o.x,nt=o.nr+o.no;
  const A=(id,h,a)=>{const l=LN[id];if(!l)return;l.h+=h;l.a+=a;l._d.add(d);ds+=a};
  if(o.reg>0){M.days++;M.h[o.kind]+=o.reg;A('sh:'+o.s,o.reg,o.reg*r)}
  if(o.x>0){M.h.ot+=o.x;A('otb',o.x,o.x*r);A('ot',o.x,P('ot',o.x))}
  if(W>0&&o.kind!=='wd')A(o.kind,W,P(o.kind,W));
  if(nt>0){M.h.night+=nt;A('night',nt,P('night',nt))}
  if(o.vac>0){M.h.vac+=o.vac;A('vac',o.vac,P('vac',o.vac))}
  if(o.sick>0){M.h.sick+=o.sick;A('sick',o.sick,P('sick',o.sick))}
  M.work+=W;if(ds>0||o.s)M.rows.push({d,o,ds})}
 const mk=y+'-'+pad(m+1);
 st.allow.forEach((a,i)=>{const l=LN['a'+i];l.h=M.work;l.d=M.days;l.a=allowAmt(a,M,mk).amt});
 (st.bonus[mk]||[]).forEach(b=>{const id='b:'+b.n;if(!LN[id])g(id,b.n,b.p||'m');LN[id].a+=+b.v||0});
 M.lines=ord.map(id=>{const l=LN[id];if(l._d.size)l.d=l._d.size;return l});
 M.acc=M.lines.reduce((x,l)=>x+l.a,0);return M}

/* виплата: щомісячні рядки + квартальні раз на 3 місяці */
function payout(y,m){const M=calcMonth(y,m),mon={},qb={},qn={};let qm=null;
 M.lines.forEach(l=>{if(l.p==='m')mon[l.id]=l.a});
 if(m%3===+st.qo){qm=[];for(let i=2;i>=0;i--){let yy=y,mm=m-i;if(mm<0){mm+=12;yy--}qm.push(MN[mm]);const X=i?calcMonth(yy,mm):M;X.lines.forEach(l=>{if(l.p==='q'){qb[l.id]=(qb[l.id]||0)+l.a;qn[l.id]=l.n}})}}
 const s=o=>Object.values(o).reduce((a,b)=>a+b,0),gross=s(mon)+s(qb);
 const def=M.lines.filter(l=>l.p==='q').reduce((a,l)=>a+l.a,0);
 const ded=st.ded.map(d=>({n:d.n,a:d.m==='%'?r2(gross*(+d.v||0)/100):+d.v||0}));
 return{M,mon,qb,qn,qm,gross,def,ded,net:gross-ded.reduce((a,x)=>a+x.a,0)}}

/* календар */
function ent(P,k){const D=P.days[k];if(!D||!D.s)return null;const sh=P.shifts.find(z=>z.id===D.s);return sh?{t:sh.k,c:sh.c}:D.s==='VAC'?{t:'Від',c:'#22a06b'}:D.s==='SICK'?{t:'Лік',c:'#e5a50a'}:null}
function renderCal(){const{y,m}=V,off=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
 const vis=ALL.show.filter(id=>id!==ALL.act&&ALL.profs[id]).map(id=>ALL.profs[id]);
 const dot=x=>`<i class="pd" style="background:${x.P.col}" title="${esc(x.P.name)}"></i>`;
 $('mt').textContent=MN[m]+' '+y;let h=DN.map(d=>`<div class="hd">${d}</div>`).join('');
 for(let i=0;i<off;i++)h+='<div></div>';
 for(let d=1;d<=n;d++){const k=dk(y,m,d),o=calcDay(y,m,d),mine=ent(st,k),oth=vis.map(P=>({P,e:ent(P,k)})).filter(x=>x.e);let chip='';
  if(mine)chip=`<span class="chip" style="background:${mine.c}">${esc(mine.t)}</span>`+oth.map(dot).join('');
  else chip=oth.slice(0,2).map(x=>`<span class="chip oc" style="background:${x.e.c};border:2px dashed ${x.P.col}" title="${esc(x.P.name)}">${esc(x.e.t)}</span>`).join('')+oth.slice(2).map(dot).join('');
  const td=now.getFullYear()===y&&now.getMonth()===m&&now.getDate()===d;
  h+=`<div class="cell${o.kind!=='wd'?' we':''}${td?' td':''}" data-d="${d}"><div class="dn${o.hol?' hl':''}">${d}</div>${chip}${o.x>0?`<span class="xb">+${H(o.x)}</span>`:''}</div>`}
 $('grid').innerHTML=h;const P=payout(y,m);
 $('ms').innerHTML=`<b style="color:${esc(st.col)}">● ${esc(st.name)}</b><br><b>Відпрацьовано:</b> ${H(P.M.work)} год (${P.M.days} змін) · відпустка/лікарняне ${H(P.M.h.vac+P.M.h.sick)} год<br><b>Нараховано:</b> ${F(P.M.acc)} zł · <b>До виплати:</b> ${F(P.gross)} zł · <b>Нетто:</b> ${F(P.net)} zł`+(P.def>0?`<br><span class="tag">Відкладено до квартальної виплати: ${F(P.def)} zł</span>`:'')+(P.qm?`<br><span class="ok">Цього місяця квартальна виплата за ${P.qm.join(', ')}</span>`:'')+(vis.length?`<br><span class="tag">На календарі також: ${vis.map(P=>esc(P.name)).join(', ')} (у разі збігу днів показано вибраний профіль)</span>`:'')}
function renderPal(){const B=st.shifts.map(s=>[s.id,s.k,s.c,s.n]).concat([['OFF','—','#94a3b8','Вихідний'],['VAC','Від','#22a06b','Відпустка'],['SICK','Лік','#e5a50a','Лікарняне'],['EDIT','✎','#475569','Деталі дня']]);
 $('pal').innerHTML=B.map(([id,k,c,n])=>`<button class="pb${V.brush===id?' on':''}" data-b="${id}" style="--c:${c}"><i>${esc(k)}</i><small>${esc(n)}</small></button>`).join('')}

/* підсумки */
function renderSum(){const{y,m}=V,P=payout(y,m),M=P.M,q=Math.floor(m/3);
 const A=(f,t)=>{const R={};for(let i=f;i<=t;i++)calcMonth(y,i).lines.forEach(l=>{const o=R[l.id]||(R[l.id]={d:0,h:0,a:0,n:l.n,p:l.p,ms:[]});o.d+=l.d;o.h+=l.h;o.a+=l.a;if(l.a)o.ms.push(i)});return R};
 const MO=A(m,m),QU=A(q*3,q*3+2),YR=A(0,11);
 const cell=o=>o&&(o.a||o.h)?`${H(o.h)} год · ${o.d} дн<br><b>${F(o.a)} zł</b>`:'<span class="tag">—</span>';
 const sum=R=>Object.values(R).reduce((x,o)=>x+o.a,0);
 const rows=M.lines.map(l=>({id:l.id,n:l.n,p:l.p}));Object.keys(YR).forEach(id=>{if(!rows.some(r=>r.id===id))rows.push({id,n:YR[id].n,p:YR[id].p})});
 const rws=rows.filter(r=>!r.id.startsWith('b:')||(YR[r.id]&&Math.abs(YR[r.id].a)>0.0001));
 let h=`<div class="row" style="margin:0 0 6px"><button class="sm" id="bnb2">🎁 Премії та додатки за місяць</button></div><div class="card sc"><b>Підрахунок по категоріях</b><table><tr><th>Категорія</th><th class="n">${MN[m]}</th><th class="n">Квартал ${q+1}</th><th class="n">Рік ${y}</th></tr>`+
 rws.map(l=>`<tr><td>${esc(l.n)}<br><span class="tag">виплата: ${PAY[l.p]}</span>${l.id.startsWith('b:')?'<br>'+(YR[l.id].ms||[]).map(i=>`<button class="sm" data-bm="${i}">✎ ${MN[i]}</button>`).join(' '):''}</td><td class="n">${cell(MO[l.id])}</td><td class="n">${cell(QU[l.id])}</td><td class="n">${cell(YR[l.id])}</td></tr>`).join('')+
 `<tr class="t"><td>Разом нараховано</td><td class="n">${F(sum(MO))} zł</td><td class="n">${F(sum(QU))} zł</td><td class="n">${F(sum(YR))} zł</td></tr></table></div>`;
 const nm=id=>(M.lines.find(l=>l.id===id)||{}).n||P.qn[id]||id,s2=o=>Object.values(o).reduce((a,b)=>a+b,0);
 h+=`<div class="card sc"><b>Виплата за ${MN[m]}</b><table>
 <tr><td>Щомісячна частина</td><td class="n">${F(s2(P.mon))} zł</td></tr>`+
 (P.qm?`<tr><td>Квартальна виплата за ${P.qm.join(', ')}<br><span class="tag">${Object.keys(P.qb).map(k=>nm(k)+': '+F(P.qb[k])).join(' · ')||'—'}</span></td><td class="n">${F(s2(P.qb))} zł</td></tr>`:`<tr><td>Квартальна виплата</td><td class="n tag">не цього місяця (відкладено ${F(P.def)} zł)</td></tr>`)+
 `<tr class="t"><td>Брутто до виплати</td><td class="n">${F(P.gross)} zł</td></tr>${P.ded.map(d=>`<tr><td>− ${esc(d.n)}</td><td class="n">${F(d.a)} zł</td></tr>`).join('')}<tr class="t net"><td>Нетто</td><td class="n">${F(P.net)} zł</td></tr></table>
 <p class="tag">Відрахування тут — прості відсотки від брутто (спрощено). Точний розрахунок ZUS/PIT — у планах.</p></div>`;
 let T=[0,0,0];const yr=[...Array(12).keys()].map(i=>{const p=payout(y,i);T[0]+=p.M.acc;T[1]+=p.gross;T[2]+=p.net;return`<tr${i===m?' class="t"':''}><td>${MN[i]}</td><td class="n">${F(p.M.acc)}</td><td class="n">${F(p.gross)}${p.qm?' ★':''}</td><td class="n">${F(p.net)}</td></tr>`}).join('');
 h+=`<div class="card sc"><b>Рік ${y}</b> <span class="tag">★ — місяць квартальної виплати</span><table><tr><th>Місяць</th><th class="n">Нараховано</th><th class="n">До виплати</th><th class="n">Нетто</th></tr>${yr}<tr class="t"><td>Разом</td><td class="n">${F(T[0])}</td><td class="n">${F(T[1])}</td><td class="n">${F(T[2])}</td></tr></table></div>`;
 $('sumc').innerHTML=h;$('bnb2').onclick=openBn}
function renderTbl(){const M=calcMonth(V.y,V.m),KN={wd:'будень',sat:'субота',sun:'неділя',hol:'свято'};
 $('tblc').innerHTML=`<table><tr><th>Дата</th><th>Тип</th><th>Зміна</th><th class="n">Год</th><th class="n">Понадн.</th><th class="n">Нічні</th><th class="n">Нараховано</th></tr>`+
 M.rows.map(({d,o,ds})=>{const sh=st.shifts.find(z=>z.id===o.s);return`<tr><td>${pad(d)}.${pad(V.m+1)} ${DN[(new Date(V.y,V.m,d).getDay()+6)%7]}</td><td>${KN[o.kind]}</td><td>${sh?esc(sh.k):o.s==='VAC'?'Відп.':o.s==='SICK'?'Лік.':'—'}</td><td class="n">${H(o.reg+o.vac+o.sick)}</td><td class="n">${H(o.x)}</td><td class="n">${H(o.nr+o.no)}</td><td class="n">${F(ds)}</td></tr>`}).join('')+
 `<tr class="t"><td colspan="3">Разом (без додатків)</td><td class="n">${H(M.work+M.h.vac+M.h.sick)}</td><td class="n">${H(M.h.ot)}</td><td class="n">${H(M.h.night)}</td><td class="n">${F(M.lines.filter(l=>!/^a\d/.test(l.id)).reduce((x,l)=>x+l.a,0))}</td></tr></table>`}
function refresh(){renderPf();renderCal();renderPal();if(V.tab==='sum')renderSum();if(V.tab==='tbl')renderTbl()}

/* налаштування */
function renderSet(){const c=st,inp=(p,v,ty,ex)=>`<input data-p="${p}" type="${ty||'number'}" value="${esc(v)}" ${ex===undefined?'step="0.01"':ex}>`;
 const sel=(p,v,o)=>`<select data-p="${p}">${Object.entries(o).map(([k,l])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${l}</option>`).join('')}</select>`;
 let h=`<h3>Профіль</h3><div class="g"><label>Назва${inp('name',c.name,'text','')}</label><label>Колір${inp('col',c.col,'color','')}</label></div><div class="row"><button class="sm" data-act="dup">Дублювати налаштування в новий профіль</button><button class="sm" data-act="delp"${Object.keys(ALL.profs).length<2?' disabled':''}>Видалити профіль</button></div><h3>Основне</h3><div class="g"><label>Основна ставка, zł/год${inp('rate',c.rate)}</label><label>Ніч з${inp('nS',c.nS,'time','')}</label><label>Ніч до${inp('nE',c.nE,'time','')}</label><label>Годин за день відпустки/лікарняного${inp('vh',c.vh)}</label><label>Квартальна виплата${sel('qo',c.qo,{0:'Перший місяць кварталу',1:'Другий місяць кварталу',2:'Третій місяць (кінець кварталу)'})}</label></div>`;
 h+=`<h3>Ставки й надбавки</h3><div class="sc"><table><tr><th>Параметр</th><th>Значення</th><th>Спосіб підрахунку</th><th>Виплата</th></tr>`+CK.map(k=>{const q=c.cat[k],ab=k==='vac'||k==='sick';return`<tr><td>${CL[k]}</td><td>${inp('cat.'+k+'.v',q.v)}</td><td>${sel('cat.'+k+'.m',q.m,ab?MODE.abs:MODE.prem)}</td><td>${sel('cat.'+k+'.p',q.p,PAY)}</td></tr>`}).join('')+`</table></div>`;
 h+=`<h3>Типи змін</h3><div class="sc"><table><tr><th>Код</th><th>Назва</th><th>Колір</th><th>Початок</th><th>Кінець</th><th>Перерва, хв</th><th></th></tr>`+c.shifts.map((s,i)=>`<tr><td>${inp('shifts.'+i+'.k',s.k,'text','maxlength="3" style="min-width:44px"')}</td><td>${inp('shifts.'+i+'.n',s.n,'text','')}</td><td>${inp('shifts.'+i+'.c',s.c,'color','')}</td><td>${inp('shifts.'+i+'.s',s.s,'time','')}</td><td>${inp('shifts.'+i+'.e',s.e,'time','')}</td><td>${inp('shifts.'+i+'.b',s.b,'number','step="5"')}</td><td><button data-del="shifts.${i}">✕</button></td></tr>`).join('')+`</table></div><button class="sm" data-add="shifts">+ тип зміни</button>`;
 h+=`<h3>Додатки до зарплати</h3><div class="sc"><table><tr><th>Назва</th><th>Спосіб</th><th>Сума, zł</th><th>Діє</th><th>Виплата</th><th></th></tr>`+c.allow.map((a,i)=>`<tr><td>${inp('allow.'+i+'.n',a.n,'text','')}</td><td>${sel('allow.'+i+'.m',a.m,{month:'за місяць',day:'за відпрацьований день',hour:'за відпрацьовану годину'})}</td><td>${inp('allow.'+i+'.v',a.v)}</td><td>${sel('allow.'+i+'.sc',a.sc||'all',{all:'кожного місяця',sel:'лише у вибрані місяці'})}</td><td>${sel('allow.'+i+'.p',a.p||'m',PAY)}</td><td><button data-del="allow.${i}">✕</button></td></tr>`).join('')+`</table></div><button class="sm" data-add="allow">+ додаток</button><p class="tag">Суму додатка чи премії за конкретний місяць вказуйте у вікні «🎁 Премії та додатки» над календарем.</p>`;
 h+=`<h3>Премії та одноразові виплати</h3>`+bonusRows(inp,sel);
 h+=`<h3>Відрахування</h3><div class="sc"><table><tr><th>Назва</th><th>Спосіб</th><th>Значення</th><th></th></tr>`+c.ded.map((a,i)=>`<tr><td>${inp('ded.'+i+'.n',a.n,'text','')}</td><td>${sel('ded.'+i+'.m',a.m,{'%':'% від брутто','zł':'фіксована сума, zł'})}</td><td>${inp('ded.'+i+'.v',a.v)}</td><td><button data-del="ded.${i}">✕</button></td></tr>`).join('')+`</table></div><button class="sm" data-add="ded">+ відрахування</button>`;
 h+=`<h3>Свята</h3><div class="g"><label>Дати (ММ-ДД через кому)${inp('hol',c.hol,'text','')}</label><label><span><input data-p="easter" type="checkbox"${c.easter?' checked':''} style="width:auto"> Великдень, Зелені свята, Boże Ciało (PL)</span></label></div><p class="tag">Свято можна також позначити вручну для будь-якого дня (✎).</p>`;
 $('set').innerHTML=h}
function bonusRows(inp,sel){const e=[];Object.keys(st.bonus).sort().forEach(k=>st.bonus[k].forEach((b,i)=>e.push([k,i,b])));
 return `<div class="sc"><table>${e.length?'<tr><th>Місяць</th><th>Назва</th><th>Сума, zł</th><th>Виплата</th><th></th></tr>':''}${e.map(([k,i,b])=>`<tr><td>${esc(MN[+k.slice(5)-1])} ${esc(k.slice(0,4))}</td><td>${inp('bonus.'+k+'.'+i+'.n',b.n,'text','')}</td><td>${inp('bonus.'+k+'.'+i+'.v',b.v)}</td><td>${sel('bonus.'+k+'.'+i+'.p',b.p||'m',PAY)}</td><td><button data-bdel="${k}.${i}">✕</button></td></tr>`).join('')}</table></div>${e.length?'':'<span class="tag">Премій ще немає.</span>'}<div class="row"><select id="bsm">${MN.map((n,i)=>`<option value="${i}"${i===V.m?' selected':''}>${n}</option>`).join('')}</select><input id="bsy" type="number" value="${V.y}" style="width:90px"><button class="sm" data-badd="1">+ премія</button></div>`}
function openSet(first){$('mh').textContent=first?'Початкове налаштування':'Налаштування';$('sv').textContent=first?'Зберегти й почати':'Готово';renderSet();$('mo').hidden=false}
$('set').oninput=e=>{const t=e.target,p=t.dataset.p;if(!p)return;const a=p.split('.'),l=a.pop();let o=st;a.forEach(k=>o=o[k]);
 o[l]=t.type==='checkbox'?(t.checked?1:0):typeof o[l]==='number'?(parseFloat(t.value)||0):t.value;save();refresh()};
$('set').onclick=e=>{const t=e.target,A=t.dataset.add,D=t.dataset.del,X=t.dataset.act;
 if(t.dataset.bdel){const[k,i]=t.dataset.bdel.split('.');st.bonus[k].splice(+i,1);if(!st.bonus[k].length)delete st.bonus[k];save();renderSet();refresh();return}
 if(t.dataset.badd){const mk=(parseInt($('bsy').value)||V.y)+'-'+pad(+$('bsm').value+1);(st.bonus[mk]=st.bonus[mk]||[]).push({n:'Премія',v:0,p:'m'});save();renderSet();refresh();return}
 if(X==='dup'){const c=JSON.parse(JSON.stringify(st));c.id='p'+Date.now().toString(36);c.name=st.name+' (копія)';c.days={};c.col=PC[Object.keys(ALL.profs).length%PC.length];ALL.profs[c.id]=c;swp(c.id);return}
 if(X==='delp'){if(!confirm('Видалити профіль «'+st.name+'» разом з його даними?'))return;const id=st.id;delete ALL.profs[id];ALL.show=ALL.show.filter(x=>x!==id);swp(Object.keys(ALL.profs)[0]);return}
 if(A){st[A].push(A==='shifts'?{id:'S'+Date.now().toString(36),k:'Н',n:'Нова зміна',c:'#f59e0b',s:'22:00',e:'06:00',b:0}:A==='allow'?{n:'Додаток',m:'month',v:0,p:'m',sc:'all'}:{n:'Відрахування',m:'%',v:0});save();renderSet();refresh()}
 if(D){const[k,i]=D.split('.');const x=st[k].splice(+i,1)[0];if(k==='shifts')Object.keys(st.days).forEach(d=>{if(st.days[d].s===x.id)delete st.days[d].s});save();renderSet();refresh()}};
$('sv').onclick=()=>{st.setup=1;save();$('mo').hidden=true;refresh()};
$('rs').onclick=()=>{if(confirm('Скинути налаштування й дані цього профілю?')){const o=DEF();o.id=st.id;o.name=st.name;o.col=st.col;ALL.profs[st.id]=o;st=o;save();renderSet();refresh()}};

/* профілі */
function swp(id){ALL.act=id;st=ALL.profs[id];V.brush=(st.shifts[0]||{}).id||'OFF';save();refresh();if(!$('mo').hidden)renderSet();else if(!st.setup)openSet(true)}
function renderPf(){$('pf').innerHTML=Object.keys(ALL.profs).map(id=>{const p=ALL.profs[id],on=id===ALL.act;
 return`<span class="pfw"><button class="pf${on?' on':''}" data-pid="${id}" style="--c:${esc(p.col)}"><i></i>${esc(p.name)}</button>${on?'':`<label class="eye" title="Показувати на календарі"><input type="checkbox" data-show="${id}"${ALL.show.includes(id)?' checked':''}>👁</label>`}</span>`}).join('')+'<button class="pf" id="padd" title="Новий профіль">＋</button>'}
$('pf').onclick=e=>{const b=e.target.closest('.pf');if(!b)return;
 if(b.id==='padd'){const n=Object.keys(ALL.profs).length,id='p'+Date.now().toString(36),o=DEF();o.id=id;o.name='Профіль '+(n+1);o.col=PC[n%PC.length];ALL.profs[id]=o;swp(id)}else swp(b.dataset.pid)};
$('pf').onchange=e=>{const c=e.target.closest('input[data-show]');if(!c)return;const id=c.dataset.show;ALL.show=c.checked?[...new Set(ALL.show.concat(id))]:ALL.show.filter(x=>x!==id);save();renderCal()};
$('gear').onclick=()=>{openMenu(false);openSet(false)};

/* день */
function openEd(d){const D=st.days[dk(V.y,V.m,d)]||{};
 $('edc').innerHTML=`<h3 style="margin-top:0">${d} ${MN[V.m]}</h3><label>Зміна<select id="e-s"><option value="">— вихідний —</option>${st.shifts.map(s=>`<option value="${s.id}">${esc(s.k)} · ${esc(s.n)} ${s.s}–${s.e}</option>`).join('')}<option value="VAC">Відпустка</option><option value="SICK">Лікарняне</option></select></label>
 <label style="margin-top:8px">Додаткові (понаднормові) години після зміни<input id="e-x" type="number" step="0.25" min="0" value="${D.x||0}"></label>
 <label style="margin-top:8px">Свято<select id="e-h"><option value="">авто</option><option value="1">так</option><option value="0">ні</option></select></label>
 <div class="row"><button id="e-ok" class="p">Зберегти</button><button id="e-x0">Очистити день</button><button id="e-c">Закрити</button></div>`;
 $('e-s').value=D.s||'';$('e-h').value=D.h==null?'':D.h?'1':'0';$('ed').hidden=false;
 $('e-c').onclick=()=>$('ed').hidden=true;
 $('e-x0').onclick=()=>{delete st.days[dk(V.y,V.m,d)];save();$('ed').hidden=true;refresh()};
 $('e-ok').onclick=()=>{const k=dk(V.y,V.m,d),n={};if($('e-s').value)n.s=$('e-s').value;const x=parseFloat($('e-x').value)||0;if(x>0)n.x=x;if($('e-h').value!=='')n.h=$('e-h').value==='1';
  if(Object.keys(n).length)st.days[k]=n;else delete st.days[k];save();$('ed').hidden=true;refresh()}}
$('grid').onclick=e=>{const c=e.target.closest('.cell');if(!c)return;const d=+c.dataset.d,k=dk(V.y,V.m,d);
 if(V.brush==='EDIT'){openEd(d);return}
 const D=st.days[k]||(st.days[k]={});
 if(V.brush==='OFF'||D.s===V.brush)delete D.s;else D.s=V.brush;
 if(!Object.keys(D).length)delete st.days[k];save();refresh()};
$('pal').onclick=e=>{const b=e.target.closest('.pb');if(!b)return;V.brush=b.dataset.b;renderPal()};

/* навігація й демо */
$('pv').onclick=()=>{V.m--;if(V.m<0){V.m=11;V.y--}refresh()};
$('nx').onclick=()=>{V.m++;if(V.m>11){V.m=0;V.y++}refresh()};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{V.tab=b.dataset.t;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
 ['cal','sum','tbl'].forEach(t=>$('v-'+t).hidden=t!==V.tab);refresh()});
$('demo').onclick=()=>{const n=new Date(V.y,V.m+1,0).getDate(),off=(new Date(V.y,V.m,1).getDay()+6)%7,a=st.shifts[0],b=st.shifts[1]||a;if(!a)return;
 for(let d=1;d<=n;d++){const dow=new Date(V.y,V.m,d).getDay(),w=Math.floor((d+off-1)/7),k=dk(V.y,V.m,d);let D=null;
  if(dow>=1&&dow<=5)D={s:(w%2?b:a).id};else if(dow===6&&w===1)D={s:a.id};else if(dow===0&&w===2)D={s:b.id};
  if(d===10&&D)D.x=3;if(d>=19&&d<=21)D={s:'VAC'};if(d===25||d===26)D={s:'SICK'};
  if(D)st.days[k]=D;else delete st.days[k]}
 save();refresh()};

/* ===== Резервні копії ===== */
const BK='wcal3_bk',SC={all:'Усі профілі',profile:'Вибраний профіль',days:'Календар профілю',month:'Зміни місяця'};
let IMP=null,DL=null;
(async()=>{try{DL=await claude.use('downloads')}catch(e){}})();
const bkGet=()=>{try{const a=JSON.parse(localStorage.getItem(BK)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
const bkSet=a=>{try{localStorage.setItem(BK,JSON.stringify(a));return true}catch(e){return false}};
const bmsg=(t,c)=>{$('bkm').textContent=t;$('bkm').className='tag '+(c||'')};
const cnt=o=>Object.keys(o||{}).length;
function mkBackup(kind){const o={app:'shift-calendar',ver:1,kind,at:new Date().toISOString()},pre=dk(V.y,V.m,1).slice(0,8);
 if(kind==='all'){o.act=ALL.act;o.show=ALL.show;o.profiles=Object.values(ALL.profs)}
 else if(kind==='profile')o.profiles=[st];
 else{o.profile={name:st.name};o.period=kind==='month'?pre.slice(0,7):'all';o.days=Object.fromEntries(Object.entries(st.days).filter(([k])=>kind==='days'||k.startsWith(pre)))}
 return o}
const bkName=k=>'kalendar-zmin-'+k+'-'+new Date().toISOString().slice(0,10)+'.json';
function bkSave(kind,tag){const txt=JSON.stringify(mkBackup(kind)),a=bkGet();
 a.unshift({id:'b'+Date.now().toString(36)+a.length,n:(tag||SC[kind])+' · '+new Date().toLocaleString(I18N.loc()),kind,sz:txt.length,txt});
 while(a.length>15)a.pop();return bkSet(a)}
function bkFile(txt,name){
 if(DL){DL.save({filename:name,data:txt}).then(()=>bmsg('Файл збережено.','ok'),e=>bmsg(e&&e.code==='declined'?'Збереження скасовано.':'Не вдалося зберегти файл ('+((e&&e.code)||'помилка')+'). Скористайтеся «Копіювати текст».','warn'));return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();bmsg('Файл передано браузеру для завантаження.','ok')}
 catch(e){bmsg('Збереження файлом тут недоступне. Скористайтеся «Копіювати текст».','warn')}}
function parseBk(txt){let o;try{o=JSON.parse(txt)}catch(e){return{err:'Це не схоже на файл копії (помилка читання).'}}
 if(!o||o.app!=='shift-calendar'||!['all','profile','days','month'].includes(o.kind))return{err:'Файл не є копією цього календаря.'};
 if(o.kind==='all'||o.kind==='profile'){if(!Array.isArray(o.profiles)||!o.profiles.length||o.profiles.some(p=>!p||typeof p!=='object'))return{err:'У копії немає профілів.'}}
 else if(!o.days||typeof o.days!=='object')return{err:'У копії немає днів.'};
 return{o}}
const cleanDays=d=>{const r={};Object.entries(d||{}).forEach(([k,v])=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!v||typeof v!=='object')return;const x={};if(typeof v.s==='string'&&v.s.length<40)x.s=v.s;if(+v.x>0)x.x=Math.min(24,+v.x);if(typeof v.h==='boolean')x.h=v.h;if(Object.keys(x).length)r[k]=x});return r};
function cleanProf(p){const c=Object.assign(DEF(),p);c.name=String(c.name||'Профіль').slice(0,40);c.col=/^#[0-9a-f]{6}$/i.test(c.col)?c.col:'#2f6fed';
 ['shifts','allow','ded'].forEach(k=>{if(!Array.isArray(c[k]))c[k]=DEF()[k]});c.shifts=c.shifts.filter(x=>x&&typeof x.id==='string');
 c.cat=Object.assign(DEF().cat,p.cat||{});c.days=cleanDays(p.days);c.setup=1;if(!c.bonus||typeof c.bonus!=='object'||Array.isArray(c.bonus))c.bonus={};return c}
function showImp(o){IMP=o;let d,modes;const when=o.at?new Date(o.at).toLocaleString(I18N.loc()):'—';
 if(o.kind==='all'||o.kind==='profile'){d=o.profiles.map(p=>esc(p.name||'Профіль')+' ('+cnt(cleanDays(p.days))+' дн.)').join(', ');
  modes=o.kind==='all'?{new:'Додати як нові профілі (наявні не змінюються)',replaceAll:'Замінити ВСІ профілі даними з копії'}:{new:'Додати як новий профіль',replaceActive:'Замінити вибраний профіль («'+esc(st.name)+'»)'}}
 else{d='календар профілю «'+esc((o.profile&&o.profile.name)||'—')+'»: '+cnt(cleanDays(o.days))+' дн.'+(o.period&&o.period!=='all'?', період '+esc(o.period):'');
  modes={merge:'Об’єднати з календарем вибраного профілю («'+esc(st.name)+'»), збіги перезаписуються',fill:'Додати лише в порожні дні',replace:o.kind==='month'?'Замінити дні цього місяця':'Замінити весь календар вибраного профілю'}}
 $('bkp').innerHTML=`<div class="card"><b>${esc(SC[o.kind])}</b> · від ${esc(when)}<br>${d}<div class="row"><select id="bkmode">${Object.entries(modes).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><button class="p" id="bkgo">Імпортувати</button></div></div>`;
 $('bkgo').onclick=applyImp}
function applyImp(){const o=IMP,mode=$('bkmode').value;if(!o)return;
 if(!confirm('Імпортувати дані? Перед цим у сховищі буде автоматично збережено копію поточних даних.'))return;
 bkSave('all','Авто перед імпортом');const nid=i=>'p'+Date.now().toString(36)+i;
 if(o.kind==='all'||o.kind==='profile'){
  if(mode==='replaceAll'){const P={};o.profiles.forEach((p,i)=>{const c=cleanProf(p);c.id=(typeof p.id==='string'&&/^[\w-]{1,30}$/.test(p.id)&&!P[p.id])?p.id:nid(i);P[c.id]=c});ALL.profs=P;ALL.act=P[o.act]?o.act:Object.keys(P)[0];ALL.show=(Array.isArray(o.show)?o.show:[]).filter(x=>P[x]&&x!==ALL.act);st=ALL.profs[ALL.act]}
  else if(mode==='replaceActive'){const c=cleanProf(o.profiles[0]);c.id=st.id;ALL.profs[st.id]=c;st=c}
  else{o.profiles.forEach((p,i)=>{const c=cleanProf(p);c.id=nid(i);ALL.profs[c.id]=c;if(i===0)ALL.act=c.id});st=ALL.profs[ALL.act]}}
 else{const d=cleanDays(o.days);
  if(mode==='replace'){if(o.kind==='days')st.days={};else Object.keys(st.days).forEach(k=>{if(k.startsWith(String(o.period||'#')))delete st.days[k]})}
  Object.entries(d).forEach(([k,v])=>{if(mode==='fill'&&st.days[k])return;st.days[k]=v})}
 V.brush=(st.shifts[0]||{}).id||'OFF';save();refresh();IMP=null;$('bkp').innerHTML='';renderBk();bmsg('Імпорт виконано.','ok')}
function renderBk(){const a=bkGet();$('bkL').innerHTML=a.length?`<table>${a.map(b=>`<tr><td>${esc(b.n)}<br><span class="tag">${esc(SC[b.kind]||b.kind)} · ${Math.max(1,Math.round(b.sz/1024))} КБ</span></td><td class="n"><button class="sm" data-r="${esc(b.id)}">Відновити…</button> <button class="sm" data-f="${esc(b.id)}">Файл</button> <button class="sm" data-d="${esc(b.id)}">✕</button></td></tr>`).join('')}</table>`:'<span class="tag">Збережених копій ще немає.</span>'}
function checkImp(){const r=parseBk($('bki').value.trim());if(r.err){$('bkp').innerHTML='';IMP=null;bmsg(r.err,'warn')}else{bmsg('');showImp(r.o)}}
$('bkb').onclick=()=>{openMenu(false);renderBk();bmsg('');$('bm').hidden=false};
$('bx').onclick=()=>$('bm').hidden=true;
$('bkf').onclick=()=>{const k=$('bks').value;bkFile(JSON.stringify(mkBackup(k),null,1),bkName(k))};
$('bkc').onclick=async()=>{const t=JSON.stringify(mkBackup($('bks').value));$('bko').hidden=false;$('bko').value=t;
 try{await navigator.clipboard.writeText(t);bmsg('Скопійовано в буфер обміну.','ok')}catch(e){$('bko').select();bmsg('Скопіюйте текст вручну з поля нижче (Ctrl+C).','warn')}};
$('bkl').onclick=()=>{const ok=bkSave($('bks').value);renderBk();bmsg(ok?'Копію збережено у сховищі календаря.':'Не вдалося зберегти: сховище браузера недоступне або заповнене.',ok?'ok':'warn')};
$('bkL').onclick=e=>{const t=e.target,a=bkGet();
 if(t.dataset.r){const b=a.find(x=>x.id===t.dataset.r);if(!b)return;const r=parseBk(b.txt);if(r.err)bmsg(r.err,'warn');else{bmsg('');showImp(r.o)}}
 if(t.dataset.f){const b=a.find(x=>x.id===t.dataset.f);if(b)bkFile(b.txt,bkName(b.kind))}
 if(t.dataset.d){bkSet(a.filter(x=>x.id!==t.dataset.d));renderBk()}};
$('bkfi').onchange=()=>{const f=$('bkfi').files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('bki').value=String(r.result).slice(0,5e6);checkImp()};r.onerror=()=>bmsg('Не вдалося прочитати файл.','warn');r.readAsText(f)};
$('bkr').onclick=checkImp;

/* ===== Премії та додатки за конкретний місяць ===== */
const bnKey=()=>V.y+'-'+pad(V.m+1);
function openBn(){renderBn();$('bn').hidden=false}
function renderBn(){const mk=bnKey(),M=calcMonth(V.y,V.m),B=st.bonus[mk]||[];
 $('bnh').textContent=MN[V.m]+' '+V.y;
 $('bnA').innerHTML=st.allow.length?`<table><tr><th>Додаток</th><th class="n">За правилом, zł</th><th>У цьому місяці, zł</th><th></th></tr>${st.allow.map((a,i)=>{const r=allowAmt(a,M,mk);return`<tr><td>${esc(a.n)}<br><span class="tag">${a.sc==='sel'?'лише у вибрані місяці':'кожного місяця'}</span></td><td class="n">${F(r.base)}</td><td><input type="number" step="0.01" data-ao="${i}" value="${r.ov==null?'':r.ov}" placeholder="${esc(F(r.base))}"></td><td><button class="sm" data-ar="${i}" title="Скинути до правила">↺</button></td></tr>`}).join('')}</table>`:'<span class="tag">Додатків ще немає (додайте їх у налаштуваннях).</span>';
 $('bnB').innerHTML=(B.length?`<table><tr><th>Назва</th><th>Сума, zł</th><th>Виплата</th><th></th></tr>${B.map((b,i)=>`<tr><td><input type="text" data-bf="${i}.n" value="${esc(b.n)}"></td><td><input type="number" step="0.01" data-bf="${i}.v" value="${esc(b.v)}"></td><td><select data-bf="${i}.p">${Object.entries(PAY).map(([k,l])=>`<option value="${k}"${(b.p||'m')===k?' selected':''}>${l}</option>`).join('')}</select></td><td><button class="sm" data-bd="${i}">✕</button></td></tr>`).join('')}</table>`:'<span class="tag">У цьому місяці одноразових премій немає.</span>')}
$('bn').oninput=e=>{const t=e.target,mk=bnKey();
 if(t.dataset.ao!==undefined){const a=st.allow[+t.dataset.ao];a.ov=a.ov||{};if(t.value==='')delete a.ov[mk];else a.ov[mk]=parseFloat(t.value)||0;save();refresh();return}
 if(t.dataset.bf){const[i,f]=t.dataset.bf.split('.'),b=st.bonus[mk][+i];b[f]=f==='v'?(parseFloat(t.value)||0):t.value;save();refresh()}};
$('bn').onclick=e=>{const t=e.target,mk=bnKey();
 if(t.dataset.ar!==undefined){const a=st.allow[+t.dataset.ar];if(a.ov)delete a.ov[mk];save();renderBn();refresh();return}
 if(t.dataset.bd!==undefined){st.bonus[mk].splice(+t.dataset.bd,1);if(!st.bonus[mk].length)delete st.bonus[mk];save();renderBn();refresh();return}
 if(t.id==='bnadd'){(st.bonus[mk]=st.bonus[mk]||[]).push({n:'Премія',v:0,p:'m'});save();renderBn();refresh()}};
function closeBn(){Object.keys(st.bonus).forEach(k=>{st.bonus[k]=st.bonus[k].filter(b=>+b.v);if(!st.bonus[k].length)delete st.bonus[k]});save();$('bn').hidden=true;refresh()}
$('bnx').onclick=closeBn;$('bnb').onclick=openBn;
$('sumc').onclick=e=>{const b=e.target.closest('[data-bm]');if(!b)return;V.m=+b.dataset.bm;refresh();openBn()};

/* ===== Вигляд: тема, стиль, акцент, мова, меню ===== */
const UIK='wcal3_ui';
const TH=[['auto','Автоматично','#9aa3b2','#2f6fed'],['light','Світла','#f4f5f8','#2f6fed'],['dark','Темна','#12161d','#6b9bff'],['ocean','Океан','#e8f3fb','#0b78c8'],['forest','Ліс','#eaf3ec','#2e8b57'],['sunset','Захід сонця','#fff1e6','#e0562b'],['midnight','Північ','#000000','#7aa7ff'],['contrast','Контраст','#ffffff','#0000d0']];
const STY=[['classic','Класичний'],['soft','М’який'],['flat','Плаский'],['compact','Компактний']];
const ACC=['','#2f6fed','#e0457b','#16a34a','#f59e0b','#8b5cf6','#0ea5e9'];
const LANGS=[['uk','Українська'],['en','English'],['pl','Polski']];
let UI={theme:'auto',style:'classic',acc:'',lang:I18N.detect()};
try{Object.assign(UI,JSON.parse(localStorage.getItem(UIK)||'{}'))}catch(e){}
function applyUi(){const r=document.documentElement;
 if(UI.theme==='auto')delete r.dataset.skin;else r.dataset.skin=UI.theme;
 r.dataset.style=UI.style;if(UI.acc)r.style.setProperty('--ac',UI.acc);else r.style.removeProperty('--ac');
 I18N.set(UI.lang);try{localStorage.setItem(UIK,JSON.stringify(UI))}catch(e){}}
function renderUi(){
 $('swT').innerHTML=TH.map(([id,n,b,a])=>`<button class="th${UI.theme===id?' on':''}" data-th="${id}" style="--b:${b};--a:${a}"><i></i>${n}</button>`).join('');
 $('swS').innerHTML=STY.map(([id,n])=>`<button class="${UI.style===id?'on':''}" data-st="${id}">${n}</button>`).join('');
 $('swA').innerHTML=ACC.map(c=>`<button class="ac${c?'':' def'}${UI.acc===c?' on':''}" data-ac="${c}" style="--c:${c||'transparent'}" aria-label="${c||'default'}"></button>`).join('');
 $('swL').innerHTML=LANGS.map(([id,n])=>`<button class="${UI.lang===id?'on':''}" data-lg="${id}">${n}</button>`).join('')}
function openMenu(o){$('menuPage').hidden=!o;if(o){renderUi();menuMark();$('menuPage').scrollTop=0}}
function menuMark(){document.querySelectorAll('.menu-tile[data-t]').forEach(b=>b.classList.toggle('active',b.dataset.t===V.tab))}
$('mnb').onclick=()=>openMenu(true);$('menuClose').onclick=()=>openMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){openMenu(false);if(!$('bn').hidden)closeBn();['ed','bm','ab'].forEach(i=>$(i).hidden=true);if(st.setup)$('mo').hidden=true}});
$('menuPage').onclick=e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.th){UI.theme=t.dataset.th;applyUi();renderUi();return}
 if(t.dataset.st){UI.style=t.dataset.st;applyUi();renderUi();return}
 if(t.dataset.ac!==undefined){UI.acc=t.dataset.ac;applyUi();renderUi();return}
 if(t.dataset.lg){UI.lang=t.dataset.lg;applyUi();renderUi();refresh();if(!$('mo').hidden)renderSet();if(!$('bm').hidden)renderBk();if(!$('bn').hidden)renderBn();return}
 if(t.dataset.t){document.querySelector('.tabs button[data-t="'+t.dataset.t+'"]').click();openMenu(false);return}};
$('aboutb').onclick=()=>{openMenu(false);$('ab').hidden=false};$('abx').onclick=()=>$('ab').hidden=true;
applyUi();

refresh();if(!st.setup)openSet(true);
