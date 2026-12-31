// Crystal defence — rules only, no drawing and no network, so the same code can be played by a test.
// One player's device (the host) runs step(); the others draw what it reports.
const DefSim = (() => {
  const W = 21, H = 15, CX = 10, CY = 7, NIGHTS = 10;
  const COST = { 1: 10, 31: 15, 30: 45 }, LIFE = { 1: 60, 31: 50, 30: 70 };
  // hp, speed (cells a second), damage a second, size
  const KIND = {
    s: { n: 'Слиз', hp: 20, v: 1.05, d: 5, r: .34 }, b: { n: 'Кажан', hp: 13, v: 1.7, d: 4, r: .28, fly: 1 },
    g: { n: 'Голем', hp: 95, v: .6, d: 14, r: .44 }, k: { n: 'Король слизів', hp: 380, v: .5, d: 22, r: .8 },
  };
  const GATES = [[CX, 0], [CX, H - 1], [0, CY], [W - 1, CY]];
  const border = (x, y) => (x === 0 || y === 0 || x === W - 1 || y === H - 1) && !GATES.some(g => g[0] === x && g[1] === y);
  const free = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && Math.max(Math.abs(x - CX), Math.abs(y - CY)) > 1;
  const maxHp = (k, n, c) => Math.round(KIND[k].hp * (1 + .11 * (n - 1)) * (k === 'k' ? .6 + .4 * c : 1));
  function wave(n, c) { // what comes on night n against c players
    const q = [], total = Math.round((3 + 1.9 * n) * (.72 + .28 * c));
    for (let i = 0; i < total; i++) { const r = Math.random(); q.push(n >= 4 && r < .16 ? 'g' : n >= 2 && r < .42 ? 'b' : 's'); }
    if (n % 5 === 0) q.splice(Math.floor(total / 2), 0, 'k'); return q;
  }
  function create() { return { mons: new Map(), cells: new Map(), hp: 100, kills: 0, n: 1, queue: [], next: 0, id: 1, fire: {}, path: null }; }
  // Cheapest way to the crystal from every cell; a wall costs extra, so monsters walk round it when that is quicker
  function route(S) {
    const dist = new Float32Array(W * H).fill(1e9), open = [[0, CX, CY]]; dist[CY * W + CX] = 0;
    while (open.length) { let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i; const [d, x, y] = open.splice(m, 1)[0]; if (d > dist[y * W + x]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H || border(X, Y)) continue; const c = S.cells.get(X + '_' + Y), nd = d + 1 + (c && c.b !== 31 ? 7 : 0); if (nd < dist[Y * W + X]) { dist[Y * W + X] = nd; open.push([nd, X, Y]); } } }
    S.path = dist;
  }
  const near = (S, x, y, r) => { let best = null, bd = r; for (const m of S.mons.values()) { const d = Math.hypot(m.x - x, m.y - y) - KIND[m.k].r; if (d < bd) { bd = d; best = m; } } return best; };
  function hurt(S, m, d) { m.hp -= d; if (m.hp <= 0 && S.mons.delete(m.id)) S.kills++; }
  function blast(S, x, y) { for (const m of [...S.mons.values()]) if (Math.hypot(m.x - x, m.y - y) < 2.9) { hurt(S, m, 38); const d = Math.hypot(m.x - x, m.y - y) || 1; if (m.k !== 'k') { m.x = Math.max(.5, Math.min(W - .5, m.x + (m.x - x) / d * .8)); m.y = Math.max(.5, Math.min(H - .5, m.y + (m.y - y) / d * .8)); } } }
  // players: [{ id, x, y }] who can shoot. Returns the cells whose strength changed.
  function step(S, dt, players, count) {
    const changed = new Set(); if (!S.path) route(S);
    if (S.queue.length && (S.next -= dt) <= 0) { S.next = Math.max(.45, 1.25 - .06 * S.n); const k = S.queue.shift(), g = GATES[Math.floor(Math.random() * Math.min(4, 1 + Math.ceil(S.n / 2)))], hp = maxHp(k, S.n, count); S.mons.set(S.id, { id: S.id, k, x: g[0] + .5, y: g[1] + .6, hp, max: hp }); S.id++; }
    const gun = (key, x, y, r, every, dmg) => { S.fire[key] = (S.fire[key] || 0) - dt; if (S.fire[key] > 0) return; const m = near(S, x, y, r); if (m) { S.fire[key] = every; hurt(S, m, dmg); } else S.fire[key] = 0; };
    for (const p of players) gun(p.id, p.x, p.y, 4.2, .55, 7);
    for (const [k, c] of S.cells) if (c.b === 30) { const [x, y] = k.split('_').map(Number); gun(k, x + .5, y + .5, 4, .85, 8); }
    for (const m of [...S.mons.values()]) {
      const K = KIND[m.k], cx = Math.floor(m.x), cy = Math.floor(m.y), dc = Math.hypot(m.x - CX - .5, m.y - CY - .5);
      const under = S.cells.get(cx + '_' + cy); if (under?.b === 31 && !K.fly) { hurt(S, m, 13 * dt); under.hp -= 5 * dt; changed.add(cx + '_' + cy); if (under.hp <= 0) S.cells.delete(cx + '_' + cy); }
      if (dc < 1 + K.r * .5) { S.hp = Math.max(0, S.hp - K.d * dt * .55); continue; }
      let tx = CX + .5, ty = CY + .5;
      if (!K.fly) { let best = S.path[cy * W + cx] ?? 1e9; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const d = S.path[Y * W + X]; if (d < best) { best = d; tx = X + .5; ty = Y + .5; } }
        const k = Math.floor(tx) + '_' + Math.floor(ty), c = S.cells.get(k); if (c && c.b !== 31 && Math.hypot(tx - m.x, ty - m.y) < 1.02 + K.r * .3) { c.hp -= K.d * dt * 1.4; changed.add(k); if (c.hp <= 0) { S.cells.delete(k); S.path = null; } continue; } }
      const d = Math.hypot(tx - m.x, ty - m.y) || 1, v = Math.min(d, K.v * dt); m.x += (tx - m.x) / d * v; m.y += (ty - m.y) / d * v;
    }
    if (!S.path) route(S);
    return changed;
  }
  return { W, H, CX, CY, NIGHTS, COST, LIFE, KIND, GATES, border, free, maxHp, wave, create, step, blast, route };
})();
if (typeof module !== 'undefined') module.exports = DefSim;
