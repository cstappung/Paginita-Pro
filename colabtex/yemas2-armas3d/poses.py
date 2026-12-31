"""Cómo toman las manos cada arma. Los dedos se cierran sobre la malla de verdad
hasta tocarla (la cuenta es la de filo3d/combate/manopistola.py, con el arma de
Yemas 2 en vez de la de Filo). `python poses.py cascarita …` deja
juegos/yemas2/armas/modelos/poses.json.

Cada pose: `h` a qué hueso del arma va pegada la mano, `p` y `q` dónde está la
muñeca (en metros y cuaternión, ya en el mundo real: la izquierda no se guarda
reflejada) y `d` los quince giros de los dedos. Todo ×10000, en enteros."""
import importlib
from taller import *
sys.path.insert(1, f'{AQUI}/../filo3d/combate')
import huesosmano as HM, manopistola as MP
sys.modules.pop('comun', None); sys.path.pop(1)      # el `comun` de allá no es el de acá
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
from mathutils import Matrix
RAKE = MP.RAKE; EJE, FRE = MP.EJE, MP.FRE

class Campo:
    """Distancia con signo a un grupo de piezas, guardada en una rejilla."""
    def __init__(s, piezas, lo, hi, paso=.002, lejos=.03):
        s.lo, s.paso = V(*lo), paso; n = np.ceil((V(*hi) - s.lo) / paso).astype(int) + 1; s.D = np.full(n, lejos, 'f'); ej = [s.lo[k] + np.arange(n[k]) * paso for k in range(3)]
        for p in piezas:
            v = np.asarray(p.v, float); a, b = v.min(0) - lejos, v.max(0) + lejos; ix = [np.flatnonzero((ej[k] >= a[k]) & (ej[k] <= b[k])) for k in range(3)]
            if min(map(len, ix)) == 0: continue
            T = []
            for q in p.f: T += [[q[0], q[i], q[i + 1]] for i in range(1, len(q) - 1)] if len(q) <= 4 else [list(np.array(q)[list(t)]) for t in tessellate_polygon([[Vector(v[i]) for i in q]])]
            q0 = [q for q in p.f if len(q) > 4]; T = np.array(T); A, B, C = v[T[:, 0]], v[T[:, 1]], v[T[:, 2]]; N = np.cross(B - A, C - A); ar = np.linalg.norm(N, axis=1); ok = ar > 1e-12; A, B, C, N, ar = A[ok], B[ok], C[ok], N[ok] / ar[ok][:, None], ar[ok] / 2
            sal = [(A + B + C) / 3]; no = [N]; m = np.minimum(np.ceil(ar / (.0011 ** 2)).astype(int), 4000); r = np.random.RandomState(1); k = np.repeat(np.arange(len(A)), m); u, w = r.rand(2, len(k)); z = u + w > 1; u[z], w[z] = 1 - u[z], 1 - w[z]
            sal.append(A[k] + (B[k] - A[k]) * u[:, None] + (C[k] - A[k]) * w[:, None]); no.append(N[k]); P, N = np.concatenate(sal), np.concatenate(no)
            g = np.stack(np.meshgrid(*[ej[k][ix[k]] for k in range(3)], indexing='ij'), -1).reshape(-1, 3); d, i = cKDTree(P).query(g, k=3, distance_upper_bound=lejos); i = np.minimum(i, len(P) - 1); di = np.where(np.isfinite(d), 1 / (d + 2e-4), 0); sg = sum(((g - P[i[:, j]]) * N[i[:, j]]).sum(1) * di[:, j] for j in range(3)); q = np.where(np.isfinite(d[:, 0]), d[:, 0], lejos) * np.where(sg < 0, -1, 1)
            S = np.ix_(*ix); s.D[S] = np.minimum(s.D[S], q.reshape([len(j) for j in ix]))
    def __call__(s, p): return map_coordinates(s.D, ((np.asarray(p) - s.lo) / s.paso).T, order=1, mode='nearest')

def pulgar(H, G, P, sdf, meta=None, casa=(14, 14), hunde=.0008, peso=1.):
    """El pulgar se acuesta donde toque; `meta` es hacia dónde se quiere la yema."""
    def f(x):
        g = [list(q) for q in G]; g[12] = list(x[:3]); g[13] = [x[3], 0, 0]; g[14] = [x[4], 0, 0]; c = 0
        for k, w in ((0, 0), (1, .6), (2, 1.6)): d = sdf(P.a(HM.dobla(H, g, MP.vert(H, 13 + k)))).min() - HM.GUANTE; c += w * peso * min(abs(d), .04) * 1500 + 60 * max(0, -(d + (.004 if k == 0 else hunde))) * 1000
        if meta is not None: c += 900 * np.linalg.norm(P.a(HM.dobla(H, g, MP.vert(H, 15))).mean(0) - meta)
        return c + .004 * (x[3] - casa[0]) ** 2 + .004 * (x[4] - casa[1]) ** 2 + MP.fuera(x, (-30, -45, -35, -5, -10), (50, 50, 35, 60, 70))
    x, c = MP.busca(f, ([10, 0, 0, 15, 15], [30, 20, 0, 10, 10], [-10, -20, 10, 25, 20], [0, 38, -30, 5, 20], [-25, 30, 20, 30, 20])); G[12], G[13], G[14] = list(x[:3]), [x[3], 0, 0], [x[4], 0, 0]; return c

def junta(H, G, P, sdf, dedos, hunde=.0010, ritmo=(1, 1.15, .7), tope=(88, 105, 70)):
    """Las tres falanges se cierran a la vez, como en una mano de verdad: la que
    toca se queda, con las de más atrás, y las de adelante siguen."""
    for d in dedos:
        n = 0
        for _ in range(140):
            if n > 2: break
            for k in range(2, n - 1, -1):
                i = d * 3 + k; a = [G[d * 3 + j][0] for j in range(n, k + 1)]
                for j in range(n, k + 1): G[d * 3 + j][0] = min(tope[j], G[d * 3 + j][0] + ritmo[j])
                toca = sdf(P.a(HM.dobla(H, G, MP.vert(H, i + 1)))).min() - HM.GUANTE < -hunde
                for j, q in zip(range(n, k + 1), a): G[d * 3 + j][0] = q
                if toca: n = k + 1; break
            else:
                b = [G[d * 3 + j][0] for j in range(3)]
                for j in range(n, 3): G[d * 3 + j][0] = min(tope[j], b[j] + ritmo[j])
                if b == [G[d * 3 + j][0] for j in range(3)]: break
    return G

def toma(H, sdf, dedos, dorso, p, dire, G0, espejo=True, hunde=.002, cierra=(0, 1, 2, 3), meta=None, casa=(14, 14), tope=.05, dedo_gordo=True):
    """Una mano que se acerca en `dire` hasta tocar con la palma y cierra los dedos.
    `dedos` y `dorso` dicen hacia dónde miran, en el mundo real."""
    E = V(-1, 1, 1) if espejo else V(1, 1, 1); G = [list(map(float, q)) for q in G0]; P = MP.Puesta(MP.base(V(*dedos) * E, V(*dorso) * E, V(*p) * E), espejo)
    if dire is not None: MP.arrima(H, G, P, sdf, dire, hunde=hunde, tope=tope)
    junta(H, G, P, sdf, cierra); c = pulgar(H, G, P, sdf, meta, casa) if dedo_gordo else 0
    print('   toma', np.round(P.a(np.zeros((1, 3)))[0], 3), 'pulgar %.1f' % c, 'dobla', [round(G[k][0]) for k in range(12)]); return P, G

def cuat(R): q = Matrix(R.tolist()).to_quaternion(); return [q.x, q.y, q.z, q.w]
def pose(H, P, G, hueso='raiz', origen=(0, 0, 0)):
    """De la cuenta a lo que se guarda."""
    E = np.diag(P.e); R = E @ P.M[:3, :3] @ E; p = P.M[:3, 3] * P.e - V(*origen); D = [cuat(HM.local(H, i, G[i])) for i in range(15)]; e = lambda L: [int(round(x * 1e4)) for x in L]; return dict(h=hueso, p=e(p), q=e(cuat(R)), d=sum((e(q) for q in D), []), **({'o': e(origen)} if any(origen) else {}))

def mano():
    H = HM.lee(); v, f = H['v'], H['f']; n = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): np.add.at(n, f[:, k], c)
    H['n'] = n / np.linalg.norm(n, axis=1, keepdims=True); return H

class Taza:
    """El arma lista para tomarla: sus campos y el origen de sus huesos."""
    def __init__(s, id):
        limpia(); LOD.fino = True; s.a = importlib.import_module(id).disena() if id not in ('duro', 'gallina', 'botella') else importlib.import_module('cosas').COSAS[id](); s.pz = [p for p in s.a.piezas if not p.menor]
    def campo(s, lo, hi, solo=None, sin=()): return Campo([p for p in s.pz if (solo is None or p.hueso in solo) and p.hueso not in sin], lo, hi)
    def o(s, h): return s.a.huesos[h]['p']

def derecha(H, T):
    """El mango es igual en todas las armas; cambia lo que hay alrededor."""
    c = T.campo((-.07, -.13, -.14), (.07, .14, .10), sin=('gatillo', 'cargador')); g = T.campo((-.03, 0, -.10), (.03, .08, 0), solo=('gatillo',)); MP.arma = lambda p, guarda=True, gatillo=True: np.minimum(c(p), g(p)) if gatillo else c(p)
    P, A, B = MP.derecha(H); 
    for G in (A, B):
        for d in (1, 2, 3):
            for k in range(3): G[d * 3 + k][0] = max(0, G[d * 3 + k][0] - 14)
        MP.cierra(H, G, P, c, (1, 2, 3))
    ap = [list(q) for q in A]; ap[1][0] += 9; ap[2][0] += 7; s = {k: pose(H, P, G) for k, G in (('gatillo', A), ('aprieta', ap), ('fuera', B))}; return P, A, s

import poses_armas
if __name__ == '__main__':
    r = f'{SALIDA}/poses.json'; J = json.load(open(r)) if os.path.exists(r) else {}; H = mano()
    for id in sys.argv[1:]: print(id); J[id] = poses_armas.RECETAS[id](H, Taza(id)); json.dump(J, open(r, 'w'), separators=(',', ':'), sort_keys=True)
    print(os.path.getsize(r) // 1024, 'KB')
