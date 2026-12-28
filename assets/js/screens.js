// Parent toolkits (/parents/screens, /parents/at-odds, /parents/open-door): flip cards, pause practice,
// 7-day challenge, script tabs, plan builder. Per-page text comes from data attributes. Stores nothing.
(function () {
  // Spot the Hooks
  var hooks = document.querySelectorAll('.sc-hook');
  var hookCount = document.querySelector('[data-hook-count]');
  var hookBadge = document.querySelector('[data-hook-badge]');
  hooks.forEach(function (h) {
    h.addEventListener('click', function () {
      h.setAttribute('aria-pressed', h.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      h.dataset.seen = '1';
      var seen = document.querySelectorAll('.sc-hook[data-seen]').length;
      if (hookCount) hookCount.textContent = seen;
      if (hookBadge) hookBadge.hidden = seen < hooks.length;
    });
  });

  // Pause practice
  var pause = document.querySelector('[data-pause]');
  if (pause) {
    var stages = pause.querySelectorAll('[data-pause-stage]');
    var truths = pause.dataset.truths ? JSON.parse(pause.dataset.truths) : [
      "I am not my screen time.",
      "The pull is a feeling, not a fact about me.",
      "God made me free, and I can choose.",
      "I don't need a like to be loved.",
      "My attention is mine to give.",
      "I'm already whole, right now, just as I am.",
      "There is no power apart from God, not even this app."
    ];
    var ti = 0, breathTimer = null;
    var truthEl = pause.querySelector('[data-truth]');
    var breathLabel = pause.querySelector('[data-breath-label]');
    function show(i) {
      stages.forEach(function (s, n) { s.hidden = n !== i; });
      clearInterval(breathTimer);
      if (i === 1 && breathLabel) {
        var inhale = true; breathLabel.textContent = 'Breathe in\u2026';
        breathTimer = setInterval(function () { inhale = !inhale; breathLabel.textContent = inhale ? 'Breathe in\u2026' : 'Breathe out\u2026'; }, 4000);
      }
      var focusable = stages[i].querySelector('button');
      if (focusable && i > 0) focusable.focus({ preventScroll: true });
    }
    var current = 0;
    pause.querySelectorAll('[data-pause-next]').forEach(function (b) {
      b.addEventListener('click', function () { current = Math.min(current + 1, stages.length - 1); show(current); });
    });
    var tn = pause.querySelector('[data-truth-next]');
    if (tn) tn.addEventListener('click', function () { ti = (ti + 1) % truths.length; truthEl.textContent = truths[ti]; });
    var result = pause.querySelector('[data-choice-result]');
    pause.querySelectorAll('[data-choice]').forEach(function (c) {
      c.addEventListener('click', function () {
        pause.querySelectorAll('[data-choice]').forEach(function (o) { o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
        result.textContent = c.getAttribute('data-choice') + ' ' + (pause.dataset.choiceSuffix || 'You chose. That\u2019s freedom.');
      });
    });
    var rs = pause.querySelector('[data-pause-restart]');
    if (rs) rs.addEventListener('click', function () {
      current = 0; result.textContent = '';
      pause.querySelectorAll('[data-choice]').forEach(function (o) { o.removeAttribute('aria-pressed'); });
      show(0);
    });
  }

  // 7-day reset
  var boxes = document.querySelectorAll('[data-reset]');
  var fill = document.querySelector('[data-reset-fill]');
  var text = document.querySelector('[data-reset-text]');
  var done = document.querySelector('[data-reset-done]');
  boxes.forEach(function (b) {
    b.addEventListener('change', function () {
      var n = document.querySelectorAll('[data-reset]:checked').length;
      if (fill) fill.style.width = (n / boxes.length * 100) + '%';
      if (text) text.textContent = n + ' of ' + boxes.length + ' ' + (text.dataset.unit || 'missions');
      if (done) done.hidden = n < boxes.length;
    });
  });

  // Script tabs
  var tabs = document.querySelectorAll('.sc-tab');
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var next = tabs[(i + d + tabs.length) % tabs.length];
      selectTab(next); next.focus();
    });
  });

  // Family plan
  var plan = document.querySelector('[data-plan]');
  if (plan) {
    var out = plan.querySelector('[data-plan-output]');
    var body = plan.querySelector('[data-plan-body]');
    var headings = plan.dataset.planHeadings ? JSON.parse(plan.dataset.planHeadings) : { places: 'Phone-free places', times: 'Phone-free times', pull: 'When the pull hits, we\u2019ll', help: 'We\u2019ll help each other by' };
    plan.querySelector('[data-plan-build]').addEventListener('click', function () {
      body.textContent = '';
      var any = false;
      Object.keys(headings).forEach(function (key) {
        var picked = plan.querySelectorAll('[data-plan-item="' + key + '"]:checked');
        if (!picked.length) return;
        any = true;
        var h = document.createElement('h4'); h.textContent = headings[key]; body.appendChild(h);
        var ul = document.createElement('ul');
        picked.forEach(function (p) { var li = document.createElement('li'); li.textContent = p.value; ul.appendChild(li); });
        body.appendChild(ul);
      });
      var own = plan.querySelector('[data-plan-own]').value.trim();
      if (own) { any = true; var h2 = document.createElement('h4'); h2.textContent = 'Our own addition'; body.appendChild(h2); var p2 = document.createElement('p'); p2.textContent = own; body.appendChild(p2); }
      if (!any) { var p = document.createElement('p'); p.textContent = 'Pick at least one thing above, together, and press the button again.'; body.appendChild(p); }
      out.hidden = false;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Print a single section
  document.querySelectorAll('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () {
      var target = document.getElementById(b.getAttribute('data-print'));
      document.body.classList.add('sc-printing');
      target.classList.add('sc-print-target');
      window.print();
      setTimeout(function () { document.body.classList.remove('sc-printing'); target.classList.remove('sc-print-target'); }, 500);
    });
  });
})();
