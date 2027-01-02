// Nexus Chat — games for a company: a shared lobby, «Крокодил» (draw and guess) and «Оборона кристала».
// The document party/<id> holds who plays and the state everyone must see; fast data lives beside it in draw/<id> and def/<id>.
// Whoever joined first and is still here is the host: that device moves the game on. If they leave, the next one takes over.
const PARTY_GAMES = {
  piz: { n: 'Піцерія 3D', d: 'Кухар, касир, кур’єр і постачальник. Кого бракує, замінить бот', c: '#ffb35c', min: 1, max: 5, who: '1–5 гравців' },
  race: { n: 'Гонки 3D', d: 'Чотири траси, дрифт, прискорення і хитрі предмети. Вільні місця займуть боти', c: '#ffc27a', min: 1, max: 6, who: '1–6 гравців' },
  fest: { n: 'Вечірка', d: 'П’ять мінігор по пів хвилини поспіль, щоразу інші. Хто набере більше?', c: '#ffd45e', min: 1, max: 8, who: '1–8 гравців' },
  dun: { n: 'Підземелля', d: 'Вісім кімнат, чотири класи, підсилення на вибір і дракон у кінці', c: '#ff8f97', min: 1, max: 4, who: '1–4 гравці' },
  pet: { n: 'Арена улюбленців', d: 'Покрокові бої 1 на 1. Годуй улюбленця, і він сильнішатиме', c: '#5fe0b0', min: 2, max: 2, who: '2 гравці або ліга' },
  croc: { n: 'Крокодил', d: 'Один малює слово, решта вгадує. Чим швидше, тим більше очок', c: '#7fbcff', min: 2, max: 10, who: 'від 2 гравців' },
  def: { n: 'Оборона кристала', d: 'Удень будуй стіни та вежі, вночі відбивайте монстрів. Усі разом, 10 ночей', c: '#c5b9ff', min: 1, max: 4, who: '1–4 гравці' },
  train: { n: 'Поїзд без гальм', d: 'Поїзд не зупиняється: рубайте ліс, робіть рейки й кладіть їх просто перед ним', c: '#9be08a', min: 1, max: 4, who: '1–4 гравці, допоможе робот' },
  hide: { n: 'Хованки 3D', d: 'Стань бочкою, кущем чи сніговиком і замри. Шукач уже йде! Вільні місця займуть боти', c: '#8fd6f5', min: 1, max: 8, who: '1–8 гравців' },
  heist: { n: 'Пограбування музею', d: 'Хакер, акробатка й силач проти лазерів, камер і охорони. Кого бракує, замінить бот', c: '#d9b8ff', min: 1, max: 3, who: '1–3 гравці' },
  bomb: { n: 'Сапер: бомба', d: 'Один бачить бомбу, інший має інструкцію. Разом, наввипередки або проти бота', c: '#ff9f8a', min: 1, max: 4, who: '1–4 гравці' },
  mines: { n: 'Сапер на двох', d: 'Класичний сапер: поле від 9×9 до 60×60. Сам або вдвох на одному полі, без черги', c: '#c9ced6', min: 1, max: 2, who: '1–2 гравці' },
  tank: { n: 'Танкова дуель', d: 'Кут, сила, вітер і вогонь! Земля розлітається від вибухів. Є боти трьох рівнів', c: '#ffd45e', min: 1, max: 4, who: '1–4 гравці' },
  tow: { n: 'Вежа', d: 'Стрибай платформами вгору, бо знизу підіймається лава. Хто забереться вище?', c: '#ffb38a', min: 1, max: 4, who: '1–4 гравці' },
};
const IMPL = () => ({ croc: Croc, def: Defence, piz: Pizzeria, dun: Dungeon, pet: PetArena, fest: Fest, race: Race, train: Train, hide: Hide, heist: Heist, bomb: Sapper, tank: Tanks, tow: Tower, mines: Mines });
const PARTY_NODES = ['party/', 'draw/', 'def/', 'piz/', 'dun/', 'petb/', 'fest/', 'race/'];
function Party(A) {
  const { h, $, now, num, str } = A, box = $('party');
  let id = null, p = null, off = null, game = null, shown = '';
  const members = () => Object.entries(p?.pl || {}).filter(([k, v]) => v && A.P()[k]).sort((a, b) => num(a[1].t) - num(b[1].t) || (a[0] < b[0] ? -1 : 1)).map(e => e[0]);
  const here = () => members().filter(k => A.online().has(k)), awake = () => { const l = here().filter(k => !p.off?.[k]); return l.length ? l : here(); };
  const host = () => awake()[0] === A.me();
  const put = d => A.db().doc('party/' + id).update(d).catch(e => console.warn(e));
  const isIn = o => o.pl?.[A.me()];
  async function create(g, inviteTo) {
    try { const r = await A.db().collection('party').add({ g, t: now(), st: 'wait', pl: { [A.me()]: { t: now() } } }); await join(r.id); if (inviteTo) call(inviteTo, g); } catch (e) { A.fail(e); }
  }
  async function join(x) {
    try { const d = A.db().doc('party/' + x), o = (await d.get()).data(); if (!o?.g || !PARTY_GAMES[o.g]) return A.toast('Цієї гри вже немає.');
      if (!isIn(o)) { const n = Object.keys(o.pl || {}).filter(k => A.online().has(k)).length; if (n >= PARTY_GAMES[o.g].max) return A.toast('У цій грі вже немає місць.'); await d.update({ pl: { [A.me()]: { t: now() } } }); }
      leave(true); id = x; off = d.onSnapshot(s => { if (id !== x) return; p = s.data(); if (!p?.g || !isIn(p)) { leave(true); A.go('games'); return A.toast('Гру закрито.'); } update(); }, () => leave(true)); A.go('party');
    } catch (e) { A.fail(e); }
  }
  function leave(keep) { if (!id) return; const x = id, last = p && members().filter(k => k !== A.me()).length === 0; stop(); off?.(); off = null; id = null; p = null; shown = ''; if (keep) return;
    if (last) for (const q of PARTY_NODES) A.raw(q + x).remove().catch(() => {}); else A.db().doc('party/' + x).update({ pl: { [A.me()]: null }, off: { [A.me()]: null } }).catch(() => {}); }
  const stop = () => { game?.stop(); game = null; };
  function call(k, g = p?.g) { A.sendDM(k, { inv: { g, id } }).then(() => A.toast('Запрошення надіслано'), A.fail); }
  function start() { A.clearBest(); const l = here(); if (l.length < PARTY_GAMES[p.g].min) return A.toast('Потрібен ще хоча б один гравець.'); A.sound('go'); IMPL()[p.g].begin(ctx, l); }
  document.addEventListener('visibilitychange', () => { if (id) A.db().doc('party/' + id).update({ off: { [A.me()]: document.hidden ? 1 : null } }).catch(() => {}); });
  function update() {
    if (!p || A.tab() !== 'party') return;
    if (p.st === 'wait') { stop(); return lobby(); }
    if (!game || game.run !== p.run) { stop(); shown = 'game'; box.replaceChildren(); game = IMPL()[p.g].mount(ctx, box); game.run = p.run; }
    game.update();
  }
  function lobby() {
    const g = PARTY_GAMES[p.g], l = here(), fr = A.friends().filter(k => A.online().has(k) && !p.pl[k]), key = JSON.stringify([l, fr]); if (shown === key) return; shown = key;
    box.replaceChildren(h('div.pad.lob', null, h('div.poster', { style: 'background:' + g.c }, A.art(p.g), h('h2', null, g.n), h('p', null, g.d)),
      h('h3', null, `Гравці: ${l.length} з ${g.max}`), h('div.list', null, l.map(k => h('div.pl', null, A.avatar(k), h('div.who', null, A.nickEl(k)), k === l[0] && h('span.tt', null, 'Ведучий')))),
      h('button.go', { disabled: l.length < g.min, onclick: start }, l.length < g.min ? 'Чекаємо ще хоча б одного гравця' : 'Почати гру'),
      h('h3', null, 'Покликати друзів'), fr.length ? h('div.list', null, fr.map(k => h('div.pl', null, A.avatar(k), h('div.who', null, A.nickEl(k)), h('button', { onclick(e) { e.currentTarget.disabled = true; call(k); } }, 'Покликати')))) : h('p.dim', null, 'Немає друзів онлайн. Гру видно всім у розділі «Ігри».'),
      h('button', { onclick: () => { leave(); A.go('games'); } }, 'Вийти')));
  }
  // The table at the end of either game
  function finish(title, rows, note) { box.replaceChildren(h('div.pad.lob', null, h('div', { style: 'text-align:center;display:grid;gap:8px;padding-top:12px' }, h('h2', { style: 'font-size:30px' }, title), note && h('p.dim', null, note)),
    h('div.list', null, rows.map(([k, v], i) => h('div.pl', null, h('b', { style: 'width:28px;text-align:center' }, ['🥇', '🥈', '🥉'][i] || i + 1), A.avatar(k), h('div.who', null, A.nickEl(k)), h('b', null, v)))), h('button.go', { onclick: start }, 'Зіграти ще'), A.lastBest() && h('button', { onclick: () => A.challenge() }, '⚔️ Кинути виклик другові'), h('button', { onclick: () => { leave(); A.go('games'); } }, 'До ігор'))); }
  const paid = new Set(), once = f => { const k = id + p.run; if (paid.has(k) || A.wasPaid(k)) return; paid.add(k); f(k); };
  const ctx = { A, id: () => id, p: () => p, put, members, here, awake, host, finish, once, quit: () => { leave(); A.go('games'); } };
  setInterval(() => { if (p?.st === 'wait') update(); }, 1500);
  return { peek: () => game?.peek?.(), create, join, leave, update, stop, isIn, active: () => id, back() { shown = ''; if (p) update(); }, walking: () => !!game?.walking };
}

// ===================== «Крокодил» =====================
const Croc = (() => {
  // word | other accepted answers. The Russian name is accepted too, where it differs.
  const WORDS = 'кіт|кот|кішка|кошка;собака|пес;будинок|дім|дом;дерево;сонце|солнце;машина|авто;риба|рыба;квітка|цветок;м’яч|мяч;яблуко|яблоко;зірка|звезда;сніговик|снеговик;ялинка|елка;піца|пицца;літак|самолет;корона;замок;дракон;жираф;слон;крокодил;черепаха;пінгвін|пингвин;акула;восьминіг|осьминог;метелик|бабочка;павук|паук;равлик|улитка;їжак|ёж|еж;змія|змея;кактус;гриб;банан;кавун|арбуз;морква|морковь;полуниця|клубника;ананас;морозиво|мороженое;торт;бургер;чашка;чайник;ложка;ніж|нож;лампа;ліхтар|фонарь;свічка|свеча;годинник|часы;телефон;комп’ютер|компьютер;телевізор|телевизор;навушники|наушники;камера|фотоапарат|фотоаппарат;окуляри|очки;капелюх|шляпа;чобіт|сапог;сорочка|рубашка;шкарпетка|носок;рюкзак;парасолька|зонт|зонтик;ключ;двері|дверь;вікно|окно;сходи|лестница;стілець|стул;стіл|стол;ліжко|кровать;ванна;дзеркало|зеркало;ножиці|ножницы;олівець|карандаш;книга|книжка;гітара|гитара;барабан;піаніно|пианино|рояль;робот;ракета;місяць|луна;планета;хмара|облако|туча;дощ|дождь;блискавка|молния;веселка|радуга;вулкан;гора|гори|горы;острів|остров;хвиля|волна;міст|мост;маяк;корабель|корабль;якір|якорь;велосипед;потяг|поїзд|поезд;трактор;вертоліт|вертолет;світлофор|светофор;палатка|намет;багаття|костер;гантеля|гантель;штанга;футбол;баскетбол;шахи|шахматы;медаль;кубок;подарунок|подарок;кулька|повітряна кулька|шарик;примара|привид|привидение;пірат|пират;принцеса|принцесса;лицар|рыцарь;русалка;космонавт;клоун;лікар|врач|доктор;кухар|повар;вчитель|учитель;скелет;зомбі|зомби;мумія|мумия;динозавр;єдиноріг|единорог;сова;лисиця|лиса;ведмідь|медведь;заєць|заяц|кролик;мавпа|обезьяна;корова;свиня|свинья;курка|курица;жаба|лягушка;бджола|пчела;мураха|муравей;скарб|сокровище|клад;карта;бінокль|бинокль;мікроскоп|микроскоп;магніт|магнит;пробірка|пробирка;клавіатура|клавиатура;мишка|мышь|мышка;смайлик;серце|сердце;кістка|кость;зуб;вухо|ухо;ніс|нос;око|глаз;рука;нога;вуса|усы;борода;лабіринт|лабиринт;каша;борщ;вареники;картопля|картошка|фрі;суші|суши;лимон;вишня;виноград;сніжинка|снежинка;ковзани|коньки;лижі|лыжи;санки;парашут;акваріум|аквариум;гойдалка|качели;кран;молоток;пилка|пила;відро|ведро;лопата;пожежник|пожарный;нитка|голка|иголка;гудзик|пуговица'.split(';').map(w => w.split('|'));
  const clean = s => s.toLowerCase().replace(/[’'`"ʼ]/g, '').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const far = (a, b) => { let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(r[j] + 1, q[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = q; } return r[b.length]; };
  const INK = ['#17172b', '#8a90a6', '#e0444f', '#ff8a3c', '#ffd02e', '#2fa866', '#2f7fe0', '#8a5cf0', '#ff8fc0', '#8a5930', '#ffffff'], PEN = [6, 16, 40], DRAW = 90000, PICK = 15000, SHOW = 6000;
  const deal = () => { const s = new Set(); while (s.size < 3) s.add(Math.floor(Math.random() * WORDS.length)); return [...s].join(); };
  const turn = (n, d, now) => ({ n, d, ph: 'pick', e: now + PICK, o: deal(), w: null, ok: null });
  function begin(c, l) { c.A.raw('draw/' + c.id()).remove().catch(() => {}); c.put({ st: 'play', run: c.A.rid(6), sc: { ...Object.fromEntries(Object.keys(c.p().sc || {}).map(k => [k, null])), ...Object.fromEntries(l.map(k => [k, 0])) }, s: { ...turn(0, l[0], c.A.now()), tot: Math.max(4, l.length * 2) } }); }
  function mount(c, box) {
    const A = c.A, { h, now, num, str } = A, me = A.me(), node = 'draw/' + c.id() + '/';
    let ops = [], live = null, color = INK[0], pen = PEN[0], offOps = null, turnKey = '', phase = '', seen = 0, moving = false, dead = false;
    const top = h('div.ctop'), word = h('div.cword'), clock = h('b.cclock'), cv = h('canvas', { 'aria-label': 'Малюнок' }), log = h('div.clog', { role: 'log' }), hold = h('div.cover'), tools = h('div.ctools'), sc = h('div.cscore'),
      inp = h('input#guess', { maxLength: 40, autocomplete: 'off', placeholder: 'Твоя відповідь' }), form = h('form.comp', { onsubmit: guess }, inp, h('button.go', null, 'Вгадати'));
    top.append(h('button', { 'aria-label': 'Вийти з гри', onclick: c.quit }, '←'), word, clock); box.append(h('div.croc', null, top, sc, h('div.cpaper', null, cv, hold), tools, log, form));
    const g = cv.getContext('2d'); let W = 0;
    const seg = (col, w, pts) => { g.strokeStyle = g.fillStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = w * W / 1000; g.beginPath(); for (let i = 0; i < pts.length; i += 2) { const x = pts[i] * W / 1000, y = pts[i + 1] * W / 1000; i ? g.lineTo(x, y) : g.moveTo(x, y); } if (pts.length === 2) { g.arc(pts[0] * W / 1000, pts[1] * W / 1000, g.lineWidth / 2, 0, 7); g.fill(); } else g.stroke(); };
    function paint() { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); const gone = new Set(); let from = 0; ops.forEach((o, i) => { if (o[0] === 'u') gone.add(o[1]); if (o[0] === 'c') from = i; }); ops.slice(from).forEach(o => { if (o[0] === 'l' && !gone.has(o[1])) seg(INK[o[2]] || INK[0], num(+o[3]) || 6, o.slice(4).map(Number)); }); }
    const ro = new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; W = cv.width; paint(); }); ro.observe(cv);
    function listen(n) { offOps?.(); ops = []; paint(); const r = A.raw(node + 'n' + n), f = s => { const o = String(s.val()).slice(0, 4000).split(','); ops.push(o); if (o[0] === 'l') seg(INK[o[2]] || INK[0], num(+o[3]) || 6, o.slice(4).map(Number)); else paint(); }; r.on('child_added', f); offOps = () => r.off('child_added', f); }
    const send = o => A.raw(node + 'n' + c.p().s.n).push(o).catch(() => {});
    const drawer = () => c.p().s.d === me && c.p().s.ph === 'draw', at = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.width * 1000)]; };
    function ship() { if (!live || live.pts.length < 2 || (live.sent && live.pts.length < 4)) return; send(['l', live.id, INK.indexOf(color), pen, ...live.pts].join()); live.sent = true; live.pts = live.pts.slice(-2); live.t = Date.now(); }
    cv.onpointerdown = e => { if (!drawer()) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} live = { id: A.rid(4), pts: at(e), t: 0, pid: e.pointerId }; seg(color, pen, live.pts); ship(); };
    cv.onpointermove = e => { if (!live || e.pointerId !== live.pid) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = at(q), l = live.pts.length; if (Math.hypot(x - live.pts[l - 2], y - live.pts[l - 1]) < 5) continue; live.pts.push(x, y); seg(color, pen, live.pts.slice(-4)); } if (Date.now() - live.t > 160) ship(); };
    cv.onpointerup = cv.onpointercancel = e => { if (live && e.pointerId === live.pid) { ship(); live = null; } };
    tools.append(...INK.map((k, i) => h('button.ink', { style: 'background:' + k, 'aria-label': i === 10 ? 'Гумка' : 'Колір ' + (i + 1), 'aria-pressed': String(!i), onclick(e) { color = k; for (const b of tools.querySelectorAll('.ink')) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, i === 10 ? '🧽' : '')),
      ...PEN.map((w, i) => h('button.pen', { 'aria-label': 'Товщина ' + (i + 1), 'aria-pressed': String(!i), onclick(e) { pen = w; for (const b of tools.querySelectorAll('.pen')) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, h('i', { style: `width:${6 + i * 8}px;height:${6 + i * 8}px` }))),
      h('button', { 'aria-label': 'Скасувати лінію', onclick() { const gone = new Set(ops.filter(o => o[0] === 'u').map(o => o[1])), l = ops.filter(o => o[0] === 'l' && !gone.has(o[1])).at(-1); if (l) send('u,' + l[1]); } }, '↩️'), h('button', { 'aria-label': 'Стерти все', onclick: () => send('c') }, '🗑️'));
    const talk = A.raw(node + 'talk').limitToLast(40), onTalk = s => { const m = s.val() || {}; log.prepend(h('div' + (m.k ? '.' + (m.k === 'ok' ? 'ok' : 'sys') : ''), null, m.k === 'sys' ? str(m.x, 80) : [A.nickEl(m.p), m.k === 'ok' ? ' вгадує слово!' : ': ' + str(m.x, 40)])); while (log.children.length > 40) log.lastChild.remove(); if (m.k === 'ok') A.sound('ok'); };
    talk.on('child_added', onTalk); const say = m => A.raw(node + 'talk').push(m).catch(() => {});
    function guess(e) { e.preventDefault(); const p = c.p(), s = p.s, x = inp.value.trim(); if (!x || s.ph !== 'draw' || s.d === me || s.ok?.[me]) return; inp.value = '';
      const all = (WORDS[s.w] || []).map(clean), v = clean(x);
      if (all.includes(v)) { const pts = 10 + Math.max(0, Math.round(10 * (s.e - now()) / DRAW)); c.put({ s: { ok: { [me]: 1 } }, sc: { [me]: num(p.sc?.[me]) + pts } }); say({ p: me, k: 'ok' }); A.track('croc'); A.toast(`Правильно! +${pts}`); }
      else { say({ p: me, x }); if (all.some(w => w.length > 3 && far(w, v) === 1)) A.toast('Дуже близько!'); } }
    function step() { // the host turns the page
      if (dead || moving || !c.host()) return; const p = c.p(), s = p?.s; if (p?.st !== 'play' || !s) return; const l = c.here(), t = now(); let d = null;
      if (s.ph === 'pick' && !l.includes(s.d)) d = { s: { ph: 'show', e: t + 1500 } }; else if (s.ph === 'pick' && t > s.e) d = { s: { ph: 'draw', w: +String(s.o).split(',')[0], e: t + DRAW } };
      else if (s.ph === 'draw') { const o = l.filter(k => k !== s.d), ok = Object.keys(s.ok || {}).length; if (t > s.e || !l.includes(s.d) || (o.length && o.every(k => s.ok?.[k]))) d = { s: { ph: 'show', e: t + SHOW }, sc: { [s.d]: num(p.sc?.[s.d]) + ok * 8 } }; }
      else if (s.ph === 'show' && t > s.e) { if (s.n + 1 >= num(s.tot) || l.length < 2) d = { st: 'end' }; else { const m = l.includes(s.d) ? l[(l.indexOf(s.d) + 1) % l.length] : l[(s.n + 1) % l.length]; A.raw(node + 'n' + s.n).remove().catch(() => {}); d = { s: turn(s.n + 1, m, t) }; } }
      if (d) { moving = true; c.put(d).finally(() => moving = false); }
    }
    function draw() {
      const p = c.p(), s = p?.s; if (dead || !s || p.st !== 'play') return; const left = Math.max(0, Math.ceil((s.e - now()) / 1000)), mine = s.d === me, w = WORDS[s.w]?.[0] || '';
      clock.textContent = left; clock.classList.toggle('hot', left <= 10 && s.ph === 'draw');
      word.textContent = s.ph === 'draw' ? mine ? 'Малюй: ' + w : [...w].map((x, i) => x === '’' || x === ' ' ? x : (left < 45 && i === 0) || s.ok?.[me] ? x : '_').join(' ') + `  (${[...clean(w).replace(/ /g, '')].length})` : `Раунд ${s.n + 1} з ${s.tot}`;
      const key = s.n + s.ph + s.d; if (key === turnKey) return; turnKey = key;
      if (seen !== s.n + 1) { seen = s.n + 1; listen(s.n); }
      tools.hidden = !(mine && s.ph === 'draw'); form.hidden = mine || s.ph !== 'draw'; hold.hidden = s.ph === 'draw'; cv.style.touchAction = mine ? 'none' : 'auto';
      const nm = A.nickEl(s.d);
      if (s.ph === 'pick') hold.replaceChildren(...mine ? [h('h3', null, 'Обери слово і малюй'), ...String(s.o).split(',').map(i => h('button.go', { onclick: () => c.put({ s: { ph: 'draw', w: +i, e: now() + DRAW } }) }, WORDS[i]?.[0]))] : [h('h3', null, nm, ' обирає слово…')]);
      if (s.ph === 'draw') A.sound('go');
      if (s.ph === 'show') hold.replaceChildren(h('p', null, 'Це було слово'), h('h2', null, w || '…'), h('p', null, Object.keys(s.ok || {}).length ? 'Вгадали: ' + Object.keys(s.ok).map(k => str(A.P()[k]?.nick, 16)).join(', ') : 'Ніхто не вгадав'));
      hold.classList.toggle('thin', s.ph === 'show');
    }
    function update() { const p = c.p(); if (p.st === 'end') { finale(); return; } draw(); step();
      sc.replaceChildren(...c.members().map(k => h('span' + (k === p.s?.d ? '.on' : ''), null, p.s?.ok?.[k] ? '✅ ' : k === p.s?.d ? '✏️ ' : '', str(A.P()[k].nick, 16), ' ', h('b', null, num(p.sc?.[k]))))); }
    function finale() { if (dead) return; const p = c.p(), l = c.members().sort((a, b) => num(p.sc?.[b]) - num(p.sc?.[a])), mine = num(p.sc?.[me]); stop(); c.once(k => { const won = l.length > 1 && mine > 0 && mine === num(p.sc?.[l[0]]); A.reward(k, Math.min(45, 6 + Math.round(mine / 3)) + (won ? 10 : 0), 20, won ? 'Перемога в «Крокодилі»!' : '«Крокодил» завершено.'); A.track('plays'); }); c.finish(l[1] && num(p.sc?.[l[0]]) === num(p.sc?.[l[1]]) ? 'Нічия!' : l[0] === me ? 'Ти найкращий!' : `Перемагає ${str(A.P()[l[0]]?.nick, 16)}`, l.map(k => [k, num(p.sc?.[k])]), 'Крокодил'); }
    const timer = setInterval(() => { draw(); step(); }, 300); paint();
    function stop() { if (dead) return; dead = true; clearInterval(timer); offOps?.(); talk.off('child_added', onTalk); ro.disconnect(); }
    return { update, stop };
  }
  return { begin, mount, WORDS, clean };
})();

// ===================== «Оборона кристала» =====================
const Defence = (() => {
  const D = DefSim, DAY = 24000, TOOLS = [['w', 'Йти', '👟'], [1, 'Стіна', null], [31, 'Шипи', null], [30, 'Вежа', null], ['r', 'Лагодити', '🔨']], FIX = 8;
  function begin(c) { c.A.raw('def/' + c.id()).remove().catch(() => {}).then(() => c.put({ st: 'play', run: c.A.rid(6), s: { ph: 'day', n: 1, e: c.A.now() + DAY, hp: 100, k: 0, l: 0, win: null } })); }
  // Monsters: drawn from simple shapes, light from the left
  const mon = (m, KIND = D.KIND) => ({ x: m.x, y: m.y, draw(g, x, y, T, t) {
    const K = KIND[m.k], R = K.r * T, { dot, rr } = World, hop = Math.abs(Math.sin(t / 190 + m.id)), hurt = t - (m.hit || -999) < 110; dot(g, 'rgba(6,8,30,.4)', x, y, R * 1.05, R * .32); g.save();
    if (m.k === 's' || m.k === 'k') { const c = hurt ? '#fff' : m.k === 'k' ? '#a04fd0' : '#5fbf5a', d = m.k === 'k' ? '#7434a3' : '#3c8f45', H = R * (1.35 + hop * .3), w = R * (1.12 - hop * .1), top = y - H - hop * R * .25, b = y - hop * R * .25;
      g.fillStyle = d; g.beginPath(); g.moveTo(x - w, b); g.bezierCurveTo(x - w, top, x + w, top, x + w, b); g.quadraticCurveTo(x, b + R * .3, x - w, b); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x - w, b); g.bezierCurveTo(x - w, top, x + w * .7, top, x + w * .72, b); g.quadraticCurveTo(x, b + R * .2, x - w, b); g.fill(); dot(g, 'rgba(255,255,255,.55)', x - w * .42, b - H * .52, R * .16, R * .22);
      for (const s of [-1, 1]) { dot(g, '#fff', x + s * R * .32, b - H * .34, R * .2, R * .24); dot(g, '#17172b', x + s * R * .32, b - H * .32, R * .1, R * .13); }
      if (m.k === 'k') { g.fillStyle = '#ffd45e'; g.beginPath(); const cy = b - H * .72; g.moveTo(x - R * .5, cy); [[-.55, -.5], [-.25, -.2], [0, -.62], [.25, -.2], [.55, -.5], [.5, 0]].forEach(([a, q]) => g.lineTo(x + a * R, cy + q * R)); g.fill(); } }
    if (m.k === 'b') { const f = Math.sin(t / 70 + m.id) * R * .7, cy = y - T * .75 - hop * 4, c = hurt ? '#fff' : '#6a5acd'; g.fillStyle = hurt ? '#fff' : '#4a3da0'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, cy); g.quadraticCurveTo(x + s * R * 1.1, cy - R - f, x + s * R * 2, cy - f * .8); g.quadraticCurveTo(x + s * R * 1.3, cy + R * .2, x + s * R * .9, cy + R * .5); g.fill(); g.beginPath(); g.moveTo(x + s * R * .15, cy - R * .5); g.lineTo(x + s * R * .55, cy - R * 1.2); g.lineTo(x + s * R * .7, cy - R * .3); g.fill(); } dot(g, c, x, cy, R * .78, R * .8); for (const s of [-1, 1]) dot(g, '#ffd45e', x + s * R * .3, cy - R * .1, R * .17); }
    if (m.k === 'g') { const c = hurt ? '#fff' : '#8d93a8', d = '#666c82', w = Math.sin(t / 240 + m.id) * R * .12; rr(g, d, x - R * .75, y - R * .7 - Math.max(0, w), R * .55, R * .72, 4); rr(g, d, x + R * .2, y - R * .7 - Math.max(0, -w), R * .55, R * .72, 4); rr(g, d, x - R, y - R * 2.2, R * 2, R * 1.7, R * .3); rr(g, c, x - R, y - R * 2.2, R * 1.6, R * 1.6, R * .3); rr(g, c, x - R * 1.4, y - R * 1.8 + w, R * .5, R * 1.25, R * .2); rr(g, d, x + R * .92, y - R * 1.8 - w, R * .5, R * 1.25, R * .2); rr(g, '#17172b', x - R * .62, y - R * 1.8, R * 1.2, R * .42, R * .12); for (const s of [-1, 1]) dot(g, '#ff8a3c', x + s * R * .28, y - R * 1.59, R * .13); dot(g, '#4aa06f', x - R * .5, y - R * .85, R * .22, R * .13); }
    g.restore();
    if (m.hp < m.max) { const w = Math.max(24, R * 2), Y = y - (m.k === 'k' ? R * 2.4 : m.k === 'g' ? R * 2.6 : T * 1.15); g.fillStyle = 'rgba(12,12,28,.8)'; g.fillRect(x - w / 2, Y, w, 5); g.fillStyle = '#ff8f97'; g.fillRect(x - w / 2, Y, w * m.hp / m.max, 5); }
  } });
  function mount(c, box) {
    const A = c.A, { h, now, num, $ } = A, me = A.me(), node = 'def/' + c.id() + '/', R = x => A.raw(node + x);
    let S = null, dead = false, mons = new Map(), cells = new Map(), pos = {}, gold = 70 + 20 * (num(c.p().s?.n) - 1), kills = num(c.p().s?.k), night = num(c.p().s?.n) || 1, hearts = 5, down = 0, safe = 0, blasts = 0, ready = 0, tool = 1, walk = null, aim = null;
    const self = { x: D.CX + .5 + (Math.random() * 3 - 1.5), y: D.CY + 2.6, left: false, mv: false }, others = new Map(), shots = [], fx = [], cool = {};
    const cv = h('canvas.dcv'), info = h('div.dinfo'), bar = h('i'), coin = h('b'), life = h('span'), go = h('button.go', { onclick: () => c.put({ s: { e: now() } }) }, 'До бою!'), boom = h('button.dboom', { 'aria-label': 'Вибух навколо себе', onclick: bang }, '💥'), joyEl = h('div.joy', { 'aria-hidden': 'true' }, h('i')), hot = h('div.fl.hot');
    box.append(h('div.def', null, cv, h('div.dtop', null, h('div.row', null, h('button', { onclick: c.quit, 'aria-label': 'Вийти з гри' }, '←'), info, go), h('div.dbar', { title: 'Міцність кристала' }, bar), h('div.row', null, h('span.dchip', null, '⚙️ ', coin), h('span.dchip', null, life))), joyEl, boom, hot));
    hot.append(...TOOLS.map(([k, n, e]) => h('button', { title: n, 'aria-label': n, 'aria-pressed': String(tool === k), onclick(ev) { tool = k; for (const b of hot.children) b.setAttribute('aria-pressed', String(b === ev.currentTarget)); } }, e || h('img', { alt: '', src: World.icon(k) }), h('small', null, k === 'w' ? '' : k === 'r' ? FIX : D.COST[k]))));
    const joy = A.stick(joyEl), subs = [], on = (path, f) => { const r = R(path), q = s => f(s.val()); r.on('value', q); subs.push(() => r.off('value', q)); };
    // ---- what the host reports ----
    const parse = v => { const n = new Map(); for (const q of String(v || '').split(';')) { const [i, k, x, y, hp] = q.split(','); if (!D.KIND[k]) continue; n.set(+i, { id: +i, k, x: x / 10, y: y / 10, hp: +hp, max: 100 }); } return n; };
    on('m', v => { if (S) return; const n = parse(v), t = performance.now(); for (const [i, m] of n) { const o = mons.get(i); if (o) { if (m.hp < o.hp) o.hit = t; Object.assign(o, { tx: m.x, ty: m.y, hp: m.hp }); } else mons.set(i, { ...m, tx: m.x, ty: m.y }); } for (const [i, o] of mons) if (!n.has(i)) { puff(o); mons.delete(i); } });
    on('b', v => { const n = new Map(); for (const [k, q] of Object.entries(v || {})) { const [b, hp] = String(q).split(',').map(Number); if (/^\d+_\d+$/.test(k) && D.COST[b]) n.set(k, { b, hp }); }
      if (S) { for (const [k, q] of n) { const o = S.cells.get(k); if (wrote[k]) continue; if (!o || o.b !== q.b || q.hp > o.hp + 6) { S.cells.set(k, { ...q }); S.path = null; } } for (const k of S.cells.keys()) if (!n.has(k) && !wrote[k]) { S.cells.delete(k); S.path = null; } } cells = n; });
    on('pos', v => { pos = v || {}; });
    const puff = m => { for (let i = 0; i < 7; i++) fx.push({ x: m.x, y: m.y - .3, vx: Math.cos(i * .9) * 1.6, vy: Math.sin(i * .9) * 1.6 - .6, t: performance.now(), c: m.k === 's' ? '#7bd66f' : m.k === 'b' ? '#8f7ff0' : m.k === 'k' ? '#c98be8' : '#aab0c4' }); if (Math.random() < .6) A.sound('pop'); };
    const team = () => c.here().map(k => k === me ? { id: me, x: self.x, y: self.y, dead: down > Date.now(), n: blasts } : (([x, y, , n, d]) => ({ id: k, x: +x, y: +y, dead: d === '1', n: +n }))(String(pos[k] || '10.5,9.5,0,0,0').split(',')));
    // ---- the host's simulation ----
    let wrote = {}, last = Date.now(), sentM = 0, sentS = 0, prevS = '', prevM = '', dirty = new Set(), seenB = {}, busy = false;
    function tick() {
      if (dead) return; const p = c.p(), s = p?.s; if (p?.st !== 'play' || !s) return; const t = Date.now(), dt = Math.min(.4, (t - last) / 1000); last = t;
      if (!c.host()) { S = null; return; }
      if (!S) { S = D.create(); S.n = num(s.n); S.hp = num(s.hp); S.kills = num(s.k); for (const [k, q] of cells) S.cells.set(k, { ...q }); const cnt = c.here().length; for (const m of mons.values()) { const mx = D.maxHp(m.k, S.n, cnt); S.mons.set(m.id, { id: m.id, k: m.k, x: m.tx ?? m.x, y: m.ty ?? m.y, max: mx, hp: Math.max(1, m.hp / 100 * mx) }); S.id = Math.max(S.id, m.id + 1); } if (s.ph === 'night') S.queue = D.wave(S.n, cnt).slice(0, num(s.l)); mons = S.mons; }
      if (busy) return; const l = team(), turn = d => { busy = true; c.put(d).finally(() => busy = false); };
      if (s.ph === 'day') { if (now() >= s.e) { S.n = num(s.n); S.queue = D.wave(S.n, l.length); S.next = 0; turn({ s: { ph: 'night', l: S.queue.length } }); } return; }
      for (const q of l) { if (seenB[q.id] !== undefined && q.n > seenB[q.id]) D.blast(S, q.x, q.y); seenB[q.id] = q.n; }
      const hp0 = new Map([...S.mons.values()].map(m => [m, m.hp])), ch = D.step(S, dt, l.filter(q => !q.dead), l.length), pt = performance.now(); for (const k of ch) dirty.add(k); for (const [m, v] of hp0) { if (!S.mons.has(m.id)) puff(m); else if (m.hp < v) m.hit = pt; }
      if (t - sentM > 250) { sentM = t; const v = [...S.mons.values()].map(m => [m.id, m.k, Math.round(m.x * 10), Math.round(m.y * 10), Math.ceil(m.hp / m.max * 100)].join()).join(';'); if (v !== prevM) { prevM = v; R('m').set(v).catch(() => {}); } }
      if (t - sentS > 600) { sentS = t; const d = { hp: Math.ceil(S.hp), k: S.kills, l: S.queue.length }, v = JSON.stringify(d); if (v !== prevS) { prevS = v; c.put({ s: d }); } if (dirty.size) { const u = {}; for (const k of dirty) { const q = S.cells.get(k); u[k] = q ? q.b + ',' + Math.ceil(q.hp) : null; wrote[k] = 1; } dirty = new Set(); R('b').update(u).catch(() => {}).then(() => { for (const k in u) delete wrote[k]; }); } }
      if (S.hp <= 0) turn({ st: 'end', s: { hp: 0, k: S.kills, win: 0 } });
      else if (!S.queue.length && !S.mons.size) { R('m').set('').catch(() => {}); prevM = ''; const n = num(s.n); n >= D.NIGHTS ? turn({ st: 'end', s: { hp: Math.ceil(S.hp), k: S.kills, win: 1 } }) : turn({ s: { ph: 'day', n: n + 1, e: now() + DAY, k: S.kills, hp: Math.min(100, Math.ceil(S.hp) + 10), l: 0 } }); S.hp = Math.min(100, S.hp + 10); }
    }
    const timer = setInterval(tick, 100);
    // ---- building ----
    let painting = false, pk = '';
    function act(e) { const q = view.cell(e), x = Math.floor(q.x), y = Math.floor(q.y), k = x + '_' + y; if (tool === 'w') { walk = q; return; } if (pk === k || down > Date.now()) return; pk = k; const ok = D.free(x, y) && Math.hypot(x + .5 - self.x, y + .5 - self.y) < 5; aim = { x, y, ok, t: Date.now() }; if (!ok) return;
      const has = cells.get(k), cost = tool === 'r' ? FIX : D.COST[tool]; if (tool === 'r' ? !has || has.hp >= D.LIFE[has.b] : has) return; if (gold < cost) return painting === 1 && A.toast(`Бракує ${cost - gold} ⚙️. Їх дають за монстрів.`);
      if (tool !== 'r' && tool !== 31 && [self, ...others.values()].some(o => Math.abs(o.x - x - .5) < .7 && o.y > y && o.y < y + 1.2)) return;
      gold -= cost; const b = tool === 'r' ? has.b : tool; cells.set(k, { b, hp: D.LIFE[b] }); if (S) { S.cells.set(k, { b, hp: D.LIFE[b] }); S.path = null; } R('b/' + k).set(b + ',' + D.LIFE[b]).catch(() => {}); A.sound('put'); }
    cv.onpointerdown = e => { painting = 1; pk = ''; try { cv.setPointerCapture(e.pointerId); } catch {} act(e); painting = 2; }; cv.onpointermove = e => painting && act(e); cv.onpointerup = cv.onpointercancel = () => painting = false;
    function bang() { if (ready > Date.now() || down > Date.now()) return; ready = Date.now() + 14000; blasts++; fx.push({ ring: 1, x: self.x, y: self.y - .3, t: performance.now() }); A.sound('boom'); }
    // ---- drawing and own movement ----
    let sentP = '', sentAt = 0;
    const fire = (key, x, y, r, every, col, t) => { if ((cool[key] || 0) > t) return; let b = null, bd = r; for (const m of mons.values()) { const d = Math.hypot(m.x - x, m.y - y) - D.KIND[m.k].r; if (d < bd) { bd = d; b = m; } } if (!b) return; cool[key] = t + every; shots.push({ x, y: y - .5, m: b, t, c: col }); };
    const view = World.mount(cv, { view: { w: D.W, h: D.H, at: (x, y) => x < 0 || y < 0 || x >= D.W || y >= D.H ? 5 : x === D.CX && y === D.CY ? 32 : D.border(x, y) ? 5 : cells.get(x + '_' + y)?.b || (x === D.CX || y === D.CY ? 8 : 0) },
      camera: () => self, target: () => aim && Date.now() - aim.t < 500 ? aim : null,
      people() { const l = [...mons.values()].map(m => mon(m)); l.push(Object.assign(self, A.actor(me, A.mine()), { emo: down > Date.now() ? '💫' : null })); for (const [k, o] of others) l.push(Object.assign(o, A.actor(k, A.P()[k]), { emo: o.down ? '💫' : null })); return l; },
      onFrame(dt, t) {
        const st = Date.now(), k = A.keys; let x = joy.x + k.has('ArrowRight') + k.has('KeyD') - k.has('ArrowLeft') - k.has('KeyA'), y = joy.y + k.has('ArrowDown') + k.has('KeyS') - k.has('ArrowUp') - k.has('KeyW');
        if (x || y) walk = null; else if (walk) { x = walk.x - self.x; y = walk.y - self.y; if (Math.hypot(x, y) < .15) { walk = null; x = y = 0; } }
        const l = Math.hypot(x, y); if (l > 1 || walk) { x /= l || 1; y /= l || 1; } self.mv = l > .1 && down < st && World.step(self, x * 4.4 * dt, y * 4.4 * dt); if (walk && !self.mv) walk = null; if (Math.abs(x) > .1) self.left = x < 0;
        if (!S) for (const m of mons.values()) { const q = Math.min(1, dt * 5); m.x += (m.tx - m.x) * q; m.y += (m.ty - m.y) * q; }
        const all = new Set(c.here()); for (const id of all) { if (id === me || !pos[id]) continue; const [X, Y, L, n, d] = String(pos[id]).split(','); let o = others.get(id); if (!o) others.set(id, o = { x: +X, y: +Y, n: +n }); const dx = X - o.x, dy = Y - o.y; o.x += dx * Math.min(1, dt * 7); o.y += dy * Math.min(1, dt * 7); o.mv = Math.hypot(dx, dy) > .06; o.left = L === '1'; o.down = d === '1'; if (+n > o.n) { o.n = +n; fx.push({ ring: 1, x: o.x, y: o.y - .3, t }); A.sound('boom'); } } for (const id of others.keys()) if (!all.has(id)) others.delete(id);
        if (mons.size) { if (down < st) { fire(me, self.x, self.y, 4.2, 550, '#eaf6ff', t); if (safe < st) for (const m of mons.values()) if (Math.hypot(m.x - self.x, m.y - self.y) < .35 + D.KIND[m.k].r) { hearts--; safe = st + 1100; A.sound('bad'); if (hearts <= 0) { down = st + 7000; hearts = 5; A.toast('Тебе збили з ніг! Встанеш за 7 секунд.'); } break; } }
          for (const [id, o] of others) if (!o.down) fire(id, o.x, o.y, 4.2, 550, '#eaf6ff', t); for (const [q, b] of cells) if (b.b === 30) { const [X, Y] = q.split('_').map(Number); fire(q, X + .5, Y - .3, 4.3, 850, '#5fe0b0', t); } }
        const s = [self.x.toFixed(1), self.y.toFixed(1), self.left ? 1 : 0, blasts, down > st ? 1 : 0].join(); if (s !== sentP && t - sentAt > 250) { sentP = s; sentAt = t; R('pos/' + me).set(s).catch(() => {}); }
      },
      under(g, ox, oy, T, t, w, ht) { if (c.p()?.s?.ph === 'night') { g.fillStyle = 'rgba(12,8,48,.4)'; g.fillRect(0, 0, w, ht); } },
      over(g, ox, oy, T, t) {
        for (const [k, q] of cells) if (q.hp < D.LIFE[q.b]) { const [x, y] = k.split('_').map(Number); g.fillStyle = 'rgba(12,12,28,.8)'; g.fillRect(ox + (x + .15) * T, oy + (y + .8) * T, T * .7, 5); g.fillStyle = '#ffd45e'; g.fillRect(ox + (x + .15) * T, oy + (y + .8) * T, T * .7 * Math.max(0, q.hp) / D.LIFE[q.b], 5); }
        for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i], q = (t - s.t) / 170; if (q >= 1) { shots.splice(i, 1); continue; } World.dot(g, s.c, ox + (s.x + (s.m.x - s.x) * q) * T, oy + (s.y + (s.m.y - .4 - s.y) * q) * T, T * .11); }
        for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i], q = Math.max(0, (t - f.t) / 450); if (q >= 1) { fx.splice(i, 1); continue; } g.globalAlpha = 1 - q; if (f.ring) { g.strokeStyle = '#ffd45e'; g.lineWidth = 7 * (1 - q) + 1; g.beginPath(); g.arc(ox + f.x * T, oy + f.y * T, 2.9 * T * q, 0, 7); g.stroke(); } else World.dot(g, f.c, ox + (f.x + f.vx * q * .5) * T, oy + (f.y + f.vy * q * .5) * T, T * .1 * (1 - q) + 1); g.globalAlpha = 1; } } });
    view.start();
    function hud() { const s = c.p()?.s; if (dead || !s) return; const left = Math.max(0, Math.ceil((s.e - now()) / 1000)); info.textContent = s.ph === 'day' ? `День ${s.n} з ${D.NIGHTS}. До ночі: ${left}` : `Ніч ${s.n} з ${D.NIGHTS}. Монстрів: ${mons.size + num(s.l)}`; go.hidden = s.ph !== 'day'; bar.style.width = num(s.hp) + '%'; bar.style.background = num(s.hp) < 35 ? 'var(--pink)' : '#4fd8e0'; coin.textContent = gold; life.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(5 - hearts); const r = Math.ceil((ready - Date.now()) / 1000); boom.textContent = r > 0 ? r : '💥'; boom.disabled = r > 0; }
    const hudT = setInterval(hud, 250);
    function update() { const p = c.p(), s = p.s; if (!s) return; if (num(s.k) > kills) { gold += (num(s.k) - kills) * 3; kills = num(s.k); }
      if (num(s.n) > night) { night = num(s.n); gold += 25; hearts = 5; A.track('nights'); A.toast(`Ніч витримано! +25 ⚙️`); A.sound('win'); } if (p.st === 'end') return finale(); hud(); tick(); }
    function finale() { if (dead) return; const s = c.p().s, win = num(s.win) === 1, n = win ? D.NIGHTS : num(s.n) - 1; stop(); c.once(k => { A.reward(k, n * 6 + (win ? 40 : 4), 10 + n * 5, win ? 'Кристал врятовано!' : 'Оборону завершено.'); A.track('plays'); A.best('def', n); if (win) A.track('nights'); }); A.sound(win ? 'win' : 'bad'); c.finish(win ? 'Кристал врятовано!' : 'Кристал розбито', c.members().map(k => [k, '']), win ? `Усі ${D.NIGHTS} ночей позаду. Переможено монстрів: ${num(s.k)}` : `Витримали ночей: ${n}. Переможено монстрів: ${num(s.k)}`); }
    function stop() { if (dead) return; dead = true; clearInterval(timer); clearInterval(hudT); view.stop(); subs.forEach(f => f()); joy.off(); R('pos/' + me).remove().catch(() => {}); }
    A.toast('Стань біля кристала і будуй. Герой стріляє сам.'); hud();
    return { update, stop, walking: true, peek: () => ({ S, mons, cells, gold, self }) };
  }
  return { begin, mount, mon };
})();
