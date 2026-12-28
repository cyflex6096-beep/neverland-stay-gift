/* Neverland Stay · /welcome/ 페이지 (예약 확정 직후용 가벼운 안내, 7곳 x 4개 언어) */
(function(){
  var D = window.NL_WELCOME;
  var stay = window.WELCOME_STAY;
  var S = D && D.stays && D.stays[stay];
  var app = document.getElementById('app');
  if (!S || !app) return;

  var nl = (navigator.language || '').toLowerCase();
  var x = nl.indexOf('ko') === 0 ? 0 : nl.indexOf('zh') === 0 ? 1 : nl.indexOf('ja') === 0 ? 3 : 2;
  var U = D.ui;

  function langButtons() {
    return [1, 2, 3, 0].map(function (i) {
      return '<button type="button" data-l="' + i + '" aria-pressed="' + (i === x) + '">' + D.langNames[i] + '</button>';
    }).join('');
  }

  function draw() {
    document.documentElement.lang = D.htmlLang[x];
    document.title = S.name + ' · Welcome';
    var body = S.cards.map(function (card, k) {
      return '<section class="card" id="c' + (k + 1) + '">' +
        '<h2><span class="n" aria-hidden="true">' + (k + 1) + '</span>' + D.titles[k][x] + '</h2>' +
        card[x] + '</section>';
    }).join('');
    app.innerHTML =
      '<header class="hero">' +
        '<div class="wrap bar">' + D.logo + '<div class="lang" role="group" aria-label="Language">' + langButtons() + '</div></div>' +
        '<div class="wrap hello">' +
          '<h1>' + S.name + '</h1>' +
          '<p class="at">' + S.at[x] + ' · ' + S.up[x] + '</p>' +
          '<p class="greet">' + U.greet[x] + '</p>' +
        '</div>' +
      '</header>' +
      '<main class="wrap">' +
        '<p class="lead">' + U.lead[x] + '</p>' +
        body +
      '</main>' +
      '<footer>' +
        '<div class="wrap">' + D.logo + '<p>' + U.footer[x] + '</p></div>' +
      '</footer>';
  }

  function copyText(v, btn) {
    function finish(ok) {
      if (!btn) return;
      var o = btn.dataset.o || (btn.dataset.o = btn.textContent);
      btn.textContent = U[ok ? 'done' : 'fail'][x];
      clearTimeout(btn.t);
      btn.t = setTimeout(function () { btn.textContent = o; }, 2500);
    }
    var fallback = function () {
      var ok = false;
      try {
        var a = document.createElement('textarea');
        a.value = v; a.readOnly = true;
        a.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
        document.body.append(a); a.select(); a.setSelectionRange(0, v.length);
        try { ok = document.execCommand('copy'); } catch (e) {}
        a.remove();
        if (btn) btn.focus({ preventScroll: true });
      } catch (e) {}
      finish(ok);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(v).then(function () { finish(true); }, fallback);
      } else { fallback(); }
    } catch (e) { fallback(); }
  }

  function valueOf(k) {
    if (k === 'addr') return S.addr;
    if (k === 'way') return S.driver || '';
    if (k === 'vanmsg') return S.vanmsg;
    return '';
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (b) {
      var d = b.dataset;
      if (d.l !== undefined) {
        var open = [].map.call(document.querySelectorAll('details[open]'), function (o) { return o.id; });
        x = +d.l; draw();
        open.forEach(function (id) { var el = document.getElementById(id); if (el) el.open = true; });
        var nb = app.querySelector('[data-l="' + x + '"]');
        if (nb) nb.focus({ preventScroll: true });
        return;
      }
      if (d.a !== undefined) { copyText(d.a, b); return; }
      if (d.k) { copyText(valueOf(d.k), b); return; }
    }
    var a = e.target.closest ? e.target.closest('a[data-copy="vanmsg"]') : null;
    if (a) copyText(S.vanmsg, null);
  });

  draw();
})();
