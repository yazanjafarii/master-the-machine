import numpy as np, json, struct

def pack(meshes, out):
    """meshes: list of dict(name, v, f, ao=None, reg=None, meta={})"""
    header = []; blobs = []; off = 0
    def add(b):
        nonlocal off
        pad = (-len(b)) % 4
        b = b + b'\0' * pad
        o = off; blobs.append(b); off += len(b); return o
    for m in meshes:
        v = m['v']; f = m['f']
        lo = v.min(0); hi = v.max(0); sc = (hi - lo); sc[sc == 0] = 1
        q = np.round((v - lo) / sc * 65535).astype(np.uint16)
        e = {'name': m['name'], 'n': int(len(v)), 'i': int(f.size), 'lo': lo.tolist(), 'sc': sc.tolist()}
        e['pos'] = add(q.tobytes())
        idx = f.astype(np.uint16 if len(v) < 65536 else np.uint32)
        e['it'] = 16 if len(v) < 65536 else 32
        e['idx'] = add(idx.tobytes())
        if m.get('ao') is not None: e['ao'] = add(np.round(m['ao'] * 255).astype(np.uint8).tobytes())
        if m.get('reg') is not None: e['reg'] = add(m['reg'].astype(np.uint8).tobytes())
        e.update(m.get('meta', {}))
        header.append(e)
    hj = json.dumps(header).encode()
    hj += b' ' * ((-len(hj)) % 4)
    with open(out, 'wb') as fo:
        fo.write(struct.pack('<I', len(hj))); fo.write(hj)
        for b in blobs: fo.write(b)
    return header
