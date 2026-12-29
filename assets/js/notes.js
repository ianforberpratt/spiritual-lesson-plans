// Notes Along the Way: page-and-line explorer for Ian's notes beside Science and Health.
// Contains no text from Science and Health: passages are referred to by page and line only.
// Stores nothing: no cookies, no storage, no network requests. Typed reflections live only in the page.
(function () {
  'use strict';

  // Lines drawn for each page. Check against a printed copy.
  var PAGE_LINES = { 1: 24 };
  // Lines that end a paragraph, drawn shorter. Purely visual.
  var SHORT_LINES = { 1: [9, 14, 20, 24] };

  // Ian's approved notes, word for word.
  var NOTES = [
    {
      id: 'p1-l1', topic: 'Prayer', page: 1, from: 1, to: 9, widen: true,
      hear: 'Unselfed love sees the bigger picture. It\u2019s not about me. It moves from \u201cI\u201d to \u201cwe,\u201d and shows up as oneness, compassion and healing.',
      words: 'The prayer that transforms and heals is a whole trust that all things are possible with God. It comes from getting to know God, and from love that moves from \u201cI\u201d to a \u201cwe\u201d that leaves no one out. Others may see this differently, but I\u2019ve lived it. Praying, staying awake to good, doing the work and giving ourselves fully are God\u2019s gracious gifts, and through them people have been brought closer to Christ\u2019s way of living and healing.',
      ponder: 'Where have you seen love move from \u201cI\u201d to \u201cwe\u201d?'
    },
    {
      id: 'p1-l10', topic: 'Prayer', page: 1, from: 10, to: 14,
      hear: 'God hears what I haven\u2019t said. My longing is already a prayer, and it\u2019s safe to let God shape it before I speak or act.',
      words: 'God already knows what you haven\u2019t said out loud. Your deepest longing is already a prayer. It\u2019s safe with God, where it can grow and be lifted before it becomes your words and actions.',
      ponder: 'What desire would you like to trust to God today?'
    }
  ];

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function range(n) { return n.from === n.to ? 'line ' + n.from : 'lines ' + n.from + '\u2013' + n.to; }
  function ref(n) { return 'Page ' + n.page + ', ' + range(n); }
  function noteAt(page, line) { return NOTES.filter(function (n) { return n.page === page && line >= n.from && line <= n.to; })[0]; }

  // ---------- Page of lines ----------
  var linesBox = $('[data-lines]');
  var openId = null;
  function lineWidth(i) { return 78 + ((i * 37) % 19); } // gentle, deterministic variety
  function drawPage(page) {
    linesBox.textContent = '';
    var total = PAGE_LINES[page];
    var shorts = SHORT_LINES[page] || [];
    var line = 1;
    while (line <= total) {
      var n = noteAt(page, line);
      var group;
      if (n) {
        group = el('button', 'nt-group');
        group.type = 'button';
        group.dataset.note = n.id;
        group.setAttribute('aria-label', n.topic + ', ' + ref(n) + '. Open note.');
        group.setAttribute('aria-expanded', 'false');
        group.setAttribute('aria-controls', 'nt-card');
        wireGroup(group, n);
      } else {
        group = el('div', 'nt-plain');
        group.setAttribute('aria-hidden', 'true');
      }
      var last = n ? n.to : line;
      if (!n) { while (last + 1 <= total && !noteAt(page, last + 1)) last++; }
      for (var i = line; i <= last; i++) {
        var row = el('span', 'nt-line');
        row.setAttribute('aria-hidden', 'true');
        var num = el('span', 'nt-ln', String(i));
        if (i !== 1 && i % 5 !== 0) num.classList.add('nt-ln-quiet');
        var stroke = el('span', 'nt-stroke');
        stroke.style.width = (shorts.indexOf(i) > -1 ? 34 + (i % 4) * 6 : lineWidth(i)) + '%';
        row.appendChild(num); row.appendChild(stroke);
        group.appendChild(row);
      }
      linesBox.appendChild(group);
      line = last + 1;
    }
  }

  function wireGroup(g, n) {
    var t = null;
    g.addEventListener('click', function () { openNote(n, { focusCard: false, from: g }); });
    if (canHover) {
      g.addEventListener('mouseenter', function () { t = setTimeout(function () { if (openId !== n.id) openNote(n, { focusCard: false, from: g }); }, 450); });
      g.addEventListener('mouseleave', function () { clearTimeout(t); });
    }
  }

  // ---------- Card ----------
  var slot = $('[data-card-slot]');
  function section(label, text, cls) {
    var s = el('section', 'nt-sec' + (cls ? ' ' + cls : ''));
    s.appendChild(el('h3', null, label));
    s.appendChild(el('p', null, text));
    return s;
  }
  function buildCard(n, opts) {
    var card = el('article', 'nt-card');
    card.id = opts && opts.id || '';
    card.setAttribute('aria-labelledby', (card.id || n.id) + '-title');
    var head = el('header', 'nt-card-head');
    head.appendChild(el('p', 'nt-kicker', n.topic));
    var h = el('h2', null, ref(n));
    h.id = (card.id || n.id) + '-title';
    head.appendChild(h);
    if (n.widen) {
      var w = el('span', 'nt-widen');
      w.setAttribute('aria-hidden', 'true');
      w.appendChild(el('span', 'nt-widen-i', 'I'));
      w.appendChild(el('span', 'nt-widen-we', 'we'));
      head.appendChild(w);
    }
    card.appendChild(head);
    card.appendChild(section('What I hear', n.hear));
    card.appendChild(section('In my own words', n.words));
    card.appendChild(section('To ponder', n.ponder, 'nt-ponder'));
    return card;
  }
  function openNote(n, opts) {
    opts = opts || {};
    openId = n.id;
    $$('.nt-group').forEach(function (g) {
      var on = g.dataset.note === n.id;
      g.classList.toggle('is-open', on);
      g.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    var card = buildCard(n, { id: 'nt-card' });
    card.tabIndex = -1;

    // A private place to think. Never saved.
    var think = el('div', 'nt-think');
    var lab = el('label', null, 'Your thoughts');
    lab.htmlFor = 'nt-think-' + n.id;
    var ta = el('textarea');
    ta.id = 'nt-think-' + n.id;
    ta.rows = 3;
    ta.setAttribute('aria-describedby', 'nt-think-note');
    var tn = el('p', 'nt-think-note', 'Stays on this page. Not saved anywhere.');
    tn.id = 'nt-think-note';
    think.appendChild(lab); think.appendChild(ta); think.appendChild(tn);
    card.appendChild(think);

    var nav = el('div', 'nt-card-nav');
    var i = NOTES.indexOf(n);
    if (i > 0) nav.appendChild(navBtn('\u2190 ' + ref(NOTES[i - 1]), NOTES[i - 1]));
    if (i < NOTES.length - 1) nav.appendChild(navBtn(ref(NOTES[i + 1]) + ' \u2192', NOTES[i + 1]));
    card.appendChild(nav);

    slot.textContent = '';
    slot.appendChild(card);
    if (!reduceMotion) {
      var from = opts.from || $('.nt-group[data-note="' + n.id + '"]');
      if (from) {
        var a = from.getBoundingClientRect(), b = slot.getBoundingClientRect();
        card.style.setProperty('--lift-y', Math.max(-120, Math.min(120, (a.top - b.top) * 0.35)) + 'px');
      }
      card.classList.add('nt-lift');
    }
    if (history.replaceState) history.replaceState(null, '', '#' + n.id);
    if (window.matchMedia('(max-width: 859px)').matches) card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    if (opts.focusCard) card.focus({ preventScroll: true });
  }
  function navBtn(label, n) {
    var b = el('button', 'nt-btn nt-btn-quiet', label);
    b.type = 'button';
    b.addEventListener('click', function () { openNote(n, { focusCard: true }); });
    return b;
  }

  // ---------- Go to ----------
  var form = $('[data-goto]'), msg = $('[data-goto-msg]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.textContent = '';
    var nums = ($('#nt-goto-input').value.match(/\d+/g) || []).map(Number);
    if (nums.length < 2) { msg.textContent = 'Try a page and a line, like 1, 10.'; return; }
    var page = nums[0], line = nums[1];
    var n = noteAt(page, line);
    if (n) { msg.textContent = 'Opening ' + ref(n).toLowerCase() + '.'; openNote(n, { focusCard: true }); return; }
    var near = nearest(page, line);
    msg.textContent = 'There are no notes for page ' + page + ', line ' + line + ' yet. The road continues. The nearest note is ' + ref(near).toLowerCase() + '. ';
    var b = el('button', 'nt-linkbtn', 'Open it');
    b.type = 'button';
    b.addEventListener('click', function () { openNote(near, { focusCard: true }); });
    msg.appendChild(b);
  });
  function nearest(page, line) {
    var best = NOTES[0], bd = Infinity;
    NOTES.forEach(function (n) {
      var d = Math.abs(n.page - page) * 1000 + (line < n.from ? n.from - line : line > n.to ? line - n.to : 0);
      if (d < bd) { bd = d; best = n; }
    });
    return best;
  }

  // ---------- Read through ----------
  var read = $('[data-read]');
  NOTES.forEach(function (n) { read.appendChild(buildCard(n, { id: 'read-' + n.id })); });

  // ---------- Gather ----------
  var pick = $('[data-gather-pick]'), gather = $('[data-gather]');
  NOTES.forEach(function (n, i) { var o = el('option', null, n.topic + ': ' + ref(n).toLowerCase()); o.value = i; pick.appendChild(o); });
  function drawGather() {
    var n = NOTES[+pick.value];
    gather.textContent = '';
    gather.appendChild(el('p', 'nt-g-ref', n.topic + ' \u00b7 ' + ref(n)));
    gather.appendChild(el('p', 'nt-g-ponder', n.ponder));
    gather.appendChild(el('p', 'nt-g-foot', 'Notes Along the Way \u00b7 unfoldinggood.org'));
  }
  pick.addEventListener('change', drawGather);
  drawGather();
  $('[data-gather-print]').addEventListener('click', function () { document.body.classList.add('nt-printing'); window.print(); setTimeout(function () { document.body.classList.remove('nt-printing'); }, 500); });
  $('[data-gather-full]').addEventListener('click', function () { if (gather.requestFullscreen) gather.requestFullscreen(); else gather.focus(); });

  // ---------- Tabs ----------
  var tabs = $$('.nt-tab');
  function selectTab(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      selectTab(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });

  // ---------- Start ----------
  drawPage(1);
  var fromHash = NOTES.filter(function (n) { return '#' + n.id === location.hash; })[0];
  if (fromHash) openNote(fromHash, {});
})();
