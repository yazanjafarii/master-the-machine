/* Master the Machine: exercise sketch engine (SVG). Each figure is drawn from joint angles. */
(function () {
  const C = { ink: '#15233F', fill: '#E4E9F0', far: '#C9D2DE', hl: '#9DC183', hlD: '#6F9A58', arrow: '#5B3D7A', prop: '#8C97A8', propF: '#F1F3F6', floor: '#15233F', nerve: '#C9A227', band: '#7B5EA7' };
  const D2R = Math.PI / 180;
  const v = a => [Math.sin(a * D2R), Math.cos(a * D2R)];           // angle from "down", + toward the face (+x)
  const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
  const LEN = { trunk: 58, neck: 8, head: 11.5, ua: 29, fa: 26, hd: 10, th: 42, shn: 41 };
  const W = { trunk: 21, neck: 8.5, ua: 9.5, fa: 8, hd: 6.5, th: 14, shn: 10.5, ft: 7 };

  const BASE = {
    stand: { R: 0, lean: 0, hip: 0, knee: 0, ank: 0, hip2: 0, knee2: 0, ank2: 0, sh: 8, el: 8, sh2: -6, el2: 6, wr: 0, wr2: 0, hf: 0, curve: 0 },
  };
  function full(p) { return Object.assign({}, BASE.stand, p || {}); }

  // forward kinematics for side view
  function fkSide(p0) {
    const p = full(p0), R = p.R;
    const P = [0, 0];
    const tA = (p.abs && p.abs.t != null) ? p.abs.t : 180 - p.lean + R;                    // trunk points from pelvis to neck
    const N = add(P, v(tA), LEN.trunk);
    const Sh = add(P, v(tA), LEN.trunk - 6);
    const hA = tA - (p.hf || 0);
    const Hc = add(add(N, v(hA), LEN.neck + LEN.head), v(hA + 90), p.hx || 0);
    const J = { P, N, Sh, Hc, tA, hA, curve: p.curve || 0 };
    for (const s of ['', '2']) {
      const thA = (p.abs && p.abs['th' + s] != null) ? p.abs['th' + s] : p['hip' + s] + R;
      const K = add(P, v(thA), LEN.th);
      const shA = (p.abs && p.abs['shn' + s] != null) ? p.abs['shn' + s] : thA - p['knee' + s];
      const A = add(K, v(shA), LEN.shn);
      const ftA = (p.abs && p.abs['ft' + s] != null) ? p.abs['ft' + s] : shA + 90 + p['ank' + s];
      const f = v(ftA), n = v(ftA - 90);
      const heel = [A[0] - f[0] * 4 + n[0] * 5, A[1] - f[1] * 4 + n[1] * 5];
      const toe = [A[0] + f[0] * 15 + n[0] * 5, A[1] + f[1] * 15 + n[1] * 5];
      const uaA = (p.abs && p.abs['ua' + s] != null) ? p.abs['ua' + s] : p['sh' + s] - p.lean + R;
      const E = add(Sh, v(uaA), LEN.ua);
      const faA = (p.abs && p.abs['fa' + s] != null) ? p.abs['fa' + s] : uaA + p['el' + s];
      const Wr = add(E, v(faA), LEN.fa);
      const hdA = faA + (p['wr' + s] || 0);
      const Hd = add(Wr, v(hdA), LEN.hd);
      Object.assign(J, { ['K' + s]: K, ['A' + s]: A, ['heel' + s]: heel, ['toe' + s]: toe, ['E' + s]: E, ['W' + s]: Wr, ['Hd' + s]: Hd, ['thA' + s]: thA, ['shA' + s]: shA, ['ftA' + s]: ftA, ['uaA' + s]: uaA, ['faA' + s]: faA });
    }
    return J;
  }
  // front view: x = figure's right (viewer's left) ... arms/legs in picture plane; R rotates whole figure (90 = lying, head left)
  function fkFront(p0) {
    const p = Object.assign({ R: 0, ua: -8, fa: -8, ua2: 8, fa2: 8, th: -3, shn: -3, th2: 3, shn2: 3, hf: 0, lean: 0 }, p0 || {});
    const R = p.R;
    const P = [0, 0];
    const tA = 180 + R - p.lean;
    const N = add(P, v(tA), LEN.trunk);
    const hA = tA - (p.hf || 0);
    const Hc = add(N, v(hA), LEN.neck + LEN.head);
    const perp = v(tA + 90);
    const J = { P, N, Hc, tA, hA, front: true, curve: 0 };
    for (const [s, sg] of [['', 1], ['2', -1]]) {
      const Sh = add(add(P, v(tA), LEN.trunk - 7), perp, 17 * sg);
      const Hp = add(P, perp, 7.5 * sg);
      const uaA = p['ua' + s] + R, faA = p['fa' + s] + R;
      const E = add(Sh, v(uaA), LEN.ua), Wr = add(E, v(faA), LEN.fa), Hd = add(Wr, v(faA + (p['wr' + s] || 0)), LEN.hd);
      const thA = p['th' + s] + R, shA = p['shn' + s] + R;
      const K = add(Hp, v(thA), LEN.th), A = add(K, v(shA), LEN.shn);
      const fd = v(shA + 90 * sg * 0 + (p['ft' + s] || 0) * 8);
      const toe = add(A, v(shA + (sg > 0 ? -60 : 60) * (p.feetOut || 0.35)), 9);
      Object.assign(J, { ['Sh' + s]: Sh, ['Hp' + s]: Hp, ['E' + s]: E, ['W' + s]: Wr, ['Hd' + s]: Hd, ['K' + s]: K, ['A' + s]: A, ['toe' + s]: toe, ['heel' + s]: A });
    }
    return J;
  }

  const seg = (a, b, w, fill, stroke, extra) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"${extra || ''}/>`;
  function trunkPath(J, w, col) {
    const [a, b] = [J.P, J.N];
    if (!J.curve) return seg(a, b, w, col, col);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = v(J.tA - 90);
    const c = [m[0] + n[0] * J.curve, m[1] + n[1] * J.curve];
    return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  }

  // smooth anatomy: each limb is a tapered, gently bulging capsule; the torso has chest, waist and hips; soft shading
  const TAPER = { ua: [5.6, 4.1, .16], fa: [4.4, 3.0, .12], hd: [3.1, 2.5, .28], th: [7.8, 5.0, .12], shn: [5.3, 3.1, .18], ft: [3.4, 2.3, .1] };
  const f1 = n => n.toFixed(1), P2 = p => f1(p[0]) + ' ' + f1(p[1]);
  function capsule(a, b, ra, rb, bulge) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-3, d = [dx / L, dy / L], n = [-d[1], d[0]];
    const rm = Math.max(ra, rb) * (1 + bulge), q = (t, r, sg) => [a[0] + dx * t + n[0] * r * sg, a[1] + dy * t + n[1] * r * sg];
    const A1 = q(0, ra, 1), B1 = q(1, rb, 1), B2 = q(1, rb, -1), A2 = q(0, ra, -1);
    const c1 = q(.3, rm, 1), c2 = q(.68, (rm + rb) / 2 * 1.02, 1), c3 = q(.68, (rm + rb) / 2 * 1.02, -1), c4 = q(.3, rm, -1);
    return `M${P2(A1)} C${P2(c1)} ${P2(c2)} ${P2(B1)} A${f1(rb)} ${f1(rb)} 0 0 0 ${P2(B2)} C${P2(c3)} ${P2(c4)} ${P2(A2)} A${f1(ra)} ${f1(ra)} 0 0 0 ${P2(A1)}Z`;
  }
  function torso(J, grow) {   // centreline from pelvis to neck (bent if the spine curves), widths for hips, waist, chest, shoulders
    const a = J.P, b = J.N, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nn = v(J.tA - 90), cv = J.curve || 0, c = [m[0] + nn[0] * cv, m[1] + nn[1] * cv];
    const pt = t => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
    const WID = J.front ? [[0, 10.5], [.35, 9], [.7, 11.6], [1, 9]] : [[0, 11.2], [.38, 9.4], [.72, 11.4], [1, 8.2]];
    const L = [], R = [];
    for (const [t, w0] of WID) { const p = pt(t), p2 = pt(Math.min(1, t + .02)), p1 = pt(Math.max(0, t - .02)); const tx = p2[0] - p1[0], ty = p2[1] - p1[1], l = Math.hypot(tx, ty) || 1; const nx = -ty / l, ny = tx / l, w = w0 + grow;
      L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]); }
    const smooth = pts => { let d = ''; for (let k = 1; k < pts.length; k++) { const p0 = pts[k - 1], p1 = pts[k], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; d += k === 1 ? ` Q${P2(p0)} ${f1(mx)} ${f1(my)}` : ` T${f1(mx)} ${f1(my)}`; } return d + ` L${P2(pts[pts.length - 1])}`; };
    const Rr = R.slice().reverse();
    return `M${P2(L[0])}${smooth(L)} Q${P2(b)} ${P2(Rr[0])}${smooth(Rr)} Q${P2(a)} ${P2(L[0])}Z`;
  }
  let GID = 0;
  function drawFigure(J, opt) {
    const hl = new Set(opt.hl || []), ghost = opt.ghost, id = 'g' + (++GID);
    const ink = C.ink, o = ghost ? 1.8 : 2.4;
    const grad = (k, c0, c1) => `<linearGradient id="${id}${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`;
    const defs = ghost ? '' : `<defs>${grad('n', '#F7F9FC', C.fill)}${grad('f', '#D9E0EA', C.far)}${grad('h', '#BFE0A4', C.hl)}</defs>`;
    const paint = (name, far) => ghost ? '#EEF1F5' : hl.has(name) ? `url(#${id}h)` : far ? `url(#${id}f)` : `url(#${id}n)`;
    const shape = (d, fill) => [`<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${o}" stroke-linejoin="round"/>`, `<path d="${d}" fill="${fill}"/>`];
    const limb = (s, far) => {
      const segs = [['ua', J['Sh' + s] || J.Sh, J['E' + s]], ['fa', J['E' + s], J['W' + s]], ['hd', J['W' + s], J['Hd' + s]],
        ['th', J['Hp' + s] || J.P, J['K' + s]], ['shn', J['K' + s], J['A' + s]], ['ft', J['heel' + s], J['toe' + s]]];
      let out = '', inn = '';
      for (const [k, a, b] of segs) { if (!a || !b) continue; const [ra, rb, bg] = TAPER[k]; const [x, y] = shape(capsule(a, b, ra, rb, bg), paint(k + s, far)); out += x; inn += y; }
      return out + inn;
    };
    const order = opt.order || ['far', 'body', 'near'];
    let svg = defs;
    for (const layer of order) {
      if (layer === 'far') svg += limb('2', true);
      if (layer === 'near') svg += limb('', false);
      if (layer === 'body') {
        const tfill = paint('trunk', false), nk = add(J.N, v(J.hA), LEN.neck + 2);
        const neckD = capsule(J.N, nk, 4.6, 4.0, .02), hr = LEN.head, rot = 180 - J.hA;
        const headD = `M${f1(J.Hc[0] - hr * .92)} ${f1(J.Hc[1])} a${f1(hr * .92)} ${f1(hr)} 0 1 0 ${f1(hr * 1.84)} 0 a${f1(hr * .92)} ${f1(hr)} 0 1 0 ${f1(-hr * 1.84)} 0Z`;
        const T = shape(torso(J, 0), tfill), Nk = shape(neckD, paint('neck', false)), H = shape(headD, paint('head', false));
        let sh = '';
        if (J.front) { const S = shape(capsule(J.Sh, J.Sh2, 5.2, 5.2, .05), tfill), Hp = shape(capsule(J.Hp, J.Hp2, 6.4, 6.4, .02), tfill); sh = S[0] + Hp[0]; svg += T[0] + Nk[0] + sh + `<g transform="rotate(${f1(rot)} ${P2(J.Hc)})">${H[0]}</g>` + T[1] + S[1] + Hp[1] + Nk[1] + `<g transform="rotate(${f1(rot)} ${P2(J.Hc)})">${H[1]}</g>`; }
        else svg += T[0] + Nk[0] + `<g transform="rotate(${f1(rot)} ${P2(J.Hc)})">${H[0]}</g>` + T[1] + Nk[1] + `<g transform="rotate(${f1(rot)} ${P2(J.Hc)})">${H[1]}</g>`;
        if (!J.front && !opt.noNose) { // nose and ear show which way the face points
          const nose = add(J.Hc, v(J.hA - 90), LEN.head * .9);
          svg += `<path d="M${P2(nose)} q${f1(v(J.hA - 90)[0] * 3.2 + v(J.hA + 180)[0] * 1.6)} ${f1(v(J.hA - 90)[1] * 3.2 + v(J.hA + 180)[1] * 1.6)} ${f1(v(J.hA + 180)[0] * 3.4)} ${f1(v(J.hA + 180)[1] * 3.4)}" stroke="${ink}" stroke-width="${ghost ? 1.3 : 1.8}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
          if (opt.jaw != null && !ghost) {
            const m0 = add(add(J.Hc, v(J.hA - 90), 7), v(J.hA + 180), 5.5);
            const m1 = add(m0, v(J.hA - 90 + 180 - opt.jaw), 5);
            svg += `<path d="M${P2(m0)} L${P2(m1)}" stroke="${ink}" stroke-width="1.6"/>`;
          }
        }
      }
    }
    return `<g${ghost ? ' opacity=".5"' : ''}>${svg}</g>`;
  }

  function bboxOf(J) {
    const pts = [];
    for (const k in J) { const p = J[k]; if (Array.isArray(p) && p.length === 2 && typeof p[0] === 'number') pts.push(p); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    // pad for thickness & head
    x0 = Math.min(x0, J.Hc[0] - 13); x1 = Math.max(x1, J.Hc[0] + 13); y0 = Math.min(y0, J.Hc[1] - 13); y1 = Math.max(y1, J.Hc[1] + 13);
    return [x0 - 6, y0 - 6, x1 + 6, y1 + 6];
  }
  function lowest(J) {
    let y = -1e9;
    const R = { P: 10.5, N: 10.5, K: 7, K2: 7, A: 5.5, A2: 5.5, heel: 4, heel2: 4, toe: 4, toe2: 4, E: 5, E2: 5, W: 4, W2: 4, Hd: 3.5, Hd2: 3.5, Hc: 13, Sh: 10, Hp: 7, Hp2: 7 };
    for (const k in R) if (J[k]) y = Math.max(y, J[k][1] + R[k]);
    if (J.curve && !J.front) { const m = [(J.P[0] + J.N[0]) / 2, (J.P[1] + J.N[1]) / 2], n = v(J.tA - 90); y = Math.max(y, m[1] + n[1] * J.curve / 2 + 11); }
    return y;
  }
  function shift(J, dx, dy) { const o = {}; for (const k in J) { const p = J[k]; o[k] = (Array.isArray(p) && p.length === 2 && typeof p[0] === 'number') ? [p[0] + dx, p[1] + dy] : p; } return o; }
  const RAD = { heel: 4, heel2: 4, toe: 4, toe2: 4, K: 7, K2: 7, A: 5.5, A2: 5.5, P: 10.5, E: 5, E2: 5, W: 4, W2: 4, Hd: 3.5, Hd2: 3.5, N: 10.5, Hc: 13 };

  function arrow(a, b, bend, dashed) {
    { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 22) { const k = L ? 22 / L : 0; a = L ? [b[0] - dx * k, b[1] - dy * k] : [b[0], b[1] + 22]; } }
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]) || 1;
    const n = [-d[1] / L, d[0] / L], c = [m[0] + n[0] * bend, m[1] + n[1] * bend];
    const t = [b[0] - c[0], b[1] - c[1]], tl = Math.hypot(t[0], t[1]) || 1, u = [t[0] / tl, t[1] / tl];
    const h1 = [b[0] - u[0] * 8 - u[1] * 4.5, b[1] - u[1] * 8 + u[0] * 4.5], h2 = [b[0] - u[0] * 8 + u[1] * 4.5, b[1] - u[1] * 8 - u[0] * 4.5];
    return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="${C.arrow}" stroke-width="2.2"${dashed ? ' stroke-dasharray="4 3"' : ''} stroke-linecap="round"/><path d="M${h1[0].toFixed(1)} ${h1[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)} L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}" fill="none" stroke="${C.arrow}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const rect = (x, y, w, h, extra) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${C.propF}" stroke="${C.prop}" stroke-width="1.6" rx="2"${extra || ''}/>`;
  const line = (a, b, col, w, dash) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash ? ' stroke-dasharray="' + dash + '"' : ''}/>`;
  const circ = (c, r, fill, stroke) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="${fill || C.propF}" stroke="${stroke || C.prop}" stroke-width="1.6"/>`;
  const dumbbell = (c, ang) => { const d = v((ang || 90)); const a = add(c, d, -8), b = add(c, d, 8); return line(a, b, C.ink, 3) + circ(a, 4.5, C.ink, C.ink) + circ(b, 4.5, C.ink, C.ink); };

  const FLOOR = 228, VW = 320, VH = 244;

  // generic layout for side/front figures
  function layout(ex) {
    const fk = ex.view === 'front' ? fkFront : fkSide;
    const poses = (ex.poses || [ex.pose]).map(fk);
    const grounds = ex.ground || [];
    const placed = poses.map((J, i) => {
      const g = grounds[i] || ex.g || null;
      if (g && g.j) {
        const p = J[g.j], r = RAD[g.j] || 4;
        const dx = g.x != null ? g.x - p[0] : 0;
        return shift(J, dx, (FLOOR - (g.lift || 0)) - (p[1] + r));
      }
      return shift(J, 0, FLOOR - (g && g.lift || 0) - lowest(J));
    });
    // center horizontally using union bbox (unless every pose was anchored in x)
    const anchoredX = (grounds.length ? grounds : [ex.g || {}]).every(g => g && g.x != null);
    let bb = [1e9, 1e9, -1e9, -1e9];
    for (const J of placed) { const b = bboxOf(J); bb = [Math.min(bb[0], b[0]), Math.min(bb[1], b[1]), Math.max(bb[2], b[2]), Math.max(bb[3], b[3])]; }
    const extra = ex.pad || [0, 0];
    const dx = anchoredX ? 0 : (VW / 2 - (bb[0] + bb[2]) / 2) + (ex.dx || 0);
    return placed.map(J => shift(J, dx, 0));
  }

  function render(ex) {
    if (ex.view === 'hand') return renderHand(ex);
    if (ex.view === 'foot') return renderFoot(ex);
    if (ex.view === 'footTop') return renderFootTop(ex);
    if (ex.view === 'palm') return renderPalm(ex);
    const Js = layout(ex);
    const end = Js[Js.length - 1], start = Js[0];
    let back = '', front = '';
    if (ex.props) for (const pr of ex.props) { const s = PROPS[pr.t](pr, end, start, Js); if (pr.front) front += s; else back += s; }
    let figs = '';
    if (Js.length > 1 && !ex.noGhost) figs += drawFigure(start, { ghost: true, jaw: ex.jaw && ex.jaw[0], noNose: ex.noNose });
    figs += drawFigure(end, { hl: ex.hl, jaw: ex.jaw && ex.jaw[1], noNose: ex.noNose });
    if (ex.nerve) { const pts = ex.nerve.map(k => end[k]); front += `<polyline points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${C.nerve}" stroke-width="2.2" stroke-dasharray="5 3" stroke-linecap="round"/>`; }
    let arr = '';
    for (const a of (ex.arrows || [])) {
      const from = a.from ? a.from(start, end) : start[a.j], to = a.to ? a.to(start, end) : end[a.j];
      const off = a.off || [0, 0];
      arr += arrow([from[0] + off[0], from[1] + off[1]], [to[0] + off[0], to[1] + off[1]], a.bend || 0, a.dash);
    }
    if (ex.hold) { const p = end[ex.hold]; arr += `<g transform="translate(${(p[0] + 16).toFixed(1)} ${(p[1] - 22).toFixed(1)})"><circle r="10" fill="#fff" stroke="${C.arrow}" stroke-width="1.8"/><path d="M0 -5 V0 L4 3" stroke="${C.arrow}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`; }
    const floor = ex.noFloor ? '' : `<line x1="18" y1="${FLOOR}" x2="${VW - 18}" y2="${FLOOR}" stroke="${C.floor}" stroke-width="1.4"/>` + Array.from({ length: 19 }, (_, i) => `<line x1="${24 + i * 15}" y1="${FLOOR + 1}" x2="${16 + i * 15}" y2="${FLOOR + 8}" stroke="${C.prop}" stroke-width="1"/>`).join('');
    let vb = `0 0 ${VW} ${VH}`;
    let bb = [1e9, 1e9, -1e9, -1e9];
    for (const J of Js) { const b = bboxOf(J); bb = [Math.min(bb[0], b[0]), Math.min(bb[1], b[1]), Math.max(bb[2], b[2]), Math.max(bb[3], b[3])]; }
    let sc = 1;
    if (!ex.crop) sc = Math.min(1, (FLOOR - 6) / Math.max(1, FLOOR - bb[1]), (VW - 16) / Math.max(1, bb[2] - bb[0]));
    const cx = (bb[0] + bb[2]) / 2;
    const tr = sc < 1 ? ` transform="translate(${cx.toFixed(1)} ${FLOOR}) scale(${sc.toFixed(3)}) translate(${(-cx).toFixed(1)} ${-FLOOR})"` : '';
    if (ex.crop === 'upper') { const c = end.Hc, P = end.P; const cx = c[0] * 0.5 + P[0] * 0.5 + (ex.cropDx || 0), cy = c[1] * 0.62 + P[1] * 0.38 + (ex.cropDy || 0); vb = `${(cx - 125).toFixed(1)} ${(cy - 95).toFixed(1)} 250 190.6`; }
    else if (ex.crop === 'head') { const c = end.Hc; vb = `${(c[0] - 80 + (ex.cropDx || 0)).toFixed(1)} ${(c[1] - 44).toFixed(1)} 160 122`; }
    else if (Array.isArray(ex.crop)) vb = ex.crop.join(' ');
    return wrap(vb, floor + `<g${tr}>` + back + figs + front + arr + '</g>', ex);
  }
  function wrap(vb, body, ex) {
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${(ex.name || '').replace(/"/g, '')}" class="exsk"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${C.propF}"/><line x1="0" y1="0" x2="0" y2="6" stroke="${C.prop}" stroke-width="1"/></pattern></defs>${body}</svg>`;
  }

  const PROPS = {
    wall: (p, J) => { const x = (J[p.j] ? J[p.j][0] : 160) + (p.dx || 0); return `<rect x="${(p.side === 'l' ? x - 10 : x).toFixed(1)}" y="${(FLOOR - (p.h || 175)).toFixed(1)}" width="10" height="${p.h || 175}" fill="url(#hatch)" stroke="${C.prop}" stroke-width="1.4"/>`; },
    step: (p, J) => { const t = J[p.j || 'toe']; const x0 = t[0] + (p.x0 != null ? p.x0 : -16); return rect(x0, FLOOR - (p.h || 22), p.w || 60, p.h || 22); },
    box: (p, J) => { const t = J[p.j || 'P']; return rect(t[0] + (p.x0 || -20), FLOOR - p.h, p.w || 46, p.h); },
    chair: (p, J) => { const t = J.P; const y = t[1] + 11; const x0 = t[0] + (p.x0 != null ? p.x0 : -18); return rect(x0, y, 40, 5) + line([x0 + 3, y + 5], [x0 + 3, FLOOR], C.prop, 2) + line([x0 + 37, y + 5], [x0 + 37, FLOOR], C.prop, 2) + (p.back === false ? '' : line([x0 + (p.backR ? 39 : 1), y], [x0 + (p.backR ? 41 : -1), y - 44], C.prop, 2.4)); },
    table: (p, J) => { const t = J[p.j || 'W']; const y = t[1] + (p.dy || 6); const x0 = t[0] + (p.x0 || -40); return rect(x0, y, p.w || 70, 6) + line([x0 + 6, y + 6], [x0 + 6, FLOOR], C.prop, 2) + line([x0 + (p.w || 70) - 6, y + 6], [x0 + (p.w || 70) - 6, FLOOR], C.prop, 2); },
    band: (p, J) => { const a = J[p.j]; const b = p.anchor ? (typeof p.anchor === 'function' ? p.anchor(J) : p.anchor) : [a[0] + (p.dx || 60), a[1] + (p.dy || 0)]; return line(a, b, C.band, 2.4) + `<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="3.5" fill="${C.band}"/>`; },
    db: (p, J) => dumbbell(J[p.j || 'Hd'], p.ang),
    ball: (p, J) => { const c = typeof p.c === 'function' ? p.c(J) : J[p.j]; return circ([c[0] + (p.dx || 0), c[1] + (p.dy || 0)], p.r || 8, '#fff', C.prop); },
    roller: (p, J) => { const c = typeof p.c === 'function' ? p.c(J) : J[p.j]; return circ([c[0], FLOOR - 13], 13, C.propF, C.prop); },
    towel: (p, J) => { const c = J[p.j || 'toe']; return `<ellipse cx="${(c[0] + (p.dx || 0)).toFixed(1)}" cy="${(FLOOR - 3.5).toFixed(1)}" rx="${p.rx || 8}" ry="3.5" fill="#fff" stroke="${C.prop}" stroke-width="1.4"/>`; },
    mat: (p, J) => rect(40, FLOOR - 4, 240, 4),
    wedge: (p, J) => { const t = J[p.j || 'heel']; const x0 = t[0] + (p.x0 || -30), w = p.w || 70; return `<path d="M${x0} ${FLOOR} L${x0 + w} ${FLOOR} L${x0} ${FLOOR - (p.h || 22)} Z" fill="${C.propF}" stroke="${C.prop}" stroke-width="1.6"/>`; },
    bench: (p, J) => { const t = J[p.j || 'P']; const x0 = t[0] + (p.x0 || -50), h = p.h || 30; return rect(x0, FLOOR - h, p.w || 100, 6) + line([x0 + 8, FLOOR - h + 6], [x0 + 8, FLOOR], C.prop, 2) + line([x0 + (p.w || 100) - 8, FLOOR - h + 6], [x0 + (p.w || 100) - 8, FLOOR], C.prop, 2); },
    dowel: (p, J) => { const a = add(J.Hc, v(J.tA + 90), 13), b = add(J.P, v(J.tA + 90), 14); const d = [b[0] - a[0], b[1] - a[1]]; return line([a[0] - d[0] * 0.2, a[1] - d[1] * 0.2], [b[0] + d[0] * 0.12, b[1] + d[1] * 0.12], '#8B6B3E', 3.2); },
    frame: (p, J) => { const x = J[p.j][0] + (p.dx || 0); return line([x, FLOOR], [x, 18], C.prop, 5) + line([x, 18], [x + (p.top || 0), 18], C.prop, 5); },
    hammer: (p, J) => { const c = J[p.j || 'Hd']; const d = v(p.ang || 180); const e = add(c, d, 30); return line(c, e, '#8B6B3E', 3.2) + `<rect x="${(e[0] - 7).toFixed(1)}" y="${(e[1] - 4).toFixed(1)}" width="14" height="8" fill="${C.ink}" transform="rotate(${(-(p.ang || 180) + 180).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)})"/>`; },
    bike: (p, J) => { const s = [J.P[0], J.P[1] + 12]; const crank = [(J.A[0] + J.A2[0]) / 2, (J.A[1] + J.A2[1]) / 2 + 6]; const h = [J.Hd[0] + 2, J.Hd[1] + 3]; const f = (a, b) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`; const fw = [h[0] + 6, FLOOR - 26]; return `<g stroke="${C.prop}" stroke-width="2.6" fill="none" stroke-linecap="round">${f([s[0] - 12, s[1]], [s[0] + 12, s[1]])}${f(s, crank)}${f(crank, h)}${f(h, [h[0] - 8, h[1] - 6])}${f(crank, fw)}<circle cx="${fw[0].toFixed(1)}" cy="${fw[1].toFixed(1)}" r="22" fill="${C.propF}"/><circle cx="${crank[0].toFixed(1)}" cy="${crank[1].toFixed(1)}" r="8"/>${f([crank[0] - 30, FLOOR], [fw[0] + 30, FLOOR])}${f([crank[0], crank[1]], [crank[0] - 18, FLOOR])}${f(J.A, J.A2)}</g>`; },
    mirror: (p, J) => rect(J.P[0] - 3, J.W[1] - 30, 6, 34),
    cushion: (p, J) => { const c = J[p.j || 'A']; return `<ellipse cx="${c[0].toFixed(1)}" cy="${(FLOOR - 5).toFixed(1)}" rx="24" ry="6" fill="#fff" stroke="${C.prop}" stroke-width="1.6"/>`; },
    label: (p) => `<text x="${p.x}" y="${p.y}" font-size="11" fill="${C.ink}" font-family="IBM Plex Sans,system-ui">${p.s}</text>`,
  };

  // ---------- closeups ----------
  function renderHand(ex) {
    // forearm resting on table edge, side view. ex.wr: [start,end] wrist angle (+ up = extension); ex.palm 'down'|'up'|'side'
    const el = [70, 140], wr = [178, 140];
    let s = rect(30, 148, 160, 10) + line([40, 158], [40, FLOOR], C.prop, 2.4) + line([180, 158], [180, FLOOR], C.prop, 2.4);
    if (ex.towel) s += `<ellipse cx="170" cy="146" rx="10" ry="5" fill="#fff" stroke="${C.prop}" stroke-width="1.4"/>`;
    const handAt = (a, ghost) => {
      const d = [Math.cos(-a * D2R), Math.sin(-a * D2R)];
      const k = [wr[0] + d[0] * 26, wr[1] + d[1] * 26], tip = [wr[0] + d[0] * 46, wr[1] + d[1] * 46];
      const curl = ex.palm === 'up' ? 1 : -1;
      const fd = [Math.cos((-a + (ex.grip ? 75 * curl * -1 : 0)) * D2R), Math.sin((-a + (ex.grip ? 75 * curl * -1 : 0)) * D2R)];
      const f = ex.grip ? [k[0] + fd[0] * 16, k[1] + fd[1] * 16] : tip;
      let g = seg(wr, k, 15 + 2.6, 0, C.ink) + seg(k, f, 8 + 2.6, 0, C.ink) + seg(wr, k, 15, 0, ghost ? '#EEF1F5' : C.fill) + seg(k, f, 8, 0, ghost ? '#EEF1F5' : C.fill);
      if (ex.tool === 'db') g += dumbbell([k[0] + d[0] * 2 + (ex.palm === 'up' ? 0 : 0), k[1] + d[1] * 2 + (ex.palm === 'up' ? -9 : 9)], 0);
      if (ex.tool === 'ball' && !ghost) g += circ([k[0] + 4, k[1] + 9], 9, '#fff', C.prop);
      return `<g${ghost ? ' opacity=".55"' : ''}>${g}</g>`;
    };
    s += seg(el, wr, 17 + 2.6, 0, C.ink) + seg(el, wr, 17, 0, C.hl) + `<circle cx="${el[0]}" cy="${el[1]}" r="12" fill="${C.ink}"/><circle cx="${el[0]}" cy="${el[1]}" r="9.6" fill="${C.fill}"/>`;
    s += handAt(ex.wr[0], true) + handAt(ex.wr[1], false);
    if (ex.tool === 'hammer') { for (const [a, gh] of [[ex.rot[0], true], [ex.rot[1], false]]) { const c = [wr[0] + 22, wr[1]]; const d = v(180 + a); const e = add(c, d, 40); s += `<g${gh ? ' opacity=".45"' : ''}>${line(c, e, '#8B6B3E', 3.4)}<rect x="${(e[0] - 8).toFixed(1)}" y="${(e[1] - 4.5).toFixed(1)}" width="16" height="9" fill="${C.ink}" transform="rotate(${(-a).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)})"/></g>`; } s += arrow(add([wr[0] + 22, wr[1]], v(180 + ex.rot[0]), 46), add([wr[0] + 22, wr[1]], v(180 + ex.rot[1]), 46), -14); }
    else { const p0 = [wr[0] + Math.cos(-ex.wr[0] * D2R) * 54, wr[1] + Math.sin(-ex.wr[0] * D2R) * 54], p1 = [wr[0] + Math.cos(-ex.wr[1] * D2R) * 54, wr[1] + Math.sin(-ex.wr[1] * D2R) * 54]; s += arrow(p0, p1, ex.wr[1] > ex.wr[0] ? 12 : -12, ex.ecc); }
    return wrap(`0 0 ${VW} ${VH}`, `<line x1="18" y1="${FLOOR}" x2="${VW - 18}" y2="${FLOOR}" stroke="${C.floor}" stroke-width="1.4"/>` + s, ex);
  }
  function renderPalm(ex) {
    // palm view: fingers up. ex.fingers: [start,end] curl 0..1 ; ex.thumb: [start,end] 0..1 (opposition) ; ex.band
    const base = [160, 170];
    const draw = (curl, th, ghost) => {
      let g = `<rect x="${base[0] - 34}" y="${base[1] - 60}" width="68" height="64" rx="16" fill="${C.ink}"/><rect x="${base[0] - 31.5}" y="${base[1] - 57.5}" width="63" height="59" rx="14" fill="${ghost ? '#EEF1F5' : C.fill}"/>`;
      g += seg([base[0], base[1] + 4], [base[0], FLOOR + 4], 34 + 2.6, 0, C.ink) + seg([base[0], base[1] + 4], [base[0], FLOOR + 4], 34, 0, ghost ? '#EEF1F5' : C.fill);
      const xs = [-24, -8, 8, 24], ls = [40, 46, 43, 34];
      xs.forEach((x, i) => {
        const L = ls[i] * (1 - 0.62 * curl), y0 = base[1] - 60;
        g += seg([base[0] + x, y0 + 4], [base[0] + x * (1 - 0.15 * curl), y0 - L], 11 + 2.6, 0, C.ink) + seg([base[0] + x, y0 + 4], [base[0] + x * (1 - 0.15 * curl), y0 - L], 11, 0, ghost ? '#EEF1F5' : (ex.hl === 'fingers' ? C.hl : C.fill));
      });
      const t0 = [base[0] - 30, base[1] - 22];
      const tEnd = [t0[0] - 26 + th * 60, t0[1] - 30 - th * 30];
      g += seg(t0, tEnd, 13 + 2.6, 0, C.ink) + seg(t0, tEnd, 13, 0, ghost ? '#EEF1F5' : (ex.hl === 'thumb' ? C.hl : C.fill));
      return `<g${ghost ? ' opacity=".5"' : ''}>${g}</g>`;
    };
    let s = draw(ex.fingers[0], ex.thumb[0], true) + draw(ex.fingers[1], ex.thumb[1], false);
    if (ex.band) s += `<ellipse cx="${base[0]}" cy="${base[1] - 92}" rx="38" ry="5" fill="none" stroke="${C.band}" stroke-width="2.6"/>`;
    if (ex.arrowT) s += arrow([base[0] - 62, base[1] - 50], [base[0] - 6, base[1] - 88], 18);
    if (ex.arrowF) s += arrow([base[0] + 50, base[1] - 108], [base[0] + 50, base[1] - 70], 10);
    if (ex.spread) s += arrow([base[0] - 10, base[1] - 112], [base[0] - 46, base[1] - 112], 0) + arrow([base[0] + 10, base[1] - 112], [base[0] + 46, base[1] - 112], 0);
    return wrap(`0 0 ${VW} ${VH}`, s, ex);
  }
  function renderFoot(ex) {
    // side view of shin, foot and big toe; ex.toe [start,end] degrees of big-toe extension; ex.ank [start,end]
    const A = [140, 160];
    const draw = (ank, toeA, ghost) => {
      const sh0 = [A[0] - 6, 40];
      const fA = 90 + ank, f = v(fA), n = v(fA - 90);
      const heel = [A[0] - f[0] * 16 + n[0] * 26, A[1] - f[1] * 16 + n[1] * 26];
      const ball = [A[0] + f[0] * 70 + n[0] * 28, A[1] + f[1] * 70 + n[1] * 28];
      const toeEnd = add(ball, v(fA + toeA), 24);
      const fill = ghost ? '#EEF1F5' : C.fill;
      let g = seg(sh0, A, 30 + 2.6, 0, C.ink) + seg(heel, ball, 22 + 2.6, 0, C.ink) + seg(ball, toeEnd, 12 + 2.6, 0, C.ink) + `<circle cx="${A[0]}" cy="${A[1] + 6}" r="${17 + 1.3}" fill="${C.ink}"/>`;
      g += seg(sh0, A, 30, 0, fill) + `<circle cx="${A[0]}" cy="${A[1] + 6}" r="17" fill="${fill}"/>` + seg(heel, ball, 22, 0, ex.hl === 'foot' && !ghost ? C.hl : fill) + seg(ball, toeEnd, 12, 0, ex.hl === 'toe' && !ghost ? C.hl : fill);
      return `<g${ghost ? ' opacity=".5"' : ''}>${g}</g>`;
    };
    let s = draw(ex.ank ? ex.ank[0] : 0, ex.toe[0], true) + draw(ex.ank ? ex.ank[1] : 0, ex.toe[1], false);
    const ball = [A[0] + 70, A[1] + 28];
    if (ex.towel) s += `<path d="M${ball[0] - 40} ${FLOOR - 2} q20 -12 40 0 q20 12 40 0" fill="none" stroke="${C.prop}" stroke-width="4" stroke-linecap="round"/>`;
    if (ex.hand) s += `<rect x="${ball[0] + 6}" y="${ball[1] - 52}" width="18" height="30" rx="8" fill="${C.ink}"/><rect x="${ball[0] + 8}" y="${ball[1] - 50}" width="14" height="26" rx="7" fill="${C.far}"/>`;
    s += arrow(add(ball, v(90 + ex.toe[0]), 34), add(ball, v(90 + ex.toe[1]), 34), ex.toe[1] > ex.toe[0] ? 14 : -14);
    return wrap(`0 0 ${VW} ${VH}`, `<line x1="18" y1="${FLOOR}" x2="${VW - 18}" y2="${FLOOR}" stroke="${C.floor}" stroke-width="1.4"/>` + s, ex);
  }
  function renderFootTop(ex) {
    // top view of foot; ex.rot [start,end] degrees (+ = turning out / eversion); band anchor side
    const heel = [160, 190];
    const foot = (r, ghost) => {
      const t = `rotate(${r} ${heel[0]} ${heel[1]})`;
      const fill = ghost ? '#EEF1F5' : (ex.hl ? C.hl : C.fill);
      return `<g transform="${t}"${ghost ? ' opacity=".5"' : ''}><path d="M${heel[0] - 18} ${heel[1]} C${heel[0] - 22} ${heel[1] - 60} ${heel[0] - 30} ${heel[1] - 95} ${heel[0] - 18} ${heel[1] - 120} C${heel[0] - 4} ${heel[1] - 138} ${heel[0] + 26} ${heel[1] - 128} ${heel[0] + 28} ${heel[1] - 104} C${heel[0] + 30} ${heel[1] - 70} ${heel[0] + 20} ${heel[1] - 30} ${heel[0] + 18} ${heel[1]} C${heel[0] + 16} ${heel[1] + 22} ${heel[0] - 16} ${heel[1] + 22} ${heel[0] - 18} ${heel[1]} Z" fill="${fill}" stroke="${C.ink}" stroke-width="2.6"/>${ghost ? '' : `<line x1="${heel[0] - 20}" y1="${heel[1] - 104}" x2="${heel[0] + 28}" y2="${heel[1] - 104}" stroke="${C.band}" stroke-width="3"/>`}</g>`;
    };
    let s = foot(ex.rot[0], true) + foot(ex.rot[1], false);
    const tip = r => add(heel, v(180 + r), 104);
    const anchor = [heel[0] + (ex.rot[1] > ex.rot[0] ? -120 : 120), heel[1] - 104];
    s += line(tip(ex.rot[1]), anchor, C.band, 2.4) + `<circle cx="${anchor[0]}" cy="${anchor[1]}" r="4" fill="${C.band}"/>`;
    s += arrow(add(heel, v(180 + ex.rot[0]), 140), add(heel, v(180 + ex.rot[1]), 140), ex.rot[1] > ex.rot[0] ? 16 : -16);
    s += `<circle cx="${heel[0]}" cy="${heel[1] + 6}" r="22" fill="${C.ink}"/><circle cx="${heel[0]}" cy="${heel[1] + 6}" r="19.5" fill="${C.far}"/><text x="${heel[0]}" y="${heel[1] + 10}" text-anchor="middle" font-size="9" fill="${C.ink}" font-family="IBM Plex Sans,system-ui">shin</text>`;
    return wrap(`0 0 ${VW} ${VH}`, s, ex);
  }

  window.MTM_SKETCH = { render, C };
})();
