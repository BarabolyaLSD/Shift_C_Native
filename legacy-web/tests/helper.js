const { JSDOM, VirtualConsole } = require('jsdom');
const { build } = require('../tools/build');
const html = build();
// Opens the app in jsdom. opts.lang: UI language to preset (default 'uk'); opts.pre(window): extra setup.
function open(opts = {}) {
  const errs = [], vc = new VirtualConsole();
  vc.on('jsdomError', e => errs.push(e.message));
  const dom = new JSDOM(html, { runScripts: 'dangerously', virtualConsole: vc, url: 'https://x.test/',
    beforeParse(w) {
      w.confirm = () => true;
      if (opts.lang !== null) w.localStorage.setItem('wcal3_ui', JSON.stringify({ lang: opts.lang || 'uk' }));
      if (opts.pre) opts.pre(w);
    } });
  const w = dom.window, d = w.document;
  return { w, d, errs, $: id => d.getElementById(id), ev: c => w.eval(c), fire: (el, e) => el.dispatchEvent(new w.Event(e, { bubbles: true })) };
}
module.exports = { open, html };
