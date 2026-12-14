// Keeps the full-design choice working on the hand-made pages.
//
// Generated pages get the display boot script from partials/head.html. The
// hand-made pages (portal, admission form, prospectus, 404, offline) are
// written by hand, so without this they would always open in the phone
// layout and undo a visitor's choice of the full design. This copies the
// same boot script, the view-mode stylesheet and js/view-mode.js into each
// of them. It is idempotent: an existing copy is replaced, never doubled.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const head = fs.readFileSync(path.join(ROOT, 'partials/head.html'), 'utf8');
const boot = (head.match(/<script id="shrs-view-boot">[\s\S]*?<\/script>/) || [])[0];
if (!boot) throw new Error('view-boot-sync: boot script not found in partials/head.html');

const TARGETS = ['portal', 'prospectus', 'admission/apply/index.html', '404.html', 'offline/index.html'];
const files = [];
function walk(p) {
  const full = path.join(ROOT, p);
  if (!fs.existsSync(full)) return;
  if (fs.statSync(full).isDirectory()) {
    for (const e of fs.readdirSync(full)) walk(path.join(p, e));
  } else if (p.endsWith('.html')) files.push(full);
}
TARGETS.forEach(walk);

let changed = 0;
for (const f of files) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  if (!/<meta name="viewport"[^>]*>/.test(s)) continue;
  if (s.includes('<script id="shrs-view-boot">')) {
    s = s.replace(/<script id="shrs-view-boot">[\s\S]*?<\/script>/, () => boot);
  } else {
    s = s.replace(/(<meta name="viewport"[^>]*>)/, (m) => m + '\n' + boot);
  }
  if (!/href="\/css\/view-mode\.css/.test(s)) {
    s = s.replace(/(<script id="shrs-view-boot">[\s\S]*?<\/script>)/, (m) => m + '\n<link rel="stylesheet" href="/css/view-mode.css" />');
  }
  if (!/src="\/js\/view-mode\.js/.test(s)) {
    s = s.replace(/<\/body>(?![\s\S]*<\/body>)/, '<script src="/js/view-mode.js" defer></script>\n</body>');
  }
  if (s !== before) { fs.writeFileSync(f, s); changed++; }
}
console.log(`view-boot-sync: ${files.length} hand-made page(s) checked, ${changed} updated`);
