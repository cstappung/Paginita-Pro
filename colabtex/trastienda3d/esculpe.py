"""Formas orgánicas de Trastienda por campos de distancia: el Inquilino y la
   mano con la linterna.  python esculpe.py [inquilino|mano|traje|farolero|banista|botones|animador]
   Salen a juegos/trastienda/mod/<x>.bin + .json: posición, normal, color
   (r = oclusión, g = cuánto papel queda pegado, b = tono) y huesos con peso."""
import json, os, sys
import numpy as np
from skimage import measure
from scipy import ndimage as nd
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQUI, '../../juegos/trastienda/mod/')
v3 = lambda *a: np.array(a, float)


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)


def capsula(P, a, b, ra, rb):
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(P - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)


def elipse(P, c, r, R=None):
    q = P - c
    if R is not None: q = q @ R
    k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1) + 1e-9
    return k0 * (k0 - 1) / k1


def ruido3(P, esc, sem):
    r = np.random.default_rng(sem); g = r.normal(size=(32, 32, 32)); q = (P * esc) % 32
    return nd.map_coordinates(g, np.moveaxis(q, -1, 0), order=1, mode='grid-wrap')


def malla(f, lo, hi, paso):
    """Marcha de cubos por tajadas; la función recibe puntos (…,3)."""
    n = np.ceil((hi - lo) / paso).astype(int) + 1; ej = [lo[i] + np.arange(n[i]) * paso for i in range(3)]
    D = np.empty(n, np.float32)
    for i0 in range(0, n[0], 12):
        X = np.stack(np.meshgrid(ej[0][i0:i0 + 12], ej[1], ej[2], indexing='ij'), -1); D[i0:i0 + 12] = f(X)
    v, t, _, _ = measure.marching_cubes(D, 0, spacing=(paso,) * 3); v = v + lo
    e = paso * .7; g = np.stack([f(v + np.eye(3)[i] * e) - f(v - np.eye(3)[i] * e) for i in range(3)], -1)
    g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    if np.mean(np.sum(np.cross(b - a, c - a) * g[t[:, 0]], 1)) < 0: t = t[:, ::-1]
    return v, g, t


def oclusion(f, v, n):
    o = np.zeros(len(v))
    for d, w in ((.012, 1.3), (.03, 1), (.07, .8), (.14, .5)): o += w * np.clip(d - f(v + n * d), 0, None) / d
    return np.clip(1 - o * .42, 0.08, 1)


def reduce(v, n, col, t, caras):
    """Menos triángulos, con Blender; los datos por punto se toman del más cercano."""
    import bpy
    from scipy.spatial import cKDTree
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], t.tolist()); ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, caras / len(t))
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles()
    nv = np.array([p.co[:] for p in ev.vertices]); nt = np.array([q.vertices[:] for q in ev.loop_triangles])
    i = cKDTree(v).query(nv)[1]; return nv, n[i], col[i], nt


def huesos(v, H, dureza):
    """Peso por cercanía a cada hueso (cápsulas); máximo cuatro."""
    d = np.stack([np.clip(capsula(v, a, b, ra, rb), 0, None) + .006 for _, _, a, b, ra, rb in H], 1)
    w = 1 / d**dureza; o = np.argsort(-w, 1)[:, :4]; q = np.take_along_axis(w, o, 1); q[q < q[:, :1] * .04] = 0; q /= q.sum(1, keepdims=True); return o, q


def guarda(nom, v, n, col, t, idx=None, w=None, extra=None):
    V = len(v); b = v.astype('<f4').tobytes() + (np.clip(n, -1, 1) * 127).round().astype('i1').tobytes() + (np.clip(col, 0, 1) * 255).round().astype('u1').tobytes()
    if idx is not None: b += idx.astype('u1').tobytes() + (w * 255).round().astype('u1').tobytes()
    while len(b) % 4: b += b'\0'
    b += t.astype('<u4').tobytes(); open(SAL + nom + '.bin', 'wb').write(b)
    json.dump({'v': V, 't': len(t), 'piel': idx is not None, **(extra or {})}, open(SAL + nom + '.json', 'w'))
    print(nom, V, 'puntos', len(t), 'caras', len(b) // 1024, 'KB')


# ---------------------------------------------------------------- el Inquilino
def inquilino():
    L = lambda p, s: v3(p[0] * s, p[1], p[2])
    hombro, codo, muneca, palma = v3(.235, 1.97, .02), v3(.35, 1.40, .05), v3(.415, .83, -.03), v3(.435, .72, -.05)
    cadera, rodilla, tobillo, punta = v3(.105, 1.27, .0), v3(.125, .70, -.035), v3(.12, .085, .03), v3(.14, .032, -.205)
    pel, lum, pecho, cue, nuca, cab = v3(0, 1.30, .01), v3(0, 1.50, .02), v3(0, 1.80, .03), v3(0, 2.05, .03), v3(0, 2.20, -.015), v3(0, 2.365, -.05)
    dedos = []
    for k in range(5):
        if k < 4:
            b = palma + v3(-.012 + .004 * k, -.055, -.048 + .031 * k); la = [.135, .155, .148, .12][k]
            m = b + v3(.006, -la, -.012 + .006 * k); p = m + v3(-.012, -la * 1.02, -.006 + .004 * k)
        else: b = palma + v3(-.018, .0, -.04); m = b + v3(-.03, -.075, -.045); p = m + v3(-.012, -.085, -.012)
        dedos.append((b, m, p))
    costillas = [(1.93 - i * .052, .118 + .034 * np.sin((i + 1) / 8 * np.pi), .098 + .02 * np.sin((i + 1) / 8 * np.pi)) for i in range(8)]

    # Dentro de la boca: dientes de persona y tiras de pulpa que se estiran
    boca = cab + v3(0, -.112, -.085); rd = np.random.default_rng(12); piezas, tiras = [], []
    for arr in (1, -1):
        for k in range(8):
            a = (k - 3.5) / 3.5 * 1.12; x = .0235 * np.sin(a); z = -.004 - .020 * np.cos(a); y = arr * (.056 - .010 * abs(np.sin(a))**2)
            piezas.append((boca + v3(x, y - arr * .004, z + .010), v3(.0040, .0092 + rd.uniform(-.0015, .002), .0030) * (1 - .12 * abs(k - 3.5) / 3.5), rd.uniform(-.25, .25)))
    for k in range(7):
        y0, y1 = sorted(rd.uniform(-.052, .05, 2)); s0 = 1 if k % 2 else -1; tiras.append((boca + v3(s0 * .027, y1, rd.uniform(-.022, .004)), boca + v3(-s0 * rd.uniform(.012, .027), y0 - .012, rd.uniform(-.022, .004)), rd.uniform(.0011, .0024)))
    for x in (-.013, .004, .015): tiras.append((boca + v3(x, .060, -.012), boca + v3(x * .6, -.062, -.014), .0013))

    def dientes(P):
        d = np.full(P.shape[:-1], 9.)
        for c, r3, g in piezas: q = P - c; q = np.stack([q[..., 0] * np.cos(g) + q[..., 1] * np.sin(g), q[..., 1] * np.cos(g) - q[..., 0] * np.sin(g), q[..., 2]], -1); d = np.minimum(d, elipse(q, v3(0, 0, 0), r3))
        return d

    def dentro(P):
        d = dientes(P)
        for a, b, g in tiras: m = (a + b) / 2 + v3(0, -.010, 0); d = np.minimum(d, smin(capsula(P, a, m, g * 1.9, g), capsula(P, m, b, g, g * 1.9), .004))
        return d

    def cuerpo(P, fina=False):
        Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); ex = Q[..., 0]
        d = elipse(P, pel, v3(.125, .105, .085))
        d = smin(d, capsula(P, v3(0, 1.34, .02), v3(0, 1.62, .035), .072, .078), .06)
        d = smin(d, elipse(P, pecho, v3(.158, .235, .108)), .05)
        d = smin(d, capsula(Q, v3(.03, 2.0, .03), hombro, .05, .046), .05)
        d = smin(d, capsula(P, cue + v3(0, -.03, 0), nuca, .046, .04), .045)
        for x in (.022,): d = smin(d, capsula(Q, v3(.036, 2.02, -.022), v3(.030, 2.21, -.018), .012, .011), .02)   # tendones
        # cabeza: una cara de persona que el papel tapó; la boca cuelga demasiado abajo
        d = smin(d, elipse(P, cab + v3(0, .02, .012), v3(.080, .108, .100)), .035)
        d = smin(d, elipse(P, cab + v3(0, -.09, -.03), v3(.050, .105, .058)), .035)
        d = smin(d, elipse(Q, cab + v3(.049, -.028, -.060), v3(.017, .013, .022)), .018)     # pómulos
        d = smin(d, capsula(Q, cab + v3(.010, .038, -.094), cab + v3(.052, .036, -.068), .010, .009), .016)   # cejas
        d = smin(d, capsula(P, cab + v3(0, .030, -.088), cab + v3(0, -.026, -.100), .012, .013), .020)        # lo que queda de nariz
        d = -smin(-d, elipse(Q, cab + v3(.0355, .008, -.096), v3(.0195, .022, .036)), .007)   # cuencas hundidas
        d = -smin(-d, elipse(Q, cab + v3(.052, -.085, -.050), v3(.012, .050, .020)), .020)   # mejillas chupadas
        d = -smin(-d, elipse(P, boca, v3(.030, .070, .062)), .006)
        if fina: d = np.minimum(d, dentro(P))
        # brazos y manos
        d = smin(d, capsula(Q, hombro, codo, .045, .031), .035)
        d = smin(d, elipse(Q, hombro + (codo - hombro) * .33, v3(.043, .12, .045)), .03)
        d = smin(d, capsula(Q, codo, muneca, .034, .021), .018)
        d = smin(d, elipse(Q, codo + (muneca - codo) * .25, v3(.038, .12, .036)), .03)
        d = smin(d, elipse(Q, palma + v3(0, -.01, 0), v3(.020, .068, .05)), .025)
        for b, m, p in dedos:
            d = smin(d, capsula(Q, b, m, .0145, .0115), .010); d = smin(d, elipse(Q, m, v3(.0145, .016, .0145)), .006); d = smin(d, capsula(Q, m, p, .0115, .0062), .006)
        # piernas
        d = smin(d, capsula(Q, cadera, rodilla, .07, .042), .045)
        d = smin(d, elipse(Q, rodilla + v3(0, .01, -.008), v3(.045, .055, .046)), .025)
        d = smin(d, capsula(Q, rodilla, tobillo, .040, .024), .02)
        d = smin(d, elipse(Q, rodilla + v3(0, -.17, .03), v3(.037, .14, .038)), .035)
        d = smin(d, capsula(Q, tobillo + v3(0, -.03, .03), punta, .036, .027), .03)
        # huesos a la vista: costillas, columna, clavículas, cresta de la cadera
        for y, rx, rz in costillas:
            r = np.sqrt((P[..., 0] / rx)**2 + ((P[..., 2] - .03) / rz)**2); yy = y - .05 * np.clip(-(P[..., 2] - .03) / rz, -1, 1)
            s = np.hypot((r - 1.02) * rx, P[..., 1] - yy) - .0075; s = np.where(np.abs(P[..., 0]) < .022, s + .02, s); d = smin(d, s, .026)
        for i in range(17):
            y = 1.36 + i * .05; z = .102 + .022 * np.sin((y - 1.36) / .8 * np.pi) - (.055 if y > 2.05 else 0) * (y - 2.05) / .1 - .02 * (y < 1.6)
            d = smin(d, elipse(P, v3(0, y, z), v3(.014, .017, .017)), .016)
        d = smin(d, capsula(Q, v3(.02, 2.0, -.065), v3(.2, 2.015, -.02), .011, .012), .016)
        d = smin(d, capsula(Q, v3(.06, 1.36, -.065), v3(.125, 1.40, .0), .013, .015), .02)
        # pliegues de papel mojado
        d = d + .0022 * ruido3(P, 34, 1) + .003 * ruido3(P, 11, 2) + .0016 * np.sin(P[..., 1] * 150 + 5 * ruido3(P, 7, 3))
        return d

    # Jirones de papel que cuelgan de los brazos, la espalda y la cadera
    r = np.random.default_rng(5); jir = []
    for s in (-1, 1):
        for k in range(7):
            u = r.uniform(.05, .95); a, b = (hombro, codo) if k < 4 else (codo, muneca); p = L(a + (b - a) * u, s); jir.append((p + v3(0, .01, .03), r.uniform(.12, .34), r.uniform(.018, .045), r.uniform(0, 3.1)))
    for k in range(12): jir.append((v3(r.uniform(-.15, .15), r.uniform(1.5, 2.0), r.uniform(.09, .125)), r.uniform(.35, .85), r.uniform(.04, .085), r.uniform(-.35, .35)))
    for k in range(5): jir.append((v3(r.uniform(-.15, .15), r.uniform(1.75, 1.99), -r.uniform(.07, .095)), r.uniform(.2, .6), r.uniform(.03, .06), r.uniform(-.3, .3)))
    for s in (-1, 1): jir.append((v3(.17 * s, 2.0, .03), .75, .07, 1.35)); jir.append((v3(.215 * s, 2.0, .05), .5, .05, .5 * s))
    for k in range(9): t = r.uniform(0, 6.28); jir.append((v3(.12 * np.sin(t), r.uniform(1.24, 1.34), .085 * np.cos(t)), r.uniform(.2, .55), r.uniform(.025, .055), t))

    def todo(P):
        d = cuerpo(P)
        for p, la, an, g in jir:
            q = P - p; t = np.clip(-q[..., 1] / la, 0, 1); c, s = np.cos(g), np.sin(g); u = q[..., 0] * c - q[..., 2] * s; w = q[..., 0] * s + q[..., 2] * c
            w = w - .05 * t * np.sin(t * 5 + g * 3) - .012 * np.sin(u * 90 + g); an2 = an * (1 - .55 * t) * (1 + .25 * np.sin(t * 17 + g * 9))
            x = np.stack([np.clip(np.abs(u) - an2, 0, None), np.clip(np.abs(q[..., 1] + la / 2) - la / 2, 0, None), w], -1)
            d = np.minimum(d, np.linalg.norm(x, axis=-1) - .0042)
        return d

    v, n, t = malla(todo, v3(-.60, -.03, -.30), v3(.60, 2.5, .28), .0066)
    # Solo la pieza más grande y los jirones pegados a ella
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, et = connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (len(v),) * 2), False)
    ok = et == np.bincount(et).argmax(); m = np.cumsum(ok) - 1; t = m[t[ok[t[:, 0]]]]; v, n = v[ok], n[ok]
    def pinta(f, v, n):
        ao = oclusion(f, v, n); base = cuerpo(v); d = dientes(v) < .0009
        hue = np.exp(-np.linalg.norm((v - boca) / v3(.031, .068, .060), axis=1)**4) + .9 * np.exp(-np.linalg.norm((np.abs(v * [1, 0, 0]) + v * [0, 1, 1] - cab - v3(.0355, .008, -.085)) / v3(.019, .022, .034), axis=1)**4)
        papel = np.clip(.5 + .55 * ruido3(v, 9, 8) + .35 * ruido3(v, 26, 9) + np.clip(base * 60, 0, .8) - .4 * (np.linalg.norm(v[:, [1]] - .72, axis=1) < .28) * (np.abs(v[:, 0]) > .3), 0, 1)
        papel = np.where(v[:, 1] > 2.1, np.clip(papel + .42, 0, 1) * (1 - np.clip(hue * 1.15, 0, 1)), papel)
        return np.stack([ao, np.where(d, 1, papel), np.where(d, 1, np.clip(.5 + .25 * ruido3(v, 5, 10), 0, .85))], 1)

    # El cuerpo a 6,6 mm y la cabeza aparte a 2,4 mm; en el cuello van una encima de la otra
    t = t[v[t][:, :, 1].min(1) < 2.128]; us = np.unique(t); m = np.zeros(len(v), int); m[us] = np.arange(len(us)); v, n, t = v[us], n[us], m[t]
    fina = lambda P: cuerpo(P, True); v2, n2, t2 = malla(fina, v3(-.115, 2.112, -.20), v3(.115, 2.56, .10), .0024)
    print('esculpido', len(v), len(t), 'cabeza', len(v2), len(t2))
    A = reduce(v, n, pinta(todo, v, n), t, 40000); B = reduce(v2, n2, pinta(fina, v2, n2), t2, 22000)
    v, n, col = (np.concatenate([a, b]) for a, b in zip(A[:3], B[:3])); t = np.concatenate([A[3], B[3] + len(A[0])])
    H = [('pelvis', -1, pel + v3(0, -.03, 0), lum, .12, .08), ('lumbar', 0, lum, pecho, .08, .13), ('pecho', 1, pecho, cue, .15, .12), ('cuello', 2, cue, nuca, .045, .04), ('cabeza', 3, nuca + v3(0, .02, 0), cab + v3(0, .06, 0), .06, .1)]
    for s, l in ((1, 'I'), (-1, 'D')):
        b0 = len(H)
        H += [('brazo' + l, 2, L(hombro, s), L(codo, s), .045, .032), ('ante' + l, b0, L(codo, s), L(muneca, s), .034, .022), ('mano' + l, b0 + 1, L(muneca, s), L(palma + v3(0, -.05, 0), s), .03, .045)]
        for k, (b, m, p) in enumerate(dedos): H += [(f'dedo{k}{l}', b0 + 2, L(b, s), L(m, s), .012, .01), (f'punta{k}{l}', len(H), L(m, s), L(p, s), .01, .005)]
        b1 = len(H); H += [('muslo' + l, 0, L(cadera, s), L(rodilla, s), .07, .043), ('pierna' + l, b1, L(rodilla, s), L(tobillo, s), .04, .025), ('pie' + l, b1 + 1, L(tobillo, s), L(punta, s), .034, .022)]
    idx, w = huesos(v, H, 3.2)
    # La cara y la mandíbula van enteras con la cabeza: el cuello no las estira
    q = np.clip((v[:, 1] - 2.15) / .09 + np.clip(-(v[:, 2] + .045) / .03, 0, 1.5), 0, 1); q = q * q * (3 - 2 * q) * (v[:, 1] > 2.11); w = w * (1 - q[:, None]); k = np.where((idx == 4).any(1), (idx == 4).argmax(1), 3)
    for i in np.flatnonzero(q > 0): w[i, k[i]] += q[i]; idx[i, k[i]] = 4
    w /= w.sum(1, keepdims=True)
    guarda('inquilino', v, n, col, t, idx, w, {'huesos': [[h[0], h[1], [round(float(x), 4) for x in h[2]]] for h in H]})


# ---------------------------------------------------------------- tus compañeros: traje de protección
def traje():
    """Overol impermeable con capucha y visor, guantes, botas y mochila de aire. 1,78 m."""
    L = lambda p, s: v3(p[0] * s, p[1], p[2])
    hombro, codo, muneca, punta = v3(.185, 1.42, .015), v3(.262, 1.145, .03), v3(.285, .90, -.03), v3(.288, .765, -.055)
    cadera, rodilla, tobillo, pie = v3(.095, .90, .0), v3(.112, .50, -.012), v3(.115, .095, .025), v3(.128, .045, -.165)
    pel, lum, pecho, nuca, cab = v3(0, .95, .0), v3(0, 1.12, .0), v3(0, 1.32, .01), v3(0, 1.50, .0), v3(0, 1.635, -.012)

    def pliegues(P):   # tela gruesa que se junta en las coyunturas
        a = np.abs(P[..., 0]); u = np.arctan2(P[..., 2], a - .11)
        ro = .0075 * np.sin((P[..., 1] - .5) * 105 + 2.1 * np.sin(u * 2 + 1) + 2 * ruido3(P, 6, 21)) * np.exp(-((P[..., 1] - .47) / .10)**2)
        to = .0095 * np.sin(P[..., 1] * 95 + 2.6 * np.sin(u * 2) + 2 * ruido3(P, 7, 22)) * np.exp(-((P[..., 1] - .17) / .075)**2)
        ci = .0065 * np.sin(P[..., 1] * 88 + 1.7 * np.sin(u * 3) + 2.4 * ruido3(P, 7, 23)) * np.exp(-((P[..., 1] - 1.03) / .085)**2)
        co = .0065 * np.sin(P[..., 1] * 110 + 2 * ruido3(P, 9, 24)) * np.exp(-((P[..., 1] - 1.14) / .08)**2) * (a > .19)
        return ro + to + ci + co + .0045 * ruido3(P, 9, 25) + .0012 * ruido3(P, 40, 26)

    def tela(P):
        Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0])
        d = elipse(P, pel, v3(.172, .15, .135)); d = smin(d, capsula(P, v3(0, 1.0, .0), v3(0, 1.22, .005), .135, .142), .07)
        d = smin(d, elipse(P, pecho, v3(.192, .20, .142)), .06); d = smin(d, capsula(Q, v3(.05, 1.44, .012), hombro, .075, .072), .05)
        d = smin(d, elipse(P, cab + v3(0, .0, .014), v3(.122, .150, .137)), .035); d = smin(d, capsula(P, v3(0, 1.45, .01), v3(0, 1.56, .0), .098, .095), .04)
        d = smin(d, capsula(Q, hombro, codo, .070, .056), .04); d = smin(d, capsula(Q, codo, muneca + v3(0, .02, 0), .056, .047), .025)
        d = smin(d, capsula(Q, cadera, rodilla, .098, .072), .05); d = smin(d, capsula(Q, rodilla, tobillo + v3(0, .07, 0), .074, .068), .03)
        d = d + pliegues(P)
        # el marco del visor, hundido; la solapa del cierre
        d = -smin(-d, elipse(P, cab + v3(0, -.004, -.125), v3(.083, .088, .055)), .012)
        d = smin(d, caja(P, v3(.012, 1.19, -.138), v3(.020, .27, .012)) - .004, .012)
        return d

    def caja(P, c, h): q = np.abs(P - c) - h; return np.linalg.norm(np.clip(q, 0, None), axis=-1) + np.clip(q.max(-1), None, 0)
    def visor(P): return elipse(P, cab + v3(0, -.004, -.058), v3(.088, .093, .078))
    def goma(P):
        Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0])
        d = capsula(Q, tobillo + v3(0, .16, -.002), tobillo, .061, .056); d = smin(d, capsula(Q, tobillo + v3(0, -.035, .012), pie, .052, .046), .03); d = np.maximum(d, .006 - P[..., 1])
        d = np.minimum(d, np.abs(P[..., 1] - .018) - .016 + np.clip(smin(capsula(Q, tobillo * [1, 0, 1] + v3(0, .02, .015), pie * [1, 0, 1] + v3(0, .02, 0), .060, .054), 9., .001), 0, None) * 6)
        g = capsula(Q, muneca + v3(-.004, .055, .006), muneca, .052, .040); g = smin(g, elipse(Q, muneca + v3(.002, -.055, -.008), v3(.026, .055, .046)), .02)
        for k in range(4): b = muneca + v3(.004, -.085, -.044 + .022 * k); m = b + v3(-.004, -.040, -.004); g = smin(g, capsula(Q, b, m, .0135, .0125), .008); g = smin(g, capsula(Q, m, m + v3(-.020, -.026, -.002), .0125, .0105), .006)
        g = smin(g, capsula(Q, muneca + v3(-.008, -.030, -.040), muneca + v3(-.022, -.080, -.060), .0145, .0115), .012)
        return np.minimum(d, g)
    def equipo(P):   # mochila, manguera y correas
        d = caja(P, v3(0, 1.27, .205), v3(.120, .165, .052)) - .022; d = smin(d, capsula(P, v3(-.062, 1.10, .275), v3(-.062, 1.40, .275), .040, .040), .012); d = smin(d, capsula(P, v3(.062, 1.10, .275), v3(.062, 1.40, .275), .040, .040), .012)
        a = [v3(.06, 1.44, .24), v3(.155, 1.50, .12), v3(.135, 1.54, -.03), v3(.070, 1.535, -.118)]
        for p, q in zip(a, a[1:]): d = smin(d, capsula(P, p, q, .0165, .0165), .012)
        d = np.minimum(d, capsula(P, v3(.052, 1.535, -.112), v3(-.052, 1.535, -.112), .026, .026)); return d
    def cinta(P):    # correas y cinta en puños y botas: un pelo por encima de la tela
        Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); t = tela(P)
        c = np.maximum(t - .0065, np.minimum(np.abs(P[..., 1] - 1.015) - .021, np.where(P[..., 1] > 1.0, np.abs(Q[..., 0] - .105 - .03 * np.sin((P[..., 1] - 1.0) * 4)) - .017, 9.)))
        c = np.where(Q[..., 0] > .185, 9., c)
        for a, y in ((muneca, .955), (tobillo, .262)): c = np.minimum(c, np.maximum(np.maximum(t - .005, np.abs(P[..., 1] - y) - .021), np.linalg.norm((Q - a) * [1, 0, 1], axis=-1) - .11))
        return c
    def todo(P): return np.minimum(np.minimum(np.minimum(tela(P), goma(P)), np.minimum(visor(P), equipo(P))), cinta(P))

    v, n, t = malla(todo, v3(-.42, -.01, -.28), v3(.42, 1.86, .36), .0056)
    de = np.stack([tela(v), visor(v), goma(v), equipo(v), cinta(v) - .0008], 1); mat = de.argmin(1); ao = oclusion(todo, v, n)
    col = np.stack([ao, (mat * 48 + 24) / 255, np.clip(.5 + .3 * ruido3(v, 6, 30), 0, 1)], 1); print('esculpido', len(v), len(t)); v, n, col, t = reduce(v, n, col, t, 26000)
    # Cada cara es de un solo material: los puntos del borde se repiten (si no, el color se mezcla y sale una línea)
    k = np.round((col[:, 1] * 255 - 24) / 48).astype(int); f = np.sort(k[t], 1)[:, 1]; par = np.stack([t.ravel(), np.repeat(f, 3)], 1); u, inv = np.unique(par, axis=0, return_inverse=True); v, n, col, t = v[u[:, 0]], n[u[:, 0]], col[u[:, 0]].copy(), inv.reshape(-1, 3); col[:, 1] = (u[:, 1] * 48 + 24) / 255
    H = [('pelvis', -1, pel, lum, .14, .12), ('lumbar', 0, lum, pecho, .13, .15), ('pecho', 1, pecho, nuca, .17, .09), ('cabeza', 2, nuca + v3(0, .03, 0), cab + v3(0, .05, 0), .09, .13)]
    for s, l in ((1, 'I'), (-1, 'D')):
        b = len(H); H += [('brazo' + l, 2, L(hombro, s), L(codo, s), .068, .055), ('ante' + l, b, L(codo, s), L(muneca, s), .055, .046), ('mano' + l, b + 1, L(muneca, s), L(punta, s), .04, .035)]
        b = len(H); H += [('muslo' + l, 0, L(cadera, s), L(rodilla, s), .095, .07), ('pierna' + l, b, L(rodilla, s), L(tobillo, s), .07, .06), ('pie' + l, b + 1, L(tobillo, s), L(pie, s), .055, .046)]
    idx, w = huesos(v, H, 3.4)
    q = equipo(v) < .004; q &= v[:, 2] > .13; idx[q] = [2, 0, 0, 0]; w[q] = [1, 0, 0, 0]
    q = (visor(v) < .004) & (v[:, 1] > 1.53); idx[q] = [3, 0, 0, 0]; w[q] = [1, 0, 0, 0]
    guarda('traje', v, n, col, t, idx, w, {'huesos': [[h[0], h[1], [round(float(x), 4) for x in h[2]]] for h in H]})


# ---------------------------------------------------------------- la mano con la linterna
def mano():
    """Guante de trabajo que cierra sobre un cilindro (eje −z, radio 17 mm) y la manga."""
    R = .0175
    def pt(a, r, z): return v3(r * np.sin(a), r * np.cos(a), z)   # a = 0 arriba, crece hacia la derecha
    dedos = []
    for k in range(4):
        z = -.040 + k * .0215; r = R + .0098
        an = [1.75, 2.55, 3.45, 4.35, 5.05 - .12 * k]
        dedos.append([pt(a, r + (.012 if i == 0 else .001 if i < 3 else 0), z + (.004 * i if i < 3 else .006)) for i, a in enumerate(an)] + [k])
    pulgar = [pt(1.35, R + .026, .045), pt(.75, R + .017, .014), pt(.15, R + .0105, -.018), pt(-.12, R + .009, -.042)]
    mun = v3(.040, -.012, .105); codo = v3(.085, -.055, .42)

    def f(P):
        d = elipse(P, v3(.0355, -.004, .012), v3(.0165, .031, .053))
        d = smin(d, capsula(P, v3(.036, -.008, .04), mun, .025, .025), .022)
        for D in dedos:
            k = D[-1]; g = [.0108, .0112, .0108, .0092][k]
            for i in range(4): d = smin(d, capsula(P, D[i], D[i + 1], g * (1 - .05 * i), g * (1 - .05 * (i + 1))), .0045)
            d = smin(d, elipse(P, D[1], v3(g * 1.15, g * 1.15, g * 1.05)), .004)
        for i in range(3): d = smin(d, capsula(P, pulgar[i], pulgar[i + 1], [.0155, .0128, .0112][i], [.0128, .0112, .0102][i]), .008)
        # el puño tejido del guante y arrugas
        q = (P - mun) @ ((codo - mun) / np.linalg.norm(codo - mun))
        d = smin(d, capsula(P, mun, mun + (codo - mun) * .12, .030, .032) + .0011 * np.sin(np.arctan2(P[..., 1] - mun[1], P[..., 0] - mun[0]) * 26), .008)
        d = d + .0007 * ruido3(P, 160, 1) + .0011 * ruido3(P, 60, 2)
        # manga
        a, b = mun + (codo - mun) * .10, codo; ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
        r = np.linalg.norm(P - a - t[..., None] * ab, axis=-1); u = np.arctan2(P[..., 1] - a[1], P[..., 0] - a[0])
        ra = .039 + .020 * t + .0035 * np.sin(t * 34 + 1.6 * np.sin(u * 2)) * np.exp(-t * 2.2) + .003 * ruido3(P, 24, 4)
        s = np.maximum(np.abs(r - ra) - .0028, -((P - a) @ ab) / np.linalg.norm(ab))
        bor = np.hypot(r - ra, ((P - a) @ ab) / np.linalg.norm(ab) - .004) - .0046
        return np.minimum(d, smin(s, bor, .003))

    v, n, t = malla(f, v3(-.045, -.13, -.07), v3(.165, .075, .43), .0024)
    # afuera el cilindro de la linterna no se esculpe: va aparte
    ao = np.minimum(oclusion(f, v, n), np.clip((np.hypot(v[:, 0], v[:, 1]) - R) / .012, .15, 1) + (v[:, 2] > .06))
    a = mun + (codo - mun) * .10; ab = codo - mun; tt = ((v - a) @ ab) / np.linalg.norm(ab); r = np.linalg.norm(np.cross(v - a, ab), axis=1) / np.linalg.norm(ab)
    manga = ((tt > -.002) & (r > .033)).astype(float)
    col = np.stack([ao, manga, np.clip(.5 + .2 * ruido3(v, 40, 6), 0, 1)], 1)
    v, n, col, t = reduce(v, n, col, t, 15000); guarda('mano', v, n, col, t)


# ---------------------------------------------------------------- las criaturas de los niveles 2 y 3
# Comparten huesos y medidas con el Inquilino: criatura.js las mueve igual. El
# canal g es el material (n × 48 + 24): cada cara es de uno solo, como en el traje.
HOM, COD, MUN, PAL = v3(.235, 1.97, .02), v3(.35, 1.40, .05), v3(.415, .83, -.03), v3(.435, .72, -.05)
CAD, ROD, TOB, PUN = v3(.105, 1.27, .0), v3(.125, .70, -.035), v3(.12, .085, .03), v3(.14, .032, -.205)
PEL, LUM, PEC, CUE, NUC, CAB = v3(0, 1.30, .01), v3(0, 1.50, .02), v3(0, 1.80, .03), v3(0, 2.05, .03), v3(0, 2.20, -.015), v3(0, 2.365, -.05)


def _dedos():
    o = []
    for k in range(5):
        if k < 4: b = PAL + v3(-.012 + .004 * k, -.055, -.048 + .031 * k); la = [.135, .155, .148, .12][k]; m = b + v3(.006, -la, -.012 + .006 * k); p = m + v3(-.012, -la * 1.02, -.006 + .004 * k)
        else: b = PAL + v3(-.018, .0, -.04); m = b + v3(-.03, -.075, -.045); p = m + v3(-.012, -.085, -.012)
        o.append((b, m, p))
    return o


DED = _dedos()
def _q(P): Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); return Q


def _mano(Q, d, g=1.):
    d = smin(d, capsula(Q, MUN, PAL, .023 * g, .020 * g), .015); d = smin(d, elipse(Q, PAL + v3(0, -.01, 0), v3(.020 * g, .068, .05)), .025)
    for b, m, p in DED: d = smin(d, capsula(Q, b, m, .0145 * g, .0115 * g), .010); d = smin(d, elipse(Q, m, v3(.0145, .016, .0145) * g), .006); d = smin(d, capsula(Q, m, p, .0115 * g, .0062), .006)
    return d


def _termina(nom, partes, cabeza, tono, caras, cc, corte=2.10, alto=2.62, rigidas=()):
    """partes: lista de (función, material). El cuerpo a 6,6 mm; la cabeza aparte, más fina."""
    def une(fs): return lambda P: np.minimum.reduce([f(P) for f, _ in fs])
    def pieza(fs, lo, hi, paso, n, filtro):
        f = une(fs); v, no, t = malla(f, lo, hi, paso)
        if filtro: t = t[v[t][:, :, 1].min(1) < corte + .016]; us = np.unique(t); m = np.zeros(len(v), int); m[us] = np.arange(len(us)); v, no, t = v[us], no[us], m[t]
        de = np.stack([g(v) for g, _ in fs], 1); ma = np.array([m for _, m in fs])[de.argmin(1)]; ao = oclusion(f, v, no)
        return reduce(v, no, np.stack([ao, (ma * 48 + 24) / 255, np.clip(tono(v), 0, 1)], 1), t, n)
    A = pieza(partes, v3(-.62, -.03, -.36), v3(.62, corte + .06, .36), .0066, caras, True); B = pieza(cabeza, v3(-.18, corte, -.26), v3(.18, alto, .16), .0026, cc, False); print(nom, 'esculpido')
    v, n, col = (np.concatenate([a, b]) for a, b in zip(A[:3], B[:3])); t = np.concatenate([A[3], B[3] + len(A[0])])
    k = np.round((col[:, 1] * 255 - 24) / 48).astype(int); f = np.sort(k[t], 1)[:, 1]; par = np.stack([t.ravel(), np.repeat(f, 3)], 1); u, inv = np.unique(par, axis=0, return_inverse=True); v, n, col, t = v[u[:, 0]], n[u[:, 0]], col[u[:, 0]].copy(), inv.reshape(-1, 3); col[:, 1] = (u[:, 1] * 48 + 24) / 255
    L = lambda p, s: v3(p[0] * s, p[1], p[2])
    H = [('pelvis', -1, PEL + v3(0, -.03, 0), LUM, .12, .08), ('lumbar', 0, LUM, PEC, .08, .13), ('pecho', 1, PEC, CUE, .15, .12), ('cuello', 2, CUE, NUC, .045, .04), ('cabeza', 3, NUC + v3(0, .02, 0), CAB + v3(0, .06, 0), .06, .1)]
    for s, l in ((1, 'I'), (-1, 'D')):
        b0 = len(H); H += [('brazo' + l, 2, L(HOM, s), L(COD, s), .045, .032), ('ante' + l, b0, L(COD, s), L(MUN, s), .034, .022), ('mano' + l, b0 + 1, L(MUN, s), L(PAL + v3(0, -.05, 0), s), .03, .045)]
        for i, (b, m, p) in enumerate(DED): H += [(f'dedo{i}{l}', b0 + 2, L(b, s), L(m, s), .012, .01), (f'punta{i}{l}', len(H), L(m, s), L(p, s), .01, .005)]
        b1 = len(H); H += [('muslo' + l, 0, L(CAD, s), L(ROD, s), .07, .043), ('pierna' + l, b1, L(ROD, s), L(TOB, s), .04, .025), ('pie' + l, b1 + 1, L(TOB, s), L(PUN, s), .034, .022)]
    idx, w = huesos(v, H, 3.2)
    q = np.clip((v[:, 1] - 2.15) / .09 + np.clip(-(v[:, 2] + .045) / .03, 0, 1.5), 0, 1); q = q * q * (3 - 2 * q) * (v[:, 1] > 2.11); w = w * (1 - q[:, None]); k = np.where((idx == 4).any(1), (idx == 4).argmax(1), 3)
    for i in np.flatnonzero(q > 0): w[i, k[i]] += q[i]; idx[i, k[i]] = 4
    for f, h in rigidas: m = f(v) < .006; idx[m] = [h, 0, 0, 0]; w[m] = [1, 0, 0, 0]     # lo duro no se dobla
    w /= w.sum(1, keepdims=True); guarda(nom, v, n, col, t, idx, w, {'huesos': [[h[0], h[1], [round(float(x), 4) for x in h[2]]] for h in H]})


def farolero():
    """Impermeable de faena, una lámpara de jaula por cabeza que una mandíbula muerde, y las linternas de los que encontró."""
    rd = np.random.default_rng(41); LA = CAB + v3(0, .055, -.012)
    def caida(P): return .0035 * ruido3(P, 11, 42) + .0012 * ruido3(P, 40, 43)
    def abrigo(P):
        Q = _q(P); ex, y, z = P[..., 0], P[..., 1], P[..., 2]
        d = capsula(P, v3(0, 1.30, .02), v3(0, 1.72, .035), .135, .165); d = smin(d, elipse(P, v3(0, 1.84, .045), v3(.20, .20, .145)), .06); d = smin(d, elipse(P, v3(0, 1.99, .09), v3(.15, .10, .10)), .06)   # joroba
        d = smin(d, capsula(Q, v3(.06, 1.99, .035), HOM, .075, .070), .05); d = smin(d, capsula(Q, HOM, COD, .070, .056), .04); d = smin(d, capsula(Q, COD, MUN + v3(0, .07, 0), .057, .062), .03)
        # faldón: cae hasta bajo la rodilla y se abre
        t = np.clip((1.34 - y) / .82, 0, 1); a = np.arctan2(z - .01, ex); ra = np.hypot(ex / 1.12, (z - .01) / .92); r0 = .135 + .105 * t + .016 * t * np.sin(a * 9 + 2 * np.sin(a * 2)) + .012 * t * ruido3(P * [1, .25, 1], 14, 44)
        bajo = .53 + .035 * np.sin(a * 5 + 1) + .03 * ruido3(P * [1, 0, 1], 12, 45); f = np.maximum(np.abs(ra - r0) - .0075, np.maximum(bajo - y, y - 1.36)); d = smin(d, f, .02)
        d = np.maximum(d, -np.maximum(np.abs(ex) - .010 - .03 * t, np.maximum(z + .02, y - 1.12)) * 1.)  # tajo adelante
        pl = .0065 * np.sin(y * 92 + 2.2 * np.sin(a * 2) + 2 * ruido3(P, 7, 46)) * (np.exp(-((y - 1.40) / .07)**2) + np.exp(-((y - .93) / .06)**2) * (np.abs(ex) > .28) * .8)
        d = smin(d, np.maximum(np.hypot(np.hypot(ex, z - .03) - .115 - .02 * (y - 2.0) / .08, 0) - .010, np.abs(y - 2.075) - .055), .02)  # cuello parado
        return d + pl + caida(P)
    def carne(P):  # manos y muñecas quemadas, y el cuello
        Q = _q(P); d = _mano(Q, capsula(Q, MUN + v3(-.01, .12, .01), MUN, .030, .022), 1.12); d = smin(d, capsula(P, CUE + v3(0, -.05, 0), NUC, .046, .037), .03)
        for k in range(5): a = k * 1.3; d = smin(d, capsula(P, v3(.045 * np.cos(a), 2.02, .03 + .045 * np.sin(a)), v3(.040 * np.cos(a + .5), 2.21, -.015 + .04 * np.sin(a + .5)), .012, .010), .012)
        return d + .0016 * ruido3(P, 48, 47) + .0022 * ruido3(P, 20, 48)
    def botas(P):
        Q = _q(P); d = capsula(Q, ROD + v3(0, .06, .01), TOB + v3(0, .02, 0), .062, .052); d = smin(d, capsula(Q, TOB + v3(0, -.03, .02), PUN, .050, .042), .03)
        d = np.maximum(d, .004 - P[..., 1]); return d + .004 * np.sin(P[..., 1] * 90 + 2 * ruido3(P, 7, 49)) * np.exp(-((P[..., 1] - .22) / .1)**2) + .0025 * ruido3(P, 12, 50)
    # las linternas robadas: del cinturón y del pecho, cada una con su cordel
    lin = []
    for k in range(11):
        a = -2.6 + k * .5 if k < 7 else [-.55, .5, -.2, .75][k - 7]; pe = k >= 7
        if pe: c = v3(.17 * np.sin(a), rd.uniform(1.50, 1.62), .035 - .185 * np.cos(a)); la = rd.uniform(.05, .13)
        else: c = v3(.205 * np.sin(a), 1.25, .015 - .180 * np.cos(a)); la = rd.uniform(.03, .16)
        lin.append((c, c + v3(rd.uniform(-.02, .02), -la, 0) + v3(np.sin(a), 0, -np.cos(a)) * .022, rd.uniform(.9, 1.2)))
    def cordel(P):
        d = np.full(P.shape[:-1], 9.)
        for a, b, _ in lin: d = np.minimum(d, capsula(P, a + v3(0, .05, 0), b, .0055, .0055))
        y, z = P[..., 1], P[..., 2]; r = np.hypot(P[..., 0] / 1.08, (z - .015) / .95); return np.minimum(d, np.hypot(np.clip(np.abs(y - 1.262) - .016, 0, None), r - .172) - .0065)
    def linternas(P):
        d = np.full(P.shape[:-1], 9.)
        for _, b, e in lin:
            q = np.linalg.norm(P - (b + v3(0, -.10, 0)), axis=-1); m = q < .16
            if not m.any(): continue
            R = P[m]; c = np.maximum(np.hypot(R[:, 0] - b[0], R[:, 2] - b[2]) - .0175 * e, np.abs(R[:, 1] - b[1] + .055) - .055); h = np.maximum(np.hypot(R[:, 0] - b[0], R[:, 2] - b[2]) - np.clip(.018 + (b[1] - .105 - R[:, 1]) * .35, .018, .028) * e, np.abs(R[:, 1] - b[1] + .130) - .022); d[m] = np.minimum(d[m], np.minimum(c, h) - .002)
        return d
    # la cabeza
    def vidrio(P): return elipse(P, LA + v3(0, .005, 0), v3(.078, .108, .078))
    def jaula(P):
        q = P - LA; r = np.hypot(q[..., 0], q[..., 2]); a = np.arctan2(q[..., 2], q[..., 0]); y = q[..., 1]; R0 = .0955 * np.sqrt(np.clip(1 - (y / .17)**2, 0, 1)); s = (a / (2 * np.pi / 8)) % 1 - .5
        d = np.hypot(s * 2 * np.pi / 8 * r, r - R0) - .0052; d = np.where(np.abs(y) > .125, 9., d)
        for yy in (-.075, -.01, .06): d = np.minimum(d, np.hypot(r - .0975 * np.sqrt(1 - (yy / .17)**2), y - yy) - .0058)
        tapa = np.maximum(r - np.interp(y, [.088, .118, .150, .175], [.112, .100, .060, .022]), np.abs(y - .13) - .045) - .003; d = np.minimum(d, tapa); d = np.minimum(d, np.hypot(np.hypot(q[..., 0], y - .198) - .024, q[..., 2]) - .0055)
        return np.minimum(d, np.maximum(r - .088, np.abs(y + .118) - .012) - .003)
    dl = [(LA + v3(.090 * np.sin(a), -.086 + .010 * np.cos(a * 2), -.090 * np.cos(a)), a, rd.uniform(.9, 1.15)) for a in np.linspace(-1.5, 1.5, 13)] + [(LA + v3(.083 * np.sin(a), .083, -.083 * np.cos(a)), a, -rd.uniform(.8, 1.1)) for a in np.linspace(-1.1, 1.1, 10)]
    def dientes(P):
        d = np.full(P.shape[:-1], 9.)
        for c, a, e in dl: q = P - c; d = np.minimum(d, elipse(np.stack([q[..., 0] * np.cos(a) + q[..., 2] * np.sin(a), q[..., 1], q[..., 2] * np.cos(a) - q[..., 0] * np.sin(a)], -1), v3(0, 0, 0), v3(.0078, .0195 * abs(e), .0060)))
        return d
    def quijada(P):  # la mandíbula que sostiene la lámpara, y piel derretida que sube por atrás
        q = P - LA; r = np.hypot(q[..., 0], q[..., 2]); y = q[..., 1]; at = np.clip(q[..., 2] / .09, -1, 1)
        d = np.maximum(np.abs(r - .093) - .004, np.abs(y + .112 - .040 * np.clip(at, 0, 1)) - .008 - .045 * np.clip(at, 0, 1)) - .008; d = smin(d, elipse(P, LA + v3(0, -.150, -.062), v3(.052, .040, .042)), .035); Q = _q(P); d = smin(d, capsula(Q, LA + v3(.092, -.105, .035), LA + v3(.045, -.165, -.055), .017, .020), .030)
        d = smin(d, elipse(P, LA + v3(0, -.135, .005), v3(.070, .030, .070)), .03); d = smin(d, capsula(P, NUC + v3(0, -.08, 0), LA + v3(0, -.15, .02), .036, .042), .045)
        for k in range(7): a = k * .9; d = smin(d, capsula(P, NUC + v3(.034 * np.cos(a), -.10, .034 * np.sin(a)), LA + v3(.066 * np.cos(a + .35), -.128, .066 * np.sin(a + .35)), .010, .007), .012)
        for a, l in ((2.2, .13), (2.8, .16), (3.5, .15), (4.1, .10), (1.75, .06), (4.55, .07)): p = LA + v3(.099 * np.sin(a), -.06, -.099 * np.cos(a)); d = smin(d, capsula(P, p, p + v3(0, l, 0) * [1, 1, 1] + v3(-.02 * np.sin(a), 0, .02 * np.cos(a)) * (l > .12), .020, .007), .022)
        return d + .0016 * ruido3(P, 60, 51) + .002 * ruido3(P, 25, 52)
    tono = lambda v: .5 + .28 * ruido3(v, 6, 53)
    cuerpo = [(abrigo, 0), (carne, 1), (botas, 2), (cordel, 4), (linternas, 4)]; cab = [(vidrio, 3), (jaula, 4), (dientes, 2 + 3), (quijada, 1)]
    # linternas del cinturón con la pelvis; las del pecho, con el pecho
    _termina('farolero', cuerpo, cab, tono, 34000, 20000, corte=2.13, rigidas=[(lambda v: linternas(v) + 9 * (v[:, 1] > 1.32), 0), (lambda v: linternas(v) + 9 * (v[:, 1] <= 1.32), 1)])


def banista():
    """Gorro y antiparras que ya son parte de la cara, traje de baño antiguo, piel de porcelana mojada y azulejos por dientes."""
    boca = CAB + v3(0, -.088, -.088)
    def piel(P):
        Q = _q(P); d = elipse(P, PEL, v3(.135, .11, .092)); d = smin(d, capsula(P, v3(0, 1.34, .02), v3(0, 1.62, .035), .086, .10), .06); d = smin(d, elipse(P, PEC, v3(.175, .225, .108)), .05); d = smin(d, elipse(P, v3(0, 1.49, -.045), v3(.085, .12, .06)), .05)
        d = smin(d, capsula(Q, v3(.03, 2.0, .03), HOM, .056, .052), .05); d = smin(d, capsula(P, CUE + v3(0, -.03, 0), NUC, .052, .046), .045); d = smin(d, capsula(Q, v3(.036, 2.02, -.024), v3(.030, 2.21, -.018), .012, .011), .02)
        d = smin(d, capsula(Q, HOM, COD, .050, .034), .035); d = smin(d, elipse(Q, HOM + v3(.012, -.04, 0), v3(.055, .085, .055)), .03); d = smin(d, capsula(Q, COD, MUN, .037, .023), .02); d = _mano(Q, d, 1.05)
        for (b, m, p), (b2, m2, p2) in zip(DED[:3], DED[1:4]):   # membrana entre los dedos
            for u in (.25, .55, .85): d = smin(d, capsula(Q, b + (m - b) * u, b2 + (m2 - b2) * u, .0055, .0055), .010)
        d = smin(d, capsula(Q, CAD, ROD, .080, .046), .045); d = smin(d, elipse(Q, ROD + v3(0, .01, -.008), v3(.047, .055, .048)), .025); d = smin(d, capsula(Q, ROD, TOB, .043, .026), .02); d = smin(d, elipse(Q, ROD + v3(0, -.17, .03), v3(.042, .14, .045)), .035); d = smin(d, capsula(Q, TOB + v3(0, -.03, .03), PUN, .038, .030), .03)
        for k in range(5): d = smin(d, capsula(Q, PUN + v3(-.034 + k * .016, .004, .03), PUN + v3(-.038 + k * .018, -.004, -.045 + .008 * k), .012, .009), .008)
        return d + .0010 * ruido3(P, 30, 61) + .0022 * ruido3(P, 9, 62)
    def cara(P):
        Q = _q(P); d = elipse(P, CAB + v3(0, .02, .012), v3(.086, .112, .104)); d = smin(d, elipse(P, CAB + v3(0, -.075, -.028), v3(.060, .080, .066)), .035); d = smin(d, elipse(Q, CAB + v3(.052, -.030, -.060), v3(.018, .016, .022)), .02); d = smin(d, capsula(P, NUC + v3(0, -.08, 0), NUC + v3(0, .04, .01), .042, .046), .03)
        d = smin(d, capsula(P, CAB + v3(0, .015, -.098), CAB + v3(0, -.022, -.104), .009, .012), .020)
        b = elipse(P, boca, v3(.056, .031, .05)); d = -smin(-d, b, .006)
        for s in (-1, 1): d = -smin(-d, capsula(P, boca + v3(s * .050, .004, -.01), boca + v3(s * .070, .022, .022), .0045, .002), .004)
        return d + .0007 * ruido3(P, 60, 63)
    dl = [(boca + v3(.0118 * k, a * (.0165 - .0009 * k * k * .5), -.012 + .0017 * k * k), a) for a in (1, -1) for k in range(-3, 4)]
    def dientes(P):   # azulejos cuadrados, con su fragüe
        d = np.full(P.shape[:-1], 9.)
        for c, a in dl: q = np.abs(P - c) - v3(.0052, .0098, .0036); d = np.minimum(d, np.linalg.norm(np.clip(q, 0, None), axis=-1) + np.clip(q.max(-1), None, 0) - .0006)
        return d
    def gorro(P):
        d = elipse(P, CAB + v3(0, .026, .014), v3(.0935, .1185, .1115)); y = P[..., 1] - CAB[1] + (P[..., 2] - CAB[2]) * .35; d = np.maximum(d, .026 - y) + .0012 * np.sin(P[..., 0] * 260) * np.exp(-((y - .05) / .04)**2); bor = np.hypot(np.clip(elipse(P, CAB + v3(0, .026, .014), v3(.0935, .1185, .1115)), -.002, None), y - .026) - .0045
        Q = _q(P); corr = np.minimum(capsula(Q, CAB + v3(.092, .00, .015), CAB + v3(.066, -.105, -.02), .0055, .0055), capsula(Q, CAB + v3(.066, -.105, -.02), CAB + v3(.0, -.163, -.060), .0055, .0055)); return np.minimum(np.minimum(d, bor), corr)
    OJ = CAB + v3(.037, .010, -.094)
    def aro(P):
        Q = _q(P) - OJ; c, s = np.cos(.32), np.sin(.32); x = Q[..., 0] * c + Q[..., 2] * s * -1; z = Q[..., 0] * s + Q[..., 2] * c; r = np.hypot(x, Q[..., 1] * 1.12); d = np.maximum(np.abs(r - .0285) - .0055, np.abs(z) - .017) - .002
        d = np.minimum(d, capsula(P, CAB + v3(-.012, .012, -.108), CAB + v3(.012, .012, -.108), .005, .005)); Q = _q(P); e = np.abs(elipse(P, CAB + v3(0, .020, .013), v3(.0945, .119, .1125))) - .004; tira = np.maximum(e, np.maximum(np.abs(P[..., 1] - CAB[1] - .012 - (P[..., 2] - CAB[2]) * .12) - .0085, .062 - Q[..., 0])); return np.minimum(d, tira)
    def lente(P):
        Q = _q(P) - OJ; c, s = np.cos(.32), np.sin(.32); q = np.stack([Q[..., 0] * c - Q[..., 2] * s, Q[..., 1] * 1.12, Q[..., 0] * s + Q[..., 2] * c], -1); return elipse(q, v3(0, 0, -.001), v3(.0275, .0275, .0135))
    def traje(P):  # tirantes y hasta medio muslo: un pelo por encima de la piel
        Q = _q(P); d = piel(P); y = P[..., 1]; ex = Q[..., 0]; z = P[..., 2]
        esc = 1.80 + .10 * np.clip((ex - .05) / .08, 0, 1); den = np.minimum(np.minimum(y - 1.075, esc - y), .172 + .06 * np.clip((1.45 - y) / .08, 0, 1) - ex); tir = np.minimum(np.minimum(y - 1.70, 2.06 - y), .026 - np.abs(ex - .108)); m = np.maximum(den, tir)
        return np.maximum(d - .0065 - .0014 * np.sin(y * 130 + 2 * ruido3(P, 8, 64)) * np.exp(-((y - 1.38) / .06)**2), -m)
    tono = lambda v: .5 + .28 * ruido3(v, 6, 65)
    _termina('banista', [(piel, 0), (traje, 1)], [(cara, 0), (gorro, 2), (lente, 3), (aro, 4), (dientes, 5)], tono, 32000, 20000, corte=2.12)


# ---------------------------------------------------------------- las de los niveles 4 y 5
def _caja(P, c, h, R=0.): q = np.abs(P - c) - h; return np.linalg.norm(np.clip(q, 0, None), axis=-1) + np.clip(q.max(-1), None, 0) - R
def _disco(P, c, eje, r, e):   # un botón: cilindro chato de radio r y medio grosor e, mirando hacia `eje`
    q = P - c; h = q @ eje; return np.maximum(np.linalg.norm(q - h[..., None] * eje, axis=-1) - r, np.abs(h) - e) - .0012
def _uni(*a): a = v3(*a); return a / np.linalg.norm(a)


def botones():
    """Uniforme de botones de hotel, entallado y larguísimo, y una cara de tela con dos botones cosidos por ojos."""
    def paño(P): return .0016 * ruido3(P, 22, 71) + .0007 * ruido3(P, 70, 72)
    def saco(P):
        Q = _q(P); ex, y, z = P[..., 0], P[..., 1], P[..., 2]; a = np.arctan2(z - .01, ex)
        d = elipse(P, PEL + v3(0, .02, .005), v3(.142, .13, .108)); d = smin(d, capsula(P, v3(0, 1.36, .02), v3(0, 1.60, .032), .098, .112), .05); d = smin(d, elipse(P, PEC, v3(.180, .235, .126)), .05); d = smin(d, capsula(Q, v3(.04, 2.0, .03), HOM + v3(.004, .004, 0), .064, .062), .05)
        d = smin(d, capsula(Q, HOM, COD, .060, .045), .035); d = smin(d, capsula(Q, COD, MUN + v3(0, .085, 0), .047, .036), .025)
        d = smin(d, np.maximum(np.abs(np.hypot(ex / 1.05, (z - .012) / .98) - .062 + .05 * (y - 2.02)) - .007, np.abs(y - 2.065) - .058) - .004, .015)   # cuello parado
        fa = np.maximum(np.abs(np.hypot(ex / 1.10, (z - .012) / .86) - .128 - .10 * np.clip(1.30 - y, 0, 1)) - .006, np.maximum(1.165 + .02 * np.clip(-z / .1, -1, 1) - y, y - 1.32)); d = smin(d, fa - .002, .02)
        pl = .0045 * np.sin(y * 105 + 2 * ruido3(P, 7, 73)) * np.exp(-((y - 1.40) / .05)**2) * (np.abs(ex) > .28) + .003 * np.sin(y * 70 + a * 2) * np.exp(-((y - 1.45) / .07)**2) * (np.abs(ex) < .2)
        d = np.minimum(d, np.maximum(np.abs(np.hypot(Q[..., 0] - .404, (z + .012)) - .038) - .006, np.abs(y - .945) - .042) - .002)     # puño vuelto
        return d + pl + paño(P)
    def pantalon(P):
        Q = _q(P); y = P[..., 1]; d = elipse(P, PEL + v3(0, -.03, .005), v3(.128, .13, .098)); d = smin(d, capsula(Q, CAD, ROD, .082, .058), .04); d = smin(d, capsula(Q, ROD, TOB + v3(0, .055, 0), .056, .052), .03)
        return np.maximum(d, .098 - y) + .0040 * np.sin(y * 85 + 2 * ruido3(P, 7, 74)) * (np.exp(-((y - .70) / .05)**2) + np.exp(-((y - .16) / .05)**2)) + paño(P)
    def zapatos(P):
        Q = _q(P); d = capsula(Q, TOB + v3(0, -.028, .025), PUN + v3(.0, .004, -.02), .046, .037); d = smin(d, elipse(Q, TOB + v3(0, .005, .01), v3(.044, .045, .052)), .02); return np.maximum(d, .002 - P[..., 1])
    def guantes(P): Q = _q(P); d = _mano(Q, capsula(Q, MUN + v3(-.002, .075, .004), MUN, .034, .026), 1.16); return d + .0008 * ruido3(P, 60, 75) - .0022 * np.exp(-((Q[..., 1] - MUN[1] - .02) / .004)**2)
    dor = []                                                        # bronce: dos hileras de botones, charreteras y la campanilla
    for y in np.linspace(1.36, 1.88, 7):
        for s in (-1, 1): x = s * (.050 + .035 * (y - 1.36) / .52); dor.append((y, x))
    def frente(y, x): return .02 - (.098 + .030 * np.exp(-((y - 1.82) / .18)**2) + .010 * np.clip((1.42 - y) / .1, 0, 1)) * np.sqrt(max(0, 1 - (x / .20)**2)) - .006
    bot = [(v3(x, y, frente(y, x)), _uni(x * 3, .0, -.35)) for y, x in dor]; CAMP = v3(-.165, 1.17, -.03)
    def bronce(P):
        Q = _q(P); d = np.full(P.shape[:-1], 9.)
        for c, e in bot: d = np.minimum(d, elipse(P, c, v3(.0135, .0135, .0085)))
        for u in np.linspace(-.04, .04, 9): d = np.minimum(d, capsula(Q, HOM + v3(.052, .030, u), HOM + v3(.075, -.035, u * 1.25), .0052, .0045))   # flecos
        d = np.minimum(d, elipse(Q, HOM + v3(.012, .054, 0), v3(.062, .012, .050)))
        d = np.minimum(d, np.maximum(np.abs(np.hypot(Q[..., 0] - .404, P[..., 2] + .012) - .046) - .003, np.abs(np.abs(P[..., 1] - .945) - .036) - .004))
        q = P - CAMP; r = np.hypot(q[..., 0], q[..., 2]); y = q[..., 1]; d = np.minimum(d, np.maximum(np.abs(r - np.interp(-y, [0, .02, .06, .085], [.008, .024, .031, .045])) - .0035, np.abs(y + .043) - .043)); d = np.minimum(d, capsula(P, CAMP, CAMP + v3(0, .055, .0), .006, .009)); return np.minimum(d, elipse(P, CAMP + v3(0, -.088, 0), v3(.010, .010, .010)))
    def negro(P):   # galón del pantalón, cordel de la campanilla y cinturón
        y, z = P[..., 1], P[..., 2]; d = np.hypot(np.clip(np.abs(y - 1.338) - .017, 0, None), np.hypot(P[..., 0] / 1.10, (z - .018) / .90) - .118) - .008
        return np.minimum(d, capsula(P, CAMP + v3(0, .05, 0), v3(-.128, 1.335, -.02), .0035, .0035))

    # la cara: saco de tela relleno, costuras y una sonrisa cosida
    CR = CAB + v3(0, .005, .0); OJ = CR + v3(.036, .016, -.0985); EO = _uni(.30, .02, -1)
    boca = [CR + v3(.066 * np.sin(a), -.066 + .040 * np.sin(a)**2, -.004 - .092 * np.cos(a) + .006 * np.sin(a)**2) for a in np.linspace(-1.15, 1.15, 15)]
    def cara(P):
        Q = _q(P); d = elipse(P, CR + v3(0, .020, .006), v3(.088, .118, .100)); d = smin(d, elipse(P, CR + v3(0, -.070, -.020), v3(.068, .080, .072)), .04); d = smin(d, elipse(Q, CR + v3(.050, -.030, -.060), v3(.026, .022, .026)), .025)
        d = smin(d, capsula(P, CR + v3(0, .002, -.103), CR + v3(0, -.022, -.112), .0085, .0125), .016); d = smin(d, capsula(P, NUC + v3(0, -.12, .01), NUC + v3(0, .05, .015), .038, .044), .03); d = smin(d, elipse(Q, CR + v3(.092, -.004, .008), v3(.010, .028, .017)), .010)
        d = -smin(-d, elipse(Q, OJ + v3(0, 0, .004), v3(.030, .030, .018)), .010)
        for a, b in zip(boca, boca[1:]): d = -smin(-d, capsula(P, a, b, .0062, .0062), .007)
        co = np.abs(P[..., 0] - .004 * np.sin(P[..., 1] * 90)) ; d = d + .0022 * np.exp(-(co / .0022)**2) * (P[..., 1] > CR[1] + .03)          # costura de la frente
        return d + .0010 * ruido3(P, 45, 76) + .0016 * ruido3(P, 16, 77)
    def ojos(P):
        Q = _q(P); d = _disco(Q, OJ, EO, .0245, .0030); q = Q - OJ; h = q @ EO; r = np.linalg.norm(q - h[..., None] * EO, axis=-1); d = np.minimum(d, np.maximum(np.abs(r - .0215) - .0030, np.abs(h - .0035) - .0022))
        U = _uni(1, 0, .30); V = np.cross(EO, U); x, y = np.abs(q @ U), np.abs(q @ V); return -np.minimum(-d, np.hypot(x - .0062, y - .0062) - .0030)
    def hilo(P):    # lo que cierra la boca y sujeta los botones
        Q = _q(P); q = Q - OJ; h = q @ EO; U = _uni(1, 0, .30); V = np.cross(EO, U); d = np.full(P.shape[:-1], 9.)
        for s in (-1, 1): a = OJ + EO * .0042 + U * .0062 * s + V * .0062; b = OJ + EO * .0042 - U * .0062 * s - V * .0062; d = np.minimum(d, capsula(Q, a, b, .0014, .0014))
        for k in range(1, 14): m = boca[k]; o = v3(m[0], 0, m[2] - CR[2]) / np.linalg.norm(m[[0, 2]] - CR[[0, 2]]); i = .0022 * (-1)**k; d = np.minimum(d, capsula(P, m + o * .0036 + v3(i, .0130, 0), m + o * .0036 - v3(i, .0130, 0), .0015, .0015))
        for k in range(4): y = .040 + k * .011; z = -.094 + .9 * max(0, y - .05)**1.6; d = np.minimum(d, capsula(P, CR + v3(-.006, y, z), CR + v3(.006, y + .003, z), .0012, .0012))
        barb = np.minimum(capsula(Q, CR + v3(.086, .055, -.010), CR + v3(.074, -.060, -.026), .0042, .0042), capsula(Q, CR + v3(.074, -.060, -.026), CR + v3(.0, -.148, -.050), .0042, .0042)); return np.minimum(d, barb)
    TP, TG = CR + v3(.012, .118, .010), _uni(.22, 1, -.10)
    def gorra(P): q = P - TP; h = q @ TG; r = np.linalg.norm(q - h[..., None] * TG, axis=-1); return np.maximum(r - .083 - .10 * h, np.abs(h) - .034) - .004 + .0006 * ruido3(P, 60, 78)
    def cinta(P): q = P - TP; h = q @ TG; r = np.linalg.norm(q - h[..., None] * TG, axis=-1); d = np.minimum(np.hypot(r - .0835, h + .030), np.hypot(r - .0905, h - .034)) - .0042; return np.minimum(d, elipse(P, TP + TG * .040, v3(.012, .012, .012)))
    tono = lambda v: .5 + .24 * ruido3(v, 6, 79)
    _termina('botones', [(saco, 0), (pantalon, 2), (zapatos, 4), (guantes, 5), (bronce, 3), (negro, 4)], [(cara, 1), (ojos, 4), (hilo, 4), (gorra, 0), (cinta, 3)], tono, 34000, 22000, corte=2.13, alto=2.60, rigidas=[(lambda v: np.minimum(bronce(v), negro(v)) + 9 * ((np.linalg.norm(v - CAMP, axis=1) > .16)), 0)])


def animador():
    """Traje de fiesta a rayas con pompones, gola de papel y, donde iba la cabeza, el cuello amarrado con una cinta. El globo va aparte (criatura.js)."""
    def tela(P): return .0030 * ruido3(P, 11, 81) + .0010 * ruido3(P, 40, 82)
    def traje(P):
        Q = _q(P); ex, y, z = P[..., 0], P[..., 1], P[..., 2]; a = np.arctan2(z - .01, ex)
        d = elipse(P, PEL + v3(0, -.01, .0), v3(.185, .17, .150)); d = smin(d, elipse(P, v3(0, 1.52, -.012), v3(.170, .20, .150)), .07); d = smin(d, elipse(P, PEC, v3(.185, .23, .130)), .06); d = smin(d, capsula(Q, v3(.04, 1.99, .03), HOM, .066, .066), .05)
        d = smin(d, capsula(Q, HOM, COD, .074, .072), .04); d = smin(d, capsula(Q, COD, MUN + v3(0, .13, 0), .074, .088), .03); d = smin(d, capsula(Q, CAD + v3(.01, 0, 0), ROD, .112, .108), .06); d = smin(d, capsula(Q, ROD, TOB + v3(.0, .15, 0), .106, .112), .03)
        fr = .0075 * np.sin(y * 78 + 2.4 * np.sin(a * 2) + 2.2 * ruido3(P, 6, 83)) * (np.exp(-((y - 1.42) / .06)**2) + np.exp(-((y - .98) / .05)**2) * (np.abs(ex) > .28) + np.exp(-((y - .27) / .06)**2) + .7 * np.exp(-((y - .72) / .08)**2) * (np.abs(ex) < .28))
        return d + fr + tela(P)
    def guantes(P): Q = _q(P); d = _mano(Q, capsula(Q, MUN + v3(-.004, .13, .01), MUN, .036, .028), 1.42); return d + .0008 * ruido3(P, 60, 84)
    def zapatos(P):
        Q = _q(P); d = capsula(Q, TOB + v3(0, -.020, .030), PUN + v3(.012, .010, -.02), .058, .056); d = smin(d, elipse(Q, PUN + v3(.012, .022, -.055), v3(.074, .056, .072)), .03); d = smin(d, capsula(Q, TOB, TOB + v3(0, .10, 0), .046, .050), .02); return np.maximum(d, .002 - P[..., 1])
    pom = [v3(0, y, -.012 - r) for y, r in ((1.86, .118), (1.66, .132), (1.46, .140))] + [PUN + v3(.012, .085, -.045), PUN * [-1, 1, 1] + v3(-.012, .085, -.045)]
    def pompon(P):
        d = np.full(P.shape[:-1], 9.)
        for c in pom: q = np.linalg.norm(P - c, axis=-1); m = q < .09; d = np.where(m, np.minimum(d, q - .034 - .0045 * ruido3(P, 95, 85)), np.minimum(d, q - .040))
        return d
    def gola(P, c=v3(0, 2.045, .022), r0=.215, k=13, e=.038, al=.0):   # papel plisado
        q = P - c; a = np.arctan2(q[..., 2], q[..., 0]); r = np.hypot(q[..., 0], q[..., 2]); u = np.clip(r / r0, 0, 1); y = q[..., 1] - al * u + .03 * u * u - e * u * np.sin(a * k + .6 * np.sin(a * 3)); return np.maximum(np.abs(y) * .55 - .0030, np.maximum(r - r0 - .010 * np.sin(a * 5), .034 - r)) - .0006
    def golas(P):
        Q = _q(P); d = np.minimum(gola(P), gola(P, v3(0, 2.088, .016), .160, 11, .030, .02))
        for y, x, z, r0 in ((.955, .398, -.010, .092), (.215, .118, .015, .118)):
            q = Q - v3(x, y, z); a = np.arctan2(q[..., 2], q[..., 0]); r = np.hypot(q[..., 0], q[..., 2]); u = r / r0; d = np.minimum(d, np.maximum(np.abs(q[..., 1] + .02 * u - .014 * u * np.sin(a * 9)) * .6 - .0026, np.maximum(r - r0, .030 - r)))
        return d
    N0 = NUC + v3(0, .055, .0)
    def cuello(P):   # la piel, retorcida y amarrada como la boca de una bolsa
        a = np.arctan2(P[..., 2] - NUC[2], P[..., 0]); y = P[..., 1]; r = np.interp(y, [2.02, 2.12, 2.20, N0[1], N0[1] + .03, N0[1] + .065], [.056, .050, .036, .0135, .020, .030]); f = np.exp(-((y - N0[1]) / .06)**2)
        d = np.hypot(P[..., 0], P[..., 2] - np.interp(y, [2.02, 2.2], [.03, NUC[2]])) - r * (1 + .16 * f * np.sin(a * 11 + (y - 2.1) * 26)); return np.maximum(d * .8, np.maximum(2.0 - y, y - N0[1] - .062)) + .0006 * ruido3(P, 70, 86)
    def cinta(P):
        q = P - N0; d = np.hypot(np.hypot(q[..., 0], q[..., 2]) - .0155, np.clip(np.abs(q[..., 1]) - .006, 0, None)) - .0042
        for s in (-1, 1):   # moño y dos colas largas
            E = np.array([1, 1, .42]); R = P * E; f = lambda t: (N0 + v3(s * (.040 - .040 * np.cos(t)), .021 * np.sin(t) + .006 * (1 - np.cos(t)), -.019 - .008 * np.sin(t))) * E      # cinta ancha y delgada
            for i in range(12): d = np.minimum(d, capsula(R, f(i * .5236), f((i + 1) * .5236), .0062, .0062))
            g = lambda i: (N0 + v3(s * (.004 + .009 * i), -.020 * i, -.022 - .013 * i + .005 * np.sin(i * 2 + s))) * E
            for i in range(7): d = np.minimum(d, capsula(R, g(i), g(i + 1), .0062, .0066))
        return d
    tono = lambda v: .5 + .26 * ruido3(v, 6, 87)
    _termina('animador', [(traje, 0), (guantes, 1), (zapatos, 2), (pompon, 3), (golas, 5)], [(cuello, 1), (cinta, 4), (golas, 5)], tono, 40000, 9000, corte=2.125, alto=2.36)


if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True)
    for x in (sys.argv[1:] or ['inquilino', 'mano']): globals()[x]()
