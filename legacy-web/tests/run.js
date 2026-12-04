// Runs every *.test.js and fails if any line starts with FAIL.
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
let bad = 0;
for (const f of fs.readdirSync(__dirname).filter(x => x.endsWith('.test.js')).sort()) {
  const r = spawnSync('node', [path.join(__dirname, f)], { encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  const fails = out.split('\n').filter(l => /^FAIL/.test(l)), pass = out.split('\n').filter(l => /^PASS/.test(l)).length;
  console.log(`${fails.length || r.status ? '✗' : '✓'} ${f}: ${pass} passed, ${fails.length} failed`);
  fails.forEach(l => console.log('   ' + l));
  if (fails.length || r.status) { bad++; if (!fails.length) console.log(out.slice(-600)); }
}
process.exit(bad ? 1 : 0);
