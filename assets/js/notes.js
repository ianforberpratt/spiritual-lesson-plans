// Notes Along the Way: page-and-line explorer for Ian's notes beside Science and Health.
// Contains no text from Science and Health: passages are referred to by page and line only.
// Stores nothing: no cookies, no storage, no network requests. Typed reflections live only in the page.
(function () {
  'use strict';
  var DATA = window.NOTES_DATA;
  var NOTES = DATA.notes, PAGES = DATA.pages;
  var LAST_PAGE = Math.max.apply(null, Object.keys(PAGES).map(Number));

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function ref(n) {
    if (n.endPage !== n.page) return 'Page ' + n.page + ', line ' + n.from + ' to page ' + n.endPage + ', line ' + n.to;
    return 'Page ' + n.page + ', ' + (n.from === n.to ? 'line ' + n.from : 'lines ' + n.from + '\u2013' + n.to);
  }
  function pos(p, l) { return p * 1000 + l; }
  function covers(n, p, l) { var x = pos(p, l); return x >= pos(n.page, n.from) && x <= pos(n.endPage, n.to); }
  function noteAt(p, l) { return NOTES.filter(function (n) { return covers(n, p, l); })[0]; }
  function byId(id) { return NOTES.filter(function (n) { return n.id === id; })[0]; }

  // ---------- Page of lines ----------
  var linesBox = $('[data-lines]'), pageNum = $('[data-page-num]'), pageLabel = $('[data-page-label]');
  var prevBtn = $('[data-page-prev]'), nextBtn = $('[data-page-next]');
  var currentPage = 1, openId = null;
  function lineWidth(i) { return 78 + ((i * 37) % 19); }
  function isParaEnd(p, l) { return NOTES.some(function (n) { return n.endPage === p && n.to === l; }); }

  function drawPage(p) {
    currentPage = p;
    linesBox.textContent = '';
    var total = PAGES[p];
    pageNum.textContent = p;
    var first = NOTES.filter(function (n) { return covers(n, p, 1) || n.page === p; })[0];
    pageLabel.textContent = 'Page ' + p + (first ? ' \u00b7 ' + first.chapter : '');
    prevBtn.disabled = p <= 1; nextBtn.disabled = p >= LAST_PAGE;
    var line = 1;
    while (line <= total) {
      var n = noteAt(p, line), group, last;
      if (n) {
        last = n.endPage === p ? n.to : total;
        group = el('button', 'nt-group' + (n.draft ? ' is-draft' : ''));
        group.type = 'button';
        group.dataset.note = n.id;
        group.setAttribute('aria-label', n.topic + ', ' + ref(n) + (n.draft ? ', draft' : '') + '. Open note.');
        group.setAttribute('aria-expanded', n.id === openId ? 'true' : 'false');
        group.setAttribute('aria-controls', 'nt-card');
        if (n.id === openId) group.classList.add('is-open');
        wireGroup(group, n);
      } else {
        last = line;
        while (last + 1 <= total && !noteAt(p, last + 1)) last++;
        group = el('div', 'nt-plain');
        group.setAttribute('aria-hidden', 'true');
      }
      for (var i = line; i <= last; i++) {
        var row = el('span', 'nt-line');
        row.setAttribute('aria-hidden', 'true');
        var num = el('span', 'nt-ln', String(i));
        if (i !== 1 && i % 5 !== 0) num.classList.add('nt-ln-quiet');
        var stroke = el('span', 'nt-stroke');
        stroke.style.width = (isParaEnd(p, i) ? 34 + (i % 4) * 6 : lineWidth(i)) + '%';
        row.appendChild(num); row.appendChild(stroke);
        group.appendChild(row);
      }
      linesBox.appendChild(group);
      line = last + 1;
    }
  }
  prevBtn.addEventListener('click', function () { if (currentPage > 1) drawPage(currentPage - 1); });
  nextBtn.addEventListener('click', function () { if (currentPage < LAST_PAGE) drawPage(currentPage + 1); });

  function wireGroup(g, n) {
    var t = null;
    g.addEventListener('click', function () { openNote(n, { from: g }); });
    if (canHover) {
      g.addEventListener('mouseenter', function () { t = setTimeout(function () { if (openId !== n.id) openNote(n, { from: g }); }, 450); });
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
  function buildCard(n, id) {
    var card = el('article', 'nt-card');
    card.id = id;
    card.setAttribute('aria-labelledby', id + '-title');
    var head = el('header', 'nt-card-head');
    var kick = el('p', 'nt-kicker', n.topic);
    if (n.draft) { var d = el('span', 'nt-draft', 'Draft'); kick.appendChild(d); }
    head.appendChild(kick);
    var h = el('h2', null, ref(n));
    h.id = id + '-title';
    head.appendChild(h);
    if (n.widen) {
      var w = el('span', 'nt-widen');
      w.setAttribute('aria-hidden', 'true');
      w.appendChild(el('span', 'nt-widen-i', 'I'));
      w.appendChild(el('span', 'nt-widen-we', 'we'));
      head.appendChild(w);
    }
    card.appendChild(head);
    if (n.hear) card.appendChild(section('What I hear in it', n.hear));
    if (n.words) card.appendChild(section('In my own words', n.words));
    if (n.ponder) card.appendChild(section('To ponder', n.ponder, 'nt-ponder'));
    return card;
  }
  function openNote(n, opts) {
    opts = opts || {};
    openId = n.id;
    if (currentPage !== n.page && !covers(n, currentPage, 1)) drawPage(n.page);
    $$('.nt-group').forEach(function (g) {
      var on = g.dataset.note === n.id;
      g.classList.toggle('is-open', on);
      g.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    var card = buildCard(n, 'nt-card');
    card.tabIndex = -1;

    var think = el('div', 'nt-think');
    var lab = el('label', null, 'Your thoughts');
    lab.htmlFor = 'nt-think-ta';
    var ta = el('textarea');
    ta.id = 'nt-think-ta';
    ta.rows = 3;
    ta.setAttribute('aria-describedby', 'nt-think-note');
    var tn = el('p', 'nt-think-note', 'Stays on this page. Not saved anywhere.');
    tn.id = 'nt-think-note';
    think.appendChild(lab); think.appendChild(ta); think.appendChild(tn);
    card.appendChild(think);

    var nav = el('div', 'nt-card-nav');
    var i = NOTES.indexOf(n);
    if (i > 0) nav.appendChild(navBtn('\u2190 Previous', NOTES[i - 1]));
    if (i < NOTES.length - 1) nav.appendChild(navBtn('Next \u2192', NOTES[i + 1]));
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
    if (window.matchMedia('(max-width: 859px)').matches || opts.scroll) card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    if (opts.focusCard) card.focus({ preventScroll: true });
  }
  function navBtn(label, n) {
    var b = el('button', 'nt-btn nt-btn-quiet', label);
    b.type = 'button';
    b.setAttribute('aria-label', label.replace(/[\u2190\u2192]/g, '').trim() + ': ' + ref(n));
    b.addEventListener('click', function () { openNote(n, { focusCard: true }); });
    return b;
  }

  // ---------- Go to ----------
  var form = $('[data-goto]'), msg = $('[data-goto-msg]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.textContent = '';
    var nums = ($('#nt-goto-input').value.match(/\d+/g) || []).map(Number);
    if (!nums.length) { msg.textContent = 'Try a page and a line, like 1, 10.'; return; }
    var page = nums[0], line = nums.length > 1 ? nums[1] : null;
    var n = line ? noteAt(page, line) : NOTES.filter(function (x) { return x.page === page; })[0];
    if (n) { msg.textContent = 'Opening ' + ref(n).toLowerCase() + '.'; openNote(n, { focusCard: true }); return; }
    var near = nearest(page, line || 1);
    msg.textContent = 'There are no notes for page ' + page + (line ? ', line ' + line : '') + ' yet. The road continues. The nearest note is ' + ref(near).toLowerCase() + '. ';
    var b = el('button', 'nt-linkbtn', 'Open it');
    b.type = 'button';
    b.addEventListener('click', function () { openNote(near, { focusCard: true }); });
    msg.appendChild(b);
  });
  function nearest(page, line) {
    var x = pos(page, line), best = NOTES[0], bd = Infinity;
    NOTES.forEach(function (n) {
      var a = pos(n.page, n.from), z = pos(n.endPage, n.to);
      var d = x < a ? a - x : x > z ? x - z : 0;
      if (d < bd) { bd = d; best = n; }
    });
    return best;
  }

  // ---------- Read through ----------
  var read = $('[data-read]'), lastChapter = null;
  NOTES.forEach(function (n) {
    if (n.chapter !== lastChapter) { read.appendChild(el('h2', 'nt-chapter', n.chapter)); lastChapter = n.chapter; }
    read.appendChild(buildCard(n, 'read-' + n.id));
  });

  // ---------- Gather ----------
  var pick = $('[data-gather-pick]'), gather = $('[data-gather]'), og = null;
  NOTES.forEach(function (n, i) {
    if (!og || og.label !== n.chapter) { og = el('optgroup'); og.label = n.chapter; pick.appendChild(og); }
    var o = el('option', null, ref(n) + (n.draft ? ' (draft)' : '')); o.value = i; og.appendChild(o);
  });
  function drawGather() {
    var n = NOTES[+pick.value];
    gather.textContent = '';
    gather.appendChild(el('p', 'nt-g-ref', n.topic + ' \u00b7 ' + ref(n)));
    gather.appendChild(el('p', 'nt-g-ponder', n.ponder || n.hear));
    gather.appendChild(el('p', 'nt-g-foot', 'Notes Along the Way \u00b7 unfoldinggood.org'));
  }
  pick.addEventListener('change', drawGather);
  drawGather();
  $('[data-gather-print]').addEventListener('click', function () { window.print(); });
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
  var fromHash = byId(location.hash.slice(1));
  if (fromHash) openNote(fromHash, {});
})();
