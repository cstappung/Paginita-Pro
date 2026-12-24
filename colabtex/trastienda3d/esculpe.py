"""Formas orgánicas de Trastienda por campos de distancia: el Inquilino y la
   mano con la linterna.  python esculpe.py [inquilino|mano]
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


if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True)
    for x in (sys.argv[1:] or ['inquilino', 'mano']): globals()[x]()
