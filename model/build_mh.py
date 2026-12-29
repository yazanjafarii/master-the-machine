"""Realistic body for the injury picker from the MakeHuman base mesh (CC0)."""
import numpy as np, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from mh_load import load
from sdf import bake_ao
import trimesh
from scipy import ndimage

MH = sys.argv[1] if len(sys.argv) > 1 else HERE
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'mh_body.bin')
TG = [('african-male-young.target', 1 / 3), ('asian-male-young.target', 1 / 3), ('caucasian-male-young.target', 1 / 3),
      ('universal-male-young-maxmuscle-averageweight.target', 0.7), ('universal-male-young-averagemuscle-averageweight.target', 0.3)]
V, F = load(os.path.join(MH, 'base.obj'), [(os.path.join(MH, t), w) for t, w in TG])
J = {k: V[np.unique([v for f in fs for v in f])].mean(0) for k, fs in F.items() if k.startswith('joint')}
quads = np.array(F['body']); used = np.unique(quads); remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
v = V[used]; q = remap[quads]
tri = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
ymin = v[:, 1].min(); ymax = v[:, 1].max(); s = 1.78 / (ymax - ymin)
def T(p): p = (np.asarray(p) - [0, ymin, 0]) * s; return p
v = T(v); J = {k: T(p) for k, p in J.items()}
# joint landmarks so the skeleton, nerves and vessels can be built inside this body
import json
_j = lambda k: J['joint-' + k]
_fa = _j('l-finger-3-1') - _j('l-hand'); _fa = _fa / np.linalg.norm(_fa)
json.dump({'S': _j('l-shoulder').tolist(), 'E': _j('l-elbow').tolist(), 'W': _j('l-hand').tolist(), 'H': _j('l-upper-leg').tolist(),
           'K': _j('l-knee').tolist(), 'A': _j('l-ankle').tolist(), 'fa': _fa.tolist(),
           'J': {k[6:]: J[k].tolist() for k in J if k.startswith('joint-') and not k.startswith('joint-r-')}}, open(os.path.join(HERE, 'mh_joints.json'), 'w'))
m = trimesh.Trimesh(v, tri, process=True)
m = m.subdivide_loop(1)
v, tri = np.asarray(m.vertices, np.float64), np.asarray(m.faces)
print('mesh', len(v), len(tri))
# signed distance field from voxelisation -> baked ambient occlusion
step = 0.003
vox = m.voxelized(step).fill()
M = vox.matrix; lo = vox.transform[:3, 3]
inside = ndimage.distance_transform_edt(M) * step; outside = ndimage.distance_transform_edt(~M) * step
Fd = (outside - inside).astype(np.float32)
ao = bake_ao(v.astype(np.float32), tri, Fd, lo, step)
# smooth the occlusion over the surface so voxel noise disappears
import scipy.sparse as sp
e = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])
A = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(v), len(v))).tocsr(); A = A + A.T
deg = np.asarray(A.sum(1)).ravel()
for _ in range(25): ao = 0.5 * ao + 0.5 * (A @ ao) / np.maximum(deg, 1)
ao = (0.55 + 0.45 * np.clip((ao - 0.35) / 0.65, 0, 1)).astype(np.float32)
# regions by nearest bone segment
def g(name, side='l'): return J['joint-%s-%s' % (side, name)] if ('joint-%s-%s' % (side, name)) in J else J['joint-' + name]
segs = []
for sd, sg in (('l', 1), ('r', -1)):
    S, E, W, Hd = g('shoulder', sd), g('elbow', sd), g('hand', sd), g('hand-3', sd) if 'joint-%s-hand-3' % sd in J else g('hand', sd)
    Hp, K, A, Ft = g('upper-leg', sd), g('knee', sd), g('ankle', sd), g('foot-2', sd)
    tipH = W + (W - E) * 0.45
    segs += [('ua', S, E), ('fa', E, W), ('hand', W, tipH), ('thigh', Hp, K), ('shin', K, A), ('foot', A, Ft), ('clav', J['joint-neck'] * [0, 1, 1] + [0, -0.02, 0], S)]
segs += [('spine', J['joint-pelvis'], J['joint-neck']), ('head', J['joint-neck'], J['joint-head'] + [0, 0.12, 0])]
def segdist(P, a, b):
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(P - (a + t[:, None] * ab), axis=1), t
D = []; Tt = []
for name, a, b in segs: d, t = segdist(v, a, b); D.append(d); Tt.append(t)
D = np.stack(D, 1); Tt = np.stack(Tt, 1); near = D.argmin(1)
reg = np.zeros(len(v), np.uint8)
Ky = g('knee')[1]; Ay = g('ankle')[1]
neck_y = J['joint-neck'][1]
spine_z = 0.5 * (J['joint-pelvis'][2] + J['joint-neck'][2]) + 0.01
for i in range(len(v)):
    nm = segs[near[i]][0]; t = Tt[i, near[i]]; y = v[i, 1]
    if nm == 'head': r = 0
    elif nm == 'ua': r = 1 if t < 0.6 else 2
    elif nm == 'fa': r = 2 if t < 0.4 else 3
    elif nm == 'hand': r = 3
    elif nm == 'clav': r = 0 if y > neck_y - 0.03 else (1 if (abs(v[i, 0]) > 0.135 or y > 1.43) else 4)
    elif nm == 'thigh': r = 7 if y < Ky + 0.09 else 6
    elif nm == 'shin': r = 7 if y > Ky - 0.075 else (9 if y < Ay + 0.035 else 8)
    elif nm == 'foot': r = 9
    else:  # spine
        if y > neck_y - 0.02: r = 0
        elif y > 1.36 and abs(v[i, 0]) > 0.15: r = 1
        elif y > 1.13: r = 4
        elif y > 0.985: r = 5 if v[i, 2] < spine_z else (4 if y > 1.05 else 6)
        else: r = 6
    reg[i] = r

from export import pack
pack([dict(name='body', v=v.astype(np.float32), f=tri.astype(np.int32), ao=ao, reg=reg)], out)
print('regions', np.bincount(reg), 'height', v[:, 1].max(), 'x', v[:, 0].min(), v[:, 0].max(), 'z', v[:, 2].min(), v[:, 2].max())
