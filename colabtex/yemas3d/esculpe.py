"""Taller de escultura de los enemigos del Balneario (Yemas 2).

Un bicho es una lista de piezas (campos de distancia), cada una con su material
y su hueso. De ahí sale todo sin pasar por ningún otro programa:
  1. malla por marcha de cubos y rebaja a pocas caras (con Blender, bpy)
  2. mapa de coordenadas y, para cada punto de la imagen, el campo se vuelve a
     mirar de cerca: color, relieve fino, rincones y brillo propio
  3. pesos de cada hueso según qué pieza queda más cerca
Salen a juegos/yemas2/bichos/<nombre>.bin/.json y dos imágenes .webp.
Uso: python bichos.py <nombre> [lado]   (ver LEEME.md)"""
import json, os
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage import measure

SAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../juegos/yemas2/bichos/')
v3 = lambda *a: np.array(a, float)
LEJOS = .14


def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def uni(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)


def base(z, x=(1, 0, 0)):
    """Columnas = ejes propios de una pieza que mira hacia z."""
    z = uni(z); x = np.asarray(x, float)
    if abs(z @ uni(x)) > .95: x = v3(0, 1, 0)
    x = uni(x - z * (x @ z)); return np.stack([x, np.cross(z, x), z], 1)


def gira(x=0, y=0, z=0):
    a, b, c = np.radians([x, y, z]); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]); Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])
    return Y @ X @ Z


# ---- ruidos ----
_R = {}
def ruido(P, esc, sem=0):
    if sem not in _R: _R[sem] = np.random.default_rng(sem).normal(size=(24, 24, 24)).astype(np.float32)
    return nd.map_coordinates(_R[sem], np.moveaxis((P * esc + sem * 1.7) % 24, -1, 0), order=1, mode='grid-wrap')
def fbm(P, esc, sem=0, oct=4):
    s = 0; a = .5
    for i in range(oct): s = s + a * ruido(P, esc * 2.03 ** i, sem + i); a *= .5
    return s
_V = {}
def celdas(P, paso, sem=0):
    """Celdas de Voronoi: (distancia al borde, azar de la celda)."""
    k = (round(paso, 4), sem)
    if k not in _V:
        r = np.random.default_rng(sem); n = int(np.ceil(6 / paso)); n = min(n, 70)
        g = np.stack(np.meshgrid(*[np.arange(n)] * 3, indexing='ij'), -1).reshape(-1, 3); q = (g + r.random(g.shape)) * paso; q -= n * paso / 2
        _V[k] = (cKDTree(q), r.random(len(q)), n * paso)
    T, az, L = _V[k]; Q = (P + L / 2) % L - L / 2
    d, i = T.query(Q, k=2, workers=1); return d[:, 1] - d[:, 0], az[i[:, 0]]
paso01 = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mez = lambda a, b, t: a + (np.asarray(b) - a) * (t[..., None] if np.ndim(t) and np.ndim(a) != np.ndim(t) or np.ndim(b) == 1 and np.ndim(t) else t)
hexa = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)])


class Bicho:
    def __init__(s, nombre):
        s.nombre, s.H, s.P, s.sueltos, s.marcas = nombre, [], [], [], {}

    def hueso(s, nombre, padre, pos):
        s.H.append((nombre, padre, v3(*pos))); return len(s.H) - 1

    def i(s, h): return h if isinstance(h, int) else [q[0] for q in s.H].index(h)

    # c, r: bola que encierra la pieza. k: qué tan fundida queda con su grupo. s: ancho del doblez entre huesos.
    def pieza(s, mat, h, f, c, r, g='cuerpo', k=.02, op='+', blando=.004, dato=None):
        s.P.append(dict(mat=mat, h=s.i(h), f=f, c=np.asarray(c, float), r=float(r), g=g, k=k, op=op, s=blando, dato=dato)); return s

    def bola(s, mat, h, c, r, R=None, **o):
        c = np.asarray(c, float); r = np.broadcast_to(np.asarray(r, float), 3).copy()
        def f(P):
            q = P - c
            if R is not None: q = q @ R
            a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / (r * r), axis=-1) + 1e-9
            return a * (a - 1) / b
        return s.pieza(mat, h, f, c, r.max(), **o)

    def palo(s, mat, h, a, b, ra, rb=None, **o):
        a, b = np.asarray(a, float), np.asarray(b, float); rb = ra if rb is None else rb; ab = b - a; L = ab @ ab
        def f(P):
            t = np.clip(((P - a) @ ab) / L, 0, 1); return np.linalg.norm(P - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)
        return s.pieza(mat, h, f, (a + b) / 2, np.sqrt(L) / 2 + max(ra, rb), **o)

    def caja(s, mat, h, c, m, R=None, borde=.01, **o):
        c = np.asarray(c, float); m = np.asarray(m, float)
        def f(P):
            q = P - c
            if R is not None: q = q @ R
            q = np.abs(q) - (m - borde); return np.linalg.norm(np.clip(q, 0, None), axis=-1) + np.clip(q.max(-1), None, 0) - borde
        return s.pieza(mat, h, f, c, np.linalg.norm(m), **o)

    # Cilindro (o cono trunco) de eje z propio, medio largo l y radios ra (atrás) y rb (adelante); hueco = grosor de pared.
    def tarro(s, mat, h, c, eje, l, ra, rb=None, borde=.006, hueco=0, **o):
        c = np.asarray(c, float); R = base(eje); rb = ra if rb is None else rb
        def f(P):
            q = (P - c) @ R; t = np.clip(q[..., 2] / l, -1, 1) * .5 + .5; r = np.hypot(q[..., 0], q[..., 1]) - (ra + (rb - ra) * t)
            if hueco: r = np.abs(r + hueco / 2) - hueco / 2
            a = r + borde; b = np.abs(q[..., 2]) - l + borde
            return np.hypot(np.clip(a, 0, None), np.clip(b, 0, None)) + np.minimum(np.maximum(a, b), 0) - borde
        return s.pieza(mat, h, f, c, np.hypot(l, max(ra, rb)), **o)

    def aro(s, mat, h, c, eje, R0, r, arco=None, **o):
        c = np.asarray(c, float); R = base(eje)
        def f(P):
            q = (P - c) @ R; return np.hypot(np.hypot(q[..., 0], q[..., 1]) - R0, q[..., 2]) - r
        return s.pieza(mat, h, f, c, R0 + r, **o)

    # Tubo por una lista de puntos [x,y,z,radio]; huesos: uno por tramo o uno solo. chato < 1 aplasta hacia `cara`.
    def tubo(s, mat, huesos, pts, **o):
        pts = [np.asarray(p, float) for p in pts]
        for i in range(len(pts) - 1):
            s.palo(mat, huesos[min(i, len(huesos) - 1)] if isinstance(huesos, (list, tuple)) else huesos, pts[i][:3], pts[i + 1][:3], pts[i][3], pts[i + 1][3], **o)
        return s

    def huevo(s, mat, h, c, R0, H0, grosor=0, R=None, infla=0, **o):
        c = np.asarray(c, float); r = np.array([R0, H0, R0]) + infla
        def f(P):
            q = P - c
            if R is not None: q = q @ R
            y = np.clip(q[..., 1] / H0, -1.2, 1.2); an = 1 - .15 * y - .05 * y * y; q = q / np.stack([an, np.ones_like(an), an], -1)
            a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / (r * r), axis=-1) + 1e-9; d = a * (a - 1) / b * .95
            return d if not grosor else np.abs(d + grosor / 2) - grosor / 2
        return s.pieza(mat, h, f, c, max(R0 * 1.12, H0) + infla, **o)

    # Corta el grupo con cualquier función (negativa = se saca).
    def corta(s, mat, f, c, r, g='cuerpo', h=0, k=.004, **o): return s.pieza(mat, h, f, c, r, g=g, k=k, op='-', **o)

    # ---- mirar el campo ----
    def _d(s, p, P, tope=LEJOS):
        q = np.linalg.norm(P - p['c'], axis=-1) - p['r']; m = q < tope
        if p['op'] == '-': d = np.full(len(P), tope, float)
        else: d = np.maximum(q, 0) + tope * .0
        if m.any(): d[m] = p['f'](P[m])
        return d

    def campo(s, P, todo=False):
        G = {}; D = np.empty((len(s.P), len(P)), np.float32) if todo else None
        for j, p in enumerate(s.P):
            d = s._d(p, P); g = G.get(p['g'])
            if todo: # qué tan cerca está la superficie que de verdad quedó, no la que se cortó
                D[j] = np.abs(d) if p['op'] == '+' else np.maximum(np.abs(d), g if g is not None else 9)
                if p['op'] == '-':
                    for i in range(j):
                        if s.P[i]['g'] == p['g'] and s.P[i]['op'] == '+': D[i] = np.maximum(D[i], -d)
            if p['op'] == '-':
                if g is not None: G[p['g']] = -smin(-g, d, p['k'])
            else: G[p['g']] = d if g is None else smin(g, d, p['k'])
        m = np.min(np.stack(list(G.values())), 0) if G else np.full(len(P), LEJOS); return (m, D, G) if todo else m

    def recorta(s, lo, hi):
        """Solo las piezas que tocan una caja: el resto no cambia nada ahí."""
        o = Bicho(s.nombre); o.H, o.sueltos = s.H, s.sueltos; c = (lo + hi) / 2; r = np.linalg.norm(hi - lo) / 2 + LEJOS
        o.idx = [j for j, p in enumerate(s.P) if np.linalg.norm(p['c'] - c) - p['r'] < r]; o.P = [s.P[j] for j in o.idx]; return o

    # Capas: lo que se mueve suelto (una mandíbula, un ancla) se esculpe aparte, o quedaría pegado con lo que toca.
    def capa(s, h):
        while h >= 0:
            if s.H[h][0] in s.sueltos: return s.sueltos.index(s.H[h][0]) + 1
            h = -1 if s.H[h][1] is None else s.i(s.H[h][1])
        return 0
    def solo(s, c):
        o = Bicho(s.nombre); o.H, o.sueltos = s.H, s.sueltos; quien = {}
        for p in s.P:
            if p['op'] == '+': quien[p['g']] = s.capa(p['h']); 
        for g in {p['g'] for p in s.P}: assert len({s.capa(p['h']) for p in s.P if p['g'] == g and p['op'] == '+'}) == 1, f'grupo {g} en dos capas'
        o.P = [p for p in s.P if quien.get(p['g']) == c]; o.__dict__.update({k: s.__dict__[k] for k in ('talla', 'mezcla', 'fino') if k in s.__dict__}); return o

    def malla(s, paso):
        lo = np.min([p['c'] - p['r'] for p in s.P if p['op'] == '+'], 0) - paso * 3; hi = np.max([p['c'] + p['r'] for p in s.P if p['op'] == '+'], 0) + paso * 3
        B = 12; n = (np.ceil((hi - lo) / paso / B).astype(int)) * B + 1; D = np.full(n, 1., np.float32); ej = [lo[i] + np.arange(n[i]) * paso for i in range(3)]
        for a in range(0, n[0], B):
            for b in range(0, n[1], B):
                for c in range(0, n[2], B):
                    sl = tuple(slice(q, min(q + B, m)) for q, m in zip((a, b, c), n)); e = [ej[i][sl[i]] for i in range(3)]
                    l, h = v3(*[x[0] for x in e]), v3(*[x[-1] for x in e]); q = s.recorta(l, h)
                    if not [1 for p in q.P if p['op'] == '+']: continue
                    m = q.campo(((l + h) / 2)[None])[0]
                    if abs(m) > np.linalg.norm(h - l) * .5 + .09 and abs(m) < LEJOS * .98: D[sl] = m; continue
                    X = np.stack(np.meshgrid(*e, indexing='ij'), -1); D[sl] = q.campo(X.reshape(-1, 3)).reshape(X.shape[:3])
        v, t, _, _ = measure.marching_cubes(D, 0, spacing=(paso,) * 3); return v + lo, t


def por_bloques(s, V, fn, lado=.16):
    """Aplica fn(bicho recortado, índices) por celdas del espacio."""
    k = np.floor(V / lado).astype(int); k -= k.min(0); m = k.max(0) + 1; c = (k[:, 0] * m[1] + k[:, 1]) * m[2] + k[:, 2]; o = np.argsort(c, kind='stable'); u, ini = np.unique(c[o], return_index=True)
    for a, b in zip(ini, list(ini[1:]) + [len(o)]): q = o[a:b]; fn(s.recorta(V[q].min(0) - .03, V[q].max(0) + .03), q)


def grad(B, P, e):
    g = np.stack([B.campo(P + np.eye(3)[i] * e) - B.campo(P - np.eye(3)[i] * e) for i in range(3)], -1); return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-12)


def rebaja(v, t, capa, caras, lejos):
    """Pocas caras + coordenadas de imagen. Devuelve la malla cercana y la lejana, ya partidas por costura."""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], t.tolist()); [me.materials.append(bpy.data.materials.new(str(i))) for i in range(capa.max() + 1)]; me.polygons.foreach_set('material_index', capa.astype(np.int32)); ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    def rebaja1(n):
        md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, n / len(ob.data.polygons)); bpy.ops.object.modifier_apply(modifier='d')
    rebaja1(caras)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.delete_loose(); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=np.radians(62), island_margin=.0035, area_weight=.3, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    def lee():
        m = ob.data; m.calc_loop_triangles(); n = len(m.loop_triangles); L = np.empty(n * 3, int); m.loop_triangles.foreach_get('loops', L); V = np.empty(n * 3, int); m.loop_triangles.foreach_get('vertices', V)
        co = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3); uv = np.empty(len(m.loops) * 2); m.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)[L]; mi = np.empty(n, np.int32); m.loop_triangles.foreach_get('material_index', mi)
        k = np.concatenate([V[:, None], np.round(uv * 8192).astype(int)], 1); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); return co[V[i]], uv[i], inv.reshape(-1, 3), np.repeat(mi, 3)[i]
    a = lee(); rebaja1(lejos); return a, lee()


def pinta(B, mats, V, uv, t, N, lado, cv):
    """La imagen: por cada punto, el campo mirado de cerca."""
    T = lado; quien = np.full((T, T), -1, int); bar = np.zeros((T, T, 3), np.float32)
    for j, (a, b, c) in enumerate(uv[t] * T - .5):
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, T - 1), min(y1, T - 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(d) < 1e-9: continue
        w1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / d; w2 = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / d; w0 = 1 - w1 - w2; m = (w0 > -.02) & (w1 > -.02) & (w2 > -.02)
        quien[Y[m], X[m]] = j; bar[Y[m], X[m]] = np.stack([w0, w1, w2], -1)[m]
    ys, xs = np.nonzero(quien >= 0); j = quien[ys, xs]; w = np.clip(bar[ys, xs], 0, 1); w /= w.sum(1, keepdims=True)
    P = np.einsum('ij,ijk->ik', w, V[t[j]]); n = np.einsum('ij,ijk->ik', w, N[t[j]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    M = len(P); col = np.zeros((M, 3), np.float32); rug = np.zeros(M, np.float32); luz = np.zeros(M, np.float32); tin = np.zeros(M, np.float32); ao = np.ones(M, np.float32); nf = np.zeros((M, 3), np.float32); e = B.fino
    def fn(q, ix):
        p = P[ix].copy(); no = n[ix]
        for _ in range(3): d = q.campo(p); p -= np.clip(d, -.02, .02)[:, None] * no * .9
        d, A, _ = q.campo(p, True); A = A - A.min(0); mm = {}
        for k, z in enumerate(q.P): mm[z['mat']] = np.minimum(mm.get(z['mat'], 9), A[k])
        ns = list(mm); W = np.exp(-np.stack([mm[k] for k in ns]) / B.mezcla); W /= W.sum(0)
        g = grad(q, p, e * 1.6)
        def capa(p, g, lleno):
            r = [0, 0, 0, 0, 0]
            for k, m in enumerate(ns):
                u = W[k] > .01
                if not u.any(): continue
                o = mats[m](p[u], g[u], [z for z in q.P if z['mat'] == m]) ; f = W[k][u]
                for i, x in enumerate(o if lleno else o[4:5]):
                    if np.ndim(r[i]) == 0: r[i] = np.zeros((len(p), 3) if lleno and i == 0 else len(p))
                    r[i][u] += (np.broadcast_to(x, (len(f), 3)) * f[:, None]) if lleno and i == 0 else np.broadcast_to(x, len(f)) * f
            return r
        r = capa(p, g, True)
        # relieve: se inclina la normal según cómo sube el dibujo del material
        t1 = np.cross(g, np.where(np.abs(g[:, 1:2]) < .9, v3(0, 1, 0), v3(1, 0, 0))); t1 /= np.linalg.norm(t1, axis=1, keepdims=True); t2 = np.cross(g, t1)
        h0 = r[4]; h1 = capa(p + t1 * e, g, False)[0]; h2 = capa(p + t2 * e, g, False)[0]; f = g - t1 * np.clip((h1 - h0) / e, -2, 2)[:, None] - t2 * np.clip((h2 - h0) / e, -2, 2)[:, None]; f /= np.linalg.norm(f, axis=1, keepdims=True)
        o = 0; q = B.recorta(p.min(0) - .02, p.max(0) + .02)
        for d1, w1 in ((.01, .9), (.026, 1), (.06, .9), (.13, .7)): d1 *= B.talla; o = o + w1 * np.clip(d1 - q.campo(p + g * d1), 0, None) / d1
        col[ix], rug[ix], luz[ix], tin[ix] = r[0], r[1], r[2], r[3]; ao[ix] = np.clip(1.04 - o * .4, .06, 1); nf[ix] = f
    cp = cv[t[j, 0]]
    for k in np.unique(cp): u = np.nonzero(cp == k)[0]; por_bloques(B.solo(k), P[u], lambda q, ix: fn(q, u[ix]), .16 * B.talla)
    # a la base que arma la tarjeta gráfica con las derivadas (gradientes de u y v)
    a, b, c = V[t[j, 0]] if False else V[t[:, 0]], V[t[:, 1]], V[t[:, 2]]; ua, ub, uc = uv[t[:, 0]], uv[t[:, 1]], uv[t[:, 2]]
    q0, q1 = (b - a)[j], (c - a)[j]; s0, s1 = (ub - ua)[j], (uc - ua)[j]; fl = np.sign(np.einsum('ij,ij->i', np.cross(q0, q1), n))[:, None]
    x = np.cross(q1, n); y = np.cross(n, q0); TT = (x * s0[:, :1] + y * s1[:, :1]) * fl; BB = (x * s0[:, 1:] + y * s1[:, 1:]) * fl; k = 1 / np.sqrt(np.maximum(np.maximum((TT ** 2).sum(1), (BB ** 2).sum(1)), 1e-20)); TT *= k[:, None]; BB *= k[:, None]
    Mx = np.stack([TT, BB, n], -1); Mx += np.eye(3) * 1e-6; nt = np.linalg.solve(Mx, nf[..., None])[..., 0]; nt[:, 2] = np.maximum(nt[:, 2], .15); nt /= np.linalg.norm(nt, axis=1, keepdims=True)
    I = np.zeros((T, T, 3), np.float32); J = np.zeros((T, T, 3), np.float32); K = np.zeros((T, T, 3), np.float32)
    I[ys, xs] = col; J[ys, xs] = np.stack([nt[:, 0] * .5 + .5, nt[:, 1] * .5 + .5, tin], -1); K[ys, xs] = np.stack([ao, rug, luz], -1)
    f = nd.distance_transform_edt(quien < 0, return_distances=False, return_indices=True); return [np.clip(q[f[0], f[1]] * 255, 0, 255).astype(np.uint8) for q in (I, J, K)]


def pesos(B, V, cv):
    W = np.zeros((len(V), len(B.H)))
    def fn(q, ix):
        D = q.campo(V[ix], True)[1]; op = np.array([p['op'] == '+' for p in q.P]); D[~op] = 9; s = np.array([p['s'] for p in q.P]); m = D.argmin(0); d0 = D.min(0)
        w = np.exp(-(D - d0) / np.minimum(s[:, None], s[m][None]))
        for k, p in enumerate(q.P):
            if p['op'] == '+': W[ix, p['h']] = np.maximum(W[ix, p['h']], w[k])
    for k in np.unique(cv): u = np.nonzero(cv == k)[0]; por_bloques(B.solo(k), V[u], lambda q, ix: fn(q, u[ix]))
    o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w[w < .03 * w[:, :1]] = 0; w /= w.sum(1, keepdims=True); return o, w


def fabrica(B, mats, paso, caras, lejos, lado=1024, talla=1., mezcla=.003):
    import time; from PIL import Image
    B.talla, B.mezcla, B.fino = talla, mezcla * talla, .0022 * talla; t0 = time.time(); os.makedirs(SAL, exist_ok=True)
    v, t, capa = [], [], []; b0 = 0
    for k in range(len(B.sueltos) + 1):
        if not B.solo(k).P: continue
        a, c = B.solo(k).malla(paso); v.append(a); t.append(c + b0); b0 += len(a); capa.append(np.full(len(c), k))
    v, t, capa = np.concatenate(v), np.concatenate(t), np.concatenate(capa)
    # fuera las miguitas sueltas
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e = np.concatenate([t[:, :2], t[:, 1:]]); _, c = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v),) * 2)); n = np.bincount(c); ok = n[c] > 60; ok = ok[t[:, 0]]; t, capa = t[ok], capa[ok]
    print(B.nombre, 'malla', len(t), round(time.time() - t0, 1), flush=True)
    cerca, lej = rebaja(v, t, capa, caras, lejos); part = []; meta = dict(huesos=[[n, B.i(p) if p is not None else -1, *[round(float(x), 4) for x in q]] for n, p, q in B.H], partes=[], marcas=B.marcas)
    for k, (V, uv, T, cv) in enumerate((cerca, lej)):
        N = np.zeros_like(V)
        def fn_n(q, ix): N[ix] = grad(q, V[ix], paso * .8)
        for c in np.unique(cv): u = np.nonzero(cv == c)[0]; por_bloques(B.solo(c), V[u], lambda q, ix: fn_n(q, u[ix]))
        F = np.zeros_like(V); fc = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        for i in range(3): np.add.at(F, T[:, i], fc)
        F /= np.linalg.norm(F, axis=1, keepdims=True) + 1e-12; mal = (N * F).sum(1) < .3; N[mal] = F[mal]
        if k == 0: print(B.nombre, 'rebajada', len(T), len(V), round(time.time() - t0, 1), flush=True); imgs = pinta(B, mats, V, uv, T, N, lado, cv); print(B.nombre, 'pintada', round(time.time() - t0, 1), flush=True)
        o, w = pesos(B, V, cv); esc = float(np.abs(V).max()); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
        a = np.concatenate([np.round(V / esc * 32767).astype('<i2'), np.zeros((len(V), 1), '<i2')], 1).tobytes() + np.concatenate([np.round(N * 127).astype('i1'), np.zeros((len(V), 1), 'i1')], 1).tobytes() + np.round(np.clip(uv, 0, 1) * 65535).astype('<u2').tobytes() + o.astype('u1').tobytes() + w8.astype('u1').tobytes() + T.astype('<u2').tobytes()
        if len(a) % 4: a += b'\0' * (4 - len(a) % 4)
        meta['partes'].append([len(V), len(T) * 3, esc]); part.append(a)
    open(SAL + B.nombre + '.bin', 'wb').write(b''.join(part)); json.dump(meta, open(SAL + B.nombre + '.json', 'w'), separators=(',', ':'))
    for q, x, c in zip(imgs, ('', '_n', '_o'), (86, 88, 84)): Image.fromarray(q).save(f'{SAL}{B.nombre}{x}.webp', quality=c, method=5)
    print(B.nombre, 'lista', round(time.time() - t0, 1), [os.path.getsize(f'{SAL}{B.nombre}{x}') // 1024 for x in ('.bin', '.webp', '_n.webp', '_o.webp')], 'KB', flush=True)
