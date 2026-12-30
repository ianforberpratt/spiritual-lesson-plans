// Notes Along the Way: Ian's notes beside Science and Health, laid out as margin notes.
// Contains no text from Science and Health: passages are referred to by page and line only.
// Stores nothing: no cookies, no storage, no network requests. Everything typed lives only in this page.
(function () {
  'use strict';
  var DATA = window.NOTES_DATA;
  var PAGES = DATA.pages, ALL = DATA.notes;
  var ORDER = PAGES.map(function (p) { return p.key; });
  var PAGE = {}; PAGES.forEach(function (p) { PAGE[p.key] = p; });
  var root = document.documentElement;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function svg(path) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = path; return s; }
  var ICON = {
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'
  };

  // ---------- State (in memory only) ----------
  var S = { reflect: false, drafts: true, motion: !reduceMotion, gathered: [], seen: {}, thoughts: {}, revealed: {}, cur: null };

  function pidx(k) { return ORDER.indexOf(String(k)); }
  function pos(p, l) { return pidx(p) * 1000 + l; }
  function covers(n, p, l) { var x = pos(p, l); return x >= pos(n.page, n.start) && x <= pos(n.endPage, n.end); }
  function readable(n) { return n.status !== 'soon' && (S.drafts || n.status === 'approved'); }
  function notes() { return ALL.filter(readable); }
  function byId(id) { return ALL.filter(function (n) { return n.id === id; })[0]; }
  function at(p, l) { return ALL.filter(function (n) { return covers(n, p, l); })[0]; }
  function isDraft(n) { return n.status === 'draft' || n.status === 'confirm'; }
  function ref(n, cap) {
    var s = n.start === 0 ? 'page ' + n.page + ', opening quotation' : n.endPage !== n.page ? 'page ' + n.page + ', line ' + n.start + ' to page ' + n.endPage + ', line ' + n.end
      : 'page ' + n.page + ', ' + (n.start === n.end ? 'line ' + n.start : 'lines ' + n.start + '\u2013' + n.end);
    return cap === false ? s : s.charAt(0).toUpperCase() + s.slice(1);
  }
  function coverage() { var nums = ORDER.filter(function (k) { return /^\d+$/.test(k); }); return 'pages vii\u2013xii and 1\u2013' + nums[nums.length - 1]; }
  var CHAPTERS = []; ALL.forEach(function (n) { if (CHAPTERS.indexOf(n.chapter) < 0) CHAPTERS.push(n.chapter); });
  function ci(n) { return CHAPTERS.indexOf(typeof n === 'string' ? n : n.chapter) % 4; }
  function chapterShort(c) { return c.replace(/^Chapter \w+: /, ''); }
  function chapterNum(c) { var m = c.match(/^Chapter (\w+):/); return m ? m[1] : ''; }
  function toast(msg) { var t = $('[data-toast]'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2200); }
  function gated() { return document.body.classList.contains('is-gated'); }
  function moving() { return S.motion && !reduceMotion; }
  function setMotionClass() { root.classList.toggle('has-motion', moving()); root.classList.toggle('has-lantern', moving() && finePointer); }
  setMotionClass();

  function measure() { root.style.setProperty('--top-h', $('.nt-top').offsetHeight + 'px'); }
  window.addEventListener('resize', function () { measure(); placeInk(); kick(); });

  // ---------- Build the margin-notes page ----------
  var box = $('[data-notes]');
  function split(h, text) {
    h.textContent = '';
    text.split(' ').forEach(function (word, i) {
      var w = el('span', 'w'), s = el('span', null, word); w.style.setProperty('--i', i); w.appendChild(s); h.appendChild(w);
      h.appendChild(document.createTextNode(' '));
    });
  }
  function chip(n) {
    if (n.status === 'approved') return el('span', 'nt-chip nt-chip-ok', 'Approved');
    return el('span', 'nt-chip nt-chip-draft', n.status === 'confirm' ? 'Draft \u00b7 to confirm' : 'Draft');
  }
  function act(name, icon, label, fn, pressed) {
    var b = el('button', 'nt-act'); b.type = 'button'; b.dataset.act = name;
    b.appendChild(svg(ICON[icon])); b.appendChild(el('span', null, label));
    if (pressed != null) b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    b.addEventListener('click', fn); return b;
  }
  function passage(n) {
    var a = el('article', 'nt-pass'); a.id = n.id; a.tabIndex = -1; a.dataset.page = n.page;
    a.setAttribute('aria-labelledby', n.id + '-ref');
    var main = el('div', 'nt-main');
    var r = el('p', 'nt-ref'); var link = el('a', null, ref(n)); link.href = '#' + n.id; link.id = n.id + '-ref';
    r.appendChild(link); r.appendChild(chip(n)); main.appendChild(r);
    var veil = el('div', 'nt-veil');
    veil.appendChild(el('p', null, 'Open your book to ' + ref(n, false) + '. Read it slowly and sit with it. What do you hear?'));
    var vb = el('button', 'nt-btn nt-btn-quiet', 'Show how I hear it'); vb.type = 'button';
    vb.addEventListener('click', function () { S.revealed[n.id] = true; veilState(a, n); var h = a.querySelector('.nt-hearit'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } });
    veil.appendChild(vb); main.appendChild(veil);
    if (n.title) main.appendChild(el('h3', null, n.title));
    if (n.words) { var hw = el('div', 'nt-hearit'); hw.appendChild(el('span', 'nt-mlabel', 'How I hear it')); hw.appendChild(el('p', 'nt-words', n.words)); main.appendChild(hw); }
    var acts = el('div', 'nt-acts');
    var on = S.gathered.indexOf(n.id) > -1;
    acts.appendChild(act('gather', 'star', on ? 'Gathered' : 'Gather', function (e) { toggleGather(n); var b = e.currentTarget; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }, on));
    acts.appendChild(act('link', 'link', 'Copy link', function () { copy(location.href.split('#')[0] + '#' + n.id, 'Link copied'); }));
    var think = el('div', 'nt-think'); think.hidden = !S.thoughts[n.id];
    var lab = el('label', null, 'Your thoughts'); lab.htmlFor = 'th-' + n.id;
    var ta = el('textarea'); ta.id = 'th-' + n.id; ta.rows = 3; ta.value = S.thoughts[n.id] || '';
    ta.setAttribute('aria-describedby', 'thn-' + n.id);
    ta.addEventListener('input', function () { S.thoughts[n.id] = ta.value; });
    var tn = el('p', 'nt-think-note', 'Stays on this page while it’s open. Not saved or sent anywhere.'); tn.id = 'thn-' + n.id;
    think.appendChild(lab); think.appendChild(ta); think.appendChild(tn);
    acts.appendChild(act('think', 'pen', 'Your thoughts', function (e) { think.hidden = !think.hidden; e.currentTarget.setAttribute('aria-pressed', think.hidden ? 'false' : 'true'); if (!think.hidden) ta.focus(); }, !think.hidden));
    main.appendChild(acts); main.appendChild(think);
    a.appendChild(main);
    if (n.hear || n.ponder) {
      var m = el('aside', 'nt-margin'); m.setAttribute('aria-label', 'My why');
      if (n.hear) { m.appendChild(el('span', 'nt-mlabel', 'My why')); m.appendChild(el('p', 'nt-hear', n.hear)); }
      if (n.ponder) { var p = el('p', 'nt-ponder'); p.appendChild(el('span', 'nt-mlabel', 'To ponder')); p.appendChild(document.createTextNode(n.ponder)); m.appendChild(p); }
      a.appendChild(m);
    }
    veilState(a, n);
    return a;
  }
  function veilState(a, n) {
    var veiled = S.reflect && !S.revealed[n.id];
    a.classList.toggle('is-veiled', veiled);
    $$('.nt-hearit, h3, .nt-margin', a).forEach(function (x) { if (veiled) x.setAttribute('aria-hidden', 'true'); else x.removeAttribute('aria-hidden'); });
  }
  function opener(chap, list) {
    var i = ci(chap), h = el('header', 'nt-chap-open');
    var num = chapterNum(chap);
    var big = el('span', 'nt-chap-num', num || '\u2736'); big.setAttribute('aria-hidden', 'true'); h.appendChild(big);
    h.appendChild(el('p', 'nt-chap-k', num ? 'Chapter ' + num : 'Before the chapters'));
    var t = el('h2'); t.id = 'chap-' + i; split(t, chapterShort(chap)); t.setAttribute('aria-label', chapterShort(chap)); h.appendChild(t);
    var pages = list.map(function (n) { return n.page; });
    var count = list.filter(readable).length;
    h.appendChild(el('p', 'nt-chap-meta', 'Pages ' + pages[0] + '\u2013' + pages[pages.length - 1] + ' \u00b7 ' + count + (count === 1 ? ' note' : ' notes')));
    var ln = el('span', 'nt-chap-line'); ln.setAttribute('aria-hidden', 'true'); h.appendChild(ln);
    $$('.w', t).forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
    return h;
  }
  function render() {
    box.textContent = '';
    CHAPTERS.forEach(function (chap) {
      var list = ALL.filter(function (n) { return n.chapter === chap && (readable(n) || n.status === 'soon'); });
      if (!list.length) return;
      var sec = el('section', 'nt-chap c' + ci(chap)); sec.dataset.ci = ci(chap); sec.dataset.chap = chap;
      sec.setAttribute('aria-labelledby', 'chap-' + ci(chap));
      sec.appendChild(opener(chap, list));
      list.forEach(function (n) {
        if (n.status === 'soon') { var s = el('p', 'nt-soon', 'Notes for ' + ref(n, false) + ' are still to come.'); s.dataset.page = n.page; sec.appendChild(s); }
        else sec.appendChild(passage(n));
      });
      box.appendChild(sec);
    });
    drawMap(); drawChapnav(); observe(); syncGather(); S.cur = null; kick();
  }

  // ---------- Scroll reveals ----------
  var revealIO = null, visIO = null, visible = new Set();
  function observe() {
    if (revealIO) revealIO.disconnect(); if (visIO) visIO.disconnect(); visible.clear();
    var targets = $$('.nt-pass, .nt-chap-open, .nt-soon', box);
    if (!('IntersectionObserver' in window)) { targets.forEach(function (t) { t.classList.add('is-in'); }); return; }
    revealIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    visIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      kick();
    }, { rootMargin: '10% 0px 10% 0px' });
    targets.forEach(function (t) { revealIO.observe(t); visIO.observe(t); });
    $$('.nt-chap', box).forEach(function (c) { visIO.observe(c); });
  }

  // ---------- One animation loop for scroll, parallax and the lantern ----------
  var mouse = { x: innerWidth / 2, y: innerHeight / 3, lx: innerWidth / 2, ly: innerHeight / 3, nx: 0, ny: 0 };
  var orbs = $$('[data-depth]'), lantern = $('.nt-lantern'), progLine = $('[data-progress-line]');
  var ticking = false;
  function kick() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', kick, { passive: true });
  if (finePointer) document.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; mouse.nx = e.clientX / innerWidth - .5; mouse.ny = e.clientY / innerHeight - .5; kick(); }, { passive: true });
  function frame() {
    ticking = false;
    var vh = innerHeight, sy = scrollY, docH = document.documentElement.scrollHeight - vh;
    progLine.style.setProperty('--prog', docH > 0 ? Math.min(1, sy / docH) : 0);
    var go = moving(), again = false;
    orbs.forEach(function (o) {
      var d = +o.dataset.depth;
      o.style.transform = go ? 'translate3d(' + (mouse.nx * d * -160).toFixed(1) + 'px,' + (sy * -d + mouse.ny * d * -120).toFixed(1) + 'px,0)' : '';
    });
    if (go && finePointer) {
      mouse.lx += (mouse.x - mouse.lx) * .12; mouse.ly += (mouse.y - mouse.ly) * .12;
      lantern.style.transform = 'translate3d(' + mouse.lx.toFixed(1) + 'px,' + mouse.ly.toFixed(1) + 'px,0)';
      if (Math.abs(mouse.x - mouse.lx) + Math.abs(mouse.y - mouse.ly) > 1) again = true;
    }
    if (gated()) { if (again) kick(); return; }
    var best = null, bestD = Infinity, line = vh * .36;
    visible.forEach(function (t) {
      var r = t.getBoundingClientRect();
      if (t.classList.contains('nt-chap-open')) {
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        t.style.setProperty('--p', go ? p.toFixed(3) : 0);
        t.style.setProperty('--o', Math.max(0, 1 - Math.abs(p) * 1.1).toFixed(3));
      } else if (t.classList.contains('nt-pass')) {
        if (go && innerWidth > 900) { var m = t.querySelector('.nt-margin'); if (m) m.style.setProperty('--py', (((r.top + r.height / 2) - vh / 2) / vh * -22).toFixed(1) + 'px'); }
        var d = r.top <= line && r.bottom >= line ? 0 : Math.min(Math.abs(r.top - line), Math.abs(r.bottom - line));
        if (d < bestD) { bestD = d; best = t; }
      } else if (t.classList.contains('nt-chap')) {
        var cr = t.getBoundingClientRect(); if (cr.top < vh * .5 && cr.bottom > vh * .5) setChapter(+t.dataset.ci, t.dataset.chap);
      }
    });
    if (best && best.id !== S.cur) setCurrent(best.id);
    if (again) kick();
  }

  // ---------- Where you are: folio, map, chapter nav ----------
  var folio = $('[data-folio]'), folioChap = $('[data-folio-chap]'), shownPage = 'vii', curChap = -1;
  function setChapter(i, chap) {
    if (i === curChap) return; curChap = i;
    document.body.dataset.chap = i;
    root.style.setProperty('--cc', 'var(--c' + i + ')');
    folioChap.textContent = chapterShort(chap);
    pbChap.textContent = chapterShort(chap).replace(' and Eucharist', '');
    $$('.nt-chapnav button').forEach(function (b) { b.setAttribute('aria-current', b.dataset.chap === chap ? 'true' : 'false'); });
    $$('.nt-map-ch').forEach(function (m) { m.classList.toggle('is-here', m.dataset.chap === chap); });
    placeInk();
  }
  var pbFolio = $('[data-pb-folio]'), pbChap = $('[data-pb-chap]');
  function rollOne(f, p, up) {
    f.classList.toggle('is-up', up);
    if (!moving()) { f.textContent = ''; f.appendChild(el('span', null, p)); return; }
    $$('span', f).forEach(function (x) {
      if (x.classList.contains('out')) f.removeChild(x);
      else { x.classList.remove('in'); x.classList.add('out'); setTimeout(function () { if (x.parentNode) x.parentNode.removeChild(x); }, 650); }
    });
    f.appendChild(el('span', 'in', p));
  }
  var sizer = document.createElement('canvas').getContext('2d');
  function sizePb(p) { sizer.font = getComputedStyle(pbFolio).font; pbFolio.style.width = Math.ceil(sizer.measureText(p).width + 2) + 'px'; }
  function rollFolio(p) {
    if (p === shownPage) return;
    var up = pidx(p) < pidx(shownPage); shownPage = p;
    rollOne(folio, p, up); rollOne(pbFolio, p, up);
    sizePb(p);
  }
  var hashT = null;
  function setCurrent(id) {
    var prev = S.cur && document.getElementById(S.cur); if (prev) prev.classList.remove('is-current');
    S.cur = id; S.seen[id] = true;
    var a = document.getElementById(id); a.classList.add('is-current');
    var n = byId(id);
    rollFolio(n.page);
    setChapter(ci(n), n.chapter);
    var t = $('.nt-ticks i.is-cur'); if (t) t.classList.remove('is-cur');
    var tk = $('.nt-ticks i[data-id="' + id + '"]'); if (tk) tk.classList.add('is-cur', 'is-seen');
    var list = notes(), seen = list.filter(function (x) { return S.seen[x.id]; }).length;
    $('[data-seen]').textContent = seen + ' of ' + list.length + ' notes read';
    clearTimeout(hashT); hashT = setTimeout(function () { if (history.replaceState && S.cur) { try { history.replaceState(null, '', '#' + S.cur); } catch (err) { /* a translated copy may not allow it */ } } }, 400);
  }
  function drawMap() {
    var map = $('[data-map]'); map.textContent = '';
    CHAPTERS.forEach(function (chap) {
      var list = ALL.filter(function (n) { return n.chapter === chap && (readable(n) || n.status === 'soon'); });
      if (!list.length) return;
      var g = el('div', 'nt-map-ch c' + ci(chap)); g.dataset.chap = chap;
      var b = el('button', null, chapterShort(chap)); b.type = 'button';
      b.addEventListener('click', function () { goChapter(chap); });
      g.appendChild(b);
      var ticks = el('div', 'nt-ticks'); ticks.setAttribute('aria-hidden', 'true');
      list.forEach(function (n) {
        var i = el('i'); i.dataset.id = n.id;
        if (n.status === 'soon') { i.className = 'is-soon'; i.title = ref(n) + ': still to come'; }
        else { if (S.seen[n.id]) i.className = 'is-seen'; i.title = ref(n) + (n.title ? ' \u00b7 ' + n.title : ''); i.addEventListener('click', function () { goTo(n.id); }); }
        ticks.appendChild(i);
      });
      g.appendChild(ticks); map.appendChild(g);
    });
  }
  function drawChapnav() {
    var t = $('[data-chapnav]'); t.textContent = '';
    CHAPTERS.forEach(function (chap) {
      var b = el('button', null, chapterShort(chap).replace(' and Eucharist', '')); b.type = 'button'; b.dataset.chap = chap;
      b.setAttribute('aria-current', 'false');
      b.addEventListener('click', function () { goChapter(chap); });
      t.appendChild(b);
    });
    placeInk();
  }
  function placeInk() {
    var ink = $('[data-chapnav-ink]'), b = $('.nt-chapnav button[aria-current="true"]');
    if (!b) { ink.style.width = '0'; return; }
    ink.style.width = (b.offsetWidth - 24) + 'px'; ink.style.transform = 'translateX(' + (b.offsetLeft + 12) + 'px)';
    var nav = $('.nt-chapnav'); if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: b.offsetLeft - 20, behavior: moving() ? 'smooth' : 'auto' });
  }
  function goChapter(chap) { var s = $('.nt-chap[data-chap="' + chap.replace(/"/g, '') + '"]'); if (s) scrollToEl(s, -10); }

  function scrollToEl(node, extra) {
    var off = $('.nt-top').offsetHeight + 24 + (extra || 0);
    window.scrollTo({ top: node.getBoundingClientRect().top + pageYOffset - off, behavior: moving() ? 'smooth' : 'auto' });
  }
  function goTo(id, focus) {
    var n = byId(id); if (!n || !readable(n)) return;
    var a = document.getElementById(id); if (!a) return;
    a.classList.add('is-in');
    scrollToEl(a);
    a.classList.remove('is-flash'); void a.offsetWidth; a.classList.add('is-flash');
    setTimeout(function () { a.classList.remove('is-flash'); }, 1900);
    if (focus !== false) a.focus({ preventScroll: true });
  }
  function step(d) {
    var list = notes(), cur = byId(S.cur), i = cur ? list.indexOf(cur) : -1;
    var nx = list[Math.max(0, Math.min(list.length - 1, i + d))]; if (nx) goTo(nx.id);
  }
  function stepPage(d) {
    var cur = byId(S.cur) || notes()[0], i = pidx(cur.page);
    var list = notes(), target = d > 0 ? list.filter(function (n) { return pidx(n.page) > i; })[0] : list.filter(function (n) { return pidx(n.page) < i; }).filter(function (n, k, arr) { return n.page === arr[arr.length - 1].page; })[0];
    if (target) goTo(target.id);
  }
  function copy(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(msg); }, function () { toast(text); });
    else toast(text);
  }

  // ---------- Cursor: soft spotlight on the passage, gentle pull on buttons ----------
  if (finePointer) {
    box.addEventListener('mousemove', function (e) {
      var a = e.target.closest('.nt-pass'); if (!a) return;
      var r = a.getBoundingClientRect(); a.style.setProperty('--mx', (e.clientX - r.left) + 'px'); a.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    document.addEventListener('mousemove', function (e) {
      if (!moving()) return;
      var b = e.target.closest && e.target.closest('.nt-btn:not(:disabled), .nt-icon-btn, .nt-round:not(:disabled)');
      if (magnet.el && magnet.el !== b) { magnet.el.style.translate = ''; magnet.el = null; }
      if (!b) return;
      var r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.translate = (dx * .18).toFixed(1) + 'px ' + (dy * .24).toFixed(1) + 'px'; magnet.el = b;
    }, { passive: true });
  }
  var magnet = { el: null };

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
        out.push({ empty: n && n.status === 'soon' ? 'Notes for these lines are still to come.' : 'No notes here yet.' });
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
  function choose(r) { closeResults(); q.blur(); closeSearchRow(); if (r.note) goTo(r.note.id); }
  var sBtn = $('[data-toggle-search]'), top = $('.nt-top');
  sBtn.addEventListener('click', function () { var on = !top.classList.contains('is-searching'); top.classList.toggle('is-searching', on); sBtn.setAttribute('aria-expanded', on ? 'true' : 'false'); measure(); if (on) q.focus(); });
  function closeSearchRow() { if (top.classList.contains('is-searching')) { top.classList.remove('is-searching'); sBtn.setAttribute('aria-expanded', 'false'); measure(); } }
  q.addEventListener('input', renderResults);
  q.addEventListener('focus', function () { if (q.value.trim()) renderResults(); });
  q.addEventListener('blur', function () { setTimeout(closeResults, 120); });
  q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) setActive((active + 1) % items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) setActive((active - 1 + items.length) % items.length); }
    else if (e.key === 'Enter') { e.preventDefault(); if (items[active]) choose(items[active].r); }
    else if (e.key === 'Escape') { q.value = ''; closeResults(); q.blur(); }
  });

  // ---------- Gather ----------
  var drawer = $('[data-drawer]'), gBtn = $('[data-open-gather]'), drawerFrom = null;
  function toggleGather(n) {
    var i = S.gathered.indexOf(n.id);
    if (i > -1) { S.gathered.splice(i, 1); toast('Removed from your gathering'); }
    else { S.gathered.push(n.id); toast('Gathered \u00b7 ' + S.gathered.length + ' for your class'); var c = $('[data-gather-count]'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    syncGather();
  }
  function syncGather() {
    var c = $('[data-gather-count]'); c.textContent = S.gathered.length; c.hidden = !S.gathered.length;
    $$('[data-act="gather"]').forEach(function (b) { var id = b.closest('.nt-pass').id, on = S.gathered.indexOf(id) > -1; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.lastChild.textContent = on ? 'Gathered' : 'Gather'; });
    var list = $('[data-gather-list]'); list.textContent = '';
    S.gathered.forEach(function (id, i) {
      var n = byId(id), li = el('li'), go = el('button', 'nt-g-go'); go.type = 'button';
      go.appendChild(el('span', 'nt-g-ref', ref(n) + (isDraft(n) ? ' \u00b7 Draft' : '')));
      go.appendChild(el('span', 'nt-g-text', n.title ? n.title + ': ' + n.hear : n.hear));
      go.addEventListener('click', function () { closeDrawer(false); goTo(id); });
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
      li.appendChild(go); li.appendChild(btns); list.appendChild(li);
    });
    $('[data-gather-empty]').hidden = S.gathered.length > 0;
    $('[data-present]').disabled = $('[data-print]').disabled = $('[data-clear]').disabled = !S.gathered.length;
  }
  function openDrawer() { drawerFrom = document.activeElement; drawer.hidden = false; gBtn.setAttribute('aria-expanded', 'true'); syncGather(); $('[data-close-gather]').focus(); }
  function closeDrawer(restore) { drawer.hidden = true; gBtn.setAttribute('aria-expanded', 'false'); if (restore !== false && drawerFrom) drawerFrom.focus(); }
  gBtn.addEventListener('click', function () { if (drawer.hidden) openDrawer(); else closeDrawer(); });
  $('[data-close-gather]').addEventListener('click', function () { closeDrawer(); });
  $('[data-gather-page1]').addEventListener('click', function () { notes().forEach(function (n) { if (n.page === '1' && S.gathered.indexOf(n.id) < 0) S.gathered.push(n.id); }); syncGather(); });
  $('[data-clear]').addEventListener('click', function () { S.gathered = []; syncGather(); toast('Gathering cleared'); });

  // Present
  var pv = $('[data-present-view]'), slide = $('[data-slide]'), si = 0, lastFocus = null;
  function presentList() { return S.gathered.map(byId); }
  function drawSlide() {
    var list = presentList(), n = list[si];
    slide.textContent = '';
    slide.appendChild(el('p', 'nt-s-ref', n.chapter + ' \u00b7 ' + ref(n) + (isDraft(n) ? ' \u00b7 Draft' : '')));
    if (n.title) slide.appendChild(el('h2', 'nt-s-title', n.title));
    if (n.words) { var w = el('div', 'nt-s-block'); w.appendChild(el('span', 'nt-s-label', 'How I hear it')); w.appendChild(el('p', 'nt-s-words', n.words)); slide.appendChild(w); }
    if (n.hear) { var y = el('div', 'nt-s-block'); y.appendChild(el('span', 'nt-s-label', 'My why')); y.appendChild(el('p', 'nt-s-hear', n.hear)); slide.appendChild(y); }
    if (n.ponder) { var p = el('p', 'nt-s-ponder'); p.appendChild(el('span', null, 'To ponder')); p.appendChild(document.createTextNode(n.ponder)); slide.appendChild(p); }
    slide.appendChild(el('p', 'nt-s-book', 'Open Science and Health to ' + ref(n, false) + '.'));
    $('[data-present-count]').textContent = (si + 1) + ' of ' + list.length;
    var dots = $('[data-slide-dots]'); dots.textContent = '';
    list.forEach(function (_, k) { dots.appendChild(el('i', k === si ? 'on' : '')); });
    $('[data-slide-prev]').disabled = si === 0; $('[data-slide-next]').disabled = si === list.length - 1;
    if (moving()) { slide.classList.remove('is-in'); void slide.offsetWidth; slide.classList.add('is-in'); }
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
  (function swipe(node, fn) {
    var x0 = null, y0 = 0;
    node.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    node.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) fn(dx < 0 ? 1 : -1);
    }, { passive: true });
  })(pv, function (d) { var j = si + d; if (j >= 0 && j < presentList().length) { si = j; drawSlide(); } });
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
      if (n.words) a.appendChild(el('p', null, 'How I hear it: ' + n.words));
      if (n.hear) a.appendChild(el('p', null, 'My why: ' + n.hear));
      if (n.ponder) a.appendChild(el('p', null, 'To ponder: ' + n.ponder));
      a.appendChild(el('p', null, 'Your thoughts:')); a.appendChild(el('div', 'p-lines')); a.appendChild(el('div', 'p-lines'));
      pr.appendChild(a);
    });
    pr.appendChild(el('footer', null, 'Notes by Ian, shared under CC BY-SA 4.0. Not endorsed by any Christian Science church. unfoldinggood.org'));
    window.print();
  });

  // ---------- Settings ----------
  function panel(btnSel, id) {
    var b = $(btnSel), p = document.getElementById(id);
    b.addEventListener('click', function () {
      var open = p.hidden; $$('.nt-panel').forEach(function (x) { x.hidden = true; }); $$('[data-toggle-settings], [data-toggle-keys], [data-toggle-lang]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
      p.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false'); measure();
    });
  }
  panel('[data-toggle-settings]', 'nt-settings');
  panel('[data-toggle-keys]', 'nt-keys');
  panel('[data-toggle-lang]', 'nt-lang');
  // Languages: plain links to Google Translate. Nothing loads from Google unless a reader chooses a language.
  (function () {
    var page = 'https://www.unfoldinggood.org/notes-along-the-way';
    var LANGS = [['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['pt', 'Português'], ['it', 'Italiano'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['ru', 'Русский'], ['uk', 'Українська'], ['ar', 'العربية'], ['hi', 'हिन्दी'], ['zh-CN', '中文'], ['ja', '日本語'], ['ko', '한국어'], ['id', 'Bahasa Indonesia'], ['tl', 'Tagalog'], ['sw', 'Kiswahili'], ['yo', 'Yorùbá']];
    var ul = $('[data-lang-list]');
    LANGS.forEach(function (l) {
      var li = el('li'), a = el('a', null, l[1]);
      a.href = 'https://translate.google.com/translate?sl=en&tl=' + l[0] + '&hl=' + l[0] + '&u=' + encodeURIComponent(page);
      a.lang = l[0]; a.hreflang = l[0]; a.target = '_blank'; a.rel = 'noopener noreferrer';
      li.appendChild(a); ul.appendChild(li);
    });
  })();
  function radio(sel, fn) {
    $$(sel).forEach(function (b) {
      b.addEventListener('click', function () { $$(sel).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); fn(b); });
    });
  }
  radio('[data-theme-set]', function (b) { var v = b.dataset.themeSet; if (v === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', v); });
  radio('[data-size-set]', function (b) { root.style.setProperty('--scale', b.dataset.sizeSet); kick(); });
  var rt = $('[data-reflect-toggle]'), dt = $('[data-drafts-toggle]'), mt = $('[data-motion-toggle]');
  mt.checked = S.motion;
  function setReflect(on) { S.reflect = on; rt.checked = on; S.revealed = {}; $$('.nt-pass', box).forEach(function (a) { veilState(a, byId(a.id)); }); toast(on ? 'Reflect first is on' : 'Reflect first is off'); }
  rt.addEventListener('change', function () { setReflect(rt.checked); });
  dt.addEventListener('change', function () { S.drafts = dt.checked; var keep = S.cur; render(); if (keep && byId(keep) && readable(byId(keep))) goTo(keep, false); });
  mt.addEventListener('change', function () {
    S.motion = mt.checked; setMotionClass();
    if (!moving()) { orbs.forEach(function (o) { o.style.transform = ''; }); $$('.nt-margin').forEach(function (m) { m.style.removeProperty('--py'); }); if (magnet.el) { magnet.el.style.translate = ''; magnet.el = null; } }
    kick(); toast(S.motion ? 'Motion is on' : 'The page is still');
  });

  // ---------- Keyboard ----------
  document.addEventListener('keydown', function (e) {
    if (gated() && e.key === 'Escape') { $$('.nt-panel').forEach(function (x) { x.hidden = true; }); $$('[data-toggle-settings], [data-toggle-keys], [data-toggle-lang]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); }); measure(); return; }
    if (gated() || !pv.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === 'Escape') {
      if (!drawer.hidden) { closeDrawer(); return; }
      $$('.nt-panel').forEach(function (x) { x.hidden = true; }); $$('[data-toggle-settings], [data-toggle-keys], [data-toggle-lang]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); }); measure(); return;
    }
    var tag = (e.target.tagName || '').toLowerCase();
    if ((tag === 'input' && !/checkbox|radio|button/.test(e.target.type)) || tag === 'textarea' || tag === 'select') return;
    if (k === '/') { e.preventDefault(); if (getComputedStyle($('.nt-search')).display === 'none') sBtn.click(); q.focus(); q.select(); }
    else if (k === 'j' || k === 'J') { e.preventDefault(); step(1); }
    else if (k === 'k' || k === 'K') { e.preventDefault(); step(-1); }
    else if (k === ']') stepPage(1);
    else if (k === '[') stepPage(-1);
    else if (k === 'g' || k === 'G') { var n = byId(S.cur); if (n) toggleGather(n); }
    else if (k === 'l' || k === 'L') { if (drawer.hidden) openDrawer(); else closeDrawer(); }
    else if (k === 'r' || k === 'R') setReflect(!S.reflect);
    else if (k === '?') $('[data-toggle-keys]').click();
  });

  // ---------- The three-step opening and the gentle gate ----------
  measure();
  var steps = $$('[data-step]'), dots = $$('.nt-flow-dots li'), curStep = 0;
  function showStep(i) {
    var back = i < curStep; curStep = i;
    steps.forEach(function (st, k) { st.hidden = k !== i; st.classList.toggle('is-back', back); });
    dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.classList.toggle('is-done', k < i); if (k === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    var h = steps[i].querySelector('h2'); scrollToEl($('[data-flow]')); h.focus({ preventScroll: true });
  }
  steps.forEach(function (st, i) {
    $$('[data-next]', st).forEach(function (b) { b.addEventListener('click', function () { showStep(i + 1); }); });
    $$('[data-back]', st).forEach(function (b) { b.addEventListener('click', function () { showStep(i - 1); }); });
  });
  // ---------- Phone page bar: where to open your book, and a thumb-friendly way around ----------
  var pbOpen = $('[data-pb-open]'), sheet = $('[data-pagesheet]');
  function closeSheet() { sheet.hidden = true; pbOpen.setAttribute('aria-expanded', 'false'); }
  $('[data-pb-prev]').addEventListener('click', function () { closeSheet(); step(-1); });
  $('[data-pb-next]').addEventListener('click', function () { closeSheet(); step(1); });
  pbOpen.addEventListener('click', function () {
    var open = sheet.hidden; sheet.hidden = !open; pbOpen.setAttribute('aria-expanded', String(open));
    if (!open) return;
    var ul = $('[data-pb-chapters]'); ul.textContent = '';
    var cur = byId(S.cur);
    CHAPTERS.forEach(function (chap, i) {
      var li = el('li'), b = el('button', 'c' + (i % 4), chapterShort(chap)); b.type = 'button';
      if (cur && cur.chapter === chap) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { closeSheet(); goChapter(chap); });
      li.appendChild(b); ul.appendChild(li);
    });
    var f = $('button', ul); if (f) f.focus();
  });
  document.addEventListener('click', function (e) { if (!sheet.hidden && !sheet.contains(e.target) && !pbOpen.contains(e.target)) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { closeSheet(); pbOpen.focus(); } });
  function typing(t) { return t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !/checkbox|radio|button|submit/.test(t.type))); }
  document.addEventListener('focusin', function (e) { document.body.classList.toggle('is-typing', !!typing(e.target)); });
  document.addEventListener('focusout', function () { setTimeout(function () { if (!typing(document.activeElement)) document.body.classList.remove('is-typing'); }, 0); });

  var agree = $('[data-agree]'), gateBtn = $('[data-gate-btn]');
  agree.addEventListener('change', function () { gateBtn.disabled = !agree.checked; });
  $('[data-gate]').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!agree.checked) return;
    document.body.classList.remove('is-gated');
    measure(); render(); sizePb(shownPage);
    var h = byId(location.hash.slice(1));
    if (h && readable(h)) requestAnimationFrame(function () { goTo(h.id); });
    else { scrollToEl($('#nt-start')); $('#nt-start').focus({ preventScroll: true }); }
  });
  window.addEventListener('hashchange', function () { if (gated()) return; var id = location.hash.slice(1); if (id !== S.cur && byId(id)) goTo(id); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); placeInk(); });
  kick();
})();
