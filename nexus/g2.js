// Nexus Chat — what the flat (2D) party games share: a screen with a top bar and a canvas, the database node, drawing helpers.
// All these games keep their fast data in draw/<party id>/…: the lobby removes it together with the party.
const G2 = (() => {
  const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1013904223 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296), hash = n => { n = Math.imul(n ^ n >>> 15, 2246822519); n = Math.imul(n ^ n >>> 13, 3266489917); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const emo = (g, e, x, y, s, a = 0) => { g.save(); g.translate(x, y); if (a) g.rotate(a); g.font = `${s}px ${World.emo}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(e, 0, s * .06); g.restore(); };
  const rr = (g, x, y, w, h, r, c) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = c; g.fill(); };
  const text = (g, t, x, y, s, c = '#fff', al = 'center', out) => { g.font = `700 ${s}px Onest,system-ui,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; if (out) { g.lineWidth = s * .28; g.lineJoin = 'round'; g.strokeStyle = out; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
  function screen(c, box, o = {}) {
    const { h } = c.A, chips = h('div.row', { style: 'gap:7px;flex:1;flex-wrap:wrap' }), cv = h('canvas.pcv'), cover = h('div.prole', { hidden: true }), big = h('div.rbig'), root = h('div.piz.g2.' + (o.cls || 'x'), null, cv, h('div.dtop', null, h('div.row', { style: 'gap:7px;flex-wrap:nowrap' }, h('button', { 'aria-label': 'Вийти з гри', onclick: c.quit }, '←'), chips, h('button', { 'aria-label': 'Фото', onclick: () => c.A.snap(cv) }, '📷'))), big, cover); box.append(root);
    const g = cv.getContext('2d'), S = { root, cv, g, W: 1, H: 1, d: 1, cover, big, chips, chip(t = '', cls = '') { const b = h('b.dchip' + cls, null, t); chips.append(b); return b; } }; let on = true, raf = 0, last = performance.now(), subs = [];
    const size = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; S.d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * S.d; cv.height = r.height * S.d; S.W = r.width; S.H = r.height; }, ro = new ResizeObserver(size); ro.observe(cv); size();
    S.loop = f => { const fr = t => { if (!on) return; raf = requestAnimationFrame(fr); const dt = Math.min(.05, (t - last) / 1000); last = t; if (c.A.tab() !== 'party') return; g.setTransform(S.d, 0, 0, S.d, 0, 0); f(g, dt, t); }; raf = requestAnimationFrame(fr); };
    S.node = p => c.A.raw(`draw/${c.id()}/${p}`); S.on = (p, f, ev = 'value', q = x => x) => { const r = q(S.node(p)), k = s => f(s.val(), s.key); r.on(ev, k, () => {}); subs.push(() => r.off(ev, k)); };
    S.keys = (dn, up) => { addEventListener('keydown', dn); if (up) addEventListener('keyup', up); subs.push(() => { removeEventListener('keydown', dn); up && removeEventListener('keyup', up); }); }; S.every = (ms, f) => { const t = setInterval(f, ms); subs.push(() => clearInterval(t)); };
    S.hold = (t, l, cls, dn, up = () => {}) => h('button.rbt' + cls, { 'aria-label': l, onpointerdown: e => { e.preventDefault(); dn(e); try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }, onpointerup: up, onpointercancel: up }, t);
    S.stop = () => { if (!on) return; on = false; cancelAnimationFrame(raf); ro.disconnect(); subs.forEach(f => f()); }; S.alive = () => on; return S;
  }
  // a new game: old fast data away, the first state in
  const begin = (c, s, extra) => c.A.raw('draw/' + c.id()).remove().catch(() => {}).then(() => c.put({ st: 'play', run: c.A.rid(6), s: { ph: null, e: null, r: null, t0: null, sd: Math.floor(Math.random() * 1e6), ...s }, ...extra }));
  const BOT = [['🤖', 'Некс', '#7fbcff'], ['👨‍🚀', 'Макс', '#eceafd'], ['🕶️', 'Тінь', '#8a8fb8'], ['👩‍🔬', 'Ліра', '#5fe0b0'], ['👨‍🍳', 'Базиліо', '#ffb35c']];
  return { rng, hash, emo, rr, text, screen, begin, BOT };
})();
if (typeof module !== 'undefined') module.exports = G2;
