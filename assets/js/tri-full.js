// The Trilogy is one full-screen journey (river.html): the river of ideas that ends in the atom map.
(function () {
  const go = href => { document.documentElement.classList.add('tri-leave'); setTimeout(() => { location.href = href; }, 380); };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-tri-enter], a[href="#trilogy"], [data-tri-atom]'); if (!a) return;
    if (a.closest('.tri-filters, .tri-tools')) return;
    e.preventDefault(); go(a.hasAttribute('data-tri-atom') ? 'river.html?view=atom' : 'river.html');
  });
  addEventListener('pageshow', () => document.documentElement.classList.remove('tri-leave'));
})();
