// /parents: filter the "What's going on at home?" cards. Stores nothing.
(function () {
  var chips = document.querySelectorAll('[data-pp-filter]');
  var cards = document.querySelectorAll('.pp-card');
  var count = document.querySelector('[data-pp-count]');
  if (!chips.length || !cards.length) return;

  function apply(filter) {
    var shown = 0;
    cards.forEach(function (card) {
      var areas = (card.getAttribute('data-pp-area') || '').split(/\s+/);
      var match = filter === 'all' || areas.indexOf(filter) !== -1;
      card.hidden = !match;
      card.classList.remove('pp-enter');
      if (match) { void card.offsetWidth; card.classList.add('pp-enter'); shown++; }
    });
    if (count) count.textContent = filter === 'all' ? '' : 'Showing ' + shown + ' of ' + cards.length;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      apply(chip.getAttribute('data-pp-filter'));
    });
  });
})();
