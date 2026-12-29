// Full-screen Trilogy: grows out of the section, back button / Esc / phone back gesture to leave.
(function () {
  const sec = document.getElementById('trilogy'); if (!sec) return;
  const stage = sec.querySelector('.tri-stage');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let open = false, busy = false, scrollY = 0;
  const clipFrom = () => { const r = stage.getBoundingClientRect(); return `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 14px)`; };
  function enter(push = true) {
    if (open || busy) return; busy = true; open = true;
    if (Math.abs(stage.getBoundingClientRect().top) > innerHeight) stage.scrollIntoView({ block: 'center' });
    const from = clipFrom(); scrollY = scrollY || window.scrollY;
    document.documentElement.classList.add('tri-lock');
    sec.classList.add('tri-full');
    if (!reduce) { sec.style.clipPath = from; sec.offsetWidth; sec.classList.add('tri-anim'); sec.style.clipPath = 'inset(0px 0px 0px 0px round 0px)'; }
    if (push) history.pushState({ triFull: 1 }, '', '#trilogy');
    dispatchEvent(new Event('resize'));
    setTimeout(() => { sec.classList.remove('tri-anim'); sec.style.clipPath = ''; busy = false; const b = sec.querySelector('[data-tri-exit]'); b && b.focus({ preventScroll: true }); }, reduce ? 0 : 650);
  }
  function exit(fromPop) {
    if (!open || busy) return; busy = true;
    const done = () => {
      sec.classList.remove('tri-full', 'tri-anim', 'tri-sheet'); sec.style.clipPath = ''; document.documentElement.classList.remove('tri-lock');
      open = false; busy = false; dispatchEvent(new Event('resize'));
      window.scrollTo({ top: sec.offsetTop + stage.offsetTop - 80, behavior: 'instant' }); scrollY = 0;
    };
    if (!fromPop && history.state && history.state.triFull) { history.back(); }
    if (reduce) return done();
    // measure where the stage will sit, then shrink into it
    sec.classList.add('tri-anim'); sec.style.clipPath = 'inset(0px 0px 0px 0px round 0px)'; sec.offsetWidth;
    sec.style.clipPath = 'inset(12% 6% 12% 6% round 18px)'; sec.classList.add('tri-out');
    setTimeout(() => { sec.classList.remove('tri-out'); done(); }, 480);
  }
  sec.addEventListener('click', e => {
    if (e.target.closest('[data-tri-enter]')) { e.preventDefault(); enter(); }
    else if (e.target.closest('[data-tri-exit]')) { e.preventDefault(); exit(false); }
    else if (e.target.closest('[data-tri-sheet]')) sec.classList.toggle('tri-sheet');
  });
  addEventListener('popstate', () => { if (open) exit(true); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open && !sec.querySelector('.tri-panel [data-close], .tri-thread')) exit(false); });
  // the menu's "Trilogy" link opens it straight away
  document.querySelectorAll('a[href="#trilogy"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); document.body.classList.remove('menu-open');
    const m = document.getElementById('menu'); m && m.classList.remove('open');
    stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => enter(), 450);
  }));
  if (location.hash === '#trilogy') addEventListener('load', () => setTimeout(() => enter(false), 500));
})();
