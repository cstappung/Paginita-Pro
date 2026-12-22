"""Los brazos de Centella en primera persona: guantes, mangas, el medidor del
poder en el antebrazo derecho y la empuñadura de la espada (la hoja la dibuja
espada.js). La mano se esculpe como un campo de distancia y se pasa a malla.

Coordenadas de una mano derecha: +y hacia los dedos, +z el dorso, −x el pulgar,
la muñeca en el origen. En el modelo la mano derecha va en coordenadas de la
espada: la hoja sale hacia −z y el filo mira a −y."""
from comun import *
from skimage.measure import marching_cubes

NUD = [V(-.0275, .092, .002), V(-.0055, .097, .005), V(.0155, .091, .003), V(.0340, .081, -.002)]
FAL = [(.043, .027, .021), (.048, .031, .022), (.044, .029, .022), (.034, .022, .020)]
RAD = [(.0112, .0102, .0092), (.0115, .0105, .0094), (.0110, .0100, .0090), (.0100, .0090, .0082)]
MANGO = .0185                                    # radio de la empuñadura con su trenza
EJE = unit((-math.cos(.42), math.sin(.42), 0))    # hacia dónde sale la hoja, en coordenadas de la mano
CEN = V(.002, .073, -.0335)                       # por dónde pasa el eje de la empuñadura

def dir_dedo(a, abre=0): return V(math.sin(abre) * math.cos(a), math.cos(abre) * math.cos(a), -math.sin(a))
def d_eje(p): q = p - CEN; return np.linalg.norm(q - EJE * q.dot(EJE))
def d_seg(a, b): return min(d_eje(a + (b - a) * t) for t in np.linspace(0, 1, 9))

def dedos(cierra):
    """Las articulaciones de los cuatro dedos y el pulgar."""
    D = []
    for i in range(4):
        p = NUD[i]; a = 0.0 if cierra else .16 + .05 * i; J = [p]; ab = (i - 1.2) * (.02 if cierra else .075)
        for k in range(3):
            if cierra:                           # cada falange gira hasta apoyarse en la empuñadura
                b = a + (.15 if k == 0 else .3)
                while b < a + 2.0 and d_seg(p, p + dir_dedo(b, ab) * FAL[i][k]) > MANGO + RAD[i][k] - .0022: b += .02
                a = b
            elif k: a += .20
            p = p + dir_dedo(a, ab) * FAL[i][k]; J.append(p)
        D.append(J)
    if cierra: t = [V(-.021, .022, -.012), V(-.041, .052, -.026), V(-.034, .071, -.054), V(-.010, .083, -.063)]
    else: t = [V(-.021, .022, -.010), V(-.048, .052, -.022), V(-.062, .082, -.028), V(-.069, .107, -.031)]
    return D, t

def campo(D, t, paso=.0016):
    lo, hi = V(-.085, -.062, -.092), V(.062, .215, .040); g = [np.arange(lo[k], hi[k], paso) for k in range(3)]; P = np.stack(np.meshgrid(*g, indexing='ij'), -1).astype('f')
    def cono(a, b, r0, r1, chato=1):
        ba = b - a; q = P - a; h = np.clip((q @ ba) / ba.dot(ba), 0, 1); v = q - h[..., None] * ba; v[..., 2] *= chato; return np.linalg.norm(v, axis=-1) - (r0 + (r1 - r0) * h)
    def une(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
    d = cono(V(0, -.062, 0), V(0, .004, 0), .0275, .0265, 1.28)
    for i in range(4): d = une(d, cono(V((i - 1.5) * .0115, .0, .001), NUD[i] - V(0, .006, .002), .0165, .0135, 1.08), .016)
    d = une(d, cono(t[0], t[1], .0185, .0150), .020); d = une(d, cono(V(.020, .012, -.008), V(.029, .062, -.010), .0165, .0130), .018)
    for i in range(4):
        J = D[i]; R = RAD[i]; f = cono(J[0], J[1], R[0] + .0012, R[0]); f = une(f, cono(J[1], J[2], R[1] + .0006, R[1]), .004); f = une(f, cono(J[2], J[3], R[2] + .0004, R[2] * .92), .003); d = une(d, f, .009 if i in (0, 3) else .007)
        for q in (1, 2):                          # la costura y el pliegue de cada articulación
            e = np.linalg.norm(P - J[q], axis=-1); d = d + .0009 * np.exp(-((e - R[q] * .9) / .0016) ** 2)
    f = cono(t[1], t[2], .0132, .0118); f = une(f, cono(t[2], t[3], .0116, .0098), .003); d = une(d, f, .010)
    arr = .0011 * np.sin(P[..., 1] * 520 + 9 * P[..., 0] * 40) * np.exp(-((P[..., 1] + .012) / .016) ** 2); d = d + arr   # arrugas de la muñeca
    v, f, _, _ = marching_cubes(d, 0, spacing=(paso,) * 3); return v + lo, f

def mano(m, lado, a_mundo, h_ante, h_mano, h_dedos=None):
    """lado: 1 derecha (cerrada en la empuñadura), −1 izquierda (abierta)."""
    cierra = lado > 0; D, t = dedos(cierra); v, f = campo(D, t); M = lambda p: a_mundo(np.asarray(p, float) * V(lado, 1, 1)); inv = None
    # pesos en coordenadas de la mano, calculados antes de mover
    def pesos(p):
        n = len(p); h1 = np.full(n, h_mano); h2 = np.full(n, h_mano); w = np.ones(n); s = np.clip((p[:, 1] + .050) / .040, 0, 1); s = s * s * (3 - 2 * s); q = p[:, 1] < -.008; h2[q] = h_ante; w[q] = s[q]
        if h_dedos:
            for i, J in enumerate(D + [t]):
                b = h_dedos[i]
                for k in range(3):
                    x = p - J[k]; u = unit(J[k + 1] - J[k]); a = x @ u; r = np.linalg.norm(x - a[:, None] * u, axis=1); L = np.linalg.norm(J[k + 1] - J[k]); cerca = (r < .0165) & (a > -.006) & (a < L + .02) if k == 2 else (r < .0165) & (a > -.006) & (a < L + .001)
                    if i < 4: 
                        otros = np.min([np.linalg.norm(p - (Q[k] + np.clip((p - Q[k]) @ unit(Q[k + 1] - Q[k]), 0, L)[:, None] * unit(Q[k + 1] - Q[k])), axis=1) for j, Q in enumerate(D) if j != i], axis=0); cerca &= r <= otros + 1e-4
                    s = np.clip((a + .006) / .012, 0, 1); h1[cerca] = b[k]; h2[cerca] = b[k - 1] if k else h_mano; w[cerca] = s[cerca]
        return h1, h2, w
    h1, h2, w = pesos(v); vm = np.array([M(p) for p in v]); o = m.malla(vm, f if lado > 0 else f[:, ::-1], h_mano, 'cuero', densidad=2.0, liso=70)
    from mathutils.kdtree import KDTree                                    # la malla pudo fundir vértices: se buscan por posición
    kd = KDTree(len(vm)); [kd.insert(tuple(p), i) for i, p in enumerate(vm)]; kd.balance(); ix = np.array([kd.find(q.co)[1] for q in o.data.vertices])
    for k, x in (('hueso', h1), ('hueso2', h2)): o.data.attributes[k].data.foreach_set('value', x[ix].astype('i'))
    o.data.attributes['peso'].data.foreach_set('value', w[ix].astype('f')); q = o.modifiers.new('d', 'DECIMATE'); q.ratio = .24; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d')
    A = lambda s, h, c, **k: m.tramo([(M(p), *r) for p, *r in s], h, c, **{'arriba': M((0, 0, 1)) - M((0, 0, 0)), 'densidad': 1.6, **k})
    # placa del dorso y nudilleras
    A([((.004, .018, .0205), .017, .0035, 4), ((.004, .030, .0235), .026, .0045, 4), ((.003, .060, .0220), .030, .0045, 4), ((.002, .078, .0200), .026, .0035, 4)], h_mano, 'compuesto', seg=18)
    A([((.004, .034, .0284), .0035, .0014, 4), ((.003, .072, .0262), .0035, .0014, 4)], h_mano, 'ambar', seg=8); 
    for i in range(4):
        J = D[i]; u = unit(J[1] - J[0]); n = unit(np.cross(V(1, 0, 0), u)); b = h_dedos[i] if h_dedos else [h_mano] * 3
        up = M(n) - M((0, 0, 0)); c = J[0] + n * (RAD[i][0] + .0035); A([(c - u * .009, .0070, .0022, 3), (c + n * .0015, .0092, .0034, 3), (c + u * .010 - n * .0005, .0072, .0022, 3)], h_mano, 'compuesto', seg=12, arriba=up)
        c = (J[0] * .42 + J[1] * .58) + n * (RAD[i][0] + .0006); A([(c - u * .011, .0062, .0018, 4), (c + u * .012, .0060, .0018, 4)], b[0], 'compuesto', seg=10, arriba=up)
        u2 = unit(J[2] - J[1]); n2 = unit(np.cross(V(1, 0, 0), u2)); c = (J[1] + J[2]) / 2 + n2 * (RAD[i][1] + .0004); A([(c - u2 * .008, .0054, .0016, 4), (c + u2 * .008, .0052, .0016, 4)], b[1], 'compuesto', seg=10, arriba=M(n2) - M((0, 0, 0)))
    # correa de la muñeca
    A([((0, -.024, 0), .0325, .0268, 2.4), ((0, -.021, 0), .0345, .0288, 2.4), ((0, -.007, 0), .0345, .0288, 2.4), ((0, -.004, 0), .0325, .0268, 2.4)], h_mano, 'goma', seg=32, tapas=False); A([((0, -.020, .0290), .010, .003, 5), ((0, -.008, .0290), .010, .003, 5)], h_mano, 'acero', seg=12)
    manga(m, M, lado, h_ante); return D, t

def manga(m, M, lado, h):
    """Impermeable de reparto: pliegues, cinta reflectante, coraza y correas."""
    n, k = 56, 66; v = []; f = []; r = np.random.RandomState(4 if lado > 0 else 9); pli = [(r.uniform(-.40, -.045), r.uniform(0, 6.28), r.uniform(.006, .016), r.uniform(.0018, .0048), r.uniform(-.022, .022)) for _ in range(24)] + [(-.052 - .017 * i, r.uniform(0, 6.28), .006, .0036, r.uniform(-.006, .006)) for i in range(4)]
    def radio(y): s = -y; return np.interp(s, [.03, .036, .05, .12, .24, .34, .46], [.0345, .0405, .0425, .0475, .056, .061, .064])
    for i in range(k + 1):
        y = -.030 - .43 * i / k
        for j in range(n):
            a = 2 * math.pi * j / n; R = radio(y)
            for yc, fa, an, al, inc in pli:
                e = (y - yc - inc * math.sin(a - fa)) / an; R += al * math.exp(-e * e) * (.55 + .45 * math.cos(a - fa)) - al * .5 * math.exp(-(e - 1.5) ** 2)
            v.append(M((R * math.cos(a) * 1.04, y, R * math.sin(a) * .93)))
    for i in range(k):
        for j in range(n): b = (j + 1) % n; f.append((i * n + j, i * n + b, (i + 1) * n + b, (i + 1) * n + j))
    # puño doblado hacia adentro, para que no se vea hueco
    o = len(v); v += [M((.030 * math.cos(2 * math.pi * j / n), -.045, .026 * math.sin(2 * math.pi * j / n))) for j in range(n)]; f += [(j, o + j, o + (j + 1) % n, (j + 1) % n) for j in range(n)]
    m.malla(v, f, h, 'tela', densidad=1.3, liso=80)
    A = lambda s, c, **q: m.tramo([(M(p), *w) for p, *w in s], h, c, **{'arriba': M((0, 0, 1)) - M((0, 0, 0)), 'densidad': 1.4, **q})
    def banda(y0, y1, g, c): a, b = radio(y0) + g, radio(y1) + g; A([((0, y0 + .002, 0), a * 1.04 - .003, a * .93 - .003, 2), ((0, y0, 0), a * 1.04, a * .93, 2), ((0, y1, 0), b * 1.04, b * .93, 2), ((0, y1 - .002, 0), b * 1.04 - .003, b * .93 - .003, 2)], c, seg=40, tapas=False)
    banda(-.078, -.092, .0042, 'ambar'); banda(-.250, -.272, .0050, 'ambar'); banda(-.120, -.134, .0050, 'goma'); banda(-.205, -.219, .0055, 'goma')
    # coraza del antebrazo: placa curva con espesor, sobre el dorso y el canto del pulgar
    def placa(y0, y1, a0, a1, g0, g1, c, q=16):
        w = []; F = []; ys = np.linspace(y0, y1, 9)
        for y in ys:
            e = (y - y0) / (y1 - y0); mete = .10 * (abs(2 * e - 1) ** 6)
            for z in range(q + 1):
                a = a0 + mete + (a1 - a0 - 2 * mete) * z / q; bo = min(z, q - z) == 0 or y in (ys[0], ys[-1]); R = radio(y) + (g1 - (.0016 if bo else 0)); w.append(M((R * math.cos(a) * 1.04, y, R * math.sin(a) * .93)))
        s = len(w)
        for y in ys:
            e = (y - y0) / (y1 - y0); mete = .10 * (abs(2 * e - 1) ** 6)
            for z in range(q + 1): a = a0 + mete + (a1 - a0 - 2 * mete) * z / q; R = radio(y) + g0; w.append(M((R * math.cos(a) * 1.04, y, R * math.sin(a) * .93)))
        ix = lambda i, z: i * (q + 1) + z
        for i in range(8):
            for z in range(q): F += [(ix(i, z), ix(i, z + 1), ix(i + 1, z + 1), ix(i + 1, z)), (s + ix(i, z), s + ix(i + 1, z), s + ix(i + 1, z + 1), s + ix(i, z + 1))]
            F += [(ix(i, 0), ix(i + 1, 0), s + ix(i + 1, 0), s + ix(i, 0)), (ix(i, q), s + ix(i, q), s + ix(i + 1, q), ix(i + 1, q))]
        for z in range(q): F += [(ix(0, z), s + ix(0, z), s + ix(0, z + 1), ix(0, z + 1)), (ix(8, z), ix(8, z + 1), s + ix(8, z + 1), s + ix(8, z))]
        m.malla(w, F, h, c, densidad=1.6, liso=30)
    placa(-.098, -.238, .35, 2.95, .002, .0095, 'compuesto'); placa(-.243, -.395, .55, 2.75, .002, .0100, 'compuesto'); placa(-.112, -.226, 1.12, 1.30, .008, .0128, 'ambar', 4)
    if lado > 0:                                   # medidor del poder: cuatro celdas que se encienden
        a = 2.42; c, s = math.cos(a), math.sin(a)
        for y in [-.168]:
            R = radio(y) + .0125; w = V(c * R * 1.04, y, s * R * .93); u = V(-s, 0, c); nn = V(c, 0, s)
            A([(w + V(0, .046, 0), .015, .0050, 6), (w + V(0, .042, 0), .018, .0068, 6), (w - V(0, .042, 0), .018, .0068, 6), (w - V(0, .046, 0), .015, .0050, 6)], 'metal', arriba=M(nn) - M((0, 0, 0)), seg=20)
            for i in range(4): q = w + nn * .0064 + V(0, -.0305 + i * .0203, 0); A([(q - V(0, .0078, 0), .0112, .0016, 8), (q + V(0, .0078, 0), .0112, .0016, 8)], 'luz', arriba=M(nn) - M((0, 0, 0)), seg=12, brillo=3 + i)

def empunadura(m, h):
    ov = lambda z, k=1.: (.0148 * k, .0182 * k, 2)
    m.tramo([((0, 0, z), *ov(z, 1 - .05 * math.sin((z + .05) / .26 * math.pi))) for z in np.linspace(-.050, .205, 12)], h, 'raya', seg=28, arriba=(0, 1, 0), densidad=2)
    for sg in (1, -1):                             # la trenza: dos cintas que se cruzan
        for fase in (0, math.pi):
            v = []; f = []; N = 150; vu = 4.6
            for i in range(N + 1):
                e = i / N; a = sg * e * vu * 2 * math.pi + fase; z = -.046 + .246 * e; k = 1 - .05 * math.sin(e * math.pi); q = .0004 * math.cos(a * 2 + (0 if sg > 0 else math.pi))
                rad = unit((math.cos(a) / .0148, math.sin(a) / .0182, 0)); p = V(math.cos(a) * .0148 * k, math.sin(a) * .0182 * k, z); t = unit((-math.sin(a) * .0148 * sg, math.cos(a) * .0182 * sg, .246 / (vu * 2 * math.pi))); b = np.cross(t, rad)
                for x, y in ((-.0040, 0), (-.0034, .0017), (0, .0023), (.0034, .0017), (.0040, 0)): v.append(p + b * x + rad * (y + q))
            for i in range(N):
                for j in range(4): f.append((i * 5 + j, i * 5 + j + 1, i * 5 + 6 + j, i * 5 + 5 + j))
            m.malla(v, f, h, 'hilo', densidad=2, liso=60)
    m.tramo([((0, 0, .200), .0165, .0200, 2.3), ((0, 0, .203), .0175, .0212, 2.3), ((0, 0, .216), .0172, .0208, 2.3), ((0, 0, .2215), .0145, .0178, 2.3), ((0, 0, .223), .008, .010, 2.3)], h, 'laton', seg=28, arriba=(0, 1, 0), densidad=1.6)
    m.tramo([((0, 0, -.0585), .0168, .0205, 2.2), ((0, 0, -.044), .0165, .0202, 2.2), ((0, 0, -.042), .0155, .0190, 2.2)], h, 'laton', seg=28, arriba=(0, 1, 0), densidad=1.6)
    # guarda: un disco calado con la chispa de Centella
    n = 96; an = [(.0405 - .0045 * max(0, math.cos(4 * (2 * math.pi * i / n))) ** 6) for i in range(n)]; v = []; f = []
    for r, z in ((.0, -.0665), (.80, -.0665), (.86, -.0682), (.97, -.0682), (1., -.0665), (1., -.0615), (.97, -.0598), (.86, -.0598), (.80, -.0612), (.0, -.0612)): v += [(an[i] * r * math.cos(2 * math.pi * i / n), an[i] * r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
    for k in range(9): f += [(k * n + i, k * n + (i + 1) % n, k * n + n + (i + 1) % n, k * n + n + i) for i in range(n)]
    m.malla(v, f, h, 'laton', densidad=2)
    for k in range(4):
        a = (k + .5) * math.pi / 2; c, s = math.cos(a), math.sin(a)
        for r, w in ((.0275, .0052), (.0215, .0030)): m.caja(w, w * 2, .0082, (c * r, s * r, -.0640), h, 'goma', rot=(0, 0, a - math.pi / 2 + (.5 if r > .025 else -.5)), bisel=.0008, densidad=2)
    m.caja(.0125, .036, .030, (0, .001, -.0815), h, 'laton', bisel=.002, afina=(.7, 1), densidad=2)

if __name__ == '__main__':
    import sys
    m = Modelo('brazos'); zs = -EJE; xs = V(0, 0, 1); ys = np.cross(zs, xs); O = CEN + zs * .012
    A = lambda p: V((p - O).dot(xs), (p - O).dot(ys), (p - O).dot(zs)); mu = A(V(0, 0, 0)); LX = V(-.6, 0, 0); B = lambda p: p + LX
    aD = m.hueso('anteD', mu); mD = m.hueso('manoD', mu, aD); aI = m.hueso('anteI', LX); mI = m.hueso('manoI', LX, aI); D, t = dedos(False); hd = []
    for i, J in enumerate(D + [t]): b = []; pa = mI; [b.append(pa := m.hueso(f'd{i}{k}', J[k] * V(-1, 1, 1) + LX, pa)) for k in range(3)]; hd.append(b)
    mano(m, 1, A, aD, mD); mano(m, -1, B, aI, mI, hd); empunadura(m, mD)
    e = A(V(0, -1, 0)) - mu; m.huesos[aD]['dir'] = [round(float(x), 5) for x in e]; q = A(V(0, 0, 1)) - mu; m.huesos[aD]['dorso'] = [round(float(x), 5) for x in q]
    if 'forma' in sys.argv: m.cierra(64, 1, cerca=1, lejos=0)
    else: m.cierra(1536, 2 if 'rapido' in sys.argv else 16, cerca=.55, lejos=.2)
