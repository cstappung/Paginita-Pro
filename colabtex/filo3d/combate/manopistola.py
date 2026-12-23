"""Cómo toman las manos la pistola: la derecha en el mango con el índice libre,
la izquierda envolviendo a la derecha, y la que trae el cargador. Todo sale de
la forma de la pistola y de la mano (huesosmano.py): los dedos se cierran hasta
tocar. `python manopistola.py` deja mano/pistola.json.

Coordenadas de la pistola: el cañón hacia −z, arriba +y, el origen al medio del
mango. Los gestos van en coordenadas de mano derecha; los de la izquierda se
buscan en el mundo reflejado (x al revés)."""
import json, math
import numpy as np
from scipy.optimize import minimize
from scipy.spatial import cKDTree
from huesosmano import V, unit, giro, lee, dobla, Mango, agarra, gesto, AQUI, GUANTE

RAKE = .298                                       # cuánto se echa hacia atrás el mango
EJE = V(0, math.cos(RAKE), -math.sin(RAKE)); FRE = V(0, -math.sin(RAKE), -math.cos(RAKE))
GX, GZ = .0146, .0200                             # medio ancho y medio largo del mango
CORTE = V(0, .034, -.0555)                        # donde el dedo toca el gatillo


def caja(p, c, h, r=.003): q = np.abs(p - V(*c)) - (V(*h) - r); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def tubo(p, pts, r):
    d = np.full(len(p), 9.)
    for a, b in zip(pts[:-1], pts[1:]): a, b = V(*a), V(*b); ba = b - a; h = np.clip((p - a) @ ba / ba.dot(ba), 0, 1); d = np.minimum(d, np.linalg.norm(p - a - h[:, None] * ba, axis=1) - r)
    return d
def mango(p):
    s = p @ EJE; x, y = p[:, 0] / GX, (p @ FRE) / GZ; f = np.sqrt(x * x + y * y) + 1e-9; g = np.sqrt((x / GX) ** 2 + (y / GZ) ** 2) / f; return np.maximum((f - 1) / g, np.maximum(s - .055, -s - .076))
def arma(p, guarda=True, gatillo=True):
    d = np.minimum(mango(p), caja(p, (0, .0555, -.033), (.0140, .0125, .093))); d = np.minimum(d, caja(p, (0, .0850, -.045), (.0150, .0165, .101)))
    if guarda: d = np.minimum(d, tubo(p, [(0, .044, -.028), (0, .022, -.034), (0, .015, -.052), (0, .018, -.072), (0, .044, -.082)], .0040))
    if gatillo: d = np.minimum(d, tubo(p, [(0, .048, -.050), (0, .038, -.0505), (0, .028, -.056)], .0032))
    return d


class Puesta:
    """Una mano puesta en la pistola: `M` lleva de la mano (derecha) a la pistola."""
    def __init__(s, M, espejo=False): s.M, s.e = M, V(-1, 1, 1) if espejo else V(1, 1, 1)
    def a(s, p): return (np.asarray(p) @ s.M[:3, :3].T + s.M[:3, 3]) * s.e

VE = {}
def vert(H, i):
    if i not in VE: VE[i] = np.where(H['W'][:, i] > .6)[0]
    return VE[i]
def costo(H, G, P, sdf, i, hunde=.0010): return max(0, -(sdf(P.a(dobla(H, G, vert(H, i)))).min() - GUANTE + hunde)) * 1000
def cierra(H, G, P, sdf, dedos, tope=((88, 105, 70),) * 4, hunde=.0010):
    """Cada falange gira hasta apoyarse en lo que diga `sdf`."""
    for d in dedos:
        for k in range(3):
            i = d * 3 + k; ini = G[i][0]; a = ini
            while a < tope[d][k]:
                G[i][0] = a + 1
                if sdf(P.a(dobla(H, G, vert(H, i + 1)))).min() - GUANTE < -hunde: break
                a += 1
            G[i][0] = a
    return G
def busca(f, x0s, n=900): r = min((minimize(f, x, method='Nelder-Mead', options=dict(maxiter=n, xatol=.1, fatol=.005)) for x in x0s), key=lambda r: r.fun); return r.x, r.fun
def fuera(x, lo, hi): return sum(max(0, a - q) ** 2 + max(0, q - b) ** 2 for q, a, b in zip(x, lo, hi)) * .3


def derecha(H, a=.66, sube=-.003, rol=-.72):
    m = Mango(a, tuple(V(.004, .062, -.040) + sube * V(math.cos(a), -math.sin(a), 0)), rol=rol, rx=GX, ry=GZ); G, _ = agarra(H, m)
    e = -m.z; fr = np.cross(e, m.x); R = np.stack([m.x, math.cos(RAKE) * e - math.sin(RAKE) * fr, -math.sin(RAKE) * e - math.cos(RAKE) * fr]); M = np.eye(4); M[:3, :3] = R; M[:3, 3] = -R @ m.o; P = Puesta(M)
    piel = lambda i: P.a(dobla(H, G, vert(H, i)))
    # el pulgar: tendido hacia adelante por el costado izquierdo del armazón
    def f(x):
        g = [list(q) for q in G]; g[12] = list(x[:3]); g[13] = [x[3], 0, 0]; g[14] = [x[4], 0, 0]; c = 0
        for k, w in ((0, 0), (1, 1), (2, 1.6)):
            q = P.a(dobla(H, g, vert(H, 13 + k))); d = arma(q).min() - GUANTE; c += w * min(abs(d), .04) * 2500 + 60 * max(0, -(d + (.004 if k == 0 else .0008))) * 1000
        pu = P.a(dobla(H, g, vert(H, 15))).mean(0); c += 40 * abs(pu[1] - .046) * 10 + 60 * max(0, pu[2] + .012) * 10 + 2500 * max(0, pu[0] + .018)
        return c + .004 * (x[3] - 14) ** 2 + .004 * (x[4] - 14) ** 2 + fuera(x, (-30, -45, -35, -5, -10), (50, 50, 35, 60, 70))
    x, c1 = busca(f, ([-30, 30, 30, 45, 20], [-25, 40, 0, 40, 20], [-20, 32, 20, 55, 30], [-28, 40, -25, 45, 30])); G[12], G[13], G[14] = list(x[:3]), [x[3], 0, 0], [x[4], 0, 0]
    # el índice: en el gatillo, y tendido por fuera del guardamonte
    def indice(meta, sdf, ladea, dob):
        def f(x):
            g = [list(q) for q in G]; g[0] = [x[0], x[1], 0]; g[1] = [x[2], 0, 0]; g[2] = [x[3], 0, 0]; c = 0
            for k in range(3): d = sdf(P.a(dobla(H, g, vert(H, 1 + k)))).min() - GUANTE; c += 60 * max(0, -(d + .0010)) * 1000
            ye = P.a(dobla(H, g, yema)).mean(0); return c + np.linalg.norm(ye - meta) * 1000 * 2 + .003 * sum((x[i] - q) ** 2 for i, q in enumerate(dob)) + fuera(x, (-10, -14, 0, -5), (90, 22, 105, 65))
        x, c = busca(f, [[*dob], [20, 5, 50, 20], [35, 0, 30, 10], [50, 8, 60, 30], [40, -8, 60, 30], [55, 0, 45, 30], [30, 14, 75, 40], [15, 10, 80, 35]]); return [[x[0], x[1], 0], [x[2], 0, 0], [x[3], 0, 0]], c
    yema = [i for i in vert(H, 3) if H['n'][i] @ -H['R'][2][:, 1] > .75 and np.linalg.norm(H['v'][i] - H['puntas'][0]) < .016]
    gat, c2 = indice(CORTE + V(0, 0, -.0035), lambda p: np.minimum(arma(p, True, False), tubo(p, [(0, .048, -.050), (0, .038, -.0505), (0, .028, -.056)], .0028)), 0, (30, 4, 50, 22))
    fue, c3 = indice(V(.0165, .046, -.078), arma, 0, (12, 6, 14, 8))
    A = [list(q) for q in G]; A[:3] = gat; B = [list(q) for q in G]; B[:3] = fue; print('derecha: pulgar %.1f gatillo %.1f fuera %.1f' % (c1, c2, c3), 'web', max((-(caja(piel(0), (0, .0555, -.033), (.0140, .0125, .093)).min()), 0)))
    return P, A, B


def malla_puesta(H, P, G):
    """La superficie de una mano ya puesta, como distancia con signo."""
    v = P.a(dobla(H, G)); f = H['f']; n = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]) * P.e[0]
    for k in range(3): np.add.at(n, f[:, k], c)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; v = v + n * GUANTE; T = cKDTree(v)
    def d(p):
        r, i = T.query(p, k=3); q = np.zeros(len(p)); w = 1 / (r + 1e-4)
        for k in range(3): q += w[:, k] * ((p - v[i[:, k]]) * n[i[:, k]]).sum(1)
        return np.where(r[:, 0] > .012, r[:, 0], q / w.sum(1))
    return d

def base(dedos, dorso, p):
    """De la mano (derecha, en el mundo reflejado) a la pistola."""
    y = unit(dedos); x = unit(np.cross(y, dorso)); z = np.cross(x, y); M = np.eye(4); M[:3, :3] = np.stack([x, y, z], 1); M[:3, 3] = p; return M
def arrima(H, G, P, sdf, dire, hunde=.0015, quien=0, tope=.05):
    """Acerca la mano en `dire` (pistola, sin reflejar) hasta que la palma toca."""
    v = vert(H, quien); d = V(*dire); P.M[:3, 3] -= d * tope * P.e
    for _ in range(400):
        if sdf(P.a(dobla(H, G, v))).min() - GUANTE < -hunde: break
        P.M[:3, 3] += d * .00025 * P.e

def sosten(H, PD, GD):
    """La izquierda envuelve a la derecha: palma contra el costado izquierdo, dedos sobre los dedos."""
    m = malla_puesta(H, PD, GD); todo = lambda p: np.minimum(m(p), arma(p)); E = V(-1, 1, 1)
    G = gesto([(0, 8, 5)] * 4, (2, 0, -2, -4), ((0, 0, 0), (8, 0, 0), (6, 0, 0)))
    # en el mundo reflejado: los dedos adelante, un poco abajo y cruzando hacia el arma; el dorso afuera, a la derecha
    P = Puesta(base(V(-.37, -.27, -.88), V(.86, -.10, -.36), V(.052, .012, .064)), True); arrima(H, G, P, todo, (1, 0, -.35), quien=0, hunde=.003); cierra(H, G, P, todo, (0, 1, 2, 3))
    def f(x):
        g = [list(q) for q in G]; g[12] = list(x[:3]); g[13] = [x[3], 0, 0]; g[14] = [x[4], 0, 0]; c = 0
        for k, w in ((0, 0), (1, .6), (2, 1.6)): d = todo(P.a(dobla(H, g, vert(H, 13 + k)))).min() - GUANTE; c += w * min(abs(d), .04) * 2000 + 60 * max(0, -(d + (.004 if k == 0 else .0008))) * 1000
        pu = P.a(dobla(H, g, vert(H, 15))).mean(0); return c + 2500 * abs(pu[1] - .029) + 2500 * max(0, pu[2] + .022) + .004 * (x[3] - 12) ** 2 + .004 * (x[4] - 10) ** 2 + fuera(x, (-30, -45, -35, -5, -10), (50, 50, 35, 60, 70))
    x, c = busca(f, ([10, 0, 0, 15, 15], [30, 20, 0, 10, 10], [-10, -20, 10, 25, 20], [0, 38, -30, 5, 20], [-25, 30, 20, 30, 20])); G[12], G[13], G[14] = list(x[:3]), [x[3], 0, 0], [x[4], 0, 0]; print('sostén: pulgar %.1f' % c, P.M[:3, 3]); return P, G

def cargador(H):
    """Con el cargador en el puño (la pistola aún lejos), y empujándolo con la palma."""
    s0 = -.052; pie = lambda p: np.minimum(caja(np.c_[p[:, 0], p @ EJE, p @ FRE], (0, -.0705, 0), (.0150, .0055, .0220), .002), caja(np.c_[p[:, 0], p @ EJE, p @ FRE], (0, -.006, 0), (.0088, .054, .0133), .002))
    G = gesto([(20, 20, 10)] * 4, (3, 0, -2, -4), ((0, 0, 0), (10, 0, 0), (10, 0, 0)))
    P = Puesta(base(V(-.25, .30, -.92), V(.90, -.30, -.30), EJE * s0 + V(.045, -.02, .06)), True); arrima(H, G, P, pie, (1, 0, -.2), hunde=.003); cierra(H, G, P, pie, (0, 1, 2, 3))
    def f(x):
        g = [list(q) for q in G]; g[12] = list(x[:3]); g[13] = [x[3], 0, 0]; g[14] = [x[4], 0, 0]; c = 0
        for k, w in ((0, 0), (1, .6), (2, 1.6)): d = pie(P.a(dobla(H, g, vert(H, 13 + k)))).min() - GUANTE; c += w * min(abs(d), .02) * 1000 + 60 * max(0, -(d + (.004 if k == 0 else .0008))) * 1000
        return c + .004 * (x[3] - 20) ** 2 + .004 * (x[4] - 20) ** 2 + fuera(x, (-30, -45, -35, -5, -10), (50, 50, 35, 60, 70))
    x, c = busca(f, ([10, 0, 0, 15, 15], [30, 20, 0, 10, 10], [-10, -20, 10, 25, 20])); G[12], G[13], G[14] = list(x[:3]), [x[3], 0, 0], [x[4], 0, 0]
    E = gesto([(14, 20, 12), (12, 20, 12), (12, 22, 14), (14, 24, 16)], (6, 1, -4, -10), ((-10, -6, 0), (8, 0, 0), (10, 0, 0))); Q = Puesta(base(V(-.30, .22, -.93), V(.12, -.98, -.18), V(.012, -.13, .075)), True); arrima(H, E, Q, pie, (0, 1, 0), hunde=.002); print('cargador: pulgar %.1f' % c); return P, G, Q, E


def todo():
    H = lee(); v, f = H['v'], H['f']; n = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): np.add.at(n, f[:, k], c)
    H['n'] = n / np.linalg.norm(n, axis=1, keepdims=True); PD, gat, fue = derecha(H); PS, sos = sosten(H, PD, gat); PC, car, PE, emp = cargador(H)
    apr = [list(q) for q in gat]; apr[1][0] += 9; apr[2][0] += 7
    return H, dict(gatillo=(PD, gat), aprieta=(PD, apr), fuera=(PD, fue), sosten=(PS, sos), carga=(PC, car), empuja=(PE, emp))

if __name__ == '__main__':
    H, T = todo(); r = lambda a, n=5: [round(float(x), n) for x in a]
    json.dump(dict(gestos={k: [r(q, 1) for q in g] for k, (_, g) in T.items()}, toma={k: dict(r=[r(x) for x in P.M[:3, :3]], p=r(P.M[:3, 3])) for k, (P, _) in T.items()}), open(f'{AQUI}/mano/pistola.json', 'w'), separators=(',', ':'))
