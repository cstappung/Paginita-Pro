"""Qué piezas pesan más: python quien.py batidora"""
import sys, importlib
from taller import *
m = importlib.import_module(sys.argv[1]); limpia(); LOD.fino = True; a = m.disena()
L = sorted(((sum(len(f) - 2 for f in p.f), i, str(p.mat), p.hueso, [round(float(x), 3) for x in np.asarray(p.v).mean(0)]) for i, p in enumerate(a.piezas)), reverse=True)
print(sum(x[0] for x in L), len(L)); [print(*x) for x in L[:int(sys.argv[2]) if len(sys.argv) > 2 else 16]]
