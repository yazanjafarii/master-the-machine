import numpy as np

def _norm(v):
    v = np.asarray(v, float); return v / np.linalg.norm(v)

def frame_from_dir(d):
    """rotation matrix whose local y axis = d"""
    y = _norm(d)
    t = np.array([0, 0, 1.0]) if abs(y[2]) < .9 else np.array([1.0, 0, 0])
    x = _norm(np.cross(t, y)); z = np.cross(x, y)
    return np.stack([x, y, z], 1)  # columns

class Prim:
    def __init__(s, kind, k=0.02, label=None, op='u', **kw):
        s.kind = kind; s.k = k; s.label = label; s.op = op; s.kw = kw
        if kind == 'ell':
            s.c = np.asarray(kw['c'], float); s.r = np.asarray(kw['r'], float)
            s.R = frame_from_dir(kw['up']) if kw.get('up') is not None else np.eye(3)
            if kw.get('rot') is not None: s.R = np.asarray(kw['rot'], float)
            m = s.r.max()
            s.lo = s.c - m; s.hi = s.c + m
        elif kind == 'cone':
            s.a = np.asarray(kw['a'], float); s.b = np.asarray(kw['b'], float)
            s.r1 = kw['r1']; s.r2 = kw['r2']
            m = max(s.r1, s.r2)
            s.lo = np.minimum(s.a, s.b) - m; s.hi = np.maximum(s.a, s.b) + m
        elif kind == 'box':
            s.c = np.asarray(kw['c'], float); s.h = np.asarray(kw['h'], float); s.rr = kw.get('rr', 0.005)
            s.R = frame_from_dir(kw['up']) if kw.get('up') is not None else np.eye(3)
            m = np.linalg.norm(s.h) + s.rr
            s.lo = s.c - m; s.hi = s.c + m
        pad = 2.5 * s.k + 0.012
        s.lo = s.lo - pad; s.hi = s.hi + pad

    def d(s, P):  # P (...,3)
        if s.kind == 'ell':
            q = (P - s.c) @ s.R
            k0 = np.linalg.norm(q / s.r, axis=-1)
            k1 = np.linalg.norm(q / (s.r * s.r), axis=-1)
            return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)
        if s.kind == 'box':
            q = np.abs((P - s.c) @ s.R) - s.h
            return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - s.rr
        a, b, r1, r2 = s.a, s.b, s.r1, s.r2
        ba = b - a; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr; il2 = 1.0 / l2
        pa = P - a; y = pa @ ba; z = y - l2
        w = pa * l2 - y[..., None] * ba
        x2 = (w * w).sum(-1); y2 = y * y * l2; z2 = z * z * l2
        k = np.sign(rr) * rr * rr * x2
        d3 = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
        d1 = np.sqrt(x2 + z2) * il2 - r2
        d2 = np.sqrt(x2 + y2) * il2 - r1
        out = np.where(np.sign(z) * a2 * z2 > k, d1, np.where(np.sign(y) * a2 * y2 < k, d2, d3))
        return out

def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)

def smax_sub(field, d, k):
    # subtract shape d from field
    nd = -d
    if k <= 0: return np.maximum(field, nd)
    h = np.clip(0.5 - 0.5 * (nd - field) / k, 0, 1)
    return nd * (1 - h) + field * h + k * h * (1 - h)

def evaluate(prims, lo, hi, step):
    lo = np.asarray(lo, float); hi = np.asarray(hi, float)
    n = np.ceil((hi - lo) / step).astype(int) + 1
    F = np.full(n, 0.25, np.float32)
    xs = [lo[i] + step * np.arange(n[i]) for i in range(3)]
    for p in prims:
        i0 = np.clip(np.floor((p.lo - lo) / step).astype(int), 0, n - 1)
        i1 = np.clip(np.ceil((p.hi - lo) / step).astype(int) + 1, 0, n)
        if np.any(i1 <= i0): continue
        X, Y, Z = np.meshgrid(xs[0][i0[0]:i1[0]], xs[1][i0[1]:i1[1]], xs[2][i0[2]:i1[2]], indexing='ij')
        P = np.stack([X, Y, Z], -1)
        d = p.d(P).astype(np.float32)
        sub = F[i0[0]:i1[0], i0[1]:i1[1], i0[2]:i1[2]]
        if p.op == 'u':
            F[i0[0]:i1[0], i0[1]:i1[1], i0[2]:i1[2]] = smin(sub, d, p.k)
        elif p.op == 's':
            F[i0[0]:i1[0], i0[1]:i1[1], i0[2]:i1[2]] = smax_sub(sub, d, p.k)
    return F, lo, step

def mesh(F, lo, step, target=None, ao=False):
    from skimage.measure import marching_cubes
    v, f, nrm, _ = marching_cubes(F, 0.0, spacing=(step, step, step))
    v = v + lo
    if target and len(f) > target:
        import fast_simplification
        v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_reduction=1 - target / len(f))
    return np.asarray(v, np.float32), np.asarray(f, np.int32)

def vnormals(v, f):
    n = np.zeros_like(v)
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for i in range(3): np.add.at(n, f[:, i], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

def bake_ao(v, f, F, lo, step):
    from scipy.ndimage import map_coordinates
    n = vnormals(v, f)
    occ = np.zeros(len(v))
    for h, w in [(0.006, 1.0), (0.014, .7), (0.028, .45), (0.05, .3), (0.08, .2)]:
        p = v + n * h
        idx = ((p - lo) / step).T
        d = map_coordinates(F, idx, order=1, mode='nearest')
        occ += w * np.clip(h - d, 0, None) / h
    ao = np.clip(1 - occ * 0.55, 0.25, 1)
    return ao.astype(np.float32)
