"""El taller de las armas de Yemas 2: piezas con cantos redondeados, su textura
de sombras y desgaste, y el archivo que baja el juego.

Coordenadas del juego en metros: el cañón hacia −z, arriba +y, la derecha +x y
la empuñadura en el origen. Cada pieza lleva un material (nombre de la paleta de
juegos/yemas2/armas/materiales.js) y un hueso (lo que se mueve junto).

Los contornos son listas de puntos (a, b) o (a, b, radio): el radio redondea esa
esquina. En el eje 'x' el contorno va en (z, y); en 'z', en (x, y); en 'y', en
(x, z)."""
import gzip, json, math, os, struct, sys
import numpy as np
import bpy
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.normpath(f'{AQUI}/../../juegos/yemas2/armas/modelos')
V = lambda *a: np.array(a, float)
unit = lambda v: np.asarray(v, float) / (np.linalg.norm(v) or 1)
rad = math.radians


def giro(e, a):
    """Matriz de girar `a` radianes alrededor de `e`."""
    x, y, z = unit(e); c, s = math.cos(a), math.sin(a); d = 1 - c
    return np.array([[c + x * x * d, x * y * d - z * s, x * z * d + y * s], [y * x * d + z * s, c + y * y * d, y * z * d - x * s], [z * x * d - y * s, z * y * d + x * s, c + z * z * d]])


class LOD:
    """`fino`: la de primera persona. Si no, la liviana que llevan los demás."""
    fino = True

def redondea(pts, cerrado=True, paso=18):
    """Cambia cada esquina con radio por un arco."""
    paso = paso if LOD.fino else 45; out = []; n = len(pts)
    for i, p in enumerate(pts):
        q = V(*p[:2]); r = p[2] if len(p) > 2 else 0
        if not r or (not cerrado and i in (0, n - 1)): out.append(q); continue
        a, b = V(*pts[i - 1][:2]) - q, V(*pts[(i + 1) % n][:2]) - q; la, lb = np.linalg.norm(a), np.linalg.norm(b); a, b = a / la, b / lb
        ang = math.acos(np.clip(a @ b, -1, 1))
        if ang > math.pi - .02 or ang < .02: out.append(q); continue
        t = min(r / math.tan(ang / 2), la * .499, lb * .499); r = t * math.tan(ang / 2); c = q + unit(a + b) * r / math.sin(ang / 2)
        k = max(1, round(math.degrees(math.pi - ang) / paso)); u0 = q + a * t - c; u1 = q + b * t - c; tot = math.atan2(u0[0] * u1[1] - u0[1] * u1[0], u0 @ u1)
        for j in range(k + 1): w = tot * j / k; out.append(c + V(u0[0] * math.cos(w) - u0[1] * math.sin(w), u0[0] * math.sin(w) + u0[1] * math.cos(w)))
    lim = [out[0]]
    for q in out[1:]:
        if np.linalg.norm(q - lim[-1]) > 1e-6: lim.append(q)
    if cerrado and np.linalg.norm(lim[0] - lim[-1]) < 1e-6: lim.pop()
    return np.array(lim)

def _area(p): x, y = p[:, 0], p[:, 1]; return .5 * float(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y))
def _mete(p, d):
    """Corre el contorno (antihorario) hacia adentro."""
    a = p - np.roll(p, 1, 0); b = np.roll(p, -1, 0) - p; a /= np.linalg.norm(a, axis=1)[:, None] + 1e-12; b /= np.linalg.norm(b, axis=1)[:, None] + 1e-12
    n1 = np.c_[-a[:, 1], a[:, 0]]; n2 = np.c_[-b[:, 1], b[:, 0]]; m = (n1 + n2) / np.maximum(.35, 1 + (n1 * n2).sum(1))[:, None]; return p + m * d

def rect(a0, b0, a1, b1, r=0): return [(a0, b0, r), (a1, b0, r), (a1, b1, r), (a0, b1, r)]
def circ(a, b, r, n=24): n = n if LOD.fino else max(6, n // 3); return [(a + r * math.cos(t), b + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]
def ranura(a0, b0, a1, b1, r, n=8):
    """Un ojal: dos medios círculos unidos."""
    d = unit(V(a1 - a0, b1 - b0)); t0 = math.atan2(d[1], d[0]); n = n if LOD.fino else 2; f = lambda a, b, t: (a + r * math.cos(t), b + r * math.sin(t))
    return [f(a1, b1, t0 - math.pi / 2 + math.pi * i / n) for i in range(n + 1)] + [f(a0, b0, t0 + math.pi / 2 + math.pi * i / n) for i in range(n + 1)]
def huevo(a, b, r, alto=1.32, giro_=0, n=28):
    """Contorno de huevo, con la punta hacia +b (o girado)."""
    n = n if LOD.fino else 10; c, s = math.cos(giro_), math.sin(giro_); out = []
    for t in np.linspace(0, 2 * math.pi, n, endpoint=False):
        y = math.sin(t); x = math.cos(t) * (1 - .16 * y) * r; y = y * r * alto; out.append((a + x * c - y * s, b + x * s + y * c))
    return out


class Pieza:
    def __init__(s, v, f, mat, hueso='raiz'): s.v, s.f, s.mat, s.hueso, s.menor = np.asarray(v, float), [list(map(int, q)) for q in f], mat, hueso, False
    def mueve(s, x=0, y=0, z=0): s.v = s.v + V(x, y, z); return s
    def gira(s, eje, grados, c=(0, 0, 0)): c = V(*c); s.v = (s.v - c) @ giro({'x': (1, 0, 0), 'y': (0, 1, 0), 'z': (0, 0, 1)}.get(eje, eje), rad(grados)).T + c; return s
    def escala(s, x=1, y=1, z=1, c=(0, 0, 0)):
        c = V(*c); s.v = (s.v - c) * V(x, y, z) + c
        if x * y * z < 0: s.f = [q[::-1] for q in s.f]
        return s
    def deforma(s, fn): s.v = np.array([fn(*p) for p in s.v]); return s
    def copia(s, **k): p = Pieza(s.v.copy(), s.f, s.mat, s.hueso); p.menor = s.menor; return p.mueve(**k) if k else p
    def en(s, hueso): s.hueso = hueso; return s
    def chica(s): s.menor = True; return s


class Arma:
    def __init__(s, id): s.id, s.piezas, s.huesos, s.puntos, s.extra = id, [], {'raiz': dict(p=[0, 0, 0], padre=None)}, {}, {}
    def hueso(s, n, p=(0, 0, 0), padre='raiz', suelto=False): s.huesos[n] = dict(p=list(map(float, p)), padre=padre, suelto=suelto); return n
    def punto(s, n, *p): s.puntos[n] = [float(q) for q in p]
    def pon(s, p, hueso=None):
        if hueso: p.hueso = hueso
        s.piezas.append(p); return p
    def espejo(s, p): return s.pon(p.copia().escala(x=-1))

    # ---- las piezas ----
    def solido(s, cont, h0, h1, mat, hueso='raiz', eje='x', bisel=.0008, huecos=(), pasos=2, paso=18):
        """Un contorno con grosor, de h0 a h1, con todos los cantos redondeados."""
        L = [redondea(c, paso=paso) for c in (cont, *huecos)]; L[0] = L[0] if _area(L[0]) > 0 else L[0][::-1]; L[1:] = [c if _area(c) < 0 else c[::-1] for c in L[1:]]
        if h0 > h1: h0, h1 = h1, h0
        pasos = pasos if LOD.fino else 0; b = bisel if pasos else 0; b = min(b, (h1 - h0) * .45)
        an = [(0, h0), (0, h1)] if not b else [(b * (1 - math.sin(t)), h0 + b * (1 - math.cos(t))) for t in np.linspace(0, math.pi / 2, pasos + 1)] + [(b * (1 - math.cos(t)), h1 - b * (1 - math.sin(t))) for t in np.linspace(0, math.pi / 2, pasos + 1)]
        tot = sum(map(len, L)); v = []; f = []
        for d, h in an:
            for c in L: q = _mete(c, d) if d else c; v += [(a, bb, h) for a, bb in q]
        for k in range(len(an) - 1):
            o = 0
            for c in L:
                n = len(c)
                for i in range(n): j = (i + 1) % n; f.append((k * tot + o + i, k * tot + o + j, (k + 1) * tot + o + j, (k + 1) * tot + o + i))
                o += n
        for k, inv in ((0, True), (len(an) - 1, False)):
            o = k * tot; t = tessellate_polygon([[Vector((v[o + sum(map(len, L[:m])) + i][0], v[o + sum(map(len, L[:m])) + i][1], 0)) for i in range(len(c))] for m, c in enumerate(L)])
            for q in t:
                a, bb, c = (V(*v[o + i][:2]) for i in q); ccw = (bb - a)[0] * (c - a)[1] - (bb - a)[1] * (c - a)[0]
                if abs(ccw) < 1e-14: continue
                q = list(q) if (ccw > 0) != inv else list(q)[::-1]; f.append([o + i for i in q])
        v = np.array(v)
        # (a, b, h) → ejes del juego, cuidando que las caras queden hacia afuera
        if eje == 'x': v = v[:, [2, 1, 0]]; f = [q[::-1] for q in f]
        elif eje == 'y': v = v[:, [0, 2, 1]]; f = [q[::-1] for q in f]
        return s.pon(Pieza(v, f, mat, hueso))
    def placa(s, cont, ancho, mat, hueso='raiz', x=0, **k): return s.solido(cont, x - ancho / 2, x + ancho / 2, mat, hueso, 'x', **k)
    def barra(s, cont, z0, z1, mat, hueso='raiz', **k): return s.solido(cont, z0, z1, mat, hueso, 'z', **k)
    def caja(s, c, m, mat, hueso='raiz', bisel=.0008, r=0, **k): return s.solido(rect(c[2] - m[2] / 2, c[1] - m[1] / 2, c[2] + m[2] / 2, c[1] + m[1] / 2, r), c[0] - m[0] / 2, c[0] + m[0] / 2, mat, hueso, 'x', bisel=bisel, **k)

    def torno(s, perfil, mat, hueso='raiz', c=(0, 0, 0), eje='z', seg=32, cerrado=False):
        """Gira un perfil [(a lo largo, radio, redondeo)]. `cerrado`: el perfil es una sección completa (un anillo)."""
        seg = seg if LOD.fino else max(6, min(12, seg // 3)); p = redondea(perfil, cerrado, paso=22); n = len(p); v = []; f = []; t = np.linspace(0, 2 * math.pi, seg, endpoint=False)
        for a, r in p: r = max(r, 1e-6); v += [(r * math.cos(q), r * math.sin(q), a) for q in t]
        for i in range(n if cerrado else n - 1):
            for j in range(seg): k = (j + 1) % seg; i2 = (i + 1) % n; f.append((i * seg + j, i * seg + k, i2 * seg + k, i2 * seg + j))
        if not cerrado: f.append(list(range(seg))[::-1]); f.append([(n - 1) * seg + j for j in range(seg)])
        P = Pieza(v, f, mat, hueso)
        if _volumen(P) < 0: P.f = [q[::-1] for q in P.f]
        if eje == 'x': P.gira('y', 90)
        elif eje == 'y': P.gira('x', -90)
        return s.pon(P.mueve(*c))
    def cil(s, c, r, largo, mat, hueso='raiz', eje='z', bisel=.0006, seg=24): h = largo / 2; b = min(bisel, r * .45, h * .9); return s.torno([(-h, 0), (-h, r, b), (h, r, b), (h, 0)], mat, hueso, c, eje, seg)
    def cano(s, y, r, ri, z0, z1, mat, hueso='raiz', x=0, seg=28, bisel=.0007, hondo=.03):
        """Un tubo con la boca abierta en z1 (la punta)."""
        return s.torno([(z0, 0), (z0, r, bisel), (z1, r, bisel), (z1, ri, bisel * .6), (z1 + hondo * (1 if z1 < z0 else -1), ri), (z1 + hondo * (1 if z1 < z0 else -1), 0)], mat, hueso, (x, y, 0), 'z', seg)
    def bola(s, c, r, mat, hueso='raiz', seg=24, esc=(1, 1, 1), eje='z'):
        n = seg // 2 if LOD.fino else 5; return s.torno([(-r * math.cos(t), r * math.sin(t)) for t in np.linspace(0, math.pi, n + 1)], mat, hueso, seg=seg, eje=eje).escala(*esc).mueve(*c)
    def barre(s, pts, sec, mat, hueso='raiz', arriba=(0, 1, 0), suave=6, cerrado=False, cap=True, escala=None):
        """Barre una sección [(a, b)] por un camino de puntos 3D. `suave`: cuántos tramos por punto."""
        P = np.array(pts, float); suave = suave if LOD.fino else max(1, suave // 3)
        if suave > 1:
            n = len(P); Q = []; E = np.r_[[P[-1]], P, P[:2]] if cerrado else np.r_[[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]
            for i in range(n if cerrado else n - 1):
                a, b, c, d = E[i:i + 4]
                for t in np.linspace(0, 1, suave, endpoint=False): Q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            if not cerrado: Q.append(P[-1])
            P = np.array(Q)
        S = np.array([q[:2] for q in sec], float); m = len(S); n = len(P); v = []; f = []; up = V(*arriba); tan = np.gradient(P, axis=0) if not cerrado else np.roll(P, -1, 0) - np.roll(P, 1, 0)
        for i in range(n):
            t = unit(tan[i]); x = np.cross(up, t); x = unit(x) if np.linalg.norm(x) > .05 else unit(np.cross(V(1, 0, 0), t)); y = np.cross(t, x); up = y; e = escala(i / (n - 1)) if escala else 1; v += list(P[i] + (S[:, :1] * x + S[:, 1:] * y) * e)
        for i in range(n if cerrado else n - 1):
            for j in range(m): k = (j + 1) % m; i2 = (i + 1) % n; f.append((i * m + j, i * m + k, i2 * m + k, i2 * m + j))
        if not cerrado and cap: f.append(list(range(m))[::-1]); f.append([(n - 1) * m + j for j in range(m)])
        p = Pieza(v, f, mat, hueso)
        if _volumen(p) < 0: p.f = [q[::-1] for q in p.f]
        return s.pon(p)
    def tubo(s, pts, r, mat, hueso='raiz', seg=12, **k): return s.barre(pts, circ(0, 0, r, seg), mat, hueso, **k)
    def resorte(s, c, r, hilo, largo, vueltas, mat, hueso='raiz', eje='z'):
        n = vueltas * (14 if LOD.fino else 5); P = s.barre([(r * math.cos(t), r * math.sin(t), -largo / 2 + largo * i / n) for i, t in enumerate(np.linspace(0, vueltas * 2 * math.pi, n + 1))], circ(0, 0, hilo, 7), mat, hueso, suave=1)
        if eje == 'y': P.gira('x', -90)
        elif eje == 'x': P.gira('y', 90)
        return P.mueve(*c)
    def loft(s, secs, mat, hueso='raiz', seg=32, tramos=5, tapas=.5):
        """Secciones superelípticas a lo largo de un eje: dicts con c=(x,y,z), a, b (medios anchos), n (2 óvalo … 6 casi caja), x e y (ejes)."""
        seg = seg if LOD.fino else 12; tramos = tramos if LOD.fino else 1; t = np.linspace(0, 2 * math.pi, seg, endpoint=False)
        D = np.array([[*q['c'], q['a'], q['b'], q.get('n', 2.5), *q.get('x', (1, 0, 0)), *q.get('y', (0, 1, 0))] for q in secs], float); Q = []; E = np.r_[[2 * D[0] - D[1]], D, [2 * D[-1] - D[-2]]]
        for i in range(len(D) - 1):
            a, b, c, d = E[i:i + 4]
            for w in np.linspace(0, 1, tramos, endpoint=False): Q.append(b + (c - b) * (w * w * (3 - 2 * w)) * .0 + .5 * ((c - a) * w + (2 * a - 5 * b + 4 * c - d) * w * w + (3 * b - a - 3 * c + d) * w ** 3))
        Q.append(D[-1]); Q = np.array(Q); anillos = []
        def aro(q, k): n = max(q[5], 1.6); c, sn = np.cos(t), np.sin(t); u = np.sign(c) * np.abs(c) ** (2 / n) * q[3] * k; w = np.sign(sn) * np.abs(sn) ** (2 / n) * q[4] * k; return q[:3] + u[:, None] * unit(q[6:9]) + w[:, None] * unit(q[9:12])
        def tapa(q, sg):                                   # la punta redondeada
            m = min(q[3], q[4]) * tapas; e = np.cross(unit(q[6:9]), unit(q[9:12])); e = e * sg; pa = 4 if LOD.fino else 1; r = []
            for i in range(1, pa + 1): w = math.pi / 2 * i / pa; k = 1 - m / max(q[3], q[4]) * (1 - math.cos(w)) * 1.0; qq = q.copy(); qq[3] = q[3] - m * (1 - math.cos(w)); qq[4] = q[4] - m * (1 - math.cos(w)); qq[:3] = q[:3] + e * m * math.sin(w); r.append(aro(qq, 1))
            return r
        sg = 1 if np.dot(np.cross(unit(Q[0][6:9]), unit(Q[0][9:12])), Q[1][:3] - Q[0][:3]) < 0 else -1
        anillos = (tapa(Q[0], sg)[::-1] if tapas else []) + [aro(q, 1) for q in Q] + (tapa(Q[-1], -sg) if tapas else []); n = len(anillos); f = []
        for i in range(n - 1):
            for j in range(seg): k = (j + 1) % seg; f.append((i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j))
        f.append(list(range(seg))[::-1]); f.append([(n - 1) * seg + j for j in range(seg)]); p = Pieza(np.concatenate(anillos), f, mat, hueso)
        if _volumen(p) < 0: p.f = [q[::-1] for q in p.f]
        return s.pon(p)
    def tornillo(s, p, r=.003, lado=1, mat='acero', hueso='raiz', eje='x', tipo='ranura', ang=25):
        """Cabeza hundida con su ranura o su hexágono, mirando hacia `lado` del eje."""
        if not LOD.fino: return
        h = r * .5; hu = {'ranura': [rect(-r * .95, -r * .13, r * .95, r * .13)], 'hex': [circ(0, 0, r * .5, 6)], 'cruz': [[(a * r * .6 + 0, b * r * .6) for a, b in ((.22, 1), (-.22, 1), (-.22, .22), (-1, .22), (-1, -.22), (-.22, -.22), (-.22, -1), (.22, -1), (.22, -.22), (1, -.22), (1, .22), (.22, .22))]]}[tipo]
        a = s.solido(circ(0, 0, r, 18), -h, 0, mat, hueso, 'z', bisel=r * .1, pasos=1); a.menor = True
        b = s.solido(circ(0, 0, r, 18), 0, h * .7, mat, hueso, 'z', bisel=r * .16, pasos=1, huecos=hu) if tipo != 'ranura' else None
        if tipo == 'ranura':
            for q in (-1, 1): m = [(r * math.cos(t), q * r * math.sin(t)) for t in np.linspace(.17, math.pi - .17, 10)]; c = s.solido(m, 0, h * .7, mat, hueso, 'z', bisel=r * .14, pasos=1); c.menor = True; _pon(c, p, lado, eje, ang)
        else: b.menor = True; _pon(b, p, lado, eje, ang)
        _pon(a, p, lado, eje, ang)
    def texto(s, t, p, alto, mat, hueso='raiz', lado=1, hondo=.00025, grosor=0):
        """Letras en relieve apenas marcado, en el costado `lado` (±1) del arma."""
        if not LOD.fino: return
        c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = alto * 1.4; c.extrude = hondo; c.resolution_u = 2; c.offset = grosor; o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        v = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', v); v = v.reshape(-1, 3); f = [list(q.vertices) for q in m.polygons]; bpy.data.objects.remove(o); P = Pieza(v, f, mat, hueso); P.menor = True
        P.v = np.c_[v[:, 2], v[:, 1], -v[:, 0]] if lado > 0 else np.c_[-v[:, 2], v[:, 1], v[:, 0]]; return s.pon(P.mueve(*p))

    # ---- cortes ----
    def corta(s, blancos, *cortes, bisel=.0005, pasos=2):
        """Resta `cortes` a cada pieza de `blancos`; los cortes desaparecen."""
        blancos = blancos if isinstance(blancos, (list, tuple)) else [blancos]
        for c in cortes: s.piezas.remove(c)
        if not LOD.fino and bisel < 0: return
        for p in blancos:
            o = _objeto(p); cs = []
            for c in cortes: q = _objeto(c); cs.append(q); m = o.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = q; m.solver = 'EXACT'
            if bisel > 0 and LOD.fino: w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-5; m = o.modifiers.new('v', 'BEVEL'); m.width = bisel; m.segments = pasos; m.limit_method = 'ANGLE'; m.angle_limit = rad(50); m.use_clamp_overlap = True; m.miter_outer = 'MITER_ARC' if pasos > 1 else 'MITER_SHARP'
            me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); p.v = v.reshape(-1, 3); p.f = [list(q.vertices) for q in me.polygons]
            for q in (o, *cs): bpy.data.objects.remove(q)
        return blancos[0]


def _pon(P, p, lado, eje, ang):
    P.gira('z', ang)
    if eje == 'x': P.gira('y', 90 * lado)
    elif eje == 'y': P.gira('x', -90 * lado)
    elif lado < 0: P.gira('y', 180)
    P.mueve(*p)
def _volumen(p):
    t = 0
    for q in p.f:
        a = p.v[q[0]]
        for i in range(1, len(q) - 1): t += a @ np.cross(p.v[q[i]], p.v[q[i + 1]])
    return t
def _objeto(p): m = bpy.data.meshes.new('p'); m.from_pydata(p.v.tolist(), [], p.f); m.validate(); o = bpy.data.objects.new('p', m); bpy.context.collection.objects.link(o); return o


# ---------- juntar, estirar la piel, hornear y guardar ----------
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def junta(arma, piezas=None):
    """Todo en triángulos: v, tri, y por triángulo el material, el hueso y la pieza."""
    piezas = [p for p in (piezas or arma.piezas) if LOD.fino or not p.menor]; mats = list(dict.fromkeys(p.mat for p in piezas)); hs = list(arma.huesos); v = []; f = []; M = []; B = []; K = []; o = 0
    for k, p in enumerate(piezas):
        for q in p.f:
            if len(q) == 3: T = [q]
            elif len(q) == 4:
                a, b, c, d = (p.v[i] for i in q); T = [(q[0], q[1], q[2]), (q[0], q[2], q[3])] if np.linalg.norm(a - c) <= np.linalg.norm(b - d) else [(q[0], q[1], q[3]), (q[1], q[2], q[3])]
            else: T = tessellate_polygon([[Vector(p.v[i]) for i in q]]); n0 = _normal(p.v, q); T = [[q[i] for i in t] for t in T]; T = [t if np.cross(p.v[t[1]] - p.v[t[0]], p.v[t[2]] - p.v[t[0]]) @ n0 >= 0 else t[::-1] for t in T]
            for t in T: f.append([i + o for i in t]); M.append(mats.index(p.mat)); B.append(hs.index(p.hueso)); K.append(k)
        v.append(p.v); o += len(p.v)
    v = np.concatenate(v); f = np.array(f); M, B, K = map(np.array, (M, B, K)); a = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1); ok = a > 1e-12
    return dict(v=v, f=f[ok], mat=M[ok], hueso=B[ok], pieza=K[ok], mats=mats)
def _normal(v, q):
    n = np.zeros(3); c = v[q].mean(0)
    for i in range(len(q)): n += np.cross(v[q[i]] - c, v[q[(i + 1) % len(q)]] - c)
    return n

def normales(G, ang=42):
    """Normales por esquina: suaves en los cantos, planas en lo plano (pesan las caras grandes)."""
    v, f = G['v'], G['f']; fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); ar = np.linalg.norm(fn, axis=1); u = fn / np.maximum(ar, 1e-20)[:, None]
    _, inv = np.unique(np.c_[np.round(v / 2e-6)], axis=0, return_inverse=True); inv = inv.ravel(); clave = inv[f] * 4096 + G['pieza'][:, None] % 4096; k, ci = np.unique(clave.ravel(), return_inverse=True); ci = ci.ravel(); orden = np.argsort(ci, kind='stable'); ini = np.searchsorted(ci[orden], np.arange(len(k) + 1)); N = np.zeros((len(f) * 3, 3)); co = math.cos(rad(ang)); cara = orden // 3
    for a, b in zip(ini[:-1], ini[1:]):
        q = cara[a:b]; U = u[q]; W = (U @ U.T > co) * ar[q][None]; n = W @ U; N[orden[a:b]] = n
    return (N / (np.linalg.norm(N, axis=1)[:, None] + 1e-20)).reshape(-1, 3, 3)

def destapa(G, arma, rayos=36):
    """Quita lo que nunca se ve: triángulos encerrados por su propio grupo móvil."""
    from mathutils.bvhtree import BVHTree
    v, f = G['v'], G['f']; ok = np.zeros(len(f), bool); i = np.arange(rayos) + .5; ph = np.arccos(1 - 2 * i / rayos); th = math.pi * (1 + 5 ** .5) * i; D = np.c_[np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)]; n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None]
    for h in np.unique(G['hueso']):
        ix = np.flatnonzero(G['hueso'] == h); T = BVHTree.FromPolygons(v.tolist(), f[ix].tolist(), all_triangles=True)
        for q in ix:
            a, b, c = v[f[q]]; dd = D[D @ n[q] > .08]; dd = dd[np.argsort(-(dd @ n[q]))].tolist()
            W = [(1 / 3, 1 / 3, 1 / 3), (.9, .05, .05), (.05, .9, .05), (.05, .05, .9)]; e = max(np.linalg.norm(a - b), np.linalg.norm(b - c), np.linalg.norm(c - a))
            if e > .03:                                    # las largas pueden asomar solo por el medio
                for t in np.linspace(.06, .94, min(14, int(e / .012))): W += [(.96 * t + .01, .96 * (1 - t) + .01, .02), (.02, .96 * t + .01, .96 * (1 - t) + .01), (.96 * t + .01, .02, .96 * (1 - t) + .01)]
            for w in W:
                o = (a * w[0] + b * w[1] + c * w[2] + n[q] * 2e-5).tolist()
                if any(T.ray_cast(o, d, .4)[0] is None for d in dd): ok[q] = True; break
    return {**G, 'f': f[ok], **{k: G[k][ok] for k in ('mat', 'hueso', 'pieza')}}

def piel(G, margen=.0025):
    """Estira la superficie en un cuadrado (UV)."""
    m = bpy.data.meshes.new('a'); m.from_pydata(G['v'].tolist(), [], G['f'].tolist()); o = bpy.data.objects.new('a', m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    m.uv_layers.new(name='uv'); w = bpy.ops; bpy.ops.object.mode_set(mode='EDIT'); w.mesh.select_all(action='SELECT'); w.mesh.remove_doubles(threshold=2e-6); w.uv.smart_project(angle_limit=rad(60), island_margin=0, area_weight=.3, scale_to_bounds=False); w.uv.select_all(action='SELECT'); w.uv.average_islands_scale(); w.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=margen); bpy.ops.object.mode_set(mode='OBJECT')
    return o

def hornea(o, tam=1024, muestras=16, ao=.05, filo=.0016):
    """Dos imágenes en gris: cuánta luz llega a cada rincón, y cuánto se gasta cada canto."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'; sc.cycles.samples = muestras; sc.cycles.use_denoising = False; sc.render.bake.margin = 6; sc.render.bake.margin_type = 'EXTEND'; sal = []
    for tipo in ('ao', 'filo'):
        mt = bpy.data.materials.new(tipo); mt.use_nodes = True; N, L = mt.node_tree.nodes, mt.node_tree.links; N.clear(); im = bpy.data.images.new(tipo, tam, tam, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; t = N.new('ShaderNodeTexImage'); t.image = im; e = N.new('ShaderNodeEmission'); s = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], s.inputs[0])
        def oc(d, dentro=False): q = N.new('ShaderNodeAmbientOcclusion'); q.samples = 8; q.inside = dentro; q.inputs['Distance'].default_value = d; return q.outputs['AO']
        if tipo == 'ao': m = N.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; p = N.new('ShaderNodeMath'); p.operation = 'POWER'; L.new(oc(ao / 8), p.inputs[0]); p.inputs[1].default_value = .6; L.new(oc(ao), m.inputs[0]); L.new(p.outputs[0], m.inputs[1]); L.new(m.outputs[0], e.inputs[0])
        else: m = N.new('ShaderNodeMath'); m.operation = 'SUBTRACT'; m.inputs[0].default_value = 1; L.new(oc(filo, True), m.inputs[1]); L.new(m.outputs[0], e.inputs[0])
        o.data.materials.clear(); o.data.materials.append(mt); N.active = t; bpy.ops.object.bake(type='EMIT', use_clear=True); a = np.empty(tam * tam * 4, 'f'); im.pixels.foreach_get(a); sal.append(np.clip(a.reshape(tam, tam, 4)[::-1, :, 0], 0, 1))
    e = sal[1]; s = lambda a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((e - a) / (b - a), 0, 1)); sal[1] = s(.05, .42) * (1 - .75 * s(.62, .9)); return sal

def exporta(arma, disena, tam=1024, muestras=16, calidad=52, ao=.05, filo=.0016, liviana=2300):
    """La de primera persona con su textura, y al final del mismo archivo la liviana."""
    import cv2
    LOD.fino = True; limpia(); a = arma; vid = [p for p in a.piezas if p.mat == 'vidrio']; G = destapa(junta(a, [p for p in a.piezas if p.mat != 'vidrio']), a); hs = list(a.huesos); o = piel(G); me = o.data; n = len(me.polygons)
    # las piezas que se sacan se hornean aparte, para que no salgan negras
    v0 = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v0); v0 = v0.reshape(-1, 3); tri = np.empty(n * 3, 'i'); me.loops.foreach_get('vertex_index', tri); tri = tri.reshape(-1, 3)
    from scipy.spatial import cKDTree
    c0 = G['v'][G['f']].mean(1); d, ix = cKDTree(c0).query(v0[tri].mean(1)); assert d.max() < 1e-4, d.max(); G = {**G, 'v': v0, 'f': tri, **{k: G[k][ix] for k in ('mat', 'hueso', 'pieza')}}; N = normales(G)
    v1 = v0.copy(); su = [i for i, h in enumerate(hs) if a.huesos[h].get('suelto')]
    for j, i in enumerate(su): v1[np.unique(tri[G['hueso'] == i])] += V(2 + j, 0, 0)
    me.vertices.foreach_set('co', v1.ravel()); me.update(); A = hornea(o, tam, muestras, ao, filo); uv = np.empty(n * 6, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2); uv[..., 1] = 1 - uv[..., 1]
    im = (np.concatenate([A[0], A[1]], 1) * 255 + .5).astype('u1'); os.makedirs(SALIDA, exist_ok=True); cv2.imwrite(f'{SALIDA}/{a.id}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, calidad])
    partes = [_empaca(v0, tri, N, uv, G)]; info = dict(id=a.id, huesos=[dict(n=h, p=[round(x, 5) for x in a.huesos[h]['p']], padre=a.huesos[h]['padre']) for h in hs], puntos={k: [round(x, 5) for x in p] for k, p in a.puntos.items()}, **a.extra)
    LOD.fino = False; b = disena(); GL = destapa(junta(b, [p for p in b.piezas if p.mat != 'vidrio']), b); LOD.fino = True; GL = aligera(GL, liviana); NL = normales(GL, 35); partes.append(_empaca(GL['v'], GL['f'], NL, None, GL))
    if vid: Q = junta(a, vid); info['vidrio'] = len(partes); partes.append(_empaca(Q['v'], Q['f'], normales(Q), None, Q))      # lo transparente va aparte, sin hornear
    info['mallas'] = [p[0] for p in partes]; J = json.dumps(info, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
    crudo = struct.pack('<I', len(J)) + J + b''.join(p[1] for p in partes); z = gzip.compress(crudo, 9, mtime=0); open(f'{SALIDA}/{a.id}.bin', 'wb').write(z)
    print(f"{a.id}: {n} triángulos, liviana {len(GL['f'])}, {len(z) // 1024} KB + textura {os.path.getsize(f'{SALIDA}/{a.id}.webp') // 1024} KB, materiales {G['mats']}"); return G

def aligera(G, tope):
    """Quita triángulos hasta `tope` sin mezclar piezas."""
    if len(G['f']) <= tope: return G
    m = bpy.data.meshes.new('l'); m.from_pydata(G['v'].tolist(), [], G['f'].tolist()); o = bpy.data.objects.new('l', m); bpy.context.collection.objects.link(o)
    for k in ('mat', 'hueso', 'pieza'): m.attributes.new(k, 'INT', 'FACE').data.foreach_set('value', G[k].astype('i'))
    w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-6; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tope / len(G['f']); d.use_collapse_triangulate = True; me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    from scipy.spatial import cKDTree
    bpy.data.objects.remove(o); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); f = np.array([list(q.vertices) for q in me.polygons]); ix = cKDTree(G['v'][G['f']].mean(1)).query(v[f].mean(1))[1]; return {**G, 'v': v, 'f': f, **{k: G[k][ix] for k in ('mat', 'hueso', 'pieza')}}

def _empaca(v, f, N, uv, G):
    """Vértices únicos por posición, normal, uv, hueso y material, ordenados para que se compriman bien."""
    n = len(f) * 3; lo, hi = v[f].reshape(-1, 3).min(0), v[f].reshape(-1, 3).max(0); esc = np.maximum(hi - lo, 1e-9); P = np.round((v[f].reshape(-1, 3) - lo) / esc * 65535).astype('<u2'); No = np.round(N.reshape(-1, 3) * 127).astype('i1'); U = np.zeros((n, 2), '<u2') if uv is None else np.round(np.clip(uv.reshape(-1, 2), 0, 1) * 65535).astype('<u2'); B = np.repeat(G['hueso'], 3).astype('u1'); M = np.repeat(G['mat'], 3).astype('u1'); D = G.get('piel2'); B, B2, W = (B, B * 0, B * 0 + 255) if D is None else (x.astype('u1') for x in D)      # con piel2, dos huesos por esquina y lo que pesa el primero
    fila = np.c_[P.astype('i8'), No.astype('i8'), U.astype('i8'), B, M, B2, W]; _, prim, inv = np.unique(fila, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); visto = np.full(len(prim), -1); orden = []
    for i in inv:
        if visto[i] < 0: visto[i] = len(orden); orden.append(i)
    q = prim[np.array(orden)]; I = visto[inv].astype('<u4' if len(orden) > 65535 else '<u2'); 
    def planos(A): d = np.diff(np.c_[np.zeros((A.shape[1], 1), 'i8'), A.T.astype('i8')], axis=1).astype('<u2'); return (d & 255).astype('u1').tobytes() + (d >> 8).astype('u1').tobytes()      # diferencias, byte bajo y alto por separado
    alto = np.maximum.accumulate(np.r_[-1, I.astype('i8')])[:-1] + 1; d = (alto - I.astype('i8')).astype('<u4'); dn = np.diff(np.c_[np.zeros((3, 1), 'i8'), No[q].T.astype('i8')], axis=1).astype('u1')
    b = planos(P[q]) + dn.tobytes() + (planos(U[q]) if uv is not None else b'') + B[q].tobytes() + M[q].tobytes() + (b'' if D is None else B2[q].tobytes() + W[q].tobytes()) + b''.join(((d >> (8 * k)) & 255).astype('u1').tobytes() for k in range(3))
    return dict(nv=len(q), ni=len(I), i32=I.dtype.itemsize == 4, uv=uv is not None, lo=[float('%.6g' % x) for x in lo], esc=[float('%.6g' % x) for x in esc], mats=G['mats'], bytes=len(b), **({} if D is None else {'piel': True})), b


def corre(id, disena, **k):
    """Lo que hace cada receta al ejecutarla."""
    limpia(); LOD.fino = True; a = disena(); return a, exporta(a, disena, **k)
