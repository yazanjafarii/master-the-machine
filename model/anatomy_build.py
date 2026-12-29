"""Skeleton, organs (meshes) and nerves/vessels/ducts (paths) inside the mannequin."""
import numpy as np, json, sys
import os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sdf import Prim, evaluate, mesh, _norm
from body import L, lerp, mx
from export import pack

def E(c, r, up=None, k=.006, op='u'): return Prim('ell', k=k, op=op, c=c, r=r, up=up)
def C(a, b, r1, r2=None, k=.004, op='u'): return Prim('cone', k=k, op=op, a=a, b=b, r1=r1, r2=r1 if r2 is None else r2)
def B(c, h, up=None, rr=.003, k=.003): return Prim('box', k=k, c=c, h=h, up=up, rr=rr)
def both(fn):
    out = []
    for s in (1, -1):
        f = (lambda p: np.asarray(p, float)) if s > 0 else mx
        out += fn(f, s)
    return out

S, Eb, W, H, K, A, fa = [L[k] for k in 'S E W H K A fa'.split()]

# ---------- spine curve ----------
def spine_pt(y):
    # z of vertebral body centre: cervical lordosis, thoracic kyphosis, lumbar lordosis
    ys = [1.59, 1.52, 1.455, 1.38, 1.30, 1.22, 1.15, 1.08, 1.02, 0.97]
    zs = [-0.012, -0.004, -0.022, -0.045, -0.055, -0.05, -0.04, -0.028, -0.03, -0.05]
    return np.array([0, y, np.interp(y, ys[::-1], zs[::-1])])

def skeleton():
    P = []
    # skull
    P += [E([0, 1.672, -0.014], [0.066, 0.086, 0.085], k=.01)]
    P += [E([0, 1.622, 0.03], [0.046, 0.042, 0.05], k=.012)]
    for s in (1, -1):
        P += [E([s * 0.03, 1.655, 0.078], [0.015, 0.013, 0.02], k=.004, op='s')]
        P += [C([s * 0.062, 1.636, 0.0], [s * 0.05, 1.636, 0.055], .005, k=.006)]
        P += [C([s * 0.05, 1.618, -0.004], [s * 0.046, 1.575, 0.004], .007, k=.004)]
        P += [C([s * 0.046, 1.575, 0.004], [s * 0.012, 1.553, 0.058], .0065, .006, k=.004)]
    P += [E([0, 1.62, 0.072], [0.009, 0.014, 0.02], k=.004, op='s')]
    P += [E([0, 1.556, 0.062], [0.016, 0.009, 0.008], k=.006)]
    for jaw, y in (('up', 1.586), ('lo', 1.574)):
        for th in np.linspace(-1.35, 1.35, 14):
            P += [E([0.025 * np.sin(th), y, 0.04 + 0.026 * np.cos(th)], [0.0034, 0.0048, 0.0032], k=.0012)]
    # vertebrae
    ys = np.concatenate([np.linspace(1.585, 1.462, 7), np.linspace(1.445, 1.155, 12), np.linspace(1.135, 0.995, 5)])
    for i, y in enumerate(ys):
        c = spine_pt(y); t = i / (len(ys) - 1)
        rb = 0.0085 + 0.0115 * t; hb = 0.0045 + 0.0035 * t; zb = 0.75 + 0.1 * t
        P += [Prim('cone', k=.0015, op='u', a=c + [0, -hb, 0], b=c + [0, hb, 0], r1=rb, r2=rb)]                      # body
        P += [Prim('cone', k=.001, op='u', a=c + [0, -hb - 0.002, 0], b=c + [0, -hb - 0.0005, 0], r1=rb * 0.92, r2=rb * 0.92)]  # disc
        ar = c + [0, 0, -rb - 0.008 - 0.004 * t]
        for sg in (1, -1):
            ped = c + [sg * rb * 0.62, 0.001, -rb * 0.85]
            P += [C(c + [sg * rb * 0.45, 0.0, -rb * 0.6], ped, .0026 + .001 * t, k=.0015), C(ped, ar, .0024 + .001 * t, k=.0015)]  # pedicle + lamina
            tp = c + [sg * (rb + 0.016 + 0.006 * (1 - abs(t - 0.4))), 0.002, -rb * 0.95]
            P += [C(ped, tp, .0026, .002, k=.0015)]                                                             # transverse process
        drop = 0.006 + 0.018 * np.sin(np.clip((t - 0.15) / 0.6, 0, 1) * np.pi) * 0.9
        P += [C(ar, ar + [0, -drop, -0.016 - 0.008 * t], .0028 + .0012 * t, .0022, k=.0015)]                # spinous process
    # sacrum & coccyx
    for j in range(5):
        tt = j / 4; c_ = np.array([0, 0.985 - tt * 0.085, -0.052 - 0.018 * tt * tt])
        P += [Prim('box', k=.004, op='u', c=c_, h=[0.042 * (1 - 0.62 * tt), 0.009, 0.011 * (1 - 0.4 * tt)], up=[0, 1, 0.3 + 0.4 * tt], rr=0.004)]
    P += [C([0, 0.89, -0.075], [0, 0.865, -0.06], .006, .004)]
    # ribs
    widths = [0.055, 0.08, 0.098, 0.112, 0.12, 0.125, 0.127, 0.125, 0.12, 0.112, 0.1, 0.085]
    depths = [0.05, 0.07, 0.085, 0.095, 0.1, 0.104, 0.105, 0.103, 0.098, 0.09, 0.075, 0.06]
    ends = [0.8, 0.8, 0.79, 0.78, 0.77, 0.75, 0.73, 0.7, 0.67, 0.64, 0.5, 0.42]
    drops = [0.02, 0.04, 0.06, 0.075, 0.085, 0.095, 0.1, 0.105, 0.11, 0.11, 0.09, 0.07]
    rib_end_pts = []
    for i in range(12):
        y0 = ys[7 + i]; c0 = spine_pt(y0); cz = c0[2] + depths[i]
        for s in (1, -1):
            pts = []
            for th in np.linspace(0.06, ends[i], 14) * np.pi:
                x = s * widths[i] * np.sin(th); z = cz - depths[i] * np.cos(th)
                y = y0 - drops[i] * (th / np.pi) ** 1.3 + 0.012 * np.sin(th)
                pts.append([x, y, z])
            for a, b in zip(pts[:-1], pts[1:]):
                P += [C(a, b, .0042, .0042, k=.002)]
            rib_end_pts.append((i, s, pts[-1]))
    # costal cartilage -> sternum
    for i, s, p in rib_end_pts:
        if i < 7:
            st = np.array([s * 0.012, 1.425 - i * 0.026, 0.108 + min(i, 4) * 0.002])
            m_ = (np.asarray(p) + st) / 2 + [0, 0.006 * (i > 3), 0.006]
            P += [C(p, m_, .0036, .0034, k=.002), C(m_, st, .0034, .0034, k=.002)]
        elif i < 10:
            tgt = np.array([s * 0.03, 1.255 - (i - 7) * 0.008, 0.112])
            m_ = (np.asarray(p) + tgt) / 2 + [0, 0.02, 0.008]
            P += [C(p, m_, .0032, .0032, k=.002), C(m_, tgt, .0032, .0032, k=.002)]
    P += [E([0, 1.418, 0.104], [0.022, 0.024, 0.007], k=.004)]
    P += [E([0, 1.325, 0.112], [0.015, 0.075, 0.006], up=[0, 1, 0.12], k=.004)]
    P += [C([0, 1.25, 0.113], [0, 1.225, 0.118], .006, .003)]

    def limb(f, s):
        Q = []
        # clavicle, scapula
        Q += [C(f([0.018, 1.44, 0.098]), f([0.07, 1.452, 0.084]), .0062, k=.003), C(f([0.07, 1.452, 0.084]), f([0.13, 1.462, 0.055]), .0058, .0055, k=.003), C(f([0.13, 1.462, 0.055]), f([0.19, 1.47, 0.0]), .0055, .0065, k=.003)]
        sup, inf, gl = f([0.07, 1.445, -0.072]), f([0.085, 1.27, -0.074]), f(S) + f([-0.028, 0.0, -0.022])
        med = [lerp(sup, inf, t) + f([-0.008 * np.sin(np.pi * t), 0, 0.0]) for t in np.linspace(0, 1, 9)]
        for a_, b_ in zip(med[:-1], med[1:]): Q += [C(a_, b_, .0042, .0042, k=.002)]          # medial border
        Q += [C(inf, gl + f([0, -0.03, 0]), .005, .006, k=.003), C(gl + f([0, -0.03, 0]), gl, .006, .006, k=.003)]  # lateral border
        Q += [C(sup, gl + f([0, 0.012, 0]), .0035, .003, k=.002)]                                # superior border
        for m in med[1:-1]: Q += [C(m, lerp(gl, inf, 0.15), .0024, .0028, k=.004)]                # blade
        Q += [E(gl, [0.009, 0.016, 0.011], k=.003)]                                               # glenoid
        sp0 = lerp(sup, inf, 0.28); acr = f([0.19, 1.468, -0.012])
        Q += [C(sp0, lerp(sp0, acr, .5) + f([0, 0.006, -0.012]), .0045, .006, k=.003), C(lerp(sp0, acr, .5) + f([0, 0.006, -0.012]), acr, .006, .006, k=.003)]  # spine
        Q += [E(acr + f([0.004, 0, 0.008]), [0.016, 0.005, 0.02], k=.003)]                         # acromion
        Q += [C(gl + f([0.0, 0.02, 0.012]), f([0.155, 1.44, 0.03]), .004, .0032, k=.002)]           # coracoid
        # humerus
        ua = _norm(f(Eb) - f(S))
        Q += [E(f(S) + f([-0.004, 0.0, 0.0]), [0.022, 0.024, 0.022], k=.004)]
        Q += [C(f(S) + ua * 0.02, f(Eb) - ua * 0.02, .0115, .0105, k=.006)]
        Q += [E(f(Eb), [0.027, 0.011, 0.013], k=.006)]
        # radius / ulna
        ze = np.array([0, 0, 1.0])
        Q += [C(f(Eb) + f([0.012, -0.01, 0.006]), f(W) + f([0.014, 0, 0.004]), .0065, .0095, k=.003)]
        Q += [C(f(Eb) + f([-0.008, 0.0, -0.016]), f(W) + f([-0.01, 0, -0.006]), .0085, .0055, k=.003)]
        # hand: carpals, metacarpals and phalanges along the body's own finger joints
        J = L.get('J')
        if J is not None:
            g = lambda k: f(J[k])
            Wr = f(W); pal = _norm(g('l-finger-3-1') - Wr)
            side_ax = _norm(g('l-finger-5-1') - g('l-finger-2-1'))
            for row, t in ((0, 0.12), (1, 0.27)):
                for j in range(4):
                    c = Wr + pal * (0.018 + t * 0.09) + side_ax * (-0.021 + j * 0.014)
                    Q += [E(c, [0.0065, 0.0055, 0.0075], up=pal, k=.002)]
            for n in (2, 3, 4, 5):
                f1 = g('l-finger-%d-1' % n); base = Wr + pal * 0.045 + side_ax * ((n - 3.5) * 0.013)
                Q += [C(base, f1 - _norm(f1 - base) * 0.004, .0042, .0036, k=.002), E(f1 - _norm(f1 - base) * 0.004, [0.0055, 0.0055, 0.0055], k=.002)]
                pts = [f1] + [g('l-finger-%d-%d' % (n, i)) for i in (2, 3, 4)]
                for i in range(3):
                    a, b = pts[i], pts[i + 1]; d = _norm(b - a); r = .0038 - i * .0007
                    Q += [C(a + d * 0.003, b - d * (0.002 if i < 2 else 0.0), r, r * 0.85, k=.0015)]
            t = [g('l-finger-1-%d' % i) for i in (1, 2, 3, 4)]
            Q += [E(t[0], [0.007, 0.006, 0.007], k=.002), C(t[0], t[1], .0048, .0042, k=.002)]
            Q += [C(t[1] + _norm(t[2] - t[1]) * 0.003, t[2], .0042, .0037, k=.0015), C(t[2] + _norm(t[3] - t[2]) * 0.003, t[3], .0036, .003, k=.0015)]
        # foot: tarsals, metatarsals and phalanges along the body's own toe joints
        if J is not None:
            Af = f(A)
            Q += [E(Af + [0, -0.012, 0.006], [0.017, 0.013, 0.024], k=.005)]                                    # talus
            Q += [E(np.array([Af[0] + s * 0.004, 0.034, Af[2] - 0.022]), [0.016, 0.021, 0.034], up=[0, 0.35, 1], k=.007)]  # calcaneus
            Q += [E(np.array([Af[0] - s * 0.008, 0.045, Af[2] + 0.052]), [0.015, 0.011, 0.01], k=.004)]          # navicular
            Q += [E(np.array([Af[0] + s * 0.02, 0.035, Af[2] + 0.06]), [0.011, 0.011, 0.016], k=.004)]          # cuboid
            for j in range(3): Q += [E(np.array([Af[0] - s * (0.02 - j * 0.011), 0.04 - j * 0.003, Af[2] + 0.075]), [0.0055, 0.01, 0.011], k=.003)]  # cuneiforms
            for n, cnt in ((1, 3), (2, 4), (3, 4), (4, 4), (5, 4)):
                m1 = g('l-toe-%d-1' % n); mb = np.array([m1[0] * 0.55 + Af[0] * 0.45, 0.038 - 0.002 * n, Af[2] + 0.085 + (0.0 if n < 4 else -0.012)])
                r0 = .0062 if n == 1 else .0042
                Q += [C(mb, m1, r0, r0 * 0.85, k=.002), E(m1, [r0 * 1.05] * 3, k=.002)]
                pts = [g('l-toe-%d-%d' % (n, i)) for i in range(1, cnt + 1)]
                for i in range(len(pts) - 1):
                    a, b = pts[i], pts[i + 1]; d = _norm(b - a); r = (r0 * 0.8) - i * .0006
                    Q += [C(a + d * 0.002, b, r, r * 0.85, k=.0012)]
        # pelvis: curved iliac wing fanning down to the acetabulum, crest, ischium and pubis forming the obturator ring
        Hf = f(H); acet = Hf + f([0.006, 0.01, -0.004])
        crest = [f([0.03 + 0.11 * np.sin(t * 1.35), 1.03 + 0.03 * np.sin(t * np.pi), -0.07 + 0.125 * (1 - np.cos(t * 1.35))]) for t in np.linspace(0, 1, 26)]
        for a_, b_ in zip(crest[:-1], crest[1:]): Q += [C(a_, b_, .0065, .0065, k=.003)]                       # iliac crest
        for i, c_ in enumerate(crest[1:-1]): Q += [C(c_ + f([0, -0.004, 0]), lerp(c_, acet, .55) + f([0, 0.0, 0.0]), .0045, .006, k=.007), C(lerp(c_, acet, .55), acet + f([0, 0.015, 0]), .006, .011, k=.008)]   # wing
        Q += [E(crest[-1], [0.009, 0.009, 0.009], k=.003)]                                                       # ASIS
        Q += [C(crest[0], f([0.022, 0.955, -0.07]), .008, .007, k=.005)]                                          # sacroiliac
        Q += [E(acet, [0.026, 0.026, 0.026], k=.006), E(acet + f([0.012, 0, 0]), [0.022, 0.022, 0.022], k=.004, op='s')]  # acetabulum socket
        isch = f([0.07, 0.86, -0.04]); pub = f([0.012, 0.885, 0.058])
        Q += [C(acet, isch, .011, .012, k=.006), E(isch, [0.012, 0.012, 0.012], k=.004)]                         # ischium + tuberosity
        Q += [C(acet + f([0, 0.0, 0.02]), pub, .008, .009, k=.004)]                                               # superior pubic ramus
        Q += [C(isch, f([0.02, 0.862, 0.05]), .006, .007, k=.004), C(f([0.02, 0.862, 0.05]), pub, .007, .009, k=.004)]  # ischiopubic ramus
        # femur: head, angled neck, trochanters, bowed shaft, two condyles
        tro = f([0.15, 0.925, -0.012]); lt = f([0.125, 0.875, -0.012])
        Q += [E(Hf, [0.023, 0.023, 0.023], k=.004), C(Hf, tro + f([-0.012, -0.012, 0]), .0135, .015, k=.006), E(tro, [0.014, 0.022, 0.017], k=.006), E(lt, [0.008, 0.009, 0.009], k=.004)]
        Kf = f(K); mid = lerp(tro, Kf, .5) + f([0, 0, 0.012])
        Q += [C(tro + f([-0.01, -0.03, 0]), mid, .0135, .012, k=.008), C(mid, Kf + f([0, 0.05, -0.006]), .012, .015, k=.008)]
        for dx in (-0.02, 0.02): Q += [E(Kf + f([dx, 0.02, -0.008]), [0.014, 0.018, 0.022], k=.012)]               # condyles
        Q += [E(Kf + f([0, 0.03, 0.036]), [0.016, 0.02, 0.0075], up=f([0, 1, 0.25]), k=.003)]                        # patella
        # tibia: plateau, tuberosity, shaft, medial malleolus; fibula with head and lateral malleolus
        Af = f(A)
        Q += [E(Kf + f([0, -0.012, -0.002]), [0.038, 0.012, 0.027], k=.006), E(Kf + f([0.0, -0.035, 0.03]), [0.009, 0.012, 0.007], k=.004)]
        Q += [C(Kf + f([0, -0.025, 0.006]), lerp(Kf, Af, .6) + f([-0.004, 0, 0.008]), .0145, .011, k=.008), C(lerp(Kf, Af, .6) + f([-0.004, 0, 0.008]), Af + f([-0.006, 0.03, 0.004]), .011, .013, k=.008)]
        Q += [E(Af + f([-0.016, 0.012, 0.004]), [0.008, 0.016, 0.01], k=.004)]                                     # medial malleolus
        Q += [E(Kf + f([0.032, -0.035, -0.014]), [0.008, 0.009, 0.008], k=.003), C(Kf + f([0.032, -0.035, -0.014]), Af + f([0.022, 0.01, -0.006]), .0055, .005, k=.003)]
        Q += [E(Af + f([0.022, 0.004, -0.006]), [0.007, 0.017, 0.009], k=.003)]                                      # lateral malleolus
        if L.get('J') is None:
            Q += [E(f(A) + f([0, -0.02, -0.006]), [0.016, 0.012, 0.022], k=.006)]  # talus
            Q += [E(np.array([f(A)[0], 0.03, A[2] - 0.03]), [0.016, 0.02, 0.034], up=[0, 0.4, 1], k=.008)]  # calcaneus
            Q += [E(np.array([f(A)[0] - s * 0.004, 0.04, A[2] + 0.05]), [0.022, 0.012, 0.022], k=.006)]  # navicular/cuboid
            ball = np.array([f(A)[0] - s * 0.004, 0.018, A[2] + 0.158])
            toes = [(-0.024, 0.052, .0058), (-0.004, 0.044, .0042), (0.012, 0.039, .004), (0.026, 0.034, .0038), (0.039, 0.028, .0036)]
            for dx, ln, r in toes:
                m0 = np.array([f(A)[0] + s * dx * 0.5, 0.036, A[2] + 0.07]); b0 = ball + np.array([s * dx, 0.0, 0.012 - abs(dx) * 0.3])
                Q += [C(m0, b0, r * 0.9, r * 0.8, k=.002)]
                b1 = b0 + np.array([s * dx * 0.08, -0.006, ln * 0.85])
                Q += [C(b0 + [0, 0, 0.004], b1, r * 0.75, r * 0.6, k=.002)]
        return Q
    P += both(limb)
    return P

def organ_prims():
    O = {}
    br = [E([0, 1.698, -0.012], [0.062, 0.058, 0.078], k=.01),
          E([0, 1.658, 0.022], [0.052, 0.03, 0.042], k=.02),
          Prim('box', k=.004, op='s', c=[0, 1.74, -0.01], h=[0.0015, 0.04, 0.1], rr=0.001)]
    O['brain'] = br
    O['cerebellum'] = [E([0, 1.632, -0.055], [0.044, 0.024, 0.03], k=.006)]
    O['brainstem'] = [C([0, 1.655, -0.02], [0, 1.585, -0.03], .011, .009)]
    O['heart'] = [E([0.012, 1.272, 0.052], [0.044, 0.056, 0.04], up=[-0.55, 1, -0.25], k=.01),
                  E([-0.015, 1.305, 0.03], [0.03, 0.025, 0.028], k=.012)]
    for s, nm in ((1, 'lung_l'), (-1, 'lung_r')):
        O[nm] = [E([s * 0.072, 1.31, -0.005], [0.058, 0.115, 0.075], up=[s * -0.12, 1, 0], k=.01),
                 E([s * 0.075, 1.15, 0.0], [0.09, 0.05, 0.09], k=.025, op='s')]
        if s > 0: O[nm] += [E([0.025, 1.27, 0.05], [0.05, 0.06, 0.045], k=.02, op='s')]
    O['liver'] = [E([-0.035, 1.16, 0.035], [0.1, 0.05, 0.07], up=[0.35, 1, 0], k=.02), E([0.05, 1.18, 0.05], [0.045, 0.025, 0.04], k=.03)]
    O['gallbladder'] = [E([-0.055, 1.118, 0.082], [0.011, 0.02, 0.011], up=[0, 1, 0.5], k=.004)]
    O['stomach'] = [C([0.03, 1.19, 0.03], [0.07, 1.15, 0.05], .026, .03, k=.02), C([0.07, 1.15, 0.05], [0.04, 1.1, 0.07], .03, .02, k=.02),
                    C([0.04, 1.1, 0.07], [-0.01, 1.11, 0.06], .02, .013, k=.015)]
    O['spleen'] = [E([0.1, 1.175, -0.035], [0.022, 0.045, 0.026], up=[0.4, 1, 0], k=.006)]
    O['pancreas'] = [C([-0.03, 1.105, 0.025], [0.03, 1.11, 0.01], .013, .011, k=.008), C([0.03, 1.11, 0.01], [0.085, 1.13, -0.01], .011, .007, k=.008)]
    for s, nm in ((1, 'kidney_l'), (-1, 'kidney_r')):
        O[nm] = [E([s * 0.057, 1.1 + (0.012 if s > 0 else 0), -0.052], [0.022, 0.048, 0.019], up=[s * -0.2, 1, 0], k=.006),
                 E([s * 0.04, 1.1 + (0.012 if s > 0 else 0), -0.048], [0.008, 0.015, 0.01], k=.006, op='s')]
        O['adrenal_' + nm[-1]] = [E([s * 0.05, 1.158 + (0.012 if s > 0 else 0), -0.048], [0.012, 0.01, 0.007], k=.004)]
    O['bladder'] = [E([0, 0.905, 0.055], [0.034, 0.028, 0.03], k=.01)]
    O['reproductive'] = [E([0, 0.925, 0.01], [0.022, 0.022, 0.018], k=.006), E([0, 0.885, 0.035], [0.014, 0.014, 0.014], k=.008)]
    O['thyroid'] = [E([0.013, 1.475, 0.042], [0.009, 0.018, 0.008], k=.006), E([-0.013, 1.475, 0.042], [0.009, 0.018, 0.008], k=.006),
                    E([0, 1.468, 0.048], [0.01, 0.005, 0.005], k=.006)]
    O['thymus'] = [E([0, 1.37, 0.088], [0.022, 0.028, 0.01], k=.006)]
    O['larynx'] = [C([0, 1.53, 0.04], [0, 1.488, 0.04], .014, .012, k=.004)]
    O['diaphragm'] = [E([0, 1.16, 0.0], [0.135, 0.06, 0.1], k=.004), E([0, 1.152, 0.0], [0.13, 0.056, 0.095], k=.004, op='s'),
                      Prim('box', k=.002, op='s', c=[0, 1.06, 0], h=[0.2, 0.08, 0.2], rr=0)]
    return O

def tube_paths():
    T = []  # (name, system, radius, points)
    def add(name, sysn, r, pts, mirror=False):
        pts = [list(map(float, p)) for p in pts]
        T.append({'n': name, 's': sysn, 'r': r, 'p': pts})
        if mirror: T.append({'n': name, 's': sysn, 'r': r, 'p': [[-p[0], p[1], p[2]] for p in pts]})
    ua = Eb - S
    # nervous
    sp = [spine_pt(y) + [0, 0, -0.022] for y in np.linspace(1.6, 1.12, 12)]
    add('spinal-cord', 'nervous', .005, sp)
    for dx in (0.006, 0.012):
        add('spinal-cord', 'nervous', .0025, [spine_pt(1.12) + [dx, 0, -0.022], spine_pt(1.04) + [dx * 1.3, 0, -0.03], [dx * 1.6, 0.95, -0.065], [dx * 2.5, 0.9, -0.07]], True)
    plex = [spine_pt(1.47) + [0.02, 0, -0.01], [0.07, 1.45, 0.0], [0.13, 1.425, 0.02], S + [-0.01, -0.035, 0.02]]
    add('peripheral-nerves', 'nervous', .0035, plex, True)
    arm_end = S + [-0.01, -0.035, 0.02]
    add('peripheral-nerves', 'nervous', .0026, [arm_end, lerp(S, Eb, .5) + [-0.02, 0, 0.022], Eb + [-0.012, 0.0, 0.02], lerp(Eb, W, .5) + [-0.004, 0, 0.022], W + [-0.006, 0.0, 0.016], W + fa * 0.06 + [-0.008, 0, 0.012]], True)  # median
    add('peripheral-nerves', 'nervous', .0024, [arm_end, lerp(S, Eb, .55) + [-0.025, 0, -0.005], Eb + [-0.028, 0.006, -0.016], lerp(Eb, W, .5) + [-0.02, 0, -0.008], W + [-0.014, 0, -0.014], W + fa * 0.07 + [-0.01, 0, -0.022]], True)  # ulnar
    add('peripheral-nerves', 'nervous', .0024, [arm_end, lerp(S, Eb, .4) + [0.0, 0, -0.03], lerp(S, Eb, .7) + [0.026, 0, -0.01], Eb + [0.022, 0.0, 0.016], lerp(Eb, W, .6) + [0.02, 0, 0.012], W + [0.016, 0, 0.012]], True)  # radial
    sac = [0.035, 0.93, -0.06]
    add('peripheral-nerves', 'nervous', .0045, [sac, [0.075, 0.88, -0.065], lerp(H, K, .3) + [0.0, 0, -0.045], lerp(H, K, .7) + [0.0, 0, -0.045], K + [0, 0.07, -0.04]], True)  # sciatic
    add('peripheral-nerves', 'nervous', .003, [K + [0, 0.07, -0.04], K + [0, -0.02, -0.04], lerp(K, A, .5) + [0, 0, -0.03], A + [-0.016, 0, -0.022], A + [-0.022, -0.05, 0.02], [A[0] - 0.01, 0.02, A[2] + 0.12]], True)  # tibial
    add('peripheral-nerves', 'nervous', .0026, [K + [0, 0.07, -0.04], K + [0.032, -0.03, -0.02], lerp(K, A, .5) + [0.028, 0, 0.012], A + [0.01, 0.0, 0.03], [A[0] + 0.006, 0.05, A[2] + 0.1]], True)  # peroneal
    add('peripheral-nerves', 'nervous', .003, [spine_pt(1.06) + [0.03, 0, 0.0], [0.07, 0.95, 0.02], [0.085, 0.89, 0.06], lerp(H, K, .35) + [-0.01, 0, 0.05], lerp(H, K, .75) + [-0.03, 0, 0.03]], True)  # femoral
    for i in range(10):
        y = 1.43 - i * 0.03
        add('peripheral-nerves', 'nervous', .0012, [spine_pt(y) + [0.02, 0, -0.012], [0.1, y - 0.03, -0.03], [0.12, y - 0.07, 0.05], [0.05, y - 0.09, 0.105]], True)  # intercostal
    add('cranial-nerves', 'nervous', .0016, [[0.006, 1.64, -0.02], [0.03, 1.645, 0.02], [0.035, 1.65, 0.07]], True)
    add('cranial-nerves', 'nervous', .0016, [[0.008, 1.63, -0.025], [0.045, 1.62, -0.0], [0.05, 1.6, 0.05], [0.03, 1.58, 0.08]], True)
    add('cranial-nerves', 'nervous', .0018, [[0.006, 1.62, -0.03], [0.02, 1.55, -0.01], [0.022, 1.45, 0.0], [0.03, 1.3, 0.02], [0.04, 1.15, 0.03]], True)  # vagus
    add('autonomic', 'nervous', .0018, [spine_pt(y) + [0.028, 0, 0.012] for y in np.linspace(1.5, 1.0, 9)], True)  # sympathetic chain
    # cardiovascular arteries
    arch = [[0.005, 1.3, 0.05], [0.0, 1.36, 0.04], [0.01, 1.385, 0.0], [0.022, 1.36, -0.03], [0.02, 1.3, -0.035]]
    desc = [[0.02, 1.3, -0.035]] + [[0.014, y, np.interp(y, [0.99, 1.3], [-0.0, -0.032])] for y in np.linspace(1.24, 0.99, 6)]
    add('arteries', 'cardio', .009, arch + desc[1:])
    add('arteries', 'cardio', .0045, [[0.01, 1.385, 0.0], [0.025, 1.45, 0.02], [0.03, 1.55, 0.015], [0.035, 1.6, 0.01]])
    add('arteries', 'cardio', .0045, [[0.0, 1.38, 0.02], [-0.025, 1.45, 0.02], [-0.03, 1.55, 0.015], [-0.035, 1.6, 0.01]])
    for s in (1, -1):
        f = (lambda p: np.asarray(p, float)) if s > 0 else mx
        add('arteries', 'cardio', .0042, [f([0.012, 1.38, 0.01]), f([0.07, 1.43, 0.02]), f([0.14, 1.41, 0.01]), f(S + [-0.015, -0.04, 0.0])])
        add('arteries', 'cardio', .0035, [f(S + [-0.015, -0.04, 0.0]), f(lerp(S, Eb, .5) + [-0.022, 0, 0.012]), f(Eb + [-0.006, 0, 0.022])])
        add('arteries', 'cardio', .0025, [f(Eb + [-0.006, 0, 0.022]), f(lerp(Eb, W, .5) + [0.012, 0, 0.016]), f(W + [0.012, 0, 0.012]), f(W + fa * 0.06 + [0.0, 0, 0.012])])
        add('arteries', 'cardio', .0025, [f(Eb + [-0.006, 0, 0.022]), f(lerp(Eb, W, .5) + [-0.016, 0, 0.0]), f(W + [-0.012, 0, -0.008]), f(W + fa * 0.06 + [-0.006, 0, 0.0])])
        add('arteries', 'cardio', .0065, [[0.014, 0.99, 0.0], f([0.045, 0.95, 0.02]), f([0.08, 0.89, 0.055]), f(lerp(H, K, .35) + [-0.025, 0, 0.045]), f(lerp(H, K, .75) + [-0.025, 0, -0.01]), f(K + [0, 0.03, -0.035])])
        add('arteries', 'cardio', .0035, [f(K + [0, 0.03, -0.035]), f(K + [0.005, -0.04, -0.02]), f(lerp(K, A, .5) + [0.01, 0, 0.018]), f(A + [0.0, 0.0, 0.03]), np.array([f(A)[0], 0.05, A[2] + 0.1])])
        add('arteries', 'cardio', .0032, [f(K + [0, 0.03, -0.035]), f(K + [-0.005, -0.05, -0.03]), f(lerp(K, A, .5) + [-0.008, 0, -0.025]), f(A + [-0.018, 0.0, -0.02]), np.array([f(A)[0] - s * 0.01, 0.02, A[2] + 0.06])])
        add('arteries', 'cardio', .0025, [f([0.016, 1.06, -0.01]), f([0.04, 1.08, -0.04])])  # renal
    # veins
    add('veins', 'cardio', .0085, [[-0.02, 1.3, 0.04], [-0.02, 1.38, 0.025], [-0.025, 1.44, 0.02]])  # SVC
    add('veins', 'cardio', .009, [[-0.015, 1.25, 0.03], [-0.02, 1.17, 0.0], [-0.022, 1.05, -0.015], [-0.012, 0.99, -0.005]])  # IVC
    for s in (1, -1):
        f = (lambda p: np.asarray(p, float)) if s > 0 else mx
        add('veins', 'cardio', .005, [f([0.025, 1.44, 0.02]) if s > 0 else [-0.025, 1.44, 0.02], f([0.045, 1.5, 0.02]), f([0.05, 1.58, 0.0]), f([0.05, 1.62, -0.01])])  # jugular
        add('veins', 'cardio', .004, [f([0.03, 1.44, 0.03]), f([0.1, 1.44, 0.03]), f(S + [-0.02, -0.04, 0.012]), f(lerp(S, Eb, .55) + [-0.03, 0, -0.002]), f(Eb + [-0.025, 0, 0.012]), f(lerp(Eb, W, .5) + [-0.022, 0, 0.006]), f(W + [-0.018, 0, 0.0])])  # basilic
        add('veins', 'cardio', .003, [f(S + [0.01, -0.03, 0.04]), f(lerp(S, Eb, .5) + [0.022, 0, 0.026]), f(Eb + [0.018, 0, 0.026]), f(lerp(Eb, W, .5) + [0.022, 0, 0.012]), f(W + [0.02, 0, 0.004])])  # cephalic
        add('veins', 'cardio', .006, [[-0.012 * s, 0.99, -0.005], f([0.05, 0.95, 0.025]), f([0.085, 0.89, 0.05]), f(lerp(H, K, .35) + [-0.034, 0, 0.04]), f(lerp(H, K, .75) + [-0.03, 0, -0.016]), f(K + [-0.006, 0.03, -0.045]), f(lerp(K, A, .5) + [-0.004, 0, -0.03]), f(A + [-0.012, 0.01, -0.016])])
        add('veins', 'cardio', .0028, [f([0.075, 0.875, 0.06]), f(lerp(H, K, .5) + [-0.048, 0, 0.01]), f(K + [-0.045, 0, -0.01]), f(lerp(K, A, .5) + [-0.035, 0, 0.0]), f(A + [-0.024, 0.0, 0.02]), np.array([f(A)[0] - s * 0.02, 0.03, A[2] + 0.08])])  # great saphenous
    # respiratory / digestive / urinary tubes
    add('trachea', 'resp', .0085, [[0, 1.49, 0.04], [0, 1.42, 0.03], [0, 1.35, 0.02]])
    add('bronchi', 'resp', .0055, [[0, 1.35, 0.02], [0.03, 1.33, 0.015], [0.055, 1.31, 0.005], [0.07, 1.27, 0.0]])
    add('bronchi', 'resp', .0055, [[0, 1.35, 0.02], [-0.03, 1.335, 0.015], [-0.055, 1.315, 0.005], [-0.07, 1.28, 0.0]])
    for s in (1, -1):
        for a, b in [((0.055, 1.31), (0.08, 1.36)), ((0.06, 1.3), (0.095, 1.27)), ((0.065, 1.28), (0.075, 1.2))]:
            add('bronchi', 'resp', .0028, [[s * 0.055, 1.31, 0.005], [s * a[0], a[1], 0.0], [s * b[0], b[1], -0.005]])
    add('nasal-cavity', 'resp', .008, [[0, 1.625, 0.095], [0, 1.625, 0.06], [0, 1.6, 0.03], [0, 1.56, 0.03], [0, 1.53, 0.04]])
    add('esophagus', 'digest', .0065, [[0, 1.56, 0.02], [0, 1.5, 0.012], [0.004, 1.4, 0.0], [0.012, 1.28, -0.01], [0.02, 1.2, 0.0], [0.035, 1.185, 0.025]])
    add('oral-cavity', 'digest', .0075, [[-0.02, 1.592, 0.075], [0, 1.592, 0.085], [0.02, 1.592, 0.075]])
    li = [[-0.065, 0.955, 0.05], [-0.075, 1.0, 0.055], [-0.08, 1.06, 0.05], [-0.06, 1.09, 0.065], [0.0, 1.06, 0.08], [0.06, 1.09, 0.065],
          [0.085, 1.07, 0.04], [0.085, 1.0, 0.04], [0.07, 0.955, 0.05], [0.03, 0.94, 0.05], [0.01, 0.925, 0.0], [0.0, 0.9, -0.045], [0.0, 0.86, -0.05]]
    add('large-intestine', 'digest', .013, li)
    si = []
    for i, y in enumerate(np.linspace(1.05, 0.95, 7)):
        xs = np.linspace(-0.045, 0.05, 9)
        if i % 2: xs = xs[::-1]
        for j, x in enumerate(xs):
            si.append([x, y + 0.006 * np.sin(j * 1.7), 0.055 + 0.018 * np.sin(j * 0.9 + i)])
    add('small-intestine', 'digest', .0075, si)
    add('ureters', 'urinary', .0022, [[0.045, 1.07, -0.045], [0.04, 1.0, -0.02], [0.03, 0.93, 0.02], [0.015, 0.91, 0.04]], True)
    add('urethra', 'urinary', .0025, [[0, 0.88, 0.055], [0, 0.85, 0.06]])
    # lymphatic
    add('lymph-vessels', 'lymph', .0028, [spine_pt(y) + [0.006, 0, 0.022] for y in np.linspace(1.05, 1.46, 8)] + [[0.03, 1.465, 0.02]])
    for s in (1, -1):
        f = (lambda p: np.asarray(p, float)) if s > 0 else mx
        add('lymph-vessels', 'lymph', .0016, [f(W + [-0.004, 0, 0.02]), f(lerp(Eb, W, .5) + [-0.014, 0, 0.026]), f(Eb + [-0.022, 0.03, 0.012]), f(lerp(S, Eb, .5) + [-0.03, 0, 0.012]), f(S + [-0.04, -0.06, 0.0])])
        add('lymph-vessels', 'lymph', .0016, [f(A + [-0.01, 0.02, 0.02]), f(lerp(K, A, .5) + [-0.03, 0, 0.012]), f(K + [-0.04, 0, 0.0]), f(lerp(H, K, .5) + [-0.045, 0, 0.02]), f([0.075, 0.885, 0.06]), f([0.04, 0.97, 0.02]), [0.008, 1.05, -0.0]])
    return T

def nodes():
    N = []
    def add(name, sysn, r, p): N.append({'n': name, 's': sysn, 'r': r, 'c': list(map(float, p))})
    rng = np.random.default_rng(3)
    for s in (1, -1):
        for c, cnt in [((0.04, 1.53, 0.01), 4), ((0.13, 1.33, -0.01), 5), ((0.075, 0.885, 0.06), 5), ((L['E'][0] - 0.03, L['E'][1] + 0.03, 0.0), 2), ((L['K'][0], L['K'][1] + 0.02, -0.04), 2)]:
            for i in range(cnt):
                add('lymph-nodes', 'lymph', 0.0045 + rng.random() * 0.002, np.array([s * c[0], c[1], c[2]]) + rng.normal(0, 0.008, 3))
        add('tonsils', 'lymph', .006, [s * 0.014, 1.585, 0.045])
        add('salivary-glands', 'digest', .009, [s * 0.05, 1.6, 0.0])
        add('parathyroid', 'endocrine', .0028, [s * 0.016, 1.485, 0.034])
        add('gonads', 'endocrine', .0075, [s * 0.03, 0.925, 0.005])
    for c in [(0, 1.28, 0.06), (0.02, 1.33, 0.03), (-0.02, 1.33, 0.03), (0.02, 1.05, 0.02), (-0.02, 1.07, 0.02), (0.0, 1.0, 0.03)]:
        add('lymph-nodes', 'lymph', .004, c)
    add('pituitary', 'endocrine', .005, [0, 1.637, 0.01])
    add('hypothalamus', 'endocrine', .006, [0, 1.65, 0.004])
    add('pineal', 'endocrine', .0042, [0, 1.662, -0.03])
    for i in range(8):
        add('pancreatic-islets', 'endocrine', .0022, [-0.02 + i * 0.013, 1.108 + i * 0.002, 0.02 - i * 0.003])
    return N

_HC0, _HC1, _HS = np.array([0, 1.672, -0.014]), np.array([0, 1.684, 0.046]), np.array([1.13, 1.02, 1.12])
def warp(p):
    p = np.asarray(p, float)
    w = np.clip((p[..., 1] - 1.47) / 0.1, 0, 1); w = w * w * (3 - 2 * w)
    q = _HC1 + (p - _HC0) * _HS
    return p + (q - p) * w[..., None]

if __name__ == '__main__':
    out = []
    Psk = skeleton()
    F, lo, st = evaluate(Psk, [-0.62, -0.006, -0.17], [0.62, 1.8, 0.43], 0.0022)
    v, f = mesh(F, lo, st, target=90000); print('skeleton', len(f))
    out.append(dict(name='skeleton', v=warp(v).astype(np.float32), f=f))
    for name, prims in organ_prims().items():
        lo_ = np.min([p.lo for p in prims], 0) - 0.01; hi_ = np.max([p.hi for p in prims], 0) + 0.01
        F, lo2, st2 = evaluate(prims, lo_, hi_, 0.002)
        v, f = mesh(F, lo2, st2, target=16000 if name in ('brain',) else 2000)
        if name == 'brain':  # gyri
            from sdf import vnormals
            n = vnormals(v, f); p = v * 520
            g = np.sin(p[:, 0] * 1.3 + np.sin(p[:, 1] * 1.1) * 2) * np.sin(p[:, 1] * 1.2 + np.sin(p[:, 2] * 0.9) * 2) * np.sin(p[:, 2] * 1.1 + np.sin(p[:, 0]) * 2)
            v = v + n * (g[:, None] * 0.0018)
        print(name, len(f))
        out.append(dict(name=name, v=warp(v).astype(np.float32), f=f))
    pack(out, os.path.join(HERE, 'anatomy.bin'))
    T_ = tube_paths(); N_ = nodes()
    for t in T_: t['p'] = [list(map(float, warp(q))) for q in t['p']]
    for n in N_: n['c'] = list(map(float, warp(n['c'])))
    json.dump({'tubes': T_, 'nodes': N_}, open(os.path.join(HERE, 'anatomy_paths.json'), 'w'), separators=(',', ':'))
    import os; print(os.path.getsize(os.path.join(HERE, 'anatomy.bin')), os.path.getsize(os.path.join(HERE, 'anatomy_paths.json')))
