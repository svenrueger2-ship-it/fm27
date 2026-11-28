// Builds a single self-contained dist/index.html (JS + CSS inlined) – runs offline and on any static web server.
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const watch = process.argv.includes('--serve');
const opts = { entryPoints: ['src/main.js'], bundle: true, format: 'iife', minify: !watch && !process.argv.includes('--dev'), target: ['es2020'], write: false, legalComments: 'none' };

function html(js, cssFile = 'src/styles.css', title = 'FUSSBALL MANAGER 2027 © BAKUSA') {
  const css = readFileSync(cssFile, 'utf8');
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<meta name="theme-color" content="#07060f">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,800;0,900;1,900&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<title>${title}</title>
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>`;
}

// v8.0 performance: the big data modules (crests, faces, flags, photos, English dictionary) are not compiled as
// JavaScript any more – they go into <script type="application/json"> blocks that are parsed on first use.
const LAZY = {
  'src/data/crests.js': { id: 'd-crests', name: 'CRESTS', kind: 'obj' },
  'src/data/wmLogos.js': { id: 'd-wm', name: 'WM_LOGOS', kind: 'obj' },
  'src/data/playerPhotos.js': { id: 'd-photos', name: 'PLAYER_PHOTOS', kind: 'obj' },
  'src/i18n/en.js': { id: 'd-en', name: 'EN', kind: 'arr' },
  'src/data/faceAtlas.js': { id: 'd-faces', name: 'faceAtlas', kind: 'fn', from: 'src/data/faces.js', value: 'FACE_ATLAS' },
};
const blocks = [];
const RUNTIME = `const __c={};function __b(id){if(id in __c)return __c[id];const e=document.getElementById(id);if(!e)return null;const v=JSON.parse(e.textContent);e.remove();return(__c[id]=v)}
function __obj(id){const L=()=>__b(id)||{};return new Proxy({},{get:(t,k)=>L()[k],has:(t,k)=>k in L(),ownKeys:()=>Reflect.ownKeys(L()),getOwnPropertyDescriptor:(t,k)=>k in L()?{value:L()[k],writable:true,enumerable:true,configurable:true}:undefined})}
function __arr(id){const L=()=>__b(id)||[];return new Proxy([],{get:(t,k)=>{const a=L(),v=a[k];return typeof v==='function'?v.bind(a):v},has:(t,k)=>k in L()})}`;
const lazyPlugin = { name: 'lazy-data', setup(b) {
  // faces.js in the bundle: only the grid numbers – the atlas itself lives in the d-faces block (see faceAtlas.js)
  b.onLoad({ filter: /src[\\/]data[\\/]faces\.js$/ }, async () => { const F = await import('./src/data/faces.js'); return { contents: `export const FACE_COUNT=${F.FACE_COUNT},FACE_COLS=${F.FACE_COLS},FACE_ROWS=${F.FACE_ROWS};`, loader: 'js' }; });
  b.onLoad({ filter: /src[\\/](data|i18n)[\\/](crests|wmLogos|playerPhotos|en|faceAtlas)\.js$/ }, async (args) => {
    const rel = Object.keys(LAZY).find((k) => args.path.replace(/\\/g, '/').endsWith(k)); const L = LAZY[rel];
    const mod = await import('./' + (L.from || rel) + '?lazy');
    const val = mod[L.value || L.name];
    blocks.push(`<script type="application/json" id="${L.id}">${JSON.stringify(val).replace(/</g, '\\u003c')}</script>`);
    const exp = L.kind === 'obj' ? `export const ${L.name}=__obj('${L.id}');` : L.kind === 'arr' ? `export const ${L.name}=__arr('${L.id}');` : `export const ${L.name}=()=>__b('${L.id}');`;
    return { contents: RUNTIME + exp, loader: 'js' };
  });
} };
const result = await esbuild.build({ ...opts, plugins: [lazyPlugin] });
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html(result.outputFiles[0].text).replace('<div id="app"></div>', '<div id="app"></div>\n' + blocks.join('\n'))); // blocks must come before the script
console.log('dist/index.html', (readFileSync('dist/index.html').length / 1024).toFixed(0) + ' KB');
// v2.6: the desktop launcher
const lr = await esbuild.build({ ...opts, entryPoints: ['src/launcher/main.js'] });
writeFileSync('dist/launcher.html', html(lr.outputFiles[0].text, 'src/launcher/launcher.css', 'FUSSBALL MANAGER 2027 – Launcher').replace('<div id="app"></div>', ''));
console.log('dist/launcher.html', (readFileSync('dist/launcher.html').length / 1024).toFixed(0) + ' KB');

// v2.7: content version + manifest for live updates (uploaded to the GitHub release "live")
import { createHash } from 'node:crypto';
const { PATCHNOTES } = await import('./src/data/patchnotes.js');
const shellApi = Number((readFileSync('desktop/main.cjs', 'utf8').match(/const SHELL_API = (\d+)/) || [0, 1])[1]);
const files = {};
for (const f of ['index.html', 'launcher.html']) { const b = readFileSync('dist/' + f); files[f] = { size: b.length, sha256: createHash('sha256').update(b).digest('hex') }; }
writeFileSync('dist/version.json', JSON.stringify({ version: PATCHNOTES[0].version }));
writeFileSync('dist/manifest.json', JSON.stringify({ version: PATCHNOTES[0].version, title: PATCHNOTES[0].title, date: PATCHNOTES[0].date, shellApi, files }, null, 2));
console.log('dist/manifest.json', PATCHNOTES[0].version, 'shellApi', shellApi);
