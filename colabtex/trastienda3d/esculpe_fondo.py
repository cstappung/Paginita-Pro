"""Las criaturas de los niveles 6 (el Camillero) y 7 (la Rastrera) de Trastienda.
   python esculpe_fondo.py [camillero|rastrera] → juegos/trastienda/mod/<x>.bin + .json
   El Camillero comparte huesos con el Inquilino (criatura.js lo mueve igual).
   La Rastrera anda en cuatro patas: huesos con los mismos nombres y otra postura
   de reposo; la mueve colabtex/src/trastienda/fondo/bestias.js. Canal g: el
   material (n × 48 + 24), como en esculpe.py."""
import os, sys
import numpy as np
import esculpe
from esculpe import (CAB, CAD, COD, CUE, HOM, MUN, NUC, PEC, PEL, PUN, ROD, SAL, TOB, _caja, _disco, _mano, _q, _termina, _uni,
                     capsula, elipse, guarda, huesos, malla, oclusion, reduce, ruido3, smin, v3)


def camillero():
    """Túnica clínica larguísima, delantal de goma, gorro, mascarilla y un espejo de médico donde irían los ojos."""
    def paño(P): return .0018 * ruido3(P, 20, 91) + .0007 * ruido3(P, 66, 92)
    def tunica(P):
        Q = _q(P); ex, y, z = P[..., 0], P[..., 1], P[..., 2]; a = np.arctan2(z - .01, ex)
        d = elipse(P, PEL + v3(0, .02, .005), v3(.150, .14, .112)); d = smin(d, capsula(P, v3(0, 1.36, .02), v3(0, 1.62, .032), .112, .120), .05); d = smin(d, elipse(P, PEC, v3(.186, .235, .128)), .05); d = smin(d, capsula(Q, v3(.04, 2.0, .03), HOM, .064, .062), .05)
        d = smin(d, capsula(Q, HOM, COD + v3(0, .10, 0), .066, .064), .035)                                  # manga corta y ancha
        t = np.clip((1.34 - y) / .56, 0, 1); ra = np.hypot(ex / 1.10, (z - .012) / .84); fal = np.maximum(np.abs(ra - .132 - .055 * t - .007 * np.sin(a * 9 + 2 * ruido3(P, 3, 93)) * t) - .006, np.maximum(.80 - y, y - 1.36)); d = smin(d, fal - .002, .025)
        d = smin(d, np.maximum(np.abs(np.hypot(ex / 1.05, (z - .012) / .98) - .060) - .006, np.abs(y - 2.05) - .040) - .004, .015)
        pl = .0045 * np.sin(y * 84 + 2.2 * ruido3(P, 6, 94)) * np.exp(-((y - 1.42) / .09)**2) + .0035 * np.sin(y * 60 + a * 3) * np.exp(-((y - 1.05) / .2)**2)
        return d + pl + paño(P)
    def piel(P):
        Q = _q(P); d = capsula(Q, HOM + (COD - HOM) * .5, COD, .042, .034); d = smin(d, capsula(Q, COD, MUN + v3(0, .10, 0), .036, .024), .02); d = smin(d, elipse(Q, COD + (MUN - COD) * .25, v3(.039, .12, .037)), .03)
        for s in (.010, -.012): d = smin(d, capsula(Q, COD + v3(s, -.08, -.022), MUN + v3(s * .5, .10, -.018), .0055, .0045), .008)          # tendones
        return d + .0014 * ruido3(P, 30, 95)
    def pantalon(P):
        Q = _q(P); y = P[..., 1]; d = capsula(Q, CAD, ROD, .080, .060); d = smin(d, capsula(Q, ROD, TOB + v3(0, .075, 0), .058, .056), .03)
        return np.maximum(d, .125 - y) + .0040 * np.sin(y * 80 + 2 * ruido3(P, 7, 96)) * (np.exp(-((y - .70) / .06)**2) + np.exp(-((y - .19) / .06)**2)) + paño(P)
    def negro(P):   # zuecos, y las tiras del delantal
        Q = _q(P); d = capsula(Q, TOB + v3(0, -.028, .030), PUN + v3(.0, .010, .0), .050, .046); d = smin(d, elipse(Q, TOB + v3(0, .0, .015), v3(.047, .045, .054)), .02); d = np.maximum(d, .002 - P[..., 1])
        y, z = P[..., 1], P[..., 2]; r = np.hypot(P[..., 0] / 1.10, (z - .015) / .84); return np.minimum(d, np.maximum(np.abs(r - .142) - .004, np.abs(y - 1.36 - .02 * np.sin(P[..., 0] * 8)) - .012))
    def goma(P):    # guantes hasta medio brazo, delantal y mascarilla no
        Q = _q(P); g = _mano(Q, capsula(Q, MUN + v3(-.004, .15, .008), MUN, .036, .028), 1.20); g = smin(g, np.hypot(np.hypot(*np.moveaxis((Q - MUN - v3(-.005, .155, .008))[..., [0, 2]], -1, 0)) - .036, Q[..., 1] - MUN[1] - .155) - .005, .004)
        ex, y, z = P[..., 0], P[..., 1], P[..., 2]; an = .105 + .055 * np.clip((1.80 - y) / .5, 0, 1); fr = .02 - np.sqrt(np.clip(1 - (ex / .235)**2, 0, 1)) * (.142 + .014 * np.exp(-((y - 1.82) / .16)**2) + .045 * np.clip((1.34 - y) / .6, 0, 1)) - .004 * np.sin(ex * 40 + y * 5)
        return np.minimum(g, np.maximum(np.maximum(np.abs(z - fr) - .0045, np.abs(ex) - an), np.maximum(.72 - y, y - 1.90)) - .0015) + .0007 * ruido3(P, 50, 97)
    def metal(P):   # reloj de enfermero, llaves y tijeras colgando del delantal
        d = _disco(P, v3(-.085, 1.74, -.138), _uni(-.2, .1, -1), .022, .006); d = np.minimum(d, capsula(P, v3(-.085, 1.80, -.128), v3(-.085, 1.76, -.137), .004, .004))
        for k, x in enumerate((.108, .118, .100)): d = np.minimum(d, capsula(P, v3(x, 1.33, -.128), v3(x + .006 * k, 1.20 - .015 * k, -.140), .0045, .0035)); d = np.minimum(d, elipse(P, v3(x + .006 * k, 1.195 - .015 * k, -.141), v3(.010, .014, .004)))
        return d
    CR = CAB + v3(0, .005, 0); ESP = CR + v3(-.026, .032, -.128); EJ = _uni(-.10, .08, -1)
    def cara(P):
        Q = _q(P); d = elipse(P, CR + v3(0, .020, .006), v3(.080, .118, .100)); d = smin(d, elipse(P, CR + v3(0, -.080, -.022), v3(.056, .080, .066)), .04); d = smin(d, elipse(Q, CR + v3(.050, -.028, -.058), v3(.020, .018, .024)), .02)
        d = -smin(-d, elipse(Q, CR + v3(.034, .012, -.098), v3(.021, .018, .030)), .009); d = smin(d, capsula(P, NUC + v3(0, -.12, .01), NUC + v3(0, .05, .015), .036, .042), .03); d = smin(d, elipse(Q, CR + v3(.086, -.012, .008), v3(.009, .032, .018)), .010)
        for k in range(3): d = d + .0016 * np.exp(-((P[..., 1] - CR[1] - .052 - k * .010) / .0016)**2)          # arrugas de la frente
        return d + .0010 * ruido3(P, 45, 98)
    def mascara(P): # mascarilla de tela: tensa, mojada donde respira, con la mandíbula demasiado larga debajo
        q = P - (CR + v3(0, -.070, -.036)); d = np.abs(elipse(P, CR + v3(0, -.074, -.030), v3(.068, .092, .082))) - .0035; d = np.maximum(d, np.maximum(P[..., 1] - CR[1] + .012 + .10 * np.abs(P[..., 0]), P[..., 2] - CR[2] - .010))
        pl = sum(.0022 * np.exp(-((q[..., 1] - y + .10 * np.abs(q[..., 0])) / .0030)**2) for y in (.030, .010, -.010, -.030)); tira = np.minimum(capsula(_q(P), CR + v3(.066, -.030, -.040), CR + v3(.092, .020, .020), .0032, .0032), capsula(_q(P), CR + v3(.060, -.095, -.030), CR + v3(.070, -.080, .050), .0032, .0032))
        return np.minimum(d - pl, tira) + .0006 * ruido3(P, 70, 99)
    def gorro(P): d = np.abs(elipse(P, CR + v3(0, .050, .016), v3(.098, .112, .118))) - .004; return np.maximum(d, CR[1] + .062 - .10 * (P[..., 2] - CR[2]) - P[..., 1]) + .0030 * np.sin(np.arctan2(P[..., 2] - CR[2], P[..., 0]) * 22) * np.exp(-((P[..., 1] - CR[1] - .070) / .02)**2) + .0012 * ruido3(P, 30, 100)
    def espejo(P):  # cóncavo, con un hoyo al medio
        d = _disco(P, ESP, EJ, .050, .0035); bola = np.linalg.norm(P - ESP - EJ * .150, axis=-1) - .1485; d = np.maximum(d, -bola); hoyo = _disco(P, ESP, EJ, .0075, .03); return np.maximum(d, -hoyo)
    def aro(P): q = P - ESP; h = q @ EJ; r = np.linalg.norm(q - h[..., None] * EJ, axis=-1); d = np.hypot(r - .050, h) - .0042; ex, y, z = P[..., 0], P[..., 1] - CR[1] - .060, P[..., 2] - CR[2]; ban = np.maximum(np.abs(np.hypot(ex / .92, (z - .010) / 1.10) - .101) - .003, np.abs(y - .02) - .009); return np.minimum(d, np.minimum(ban, capsula(P, ESP + v3(0, .050, .004), CR + v3(-.02, .082, -.096), .005, .005)))
    tono = lambda v: .5 + .24 * ruido3(v, 6, 101)
    _termina('camillero', [(tunica, 0), (piel, 1), (pantalon, 0), (negro, 4), (goma, 2), (metal, 3)], [(cara, 1), (mascara, 5), (gorro, 0), (espejo, 3), (aro, 4)], tono, 36000, 22000, corte=2.13, alto=2.60)


# ---------------------------------------------------------------- la Rastrera
# De la punta de los dedos a los pies, 1,9 m. Mira hacia −z, con la cara a un palmo del piso.
A = dict(pel=v3(0, .60, .46), lum=v3(0, .66, .20), pec=v3(0, .62, -.12), cue=v3(0, .60, -.34), nuc=v3(0, .52, -.50), cab=v3(0, .40, -.66),
         hom=v3(.20, .60, -.26), cod=v3(.45, .74, -.24), mun=v3(.40, .115, -.50), pal=v3(.40, .060, -.585),
         cad=v3(.115, .58, .46), rod=v3(.42, .76, .30), tob=v3(.40, .095, .60), pun=v3(.44, .032, .44))


def _garra():
    o = []
    for k in range(5):
        if k < 4: b = A['pal'] + v3(-.042 + .028 * k, -.004, -.030); g = (-.30 + .20 * k); l = [.080, .094, .092, .074][k]; m = b + v3(np.sin(g) * l, .012, -np.cos(g) * l); p = m + v3(np.sin(g) * l * .9, -.046, -np.cos(g) * l * .9)
        else: b = A['pal'] + v3(-.040, .0, .020); m = b + v3(-.055, .004, -.030); p = m + v3(-.030, -.034, -.034)
        o.append((b, m, p))
    return o


def rastrera():
    D = _garra(); rd = np.random.default_rng(7); C = A['cab']; EJ = _uni(0, -.62, -1); ARR = np.cross(v3(1, 0, 0), EJ); ARR = ARR if ARR[1] > 0 else -ARR
    def en(P): q = P - C; return np.stack([q[..., 0], q @ ARR, q @ -EJ], -1)          # la cabeza derecha: x, arriba, atrás
    HO = lambda s, k: v3(s * .0135, -.010 - .004 * k, -.118)
    def cuerpo(P, fina=False):
        Q = _q(P); d = elipse(P, A['pel'] + v3(0, -.01, .0), v3(.125, .095, .115)); d = smin(d, capsula(P, A['pel'], A['lum'], .072, .066), .05); d = smin(d, capsula(P, A['lum'], A['pec'], .070, .085), .05)
        d = smin(d, elipse(P, A['pec'] + v3(0, -.02, -.02), v3(.150, .118, .200)), .05); d = smin(d, capsula(Q, v3(.04, .62, -.30), A['hom'], .055, .050), .05); d = smin(d, capsula(P, A['cue'], A['nuc'], .052, .046), .05)
        d = -smin(-d, elipse(P, v3(0, .50, .16), v3(.085, .075, .13)), .05)                 # la guata metida
        for k in range(8):                                                                    # costillas
            z = .10 - .052 * k; r = np.hypot(P[..., 0] / (.128 + .022 * np.sin(k / 7 * np.pi)), (P[..., 1] - .60) / (.100 + .014 * np.sin(k / 7 * np.pi))); s = np.hypot((r - 1.0) * .125, P[..., 2] - z - .05 * (P[..., 1] - .60) / .1) - .0065; d = smin(d, np.where(P[..., 1] > .70, s + .02, s), .022)
        for k in range(17): z = .52 - .056 * k; y = np.interp(z, [-.50, -.34, -.12, .20, .46, .55], [.575, .665, .725, .738, .690, .655]); d = smin(d, elipse(P, v3(0, y, z), v3(.013, .021, .016)), .016)          # el espinazo
        d = smin(d, capsula(Q, A['hom'], A['cod'], .046, .032), .035); d = smin(d, elipse(Q, A['cod'] + v3(0, .006, 0), v3(.034, .036, .036)), .02); d = smin(d, capsula(Q, A['cod'], A['mun'], .033, .021), .02); d = smin(d, elipse(Q, A['cod'] + (A['mun'] - A['cod']) * .25, v3(.036, .10, .038)), .03)
        d = smin(d, capsula(Q, A['cad'], A['rod'], .068, .042), .045); d = smin(d, elipse(Q, A['rod'] + v3(0, .008, 0), v3(.043, .042, .046)), .025); d = smin(d, capsula(Q, A['rod'], A['tob'], .040, .024), .02); d = smin(d, elipse(Q, A['rod'] + (A['tob'] - A['rod']) * .3, v3(.040, .12, .044)), .03)
        d = smin(d, capsula(Q, A['tob'] + v3(0, -.03, .01), A['pun'], .032, .026), .03)
        for k in range(5): a = A['pun'] + v3(-.034 + .017 * k, -.004, .004); d = smin(d, capsula(Q, a, a + v3((k - 2) * .004, -.012, -.050 + .004 * k), .012, .009), .008)
        d = smin(d, elipse(Q, A['pal'] + v3(0, .002, .0), v3(.052, .022, .056)), .022)
        for b, m, p in D: d = smin(d, capsula(Q, b, m, .0150, .0120), .010); d = smin(d, elipse(Q, m, v3(.0145, .0145, .0145)), .006); d = smin(d, capsula(Q, m, p, .0120, .0060), .006)
        h = en(P); d = smin(d, cabeza(h), .04) if not fina else np.minimum(d, 9.)
        return d + .0020 * ruido3(P, 30, 111) + .0026 * ruido3(P, 11, 112)
    def cabeza(h):  # cráneo largo, sin cuencas: la piel pasa de largo. Todo es nariz y boca
        q = h.copy(); q[..., 0] = np.abs(q[..., 0]); d = elipse(h, v3(0, .034, .018), v3(.074, .078, .108)); d = smin(d, elipse(h, v3(0, -.028, -.040), v3(.050, .058, .078)), .04); d = smin(d, elipse(q, v3(.050, .000, -.030), v3(.020, .016, .030)), .02)
        d = smin(d, elipse(h, v3(0, -.006, -.098), v3(.034, .022, .030)), .02); d = smin(d, elipse(q, v3(.019, -.012, -.110), v3(.014, .015, .018)), .010)          # hocico chato
        d = -smin(-d, elipse(q, v3(.0145, -.012, -.128), v3(.0075, .013, .026)), .004)                                                                              # ollares
        d = -smin(-d, elipse(q, v3(.032, .026, -.080), v3(.018, .009, .016)), .014)                                                                                 # donde hubo ojos, un pliegue
        d = -smin(-d, elipse(h, v3(0, -.064, -.070), v3(.034 , .016, .058)), .005); return smin(d, elipse(q, v3(.074, .012, .024), v3(.007, .024, .014)), .008)
    dien = [(v3(.030 * np.sin(a), s * .013 - .064, -.070 - .046 * np.cos(a)), rd.uniform(.9, 1.35), s) for s in (1, -1) for a in np.linspace(-1.25, 1.25, 11)]
    def testa(P): h = en(P); d = cabeza(h); d = smin(d, capsula(P, A['cue'] + v3(0, .0, .02), A['nuc'], .050, .046), .035); return d + .0009 * ruido3(P, 60, 113) + .0016 * ruido3(P, 22, 114) + .0012 * np.sin(h[..., 1] * 300) * np.exp(-((np.abs(h[..., 0]) - .03) / .014)**2 - ((h[..., 2] + .085) / .02)**2)
    def dientes(P):
        h = en(P); d = np.full(P.shape[:-1], 9.)
        for c, g, s in dien: d = np.minimum(d, elipse(h, c, v3(.0036, .0105 * g, .0034)))
        return d
    # Pelo: mechones largos y mojados que nacen en la nuca y barren el piso
    me = []
    for k in range(46):
        a = rd.uniform(-1.5, 1.5); z = rd.uniform(-.03, .085); h0 = v3(.071 * np.sin(a), .034 + .074 * np.cos(a), z); p0 = C + v3(1, 0, 0) * h0[0] + ARR * h0[1] - EJ * h0[2]; la = rd.uniform(.16, .34); s = np.sign(h0[0]) or 1
        p1 = p0 + v3(s * rd.uniform(.02, .05), rd.uniform(-.02, .02), rd.uniform(-.03, .05)); p2 = v3(p1[0] + s * rd.uniform(.0, .045), max(.02, p1[1] - la * .6), p1[2] + rd.uniform(-.03, .06)); p3 = v3(p2[0] + s * rd.uniform(-.02, .03), max(.012, p2[1] - la * .5), p2[2] + rd.uniform(-.02, .05)); me.append((p0, p1, p2, p3))
    def pelo(P):
        d = np.full(P.shape[:-1], 9.)
        for a, b, c, e in me: d = np.minimum(d, np.minimum(np.minimum(capsula(P, a, b, .0062, .0068), capsula(P, b, c, .0068, .0050)), capsula(P, c, e, .0050, .0018)))
        d = np.minimum(d, np.maximum(np.abs(cabeza(en(P)) - .003) - .004, .040 - en(P)[..., 1] - .5 * en(P)[..., 2] + .0)); return d + .0014 * np.sin(P[..., 0] * 420 + P[..., 2] * 160)
    # El delantal del supermercado, hecho tiras, que arrastra por debajo
    def tela(P):
        ex, y, z = P[..., 0], P[..., 1], P[..., 2]; u = np.clip((z + .28) / .70, 0, 1); cae = .60 - .125 - .03 * np.sin(u * 3.1) - .05 * u; o = .012 * np.sin(ex * 34 + z * 9) + .010 * np.sin(z * 26)
        d = np.maximum(np.abs(y - cae + .9 * np.clip(np.abs(ex) - .085, 0, None)**1.2 * -1 + o) - .0045, np.maximum(np.abs(ex) - .150 + .03 * np.sin(z * 31), np.abs(z - .04) - .30 + .05 * np.sin(ex * 47)))
        for x, z0, l, an in ((-.09, .12, .34, .030), (.03, .20, .40, .036), (.11, .02, .28, .026), (-.02, -.08, .26, .024)): d = np.minimum(d, np.maximum(np.maximum(np.abs(z - z0 - .02 * np.sin(y * 20)) - .004, np.abs(ex - x - .02 * np.sin(y * 14)) - an * np.clip((y - .46 + l + .02) / .1, .2, 1)), np.abs(y - .46 + l / 2) - l / 2))
        cin = np.maximum(np.abs(np.hypot(ex / .092, (y - .635) / .098) - 1) * .09 - .005, np.abs(z - .22) - .016); return np.minimum(d, cin) - .001
    def unas(P):
        Q = _q(P); d = np.full(P.shape[:-1], 9.)
        for b, m, p in D: u = (p - m) / np.linalg.norm(p - m); d = np.minimum(d, capsula(Q, p - u * .008 + v3(0, .003, 0), p + u * .020 + v3(0, -.004, 0), .0056, .0016))
        return d
    tono = lambda v: .5 + .26 * ruido3(v, 6, 115)
    def pieza(fs, lo, hi, paso, n, filtro=None):
        f = lambda P: np.minimum.reduce([g(P) for g, _ in fs]); v, no, t = malla(f, lo, hi, paso)
        if filtro is not None: ok = filtro(v); t = t[ok[t].any(1)]; us = np.unique(t); m = np.zeros(len(v), int); m[us] = np.arange(len(us)); v, no, t = v[us], no[us], m[t]
        ma = np.array([m for _, m in fs])[np.stack([g(v) for g, _ in fs], 1).argmin(1)]; ao = oclusion(f, v, no); return reduce(v, no, np.stack([ao, (ma * 48 + 24) / 255, np.clip(tono(v), 0, 1)], 1), t, n)
    CA = lambda v: np.linalg.norm(v - C, axis=1); lejos = lambda v: en(v)[:, 2] > .020
    P1 = pieza([(cuerpo, 0), (tela, 1), (unas, 4)], v3(-.66, -.01, -.86), v3(.66, .86, .78), .0062, 40000, lambda v: ~((en(v)[:, 2] < .045) & (CA(v) < .19) & (np.abs(v[:, 0]) < .12)))
    P2 = pieza([(testa, 0), (dientes, 3), (pelo, 2)], C - v3(.18, .42, .20), C + v3(.18, .20, .30), .0027, 26000); print('rastrera esculpida')
    v, n, col = (np.concatenate([a, b]) for a, b in zip(P1[:3], P2[:3])); t = np.concatenate([P1[3], P2[3] + len(P1[0])]); nc = len(P1[0])
    k = np.round((col[:, 1] * 255 - 24) / 48).astype(int); f = np.sort(k[t], 1)[:, 1]; par = np.stack([t.ravel(), np.repeat(f, 3)], 1); u, inv = np.unique(par, axis=0, return_inverse=True); de = u[:, 0]; v, n, col, t = v[de], n[de], col[de].copy(), inv.reshape(-1, 3); col[:, 1] = (u[:, 1] * 48 + 24) / 255
    L = lambda p, s: v3(p[0] * s, p[1], p[2]); H = [('pelvis', -1, A['pel'], A['lum'], .10, .07), ('lumbar', 0, A['lum'], A['pec'], .08, .11), ('pecho', 1, A['pec'], A['cue'], .13, .10), ('cuello', 2, A['cue'], A['nuc'], .055, .05), ('cabeza', 3, A['nuc'] + EJ * .03, C + EJ * .05, .06, .09)]
    for s, l in ((1, 'I'), (-1, 'D')):
        b0 = len(H); H += [('brazo' + l, 2, L(A['hom'], s), L(A['cod'], s), .046, .033), ('ante' + l, b0, L(A['cod'], s), L(A['mun'], s), .034, .022), ('mano' + l, b0 + 1, L(A['mun'], s), L(A['pal'], s), .03, .045)]
        for i, (b, m, p) in enumerate(D): H += [(f'dedo{i}{l}', b0 + 2, L(b, s), L(m, s), .012, .01), (f'punta{i}{l}', len(H), L(m, s), L(p, s), .01, .005)]
        b1 = len(H); H += [('muslo' + l, 0, L(A['cad'], s), L(A['rod'], s), .07, .043), ('pierna' + l, b1, L(A['rod'], s), L(A['tob'], s), .04, .025), ('pie' + l, b1 + 1, L(A['tob'], s), L(A['pun'], s), .034, .03)]
    idx, w = huesos(v, H, 3.2); cb = de >= nc; q = np.clip((.075 - en(v)[:, 2]) / .07, 0, 1) * cb; q = np.where(cb & (np.abs(u[:, 1] - 2) < .5), 1, q); w = w * (1 - q[:, None]); kk = np.where((idx == 4).any(1), (idx == 4).argmax(1), 3)
    for i in np.flatnonzero(q > 0): w[i, kk[i]] += q[i]; idx[i, kk[i]] = 4
    te = (~cb) & (u[:, 1] == 1); idx[te] = [1, 0, 2, 0]; z = np.clip((v[te, 2] + .1) / .45, 0, 1); w[te] = np.stack([1 - np.abs(z - .5), np.clip(z - .5, 0, 1), np.clip(.5 - z, 0, 1), 0 * z], 1)
    w /= w.sum(1, keepdims=True); guarda('rastrera', v, n, col, t, idx, w, {'huesos': [[h[0], h[1], [round(float(x), 4) for x in h[2]]] for h in H]})


if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True)
    for x in (sys.argv[1:] or ['camillero', 'rastrera']): globals()[x]()
