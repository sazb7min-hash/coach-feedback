// Nexus Chat — the shared sandbox world: terrain, block sprites, characters, input.
// The page (app.js) owns the data; this file only draws and reports what the player does.
const World = (() => {
  const W = 64, H = 48, CH = 16, TOP = 0.7, REACH = 6;
  // id: name, solid, flat (lies on the ground), item (shop id needed to place it)
  const BLOCKS = {
    1: { n: 'Дошки', solid: 1 }, 2: { n: 'Камінь', solid: 1 }, 3: { n: 'Цегла', solid: 1 }, 4: { n: 'Скло', solid: 1 },
    5: { n: 'Дерево', solid: 1 }, 6: { n: 'Квіти' }, 7: { n: 'Ліхтар', solid: 1 }, 8: { n: 'Доріжка', flat: 1 },
    9: { n: 'Вода', flat: 1, solid: 1 }, 10: { n: 'Паркан', solid: 1 },
    14: { n: 'Сніг', solid: 1 }, 15: { n: 'Ялинка', solid: 1 }, 16: { n: 'Сніговик', solid: 1 }, 17: { n: 'Подарунок', solid: 1 }, 18: { n: 'Пісок', flat: 1 },
    19: { n: 'Сіно', solid: 1 }, 20: { n: 'Табличка', solid: 1 }, 21: { n: 'Прапор', solid: 1 },
    11: { n: 'Золото', solid: 1, item: 'b_gold' }, 12: { n: 'Веселка', solid: 1, item: 'b_rainbow' }, 13: { n: 'Кристал', solid: 1, item: 'b_crystal' }, 22: { n: 'Лава', flat: 1, item: 'b_lava' }, 23: { n: 'Фонтан', solid: 1, item: 'b_font' },
    24: { n: 'Грядка', flat: 1, hide: 1 }, 33: { n: 'Скриня', hide: 1 }, 34: { n: 'Двері', solid: 1, hide: 1 },
    30: { n: 'Вежа', solid: 1, hide: 1 }, 31: { n: 'Шипи', hide: 1 }, 32: { n: 'Кристал', solid: 1, hide: 1 }, // used only by the crystal defence
  };
  const hash = (x, y, s = 0) => { let n = Math.imul(x + 374, 668265263) ^ Math.imul(y + 91, 374761393) ^ Math.imul(s + 7, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), f = t => t * t * (3 - 2 * t), u = f(x - xi), v = f(y - yi);
    return (hash(xi, yi, s) * (1 - u) + hash(xi + 1, yi, s) * u) * (1 - v) + (hash(xi, yi + 1, s) * (1 - u) + hash(xi + 1, yi + 1, s) * u) * v; };
  const base = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - W / 2, y - H / 2), n = noise(x / 8, y / 8, 3);
    let b = 0;
    if (d > 6 && n > 0.7) b = 9;
    else if (d > 5 && n < 0.62 && hash(x, y, 1) < (noise(x / 6, y / 6, 9) > 0.55 ? 0.28 : 0.05)) b = 5;
    else if (d > 3 && hash(x, y, 2) < 0.05) b = 6;
    if ((x === W / 2 || y === H / 2) && d < 6) b = 8;
    if (Math.abs(x - W / 2) === 3 && Math.abs(y - H / 2) === 3) b = 7;
    base.push(b);
  }
  const cells = new Map(); // "x_y" -> block id, what players changed
  // Another game may show its own field through the same drawing code: view = { w, h, at(x, y) }
  let view = null; const vw = () => view ? view.w : W, vh = () => view ? view.h : H;
  const inside = (x, y) => x >= 0 && y >= 0 && x < vw() && y < vh();
  const at = (x, y) => { if (view) return view.at(x, y); if (!inside(x, y)) return 9; const c = cells.get(x + '_' + y); return c === undefined ? base[y * W + x] : (BLOCKS[c] ? c : 0); };
  const solid = (x, y) => !!BLOCKS[at(Math.floor(x), Math.floor(y))]?.solid;

  // ---- sprites, drawn once per tile size ----
  let T = 44, R = 1, S = {};
  function make(w, h, f) { const c = document.createElement('canvas'); c.width = Math.ceil(w * T * R); c.height = Math.ceil(h * T * R); const g = c.getContext('2d'); g.scale(T * R, T * R); f(g); return c; }
  const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const rr = (g, c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const dot = (g, c, x, y, rx, ry = rx) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  function cube(top, front, edge, detail) {
    return make(1, 1 + TOP, g => {
      box(g, top, 0, .15, 1, 1.01); box(g, front, 0, 1.15, 1, .55);
      detail?.(g);
      box(g, edge, 0, .15, 1, .05); box(g, edge, 0, .15, .04, 1);
      box(g, 'rgba(8,10,35,.28)', 0, 1.15, 1, .05); box(g, 'rgba(8,10,35,.25)', .96, .15, .04, 1.55); box(g, 'rgba(8,10,35,.35)', 0, 1.64, 1, .06);
    });
  }
  function sprites() {
    S = { grass: [0, 1, 2, 3].map(i => make(1, 1, g => {
      box(g, i % 2 ? '#2c6a5f' : '#296459', 0, 0, 1.02, 1.02);
      for (let k = 0; k < 5; k++) { const x = hash(i, k, 21) * .9, y = hash(i, k, 22) * .85; box(g, k % 2 ? '#3a8070' : '#235a50', x, y, .05, .1); box(g, k % 2 ? '#3a8070' : '#235a50', x + .07, y + .03, .04, .07); }
    })) };
    S[8] = make(1, 1, g => { box(g, '#8d7f8f', 0, 0, 1.02, 1.02); [[.05, .06, .5, .36], [.6, .06, .35, .36], [.05, .5, .32, .42], [.43, .5, .52, .42]].forEach(a => { rr(g, '#a99aa6', ...a, .07); rr(g, '#bfb0b8', a[0], a[1], a[2], .07, .05); }); });
    S.water = [0, 1].map(i => make(1, 1, g => { box(g, '#2a63b8', 0, 0, 1.02, 1.02); g.lineCap = 'round'; g.lineWidth = .045; g.strokeStyle = '#5c9be6';
      [[.12 + i * .14, .3], [.52 - i * .12, .7]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + .1, y - .08, x + .2, y); g.quadraticCurveTo(x + .3, y + .08, x + .38, y); g.stroke(); }); }));
    S.bank = make(1, .22, g => { box(g, '#1d4a45', 0, 0, 1.02, .12); box(g, '#1f4f9a', 0, .12, 1.02, .1); });
    S[1] = cube('#c98f56', '#9a6538', '#e3b37c', g => { for (let i = 1; i < 4; i++) box(g, '#a8713f', 0, .15 + i * .25, 1, .035); box(g, '#7c4e29', .5, 1.2, .035, .5); box(g, '#7c4e29', 0, 1.42, 1, .035); });
    S[2] = cube('#9aa0b5', '#6d7389', '#bcc2d3', g => { rr(g, '#8a90a6', .14, .32, .34, .26, .08); rr(g, '#8a90a6', .56, .66, .3, .28, .08); rr(g, '#5d6379', .1, 1.3, .32, .2, .05); rr(g, '#5d6379', .56, 1.38, .3, .2, .05); });
    S[3] = cube('#c65a55', '#97393d', '#e58079', g => { g.fillStyle = '#e3a79b'; for (let i = 0; i < 4; i++) { g.fillRect(0, .4 + i * .25, 1, .03); g.fillRect(i % 2 ? .25 : .72, .15 + i * .25, .03, .25); } g.fillStyle = '#c67a72'; g.fillRect(0, 1.41, 1, .03); g.fillRect(.35, 1.17, .03, .25); g.fillRect(.7, 1.43, .03, .25); });
    S[4] = make(1, 1 + TOP, g => { box(g, 'rgba(160,220,255,.36)', 0, .15, 1, 1); box(g, 'rgba(110,180,240,.42)', 0, 1.15, 1, .55); g.strokeStyle = '#d6f1ff'; g.lineWidth = .05; g.strokeRect(.03, .18, .94, .96); g.strokeRect(.03, 1.15, .94, .52); g.lineCap = 'round'; g.beginPath(); g.moveTo(.2, .62); g.lineTo(.5, .32); g.moveTo(.3, .8); g.lineTo(.62, .48); g.stroke(); });
    S[5] = make(1.5, 2.2, g => { dot(g, 'rgba(8,16,35,.35)', .8, 1.98, .5, .16); rr(g, '#6b4532', .65, 1.4, .22, .6, .06); rr(g, '#8a5c42', .65, 1.4, .08, .58, .04);
      dot(g, '#17503f', .76, 1.12, .62, .5); dot(g, '#1f6a4d', .72, .92, .56, .5); dot(g, '#2f8a5c', .66, .72, .44, .4); dot(g, '#55b06f', .55, .56, .2, .15); dot(g, '#3f9a64', .92, .98, .16, .1); });
    S[6] = make(1, 1, g => [['#ff8f97', .28, .4], ['#ffd76a', .66, .32], ['#c5b9ff', .52, .72]].forEach(([c, x, y]) => { box(g, '#4aa06f', x - .02, y, .04, .2); for (let a = 0; a < 5; a++) dot(g, c, x + Math.cos(a * 1.257) * .075, y + Math.sin(a * 1.257) * .075, .055); dot(g, '#fff6d8', x, y, .045); }));
    S[7] = make(1, 2, g => { dot(g, 'rgba(8,16,35,.4)', .55, 1.86, .28, .1); rr(g, '#3a3f5e', .45, .8, .1, 1.06, .04); rr(g, '#4c5278', .36, 1.74, .28, .12, .04); rr(g, '#3a3f5e', .27, .3, .46, .1, .04); rr(g, '#ffe39a', .31, .38, .38, .42, .06); rr(g, '#fff8dd', .38, .44, .14, .28, .05); rr(g, '#3a3f5e', .29, .78, .42, .07, .03); });
    S[10] = make(1, 1 + TOP, g => { [.08, .4, .72].forEach(x => { rr(g, '#e8dcd0', x, .85, .2, .8, .06); rr(g, '#bfa99c', x + .14, .87, .06, .78, .03); }); rr(g, '#d6c6ba', 0, 1.05, 1, .12, .02); rr(g, '#d6c6ba', 0, 1.36, 1, .12, .02); });
    S[11] = cube('#ffd45e', '#d99a2b', '#fff0ac', g => { rr(g, '#ffe48c', .16, .32, .68, .64, .08); rr(g, '#f2bb3e', .24, .4, .52, .48, .06); rr(g, '#b97a1c', .14, 1.28, .72, .28, .05); });
    S[12] = cube('#ff8f97', '#a34a86', '#ffffff', g => ['#ff7d86', '#ffb35c', '#ffe36a', '#67dba0', '#66b6ff', '#a08bff'].forEach((c, i) => { box(g, c, i / 6, .15, .17, 1); box(g, c, i / 6, 1.15, .17, .55); box(g, 'rgba(20,10,60,.28)', i / 6, 1.15, .17, .55); }));
    S[13] = make(1, 1 + TOP, g => { dot(g, 'rgba(8,16,35,.4)', .52, 1.58, .4, .12); const p = (c, ...a) => { g.fillStyle = c; g.beginPath(); a.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
      p('#4fd8e0', [.5, .1], [.74, .5], [.66, 1.58], [.34, 1.58], [.28, .5]); p('#c6fbff', [.5, .1], [.5, 1.58], [.34, 1.58], [.28, .5]); p('#2ba0bd', [.74, .5], [.66, 1.58], [.5, 1.58], [.54, .6]); p('#38bccc', [.8, .95], [.95, 1.15], [.86, 1.6], [.68, 1.6]); p('#9df1f7', [.14, 1.02], [.3, 1.2], [.3, 1.6], [.12, 1.6]); });
    S[14] = cube('#eef4ff', '#b9c9ec', '#ffffff', g => { dot(g, '#dbe6fb', .3, .5, .13, .08); dot(g, '#dbe6fb', .7, .85, .16, .09); });
    S[15] = make(1.5, 2.2, g => { const tri = (c, y, w, hh) => { g.fillStyle = c; g.beginPath(); g.moveTo(.75, y); g.lineTo(.75 + w, y + hh); g.quadraticCurveTo(.75, y + hh + .12, .75 - w, y + hh); g.fill(); }; dot(g, 'rgba(8,16,35,.35)', .8, 1.98, .5, .15); rr(g, '#6b4532', .66, 1.6, .18, .4, .04);
      tri('#155244', 1, .62, .72); tri('#1c6a53', .62, .5, .66); tri('#26836230', .62, .5, .66); tri('#268362', .3, .37, .56); [['#ff8f97', .5, 1.55], ['#ffd45e', .85, 1.62], ['#7fbcff', 1.08, 1.5], ['#ffd45e', .58, 1.15], ['#ff8f97', .92, 1.2], ['#7fbcff', .75, .8], ['#ff8f97', .68, .62]].forEach(([c, x, y]) => dot(g, c, x, y, .055));
      g.fillStyle = '#ffe36a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? .06 : .14; g.lineTo(.75 + Math.cos(a) * q, .28 + Math.sin(a) * q); } g.fill(); });
    S[16] = make(1, 2, g => { dot(g, 'rgba(8,16,35,.35)', .52, 1.86, .4, .12); dot(g, '#c5d3f2', .5, 1.56, .36, .32); dot(g, '#f3f7ff', .47, 1.52, .33, .3); dot(g, '#c5d3f2', .5, 1.06, .27, .25); dot(g, '#f3f7ff', .48, 1.03, .25, .23); rr(g, '#ff7d86', .27, 1.2, .46, .1, .05); rr(g, '#e0606c', .6, 1.24, .1, .28, .04); dot(g, '#23264a', .4, 1, .035); dot(g, '#23264a', .57, 1, .035); g.fillStyle = '#ffa24d'; g.beginPath(); g.moveTo(.47, 1.05); g.lineTo(.74, 1.1); g.lineTo(.47, 1.12); g.fill(); rr(g, '#33327a', .26, .76, .46, .07, .03); rr(g, '#33327a', .33, .5, .32, .28, .04); rr(g, '#9391ff', .33, .69, .32, .06, 0); });
    S[17] = cube('#ff8f97', '#c9525f', '#ffc2c6', g => { box(g, '#ffe36a', .42, .15, .16, 1.55); box(g, '#ffe36a', 0, .58, 1, .16); dot(g, '#fff0ac', .38, .6, .13, .09); dot(g, '#fff0ac', .62, .6, .13, .09); dot(g, '#e0b83c', .5, .64, .07); });
    S[18] = make(1, 1, g => { box(g, '#d9bd86', 0, 0, 1.02, 1.02); for (let k = 0; k < 9; k++) box(g, k % 2 ? '#e8d09d' : '#c3a56d', hash(k, 1, 31) * .9, hash(k, 2, 31) * .9, .07, .045); });
    S[19] = cube('#e8c45c', '#b98f35', '#f8e08f', g => { g.strokeStyle = '#c99f3f'; g.lineWidth = .025; for (let k = 0; k < 9; k++) { const x = hash(k, 3, 31) * .8, y = .2 + hash(k, 4, 31) * .85; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .18, y + .06); g.stroke(); } box(g, '#8f5c36', .2, .15, .06, 1.55); box(g, '#8f5c36', .74, .15, .06, 1.55); });
    S[20] = make(1, 1 + TOP, g => { dot(g, 'rgba(8,16,35,.35)', .5, 1.58, .26, .08); rr(g, '#7c4e29', .45, .9, .1, .7, .03); rr(g, '#8a5930', .06, .46, .88, .56, .07); rr(g, '#d29b62', .1, .5, .8, .46, .05); [.6, .71, .82].forEach((y, i) => rr(g, '#7c4e29', .2, y, i === 2 ? .36 : .6, .045, .02)); });
    S[21] = make(1, 2, g => { dot(g, 'rgba(8,16,35,.35)', .3, 1.86, .2, .07); rr(g, '#d6d9ea', .24, .25, .08, 1.6, .04); dot(g, '#ffd45e', .28, .22, .08); g.fillStyle = '#7fbcff'; g.beginPath(); g.moveTo(.32, .34); g.quadraticCurveTo(.6, .22, .95, .38); g.lineTo(.95, .62); g.quadraticCurveTo(.6, .46, .32, .6); g.fill(); g.fillStyle = '#ffd45e'; g.beginPath(); g.moveTo(.32, .6); g.quadraticCurveTo(.6, .46, .95, .62); g.lineTo(.95, .86); g.quadraticCurveTo(.6, .7, .32, .86); g.fill(); });
    S[22] = make(1, 1, g => { box(g, '#c93f2e', 0, 0, 1.02, 1.02); dot(g, '#ff8a3c', .3, .34, .22, .13); dot(g, '#ffd45e', .3, .34, .12, .06); dot(g, '#ff8a3c', .72, .72, .2, .12); dot(g, '#ffd45e', .72, .72, .1, .05); dot(g, '#e8633a', .78, .2, .12, .07); });
    S[23] = make(1, 1 + TOP, g => { dot(g, 'rgba(8,16,35,.35)', .5, 1.5, .5, .16); dot(g, '#8a90a6', .5, 1.36, .48, .24); dot(g, '#bcc2d3', .5, 1.28, .48, .24); dot(g, '#3f8be0', .5, 1.28, .39, .18); rr(g, '#9aa0b5', .44, .72, .12, .56, .04); dot(g, '#bcc2d3', .5, .74, .22, .09); g.strokeStyle = '#bfe4ff'; g.lineWidth = .05; g.lineCap = 'round'; [-.34, -.18, .18, .34].forEach(d => { g.beginPath(); g.moveTo(.5, .62); g.quadraticCurveTo(.5 + d, .3, .5 + d, 1.2); g.stroke(); }); });
    S[24] = make(1, 1, g => { box(g, '#6d4630', 0, 0, 1.02, 1.02); for (let i = 0; i < 4; i++) { rr(g, '#8a5c42', .06, .07 + i * .24, .88, .13, .06); rr(g, '#a3704f', .1, .07 + i * .24, .8, .05, .03); } });
    S[33] = make(1, 1 + TOP, g => { dot(g, 'rgba(8,16,35,.4)', .5, 1.56, .46, .13); rr(g, '#8a5930', .08, .86, .84, .68, .08); rr(g, '#b97a3e', .08, .62, .84, .4, .16); rr(g, '#d99a55', .12, .65, .76, .12, .06); box(g, '#ffd45e', .44, .62, .12, .92); box(g, '#ffd45e', .08, .98, .84, .07); rr(g, '#fff0ac', .4, .94, .2, .2, .05); dot(g, '#8a5930', .5, 1.04, .035); });
    S[34] = make(1, 1 + TOP, g => { box(g, '#4c5278', 0, .15, 1, 1.55); rr(g, '#7a4a2a', .1, .3, .8, 1.4, .14); for (const x of [.3, .5, .7]) box(g, '#5a3520', x, .32, .03, 1.38); box(g, '#aeb6c9', .1, .62, .8, .07); box(g, '#aeb6c9', .1, 1.3, .8, .07); dot(g, '#ffd45e', .78, 1.02, .05); });
    S[30] = make(1, 2, g => { dot(g, 'rgba(8,16,35,.4)', .54, 1.84, .46, .14); g.fillStyle = '#6d7389'; g.beginPath(); g.moveTo(.16, .8); g.lineTo(.84, .8); g.lineTo(.94, 1.84); g.lineTo(.06, 1.84); g.fill(); g.fillStyle = '#9aa0b5'; g.beginPath(); g.moveTo(.16, .8); g.lineTo(.55, .8); g.lineTo(.55, 1.84); g.lineTo(.06, 1.84); g.fill(); rr(g, '#33327a', .4, 1.3, .2, .34, .09); box(g, '#bcc2d3', .06, .62, .88, .22); [.06, .4, .74].forEach(x => box(g, '#bcc2d3', x, .46, .2, .2)); dot(g, '#5fe0b0', .5, .42, .17); dot(g, '#d5fff0', .45, .36, .07); });
    S[31] = make(1, 1, g => { rr(g, '#4c5278', .06, .1, .88, .84, .1); [[.2, .42], [.5, .42], [.8, .42], [.35, .8], [.65, .8]].forEach(([x, y]) => { g.fillStyle = '#8a90a6'; g.beginPath(); g.moveTo(x - .11, y); g.lineTo(x, y - .34); g.lineTo(x + .11, y); g.fill(); g.fillStyle = '#eceafd'; g.beginPath(); g.moveTo(x - .11, y); g.lineTo(x, y - .34); g.lineTo(x, y); g.fill(); }); });
    S[32] = make(2, 2.6, g => g.drawImage(S[13], 0, 0, 2, 2 * (1 + TOP) * .76));
    S.glow = make(6, 6, g => { const r = g.createRadialGradient(3, 3, 0, 3, 3, 3); r.addColorStop(0, 'rgba(255,214,120,.42)'); r.addColorStop(.4, 'rgba(255,190,110,.15)'); r.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = r; g.fillRect(0, 0, 6, 6); });
  }
  const emo = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  // p: {x,y,mv,left,av,color,hat,pet,nick,title,nickColor,say,me}
  function drawChar(g, p, sx, sy, t) {
    if (p.draw) return p.draw(g, sx, sy, T, t); // a monster draws itself
    const b = p.mv ? Math.sin(t / 75) : 0, up = Math.abs(b) * .06 * T, u = T;
    dot(g, 'rgba(8,12,35,.38)', sx, sy, .32 * u, .11 * u);
    if (p.pet) { const px = sx + (p.left ? .62 : -.62) * u, py = sy - .05 * u; dot(g, 'rgba(8,12,35,.3)', px, py + .03 * u, .2 * u, .07 * u); g.font = `${.44 * u}px ${emo}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(p.pet, px, py - Math.abs(Math.sin(t / 220)) * .08 * u); }
    rr(g, '#23264a', sx - .19 * u, sy - .22 * u + Math.max(0, b) * -.09 * u, .15 * u, .22 * u, .05 * u);
    rr(g, '#23264a', sx + .04 * u, sy - .22 * u + Math.max(0, -b) * -.09 * u, .15 * u, .22 * u, .05 * u);
    const by = sy - .6 * u - up;
    rr(g, p.color, sx - .25 * u, by, .5 * u, .46 * u, .15 * u); rr(g, 'rgba(12,10,50,.22)', sx + .1 * u, by, .15 * u, .46 * u, .12 * u); rr(g, 'rgba(255,255,255,.28)', sx - .2 * u, by + .06 * u, .07 * u, .26 * u, .04 * u);
    rr(g, p.color, sx - .35 * u, by + .1 * u + b * .05 * u, .13 * u, .25 * u, .06 * u); rr(g, p.color, sx + .22 * u, by + .1 * u - b * .05 * u, .13 * u, .25 * u, .06 * u);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.font = `${.66 * u}px ${emo}`; g.save(); g.translate(sx, by - .2 * u); if (p.left) g.scale(-1, 1); g.fillText(p.av, 0, 0); g.restore();
    if (p.hat) { g.font = `${.44 * u}px ${emo}`; g.fillText(p.hat, sx, by - .62 * u); }
    if (!p.nick) return;
    let y = by - (p.hat ? .98 : .72) * u;
    g.font = '600 13px Onest,system-ui,sans-serif'; const w = g.measureText(p.nick).width + 14;
    rr(g, 'rgba(14,15,30,.78)', sx - w / 2, y - 10, w, 20, 10); g.fillStyle = p.nickColor || '#eceafd'; g.fillText(p.nick, sx, y + 1);
    if (p.emo) { g.font = `${.75 * u}px ${emo}`; g.fillText(p.emo, sx, y - .62 * u - Math.abs(Math.sin(t / 180)) * .15 * u); return; }
    if (p.say) { g.font = '500 14px Onest,system-ui,sans-serif'; let s = p.say; while (s.length > 4 && g.measureText(s).width > 190) s = s.slice(0, -2); if (s !== p.say) s += '…';
      const bw = g.measureText(s).width + 20; y -= 32; rr(g, '#f3f1ff', sx - bw / 2, y - 14, bw, 28, 12); g.fillStyle = '#f3f1ff'; g.beginPath(); g.moveTo(sx - 6, y + 13); g.lineTo(sx + 6, y + 13); g.lineTo(sx, y + 20); g.fill(); g.fillStyle = '#17172b'; g.fillText(s, sx, y + 1); }
  }

  // Attach to a canvas. opt: people(): list to draw, onFrame(dt), camera(): {x,y}, target(): highlighted cell
  function mount(cv, opt) {
    const g = cv.getContext('2d'); let on = false, last = 0, w = 0, h = 0, cam = { x: 0, y: 0 };
    function size() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), nt = Math.max(36, Math.min(58, Math.round(Math.sqrt(r.width * r.height) / 13)));
      if (!r.width) return; w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; if (nt !== T || d !== R || !S.grass) { T = nt; R = d; sprites(); } }
    const ro = new ResizeObserver(size); ro.observe(cv);
    function frame(t) {
      if (!on) return; requestAnimationFrame(frame);
      const dt = Math.min(.05, (t - last) / 1000); last = t; if (!w) return;
      view = opt.view || null; opt.onFrame?.(dt, t);
      const c = opt.camera(t), hw = w / T / 2, hh = h / T / 2, cl = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
      cam.x = cl(c.x, hw, vw() - hw); cam.y = cl(c.y, hh, vh() - hh);
      const ox = Math.round(w / 2 - cam.x * T), oy = Math.round(h / 2 - cam.y * T), x0 = Math.floor(cam.x - hw) - 1, x1 = Math.ceil(cam.x + hw) + 1, y0 = Math.floor(cam.y - hh) - 1, y1 = Math.ceil(cam.y + hh) + 2;
      g.setTransform(R, 0, 0, R, 0, 0); g.fillStyle = '#1f4f9a'; g.fillRect(0, 0, w, h);
      const wf = Math.floor(t / 700) % 2, img = (s, x, y, sw, sh) => g.drawImage(s, x, y, sw * T + .5, sh * T + .5);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const b = at(x, y), px = ox + x * T, py = oy + y * T;
        if (b === 9) { img(S.water[(wf + x + y) & 1], px, py, 1, 1); if (y > 0 && at(x, y - 1) !== 9) img(S.bank, px, py, 1, .22); }
        else if (BLOCKS[b]?.flat) img(S[b], px, py, 1, 1); else if (view?.floor) img(S[view.floor], px, py, 1, 1); else img(S.grass[Math.floor(hash(x, y, 5) * 4)], px, py, 1, 1); }
      const hl = opt.target?.(); if (hl) { g.lineWidth = 2; g.strokeStyle = hl.ok ? '#f3f1ff' : '#ff8f97'; g.strokeRect(ox + hl.x * T + 1, oy + hl.y * T + 1, T - 2, T - 2); }
      const ppl = opt.people().slice().sort((a, b) => a.y - b.y); let pi = 0, glows = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) { const b = at(x, y); if (!b || BLOCKS[b]?.flat) { if (b === 22) glows.push([(ox + x * T) + T / 2, oy + y * T + T / 2]); continue; } const px = ox + x * T, py = oy + y * T;
          if (b === 5 || b === 15) img(S[b], px - .27 * T, py - 1.1 * T, 1.5, 2.2); else if (b === 6 || b === 31) img(S[b], px, py, 1, 1); else if (b === 16 || b === 21 || b === 30) img(S[b], px, py - T, 1, 2); else if (b === 32) { img(S[32], px - .5 * T, py - 1.55 * T, 2, 2.6); glows.push([px + T / 2, py]); } else if (b === 7) { img(S[7], px, py - T, 1, 2); glows.push([px + T / 2, py - .4 * T]); } else img(S[b], px, py - TOP * T, 1, 1 + TOP); }
        while (pi < ppl.length && ppl[pi].y < y + 1) { const p = ppl[pi++]; if (p.y >= y0 - 1) drawChar(g, p, ox + p.x * T, oy + p.y * T, t); }
      }
      opt.under?.(g, ox, oy, T, t, w, h);
      for (const [x, y] of glows) g.drawImage(S.glow, x - 3 * T, y - 3 * T, 6 * T, 6 * T);
      opt.over?.(g, ox, oy, T, t, w, h);
    }
    return { start() { if (on) return; on = true; size(); last = performance.now(); requestAnimationFrame(frame); }, stop() { on = false; },
      cell(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - w / 2) / T + cam.x, y: (e.clientY - r.top - h / 2) / T + cam.y }; } };
  }
  // Move with collision; a player who is already stuck inside a block may always walk out
  function step(p, dx, dy) {
    const r = .24, hit = (x, y) => solid(x - r, y) || solid(x + r, y) || solid(x - r, y - .22) || solid(x + r, y - .22), stuck = hit(p.x, p.y);
    const nx = Math.max(.4, Math.min(vw() - .4, p.x + dx)), ny = Math.max(.6, Math.min(vh() - .2, p.y + dy));
    let moved = false;
    if (dx && (stuck || !hit(nx, p.y))) { p.x = nx; moved = true; } if (dy && (stuck || !hit(p.x, ny))) { p.y = ny; moved = true; }
    return moved;
  }
  function icon(id) { if (!S.grass) sprites(); return (id === 32 ? S[13] : S[id] === undefined ? S.water[0] : S[id]).toDataURL(); }
  // A small map of the whole shared world: one pixel a cell
  const DOT = { 0: '#2f7264', 5: '#1a5241', 6: '#3f8070', 8: '#a99aa6', 9: '#2a63b8', 1: '#c98f56', 2: '#9aa0b5', 3: '#c65a55', 4: '#bfe4ff', 7: '#ffe39a', 14: '#eef4ff', 18: '#d9bd86', 22: '#ff6b3c', 11: '#ffd45e', 13: '#4fd8e0' };
  function map(cv, dots) { const keep = view; view = null; cv.width = W; cv.height = H; const g = cv.getContext('2d'); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = DOT[at(x, y)] || '#e58ad8'; g.fillRect(x, y, 1, 1); } for (const [x, y, c] of dots) { g.fillStyle = '#10101a'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = c; g.fillRect(x - 1, y - 1, 2, 2); } view = keep; }
  return { base() { view = null; }, map, emo, rr, dot, W, H, CH, REACH, BLOCKS, cells, at, solid, inside, mount, step, icon };
})();
