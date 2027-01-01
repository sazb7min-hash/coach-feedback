// Nexus Chat — pets: levels, food, and turn-based fights (two players, or the league of trainers).
// A fight is worked out from the seed and the list of moves, so both devices always see the same result.
const PetRules = (() => {
  const EL = { f: ['🔥', 'Вогонь', '#ff8a5c'], w: ['💧', 'Вода', '#62b3f0'], n: ['🌿', 'Природа', '#62c07a'] }, BEAT = { f: 'n', n: 'w', w: 'f' };
  const PET = {
    p_chick: { e: '🐥', n: 'Курча', el: 'n', hp: 94, a: 18, d: 12, s: 14, x: ['Зернятко', 'лікує й додає сил', 'boost'] }, p_turt: { e: '🐢', n: 'Черепаха', el: 'w', hp: 122, a: 16.3, d: 16, s: 6, x: ['Панцир', 'щит на 2 ходи', 'shell'] },
    p_cat: { e: '🐈', n: 'Кіт', el: 'f', hp: 90, a: 17.5, d: 11, s: 17, x: ['Дев’ять життів', 'відновлює здоров’я', 'heal'] }, p_dog: { e: '🐕', n: 'Пес', el: 'n', hp: 107, a: 18.3, d: 13, s: 12, x: ['Грізний гавкіт', 'лякає: суперник слабшає', 'weak'] },
    p_pen: { e: '🐧', n: 'Пінгвін', el: 'w', hp: 110, a: 19, d: 14, s: 10, x: ['Ковзанка', 'удар і шанс збити з ніг', 'stun'] }, p_owl: { e: '🦉', n: 'Сова', el: 'n', hp: 94, a: 19.8, d: 11, s: 18, x: ['Нічне полювання', 'влучає в слабке місце', 'crit'] },
    p_dino: { e: '🦖', n: 'Динозавр', el: 'f', hp: 110, a: 18.5, d: 13, s: 8, x: ['Тупіт', 'дуже сильно, але й собі боляче', 'rush'] }, p_dra: { e: '🐉', n: 'Дракон', el: 'f', hp: 102, a: 18, d: 12, s: 13, x: ['Полум’яний подих', 'підпалює на 3 ходи', 'burn'] },
    p_bat: { e: '🦇', n: 'Кажан', el: 'w', hp: 94, a: 19, d: 11, s: 19, x: ['Вампір', 'забирає здоров’я собі', 'drain'] },
  };
  const level = x => Math.min(30, 1 + Math.floor(Math.sqrt((x || 0) / 12))), need = l => 12 * l * l;
  const rnd = s => { s = Math.imul(s ^ s >>> 15, 2246822519); s = Math.imul(s ^ s >>> 13, 3266489917); return ((s ^ s >>> 16) >>> 0) / 4294967296; };
  const MOVES = { hit: ['Удар', 'завжди доступний', 0], el: ['Стихія', 'сильніше проти слабшої стихії', 2], def: ['Захист', 'удвічі менше шкоди, +1 енергія', 0], x: ['', '', 3] };
  const fighter = (id, lv) => { const P = PET[id] || PET.p_chick, k = 1 + .045 * (lv - 1); return { id, lv, P, max: Math.round(P.hp * k), hp: Math.round(P.hp * k), a: P.a * k, d: P.d * k, s: P.s, en: 1, up: 0, weak: 0, shell: 0, burn: 0, stun: 0 }; };
  // a fair fight between players: a difference of more than four levels does not count
  const start = (a, b, fair) => { let [x, y] = [a.lv, b.lv]; if (fair) { const m = Math.min(x, y) + 4; x = Math.min(x, m); y = Math.min(y, m); } return { a: fighter(a.id, x), b: fighter(b.id, y), n: 0, log: [] }; };
  const can = (f, m) => MOVES[m] && f.en >= MOVES[m][2];
  function turn(F, ma, mb, seed) { // changes F, returns what happened as a list of [who, text, kind]
    const r = (i => () => rnd(seed + F.n * 97 + ++i * 31))(0), out = [], mv = { a: can(F.a, ma) ? ma : 'hit', b: can(F.b, mb) ? mb : 'hit' }; F.n++;
    const other = { a: 'b', b: 'a' }, dmg = (k, pow, el, sure) => { const A = F[k], B = F[other[k]], m = el ? BEAT[A.P.el] === B.P.el ? 1.45 : BEAT[B.P.el] === A.P.el ? .72 : 1 : 1, c = sure || r() < .1, v = Math.max(1, Math.round((A.a * (1 + .22 * A.up) * (A.weak ? .68 : 1)) * pow * m * (c ? 1.5 : 1) * (.9 + r() * .2) * 16 / (16 + B.d * .55) * (mv[other[k]] === 'def' ? .5 : 1) * (B.shell ? .55 : 1))); B.hp = Math.max(0, B.hp - v); out.push([k, `${v}${c ? ' 💥' : ''}${m > 1 ? ' ефективно!' : m < 1 ? ' слабо' : ''}`, 'hit', v]); return v; };
    const order = F.a.s * (.85 + r() * .3) >= F.b.s * (.85 + r() * .3) ? ['a', 'b'] : ['b', 'a'];
    for (const k of order) { const A = F[k], B = F[other[k]], m = mv[k]; if (A.hp <= 0 || B.hp <= 0) continue; if (A.stun) { A.stun = 0; out.push([k, 'не може встояти на ногах', 'msg']); continue; } A.en -= MOVES[m][2];
      if (m === 'hit') dmg(k, 1, 0); if (m === 'el') dmg(k, 1.42, 1); if (m === 'def') { A.en++; out.push([k, 'захищається', 'msg']); }
      if (m === 'x') { const x = A.P.x[2]; out.push([k, A.P.x[0] + '!', 'x']); const heal = p => { const v = Math.round(A.max * p); A.hp = Math.min(A.max, A.hp + v); out.push([k, '+' + v, 'heal']); };
        if (x === 'heal') heal(.36); if (x === 'boost') { heal(.2); A.up = Math.min(3, A.up + 1); } if (x === 'shell') { A.shell = 3; dmg(k, .9, 0); } if (x === 'weak') { B.weak = 3; dmg(k, 1.15, 0); } if (x === 'stun') { dmg(k, 1.25, 1); if (r() < .5) B.stun = 1; } if (x === 'crit') dmg(k, 1.3, 1, 1); if (x === 'rush') { const v = dmg(k, 2.15, 0); A.hp = Math.max(1, A.hp - Math.round(v * .25)); out.push([k, 'забився і сам', 'msg']); } if (x === 'burn') { dmg(k, 1.2, 1); B.burn = 3; } if (x === 'drain') { const v = dmg(k, 1.45, 0); A.hp = Math.min(A.max, A.hp + Math.round(v * .6)); out.push([k, '+' + Math.round(v * .6), 'heal']); } } }
    for (const k of ['a', 'b']) { const A = F[k]; if (A.burn && A.hp > 0) { const v = Math.round(A.max * .055); A.hp = Math.max(0, A.hp - v); A.burn--; out.push([other[k], `${v} від вогню`, 'hit', v]); } A.weak = Math.max(0, A.weak - 1); A.shell = Math.max(0, A.shell - 1); A.en = Math.min(5, A.en + 1); } return out;
  }
  const over = F => F.a.hp <= 0 && F.b.hp <= 0 ? 'd' : F.a.hp <= 0 ? 'b' : F.b.hp <= 0 ? 'a' : F.n >= 40 ? (F.a.hp / F.a.max >= F.b.hp / F.b.max ? 'a' : 'b') : null;
  function think(F, k, skill) { const A = F[k], B = F[k === 'a' ? 'b' : 'a']; if (Math.random() > skill) return ['hit', 'hit', 'def', 'el'][Math.floor(Math.random() * 4)]; if (A.en >= 3 && (A.P.x[2] === 'heal' ? A.hp < A.max * .6 : Math.random() < .75)) return 'x'; if (A.en >= 2 && BEAT[B.P.el] !== A.P.el && Math.random() < .7) return 'el'; return Math.random() < .2 ? 'def' : 'hit'; }
  const LEAGUE = [['Садівник Петрик', 'p_chick', 1], ['Рибалка Оля', 'p_turt', 3], ['Листоноша Іван', 'p_dog', 5], ['Бабуся Зіна', 'p_cat', 7], ['Полярник Тарас', 'p_pen', 9], ['Лісничка Майя', 'p_owl', 11], ['Кухар Борис', 'p_dino', 13], ['Капітан Лео', 'p_turt', 16], ['Спелеолог Юрко', 'p_bat', 18], ['Тренерка Віра', 'p_dog', 21], ['Лицар Данило', 'p_dra', 24], ['Чемпіонка Зоря', 'p_dra', 28]];
  return { EL, BEAT, PET, MOVES, LEAGUE, level, need, fighter, start, turn, over, think, can };
})();

// ---- the screen of a fight, the same for the league and for two players ----
function PetFight(A, box, o) { // o: { names:{a,b}, me:'a'|'b', F, seed, choose(move), quit }
  const { h } = A, R = PetRules, foe = o.me === 'a' ? 'b' : 'a', F = o.F; let lock = false, shown = null;
  const side = k => { const f = F[k], hp = h('i'), en = h('span'), st = h('span.sm'), pet = h('div.ppet', null, f.P.e), fl = h('div.pfl'); return { el: h('div.pside' + (k === o.me ? '.mine' : ''), null, h('div.pinfo', null, h('div.row', { style: 'gap:6px' }, h('b', { style: 'flex:1' }, o.names[k]), h('span.sm', null, `${R.EL[f.P.el][0]} рівень ${f.lv}`)), h('div.bar', null, hp), h('div.row.sm', { style: 'gap:8px' }, en, st)), h('div.pspot', null, pet, fl)), hp, en, st, pet, fl }; };
  const S = { a: side('a'), b: side('b') }, log = h('div.plog', { role: 'log' }), btn = {}, clock = h('b.cclock'), moves = h('div.pmoves', null, Object.entries(R.MOVES).map(([k, m]) => btn[k] = h('button', { onclick: () => pick(k) }, h('b', null, k === 'x' ? F[o.me].P.x[0] : k === 'el' ? `${R.EL[F[o.me].P.el][0]} ${R.EL[F[o.me].P.el][1]}` : m[0]), h('span.sm', null, k === 'x' ? F[o.me].P.x[1] : m[1]), m[2] > 0 && h('span.sm', null, '⚡'.repeat(m[2])))));
  box.replaceChildren(h('div.parena', null, h('div.ctop', null, h('button', { 'aria-label': 'Вийти з бою', onclick: o.quit }, '←'), h('div.cword', null, 'Бій улюбленців'), clock), h('div.pfield', null, S[foe].el, S[o.me].el), log, moves));
  function paint() { for (const k of ['a', 'b']) { const f = F[k], s = S[k]; s.hp.style.width = f.hp / f.max * 100 + '%'; s.hp.style.background = f.hp < f.max * .3 ? 'var(--pink)' : 'var(--mint)'; s.en.textContent = `${f.hp}/${f.max}  ` + '⚡'.repeat(f.en); s.st.textContent = (f.up ? '💪'.repeat(f.up) : '') + (f.shell ? '🐚' : '') + (f.weak ? '😨' : '') + (f.burn ? '🔥' : '') + (f.stun ? '💫' : ''); s.pet.classList.toggle('ko', f.hp <= 0); } for (const k in btn) { btn[k].disabled = lock || !R.can(F[o.me], k); btn[k].setAttribute('aria-pressed', String(shown === k)); } }
  function pick(k) { if (lock || !R.can(F[o.me], k)) return; lock = true; shown = k; paint(); A.sound('put'); o.choose(k); }
  async function play(ev) { for (const [k, t, kind] of ev) { const s = S[k], e = S[k === 'a' ? 'b' : 'a'], who = o.names[k]; if (kind === 'hit') { s.pet.classList.add('go'); e.pet.classList.add('ouch'); e.fl.textContent = '-' + t; A.sound('boom'); } else if (kind === 'heal') { s.fl.textContent = t; A.sound('ok'); } log.prepend(h('div', null, h('b', null, who), kind === 'hit' ? ` завдає ${t}` : ' ' + t)); paint(); await new Promise(r => setTimeout(r, 620)); for (const q of [s, e]) { q.pet.classList.remove('go', 'ouch'); q.fl.textContent = ''; } } lock = false; shown = null; paint(); }
  paint(); return { paint, play, clock, unlock() { lock = false; shown = null; paint(); }, pick, locked: () => lock };
}

const PetArena = (() => {
  const R = PetRules, TURN = 25000;
  const mineOf = A => Object.keys(R.PET).filter(k => A.mine().own?.[k] === 1);
  const lv = (A, k) => R.level(A.num(A.mine().pets?.[k]));
  function grow(A, k, x) { const was = lv(A, k); A.save({ pets: { [k]: A.num(A.mine().pets?.[k]) + x } }); if (lv(A, k) > was) { A.toast(`${R.PET[k].n}: тепер рівень ${lv(A, k)}!`); A.sound('win'); } }
  function choose(A, f, note) { // cards of one's own pets
    const { h } = A, l = mineOf(A); return h('div.shop', null, l.map(k => { const P = R.PET[k]; return h('button.it.pcard', { onclick: () => f(k) }, h('div.pic', null, P.e), h('b', null, P.n), h('span.sm.dim', null, `${R.EL[P.el][0]} рівень ${lv(A, k)}`), note && h('span.sm.dim', null, P.x[0])); }));
  }
  function ensure(A) { if (!mineOf(A).length) { A.save({ own: { p_chick: 1 }, pet: A.mine().pet || 'p_chick' }); A.toast('Тримай першого улюбленця: курча!'); } }
  // ---- home: feeding and the league ----
  function home(A) {
    ensure(A); const { h, num } = A, food = () => num(A.mine().food), done = num(A.mine().lg);
    A.modal(h('h2', null, 'Мої улюбленці'), h('p', null, `🍪 Корм: ${food()}. `, h('span.dim', null, 'Його дають ферма на острові, підземелля та піцерія.')), h('div.list', null, mineOf(A).map(k => { const P = R.PET[k], x = num(A.mine().pets?.[k]), l = R.level(x), a = R.need(l - 1), b = R.need(l); return h('div.pl', null, h('span', { style: 'font-size:38px' }, P.e), h('div.who', { style: 'display:grid;gap:5px' }, h('b', null, `${P.n} ${R.EL[P.el][0]}, рівень ${l}`), h('div.bar', null, h('i', { style: `width:${l >= 30 ? 100 : (x - a) / (b - a) * 100}%` })), h('span.sm.dim', null, `${P.x[0]}: ${P.x[1]}`)), h('button.go', { disabled: !food() || l >= 30, onclick() { A.save({ food: food() - 1 }); grow(A, k, 12); A.sound('put'); home(A); } }, 'Дати 🍪')); })),
      h('h3', null, `Ліга тренерів: ${done} з ${R.LEAGUE.length}`), h('div.list', null, R.LEAGUE.map(([n, k, l], i) => i <= done && i >= done - 1 && h('div.pl', null, h('span', { style: 'font-size:34px' }, R.PET[k].e), h('div.who', null, h('b', null, n), h('div.sm.dim', null, `${R.PET[k].n} ${R.EL[R.PET[k].el][0]}, рівень ${l}`)), h('button' + (i === done ? '.go' : ''), { onclick: () => league(A, i) }, i === done ? 'Битися' : 'Ще раз')))), h('button', { onclick: A.closeModal }, 'Закрити'));
  }
  function league(A, i) { A.modal(A.h('h2', null, 'Хто виходить на арену?'), choose(A, k => { A.closeModal(); solo(A, i, k); }, 1)); }
  function solo(A, i, k) {
    const [n, fk, fl] = R.LEAGUE[i], F = R.start({ id: k, lv: lv(A, k) }, { id: fk, lv: fl }), seed = Math.floor(Math.random() * 1e6); A.go('solo'); const box = document.getElementById('solo'); let end = false;
    const ui = PetFight(A, box, { F, me: 'a', names: { a: R.PET[k].n, b: n }, quit: () => A.go('games'), async choose(m) { await ui.play(R.turn(F, m, R.think(F, 'b', .35 + i * .055), seed)); const w = R.over(F); if (w && !end) { end = true; finish(w === 'a'); } } }); ui.clock.hidden = true;
    function finish(win) { const first = win && i === A.num(A.mine().lg), c = first ? 25 + i * 12 : win ? 6 : 2; grow(A, k, win ? 10 + i * 2 : 4); if (first) A.save({ lg: i + 1 }); A.earn(c, win ? 15 : 5, win ? 'Перемога!' : 'Гарний бій!'); if (first) A.food(3 + i); if (win) A.track('petwin'); A.track('plays'); A.sound(win ? 'win' : 'bad'); const t = first && i === R.LEAGUE.length - 1 ? A.drop(['t_arena']) : ''; box.append(A.h('div.prole', null, A.h('div', { style: 'text-align:center' }, A.h('div', { style: 'font-size:72px' }, win ? '🏆' : '😿'), A.h('h2', null, win ? 'Перемога!' : 'Поразка'), t && A.h('p', null, `Трофей: ${t}!`), A.h('button.go', { onclick: () => { A.go('games'); home(A); } }, 'Далі'), A.h('button', { onclick: () => solo(A, i, k) }, 'Ще раз')))); }
  }
  // ---- two players ----
  function begin(c, l) { c.A.raw('petb/' + c.id()).remove().catch(() => {}).then(() => c.put({ st: 'play', run: c.A.rid(6), s: { sd: Math.floor(Math.random() * 1e6), a: l[0], b: l[1], win: null } })); }
  function mount(c, box) {
    const A = c.A, { h, now, str } = A, me = A.me(), node = 'petb/' + c.id() + '/', raw = x => A.raw(node + x), s0 = c.p().s, mk = s0.a === me ? 'a' : 'b'; let d = {}, F = null, ui = null, dead = false, busy = false, t0 = now(), my = null; ensure(A);
    const r = raw(''), on = s => { d = s.val() || {}; go(); }; r.on('value', on); pickPet();
    function pickPet() { box.replaceChildren(h('div.pad.lob', null, h('h2', null, 'Обери улюбленця'), h('p.dim', null, 'Суперник не бачить твого вибору до початку бою.'), choose(A, k => { my = k; box.replaceChildren(h('div.pad.lob', { style: 'text-align:center' }, h('div', { style: 'font-size:80px' }, R.PET[k].e), h('p', null, 'Чекаємо на вибір суперника…'), h('button', { onclick: c.quit }, 'Вийти'))); raw('pick/' + me).set(`${k},${lv(A, k)}`).catch(() => {}); }, 1))); }
    async function go() {
      if (dead || busy) return; const P = d.pick || {}, p = k => { const [id, l] = str(P[s0[k]]).split(','); return R.PET[id] ? { id, lv: Math.max(1, Math.min(30, +l || 1)) } : null; };
      if (!F) { const a = p('a'), b = p('b'); if (!a || !b) return; F = R.start(a, b, 1); t0 = now(); ui = PetFight(A, box, { F, me: mk, names: { a: str(A.P()[s0.a]?.nick, 16), b: str(A.P()[s0.b]?.nick, 16) }, quit: c.quit, choose: m => raw(`m/${F.n}/${me}`).set(m).catch(() => {}) }); A.sound('go'); }
      const m = d.m?.[F.n]; if (!m?.[s0.a] || !m?.[s0.b]) return; busy = true; const ev = R.turn(F, str(m[s0.a]), str(m[s0.b]), s0.sd); await ui.play(ev); busy = false; t0 = now(); const w = R.over(F); if (w) { if (c.p()?.st === 'play') c.put({ st: 'end', s: { win: w } }); } else go();
    }
    const timer = setInterval(() => { if (dead) return; const l = Math.ceil((t0 + TURN - now()) / 1000); if (!F) { if (c.here().length < 2 && now() - t0 > 20000) c.put({ st: 'end', s: { win: mk } }); return; } ui.clock.textContent = Math.max(0, l); ui.clock.classList.toggle('hot', l <= 7); if (l <= 0 && !ui.locked() && !busy) ui.pick('hit'); if (l < -8 && !busy && ui.locked()) { const foe = s0[mk === 'a' ? 'b' : 'a']; if (!d.m?.[F.n]?.[foe]) c.here().includes(foe) ? raw(`m/${F.n}/${foe}`).set('def').catch(() => {}) : c.put({ st: 'end', s: { win: mk } }); } }, 500);
    function update() { if (c.p().st === 'end' && !busy) finale(); else if (c.p().st === 'end') setTimeout(() => !dead && update(), 400); }
    function finale() { if (dead) return; const w = c.p().s.win, won = w === mk; stop(); c.once(k => { A.reward(k, won ? 35 : w === 'd' ? 15 : 10, won ? 28 : 12, won ? 'Перемога на арені!' : 'Гарний бій!'); if (my) grow(A, my, won ? 24 : 12); if (won) { A.save({ wins: A.num(A.mine().wins) + 1 }); A.track('petwin'); } A.track('plays'); }); A.sound(won ? 'win' : 'bad'); c.finish(w === 'd' ? 'Нічия!' : `Перемагає ${str(A.P()[s0[w]]?.nick, 16)}`, [s0.a, s0.b].map(k => [k, R.PET[str(d.pick?.[k]).split(',')[0]]?.e || '']), 'Арена улюбленців'); }
    function stop() { if (dead) return; dead = true; clearInterval(timer); r.off('value', on); }
    return { update, stop };
  }
  return { begin, mount, home };
})();
if (typeof module !== 'undefined') module.exports = PetRules;
