/* Honest Questions CS — renders the posts from series.json and posts/<id>.html, and the navigation.
 *
 * A post is live when BOTH are true:
 *   1. its publishAt time has passed, and
 *   2. posts/<id>.html exists (that file is the post body).
 * So "flipping" a post is: write posts/<id>.html, add it to series.json. It appears at its
 * scheduled time with no rebuild. Until then, series parts show as Coming soon; follow-ups
 * ("kind": "followup") stay hidden unless "teaser" is true.
 *
 * Navigation (built here, so the page still reads top to bottom without JavaScript):
 *   - the series map in the masthead ("In this series"), with read / new / coming states
 *   - a compact bar that appears once the map scrolls away: where you are, progress in this post,
 *     and an "All posts" button that opens the same list as a sheet
 *   - a sidebar list on wide screens, with the current post highlighted
 *   - previous / next links at the end of every post
 * "Read" and "where you left off" are kept in this browser only (localStorage). Nothing is sent.
 *
 * Testing helpers (query string):
 *   ?asof=2026-11-25T19:00:00-06:00   pretend it is that moment
 *   ?asof=all                         pretend every scheduled time has passed
 */
(function () {
  "use strict";

  var params = new URLSearchParams(location.search);
  var asof = params.get("asof");
  var now = new Date();
  if (asof === "all") now = new Date("2100-01-01T00:00:00Z");
  else if (asof && !isNaN(new Date(asof))) now = new Date(asof);

  var TZ = "America/Chicago";
  var BASE = window.HQ_BASE || "";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fmtDate(d) {
    return new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long", month: "long", day: "numeric" }).format(d);
  }
  function fmtShort(d) {
    return new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short", day: "numeric" }).format(d);
  }
  function fmtWeekday(d) {
    return new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" }).format(d);
  }
  function fmtTime(d) {
    var t = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(d);
    return t.replace(":00", "").replace(/\s/g, " ") + " Central";
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function countWords(node) {
    var t = node ? node.textContent.trim() : "";
    return t ? t.split(/\s+/).length : 0;
  }

  /* ---------- This-device memory (never sent anywhere) ---------- */
  var store = {
    get: function (k, fallback) {
      try { var v = window.localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set: function (k, v) {
      try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode etc. */ }
    }
  };
  var readList = store.get("hqcs.read", []);
  if (!Array.isArray(readList)) readList = [];
  var lastId = store.get("hqcs.last", null);
  var returning = readList.length > 0 || !!lastId;
  function isRead(id) { return readList.indexOf(id) !== -1; }

  var cfg = null;
  var mount = document.getElementById("installments");
  var live = { preview: true };
  var words = {};
  var byId = {};

  fetch(BASE + "series.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("series.json " + r.status); return r.json(); })
    .then(function (c) { cfg = c; c.installments.forEach(function (i) { byId[i.id] = i; }); return build(c); })
    .then(function () { setupFeedback(); setupInvite(); enhancePosts(); buildNav(); setupReveal(); jumpToHash(); })
    .catch(function (e) { console.error("Honest Questions:", e); });

  function kind(i) { return i.kind || (i.id === "preview" ? "preview" : "part"); }
  function parts() { return cfg.installments.filter(function (i) { return kind(i) === "part"; }); }
  function shortLabel(i) {
    var k = kind(i);
    if (k === "preview") return "Preview";
    if (k === "followup") return i.short || "Follow-up";
    return "Part " + i.id;
  }
  function positionLabel(i) { return kind(i) === "part" ? "Part " + i.id + " of " + parts().length : shortLabel(i); }
  function badge(i) { var k = kind(i); return k === "preview" ? "P" : k === "followup" ? "✦" : i.id; }
  function accent(i) { var k = kind(i); return k === "followup" ? "followup" : i.id; }
  function shown(i) { return live[i.id] || (kind(i) !== "followup" ? i.teaser !== false : i.teaser === true); }

  function build(c) {
    var items = c.installments.filter(function (i) { return !i.inline; });
    words.preview = countWords(document.querySelector("#post-preview .post-body"));
    return Promise.all(items.map(function (item) { return loadBody(item); })).then(function (bodies) {
      items.forEach(function (item, idx) {
        var when = new Date(item.publishAt);
        var body = bodies[idx];
        live[item.id] = now >= when && body != null;
        if (!live[item.id]) return;
        var post = livePost(item, when, body);
        words[item.id] = countWords(post.querySelector(".post-body"));
        if (kind(item) === "followup") {
          post.classList.add("is-followup");
          var box = document.getElementById("followups");
          box.appendChild(post);
          box.hidden = false;
        } else {
          var slot = document.getElementById("post-" + item.id);
          if (slot) slot.replaceWith(post); else mount.appendChild(post);
        }
      });
      lightBridge(items);
      setupCountdown(items);
    });
  }

  function loadBody(item) {
    return fetch(BASE + "posts/" + item.id + ".html", { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) return null;
        var type = r.headers.get("content-type") || "";
        // Some hosts answer a missing file with the home page; ignore that.
        if (type.indexOf("html") === -1) return null;
        return r.text();
      })
      .then(function (t) {
        if (t == null || /<title>Honest Questions CS<\/title>/.test(t) || !t.trim()) return null;
        return t;
      })
      .catch(function () { return null; });
  }

  function livePost(item, when, html) {
    var a = el("article", "post reveal");
    a.id = "post-" + item.id;
    a.setAttribute("data-post", item.id);
    a.appendChild(el("p", "post-kicker", item.label + " · " + fmtDate(when) + " · " + fmtTime(when)));
    a.appendChild(el("h2", "post-title", item.title || item.label));
    var b = el("div", "post-body");
    b.innerHTML = html; // our own file, same origin
    b.querySelectorAll("a[data-hq]").forEach(function (l) { l.href = BASE + l.getAttribute("data-hq"); });
    a.appendChild(b);
    return a;
  }

  /* The bridge: one arch per series post, and a keystone above it for the follow-ups. */
  function lightBridge(items) {
    var anyFollow = false;
    items.forEach(function (item) {
      if (!live[item.id]) return;
      if (kind(item) === "followup") { anyFollow = true; return; }
      var arc = document.querySelector(".arc-" + item.id);
      if (arc) arc.classList.add("on");
    });
    var ks = document.querySelector(".keystone");
    if (ks && anyFollow) ks.classList.add("on");
  }

  /* "Next post in 1 day, 20 hours": ticks once a minute. Honors ?asof for testing. */
  function setupCountdown(items) {
    var out = document.getElementById("next-post");
    if (!out) return;
    var next = null;
    items.forEach(function (item) { if (!live[item.id] && !next && shown(item)) next = item; });
    if (!next) { out.textContent = ""; return; }
    var start = Date.now(), base = now.getTime();
    var when = new Date(next.publishAt);
    var name = next.title || next.label;
    function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
    function tick() {
      var ms = when.getTime() - (base + Date.now() - start);
      var txt;
      if (ms <= 0) txt = "The next post is coming shortly: " + name;
      else {
        var m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
        var left = d >= 1 ? plural(d, "day") + (h ? ", " + plural(h, "hour") : "") : h >= 1 ? plural(h, "hour") + (m % 60 ? ", " + plural(m % 60, "minute") : "") : plural(Math.max(m, 1), "minute");
        txt = "Next post in " + left + ": " + name + " (" + fmtDate(when) + ", " + fmtTime(when) + ")";
      }
      out.textContent = txt;
    }
    tick();
    setInterval(tick, 60000);
  }

  /* ================= Navigation ================= */

  var navLists = [];       // every rendered list (map, sheet, rail) so states stay in sync
  var currentId = null;

  function chipFor(i) {
    if (!live[i.id]) return { text: "Coming " + fmtWeekday(new Date(i.publishAt)), cls: "chip-soon" };
    if (isRead(i.id)) return { text: "Read", cls: "chip-read" };
    if (!returning && i.id === "preview") return { text: "Start here", cls: "chip-start" };
    if (returning) return { text: "New", cls: "chip-new" };
    return { text: "", cls: "" };
  }

  function metaFor(i) {
    var bits = [shortLabel(i), fmtShort(new Date(i.publishAt))];
    if (live[i.id] && words[i.id] > 50) bits.push(Math.max(1, Math.round(words[i.id] / 200)) + " min");
    return bits.join(" · ");
  }

  function navItem(i) {
    var li = el("li", "nav-item " + (live[i.id] ? "is-live" : "is-soon"));
    li.setAttribute("data-nav-id", i.id);
    li.setAttribute("data-c", accent(i));
    var target = document.getElementById("post-" + i.id);
    var row = target ? el("a", "nav-row") : el("span", "nav-row");
    if (target) row.href = "#post-" + i.id;
    var num = el("span", "nav-num", badge(i));
    num.setAttribute("aria-hidden", "true");
    var text = el("span", "nav-text");
    text.appendChild(el("span", "nav-title", i.title || i.label));
    text.appendChild(el("span", "nav-meta", metaFor(i)));
    var chip = el("span", "nav-chip");
    row.appendChild(num); row.appendChild(text); row.appendChild(chip);
    li.appendChild(row);
    if (target) row.addEventListener("click", function (ev) { ev.preventDefault(); closeSheet(); goTo("#post-" + i.id); });
    return li;
  }

  function fillLists(seriesList, followList, followHead) {
    var series = cfg.installments.filter(function (i) { return kind(i) !== "followup" && shown(i); });
    var follows = cfg.installments.filter(function (i) { return kind(i) === "followup" && shown(i); });
    seriesList.textContent = "";
    series.forEach(function (i) { seriesList.appendChild(navItem(i)); });
    followList.textContent = "";
    follows.forEach(function (i) { followList.appendChild(navItem(i)); });
    followList.hidden = followHead.hidden = follows.length === 0;
    navLists.push(seriesList, followList);
  }

  function refreshStates() {
    navLists.forEach(function (list) {
      list.querySelectorAll(".nav-item").forEach(function (li) {
        var i = byId[li.getAttribute("data-nav-id")];
        var c = chipFor(i), chip = li.querySelector(".nav-chip");
        chip.textContent = c.text;
        chip.className = "nav-chip " + c.cls;
        li.classList.toggle("is-read", isRead(i.id));
        var cur = i.id === currentId;
        li.classList.toggle("is-current", cur);
        var row = li.querySelector(".nav-row");
        if (cur) row.setAttribute("aria-current", "location"); else row.removeAttribute("aria-current");
      });
    });
  }

  function numberWord(n) { return ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n] || String(n); }

  function mapStatus() {
    var out = document.getElementById("map-status");
    if (!out) return;
    var p = parts(), liveParts = p.filter(function (i) { return live[i.id]; }).length;
    var f = cfg.installments.filter(function (i) { return kind(i) === "followup" && live[i.id]; }).length;
    var txt = liveParts === p.length
      ? "Complete: a preview and " + numberWord(p.length) + " parts" + (f ? ", plus " + numberWord(f) + (f === 1 ? " follow-up" : " follow-ups") : "")
      : liveParts + " of " + p.length + " parts live";
    var liveAll = cfg.installments.filter(function (i) { return live[i.id]; });
    var readCount = liveAll.filter(function (i) { return isRead(i.id); }).length;
    if (returning && readCount) txt += " · you’ve read " + readCount + " of " + liveAll.length;
    out.textContent = txt;
  }

  /* "Pick up where you left off": the post you were in, or the next unread one after it. */
  function setupResume() {
    if (!lastId || !live[lastId] || location.hash) return;
    var order = cfg.installments.filter(function (i) { return live[i.id]; });
    var at = -1;
    order.forEach(function (i, n) { if (i.id === lastId) at = n; });
    var target = null;
    for (var n = Math.max(at, 0); n < order.length; n++) { if (!isRead(order[n].id)) { target = order[n]; break; } }
    if (!target) return;
    var a = el("a", "map-resume");
    a.href = "#post-" + target.id;
    a.appendChild(el("span", "map-resume-k", target.id === lastId ? "Pick up where you left off" : "Up next for you"));
    a.appendChild(el("span", "map-resume-t", shortLabel(target) + ": " + (target.title || target.label) + " →"));
    a.addEventListener("click", function (ev) { ev.preventDefault(); goTo("#post-" + target.id); });
    var map = document.getElementById("map");
    map.insertBefore(a, document.getElementById("next-post"));
  }

  var bar, barPos, barTitle, barFill, rail, sheet;

  function svgIcon(kindName) {
    if (kindName === "list") return '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 3.5h12M2 8h12M2 12.5h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>';
    return '<svg viewBox="0 0 40 22" aria-hidden="true" focusable="false"><path d="M3 21a17 17 0 0 1 34 0" stroke="currentColor" stroke-width="3" fill="none"/><path d="M10 21a10 10 0 0 1 20 0" stroke="#e8a94c" stroke-width="3" fill="none"/><path d="M16 21a4 4 0 0 1 8 0" stroke="#8ca37e" stroke-width="3" fill="none"/></svg>';
  }

  function makeBar() {
    bar = el("div", "hq-bar");
    bar.id = "hq-bar";
    bar.setAttribute("role", "navigation");
    bar.setAttribute("aria-label", "Where you are in the series");
    var inner = el("div", "bar-in");
    var home = el("a", "bar-home");
    home.href = "#top";
    home.setAttribute("aria-label", "Back to the top");
    home.innerHTML = svgIcon("bridge");
    home.addEventListener("click", function (ev) { ev.preventDefault(); goTo("#top"); });
    var where = el("button", "bar-where");
    where.type = "button";
    where.setAttribute("aria-haspopup", "dialog");
    barPos = el("span", "bar-pos");
    barTitle = el("span", "bar-title");
    where.appendChild(barPos); where.appendChild(barTitle);
    where.addEventListener("click", function () { openSheet(where); });
    var all = el("button", "bar-all");
    all.type = "button";
    all.setAttribute("aria-haspopup", "dialog");
    all.innerHTML = svgIcon("list") + "<span>All posts</span>";
    all.addEventListener("click", function () { openSheet(all); });
    var prog = el("div", "bar-progress");
    prog.setAttribute("aria-hidden", "true");
    barFill = el("span");
    prog.appendChild(barFill);
    inner.appendChild(home); inner.appendChild(where); inner.appendChild(all);
    bar.appendChild(inner); bar.appendChild(prog);
    var skip = document.querySelector(".skip");
    if (skip) skip.parentNode.insertBefore(bar, skip.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);
  }

  function listBlock(container, headingId) {
    var ol = el("ol", "map-list");
    var fh = el("p", "map-group", "After the series");
    fh.id = headingId;
    var ul = el("ul", "map-list map-follow");
    ul.setAttribute("aria-labelledby", headingId);
    container.appendChild(ol); container.appendChild(fh); container.appendChild(ul);
    fillLists(ol, ul, fh);
  }

  function makeSheet() {
    sheet = document.createElement("dialog");
    sheet.className = "sheet";
    sheet.setAttribute("aria-labelledby", "sheet-h");
    var inner = el("div", "sheet-in");
    inner.appendChild(el("div", "sheet-grip"));
    var head = el("div", "sheet-head");
    var h = el("h2", null, "In this series"); h.id = "sheet-h";
    var close = el("button", "sheet-close", "Close"); close.type = "button";
    close.addEventListener("click", closeSheet);
    head.appendChild(h); head.appendChild(close);
    inner.appendChild(head);
    listBlock(inner, "sheet-follow-h");
    var foot = el("div", "sheet-foot");
    var respond = el("a", "sheet-respond", "Share your thoughts →");
    respond.href = "#respond";
    respond.addEventListener("click", function (ev) { ev.preventDefault(); closeSheet(); goTo("#respond"); });
    foot.appendChild(respond);
    foot.appendChild(el("p", "sheet-note", "Your place is remembered on this device only. Nothing is sent anywhere."));
    inner.appendChild(foot);
    sheet.appendChild(inner);
    sheet.addEventListener("click", function (ev) { if (ev.target === sheet) closeSheet(); });
    document.body.appendChild(sheet);
  }
  function openSheet() {
    if (sheet && typeof sheet.showModal === "function") { refreshStates(); sheet.showModal(); }
    else goTo("#map");
  }
  function closeSheet() { if (sheet && sheet.open) sheet.close(); }

  function makeRail() {
    rail = el("aside", "rail");
    rail.setAttribute("aria-labelledby", "rail-h");
    var h = el("p", "rail-h", "In this series"); h.id = "rail-h";
    rail.appendChild(h);
    listBlock(rail, "rail-follow-h");
    document.body.appendChild(rail);
  }

  /* Previous / next at the end of every post. */
  function addPostNavs() {
    var order = cfg.installments.filter(function (i) { return live[i.id]; });
    var upcoming = cfg.installments.filter(function (i) { return !live[i.id] && shown(i); })[0];
    order.forEach(function (i, n) {
      var post = document.getElementById("post-" + i.id);
      if (!post) return;
      var nav = el("nav", "post-nav");
      nav.setAttribute("aria-label", "Keep reading");
      var prev = order[n - 1], next = order[n + 1];
      if (prev) nav.appendChild(pnLink(prev, "← Previous", "pn-prev"));
      if (next) nav.appendChild(pnLink(next, "Next →", "pn-next"));
      else if (upcoming) {
        var s = el("div", "pn pn-next is-soon");
        s.appendChild(el("span", "pn-dir", "Coming " + fmtDate(new Date(upcoming.publishAt))));
        s.appendChild(el("span", "pn-title", upcoming.title || upcoming.label));
        nav.appendChild(s);
      } else {
        var r = el("a", "pn pn-next pn-respond");
        r.href = "#respond";
        r.appendChild(el("span", "pn-dir", "You’re caught up"));
        r.appendChild(el("span", "pn-title", "Tell me what you think →"));
        r.addEventListener("click", function (ev) { ev.preventDefault(); goTo("#respond"); });
        nav.appendChild(r);
      }
      post.appendChild(nav);
    });
  }
  function pnLink(i, dir, cls) {
    var a = el("a", "pn " + cls);
    a.href = "#post-" + i.id;
    a.setAttribute("data-c", accent(i));
    a.appendChild(el("span", "pn-dir", dir + " · " + shortLabel(i)));
    a.appendChild(el("span", "pn-title", i.title || i.label));
    a.addEventListener("click", function (ev) { ev.preventDefault(); goTo("#post-" + i.id); });
    return a;
  }

  function goTo(hash) {
    var t = document.querySelector(hash);
    if (!t) return;
    t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
    if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
    try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
    if (history.replaceState) history.replaceState(null, "", hash === "#top" ? location.pathname + location.search : hash);
  }

  /* Bar and sidebar appear once the series map has scrolled out of view. */
  function setupReveal_bar() {
    var map = document.getElementById("map");
    function show(on) { bar.classList.toggle("is-shown", on); rail.classList.toggle("is-shown", on); }
    if (!map || !("IntersectionObserver" in window)) { show(true); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { show(!en.isIntersecting && en.boundingClientRect.top < 0); });
    }).observe(map);
  }

  /* Where am I? The post crossing the upper third of the screen is "current". */
  function setupSpy() {
    var posts = Array.prototype.slice.call(document.querySelectorAll("article.post[data-post]"));
    var respond = document.getElementById("respond");
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight, line = vh * 0.33, found = null, r = null;
      posts.forEach(function (p) { var b = p.getBoundingClientRect(); if (b.top <= line) { found = p; r = b; } });
      var id = null, pct = 0, changed = false;
      if (found && r.bottom > line * 0.5) {
        id = found.getAttribute("data-post");
        pct = Math.min(1, Math.max(0, (vh - r.top) / r.height));
        if (r.bottom <= vh * 1.02 && !isRead(id)) { readList.push(id); store.set("hqcs.read", readList); returning = true; changed = true; mapStatus(); }
        if (pct > 0.12 && lastId !== id) { lastId = id; store.set("hqcs.last", id); }
      }
      var item = id ? byId[id] : null;
      if (item) {
        barPos.textContent = positionLabel(item);
        barTitle.textContent = item.title || item.label;
        bar.setAttribute("data-c", accent(item));
      } else if (respond && respond.getBoundingClientRect().top < vh * 0.8 && found) {
        barPos.textContent = "You’re caught up";
        barTitle.textContent = "Share your thoughts, or see every post";
        bar.removeAttribute("data-c");
      } else {
        barPos.textContent = "Honest Questions CS";
        barTitle.textContent = "See every post in the series";
        bar.removeAttribute("data-c");
      }
      barFill.style.transform = "scaleX(" + (item ? pct : 0) + ")";
      if (id !== currentId || changed) { currentId = id; refreshStates(); }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  function buildNav() {
    var mapList = document.getElementById("map-list");
    fillLists(mapList, document.getElementById("map-follow"), document.getElementById("map-follow-h"));
    makeBar();
    makeSheet();
    makeRail();
    addPostNavs();
    mapStatus();
    setupResume();
    refreshStates();
    document.documentElement.classList.add("has-nav");
    setupReveal_bar();
    setupSpy();
  }

  /* Links like p/3 redirect to #post-3, which may only exist after the posts load. */
  function jumpToHash() {
    if (!location.hash || location.hash.length < 2) return;
    var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!t) return;
    var land = function () { t.scrollIntoView({ behavior: "auto", block: "start" }); };
    land();
    // The audio player and resume link load a moment later and can nudge the page; settle again.
    setTimeout(land, 500);
    var moved = false;
    window.addEventListener("wheel", function () { moved = true; }, { once: true, passive: true });
    window.addEventListener("touchstart", function () { moved = true; }, { once: true, passive: true });
    setTimeout(function () { if (!moved) land(); }, 1200);
  }


  /* ---------- Per-post tools: calendar, share, listen, read time, jump links ---------- */
  function postUrl(id) { return location.origin + BASE + "p/" + id; }
  function toast(box, msg) {
    var s = box.querySelector(".tool-status");
    if (s) { s.textContent = msg; clearTimeout(s._t); s._t = setTimeout(function () { s.textContent = ""; }, 3500); }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function icsDate(d) {
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + "T" + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + "00Z";
  }
  function downloadIcs(item, when) {
    var end = new Date(when.getTime() + 30 * 60000);
    var title = "Honest Questions CS: " + (item.title || item.label);
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Honest Questions CS//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:hqcs-" + item.id + "@honestquestionscs", "DTSTAMP:" + icsDate(new Date()), "DTSTART:" + icsDate(when), "DTEND:" + icsDate(end),
      "SUMMARY:" + title.replace(/[,;]/g, " "), "DESCRIPTION:A new post is live at " + fmtTime(when) + ". Read it here: " + postUrl(item.id),
      "URL:" + postUrl(item.id), "BEGIN:VALARM", "TRIGGER:-PT10M", "ACTION:DISPLAY", "DESCRIPTION:New post in 10 minutes", "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
    var blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "honest-questions-" + item.id + ".ics";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function toolButton(label, onClick, cls) {
    var b = el("button", "tool" + (cls ? " " + cls : ""), label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }
  function sharePost(id, title, box) {
    var url = postUrl(id);
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () {});
      return;
    }
    var done = function () { toast(box, "Link copied."); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { toast(box, url); });
    else toast(box, url);
  }
  function attachAudio(node, id, tools) {
    fetch(BASE + "posts/" + id + ".mp3", { method: "HEAD", cache: "no-cache" }).then(function (r) {
      var type = r.headers.get("content-type") || "";
      if (!r.ok || type.indexOf("audio") === -1) return;
      var wrap = el("div", "audio-player");
      wrap.appendChild(el("p", "audio-label", "Listen to this post, read aloud"));
      var a = document.createElement("audio");
      a.controls = true; a.preload = "none"; a.src = BASE + "posts/" + id + ".mp3";
      a.setAttribute("aria-label", "Audio reading of this post");
      wrap.appendChild(a);
      wrap.appendChild(el("p", "audio-note", node.querySelector(".stand") ? "The full text, including “Where I stand,” is below." : "The full text is below."));
      tools.parentNode.insertBefore(wrap, tools.nextSibling);
    }).catch(function () {});
  }

  function enhancePosts() {
    document.querySelectorAll(".post, .slot").forEach(function (node) {
      var id = node.getAttribute("data-post"), item = byId[id];
      if (!id || !item) return;
      var isPost = node.classList.contains("post");
      var tools = el("div", "post-tools");
      var status = el("span", "tool-status"); status.setAttribute("role", "status");
      var title = item.title || item.label;
      if (isPost) {
        var kicker = node.querySelector(".post-kicker");
        if (kicker && words[id] > 50) kicker.textContent += " · " + Math.max(1, Math.round(words[id] / 200)) + " min read";
        var claims = node.querySelector(".test-this");
        if (claims) { claims.id = "claims-" + id; var j = el("a", "tool tool-link", "Jump to the claims ↓"); j.href = "#claims-" + id; tools.appendChild(j); }
        tools.appendChild(toolButton("Share", function () { sharePost(id, title, tools); }));
        tools.appendChild(status);
        var h2 = node.querySelector(".post-title");
        if (h2 && h2.nextSibling) h2.parentNode.insertBefore(tools, h2.nextSibling);
        attachAudio(node, id, tools);
      } else {
        var when = new Date(item.publishAt);
        tools.appendChild(toolButton("Add to my calendar", function () { downloadIcs(item, when); toast(tools, "Calendar file downloaded."); }));
        tools.appendChild(toolButton("Share", function () { sharePost(id, title, tools); }));
        tools.appendChild(status);
        node.appendChild(tools);
      }
    });
  }

  /* Fade sections in as they scroll into view. Content is fully visible without JS. */
  function setupReveal() {
    var nodes = document.querySelectorAll(".reveal, .door-para");
    if (!("IntersectionObserver" in window) || REDUCED) {
      nodes.forEach(function (n) { n.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    nodes.forEach(function (n) { io.observe(n); });
    // Safety net: never leave anything hidden.
    setTimeout(function () { nodes.forEach(function (n) { n.classList.add("in"); }); }, 4000);
  }

  /* Optional invite to the wider site. Set siteInvite in series.json; remove it to hide. */
  function setupInvite() {
    var box = document.getElementById("invite"), c = cfg && cfg.siteInvite;
    if (!box || !c || !c.url) return;
    box.appendChild(el("h2", null, c.heading || "Curious about the rest?"));
    if (c.text) box.appendChild(el("p", null, c.text));
    var a = el("a", "btn");
    a.href = c.url; a.target = "_blank"; a.rel = "noopener";
    a.appendChild(document.createTextNode((c.label || "Explore") + " "));
    a.appendChild(el("span", "arrow", "→"));
    box.appendChild(a);
    box.hidden = false;
  }

  /* Anonymous feedback box. Posts JSON to cfg.feedbackEndpoint; the destination address lives on the
   * server, never on this page. Email from the reader is optional. Nothing is stored here. */
  function setupFeedback() {
    var box = document.getElementById("respond-actions");
    if (!cfg || !cfg.feedbackEndpoint || !box) return;
    var form = el("form", "fb");
    form.setAttribute("novalidate", "");
    var l1 = el("label", null, "Your thoughts");
    l1.setAttribute("for", "fb-message");
    var ta = el("textarea"); ta.id = "fb-message"; ta.name = "message"; ta.rows = 6; ta.maxLength = 5000; ta.required = true;
    var l2 = el("label", null, "Your email (optional, only if you’d like a reply)");
    l2.setAttribute("for", "fb-from");
    var em = el("input"); em.id = "fb-from"; em.name = "from"; em.type = "email"; em.autocomplete = "email";
    var hp = el("input", "fb-hp"); hp.name = "hp"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true");
    var btn = el("button", "btn", "Send"); btn.type = "submit";
    var status = el("p", "fb-status"); status.setAttribute("role", "status");
    form.appendChild(l1); form.appendChild(ta); form.appendChild(l2); form.appendChild(em);
    form.appendChild(hp); form.appendChild(btn); form.appendChild(status);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      status.textContent = "";
      if (!ta.value.trim()) { status.textContent = "Please write something first."; ta.focus(); return; }
      btn.disabled = true; btn.textContent = "Sending…";
      fetch(cfg.feedbackEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: ta.value, from: em.value, hp: hp.value, kind: "Idea", page: "Honest Questions CS (series page)" })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "failed"); });
      }).then(function () {
        form.innerHTML = "";
        var ok = el("p", "fb-thanks", "Thank you. Every message is read.");
        ok.setAttribute("role", "status");
        form.appendChild(ok);
      }).catch(function (e) {
        btn.disabled = false; btn.textContent = "Send";
        status.textContent = /email address/.test(e.message) ? "That email address doesn’t look right." : "That didn’t go through. Please try again in a moment.";
      });
    });
    box.textContent = "";
    box.appendChild(form);
  }
})();
