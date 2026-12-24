"""Las manos de Centella en primera persona, para la espada (brazos.*). Las dos
son la misma mano anatómica (huesosmano.py) con guante, placas y manga; la
izquierda es su espejo. Cada una va en sus propias coordenadas, corrida ±0,6 m
para que no se toquen al hornear, y la empuñadura en las de la espada: quien las
junta es manos.js, con los gestos que viajan en brazos.json.

Huesos: anteD, manoD, anteI, manoI, 15 dedos izquierdos, 15 derechos,
espada, brazoD y brazoI (del codo al hombro), y bota, cana y muslo de cada pierna."""
from comun import *
from brazos import empunadura
import huesosmano as HM

LADO = .6
def suave(H):
    """La mano con guante: más densa y un milímetro más gruesa. Devuelve vértices, normales, caras y pesos."""
    me = bpy.data.meshes.new('h'); me.from_pydata(H['v'].tolist(), [], H['f'].tolist()); o = bpy.data.objects.new('h', me); bpy.context.collection.objects.link(o)
    for k in range(16): me.attributes.new(f'w{k}', 'FLOAT', 'POINT').data.foreach_set('value', H['W'][:, k].astype('f'))
    bpy.context.view_layer.objects.active = o; q = o.modifiers.new('s', 'SUBSURF'); q.levels = 1; q.boundary_smooth = 'PRESERVE_CORNERS'; bpy.ops.object.modifier_apply(modifier='s'); me = o.data
    n = len(me.vertices); L = lambda c, a, k: (lambda b: (c.foreach_get(a, b), b)[1])(np.empty(n * k, 'f')); v = L(me.vertices, 'co', 3).reshape(-1, 3).astype(float); no = L(me.vertices, 'normal', 3).reshape(-1, 3).astype(float); W = np.stack([L(me.attributes[f'w{k}'].data, 'value', 1) for k in range(16)], 1)
    f = [tuple(p.vertices) for p in me.polygons]; bpy.data.objects.remove(o); v += no * HM.GUANTE * .9; return dict(H, v=v, n=no, f=f, W=W / W.sum(1, keepdims=True))

class Mano:
    def __init__(s, m, H, lado, ante, mano, dedos):
        s.m, s.H, s.lado, s.ante, s.hm, s.d = m, H, lado, ante, mano, [mano] + dedos; s.M = lambda p: np.asarray(p, float) * V(lado, 1, 1) + V(lado * LADO, 0, 0)
    def pesos(s, W, v):
        """Los dos huesos que más pesan; hacia la muñeca, la mano se mezcla con el antebrazo."""
        o = np.argsort(-W, 1)[:, :2]; w = np.take_along_axis(W, o, 1); w = w[:, 0] / w.sum(1); ix = np.array(s.d); h1, h2 = ix[o[:, 0]], ix[o[:, 1]]; q = v[:, 1] < .012; t = np.clip((v[:, 1] + .020) / .032, 0, 1); t = t * t * (3 - 2 * t)
        h1[q], h2[q], w[q] = s.hm, s.ante, t[q]; return h1, h2, w
    def pone(s, v, f, W, clase, **k):
        f = [q[::s.lado] for q in f]; o = s.m.malla(s.M(v), f, s.hm, clase, liso=75, **k); from scipy.spatial import cKDTree
        me = o.data; c = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', c); ix = cKDTree(s.M(v)).query(c.reshape(-1, 3))[1]
        for a, x, t in zip(('hueso', 'hueso2', 'peso'), s.pesos(W, v), 'iif'): me.attributes[a].data.foreach_set('value', x[ix].astype(t))
        return o, ix
    def piel(s, cuanto=.34):
        """El guante: tela gris arriba y gamuza clara en la palma y las yemas; el límite es un número suave por vértice (`claro`)."""
        H = s.H; o, ix = s.pone(H['v'], H['f'], H['W'], 'punto', densidad=1.9); v, n, W = H['v'], H['n'], H['W']; up = W[:, :1] * V(0, 0, 1) + sum(W[:, k + 1:k + 2] * H['R'][k][:, 1] for k in range(15)); up /= np.linalg.norm(up, axis=1, keepdims=True)
        a = -(n * up).sum(1) * .9 + .22; ye = np.zeros(len(v))                   # mira hacia la palma
        for d in range(5): k = d * 3 + 2; e = (v - H['p'][k]) @ -H['R'][k][:, 2]; ye += W[:, k + 1] * np.clip((e - .006) / .012, 0, 1)
        c = np.clip(a + ye * .45, -.6, 1.4) * np.clip((v[:, 1] - .004) / .016, 0, 1)
        L = [[] for _ in v]
        for q in H['f']:
            for i in range(len(q)): L[q[i]].append(q[i - 1]); L[q[i - 1]].append(q[i])
        for _ in range(4): c = np.array([.5 * c[i] + .5 * c[L[i]].mean() for i in range(len(v))])
        o.data.attributes['claro'].data.foreach_set('value', c[ix].astype('f')); aligera(o, cuanto)
    def placa(s, base, u, w, largo, ancho, alto, clase, dentro=None, rigida=None, punta=1., cola=1., bisel=.0013):
        """Una placa pegada al guante: el trozo de su propia piel que cae dentro de un trapecio, levantado. `u` a lo largo, `w` hacia afuera."""
        H = s.H; u = unit(u); w = unit(w - u * u.dot(w)); x = np.cross(u, w); base = V(*base); bm = bmesh.new(); ly = [bm.verts.layers.float.new(f'l{k}') for k in range(19)]
        q = H['v'] - base; cer = (np.abs(q @ u) < largo + .012) & (np.abs(q @ x) < ancho + .012) & (np.abs(q @ w) < .02) & (H['n'] @ w > -.1)
        if dentro is not None: cer &= dentro(H['W'])
        vs = {}
        for i in np.where(cer)[0]:
            b = bm.verts.new(H['v'][i]); vs[i] = b
            for k in range(16): b[ly[k]] = H['W'][i, k]
            for k in range(3): b[ly[16 + k]] = H['n'][i, k]
        for f in H['f']:
            if all(i in vs for i in f): bm.faces.new([vs[i] for i in f])
        L = [(u, largo, None), (-u, largo, None)]; e = ancho * (cola - punta) / (2 * largo)
        for sg in (1, -1): n = unit(x * sg + u * e); L.append((n, ancho * (punta + cola) / 2 / math.sqrt(1 + e * e), None))
        for n, r, _ in L: bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), plane_co=base + n * r, plane_no=n, clear_outer=True)
        for n, r, _ in L: bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), plane_co=base + n * (r - bisel), plane_no=n)
        bm.verts.ensure_lookup_table(); bm.verts.index_update(); P = np.array([b.co for b in bm.verts], float).reshape(-1, 3); 
        if len(P) < 4: bm.free(); return
        N = np.array([[b[l] for l in ly[16:]] for b in bm.verts]); N /= np.linalg.norm(N, axis=1, keepdims=True); W = np.array([[b[l] for l in ly[:16]] for b in bm.verts])
        d = np.min([r - (P - base) @ n for n, r, _ in L], 0); h = alto * (.45 + .55 * np.clip(d / bisel, 0, 1)); f = [[b.index for b in q.verts] for q in bm.faces]; bo = [(e.verts[0].index, e.verts[1].index) for e in bm.edges if len(e.link_faces) == 1]; bm.free(); n = len(P)
        v = np.r_[P + N * h[:, None], P - N * .0012]; f += [(a, b, n + b, n + a) for a, b in bo]; W = np.r_[W, W]
        if rigida is not None: W[:] = 0; W[:, rigida] = 1
        s.pone(v, f, W, clase, densidad=1.9)
    def armadura(s):
        H = s.H; Z = V(0, 0, 1); palma = lambda W: W[:, 0] > .3
        s.placa((.004, .044, .012), (.02, 1, 0), Z, .021, .027, .0030, 'placa', rigida=0, punta=1.08, cola=.72)
        s.placa((.0035, .038, .0135), (.02, 1, 0), Z, .0105, .0018, .0040, 'ambar', rigida=0, bisel=.0005); s.placa((.0035, .0555, .0125), (.02, 1, 0), Z, .0022, .0105, .0040, 'ambar', rigida=0, bisel=.0005)
        for i in range(4):
            j = i * 3; p, R, q, r = H['p'][j], H['R'][j], H['p'][j + 1], H['p'][j + 2]; u = unit(q - p); up = R[:, 1]; g = (.0078, .0080, .0076, .0066)[i]; ded = lambda W, a=j: W[:, a + 1] + W[:, a + 2] + W[:, a + 3] > .35
            s.placa(p + up * .009 - u * .002, u, up, .0088, g, .0036, 'placa', punta=.80, cola=.92, dentro=lambda W, a=j: W[:, a + 1] + W[:, 0] > .9)       # nudillo
            s.placa(p * .42 + q * .58 + up * .008, u, up, .0105 if i < 3 else .0080, g * .86, .0022, 'placa', dentro=ded, punta=.86)
            u2 = unit(r - q); s.placa((q + r) / 2 + H['R'][j + 1][:, 1] * .007, u2, H['R'][j + 1][:, 1], .0070 if i < 3 else .0050, g * .78, .0018, 'placa', dentro=ded, punta=.86)
        p, q, r = H['p'][12:15]; ded = lambda W: W[:, 13] + W[:, 14] + W[:, 15] > .4
        s.placa((p + q) / 2 + H['R'][12][:, 1] * .011, q - p, H['R'][12][:, 1], .0105, .0085, .0024, 'placa', dentro=ded, punta=.9); s.placa(q * .45 + r * .55 + H['R'][13][:, 1] * .009, r - q, H['R'][13][:, 1], .0095, .0078, .0020, 'placa', dentro=ded, punta=.86)
    def tramo(s, sec, h, c, arriba=(0, 0, 1), **k): return s.m.tramo([(s.M(p), *r) for p, *r in sec], h, c, arriba=V(*arriba) * V(s.lado, 1, 1), **{'densidad': 1.5, **k})
    def manga(s):
        """Manga ceñida que se angosta hacia la muñeca, con pliegues, puño, coraza y correas."""
        n, k = 48, 44; v = []; f = []; r = np.random.RandomState(4 if s.lado > 0 else 9); AX, AZ = 1.10, .90; h = s.ante
        pli = [(r.uniform(-.29, -.06), r.uniform(0, 6.28), r.uniform(.006, .014), r.uniform(.0010, .0030), r.uniform(-.016, .016)) for _ in range(20)] + [(-.050 - .013 * i, r.uniform(0, 6.28), .0045, .0024, r.uniform(-.005, .005)) for i in range(4)]
        def radio(y): return np.interp(-y, [.02, .035, .05, .12, .22, .32, .46], [.0290, .0305, .0325, .0385, .0465, .0500, .0520])
        for i in range(k + 1):
            y = -.026 - .270 * i / k
            for j in range(n):
                a = 2 * math.pi * j / n; R = radio(y)
                for yc, fa, an, al, inc in pli: e = (y - yc - inc * math.sin(a - fa)) / an; R += al * math.exp(-e * e) * (.55 + .45 * math.cos(a - fa)) - al * .5 * math.exp(-(e - 1.5) ** 2)
                v.append(s.M((R * math.cos(a) * AX, y, R * math.sin(a) * AZ)))
        for i in range(k):
            for j in range(n): b = (j + 1) % n; f.append((i * n + j, i * n + b, (i + 1) * n + b, (i + 1) * n + j))
        e = len(v)                                 # el codo, redondeado
        for i in range(1, 7): q = i / 6 * math.pi / 2; v += [s.M((radio(-.296) * math.cos(q) * 1.02 * math.cos(2 * math.pi * j / n) * AX, -.296 - .040 * math.sin(q), radio(-.296) * math.cos(q) * 1.02 * math.sin(2 * math.pi * j / n) * AZ)) for j in range(n)]
        for i in range(6): f += [(e - n + i * n + j, e - n + i * n + (j + 1) % n, e + i * n + (j + 1) % n, e + i * n + j) for j in range(n)]
        o = len(v); v += [s.M((.022 * math.cos(2 * math.pi * j / n), -.034, .017 * math.sin(2 * math.pi * j / n))) for j in range(n)]; f += [(j, o + j, o + (j + 1) % n, (j + 1) % n) for j in range(n)]; s.m.malla(v, f, h, 'manga', densidad=1.2, liso=80)
        def anillo(y0, y1, g, c, hu=h, **q): a, b = radio(y0) + g, radio(y1) + g; s.tramo([((0, y0 + .0015, 0), a * AX - .003, a * AZ - .003, 2), ((0, y0, 0), a * AX, a * AZ, 2), ((0, y1, 0), b * AX, b * AZ, 2), ((0, y1 - .0015, 0), b * AX - .003, b * AZ - .003, 2)], hu, c, seg=36, tapas=False, **q)
        # el puño del guante entra en la manga; una correa con hebilla lo cierra
        s.tramo([((.0005, .006, -.001), .0268, .0196, 2.1), ((.0005, .004, -.001), .0288, .0212, 2.1), ((.0005, -.016, -.0005), .0295, .0222, 2.1), ((0, -.034, 0), .0285, .0220, 2.1)], h, 'punto', seg=36, tapas=False)
        s.tramo([((.0005, -.002, -.001), .0296, .0222, 2.2), ((.0005, -.003, -.001), .0312, .0238, 2.2), ((.0005, -.014, -.001), .0314, .0242, 2.2), ((.0005, -.015, -.001), .0298, .0226, 2.2)], h, 'goma', seg=36, tapas=False)
        s.tramo([((.006, -.0015, .0236), .0075, .0022, 5), ((.006, -.0155, .0240), .0075, .0022, 5)], h, 'acero', seg=12)
        anillo(-.034, -.040, .0022, 'ambar'); anillo(-.106, -.116, .0040, 'goma'); anillo(-.222, -.234, .0040, 'goma'); s.humero(r)
        def coraza(y0, y1, a0, a1, g0, g1, c, q=16):
            w = []; F = []; ys = np.linspace(y0, y1, 9)
            for cara in (0, 1):
                for y in ys:
                    e = (y - y0) / (y1 - y0); mete = .12 * abs(2 * e - 1) ** 6
                    for z in range(q + 1): a = a0 + mete + (a1 - a0 - 2 * mete) * z / q; bo = min(z, q - z) == 0 or y in (ys[0], ys[-1]); R = radio(y) + (g0 if cara else g1 - (.0014 if bo else 0)); w.append(s.M((R * math.cos(a) * AX, y, R * math.sin(a) * AZ)))
            t = len(w) // 2; ix = lambda i, z: i * (q + 1) + z
            for i in range(8):
                for z in range(q): F += [(ix(i, z), ix(i, z + 1), ix(i + 1, z + 1), ix(i + 1, z)), (t + ix(i, z), t + ix(i + 1, z), t + ix(i + 1, z + 1), t + ix(i, z + 1))]
                F += [(ix(i, 0), ix(i + 1, 0), t + ix(i + 1, 0), t + ix(i, 0)), (ix(i, q), t + ix(i, q), t + ix(i + 1, q), ix(i + 1, q))]
            for z in range(q): F += [(ix(0, z), t + ix(0, z), t + ix(0, z + 1), ix(0, z + 1)), (ix(8, z), ix(8, z + 1), t + ix(8, z + 1), t + ix(8, z))]
            s.m.malla(w, F, h, c, densidad=1.5, liso=30)
        coraza(-.066, -.215, .70, 3.55, .001, .0070, 'placa'); coraza(-.080, -.200, 1.25, 1.36, .006, .0088, 'ambar', 4)
        if s.lado > 0:                             # medidor del poder: cuatro celdas que se encienden
            a = 2.85; c, z = math.cos(a), math.sin(a); R = radio(-.140) + .0085; w = V(c * R * AX, -.140, z * R * AZ); sl = V(0, .046, 0) - unit(V(c, 0, z)) * .0032; nn = unit(V(c, .07, z))
            s.tramo([(w + sl * 1.02, .0135, .0042, 6), (w + sl * .93, .0158, .0056, 6), (w - sl * .93, .0158, .0056, 6), (w - sl * 1.02, .0135, .0042, 6)], h, 'metal', arriba=nn, seg=20)
            for i in range(4): q = w + nn * .0053 + sl * ((i - 1.5) * .435); s.tramo([(q - sl * .165, .0100, .0014, 8), (q + sl * .165, .0100, .0014, 8)], h, 'luz', arriba=nn, seg=12, brillo=3 + i)

    def humero(s, r):
        """Del codo al hombro: baja por −y desde el origen de su hueso y el motor lo estira hasta donde haga falta."""
        n, k = 40, 26; O = V(s.lado * 1.0, 0, 0); v = []; f = []; pli = [(-.012 - .016 * i + r.uniform(-.004, .004), r.uniform(0, 6.28), r.uniform(.005, .009), r.uniform(.0015, .0040), r.uniform(-.012, .012)) for i in range(12)]
        for i in range(k + 1):
            y = .010 - .33 * i / k
            for j in range(n):
                a = 2 * math.pi * j / n; R = np.interp(-y, [-.01, .02, .12, .32], [.0480, .0530, .0580, .0640])
                for yc, fa, an, al, inc in pli: e = (y - yc - inc * math.sin(a - fa)) / an; R += al * math.exp(-e * e) * (.55 + .45 * math.cos(a - fa))
                v.append(O + V(R * math.cos(a), y, R * math.sin(a)))
        for i in range(k):
            for j in range(n): b = (j + 1) % n; f.append((i * n + j, i * n + b, (i + 1) * n + b, (i + 1) * n + j))
        f.append(tuple(range(n))[::-1]); s.m.malla(v, f, s.hum, 'manga', densidad=.7, liso=80); s.m.tramo([(O + V(0, y, 0), R, R, 2) for y, R in ((-.075, .058), (-.077, .0625), (-.093, .0635), (-.095, .059))], s.hum, 'ambar', seg=32, tapas=False, densidad=.7)

def pierna(m, l, bota, cana, muslo, O):
    """Bota, canilla y muslo: se ven al deslizarse, en la patada y en el pisotón. Tobillo y rodilla en el origen de su hueso; la punta mira a −z."""
    r = np.random.RandomState(20 + l); O = V(*O); T = lambda s, h, c, **k: m.tramo([(O + V(*p) * V(l, 1, 1), *q) for p, *q in s], h, c, **{'arriba': (0, 1, 0), 'densidad': .75, **k})
    def tela(h, y0, y1, rad, n=36, k=30, cuantos=12, B=V(0, 0, 0)):
        v = []; f = []; pli = [(r.uniform(y0, y1), r.uniform(0, 6.28), r.uniform(.007, .015), r.uniform(.002, .0055), r.uniform(-.02, .02)) for _ in range(cuantos)]; S = 1 if y1 > y0 else -1
        for i in range(k + 1):
            y = y0 + (y1 - y0) * i / k
            for j in range(n):
                a = 2 * math.pi * j / n * S; R = np.interp(i / k, np.linspace(0, 1, len(rad)), rad)
                for yc, fa, an, al, inc in pli: e = (y - yc - inc * math.sin(a - fa)) / an; R += al * math.exp(-e * e) * (.55 + .45 * math.cos(a - fa))
                v.append(O + B + V(R * math.cos(a), y, R * math.sin(a) * 1.05))
        for i in range(k):
            for j in range(n): b = (j + 1) % n; f.append((i * n + j, i * n + b, (i + 1) * n + b, (i + 1) * n + j))
        f += [tuple(range(n))[::-1], tuple(k * n + j for j in range(n))]; m.malla(v, f, h, 'manga', densidad=.7, liso=80)
    # suela, cuerpo, puntera y caña de la bota
    T([((0, -.083, .080), .022, .010, 4), ((0, -.082, .074), .031, .014, 4), ((0, -.082, .020), .032, .014, 4), ((.002, -.083, -.040), .036, .012, 4), ((.004, -.083, -.100), .046, .012, 4), ((.004, -.080, -.150), .042, .012, 4), ((.002, -.075, -.182), .028, .010, 4)], bota, 'goma', seg=28)
    for i in range(9): T([((0, -.096, .070 - i * .030), .030 + .010 * (2 < i < 8), .004, 5), ((0, -.096, .056 - i * .030), .030 + .010 * (2 < i < 8), .004, 5)], bota, 'goma', seg=12)
    T([((0, -.040, .074), .020, .034, 2.4), ((0, -.032, .060), .031, .046, 2.4), ((0, -.024, .010), .036, .054, 2.4), ((.002, -.036, -.040), .037, .042, 2.4), ((.003, -.048, -.090), .043, .031, 2.5), ((.003, -.054, -.135), .041, .026, 2.5), ((.002, -.060, -.168), .031, .018, 2.4), ((.001, -.064, -.182), .016, .009, 2.2)], bota, 'cuero', seg=30)
    T([((.003, -.049, -.112), .0445, .0290, 2.6), ((.003, -.052, -.135), .0435, .0275, 2.6), ((.002, -.058, -.168), .0335, .0195, 2.5), ((.001, -.063, -.186), .0170, .0100, 2.3)], bota, 'placa', seg=30)
    T([((0, -.040, .008), .042, .044, 2.2), ((0, .020, .008), .043, .047, 2.2), ((0, .100, .004), .049, .053, 2.2), ((0, .165, .002), .054, .058, 2.2), ((0, .172, .002), .050, .054, 2.2)], bota, 'cuero', seg=32, arriba=(0, 0, 1))
    for y, z, w in ((-.010, -.030, .040), (.040, -.002, .0465), (.095, .002, .0515)): T([((0, y - .010, .004 + z * .3), w + .001, w + .004, 2.2), ((0, y - .009, .004 + z * .3), w + .004, w + .007, 2.2), ((0, y + .009, .004 + z * .3), w + .005, w + .008, 2.2), ((0, y + .010, .004 + z * .3), w + .002, w + .005, 2.2)], bota, 'goma', seg=30, arriba=(0, 0, 1), tapas=False); T([((.012, y - .009, -w - .003 + z * .3), .010, .003, 5), ((.012, y + .009, -w - .004 + z * .3), .010, .003, 5)], bota, 'acero', seg=10, arriba=(0, 0, 1))
    T([((0, -.0715, .078), .0325, .0025, 3), ((.002, -.0720, -.040), .0385, .0025, 3), ((.004, -.0720, -.100), .0475, .0025, 3), ((.004, -.0700, -.150), .0435, .0025, 3), ((.002, -.0660, -.183), .0270, .0025, 3)], bota, 'ambar', seg=20)
    # canilla con su placa, rodillera y muslo
    tela(cana, .12, .44, (.050, .058, .062, .060)); w = []; F = []; q = 12
    for cara in (0, 1):
        for i in range(9):
            y = .150 + .215 * i / 8; me = .16 * abs(i / 4 - 1) ** 5
            for z in range(q + 1): a = -math.pi / 2 - .95 + me + (1.9 - 2 * me) * z / q; R = np.interp(y, [.15, .28, .37], [.060, .067, .068]) + (0 if cara else .0085 - .002 * (min(z, q - z) == 0 or i in (0, 8))); w.append(O + V(R * math.cos(a), y, R * math.sin(a) * 1.08 - .004))
    t = len(w) // 2; ix = lambda i, z: i * (q + 1) + z
    for i in range(8):
        for z in range(q): F += [(ix(i, z), ix(i, z + 1), ix(i + 1, z + 1), ix(i + 1, z)), (t + ix(i, z), t + ix(i + 1, z), t + ix(i + 1, z + 1), t + ix(i, z + 1))]
        F += [(ix(i, 0), ix(i + 1, 0), t + ix(i + 1, 0), t + ix(i, 0)), (ix(i, q), t + ix(i, q), t + ix(i + 1, q), ix(i + 1, q))]
    for z in range(q): F += [(ix(0, z), t + ix(0, z), t + ix(0, z + 1), ix(0, z + 1)), (ix(8, z), ix(8, z + 1), t + ix(8, z + 1), t + ix(8, z))]
    m.malla(w, F, cana, 'placa', densidad=.9, liso=30); T([((0, .170, -.0715), .0035, .0022, 4), ((0, .345, -.0785), .0035, .0022, 4)], cana, 'ambar', seg=8, arriba=(0, 0, 1))
    T([((0, .385, -.052), .030, .012, 4), ((0, .395, -.062), .042, .016, 4), ((0, .430, -.066), .046, .018, 4), ((0, .465, -.060), .040, .015, 4), ((0, .475, -.050), .028, .010, 4)], cana, 'placa', seg=26, arriba=(0, 0, 1))
    B = V(l * .5, 0, 0); tela(muslo, -.030, .42, (.061, .068, .080, .090), B=B); O = O + B; T([((0, .150, .004), .078, .082, 2), ((0, .152, .004), .083, .087, 2), ((0, .176, .004), .085, .089, 2), ((0, .178, .004), .080, .084, 2)], muslo, 'goma', seg=32, arriba=(0, 0, 1), tapas=False); T([((.070, .125, .010), .012, .034, 5), ((.078, .130, .010), .016, .038, 5), ((.080, .205, .010), .016, .038, 5), ((.074, .210, .010), .012, .034, 5)], muslo, 'manga', seg=16, arriba=(0, 0, 1))

def par(m, H):
    """Los cuatro huesos de brazos y manos y los treinta de los dedos."""
    P = lambda l, p: np.asarray(p) * V(l, 1, 1) + V(l * LADO, 0, 0); hs = []
    for l, c in ((1, 'D'), (-1, 'I')): a = m.hueso('ante' + c, P(l, (0, 0, 0))); hs.append([a, m.hueso('mano' + c, P(l, (0, 0, 0)), a)])
    for l, c, h in ((-1, 'I', hs[1]), (1, 'D', hs[0])):
        d = []
        for i in range(15): d.append(m.hueso(f'{c}{i // 3}{i % 3}', P(l, H['p'][i]), h[1] if i % 3 == 0 else d[-1]))
        h.append(d)
    return hs
def datos(m, H, g):
    from mathutils import Matrix; q = [Matrix(R.tolist()).to_quaternion() for R in H['R']]
    m.huesos[1]['manos'] = dict(g, p=[[round(float(x), 5) for x in p] for p in H['p']], r=[[round(x, 5) for x in (a.x, a.y, a.z, a.w)] for a in q])
def huesospierna(m):
    PI = []
    for l, c in ((1, 'D'), (-1, 'I')): O = (l * 1.5, 0, 0); b = m.hueso('bota' + c, O); PI.append((l, b, m.hueso('cana' + c, O), m.hueso('muslo' + c, (l * 2.0, 0, 0)), O))
    return PI

if __name__ == '__main__':
    import sys
    m = Modelo('brazos'); H = suave(HM.lee()); g = json.load(open(f'{HM.AQUI}/mano/gestos.json')); hD, hI = par(m, H); esp = m.hueso('espada', (0, 0, 0)); hum = {l: m.hueso('brazo' + c, (l * 1.0, 0, 0)) for l, c in ((1, 'D'), (-1, 'I'))}; datos(m, H, g); PI = huesospierna(m)
    for l, h in ((1, hD), (-1, hI)): q = Mano(m, H, l, *h); q.hum = hum[l]; q.piel(); q.armadura(); q.manga()
    empunadura(m, esp); [pierna(m, *q) for q in PI]
    if 'forma' in sys.argv: m.cierra(64, 1, cerca=1, lejos=0, hornea=False)
    else: m.cierra(1536, 2 if 'rapido' in sys.argv else 16, cerca=.62, lejos=.24)
