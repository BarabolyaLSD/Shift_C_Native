// Inlines css/js into a single self-contained dist/index.html (handy for GitHub Pages or sharing one file).
const fs = require('fs'), path = require('path');
function build(root = path.join(__dirname, '..')) {
  let h = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  h = h.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, f) => '<style>\n' + fs.readFileSync(path.join(root, f), 'utf8') + '</style>');
  h = h.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>\n' + fs.readFileSync(path.join(root, f), 'utf8') + '</script>');
  return h;
}
if (require.main === module) {
  const out = path.join(__dirname, '..', 'dist');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), build());
  // Copy PWA metadata and icons alongside the generated page.
  for (const file of ['manifest.webmanifest']) {
    fs.copyFileSync(path.join(__dirname, '..', file), path.join(out, file));
  }
  fs.cpSync(path.join(__dirname, '..', 'icons'), path.join(out, 'icons'), { recursive: true });
  console.log('Built dist/index.html with PWA manifest and icons');
}
module.exports = { build };
