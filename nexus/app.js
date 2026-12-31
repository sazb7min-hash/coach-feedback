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
const clock = t => new Date(num(t)).toLocaleTimeString('uk', { hour: '2-digit', minute: '2-digit' });
const now = Cloud.now;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const wait = ms => new Promise(r => setTimeout(r, ms));
function toast(text, btn, fn) { const t = h('div', null, h('span', null, text), btn && h('button', { onclick() { t.remove(); fn(); } }, btn)); $('toasts').append(t); while ($('toasts').children.length > 2) $('toasts').firstChild.remove(); setTimeout(() => t.remove(), btn ? 9000 : 3200); }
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
  { id: 'p_cat', k: 'pet', n: 'Кіт', p: 180, e: '🐈' }, { id: 'p_dog', k: 'pet', n: 'Пес', p: 180, e: '🐕' }, { id: 'p_pen', k: 'pet', n: 'Пінгвін', p: 260, e: '🐧' }, { id: 'p_dra', k: 'pet', n: 'Дракон', p: 800, e: '🐉' },
  { id: 'c_mint', k: 'nick', n: 'М’ятний нік', p: 100, c: '#5fe0b0' }, { id: 'c_pink', k: 'nick', n: 'Рожевий нік', p: 100, c: '#ff9fb0' }, { id: 'c_gold', k: 'nick', n: 'Золотий нік', p: 250, c: '#ffd45e' }, { id: 'c_rain', k: 'nick', n: 'Веселковий нік', p: 600, c: 'rain' },
  { id: 'b_gold', k: 'block', n: 'Блок золота', p: 150, b: 11 }, { id: 'b_crystal', k: 'block', n: 'Кристал', p: 200, b: 13 }, { id: 'b_rainbow', k: 'block', n: 'Веселковий блок', p: 250, b: 12 },
];
const ITEM = Object.fromEntries(SHOP.map(i => [i.id, i]));
const KINDS = { title: 'Звання', hat: 'Капелюхи', pet: 'Улюбленці', nick: 'Колір ніка', block: 'Блоки для пісочниці' };
const GAMES = {
  ttt: { n: 'Хрестики-нулики', d: 'Три в ряд на полі 3 на 3', c: '#ff8f97', w: 3, h: 3, k: 3 },
  c4: { n: 'Чотири в ряд', d: 'Кидай фішки, збери четвірку', c: '#5fe0b0', w: 7, h: 6, k: 4 },
  rps: { n: 'Камінь, ножиці, папір', d: 'Хто перший виграє 3 раунди', c: '#ffd45e' },
};
const HAND = ['✊', '✌️', '✋'];
const BG = [['#33327a', '#ffffff'], ['#ff8f97', '#2a0c12'], ['#5fe0b0', '#082a1e'], ['#ffd45e', '#2c2000'], ['#1f4f9a', '#ffffff'], ['#f3f1ff', '#17172b']];
const FX = ['Дощ', 'Гойдалка', 'Пульс'], SEMO = ['🔥', '😂', '❤️', '🎮', '⭐', '🎉', '👑', '😎', '🐱', '⚡'];

// ---------- state ----------
let db, room, ready = false, owner = false, banned = new Set();
let me = null, mine = {}, pend = {}, saving = false, priv = null;
let P = {};                       // player id -> public profile
let chat = [], dmIn = {}, dmOut = {}, games = [], shorts = [], online = new Map();
let tab = 'chat', peer = null, gid = null, bot = null, unsub = [], playersReady = false;
const plain = {};                 // decrypted private messages by cipher text
const nickHex = n => Array.from(new TextEncoder().encode(n.toLowerCase()), b => b.toString(16).padStart(2, '0')).join('');

// ---------- sign up and sign in ----------
let mode = 'reg', hero = HEROES[0];
$('avs').append(...HEROES.map(e => h('button', { type: 'button', 'aria-pressed': String(e === hero), 'aria-label': 'Герой ' + e, onclick(ev) { hero = e; for (const b of $('avs').children) b.setAttribute('aria-pressed', String(b === ev.currentTarget)); } }, e)));
function setMode(m) { mode = m; $('mReg').setAttribute('aria-pressed', String(m === 'reg')); $('mLog').setAttribute('aria-pressed', String(m === 'log')); $('avpick').hidden = $('authnote').hidden = m === 'log'; $('err').textContent = ''; $('pass').autocomplete = m === 'reg' ? 'new-password' : 'current-password'; if (ready) $('authgo').textContent = m === 'reg' ? 'Створити акаунт' : 'Увійти'; }
$('mReg').onclick = () => setMode('reg'); $('mLog').onclick = () => setMode('log');
// The password never leaves the device: it only unlocks the player's sealed record
const passKey = async (pass, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: 310000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
async function register(nick, pass) {
  const nd = db.doc('nicks/' + nickHex(nick)); if ((await nd.get()).data()?.pid) throw 'Такий нік уже зайнятий.';
  const lease = await nd.acquire({ holder: rid(8), ttlMs: 8000 });
  if (!lease.acquired) throw 'Цей нік саме зараз хтось займає. Спробуй за кілька секунд.';
  if ((await nd.get()).data()?.pid) throw 'Такий нік уже зайнятий.';
  const pid = 'p' + rid(9), salt = b64(crypto.getRandomValues(new Uint8Array(16))), iv = crypto.getRandomValues(new Uint8Array(12));
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']), k = await crypto.subtle.exportKey('jwk', kp.privateKey), key = { kty: k.kty, crv: k.crv, x: k.x, y: k.y, d: k.d };
  const open = { nick, av: hero, col: COLORS[HEROES.indexOf(hero) % COLORS.length], pub: { x: k.x, y: k.y } };
  const box = b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await passKey(pass, salt), new TextEncoder().encode(JSON.stringify(key))));
  await db.doc('priv/' + pid).set({ ...open, salt, i: b64(iv), c: box }); await nd.set({ pid, nick });
  await db.claimAdmin(pid).catch(() => {});
  return enter(pid, { ...open, key });
}
async function login(nick, pass) {
  const pid = (await db.doc('nicks/' + nickHex(nick)).get()).data()?.pid; if (!pid) throw 'Гравця з таким ніком немає.';
  const r = (await db.doc('priv/' + pid).get()).data(); if (!r) throw 'Цей акаунт пошкоджено. Створи новий.';
  let key; try { key = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(r.i) }, await passKey(pass, r.salt), unb64(r.c)))); } catch { throw 'Неправильний пароль.'; }
  return enter(pid, { nick: r.nick, av: r.av, col: r.col, pub: r.pub, key });
}
async function enter(pid, rec) {
  const pd = db.doc('players/' + pid), cur = (await pd.get()).data();
  if (!cur?.nick) { mine = { nick: rec.nick, av: rec.av, col: rec.col, pub: rec.pub, coins: 100, xp: 0, wins: 0, plays: 0, built: 0, title: 't_new', own: { t_new: 1 }, since: now(), bio: '' }; await pd.set(mine); }
  else mine = merge({}, cur);
  priv = await crypto.subtle.importKey('jwk', { ...rec.key, ext: true, key_ops: ['deriveKey'] }, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  me = pid; pend = {}; store.set('sess', { pid, rec }); startApp();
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
function save(patch) { merge(mine, patch); merge(pend, patch); if (P[me]) P[me] = mine; header(); flush(); }
async function flush() {
  if (saving) return; saving = true; let bad = 0;
  while (me && Object.keys(pend).length && bad < 4) { const cur = pend; pend = {}; inflight = cur; try { await db.doc('players/' + me).update(cur); bad = 0; } catch (e) { pend = merge(cur, pend); if (++bad === 4) fail(e); else await wait(900 * bad); } inflight = {}; }
  saving = false;
}
let inflight = {};
const earn = (coins, xp, why) => { save({ coins: num(mine.coins) + coins, xp: num(mine.xp) + xp }); if (why) toast(`${why} +${coins} 🪙`); };
const level = a => Math.floor(Math.sqrt(num(a?.xp) / 25)) + 1;

// ---------- small shared pieces ----------
const colorOf = a => /^#[0-9a-f]{6}$/i.test(a?.col) ? a.col : COLORS[0], heroOf = a => HEROES.includes(a?.av) ? a.av : '🙂';
const wear = (a, k) => a?.own?.[a?.[k]] && ITEM[a[k]]?.k === k ? ITEM[a[k]] : null;
function avatar(pid, cls = '') { const a = P[pid], hat = wear(a, 'hat'); return h('button.av' + cls + (online.has(pid) ? '.on' : ''), { type: 'button', style: `background:${colorOf(a)}`, 'aria-label': 'Профіль ' + (a?.nick || ''), onclick: () => profile(pid) }, heroOf(a), hat && h('span.hat', null, hat.e)); }
function nickEl(pid, fb) { const a = P[pid], c = wear(a, 'nick')?.c; return h('span.nk' + (c === 'rain' ? '.rain' : ''), { style: c && c !== 'rain' ? 'color:' + c : '' }, str(a?.nick, 16) || str(fb, 16) || 'Гравець'); }
const titleEl = pid => { const t = wear(P[pid], 'title'); return t && h('span.tt', null, t.n); };
const hid = p => mine.block?.[p] || banned.has(p);
const rel = pid => { const o = mine.add?.[pid], i = P[pid]?.add?.[me] === 1; return mine.block?.[pid] ? 'block' : o === 1 && i ? 'friend' : o === 1 ? 'sent' : i && o !== -1 ? 'ask' : ''; };
const friends = () => Object.keys(P).filter(p => p !== me && !banned.has(p) && rel(p) === 'friend').sort((a, b) => online.has(b) - online.has(a) || str(P[a].nick).localeCompare(str(P[b].nick)));
const TABS = [['chat', '💬', 'Чати'], ['friends', '👥', 'Друзі'], ['games', '🎮', 'Ігри'], ['shorts', '🎬', 'Шортси'], ['shop', '🛍️', 'Магазин'], ['me', '👤', 'Профіль'], ['ai', '🤖', 'Помічник']];
for (const [id, e, n] of TABS) $('tabs').append(h('button', { 'data-t': id, onclick: () => go(id) }, h('i', null, e), n));
function go(t) {
  if (tab === 'world' && t !== 'world') leaveWorld();
  tab = t; document.body.dataset.tab = t; $('toasts').replaceChildren(); for (const s of document.querySelectorAll('main>section')) s.hidden = s.id !== 'v-' + t;
  for (const b of $('tabs').children) { const on = b.dataset.t === (t === 'world' ? 'games' : t); b.setAttribute('aria-current', String(on)); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  if (t === 'world') enterWorld(); if (t !== 'games') prev.stop();
  closeModal(); draw(t); seen(); presence();
}
function draw(t) { ({ chat: drawChat, friends: drawFriends, games: drawGames, shorts: drawShorts, shop: drawShop, me: drawMe, ai: drawAI })[t]?.(); }
let queued = new Set();
function redraw(...ts) { if (!me) return; for (const t of ts) queued.add(t); requestAnimationFrame(() => { const q = queued; queued = new Set(); if (q.has(tab)) draw(tab); if (q.size) header(); }); }
let linked = false;
function header() {
  $('coins').textContent = num(mine.coins) + ' 🪙'; $('online').textContent = !linked ? 'з’єднуюся…' : online.size > 1 ? online.size + ' онлайн' : '';
  const b = { chat: friends().filter(unread).length + (tab !== 'chat' && chat.length && num(chat.at(-1).t) > store.get('seen-' + me, now()) ? 1 : 0), friends: Object.keys(P).filter(p => p !== me && rel(p) === 'ask').length };
  for (const el of $('tabs').children) { el.querySelector('.bdg')?.remove(); if (b[el.dataset.t]) el.append(h('span.bdg', null, b[el.dataset.t])); }
}

// ---------- private messages, encrypted between two players ----------
const shared = {};
const keyFor = pid => shared[pid] ||= (async () => { const p = P[pid].pub; const k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: p.x, y: p.y, ext: true }, { name: 'ECDH', namedCurve: 'P-256' }, false, []); return crypto.subtle.deriveKey({ name: 'ECDH', public: k }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); })().catch(e => { delete shared[pid]; throw e; });
async function open1(pid, m) { if (plain[m.c]) return plain[m.c]; try { const iv = unb64(m.i), d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await keyFor(pid), unb64(m.c)); return plain[m.c] = JSON.parse(new TextDecoder().decode(d)); } catch { return { x: '(повідомлення не вдалося відкрити)' }; } }
let sendQ = Promise.resolve();
function sendDM(pid, body) { return sendQ = sendQ.catch(() => {}).then(async () => {
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(pid), new TextEncoder().encode(JSON.stringify(body))));
  const d = db.doc(`dm/${me}_${pid}`), old = (await d.get()).data()?.m || [];
  plain[c] = body; await d.set({ from: me, to: pid, m: [...old, { i: b64(iv), c, t: now() }].slice(-60) });
}); }
const lastT = pid => num(dmIn[pid]?.at(-1)?.t), unread = pid => lastT(pid) > num(store.get('rd-' + me, {})[pid]);
function seen() { if (tab !== 'chat') return; if (peer) { if (unread(peer)) { store.set('rd-' + me, { ...store.get('rd-' + me, {}), [peer]: lastT(peer) }); } } else store.set('seen-' + me, Math.max(now(), num(chat.at(-1)?.t))); header(); }
let known = null;
async function dmArrived() {
  const now = {}; for (const p in dmIn) now[p] = lastT(p);
  if (known) for (const p in now) if (now[p] > num(known[p]) && rel(p) === 'friend' && !(tab === 'chat' && peer === p)) { const b = await open1(p, dmIn[p].at(-1)); const n = P[p]?.nick;
    b.inv ? toast(`${n} кличе: ${b.inv.g === 'world' ? 'Пісочниця' : GAMES[b.inv.g]?.n}`, 'Грати', () => acceptInvite(b.inv)) : toast(`${n}: ${str(b.x, 60)}`, 'Відкрити', () => openDM(p)); }
  known = now; seen(); redraw('chat');
}
function openDM(p) { peer = p; go('chat'); }

// ---------- chat ----------
let chatRun = 0;
async function drawChat() {
  const run = ++chatRun; if (peer && rel(peer) !== 'friend') peer = null;
  const fr = friends();
  $('chans').replaceChildren(h('button', { 'aria-pressed': String(!peer), onclick() { peer = null; drawChat(); seen(); } }, '🌍 Загальний чат'), ...fr.map(p => { const av = avatar(p); return h('button', { 'aria-pressed': String(peer === p), onclick() { peer = p; drawChat(); seen(); } }, h('span', { className: av.className, style: av.style.cssText }, heroOf(P[p])), P[p].nick, unread(p) && h('span.bdg', null, '!')); }));
  $('cin').placeholder = peer ? 'Приватно для ' + P[peer].nick : 'Повідомлення для всіх'; $('cinv').hidden = !peer;
  let rows;
  if (peer) { const p = peer, all = [...(dmIn[p] || []).map(m => ({ ...m, p })), ...(dmOut[p] || []).map(m => ({ ...m, p: me }))].sort((a, b) => num(a.t) - num(b.t)); rows = await Promise.all(all.map(async m => ({ ...m, b: await open1(p, m) }))); if (run !== chatRun) return; }
  else rows = chat.filter(m => !hid(m.p)).map(m => ({ ...m, b: { x: str(m.x) } }));
  const log = $('log'), end = log.scrollHeight - log.scrollTop - log.clientHeight < 90 || log.dataset.c !== String(peer); log.dataset.c = peer;
  log.firstElementChild.replaceChildren(...rows.length ? rows.map(m => h('div.msg' + (m.p === me ? '.me' : ''), null, m.p !== me && avatar(m.p),
    h('div.bub', null, h('div.row', null, m.p !== me && nickEl(m.p, m.n), m.p !== me && titleEl(m.p), h('time', null, clock(m.t)), !peer && (owner || m.p === me) && h('button.del', { onclick: () => db.doc('chat/' + m.id).delete().catch(fail) }, 'Видалити')),
      m.b.inv ? h('div', { style: 'display:grid;gap:8px;padding-top:4px' }, `🎮 Запрошення: ${m.b.inv.g === 'world' ? 'Пісочниця' : GAMES[m.b.inv.g]?.n || 'гра'}`, m.p !== me && h('button.go', { onclick: () => acceptInvite(m.b.inv) }, 'Приєднатися')) : str(m.b.x)))) : [h('div.empty', null, h('i', null, peer ? '🤫' : '👋'), peer ? 'Тут бачите повідомлення лише ви двоє.' : 'Поки тихо. Привітайся першим!')]);
  if (end) log.scrollTop = log.scrollHeight;
}
let lastSay = 0;
const muted = () => banned.has(me) && (toast('Адміністратор закрив тобі доступ до чату.'), true);
async function sayAll(x) {
  if (muted()) return false;
  if (now() - lastSay < 900) { toast('Не так швидко 🙂'); return false; } lastSay = now();
  try { await db.collection('chat').add({ p: me, n: mine.nick, x, t: now() });
    if (chat.length >= 100) { const old = await db.collection('chat').orderBy('t', 'asc').limit(3).get(); for (const d of old.docs) await d_del('chat/' + d.id); }
    return true; } catch (e) { fail(e); return false; }
}
const d_del = p => db.doc(p).delete().catch(() => {});
$('cform').onsubmit = async e => { e.preventDefault(); const x = $('cin').value.trim(); if (!x || muted()) return; $('cin').value = ''; $('log').scrollTop = 1e9;
  try { if (peer) await sendDM(peer, { x }); else if (!await sayAll(x) && !$('cin').value) $('cin').value = x; } catch (er) { $('cin').value ||= x; fail(er); } };
$('cinv').onclick = () => invite(peer);

// ---------- friends and profiles ----------
function befriend(p) { const was = rel(p); $('toasts').replaceChildren(); save({ add: { [p]: 1 }, block: { [p]: 0 } }); toast(was === 'ask' ? `Ти і ${P[p].nick} тепер друзі!` : 'Запит надіслано'); redraw(tab); }
const drop = p => { save({ add: { [p]: -1 } }); if (peer === p) peer = null; redraw(tab); };
function relBtns(p) { const r = rel(p); return r === 'friend' ? [h('button.go', { onclick: () => { closeModal(); openDM(p); } }, 'Написати'), h('button', { onclick: () => invite(p) }, 'У гру')] : r === 'ask' ? [h('button.go', { onclick: () => { closeModal(); befriend(p); } }, 'Прийняти'), h('button', { onclick: () => { closeModal(); drop(p); } }, 'Відхилити')] : r === 'sent' ? [h('button', { disabled: true }, 'Запит надіслано')] : r === 'block' ? [h('button', { onclick: () => { save({ block: { [p]: 0 } }); closeModal(); redraw(tab); } }, 'Розблокувати')] : [h('button.go', { onclick: () => { closeModal(); befriend(p); } }, 'Додати')]; }
const card = p => h('div.pl', null, avatar(p), h('div.who', null, h('div.row.wrap', { style: 'gap:4px 8px' }, nickEl(p), titleEl(p)), h('div.sm.dim', null, `Рівень ${level(P[p])}, ` + (online.has(p) ? 'онлайн' : 'не в мережі'))), relBtns(p));
function drawFriends() {
  const q = $('fq').value.trim().toLowerCase(), all = Object.keys(P).filter(p => p !== me && !banned.has(p)), sec = (t, a, no) => (a.length || no) && h('div', null, h('h3', { style: 'margin-bottom:10px' }, t), h('div.list', null, a.length ? a.map(card) : h('p.dim', null, no)));
  if (q) return $('flist').replaceChildren(sec('Результати', all.filter(p => str(P[p].nick).toLowerCase().includes(q)).slice(0, 30), 'Нікого не знайдено.'));
  const by = r => all.filter(p => rel(p) === r), rest = all.filter(p => !rel(p)).sort((a, b) => online.has(b) - online.has(a) || num(P[b].since) - num(P[a].since)).slice(0, 20);
  $('flist').replaceChildren(...[sec('Хочуть дружити', by('ask')), sec('Друзі', friends(), 'Друзів ще немає. Додай когось зі списку нижче.'), sec('Твої запити', by('sent')), sec('Інші гравці', rest, 'Більше гравців поки немає.')].filter(Boolean));
}
$('fq').oninput = drawFriends;
function profile(p) {
  const a = P[p]; if (!a) return; if (p === me) return go('me');
  const pet = wear(a, 'pet');
  modal(h('div.row', { style: 'gap:18px;padding-top:26px' }, avatar(p, '.big'), h('div', null, h('h2', null, nickEl(p)), titleEl(p), h('p.sm.dim', null, `Рівень ${level(a)}, перемог: ${num(a.wins)}`), pet && h('p', null, pet.e + ' ' + pet.n))), str(a.bio) && h('p', null, str(a.bio, 120)),
    h('div.row.wrap', null, relBtns(p)), h('div.row.wrap', null, rel(p) === 'friend' && h('button', { onclick: () => { closeModal(); drop(p); } }, 'Видалити з друзів'), rel(p) !== 'block' && h('button.no', { onclick: () => { save({ add: { [p]: -1 }, block: { [p]: 1 } }); closeModal(); toast('Гравця заблоковано. Його повідомлення приховано.'); redraw(tab); } }, 'Заблокувати'), owner && h('button.no', { async onclick() { closeModal(); try { banned.has(p) ? await db.doc('bans/' + p).delete() : await db.doc('bans/' + p).set({ t: now() }); toast(banned.has(p) ? 'Гравця вигнано' : 'Доступ повернено'); } catch (e) { fail(e); } } }, banned.has(p) ? 'Повернути у гру' : 'Вигнати для всіх'), h('span.sp'), h('button', { onclick: closeModal }, 'Закрити')));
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
const acceptInvite = inv => inv?.g === 'world' ? go('world') : typeof inv?.id === 'string' && /^[\w-]+$/.test(inv.id) ? joinGame(inv.id) : null;
function invite(p) { modal(h('h2', null, `Покликати ${P[p].nick}`), h('button.go', { onclick: async () => { closeModal(); try { await sendDM(p, { inv: { g: 'world' } }); go('world'); } catch (e) { fail(e); } } }, 'Пісочниця'), ...Object.entries(GAMES).map(([k, g]) => h('button', { onclick: async () => { closeModal(); const id = await create(k, p); if (id) sendDM(p, { inv: { g: k, id } }).then(() => toast('Запрошення надіслано'), fail); } }, g.n)), h('button', { style: 'background:none', onclick: closeModal }, 'Скасувати')); }
let gOff = null, G = null, gone = 0;
function watch() { gOff?.(); G = null; const id = gid; if (id) gOff = db.doc('games/' + id).onSnapshot(s => { if (gid !== id) return; G = s.exists ? norm({ ...s.data(), id }) : null; if (!s.exists && !s.metadata.fromCache) { gid = null; toast('Гру закрито.'); } settle(); redraw('games'); }, () => { gid = null; redraw('games'); }); }
const paid = new Set();
function settle() {
  const g = bot || G; if (!g) return; const r = result(g), key = g.id; if (!r || paid.has(key) || g.paid?.[me] || (g.a !== me && g.b !== me)) return; paid.add(key);
  const won = (r.w === 'a') === (g.a === me) && r.w !== 'd';
  if (!bot) db.doc('games/' + key).update({ paid: { [me]: 1 } }).catch(() => {});
  save({ plays: num(mine.plays) + 1, wins: num(mine.wins) + (won ? 1 : 0) });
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
function drawGames() {
  const g = bot || G, on = !!(g || gid); $('hub').hidden = on; $('play').hidden = !on;
  if (!on) { prev.start(); const inW = [...online.values()].filter(o => o.w).length; $('wcount').textContent = inW ? `Зараз у світі гравців: ${inW}` : 'Спільний світ: гуляй, будуй, балакай';
    const l = games.filter(o => o.st === 'wait' && o.a !== me && P[o.a] && online.has(o.a) && GAMES[o.g] && (!o.priv || o.priv === me) && now() - num(o.t) < 36e5 && !hid(o.a));
    return $('open').replaceChildren(...l.length ? l.map(o => h('div.pl', null, avatar(o.a), h('div.who', null, nickEl(o.a), h('div.sm.dim', null, GAMES[o.g].n + (o.priv ? ', для тебе' : ''))), h('button.go', { onclick: () => joinGame(o.id) }, 'Грати'))) : [h('p.dim', null, 'Ніхто не чекає на суперника. Створи гру, і її побачать усі.')]); }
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
const self = { x: 32.5, y: 26.6, left: false, mv: false }, far = new Map(), keys = new Set(), joy = { x: 0, y: 0 };
let tool = 1, aim = null, walk = null, inWorld = false, sentAt = 0, sentP = '', builtN = 0;
const lastWords = pid => { for (let i = chat.length - 1; i >= 0 && now() - num(chat[i].t) < 9000; i--) if (chat[i].p === pid) return str(chat[i].x, 120); };
function remotes() { const l = []; for (const [pid, o] of online) { if (pid === me || !o.w || hid(pid)) continue; let f = far.get(pid); if (!f) far.set(pid, f = { x: o.w[0], y: o.w[1] }); Object.assign(f, actor(pid, P[pid]), { say: lastWords(pid), left: !!o.w[2], tx: o.w[0], ty: o.w[1] }); l.push(f); } return l; }
const wv = World.mount($('wcv'), {
  camera: () => self, target: () => aim && now() - aim.t < 500 ? aim : null,
  people: () => [...remotes(), Object.assign(self, actor(me, mine), { say: lastWords(me) })],
  onFrame(dt, t) {
    let x = joy.x + (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA')), y = joy.y + (keys.has('ArrowDown') || keys.has('KeyS')) - (keys.has('ArrowUp') || keys.has('KeyW'));
    if (x || y) walk = null; else if (walk) { x = walk.x - self.x; y = walk.y - self.y; if (Math.hypot(x, y) < .12) { walk = null; x = y = 0; } else { const d = Math.hypot(x, y); x /= d; y /= d; } }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } self.mv = l > .1 && World.step(self, x * 4.6 * dt, y * 4.6 * dt); if (walk && !self.mv) walk = null; if (Math.abs(x) > .1) self.left = x < 0;
    for (const f of far.values()) { const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy); if (d > 5) { f.x = f.tx; f.y = f.ty; } else { const k = Math.min(1, dt * 6); f.x += dx * k; f.y += dy * k; } f.mv = d > .05; }
    if (t - sentAt > 110) { const s = [+self.x.toFixed(2), +self.y.toFixed(2), self.left ? 1 : 0], q = s.join(); if (q !== sentP) { sentAt = t; sentP = q; room?.presence({ w: s }).catch(() => {}); } }
  } });
function enterWorld() { inWorld = true; sentP = ''; drawHot(); wv.start(); $('whint').textContent = matchMedia('(pointer:fine)').matches ? 'Ходи: WASD. Клік ставить блок.' : 'Торкнись клітинки, щоб поставити блок'; clearTimeout(enterWorld.h); $('whint').hidden = false; enterWorld.h = setTimeout(() => $('whint').hidden = true, 7000); }
function leaveWorld() { inWorld = false; wv.stop(); keys.clear(); joy.x = joy.y = 0; walk = null; room?.presence({ w: null }).catch(() => {}); if (builtN) { built(true); } }
const icons = {};
function drawHot() { const own = Object.entries(World.BLOCKS).filter(([, b]) => !b.item || mine.own?.[b.item]); $('hot').replaceChildren(...[['w', 'Йти', '👟'], ['x', 'Прибрати блок', '⛏️'], ...own.map(([id, b]) => [+id, b.n])].map(([id, n, e]) => h('button', { title: n, 'aria-label': n, 'aria-pressed': String(tool === id), onclick() { tool = id; for (const b of $('hot').children) b.setAttribute('aria-pressed', String(b.title === n)); } }, e || h('img', { alt: '', src: icons[id] ||= World.icon(id) })))); }
function built(force) { if (!force && builtN < 10) return; const c = Math.floor(builtN / 10) * 3; save({ built: num(mine.built) + builtN, ...(c ? { coins: num(mine.coins) + c, xp: num(mine.xp) + c } : {}) }); builtN = 0; }
let painting = false, pk = '';
function act(e) {
  const c = wv.cell(e), x = Math.floor(c.x), y = Math.floor(c.y), k = x + '_' + y; if (!World.inside(x, y)) return;
  if (tool === 'w') { walk = c; return; } if (pk === k) return; pk = k;
  const ok = Math.hypot(x + .5 - self.x, y + .5 - self.y) <= World.REACH; aim = { x, y, ok, t: now() }; if (!ok) return painting === 1 && toast('Задалеко. Підійди ближче.');
  const v = tool === 'x' ? 0 : tool; if (World.at(x, y) === v) return;
  if (World.BLOCKS[v]?.solid && [self, ...far.values()].some(p => Math.abs(p.x - x - .5) < .72 && p.y > y - .02 && p.y < y + 1.2)) return;
  World.cells.set(k, v); const ck = `${Math.floor(x / World.CH)}_${Math.floor(y / World.CH)}`; (dirty[ck] ||= {})[k] = v; builtN++; built(); clearTimeout(pushT); pushT = setTimeout(push, 450);
}
$('wcv').onpointerdown = e => { $('wsin').blur(); painting = 1; pk = ''; try { $('wcv').setPointerCapture(e.pointerId); } catch {} act(e); painting = 2; };
$('wcv').onpointermove = e => painting && act(e); $('wcv').onpointerup = $('wcv').onpointercancel = () => painting = false;
{ const j = $('joy'), k = j.firstElementChild; let id = null; const mv = e => { if (e.pointerId !== id) return; const r = j.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } joy.x = d < .15 ? 0 : x; joy.y = d < .15 ? 0 : y; k.style.transform = `translate(${x * 34}px,${y * 34}px)`; }, up = e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; k.style.transform = ''; };
  j.onpointerdown = e => { id = e.pointerId; try { j.setPointerCapture(id); } catch {} mv(e); }; j.onpointermove = mv; j.onpointerup = j.onpointercancel = up; }
addEventListener('keydown', e => { if (!inWorld || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) || $('dlg').open) return; if (/^(Arrow|Key[WASD]$)/.test(e.code)) { keys.add(e.code); e.preventDefault(); } if (e.code === 'Enter' && document.activeElement === document.body) $('wtalk').click(); });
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
    return h('article.sh', { style: `background:${bg};color:${fg}` }, SEMO.includes(s.e) && Array.from({ length: 9 }, (_, i) => h('u', { 'aria-hidden': 'true', style: `left:${(i * 37 + 5) % 92}%;top:${fx ? (i * 29 + 6) % 84 : 0}%;font-size:${34 + i * 7 % 40}px;animation:f${fx} ${fx ? 1.6 + i % 4 * .5 : 5 + i % 4}s ${-i * 1.3}s ${fx ? 'ease-in-out' : 'linear'} infinite` }, s.e)), h('p', null, str(s.x, 140)),
      h('div.by', null, avatar(s.p), h('div', null, h('b', null, str(P[s.p]?.nick || s.n, 16)), h('div.sm', null, new Date(num(s.t)).toLocaleDateString('uk', { day: 'numeric', month: 'long' })))),
      h('div.act', null, (owner || s.p === me) && h('button', { 'aria-label': 'Видалити шортс', onclick: () => db.doc('shorts/' + s.id).delete().catch(fail) }, h('i', null, '🗑️'), ' '), h('button', { 'data-l': s.id, 'aria-label': 'Подобається', onclick: () => { const c = shorts.find(q => q.id === s.id); db.doc('shorts/' + s.id).update({ l: { [me]: c?.l?.[me] === 1 ? 0 : 1 } }).catch(fail); } }, h('i', null, s.l?.[me] === 1 ? '❤️' : '🤍'), String(likes(s))))); })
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
const picOf = i => i.k === 'block' ? h('img', { alt: '', src: icons[i.b] ||= World.icon(i.b) }) : i.e ? i.e : i.k === 'title' ? h('span.tt', { style: 'font-size:15px' }, i.n) : h('span.nk' + (i.c === 'rain' ? '.rain' : ''), { style: `font-size:22px;${i.c === 'rain' ? '' : 'color:' + i.c}` }, str(mine.nick, 16));
function item(i) {
  const has = mine.own?.[i.id], on = mine[i.k] === i.id;
  return h('div.it' + (has ? '.has' : ''), null, h('div.pic', null, picOf(i)), i.k !== 'title' ? h('b', null, i.n) : h('span.sm.dim', null, 'Звання'),
    has ? i.k === 'block' ? h('button', { onclick() { tool = i.b; go('world'); } }, 'Будувати') : h('button' + (on ? '' : '.go'), { disabled: on && i.k === 'title', onclick() { save({ [i.k]: on ? '' : i.id }); redraw(tab); } }, on ? i.k === 'title' ? 'Обрано' : 'Зняти' : 'Одягнути')
      : h('button', { onclick() { if (num(mine.coins) < i.p) return toast(`Бракує ${i.p - num(mine.coins)} 🪙. Зіграй кілька ігор!`); save({ coins: num(mine.coins) - i.p, own: { [i.id]: 1 }, ...(i.k !== 'block' ? { [i.k]: i.id } : {}) }); toast(`Куплено: ${i.n}`); redraw(tab); } }, i.p + ' 🪙'));
}
function drawShop() { $('shop').replaceChildren(h('div', null, h('h2', null, 'Магазин'), h('p.dim', null, 'Монети дають за ігри, будівництво і щоденний подарунок.')), ...Object.entries(KINDS).map(([k, n]) => h('div', null, h('h3', { style: 'margin-bottom:10px' }, n), h('div.shop', null, SHOP.filter(i => i.k === k && i.p).map(item))))); }
function drawMe() {
  if (document.activeElement?.id === 'bio') return;
  const lv = level(mine), a = 25 * (lv - 1) ** 2, b = 25 * lv ** 2, gift = mine.gift !== today();
  $('me').replaceChildren(h('div.hero', null, avatar(me, '.big'), h('div', { style: 'flex:1 1 200px;display:grid;gap:8px;justify-items:start' }, h('h2', { style: 'font-size:28px' }, nickEl(me)), titleEl(me), h('div', { style: 'width:100%' }, h('div.sm', null, `Рівень ${lv}, ще ${b - num(mine.xp)} досвіду до наступного`), h('div.bar', null, h('i', { style: `width:${(num(mine.xp) - a) / (b - a) * 100}%` }))))),
    h('button' + (gift ? '.go' : ''), { disabled: !gift, onclick() { save({ gift: today() }); earn(50, 5, 'Щоденний подарунок!'); drawMe(); } }, gift ? 'Забрати щоденний подарунок: 50 🪙' : 'Подарунок уже забрано. Приходь завтра.'),
    h('div.stat', null, [['Ігор', mine.plays], ['Перемог', mine.wins], ['Блоків', num(mine.built) + builtN], ['Друзів', friends().length]].map(([n, v]) => h('div', null, h('b', null, num(v)), h('span.sm.dim', null, n)))),
    h('label', null, h('span.dim', null, 'Про себе'), h('input#bio', { maxLength: 120, value: str(mine.bio, 120), placeholder: 'Кілька слів для інших гравців', onchange(e) { save({ bio: e.target.value.trim() }); toast('Збережено'); } })),
    h('div', null, h('h3', { style: 'margin-bottom:8px' }, 'Герой'), h('div.pick', null, HEROES.map(e => h('button', { 'aria-pressed': String(mine.av === e), 'aria-label': 'Герой ' + e, onclick() { save({ av: e }); drawMe(); } }, e)))),
    h('div', null, h('h3', { style: 'margin-bottom:8px' }, 'Колір'), h('div.pick', null, COLORS.map((c, i) => h('button', { 'aria-pressed': String(mine.col === c), 'aria-label': 'Колір ' + (i + 1), style: 'background:' + c + (mine.col === c ? ';box-shadow:inset 0 0 0 4px #fff' : ''), onclick() { save({ col: c }); drawMe(); } })))),
    h('div', null, h('h3', { style: 'margin-bottom:10px' }, 'Мої речі'), h('div.shop', null, SHOP.filter(i => mine.own?.[i.id]).map(item))),
    h('div.row.wrap', null, h('button', { onclick: logout }, 'Вийти з акаунта'), owner && h('button.no', { onclick() { modal(h('h2', null, 'Очистити світ?'), h('p', null, 'Усе, що збудували гравці, зникне назавжди.'), h('div.row', null, h('button.no', { onclick: async () => { closeModal(); for (const ck of Object.keys(chunks)) await d_del('world/' + ck); toast('Світ очищено'); } }, 'Очистити'), h('button', { onclick: closeModal }, 'Скасувати'))); } }, 'Очистити пісочницю')));
}
function logout() { if (tab === 'world') leaveWorld(); unsub.forEach(f => f()); unsub = []; gOff?.(); store.set('sess', null); room?.presence({ pid: null, w: null }).catch(() => {}); prev.stop(); me = null; mine = {}; gid = G = bot = peer = known = null; for (const k in shared) delete shared[k]; aiLog = []; $('app').hidden = true; $('auth').hidden = false; owner = false; back.start(); setMode('log'); }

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
  [/монет|зароб|грош|деньг|багат|богат/, () => `У тебе ${num(mine.coins)} 🪙. Найшвидше так:\n• щоденний подарунок у профілі: 50\n• перемога над гравцем: 30, нічия: 12, поразка: 6\n• перемога над ботом: 5\n• кожні 10 блоків у пісочниці: 3`],
  [/шортс|відео|видео/, () => 'Ідея: ' + pickOne(SHORT) + '\nНатисни «+ Шортс» у розділі «Шортси».'],
  [/жарт|шутк|анекдот|смішн|смешн/, () => pickOne(JOKES)],
  [/збуду|постро|будува|строит|пісочн|песочн|блок|світ|мир/, () => 'Спробуй ' + pickOne(BUILD) + '.\nОбери блок унизу екрана й торкнися клітинки поруч із собою. ⛏️ прибирає блоки.'],
  [/друг|друз|друж/, () => 'Відкрий «Друзі», знайди гравця за ніком і натисни «Додати». Коли він прийме запит, з’явиться приватний чат і можна кликати його в ігри.'],
  [/магаз|купит|купу|шапк|звання|звани|пет|улюбл/, () => { const l = SHOP.filter(i => i.p && !mine.own?.[i.id]), c = l.filter(i => i.p <= num(mine.coins)); return !l.length ? 'Ти вже скупив увесь магазин!' : c.length ? `Зараз тобі вистачає на: ${c.map(i => `${i.n} (${i.p})`).join(', ')}.` : `Поки що замало монет. Найдешевше: ${l.reduce((a, b) => a.p < b.p ? a : b).n}.`; }],
  [/рівен|уровен|досвід|опыт/, () => `Зараз у тебе рівень ${level(mine)}. Досвід дають ігри з гравцями (10–25), боти (3) і будівництво.`],
  [/парол/, () => 'Пароль відновити неможливо, тож запиши його. Нікому його не кажи, навіть якщо просять у чаті.'],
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
const presence = () => me && room?.presence({ pid: me }).catch(() => {});
function peersIn(list) {
  const o = new Map(); for (const p of list) { const id = p.presence?.pid; if (typeof id !== 'string' || !P[id] || banned.has(id)) continue; const w = p.presence.w, ok = Array.isArray(w) && w.slice(0, 2).every(Number.isFinite); if (!o.get(id)?.w) o.set(id, { w: ok ? w : null }); }
  if (me) o.set(me, o.get(me) || { w: null });
  const changed = o.size !== online.size || [...o].some(([k, v]) => !online.has(k) || !!online.get(k).w !== !!v.w); online = o; for (const k of far.keys()) if (!o.get(k)?.w) far.delete(k);
  if (changed) redraw('friends', 'games', 'chat');
}
function startApp() {
  $('auth').hidden = true; $('app').hidden = false; back.stop(); playersReady = false; let asked = null, wasFr = null;
  const err = e => { console.warn(e); toast('Зв’язок із базою втрачено. Відкрий гру ще раз.'); }, rows = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
  P = { [me]: mine }; online = new Map([[me, { w: null }]]);
  unsub = [
    db.collection('players').onSnapshot(s => { const n = {}; for (const d of s.docs) if (d.data()?.nick) n[d.id] = d.data();
      if (n[me]) mine = merge(merge(merge({}, n[me]), inflight), pend); n[me] = mine; P = n; if (room) peersIn(room.peers());
      const as = Object.keys(P).filter(p => p !== me && rel(p) === 'ask'), fr = friends(); if (asked) { for (const p of as) if (!asked.includes(p)) toast(`${P[p].nick} хоче дружити`, 'Прийняти', () => befriend(p)); for (const p of fr) if (!wasFr.includes(p) && P[p].add?.[me] === 1 && !as.includes(p)) toast(`${P[p].nick} тепер твій друг`); }
      if (!s.metadata.fromCache) { asked = as; wasFr = fr; } redraw('chat', 'friends', 'games', 'shorts', 'me', 'shop'); }, err),
    db.collection('chat').orderBy('t', 'desc').limit(100).onSnapshot(s => { chat = rows(s).reverse(); seen(); redraw('chat'); }, err),
    db.collection('dm').where('to', '==', me).onSnapshot(s => { dmIn = {}; for (const d of rows(s)) if (d.id === `${d.from}_${me}` && Array.isArray(d.m)) dmIn[d.from] = d.m; dmArrived(); }, err),
    db.collection('dm').where('from', '==', me).onSnapshot(s => { dmOut = {}; for (const d of rows(s)) if (Array.isArray(d.m)) dmOut[d.to] = d.m; redraw('chat'); }, err),
    db.collection('games').orderBy('t', 'desc').limit(40).onSnapshot(s => { games = rows(s).map(norm); redraw('games'); }, err),
    db.collection('shorts').orderBy('t', 'desc').limit(40).onSnapshot(s => { shorts = rows(s); redraw('shorts'); }, err),
    db.collection('world').onSnapshot(s => { chunks = {}; for (const d of rows(s)) if (d.c && typeof d.c === 'object') chunks[d.id] = d.c; rebuild(); }, err),
    db.collection('bans').onSnapshot(s => { banned = new Set(s.docs.map(d => d.id)); feedKey = ''; redraw('chat', 'friends', 'games', 'shorts'); }, err),
    db.onAdmin(p => { owner = p === me; feedKey = ''; redraw('chat', 'shorts', 'me'); }),
  ];
  header(); go(TABS.some(x => x[0] === tab) ? tab : 'chat'); if (mine.gift !== today()) toast('На тебе чекає щоденний подарунок', 'Профіль', () => go('me'));
}
setInterval(() => { if (tab === 'games' && (G || !gid) && !bot) redraw('games'); }, 20000);

$('share').onclick = async () => { const url = location.origin + location.pathname, text = 'Заходь у Nexus Chat: чат, ігри та спільний світ';
  if (navigator.share) try { return await navigator.share({ title: 'Nexus Chat', text, url }); } catch (e) { if (e?.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('Посилання скопійовано. Надішли його друзям!'); } catch { modal(h('h2', null, 'Посилання на гру'), h('input#link', { value: url, readOnly: true, onfocus() { this.select(); } }), h('button', { onclick: closeModal }, 'Закрити')); } };
async function boot() {
  const slow = setTimeout(() => $('err').textContent = 'З’єднання повільне. Зачекай ще трохи.', 9000);
  try { if (!window.crypto?.subtle) throw 'Цей браузер застарий. Відкрий гру в Chrome або Safari.'; await Cloud.connect(); }
  catch (e) { console.warn(e); clearTimeout(slow); $('err').textContent = typeof e === 'string' ? e : 'Не вдалося з’єднатися із сервером гри. Перевір інтернет.'; const b = $('authgo'); b.textContent = 'Спробувати ще раз'; b.disabled = false; b.type = 'button'; b.onclick = () => location.reload(); return; }
  clearTimeout(slow); $('err').textContent = ''; db = Cloud; room = Cloud.room; ready = true; room.onPeers(c => peersIn(c.peers)); Cloud.onLive(v => { linked = v; if (me) header(); });
  const old = store.get('sess', null); if (old?.pid) try { await enter(old.pid, old.rec); } catch (e) { console.warn(e); }
  $('authgo').disabled = false; setMode2();
}
boot();
}
