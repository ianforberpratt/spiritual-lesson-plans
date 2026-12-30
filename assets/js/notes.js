// Notes Along the Way: an explorer for Ian's notes beside Science and Health.
// Contains no text from Science and Health: passages are referred to by page and line only.
// Stores nothing: no cookies, no storage, no network requests. Everything typed lives only in this page.
(function () {
  'use strict';
  var DATA = window.NOTES_DATA;
  var PAGES = DATA.pages, ALL = DATA.notes;
  var ORDER = PAGES.map(function (p) { return p.key; });
  var PAGE = {}; PAGES.forEach(function (p) { PAGE[p.key] = p; });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function svg(path) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = path; return s; }
  var ICON = {
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    page: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>'
  };

  // ---------- State (in memory only) ----------
  var S = { view: 'explore', page: '1', openId: null, reflect: false, drafts: true, gathered: [], seen: {}, thoughts: {}, revealed: {} };

  function pidx(k) { return ORDER.indexOf(String(k)); }
  function pos(p, l) { return pidx(p) * 1000 + l; }
  function covers(n, p, l) { var x = pos(p, l); return x >= pos(n.page, n.start) && x <= pos(n.endPage, n.end); }
  function readable(n) { return n.status !== 'soon' && (S.drafts || n.status === 'approved'); }
  function notes() { return ALL.filter(readable); }
  function byId(id) { return ALL.filter(function (n) { return n.id === id; })[0]; }
  function at(p, l) { return ALL.filter(function (n) { return covers(n, p, l); })[0]; }
  function isDraft(n) { return n.status === 'draft' || n.status === 'confirm'; }
  function pageWord(p) { return 'page ' + p; }
  function ref(n, cap) {
    var s = n.start === 0 ? pageWord(n.page) + ', opening quotation' : n.endPage !== n.page ? pageWord(n.page) + ', line ' + n.start + ' to ' + pageWord(n.endPage) + ', line ' + n.end
      : pageWord(n.page) + ', ' + (n.start === n.end ? 'line ' + n.start : 'lines ' + n.start + '\u2013' + n.end);
    return cap === false ? s : s.charAt(0).toUpperCase() + s.slice(1);
  }
  function shortRef(n) { if (n.start === 0) return 'p. ' + n.page + ' quotation'; return 'p. ' + n.page + (n.endPage !== n.page ? ':' + n.start + '\u2013' + n.endPage + ':' + n.end : ':' + n.start + (n.end !== n.start ? '\u2013' + n.end : '')); }
  function coverage() { var nums = ORDER.filter(function (k) { return /^\d+$/.test(k); }); return 'pages vii\u2013xii and 1\u2013' + nums[nums.length - 1]; }
  function chapterShort(c) { return c.replace(/^Chapter \w+: /, ''); }
  function toast(msg) { var t = $('[data-toast]'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2200); }

  // ---------- Sticky offsets ----------
  function gated() { return document.body.classList.contains('is-gated'); }
  function measure() { document.documentElement.style.setProperty('--top-h', $('.nt-top').offsetHeight + 'px'); }
  window.addEventListener('resize', measure);

  // ---------- Journey rail ----------
  var rail = $('[data-rail]');
  function drawRail() {
    rail.textContent = '';
    var groups = {};
    PAGES.forEach(function (p) {
      var g = groups[p.chapter];
      if (!g) {
        g = groups[p.chapter] = el('div', 'nt-rail-group');
        g.appendChild(el('span', 'nt-rail-name', chapterShort(p.chapter)));
        g.appendChild(el('div', 'nt-rail-pages'));
        rail.appendChild(g);
      }
      var b = el('button', 'nt-rp'); b.type = 'button'; b.dataset.p = p.key;
      var here = ALL.filter(function (n) { return n.page === p.key; });
      var ticks = el('span', 'nt-rp-ticks'); ticks.setAttribute('aria-hidden', 'true');
      var count = 0;
      here.forEach(function (n) {
        var i = el('i');
        i.style.height = Math.max(4, Math.min(14, (n.endPage !== n.page ? 32 - n.start + n.end : n.end - n.start + 1) * 0.9)) + 'px';
        if (n.status === 'soon') i.className = 'is-soon';
        else if (!readable(n)) i.style.opacity = '.25';
        else { count++; i.className = S.seen[n.id] ? 'is-seen' : n.status === 'approved' ? 'is-ok' : ''; }
        ticks.appendChild(i);
      });
      b.appendChild(ticks);
      b.appendChild(el('span', 'nt-rp-num', p.key));
      b.setAttribute('aria-label', 'Page ' + p.key + ', ' + count + (count === 1 ? ' note' : ' notes'));
      if (p.key === S.page) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', function () { goPage(p.key); setView('explore'); });
      g.lastChild.appendChild(b);
    });
  }
  function railCurrent() {
    $$('.nt-rp').forEach(function (b) { if (b.dataset.p === S.page) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var cur = $('.nt-rp[aria-current]');
    if (cur) { var r = $('.nt-rail'); var x = cur.offsetLeft - r.clientWidth / 2 + cur.offsetWidth / 2; r.scrollTo({ left: x, behavior: reduceMotion ? 'auto' : 'smooth' }); }
  }

  // ---------- Page of lines ----------
  var linesBox = $('[data-lines]');
  function lineWidth(p, i) { return 74 + ((i * 37 + pidx(p) * 11) % 22); }
  function drawPage(p, dir) {
    S.page = String(p);
    var pg = PAGE[S.page];
    linesBox.textContent = '';
    $('[data-page-num]').textContent = pg.key;
    $('[data-page-label]').textContent = 'Page ' + pg.key;
    $('[data-page-chap]').textContent = pg.chapter;
    $('[data-hint]').textContent = 'Open your book to page ' + pg.key + '. Touch a glowing line.';
    $('[data-page-prev]').disabled = pidx(S.page) <= 0;
    $('[data-page-next]').disabled = pidx(S.page) >= ORDER.length - 1;
    var line = ALL.some(function (x) { return x.page === S.page && x.start === 0; }) ? 0 : 1;
    while (line <= pg.lines) {
      var n = at(S.page, line), group, last;
      last = n ? (n.endPage === S.page ? n.end : pg.lines) : line;
      if (n && readable(n)) {
        group = el('button', 'nt-group' + (isDraft(n) ? ' is-draft' : '') + (S.seen[n.id] ? ' is-seen' : '') + (n.id === S.openId ? ' is-open' : ''));
        group.type = 'button';
        group.dataset.note = n.id;
        group.setAttribute('aria-label', (n.title || chapterShort(n.chapter)) + ', ' + ref(n, false) + (isDraft(n) ? ', draft' : '') + '. Open note.');
        group.setAttribute('aria-expanded', n.id === S.openId ? 'true' : 'false');
        if (canHover && n.hear) { var pk = el('span', 'nt-peek'); pk.appendChild(el('span', null, n.hear)); pk.setAttribute('aria-hidden', 'true'); group.appendChild(pk); }
        wireGroup(group, n);
      } else if (n && n.status === 'soon') {
        group = el('div', 'nt-soon');
        group.setAttribute('role', 'note');
        group.setAttribute('aria-label', ref(n) + ': notes still to come');
        var lab = el('span', 'nt-soon-label', 'Notes to come'); lab.setAttribute('aria-hidden', 'true'); group.appendChild(lab);
      } else {
        if (!n) while (last + 1 <= pg.lines && !at(S.page, last + 1)) last++;
        group = el('div', 'nt-plain'); group.setAttribute('aria-hidden', 'true');
      }
      for (var i = line; i <= last; i++) {
        var row = el('span', 'nt-line'); row.setAttribute('aria-hidden', 'true');
        var num = el('span', 'nt-ln', i === 0 ? '' : String(i));
        if (i !== 1 && i % 5 !== 0) num.classList.add('nt-ln-quiet');
        var st = el('span', 'nt-stroke');
        var paraEnd = ALL.some(function (x) { return x.endPage === S.page && x.end === i; });
        st.style.width = (i === 0 ? 46 : paraEnd ? 30 + (i % 4) * 7 : lineWidth(S.page, i)) + '%';
        if (i === 0) { row.classList.add('nt-line-quote'); }
        row.appendChild(num); row.appendChild(st); group.appendChild(row);
      }
      linesBox.appendChild(group);
      line = last + 1;
    }
    if (dir && !reduceMotion) { linesBox.style.setProperty('--turn', (dir > 0 ? 14 : -14) + 'px'); linesBox.classList.remove('is-turning'); void linesBox.offsetWidth; linesBox.classList.add('is-turning'); }
    railCurrent();
  }
  function goPage(p, dir) { if (PAGE[p]) drawPage(p, dir || (pidx(p) > pidx(S.page) ? 1 : -1)); }
  $('[data-page-prev]').addEventListener('click', function () { var i = pidx(S.page); if (i > 0) goPage(ORDER[i - 1], -1); });
  $('[data-page-next]').addEventListener('click', function () { var i = pidx(S.page); if (i < ORDER.length - 1) goPage(ORDER[i + 1], 1); });
  swipe($('[data-page]'), function (d) { var i = pidx(S.page) + d; if (i >= 0 && i < ORDER.length) goPage(ORDER[i], d); });

  function wireGroup(g, n) {
    g.addEventListener('click', function () { openNote(n, { from: g }); });
  }

  // ---------- Card ----------
  var slot = $('[data-card-slot]');
  function sec(label, text, cls) {
    var s = el('section', 'nt-sec' + (cls ? ' ' + cls : ''));
    s.appendChild(el('h3', null, label)); s.appendChild(el('p', null, text));
    return s;
  }
  function chip(n) {
    if (n.status === 'approved') return el('span', 'nt-chip nt-chip-ok', 'Approved');
    return el('span', 'nt-chip nt-chip-draft', n.status === 'confirm' ? 'Draft \u00b7 to confirm' : 'Draft');
  }
  function noteBody(n) {
    var f = document.createDocumentFragment();
    if (n.hear) f.appendChild(sec('What I hear', n.hear, 'nt-sec-hear'));
    if (n.words) f.appendChild(sec('In my own words', n.words));
    if (n.ponder) f.appendChild(sec('To ponder', n.ponder, 'nt-ponder'));
    return f;
  }
  function head(n, id) {
    var h = el('header', 'nt-card-head');
    var k = el('p', 'nt-kicker', n.chapter); k.appendChild(chip(n)); h.appendChild(k);
    var t = el('h2', null, n.title || ref(n)); t.id = id + '-title';
    if (n.id === 'p1-l1') {
      var w = el('span', 'nt-widen'); w.setAttribute('aria-hidden', 'true');
      w.appendChild(el('span', 'nt-widen-i', 'I')); w.appendChild(el('span', 'nt-widen-we', 'we')); t.appendChild(w);
    }
    h.appendChild(t);
    if (n.title) h.appendChild(el('p', 'nt-ref', ref(n)));
    return h;
  }
  function chipBtn(icon, label, fn, pressed) {
    var b = el('button', 'nt-chipbtn'); b.type = 'button';
    b.appendChild(svg(ICON[icon])); b.appendChild(document.createTextNode(label));
    if (pressed != null) b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    b.addEventListener('click', fn); return b;
  }
  function gatherBtn(n) {
    var on = S.gathered.indexOf(n.id) > -1;
    var b = chipBtn('star', on ? 'Gathered' : 'Gather', function () { toggleGather(n); b.setAttribute('aria-pressed', S.gathered.indexOf(n.id) > -1 ? 'true' : 'false'); b.lastChild.textContent = S.gathered.indexOf(n.id) > -1 ? 'Gathered' : 'Gather'; }, on);
    b.dataset.gatherBtn = n.id;
    return b;
  }

  function openNote(n, opts) {
    opts = opts || {};
    if (!readable(n)) return;
    S.openId = n.id; S.seen[n.id] = true;
    if (!covers(n, S.page, n.start) && !(n.endPage === S.page)) drawPage(n.page, pidx(n.page) > pidx(S.page) ? 1 : -1);
    else drawPage(S.page);
    var card = el('article', 'nt-card'); card.id = 'nt-card'; card.tabIndex = -1;
    card.setAttribute('aria-labelledby', 'nt-card-title');
    card.appendChild(head(n, 'nt-card'));
    var acts = el('div', 'nt-card-actions');
    acts.appendChild(gatherBtn(n));
    acts.appendChild(chipBtn('link', 'Copy link', function () { copy(location.href.split('#')[0] + '#' + n.id, 'Link copied'); }));
    card.appendChild(acts);
    var body = el('div', 'nt-card-body');
    if (S.reflect && !S.revealed[n.id]) body.appendChild(reflectPanel(n, body));
    else { body.appendChild(noteBody(n)); body.appendChild(thinkBox(n)); }
    card.appendChild(body);
    card.appendChild(cardNav(n));
    slot.textContent = ''; slot.appendChild(card);
    swipe(card, function (d) { step(d); });
    if (!reduceMotion) {
      var from = opts.from;
      if (from && window.innerWidth >= 900) { var a = from.getBoundingClientRect(), b = slot.getBoundingClientRect(); card.style.setProperty('--lift-y', Math.max(-90, Math.min(90, (a.top - b.top) * 0.3)) + 'px'); }
      card.classList.add('nt-lift');
    }
    if (history.replaceState) history.replaceState(null, '', '#' + n.id);
    drawRail(); railCurrent(); progress();
    if (window.innerWidth < 900 && opts.scroll !== false) scrollToEl(card);
    if (opts.focus) card.focus({ preventScroll: true });
  }

  function reflectPanel(n, body) {
    var w = el('div', 'nt-reflect');
    var ol = el('ol');
    ol.appendChild(el('li', null, 'Open your book to ' + ref(n, false) + '.'));
    var li2 = el('li'); li2.appendChild(document.createTextNode('Read it slowly, then sit with it.'));
    var sit = el('div', 'nt-sit');
    var ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ring.setAttribute('class', 'nt-ring'); ring.setAttribute('viewBox', '0 0 34 34'); ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<circle class="bg" cx="17" cy="17" r="14"/><circle class="fg" cx="17" cy="17" r="14"/>';
    var sb = el('button', 'nt-btn nt-btn-quiet', 'Sit quietly for a minute'); sb.type = 'button';
    sb.addEventListener('click', function () {
      var fg = ring.querySelector('.fg'), t0 = Date.now(); sb.disabled = true; sb.textContent = 'Sitting quietly\u2026';
      var iv = setInterval(function () {
        var f = Math.min(1, (Date.now() - t0) / 60000); fg.style.strokeDashoffset = 88 - 88 * f;
        if (f >= 1 || !document.body.contains(ring)) { clearInterval(iv); sb.textContent = 'A minute well spent'; }
      }, 500);
    });
    sit.appendChild(ring); sit.appendChild(sb); li2.appendChild(el('br')); li2.appendChild(sit);
    ol.appendChild(li2);
    var li3 = el('li', null, 'What do you hear in it? Jot it down if you like.');
    ol.appendChild(li3);
    w.appendChild(ol);
    w.appendChild(thinkBox(n));
    var rw = el('div', 'nt-reveal-wrap');
    var rb = el('button', 'nt-btn', 'Show what I hear'); rb.type = 'button';
    rb.addEventListener('click', function () {
      S.revealed[n.id] = true;
      var keep = w.querySelector('.nt-think');
      body.textContent = '';
      var rev = el('div', 'nt-revealed'); rev.appendChild(noteBody(n)); body.appendChild(rev);
      body.appendChild(keep);
      var first = rev.querySelector('h3'); if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
    });
    rw.appendChild(rb); w.appendChild(rw);
    return w;
  }

  function thinkBox(n) {
    var t = el('div', 'nt-think');
    var lab = el('label', null, 'Your thoughts'); lab.htmlFor = 'th-' + n.id;
    var ta = el('textarea'); ta.id = 'th-' + n.id; ta.rows = 3; ta.value = S.thoughts[n.id] || '';
    ta.setAttribute('aria-describedby', 'thn-' + n.id);
    ta.addEventListener('input', function () { S.thoughts[n.id] = ta.value; });
    var note = el('p', 'nt-think-note', 'Stays on this page while it’s open. Not saved or sent anywhere.'); note.id = 'thn-' + n.id;
    t.appendChild(lab); t.appendChild(ta); t.appendChild(note);
    return t;
  }

  function cardNav(n) {
    var list = notes(), i = list.indexOf(n);
    var nav = el('div', 'nt-card-nav');
    var pv = el('button', 'nt-btn nt-btn-quiet', '\u2190 Previous'); pv.type = 'button'; pv.disabled = i <= 0;
    pv.addEventListener('click', function () { step(-1, true); });
    var nx = el('button', 'nt-btn nt-btn-quiet', 'Next \u2192'); nx.type = 'button'; nx.disabled = i >= list.length - 1;
    nx.addEventListener('click', function () { step(1, true); });
    if (i > 0) pv.setAttribute('aria-label', 'Previous note: ' + ref(list[i - 1], false));
    if (i < list.length - 1) nx.setAttribute('aria-label', 'Next note: ' + ref(list[i + 1], false));
    nav.appendChild(pv); nav.appendChild(el('span', 'nt-card-pos', (i + 1) + ' of ' + list.length)); nav.appendChild(nx);
    return nav;
  }
  function step(d, focus) {
    var list = notes(), cur = byId(S.openId), i = cur ? list.indexOf(cur) : -1;
    if (i < 0) { var first = list.filter(function (n) { return n.page === S.page || n.endPage === S.page; })[0] || list[0]; openNote(first, { focus: focus }); return; }
    var nx = list[i + d]; if (nx) openNote(nx, { focus: focus, scroll: false });
  }

  function scrollToEl(node) {
    var off = $('.nt-top').offsetHeight + (window.innerWidth >= 761 ? 80 : 12);
    window.scrollTo({ top: node.getBoundingClientRect().top + window.pageYOffset - off, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function copy(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(msg); }, function () { toast(text); });
    else toast(text);
  }

  // ---------- Swipe ----------
  function swipe(node, fn) {
    var x0 = null, y0 = 0;
    node.addEventListener('touchstart', function (e) { if (e.target.closest('textarea, input')) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    node.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) fn(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  // ---------- Search / Go to ----------
  var q = $('#nt-q'), results = $('#nt-results'), active = -1, items = [];
  var ROMAN = { vii: 1, viii: 1, ix: 1, x: 1, xi: 1, xii: 1 };
  function parseRef(s) {
    var m = s.toLowerCase().replace(/\bp(age|g)?\.?\s*/g, '').match(/^\s*(\d+|[ivx]+)\s*(?:[,:.\s]\s*(?:l(ine)?s?\.?\s*)?(\d+))?\s*$/);
    if (!m) return null;
    var p = m[1]; if (!PAGE[p] && !ROMAN[p]) return { bad: p };
    return { page: p, line: m[3] ? +m[3] : null };
  }
  function nearest(p, l) {
    var x = pos(p, l), best = null, bd = Infinity;
    notes().forEach(function (n) { var a = pos(n.page, n.start), z = pos(n.endPage, n.end), d = x < a ? a - x : x > z ? x - z : 0; if (d < bd) { bd = d; best = n; } });
    return best;
  }
  function snippet(text, terms) {
    var low = text.toLowerCase(), i = -1;
    terms.forEach(function (t) { var j = low.indexOf(t); if (j > -1 && (i < 0 || j < i)) i = j; });
    var start = Math.max(0, i - 50), s = (start > 0 ? '\u2026' : '') + text.slice(start, start + 150) + (start + 150 < text.length ? '\u2026' : '');
    var frag = document.createDocumentFragment(), lowS = s.toLowerCase(), k = 0;
    while (k < s.length) {
      var hit = -1, len = 0;
      terms.forEach(function (t) { var j = lowS.indexOf(t, k); if (j > -1 && (hit < 0 || j < hit)) { hit = j; len = t.length; } });
      if (hit < 0) { frag.appendChild(document.createTextNode(s.slice(k))); break; }
      frag.appendChild(document.createTextNode(s.slice(k, hit)));
      frag.appendChild(el('mark', null, s.slice(hit, hit + len))); k = hit + len;
    }
    return frag;
  }
  function search(s) {
    var out = [], r = parseRef(s);
    if (r && r.bad) { out.push({ empty: 'There’s no page ' + r.bad + ' in these notes yet. They cover ' + coverage() + '.' }); return out; }
    else if (r) {
      var n = r.line ? at(r.page, r.line) : notes().filter(function (x) { return x.page === r.page; })[0];
      if (n && readable(n)) out.push({ note: n, label: 'Go to ' + ref(n, false), text: n.title || n.hear });
      else {
        var near = nearest(r.page, r.line || 1);
        var why = n && n.status === 'soon' ? 'Notes for these lines are still to come.' : 'No notes here yet. The road continues.';
        out.push({ page: r.page, label: 'Open page ' + r.page, text: why });
        if (near) out.push({ note: near, label: 'Nearest note: ' + ref(near, false), text: near.title || near.hear });
      }
      return out;
    }
    var terms = s.toLowerCase().split(/\s+/).filter(function (t) { return t.length > 1; });
    if (!terms.length) return out;
    notes().forEach(function (n) {
      var hay = [n.title, n.hear, n.words, n.ponder].join(' \u2022 ');
      var low = hay.toLowerCase();
      if (terms.every(function (t) { return low.indexOf(t) > -1; })) {
        var score = terms.reduce(function (a, t) { return a + ((n.title + n.hear).toLowerCase().indexOf(t) > -1 ? 3 : 1); }, 0) + (n.status === 'approved' ? 1 : 0);
        out.push({ note: n, label: ref(n) + (n.title ? ' \u00b7 ' + n.title : ''), frag: snippet(hay, terms), score: score });
      }
    });
    out.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
    if (!out.length) out.push({ empty: 'Nothing in the notes matches “' + s + '” yet. Try another word, or a page and line like 2, 10.' });
    return out.slice(0, 8);
  }
  function renderResults() {
    var s = q.value.trim();
    results.textContent = ''; items = []; active = -1;
    if (!s) { closeResults(); return; }
    search(s).forEach(function (r, i) {
      var li = el('li'); li.setAttribute('role', 'option'); li.id = 'nt-r-' + i;
      if (r.empty) { li.className = 'nt-r-empty'; li.textContent = r.empty; li.setAttribute('aria-disabled', 'true'); results.appendChild(li); return; }
      li.appendChild(el('span', 'nt-r-ref', r.label));
      var t = el('span', 'nt-r-text'); if (r.frag) t.appendChild(r.frag); else t.textContent = r.text || ''; li.appendChild(t);
      li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(r); });
      results.appendChild(li); items.push({ li: li, r: r });
    });
    results.hidden = false; q.setAttribute('aria-expanded', 'true');
    if (items.length) setActive(0);
  }
  function setActive(i) {
    items.forEach(function (it, k) { it.li.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    active = i; if (items[i]) { q.setAttribute('aria-activedescendant', items[i].li.id); items[i].li.scrollIntoView({ block: 'nearest' }); }
  }
  function closeResults() { results.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); }
  function choose(r) {
    closeResults(); q.blur();
    setView('explore');
    if (r.note) openNote(r.note, { focus: true });
    else if (r.page) { goPage(r.page); toast(r.text); }
  }
  q.addEventListener('input', renderResults);
  q.addEventListener('focus', function () { if (q.value.trim()) renderResults(); });
  q.addEventListener('blur', function () { setTimeout(closeResults, 120); });
  q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) setActive((active + 1) % items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) setActive((active - 1 + items.length) % items.length); }
    else if (e.key === 'Enter') { e.preventDefault(); if (items[active]) choose(items[active].r); }
    else if (e.key === 'Escape') { q.value = ''; closeResults(); q.blur(); }
  });

  // ---------- Read through ----------
  var readBox = $('[data-read]'), toc = $('[data-toc]');
  function drawRead() {
    readBox.textContent = ''; toc.textContent = '';
    var chap = null, ul = null, seenPage = {};
    notes().forEach(function (n) {
      if (n.chapter !== chap) {
        chap = n.chapter;
        readBox.appendChild(el('h2', 'nt-chapter', chap));
        toc.appendChild(el('h3', null, chapterShort(chap)));
        ul = el('ul'); toc.appendChild(ul);
      }
      var card = el('article', 'nt-card'); card.id = 'read-' + n.id; card.dataset.page = n.page;
      card.setAttribute('aria-labelledby', 'read-' + n.id + '-title');
      card.appendChild(head(n, 'read-' + n.id));
      var acts = el('div', 'nt-card-actions');
      acts.appendChild(gatherBtn(n));
      acts.appendChild(chipBtn('page', 'Show on the page', function () { setView('explore'); openNote(n, { focus: true }); }));
      card.appendChild(acts);
      var body = el('div', 'nt-card-body');
      if (S.reflect && !S.revealed[n.id]) {
        var p = el('p', 'nt-muted', 'Read ' + ref(n, false) + ' in your book and sit with it first.');
        p.style.margin = '6px 0 14px';
        var b = el('button', 'nt-btn nt-btn-quiet', 'Show what I hear'); b.type = 'button';
        b.addEventListener('click', function () { S.revealed[n.id] = true; body.textContent = ''; var r = el('div', 'nt-revealed'); r.appendChild(noteBody(n)); body.appendChild(r); });
        body.appendChild(p); body.appendChild(b); body.style.paddingBottom = '22px';
      } else body.appendChild(noteBody(n));
      card.appendChild(body);
      readBox.appendChild(card);
      if (!seenPage[n.page]) {
        seenPage[n.page] = 1;
        var li = el('li'), a = el('a', null, n.page); a.href = '#read-' + n.id; a.dataset.page = n.page;
        a.setAttribute('aria-label', 'Page ' + n.page);
        a.addEventListener('click', function (e) { e.preventDefault(); scrollToEl(card); });
        li.appendChild(a); ul.appendChild(li);
      }
    });
    if ('IntersectionObserver' in window) {
      if (drawRead.io) drawRead.io.disconnect();
      drawRead.io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) $$('a', toc).forEach(function (a) { a.classList.toggle('is-here', a.dataset.page === e.target.dataset.page); }); });
      }, { rootMargin: '-35% 0px -60% 0px' });
      $$('.nt-card', readBox).forEach(function (c) { drawRead.io.observe(c); });
    }
  }

  // ---------- Gather ----------
  function toggleGather(n) {
    var i = S.gathered.indexOf(n.id);
    if (i > -1) { S.gathered.splice(i, 1); toast('Removed from your gathering'); }
    else { S.gathered.push(n.id); toast('Gathered \u00b7 ' + S.gathered.length + ' for your class'); }
    syncGather();
  }
  function syncGather() {
    var c = $('[data-gather-count]'); c.textContent = S.gathered.length; c.hidden = !S.gathered.length;
    $$('[data-gather-btn]').forEach(function (b) { var on = S.gathered.indexOf(b.dataset.gatherBtn) > -1; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.lastChild.textContent = on ? 'Gathered' : 'Gather'; });
    var list = $('[data-gather-list]'); list.textContent = '';
    S.gathered.forEach(function (id, i) {
      var n = byId(id), li = el('li'), mid = el('div');
      mid.appendChild(el('p', 'nt-g-ref', ref(n) + (isDraft(n) ? ' \u00b7 Draft' : '')));
      mid.appendChild(el('p', 'nt-g-text', n.title ? n.title + ': ' + n.hear : n.hear));
      var btns = el('div', 'nt-g-btns');
      [['\u2191', 'Move up', -1], ['\u2193', 'Move down', 1], ['\u00d7', 'Remove', 0]].forEach(function (d) {
        var b = el('button', null, d[0]); b.type = 'button'; b.setAttribute('aria-label', d[1] + ': ' + ref(n, false));
        if ((d[2] === -1 && i === 0) || (d[2] === 1 && i === S.gathered.length - 1)) b.disabled = true;
        b.addEventListener('click', function () {
          if (d[2] === 0) S.gathered.splice(i, 1);
          else { var j = i + d[2], t = S.gathered[j]; S.gathered[j] = id; S.gathered[i] = t; }
          syncGather();
        });
        btns.appendChild(b);
      });
      li.appendChild(mid); li.appendChild(btns); list.appendChild(li);
    });
    $('[data-gather-empty]').hidden = S.gathered.length > 0;
    $('[data-present]').disabled = $('[data-print]').disabled = $('[data-clear]').disabled = !S.gathered.length;
  }
  $('[data-gather-page1]').addEventListener('click', function () { notes().forEach(function (n) { if (n.page === '1' && S.gathered.indexOf(n.id) < 0) S.gathered.push(n.id); }); syncGather(); });
  $('[data-clear]').addEventListener('click', function () { S.gathered = []; syncGather(); toast('Gathering cleared'); });

  // Present
  var pv = $('[data-present-view]'), slide = $('[data-slide]'), si = 0, lastFocus = null;
  function presentList() { return S.gathered.length ? S.gathered.map(byId) : (S.openId ? [byId(S.openId)] : []); }
  function drawSlide() {
    var list = presentList(), n = list[si];
    slide.textContent = '';
    slide.appendChild(el('p', 'nt-s-ref', n.chapter + ' \u00b7 ' + ref(n) + (isDraft(n) ? ' \u00b7 Draft' : '')));
    if (n.title) slide.appendChild(el('h2', 'nt-s-title', n.title));
    slide.appendChild(el('p', 'nt-s-hear', n.hear));
    if (n.ponder) { var p = el('p', 'nt-s-ponder'); p.appendChild(el('span', null, 'To ponder')); p.appendChild(document.createTextNode(n.ponder)); slide.appendChild(p); }
    slide.appendChild(el('p', 'nt-s-book', 'Open Science and Health to ' + ref(n, false) + '.'));
    $('[data-present-count]').textContent = (si + 1) + ' of ' + list.length;
    var dots = $('[data-slide-dots]'); dots.textContent = '';
    list.forEach(function (_, k) { dots.appendChild(el('i', k === si ? 'on' : '')); });
    $('[data-slide-prev]').disabled = si === 0; $('[data-slide-next]').disabled = si === list.length - 1;
    if (!reduceMotion) { slide.classList.remove('is-in'); void slide.offsetWidth; slide.classList.add('is-in'); }
  }
  function present() {
    if (!presentList().length) return;
    lastFocus = document.activeElement; si = 0; pv.hidden = false; document.body.style.overflow = 'hidden'; document.body.classList.add('is-presenting');
    drawSlide(); $('[data-present-close]').focus();
  }
  function closePresent() { pv.hidden = true; document.body.classList.remove('is-presenting'); document.body.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen(); if (lastFocus) lastFocus.focus(); }
  $('[data-present]').addEventListener('click', present);
  $('[data-present-close]').addEventListener('click', closePresent);
  $('[data-present-full]').addEventListener('click', function () { if (document.fullscreenElement) document.exitFullscreen(); else if (pv.requestFullscreen) pv.requestFullscreen(); });
  $('[data-slide-prev]').addEventListener('click', function () { if (si > 0) { si--; drawSlide(); } });
  $('[data-slide-next]').addEventListener('click', function () { if (si < presentList().length - 1) { si++; drawSlide(); } });
  swipe(pv, function (d) { var j = si + d; if (j >= 0 && j < presentList().length) { si = j; drawSlide(); } });
  pv.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); $('[data-slide-next]').click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); $('[data-slide-prev]').click(); }
    else if (e.key === 'Escape') { e.preventDefault(); closePresent(); }
    else if (e.key === 'Tab') { var f = $$('button:not(:disabled)', pv); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  });

  // Print handout
  $('[data-print]').addEventListener('click', function () {
    var pr = $('[data-print-view]'); pr.textContent = '';
    pr.appendChild(el('h1', null, 'Notes Along the Way'));
    pr.appendChild(el('p', 'p-sub', 'A fellow traveler’s thoughts on Science and Health. Read each passage in the book first.'));
    S.gathered.map(byId).forEach(function (n) {
      var a = el('article');
      a.appendChild(el('p', 'p-ref', n.chapter + ' \u00b7 ' + ref(n) + (isDraft(n) ? ' \u00b7 Draft' : '')));
      if (n.title) a.appendChild(el('h2', null, n.title));
      if (n.hear) a.appendChild(el('p', null, 'What I hear: ' + n.hear));
      if (n.words) a.appendChild(el('p', null, 'In my own words: ' + n.words));
      if (n.ponder) a.appendChild(el('p', null, 'To ponder: ' + n.ponder));
      a.appendChild(el('p', null, 'Your thoughts:')); a.appendChild(el('div', 'p-lines')); a.appendChild(el('div', 'p-lines'));
      pr.appendChild(a);
    });
    var f = el('footer', null, 'Notes by Ian, shared under CC BY-SA 4.0. Not endorsed by any Christian Science church. unfoldinggood.org');
    pr.appendChild(f);
    window.print();
  });

  // ---------- Views ----------
  var tabs = $$('.nt-tab');
  function setView(v, focus) {
    S.view = v;
    tabs.forEach(function (t) {
      var on = t.id === 'tab-' + v;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) t.focus();
    });
    if (v === 'read') drawRead();
    if (v === 'gather') syncGather();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setView(t.id.slice(4)); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault(); e.stopPropagation();
      setView(tabs[(i + d + tabs.length) % tabs.length].id.slice(4), true);
    });
  });

  function progress() {
    var list = notes(), seen = list.filter(function (n) { return S.seen[n.id]; }).length;
    var p = $('[data-progress]'); p.textContent = '';
    var bar = el('span', 'nt-progress-bar'); bar.setAttribute('aria-hidden', 'true');
    var fill = el('span'); fill.style.width = (list.length ? 100 * seen / list.length : 0) + '%'; bar.appendChild(fill);
    p.appendChild(bar);
    p.appendChild(document.createTextNode(seen ? seen + ' of ' + list.length + ' notes opened' : list.length + ' notes \u00b7 ' + coverage()));
  }

  // ---------- Settings ----------
  function panel(btnSel, id) {
    var b = $(btnSel), p = document.getElementById(id);
    b.addEventListener('click', function () {
      var open = p.hidden; $$('.nt-panel').forEach(function (x) { x.hidden = true; }); $$('[aria-controls="nt-settings"], [aria-controls="nt-keys"]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
      p.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false'); measure();
    });
  }
  panel('[data-toggle-settings]', 'nt-settings');
  panel('[data-toggle-keys]', 'nt-keys');
  function radio(sel, fn) {
    $$(sel).forEach(function (b) {
      b.addEventListener('click', function () {
        $$(sel).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); fn(b);
      });
    });
  }
  radio('[data-theme-set]', function (b) { var v = b.dataset.themeSet; if (v === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', v); });
  radio('[data-size-set]', function (b) { document.documentElement.style.setProperty('--scale', b.dataset.sizeSet); });
  var rt = $('[data-reflect-toggle]'), dt = $('[data-drafts-toggle]');
  function setReflect(on) { S.reflect = on; rt.checked = on; S.revealed = {}; refresh(); toast(on ? 'Reflect first is on' : 'Reflect first is off'); }
  rt.addEventListener('change', function () { setReflect(rt.checked); });
  dt.addEventListener('change', function () {
    S.drafts = dt.checked;
    var cur = byId(S.openId); if (cur && !readable(cur)) { S.openId = null; resetCard(); }
    refresh();
  });
  function resetCard() {
    slot.textContent = '';
    var e = el('div', 'nt-card-empty'); var st = el('span', 'nt-empty-star'); st.setAttribute('aria-hidden', 'true'); e.appendChild(st);
    e.appendChild(el('p', null, 'Choose a glowing group of lines, or find a page and line above, and a note will open here.')); slot.appendChild(e);
  }
  function refresh() {
    drawRail(); drawPage(S.page); progress();
    var cur = byId(S.openId); if (cur) openNote(cur, { scroll: false });
    if (S.view === 'read') drawRead();
    syncGather();
  }

  // ---------- Keyboard ----------
  document.addEventListener('keydown', function (e) {
    if (gated() || !pv.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if ((tag === 'input' && !/checkbox|radio|button/.test(e.target.type)) || tag === 'textarea' || tag === 'select') return;
    var k = e.key;
    if (k === '/') { e.preventDefault(); q.focus(); q.select(); }
    else if (k === 'Escape') { $$('.nt-panel').forEach(function (x) { x.hidden = true; }); $$('.nt-icon-btn').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); }); measure(); }
    else if (e.target.closest && e.target.closest('[role="tablist"]')) return;
    else if (k === 'ArrowRight' || k === 'j') { if (S.view === 'explore') { e.preventDefault(); step(1, true); } }
    else if (k === 'ArrowLeft' || k === 'k') { if (S.view === 'explore') { e.preventDefault(); step(-1, true); } }
    else if (k === ']') $('[data-page-next]').click();
    else if (k === '[') $('[data-page-prev]').click();
    else if (k === 'g' || k === 'G') { var n = byId(S.openId); if (n) toggleGather(n); }
    else if (k === 'r' || k === 'R') setReflect(!S.reflect);
    else if (k === '1') setView('explore'); else if (k === '2') setView('read'); else if (k === '3') setView('gather');
    else if (k === '?') $('[data-toggle-keys]').click();
  });

  // ---------- Start ----------
  drawRail(); drawPage('1'); progress(); syncGather(); measure();
  // Three-step opening: What this is, Before You Begin, How to use (with the agreement).
  var steps = $$('[data-step]'), dots = $$('.nt-flow-dots li');
  function showStep(i) {
    steps.forEach(function (st, k) { st.hidden = k !== i; });
    dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.classList.toggle('is-done', k < i); if (k === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    var h = steps[i].querySelector('h2'); scrollToEl($('[data-flow]')); h.focus({ preventScroll: true });
  }
  steps.forEach(function (st, i) {
    $$('[data-next]', st).forEach(function (b) { b.addEventListener('click', function () { showStep(i + 1); }); });
    $$('[data-back]', st).forEach(function (b) { b.addEventListener('click', function () { showStep(i - 1); }); });
  });
  // Gentle gate: the notes stay hidden until the reader has read the framing and agreed.
  var agree = $('[data-agree]'), gateBtn = $('[data-gate-btn]');
  agree.addEventListener('change', function () { gateBtn.disabled = !agree.checked; });
  $('[data-gate]').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!agree.checked) return;
    document.body.classList.remove('is-gated');
    measure(); drawRail(); drawPage(S.page); progress();
    $$('[data-gated]').forEach(function (x) { x.classList.add('nt-opened'); });
    var h = byId(location.hash.slice(1));
    if (h && readable(h)) openNote(h, { scroll: false });
    scrollToEl($('#nt-start'));
    $('#nt-start').focus({ preventScroll: true });
  });
  window.addEventListener('hashchange', function () { if (gated()) return; var n = byId(location.hash.slice(1)); if (n && readable(n) && n.id !== S.openId) { setView('explore'); openNote(n, {}); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
})();
