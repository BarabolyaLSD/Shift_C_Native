const { open } = require('./helper');
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CY = /[А-Яа-яІіЇїЄєҐґ]/;

function leftovers(d) { // Cyrillic text left in visible nodes / attributes
  const out = [], w = d.createTreeWalker(d.body, 4);
  let n; while ((n = w.nextNode())) {
    const p = n.parentNode.nodeName;
    if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue;
    if (CY.test(n.nodeValue) && n.nodeValue.trim() !== 'Українська') out.push(n.nodeValue.trim());
  }
  d.querySelectorAll('[title],[placeholder],[aria-label]').forEach(el => ['title', 'placeholder', 'aria-label'].forEach(a => { const v = el.getAttribute(a); if (v && CY.test(v)) out.push(a + '=' + v); }));
  return out;
}

(async () => {
  for (const lang of ['en', 'pl']) {
    const T = open({ lang }), { $, d, ev, fire, errs } = T;
    await sleep(40);
    const bad = [];
    const check = async tag => { await sleep(40); const l = leftovers(d); if (l.length) bad.push(tag + ': ' + l.slice(0, 4).join(' | ')); };
    await check('first-run setup');
    // fill setup: add rows so every settings widget is rendered
    $('set').querySelector('[data-add="allow"]').click(); $('set').querySelector('[data-add="ded"]').click(); $('set').querySelector('[data-add="shifts"]').click();
    await check('settings with rows');
    $('sv').click(); ev("V.y=2026;V.m=10");
    $('demo').click(); await check('calendar demo');
    ev("st.days['2026-11-09']={s:'VAC'};st.days['2026-11-12']={s:'SICK'};st.days['2026-11-10']={s:'S2',x:3};refresh()"); await check('calendar chips');
    for (const t of ['sum', 'tbl', 'cal']) { d.querySelector(`.tabs button[data-t="${t}"]`).click(); await check('tab ' + t); }
    ev("V.brush='EDIT'"); $('grid').querySelector('.cell[data-d="10"]').click(); await check('day editor'); $('e-c').click();
    $('padd').click(); await check('new profile setup'); $('sv').click();
    const eye = d.querySelector('#pf input[data-show]'); eye.checked = true; fire(eye, 'change'); await check('profile bar');
    $('gear').click(); await check('settings'); $('set').querySelector('[data-act="dup"]').click(); await check('after duplicate'); $('sv').click();
    $('bkb').click(); await check('backup modal');
    $('bkl').click(); $('bkc').click(); await check('backup storage+copy msg');
    $('bki').value = '{oops'; $('bkr').click(); await check('backup parse error');
    $('bki').value = JSON.stringify({ app: 'other' }); $('bkr').click(); await check('backup foreign file');
    $('bki').value = JSON.stringify(ev('mkBackup("all")')); $('bkr').click(); await check('backup preview');
    $('bkx') && 0; $('bx').click();
    ev("V.y=2026;V.m=10");$('bnb').click(); $('bnadd').click(); await check('month bonus modal'); $('bnx').click();
    $('aboutb').click(); await check('about'); $('abx').click();
    $('mnb').click(); await check('drawer');
    ok(bad.length === 0, `${lang}: no untranslated Ukrainian text anywhere (${bad.join(' || ') || 'clean'})`);
    ok(errs.length === 0, `${lang}: no runtime errors ${errs}`);
    const dict = { en: { tab: 'Summary', set: 'Settings', month: 'November', sep: '.' }, pl: { tab: 'Podsumowanie', set: 'Ustawienia', month: 'Listopad', sep: ',' } }[lang];
    ok(d.querySelector('.tabs button[data-t="sum"]').textContent === dict.tab, `${lang}: tab label "${dict.tab}"`);
    ok($('gear').textContent.includes(dict.set), `${lang}: menu item "${dict.set}"`);
    ok($('mt').textContent === dict.month + ' 2026', `${lang}: month title ${$('mt').textContent}`);
    ok(ev('F(1234.5)').includes(dict.sep + '50'), `${lang}: number format ${ev('F(1234.5)')}`);
    ok(d.documentElement.lang === lang, `${lang}: <html lang>`);
    // switch language back to Ukrainian via menu (static + dynamic text restored)
    $('swL').querySelector('[data-lg="uk"]').click(); await sleep(60);
    ok($('gear').textContent.includes('Налаштування') && d.querySelector('.tabs button[data-t="sum"]').textContent === 'Підсумки' && /Листопад/.test($('mt').textContent), `${lang}→uk: Ukrainian restored`);
    ok(!/[A-Za-z]{4,} \d{4}$/.test($('mt').textContent), `${lang}→uk: month title back to Ukrainian`);
    $('swL').querySelector(`[data-lg="${lang === 'en' ? 'pl' : 'en'}"]`).click(); await sleep(60);
    ok($('gear').textContent.includes(lang === 'en' ? 'Ustawienia' : 'Settings'), `${lang}→${lang === 'en' ? 'pl' : 'en'}: direct switch between non-Ukrainian languages`);
    ok(JSON.parse(T.w.localStorage.getItem('wcal3_ui')).lang === (lang === 'en' ? 'pl' : 'en'), 'language choice persisted');
  }
  // themes, styles, accent, menu
  const T = open({ lang: 'en' }), { $, d, ev, w } = T; await sleep(30); $('sv').click();
  const root = d.documentElement;
  $('mnb').click(); ok(!$('menuPage').hidden, 'menu opens');
  ok($('swT').querySelectorAll('.th').length === 8 && $('swS').querySelectorAll('button').length === 4 && $('swL').querySelectorAll('button').length === 3, '8 themes, 4 styles, 3 languages offered');
  for (const id of ['light', 'dark', 'ocean', 'forest', 'sunset', 'midnight', 'contrast']) { $('swT').querySelector(`[data-th="${id}"]`).click(); if (root.dataset.skin !== id) ok(false, 'theme ' + id); }
  ok(root.dataset.skin === 'contrast', 'themes switch data-skin');
  $('swT').querySelector('[data-th="auto"]').click(); ok(root.dataset.skin === undefined, 'auto theme removes data-skin');
  for (const id of ['soft', 'flat', 'compact', 'classic']) { $('swS').querySelector(`[data-st="${id}"]`).click(); if (root.dataset.style !== id) ok(false, 'style ' + id); }
  ok(root.dataset.style === 'classic', 'styles switch data-style');
  $('swA').querySelectorAll('.ac')[2].click(); ok(root.style.getPropertyValue('--ac') === '#e0457b', 'accent colour set');
  $('swA').querySelectorAll('.ac')[0].click(); ok(root.style.getPropertyValue('--ac') === '', 'accent reset');
  $('swT').querySelector('[data-th="ocean"]').click(); $('swS').querySelector('[data-st="soft"]').click();
  const ui = JSON.parse(w.localStorage.getItem('wcal3_ui')); ok(ui.theme === 'ocean' && ui.style === 'soft', 'appearance persisted');
  $('menuPage').querySelector('[data-t="sum"]').click(); ok($('menuPage').hidden && !$('v-sum').hidden, 'menu item navigates and closes menu');
  $('mnb').click(); $('menuClose').click(); ok($('menuPage').hidden, 'close button closes menu');
  const T2 = open({ lang: null, pre: w2 => w2.localStorage.setItem('wcal3_ui', JSON.stringify({ theme: 'forest', style: 'flat' })) });
  await sleep(30); ok(T2.d.documentElement.dataset.skin === 'forest' && T2.d.documentElement.dataset.style === 'flat', 'saved appearance restored on load');
  ok(open({ lang: null }).ev('UI.lang') === 'en', 'default language follows browser (en-US → en)');
  ok(T.errs.length === 0, 'no errors');
  process.exit(0);
})();
