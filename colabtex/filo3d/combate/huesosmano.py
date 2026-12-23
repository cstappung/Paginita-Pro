"""La mano de Centella: una malla anatómica con sus articulaciones y los gestos
que sabe hacer. La malla (mano/derecha.glb) es la «generic-hand» de WebXR Input
Profiles, licencia MIT (mano/LICENCIA.md).

Coordenadas de la mano derecha: +y hacia los dedos, +z el dorso, −x el pulgar y
la muñeca en el origen. La izquierda es la misma con x al revés.

Un gesto son 15 giros: índice, medio, anular, meñique y pulgar, tres huesos cada
uno; [dobla, abre, tuerce] en grados. `agarra` cierra los dedos hasta que tocan
el mango, así ninguno lo atraviesa ni queda en el aire."""
import json, math, os, struct
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
V = lambda *a: np.array(a, float)
unit = lambda v: np.asarray(v, float) / (np.linalg.norm(v) or 1)
DEDOS = [['index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal'], ['middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal'],
         ['ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal'], ['pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal'], ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal']]
RX, RY = .0175, .0208                              # el mango con su trenza
GUANTE = .0010                                     # lo que engorda el guante


def lee(p=f'{AQUI}/mano/derecha.glb'):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; t = np.dtype({5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']])
        o = v.get('byteOffset', 0) + a.get('byteOffset', 0); assert not v.get('byteStride') or v['byteStride'] == t.itemsize * c; return np.frombuffer(B, t, a['count'] * c, o).reshape(a['count'], c)
    a = J['meshes'][0]['primitives'][0]; C = np.array([[0, 0, 1], [0, -1, 0], [1, 0, 0]], float); at = a['attributes']
    v = acc(at['POSITION']) @ C.T; f = acc(a['indices']).reshape(-1, 3).astype(int); no = acc(at['NORMAL']) @ C.T; jo = acc(at['JOINTS_0']).astype(int); w = acc(at['WEIGHTS_0']).astype(float)
    sk = J['skins'][0]; ib = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); nom = [J['nodes'][j]['name'] for j in sk['joints']]; M = {k: np.linalg.inv(m) for k, m in zip(nom, ib)}
    O = C @ M['wrist'][:3, 3]; v = v - O; hu = {k: (C @ m[:3, 3] - O, C @ m[:3, :3]) for k, m in M.items()}
    # se funden los vértices repetidos por las costuras de la textura
    _, ix, inv = np.unique(np.round(v, 5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); f = inv[f]; v, jo, w = v[ix], jo[ix], w[ix]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    cual = {n: 1 + d * 3 + k for d, D in enumerate(DEDOS) for k, n in enumerate(D)}; W = np.zeros((len(v), 16))      # 0: la palma con todos sus metacarpos
    for k in range(4):
        for i in range(len(v)):
            if w[i, k] > 0: n = nom[jo[i, k]]; n = n.replace('index-finger-tip', DEDOS[0][2]).replace('middle-finger-tip', DEDOS[1][2]).replace('ring-finger-tip', DEDOS[2][2]).replace('pinky-finger-tip', DEDOS[3][2]).replace('thumb-tip', DEDOS[4][2]); W[i, cual.get(n, 0)] += w[i, k]
    W /= W.sum(1, keepdims=True); art = [hu[n] for D in DEDOS for n in D]; puntas = [hu[n + '-tip'][0] for n in ('index-finger', 'middle-finger', 'ring-finger', 'pinky-finger', 'thumb')]
    return dict(v=v, f=f, W=W, p=[a[0] for a in art], R=[a[1] / np.linalg.norm(a[1], axis=0) for a in art], puntas=puntas)


def giro(e, a): e = unit(e); c, s = math.cos(a), math.sin(a); x, y, z = e; return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])
def local(H, i, g):
    """Giro de la articulación i, en coordenadas de la mano. Dobla en su eje x, abre en su y y tuerce en su z."""
    R = H['R'][i]; d, a, t = (math.radians(q) for q in g); return R @ giro((0, 1, 0), a) @ giro((1, 0, 0), -d) @ giro((0, 0, 1), t) @ R.T
def matrices(H, G):
    M = [np.eye(4)]
    for i in range(15):
        T = np.eye(4); T[:3, :3] = local(H, i, G[i]); T[:3, 3] = H['p'][i] - T[:3, :3] @ H['p'][i]; M.append(M[0 if i % 3 == 0 else i] @ T)
    return M
def dobla(H, G, cual=None):
    M = matrices(H, G); ix = slice(None) if cual is None else cual; h = np.c_[H['v'][ix], np.ones(len(H['v'][ix]))]; return sum((H['W'][ix, k][:, None] * (h @ M[k].T)[:, :3] for k in range(16)))


class Mango:
    """El mango visto desde la mano: `a` cuánto cruza la palma en diagonal, `rol` cuánto gira la mano a su alrededor."""
    def __init__(s, a=.70, cen=(.004, .066, -.040), rol=0., cae=.0, rx=RX, ry=RY):
        e = V(-math.cos(a), math.sin(a), 0); e = giro((0, 1, 0), cae) @ e; s.z = -unit(e); s.x = unit(V(0, 0, 1) - s.z * s.z[2]); s.y = np.cross(s.z, s.x); g = giro(s.z, rol); s.x, s.y = g @ s.x, g @ s.y; s.o = V(*cen); s.rx, s.ry = rx + GUANTE, ry + GUANTE
    def dist(s, p):
        q = np.asarray(p) - s.o; x, y = q @ s.x / s.rx, q @ s.y / s.ry; f = np.sqrt(x * x + y * y) + 1e-9; g = np.sqrt((x / s.rx) ** 2 + (y / s.ry) ** 2) / f; return (f - 1) / g


MAX = [(92, 105, 75)] * 4
def agarra(H, m, junta=(6, 1, -4, -9), hunde=.0012, flojo=0):
    """Cierra cada dedo, falange por falange, hasta apoyarla."""
    G = [[0., 0., 0.] for _ in range(15)]; palma = H['W'][:, 0] > .9
    for _ in range(40):                              # el mango se apoya en la palma
        d = m.dist(H['v'][palma]).min() + hunde * 1.5; m.o = m.o - V(0, 0, 1) * (-d); 
        if abs(d) < 1e-5: break
    for d in range(4):
        for k in range(3):
            i = d * 3 + k; G[i][1] = junta[d] if k == 0 else 0; ve = np.where(H['W'][:, i + 1] > .6)[0]; a = 0.
            while a < MAX[d][k] - flojo:
                G[i][0] = a + 1; 
                if m.dist(dobla(H, G, ve)).min() < -hunde: break
                a += 1
            G[i][0] = a
    # el pulgar abraza por el otro lado: se busca apoyarlo en el mango, hacia la punta de los dedos
    from scipy.optimize import minimize
    vs = [np.where(H['W'][:, 13 + k] > .6)[0] for k in range(3)]
    dv = {d: np.where((H['W'][:, 1 + d * 3] + H['W'][:, 2 + d * 3] + H['W'][:, 3 + d * 3]) > .8)[0] for d in (0, 1)}; ots = np.concatenate([dobla(H, G, dv[d]) for d in (0, 1)])[::3]
    def costo(x):
        g = [list(q) for q in G]; g[12] = [x[0], x[1], x[2]]; g[13] = [x[3], 0, 0]; g[14] = [x[4], 0, 0]; c = 0; pts = [dobla(H, g, q) for q in vs]
        for k, w in ((0, .3), (1, 1), (2, 1.4)): q = m.dist(pts[k]).min(); c += w * (min(q, .012) + .0006) ** 2 * 1e6 * (k > 0) + 40 * (min(0, q + (.0045 if k == 0 else hunde)) * 1000) ** 2      # la base del pulgar es carne: cede
        D = np.linalg.norm(pts[2][::2, None] - ots[None], axis=2).min(); c += 3 * (min(0, D - .003) * 1000) ** 2
        c += .0022 * ((x[0] - 18) ** 2 + (x[1] - 8) ** 2 + x[2] ** 2) + .002 * (x[3] - 28) ** 2 + .002 * (x[4] - 35) ** 2
        for v_, lo, hi in zip(x, (-25, -35, -30, -8, -10), (50, 45, 30, 62, 75)): c += (max(0, lo - v_) ** 2 + max(0, v_ - hi) ** 2) * .5
        return c
    mejor = min((minimize(costo, x0, method='Nelder-Mead', options=dict(maxiter=700, xatol=.2, fatol=.01)) for x0 in ([18, 8, 0, 28, 35], [30, 25, 5, 20, 20], [5, -10, 0, 40, 45], [-15, -25, 0, 40, 40], [-10, 20, -15, 45, 40])), key=lambda r: r.fun)
    x = mejor.x; G[12], G[13], G[14] = [x[0], x[1], x[2]], [x[3], 0, 0], [x[4], 0, 0]; return [[round(float(q), 2) for q in g] for g in G], mejor.fun


# ---------- los gestos que no agarran nada: índice, medio, anular, meñique y pulgar ----------
def gesto(d, abre=(6, 1, -4, -9), pulgar=((0, 0, 0), (10, 0, 0), (10, 0, 0))):
    """d: cuánto dobla cada dedo (tres falanges), o una sola terna para todos."""
    d = d if isinstance(d[0], (tuple, list)) else [d] * 4
    return [[float(d[i][k]), float(abre[i]) if k == 0 else 0., 0.] for i in range(4) for k in range(3)] + [list(map(float, q)) for q in pulgar]
SUELTOS = dict(
    palma=gesto([(-6, 5, 4), (-9, 4, 3), (-8, 5, 4), (-4, 8, 6)], (9, 2, -7, -17), ((-14, -10, 0), (2, 0, 0), (-4, 0, 0))),
    relajada=gesto([(20, 24, 14), (28, 30, 18), (33, 34, 20), (36, 36, 20)], (4, 1, -2, -5), ((8, 4, 0), (16, 0, 0), (18, 0, 0))),
    puno=gesto([(78, 96, 62), (82, 98, 62), (84, 96, 60), (84, 92, 58)], (2, 0, -3, -6), ((34, 26, 6), (34, 0, 0), (52, 0, 0))),
    borde=gesto([(48, 38, 18), (52, 40, 20), (52, 40, 20), (50, 38, 20)], (5, 1, -4, -10), ((-6, -4, 0), (16, 0, 0), (24, 0, 0))),
    roza=gesto([(6, 16, 12), (14, 18, 13), (20, 22, 14), (24, 26, 16)], (8, 1, -5, -12), ((-8, -6, 0), (8, 0, 0), (8, 0, 0))),
    tensa=gesto([(-4, 30, 22), (4, 34, 24), (8, 36, 26), (8, 38, 28)], (12, 2, -9, -20), ((-18, -14, 0), (10, 0, 0), (20, 0, 0))),
)

if __name__ == '__main__':
    H = lee(); m = Mango(.6, (.004, .060, -.040)); G, c = agarra(H, m); print('costo', round(c, 2), m.o)
    g = dict(agarre=G, **SUELTOS); json.dump(dict(gestos={k: [[round(x, 1) for x in q] for q in v] for k, v in g.items()}, mango=dict(o=[round(float(x), 5) for x in m.o], x=[round(float(x), 5) for x in m.x], y=[round(float(x), 5) for x in m.y], z=[round(float(x), 5) for x in m.z])), open(f'{AQUI}/mano/gestos.json', 'w'), separators=(',', ':'))
