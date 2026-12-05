/* TESTER: керування з кабінету вчителя.
   Коли вчитель натискає «Повернути всіх на стартову сторінку», відкриті уроки й ігри учнів
   переходять на сторінку входу (поле для коду + «Перехід на уроки»). На пристрої вчителя не спрацьовує. */
(function () {
  try { if (localStorage.getItem('tester_teacher') === '1') return; } catch (e) {}
  var q = new URLSearchParams(location.search);
  if (!q.get('r') && !q.get('s')) return; // лише сторінки учня (урок або гра)
  var API = q.get('api') || 'https://script.google.com/macros/s/AKfycbw-6oJv1cLc1mamx-NAxNyTE-yqobas_anOboLRF3RXni_rDG-Q16o9E2t2cPiHSYZu/exec';
  var i = location.pathname.indexOf('/tests/'), root = i >= 0 ? location.pathname.slice(0, i + 7) : '/';
  var HOME = location.origin + root + (q.get('api') ? '?api=' + encodeURIComponent(q.get('api')) : '');
  var base = null, busy = false;
  function go() {
    try { if (typeof LINK !== 'undefined' && LINK.saveNow) LINK.saveNow(); } catch (e) {}
    setTimeout(function () { location.replace(HOME); }, 700);
  }
  function poll() {
    if (busy) return; busy = true;
    fetch(API, { method: 'POST', body: JSON.stringify({ action: 'ctl' }) }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) return;
      if (base === null) base = j.reset; else if (j.reset !== base) go();
    }).catch(function () {}).then(function () { busy = false; });
  }
  poll(); setInterval(poll, 20000);
})();
