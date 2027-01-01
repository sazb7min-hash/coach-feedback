// Dungeon — rules only (rooms, monsters, shots), so a test can play it. One device runs step(); the rest draw.
const DunSim = (() => {
  const W = 19, H = 13, ROOMS = 8, WALL = 2, LAVA = 22, SPIKE = 31, TORCH = 7, FLOOR = 8, CRYSTAL = 13;
  const CLASS = {
    knight: { n: 'Лицар', e: '🛡️', hp: 11, r: 1.9, d: 18, w: .5, cd: 9, s: 'Вихор меча: б’є всіх поруч', t: 'Міцний, б’ється впритул' },
    archer: { n: 'Лучниця', e: '🏹', hp: 6, r: 6.2, d: 8.5, w: .44, cd: 10, s: 'Злива стріл по п’ятьох ворогах', t: 'Стріляє здалеку' },
    mage: { n: 'Маг', e: '🔮', hp: 6, r: 4.8, d: 11.5, w: .72, cd: 12, s: 'Мороз: сповільнює всіх навколо', t: 'Влучає в кілька цілей' },
    healer: { n: 'Цілителька', e: '💚', hp: 6, r: 4.2, d: 7, w: .55, cd: 14, s: 'Лікує команду й піднімає полеглих', t: 'Рятує друзів' },
  };
  const KIND = { s: { hp: 24, v: 1.5, r: .34 }, b: { hp: 15, v: 2.4, r: .28, fly: 1 }, a: { hp: 22, v: 1.1, r: .32, shot: 2.3, far: 5.5 }, i: { hp: 34, v: 1, r: .34, shot: 2.9, far: 5, fan: 3 }, g: { hp: 110, v: .8, r: .46 }, k: { hp: 340, v: .75, r: .85, shot: 3.2, far: 9, fan: 8, boss: 1 }, d: { hp: 640, v: .9, r: 1, shot: 1.9, far: 10, fan: 5, boss: 1 } };
  const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1013904223 | 0, (s >>> 0) / 4294967296);
  // a room depends only on the seed and its number, so every device builds the same one
  function room(seed, n) {
    const r = rng(seed * 31 + n * 977), g = new Uint8Array(W * H).fill(FLOOR), set = (x, y, b) => g[y * W + x] = b, boss = n === 4 || n === ROOMS;
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (!x || !y || x === W - 1 || y === H - 1) set(x, y, WALL);
    set(0, 6, n > 1 ? WALL : WALL); for (const x of [4, 9, 14]) { set(x, 0, TORCH); }
    const t = boss ? 5 : Math.floor(r() * 5), sym = (x, y, b) => { for (const [X, Y] of [[x, y], [W - 1 - x, y], [x, H - 1 - y], [W - 1 - x, H - 1 - y]]) set(X, Y, b); };
    if (t === 0) { sym(5, 3, WALL); sym(5, 4, WALL); sym(8, 3, WALL); } if (t === 1) { for (const x of [7, 8, 9]) for (const y of [5, 6, 7]) sym(x, y, LAVA); sym(4, 3, CRYSTAL); } if (t === 2) { for (let y = 2; y < 6; y++) sym(6, y, WALL); for (const y of [3, 5]) sym(9, y, SPIKE); } if (t === 3) { for (let x = 5; x < 9; x++) sym(x, 4, SPIKE); sym(5, 2, WALL); sym(9, 2, CRYSTAL); } if (t === 4) { sym(4, 2, LAVA); sym(5, 2, LAVA); sym(4, 3, LAVA); sym(8, 4, WALL); } if (t === 5) { sym(5, 3, WALL); sym(5, 2, TORCH); }
    for (let y = 5; y < 8; y++) for (let x = 1; x < 4; x++) { set(x, y, FLOOR); set(W - 1 - x, y, FLOOR); } return g;
  }
  const solid = b => b === WALL || b === TORCH || b === CRYSTAL || b === 34;
  function wave(seed, n, c) {
    const r = rng(seed * 7 + n * 131), q = [], m = n === 4 || n === ROOMS, k = Math.round((m ? 2 + n / 2 : 3 + n * 1.05) * (.65 + .35 * c)); for (let i = 0; i < k; i++) { const x = r(); q.push(n >= 5 && x < .16 ? 'g' : n >= 3 && x < .36 ? 'i' : n >= 2 && x < .58 ? 'a' : x < .75 ? 'b' : 's'); }
    if (m) q.unshift(n === 4 ? 'k' : 'd'); return q;
  }
  function create(seed, n, c, id = 1) {
    const S = { seed, n, c, g: room(seed, n), mons: new Map(), shots: [], fire: {}, id, sid: 1, t: 0, fieldT: 0, field: null, queue: wave(seed, n, c) }; for (const k of S.queue.splice(0, 4 + c)) add(S, k); return S;
  }
  function add(S, k, x, y) { const q = KIND[k], hp = Math.round(q.hp * (1 + .07 * (S.n - 1)) * (q.boss ? .45 + .55 * S.c : 1)); if (x === undefined) for (let i = 0; i < 30; i++) { x = 7 + Math.random() * 10; y = 1.5 + Math.random() * 10; if (!solid(S.g[Math.floor(y) * W + Math.floor(x)]) && S.g[Math.floor(y) * W + Math.floor(x)] !== LAVA) break; } S.mons.set(S.id, { id: S.id, k, x, y, hp, max: hp, cool: 1 + Math.random() * 2, slow: 0 }); S.id++; }
  function flow(S, ps) { const f = new Int16Array(W * H).fill(999), q = []; for (const p of ps) { const i = Math.floor(p.y) * W + Math.floor(p.x); if (f[i]) { f[i] = 0; q.push(i); } } for (let h = 0; h < q.length; h++) { const i = q[h]; for (const d of [1, -1, W, -W]) { const j = i + d; if (j < 0 || j >= f.length || solid(S.g[j]) || S.g[j] === LAVA || f[j] <= f[i] + 1) continue; f[j] = f[i] + 1; q.push(j); } } S.field = f; }
  const hurt = (S, m, d) => { m.hp -= d; if (m.hp <= 0 && S.mons.delete(m.id) && m.k === 'k') for (let i = 0; i < 4; i++) add(S, 's', m.x + Math.cos(i * 1.6), Math.max(1.5, Math.min(H - 1.5, m.y + Math.sin(i * 1.6)))); };
  const close = (S, x, y, r) => [...S.mons.values()].map(m => [Math.hypot(m.x - x, m.y - y) - KIND[m.k].r, m]).filter(a => a[0] < r).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  function skill(S, p) { const C = CLASS[p.c], k = 1 + .2 * (p.dl || 0); if (p.c === 'knight') for (const m of close(S, p.x, p.y, 2.5)) hurt(S, m, 42 * k); if (p.c === 'archer') for (const m of close(S, p.x, p.y, 7.5).slice(0, 5)) hurt(S, m, 26 * k); if (p.c === 'mage') for (const m of close(S, p.x, p.y, 4.4)) { m.slow = 3.5; hurt(S, m, 20 * k); } if (p.c === 'healer') for (const m of close(S, p.x, p.y, 3)) hurt(S, m, 12 * k); return C; }
  // players: { id, x, y, c: class, dl, rl: upgrades of damage and speed }; only those on their feet
  function step(S, dt, ps) {
    S.t += dt; if (S.queue.length && S.mons.size < 3 + S.c) add(S, S.queue.shift()); if ((S.fieldT -= dt) <= 0) { S.fieldT = .35; flow(S, ps); }
    for (const p of ps) { const C = CLASS[p.c] || CLASS.knight; S.fire[p.id] = (S.fire[p.id] || 0) - dt; if (S.fire[p.id] > 0) continue; const l = close(S, p.x, p.y, C.r), d = C.d * (1 + .2 * (p.dl || 0)); if (!l.length) { S.fire[p.id] = 0; continue; } S.fire[p.id] = C.w * Math.pow(.87, p.rl || 0); hurt(S, l[0], d); if (p.c === 'knight' && l[1]) hurt(S, l[1], d * .6); if (p.c === 'mage') for (const m of close(S, l[0].x, l[0].y, 1.2)) if (m !== l[0]) hurt(S, m, d * .5); }
    for (const m of [...S.mons.values()]) {
      const K = KIND[m.k]; let t = null, bd = 99; for (const p of ps) { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd) { bd = d; t = p; } } if (!t) continue; m.slow = Math.max(0, m.slow - dt); const v = K.v * (m.slow ? .4 : 1) * (m.k === 'd' && m.hp < m.max / 2 ? 1.35 : 1);
      if (K.shot && (m.cool -= dt) <= 0 && bd < K.far + 2) { m.cool = K.shot * (.85 + Math.random() * .4); const a = Math.atan2(t.y - .3 - m.y, t.x - m.x), n = K.fan || 1, full = m.k === 'k'; for (let i = 0; i < n; i++) { const b = full ? a + i * 6.283 / n : a + (i - (n - 1) / 2) * .3, s = m.k === 'd' ? 4.6 : m.k === 'k' ? 3.1 : 3.9; S.shots.push({ id: S.sid++, x: m.x, y: m.y - .3, vx: Math.cos(b) * s, vy: Math.sin(b) * s, t: S.t }); } if (m.k === 'd' && Math.random() < .25 && S.mons.size < 6 + S.c) add(S, 'b', m.x, m.y); }
      if (K.far && !K.boss && bd < K.far * .7) continue; let tx = t.x, ty = t.y; if (!K.fly && bd > 1) { const cx = Math.floor(m.x), cy = Math.floor(m.y); let b = S.field[cy * W + cx] ?? 999; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = S.field[(cy + dy) * W + cx + dx]; if (f < b) { b = f; tx = cx + dx + .5; ty = cy + dy + .5; } } }
      const d = Math.hypot(tx - m.x, ty - m.y) || 1, go = Math.min(d, v * dt), nx = m.x + (tx - m.x) / d * go, ny = m.y + (ty - m.y) / d * go; if (K.fly || !solid(S.g[Math.floor(m.y) * W + Math.floor(nx)])) m.x = nx; if (K.fly || !solid(S.g[Math.floor(ny) * W + Math.floor(m.x)])) m.y = ny;
      for (const o of S.mons.values()) if (o !== m && o.id > m.id) { const q = Math.hypot(o.x - m.x, o.y - m.y), w = (K.r + KIND[o.k].r) * .8; if (q < w && q > .01) { const u = (w - q) / 2; o.x += (o.x - m.x) / q * u; o.y += (o.y - m.y) / q * u; } }
      m.x = Math.max(1.2, Math.min(W - 1.2, m.x)); m.y = Math.max(1.3, Math.min(H - 1.05, m.y));
    }
    S.shots = S.shots.filter(s => S.t - s.t < 2.2);
  }
  return { FLOOR, W, H, ROOMS, CLASS, KIND, WALL, LAVA, SPIKE, room, solid, create, step, skill, rng, close };
})();
if (typeof module !== 'undefined') module.exports = DunSim;
