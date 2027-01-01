// Pizzeria — rules and bots only: no drawing and no network, so a test can play a whole shift.
// Everything in the kitchen is a small string under a key (see io): mix, b1, b2, o1, o2, fry, s0…s7 (the pass), st_<ingredient>.
const Pizza = (() => {
  const ING = { f: ['Борошно', '🌾'], y: ['Дріжджі', '🧫'], s: ['Томатний соус', '🥫'], c: ['Сир', '🧀'], b: ['Базилік', '🌿'], p: ['Пепероні', '🍖'], h: ['Шинка', '🥓'], a: ['Ананас', '🍍'], m: ['Гриби', '🍄'], v: ['Перець', '🫑'], o: ['Оливки', '🫒'], t: ['Томати', '🍅'], k: ['Картопля', '🥔'], q: ['Кола', '🥤'] };
  const EXTRA = { w: ['Вода', '💧'], n: ['Сіль', '🧂'], g: ['Цукор', '🍬'], x: ['Оцет', '🍶'] }; // never run out; two of them are traps
  const DOUGH = 'fnwy', TOPS = 'scbphamvot';
  const MENU = {
    marg: { n: 'Маргарита', a: 'Маргариту', r: 'bcs', p: 80 }, pepp: { n: 'Пепероні', a: 'Пепероні', r: 'cps', p: 95 }, mush: { n: 'Грибна', a: 'Грибну', r: 'cms', p: 90 }, haw: { n: 'Гавайська', a: 'Гавайську', r: 'achs', p: 110 },
    meat: { n: 'М’ясна', a: 'М’ясну', r: 'chps', p: 120 }, veg: { n: 'Овочева', a: 'Овочеву', r: 'costv', p: 115 }, fr: { n: 'Картопля фрі', p: 45 }, co: { n: 'Кола', p: 25 },
  };
  const PIZZAS = Object.keys(MENU).filter(k => MENU[k].r), same = s => [...s].sort().join('');
  const kind = top => PIZZAS.find(k => MENU[k].r === same(top)) || 'odd';
  // How a pizza turned out after t ms in the oven; the player judges it only by its colour and the smoke
  const baked = t => t < 8000 ? 0 : t < 10000 ? 75 : t < 17000 ? 100 : t < 21000 ? 60 : -1; // 0 raw, -1 burnt
  const fried = t => t < 5000 ? 0 : t < 12000 ? 100 : t < 16000 ? 60 : -1;
  const HOUSES = [null, [-18, 23, 'червоний', '#d9574f'], [-4, 23, 'жовтий', '#f0bf3e'], [10, 23, 'зелений', '#59a866'], [24, 23, 'блакитний', '#62b3e6'], [38, 23, 'рожевий', '#ef92b6'], [52, 23, 'білий', '#eceef4'],
    [-18, 5, 'фіолетовий', '#8d6fd1'], [-41, 27, 'помаранчевий', '#ef8a3a'], [-23, 37, 'синій', '#3f64c9'], [-41, 45, 'коричневий', '#9c6b48'], [-32, 64, 'із ракетою', '#f4f6fb']];
  const ROAD = 14, SIDE = -32; // the main street runs along z = 14, the side street along x = -32
  const gate = h => { const [x, z] = HOUSES[h]; return h === 11 ? [x, z - 10] : h >= 8 ? [x + (x < SIDE ? 4.6 : -4.6), z] : [x, z + (z > ROAD ? -4.6 : 4.6)]; };
  const wayTo = h => { const [x, z] = gate(h); return h >= 8 ? [[0, ROAD], [SIDE, ROAD], [SIDE, z], [x, z]] : [[0, ROAD], [x, ROAD], [x, z]]; };
  const ROLES = {
    cook: { n: 'Кухар', e: '👨‍🍳', d: 'Робить тісто, збирає піцу за рецептом, пече й смажить. Рецепти треба пам’ятати!' },
    cash: { n: 'Касир', e: '🧾', d: 'Слухає клієнтів і телефон, пробиває саме те, що просили, видає замовлення в залі.' },
    cour: { n: 'Кур’єр', e: '🛵', d: 'Збирає замовлення, їде містом на скутері й шукає потрібний будинок.' },
    supp: { n: 'Постачальник', e: '🚚', d: 'Стежить за коморою та возить інгредієнти вантажівкою зі складу.' },
    cour2: { n: 'Другий кур’єр', e: '🛵', d: 'Допомагає з доставкою, коли вас п’ятеро.' },
  };
  // where the objects stand: x, z of the object, then where one stands to use it
  const AT = { mix: [-6.4, -5.3, -6.4, -4.1], b1: [-2.9, -2.2, -2.9, -3.3], b2: [-.3, -2.2, -.3, -3.3], o1: [1.7, -5.3, 1.7, -4.1], o2: [3.5, -5.3, 3.5, -4.1], fry: [5.2, -5.3, 5.2, -4.1], ice: [6.9, -5.3, 6.7, -4.1], bin: [7.4, -3.2, 6.5, -3.2], pan: [-7.3, -1.7, -6.2, -1.7], reg: [-3, .8, -3, -.3], pass: [3.4, .8, 3.4, -.3], truck: [11.5, -2, 11.5, 0], moto: [3.5, 9, 3.5, 9], store: [31, 3, 31, 5] };
  const CRATE = Object.keys(ING).map((k, i) => [k, 25 + (i % 7) * 2, i < 7 ? .6 : 5.4]);
  const SHIFT = 420000, CAP = 12, PACK = 6;

  function phrase(o) {
    const it = o.it.split(',').map(k => MENU[k].r ? `«${MENU[k].a}»` : { fr: 'картоплю фрі', co: 'колу' }[k]), l = it.length > 1 ? it.slice(0, -1).join(', ') + ' і ' + it.at(-1) : it[0], r = o.it.split(',').filter(k => MENU[k].r).map(k => ({ marg: 'з базиліком', pepp: 'з гострою ковбаскою', mush: 'з грибами', haw: 'з ананасом', meat: 'з м’ясом', veg: 'з овочами' })[k])[0];
    const say = [`Добрий день! Мені ${l}, будь ласка.`, `Привіт! Хочу ${l}. Дуже голодний!`, `Можна ${l}?${r ? ` Це ж та, що ${r}?` : ' Дякую!'}`, `Так, ${l}. І побільше серветок!`][o.x % 4];
    if (o.k === 'c') return say; const H = HOUSES[o.h];
    return o.h === 11 ? `Алло, це Макс Зоряний, винахідник. Везіть ${l}. Будинок 11, його видно здалеку: поруч стоїть ракета!` : [`Алло! ${say} Будинок ${o.h}, ${H[2]}.`, `Доставка? Хочу ${l}. Живу в будинку ${o.h}, він ${H[2]}.`, `Це піцерія? ${l}, адреса: номер ${o.h}.`][o.x % 3];
  }
  function order(n, rnd = Math.random) {
    const it = [PIZZAS[Math.floor(rnd() * PIZZAS.length)]]; if (rnd() < (n < 5 ? .05 : .22)) it.push(PIZZAS[Math.floor(rnd() * PIZZAS.length)]); if (rnd() < .3) it.push('fr'); if (rnd() < .35) it.push('co'); if (rnd() < .1) it.shift(); if (!it.length) it.push('co', 'fr');
    const k = n % 2 ? 'c' : 'p'; return { n, k, it: it.join(), h: k === 'c' ? 0 : n > 2 && rnd() < .2 ? 11 : 1 + Math.floor(rnd() * 10), x: Math.floor(rnd() * 12), st: 'ask' };
  }
  const PATIENCE = { ask: 60000, c: 190000, p: 260000 };
  const price = o => o.it.split(',').reduce((a, k) => a + MENU[k].p, 0);
  // what a customer pays: worse for a badly baked pizza, more for a quick one
  const pay = (o, q, now, ev) => { const left = Math.max(0, 1 - (now - o.t) / PATIENCE[o.k]); const star = Math.max(1, Math.min(5, Math.round(1 + 2.2 * q / 100 + 2.4 * left - (o.bad || 0)))); return { sum: Math.round(price(o) * (.55 + .45 * q / 100)) + (ev === 'critic' && star === 5 ? 60 : 0), tip: Math.round((o.h === 11 ? 60 : 20) * left + (o.k === 'p' ? 10 : 0)) * (ev === 'rush' || (ev === 'night' && o.k === 'p') ? 2 : 1), star }; };

  // Which slots of the pass make up this order, or null while something is missing
  function match(get, o) { const used = [], sl = [...Array(8).keys()]; for (const k of o.it.split(',')) { const i = sl.find(i => !used.includes(i) && String(get('s' + i) || '').split('~')[0] === k); if (i === undefined) return null; used.push(i); } return used; }
  const freeSlot = get => [...Array(8).keys()].find(i => !get('s' + i));

  // ---- the bots and the flow of customers: run on one device only ----
  // io: get(key), set(key, value), orders() -> {id: order}, put(id, patch), make(order), money(pay)
  function Host(io, botRoles, old) {
    const bots = {}; let n = 0, next = 0;
    for (const r of botRoles) bots[r] = old?.[r] || { r, x: AT[r === 'cook' ? 'b1' : r === 'cash' ? 'reg' : r === 'cour' ? 'moto' : 'truck'][2], z: AT[r === 'cook' ? 'b1' : r === 'cash' ? 'reg' : r === 'cour' ? 'moto' : 'truck'][3], a: 0, path: [], job: null, carry: '', veh: '', say: '' };
    const inK = z => z < -3, via = (b, x, z) => { const p = []; if (b.z < .2 && z < .2 && inK(b.z) !== inK(z) && x > -7 && Math.min(b.x, x) < 2) p.push([2.4, b.z], [2.4, z]); p.push([x, z]); return p; };
    const walk = (b, k) => { b.path = via(b, AT[k][2], AT[k][3]); }, ride = (b, pts, v) => { b.path = pts.slice(); b.veh = v; };
    const take = (k, n = 1) => { const v = io.get('st_' + k) || 0; if (v < n) return false; io.set('st_' + k, v - n); return true; };
    const live = st => Object.entries(io.orders()).filter(([, o]) => o.st === st).sort((a, b) => a[1].n - b[1].n);
    // a job is a generator: yield a number to wait that long, yield true to wait until the walk ends
    function* cook(b) {
      const have = {}; for (let i = 0; i < 8; i++) { const k = String(io.get('s' + i) || '').split('~')[0]; if (k) have[k] = (have[k] || 0) + 1; }
      let want = null; for (const [, o] of live('open')) { for (const k of o.it.split(',')) { if (have[k]) have[k]--; else { want = k; break; } } if (want) break; } if (!want || freeSlot(io.get) === undefined) return;
      const need = want === 'fr' ? ['k'] : want === 'co' ? ['q'] : ['f', 'y', ...MENU[want].r], no = need.find(k => !(io.get('st_' + k) > 0)); if (no) { b.say = 'Закінчується: ' + ING[no][0]; yield 2500; return; } b.say = '';
      const done = function* (v) { walk(b, 'pass'); b.carry = v; yield true; const s = freeSlot(io.get); if (s !== undefined) io.set('s' + s, v); b.carry = ''; yield 400; };
      if (want === 'co') { walk(b, 'ice'); yield true; take('q'); yield 600; yield* done('co~100'); return; }
      if (want === 'fr') { walk(b, 'fry'); yield true; while (io.get('fry')) yield 500; take('k'); io.set('fry', '@' + io.now()); yield 6200; io.set('fry', null); yield* done('fr~100'); return; }
      walk(b, 'mix'); yield true; take('f'); take('y'); yield 3200; b.carry = 'D'; walk(b, 'b1'); yield true; b.carry = ''; io.set('b1', 'D'); yield 1400;
      for (let i = 0; i <= MENU[want].r.length; i++) { io.set('b1', 'B' + MENU[want].r.slice(0, i)); if (i) take(MENU[want].r[i - 1]); yield 700; }
      io.set('b1', null); b.carry = 'B' + MENU[want].r; walk(b, 'o1'); yield true; b.carry = ''; io.set('o1', 'B' + MENU[want].r + '@' + io.now()); yield 10500; io.set('o1', null); yield* done(want + '~' + (Math.random() < .8 ? 100 : 75));
    }
    function* cash(b) {
      for (const [id, o] of live('open')) if (o.k === 'c') { const s = match(io.get, o); if (!s) continue; walk(b, 'pass'); yield true; const s2 = match(io.get, o); if (!s2) return; const q = Math.min(...s2.map(i => +String(io.get('s' + i)).split('~')[1])); s2.forEach(i => io.set('s' + i, null)); io.put(id, { st: 'pack' }); b.carry = 'bag:' + o.n; walk(b, 'reg'); yield true; b.carry = ''; const p = pay(o, q, io.now(), io.ev?.()); io.put(id, { st: 'done', star: p.star }); io.money(p); yield 700; return; }
      const a = live('ask')[0]; if (a) { walk(b, 'reg'); yield true; yield 3600; if (io.orders()[a[0]]?.st === 'ask') io.put(a[0], { st: 'open' }); }
    }
    function* cour(b) {
      for (const [id, o] of live('open')) if (o.k === 'p') { if (!match(io.get, o)) continue; b.path = [[3.4, 1.9]]; if (b.z > 6) b.path.unshift([0, 6.6], [0, 4]); yield true; const s = match(io.get, o); if (!s) return; const q = Math.min(...s.map(i => +String(io.get('s' + i)).split('~')[1])); s.forEach(i => io.set('s' + i, null)); io.put(id, { st: 'pack' }); b.carry = 'bag:' + o.n;
        b.path = [[0, 4], [0, 6.6], [3.5, 9]]; yield true; ride(b, wayTo(o.h), 's'); yield true; b.veh = ''; yield 1500; b.carry = ''; const p = pay(o, q, io.now(), io.ev?.()); if (io.orders()[id]?.st === 'pack') { io.put(id, { st: 'done', star: p.star }); io.money(p); } ride(b, wayTo(o.h).reverse().slice(1).concat([[3.5, 9]]), 's'); yield true; b.veh = ''; return; }
    }
    function* supp(b) {
      const low = Object.keys(ING).sort((x, y) => (io.get('st_' + x) || 0) - (io.get('st_' + y) || 0)).slice(0, 4); if ((io.get('st_' + low[0]) || 0) > 3) return;
      const go = [[11.5, ROAD], [31, ROAD], [31, 9.5]]; if (b.x < 9) { b.path = [[6.5, -1], [9.4, -1.5], [11.5, 0]]; yield true; } ride(b, go, 't'); yield true; b.veh = ''; b.path = [[31, 3]]; yield true; yield 2600; b.path = [[31, 9.5]]; yield true; b.carry = 'cr:' + low[0]; ride(b, go.slice().reverse().slice(1).concat([[11.5, 0]]), 't'); yield true; b.veh = ''; b.path = [[9.4, -1.5], [6.5, -1], [-6.2, -1.2], [-6.2, -1.7]]; yield true;
      for (const k of low) { b.carry = 'cr:' + k; yield 500; io.set('st_' + k, Math.min(CAP, (io.get('st_' + k) || 0) + PACK)); } b.carry = ''; b.path = [[6.5, -1], [9.4, -1.5], [11.5, 0]]; yield true;
    }
    const JOB = { cook, cash, cour, supp };
    function step(dt, left) { // dt in ms, left: ms until closing
      const t = io.now(), all = Object.entries(io.orders()), open = all.filter(([, o]) => o.st !== 'done' && o.st !== 'lost');
      for (const [id, o] of open) if (t - o.t > (o.st === 'ask' ? PATIENCE.ask : PATIENCE[o.k])) { io.put(id, { st: 'lost', star: 1 }); }
      n = Math.max(n, ...all.map(([, o]) => o.n), 0);
      if ((next -= dt) <= 0 && left > 45000 && open.length < (io.ev?.() === 'rush' ? 7 : 5) && open.filter(([, o]) => o.st === 'ask').length < 2) { const ev = io.ev?.(), o = order(n + 1); if (ev === 'max' && o.k === 'p') o.h = 11; io.make({ ...o, t }); n++; next = (21000 + Math.random() * 9000) * (bots.cook ? 1 : 1.4) * (ev === 'rush' ? .55 : 1); }
      for (const b of Object.values(bots)) {
        let go = (b.veh ? 9.5 : 3.3) * dt / 1000; while (go > 0 && b.path.length) { const [x, z] = b.path[0], dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d > .01) b.a = Math.atan2(dx, dz); if (d <= go) { b.x = x; b.z = z; b.path.shift(); go -= d; } else { b.x += dx / d * go; b.z += dz / d * go; go = 0; } }
        if (b.wait > 0) { b.wait -= dt; continue; } if (b.path.length) continue;
        if (!b.job) b.job = JOB[b.r](b); const y = b.job.next(); if (y.done) { b.job = null; b.wait = 500; } else if (typeof y.value === 'number') b.wait = y.value;
      }
    }
    return { step, bots };
  }
  const stock = () => Object.fromEntries(Object.keys(ING).map(k => ['st_' + k, k === 'f' || k === 'y' || k === 's' || k === 'c' ? 9 : 5]));
  return { ING, EXTRA, DOUGH, TOPS, MENU, PIZZAS, kind, same, baked, fried, HOUSES, gate, wayTo, ROAD, SIDE, ROLES, AT, CRATE, SHIFT, CAP, PACK, PATIENCE, phrase, order, pay, price, match, freeSlot, Host, stock };
})();
if (typeof module !== 'undefined') module.exports = Pizza;
