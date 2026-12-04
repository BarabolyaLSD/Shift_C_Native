const { open } = require('./helper');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
const near = (a, b) => Math.abs(a - b) < 0.01;
(async () => {
  const T = open(), { $, d, ev, fire, errs } = T;
  $('sv').click();
  // work days every month: S1 on the 5th and 6th of Oct, Nov, Dec 2026 (16 h, 2 days each)
  ev(`st.days={};['2026-10','2026-11','2026-12'].forEach(m=>{st.days[m+'-05']={s:'S1'};st.days[m+'-06']={s:'S1'}});
      st.allow=[{n:'Transport',m:'day',v:5,p:'m',sc:'all'},{n:'Meal',m:'month',v:100,p:'m',sc:'sel'}];V.y=2026;V.m=10;refresh()`);
  const line = (y, m, id) => ev(`calcMonth(${y},${m}).lines.find(l=>l.id==="${id}")`);
  ok(near(line(2026, 9, 'a0').a, 10) && near(line(2026, 10, 'a0').a, 10) && near(line(2026, 11, 'a0').a, 10), 'rule "every month": 2 days x 5 zł in every month');
  ok(near(line(2026, 10, 'a1').a, 0), 'scope "only selected months": 0 until a month is set');
  // per-month override through the UI modal
  $('bnb').click(); ok(!$('bn').hidden && /November|Листопад/.test($('bnh').textContent), 'month modal opens for the shown month');
  const ao = i => $('bnA').querySelector(`input[data-ao="${i}"]`);
  ao(0).value = '0'; fire(ao(0), 'input');
  ok(near(line(2026, 10, 'a0').a, 0) && near(line(2026, 9, 'a0').a, 10) && near(line(2026, 11, 'a0').a, 10), 'override 0 removes the allowance in November only');
  ao(1).value = '250'; fire(ao(1), 'input');
  ok(near(line(2026, 10, 'a1').a, 250) && near(line(2026, 11, 'a1').a, 0) && near(line(2026, 9, 'a1').a, 0), '"selected months" allowance paid only in November (250)');
  ao(0).value = '77.5'; fire(ao(0), 'input'); ok(near(line(2026, 10, 'a0').a, 77.5), 'override with a custom amount');
  $('bnA').querySelector('[data-ar="0"]').click(); ok(near(line(2026, 10, 'a0').a, 10) && !ev('st.allow[0].ov&&st.allow[0].ov["2026-11"]!==undefined'), 'reset returns to the rule');
  // one-off bonuses
  $('bnadd').click(); ok(ev('st.bonus["2026-11"].length') === 1, 'bonus row added for this month');
  const bf = f => $('bnB').querySelector(`[data-bf="0.${f}"]`);
  bf('n').value = 'Annual bonus'; fire(bf('n'), 'input'); bf('v').value = '500'; fire(bf('v'), 'input');
  ok(near(line(2026, 10, 'b:Annual bonus').a, 500) && !line(2026, 11, 'b:Annual bonus') && !line(2026, 9, 'b:Annual bonus'), 'bonus exists only in November');
  ok(near(ev('payout(2026,10)').mon['b:Annual bonus'], 500) && !('b:Annual bonus' in ev('payout(2026,11).mon')), 'monthly bonus is paid in November, not in December');
  // quarterly payout bonus: November bonus paid in December together with the quarter
  bf('p').value = 'q'; fire(bf('p'), 'input');
  const Pn = ev('payout(2026,10)'), Pd = ev('payout(2026,11)');
  ok(!('b:Annual bonus' in Pn.mon) && near(Pd.qb['b:Annual bonus'], 500) && Pd.qn['b:Annual bonus'] === 'Annual bonus', 'quarterly bonus deferred to December payout (500)');
  // summary matrix shows a bonus row also for months where it is absent
  ev('V.m=11;refresh()'); d.querySelector('.tabs button[data-t="sum"]').click();
  ok(/Annual bonus/.test($('sumc').textContent), 'summary of December lists the November bonus in quarter/year');
  ok(!!$('bnb2'), 'summary has its own button for the month window');
  // remove bonus
  ev('V.m=10;refresh()'); $('bnb2').click(); $('bnB').querySelector('[data-bd="0"]').click();
  ok(!ev('"2026-11" in st.bonus') && !line(2026, 10, 'b:Annual bonus'), 'bonus deleted');
  // empty (0) bonus rows: hidden in the summary and removed when the window is closed
  $('bnb').click(); $('bnadd').click(); ev('refresh()'); d.querySelector('.tabs button[data-t="sum"]').click();
  ok(!/Премія|Bonus\b/.test($('sumc').textContent.replace('Annual bonus','')) && !$('sumc').querySelector('[data-bm]'), 'zero-amount bonus row is not shown in the summary');
  $('bnx').click(); ok(!ev('"2026-11" in st.bonus'), 'closing the window removes empty bonus rows');
  // bonuses are listed and editable in Settings
  ev('st.bonus["2026-11"]=[{n:"Prize",v:300,p:"m"}];refresh()'); $('gear').click();
  const sv = (p, v) => { const i = $('set').querySelector(`[data-p="${p}"]`); i.value = v; fire(i, 'input'); };
  ok(/Prize/.test($('set').innerHTML) || !!$('set').querySelector('[data-p="bonus.2026-11.0.n"]'), 'settings list all bonuses by month');
  sv('bonus.2026-11.0.v', '450'); ok(near(line(2026, 10, 'b:Prize').a, 450), 'bonus amount edited in settings');
  $('set').querySelector('[data-bdel="2026-11.0"]').click(); ok(!ev('"2026-11" in st.bonus'), 'bonus deleted from settings');
  $('bsm').value = '9'; $('bsy').value = '2026'; $('set').querySelector('[data-badd]').click();
  ok(ev('st.bonus["2026-10"].length') === 1 && !!$('set').querySelector('[data-p="bonus.2026-10.0.v"]'), 'bonus added for a chosen month from settings'); sv('bonus.2026-10.0.v', '120'); sv('bonus.2026-10.0.n', 'Gift'); $('sv').click();
  d.querySelector('.tabs button[data-t="sum"]').click(); ok(/Gift/.test($('sumc').textContent), 'non-zero bonus appears in summary');
  const eb = $('sumc').querySelector('[data-bm]'); ok(!!eb, 'summary row has an edit button per month'); eb.click();
  ok(!$('bn').hidden && ev('V.m') === 9 && !!$('bnB').querySelector('[data-bf="0.n"]'), 'edit button opens the month window for that bonus'); $('bnx').click();
  ev('st.bonus={}');
  // overrides and bonuses survive backup export/import
  ev('st.bonus["2026-10"]=[{n:"Prize",v:300,p:"m"}];st.allow[1].ov={"2026-11":250}');
  const full = JSON.stringify(ev('mkBackup("profile")')); ev('st.bonus={};st.allow[1].ov={}');
  $('bki').value = full; $('bkr').click(); $('bkmode').value = 'replaceActive'; $('bkgo').click();
  ok(ev('st.bonus["2026-10"][0].v') === 300 && ev('st.allow[1].ov["2026-11"]') === 250, 'backup keeps monthly bonuses and overrides');
  // old profiles without the new fields still work
  const T2 = open({ pre: w => w.localStorage.setItem('wcal3', JSON.stringify({ act: 'p1', show: [], profs: { p1: { id: 'p1', setup: 1, rate: 41, allow: [{ n: 'Old', m: 'month', v: 50, p: 'm' }], days: {} } } })) });
  ok(near(T2.ev('calcMonth(2026,10).lines.find(l=>l.id==="a0").a'), 50) && T2.errs.length === 0, 'old data without scope/bonus fields still works (applies every month)');
  ok(errs.length === 0, 'no errors ' + errs);
  process.exit(0);
})();
