"""Las manos de Yemas 2: guante de cuero con refuerzos, puño abotonado, manga de
lona y, en la izquierda, un reloj de cocina con forma de huevo. Es una sola mano
derecha; el juego dibuja la izquierda como su espejo.

La forma de la mano y sus articulaciones vienen de filo3d/combate/huesosmano.py
(malla «generic-hand» de WebXR Input Profiles, licencia MIT: modelos/LICENCIA.md).
Coordenadas de mano: +y hacia los dedos, +z el dorso, −x el pulgar, la muñeca en
el origen y el antebrazo hacia −y.

Huesos: mano, ante, d0…d14 (índice, medio, anular, meñique y pulgar), reloj y
aguja. La piel se dobla con dos huesos por vértice."""
from taller import *
from taller import _empaca
from mathutils.bvhtree import BVHTree
sys.path.insert(1, f'{AQUI}/../filo3d/combate')
import huesosmano as HM

une = lambda y: suaviza((y + .048) / .064)       # cuánto sigue a la mano (y no al antebrazo) lo que hay cerca de la muñeca
suaviza = lambda t: (lambda t: t * t * (3 - 2 * t))(np.clip(t, 0, 1))
def suave(H):
    """La mano con guante: más densa y un milímetro más gruesa."""
    me = bpy.data.meshes.new('h'); me.from_pydata(H['v'].tolist(), [], H['f'].tolist()); o = bpy.data.objects.new('h', me); bpy.context.collection.objects.link(o)
    for k in range(16): me.attributes.new(f'w{k}', 'FLOAT', 'POINT').data.foreach_set('value', H['W'][:, k].astype('f'))
    bpy.context.view_layer.objects.active = o; q = o.modifiers.new('s', 'SUBSURF'); q.levels = 1; bpy.ops.object.modifier_apply(modifier='s'); me = o.data; n = len(me.vertices)
    def L(c, a, k): b = np.empty(n * k, 'f'); c.foreach_get(a, b); return b.astype(float)
    v = L(me.vertices, 'co', 3).reshape(-1, 3); no = L(me.vertices, 'normal', 3).reshape(-1, 3); W = np.stack([L(me.attributes[f'w{k}'].data, 'value', 1) for k in range(16)], 1)
    F = [tuple(p.vertices) for p in me.polygons]; bpy.data.objects.remove(o); return dict(H, v=v + no * HM.GUANTE * .9, n=no, f=F, W=W / W.sum(1, keepdims=True))

class Piel(Pieza):
    """Una pieza que se dobla: W es lo que pesa cada uno de los 16 huesos (0 la palma)."""
    def __init__(s, v, f, W, mat): super().__init__(v, f, mat, 'mano'); s.W = W

def remiendo(H, base, u, w, largo, ancho, alto, mat, dentro=None, punta=1., cola=1., bisel=.0011, orilla=.45, fondo=.03):
    """Un refuerzo cosido: un trapecio de esquinas redondas proyectado sobre la piel (en −w) y levantado."""
    u = unit(u); w = unit(w - u * u.dot(w)); x = np.cross(u, w); base = V(*base); f = np.array(H['f']); W = H['W']; q = H['v'][f] - base
    ok = (np.abs(q @ u) < largo + .02).any(1) & (np.abs(q @ x) < ancho + .02).any(1) & (H['n'][f] @ w > -.2).all(1)
    if dentro is not None: ok &= dentro(W)[f].all(1)
    f = f[ok]; T = BVHTree.FromPolygons(H['v'].tolist(), f.tolist()); n = 28 if ancho > .015 else 20; c0 = [(-largo, -ancho * cola), (largo, -ancho * punta), (largo, ancho * punta), (-largo, ancho * cola)]; r = min(largo, ancho) * .42
    k = n // 4; bo = []                                # el contorno: cuatro esquinas redondas
    for i in range(4):
        p, a, b = np.array(c0[i]), np.array(c0[i - 1]), np.array(c0[(i + 1) % 4]); a, b = p + (a - p) / np.linalg.norm(a - p) * r, p + (b - p) / np.linalg.norm(b - p) * r
        for t in np.linspace(0, 1, k): bo.append(a * (1 - t) ** 2 + 2 * p * t * (1 - t) + b * t * t)
    bo = np.array(bo); ce = bo.mean(0); m = min(largo, ancho); an = [(1, -.0012), (1, alto * orilla), (1 - bisel / m, alto), (1 - bisel * 2.4 / m, alto * .60), (1 - bisel * 3.6 / m, alto * 1.02)] + ([(e, alto * 1.15) for e in (.74, .56, .38, .20)] if ancho > .015 else [(.38, alto * 1.16)])
    P, WW = [], []
    def cae(a, h):
        o = base + u * a[0] + x * a[1] + w * fondo; g = T.ray_cast(Vector(o), Vector(-w), fondo * 2)
        if g[0] is None: g = T.find_nearest(Vector(o - w * fondo))
        g0 = np.array(g[0]); z = f[g[2]]; d = 1 / (np.linalg.norm(H['v'][z] - g0, axis=1) + 1e-5); d /= d.sum(); P.append(g0 + unit(d @ H['n'][z]) * h); WW.append(d @ W[z])
    for e, h in an:
        for a in bo: cae(ce + (a - ce) * e, h)
    cae(ce, an[-1][1]); N = len(an); F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(N - 1) for j in range(n)] + [((N - 1) * n + j, (N - 1) * n + (j + 1) % n, N * n) for j in range(n)]; P = np.array(P); WW = np.array(WW)
    if np.dot(np.cross(P[F[-1][1]] - P[F[-1][0]], P[F[-1][2]] - P[F[-1][0]]), w) < 0: F = [t[::-1] for t in F]
    return Piel(P, F, WW / WW.sum(1, keepdims=True), mat)

AX, AZ = 1.10, .90
def radio(y): return np.interp(-y, [.02, .035, .05, .12, .22, .32, .46], [.0290, .0305, .0325, .0385, .0465, .0500, .0520])
def aros(perfil, n, mat, hueso, r=None, tapa=False):
    """Un tubo alrededor del antebrazo; `perfil` da (y, radio), `r(y, a)` lo que se suma."""
    v = [((R + (r(y, a) if r else 0)) * math.cos(a) * AX, y, (R + (r(y, a) if r else 0)) * math.sin(a) * AZ) for y, R in perfil for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]; k = len(perfil)
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)]
    if tapa: f.append(list(range((k - 1) * n, k * n)))
    p = Pieza(v, f, mat, hueso); y0, y1 = perfil[0][0], perfil[-1][0]
    if y1 > y0: p.f = [q[::-1] for q in p.f]
    return p

def disena():
    a = Arma('manos'); a.huesos = {}; H = suave(HM.lee()); HM_ = HM.lee(); a.hueso('mano', padre=None); a.hueso('ante', padre='mano')
    for i in range(15): a.hueso(f'd{i}', HM_['p'][i], 'mano' if i % 3 == 0 else f'd{i - 1}')
    for i in range(15): a.huesos[f'd{i}']['r'] = HM_['R'][i]
    a.hueso('reloj', (0, -.086, .0355), 'ante'); a.hueso('aguja', (0, -.086, .0465), 'reloj')
    # ---- el guante
    a.pon(Piel(H['v'], H['f'], H['W'], 'guante')); Z = V(0, 0, 1); dd = lambda j: lambda W: W[:, j + 1] + W[:, j + 2] + W[:, j + 3] > .35
    a.pon(remiendo(H, (.004, .046, .012), (.02, 1, 0), Z, .019, .026, .0021, 'cuero2', punta=1.1, cola=.72))
    for i in range(4):
        j = i * 3; p, R, q, r = H['p'][j], H['R'][j], H['p'][j + 1], H['p'][j + 2]; g = (.0082, .0084, .0080, .0070)[i]; up = R[:, 1]
        a.pon(remiendo(H, p + up * .009 - unit(q - p) * .001, q - p, up, .0095, g, .0026, 'cuero2', punta=.80, cola=.92, dentro=lambda W, a=j: W[:, a + 1] + W[:, 0] > .9, orilla=.25))
        a.pon(remiendo(H, p * .40 + q * .60 + up * .008, q - p, up, .0110 if i < 3 else .0085, g * .84, .0014, 'cuero2', dentro=dd(j), punta=.86))
        a.pon(remiendo(H, (q + r) / 2 + H['R'][j + 1][:, 1] * .007, r - q, H['R'][j + 1][:, 1], .0070 if i < 3 else .0052, g * .78, .0012, 'cuero2', dentro=dd(j), punta=.86))
        t = H['puntas'][i]; a.pon(remiendo(H, r * .45 + t * .55 - H['R'][j + 2][:, 1] * .006, t - r, -H['R'][j + 2][:, 1], .0105 if i < 3 else .0085, g * .86, .0012, 'gamuza', dentro=dd(j), punta=.8))
    p, q, r = H['p'][12:15]; a.pon(remiendo(H, (p + q) / 2 + H['R'][12][:, 1] * .011, q - p, H['R'][12][:, 1], .0105, .0088, .0015, 'cuero2', dentro=dd(12), punta=.9)); a.pon(remiendo(H, q * .45 + r * .55 + H['R'][13][:, 1] * .009, r - q, H['R'][13][:, 1], .0095, .0080, .0014, 'cuero2', dentro=dd(12), punta=.86))
    t = H['puntas'][4]; a.pon(remiendo(H, r * .5 + t * .5 - H['R'][14][:, 1] * .007, t - r, -H['R'][14][:, 1], .0110, .0088, .0012, 'gamuza', dentro=dd(12), punta=.8))
    a.pon(remiendo(H, (.008, .052, -.022), (.05, 1, 0), -Z, .026, .025, .0018, 'gamuza', punta=1.05, cola=.8))
    # ---- el puño del guante: se abre como campana sobre la manga, con ribete y correa
    onda = lambda y, t: .0007 * math.sin(5 * t + 1) * np.interp(-y, [.02, .06], [0, 1]) + .0004 * math.sin(9 * t + y * 90)
    pu = H['v'][(H['v'][:, 1] > -.03) & (H['v'][:, 1] < .012)]; ap, rp = np.arctan2(pu[:, 2] / AZ, pu[:, 0] / AX), np.hypot(pu[:, 2] / AZ, pu[:, 0] / AX)      # el puño no deja asomar la piel de la muñeca
    piel_ = lambda t: max([q for a_, q in zip(ap, rp) if math.cos(a_ - t) > .97], default=0)
    def holgado(y, t): return onda(y, t) + (max(0, piel_(t) + .0022 - np.interp(-y, [-.006, .004, .014, .026], [.0262, .0272, .0282, .0312])) * np.interp(-y, [.026, .040], [1, 0]) if y < .009 else max(0, piel_(t) - .0012 - .0215))
    a.pon(aros([(.010, .0215), (.006, .0262), (-.004, .0272), (-.014, .0282), (-.026, .0312), (-.040, .0350), (-.054, .0385), (-.0565, .0392), (-.0570, .0384), (-.054, .0368), (-.040, .0332)], 44, 'guante', 'ante', holgado))
    a.pon(aros([(-.0500, .0368), (-.0500, .0384), (-.0512, .0392), (-.0572, .0404), (-.0588, .0402), (-.0588, .0382)], 44, 'cuero2', 'ante', onda))
    a.pon(aros([(-.0085, .0270), (-.0085, .0290), (-.0098, .0300), (-.0192, .0318), (-.0205, .0314), (-.0205, .0285)], 40, 'cuero2', 'ante', holgado))
    a.torno([(-.001, 0), (-.001, .0062, .0004), (.0008, .0062, .0006), (.0014, .0036, .0004), (.0010, .0034, .0002), (.0010, 0)], 'laton', 'ante', (.004, -.0146, .0286), 'z', 20)
    for k in range(9): t = math.pi * (.08 + .84 * k / 8); a.bola(((.0398) * math.cos(t) * AX, -.0540, .0398 * math.sin(t) * AZ), .0010, 'laton', 'ante', 6).chica()
    # ---- la manga de lona, con sus pliegues
    r = np.random.RandomState(4); pli = [(r.uniform(-.29, -.13), r.uniform(0, 6.28), r.uniform(.006, .014), r.uniform(.0012, .0036), r.uniform(-.016, .016)) for _ in range(18)] + [(-.066 - .012 * i, r.uniform(0, 6.28), .0045, .0022, r.uniform(-.005, .005)) for i in range(5)]
    def pliegue(y, t):
        R = 0
        for yc, fa, an, al, inc in pli: e = (y - yc - inc * math.sin(t - fa)) / an; R += al * math.exp(-e * e) * (.55 + .45 * math.cos(t - fa)) - al * .5 * math.exp(-(e - 1.5) ** 2)
        return R
    ys = np.linspace(-.042, -.300, 46); pf = [(y, radio(y) - .001) for y in ys] + [(-.300 - .040 * math.sin(q), radio(-.3) * math.cos(q)) for q in np.linspace(.2, 1.45, 6)]
    a.pon(aros(pf, 48, 'tela', 'ante', lambda y, t: pliegue(y, t) if y > -.301 else 0, True))
    # ---- el reloj de huevo (solo se ve en la izquierda)
    y = -.086; a.pon(aros([(y + .0085, radio(y) + .0005), (y + .0085, radio(y) + .0034), (y + .0070, radio(y) + .0044), (y - .0070, radio(y) + .0052), (y - .0085, radio(y) + .0044), (y - .0085, radio(y) + .0005)], 44, 'cuero2', 'reloj'))
    c = (0, y, .0372); hv = lambda k: huevo(0, y - .001, .0150 * k, 1.22)
    a.solido(hv(1.0), .0345, .0432, 'laton', 'reloj', 'z', bisel=.0012, huecos=[huevo(0, y - .001, .0126, 1.22)]); a.solido(hv(.90), .0345, .0400, 'crema', 'reloj', 'z', bisel=.0002)
    for k in range(12): l = .0022 if k % 3 == 0 else .0012; a.caja((0, .0098 - l / 2, .0401), (.0007 if k % 3 else .0011, l, .0003), 'negro', 'reloj', bisel=.0001).gira('z', -30 * k).mueve(0, y, 0)
    a.caja((0, .0030, .0406), (.0013, .0070, .0004), 'negro', 'reloj', bisel=.0001).gira('z', -50).mueve(0, y, 0); a.caja((0, .0035, .0410), (.0006, .0110, .0003), 'rojo', 'aguja', bisel=.0001).mueve(0, y, 0); a.cil((0, y, .0412), .0012, .0010, 'laton', 'aguja', 'z')
    a.cil((.0168, y, .0385), .0022, .0036, 'laton', 'reloj', 'x'); return a

def guarda(tam=768, muestras=16, tope=(4600, 1900, 700)):
    import cv2
    from scipy.spatial import cKDTree
    limpia(); a = disena(); hs = list(a.huesos); W = []
    for p in a.piezas:                                # pesos por vértice: lo rígido va entero a su hueso
        w = np.zeros((len(p.v), len(hs)))
        if isinstance(p, Piel): w[:, 0] = p.W[:, 0]; w[:, 2:17] = p.W[:, 1:]; t = une(p.v[:, 1]); q = p.v[:, 1] < .016; w[q] = 0; w[q, 0] = t[q]; w[q, 1] = 1 - t[q]
        else: w[:, hs.index(p.hueso)] = 1
        if p.hueso == 'ante' and p.v[:, 1].max() > -.05: y = p.v[:, 1]; t = une(y if np.ptp(y) > .02 or len(y) > 400 else np.full(len(y), y.mean())); w[:, 0] = t; w[:, 1] = 1 - t
        W.append(w)
    W = np.concatenate(W); G = junta(a); v0 = G['v']; pz = a.piezas; gu = [k for k, p in enumerate(pz) if isinstance(p, Piel) and p.mat == 'guante']
    def baja(ks, n):                                  # aligera solo esas piezas
        nonlocal G; m = np.isin(G['pieza'], ks); S = {**G, 'f': G['f'][m], **{k: G[k][m] for k in ('mat', 'hueso', 'pieza')}}; S = aligera(S, n); o = len(G['v']); G = {**G, 'v': np.r_[G['v'], S['v']], 'f': np.r_[G['f'][~m], S['f'] + o], **{k: np.r_[G[k][~m], S[k]] for k in ('mat', 'hueso', 'pieza')}}
    baja(gu, tope[0]); baja([k for k, p in enumerate(pz) if p.mat == 'tela'], tope[1]); baja([k for k, p in enumerate(pz) if p.mat == 'laton'], tope[2]); G = destapa(G, a)
    o = piel(G); me = o.data; n = len(me.polygons); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); tri = np.empty(n * 3, 'i'); me.loops.foreach_get('vertex_index', tri); tri = tri.reshape(-1, 3)
    ix = cKDTree(G['v'][G['f']].mean(1)).query(v[tri].mean(1))[1]; G = {**G, 'v': v, 'f': tri, **{k: G[k][ix] for k in ('mat', 'hueso', 'pieza')}}; N = normales(G, 60)
    # cada esquina toma los pesos del punto más cercano de su misma pieza
    ini = np.cumsum([0] + [len(p.v) for p in pz]); es = np.repeat(G['pieza'], 3); pe = v[tri].reshape(-1, 3); We = np.zeros((len(es), len(hs)))
    for k in np.unique(es): m = es == k; d, i = cKDTree(v0[ini[k]:ini[k + 1]]).query(pe[m], k=3); w = 1 / (d + 1e-6); We[m] = (W[ini[k] + i] * w[..., None]).sum(1) / w.sum(1)[:, None]
    od = np.argsort(-We, 1)[:, :2]; w = np.take_along_axis(We, od, 1); G['piel2'] = (od[:, 0], od[:, 1], np.round(w[:, 0] / w.sum(1) * 255).astype(int))
    A = hornea(o, tam, muestras, .03, .0012); uv = np.empty(n * 6, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2); uv[..., 1] = 1 - uv[..., 1]
    cv2.imwrite(f'{SALIDA}/manos.webp', (np.concatenate(A, 1) * 255 + .5).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 52]); m, b = _empaca(v, tri, N, uv, G)
    info = dict(id='manos', huesos=[dict(n=h, p=[round(x, 5) for x in a.huesos[h]['p']], padre=a.huesos[h]['padre'], **({'r': [round(float(x), 5) for x in a.huesos[h]['r'].ravel()]} if 'r' in a.huesos[h] else {})) for h in hs], puntos={}, mallas=[m]); J = json.dumps(info, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); z = gzip.compress(struct.pack('<I', len(J)) + J + b, 9, mtime=0); open(f'{SALIDA}/manos.bin', 'wb').write(z)
    print(f"manos: {n} triángulos, {len(z) // 1024} KB + textura {os.path.getsize(f'{SALIDA}/manos.webp') // 1024} KB", {q: int((G['mat'] == i).sum()) for i, q in enumerate(G['mats'])})
    import shutil; shutil.copy(f'{AQUI}/../filo3d/combate/mano/LICENCIA.md', f'{SALIDA}/LICENCIA.md')
if __name__ == '__main__': guarda()
