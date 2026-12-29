/* Sketchfab models for the hero and the body systems.
   Loads the Sketchfab Viewer API only when a model scrolls into view, and falls back to the
   site's own 3D body if Sketchfab can't be reached or the model fails to load. */
window.MTM_FAB = (() => {
  const API = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  let apiP = null;
  function loadApi() {
    if (window.Sketchfab) return Promise.resolve();
    return apiP || (apiP = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = API; s.async = true;
      s.onload = () => window.Sketchfab ? ok() : no(new Error('no api'));
      s.onerror = () => { apiP = null; no(new Error('api blocked')); };
      document.head.appendChild(s);
    }));
  }

  /* A stage holds one Sketchfab model at a time.
     el: container. opts: {autospin, onReady, onFail, label} */
  function stage(el, opts = {}) {
    el.classList.add('fab');
    const shell = document.createElement('div'); shell.className = 'fab-shell';
    const iframe = document.createElement('iframe');
    iframe.title = opts.label || '3D anatomy model';
    iframe.allow = 'autoplay; fullscreen; xr-spatial-tracking';
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('loading', 'lazy');
    const veil = document.createElement('div'); veil.className = 'fab-veil'; veil.innerHTML = '<span class="fab-spin"></span><span class="fab-msg">Loading the 3D model</span>';
    shell.append(iframe, veil);
    // On phones and tablets the model would swallow the scroll, so it sits behind a tap-to-turn shield.
    let shield = null, done = null;
    if (TOUCH) {
      shield = document.createElement('button'); shield.type = 'button'; shield.className = 'fab-shield';
      shield.innerHTML = '<span>Tap to turn the model</span>';
      done = document.createElement('button'); done.type = 'button'; done.className = 'fab-done'; done.textContent = 'Done';
      shield.onclick = () => { el.classList.add('live'); };
      done.onclick = () => { el.classList.remove('live'); };
      shell.append(shield, done);
      new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) el.classList.remove('live'); }), { threshold: 0.15 }).observe(el);
    }
    el.appendChild(shell);

    let cur = null, token = 0, visible = false, pending = null, timer = null;
    function fail(t, why) {
      if (t !== token) return;
      clearTimeout(timer); el.classList.remove('loading'); el.classList.add('fab-off');
      opts.onFail && opts.onFail(why);
    }
    function show(uid) {
      if (!visible) { pending = uid; return; }
      if (uid === cur) return;
      cur = uid; const t = ++token;
      el.classList.remove('fab-off'); el.classList.add('loading');
      clearTimeout(timer); timer = setTimeout(() => fail(t, 'timeout'), 25000);
      loadApi().then(() => {
        if (t !== token) return;
        const client = new window.Sketchfab('1.12.1', iframe);
        client.init(uid, {
          autostart: 1, preload: 1, autospin: opts.autospin || 0, camera: 0, transparent: 1, dnt: 1,
          ui_theme: 'dark', ui_infos: 1, ui_controls: 0, ui_stop: 0, ui_inspector: 0, ui_settings: 0, ui_help: 0,
          ui_vr: 0, ui_ar: 0, ui_annotations: 0, ui_fullscreen: 1, ui_hint: 0, ui_loading: 0, ui_watermark_link: 0,
          success(api) {
            api.start();
            api.addEventListener('viewerready', () => {
              if (t !== token) return;
              clearTimeout(timer); el.classList.remove('loading'); el.classList.add('fab-on');
              opts.onReady && opts.onReady(api);
            });
          },
          error() { fail(t, 'model'); }
        });
      }).catch(() => fail(t, 'api'));
    }
    new IntersectionObserver(es => es.forEach(e => {
      visible = e.isIntersecting || visible;
      if (visible && pending) { const u = pending; pending = null; show(u); }
    }), { rootMargin: '200px' }).observe(el);
    return { show, get uid() { return cur; } };
  }
  return { stage, touch: TOUCH };
})();
