// Nexus Chat — online layer: the same Firebase project as chess and the snowball game, room "nexus".
// The page works with documents and collections; this file maps them to the Realtime Database.
const Cloud = (() => {
  const CFG = {
    apiKey: 'AIzaSyBNoFSsPnNXFfJPT-bG_WNXHYEvKnS245I', authDomain: 'tester-snizhky.firebaseapp.com',
    databaseURL: 'https://tester-snizhky-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'tester-snizhky',
    storageBucket: 'tester-snizhky.firebasestorage.app', messagingSenderId: '771125523371', appId: '1:771125523371:web:a97990502d28b3ecb1d8ee',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  let fdb, skew = 0, live = false; const liveFns = new Set();
  const ref = p => fdb.ref('rooms/nexus/' + p), now = () => Date.now() + skew;
  const js = u => new Promise((ok, no) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => no(new Error('sdk')); setTimeout(() => no(new Error('sdk timeout')), 20000); document.head.append(e); });
  // A promise that gives up: a write made without a connection would otherwise wait forever
  const soon = (p, ms = 15000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  // { a: { b: 1 } } -> { 'a/b': 1 }, so an update merges into nested fields instead of replacing them
  const flat = (o, p = '', out = {}) => { for (const [k, v] of Object.entries(o)) obj(v) ? flat(v, p + k + '/', out) : out[p + k] = v ?? null; return out; };
  const snap = (id, v) => ({ id, exists: v !== null && v !== undefined, data: () => v ?? undefined, metadata: { fromCache: false } });
  const on = (q, next, err) => { const f = q.on('value', next, e => err?.({ code: 'denied', message: String(e?.message || e) })); return () => q.off('value', f); };

  function doc(path) {
    const id = path.split('/').pop();
    // a private letter is kept twice: in the receiver's inbox and in the sender's outbox
    const dm = path.startsWith('dm/') && id.split('_'), r = dm ? ref(`out/${dm[0]}/${dm[1]}`) : ref(path);
    return { id,
      get: async () => snap(id, (await soon(r.once('value'))).val()),
      // field by field, so the reading mark and the pin kept in the same letter stay
      set: d => soon(dm ? ref('').update(Object.fromEntries(Object.entries(d).flatMap(([k, v]) => [[`out/${dm[0]}/${dm[1]}/${k}`, v], [`dm/${dm[1]}/${dm[0]}/${k}`, v]]))) : r.set(d)),
      async update(d) { if (/^(games|shorts|chat|party)\//.test(path) && !(await soon(r.once('value'))).exists()) throw { code: 'gone' }; await soon(r.update(flat(d))); },
      delete: () => soon(r.remove()),
      async acquire({ holder, ttlMs = 8000 }) { const t = await soon(ref('locks/' + path.replace(/\//g, '_')).transaction(c => c && c.e > now() && c.h !== holder ? undefined : { h: holder, e: now() + ttlMs })); return { acquired: t.committed }; },
      onSnapshot: (next, err) => on(r, s => next(snap(id, s.val())), err) };
  }
  function collection(path, q = {}) {
    const box = q.where && (q.where[0] === 'to' ? 'dm/' : 'out/') + q.where[2];
    let r = ref(box || path); if (q.limit) r = q.dir === 'asc' ? r.limitToFirst(q.limit) : r.limitToLast(q.limit);
    const list = s => { const docs = []; s.forEach(c => { docs.push(snap(q.where ? (q.where[0] === 'to' ? c.key + '_' + q.where[2] : q.where[2] + '_' + c.key) : c.key, c.val())); }); if (q.dir === 'desc') docs.reverse(); return { docs, metadata: { fromCache: false } }; };
    return { where: (...w) => collection(path, { ...q, where: w }), orderBy: (f, dir = 'asc') => collection(path, { ...q, dir }), limit: limit => collection(path, { ...q, limit }), // keys made by push() already sort by time
      get: async () => list(await soon(r.once('value'))), onSnapshot: (next, err) => on(r, s => next(list(s)), err),
      async add(d) { const n = ref(path).push(); await soon(n.set(d)); return { id: n.key }; } };
  }

  // Who is here. Everyone hears who is online; positions are heard only by those inside the world, to spare the free traffic.
  const room = (() => {
    let mine = { pid: null, w: null, a: '', y: '' }, key = null, here = {}, pos = {}, offPos = null, fns = new Set(), wrote = '', due = 0, timer = 0, queued = false, shownW = null;
    const peers = () => Object.entries(here).filter(([, v]) => obj(v)).map(([k, v]) => ({ peer: k, presence: { pid: v.p, a: v.a, y: v.y, w: v.w ? pos[v.p] || [32.5, 26.6, 0] : null } }));
    const tell = () => { if (queued) return; queued = true; setTimeout(() => { queued = false; const l = peers(); fns.forEach(f => f({ peers: l })); }, 30); };
    function where() { // at most four positions a second
      clearTimeout(timer); const left = due - Date.now(); if (left > 0) { timer = setTimeout(where, left); return; }
      if (!mine.pid || !live) return; const s = mine.w ? mine.w.join() : ''; if (s === wrote) return; wrote = s; due = Date.now() + 250; ref('pos/' + mine.pid).set(mine.w).catch(() => {});
    }
    function state() {
      if (!live) return; key ||= ref('on').push().key; const r = ref('on/' + key);
      if (mine.pid) { r.onDisconnect().remove(); r.set({ p: mine.pid, w: mine.w ? 1 : 0, a: mine.a || '', ...(mine.y ? { y: mine.y } : {}) }).catch(() => {}); if (mine.w) ref('pos/' + mine.pid).onDisconnect().remove(); } else r.remove().catch(() => {});
    }
    function listenPos(want) {
      if (want && !offPos) { const r = ref('pos'), set = s => { const v = s.val(); if (Array.isArray(v)) { pos[s.key] = v; tell(); } }, del = s => { delete pos[s.key]; tell(); }; r.on('child_added', set); r.on('child_changed', set); r.on('child_removed', del); offPos = () => { r.off('child_added', set); r.off('child_changed', set); r.off('child_removed', del); pos = {}; }; }
      if (!want && offPos) { offPos(); offPos = null; }
    }
    return { peers,
      async presence(p) { const old = mine; if (p.pid === null && old.pid && live) ref('pos/' + old.pid).remove().catch(() => {}); mine = { pid: 'pid' in p ? p.pid : old.pid, w: 'w' in p ? p.w : old.w, a: 'a' in p ? p.a : old.a, y: 'y' in p ? p.y : old.y }; if (mine.pid !== old.pid || !!mine.w !== !!old.w || mine.a !== old.a || mine.y !== old.y) { wrote = null; state(); } listenPos(!!mine.w); where(); },
      onPeers(f) { fns.add(f); return () => fns.delete(f); },
      start() { ref('on').on('value', s => { here = s.val() || {}; tell(); }, () => {}); }, again() { wrote = null; state(); where(); },
      bye() { if (live && key) { ref('on/' + key).remove().catch(() => {}); if (mine.pid && mine.w) ref('pos/' + mine.pid).remove().catch(() => {}); } } };
  })();

  async function connect() {
    if (!window.firebase?.database) { await js(SDK + 'firebase-app-compat.js'); await Promise.all([js(SDK + 'firebase-auth-compat.js'), js(SDK + 'firebase-database-compat.js')]); }
    firebase.initializeApp(window.NEXUS_TEST || CFG); await soon(firebase.auth().signInAnonymously(), 20000);
    fdb = firebase.database();
    fdb.ref('.info/serverTimeOffset').on('value', s => skew = s.val() || 0);
    const first = new Promise(ok => fdb.ref('.info/connected').on('value', s => { live = !!s.val(); if (live) { ok(); room.again(); } liveFns.forEach(f => f(live)); }));
    await soon(first, 20000); room.start();
    addEventListener('pagehide', room.bye); addEventListener('pageshow', e => e.persisted && room.again());
    // the free plan allows 100 connections at once, so a tab left in the background lets go of its own
    let sleep; document.addEventListener('visibilitychange', () => { clearTimeout(sleep); if (document.hidden) sleep = setTimeout(() => fdb.goOffline(), 240000); else fdb.goOnline(); });
  }
  // accounts: sec/<player> keeps the sealed key nobody can read, sess/<device> says who plays on this device; the rules compare the two
  const uid = () => firebase.auth().currentUser?.uid || 'test', session = (pid, k) => soon(ref('sess/' + uid()).set({ p: pid, k }));
  const seal = async (pid, k) => { let was = null; try { was = (await soon(ref(`sec/${pid}/k`).once('value'))).val(); } catch (e) { if (e?.code === 'timeout') throw e; } if (was === null) await soon(ref(`sec/${pid}/k`).set(k)); };
  return { session, seal, unsession: () => soon(ref('sess/' + uid()).remove()).catch(() => {}), raw: ref, connect, doc, collection, room, now, onLive: f => { liveFns.add(f); f(live); },
    // the very first account becomes the administrator
    claimAdmin: pid => soon(ref('admin').transaction(c => c === null ? pid : undefined)), onAdmin: f => on(ref('admin'), s => f(s.val())) };
})();
