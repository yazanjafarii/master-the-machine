import numpy as np, json, time, sys
import os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sdf import evaluate, mesh, bake_ao, vnormals
from body import all_prims, region_for

STEP = float(sys.argv[1]) if len(sys.argv) > 1 else 0.003
TARGET = int(sys.argv[2]) if len(sys.argv) > 2 else 110000
t0 = time.time()
prims = all_prims()
F, lo, st = evaluate(prims, [-0.47, -0.006, -0.2], [0.47, 1.80, 0.26], STEP)
# flat sole
ys = lo[1] + st * np.arange(F.shape[1])
F = np.maximum(F, (-(ys - 0.0015))[None, :, None].astype(np.float32))
print('field', F.shape, time.time() - t0)
v, f = mesh(F, lo, st, target=TARGET)
print('mesh', len(v), len(f), time.time() - t0)
ao = bake_ao(v, f, F, lo, st)
# regions: nearest additive primitive
add = [p for p in prims if p.op == 'u']
D = np.stack([p.d(v) for p in add], 1)
near = D.argmin(1)
reg = np.array([region_for(add[i].label, v[j]) for j, i in enumerate(near)], np.uint8)
np.savez_compressed(os.path.join(HERE, 'body_mesh.npz'), v=v, f=f, ao=ao, reg=reg)
print('done', time.time() - t0, np.bincount(reg))
