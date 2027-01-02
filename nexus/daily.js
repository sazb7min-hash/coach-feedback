// Nexus Chat — riddle of the day, challenges between friends, photos, the sticker album.
const RIDDLES = `Має ніс, а не дихає, має хвіст, а не махає. Літає без крил, та людей возить.|літак,самолет,самолёт|Сідають у нього в аеропорту
Чим більше з неї береш, тим більшою стає.|яма|Її копають
Без рук, без ніг, а двері відчиняє.|вітер,ветер|Його чути за вікном
Сто сорочок, і всі без ґудзиків.|капуста|Росте на городі
Мовчить, а всіх навчає.|книга,книжка|Має сторінки
Біжить, а ніг не має.|вода,річка,река,струмок,ручей|Її п’ють
Що можна зламати, навіть не торкаючись?|обіцянка,обіцянку,обещание,слово|Її дають другові
Завжди перед тобою, а побачити не можна.|майбутнє,будущее|Воно настане завтра
Має зуби, а не кусається.|гребінець,гребінь,расческа,расчёска,пилка,пила|Ним щодня користуються біля дзеркала
Чим більше сушить, тим мокрішим стає.|рушник,полотенце|Висить у ванній
Два брати все життя поряд, а один одного не бачать.|очі,глаза|Вони в тебе на обличчі
Маю міста без будинків, ліси без дерев і ріки без води.|карта,мапа|Вона допомагає не заблукати
Упаде зі скелі й не розіб’ється, а у воді пропаде.|папір,бумага|На ньому пишуть
Йде вгору і вниз, а сама стоїть на місці.|сходи,драбина,лестница|По ній піднімаються
Належить тобі, а інші користуються частіше.|ім’я,ім'я,имя|Ним тебе кличуть
У воді народжується, а води боїться.|сіль,соль|Без неї страва несмачна
Має стрілки, а не стріляє.|годинник,часы|Показує, чи не запізнився ти
Червона в’язанка під землею, а зелений чуб надворі.|морква,морковь|Її люблять кролики
Не людина, а говорить. Не птах, а повторює все за тобою.|луна,ехо,эхо|Живе в горах
Взимку білий, улітку сірий, у лісі всіх боїться.|заєць,заяц|Має довгі вуха
Візьмеш у руки, стисне й пищить; кинеш, скаче й не плаче.|м’яч,м'яч,мяч|Ним грають у футбол
Сім кольорів, а фарби немає.|веселка,радуга|З’являється після дощу
Що має голову й ніжку, але не має мозку?|цвях,гвоздь,гриб|Його б’ють молотком
Не горить, а гасити доводиться.|борг,долг|Його віддають
Без вікон, без дверей, повна хата людей.|огірок,огурец,гарбуз,кавун|Овоч із городу
Усі мене топчуть, а я щодня кращаю від слідів.|стежка,дорога,тропа,тропинка|Веде через ліс
Одне око, довгий хвіст, бігає по тканині.|голка,иголка,игла|Інструмент кравця
Клацає, а не зуби. Має літери, а не книжка.|клавіатура,клавиатура|Вона перед комп’ютером
Не кіт, а мишка біля нього завжди.|комп’ютер,комп'ютер,компьютер|Ним керують із клавіатури
Вночі приходять без запрошення, вдень зникають, хоч ніхто їх не крав.|зірки,зорі,звезды,звёзды|Вони на небі
Хто всіх стриже, а сам нечесаний?|ножиці,ножницы|Мають два кінці й два кільця
Її треба віддати, щоб її отримати.|усмішка,посмішка,улыбка|Вона на обличчі
Що стає коротшим, коли горить?|свічка,свеча|Стоїть на торті
Має шию, а голови не має.|пляшка,бутылка|З неї наливають
Повний день їсть, а ввечері порожній.|рюкзак,портфель,холодильник|Його носять до школи
Лежить на спині, ніхто не зважає; упаде на спину, всі раді взяти.|килим,ковер,ковёр,монета|Її знаходять на щастя
Два кільця, два кінці, посередині цвях.|ножиці,ножницы|Ними ріжуть папір
Летить, а крил немає. Плаче, а очей немає.|хмара,облако,туча|З неї йде дощ
Вранці на чотирьох, удень на двох, увечері на трьох.|людина,человек|Це ти, але в різному віці
Що не можна з’їсти на сніданок?|обід,вечерю,вечеря,обід і вечерю,обед,ужин|Його їдять пізніше
Кругла, а не м’яч, із сиром, а не бутерброд, у коробці, а не подарунок.|піца,пицца|Її печуть у нашій грі
Чотири брати біжать, один одного не доженуть.|колеса,колёса|Вони в машини
Що можна побачити із заплющеними очима?|сон,сни,сны|Приходить уночі
Не ланцюг, а тримає. Не замок, а відчиняє серця.|дружба|Вона між справжніми друзями`.split('\n').map(l => { const [q, a, t] = l.split('|'); return { q, a: a.split(','), t }; });
const ALBUM = [['Піцерія', [['🍕', 'Ідеальна піца'], ['👨‍🍳', 'Шеф-кухар'], ['🛵', 'Червоний скутер'], ['🔥', 'Гаряча піч'], ['🧀', 'Гора сиру'], ['🧾', 'Довгий чек']]], ['Підземелля', [['💀', 'Кістяний лучник'], ['🗝️', 'Ключ від кімнати'], ['🧪', 'Зілля сили'], ['⚔️', 'Схрещені мечі'], ['🕯️', 'Остання свічка'], ['🐲', 'Дракон']]], ['Острів', [['🐚', 'Мушля'], ['🥥', 'Кокос'], ['🦜', 'Балакучий папуга'], ['⛵', 'Вітрило'], ['🌅', 'Захід сонця'], ['🦈', 'Плавець акули']]], ['Космос', [['☄️', 'Комета'], ['🛸', 'Гість'], ['🪐', 'Планета з кільцем'], ['🚀', 'Ракета Макса'], ['👨‍🚀', 'Макс Зоряний'], ['🌌', 'Галактика']]]];
function Daily(A) {
  const { h, $, now, num, str } = A, clean = s => s.toLowerCase().replace(/[’'`"ʼ]/g, '').replace(/ё/g, 'е').replace(/[^\p{L}\p{N} ]/gu, '').trim();
  // ---- riddle ----
  const day = () => Math.floor((now() - new Date(now()).getTimezoneOffset() * 6e4) / 864e5), R = () => RIDDLES[(day() * 17) % RIDDLES.length], solved = () => A.mine().rd === day();
  let board = {}, bDay = 0, off = null, wrong = 0;
  function watch() { const k = day(); if (bDay === k && off) return; off?.(); bDay = k; board = {}; wrong = 0; const r = A.raw('riddle/' + k), f = s => { board = s.val() || {}; A.redraw('games'); }; r.on('value', f, () => {}); off = () => r.off('value', f); }
  const winners = () => Object.entries(board).filter(([k]) => A.P()[k]).sort((a, b) => num(a[1]) - num(b[1])).map(e => e[0]);
  function riddle() {
    const r = R(), w = winners(), i = h('input#ridd', { placeholder: 'Твоя відповідь', maxLength: 30, autocomplete: 'off' }), tip = h('p.dim', null, wrong >= 3 ? 'Підказка: ' + r.t : 'Після трьох спроб з’явиться підказка.');
    const go = async e => { e.preventDefault(); const v = clean(i.value); if (!v) return; if (r.a.some(a => clean(a) === v)) { const first = !w.length, n = A.mine().rd === day() - 1 ? num(A.mine().rs) + 1 : 1, c = 25 + Math.min(20, n * 3) + (first ? 15 : 0); A.save({ rd: day(), rs: n }); A.raw(`riddle/${day()}/${A.me()}`).set(Math.round(now())).catch(() => {}); A.earn(c, 12, first ? 'Ти перший!' : 'Правильно!'); A.track('riddle'); A.sticker(3); A.sound('win'); A.closeModal(); setTimeout(riddle, 250); } else { wrong++; i.value = ''; A.sound('bad'); tip.textContent = wrong >= 3 ? 'Підказка: ' + r.t : `Ні. Спроба ${wrong}.`; } };
    A.modal(h('h2', null, '🧩 Загадка дня'), h('p.say', null, r.q), solved() ? h('p', null, h('b', null, 'Відповідь: '), r.a[0], `. Днів поспіль: ${num(A.mine().rs)} 🔥`) : h('form', { onsubmit: go, style: 'display:grid;gap:10px' }, i, tip, h('button.go', null, 'Відповісти')), h('h3', null, 'Хто вже розгадав'), w.length ? h('div.list', null, w.slice(0, 10).map((k, j) => h('div.pl', null, h('b', { style: 'width:28px' }, ['🥇', '🥈', '🥉'][j] || j + 1), A.avatar(k), h('div.who', null, A.nickEl(k)), h('span.sm.dim', null, A.clock(board[k]))))) : h('p.dim', null, 'Ще ніхто. Будь першим!'), h('button', { onclick: A.closeModal }, 'Закрити'));
  }
  // ---- what is on now: the block at the top of the games tab ----
  const mm = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m + ' хв'; };
  function today(box) { watch(); const w = Events.world(now()), p = Events.pizza(now()), cell = (e, t, s, on, f) => h('button.now' + (on ? '.live' : ''), { onclick: f }, h('span', null, e), h('span', null, h('b', null, t), h('br'), h('small', null, s))); box.replaceChildren(cell('🧩', 'Загадка дня', solved() ? 'Розгадано ✅' : winners().length ? `Розгадали: ${winners().length}` : 'Будь першим', !solved(), riddle), cell(w.on ? w.e : '⏳', 'Пісочниця', w.on ? `${w.n}, ще ${mm(w.end - now())}` : `${w.nx[1]} ${w.nx[2]} за ${mm(w.next - now())}`, w.on, () => A.go('world')), cell(p.on ? p.e : '⏳', 'Піцерія', p.on ? `${p.n}, ще ${mm(p.end - now())}` : `${p.nx[1]} ${p.nx[2]} за ${mm(p.next - now())}`, p.on, () => A.newParty('piz')), cell('📒', 'Альбом', `${count()} з 24 наліпок`, setsReady() > 0, album), ...(A.extraCells?.() || []).map(c => cell(...c))); }
  // ---- challenges ----
  const UNIT = { race: ['Гонки', v => (v / 10).toFixed(1) + ' км/год', 'race'], pizza: ['Піцерія', v => v + ' ₴', 'piz'], def: ['Оборона кристала', v => `${v} ночей`, 'def'], dun: ['Підземелля', v => `${v} кімнат`, 'dun'], fest: ['Вечірка', v => `${v} очок`, 'fest'] }; let last = null;
  const open = () => Object.entries(A.mine().chs || {}).filter(([, c]) => c && !c.d && UNIT[c.k] && now() - num(c.t) < 6048e5);
  function result(k, v) { last = UNIT[k] && v > 0 ? { k, v } : null; for (const [id, c] of open()) { if (c.k !== k) continue; if (v > c.v) { A.save({ chs: { [id]: { d: 1 } } }); A.earn(30, 15, 'Виклик побито!'); A.track('chal'); if (A.rel(c.p) === 'friend') A.sendDM(c.p, { cr: { k, v, o: c.v } }).catch(() => {}); } else A.toast(`До виклику від ${str(A.P()[c.p]?.nick, 16)} бракує: ${UNIT[k][1](c.v - v + 1)}`); } }
  function challenge(r = last, who) { if (!r) return; const l = who ? [who] : A.friends(); A.modal(h('h2', null, '⚔️ Кинути виклик'), h('p', null, `${UNIT[r.k][0]}: ${UNIT[r.k][1](r.v)}. Хто зможе більше?`), h('div.list', null, l.length ? l.map(p => h('div.pl', null, A.avatar(p), h('div.who', null, A.nickEl(p)), h('button.go', { onclick(e) { e.currentTarget.disabled = true; A.sendDM(p, { ch: { id: A.rid(8), k: r.k, v: r.v } }).then(() => A.toast('Виклик надіслано'), A.fail); } }, 'Викликати'))) : h('p.dim', null, 'Спершу додай друзів.')), h('button', { onclick: A.closeModal }, 'Закрити')); }
  function pickChallenge(p) { const l = Object.keys(UNIT).filter(k => num(A.mine().best?.[k]) > 0); A.modal(h('h2', null, `Виклик для ${str(A.P()[p]?.nick, 16)}`), l.length ? h('div.list', null, l.map(k => h('button.pl.prl', { onclick: () => challenge({ k, v: num(A.mine().best[k]) }, p) }, h('span.who', null, h('b', null, UNIT[k][0]), h('br'), h('span.sm.dim', null, 'Твій рекорд: ' + UNIT[k][1](num(A.mine().best[k]))))))) : h('p', null, 'Спершу постав рекорд у піцерії, підземеллі, обороні або на вечірці.'), h('button', { onclick: A.closeModal }, 'Закрити')); }
  function chEl(m) { const c = m.b.ch; if (!UNIT[c.k]) return ''; const mineC = A.mine().chs?.[c.id]; return h('div', { style: 'display:grid;gap:8px;padding-top:4px' }, h('b', null, `⚔️ Виклик: ${UNIT[c.k][0]}`), `Рекорд ${UNIT[c.k][1](num(c.v))}. Поб’єш?`, m.p !== A.me() && h('button.go', { disabled: !!mineC, onclick() { if (!/^\w+$/.test(c.id)) return; A.save({ chs: { [c.id]: { k: c.k, v: num(c.v), p: m.p, t: Math.round(now()), d: 0 } } }); A.toast('Виклик прийнято! Є 7 днів.'); A.redraw('chat'); A.newParty(UNIT[c.k][2]); } }, mineC ? mineC.d ? 'Побито 🏆' : 'Прийнято' : 'Прийняти')); }
  const chrEl = m => UNIT[m.b.cr.k] ? h('div', null, h('b', null, '🏆 Виклик побито! '), `${UNIT[m.b.cr.k][0]}: ${UNIT[m.b.cr.k][1](num(m.b.cr.v))} проти ${UNIT[m.b.cr.k][1](num(m.b.cr.o))}`) : '';
  const chList = () => open().length > 0 && h('div', null, h('h3', { style: 'margin-bottom:10px' }, 'Мої виклики'), h('div.list', null, open().map(([, c]) => h('div.pl', null, A.avatar(c.p), h('div.who', null, h('b', null, UNIT[c.k][0]), h('div.sm.dim', null, `Побий ${UNIT[c.k][1](c.v)}`)), h('button.go', { onclick: () => A.newParty(UNIT[c.k][2]) }, 'Грати')))));
  // ---- photos: small pictures of the game itself, kept apart from the messages ----
  const pics = {}; function picEl(id) { const im = h('img.pic', { src: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', alt: 'Фото з гри', onclick: () => A.modal(h('img', { src: im.src, alt: 'Фото з гри', style: 'width:100%;border-radius:14px' }), h('button', { onclick: A.closeModal }, 'Закрити')) }); if (!/^[\w-]+$/.test(id)) return im; (pics[id] ||= A.raw('pics/' + id + '/d').once('value').then(s => s.val())).then(d => { if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d || '')) im.src = d; else im.replaceWith(h('span.dim', null, 'Фото вже видалено')); }, () => { delete pics[id]; }); return im; }
  function snap(src) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), W = 560, H = 420; c.width = W; c.height = H; const q = Math.max(W / src.width, H / src.height), w = src.width * q, k = src.height * q; try { g.drawImage(src, (W - w) / 2, (H - k) / 2, w, k); } catch { return A.toast('Не вдалося зробити фото.'); } g.fillStyle = 'rgba(16,16,28,.78)'; g.fillRect(0, H - 34, W, 34); g.fillStyle = '#fff'; g.font = '700 17px Onest,system-ui,sans-serif'; g.textBaseline = 'middle'; g.fillText('Nexus Chat', 12, H - 16); g.textAlign = 'right'; g.fillText(str(A.mine().nick, 16), W - 12, H - 16); const d = c.toDataURL('image/jpeg', .68); A.sound('put');
    const t = h('input#pcap', { maxLength: 100, placeholder: 'Підпис', autocomplete: 'off' }), send = f => async e => { const b = e.currentTarget; b.disabled = true; try { const r = A.raw('pics').push(); await r.set({ d, p: A.me(), t: Math.round(now()) }); await A.raw('picx/' + r.key).set(1); pics[r.key] = Promise.resolve(d); if (await f(r.key, t.value.trim()) === false) return b.disabled = false; A.closeModal(); A.toast('Фото надіслано'); A.track('photo'); const x = Object.keys((await A.raw('picx').once('value')).val() || {}); for (const o of x.slice(0, Math.max(0, x.length - 150))) { A.raw('pics/' + o).remove(); A.raw('picx/' + o).remove(); } } catch (er) { b.disabled = false; A.fail(er); } };
    A.modal(h('h2', null, '📷 Фото'), h('img', { src: d, alt: 'Твоє фото', style: 'width:100%;border-radius:14px' }), t, h('button.go', { onclick: send((id, x) => A.sayAll(x, null, { pic: id })) }, 'У загальний чат'), A.team() && h('button', { onclick: send((id, x) => A.teamSay(x, null, { pic: id })) }, 'У чат команди'), h('button', { onclick: send((id, x) => A.short(x, id)) }, 'У шортси'), h('button', { style: 'background:none', onclick: A.closeModal }, 'Скасувати'));
  }
  // ---- album ----
  const have = id => num(A.mine().alb?.[id]), count = () => ALBUM.reduce((a, [, l], i) => a + l.filter((_, j) => have(`a${i}${j}`) > 0).length, 0), full = i => ALBUM[i][1].every((_, j) => have(`a${i}${j}`) > 0), setsReady = () => ALBUM.filter((_, i) => full(i) && !A.mine().als?.['s' + i]).length, dup = () => ALBUM.reduce((a, [, l], i) => a + l.reduce((b, _, j) => b + Math.max(0, have(`a${i}${j}`) - 1), 0), 0);
  function sticker(i, fresh) { const l = ALBUM[i][1].map((_, j) => j), miss = l.filter(j => !have(`a${i}${j}`)), q = miss.length && (fresh || Math.random() < .6) ? miss : l, j = q[Math.floor(Math.random() * q.length)], id = `a${i}${j}`, n = have(id); A.save({ alb: { [id]: n + 1 } }); const [e, t] = ALBUM[i][1][j]; A.toast(`${e} Наліпка «${t}»${n ? ' (повтор)' : ': нова!'}`, 'Альбом', album); }
  function album() {
    const d = dup(), fish = A.mine().fish || {}; A.modal(h('h2', null, '📒 Альбом'), h('p.dim', null, `Наліпок: ${count()} з 24. Повторів: ${d}. Їх дають піцерія, підземелля, острів, події, загадки та вечірки.`), ALBUM.map(([n, l], i) => h('div', null, h('div.row', { style: 'margin-bottom:8px' }, h('h3', { style: 'flex:1' }, n), full(i) && h('button' + (A.mine().als?.['s' + i] ? '' : '.go'), { disabled: !!A.mine().als?.['s' + i], onclick() { A.save({ als: { ['s' + i]: 1 } }); A.earn(120, 40, `Набір «${n}» зібрано!`); A.food(10, 1); A.sound('win'); album(); } }, A.mine().als?.['s' + i] ? '✅' : 'Приз 120 🪙')), h('div.alb', null, l.map(([e, t], j) => { const id = `a${i}${j}`, k = have(id); return h('button' + (k ? '' : '.no2'), { 'aria-label': k ? t : 'Ще не знайдено', onclick: () => card(id, e, t, k, d) }, h('span', null, k ? e : '❔'), k > 1 && h('small', null, '×' + k)); })))), h('p.sm.dim', null, `Риби: ${Object.values(fish).filter(Boolean).length} з 9. Улюбленці: ${Object.keys(PetRules.PET).filter(p => A.mine().own?.[p]).length} з ${Object.keys(PetRules.PET).length}.`), h('button', { onclick: A.closeModal }, 'Закрити'));
  }
  function spend(n) { const u = {}; for (let i = 0; i < 4 && n; i++) for (let j = 0; j < 6 && n; j++) { const id = `a${i}${j}`, x = Math.min(n, Math.max(0, have(id) - 1)); if (x) { u[id] = have(id) - x; n -= x; } } return u; }
  function card(id, e, t, k, d) { if (!k) return A.modal(h('div', { style: 'font-size:70px;text-align:center' }, '❔'), h('p', null, `Цієї наліпки ще немає. Обміняй 4 повтори на неї або попроси в друга. Повторів у тебе: ${d}.`), h('button.go', { disabled: d < 4, onclick() { A.save({ alb: { ...spend(4), [id]: 1 } }); A.sound('win'); album(); } }, 'Обміняти 4 повтори'), h('button', { onclick: album }, 'Назад')); A.modal(h('div', { style: 'font-size:90px;text-align:center' }, e), h('h2', { style: 'text-align:center' }, t), k > 1 && h('h3', null, 'Подарувати повтор другові'), k > 1 && h('div.list', null, A.friends().map(p => h('div.pl', null, A.avatar(p), h('div.who', null, A.nickEl(p)), h('button.go', { async onclick() { A.closeModal(); A.save({ alb: { [id]: have(id) - 1 } }); try { await A.sendDM(p, { sk: id, gid: A.rid(10) }); A.toast('Наліпку надіслано'); } catch (x) { A.save({ alb: { [id]: have(id) + 1 } }); A.fail(x); } } }, 'Подарувати')))), h('button', { onclick: album }, 'Назад')); }
  function skEl(m) { const [, i, j] = /^a([0-3])([0-5])$/.exec(m.b.sk) || []; if (!i) return ''; const [e, t] = ALBUM[i][1][j], g = str(m.b.gid, 12), got = !!A.mine().cl?.[g]; return h('div', { style: 'display:grid;gap:8px;padding-top:4px' }, `${e} Наліпка «${t}»`, m.p !== A.me() && h('button.go', { disabled: got, onclick() { if (!/^\w+$/.test(g) || A.mine().cl?.[g]) return; A.save({ cl: { [g]: 1 }, alb: { [m.b.sk]: have(m.b.sk) + 1 } }); A.sound('win'); A.toast('Наліпка в альбомі!'); A.redraw('chat'); } }, got ? 'Забрано' : 'Вклеїти')); }
  return { riddle, today, result, last: () => last, challenge, pickChallenge, chEl, chrEl, chList, picEl, snap, sticker, album, skEl, due: () => setsReady() + (solved() ? 0 : 0), count, stop() { off?.(); off = null; bDay = 0; } };
}
