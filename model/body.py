"""Sculpted anatomical mannequin, 1.78 m, A-pose. y up, z forward, x = figure's left."""
import numpy as np
from sdf import Prim, _norm

def E(c, r, up=None, k=.02, g=None, op='u'):
    return Prim('ell', k=k, label=g, op=op, c=c, r=r, up=up)
def C(a, b, r1, r2, k=.02, g=None, op='u'):
    return Prim('cone', k=k, label=g, op=op, a=a, b=b, r1=r1, r2=r2)
def lerp(a, b, t): return np.asarray(a) * (1 - t) + np.asarray(b) * t
def mx(p): return np.array([-p[0], p[1], p[2]])

# ---------------- landmarks (left side, +x) ----------------
L = {}
L['S'] = np.array([0.188, 1.432, -0.012])          # shoulder joint
ang = np.radians(17)
L['E'] = L['S'] + 0.300 * np.array([np.sin(ang), -np.cos(ang), -0.04])
fa = _norm([np.sin(np.radians(15)), -np.cos(np.radians(15)), 0.17])
L['W'] = L['E'] + 0.258 * fa
L['H'] = np.array([0.088, 0.925, 0.002])            # hip joint
L['K'] = np.array([0.100, 0.505, 0.012])
L['A'] = np.array([0.112, 0.088, -0.018])
L['fa'] = fa
# when the MakeHuman body has been built, fit the skeleton to its joints instead
import os as _os, json as _json
_jp = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'mh_joints.json')
if _os.path.exists(_jp):
    for _k, _v in _json.load(open(_jp)).items(): L[_k] = {a: np.array(b) for a, b in _v.items()} if _k == 'J' else np.array(_v)

def side(sgn):
    """primitives for one side; sgn=+1 left, -1 right (mirror)"""
    f = (lambda p: np.asarray(p, float)) if sgn > 0 else mx
    P = []
    S, Eb, W, H, K, A = [f(L[k]) for k in 'S E W H K A'.split()]
    fa = L['fa'].copy(); fa[0] *= sgn
    ua = _norm(Eb - S)
    # ---- shoulder girdle
    P += [C(f([0.02, 1.53, -0.032]), f([0.135, 1.458, -0.022]), .03, .02, k=.075, g='neck')]   # upper trapezius
    P += [E(f([0.065, 1.37, -0.07]), [0.05, 0.085, 0.03], up=f([0.25, 1, 0]), k=.05, g='torso')]    # mid trap / rhomboid
    P += [E(f([0.088, 1.33, -0.078]), [0.05, 0.065, 0.028], up=f([-0.25, 1, 0]), k=.045, g='torso')]  # scapula
    # deltoid (anterior / lateral / posterior)
    dc = S + ua * 0.042 + f([-0.006, 0.008, 0])
    P += [E(dc + f([0.006, 0, 0]), [0.044, 0.08, 0.054], up=ua, k=.04, g='upperarm')]
    P += [E(dc + f([-0.006, 0.005, 0.03]), [0.03, 0.07, 0.03], up=ua, k=.018, g='upperarm')]
    P += [E(dc + f([-0.006, 0.005, -0.032]), [0.03, 0.07, 0.03], up=ua, k=.018, g='upperarm')]
    # ---- upper arm
    P += [C(S + ua * 0.03, Eb, .043, .034, k=.02, g='upperarm')]
    P += [E(lerp(S, Eb, .55) + f([0.004, 0, 0.024]), [0.028, 0.085, 0.03], up=ua, k=.016, g='upperarm')]   # biceps
    P += [E(lerp(S, Eb, .45) + f([0.006, 0, -0.026]), [0.032, 0.095, 0.03], up=ua, k=.016, g='upperarm')]  # triceps
    P += [E(lerp(S, Eb, .7) + f([0.018, 0, -0.0]), [0.02, 0.06, 0.024], up=ua, k=.014, g='upperarm')]      # brachialis lat
    P += [E(Eb + f([0, 0.008, -0.03]), [0.014, 0.016, 0.012], k=.012, g='forearm')]                         # olecranon
    P += [E(Eb + f([0.028, 0.0, -0.006]), [0.012, 0.013, 0.012], k=.01, g='forearm')]                       # lat epicondyle
    P += [E(Eb + f([-0.03, 0.002, -0.006]), [0.011, 0.013, 0.012], k=.01, g='forearm')]                    # med epicondyle
    # ---- forearm
    P += [C(Eb, W, .037, .024, k=.02, g='forearm')]
    P += [E(lerp(Eb, W, .28) + f([0.016, 0, 0.016]), [0.026, 0.085, 0.026], up=fa, k=.016, g='forearm')]   # brachioradialis/extensors
    P += [E(lerp(Eb, W, .3) + f([-0.016, 0, 0.012]), [0.026, 0.08, 0.026], up=fa, k=.016, g='forearm')]    # flexors
    P += [E(W + f([0.0, 0.004, 0]), [0.022, 0.012, 0.019], k=.02, g='hand')]                                # wrist
    # ---- hand (palm faces body, -x on left)
    pc = W + fa * 0.052
    P += [E(pc + f([-0.002, 0, 0.002]), [0.015, 0.05, 0.04], up=fa, k=.012, g='hand')]
    P += [E(W + fa * 0.035 + f([-0.012, 0, 0.026]), [0.016, 0.03, 0.016], up=fa, k=.012, g='hand')]       # thenar
    zs = [0.027, 0.009, -0.009, -0.026]
    lens = [(0.044, 0.026, 0.021), (0.048, 0.03, 0.023), (0.045, 0.028, 0.022), (0.036, 0.021, 0.019)]
    rads = [0.0088, 0.0092, 0.0087, 0.0078]
    for zi, ln, r in zip(zs, lens, rads):
        base = W + fa * 0.098 + f([-0.001, 0, zi]) + fa * (0.006 if abs(zi) < .02 else -0.004)
        d = fa.copy(); p0 = base
        for j, l in enumerate(ln):
            d = _norm(d + f([-0.17, 0, 0]) * 1.0)  # curl toward palm
            p1 = p0 + d * l
            P += [C(p0, p1, r * (1 - 0.06 * j), r * (0.93 - 0.06 * j), k=.004, g='hand')]
            p0 = p1
    # thumb
    t0 = W + fa * 0.03 + f([-0.012, 0, 0.034])
    td = _norm(fa * 0.7 + f([-0.35, 0, 0.55]))
    t1 = t0 + td * 0.042; td2 = _norm(td + fa * 0.4 + f([-0.25, 0, 0])); t2 = t1 + td2 * 0.032
    P += [C(t0, t1, .0125, .0105, k=.008, g='hand'), C(t1, t2, .0102, .0088, k=.004, g='hand')]
    # ---- torso side masses
    P += [E(f([0.074, 1.328, 0.08]), [0.064, 0.046, 0.026], up=f([0.6, 1, 0]), k=.035, g='torso')]       # pectoralis
    P += [E(f([0.122, 1.22, -0.045]), [0.045, 0.13, 0.055], up=f([0.25, 1, 0]), k=.035, g='torso')]       # latissimus
    P += [E(f([0.108, 1.06, 0.02]), [0.034, 0.08, 0.05], up=f([-0.15, 1, 0]), k=.08, g='torso')]       # obliques
    P += [E(f([0.03, 1.10, -0.086]), [0.024, 0.15, 0.017], k=.035, g='torso')]                            # erector spinae
    for i, y in enumerate([1.205, 1.138, 1.07]):
        P += [E(f([0.03, y, 0.094 - i * 0.003]), [0.027, 0.027, 0.01], k=.045, g='torso')]                # abs (subtle)
    P += [E(f([0.07, 0.895, -0.072]), [0.072, 0.085, 0.046], up=f([-0.2, 1, 0]), k=.045, g='pelvis')]     # gluteus max
    P += [E(f([0.128, 0.96, -0.02]), [0.04, 0.06, 0.05], k=.03, g='pelvis')]                               # glute med
    P += [E(f([0.112, 1.005, 0.045]), [0.022, 0.03, 0.02], k=.02, g='pelvis')]                             # ASIS
    # ---- neck
    P += [C(f([0.058, 1.615, -0.012]), f([0.014, 1.452, 0.05]), .012, .01, k=.03, g='neck')]            # SCM
    # ---- thigh
    th = _norm(K - H)
    P += [C(H + f([0.008, 0.02, 0]), K, .082, .052, k=.03, g='thigh')]
    P += [E(lerp(H, K, .42) + f([0.0, 0, 0.038]), [0.042, 0.17, 0.038], up=th, k=.022, g='thigh')]       # rectus femoris
    P += [E(lerp(H, K, .5) + f([0.036, 0, 0.008]), [0.042, 0.18, 0.045], up=th, k=.022, g='thigh')]      # vastus lateralis
    P += [E(lerp(H, K, .82) + f([-0.03, 0, 0.022]), [0.032, 0.055, 0.03], up=th, k=.025, g='thigh')]     # vastus medialis
    P += [E(lerp(H, K, .45) + f([0.004, 0, -0.04]), [0.055, 0.17, 0.042], up=th, k=.024, g='thigh')]     # hamstrings
    P += [E(lerp(H, K, .24) + f([-0.038, 0, 0.0]), [0.04, 0.13, 0.05], up=th, k=.025, g='thigh')]        # adductors
    P += [C(H + f([0.03, 0.04, 0.05]), K + f([-0.03, 0.04, 0.03]), .014, .012, k=.02, g='thigh')]       # sartorius
    # ---- knee
    P += [E(K + f([0, 0.002, 0.004]), [0.043, 0.048, 0.043], k=.03, g='knee')]
    P += [E(K + f([0, 0.012, 0.046]), [0.024, 0.028, 0.012], k=.014, g='knee')]                           # patella
    P += [C(K + f([0, -0.02, 0.04]), K + f([0, -0.07, 0.034]), .011, .012, k=.012, g='knee')]           # patellar tendon
    # ---- shin
    sh = _norm(A - K)
    P += [C(K + f([0, -0.02, 0]), A + f([0, 0.02, 0]), .05, .031, k=.025, g='shin')]
    P += [E(lerp(K, A, .28) + f([-0.017, 0, -0.036]), [0.034, 0.1, 0.038], up=sh, k=.02, g='shin')]      # gastroc medial
    P += [E(lerp(K, A, .25) + f([0.02, 0, -0.033]), [0.028, 0.088, 0.032], up=sh, k=.02, g='shin')]      # gastroc lateral
    P += [E(lerp(K, A, .5) + f([0.0, 0, -0.024]), [0.046, 0.12, 0.036], up=sh, k=.026, g='shin')]        # soleus
    P += [E(lerp(K, A, .35) + f([0.018, 0, 0.018]), [0.018, 0.12, 0.018], up=sh, k=.016, g='shin')]      # tibialis anterior
    P += [C(lerp(K, A, .62) + f([0, 0, -0.03]), A + f([0, -0.03, -0.04]), .012, .015, k=.02, g='shin')]  # achilles
    # ---- ankle & foot
    P += [E(A + f([-0.021, 0.004, 0.0]), [0.013, 0.015, 0.014], k=.01, g='foot')]                        # medial malleolus
    P += [E(A + f([0.022, -0.008, -0.006]), [0.012, 0.016, 0.013], k=.01, g='foot')]                     # lateral malleolus
    heel = np.array([A[0], 0.034, A[2] - 0.034])
    P += [E(heel, [0.027, 0.032, 0.033], k=.025, g='foot')]
    P += [C(A + np.array([0, 0.012, 0]), np.array([A[0], 0.045, A[2] + 0.025]), .029, .03, k=.035, g='foot')]
    ball = np.array([A[0] - sgn * 0.004, 0.022, A[2] + 0.158])
    P += [C(heel + np.array([0, -0.006, 0.01]), ball, .025, .02, k=.02, g='foot')]
    P += [E(np.array([A[0] + sgn * 0.002, 0.044, A[2] + 0.062]), [0.033, 0.078, 0.024], up=[0, 0.28, 1], k=.03, g='foot')]
    P += [E(ball + np.array([sgn * 0.004, 0, 0]), [0.042, 0.018, 0.028], k=.022, g='foot')]
    toes = [(-0.024, 0.052, .0125), (-0.004, 0.044, .0088), (0.012, 0.039, .0082), (0.026, 0.034, .0076), (0.039, 0.028, .0072)]
    for dx, ln, r in toes:
        b0 = ball + np.array([sgn * dx, -0.002, 0.012 - abs(dx) * 0.3])
        b1 = b0 + np.array([sgn * dx * 0.08, -0.006, ln])
        P += [C(b0, b1, r, r * 0.92, k=.004, g='foot')]
    return P

def head_neck():
    P = []
    P += [C([0, 1.43, -0.012], [0, 1.575, -0.008], .058, .049, k=.03, g='neck')]
    P += [E([0, 1.67, -0.01], [0.074, 0.097, 0.095], k=.03, g='head')]            # cranium
    P += [E([0, 1.614, 0.022], [0.051, 0.066, 0.068], k=.045, g='head')]          # face mass
    P += [E([0, 1.557, 0.064], [0.02, 0.017, 0.017], k=.03, g='head')]            # chin
    for s in (1, -1):
        P += [C([s * 0.046, 1.605, -0.004], [s * 0.019, 1.566, 0.055], .012, .01, k=.03, g='head')]   # jaw
        P += [E([s * 0.045, 1.636, 0.05], [0.018, 0.012, 0.016], k=.035, g='head')]                 # cheekbone
        P += [E([s * 0.079, 1.645, -0.006], [0.011, 0.03, 0.019], up=[0, 1, -0.15], k=.008, g='head')]  # ear
        P += [E([s * 0.032, 1.655, 0.1], [0.016, 0.008, 0.009], k=.03, g='head', op='s')]  # soft eye recess
    P += [E([0, 1.674, 0.08], [0.044, 0.011, 0.018], k=.035, g='head')]                       # brow ridge
    P += [C([0, 1.657, 0.093], [0, 1.621, 0.11], .0065, .0105, k=.018, g='head')]              # nose
    return P

def torso():
    P = []
    P += [E([0, 1.385, -0.008], [0.148, 0.068, 0.088], k=.06, g='torso')]          # shoulder girdle
    P += [E([0, 1.31, 0.0], [0.15, 0.15, 0.112], k=.06, g='torso')]
    P += [E([0, 1.19, 0.0], [0.14, 0.11, 0.104], k=.06, g='torso')]
    P += [E([0, 1.37, 0.025], [0.125, 0.06, 0.08], k=.08, g='torso')]
    P += [E([0, 1.09, -0.002], [0.128, 0.13, 0.095], k=.07, g='torso')]           # waist
    P += [E([0, 1.0, 0.026], [0.118, 0.085, 0.078], k=.05, g='torso')]            # lower abdomen
    P += [E([0, 0.94, -0.008], [0.148, 0.1, 0.106], k=.085, g='pelvis')]           # pelvis
    P += [E([0, 1.448, 0.048], [0.012, 0.01, 0.01], k=.01, g='torso', op='s')]   # jugular notch
    P += [E([0, 0.875, 0.03], [0.045, 0.04, 0.04], k=.05, g='pelvis')]             # groin (smooth, neutral)
    return P

def all_prims():
    grooves = [C([0, 1.36, -0.106], [0, 1.0, -0.097], .0035, .0035, k=.01, g='torso', op='s')]
    return head_neck() + torso() + side(1) + side(-1) + grooves

REGION_OF_GROUP = None

def region_for(g, p):
    x, y, z = p
    if g in ('head', 'neck'): return 0
    if g == 'upperarm':
        S = L['S']; E_ = L['E']; t = np.dot(np.array([abs(x), y, z]) - S, E_ - S) / np.dot(E_ - S, E_ - S)
        return 1 if t < 0.62 else 2
    if g == 'forearm':
        E_ = L['E']; W = L['W']; t = np.dot(np.array([abs(x), y, z]) - E_, W - E_) / np.dot(W - E_, W - E_)
        return 2 if t < 0.45 else 3
    if g == 'hand': return 3
    if g == 'torso':
        if y > 1.47: return 0
        if y > 1.36 and abs(x) > 0.13: return 1
        return 4 if y > 1.13 else 5
    if g == 'pelvis': return 6 if y < 0.985 else 5
    if g == 'thigh': return 7 if y < L['K'][1] + 0.09 else 6
    if g == 'knee': return 7
    if g == 'shin':
        if y > L['K'][1] - 0.075: return 7
        return 9 if y < L['A'][1] + 0.035 else 8
    if g == 'foot': return 9
    return 4
