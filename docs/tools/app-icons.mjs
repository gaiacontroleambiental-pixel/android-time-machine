// Draws the site's icons from the masthead logo (index.html's .brand-mark: a #7bd7e4 circle round a ring and a dot):
// favicon.svg and the web app manifest's PNGs (assets/icon-192.png, icon-512.png, icon-maskable-512.png and
// apple-touch-icon.png). The PNGs are rendered by Chrome; no npm packages.
//   node docs/tools/app-icons.mjs            (set CHROME=/path/to/chrome if Chrome is not found)
import {spawnSync} from 'node:child_process';
import {existsSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
const INK = '#7bd7e4', BG = '#0a1726';

// The mark on a 64-unit tile: the outer circle, the ring and the dot of .brand-mark, drawn heavier so they hold at 16 px.
// shape: 'rounded' (the favicon and the "any" icons), 'square' (iOS rounds it), 'maskable' (the mark inside the
// 80 % safe zone). glow: the masthead's soft cyan glow, for the large icons.
function svg({shape = 'rounded', glow = false} = {}) {
  const scale = shape === 'maskable' ? .78 : 1;
  const mark = `<g transform="translate(32 32) scale(${scale})"><circle r="23" fill="none" stroke="${INK}" stroke-width="3"/><circle r="10" fill="none" stroke="${INK}" stroke-width="3.5"/><circle r="5.5" fill="${INK}"/></g>`;
  const defs = glow ? `<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>` : '';
  const halo = glow ? `<g opacity=".35" filter="url(#glow)">${mark}</g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs}<rect width="64" height="64"${shape === 'rounded' ? ' rx="14"' : ''} fill="${BG}"/>${halo}${mark}</svg>`;
}

writeFileSync(join(root, 'favicon.svg'), svg() + '\n');
if (!CHROME) { console.error('Chrome not found: set CHROME'); process.exit(1); }
const dir = mkdtempSync(join(tmpdir(), 'app-icons-'));
for (const [file, size, opts] of [['icon-192.png', 192, {glow: true}], ['icon-512.png', 512, {glow: true}], ['icon-maskable-512.png', 512, {shape: 'maskable', glow: true}], ['apple-touch-icon.png', 180, {shape: 'square', glow: true}]]) {
  const page = join(dir, 'icon.html');
  writeFileSync(page, `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg(opts)}`);
  const out = join(root, 'assets', file);
  const r = spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(dir, 'profile')}`, '--default-background-color=00000000', `--window-size=${size},${size}`, `--screenshot=${out}`, pathToFileURL(page).href], {stdio: 'ignore'});
  if (r.status !== 0 || !existsSync(out)) { console.error('Chrome could not render', file); process.exit(1); }
  console.log(file, size);
}
rmSync(dir, {recursive: true, force: true});
console.log('favicon.svg');
