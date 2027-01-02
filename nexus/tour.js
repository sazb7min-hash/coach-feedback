// Nexus Chat — cups of the day: three different tournaments every day, the same for everybody, prizes the day after.
// tour/<day>/<cup>/<player>: the best result of the day.
function Tour(A) {
  const { h, now, num, str } = A, G = D => D < 1000 ? D + ' г' : (D / 1000).toFixed(1) + ' кг';
  const CUP = { // name, what counts, how to write the result, where to play
    race: ['🏎️', 'Гран-прі', 'Найвища середня швидкість у гонці', v => (v / 10).toFixed(1) + ' км/год', () => A.newParty('race')],
    digw: ['⚖️', 'Важка знахідка', 'Найважча річ, викопана в Dig', G, () => A.go('dig')],
    pizza: ['🍕', 'Золота каса', 'Найбільша каса за зміну в піцерії', v => v + ' ₴', () => A.newParty('piz')],
    dign: ['⛏️', 'Невтомний копач', 'Найбільше знахідок у Dig за день', v => 'знахідок: ' + v, () => A.go('dig')],
    fest: ['🎉', 'Король вечірки', 'Найкращий результат на вечірці', v => 'очок: ' + v, () => A.newParty('fest')],
    dig: ['💎', 'Найдорожчий скарб', 'Найцінніша знахідка в Dig', v => DigData.gold(v) + ' 💰', () => A.go('dig')],
    dun: ['🐲', 'Глибше за всіх', 'Найбільше кімнат підземелля за похід', v => 'кімнат: ' + v, () => A.newParty('dun')],
    wins: ['⚔️', 'Дуелянт', 'Найбільше перемог у швидких іграх за день', v => 'перемог: ' + v, () => A.go('games')],
    def: ['🛡️', 'Нічна варта', 'Найбільше ночей оборони кристала', v => 'ночей: ' + v, () => A.newParty('def')],
    digg: ['💰', 'Купець дня', 'Найбільше золота з продажу в Dig за день', v => DigData.gold(v) + ' 💰', () => A.go('dig')],
    tow: ['🗼', 'Вище хмар', 'Найбільша висота у «Вежі»', v => v + ' м', () => A.newParty('tow')],
    train: ['🚂', 'Швидкий поїзд', 'Найдовший шлях у «Поїзді без гальм»', v => v + ' м', () => A.newParty('train')],
    heist: ['💼', 'Майстер пограбувань', 'Найбільша здобич у музеї', v => v + ' ₴', () => A.newParty('heist')],
    hide: ['📦', 'Невидимка', 'Найбільше очок у «Хованках»', v => 'очок: ' + v, () => A.newParty('hide')],
    xp: ['⭐', 'Набиваємо досвід', 'Найбільше досвіду за день', v => v + ' досвіду', () => A.go('games')],
  };
  // three columns turn at their own pace, so a set of cups comes back only after two months
  const COL = [['race', 'pizza', 'fest', 'dun', 'def'], ['digw', 'dign', 'dig', 'digg'], ['wins', 'xp', 'race', 'fest', 'pizza', 'dun', 'def']], PRIZE = [150, 90, 50], MEDAL = ['🥇', '🥈', '🥉'];
  const day = (t = now()) => Math.floor((t + 72e5) / 864e5), ends = () => (day() + 1) * 864e5 - 72e5; // a day turns at the same moment for all: midnight of Kyiv winter time
  const NEW = [['race', 'tow', 'pizza', 'train', 'fest', 'heist', 'dun', 'hide', 'def'], COL[1], ['wins', 'train', 'xp', 'tow', 'race', 'hide', 'fest', 'heist', 'pizza', 'dun', 'def']], SINCE = 20823; // the new games joined the cups on this day
  const cups = n => { if (n >= SINCE) { const a = NEW[0][n % 9], l = NEW[2]; let k = n % 11; while (l[k] === a) k = (k + 3) % 11; return [a, COL[1][n % 4], l[k]]; } const a = COL[0][n % 5], b = COL[1][n % 4]; let k = n % 7, c = COL[2][k]; while (c === a) c = COL[2][k = (k + 3) % 7]; return [a, b, c]; };
  let T = {}, D0 = 0, off = null, was = {};
  const rank = (t, k) => Object.entries(t?.[k] || {}).filter(([p, v]) => A.P()[p] && num(v) > 0 && !A.hid(p)).sort((a, b) => b[1] - a[1]);
  function watch() { const n = day(); if (off && D0 === n) return; off?.(); D0 = n; T = {}; was = {}; const r = A.raw('tour/' + n), f = s => { T = s.val() || {}; for (const k of cups(n)) { const l = rank(T, k), i = l.findIndex(e => e[0] === A.me()); if (was[k] !== undefined && i > was[k] && i <= 3) { A.toast(`${str(A.P()[l[i - 1][0]]?.nick, 16)} обходить тебе: «${CUP[k][1]}»`, 'Турніри', open); A.sound('msg'); } if (i >= 0) was[k] = i; } A.redraw('games'); }; r.on('value', f, () => {}); off = () => r.off('value', f); prizes(n - 1); }
  function result(k, v) { v = Math.round(v); if (!(v > 0) || !A.me()) return; watch(); if (!cups(D0).includes(k)) return; const old = num(T[k]?.[A.me()]); if (v <= old) return; (T[k] ||= {})[A.me()] = v; A.raw(`tour/${D0}/${k}/${A.me()}`).set(v).catch(() => {}); if (!old) A.track('cup'); }
  const sum = (k, n = 1) => { if (!A.me() || !cups(day()).includes(k)) return; const m = A.mine().td, q = m?.d === day() ? m : {}; const v = num(q[k]) + n; A.save({ td: m?.d === day() ? { [k]: v } : { d: day(), wins: 0, xp: 0, [k]: v } }); result(k, v); }; // results that grow during the day
  async function prizes(n) { // yesterday's cups are handed out once
    const last = num(A.mine().tp); if (last >= n) return; A.save({ tp: n }); if (!last && num(A.mine().since) > n * 864e5) return; let t; try { t = (await A.raw('tour/' + n).once('value')).val(); } catch { return; } if (!t) return; const won = []; let c = 0, cup = { ...A.mine().cups };
    for (const k of cups(n)) { const l = rank(t, k), i = l.findIndex(e => e[0] === A.me()); if (i < 0) continue; const p = i < 3 && l.length > 1 ? PRIZE[i] : 15; c += p; if (i < 3 && l.length > 1) cup['c' + i] = num(cup['c' + i]) + 1; won.push([k, i, l.length, p]); } if (!won.length) return; A.save({ cups: cup }); A.earn(c, 15 * won.length); A.sound('win');
    A.modal(h('h2', null, '🏆 Підсумки вчорашніх турнірів'), h('div.list', null, won.map(([k, i, m, p]) => h('div.pl', null, h('span', { style: 'font-size:32px' }, i < 3 && m > 1 ? MEDAL[i] : CUP[k][0]), h('div.who', null, h('b', null, CUP[k][1]), h('div.sm.dim', null, `Місце ${i + 1} з ${m}`)), h('b', null, `+${p} 🪙`)))), h('button.go', { onclick: () => A.closeModal() }, 'Чудово!')); }
  const left = () => { const m = Math.ceil((ends() - now()) / 6e4); return m < 60 ? m + ' хв' : Math.floor(m / 60) + ' год ' + m % 60 + ' хв'; };
  function open() { watch(); const nx = cups(D0 + 1); A.modal(h('h2', null, '🏆 Турніри дня'), h('p.dim', null, `Ще ${left()}. Призи завтра: 150, 90 і 50 🪙, решті учасників по 15.`), cups(D0).map(k => { const C = CUP[k], l = rank(T, k), i = l.findIndex(e => e[0] === A.me()); return h('div.cup', null, h('div.row', null, h('span', { style: 'font-size:34px' }, C[0]), h('div.who', { style: 'flex:1' }, h('b', null, C[1]), h('div.sm.dim', null, C[2])), h('button.go', { onclick() { A.closeModal(); C[4](); } }, 'Грати')), l.length ? h('div.list', null, [...l.slice(0, 3), ...i > 2 ? [l[i]] : []].map(([p, v]) => { const j = l.findIndex(e => e[0] === p); return h('div.pl' + (p === A.me() ? '.mine' : ''), { style: 'padding:6px 10px' }, h('b', { style: 'width:26px;text-align:center' }, MEDAL[j] || j + 1), A.avatar(p), h('div.who', null, A.nickEl(p)), h('b', null, C[3](v))); })) : h('p.sm.dim', null, 'Ще ніхто не грав. Перше місце вільне!')); }), h('p.sm.dim', null, 'Завтра: ' + nx.map(k => CUP[k][0] + ' ' + CUP[k][1]).join(', ')), h('button', { onclick: A.closeModal }, 'Закрити')); }
  const cell = () => { watch(); const c = cups(D0), b = c.map(k => rank(T, k).findIndex(e => e[0] === A.me())).filter(i => i >= 0); return ['🏆', 'Турніри дня', b.length ? `Твоє найкраще місце: ${Math.min(...b) + 1}` : c.map(k => CUP[k][0]).join(' ') + ' ще ' + left()]; };
  const shelf = a => { const c = a?.cups || {}, l = MEDAL.map((m, i) => num(c['c' + i]) && `${m} ${num(c['c' + i])}`).filter(Boolean); return l.length ? l.join('   ') : ''; };
  return { result, sum, open, cell, shelf, cups, watch, day, CUP, stop() { off?.(); off = null; D0 = 0; T = {}; } };
}
