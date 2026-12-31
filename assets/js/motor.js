/* Motor control page: labs, figures, quiz */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sig = (x, m, w) => 1 / (1 + Math.exp(-(x - m) / w));
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pts = (arr) => arr.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  function svg(el, html) { el.innerHTML = html; }
  // seeded random so figures look the same each load
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  /* ---------- chapter chips: highlight current ---------- */
  const chips = $$('.mc-chips a'), chs = $$('.mc-ch');
  if ('IntersectionObserver' in window && chips.length) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { chips.forEach(c => c.classList.toggle('on', c.getAttribute('href') === '#' + e.target.id)); const on = chips.find(c => c.classList.contains('on')); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    chs.forEach(c => io.observe(c));
  }

  /* ---------- Lab: length-tension and force-velocity ---------- */
  const ltLen = $('#ltLen'), fvVel = $('#fvVel');
  if (ltLen) {
    const W = 300, H = 140, X0 = 34, Y0 = 118, PW = 254, PH = 96;
    const active = L => L <= 1.3 ? 0 : L < 2.0 ? (L - 1.3) / .7 : L <= 2.5 ? 1 : L < 3.65 ? 1 - (L - 2.5) / 1.15 : 0;
    const passive = L => L <= 2.5 ? 0 : Math.min(1.2, .09 * Math.pow((L - 2.5) / .3, 2));
    const fv = v => v >= 0 ? (1 - v) / (1 + v / .25) : 1 + .5 * (-v) / (-v + .17);
    const lx = L => X0 + (L - 1.2) / 2.6 * PW, fy = F => Y0 - F / 1.5 * PH;
    const vx = v => X0 + (v + 1) / 2 * PW;
    function draw() {
      const L = +ltLen.value, v = +fvVel.value;
      const A = [], P = [], T = [];
      for (let l = 1.2; l <= 3.8; l += .02) { A.push([lx(l), fy(active(l))]); P.push([lx(l), fy(passive(l))]); T.push([lx(l), fy(Math.min(1.5, active(l) + passive(l)))]); }
      svg($('#ltPlot'), `<line x1="${X0}" y1="${Y0}" x2="${X0 + PW}" y2="${Y0}" class="ax"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="14" class="ax"/>
        <rect x="${lx(2)}" y="14" width="${lx(2.5) - lx(2)}" height="${Y0 - 14}" fill="rgba(157,193,131,.12)"/>
        <path d="${pts(P)}" class="cv2"/><path d="${pts(A)}" class="cv"/>
        <circle cx="${lx(L)}" cy="${fy(active(L))}" r="6" class="dot"/>
        <text x="${lx(2.25)}" y="26" class="lb" text-anchor="middle">optimum 2–2.5 µm</text>
        <text x="${X0 + PW}" y="${Y0 + 16}" class="lb" text-anchor="end">sarcomere length (µm)</text><text x="${X0 + 4}" y="12" class="lb">force</text>
        <text x="${lx(3.3)}" y="${fy(passive(3.7)) + 14}" class="lb">passive</text>`);
      const C = [];
      for (let x = -1; x <= 1.001; x += .02) C.push([vx(x), fy(fv(x))]);
      svg($('#fvPlot'), `<line x1="${X0}" y1="${Y0}" x2="${X0 + PW}" y2="${Y0}" class="ax"/><line x1="${vx(0)}" y1="${Y0}" x2="${vx(0)}" y2="14" class="ax"/>
        <path d="${pts(C)}" class="cv"/><circle cx="${vx(v)}" cy="${fy(fv(v))}" r="6" class="dot"/>
        <text x="${X0}" y="${Y0 + 16}" class="lb">lengthening</text><text x="${X0 + PW}" y="${Y0 + 16}" class="lb" text-anchor="end">shortening</text>
        <text x="${vx(0) + 4}" y="12" class="lb">isometric</text>`);
      $('#ltL').textContent = L.toFixed(2) + ' µm';
      $('#fvV').textContent = v === 0 ? 'isometric' : (v > 0 ? 'shortening ' : 'lengthening ') + Math.round(Math.abs(v) * 100) + '%';
      const fa = active(L), f = fa * fv(v);
      let t = L < 2 ? 'Short sarcomere: the filaments crowd and overlap each other, so fewer cross-bridges can work.' : L <= 2.5 ? 'Best overlap of actin and myosin: the most cross-bridges, the most active force.' : L < 3.65 ? 'Long sarcomere: less overlap, fewer cross-bridges. Passive springs start to take up the load.' : 'No overlap left: no active force, only passive tension.';
      t += v > 0 ? ' Shortening fast means cross-bridges have less time to attach, so force drops.' : v < 0 ? ' Lengthening: the muscle resists with more force than it can make isometrically.' : '';
      $('#ltOut').innerHTML = `<b>Active force: ${Math.round(f * 100)}% of max.</b> ${t}`;
    }
    ltLen.oninput = fvVel.oninput = draw; draw();
  }

  /* ---------- Lab: size principle ---------- */
  const drive = $('#szDrive');
  if (drive) {
    const N = 10, units = [...Array(N)].map((_, i) => ({ size: 14 + i * 4.2, f: 1 + i * i * .55, type: i < 4 ? 'I' : i < 7 ? 'IIa' : 'IIx' }));
    $('#szUnits').innerHTML = units.map((u, i) => `<div class="mc-mu"><i style="width:${u.size}px;height:${u.size}px"></i><span>${u.type}</span></div>`).join('');
    const els = $$('.mc-mu', $('#szUnits')), elec = $('#szElec');
    const maxF = units.reduce((a, u) => a + u.f, 0);
    function run() {
      const d = +drive.value, rev = elec.checked; let F = 0, on = 0, first = null;
      units.forEach((u, i) => {
        const rank = rev ? N - 1 - i : i, th = 4 + rank * 9.4, act = d >= th;
        const rate = act ? clamp(8 + (d - th) * 1.1, 8, 60) : 0;
        if (act) { on++; F += u.f * (.25 + .75 * Math.min(1, rate / 50)); if (first === null || (rev ? i > first : i < first)) first = i; }
        els[i].classList.toggle('on', act); els[i].style.setProperty('--p', act ? (1 / rate * 3).toFixed(2) + 's' : '1s');
        els[i].title = act ? Math.round(rate) + ' Hz' : 'off';
      });
      $('#szOut').textContent = d + '%';
      $('#szForce').style.width = (F / maxF * 100).toFixed(1) + '%';
      $('#szTxt').innerHTML = !on ? 'No units have reached threshold yet.' : rev
        ? `<b>${on} of ${N} units on, biggest first.</b> Applied from outside, current flows most easily into the large axons, so the fast, fatigable units fire first.`
        : `<b>${on} of ${N} units on.</b> ${on < 4 ? 'Only small, slow type I units so far: fine control and fatigue resistance.' : on < 8 ? 'Fast type IIa units have joined. Active units are also firing faster (rate coding).' : 'The largest type IIx units are recruited last, for the biggest efforts.'}`;
    }
    drive.oninput = elec.onchange = run; run();
  }

  /* ---------- EMG figure ---------- */
  const emg = $('#emgFig');
  if (emg) {
    seed = 11; const n = 300, raw = [];
    for (let i = 0; i < n; i++) { const t = i / n, env = .08 + .92 * Math.exp(-Math.pow((t - .35) / .1, 2)) + .6 * Math.exp(-Math.pow((t - .75) / .07, 2)); raw.push((rnd() * 2 - 1) * env); }
    const rect = raw.map(Math.abs), sm = rect.map((_, i) => { let s = 0, c = 0; for (let k = -10; k <= 10; k++) { const j = i + k; if (j >= 0 && j < n) { s += rect[j]; c++; } } return s / c; });
    const X = i => 40 + i / (n - 1) * 305;
    const row = (a, y0, sc) => pts(a.map((v, i) => [X(i), y0 - v * sc]));
    svg(emg, `<text x="8" y="34" class="lb">raw</text><text x="8" y="98" class="lb">rectified</text><text x="8" y="152" class="lb">smoothed</text>
      <line x1="40" y1="30" x2="345" y2="30" class="ax"/><path d="${row(raw, 30, 22)}" fill="none" stroke="#15233F" stroke-width="1"/>
      <line x1="40" y1="104" x2="345" y2="104" class="ax"/><path d="${row(rect, 104, 34)}" fill="none" stroke="#557E44" stroke-width="1"/>
      <line x1="40" y1="160" x2="345" y2="160" class="ax"/><path d="${row(sm.map(v => v * 2.2), 160, 34)}" fill="none" stroke="#3F63A8" stroke-width="2.2"/>`);
  }

  /* ---------- Lab: spindle vs Golgi tendon organ ---------- */
  const sgFig = $('#sgFig');
  if (sgFig) {
    const S = {
      rest: [8, 1, 'At rest, spindles still fire a little: that background firing keeps some tension in the muscle (tone). The tendon organ is almost silent.'],
      stretch: [55, 4, 'Passive stretch: the spindle\'s Ia afferent fires hard, signalling both how far and how fast the muscle is stretched. The tendon organ barely responds, because it is most sensitive to active tension.'],
      contract: [1, 48, 'Contraction with alpha alone: the muscle shortens, the spindle goes slack and falls silent. The tendon organ fires strongly because it senses the force.'],
      coact: [24, 48, 'Alpha–gamma coactivation: gamma motor neurons tighten the spindle ends, so it keeps reporting while the muscle shortens. The tendon organ still reports force.']
    };
    function show(k) {
      const [ia, ib, txt] = S[k]; seed = k.length * 37 + 3;
      const train = (rate, y) => { let s = '', t = rnd() * 6; while (t < 300) { s += `M${50 + t} ${y - 14}V${y + 4}`; t += 300 / Math.max(rate, .01) * (0.6 + rnd() * .8); } return s; };
      svg(sgFig, `<text x="10" y="44" class="lw">Ia</text><text x="10" y="60" class="lb">spindle</text><line x1="50" y1="52" x2="350" y2="52" class="ax"/>
        <path d="${ia > 1 ? train(ia, 50) : ''}" stroke="#9DC183" stroke-width="2"/>
        <text x="10" y="114" class="lw">Ib</text><text x="10" y="130" class="lb">tendon</text><line x1="50" y1="122" x2="350" y2="122" class="ax"/>
        <path d="${ib > 1 ? train(ib, 120) : ''}" stroke="#8FA9D8" stroke-width="2"/>`);
      $('#sgTxt').textContent = txt;
      $$('[data-sg]').forEach(b => b.classList.toggle('on', b.dataset.sg === k));
    }
    $$('[data-sg]').forEach(b => b.onclick = () => show(b.dataset.sg)); show('rest');
  }

  /* ---------- Reflex circuits ---------- */
  const rfTxt = $('#rfTxt');
  if (rfTxt) {
    // nodes: [x,y,label,kind]; edges: [from,to,kind]
    const R = {
      stretch: {
        n: { r: [40, 50, 'Spindle (agonist)'], a: [210, 60, 'α agonist', 'ex'], i: [210, 125, 'Ia inhibitory', 'in'], b: [210, 185, 'α antagonist'], ma: [330, 60, 'Agonist contracts'], mb: [330, 185, 'Antagonist relaxes'] },
        e: [['r', 'a', 'ex'], ['r', 'i', 'ex'], ['i', 'b', 'in'], ['a', 'ma', 'ex']],
        t: '<b>Stretch reflex.</b> The spindle\'s Ia afferent synapses straight onto the agonist\'s alpha motor neuron: one synapse, so it\'s the fastest reflex. A branch excites a Ia inhibitory interneuron that relaxes the antagonist: <b>reciprocal inhibition</b>. In people you see a short-latency response (under 40 ms) and a long-latency one (over 40–50 ms).'
      },
      gto: {
        n: { r: [40, 50, 'Tendon organ'], i: [210, 70, 'Ib inhibitory', 'in'], a: [210, 150, 'α same muscle'], m: [330, 150, 'Force eases off'] },
        e: [['r', 'i', 'ex'], ['i', 'a', 'in'], ['a', 'm', 'in']],
        t: '<b>Tendon organ reflex.</b> Ib afferents excite inhibitory interneurons that quiet the same muscle (autogenic inhibition), a check on too much force. During walking this reverses: in stance, tendon organ input <em>excites</em> the extensors and helps support the body.'
      },
      withdraw: {
        n: { r: [40, 50, 'Nociceptor (foot)'], x: [210, 115, 'Interneurons', 'ex'], f: [330, 40, 'Flexors fire'], e: [330, 90, 'Extensors off'], c: [330, 145, 'Other leg extends'], cf: [330, 195, 'Other flexors off'] },
        e: [['r', 'x', 'ex'], ['x', 'f', 'ex'], ['x', 'e', 'in'], ['x', 'c', 'ex'], ['x', 'cf', 'in']],
        t: '<b>Flexion withdrawal and crossed extension.</b> Step on something sharp: through several interneurons the same leg flexes away while its extensors are inhibited. Across the cord the other leg does the opposite, extending to take your weight.'
      },
      renshaw: {
        n: { a: [190, 70, 'α motor neuron', 'ex', 1], rc: [235, 165, 'Renshaw cell', 'in'], m: [330, 70, 'Muscle'] },
        e: [['a', 'm', 'ex'], ['a', 'rc', 'ex', -40], ['rc', 'a', 'in', 40]],
        t: '<b>Renshaw cell.</b> A branch of the motor axon excites a Renshaw interneuron, which inhibits the same motor neuron (and its neighbours). This <b>recurrent inhibition</b> is negative feedback: it limits firing and filters noise.'
      }
    };
    function show(k) {
      const c = R[k], N = c.n;
      const ed = c.e.map(([a, b, kd, bd]) => { const p = N[a], q = N[b]; const mx = (p[0] + q[0]) / 2 + (bd || 0); return `<path d="M${p[0]} ${p[1]} C${mx} ${p[1]} ${mx} ${q[1]} ${q[0]} ${q[1]}" class="e ${kd}${reduce || kd === 'in' ? '' : ' flow'}"/>`; }).join('');
      const nd = Object.values(N).map(([x, y, l, kd, up]) => `<circle cx="${x}" cy="${y}" r="9" class="n ${kd || ''}"/>` + (up ? `<text x="${x}" y="${y - 16}" text-anchor="middle">${l}</text>` : x > 300 ? `<text x="${x + 15}" y="${y + 4}">${l}</text>` : `<text x="${x < 80 ? x - 9 : x}" y="${x < 80 ? y - 16 : y + 25}" text-anchor="${x < 80 ? 'start' : 'middle'}">${l}</text>`)).join('');
      rfTxt.innerHTML = `<svg viewBox="0 0 520 228" aria-label="Reflex circuit"><rect x="150" y="24" width="120" height="196" rx="18" class="cord"/><text x="210" y="16" text-anchor="middle" style="fill:#8FA0BE">spinal cord</text>${ed}${nd}</svg>
        <div class="mc-legend"><span><i></i>excites</span><span><i class="in"></i>inhibits</span></div><p>${c.t}</p>`;
      $$('[data-rf]').forEach(b => b.classList.toggle('on', b.dataset.rf === k));
    }
    $$('[data-rf]').forEach(b => b.onclick = () => show(b.dataset.rf)); show('stretch');
  }

  /* ---------- Lab: H-reflex ---------- */
  const hStim = $('#hStim');
  if (hStim) {
    const M = s => sig(s, 58, 7), Hh = s => .55 * sig(s, 24, 4) * (1 - sig(s, 62, 6));
    const X0 = 36, Y0 = 92, PW = 300, PH = 74, sx = s => X0 + s / 100 * PW, ay = a => Y0 - a * PH;
    function draw() {
      const s = +hStim.value, m = M(s), h = Hh(s), cm = [], ch = [];
      for (let x = 0; x <= 100; x += 1) { cm.push([sx(x), ay(M(x))]); ch.push([sx(x), ay(Hh(x))]); }
      const tr = t => { const g = (c, w, a) => a * Math.exp(-Math.pow((t - c) / w, 2)) * Math.sin((t - c) / w * 2.4); return g(.22, .035, m) + g(.68, .05, h * 1.6); };
      const tp = []; for (let t = 0; t <= 1; t += .005) tp.push([X0 + t * PW, 140 - tr(t) * 22]);
      svg($('#hPlot'), `<line x1="${X0}" y1="${Y0}" x2="${X0 + PW}" y2="${Y0}" class="ax"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="12" class="ax"/>
        <path d="${pts(cm)}" class="cv2"/><path d="${pts(ch)}" class="cv"/>
        <line x1="${sx(s)}" y1="12" x2="${sx(s)}" y2="${Y0}" stroke="#fff" stroke-opacity=".35"/>
        <circle cx="${sx(s)}" cy="${ay(h)}" r="5" class="dot"/><circle cx="${sx(s)}" cy="${ay(m)}" r="5" class="dot" style="stroke:#8FA9D8"/>
        <text x="${sx(24)}" y="${ay(.58)}" class="lb" style="fill:#9DC183">H-reflex</text><text x="${sx(88)}" y="${ay(1) + 18}" class="lb" style="fill:#8FA9D8" text-anchor="middle">M-wave</text>
        <text x="${X0 + PW}" y="${Y0 + 13}" class="lb" text-anchor="end">stimulus intensity</text>
        <line x1="${X0}" y1="140" x2="${X0 + PW}" y2="140" class="ax"/><path d="${pts(tp)}" fill="none" stroke="#fff" stroke-width="1.5"/>
        <text x="${X0 + .22 * PW}" y="166" class="lb" text-anchor="middle">M (short latency)</text><text x="${X0 + .68 * PW}" y="166" class="lb" text-anchor="middle">H (longer latency)</text>`);
      $('#hOut').textContent = s + '%';
      $('#hTxt').innerHTML = s < 18 ? 'Too weak: nothing fires yet.' : m < .1 ? '<b>H-reflex only.</b> The large Ia afferents have the lowest threshold, so the reflex appears before any direct muscle response.' : h > .12 ? '<b>Both waves.</b> Motor axons are now firing directly (M-wave), and the H-reflex is near its peak.' : m < .97 ? '<b>H-reflex fading.</b> Signals in the motor axons travel back toward the cord and collide with the reflex volley.' : '<b>M-wave maximal, H-reflex gone.</b> Every motor axon is fired directly; the reflex is fully blocked by collision.';
    }
    hStim.oninput = draw; draw();
  }

  /* ---------- CPG figure ---------- */
  const cpg = $('#cpgFig');
  if (cpg) {
    let bars = ''; for (let k = 0; k < 4; k++) { bars += `<rect x="${150 + k * 50}" y="40" width="25" height="18" rx="3" fill="#557E44"/><rect x="${175 + k * 50}" y="104" width="25" height="18" rx="3" fill="#3F63A8"/>`; }
    svg(cpg, `<circle cx="70" cy="49" r="22" fill="#E6EEDC" stroke="#557E44" stroke-width="2" id="hcF"/><text x="70" y="53" text-anchor="middle" class="lb" style="fill:#15233F">Flexor</text>
      <circle cx="70" cy="113" r="22" fill="#E4E7F1" stroke="#3F63A8" stroke-width="2" id="hcE"/><text x="70" y="117" text-anchor="middle" class="lb" style="fill:#15233F">Extensor</text>
      <path d="M58 72 V90" stroke="#9E2A2B" stroke-width="2"/><path d="M52 86 h12" stroke="#9E2A2B" stroke-width="2"/>
      <path d="M82 90 V72" stroke="#9E2A2B" stroke-width="2"/><path d="M76 76 h12" stroke="#9E2A2B" stroke-width="2"/>
      <text x="96" y="85" class="lb">inhibit each other</text>
      <line x1="150" y1="58" x2="350" y2="58" class="ax"/><line x1="150" y1="122" x2="350" y2="122" class="ax"/>${bars}
      <text x="150" y="30" class="lb">flexor bursts</text><text x="150" y="142" class="lb">extensor bursts</text>
      <text x="8" y="154" class="lb">tonic drive in</text>`);
    if (!reduce) { let f = true; const F = $('#hcF', cpg), E = $('#hcE', cpg); setInterval(() => { f = !f; F.setAttribute('fill', f ? '#9DC183' : '#E6EEDC'); E.setAttribute('fill', f ? '#E4E7F1' : '#8FA9D8'); }, 900); }
  }

  /* ---------- Lab: basal ganglia ---------- */
  const BG = {
    normal: [.62, .5, .55, 'Healthy: dopamine boosts the direct "go" pathway and damps the indirect "brake", so the movement you choose gets through and competing ones stay held back.'],
    pd: [.28, .88, .14, 'Parkinson\'s: dopamine neurons are lost, the indirect brake is overactive and the motor cortex is under-stimulated. Movement is hard to start, slow and small (hypokinetic).'],
    hd: [.7, .16, .92, 'Huntington\'s: striatal GABA neurons die and the indirect brake weakens. The motor cortex is over-driven, giving involuntary movements (hyperkinetic).'],
    ldopa: [.52, .58, .46, 'L-DOPA replaces some of the missing dopamine, nudging the balance back toward normal.']
  };
  $$('[data-bg]').forEach(b => b.onclick = () => {
    const [g, s, m, t] = BG[b.dataset.bg];
    $('#bgGo').style.width = g * 100 + '%'; $('#bgStop').style.width = s * 100 + '%'; $('#bgMove').style.width = m * 100 + '%'; $('#bgTxt').textContent = t;
    $$('[data-bg]').forEach(x => x.classList.toggle('on', x === b));
  });
  const bg0 = $('[data-bg="normal"]'); if (bg0) bg0.click();

  /* ---------- Lab: cerebellum learning ---------- */
  const cbFig = $('#cbFig');
  if (cbFig) {
    let err = 46, trials = [], last = null; seed = 21;
    const TX = 300, TY = 75, HX = 40;
    function path(e, dmg) {
      const p = []; const end = TX + e;
      for (let t = 0; t <= 1.0001; t += .02) {
        const s = t * t * (3 - 2 * t); let x = HX + (end - HX) * s, y = TY - Math.sin(t * Math.PI) * 30;
        if (dmg) { const amp = 12 * Math.pow(t, 3); y += Math.sin(t * 46) * amp; x += Math.sin(t * 31) * amp * .5; }
        p.push([x, y]);
      }
      return p;
    }
    function draw() {
      const ghosts = trials.slice(-5, -1).map(t => `<path d="${pts(t.p)}" fill="none" stroke="#8FA9D8" stroke-opacity=".3" stroke-width="1.5"/>`).join('');
      svg(cbFig, `<circle cx="${TX}" cy="${TY}" r="12" fill="none" stroke="#9DC183" stroke-width="2"/><circle cx="${TX}" cy="${TY}" r="3" fill="#9DC183"/>
        <circle cx="${HX}" cy="${TY}" r="6" fill="#fff"/><text x="${HX}" y="${TY + 22}" class="lb" text-anchor="middle">hand</text><text x="${TX}" y="${TY + 30}" class="lb" text-anchor="middle">target</text>
        ${ghosts}${last ? `<path d="${pts(last.p)}" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="${last.p[last.p.length - 1][0]}" cy="${last.p[last.p.length - 1][1]}" r="5" fill="#E07A6A"/>` : ''}
        <text x="10" y="142" class="lb">${trials.length ? 'Errors: ' + trials.slice(-8).map(t => Math.round(Math.abs(t.e))).join(' → ') + ' px' : 'Press Reach.'}</text>`);
    }
    $('#cbReach').onclick = () => {
      const dmg = $('#cbDmg').checked;
      const e = dmg ? (rnd() < .5 ? 1 : -1) * (28 + rnd() * 22) : err;
      last = { p: path(e, dmg), e }; trials.push(last);
      if (!dmg) err = err * .5 + (rnd() - .5) * 4;
      $('#cbTxt').innerHTML = dmg ? '<b>Damaged cerebellum:</b> the hand overshoots or undershoots (dysmetria) and shakes as it nears the target (intention tremor). The error doesn\'t shrink with practice.'
        : Math.abs(e) > 8 ? `<b>Error ${Math.round(Math.abs(e))} px.</b> The cerebellum compares the plan (efference copy) with what happened (reafference) and adjusts the next reach.` : '<b>On target.</b> Learned by correcting mistakes, reach after reach.';
      draw();
    };
    $('#cbReset').onclick = () => { err = 46; trials = []; last = null; $('#cbTxt').textContent = ''; draw(); };
    $('#cbDmg').onchange = () => { if (!$('#cbDmg').checked) err = 46; };
    draw();
  }

  /* ---------- Quiz ---------- */
  const QZ = [
    ['Intro', 'Your trunk muscles tighten before you raise your arm. That is…', ['Feedforward control', 'Feedback control', 'A stretch reflex', 'Fatigue'], 0, 'It happens before the movement, so it is pre-programmed: feedforward.'],
    ['Neuron', 'What makes myelinated axons conduct faster?', ['More acetylcholine', 'Insulation that cuts current leak', 'A lower threshold', 'Fewer synapses'], 1, 'Myelin raises membrane resistance so less current leaks out along the axon.'],
    ['Muscle', 'Active force is highest at a sarcomere length of about…', ['1.5 µm', '2–2.5 µm', '3.2 µm', '3.8 µm'], 1, 'That is where actin and myosin overlap best.'],
    ['Motor units', 'During a normal voluntary contraction, which units are recruited first?', ['The largest, fast units', 'Random units', 'The smallest, slow units', 'All at once'], 2, 'Henneman\'s size principle: small motor neurons have higher resistance and reach threshold first.'],
    ['EMG', 'Why use two recording electrodes and subtract them?', ['To double the signal', 'To remove noise common to both', 'To measure force', 'To find the motor point'], 1, 'Common-mode rejection cancels noise that reaches both electrodes.'],
    ['Receptors', 'Which receptor mainly senses muscle force?', ['Muscle spindle', 'Pacinian corpuscle', 'Golgi tendon organ', 'Nociceptor'], 2, 'Tendon organs sit in series with the fibres and sense tension via Ib afferents.'],
    ['Pathways', 'Rubbing a bumped elbow eases the pain because of…', ['Gate control in the dorsal horn', 'The stretch reflex', 'Renshaw cells', 'Muscle fatigue'], 0, 'Touch fibres excite inhibitory interneurons that block pain transmission.'],
    ['Reflexes', 'Relaxing the antagonist when the agonist is reflexively excited is called…', ['Recurrent inhibition', 'Reciprocal inhibition', 'Presynaptic facilitation', 'Crossed extension'], 1, 'A Ia inhibitory interneuron relaxes the antagonist.'],
    ['CPG', 'Which signal helps trigger the switch from stance to swing?', ['Hip extension sensed by hip flexor spindles', 'Pain from the foot', 'Vision', 'Fatigue'], 0, 'Extending the hip stretches the hip flexors, and their spindles help start the swing.'],
    ['Voluntary', 'Neurons that fire both when you do an action and when you watch it are…', ['Purkinje cells', 'Renshaw cells', 'Mirror neurons', 'Gamma motor neurons'], 2, 'Mirror neurons, found in the ventral premotor cortex.'],
    ['Basal ganglia', 'In Parkinson\'s disease the problem starts with loss of…', ['Cerebellar Purkinje cells', 'Dopamine neurons in the substantia nigra', 'Spinal motor neurons', 'Muscle spindles'], 1, 'Dopamine neurons in the substantia nigra pars compacta die, and the indirect brake becomes overactive.'],
    ['Cerebellum', 'Damage to the left cerebellum causes problems on…', ['The right side', 'The left side', 'Both sides equally', 'Only the eyes'], 1, 'Cerebellar deficits are on the same side as the damage.'],
    ['Theories', 'Who described the degrees-of-freedom problem?', ['Sherrington', 'Bernstein', 'Henneman', 'Fitts'], 1, 'Nikolai Bernstein noticed the body has far more joints and muscles than any task needs.'],
    ['Speed', "In Fitts' law, halving the target width…", ['Halves movement time', 'Adds about the same time as doubling distance', 'Has no effect', 'Removes the need for feedback'], 1, 'Both change the index of difficulty, log2(2D/W), by one bit.'],
    ['Learning', 'Which practice schedule usually gives better long-term learning?', ['Blocked, same task repeated', 'Random, tasks mixed', 'Only watching', 'Feedback after every attempt'], 1, 'The contextual interference effect: mixing tasks hurts practice performance but helps retention and transfer.'],
    ['Balance', 'Standing on a narrow beam, you mainly use the…', ['Ankle strategy', 'Hip strategy', 'Vestibulo-ocular reflex', 'Stretch reflex'], 1, 'Bending at the hips moves the centre of mass quickly when the base of support is narrow.'],
    ['Vestibular', 'What keeps words sharp when you shake your head while reading?', ['Smooth pursuit', 'The vestibulo-ocular reflex', 'Vergence', 'Saccades'], 1, 'The VOR moves the eyes opposite to the head with about a 10 ms delay.'],
    ['UMN vs LMN', 'Spasticity, brisk reflexes and a Babinski sign suggest damage to…', ['Lower motor neurons', 'Upper motor neurons', 'The neuromuscular junction', 'Muscle fibres'], 1, 'These are upper motor neuron signs, seen after stroke, MS or spinal cord injury.'],
    ['Disorders', 'Which disease attacks acetylcholine receptors at the neuromuscular junction?', ['Multiple sclerosis', 'Myasthenia gravis', 'Parkinson\'s disease', 'ALS'], 1, 'Antibodies block acetylcholine receptors, so muscles tire with use.']
  ];
  const qz = $('#mcQuiz');
  if (qz) {
    let best = 0; try { best = +localStorage.getItem('mtm-mc-best') || 0; } catch (_) {}
    const ans = {};
    qz.innerHTML = QZ.map((q, i) => `<div class="mc-q" data-q="${i}"><h3><small>${i + 1}. ${q[0]}</small>${q[1]}</h3><div class="mc-opts">${q[2].map((o, j) => `<button type="button" data-o="${j}">${o}</button>`).join('')}</div><p class="mc-why" hidden></p></div>`).join('')
      + `<div class="mc-score" aria-live="polite"><span id="mcSc">0 of ${QZ.length} answered</span><span>Best: <b id="mcBest">${best}</b>/${QZ.length}</span></div>`;
    $$('.mc-q', qz).forEach(box => {
      const i = +box.dataset.q, q = QZ[i];
      $$('button', box).forEach(b => b.onclick = () => {
        if (i in ans) return; const j = +b.dataset.o; ans[i] = j === q[3];
        $$('button', box).forEach(x => { x.disabled = true; if (+x.dataset.o === q[3]) x.classList.add('ok'); });
        if (j !== q[3]) b.classList.add('no');
        const w = $('.mc-why', box); w.hidden = false; w.textContent = (j === q[3] ? 'Right. ' : 'Not quite. ') + q[4];
        const n = Object.keys(ans).length, c = Object.values(ans).filter(Boolean).length;
        $('#mcSc').textContent = n < QZ.length ? `${c} right, ${n} of ${QZ.length} answered` : `Done: ${c} of ${QZ.length} right`;
        if (n === QZ.length && c > best) { best = c; $('#mcBest').textContent = c; try { localStorage.setItem('mtm-mc-best', c); } catch (_) {} }
      });
    });
  }
})();
