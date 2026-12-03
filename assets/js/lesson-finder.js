// Spiritual Lesson Plans — homepage lesson finder ("Tell us what's going on")
//
// Built from claude/feature-spec-topic-browse-quick-suggest.md, Feature 2.
// Two taps (who's it for, what's going on) and up to three lessons that fit.
//
// Progressive enhancement: without JavaScript the section shows plain links
// to /lessons (both lenses). Nothing typed, nothing sent: the only network
// request is one GET for the public lesson manifest. The only thing kept is
// the age group, under the same localStorage key the nav "Teaching" switcher
// already uses (slp_age_band), so the rest of the site follows along.
//
// Safety rule from the spec: `sensitive-topics` lessons never appear as a
// normal result, and the softer line that points to them only appears for
// 14-21 and 21+. Fallbacks never reach for a teen-adult-only band.

(function () {
  "use strict";

  var root = document.querySelector("[data-finder]");
  if (!root) return;

  var STORAGE_KEY = "slp_age_band";
  var MANIFEST_URL = "/assets/data/lessons-manifest.json";
  var BAND_ORDER = ["5-8", "8-11", "11-14", "14-21", "21-plus"];
  var BAND_ACCENT = { "5-8": "gold", "8-11": "sky", "11-14": "sage", "14-21": "dusk", "21-plus": "gold-deep" };
  var BAND_NAME = {
    "5-8": "ages 5–8",
    "8-11": "ages 8–11",
    "11-14": "ages 11–14",
    "14-21": "ages 14–21",
    "21-plus": "adults"
  };
  // "Just me": someone reading for themselves. Adult versions first, then teen.
  var ME_PREFERENCE = ["21-plus", "14-21"];
  var BROAD_DEFAULTS = ["is-god-keeping-score", "big-ego-little-ego"];

  var ui = root.querySelector("[data-finder-ui]");
  var fallback = root.querySelector("[data-finder-fallback]");
  var results = root.querySelector("[data-finder-results]");
  var stepTopic = root.querySelector("[data-finder-step='topic']");
  var gated = root.querySelector("[data-finder-gated]");
  if (!ui || !results) return;

  ui.hidden = false;
  if (fallback) fallback.hidden = true;

  var state = { age: null, topic: null };
  var manifestPromise = null;

  function loadManifest() {
    if (!manifestPromise) {
      manifestPromise = fetch(MANIFEST_URL, { credentials: "omit" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    }
    return manifestPromise;
  }

  function getStored() { try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } }
  function setStored(b) { try { localStorage.setItem(STORAGE_KEY, b); } catch (e) { /* private mode */ } }

  function cats(str) {
    return String(str || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function cleanTime(t) { return String(t || "").replace(/^"+|"+$/g, ""); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ---------- Choosing ---------- */

  function press(group, value) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-finder-" + group + "]"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-finder-" + group) === value ? "true" : "false");
    });
  }

  root.addEventListener("click", function (e) {
    var btn = e.target.closest("button");
    if (!btn || !root.contains(btn)) return;

    if (btn.hasAttribute("data-finder-age")) {
      state.age = btn.getAttribute("data-finder-age");
      press("age", state.age);
      if (BAND_ORDER.indexOf(state.age) !== -1) setStored(state.age);
      stepTopic.classList.add("is-ready");
      if (gated) gated.hidden = !(state.age === "14-21" || state.age === "21-plus");
      if (state.topic) render(); else loadManifest().catch(function () {});
    } else if (btn.hasAttribute("data-finder-topic")) {
      if (!state.age) {
        // Gentle nudge rather than an error: point at the first question.
        root.querySelector("[data-finder-step='age']").classList.add("needs-answer");
        window.setTimeout(function () {
          root.querySelector("[data-finder-step='age']").classList.remove("needs-answer");
        }, 1400);
        var first = root.querySelector("[data-finder-age]");
        if (first) first.focus();
        return;
      }
      state.topic = btn.getAttribute("data-finder-topic");
      press("topic", state.topic);
      render(true);
    } else if (btn.hasAttribute("data-finder-reset")) {
      state.topic = null;
      press("topic", "");
      results.hidden = true;
      results.innerHTML = "";
      var a = root.querySelector("[data-finder-age][aria-pressed='true']") || root.querySelector("[data-finder-age]");
      if (a) a.focus();
    }
  });

  /* ---------- Matching ---------- */

  function bandsToTry(age) {
    return age === "me" ? ME_PREFERENCE.slice() : [age];
  }

  function entries(manifest) {
    // Flatten to one row per band version, dropping the gated category entirely.
    var rows = [];
    manifest.topics.forEach(function (t) {
      if (cats(t.topicCategory).indexOf("sensitive-topics") !== -1) return;
      t.bands.forEach(function (b) {
        if (b.sensitiveTopic === "teen-adult-only") return;
        var bc = cats(b.topic || t.topicCategory);
        rows.push({ topic: t, band: b, cats: bc, primary: bc[0] });
      });
    });
    return rows;
  }

  function byFit(cat) {
    return function (a, b) {
      var pa = a.primary === cat ? 0 : 1, pb = b.primary === cat ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return String(b.topic.datePublished || "").localeCompare(String(a.topic.datePublished || ""));
    };
  }

  function pick(manifest, age, cat) {
    var rows = entries(manifest);
    var wanted = bandsToTry(age);

    // A "regular week" goes straight to the broad picks.
    if (cat !== "any") {
      // 1. Exact age + topic.
      var exact = [];
      wanted.forEach(function (band) {
        rows.forEach(function (r) {
          if (r.band.band === band && r.cats.indexOf(cat) !== -1 &&
              !exact.some(function (x) { return x.topic.slug === r.topic.slug; })) exact.push(r);
        });
      });
      if (exact.length) {
        exact.sort(byFit(cat));
        return { kind: "exact", rows: exact.slice(0, 3) };
      }

      // 2. The topic exists, just not at this age: nearest band, younger first on a tie.
      var target = BAND_ORDER.indexOf(wanted[0]);
      // Reaching younger is always fine. Reaching older is allowed one age
      // group at most, and only for a band with no sensitivity flag at all:
      // a K-2 teacher must never be handed an adult lesson to fill a gap.
      var near = rows.filter(function (r) {
        if (r.cats.indexOf(cat) === -1) return false;
        var step = BAND_ORDER.indexOf(r.band.band) - target;
        return step <= 0 || (step === 1 && r.band.sensitiveTopic === "none");
      });
      if (near.length) {
        var bestBySlug = {};
        near.forEach(function (r) {
          var d = Math.abs(BAND_ORDER.indexOf(r.band.band) - target);
          var key = d * 2 + (BAND_ORDER.indexOf(r.band.band) > target ? 1 : 0);
          var cur = bestBySlug[r.topic.slug];
          if (!cur || key < cur.key) bestBySlug[r.topic.slug] = { key: key, row: r };
        });
        var list = Object.keys(bestBySlug).map(function (k) { return bestBySlug[k]; });
        list.sort(function (a, b) { return a.key - b.key || byFit(cat)(a.row, b.row); });
        return { kind: "nearest", rows: list.slice(0, 3).map(function (x) { return x.row; }) };
      }
    }

    // 3. Works for almost any week: the lessons built across the most ages.
    var broad = [];
    wanted.forEach(function (band) {
      rows.forEach(function (r) {
        // Lessons flagged for careful adaptation (grief, scary news...) are
        // never a "regular week" default.
        if (r.band.band === band && r.band.sensitiveTopic === "none" &&
            !broad.some(function (x) { return x.topic.slug === r.topic.slug; })) broad.push(r);
      });
    });
    broad.sort(function (a, b) {
      var da = BROAD_DEFAULTS.indexOf(a.topic.slug), db = BROAD_DEFAULTS.indexOf(b.topic.slug);
      da = da === -1 ? 99 : da; db = db === -1 ? 99 : db;
      if (da !== db) return da - db;
      return b.topic.bands.length - a.topic.bands.length;
    });
    return { kind: "broad", rows: broad.slice(0, 3) };
  }

  /* ---------- Rendering ---------- */

  function card(r) {
    var b = r.band;
    return '<a class="finder-card" href="' + esc(b.url) + '">' +
      '<span class="age-badge age-badge-' + (BAND_ACCENT[b.band] || "dusk") + '">' + esc(b.label) + "</span>" +
      "<h3>" + esc(b.title || r.topic.title) + "</h3>" +
      '<p class="finder-card-hook">' + esc(b.hook || r.topic.hook) + "</p>" +
      '<span class="finder-card-foot"><span>' + esc(cleanTime(b.timeDisplay)) + '</span><span class="finder-card-go" aria-hidden="true">Open lesson &rarr;</span></span>' +
      "</a>";
  }

  function render(scroll) {
    if (!state.age || !state.topic) return;
    results.hidden = false;
    results.setAttribute("aria-busy", "true");

    loadManifest().then(function (manifest) {
      var res = pick(manifest, state.age, state.topic);
      var label = state.age === "me" ? "you" : BAND_NAME[state.age];
      var note;
      if (res.kind === "exact") {
        note = res.rows.length === 1 ? "Here’s the one that fits best." : "Here are " + (res.rows.length === 2 ? "two" : "three") + " that fit.";
      } else if (res.kind === "nearest") {
        note = "We don’t have this one built yet for that exact age — here’s the closest version.";
      } else if (state.topic !== "any") {
        note = "We haven\u2019t written one on this for that age yet. Here are a few that work well for almost any week.";
      } else {
        note = "Here are a few that work well for almost any week.";
      }

      var allHref = state.age === "me" ? "/lessons" : "/lessons#band-" + state.age;
      var allText = state.age === "me" ? "See every lesson" : "See all lessons for " + label;

      results.innerHTML =
        '<p class="finder-note">' + esc(note) + "</p>" +
        '<div class="finder-cards">' + res.rows.map(card).join("") + "</div>" +
        '<p class="finder-after"><a class="link-more" href="' + allHref + '">' + esc(allText) + " &rarr;</a>" +
        '<button type="button" class="finder-reset" data-finder-reset>Start over</button></p>';
      results.removeAttribute("aria-busy");

      if (scroll && results.getBoundingClientRect().top > window.innerHeight * 0.7) {
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        results.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    }).catch(function () {
      results.innerHTML = '<p class="finder-note">Something didn’t load. <a href="/lessons">Browse every lesson here</a> instead.</p>';
      results.removeAttribute("aria-busy");
    });
  }

  /* ---------- Remember the age group the visitor already chose ---------- */

  var stored = getStored();
  if (stored && BAND_ORDER.indexOf(stored) !== -1) {
    state.age = stored;
    press("age", stored);
    stepTopic.classList.add("is-ready");
    if (gated) gated.hidden = !(stored === "14-21" || stored === "21-plus");
  }
})();
