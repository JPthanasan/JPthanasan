// Rewrites the typing text block in assets/banner.svg. Run: node scripts/typing.js
// Monospace widths are pinned with textLength, so A and B must be the same length.
const fs = require('fs');
const path = require('path');
const SVG = path.join(__dirname, '..', 'assets', 'banner.svg');

const CW1 = 24, CW2 = 16.8;            // char width = 0.6em at 40px / 28px
const L1 = "Hi, I'm Thanasan", A = 'Full-stack Developer', B = 'UI + API, end to end';
const X1 = 600 - (L1.length * CW1) / 2, X2 = 600 - (A.length * CW2) / 2;
const n = A.length;
if (B.length !== n) throw new Error(`A and B must be the same length (${n} vs ${B.length})`);

const frames = []; let t = 0;
const push = c => frames.push([t, c]);
for (let c = 0; c <= n; c++) { push(c); t += 0.08; }   // type A
t += 2.0;                                              // hold
for (let c = n; c >= 0; c--) { push(c); t += 0.04; }   // erase A
const swap = t;
for (let c = 0; c <= n; c++) { push(c); t += 0.08; }   // type B
t += 2.0;
for (let c = n; c >= 0; c--) { push(c); t += 0.04; }   // erase B
const dur = +t.toFixed(2);

const kt = frames.map(f => (f[0] / dur).toFixed(4)).join(';');
const w = frames.map(f => +(f[1] * CW2).toFixed(1)).join(';');
const cx = frames.map(f => +(X2 + f[1] * CW2).toFixed(1)).join(';');
const k1 = Array.from({ length: L1.length + 1 }, (_, i) => (i / L1.length).toFixed(4)).join(';');
const w1 = Array.from({ length: L1.length + 1 }, (_, i) => i * CW1).join(';');
const vis = (swap / dur).toFixed(4);
const anim = (attr, values, keyTimes, extra = '') =>
  `<animate attributeName="${attr}" calcMode="discrete" values="${values}" keyTimes="${keyTimes}" dur="${dur}s" begin="1.8s" repeatCount="indefinite"${extra}/>`;

const block = `  <clipPath id="c1"><rect x="${X1}" y="120" height="60" width="0"><animate attributeName="width" calcMode="discrete" values="${w1}" keyTimes="${k1}" dur="1.6s" begin="0.2s" fill="freeze"/></rect></clipPath>
  <clipPath id="c2"><rect x="${X2}" y="180" height="45" width="0">${anim('width', w, kt)}</rect></clipPath>

  <!-- text -->
  <text class="t" x="${X1}" y="160" font-size="40" textLength="${L1.length * CW1}" clip-path="url(#c1)">${L1.replace("'", '&#39;')}</text>
  <g clip-path="url(#c2)">
    <text class="t" x="${X2}" y="210" font-size="28" textLength="${n * CW2}">${A}${anim('visibility', 'visible;hidden', '0;' + vis)}</text>
    <text class="t" x="${X2}" y="210" font-size="28" textLength="${n * CW2}" visibility="hidden">${B}${anim('visibility', 'hidden;visible', '0;' + vis)}</text>
  </g>
  <rect class="cursor" x="${X2}" y="188" width="3" height="28" fill="#fff4e6">${anim('x', cx, kt)}</rect>\n`;

const svg = fs.readFileSync(SVG, 'utf8').replace(/\r\n/g, '\n');
const re = /  <clipPath id="c1">[\s\S]*?<rect class="cursor"[^\n]*\n/;
if (!re.test(svg)) throw new Error('typing block not found in banner.svg');
fs.writeFileSync(SVG, svg.replace(re, () => block));
console.log(`Updated ${SVG} (cycle ${dur}s)`);
