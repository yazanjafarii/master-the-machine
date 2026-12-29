import numpy as np, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from export import pack
d = np.load(os.path.join(HERE, 'body_mesh.npz'))
pack([dict(name='body', v=d['v'], f=d['f'], ao=d['ao'], reg=d['reg'])], sys.argv[1])
