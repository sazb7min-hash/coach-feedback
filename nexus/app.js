{
'use strict';
// ---------- helpers ----------
const $ = id => document.getElementById(id);
// h('div.cls#id', {props}, ...children): builds DOM with text nodes only, so player text is never markup
function h(sel, props, ...kids) {
  const [, tag, rest] = sel.match(/^([a-z0-9]+)(.*)$/i), el = document.createElement(tag);
  for (const p of rest.match(/[.#][^.#]+/g) || []) p[0] === '.' ? el.classList.add(p.slice(1)) : el.id = p.slice(1);
  for (const [k, v] of Object.entries(props || {})) if (v !== undefined && v !== null) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : k === 'style' ? el.style.cssText = v : k in el && k !== 'list' ? el[k] = v : el.setAttribute(k, v);
  el.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false).map(k => k instanceof Node ? k : String(k)));
  return el;
}
const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(a[k] && typeof a[k] === 'object' ? { ...a[k] } : {}, b[k]) : b[k]; return a; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('nx-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('nx-' + k, JSON.stringify(v)); } catch {} } };
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b & 31]).join('');
const str = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : '';
const num = v => Number.isFinite(v) ? v : 0;
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const LOC = () => ({ ru: 'ru', en: 'en-GB' })[life?.set().lang] || 'uk', clock = t => new Date(num(t)).toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' });
const now = Cloud.now;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const wait = ms => new Promise(r => setTimeout(r, ms));
function toast(text, btn, fn) { if (btn && life?.quiet()) return; const t = h('div', null, h('span', null, text), btn && h('button', { onclick() { t.remove(); fn(); } }, btn)); $('toasts').append(t); while ($('toasts').children.length > 2) $('toasts').firstChild.remove(); setTimeout(() => t.remove(), btn ? 9000 : 3200); }
function modal(...kids) { const d = $('dlg'); d.firstElementChild.replaceChildren(...kids.flat().filter(Boolean)); if (!d.open) d.showModal(); }
const closeModal = () => $('dlg').open && $('dlg').close();
$('dlg').addEventListener('click', e => e.target === $('dlg') && closeModal());
const fail = e => { console.warn(e); toast(e?.code === 'quota_exceeded' ? 'База переповнена. Попроси власника щось видалити.' : e?.code === 'resource_exhausted' ? 'Забагато дій поспіль. Зачекай кілька секунд.' : 'Не вдалося зберегти. Спробуй ще раз.'); };

// ---------- catalogue ----------
const HEROES = ['🦊', '🐼', '🐸', '🐯', '🦄', '🤖', '👾', '🐙', '🐵', '🐰', '🦁', '🐨'];
const COLORS = ['#9391ff', '#ff8f97', '#5fe0b0', '#ffb35c', '#7fbcff', '#e58ad8'];
const SHOP = [
  { id: 't_new', k: 'title', n: 'Новачок', p: 0 }, { id: 't_talk', k: 'title', n: 'Балакун', p: 60 }, { id: 't_build', k: 'title', n: 'Будівельник', p: 120 },
  { id: 't_strat', k: 'title', n: 'Стратег', p: 200 }, { id: 't_star', k: 'title', n: 'Зірка чату', p: 350 }, { id: 't_leg', k: 'title', n: 'Легенда', p: 700 }, { id: 't_king', k: 'title', n: 'Володар Nexus', p: 1500 },
  { id: 'h_cap', k: 'hat', n: 'Кепка', p: 80, e: '🧢' }, { id: 'h_bow', k: 'hat', n: 'Бантик', p: 80, e: '🎀' }, { id: 'h_grad', k: 'hat', n: 'Академік', p: 150, e: '🎓' }, { id: 'h_hat', k: 'hat', n: 'Циліндр', p: 220, e: '🎩' }, { id: 'h_crown', k: 'hat', n: 'Корона', p: 500, e: '👑' },
  { id: 'h_flower', k: 'hat', n: 'Квітка', p: 60, e: '🌸' }, { id: 'h_helm', k: 'hat', n: 'Каска', p: 120, e: '⛑️' }, { id: 'h_gem', k: 'hat', n: 'Діамант', p: 900, e: '💎' },
  { id: 'p_chick', k: 'pet', n: 'Курча', p: 90, e: '🐥' }, { id: 'p_turt', k: 'pet', n: 'Черепаха', p: 140, e: '🐢' }, { id: 'p_owl', k: 'pet', n: 'Сова', p: 320, e: '🦉' }, { id: 'p_dino', k: 'pet', n: 'Динозавр', p: 650, e: '🦖' },
  { id: 'f_mint', k: 'fr', n: 'М’ятна рамка', p: 120, c: '#5fe0b0' }, { id: 'f_pink', k: 'fr', n: 'Рожева рамка', p: 120, c: '#ff8f97' }, { id: 'f_gold', k: 'fr', n: 'Золота рамка', p: 400, c: '#ffd45e' },
  { id: 'm_blue', k: 'bub', n: 'Океан', p: 100, c: '#1f4f9a' }, { id: 'm_green', k: 'bub', n: 'Ліс', p: 100, c: '#1f6a4d' }, { id: 'm_wine', k: 'bub', n: 'Вишня', p: 160, c: '#8a2f4d' }, { id: 'm_amb', k: 'bub', n: 'Бурштин', p: 220, c: '#7a4a12' },
  { id: 'h_hero', k: 'hat', n: 'Шолом героя', p: 0, d: 1, e: '🪖', s: 'Трофей підземелля' }, { id: 'p_bat', k: 'pet', n: 'Кажан', p: 0, d: 1, e: '🦇', s: 'Трофей підземелля' }, { id: 't_deep', k: 'title', n: 'Гроза драконів', p: 0, d: 1, s: 'Трофей підземелля' }, { id: 'f_lava', k: 'fr', n: 'Вогняна рамка', p: 0, d: 1, c: '#ff6b3c', s: 'Трофей підземелля' }, { id: 't_arena', k: 'title', n: 'Чемпіон арени', p: 0, d: 1, s: 'Перемога в лізі' },
  ...SEASON_ITEMS,
  { id: 'car_1', k: 'car', n: 'Торнадо', p: 200, e: '🏎️' }, { id: 'car_2', k: 'car', n: 'Ґринджоли', p: 350, e: '🛷' }, { id: 'car_3', k: 'car', n: 'Блискавка', p: 600, e: '🚗' }, { id: 'car_4', k: 'car', n: 'Піцамобіль', p: 900, e: '🍕' }, { id: 'car_5', k: 'car', n: 'Космоліт', p: 1500, e: '🛸' },
  { id: 'p_badger', k: 'pet', n: 'Борсук', p: 0, d: 1, e: '🦡', s: 'За 120 знахідок у Dig' }, { id: 't_dig', k: 'title', n: 'Володар скарбів', p: 0, d: 1, s: 'За повний індекс Dig' }, { id: 'p_grav', k: 'pet', n: 'Кіт Гравітон', p: 0, d: 1, e: '🐈‍⬛', s: 'Сюжет, розділ 4' }, { id: 'h_astro', k: 'hat', n: 'Ракета на голові', p: 0, d: 1, e: '🚀', s: 'Фінал сюжету' }, { id: 't_crew', k: 'title', n: 'Екіпаж Зоряного', p: 0, d: 1, s: 'Фінал сюжету' },
  { id: 'x_ocean', k: 'th', n: 'Океан', p: 150, v: ['#08161f', '#102733', '#1b3a4a', '#274b5d', '#134a5e', '#5fd0f0'] }, { id: 'x_wood', k: 'th', n: 'Нічний ліс', p: 150, v: ['#0c1711', '#16261c', '#22392b', '#2f4b3a', '#1d4a33', '#7fe0a0'] }, { id: 'x_cherry', k: 'th', n: 'Вишневий сад', p: 200, v: ['#1b0d15', '#2c1723', '#422435', '#57324a', '#5a2344', '#ff9fc4'] }, { id: 'x_coffee', k: 'th', n: 'Кав’ярня', p: 200, v: ['#1a130e', '#2a1f18', '#3d2f25', '#524034', '#5a3d24', '#f5b878'] }, { id: 'x_mono', k: 'th', n: 'Графіт', p: 100, v: ['#111214', '#1c1e22', '#2b2e34', '#3c4049', '#3a3f4b', '#dfe4f0'] },
  { id: 'p_cat', k: 'pet', n: 'Кіт', p: 180, e: '🐈' }, { id: 'p_dog', k: 'pet', n: 'Пес', p: 180, e: '🐕' }, { id: 'p_pen', k: 'pet', n: 'Пінгвін', p: 260, e: '🐧' }, { id: 'p_dra', k: 'pet', n: 'Дракон', p: 800, e: '🐉' },
  { id: 'c_mint', k: 'nick', n: 'М’ятний нік', p: 100, c: '#5fe0b0' }, { id: 'c_pink', k: 'nick', n: 'Рожевий нік', p: 100, c: '#ff9fb0' }, { id: 'c_gold', k: 'nick', n: 'Золотий нік', p: 250, c: '#ffd45e' }, { id: 'c_rain', k: 'nick', n: 'Веселковий нік', p: 600, c: 'rain' },
  { id: 'b_gold', k: 'block', n: 'Блок золота', p: 150, b: 11 }, { id: 'b_crystal', k: 'block', n: 'Кристал', p: 200, b: 13 }, { id: 'b_rainbow', k: 'block', n: 'Веселковий блок', p: 250, b: 12 }, { id: 'b_lava', k: 'block', n: 'Лава', p: 180, b: 22 }, { id: 'b_font', k: 'block', n: 'Фонтан', p: 220, b: 23 },
];
const ITEM = Object.fromEntries(SHOP.map(i => [i.id, i]));
const KINDS = { title: 'Звання', hat: 'Капелюхи', pet: 'Улюбленці', nick: 'Колір ніка', fr: 'Рамки аватара', bub: 'Колір повідомлень', th: 'Теми оформлення', car: 'Машини для гонок', block: 'Блоки для пісочниці' };
const GAMES = {
  ttt: { n: 'Хрестики-нулики', d: 'Три в ряд на полі 3 на 3', c: '#ff8f97', w: 3, h: 3, k: 3 },
  c4: { n: 'Чотири в ряд', d: 'Кидай фішки, збери четвірку', c: '#5fe0b0', w: 7, h: 6, k: 4 },
  rps: { n: 'Камінь, ножиці, папір', d: 'Хто перший виграє 3 раунди', c: '#ffd45e' },
};
const HAND = ['✊', '✌️', '✋'];
const BG = [['#33327a', '#ffffff'], ['#ff8f97', '#2a0c12'], ['#5fe0b0', '#082a1e'], ['#ffd45e', '#2c2000'], ['#1f4f9a', '#ffffff'], ['#f3f1ff', '#17172b']];
const EMO = ['👋', '😂', '❤️', '💃', '😮', '😴', '👍', '🎉'], REACT = ['❤️', '😂', '👍', '😮', '😢', '🔥'], STICK = ['😀', '😂', '😎', '🥳', '😍', '🤔', '😴', '😭', '😡', '🤯', '🙈', '👍', '👎', '👏', '🙏', '💪', '❤️', '🔥', '🎉', '🎄', '⛄', '⭐', '🍕', '🎮'];
const FX = ['Дощ', 'Гойдалка', 'Пульс'], SEMO = ['🔥', '😂', '❤️', '🎮', '⭐', '🎉', '👑', '😎', '🐱', '⚡'];

// ---------- state ----------
let db, room, ready = false, owner = false, banned = new Set();
let realNick = '', me = null, mine = {}, pend = {}, saving = false, priv = null;
let P = {};                       // player id -> public profile
let life, talk, paper, adminId = null, dmSig = null, chat = [], dmIn = {}, dmOut = {}, games = [], shorts = [], parties = [], signs = {}, party, island, social, daily, tour, story, dig, we, online = new Map();
let tab = 'chat', peer = null, gid = null, bot = null, unsub = [];
const plain = {};                 // decrypted private messages by cipher text
const nickHex = n => Array.from(new TextEncoder().encode(n.toLowerCase()), b => b.toString(16).padStart(2, '0')).join('');

// ---------- sign up and sign in ----------
let mode = 'reg', hero = HEROES[0];
$('avs').append(...HEROES.map(e => h('button', { type: 'button', 'aria-pressed': String(e === hero), 'aria-label': 'Герой ' + e, onclick(ev) { hero = e; for (const b of $('avs').children) b.setAttribute('aria-pressed', String(b === ev.currentTarget)); } }, e)));
function setMode(m) { mode = m; $('mReg').setAttribute('aria-pressed', String(m === 'reg')); $('mLog').setAttribute('aria-pressed', String(m === 'log')); $('avpick').hidden = $('authnote').hidden = m === 'log'; $('err').textContent = ''; $('pass').autocomplete = m === 'reg' ? 'new-password' : 'current-password'; if (ready) $('authgo').textContent = m === 'reg' ? 'Створити акаунт' : 'Увійти'; }
$('mReg').onclick = () => setMode('reg'); $('mLog').onclick = () => setMode('log');
// The password never leaves the device: it only unlocks the player's sealed record
const passKey = async (pass, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: 310000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
// A second key made from the password: the database compares it with the sealed one and lets only the owner write
const tokenOf = async (pass, pid) => b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('nexus-login-' + pid), iterations: 310000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']), 256));
async function register(nick, pass) {
  const nd = db.doc('nicks/' + nickHex(nick)); if ((await nd.get()).data()?.pid) throw 'Такий нік уже зайнятий.';
  const lease = await nd.acquire({ holder: rid(8), ttlMs: 8000 });
  if (!lease.acquired) throw 'Цей нік саме зараз хтось займає. Спробуй за кілька секунд.';
  if ((await nd.get()).data()?.pid) throw 'Такий нік уже зайнятий.';
  const pid = 'p' + rid(9), salt = b64(crypto.getRandomValues(new Uint8Array(16))), iv = crypto.getRandomValues(new Uint8Array(12));
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']), k = await crypto.subtle.exportKey('jwk', kp.privateKey), key = { kty: k.kty, crv: k.crv, x: k.x, y: k.y, d: k.d };
  const open = { nick, av: hero, col: COLORS[HEROES.indexOf(hero) % COLORS.length], pub: { x: k.x, y: k.y } };
  const box = b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await passKey(pass, salt), new TextEncoder().encode(JSON.stringify(key))));
  const tok = await tokenOf(pass, pid); await db.seal(pid, tok); await db.session(pid, tok);
  await db.doc('priv/' + pid).set({ ...open, salt, i: b64(iv), c: box }); await nd.set({ pid, nick });
  await db.claimAdmin(pid).catch(() => {});
  return enter(pid, { ...open, key }, tok);
}
async function login(nick, pass) {
  const pid = (await db.doc('nicks/' + nickHex(nick)).get()).data()?.pid; if (!pid) throw 'Гравця з таким ніком немає.';
  if (life.isCode(pass)) { const a = (await db.doc('players/' + pid).get()).data(), q = a?.rc; if (!q?.c) throw 'Для цього акаунта код не створювали.'; let o; try { o = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(q.i) }, await passKey(life.tidy(pass), q.s), unb64(q.c)))); } catch { throw 'Цей код не підходить. Перевір кожен символ.'; } try { await db.session(pid, o.tok); } catch (e) { if (!denied(e)) throw e; throw 'Цей код уже не діє.'; } return enter(pid, o.rec, o.tok); }
  const tok = await tokenOf(pass, pid); let sess = true; try { await db.session(pid, tok); } catch (e) { if (!denied(e)) throw e; sess = false; }
  let r; try { r = (await db.doc('priv/' + pid).get()).data(); } catch (e) { if (denied(e)) throw 'Неправильний пароль.'; throw e; } if (!r) throw 'Цей акаунт пошкоджено. Створи новий.';
  let key; try { key = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(r.i) }, await passKey(pass, r.salt), unb64(r.c)))); } catch { throw 'Неправильний пароль.'; }
  await db.seal(pid, tok).catch(e => { if (!denied(e)) throw e; }); if (!sess) await db.session(pid, tok);
  return enter(pid, { nick: r.nick, av: r.av, col: r.col, pub: r.pub, key }, tok);
}
const denied = e => /denied/i.test(e?.code || e?.message || '');
async function enter(pid, rec, tok) {
  const pd = db.doc('players/' + pid), cur = (await pd.get()).data();
  if (!cur?.nick && !cur?.since) { mine = { nick: rec.nick, av: rec.av, col: rec.col, pub: rec.pub, coins: 100, xp: 0, wins: 0, plays: 0, built: 0, title: 't_new', own: { t_new: 1 }, since: now(), bio: '' }; await pd.set(mine); }
  else { mine = merge({}, cur); const bad = mine.nick;
    // an earlier version wrote the colour over the nickname: put the real one back and keep the colour
    if (bad !== rec.nick) { const fix = { nick: rec.nick, ...(ITEM[bad]?.k === 'nick' ? { nc: bad } : {}) }; Object.assign(mine, fix); await pd.update(fix).catch(e => console.warn(e)); } }
  realNick = rec.nick;
  priv = await crypto.subtle.importKey('jwk', { ...rec.key, ext: true, key_ops: ['deriveKey'] }, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  me = pid; pend = {}; store.set('sess', { pid, rec, tok }); startApp();
}
$('authform').onsubmit = async e => {
  e.preventDefault(); if (!ready || $('authgo').disabled) return;
  const nick = $('nick').value.trim(), pass = $('pass').value, say = t => $('err').textContent = t;
  if (!/^[\p{L}\p{N}_-]{3,16}$/u.test(nick)) return say('Нік: від 3 до 16 літер, цифр, «_» або «-», без пробілів.');
  if (mode === 'reg' && pass.length < 6) return say('Пароль має бути щонайменше 6 символів.');
  say(''); $('authgo').disabled = true; $('authgo').textContent = 'Хвилинку…';
  try { await (mode === 'reg' ? register : login)(nick, pass); $('pass').value = ''; }
  catch (x) { if (typeof x !== 'string') console.warn(x); say(typeof x === 'string' ? x : 'Не вдалося з’єднатися. Перевір інтернет і спробуй ще раз.'); }
  $('authgo').disabled = false; setMode2();
};
const setMode2 = () => $('authgo').textContent = mode === 'reg' ? 'Створити акаунт' : 'Увійти';

// ---------- own profile: merged locally, written one at a time ----------
function save(patch) { merge(mine, patch); merge(pend, patch); if (P[me]) P[me] = mine; if ('team' in patch) social.sync(); header(); flush(); }
async function flush() {
  if (saving) return; saving = true; let bad = 0;
  while (me && Object.keys(pend).length && bad < 4) { const cur = pend; pend = {}; inflight = cur; try { await db.doc('players/' + me).update(cur); bad = 0; } catch (e) { pend = merge(cur, pend); if (++bad === 4) fail(e); else await wait(900 * bad); } inflight = {}; }
  saving = false;
}
let inflight = {};
// the account sealed under the recovery code: the same things the device keeps to stay signed in
async function sealBox(code) { const o = store.get('sess', null), salt = b64(crypto.getRandomValues(new Uint8Array(16))), iv = crypto.getRandomValues(new Uint8Array(12)); if (!o?.tok || o.pid !== me) throw new Error('no session'); return { s: salt, i: b64(iv), c: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await passKey(code, salt), new TextEncoder().encode(JSON.stringify({ tok: o.tok, rec: o.rec })))) }; }
const earn = (coins, xp, why) => { if (xp > 0) tour.sum('xp', xp); save({ coins: num(mine.coins) + coins, xp: num(mine.xp) + xp, ...social.points(xp) }); if (why) toast(`${why} +${coins} 🪙`); };
const level = a => Math.floor(Math.sqrt(num(a?.xp) / 25)) + 1;

// ---------- small shared pieces ----------
const colorOf = a => /^#[0-9a-f]{6}$/i.test(a?.col) ? a.col : COLORS[0], heroOf = a => HEROES.includes(a?.av) ? a.av : '🙂';
// where the worn thing is kept in the profile: the nickname colour must not land in the nickname itself
const slot = k => k === 'nick' ? 'nc' : k;
const wear = (a, k) => a?.own?.[a?.[slot(k)]] && ITEM[a[slot(k)]]?.k === k ? ITEM[a[slot(k)]] : null;
function avatar(pid, cls = '') { const a = P[pid], hat = wear(a, 'hat'); return h('button.av' + cls + (online.has(pid) ? '.on' : ''), { type: 'button', style: `background:${colorOf(a)}` + (wear(a, 'fr') ? `;box-shadow:0 0 0 2px var(--bg),0 0 0 5px ${wear(a, 'fr').c}` : ''), 'aria-label': 'Профіль ' + (a?.nick || ''), onclick: () => profile(pid) }, heroOf(a), hat && h('span.hat', null, hat.e)); }
function nickEl(pid, fb) { const a = P[pid], c = wear(a, 'nick')?.c; return h('span.nk.raw' + (c === 'rain' ? '.rain' : ''), { style: c && c !== 'rain' ? 'color:' + c : '' }, str(a?.nick, 16) || str(fb, 16) || 'Гравець'); }
const titleEl = pid => { const t = wear(P[pid], 'title'); return t && h('span.tt', null, t.n); };
const hid = p => mine.block?.[p] || banned.has(p);
const rel = pid => { const o = mine.add?.[pid], i = P[pid]?.add?.[me] === 1; return mine.block?.[pid] ? 'block' : o === 1 && i ? 'friend' : o === 1 ? 'sent' : i && o !== -1 ? 'ask' : ''; };
const friends = () => Object.keys(P).filter(p => p !== me && !banned.has(p) && rel(p) === 'friend').sort((a, b) => online.has(b) - online.has(a) || str(P[a].nick).localeCompare(str(P[b].nick)));
const TABS = [['chat', '💬', 'Чати'], ['friends', '👥', 'Друзі'], ['games', '🎮', 'Ігри'], ['shorts', '🎬', 'Шортси'], ['shop', '🛍️', 'Магазин'], ['me', '👤', 'Профіль'], ['ai', '🤖', 'Помічник']];
for (const [id, e, n] of TABS) $('tabs').append(h('button', { 'data-t': id, onclick: () => go(id) }, h('i', null, e), n));
function go(t) {
  if (tab === 'world' && t !== 'world') leaveWorld(); if (tab === 'island') island.leave(); if (tab === 'dig' && t !== 'dig') dig.leave(); if ((t === 'world' || t === 'island' || t === 'dig') && party.walking()) party.leave();
  tab = t; document.body.dataset.tab = t; $('toasts').replaceChildren(); for (const s of document.querySelectorAll('main>section')) s.hidden = s.id !== 'v-' + t;
  for (const b of $('tabs').children) { const on = b.dataset.t === (['world', 'party', 'island', 'solo', 'dig'].includes(t) ? 'games' : t); b.setAttribute('aria-current', String(on)); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  if (t === 'world') enterWorld(); if (t === 'island') island.enter(); if (t === 'dig') dig.enter(); if (t !== 'games') prev.stop();
  if (t !== 'solo') $('solo').replaceChildren(); closeModal(); draw(t); seen(); presence();
}
function draw(t) { ({ chat: drawChat, friends: drawFriends, games: drawGames, shorts: drawShorts, shop: drawShop, me: drawMe, ai: drawAI, party: () => party.back() })[t]?.(); }
let queued = new Set();
function redraw(...ts) { if (!me) return; for (const t of ts) queued.add(t); requestAnimationFrame(() => { const q = queued; queued = new Set(); if (q.has(tab)) draw(tab); if (q.size) header(); }); }
let linked = false, themeNow = '';
function theme() { const t = wear(mine, 'th')?.id || ''; if (t === themeNow) return; themeNow = t; ['bg', 'panel', 'up', 'line', 'pill', 'ind'].forEach((k, i) => t ? document.documentElement.style.setProperty('--' + k, ITEM[t].v[i]) : document.documentElement.style.removeProperty('--' + k)); }
function header() { theme();
  $('coins').textContent = num(mine.coins) + ' 🪙'; $('online').textContent = !linked ? 'з’єднуюся…' : online.size > 1 ? online.size + ' онлайн' : '';
  const b = { chat: friends().filter(unread).length + (teamNew() ? 1 : 0) + (tab !== 'chat' && chat.length && num(chat.at(-1).t) > store.get('seen-' + me, now()) ? 1 : 0), friends: Object.keys(P).filter(p => p !== me && rel(p) === 'ask').length, me: due() + social.due(), games: daily.due() + (story.ready() ? 1 : 0) };
  for (const el of $('tabs').children) { el.querySelector('.bdg')?.remove(); if (b[el.dataset.t]) el.append(h('span.bdg', null, b[el.dataset.t])); }
}

// ---------- private messages, encrypted between two players ----------
const shared = {};
const keyFor = pid => shared[pid] ||= (async () => { const p = P[pid].pub; const k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: p.x, y: p.y, ext: true }, { name: 'ECDH', namedCurve: 'P-256' }, false, []); return crypto.subtle.deriveKey({ name: 'ECDH', public: k }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); })().catch(e => { delete shared[pid]; throw e; });
async function open1(pid, m) { if (plain[m.c]) return plain[m.c]; try { const iv = unb64(m.i), d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await keyFor(pid), unb64(m.c)); return plain[m.c] = JSON.parse(new TextDecoder().decode(d)); } catch { return { x: '(повідомлення не вдалося відкрити)' }; } }
let sendQ = Promise.resolve();
function sendDM(pid, body) { return sendQ = sendQ.catch(() => {}).then(async () => {
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(pid), new TextEncoder().encode(JSON.stringify(body))));
  const d = db.doc(`dm/${me}_${pid}`), old = Object.values((await d.get()).data()?.m || {});
  plain[c] = body; await d.set({ from: me, to: pid, m: [...old, { i: b64(iv), c, t: now() }].slice(-60) });
}); }
// change (or take back, with body null) one of my own letters
function editDM(pid, id, body) { return sendQ = sendQ.catch(() => {}).then(async () => {
  const d = db.doc(`dm/${me}_${pid}`), old = Object.values((await d.get()).data()?.m || {}); let m = old.filter(x => x.c !== id);
  if (body) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(pid), new TextEncoder().encode(JSON.stringify(body)))); plain[c] = body; m = old.map(x => x.c === id ? { i: b64(iv), c, t: x.t } : x); }
  await d.set({ from: me, to: pid, m: m.length ? m : null });
}); }
const lastT = pid => num(dmIn[pid]?.at(-1)?.t), unread = pid => lastT(pid) > num(store.get('rd-' + me, {})[pid]);
const teamNew = () => { const l = social.talk().at(-1); return !!l && l.p !== me && num(l.t) > store.get('tm-' + me, 0); };
function seen() { if (tab !== 'chat') return; if (peer === 'team') store.set('tm-' + me, Math.max(now(), num(social.talk().at(-1)?.t))); else if (peer) { if (unread(peer)) { store.set('rd-' + me, { ...store.get('rd-' + me, {}), [peer]: lastT(peer) }); } if (lastT(peer) && !document.hidden) talk.read(peer, lastT(peer)); } else store.set('seen-' + me, Math.max(now(), num(chat.at(-1)?.t))); header(); }
let known = null;
async function dmArrived() {
  const now = {}; for (const p in dmIn) { now[p] = lastT(p); if (rel(p) === 'friend') life.streak(p, dmIn[p], dmOut[p]); }
  if (known) for (const p in now) if (now[p] > num(known[p]) && rel(p) === 'friend' && !(tab === 'chat' && peer === p)) { const b = await open1(p, dmIn[p].at(-1)); const n = P[p]?.nick;
    sound('msg');
    b.rep ? 0 : b.vo || b.stk ? toast(`${n}: ${b.vo ? '🎤 голосове' : 'наліпка'}`, 'Відкрити', () => openDM(p)) : b.dg ? toast(`${n} дарує тобі знахідку!`, 'Відкрити', () => openDM(p)) : b.ch || b.cr || b.sk ? toast(b.ch ? `${n} кидає тобі виклик!` : b.cr ? `${n}: твій виклик побито!` : `${n} дарує наліпку`, 'Відкрити', () => openDM(p)) : b.inv ? toast(`${n} кличе: ${gameName(b.inv.g)}`, 'Грати', () => acceptInvite(b.inv)) : b.tm ? toast(`${n} кличе в команду «${str(b.tn, 20)}»`, 'Вступити', () => social.join(b.tm)) : b.gift ? toast(`${n} дарує тобі ${num(b.gift)} 🪙`, 'Відкрити', () => openDM(p)) : toast(`${n}: ${str(b.x, 60)}`, 'Відкрити', () => openDM(p)); }
  if (known && owner) for (const p in now) if (now[p] > num(known[p]) && (await open1(p, dmIn[p].at(-1))).rep) { toast('🚩 Нова скарга від гравця', 'Відкрити', () => life.reports()); redraw('me'); }
  known = now; seen(); redraw('chat');
}
const gameName = g => g === 'world' ? 'Пісочниця' : GAMES[g]?.n || PARTY_GAMES[g]?.n || 'гра';
function openDM(p) { peer = p; go('chat'); }

// ---------- chat ----------
let chatRun = 0;
async function drawChat() {
  const run = ++chatRun; if (peer === 'team' ? !social.my() : peer && rel(peer) !== 'friend') peer = null; const tm = peer === 'team', dmOn = peer && !tm;
  const fr = friends();
  $('chans').replaceChildren(h('button', { 'aria-pressed': String(!peer), onclick() { peer = null; drawChat(); seen(); } }, '🌍 Загальний чат'), ...social.my() ? [h('button', { 'aria-pressed': String(tm), onclick() { peer = 'team'; drawChat(); seen(); } }, `${social.crest(social.my())} ${str(social.my().n, 20)}`, teamNew() && !tm && h('span.bdg', null, '!'))] : [], ...fr.map(p => { const av = avatar(p); return h('button', { 'aria-pressed': String(peer === p), onclick() { peer = p; drawChat(); seen(); } }, h('span', { className: av.className, style: av.style.cssText }, heroOf(P[p])), P[p].nick, life.fire(p) > 0 && h('span.sm', null, '🔥' + life.fire(p)), unread(p) && h('span.bdg', null, '!')); }), h('button', { style: 'padding-left:16px', onclick: () => paper.open() }, '🗞️ Газета', paper.fresh() && h('span.bdg', null, '!')));
  $('cin').placeholder = tm ? 'Повідомлення команді' : peer ? 'Приватно для ' + P[peer].nick : 'Повідомлення для всіх'; $('cinv').hidden = !peer || tm;
  let rows;
  if (tm) rows = social.talk().filter(m => !hid(m.p)).map(m => ({ ...m, b: { x: str(m.x), q: m.q, pic: m.pic, dice: m.dice, stk: m.stk, vo: m.vo } }));
  else if (peer) { const p = peer, all = [...(dmIn[p] || []).map(m => ({ ...m, p })), ...(dmOut[p] || []).map(m => ({ ...m, p: me }))].sort((a, b) => num(a.t) - num(b.t)); rows = await Promise.all(all.map(async m => ({ ...m, b: await open1(p, m) }))); if (run !== chatRun) return; }
  else rows = chat.filter(m => !hid(m.p)).map(m => ({ ...m, b: { x: str(m.x), q: m.q, pic: m.pic, poll: m.poll, dice: m.dice, stk: m.stk, vo: m.vo } }));
  const log = $('log'), end = log.scrollHeight - log.scrollTop - log.clientHeight < 90 || log.dataset.c !== String(peer); log.dataset.c = peer; talk.pinBar(rows);
  log.firstElementChild.replaceChildren(...rows.length ? rows.map(m => h('div.msg' + (m.p === me ? '.me' : '') + (m.b.stk ? '.onlys' : '') + (!dmOn && talk.calls(m) ? '.call' : ''), { 'data-at': num(m.t) }, m.p !== me && avatar(m.p),
    h('div.bub' + (isBig(m.b.x) ? '.big' : ''), { style: wear(P[m.p], 'bub') ? 'background:' + wear(P[m.p], 'bub').c : '' }, h('div.row', null, m.p !== me && nickEl(m.p, m.n), m.p !== me && titleEl(m.p), h('time', null, (m.ed || m.b.ed ? '✏️ ' : '') + clock(m.t)), dmOn && m.p === me && h('span.tick', { 'data-t': num(m.t) }), h('button.del', { 'aria-label': 'Дії з повідомленням', onclick: () => menu(m) }, '•••')),
      m.b.q && h('div.quo.raw', null, h('b', null, str(m.b.q.n, 16)), ' ', cleanWords(str(m.b.q.x, 80))),
      m.b.stk ? talk.stkEl(m) : m.b.vo ? talk.voEl(m) : m.b.rep ? life.repEl(m) : m.b.pic ? h('div', { style: 'display:grid;gap:6px;padding-top:4px' }, daily.picEl(str(m.b.pic, 40)), talk.rich(str(m.b.x))) : m.b.poll ? pollEl(m) : m.b.dice ? h('div', null, '🎲 випало ', h('b', { style: 'font-size:28px' }, num(m.b.dice))) : m.b.ch ? daily.chEl(m) : m.b.cr ? daily.chrEl(m) : m.b.sk ? daily.skEl(m) : m.b.dg ? dig.dmEl(m) : m.b.inv ? h('div', { style: 'display:grid;gap:8px;padding-top:4px' }, `🎮 Запрошення: ${gameName(m.b.inv.g)}`, m.p !== me && h('button.go', { onclick: () => acceptInvite(m.b.inv) }, 'Приєднатися')) : m.b.tm ? h('div', { style: 'display:grid;gap:8px;padding-top:4px' }, `🛡️ Запрошення в команду «${str(m.b.tn, 20)}»`, m.p !== me && !social.my() && h('button.go', { onclick: () => social.join(m.b.tm) }, 'Вступити')) : m.b.gift ? giftEl(m) : dmOn ? h('span.raw', null, str(m.b.x)) : talk.rich(str(m.b.x)), reactEl(m)))) : [h('div.empty', null, h('i', null, peer ? '🤫' : '👋'), tm ? 'Чат вашої команди. Домовтеся про гру!' : peer ? 'Тут бачите повідомлення лише ви двоє.' : 'Поки тихо. Привітайся першим!')]);
  talk.status(); if (end) log.scrollTop = log.scrollHeight;
}
const isBig = x => /\p{Extended_Pictographic}/u.test(x || '') && !/[\p{L}\p{N}\p{P}]/u.test(x) && [...x].length < 9; // a message of emoji only is shown large
const react = (m, i) => db.doc('chat/' + m.id).update({ r: { [me]: m.r?.[me] === i ? 0 : i } }).catch(fail);
const reactEl = m => m.r && h('div.rx', null, REACT.map((e, i) => { const n = Object.values(m.r).filter(v => v === i + 1).length; return n > 0 && h('button', { 'aria-pressed': String(m.r[me] === i + 1), onclick: () => react(m, i + 1) }, e + ' ' + n); }));
let quote = null;
function setQuote(m) { quote = m && { n: str(P[m.p]?.nick || m.n, 16), x: m.b.stk ? 'Наліпка' : m.b.vo ? '🎤 Голосове' : m.b.dg ? 'Знахідка' : m.b.tm ? 'Запрошення в команду' : m.b.gift ? 'Подарунок' : m.b.inv ? 'Запрошення' : str(m.b.x, 80) }; $('cq').hidden = !quote; $('cqx').textContent = quote ? `${quote.n}: ${quote.x}` : ''; if (quote) $('cin').focus(); }
function menu(m) {
  modal(!peer && h('div.pick', null, REACT.map((e, i) => h('button', { 'aria-pressed': String(m.r?.[me] === i + 1), onclick() { closeModal(); react(m, i + 1); } }, e))),
    h('button', { onclick() { closeModal(); setQuote(m); } }, 'Відповісти'),
    m.b.x && h('button', { onclick() { closeModal(); navigator.clipboard?.writeText(m.b.x).then(() => toast('Скопійовано'), () => {}); } }, 'Копіювати'),
    talk.canEdit(m) && h('button', { onclick() { closeModal(); setQuote(null); talk.edit(m); } }, 'Редагувати'), talk.canPin() && h('button', { onclick() { closeModal(); talk.pin(m); } }, '📌 Закріпити'),
    m.p !== me && !m.b.rep && h('button', { onclick: () => life.report(m.p, talk.word(m)) }, '🚩 Поскаржитися'),
    (m.p === me || (owner && (!peer || peer === 'team'))) && h('button.no', { onclick() { closeModal(); (peer === 'team' ? social.del(m.id) : peer ? editDM(peer, m.c, null).catch(fail) : db.doc('chat/' + m.id).delete().catch(fail)); } }, peer && peer !== 'team' ? 'Видалити в обох' : 'Видалити'), h('button', { style: 'background:none', onclick: closeModal }, 'Закрити'));
}
function giftEl(m) {
  const g = str(m.b.gid, 12), got = !!mine.cl?.[g];
  return h('div', { style: 'display:grid;gap:8px;padding-top:4px' }, `🎁 Подарунок: ${num(m.b.gift)} 🪙`, m.p !== me && h('button.go', { disabled: got, onclick() { const n = Math.min(100, Math.max(0, num(m.b.gift))); if (!/^\w+$/.test(g) || mine.cl?.[g]) return; save({ cl: { [g]: 1 }, coins: num(mine.coins) + n }); sound('win'); toast(`+${n} 🪙 від ${P[m.p]?.nick}`); drawChat(); } }, got ? 'Забрано' : 'Забрати'));
}
function present(p) {
  modal(h('h2', null, `Подарунок для ${P[p].nick}`), h('p.dim', null, `У тебе ${num(mine.coins)} 🪙`), h('div.row.wrap', null, [10, 25, 50, 100].map(n => h('button', { disabled: num(mine.coins) < n, async onclick() {
    closeModal(); if (num(mine.coins) < n) return; save({ coins: num(mine.coins) - n });
    try { await sendDM(p, { gift: n, gid: rid(10) }); track('gift'); toast('Подарунок надіслано'); } catch (e) { save({ coins: num(mine.coins) + n }); fail(e); } } }, n + ' 🪙'))), h('button', { style: 'background:none', onclick: closeModal }, 'Скасувати'));
}
$('cqc').onclick = () => setQuote(null);
function pollEl(m) { const o = Object.values(m.b.poll.o || {}).slice(0, 4), v = Object.values(m.v || {}), n = v.filter(x => x > 0).length; return h('div', { style: 'display:grid;gap:7px;padding-top:4px;min-width:200px' }, h('b', null, '📊 ' + str(m.b.poll.q, 100)), o.map((t, i) => { const k = v.filter(x => x === i + 1).length; return h('button.poll', { 'aria-pressed': String(m.v?.[me] === i + 1), onclick: () => db.doc('chat/' + m.id).update({ v: { [me]: m.v?.[me] === i + 1 ? 0 : i + 1 } }).catch(fail) }, h('i', { style: `width:${n ? k / n * 100 : 0}%` }), h('span', null, str(t, 40)), h('span', null, k)); }), h('span.sm.dim', null, `Голосів: ${n}`)); }
function newPoll() { const q = h('input#pq', { maxLength: 100, placeholder: 'Запитання', autocomplete: 'off' }), o = [1, 2, 3, 4].map(i => h('input', { id: 'po' + i, maxLength: 40, placeholder: `Варіант ${i}${i > 2 ? ' (необов’язково)' : ''}`, autocomplete: 'off' })); modal(h('h2', null, '📊 Опитування'), q, o, h('button.go', { async onclick() { const l = o.map(x => x.value.trim()).filter(Boolean); if (!q.value.trim() || l.length < 2) return toast('Потрібні запитання і два варіанти.'); try { if (await sayAll('', null, { poll: { q: q.value.trim(), o: l } }) === false) return; } catch (e) { return fail(e); } closeModal(); peer = null; go('chat'); } }, 'Опублікувати для всіх'), h('button', { onclick: closeModal }, 'Скасувати')); }
const roll = async () => { closeModal(); const n = { dice: 1 + Math.floor(Math.random() * 6) }; try { if (peer === 'team') { if (!muted()) await social.say('', null, n); } else if (peer) await sendDM(peer, n); else await sayAll('', null, n); } catch (e) { fail(e); } };
$('cst').onclick = () => modal(talk.sheet(), h('div.row.wrap', null, h('button', { onclick: roll }, '🎲 Кинути кубик'), h('button', { onclick: newPoll }, '📊 Опитування')), h('div.pick', { style: 'justify-content:center' }, STICK.map(e => h('button', { onclick() { closeModal(); post(e); } }, e))));
async function post(x) {
  const q = quote; setQuote(null); $('log').scrollTop = 1e9;
  try { if (peer === 'team') { if (muted() || !await social.say(x, q)) return false; track('msg'); return true; } if (peer) { await sendDM(peer, q ? { x, q } : { x }); track('msg'); return true; } return await sayAll(x, q); } catch (e) { fail(e); return false; }
}
let lastSay = 0;
const muted = () => banned.has(me) && (toast('Адміністратор закрив тобі доступ до чату.'), true);
async function sayAll(x, q, extra) {
  if (muted()) return false;
  if (now() - lastSay < 900) { toast('Не так швидко 🙂'); return false; } lastSay = now();
  try { await db.collection('chat').add({ p: me, n: mine.nick, x, t: now(), ...(q ? { q } : {}), ...extra }); track('msg');
    if (chat.length >= 100) { const old = await db.collection('chat').orderBy('t', 'asc').limit(3).get(); for (const d of old.docs) await d_del('chat/' + d.id); }
    return true; } catch (e) { fail(e); return false; }
}
const d_del = p => db.doc(p).delete().catch(() => {});
$('cform').onsubmit = async e => { e.preventDefault(); const x = $('cin').value.trim(); if (!x || muted()) return; $('cin').value = ''; $('cat').hidden = true; talk.typed(); if (talk.editing()) { if (!await talk.saveEdit(x)) $('cin').value ||= x; return talk.ui(); } talk.ui(); if (!await post(x)) $('cin').value ||= x; talk.ui(); };
$('cinv').onclick = () => invite(peer);

// ---------- friends and profiles ----------
function befriend(p) { const was = rel(p); $('toasts').replaceChildren(); save({ add: { [p]: 1 }, block: { [p]: 0 } }); toast(was === 'ask' ? `Ти і ${P[p].nick} тепер друзі!` : 'Запит надіслано'); redraw(tab); }
const drop = p => { save({ add: { [p]: -1 } }); if (peer === p) peer = null; redraw(tab); };
const WHERE = { dig: 'копає скарби в Dig', world: 'у пісочниці', island: 'на острові', solo: 'тренує улюбленця' };
const doing = p => { const a = online.get(p)?.a || ''; return !online.has(p) ? 'не в мережі' : WHERE[a] || (a[0] === 'g' && PARTY_GAMES[a.slice(1)] ? `грає: ${PARTY_GAMES[a.slice(1)].n}` : 'онлайн'); };
function follow(p) { const a = online.get(p)?.a || ''; if (a === 'world' || a === 'dig') return () => go(a); const o = a[0] === 'g' && parties.find(x => x.pl?.[p] && x.g === a.slice(1)); return o ? () => party.join(o.id) : null; }
function relBtns(p) { const r = rel(p); return r === 'friend' ? [follow(p) && h('button.go', { onclick: () => { closeModal(); follow(p)?.(); } }, 'Приєднатися'), h('button.go', { onclick: () => { closeModal(); openDM(p); } }, 'Написати'), h('button', { onclick: () => invite(p) }, 'У гру'), h('button', { onclick: () => { closeModal(); island.visit(p); } }, '🏝️')] : r === 'ask' ? [h('button.go', { onclick: () => { closeModal(); befriend(p); } }, 'Прийняти'), h('button', { onclick: () => { closeModal(); drop(p); } }, 'Відхилити')] : r === 'sent' ? [h('button', { disabled: true }, 'Запит надіслано')] : r === 'block' ? [h('button', { onclick: () => { save({ block: { [p]: 0 } }); closeModal(); redraw(tab); } }, 'Розблокувати')] : [h('button.go', { onclick: () => { closeModal(); befriend(p); } }, 'Додати')]; }
const card = p => h('div.pl', null, avatar(p), h('div.who', null, h('div.row.wrap', { style: 'gap:4px 8px' }, nickEl(p), titleEl(p), life.moodEl(p), life.fire(p) > 0 && h('span.mood', { title: 'Днів поспіль пишете одне одному' }, '🔥 ' + life.fire(p))), h('div.sm.dim', null, `Рівень ${level(P[p])}, ` + doing(p))), relBtns(p));
function drawFriends() {
  $('fFr').setAttribute('aria-pressed', String(fview === 'fr')); $('fRk').setAttribute('aria-pressed', String(fview === 'rk')); $('fbox').hidden = fview !== 'fr'; $('rank').hidden = fview !== 'rk'; $('team').hidden = fview !== 'tm'; $('fTm').setAttribute('aria-pressed', String(fview === 'tm')); if (fview === 'rk') return drawRank(); if (fview === 'tm') return social.draw($('team'));
  const q = $('fq').value.trim().toLowerCase(), all = Object.keys(P).filter(p => p !== me && !banned.has(p)), sec = (t, a, no) => (a.length || no) && h('div', null, h('h3', { style: 'margin-bottom:10px' }, t), h('div.list', null, a.length ? a.map(card) : h('p.dim', null, no)));
  if (q) return $('flist').replaceChildren(sec('Результати', all.filter(p => str(P[p].nick).toLowerCase().includes(q)).slice(0, 30), 'Нікого не знайдено.'));
  const by = r => all.filter(p => rel(p) === r), rest = all.filter(p => !rel(p)).sort((a, b) => online.has(b) - online.has(a) || num(P[b].since) - num(P[a].since)).slice(0, 20);
  $('flist').replaceChildren(...[sec('Хочуть дружити', by('ask')), sec('Друзі', friends(), 'Друзів ще немає. Додай когось зі списку нижче.'), sec('Твої запити', by('sent')), sec('Інші гравці', rest, 'Більше гравців поки немає.')].filter(Boolean));
}
$('fq').oninput = drawFriends;
let fview = 'fr', rk = 'xp';
const RANK = { ms: ['Сапер', a => num(a.st?.mswin), a => 'полів: ' + num(a.st?.mswin)], tr: ['Поїзд', a => num(a.best?.train), a => num(a.best?.train) + ' м'], tw: ['Вежа', a => num(a.best?.tow), a => num(a.best?.tow) + ' м'], hs: ['Музей', a => num(a.best?.heist), a => num(a.best?.heist) + ' ₴'], dg: ['Dig', a => num(a.best?.dig), a => DigData.gold(num(a.best?.dig)) + ' 💰'], rc: ['Гонки', a => num(a.best?.race), a => (num(a.best?.race) / 10).toFixed(1) + ' км/год'], cp: ['Кубки', a => num(a.cups?.c0) * 100 + num(a.cups?.c1) * 10 + num(a.cups?.c2), a => tour.shelf(a)], se: ['Сезон', a => social.sx(a), a => 'Очок: ' + social.sx(a)], xp: ['Рівень', a => num(a.xp), a => 'Рівень ' + level(a)], wins: ['Перемоги', a => num(a.wins)], built: ['Блоки', a => num(a.built)], piz: ['Піцерія', a => num(a.best?.pizza), a => num(a.best?.pizza) + ' ₴'], dun: ['Підземелля', a => num(a.best?.dun), a => 'Кімнат: ' + num(a.best?.dun)], lg: ['Ліга', a => num(a.lg), a => 'Тренерів: ' + num(a.lg)], def: ['Оборона', a => num(a.best?.def), a => 'Ночей: ' + num(a.best?.def)], croc: ['Крокодил', a => num(a.st?.croc), a => 'Слів: ' + num(a.st?.croc)] };
function drawRank() {
  const [, f, t] = RANK[rk], l = Object.keys(P).filter(p => !banned.has(p) && f(P[p]) > 0).sort((a, b) => f(P[b]) - f(P[a])).slice(0, 30);
  $('rank').replaceChildren(h('div.row.wrap', null, Object.entries(RANK).map(([k, [n]]) => h('button.chip', { 'aria-pressed': String(rk === k), onclick() { rk = k; drawRank(); } }, n))),
    l.length ? h('div.list', null, l.map((p, i) => h('div.pl' + (p === me ? '.mine' : ''), null, h('b', { style: 'width:30px;text-align:center' }, ['🥇', '🥈', '🥉'][i] || i + 1), avatar(p), h('div.who', null, nickEl(p)), h('b', null, t ? t(P[p]) : f(P[p]))))) : h('p.dim', null, 'Тут поки порожньо. Стань першим!'));
}
for (const [id, v] of [['fFr', 'fr'], ['fRk', 'rk'], ['fTm', 'tm']]) $(id).onclick = () => { fview = v; drawFriends(); };

function profile(p) {
  const a = P[p]; if (!a) return; if (p === me) return go('me');
  const pet = wear(a, 'pet');
  modal(h('div.row', { style: 'gap:18px;padding-top:26px' }, avatar(p, '.big'), h('div', null, h('h2', null, nickEl(p)), titleEl(p), h('p.sm.dim', null, `Рівень ${level(a)}, перемог: ${num(a.wins)}`), pet && h('p', null, pet.e + ' ' + pet.n), tour.shelf(a) && h('p', null, tour.shelf(a)))), life.moodEl(p, 1) && h('p', null, 'Настрій: ', life.moodEl(p, 1)), str(a.bio) && h('p.raw', null, cleanWords(str(a.bio, 120))),
    h('div.row.wrap', null, relBtns(p), rel(p) === 'friend' && h('button', { onclick: () => present(p) }, '🎁 Подарувати'), rel(p) === 'friend' && h('button', { onclick: () => daily.pickChallenge(p) }, '⚔️ Виклик')), h('div.row.wrap', null, rel(p) === 'friend' && h('button', { onclick: () => { closeModal(); drop(p); } }, 'Видалити з друзів'), rel(p) !== 'block' && h('button.no', { onclick: () => { save({ add: { [p]: -1 }, block: { [p]: 1 } }); closeModal(); toast('Гравця заблоковано. Його повідомлення приховано.'); redraw(tab); } }, 'Заблокувати'), h('button', { onclick: () => life.report(p) }, '🚩 Поскаржитися'), owner && h('button.no', { async onclick() { closeModal(); try { banned.has(p) ? await db.doc('bans/' + p).delete() : await db.doc('bans/' + p).set({ t: now() }); toast(banned.has(p) ? 'Гравця вигнано' : 'Доступ повернено'); } catch (e) { fail(e); } } }, banned.has(p) ? 'Повернути у гру' : 'Вигнати для всіх'), h('span.sp'), h('button', { onclick: closeModal }, 'Закрити')));
}

// ---------- turn-based games ----------
const LINES = (w, h0, k) => { const r = []; for (let y = 0; y < h0; y++) for (let x = 0; x < w; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = []; for (let i = 0; i < k; i++) { const X = x + dx * i, Y = y + dy * i; if (X < 0 || Y < 0 || X >= w || Y >= h0) break; l.push(Y * w + X); } if (l.length === k) r.push(l); } return r; };
GAMES.ttt.lines = LINES(3, 3, 3); GAMES.c4.lines = LINES(7, 6, 4);
const beats = (a, b) => a === b ? 0 : (a + 1) % 3 === b ? 1 : -1; // rock > scissors > paper > rock
function rpsScore(g) { const A = Array.isArray(g.ma) ? g.ma : [], B = Array.isArray(g.mb) ? g.mb : [], n = Math.min(A.length, B.length); let a = 0, b = 0, i = 0; for (; i < n && a < 3 && b < 3; i++) { const r = beats(A[i], B[i]); if (r > 0) a++; if (r < 0) b++; } return { a, b, n: i, last: i ? [A[i - 1], B[i - 1]] : null }; }
function result(g) {
  if (g.w) return { w: g.w, cells: [], quit: true };
  if (g.g === 'rps') { const s = rpsScore(g); return s.a >= 3 ? { w: 'a', cells: [] } : s.b >= 3 ? { w: 'b', cells: [] } : null; }
  const bd = str(g.bd, 42); for (const l of GAMES[g.g]?.lines || []) if (bd[l[0]] !== '.' && l.every(i => bd[i] === bd[l[0]])) return { w: bd[l[0]], cells: l };
  return bd.includes('.') ? null : { w: 'd', cells: [] };
}
const norm = g => g.g === 'rps' ? { ...g, ma: Object.values(g.ma || {}), mb: Object.values(g.mb || {}) } : g; // the database drops empty lists
const fresh = (g, extra) => ({ g, a: me, b: null, st: 'wait', t: now(), turn: 'a', ...(g === 'rps' ? { ma: [], mb: [] } : { bd: '.'.repeat(GAMES[g].w * GAMES[g].h) }), ...extra });
async function create(g, forP, extra) {
  for (const o of games) if ((o.a === me && o.st === 'wait') || now() - num(o.t) > 864e5) d_del('games/' + o.id);
  try { const r = await db.collection('games').add(fresh(g, { priv: forP || null, ...extra })); bot = null; gid = r.id; watch(); go('games'); return r.id; } catch (e) { fail(e); }
}
async function joinGame(id) {
  const d = db.doc('games/' + id);
  try { let g = (await d.get()).data(); if (!g) return toast('Цієї гри вже немає.');
    if (g.a !== me && g.b !== me) { if (g.b || g.st !== 'wait') return toast('Місце вже зайняте.'); if (g.priv && g.priv !== me) return toast('Ця гра для іншого гравця.');
      const l = await d.acquire({ holder: me, ttlMs: 3000 }); g = (await d.get()).data(); if (!l.acquired || g?.b) return toast('Хтось уже приєднався.'); await d.update({ b: me, st: 'play', t: now() }); }
    bot = null; gid = id; watch(); go('games');
  } catch (e) { fail(e); }
}
const acceptInvite = inv => inv?.g === 'world' ? go('world') : PARTY_GAMES[inv?.g] && /^[\w-]+$/.test(inv.id) ? party.join(inv.id) : typeof inv?.id === 'string' && /^[\w-]+$/.test(inv.id) ? joinGame(inv.id) : null;
function invite(p) { modal(h('h2', null, `Покликати ${P[p].nick}`), h('button.go', { onclick: async () => { closeModal(); try { await sendDM(p, { inv: { g: 'world' } }); go('world'); } catch (e) { fail(e); } } }, 'Пісочниця'), ...Object.entries(PARTY_GAMES).map(([k, g]) => h('button.go', { onclick() { closeModal(); party.create(k, p); } }, g.n)), ...Object.entries(GAMES).map(([k, g]) => h('button', { onclick: async () => { closeModal(); const id = await create(k, p); if (id) sendDM(p, { inv: { g: k, id } }).then(() => toast('Запрошення надіслано'), fail); } }, g.n)), h('button', { style: 'background:none', onclick: closeModal }, 'Скасувати')); }
let gOff = null, G = null, gone = 0;
function watch() { gOff?.(); G = null; const id = gid; if (id) gOff = db.doc('games/' + id).onSnapshot(s => { if (gid !== id) return; G = s.exists ? norm({ ...s.data(), id }) : null; if (!s.exists && !s.metadata.fromCache) { gid = null; toast('Гру закрито.'); } settle(); redraw('games'); }, () => { gid = null; redraw('games'); }); }
const paid = new Set();
function settle() {
  const g = bot || G; if (!g) return; const r = result(g), key = g.id; if (!r || paid.has(key) || g.paid?.[me] || (g.a !== me && g.b !== me)) return; paid.add(key);
  const won = (r.w === 'a') === (g.a === me) && r.w !== 'd';
  if (!bot) db.doc('games/' + key).update({ paid: { [me]: 1 } }).catch(() => {});
  save({ plays: num(mine.plays) + 1, wins: num(mine.wins) + (won ? 1 : 0) }); track('plays'); if (won) { track('win'); if (!bot) tour.sum('wins'); } sound(won ? 'win' : 'bad');
  earn(bot ? (won ? 5 : 1) : won ? 30 : r.w === 'd' ? 12 : 6, bot ? 3 : won ? 25 : 10, won ? 'Перемога!' : r.w === 'd' ? 'Нічия.' : 'Гру завершено.');
}
async function move(m) {
  const g = bot || G; if (!g || result(g) || g.st === 'wait') return; const s = g.a === me ? 'a' : g.b === me ? 'b' : null; if (!s) return;
  const patch = play(g, s, m); if (!patch) return;
  if (bot) { bot = { ...bot, ...patch }; settle(); drawGames(); if (!result(bot)) { const cur = bot.id; if (bot.g !== 'rps') setTimeout(() => { if (bot?.id === cur && !result(bot)) { bot = { ...bot, ...play(bot, 'b', think(bot)) }; settle(); redraw('games'); } }, 600); } return; }
  G = { ...G, ...patch }; drawGames(); settle(); try { await db.doc('games/' + g.id).update({ ...patch, t: now() }); } catch (e) { fail(e); }
}
function play(g, s, m) {
  if (g.g === 'rps') { const f = 'm' + s, o = s === 'a' ? 'mb' : 'ma'; if (g[f].length > g[o].length) return null; const p = { [f]: [...g[f], m] }; if (g === bot) p[o] = [...g[o], Math.floor(Math.random() * 3)]; return p; }
  if (g.turn !== s) return null; let i = m; if (g.g === 'c4') { i = -1; for (let y = 5; y >= 0; y--) if (g.bd[y * 7 + m % 7] === '.') { i = y * 7 + m % 7; break; } } if (i < 0 || g.bd[i] !== '.') return null;
  return { bd: g.bd.slice(0, i) + s + g.bd.slice(i + 1), turn: s === 'a' ? 'b' : 'a' };
}
function think(g) { const n = g.g === 'c4' ? 7 : 9, can = [...Array(n).keys()].filter(i => play({ ...g, turn: 'b' }, 'b', i)); for (const s of ['b', 'a']) for (const i of can) { const p = play({ ...g, turn: s }, s, i); if (result({ ...g, ...p })?.w === s) return i; } const mid = g.g === 'c4' ? 3 : 4; return can.includes(mid) && Math.random() < .7 ? mid : can[Math.floor(Math.random() * can.length)]; }
function quit() {
  const g = bot || G; if (g && !bot && !result(g)) g.st === 'wait' ? d_del('games/' + g.id) : db.doc('games/' + g.id).update({ w: g.a === me ? 'b' : 'a' }).catch(fail);
  gOff?.(); gOff = null; gid = null; G = null; bot = null; drawGames();
}
const NS = 'http://www.w3.org/2000/svg', svg = (vb, html) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); s.innerHTML = html; return s; }; // fixed art only
const mark = s => svg('0 0 40 40', s === 'a' ? '<path d="M8 8l24 24M32 8L8 32" stroke="#ff8f97" stroke-width="8" stroke-linecap="round"/>' : '<circle cx="20" cy="20" r="13" fill="none" stroke="#5fe0b0" stroke-width="8"/>');
const ART = {
  ttt: '<g fill="none" stroke="#14142a" stroke-width="6" stroke-linecap="round"><path d="M80 8v84M120 8v84M50 36h100M50 64h100" stroke-width="4" opacity=".45"/><path d="M57 14l15 15M72 14l-15 15M93 43l15 15M108 43l-15 15"/><circle cx="136" cy="50" r="8"/><circle cx="65" cy="79" r="8"/><path d="M129 72l15 15M144 72l-15 15"/></g>',
  c4: '<rect x="36" y="16" width="128" height="80" rx="12" fill="#14142a"/>' + [0, 1, 2, 3, 4].flatMap(x => [0, 1, 2].map(y => `<circle cx="${52 + x * 24}" cy="${32 + y * 24}" r="9" fill="${['#5fe0b0', '#ff8f97', '#5fe0b0', '#ffd45e', '#33327a'][y === 0 ? 4 : (x * 2 + y) % 4 === 3 ? 3 : (x + y) % 3 === 0 ? 1 : 3]}"/>`)).join(''),
  rps: '<g font-size="52" text-anchor="middle"><text x="45" y="70">✊</text><text x="100" y="70">✌️</text><text x="155" y="70">✋</text></g>',
};
for (const [k, g] of Object.entries(GAMES)) $('gm').append(h('article', { style: 'background:' + g.c }, svg('0 0 200 100', ART[k]), h('div', null, h('h3', null, g.n), h('p.sm', null, g.d)), h('div.row', null, h('button', { onclick: () => create(k) }, 'Створити'), h('button', { onclick() { bot = { ...fresh(k), b: 'bot', st: 'play', id: 'bot' + rid(5) }; G = null; gid = null; gOff?.(); drawGames(); } }, 'З ботом'))));
$('wgo').onclick = () => go('world');
ART.croc = '<rect x="22" y="8" width="156" height="84" rx="8" fill="#fff"/><path d="M46 60q20-34 48-22t34-14" fill="none" stroke="#2fa866" stroke-width="15" stroke-linecap="round"/><path d="M62 58l-6 16M86 50l4 16M108 46l8 14" stroke="#2fa866" stroke-width="7" stroke-linecap="round"/><path d="M124 32l30-2-5 5-4-3-5 5-4-3-10 5z" fill="#2fa866"/><circle cx="126" cy="17" r="6" fill="#2fa866"/><circle cx="127" cy="16" r="2.6" fill="#17172b"/><path d="M140 88l26-40 9 6-26 40-12 5z" fill="#ffd02e"/><path d="M137 99l3-11 9 6z" fill="#17172b"/>';
ART.def = '<path d="M100 6l20 30-7 50H87l-7-50z" fill="#4fd8e0"/><path d="M100 6v80H87l-7-50z" fill="#d6fcff"/><g fill="#5fbf5a"><path d="M16 90q0-34 24-34t24 34z"/><path d="M142 90q0-26 19-26t19 26z"/></g><g fill="#fff"><circle cx="34" cy="74" r="5"/><circle cx="47" cy="74" r="5"/><circle cx="156" cy="78" r="4"/><circle cx="167" cy="78" r="4"/></g><g fill="#17172b"><circle cx="35" cy="75" r="2.6"/><circle cx="48" cy="75" r="2.6"/><circle cx="155" cy="79" r="2.2"/><circle cx="166" cy="79" r="2.2"/></g><path d="M8 90h184" stroke="#4a3da0" stroke-width="5" stroke-linecap="round"/><path d="M128 40l14-8M126 50h18M72 40l-14-8M74 50H56" stroke="#4a3da0" stroke-width="4" stroke-linecap="round"/>';
ART.piz = '<path d="M30 30h140l8 20H22z" fill="#c8453c"/><path d="M58 30l-6 20M86 30l-3 20M114 30l3 20M142 30l6 20" stroke="#fff3e2" stroke-width="9"/><path d="M28 50h144v44H28z" fill="#fff3e2"/><path d="M128 58h28v36h-28z" fill="#8f4a36"/><circle cx="78" cy="72" r="19" fill="#d79a4a"/><circle cx="78" cy="72" r="15" fill="#ffcf57"/><g fill="#b8322a"><circle cx="72" cy="66" r="3.6"/><circle cx="85" cy="69" r="3.6"/><circle cx="77" cy="79" r="3.6"/></g><path d="M78 72L95 60" stroke="#d79a4a" stroke-width="2"/><path d="M20 94h160" stroke="#14142a" stroke-width="5" stroke-linecap="round"/><path d="M62 18q6-7 0-14M100 20q6-7 0-14M138 18q6-7 0-14" fill="none" stroke="#14142a" stroke-width="4" stroke-linecap="round" opacity=".5"/>';
ART.dun = '<path d="M30 94V44q0-36 36-36h68q36 0 36 36v50z" fill="#6a3350"/><path d="M46 94V48q0-26 26-26h56q26 0 26 26v46z" fill="#2a1730"/><path d="M100 84c-26 0-36-12-32-26 3-9 12-12 20-12l-6-14 12 8 6-10 6 10 12-8-6 14c8 0 17 3 20 12 4 14-6 26-32 26z" fill="#c9413c"/><circle cx="88" cy="58" r="5" fill="#ffd45e"/><circle cx="112" cy="58" r="5" fill="#ffd45e"/><path d="M88 55v6M112 55v6" stroke="#17172b" stroke-width="2.5"/><path d="M86 72h28l-5 7h-18z" fill="#17172b"/><path d="M90 72l3 5 3-5M104 72l3 5 3-5" fill="#fff"/><path d="M38 36v18M162 36v18" stroke="#a9744b" stroke-width="5"/><path d="M38 36q-7-8 0-18 7 10 0 18zM162 36q-7-8 0-18 7 10 0 18z" fill="#ffd45e"/>';
ART.pet = '<ellipse cx="100" cy="88" rx="88" ry="9" fill="#2a8f6b"/><g font-size="50" text-anchor="middle"><text x="48" y="78">🐈</text><text x="152" y="78">🐉</text></g><path d="M104 16L86 52h13l-7 30 24-40h-14l10-26z" fill="#ffd45e" stroke="#14142a" stroke-width="3" stroke-linejoin="round"/>';
ART.fest = '<path d="M0 0q50 26 100 12t100-8" fill="none" stroke="#14142a" stroke-width="2"/><g><path d="M18 9l16 4-10 16z" fill="#ff8f97"/><path d="M56 15l17 0-8 18z" fill="#62b3f0"/><path d="M100 12l16-3-5 19z" fill="#5fb573"/><path d="M146 6l17-1-8 18z" fill="#c98be8"/></g><path d="M70 94l22-52 30 30z" fill="#e0444f"/><path d="M78 75l16 12M86 57l25 20" stroke="#fff" stroke-width="5"/><ellipse cx="107" cy="57" rx="7" ry="21" transform="rotate(-45 107 57)" fill="#8f2b3a"/><path d="M116 44q4-18 22-20M122 54q16-12 30 2M112 36q-8-12 2-20" fill="none" stroke="#14142a" stroke-width="3" stroke-linecap="round"/><g fill="#fff"><circle cx="146" cy="36" r="4"/><circle cx="160" cy="62" r="4"/><circle cx="128" cy="32" r="3"/></g><path d="M44 50l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1zM168 76l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#14142a"/>';
ART.race = '<path d="M0 74q50-30 100-14t100-10v50H0z" fill="#575a70"/><path d="M10 84l26-8M62 74l26-3M118 76l26-3M172 70l20-5" stroke="#fff3e2" stroke-width="4"/><g><path d="M52 58l20-18h44l26 16 18 4v14H46z" fill="#e0444f"/><path d="M76 43h18v13H62zM99 43h15l20 13H99z" fill="#9fd4f2"/><path d="M46 68h114v7H46z" fill="#8f2b3a"/><circle cx="72" cy="76" r="12" fill="#17172b"/><circle cx="72" cy="76" r="5" fill="#eceafd"/><circle cx="136" cy="76" r="12" fill="#17172b"/><circle cx="136" cy="76" r="5" fill="#eceafd"/><path d="M34 46h22v5H40z" fill="#17172b"/></g><path d="M8 52h22M2 62h32M12 70h20" stroke="#14142a" stroke-width="4" stroke-linecap="round" opacity=".45"/><path d="M168 8v40" stroke="#14142a" stroke-width="4"/><path d="M168 8h26v18h-26z" fill="#fff"/><path d="M168 8h9v9h-9zM186 8h8v9h-8zM177 17h9v9h-9z" fill="#14142a"/>';
ART.dig = '<path d="M0 66h200v34H0z" fill="#1f7fc4"/><path d="M18 74q82-48 164 0z" fill="#f2dca6"/><path d="M44 66q56-36 112 0-56 8-112 0z" fill="#7cc060"/><path d="M130 62q2-24-6-40" fill="none" stroke="#8a6340" stroke-width="5"/><path d="M124 22q-22-10-34 8 20-8 34-8 0-16 20-18-10 8-20 18 18-2 28 14-14-12-28-14-2 14-16 22 4-14 16-22z" fill="#3f9a4a"/><ellipse cx="84" cy="64" rx="18" ry="6" fill="#5a4030"/><g transform="rotate(28 88 42)"><path d="M85 8h6v32h-6z" fill="#a9744b"/><path d="M78 4h20v6H78z" fill="#a9744b"/><path d="M77 40h22v16q-11 14-22 0z" fill="#c9d3e6"/></g><path d="M58 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffd45e"/><path d="M158 72h28l-5 10h-20z" fill="#a9744b"/><path d="M171 70V50l14 18z" fill="#fff"/><path d="M0 84q12-6 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#6fd6ea" stroke-width="3"/>';
ART.train = '<path d="M0 78h200" stroke="#7a5038" stroke-width="12" stroke-dasharray="7 8"/><path d="M0 74h132M0 83h132" stroke="#14142a" stroke-width="3"/><path d="M28 70V46h34v24zM70 70V52h32v18z" fill="#62b3f0"/><path d="M70 70V52h32v18z" fill="#c98be8"/><path d="M108 70V34h22v12h24q12 0 12 12v12z" fill="#e0444f"/><path d="M113 39h12v10h-12z" fill="#fff3e2"/><path d="M146 46V32h10v14z" fill="#8f2b3a"/><g fill="#14142a"><circle cx="38" cy="72" r="7"/><circle cx="54" cy="72" r="7"/><circle cx="78" cy="72" r="7"/><circle cx="95" cy="72" r="7"/><circle cx="118" cy="72" r="8"/><circle cx="152" cy="72" r="8"/></g><g fill="#fff"><circle cx="146" cy="20" r="8"/><circle cx="134" cy="12" r="10"/><circle cx="118" cy="10" r="7"/></g><path d="M33 46l10-9 16 9z" fill="#a9744b"/><path d="M178 92l10-24M168 90l24-8" stroke="#a9744b" stroke-width="6" stroke-linecap="round"/><path d="M184 62l9 3-3 9" fill="none" stroke="#14142a" stroke-width="4"/>';
ART.hide = '<path d="M0 86q100-14 200 0v14H0z" fill="#7cc060"/><path d="M14 84V48l26-20 26 20v36z" fill="#ffb38a"/><path d="M8 50l32-26 32 26z" fill="#8a4a3c"/><path d="M33 84V62h14v22z" fill="#7a5038"/><path d="M92 50q14-7 28 0v36q-14 7-28 0z" fill="#a9744b"/><path d="M91 58q15 6 30 0M91 78q15 6 30 0" fill="none" stroke="#575a70" stroke-width="4"/><circle cx="101" cy="67" r="4.5" fill="#fff"/><circle cx="112" cy="67" r="4.5" fill="#fff"/><circle cx="102" cy="67" r="2.2" fill="#14142a"/><circle cx="113" cy="67" r="2.2" fill="#14142a"/><path d="M98 88v7M114 88v7" stroke="#14142a" stroke-width="4" stroke-linecap="round"/><g fill="#4f9a4a"><circle cx="146" cy="80" r="11"/><circle cx="160" cy="76" r="13"/><circle cx="173" cy="81" r="10"/></g><circle cx="152" cy="34" r="16" fill="#fff" fill-opacity=".6" stroke="#14142a" stroke-width="6"/><path d="M164 46l16 16" stroke="#14142a" stroke-width="8" stroke-linecap="round"/>';
ART.heist = '<path d="M22 36L100 6l78 30v8H22z" fill="#fff3e2"/><path d="M34 46h12v38H34zM62 46h12v38H62zM126 46h12v38h-12zM154 46h12v38h-12z" fill="#fff3e2"/><path d="M20 84h160v10H20z" fill="#fff3e2"/><path d="M82 84V52h36v32z" fill="#33327a"/><path d="M90 62h20l5 7-15 16-15-16z" fill="#5fe0e8"/><path d="M90 62l10 23 10-23M85 69h30" stroke="#14142a" stroke-width="1.6" fill="none"/><path d="M78 56l44 22M122 52L78 76" stroke="#ff4d5e" stroke-width="2.5"/><circle cx="100" cy="27" r="7" fill="#14142a"/><path d="M14 94c0-20 6-26 14-26s14 6 14 26z" fill="#14142a"/><circle cx="28" cy="60" r="10" fill="#f0c39a"/><path d="M18 56h20v7H18z" fill="#14142a"/><circle cx="24" cy="59.500" r="1.800" fill="#fff"/><circle cx="32" cy="59.500" r="1.800" fill="#fff"/>';
ART.bomb = '<rect x="32" y="22" width="136" height="68" rx="10" fill="#33365a"/><rect x="40" y="30" width="34" height="52" rx="6" fill="#14142a"/><path d="M46 34q12 24 0 44M54 34q-9 24 4 44M64 34q-4 26 3 44" fill="none" stroke-width="4"/><path d="M46 34q12 24 0 44" fill="none" stroke="#ff5d6c" stroke-width="4"/><path d="M54 34q-9 24 4 44" fill="none" stroke="#ffd45e" stroke-width="4"/><path d="M65 34q-4 26 2 44" fill="none" stroke="#62b3f0" stroke-width="4"/><rect x="80" y="30" width="44" height="22" rx="5" fill="#14142a"/><text x="102" y="47" font-size="16" font-weight="700" text-anchor="middle" fill="#ff5d6c" font-family="monospace">0:07</text><circle cx="102" cy="69" r="13" fill="#e0444f"/><g fill="#eceafd"><rect x="130" y="30" width="14" height="14" rx="3"/><rect x="148" y="30" width="14" height="14" rx="3"/><rect x="130" y="48" width="14" height="14" rx="3"/><rect x="148" y="48" width="14" height="14" rx="3"/></g><path d="M150 22q2-16 20-14" fill="none" stroke="#14142a" stroke-width="4"/><path d="M172 0l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff"/>';
ART.tank = '<path d="M0 74q34-22 70-8t60 6 70-14v42H0z" fill="#4f9a4a"/><g><path d="M28 62h40l6 8-6 7H28l-6-7z" fill="#14142a"/><path d="M34 52h26q4 0 6 10H28q2-10 6-10z" fill="#5a4fd0"/><path d="M56 53l26-20" stroke="#14142a" stroke-width="6" stroke-linecap="round"/></g><g transform="translate(200 -4) scale(-1 1)"><path d="M28 62h40l6 8-6 7H28l-6-7z" fill="#14142a"/><path d="M34 52h26q4 0 6 10H28q2-10 6-10z" fill="#e0444f"/><path d="M54 53l14-30" stroke="#14142a" stroke-width="6" stroke-linecap="round"/></g><path d="M88 30q24-22 52 6" fill="none" stroke="#14142a" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><circle cx="92" cy="26" r="5" fill="#14142a"/><path d="M104 46l5 10 11-3-5 10 9 6-11 3 1 11-10-6-9 6 1-11-11-3 9-6-5-10 11 3z" fill="#fff"/>';
ART.tow = '<path d="M0 84q12-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0v16H0z" fill="#e0562b"/><path d="M0 90q12-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0v10H0z" fill="#ffb35c"/><g fill="#5a3a5e"><rect x="18" y="68" width="52" height="10" rx="5"/><rect x="92" y="52" width="46" height="10" rx="5"/><rect x="34" y="34" width="44" height="10" rx="5"/><rect x="112" y="16" width="52" height="10" rx="5"/></g><circle cx="114" cy="38" r="13" fill="#fff3e2"/><circle cx="109" cy="36" r="2.500" fill="#14142a"/><circle cx="119" cy="36" r="2.500" fill="#14142a"/><path d="M108 42q6 5 12 0" fill="none" stroke="#14142a" stroke-width="2.500" stroke-linecap="round"/><path d="M170 50V14M160 25l10-12 10 12" fill="none" stroke="#14142a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 14l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#fff"/>';
ART.mines = '<path d="M40 14h24v24h-24z" fill="#d6d6d6" stroke="#8a8a8a" stroke-width="1"/><path d="M64 14h24v24h-24z" fill="#d6d6d6" stroke="#8a8a8a" stroke-width="1"/><path d="M88 14h24v24h-24z" fill="#c4c4c4"/><path d="M88 14h24l-3 3h-18v18l-3 3z" fill="#fff"/><path d="M112 38v-24l-3 3v18h-18l-3 3z" fill="#7d7d7d"/><path d="M112 14h24v24h-24z" fill="#c4c4c4"/><path d="M112 14h24l-3 3h-18v18l-3 3z" fill="#fff"/><path d="M136 38v-24l-3 3v18h-18l-3 3z" fill="#7d7d7d"/><path d="M136 14h24v24h-24z" fill="#c4c4c4"/><path d="M136 14h24l-3 3h-18v18l-3 3z" fill="#fff"/><path d="M160 38v-24l-3 3v18h-18l-3 3z" fill="#7d7d7d"/><path d="M40 38h24v24h-24z" fill="#d6d6d6" stroke="#8a8a8a" stroke-width="1"/><path d="M64 38h24v24h-24z" fill="#c4c4c4"/><path d="M64 38h24l-3 3h-18v18l-3 3z" fill="#fff"/><path d="M88 62v-24l-3 3v18h-18l-3 3z" fill="#7d7d7d"/><path d="M88 38h24v24h-24z" fill="#c4c4c4"/><path d="M88 38h24l-3 3h-18v18l-3 3z" fill="#fff"/><path d="M112 62v-24l-3 3v18h-18l-3 3z" fill="#7d7d7d"/><path d="M112 38h24v24h-24z" fill="#d6d6d6" stroke="#8a8a8a" stroke-width="1"/><path d="M136 38h24v24h-24z" fill="#c4c4c4"/><path d="M136 38h24l-3 3h-18v18l-3 3z" fill="#fff"/><path d="M160 62v-24l-3 3v18h-18l-3 3z" fill="#7d7d7d"/><path d="M40 62h24v24h-24z" fill="#c4c4c4"/><path d="M40 62h24l-3 3h-18v18l-3 3z" fill="#fff"/><path d="M64 86v-24l-3 3v18h-18l-3 3z" fill="#7d7d7d"/><path d="M64 62h24v24h-24z" fill="#c4c4c4"/><path d="M64 62h24l-3 3h-18v18l-3 3z" fill="#fff"/><path d="M88 86v-24l-3 3v18h-18l-3 3z" fill="#7d7d7d"/><path d="M88 62h24v24h-24z" fill="#d6d6d6" stroke="#8a8a8a" stroke-width="1"/><path d="M112 62h24v24h-24z" fill="#d6d6d6" stroke="#8a8a8a" stroke-width="1"/><path d="M136 62h24v24h-24z" fill="#d6d6d6" stroke="#8a8a8a" stroke-width="1"/><text x="76" y="33" font-size="20" font-weight="800" text-anchor="middle" fill="#0000f0" font-family="Verdana,sans-serif">1</text><text x="52" y="57" font-size="20" font-weight="800" text-anchor="middle" fill="#007a00" font-family="Verdana,sans-serif">2</text><text x="124" y="57" font-size="20" font-weight="800" text-anchor="middle" fill="#e00000" font-family="Verdana,sans-serif">3</text><text x="100" y="81" font-size="20" font-weight="800" text-anchor="middle" fill="#0000f0" font-family="Verdana,sans-serif">1</text><text x="124" y="81" font-size="20" font-weight="800" text-anchor="middle" fill="#007a00" font-family="Verdana,sans-serif">2</text><path d="M100 18v14M95 33h11" stroke="#111" stroke-width="2.500"/><path d="M101 18v9l-9-4.500z" fill="#e00000"/><path d="M76 42v14M71 57h11" stroke="#111" stroke-width="2.500"/><path d="M77 42v9l-9-4.500z" fill="#1750d8"/><g stroke="#111" stroke-width="2"><path d="M148 64v20M138 74h20M141 67l14 14M155 67l-14 14"/></g><circle cx="148" cy="74" r="7" fill="#111"/><circle cx="145.500" cy="71.500" r="2" fill="#fff"/><path d="M118 30l0 17 4.500-4 3 7 3.500-1.500-3-7 6-.5z" fill="#fff" stroke="#111" stroke-width="1.600"/><path d="M66 70l0 17 4.500-4 3 7 3.500-1.500-3-7 6-.5z" fill="#ffd45e" stroke="#111" stroke-width="1.600"/>';
const artEl = k => svg('0 0 200 100', ART[k]);
for (const [k, g] of Object.entries(PARTY_GAMES)) $('gm2').append(h('article', { style: 'background:' + g.c }, artEl(k), h('div', null, h('h3', null, g.n), h('p.sm', null, `${g.d} (${g.who})`)), h('div.row', null, h('button', { onclick: () => newParty(k) }, 'Створити гру'), k === 'pet' && h('button', { onclick: () => PetArena.home(api) }, 'Улюбленці й ліга'))));
function newParty(k) { // tidy up games everyone has left, then open a new lobby
  for (const o of parties) if (now() - num(o.t) > 9e5 && !Object.keys(o.pl || {}).some(p => online.has(p))) for (const q of PARTY_NODES) db.raw(q + o.id).remove().catch(() => {});
  party.create(k);
}
function partyRows() {
  return parties.filter(o => PARTY_GAMES[o.g] && Object.keys(o.pl || {}).some(p => online.has(p) && P[p] && !hid(p))).map(o => { const who = Object.keys(o.pl).filter(p => online.has(p) && P[p]);
    return h('div.pl', null, avatar(who.find(p => p !== me) || who[0]), h('div.who', null, h('b', null, PARTY_GAMES[o.g].n), h('div.sm.dim', null, who.map(p => P[p].nick).join(', ') + (o.st === 'wait' ? '. Набір гравців' : '. Гра йде'))), h('button.go', { onclick: () => party.active() === o.id ? go('party') : party.join(o.id) }, o.pl[me] ? 'Повернутися' : 'Приєднатися')); });
}

function drawGames() {
  const g = bot || G, on = !!(g || gid); $('hub').hidden = on; $('play').hidden = !on;
  if (!on) { daily.today($('today')); { const [e, t, s] = story.card(); $('hsto').replaceChildren(h('span', null, e), h('span', null, h('b', null, t), h('br'), s), h('span', null, '→')); $('hsto').classList.toggle('live', story.ready() || story.fresh()); } prev.start(); const inW = [...online.values()].filter(o => o.w).length; $('wcount').textContent = inW ? `Зараз у світі гравців: ${inW}` : 'Спільний світ: гуляй, будуй, балакай';
    const l = games.filter(o => o.st === 'wait' && o.a !== me && P[o.a] && online.has(o.a) && GAMES[o.g] && (!o.priv || o.priv === me) && now() - num(o.t) < 36e5 && !hid(o.a));
    const pr = partyRows();
    return $('open').replaceChildren(...pr.length + l.length ? pr.concat(l.map(o => h('div.pl', null, avatar(o.a), h('div.who', null, nickEl(o.a), h('div.sm.dim', null, GAMES[o.g].n + (o.priv ? ', для тебе' : ''))), h('button.go', { onclick: () => joinGame(o.id) }, 'Грати')))) : [h('p.dim', null, 'Ніхто не чекає на суперника. Створи гру, і її побачать усі.')]); }
  prev.stop(); if (!g) return $('playin').replaceChildren(h('p.dim', null, 'Завантаження…'));
  const s = g.a === me ? 'a' : 'b', r = result(g), rs = g.g === 'rps' && rpsScore(g), opp = s === 'a' ? g.b : g.a, meta = GAMES[g.g];
  const side = k => { const p = g[k]; return h('div' + (!r && g.st === 'play' && g.g !== 'rps' && g.turn === k ? '.turn' : ''), null, p === 'bot' ? h('span.av', { style: 'background:#7fbcff' }, '🤖') : p ? avatar(p) : h('span.av', { style: 'background:#2f3150' }, '?'), p === 'bot' ? h('span.nk', null, 'Бот') : p ? nickEl(p) : h('span.dim', null, 'Чекаємо…')); };
  const kids = [h('h2', null, meta.n), h('div.vs', null, side('a'), h('strong', null, rs ? `${rs.a}:${rs.b}` : 'VS'), side('b'))];
  if (g.st === 'wait') kids.push(h('p', null, g.priv ? `Чекаємо на ${str(P[g.priv]?.nick, 16)}. Запрошення вже в особистому чаті.` : 'Гру видно всім у розділі «Ігри». Щойно хтось приєднається, почнемо.'));
  else if (r) kids.push(h('h2', { style: `font-size:30px;color:${r.w === 'd' ? 'var(--ink)' : r.w === s ? 'var(--mint)' : 'var(--pink)'}` }, r.w === 'd' ? 'Нічия' : r.w === s ? 'Перемога!' : 'Поразка'), r.quit && h('p.dim', null, r.w === s ? 'Суперник вийшов з гри.' : 'Ти вийшов з гри.'));
  else if (g.g !== 'rps') kids.push(h('p', null, g.turn === s ? 'Твій хід' : 'Хід суперника'));
  if (g.g === 'rps') { const mv = s === 'a' ? g.ma : g.mb, ot = s === 'a' ? g.mb : g.ma, waitO = mv.length > ot.length;
    if (rs.last) kids.push(h('div.res', null, h('span', null, HAND[s === 'a' ? rs.last[0] : rs.last[1]]), h('span', null, HAND[s === 'a' ? rs.last[1] : rs.last[0]])), h('p.dim', null, `Раунд ${rs.n}: ` + ['нічия', 'твій', 'суперника'][(beats(...(s === 'a' ? rs.last : [...rs.last].reverse())) + 3) % 3]));
    if (!r && g.st === 'play') kids.push(h('p', null, waitO ? 'Чекаємо на вибір суперника…' : 'Обери жест'), h('div.rps', null, HAND.map((e, i) => h('button', { disabled: waitO, 'aria-label': ['Камінь', 'Ножиці', 'Папір'][i], 'aria-pressed': String(waitO && mv.at(-1) === i), onclick: () => move(i) }, e)))); }
  else kids.push(h('div.brd.' + g.g, null, [...str(g.bd, 42)].map((c, i) => h('button' + (g.g === 'c4' && c !== '.' ? '.' + c : '') + (r?.cells.includes(i) ? '.win' : ''), { 'aria-label': `Клітинка ${i + 1}`, onclick: () => move(i) }, g.g === 'ttt' && c !== '.' && mark(c)))));
  if (!bot && !r && g.st === 'play' && room && !online.has(opp)) kids.push(h('p.sm.dim', null, 'Суперника зараз немає в мережі.'), now() - num(g.t) > 45000 && h('button', { onclick: () => db.doc('games/' + g.id).update({ w: s }).catch(fail) }, 'Завершити перемогою'));
  kids.push(h('div.row.wrap', { style: 'justify-content:center' }, r && (bot ? h('button.go', { onclick() { bot = { ...fresh(g.g), b: 'bot', st: 'play', id: 'bot' + rid(5) }; drawGames(); } }, 'Ще раз') : g.next ? h('button.go', { onclick: () => joinGame(g.next) }, 'Прийняти реванш') : h('button.go', { async onclick() { const old = g.id, id = await create(g.g, opp); if (id) db.doc('games/' + old).update({ next: id }).catch(() => {}); } }, 'Реванш')), h('button', { onclick: quit }, r ? 'До ігор' : g.st === 'wait' ? 'Скасувати' : 'Здатися')));
  $('playin').replaceChildren(...kids.flat().filter(Boolean));
}

// ---------- the sandbox world ----------
const actor = (pid, a, o) => ({ av: heroOf(a), color: colorOf(a), hat: wear(a, 'hat')?.e, pet: wear(a, 'pet')?.e, nick: str(a?.nick, 16), nickColor: (c => c === 'rain' ? '#ffd45e' : c)(wear(a, 'nick')?.c), ...o });
const strollers = HEROES.slice(0, 7).map((av, i) => ({ av, color: COLORS[i % 6], x: 28 + i * 1.5, y: 21 + (i * 2.3) % 6, vx: 0, vy: 0, n: 0, hat: [, '👑', , '🎩', , '🧢'][i], pet: ['🐈', , , '🐧'][i] }));
function stroll(dt) { for (const s of strollers) { if ((s.n -= dt) < 0) { s.n = 1 + Math.random() * 3; const a = Math.random() * 7, v = Math.random() < .35 ? 0 : 1.3; s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; if (Math.hypot(s.x - 32, s.y - 24) > 5) { s.vx = (32 - s.x) / 5; s.vy = (24 - s.y) / 5; } } s.mv = (s.vx || s.vy) && World.step(s, s.vx * dt, s.vy * dt); if (s.vx) s.left = s.vx < 0; } }
const drift = t => ({ x: 32 + Math.sin(t / 9000) * 3, y: 24 + Math.cos(t / 11000) * 2 });
const back = World.mount($('authcv'), { people: () => strollers, onFrame: stroll, camera: drift });
const prev = World.mount($('wprev'), { people: () => { const l = remotes(); return l.length ? l : strollers.slice(0, 4); }, onFrame: stroll, camera: t => { const d = drift(t); return { x: d.x, y: d.y + 1 }; } });
back.start();
function stick(j) { // an on-screen joystick
  const k = j.firstElementChild, v = { x: 0, y: 0, off() { id = null; } }; let id = null;
  const mv = e => { if (e.pointerId !== id) return; const r = j.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } v.x = d < .15 ? 0 : x; v.y = d < .15 ? 0 : y; k.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
  const up = e => { if (e.pointerId !== id) return; id = null; v.x = v.y = 0; k.style.transform = ''; };
  j.onpointerdown = e => { id = e.pointerId; try { j.setPointerCapture(id); } catch {} mv(e); }; j.onpointermove = mv; j.onpointerup = j.onpointercancel = up; return v;
}
const self = { x: 31.4 + Math.random() * 2.2, y: 26.4 + Math.random(), left: false, mv: false }, far = new Map(), keys = new Set(), joy = stick($('joy'));
let tool = 1, aim = null, walk = null, inWorld = false, sentAt = 0, sentP = '', builtN = 0;
const lastWords = pid => { for (let i = chat.length - 1; i >= 0 && now() - num(chat[i].t) < 9000; i--) if (chat[i].p === pid) return str(chat[i].x, 120); };
function remotes() { const l = []; for (const [pid, o] of online) { if (pid === me || !o.w || hid(pid)) continue; let f = far.get(pid); if (!f) far.set(pid, f = { x: o.w[0], y: o.w[1] }); Object.assign(f, actor(pid, P[pid]), { say: lastWords(pid), left: !!o.w[2], emo: EMO[num(o.w[3]) - 1], tx: o.w[0], ty: o.w[1] }); l.push(f); } return l; }
const wv = World.mount($('wcv'), {
  camera: () => self, target: () => aim && now() - aim.t < 500 ? aim : null,
  people: () => [...we.people(), ...remotes(), Object.assign(self, actor(me, mine), { say: lastWords(me), emo: emoAt > now() ? EMO[emoI - 1] : null })], over: (...a) => { overWorld(...a); we.over(...a); },
  onFrame(dt, t) {
    we.frame(dt, t); let x = joy.x + (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA')), y = joy.y + (keys.has('ArrowDown') || keys.has('KeyS')) - (keys.has('ArrowUp') || keys.has('KeyW'));
    if (x || y) walk = null; else if (walk) { x = walk.x - self.x; y = walk.y - self.y; if (Math.hypot(x, y) < .12) { walk = null; x = y = 0; } else { const d = Math.hypot(x, y); x /= d; y /= d; } }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } self.mv = l > .1 && World.step(self, x * 4.6 * dt, y * 4.6 * dt); if (walk && !self.mv) walk = null; if (Math.abs(x) > .1) self.left = x < 0;
    for (const f of far.values()) { const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy); if (d > 5) { f.x = f.tx; f.y = f.ty; } else { const k = Math.min(1, dt * 6); f.x += dx * k; f.y += dy * k; } f.mv = d > .05; }
    if (t - sentAt > 110) { const s = [+self.x.toFixed(2), +self.y.toFixed(2), self.left ? 1 : 0, emoAt > now() ? emoI : 0], q = s.join(); if (q !== sentP) { sentAt = t; sentP = q; room?.presence({ w: s }).catch(() => {}); } }
  } });
const winter = [11, 0, 1].includes(new Date().getMonth()) && !matchMedia('(prefers-reduced-motion:reduce)').matches, flakes = Array.from({ length: 55 }, () => [Math.random(), Math.random(), Math.random()]);
let emoI = 0, emoAt = 0;
function overWorld(g, ox, oy, T, t, w, ht) { // signs nearby and falling snow
  for (const [k, s] of Object.entries(signs)) { const [x, y] = k.split('_').map(Number); if (World.at(x, y) !== 20 || hid(s.p) || Math.hypot(x + .5 - self.x, y + 1 - self.y) > 2.6) continue;
    g.font = '600 14px Onest,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const m = str(s.x, 40), q = g.measureText(m).width + 20, cx = ox + (x + .5) * T, cy = oy + (y - .35) * T; World.rr(g, '#e9bd86', cx - q / 2, cy - 15, q, 30, 9); g.fillStyle = '#3a2210'; g.fillText(m, cx, cy + 1); }
  if (winter) { g.fillStyle = 'rgba(255,255,255,.75)'; for (const f of flakes) { g.beginPath(); g.arc((f[0] * w + Math.sin(t / 1600 + f[2] * 9) * 18 + w) % w, (f[1] * ht + t * (.02 + f[2] * .03)) % ht, 1.2 + f[2] * 2, 0, 7); g.fill(); } }
}
const inside = () => [...online].filter(([p, o]) => o.w && p !== me && !hid(p));
function mini() { World.map($('mini'), inside().map(([p, o]) => [Math.round(o.w[0]), Math.round(o.w[1]), colorOf(P[p])]).concat([[Math.round(self.x), Math.round(self.y), '#fff']])); }
setInterval(() => inWorld && mini(), 1200);
$('wpic').onclick = () => daily.snap($('wcv'));
$('wemo').onclick = () => $('emos').hidden = !$('emos').hidden;
$('emos').append(...EMO.map((e, i) => h('button', { 'aria-label': 'Емоція ' + e, onclick() { emoI = i + 1; emoAt = now() + 3500; $('emos').hidden = true; } }, e)));
const jump = (x, y) => { closeModal(); walk = null; self.x = x; self.y = y; };
$('mini').onclick = () => modal(h('h2', null, 'Куди перенестися?'), h('button', { onclick: () => jump(32.5, 26.6) }, 'У центр світу'), mine.home && h('button', { onclick: () => jump(num(mine.home[0]) || 32.5, num(mine.home[1]) || 26.6) }, '🏠 Додому'),
  h('button', { onclick() { save({ home: [+self.x.toFixed(1), +self.y.toFixed(1)] }); closeModal(); toast('Дім збережено тут'); } }, 'Зробити це місце домом'), inside().map(([p, o]) => h('button', { onclick: () => jump(o.w[0] + .8, o.w[1]) }, 'До гравця ' + P[p].nick)), h('button', { style: 'background:none', onclick: closeModal }, 'Закрити'));
function signForm(x, y) {
  const i = h('input#signx', { maxLength: 40, placeholder: 'До 40 символів', autocomplete: 'off' });
  modal(h('h2', null, 'Що написати на табличці?'), i, h('div.row', null, h('button.go', { onclick() { const t = i.value.trim(); if (!t) return i.focus(); closeModal(); place(x, y, 20); db.doc(`signs/${x}_${y}`).set({ x: t, p: me }).catch(fail); } }, 'Поставити'), h('button', { onclick: closeModal }, 'Скасувати'))); i.focus();
}
function enterWorld() { World.base(); mini(); inWorld = true; sentP = ''; drawHot(); wv.start(); $('whint').textContent = matchMedia('(pointer:fine)').matches ? 'Ходи: WASD. Клік ставить блок.' : 'Торкнись клітинки, щоб поставити блок'; clearTimeout(enterWorld.h); $('whint').hidden = false; enterWorld.h = setTimeout(() => $('whint').hidden = true, 7000); }
function leaveWorld() { inWorld = false; we.stop(); wv.stop(); keys.clear(); joy.x = joy.y = 0; walk = null; room?.presence({ w: null }).catch(() => {}); if (builtN) { built(true); } }
const icons = {};
function drawHot() { const own = Object.entries(World.BLOCKS).filter(([, b]) => !b.hide && (!b.item || mine.own?.[b.item])); $('hot').replaceChildren(...[['w', 'Йти', '👟'], ['x', 'Прибрати блок', '⛏️'], ...own.map(([id, b]) => [+id, b.n])].map(([id, n, e]) => h('button', { title: n, 'aria-label': n, 'aria-pressed': String(tool === id), onclick() { tool = id; for (const b of $('hot').children) b.setAttribute('aria-pressed', String(b.title === n)); } }, e || h('img', { alt: '', src: icons[id] ||= World.icon(id) })))); }
function built(force) { if (!force && builtN < 10) return; if (builtN) track('blk', builtN); const c = Math.floor(builtN / 10) * 3; save({ built: num(mine.built) + builtN, ...(c ? { coins: num(mine.coins) + c, xp: num(mine.xp) + c } : {}) }); builtN = 0; }
let painting = false, pk = '';
function act(e) {
  World.base();
  const c = wv.cell(e), x = Math.floor(c.x), y = Math.floor(c.y), k = x + '_' + y; if (!World.inside(x, y)) return;
  if (tool === 'w') { walk = c; return; } if (pk === k) return; pk = k;
  const ok = Math.hypot(x + .5 - self.x, y + .5 - self.y) <= World.REACH; aim = { x, y, ok, t: now() }; if (!ok) return painting === 1 && toast('Задалеко. Підійди ближче.');
  const v = tool === 'x' ? 0 : tool; if (World.at(x, y) === v) return;
  if (World.BLOCKS[v]?.solid && [self, ...far.values()].some(p => Math.abs(p.x - x - .5) < .72 && p.y > y - .02 && p.y < y + 1.2)) return;
  if (v === 20) { painting = false; return muted() || signForm(x, y); } place(x, y, v);
}
function place(x, y, v) {
  const k = x + '_' + y; if (World.at(x, y) === 20) db.doc('signs/' + k).delete().catch(() => {});
  World.cells.set(k, v); const ck = `${Math.floor(x / World.CH)}_${Math.floor(y / World.CH)}`; (dirty[ck] ||= {})[k] = v; builtN++; built(); clearTimeout(pushT); pushT = setTimeout(push, 450);
}
$('wcv').onpointerdown = e => { $('wsin').blur(); painting = 1; pk = ''; try { $('wcv').setPointerCapture(e.pointerId); } catch {} act(e); painting = 2; };
$('wcv').onpointermove = e => painting && act(e); $('wcv').onpointerup = $('wcv').onpointercancel = () => painting = false;
addEventListener('keydown', e => { if (!(inWorld || tab === 'island' || tab === 'dig' || (tab === 'party' && party.walking())) || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) || $('dlg').open) return; if (/^(Arrow|Key[WASD]$)/.test(e.code)) { keys.add(e.code); e.preventDefault(); } if (inWorld && e.code === 'Enter' && document.activeElement === document.body) $('wtalk').click(); });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
$('wout').onclick = () => go('games'); $('wtalk').onclick = () => { $('wsay').hidden = !$('wsay').hidden; if (!$('wsay').hidden) { $('whint').hidden = true; $('wsin').focus(); }; };
$('wsay').onsubmit = async e => { e.preventDefault(); const x = $('wsin').value.trim(); if (x && await sayAll(x)) { $('wsin').value = ''; } $('wsin').blur(); };
// every chunk of the world is one document; only changed cells are merged into it, so builders don't overwrite each other
let dirty = {}, flying = {}, chunks = {}, pushT;
async function push() {
  for (const ck of Object.keys(dirty)) { if (flying[ck]) continue; const c = flying[ck] = dirty[ck], d = db.doc('world/' + ck); delete dirty[ck];
    (async () => { try { await d.update({ c }); } catch (e) { dirty[ck] = { ...c, ...dirty[ck] }; if (e?.code !== 'timeout') { delete dirty[ck]; fail(e); } }
      delete flying[ck]; rebuild(); if (Object.keys(dirty).length) { clearTimeout(pushT); pushT = setTimeout(push, 700); } })(); }
}
function rebuild() { World.cells.clear(); for (const src of [chunks, flying, dirty]) for (const ck in src) for (const [k, v] of Object.entries(src[ck])) World.cells.set(k, num(v)); }

// ---------- shorts ----------
let feedKey = '';
function drawShorts() {
  const l = shorts.filter(s => !hid(s.p)), key = l.map(s => s.id).join(), f = $('feed'), likes = s => Object.values(s.l || {}).filter(v => v === 1).length;
  if (key === feedKey && f.children.length) { for (const s of l) { const b = f.querySelector(`[data-l="${CSS.escape(s.id)}"]`); if (b) b.replaceChildren(h('i', null, s.l?.[me] === 1 ? '❤️' : '🤍'), String(likes(s))); } return; }
  feedKey = key; const top = f.scrollTop;
  f.replaceChildren(...l.length ? l.map(s => { const [bg, fg] = BG[s.bg] || BG[0], fx = FX[s.fx] ? s.fx : 0;
    return h('article.sh', { style: `background:${bg};color:${fg}` }, SEMO.includes(s.e) && Array.from({ length: 9 }, (_, i) => h('u', { 'aria-hidden': 'true', style: `left:${(i * 37 + 5) % 92}%;top:${fx ? (i * 29 + 6) % 84 : 0}%;font-size:${34 + i * 7 % 40}px;animation:f${fx} ${fx ? 1.6 + i % 4 * .5 : 5 + i % 4}s ${-i * 1.3}s ${fx ? 'ease-in-out' : 'linear'} infinite` }, s.e)), s.pic && daily.picEl(str(s.pic, 40)), h('p.raw', null, cleanWords(str(s.x, 140))),
      h('div.by', null, avatar(s.p), h('div', null, h('b', null, str(P[s.p]?.nick || s.n, 16)), h('div.sm', null, new Date(num(s.t)).toLocaleDateString('uk', { day: 'numeric', month: 'long' })))),
      h('div.act', null, (owner || s.p === me) && h('button', { 'aria-label': 'Видалити шортс', onclick: () => db.doc('shorts/' + s.id).delete().catch(fail) }, h('i', null, '🗑️'), ' '), h('button', { 'data-l': s.id, 'aria-label': 'Подобається', onclick: () => { const c = shorts.find(q => q.id === s.id); db.doc('shorts/' + s.id).update({ l: { [me]: c?.l?.[me] === 1 ? 0 : 1 } }).catch(fail); if (c?.l?.[me] !== 1) track('like'); } }, h('i', null, s.l?.[me] === 1 ? '❤️' : '🤍'), String(likes(s))))); })
    : [h('div.empty', { style: 'padding-top:22vh' }, h('i', null, '🎬'), 'Шортсів ще немає. Зніми перший: текст, емодзі та анімація.')]);
  f.scrollTop = top;
}
$('newsh').onclick = () => {
  if (muted()) return;
  const s = { bg: 0, e: SEMO[0], fx: 0 }, ta = h('textarea#shtext', { maxLength: 140, rows: 3, placeholder: 'Твій текст, до 140 символів' }), pv = h('div', { style: 'border-radius:18px;height:96px;display:grid;place-items:center;font-size:44px' }), show = () => { pv.style.background = BG[s.bg][0]; pv.textContent = s.e; };
  const picks = (arr, k, lab, f) => { const w = h('div.pick', null, arr.map((v, i) => { const val = k === 'e' ? v : i, b = h('button', { type: 'button', 'aria-pressed': String(s[k] === val), 'aria-label': lab(v, i), onclick() { s[k] = val; for (const c of w.children) c.setAttribute('aria-pressed', String(c === b)); show(); } }); f(b, v); return b; })); return w; };
  show(); modal(h('h2', null, 'Новий шортс'), pv, ta, picks(SEMO, 'e', v => v, (b, v) => b.textContent = v), picks(BG, 'bg', (v, i) => 'Фон ' + (i + 1), (b, v) => b.style.background = v[0]), picks(FX, 'fx', v => v, (b, v) => { b.textContent = v; b.style.cssText = 'width:auto;font-size:15px;padding:0 14px'; }),
    h('div.row', null, h('button.go', { async onclick() { const x = ta.value.trim(); if (!x) return ta.focus(); this.disabled = true; try { await db.collection('shorts').add({ p: me, n: mine.nick, x, ...s, t: now(), l: {} }); if (shorts.length >= 40) d_del('shorts/' + shorts.at(-1).id); closeModal(); $('feed').scrollTop = 0; } catch (e) { this.disabled = false; fail(e); } } }, 'Опублікувати'), h('button', { onclick: closeModal }, 'Скасувати')));
};

// ---------- shop and profile ----------
const picOf = i => i.k === 'th' ? h('span', { style: `display:flex;width:92px;height:54px;border-radius:12px;overflow:hidden;border:2px solid ${i.v[3]}` }, [0, 1, 4, 5].map(j => h('span', { style: `flex:1;background:${i.v[j]}` }))) : i.k === 'fr' ? h('span.av', { style: `background:${colorOf(mine)};box-shadow:0 0 0 2px var(--panel),0 0 0 5px ${i.c}` }, heroOf(mine)) : i.k === 'bub' ? h('span.bub', { style: `background:${i.c};font-size:15px` }, 'Привіт!') : i.k === 'block' ? h('img', { alt: '', src: icons[i.b] ||= World.icon(i.b) }) : i.e ? i.e : i.k === 'title' ? h('span.tt', { style: 'font-size:15px' }, i.n) : h('span.nk' + (i.c === 'rain' ? '.rain' : ''), { style: `font-size:22px;${i.c === 'rain' ? '' : 'color:' + i.c}` }, str(mine.nick, 16));
function item(i) {
  const has = mine.own?.[i.id], on = mine[slot(i.k)] === i.id;
  return h('div.it' + (has ? '.has' : ''), null, h('div.pic', null, picOf(i)), i.k !== 'title' ? h('b', null, i.n) : h('span.sm.dim', null, 'Звання'),
    i.s && h('span.sm.dim', null, i.s),
    has ? i.k === 'block' ? h('button', { onclick() { tool = i.b; go('world'); } }, 'Будувати') : h('button' + (on ? '' : '.go'), { disabled: on && i.k === 'title', onclick() { save({ [slot(i.k)]: on ? '' : i.id }); redraw(tab); } }, on ? i.k === 'title' ? 'Обрано' : 'Зняти' : 'Одягнути')
      : h('button', { onclick() { if (num(mine.coins) < i.p) return toast(`Бракує ${i.p - num(mine.coins)} 🪙. Зіграй кілька ігор!`); save({ coins: num(mine.coins) - i.p, own: { [i.id]: 1 }, ...(i.k !== 'block' ? { [slot(i.k)]: i.id } : {}) }); toast(`Куплено: ${i.n}`); redraw(tab); } }, i.p + ' 🪙'));
}
function drawShop() { $('shop').replaceChildren(h('div', null, h('h2', null, 'Магазин'), h('p.dim', null, 'Монети дають за ігри, будівництво і щоденний подарунок.')), ...Object.entries(KINDS).map(([k, n]) => h('div', null, h('h3', { style: 'margin-bottom:10px' }, n), h('div.shop', null, SHOP.filter(i => i.k === k && i.p && !i.d).map(item))))); }
function drawMe() {
  if (document.activeElement?.id === 'bio') return;
  const lv = level(mine), a = 25 * (lv - 1) ** 2, b = 25 * lv ** 2, gift = mine.gift !== today();
  $('me').replaceChildren(h('div.hero', null, avatar(me, '.big'), h('div', { style: 'flex:1 1 200px;display:grid;gap:8px;justify-items:start' }, h('h2', { style: 'font-size:28px' }, nickEl(me)), titleEl(me), h('div', { style: 'width:100%' }, h('div.sm', null, `Рівень ${lv}, ще ${b - num(mine.xp)} досвіду до наступного`), h('div.bar', null, h('i', { style: `width:${(num(mine.xp) - a) / (b - a) * 100}%` }))))),
    h('button' + (gift ? '.go' : ''), { disabled: !gift, onclick() { save({ gift: today() }); earn(50, 5, 'Щоденний подарунок!'); drawMe(); } }, gift ? 'Забрати щоденний подарунок: 50 🪙' : 'Подарунок уже забрано. Приходь завтра.'),
    h('div.row.wrap', null, h('button', { onclick: () => life.setMood() }, life.mood(me) ? h('span', null, 'Настрій: ', life.moodEl(me, 1)) : '🙂 Настрій дня'), h('button', { onclick: () => life.settings() }, '⚙️ Налаштування'), owner && h('button', { onclick: () => life.reports() }, '🚩 Скарги')),
    h('div', { hidden: !!mine.rc || level(mine) < 2 }, h('div.pl', null, h('div.who', null, h('b', null, '🗝️ Код відновлення'), h('div.sm.dim', null, 'Без нього забутий пароль не повернути.')), h('button.go', { onclick: () => life.recovery() }, 'Створити'))),
    h('div.stat', null, [['Ігор', mine.plays], ['Перемог', mine.wins], ['Блоків', num(mine.built) + builtN], ['Друзів', friends().length]].map(([n, v]) => h('div', null, h('b', null, num(v)), h('span.sm.dim', null, n)))),
    social.seasonEl(), h('div.row.wrap', null, h('button', { onclick: () => island.home() }, '🏝️ Мій острів'), h('button', { onclick: () => PetArena.home(api) }, `🐾 Улюбленці (🍪 ${num(mine.food)})`), h('button', { onclick: () => daily.album() }, `📒 Альбом (${daily.count()}/24)`)),
    tour.shelf(mine) && h('div.pl', null, h('b', null, 'Кубки турнірів'), h('span', { style: 'font-size:20px' }, tour.shelf(mine))), installEl(), daily.chList(), questsEl(), achEl(),
    h('label', null, h('span.dim', null, 'Про себе'), h('input#bio', { maxLength: 120, value: str(mine.bio, 120), placeholder: 'Кілька слів для інших гравців', onchange(e) { save({ bio: e.target.value.trim() }); toast('Збережено'); } })),
    h('div', null, h('h3', { style: 'margin-bottom:8px' }, 'Герой'), h('div.pick', null, HEROES.map(e => h('button', { 'aria-pressed': String(mine.av === e), 'aria-label': 'Герой ' + e, onclick() { save({ av: e }); drawMe(); } }, e)))),
    h('div', null, h('h3', { style: 'margin-bottom:8px' }, 'Колір'), h('div.pick', null, COLORS.map((c, i) => h('button', { 'aria-pressed': String(mine.col === c), 'aria-label': 'Колір ' + (i + 1), style: 'background:' + c + (mine.col === c ? ';box-shadow:inset 0 0 0 4px #fff' : ''), onclick() { save({ col: c }); drawMe(); } })))),
    h('div', null, h('h3', { style: 'margin-bottom:10px' }, 'Мої речі'), h('div.shop', null, SHOP.filter(i => mine.own?.[i.id]).map(item))),
    h('div.row.wrap', null, h('button', { onclick: logout }, 'Вийти з акаунта'), owner && h('button', { onclick: guard }, '🔐 Захист бази'), owner && h('button.no', { onclick() { modal(h('h2', null, 'Очистити світ?'), h('p', null, 'Усе, що збудували гравці, зникне назавжди.'), h('div.row', null, h('button.no', { onclick: async () => { closeModal(); for (const ck of Object.keys(chunks)) await d_del('world/' + ck); toast('Світ очищено'); } }, 'Очистити'), h('button', { onclick: closeModal }, 'Скасувати'))); } }, 'Очистити пісочницю')));
}
// "Add to the Home Screen": the browser offers it on Android and PC, on iPhone it is done by hand
let installEv = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; if (me) redraw('me'); });
function installEl() { if (matchMedia('(display-mode:standalone)').matches || navigator.standalone) return false; return h('button', { async onclick() { if (installEv) { installEv.prompt(); installEv = null; return; } modal(h('h2', null, 'Nexus на головному екрані'), h('p', null, /iPhone|iPad/.test(navigator.userAgent) ? 'У Safari натисни «Поділитися» ⬆️ внизу екрана, а потім «На початковий екран».' : 'У меню браузера ⋮ обери «Додати на головний екран» або «Установити застосунок».'), h('button', { onclick: closeModal }, 'Зрозуміло')); } }, '📲 Додати гру на екран телефона'); }
// The owner turns the protection on by pasting the rules into Firebase; here are the text, the address and a check
async function guard() {
  let text = ''; const st = h('p.say', null, 'Перевіряю…'), check = async () => { st.textContent = 'Перевіряю…'; try { await db.raw('sec/' + me + '/k').once('value'); st.textContent = '🔓 Захист ще не ввімкнено.'; } catch (e) { st.textContent = denied(e) ? '🔐 Захист працює!' : 'Не вдалося перевірити. Спробуй ще раз.'; } };
  modal(h('h2', null, 'Захист бази'), st, h('ol', { style: 'margin:0;padding-left:22px;display:grid;gap:8px' }, h('li', null, 'Натисни «Скопіювати правила».'), h('li', null, 'Відкрий Firebase (той самий Google-акаунт, де створено базу).'), h('li', null, 'Видали весь старий текст у полі правил, встав новий і натисни Publish.'), h('li', null, 'Повернися сюди й натисни «Перевірити».')),
    h('button.go', { async onclick(e) { const b = e.currentTarget; try { await navigator.clipboard.writeText(text); b.textContent = 'Скопійовано ✅'; } catch { modal(h('p', null, 'Скопіюй увесь цей текст:'), h('textarea#rulestx', { rows: 12, readOnly: true, value: text, onfocus() { this.select(); } }), h('button', { onclick: guard }, 'Назад')); } } }, 'Скопіювати правила'),
    h('button', { onclick: () => open('https://console.firebase.google.com/project/tester-snizhky/database/tester-snizhky-default-rtdb/rules', '_blank', 'noopener') }, 'Відкрити Firebase'), h('button', { onclick: check }, 'Перевірити'), h('button', { style: 'background:none', onclick: closeModal }, 'Закрити'));
  check(); try { text = await (await fetch('rules.json?v=8')).text(); JSON.parse(text); } catch { toast('Не вдалося завантажити правила. Перевір інтернет.'); }
}
function logout() { talk.reset(); dmSig = null; if (tab === 'island') island.leave(); island.reset(); social.stop(); daily.stop(); party.leave(); setQuote(null); if (tab === 'world') leaveWorld(); unsub.forEach(f => f()); unsub = []; gOff?.(); store.set('sess', null); room?.presence({ pid: null, w: null }).catch(() => {}); prev.stop(); setTimeout(() => !me && db.unsession(), 600); tour.stop(); dig.reset(); me = null; mine = {}; gid = G = bot = peer = known = null; for (const k in shared) delete shared[k]; aiLog = []; $('app').hidden = true; $('auth').hidden = false; owner = false; back.start(); setMode('log'); }

// ---------- Nex, the built-in helper (answers from rules, no outside service) ----------
let aiLog = []; const pickOne = a => a[Math.floor(Math.random() * a.length)];
const ASK = ['Як швидко заробити монети?', 'Що збудувати у пісочниці?', 'Розкажи жарт', 'Дай ідею для шортса', 'Як додати друга?', '25 * 4 + 10'];
const JOKES = ['Чому дракон не ходить у магазин Nexus? Бо сам коштує 800 монет.', 'Гравець збудував будинок без дверей. Зате ніхто не забуде їх зачинити!', 'Пінгвін прийшов у пісочницю і питає: «А де тут лід?» Йому поставили скло. Ковзає досі.', 'Бот програв у хрестики-нулики й каже: «Це був не я, це мій процесор».', 'Кіт зайшов у чат і написав: «ввввввввв». Усі відповіли: «Згодні».'];
const BUILD = ['замок із каменю, а навколо рів із води й скляний міст', 'лабіринт із дерев: хай друзі шукають вихід', 'будиночок із дощок зі скляним дахом і ліхтарями біля входу', 'своє ім’я величезними літерами з цегли', 'сад: квіти, доріжки, паркан і ставок посередині', 'арену для зустрічей з ліхтарями по колу'];
const SHORT = ['«Вгадай, що я збудував у пісочниці», фон синій, емодзі 👑', '«Поставте ❤️, якщо теж робите уроки в останню мить»', '«Топ-1 суперник у чотири в ряд: я» і анімація з ⭐', '«Скільки сьогодні ви виграли ігор? Пишіть у чат!» і 🔥'];
function calc(t) { let i = 0; t = t.replace(/\s/g, '').replace(/[×хx]/gi, '*').replace(/[:÷]/g, '/').replace(/,/g, '.'); // numbers, + - * / and brackets
  const atom = () => { if (t[i] === '-') { i++; return -atom(); } if (t[i] === '(') { i++; const v = sum(); if (t[i++] !== ')') throw 0; return v; } const m = /^\d+(\.\d+)?/.exec(t.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0]; };
  const mul = () => { let v = atom(); while (t[i] === '*' || t[i] === '/') v = t[i++] === '*' ? v * atom() : v / atom(); return v; };
  const sum = () => { let v = mul(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul(); return v; };
  const v = sum(); if (i < t.length || !Number.isFinite(v)) throw 0; return +v.toFixed(6); }
const TALK = [
  [/потяг|поїзд|поезд|рейк|рельс/, () => 'У «Поїзді без гальм» стій біля дерева чи каменя, рухаючись на них: герой рубає сам. Неси дерево й каміння у вагон 📦, вагон 🛤️ робить рейки. Клади їх перед поїздом. Двигун гріється, тож носи воду 💧. На станції обирай покращення.'],
  [/хованк|прятк|бочк/, () => 'У «Хованках» обери предмет, стань поруч зі схожими й натисни «Завмерти». Іноді предмети чхають 🤧, і шукач це бачить. Шукачу порада: шукай те, чого забагато або що стоїть криво.'],
  [/музе|пограб|ограб|сейф|хакер/, () => 'У музеї хакер вимикає лазери й камери, акробатка лазить вентиляцією, силач ламає двері й несе статую. Ботам кажи, що робити, кнопкою поруч із предметом. Не потрапляй у світло ліхтаря!'],
  [/сапер|сапёр|мін[аиу]|мин[аыу]|прапор/, () => '«Сапер на двох»: цифра показує, скільки мін навколо клітинки. Дотик відкриває, довгий дотик (або права кнопка миші) ставить прапорець. Якщо біля цифри вже стоять усі прапорці, торкнися її (мишею двічі клікни): відкриються решта. Черги немає, друг відкриває одночасно з тобою.'],
  [/бомб/, () => 'У «Сапер: бомба» один бачить бомбу, інший інструкцію. Описуй уголос або в чаті гри: кольори, символи, написи. Сам? Тоді інструкцію читає Некс і ставить тобі запитання.'],
  [/танк|дуел/, () => 'У «Танковій дуелі» дивись на вітер угорі, виставляй кут і силу. Після пострілу змінюй силу потроху: так швидше пристріляєшся. Лопата робить яму, а дрон летить прямо.'],
  [/вежа|башня|лава/, () => 'У «Вежі» герой стрибає сам, ти лише керуєш ліворуч і праворуч. Вийдеш за край екрана, з’явишся з іншого боку. Не баріться: лава прискорюється.'],
  [/газет/, () => 'Газета Nexus виходить щотижня: кнопка 🗞️ угорі чату. Там рекорди, знахідки, гороскоп і ваші оголошення. За читання дають 10 🪙.'],
  [/налаштув|настройк|мов[аиу]|язык|шрифт/, () => 'Профіль → ⚙️ Налаштування: мова, розмір тексту, звук, тихі години, легка графіка і код відновлення.'],
  [/голосов/, () => 'Натисни 🎤 біля поля повідомлення і говори, до 25 секунд.'], [/скарг|поскарж|жалоб/, () => 'Натисни «•••» біля повідомлення або відкрий профіль гравця й обери «Поскаржитися». Скаргу побачить лише адміністратор.'],
  [/піц|пиц|кухар|повар|курєр|кур.єр|курьер|касир|кассир/, () => 'Піцерія 3D: оберіть ролі, рештою керують боти. Тісто: борошно, вода, дріжджі й сіль, далі тричі розкачати. Піч показує готовність димом: білий означає рано, золотий саме час, темний згоріло. Усі рецепти є в книзі перед початком зміни.'],
  [/підзем|подзем|дракон/, () => 'У підземеллі 8 кімнат: бос чекає в 4-й і 8-й. Ухиляйся від червоних куль, після кожної кімнати обирай підсилення. Удвох легше, а Цілителька піднімає полеглих.'],
  [/острів|остров|ферм|рибал|рыбал|грядк/, () => 'На острові зроби грядку 🟫, посади насіння і повертайся по врожай: він росте, навіть коли тебе немає. З вудкою 🎣 натисни на воду, а коли з’явиться «!», тисни ще раз.'],
  [/арен|бій|бой|корм|ліг|лиг/, () => 'Вогонь сильніший за природу, природа за воду, вода за вогонь. Годуй улюбленця кормом 🍪: він підростає, і вміння б’ють сильніше.'],
  [/dig|діг|диг|копа|лопат|скарб|клад/, () => 'У Dig ходи островами й копай: тисни «Копай!» у зеленій зоні. Де блищить ✨, там кращі знахідки. Продавай речі торговцю, купуй лопати в ⚒️, а нові острови відкриє кращий човен. Уночі трапляються особливі речі.'], [/гонк|гонок|машин|дрифт/, () => 'У гонках машина їде сама. У повороті тримай «Дрифт», і після нього буде ривок. Збирай ❓: там прискорення, щит, масло або блискавка.'], [/турнір|турнир|кубок/, () => 'Щодня три різні турніри. Результат рахується сам, щойно ти граєш у потрібну гру. Призи приходять наступного дня.'], [/сюжет|ракет|розділ|макс/, () => 'Сюжет «Ракета Макса» чекає в розділі «Ігри»: 8 розділів із завданнями, вибором і нагородами.'],
  [/загад/, () => 'Загадка дня чекає вгорі розділу «Ігри». Щодня нова, а за дні поспіль приз більший.'], [/подія|подии|события|событ|метеор|торгов|велет/, () => { const w = Events.world(now()), p = Events.pizza(now()), m = x => Math.ceil(x / 6e4); return `Пісочниця: ${w.on ? w.n + ' просто зараз!' : `${w.nx[2]} за ${m(w.next - now())} хв`}\nПіцерія: ${p.on ? p.n + ' просто зараз!' : `${p.nx[2]} за ${m(p.next - now())} хв`}`; }], [/альбом|налі|накле|колек|коллек/, () => 'Наліпки дають піцерія, підземелля, острів, події, загадки й вечірки. Повтори можна дарувати друзям або міняти: 4 повтори на будь-яку нову.'], [/виклик|вызов/, () => 'Після гри натисни «Кинути виклик другові» або відкрий профіль друга. Хто поб’є рекорд за 7 днів, отримає 30 🪙.'], [/фото/, () => 'Кнопка 📷 є в пісочниці, на острові, у підземеллі й піцерії. Фото можна надіслати в чат або шортси.'],
  [/сезон/, () => `Зараз сезон «${social.season()[0]}». Очки дають усі ігри, а нагороди забирай у профілі.`], [/команд/, () => 'Команди є в розділі «Друзі». Разом виконуйте ціль тижня і отримуйте 80 🪙.'],
  [/крокод|малю|рису/, () => '«Крокодил»: один малює слово, решта пише відповіді. Хто вгадав швидше, має до 20 очок, а художник 8 за кожного, хто вгадав. Відповідати можна й російською.'],
  [/оборон|кристал|монстр|вежі/, () => 'В «Обороні кристала» вдень став вежі поруч із кристалом (45 ⚙️), а шипи на доріжках (15 ⚙️). Уночі стій між монстрами й кристалом: герой стріляє сам. Кнопка 💥 б’є всіх навколо.'],
  [/завдан|задани|досягн|достиж/, () => 'Щодня в профілі чекають три нові завдання з призами. Там само й досягнення.'],
  [/монет|зароб|грош|деньг|багат|богат/, () => `У тебе ${num(mine.coins)} 🪙. Найшвидше так:\n• щоденний подарунок у профілі: 50\n• перемога над гравцем: 30, нічия: 12, поразка: 6\n• перемога над ботом: 5\n• кожні 10 блоків у пісочниці: 3`],
  [/шортс|відео|видео/, () => 'Ідея: ' + pickOne(SHORT) + '\nНатисни «+ Шортс» у розділі «Шортси».'],
  [/жарт|шутк|анекдот|смішн|смешн/, () => pickOne(JOKES)],
  [/збуду|постро|будува|строит|пісочн|песочн|блок|світ|мир/, () => 'Спробуй ' + pickOne(BUILD) + '.\nОбери блок унизу екрана й торкнися клітинки поруч із собою. ⛏️ прибирає блоки.'],
  [/друг|друз|друж/, () => 'Відкрий «Друзі», знайди гравця за ніком і натисни «Додати». Коли він прийме запит, з’явиться приватний чат і можна кликати його в ігри.'],
  [/магаз|купит|купу|шапк|звання|звани|пет|улюбл/, () => { const l = SHOP.filter(i => i.p && !mine.own?.[i.id]), c = l.filter(i => i.p <= num(mine.coins)); return !l.length ? 'Ти вже скупив увесь магазин!' : c.length ? `Зараз тобі вистачає на: ${c.map(i => `${i.n} (${i.p})`).join(', ')}.` : `Поки що замало монет. Найдешевше: ${l.reduce((a, b) => a.p < b.p ? a : b).n}.`; }],
  [/рівен|уровен|досвід|опыт/, () => `Зараз у тебе рівень ${level(mine)}. Досвід дають ігри з гравцями (10–25), боти (3) і будівництво.`],
  [/парол/, () => 'Створи код відновлення: Профіль → ⚙️ Налаштування. Якщо забудеш пароль, увійдеш із цим кодом. Ні пароль, ні код нікому не кажи, навіть якщо просять у чаті.'],
  [/заблок|ображ|обиж|погроз|угрож|спам/, () => 'Натисни на аватар гравця й обери «Заблокувати»: його повідомлення зникнуть. Якщо тебе ображають, розкажи дорослому, якому довіряєш.'],
  [/гра|игр|хрест|ряд|камін|камен|ножиц/, () => 'У розділі «Ігри» натисни «Створити», і гру побачать усі, або «З ботом», щоб потренуватися. У хрестиках почни з центру, а в чотирьох у ряд тримай середній стовпчик.'],
  [/прив|добр|здрав|хай|hello|hi\b/, () => `Привіт, ${mine.nick}! Чим допомогти?`], [/дяку|спасиб/, () => 'Будь ласка! Гарної гри 🙂'], [/хто ти|кто ты|ии|ші|бот/, () => 'Я Некс, вбудований бот-помічник. Знаю все про гру, вмію рахувати, жартувати й давати ідеї.'],
];
function nex(q) {
  const m = q.match(/[-(\d][-+*\/×хx:÷().,\d\s]*[\d)]/i)?.[0]; // the sum inside the question, if there is one
  if (m && /\d\s*[-+*\/×хx:÷]/i.test(m)) try { return `${m.trim()} = ${calc(m)}`; } catch { if (/[/:÷]\s*0/.test(m)) return 'На нуль ділити не можна 🙂'; }
  const t = q.toLowerCase(); return (TALK.find(([r]) => r.test(t))?.[1] || (() => 'Цього я не знаю. Можу розповісти про монети, магазин, друзів, ігри та пісочницю, порахувати приклад, пожартувати чи дати ідею.'))();
}
function drawAI() {
  const box = $('ailog'), bot = () => h('span.av', { style: 'background:#7fbcff' }, '🤖');
  box.firstElementChild.replaceChildren(h('div.msg', null, bot(), h('div.bub', null, `Привіт, ${mine.nick}! Я Некс, бот-помічник гри. Розкажу, як тут усе працює, порахую приклад, підкину ідею або пожартую.`)), ...aiLog.map(m => h('div.msg' + (m.me ? '.me' : ''), null, !m.me && bot(), h('div.bub', null, m.x))), h('div.row.wrap', null, ASK.map(q => h('button', { onclick: () => ask(q) }, q)))); box.scrollTop = box.scrollHeight;
}
function ask(q) { aiLog = [...aiLog, { me: 1, x: q }, { x: nex(q) }].slice(-40); drawAI(); }
$('aiform').onsubmit = e => { e.preventDefault(); const q = $('aiin').value.trim(); if (q) { $('aiin').value = ''; ask(q); } };

// ---------- live data ----------
const presence = () => me && room?.presence({ pid: me, a: tab === 'party' ? 'g' + (parties.find(o => o.id === party.active())?.g || '') : WHERE[tab] ? tab : '' }).catch(() => {});
function peersIn(list) {
  const o = new Map(); for (const p of list) { const id = p.presence?.pid; if (typeof id !== 'string' || !P[id] || banned.has(id)) continue; const w = p.presence.w, ok = Array.isArray(w) && w.slice(0, 2).every(Number.isFinite); if (!o.get(id)?.w) o.set(id, { w: ok ? w : null, a: str(p.presence.a, 12) || o.get(id)?.a || '', y: str(p.presence.y, 30) || o.get(id)?.y || '' }); else if (p.presence.y) o.get(id).y = str(p.presence.y, 30); }
  if (me) o.set(me, o.get(me) || { w: null });
  const changed = o.size !== online.size || [...o].some(([k, v]) => !online.has(k) || !!online.get(k).w !== !!v.w || online.get(k).a !== v.a); online = o; for (const k of far.keys()) if (!o.get(k)?.w) far.delete(k);
  if (changed) { redraw('friends', 'games', 'chat'); if (party.active()) party.update(); }
}
function startApp() {
  $('auth').hidden = true; $('app').hidden = false; back.stop(); let asked = null, wasFr = null;
  const err = e => { console.warn(e); toast('Зв’язок із базою втрачено. Відкрий гру ще раз.'); }, rows = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
  P = { [me]: mine }; online = new Map([[me, { w: null }]]);
  unsub = [
    db.collection('players').onSnapshot(s => { const n = {}; for (const d of s.docs) if (d.data()?.nick) n[d.id] = d.data();
      if (n[me]) { mine = merge(merge(merge({}, n[me]), inflight), pend); mine.nick = realNick; } n[me] = mine; P = n; if (room) peersIn(room.peers());
      const as = Object.keys(P).filter(p => p !== me && rel(p) === 'ask'), fr = friends(); if (asked) { for (const p of as) if (!asked.includes(p)) toast(`${P[p].nick} хоче дружити`, 'Прийняти', () => befriend(p)); for (const p of fr) if (!wasFr.includes(p) && P[p].add?.[me] === 1 && !as.includes(p)) toast(`${P[p].nick} тепер твій друг`); }
      if (!s.metadata.fromCache) { asked = as; wasFr = fr; } redraw('chat', 'friends', 'games', 'shorts', 'me', 'shop'); }, err),
    db.collection('chat').orderBy('t', 'desc').limit(100).onSnapshot(s => { chat = rows(s).reverse(); talk.heard(chat); seen(); redraw('chat'); }, err),
    db.collection('dm').where('to', '==', me).onSnapshot(s => { dmIn = {}; for (const k in talk.X) delete talk.X[k]; for (const d of rows(s)) if (d.id === `${d.from}_${me}`) { talk.X[d.from] = { ty: d.ty, rd: d.rd, pin: d.pin }; if (Array.isArray(d.m)) dmIn[d.from] = d.m; } const g = Object.entries(dmIn).map(([k, m]) => k + m.map(x => str(x.c, 8)).join('')).join() + Object.entries(talk.X).map(([k, x]) => k + num(x.pin?.s)).join(); if (g === dmSig) return talk.status(); dmSig = g; dmArrived(); }, err),
    db.collection('dm').where('from', '==', me).onSnapshot(s => { dmOut = {}; for (const d of rows(s)) { const p = d.id.split('_')[1]; if (Array.isArray(d.m)) dmOut[p] = d.m; if (d.pin) talk.Y[p] = { ...talk.Y[p], pin: d.pin }; if (rel(p) === 'friend') life.streak(p, dmIn[p], dmOut[p]); } redraw('chat'); }, err),
    db.collection('games').orderBy('t', 'desc').limit(40).onSnapshot(s => { games = rows(s).map(norm); redraw('games'); }, err),
    db.collection('shorts').orderBy('t', 'desc').limit(40).onSnapshot(s => { shorts = rows(s); redraw('shorts'); }, err),
    db.collection('world').onSnapshot(s => { chunks = {}; for (const d of rows(s)) if (d.c && typeof d.c === 'object') chunks[d.id] = d.c; rebuild(); }, err),
    db.collection('party').limit(30).onSnapshot(s => { parties = rows(s); redraw('games'); }, err),
    db.collection('signs').onSnapshot(s => { signs = Object.fromEntries(rows(s).map(d => [d.id, d])); }, err),
    db.collection('bans').onSnapshot(s => { banned = new Set(s.docs.map(d => d.id)); feedKey = ''; redraw('chat', 'friends', 'games', 'shorts'); }, err),
    (() => { const r = db.raw('teams'), f = s => social.set(s.val()); r.on('value', f, () => {}); return () => r.off('value', f); })(),
    db.onAdmin(p => { adminId = p; owner = p === me; feedKey = ''; redraw('chat', 'shorts', 'me'); }),
  ];
  header(); go(TABS.some(x => x[0] === tab) ? tab : 'chat'); if (location.hash === '#zahyst') guard(); if (mine.gift !== today()) location.hash !== '#zahyst' && toast('На тебе чекає щоденний подарунок', 'Профіль', () => go('me'));
}
setInterval(() => { if (tab === 'games' && (G || !gid) && !bot) redraw('games'); }, 20000);

$('share').onclick = async () => { const url = location.origin + location.pathname, text = 'Заходь у Nexus Chat: чат, ігри та спільний світ';
  if (navigator.share) try { return await navigator.share({ title: 'Nexus Chat', text, url }); } catch (e) { if (e?.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('Посилання скопійовано. Надішли його друзям!'); } catch { modal(h('h2', null, 'Посилання на гру'), h('input#link', { value: url, readOnly: true, onfocus() { this.select(); } }), h('button', { onclick: closeModal }, 'Закрити')); } };
// ---------- sounds, daily quests and achievements ----------
const soundOn = () => store.get('snd', true) !== false; let ac;
const TUNE = { ok: [[660, 0, .09], [880, .09, .14]], bad: [[220, 0, .14], [165, .12, .2]], go: [[520, 0, .08], [520, .12, .08], [780, .24, .16]], win: [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .24]], msg: [[740, 0, .07], [988, .07, .12]], pop: [[300, 0, .05]], put: [[180, 0, .06]], boom: [[110, 0, .22], [70, .05, .3]] };
addEventListener('pointerdown', () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch {} }, true);
function sound(k) {
  if (!ac || ac.state !== 'running' || !soundOn() || document.hidden || life?.quiet()) return;
  for (const [f, at, len] of TUNE[k] || []) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = k === 'boom' || k === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
}
const QUEST = { train: ['Доїдь до станції в «Поїзді без гальм» або зіграй у нього', 1, 30], tow: ['Піднімись на «Вежу» 2 рази', 2, 25], tank: ['Зіграй у «Танкову дуель»', 1, 25], bomb: ['Знешкоджуй бомбу в «Сапері»', 1, 25], heist: ['Обчисти 2 зали музею', 2, 30], hide: ['Зіграй у «Хованки»', 1, 25], dig: ['Викопай 8 речей у Dig', 8, 25], race: ['Фінішуй у 2 гонках', 2, 30], cup: ['Візьми участь у турнірі дня', 1, 20], digq: ['Виконай завдання острів’янина в Dig', 1, 25], msg: ['Напиши 5 повідомлень', 5, 15], plays: ['Зіграй 3 гри', 3, 25], win: ['Виграй у швидкій грі', 1, 20], pizza: ['Виконай 3 замовлення в піцерії', 3, 30], rooms: ['Пройди 4 кімнати підземелля', 4, 30], petwin: ['Виграй 2 бої улюбленців', 2, 25], ev: ['Візьми участь у події пісочниці', 1, 25], photo: ['Надішли фото з гри', 1, 15], fest: ['Зіграй на вечірці', 1, 25], crop: ['Збери 3 врожаї на острові', 3, 25], fish: ['Злови 6 рибин', 6, 20], water: ['Полий рослину на чужому острові', 1, 15], blk: ['Постав або прибери 30 блоків', 30, 20], croc: ['Вгадай 2 слова в «Крокодилі»', 2, 30], nights: ['Витримай 3 ночі в «Обороні кристала»', 3, 30], like: ['Постав 2 вподобайки шортсам', 2, 10], gift: ['Подаруй другові монети', 1, 15] };
const ofDay = () => { let s = [...today()].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7); const k = Object.keys(QUEST), r = []; while (r.length < 3) { s = Math.imul(s ^ s >>> 15, 2246822519) + 13 >>> 0; r.push(k.splice(s % k.length, 1)[0]); } return r; };
const qv = k => mine.q?.d === today() ? num(mine.q[k]) : 0;
function track(k, n = 1) {
  const f = mine.q?.d === today() ? {} : { d: today(), ...Object.fromEntries(Object.keys(QUEST).flatMap(x => [[x, 0], ['g_' + x, 0]])) }, was = qv(k);
  save({ q: { ...f, [k]: was + n }, st: { [k]: num(mine.st?.[k]) + n } });
  if (QUEST[k] && ofDay().includes(k) && was < QUEST[k][1] && was + n >= QUEST[k][1]) toast('Завдання дня виконано!', 'Забрати', () => go('me'));
}
// id, picture, name, how to get it, goal, current value, prize
const ACH = [
  ['w1', '💬', 'Перше слово', 'Напиши повідомлення', 1, () => mine.st?.msg, 10], ['w2', '📣', 'Душа компанії', '100 повідомлень', 100, () => mine.st?.msg, 80],
  ['f1', '🤝', 'Є контакт', 'Знайди друга', 1, () => friends().length, 20], ['f5', '🎈', 'Своя компанія', '5 друзів', 5, () => friends().length, 80],
  ['v5', '⚔️', 'Боєць', '5 перемог', 5, () => mine.wins, 50], ['v25', '🏆', 'Чемпіон', '25 перемог', 25, () => mine.wins, 180],
  ['b1', '🧱', 'Муляр', '100 блоків', 100, () => mine.built, 50], ['b2', '🏰', 'Архітектор', '1000 блоків', 1000, () => mine.built, 220],
  ['c10', '🐊', 'Крокодил-профі', 'Вгадай 10 слів', 10, () => mine.st?.croc, 70], ['d5', '🛡️', 'Вартовий', '5 ночей оборони за одну гру', 5, () => mine.best?.def, 70], ['d10', '💎', 'Рятівник кристала', 'Пройди всі 10 ночей', 10, () => mine.best?.def, 250],
  ['z1', '🍕', 'Перша зміна', 'Відпрацюй зміну в піцерії', 1, () => mine.st?.shift, 30], ['z2', '👨‍🍳', 'Піцайоло', 'Каса 2000 ₴ за зміну', 2000, () => mine.best?.pizza, 120], ['u4', '🕯️', 'Шукач пригод', '4 кімнати підземелля за похід', 4, () => mine.best?.dun, 60], ['u8', '🐲', 'Переможець дракона', 'Пройди все підземелля', 8, () => mine.best?.dun, 250], ['a4', '🐾', 'Тренер', 'Переможи 4 тренерів ліги', 4, () => mine.lg, 60], ['a12', '🏟️', 'Чемпіон ліги', 'Переможи всіх тренерів', 12, () => mine.lg, 300], ['e1', '☄️', 'Завжди на місці', '5 подій у пісочниці', 5, () => mine.st?.ev, 80], ['r7', '🧩', 'Мудрець', 'Розгадай 7 загадок', 7, () => mine.st?.riddle, 100], ['k3', '⚔️', 'Виклик прийнято', 'Побий 3 виклики друзів', 3, () => mine.st?.chal, 90], ['g5', '🎉', 'Душа вечірки', '5 вечірок', 5, () => mine.st?.fest, 70], ['al', '📒', 'Колекціонер', 'Збери весь альбом', 24, () => daily.count(), 400], ['i1', '🧺', 'Фермер', 'Збери 20 врожаїв', 20, () => mine.st?.crop, 80], ['i2', '🎣', 'Рибалка', 'Злови 50 рибин', 50, () => mine.st?.fish, 90],
  ['o1', '⛏️', 'Перша лопата', 'Викопай 10 речей у Dig', 10, () => mine.st?.dig, 20], ['o2', '🕳️', 'Кріт', '300 знахідок у Dig', 300, () => mine.st?.dig, 150], ['o3', '💎', 'Скарб століття', 'Знахідка дорожча за 50 000 золота', 50000, () => mine.best?.dig, 200], ['o4', '⛰️', 'Розкопки', 'Розкопай 5 великих курганів', 5, () => mine.st?.kurgan, 120],
  ['q1', '🏁', 'Перший фініш', 'Доїдь до фінішу', 1, () => mine.st?.race, 20], ['q5', '🏎️', 'Гонщик', 'Виграй 5 гонок', 5, () => mine.st?.racewin, 120], ['j1', '🏆', 'Призер', 'Потрап у трійку турніру', 1, () => num(mine.cups?.c0) + num(mine.cups?.c1) + num(mine.cups?.c2), 60], ['j9', '👑', 'Володар кубків', 'Виграй 5 турнірів', 5, () => mine.cups?.c0, 250], ['y8', '🚀', 'До зірок', 'Пройди всі розділи сюжету', 8, () => mine.sy?.n, 200],
  ['n1', '🚂', 'Машиніст', '300 м у «Поїзді без гальм»', 300, () => mine.best?.train, 120], ['n2', '🗼', 'Вище хмар', '100 м у «Вежі»', 100, () => mine.best?.tow, 100], ['n3', '💼', 'Король музею', 'Обчисти 10 зал', 10, () => mine.st?.heist, 120], ['n4', '💣', 'Холодна голова', 'Знешкодь 5 бомб', 5, () => mine.st?.bombwin, 120], ['m1', '🚩', 'Сапер', 'Розмінуй 5 полів', 5, () => mine.st?.mswin, 80], ['m2', '💥', 'Майстер розмінування', 'Розмінуй 30 полів', 30, () => mine.st?.mswin, 250], ['n5', '🛡️', 'Танкіст', 'Виграй 5 танкових дуелей', 5, () => mine.st?.tankwin, 120], ['n6', '📦', 'Справжня бочка', 'Зіграй 5 разів у «Хованки»', 5, () => mine.st?.hide, 80], ['n7', '✏️', 'Художник', 'Зроби 3 власні наліпки', 3, () => mine.st?.stk, 60], ['n8', '🔥', 'Нерозлийвода', '7 днів поспіль пишіть одне одному', 7, () => Math.max(0, ...Object.values(mine.frs || {}).map(x => num(x.n))), 120],
  ['l5', '⭐', 'Зірка сходить', 'Рівень 5', 5, () => level(mine), 60], ['l10', '🌟', 'Легенда Nexus', 'Рівень 10', 10, () => level(mine), 200], ['s5', '🛍️', 'Модник', '5 покупок', 5, () => Object.keys(mine.own || {}).length - 1, 50],
];
const achDone = a => num(a[5]()) >= a[4];
const due = () => (mine.gift !== today() ? 1 : 0) + ofDay().filter(k => qv(k) >= QUEST[k][1] && !qv('g_' + k)).length + ACH.filter(a => achDone(a) && !mine.ach?.[a[0]]).length;
const barEl = (v, m) => h('div.bar', null, h('i', { style: `width:${Math.min(100, v / m * 100)}%` }));
function questsEl() {
  return h('div', null, h('h3', { style: 'margin-bottom:10px' }, 'Завдання дня'), h('div.list', null, ofDay().map(k => { const [n, m, c] = QUEST[k], v = Math.min(m, qv(k)), got = qv('g_' + k);
    return h('div.pl', null, h('div.who', { style: 'display:grid;gap:7px' }, h('span', null, `${n} (${v}/${m})`), barEl(v, m)), h('button' + (v >= m && !got ? '.go' : ''), { disabled: v < m || !!got, onclick() { save({ q: { ['g_' + k]: 1 } }); earn(c, 8, 'Завдання дня!'); sound('win'); drawMe(); } }, got ? 'Забрано' : c + ' 🪙')); })));
}
function achEl() {
  return h('div', null, h('h3', { style: 'margin-bottom:10px' }, 'Досягнення'), h('div.shop', null, ACH.map(a => { const [id, e, n, d, m, f, c] = a, v = Math.min(m, num(f())), got = mine.ach?.[id];
    return h('div.it' + (got ? '.has' : ''), { style: v < m && !got ? 'opacity:.72' : '' }, h('div.pic', null, e), h('b', null, n), h('span.sm.dim', null, d), got ? h('span.sm', null, 'Отримано ✅') : v >= m ? h('button.go', { onclick() { save({ ach: { [id]: 1 } }); earn(c, 15, n + '!'); sound('win'); drawMe(); } }, `Забрати ${c} 🪙`) : h('span.sm.dim', null, `${v} з ${m}, приз ${c} 🪙`)); })));
}
let lastB = 0; const api = { h, $, now, num, str, rid, toast, modal, closeModal, fail, sound, track, avatar, nickEl, friends, sendDM, go, actor, stick, keys, art: artEl,
  db: () => db, raw: x => db.raw(x), me: () => me, mine: () => mine, P: () => P, online: () => online, tab: () => tab, wasPaid: k => (mine.pk || []).includes(k),
  best(k, v) { if (v > num(mine.best?.[k])) { if (mine.best?.[k]) toast('Новий особистий рекорд!'); save({ best: { [k]: v } }); } lastB = 1; daily.result(k, v); tour.result(k, v); }, tally: (k, v) => tour.result(k, v), extraCells: () => [[...tour.cell(), false, () => tour.open()], ['🗞️', 'Газета Nexus', paper.fresh() ? 'Свіжий номер!' : `Номер ${paper.no()} прочитано`, paper.fresh(), () => paper.open()]],
  lastBest: () => lastB && daily.last(), clearBest: () => lastB = 0, challenge: () => daily.challenge(), snap: c => daily.snap(c), sticker: (i, f) => daily.sticker(i, f), shop: SHOP, sayAll, clock, newParty, team: () => social.my(), teamSay: (...a) => muted() ? false : social.say(...a),
  short: (x, pic) => { if (muted()) return false; return db.collection('shorts').add({ p: me, n: mine.nick, x, pic, e: '', bg: 4, fx: 0, t: now(), l: {} }); },
  reward(k, c, x, why) { save({ pk: [...(mine.pk || []), k].slice(-12), plays: num(mine.plays) + 1 }); earn(c, x, why); },
  save, earn, rel, hid, today, redraw, rid, icon: id => icons[id] ||= World.icon(id), food(n, quiet) { if (!(n > 0)) return; save({ food: num(mine.food) + n }); if (!quiet) toast(`+${n} 🍪 корму`); }, span: ms => { const m = Math.ceil(ms / 6e4); return m < 60 ? m + ' хв' : `${Math.floor(m / 60)} год ${m % 60} хв`; },
  drop(l) { const id = pickOne(l.filter(x => !mine.own?.[x]).length ? l.filter(x => !mine.own?.[x]) : ['']); if (!id) { earn(60, 0, 'Усі трофеї вже твої.'); return ''; } save({ own: { [id]: 1 } }); return ITEM[id].n; },
  talked(l) { const m = l.at(-1); if (m && m.p !== me && now() - num(m.t) < 8000 && !(tab === 'chat' && peer === 'team')) { sound('msg'); toast(`${str(P[m.p]?.nick || m.n, 16)} у чаті команди: ${str(m.x, 50)}`, 'Відкрити', () => openDM('team')); } seen(); redraw('chat'); }, openTeam: () => openDM('team'),
  won: () => tour.sum('wins'), clean: cleanWords, profile, muted, hidden: hid, isOwner: () => owner, lang: LOC, shorts: () => shorts, picEl: id => daily.picEl(id), dayNo: () => daily.day(), tourDay: () => tour.day(), cupsOf: n => tour.cups(n), ahead: () => tour.cups(tour.day() + 1), get CUP() { return tour.CUP; }, findVal: f => DigData.price(f), findName: f => `${DigData.IT[f.i].e} ${DigData.IT[f.i].n}, ${DigData.kg(f.w)}`, tidyPics: () => daily.tidy(), stickerFrom: c => talk.editor(c) };
const hooks = { store, soundOn: () => soundOn(), sealBox, clean: cleanWords, admin: () => adminId, inbox: () => dmIn, open1, peer: () => peer, muted, set: () => life.set(), presence: d => room?.presence(d).catch(() => {}), open: p => openDM(p), editDM, audio: () => ac };
life = Life(api, hooks); talk = Talk(api, hooks); paper = Paper(api);
daily = Daily(api); tour = Tour(api); story = Story(api); dig = Dig(api); we = WorldEvents(api, self); social = Social(api); party = Party(api); island = Island(api);
$('hisl').onclick = () => island.home(); $('hsto').onclick = () => story.home(); $('hdig').prepend(artEl('dig')); $('hdig').onclick = () => go('dig'); if (window.NEXUS_TEST) window.__nx = { party, island, api, social, daily, tour, story, dig, we, self, life, talk, paper };
async function boot() {
  const slow = setTimeout(() => $('err').textContent = 'З’єднання повільне. Зачекай ще трохи.', 9000);
  try { if (!window.crypto?.subtle) throw 'Цей браузер застарий. Відкрий гру в Chrome або Safari.'; await Cloud.connect(); }
  catch (e) { console.warn(e); clearTimeout(slow); $('err').textContent = typeof e === 'string' ? e : 'Не вдалося з’єднатися із сервером гри. Перевір інтернет.'; const b = $('authgo'); b.textContent = 'Спробувати ще раз'; b.disabled = false; b.type = 'button'; b.onclick = () => location.reload(); return; }
  clearTimeout(slow); $('err').textContent = ''; db = Cloud; room = Cloud.room; ready = true; room.onPeers(c => peersIn(c.peers)); Cloud.onLive(v => { linked = v; if (me) header(); });
  const old = store.get('sess', null); if (old?.pid && !old.tok) { setMode('log'); $('nick').value = str(old.rec?.nick, 16); $('err').textContent = 'Ми посилили захист акаунтів. Увійди ще раз зі своїм паролем.'; } else if (old?.pid) try { await db.session(old.pid, old.tok); await enter(old.pid, old.rec, old.tok); } catch (e) { console.warn(e); if (denied(e)) { setMode('log'); $('nick').value = str(old.rec?.nick, 16); } }
  $('authgo').disabled = false; setMode2();
}
boot();
}
