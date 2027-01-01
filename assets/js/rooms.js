// Parent pages: threshold lights, "one moment, three ways of seeing", and the small play
// pieces on each toolkit. All words live in the HTML. Stores nothing, sends nothing.
(function () {
  // A light comes on at each threshold as you reach it
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ths = document.querySelectorAll('.th');
  if (!still && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.removeAttribute('data-th'); io.unobserve(e.target); } });
    }, { threshold: 0.45 });
    ths.forEach(function (t) { t.setAttribute('data-th', 'off'); io.observe(t); });
  }

  function press(group, on) {
    group.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); });
  }

  // Choose one, show one (moments on /parents, chairs on /parents/at-odds)
  document.querySelectorAll('[data-choose]').forEach(function (root) {
    var btns = [].slice.call(root.querySelectorAll('[data-show]'));
    var sets = root.querySelectorAll('[data-set]');
    var row = root.querySelector('[data-choose-row]');
    function pick(b) {
      press(btns, b);
      sets.forEach(function (s) { s.hidden = s.getAttribute('data-set') !== b.getAttribute('data-show'); });
    }
    row.hidden = false;
    btns.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
    pick(btns[0]);
  });

  // Build the stickiest app
  var trap = document.querySelector('[data-trap]');
  if (trap) {
    var picks = trap.querySelectorAll('[data-kind]');
    var line = trap.querySelector('[data-trap-line]');
    var flip = trap.querySelector('[data-trap-flip]');
    var after = trap.querySelector('[data-trap-after]');
    var list = trap.querySelector('[data-trap-list]');
    var chosen = function () { return trap.querySelectorAll('[data-kind][aria-pressed="true"]'); };
    picks.forEach(function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        var n = chosen().length;
        line.textContent = n === 0 ? 'Pick your tricks. Right now people open your app, get what they came for, and leave.' :
          n < 3 ? 'People stay a little longer than they meant to. Your boss wants more.' :
          n < picks.length ? 'Now they look up and an hour is gone. Your boss is thrilled.' :
          'You did it. Nobody can leave. Nobody remembers why they came.';
        flip.hidden = n < 3; after.hidden = true;
      });
    });
    flip.addEventListener('click', function () {
      list.textContent = '';
      chosen().forEach(function (b) { var li = document.createElement('li'); li.textContent = b.getAttribute('data-kind'); list.appendChild(li); });
      after.hidden = false; flip.hidden = true; after.focus();
    });
  }

  // Hand them the clipboard
  var clip = document.querySelector('[data-clip]');
  if (clip) {
    var qs = [].map.call(clip.querySelectorAll('[data-clip-list] li'), function (li) { return li.textContent; });
    var q = clip.querySelector('[data-clip-q]'), at = 0;
    clip.querySelector('[data-clip-card]').hidden = false;
    clip.querySelector('[data-clip-list]').hidden = true;
    q.textContent = qs[0];
    clip.querySelector('[data-clip-next]').addEventListener('click', function () { at = (at + 1) % qs.length; q.textContent = qs[at]; });
  }
})();
