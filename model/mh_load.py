import numpy as np, re
def load(path='base.obj', targets=()):
    V=[]; groups={}; faces={}; cur=None
    for line in open(path):
        if line.startswith('v '): V.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('g '): cur=line.split()[1]; faces.setdefault(cur,[])
        elif line.startswith('f '): faces[cur].append([int(t.split('/')[0])-1 for t in line.split()[1:]])
    V=np.array(V)
    for tp,w in targets:
        for line in open(tp):
            if line.startswith('#') or not line.strip(): continue
            i,dx,dy,dz=line.split(); V[int(i)]+=w*np.array([float(dx),float(dy),float(dz)])
    return V,faces
