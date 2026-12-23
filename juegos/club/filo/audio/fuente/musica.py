"""Las tres canciones de FILO, cada una en tres capas que suenan a la vez.

  base     lo que late siempre: bajo, colchón y pulso (de pie, en el menú)
  bateria  entra al correr: batería completa y bajo gruñón
  furia    entra a toda velocidad o cortando: arpegio, melodía y golpes

  python musica.py [nombre…]   escribe ../<cancion>-<capa>.mp3 y canciones.json

Las melodías son propias. Todas viven en re, para que el metal de la espada
(afinado en re y la) calce con cualquiera.
"""
import json
import subprocess
import sys
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from sinte import *
import sinte

AQUI = Path(__file__).parent
COLCHON = .12          # s de lazo repetido a cada lado (tapa el relleno del mp3)
CAPAS = ('base', 'bateria', 'furia')


class Cancion:
    def __init__(s, bpm, compases):
        s.bpm, s.compases = bpm, compases
        s.n = int(round(compases * 240 / bpm * SR))
        s.p = s.n / (compases * 16)            # muestras por semicorchea

    def pista(s):
        return Pista(s.n)

    def t(s, compas, paso=0):
        return (compas * 16 + paso) * s.p

    def dur(s, pasos):
        return int(pasos * s.p)


def linea(c, notas, dibuja, *a, **k):
    """notas = [(paso absoluto, pasos, nota, fuerza)]"""
    P = c.pista()
    for t, d, n, v in notas:
        P.pon(t * c.p, dibuja(hz(n), c.dur(d), v, *a, **k), v)
    return P.x


def tira(ini, grupos):
    """[(pasos, nota|None, fuerza?)…] seguidos desde `ini`."""
    r, t = [], ini
    for g in grupos:
        if g[1] is not None:
            r.append((t, g[0], g[1], g[2] if len(g) > 2 else 1))
        t += g[0]
    return r


# ---------- instrumentos ----------
def colchon(c, acordes, corte=(500, 1500), voces=7, forma='sierra'):
    """acordes = [(compás, compases, [notas])]"""
    P = c.pista()
    for comp, largo, notas in acordes:
        n = c.dur(largo * 16) + int(.25 * SR)
        for k, m in enumerate(notas):
            y = super_sierra(hz(m), n, voces, 17)
            P.pon(c.t(comp), bordes(y, .09, .3) / np.sqrt(len(notas)))
    lfo = .5 - .5 * np.cos(2 * np.pi * np.arange(c.n) / c.n * c.compases / 8)
    return filtro(np.tile(P.x, 2), np.tile(corte[0] * (corte[1] / corte[0]) ** lfo, 2), .9)[:, c.n:]


def bajo_pulso(f, n, v, abre=900, cola=.09):
    m = n + int(.02 * SR)
    y = sierra(f, m, 0.) * .6 + cuadrada(f, m, .5) * .5 + sierra(f * 1.006, m) * .4
    y = escalera(y * 1.1, 90 + abre * v * cae(m, cola), 1.7)
    return bordes(y * adsr(m, .002, .12, .45, .02), .001, .015)


def sub(f, n, v):
    y = seno(f, n) + .16 * seno(2 * f, n)
    return bordes(satura(y, 1.3), .004, .02)


VOCAL = {'o': (420, 800), 'a': (760, 1250), 'e': (480, 1900), 'i': (300, 2300), 'u': (320, 650)}


def grunido(f, n, v, vocales='oa', giros=1.0, k=3.2):
    """Bajo gruñón: sierras gordas, saturación y dos formantes que «hablan»."""
    t = np.arange(n) / n
    f = curva(f, n)
    y = sierra(f, n) + sierra(f * 1.011, n) + sierra(f * .989, n) + .8 * cuadrada(f * .5, n)
    y = satura(y * .5, k)
    u = .5 - .5 * np.cos(2 * np.pi * t * giros)
    a, b = VOCAL[vocales[0]], VOCAL[vocales[-1]]
    f1, f2 = (a[i] * (b[i] / a[i]) ** u for i in (0, 1))
    z = filtro(y, f1, 3.0, 'banda') * 1.5 + filtro(y, f2, 4.0, 'banda') * 1.2
    z += filtro(y, 300 + 2600 * u ** 2, 1.1) * .45
    z = satura(z * 1.3, 2.2)
    return bordes(z * adsr(n, .004, .3, .85, .03), .003, .02)


def punteo(f, n, v, corte=5200, cola=.11, cents=16):
    """Suena una octava bajo lo escrito y con poco brillo: arriba parecía un juego de fichas."""
    m = max(n, int(.28 * SR))
    y = super_sierra(f / 2, m, 5, cents)
    y = filtro(y, 260 + .45 * corte * v * cae(m, cola), .9)
    return bordes(y * cae(m, cola * 1.7), .001, .03)


def solista(f, n, v, corte=4600):
    m = n + int(.05 * SR)
    t = np.arange(m) / SR
    vib = 1 + .0045 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .16) / .2, 0, 1)
    glis = 2 ** (-.7 / 12 * np.exp(-t / .018))
    y = .45 * super_sierra(f * vib * glis, m, 5, 13, .7) + super_sierra(f * vib * glis / 2, m, 7, 15, .8)
    y = filtro(satura(y * .6, 1.8), 500 + .42 * corte * (.55 + .45 * cae(m, .2)), .8)
    return bordes(y * adsr(m, .006, .25, .75, .06), .002, .03)


def pinchazo(f, n, v):
    m = max(n, int(.3 * SR))
    y = sum(super_sierra(f * r, m, 7, 22) for r in (1, 1.5, 2)) / 1.8
    y = filtro(satura(y, 1.6), 350 + 3200 * cae(m, .09), .9)
    return bordes(y * adsr(m, .001, .14, .25, .06), .0008, .03)


def coro(f, n, v, vocal='a'):
    m = n + int(.3 * SR)
    y = super_sierra(f, m, 7, 20) + .35 * np.stack([filtro(ruido(m), 2500, .7, 'banda')] * 2)
    a = VOCAL[vocal]
    y = filtro(y, a[0], 4, 'banda') * 1.3 + filtro(y, a[1], 5, 'banda') + .3 * filtro(y, 2900, 5, 'banda')
    return bordes(y * adsr(m, .05, .3, .8, .25), .02, .1)


def campana_metal(f, n, v):
    m = max(n, int(.9 * SR))
    y = sum(g * seno(f * r, m, sinte.rng.random()) * cae(m, d)
            for r, g, d in ((1, 1, .35), (2.76, .6, .2), (5.4, .35, .12), (8.93, .25, .06), (2.0, .3, .3)))
    return bordes(y, .0008, .05)


# ---------- batería ----------
def ritmo(c, juego, patrones):
    """patrones = {instrumento: función(compás) → [(paso, fuerza)]}"""
    P = {k: c.pista() for k in patrones}
    golpes = []
    for comp in range(c.compases):
        for k, f in patrones.items():
            for t, v in f(comp) or ():
                y = juego[k]
                y = y[sinte.rng.integers(len(y))] if isinstance(y, list) else y
                pan = {'hat': .22, 'tic': -.3, 'ride': -.25, 'guira': .35, 'alto': .4, 'medio': -.1, 'grave': -.4}.get(k, 0)
                P[k].pon(c.t(comp, t), y, v * (1 + sinte.rng.uniform(-.06, .06)), pan)
                if k == 'bombo' and v > .6:
                    golpes.append(c.t(comp, t))
    return P, golpes


def juego_bateria():
    return dict(
        bombo=bombo(), caja=caja(), palmas=palmas(), fantasma=[caja(.12, 215, .035, 1.2) * .8 for _ in range(4)],
        hat=[plato(.06, .018, rng_ * 1.0) for rng_ in (1, 1.03, .98, 1.01)], tic=[plato(.03, .008, r, .8) for r in (1.2, 1.27, 1.15)],
        abierto=plato(.34, .11, .97), ride=[plato(.4, .12, r, 1.5) * .6 for r in (.78, .8)],
        guira=[plato(.09, .03, r, .1) for r in (.6, .66, .62)], choque=choque(),
        grave=[tambor(92, .36), tambor(94, .36)], medio=[tambor(138, .28), tambor(141, .28)], alto=[tambor(205, .2, 1.8, .4), tambor(209, .2, 1.8, .4)])


def pega(x, k=1.5):
    """Pegamento de batería: compresión suave más saturación en paralelo."""
    return .6 * x + .5 * np.tanh(x * k)


# ---------- 1 · Nunca pares (drum and bass oscuro, re menor) ----------
def nunca_pares():
    c = Cancion(174, 32)
    D, F_, G, A, B, C = 38, 41, 43, 45, 46, 48
    raiz = [D, D, B - 12, C - 12, D, F_ - 12 + 12, G - 12, A - 12] * 4
    tri = {D: (0, 3, 7), B - 12: (0, 4, 7), C - 12: (0, 4, 7), F_: (0, 4, 7), G - 12: (0, 3, 7), A - 12: (0, 4, 7)}
    J = juego_bateria()
    sec = lambda b: b // 8

    def p_bombo(b):
        if sec(b) == 2:
            return [(0, 1), (10, .8)] if b % 2 else [(0, 1), (3, .5)]
        r = [(0, 1), (10, .95)]
        if b % 4 == 3:
            r.append((13, .7))
        return r

    def p_caja(b):
        if sec(b) == 2 and b % 8 < 6:
            return [(8, 1)]
        if b % 8 == 7:
            return [(4, 1), (12, 1), (13, .5), (14, .7), (15, .9)]
        return [(4, 1), (12, 1)]
    patr = dict(
        bombo=p_bombo, caja=p_caja, palmas=lambda b: [(4, .3), (12, .3)] if sec(b) in (1, 3) else None,
        fantasma=lambda b: [(7, .28), (9, .36), (15, .24)] if sec(b) != 2 else [(14, .2)],
        hat=lambda b: [(k, .34 if k % 4 == 2 else (.2 if k % 2 == 0 else .11)) for k in range(16) if sec(b) != 2 or k % 2 == 0],
        abierto=lambda b: [(6, .2), (14, .24)] if sec(b) in (1, 3) else [(14, .2)],
        ride=lambda b: [(k, .28) for k in range(0, 16, 4)] if sec(b) == 3 else None,
        choque=lambda b: [(0, .3)] if b % 8 == 0 else None)
    R, golpes = ritmo(c, J, patr)
    # el bombo «fantasma» también hace respirar la base cuando la batería calla
    g = bombea(c.n, golpes + [c.t(b, 4) for b in range(32)] + [c.t(b, 12) for b in range(32)], .5, .09)
    gb = bombea(c.n, golpes, .8, .1)

    # base
    col = colchon(c, [(b, 1, [raiz[b] + 24 + i for i in tri[raiz[b]]] + [raiz[b] + 12]) for b in range(32)], (420, 1500))
    ob = [(b * 16 + k, 1, raiz[b] + (12 if k % 8 == 6 or k % 16 == 11 else 0), (1, .5, .72, .55)[k % 4]) for b in range(32) for k in range(16)]
    pulso = linea(c, ob, bajo_pulso)
    sb = linea(c, [(b * 16 + k, 2, raiz[b] if raiz[b] >= 36 else raiz[b], 1) for b in range(32) for k in range(0, 16, 2)], sub)
    tic = ritmo(c, J, dict(tic=lambda b: [(k, .5 if k % 4 == 2 else .22) for k in range(16)]))[0]['tic'].x
    base = tono(col * .30 * g, ('alto', 180), (2500, -2, 1)) + tono(pulso * .42, ('alto', 70), (180, -2, .6)) * g + sb * .33 * gb + tic * .2
    base = base + .16 * tono(convoluciona(col * .3 + pulso * .12, sala(2.4, 4500, 300)), ('alto', 250))

    # batería y gruñido
    fr = []
    for b in range(0, 32, 4):
        r0, r1, r2, r3 = raiz[b:b + 4]
        o = b * 16
        if sec(b) == 2:
            fr += [(o, 14, r0, 1, 'uo', 1), (o + 16, 6, r1, 1, 'oa', .5), (o + 22, 8, r1 + 3, .9, 'ao', 2), (o + 32, 14, r2, 1, 'uo', 1), (o + 48, 4, r3, 1, 'oi', .5), (o + 52, 4, r3, 1, 'oi', .5), (o + 56, 8, r3, 1, 'ia', 4)]
        else:
            fr += [(o, 6, r0, 1, 'oa', .5), (o + 7, 2, r0, .8, 'oe', .5), (o + 10, 5, r0 + 12, .8, 'ei', 1),
                   (o + 16, 3, r1, 1, 'oa', .5), (o + 20, 3, r1 + 1, .9, 'oi', .5), (o + 24, 6, r1, 1, 'ao', 3),
                   (o + 32, 6, r2, 1, 'oa', .5), (o + 39, 2, r2, .8, 'oe', .5), (o + 42, 5, r2 + 12, .8, 'ei', 1),
                   (o + 48, 3, r3, 1, 'oa', .5), (o + 52, 3, r3, .9, 'oi', .5), (o + 56, 7, r3, 1, 'ai', 2 if b % 8 else 4)]
    P = c.pista()
    for t, d, m, v, voc, gi in fr:
        P.pon(t * c.p, grunido(hz(m), c.dur(d), v, voc, gi), v)
    gr = P.x
    alto_ = tono(gr, ('alto', 240))
    anch = np.stack([alto_[0], np.roll(alto_[1], int(.011 * SR))])
    gr = (tono(gr, ('bajo', 260), ('alto', 60)) * .8 + anch) * gb
    bat = R['bombo'].x * .98 + R['caja'].x * .74 + R['palmas'].x * .5 + R['fantasma'].x * .55
    pla = R['hat'].x + R['abierto'].x + R['ride'].x + R['choque'].x * .9
    cuarto = convoluciona(R['caja'].x * .5 + R['fantasma'].x * .4 + R['palmas'].x * .4, sala(.55, 7500, 350, .004))
    bateria = pega(bat + cuarto * .13) + pla * .5 + gr * .26
    s = c.pista()
    for b in (7, 15, 31):
        s.pon(c.t(b), subida(c.dur(16) / SR), .16)
    for b in (0, 16, 24):
        s.pon(c.t(b), caida(1.4), .38)
    bateria = bateria + s.x

    # furia
    arp, lid, pin = [], [], []
    for b in range(32):
        r, t3 = raiz[b] + 36, tri[raiz[b]]
        esc = [t3[0], t3[1], t3[2], 12, t3[2], t3[1] + 12, 12, t3[2]]
        for k in range(16):
            arp.append((b * 16 + k, 1, r + esc[(k * 3 + b) % 8] - (12 if k % 16 > 12 else 0), (1, .5, .6, .9, .5, .6, 1, .55)[k % 8]))
        if sec(b) in (1, 3) and b % 2 == 0:
            for k in (0, 3, 6, 10):
                pin.append((b * 16 + k, 2, raiz[b] + 24, .9 if k == 0 else .65))
    A1 = [(6, 74), (6, 69), (4, 77), (12, 76), (4, 72), (6, 74), (6, 77), (4, 82), (8, 81), (4, 79), (4, 76)]
    A2 = [(6, 74), (6, 69), (4, 81), (6, 79), (6, 77), (4, 72), (6, 82), (6, 81), (4, 79), (8, 81), (4, 73), (4, 76)]
    for b in (0, 8, 24):
        lid += tira(b * 16, A1) + tira((b + 4) * 16, A2)
    B1 = [(16, 74), (12, 77), (4, 76), (16, 70), (16, 72), (16, 74), (16, 77), (12, 79), (4, 77), (16, 76)]
    cor = tira(16 * 16, B1)
    ar = linea(c, arp, punteo)
    li = linea(c, lid, solista)
    pi = linea(c, pin, pinchazo)
    co = linea(c, cor, coro) + .8 * linea(c, [(t, d, m - 12, v) for t, d, m, v in cor], coro, 'o')
    filtra = np.interp(np.arange(c.n) / c.n * 32, [0, 8, 15.9, 16, 23.9, 24, 32], [1800, 3000, 4500, 1300, 3500, 4500, 4500])
    ar = filtro(ar, filtra, .8)
    seco = ar * .30 * g + li * .26 + pi * .22 * g + co * .5
    hum = convoluciona(ar * .16 + li * .3 + co * .5 + pi * .1, sala(1.9, 7000, 400)) * .25 + convoluciona(li * .3 + ar * .12, ecos(c.p * 3, 6, .5)) * .5
    s = c.pista()
    for b in (0, 8, 24):
        s.pon(c.t(b), J['choque'], .3)
    furia = tono(seco + hum * g, ('alto', 210), (3200, -1.5, .7)) + s.x * .5
    return c, dict(base=base, bateria=bateria, furia=furia)


# ---------- 2 · Alta tensión (techno ácido a 152, re frigio) ----------
def alta_tension():
    c = Cancion(152, 28)
    D = 38
    raiz = ([D] * 6 + [D + 1] * 2 + [D] * 4 + [D - 2, D - 2, D + 1, D + 1]) + ([D] * 6 + [D + 1] * 2 + [D + 3, D + 3, D + 1, D + 1])
    J = juego_bateria()
    J['bombo'] = bombo(.34, 48, 210, 3.4, .13)
    sec = lambda b: 0 if b < 8 else (1 if b < 16 else (2 if b < 20 else 3))
    patr = dict(
        bombo=lambda b: [(0, 1), (4, 1), (8, 1), (12, 1)] if sec(b) != 2 else ([(0, 1), (6, .8), (12, .9)] if b < 19 else [(k, .7 + k * .02) for k in range(0, 16, 2)]),
        caja=lambda b: None if b % 4 != 3 else [(11, .45), (13, .55), (14, .4), (15, .75)],
        palmas=lambda b: [(4, .75), (12, .8)],
        abierto=lambda b: [(k, .42) for k in (2, 6, 10, 14)] if sec(b) != 2 else None,
        hat=lambda b: [(k, .2 if k % 2 else .1) for k in range(16)],
        ride=lambda b: [(k, .4) for k in range(0, 16, 2)] if sec(b) == 3 else None,
        medio=lambda b: [(3, .5), (6, .6), (11, .5)] if b % 2 else [(3, .5), (14, .5)],
        alto=lambda b: [(9, .35), (15, .45)] if b % 2 else [(7, .4)],
        choque=lambda b: [(0, .32)] if b in (0, 8, 16, 20) else None)
    R, golpes = ritmo(c, J, patr)
    g = bombea(c.n, [c.t(b, k) for b in range(c.compases) for k in (0, 4, 8, 12)], .72, .11)
    gb = bombea(c.n, golpes, .85, .12)

    # base: rodillo grave, zumbido de alta tensión y colchón
    col = colchon(c, [(b, 1, [raiz[b] + 24, raiz[b] + 31, raiz[b] + 36 + (1 if b % 8 > 5 else 0)]) for b in range(c.compases)], (380, 1300))
    rod = linea(c, [(b * 16 + k, 1, raiz[b], (0, .7, .85, .75)[k % 4]) for b in range(c.compases) for k in range(16) if k % 4], bajo_pulso, 480, .07)
    sb = linea(c, [(b * 16 + k, 2, raiz[b], 1) for b in range(c.compases) for k in range(2, 16, 4)], sub)
    lat = c.pista()
    la = filtro(bombo(.3, 48, 90, 1.4, .12), 220, .7)
    for b in range(c.compases):
        for k in (0, 4, 8, 12):
            lat.pon(c.t(b, k), la, .7)
    n = c.n
    zum = filtro(satura(sierra(round(73.4 * n / SR) * SR / n, n, 0.) + .6 * sierra(round(146.9 * n / SR) * SR / n, n, .3), 3), 1500 + 700 * np.sin(2 * np.pi * np.arange(n) / n * 14), 3, 'banda')
    zum = np.stack([zum, np.roll(zum, 311)]) * (np.sin(2 * np.pi * np.arange(n) / (c.p * 2)) > -.2) * g
    zum = filtro(zum, 5000, .7)
    tic = ritmo(c, J, dict(tic=lambda b: [(k, .5 if k % 4 == 2 else .2) for k in range(16)]))[0]['tic'].x
    base = tono(col * .26 * g, ('alto', 200)) + rod * .5 + sb * .36 * g + lat.x * .42 + zum * .05 + tic * .2
    base += .17 * tono(convoluciona(col * .3 + rod * .1, sala(2.2, 4000, 350)), ('alto', 280))

    # batería: ácido
    ac = []
    dib = [(0, 0, 1), (1, 12, .5), (3, 0, .8), (4, 1, .6), (6, 0, 1), (7, 12, .5), (8, 13, .9), (10, 0, .6), (11, 0, 1), (12, 7, .6), (14, 12, 1), (15, 10, .6)]
    for b in range(c.compases):
        for t, m, v in dib:
            ac.append((b * 16 + t, 1.0 if v < .9 else 1.6, raiz[b] + 12 + m, v))
    paso_ = np.arange(n) / n * c.compases
    barre = np.interp(paso_, [0, 7.8, 8, 15.8, 16, 19.9, 20, 28], [260, 1100, 420, 1900, 300, 2600, 900, 2300])
    P = c.pista()
    for t, d, m, v in ac:
        m_ = c.dur(d) + int(.012 * SR)
        y = sierra(hz(m), m_, 0.)
        i = int(t * c.p) % n
        y = escalera(y * 1.4, barre[i] * (.5 + 2.6 * v * cae(m_, .055)), 3.3 if v > .85 else 2.7)
        P.pon(t * c.p, bordes(satura(y * 1.4, 2.2) * adsr(m_, .001, .1, .5, .012), .001, .01), .75 + .3 * v)
    acido = P.x * gb
    acido = np.stack([acido[0], np.roll(acido[1], int(.009 * SR))])
    bat = R['bombo'].x * 1.0 + R['caja'].x * .5 + R['palmas'].x * .52 + R['medio'].x * .42 + R['alto'].x * .4
    cuarto = convoluciona(R['caja'].x * .4 + R['palmas'].x * .5 + R['medio'].x * .4 + R['alto'].x * .4, sala(.8, 6500, 300, .006))
    pla = R['hat'].x + R['abierto'].x + R['ride'].x * .8 + R['choque'].x
    s = c.pista()
    s.pon(c.t(6), subida(c.dur(32) / SR), .15)
    s.pon(c.t(18), subida(c.dur(32) / SR, 300, 11000), .22)
    s.pon(c.t(27), subida(c.dur(16) / SR), .15)
    for b in (8, 16, 20):
        s.pon(c.t(b), caida(1.5), .36)
    bateria = pega(bat + cuarto * .14, 1.6) + pla * .5 * (.5 + .5 * g) + tono(acido, ('alto', 150)) * .2 + convoluciona(acido * .05, ecos(c.p * 3, 5, .5)) * .6 + s.x

    # furia: sirena, golpes de sierra y campanas
    pin, lid, cam = [], [], []
    for b in range(c.compases):
        r = raiz[b]
        if sec(b) in (1, 3):
            for k in ((0, 3, 6, 9, 12, 14) if b % 2 == 0 else (0, 3, 6, 10)):
                pin.append((b * 16 + k, 1.5, r + 24, .95 if k in (0, 6) else .7))
        for k in range(16):
            if (k * 5 + b) % 16 in (0, 3, 6, 9, 11, 14):
                cam.append((b * 16 + k, 1, r + 24 + (0, 1, 7, 12, 10, 7, 13, 12)[(k + b) % 8], .5 + .5 * (k % 4 == 0)))
    M1 = [(12, 74), (4, 75), (8, 77), (8, 75), (12, 74), (4, 70), (16, 69), (12, 74), (4, 75), (8, 79), (8, 77), (8, 75), (8, 77), (16, 75)]
    M2 = [(8, 77), (8, 81), (12, 82), (4, 81), (8, 79), (8, 77), (16, 75)]
    lid += tira(0, M1) + tira(8 * 16, M1) + tira(20 * 16, M1[:4] + [(12, 75), (4, 70), (16, 67)]) + tira(24 * 16, M2)
    li = linea(c, lid, solista, 5200)
    co = linea(c, tira(16 * 16, [(16, 74), (16, 75), (16, 77), (16, 79)]), coro) + linea(c, tira(16 * 16, [(16, 62), (16, 63), (16, 65), (16, 67)]), coro, 'o')
    pi = linea(c, pin, pinchazo)
    ca = linea(c, cam, campana_metal)
    ca = np.stack([ca[0], np.roll(ca[1], int(.013 * SR))])
    seco = (li * .25 + pi * .26 + ca * .085) * (.45 + .55 * g) + co * .5
    hum = convoluciona(li * .3 + co * .5 + ca * .12 + pi * .1, sala(2.1, 6500, 420)) * .26 + convoluciona(li * .3 + ca * .1, ecos(c.p * 3, 6, .52)) * .5
    furia = tono(seco + hum * g, ('alto', 220), (3000, -1.5, .7))
    return c, dict(base=base, bateria=bateria, furia=furia)


# ---------- 3 · Mercado de neón (tribal rebajado a 140, tresillos, re menor) ----------
def mercado_de_neon():
    """Doce pasos por compás de tresillo: el tribal guarachero visto desde Nimbo."""
    c = Cancion(140, 26 + 2)
    D = 38
    tr = 16 / 12                                    # un tresillo de corchea en semicorcheas
    raiz = [D, D, D - 4, D - 2, D, D, D + 5 - 12, D + 7 - 12] * 3 + [D, D, D - 4, D - 2]
    tri = {D: (0, 3, 7), D - 4: (0, 4, 7), D - 2: (0, 4, 7), D - 7: (0, 3, 7), D - 5: (0, 4, 7)}
    J = juego_bateria()
    J['bombo'] = bombo(.32, 47, 180, 3.0, .12)
    sec = lambda b: 0 if b < 8 else (1 if b < 16 else (2 if b < 20 else 3))
    T = lambda *k: [(a * tr, v) for a, v in k]
    patr = dict(
        bombo=lambda b: [(0, 1), (4, 1), (8, 1), (12, 1)] if sec(b) != 2 else T((0, 1), (5, .7), (6, .9)),
        palmas=lambda b: [(4, .6), (12, .65)],
        caja=lambda b: T((9, .4), (10, .55), (11, .8)) if b % 4 == 3 else None,
        grave=lambda b: T((2, .8), (5, .7), (8, .85)) if b % 2 == 0 else T((2, .8), (3, .5), (8, .8), (11, .7)),
        medio=lambda b: T((1, .55), (4, .65), (7, .55), (10, .7)),
        alto=lambda b: T((3, .5), (5, .35), (9, .55), (11, .5)) if b % 2 else T((6, .5), (7, .35), (10, .55), (11, .6)),
        guira=lambda b: [(k * 4 + j, v) for k in range(4) for j, v in ((0, .22), (2, .62), (3, .4))],
        abierto=lambda b: [(k, .34) for k in (2, 6, 10, 14)] if sec(b) in (1, 3) else None,
        choque=lambda b: [(0, .32)] if b in (0, 8, 16, 20) else None)
    R, golpes = ritmo(c, J, patr)
    g = bombea(c.n, [c.t(b, k) for b in range(c.compases) for k in (0, 4, 8, 12)], .66, .12)
    gb = bombea(c.n, golpes, .82, .12)
    col = colchon(c, [(b, 1, [raiz[b] + 24 + i for i in tri[raiz[b]]] + [raiz[b] + 12]) for b in range(c.compases)], (420, 1500))
    baj = linea(c, [(b * 16 + k * tr, tr, raiz[b] + (12 if k % 6 == 5 else 0), (0, .75, .9)[k % 3]) for b in range(c.compases) for k in range(12) if k % 3], bajo_pulso, 700, .08)
    sb = linea(c, [(b * 16 + k * tr, tr * 1.6, raiz[b], 1) for b in range(c.compases) for k in (1, 4, 7, 10)], sub)
    lat = c.pista()
    la = filtro(bombo(.3, 47, 90, 1.4, .12), 220, .7)
    for b in range(c.compases):
        for k in (0, 4, 8, 12):
            lat.pon(c.t(b, k), la, .7)
    gui = ritmo(c, J, dict(guira=lambda b: [(k * 4 + j, v) for k in range(4) for j, v in ((0, .2), (2, .5), (3, .32))]))[0]['guira'].x
    base = tono(col * .28 * g, ('alto', 190)) + baj * .46 + sb * .36 * g + lat.x * .42 + gui * .14
    base += .17 * tono(convoluciona(col * .3 + baj * .1, sala(2.3, 4500, 320)), ('alto', 260))

    P = c.pista()
    for b in range(0, c.compases, 2):
        for t, d, m, v, voc, gi in ((0, 2, 0, 1, 'oa', .5), (2, 1, 12, .8, 'ei', .5), (4, 2, 0, .9, 'oe', .5), (8, 1, 0, 1, 'oa', .5), (10, 2, 3, .9, 'ai', 1),
                                    (12, 3, 0, 1, 'oa', 1.5), (16, 2, 0, .9, 'oi', .5), (19, 1, 12, .8, 'ei', .5), (20, 4, 0, 1, 'ao', 4 if b % 4 else 2)):
            r = raiz[b + (t >= 12)]
            P.pon((b * 16 + t * tr) * c.p, grunido(hz(r + m), c.dur(d * tr), v, voc, gi), v)
    gr = P.x
    alto_ = tono(gr, ('alto', 240))
    gr = (tono(gr, ('bajo', 260), ('alto', 60)) * .7 + np.stack([alto_[0], np.roll(alto_[1], int(.01 * SR))])) * gb
    tam = R['grave'].x * .62 + R['medio'].x * .5 + R['alto'].x * .5
    bat = R['bombo'].x + R['caja'].x * .5 + R['palmas'].x * .46 + tam
    cuarto = convoluciona(R['caja'].x * .4 + R['palmas'].x * .4 + tam * .6, sala(.7, 6000, 200, .005))
    s = c.pista()
    s.pon(c.t(7), subida(c.dur(16) / SR), .15)
    s.pon(c.t(18), subida(c.dur(32) / SR, 300, 11000), .22)
    s.pon(c.t(27), subida(c.dur(16) / SR), .15)
    for b in (0, 8, 20):
        s.pon(c.t(b), caida(1.4), .36)
    bateria = pega(bat + cuarto * .16, 1.5) + (R['guira'].x * .8 + R['abierto'].x + R['choque'].x) * .46 * (.5 + .5 * g) + gr * .22 + s.x

    lid, pin, arp = [], [], []
    x = tr
    M1 = [(3, 74), (2, 77), (1, 76), (3, 74), (3, 69), (2, 72), (1, 74), (3, 72), (3, 70), (3, 69),
          (3, 70), (2, 74), (1, 72), (3, 70), (3, 65), (3, 67), (2, 70), (1, 72), (6, 74)]
    M2 = [(3, 81), (2, 79), (1, 77), (3, 76), (3, 74), (2, 76), (1, 77), (3, 79), (3, 77), (3, 74),
          (3, 79), (2, 77), (1, 74), (3, 70), (3, 74), (3, 73), (2, 76), (1, 79), (6, 81)]
    esc = lambda M: [(d * x, m) for d, m in M]
    for b, M in ((0, M1), (4, M2), (8, M1), (12, M2), (20, M2), (24, M1)):
        lid += tira(b * 16, esc(M))
    for b in range(c.compases):
        if sec(b) in (1, 3):
            for k in (0, 2, 5, 6, 8, 11):
                pin.append((b * 16 + k * tr, 1.2, raiz[b] + 24, .9 if k in (0, 6) else .65))
        for k in range(12):
            t3 = tri[raiz[b]]
            arp.append((b * 16 + k * tr, tr, raiz[b] + 36 + (t3[0], t3[2], 12, t3[1] + 12)[(k + b) % 4], 1 if k % 3 == 0 else .55))
    li = linea(c, lid, solista, 5600)
    dob = linea(c, [(t, d, m - 12, v) for t, d, m, v in lid], solista, 3000)
    pi, ar = linea(c, pin, pinchazo), linea(c, arp, punteo, 4600)
    co = linea(c, tira(16 * 16, [(16, 74), (16, 77), (16, 74), (16, 76)]), coro) + linea(c, tira(16 * 16, [(16, 62), (16, 65), (16, 58), (16, 60)]), coro, 'o')
    seco = (li * .24 + dob * .13 + pi * .24 + ar * .24) * (.45 + .55 * g) + co * .5
    hum = convoluciona(li * .3 + co * .5 + ar * .14 + pi * .1, sala(1.9, 6800, 420)) * .25 + convoluciona(li * .3 + ar * .1, ecos(c.p * tr * 2, 6, .5)) * .5
    furia = tono(seco + hum * g, ('alto', 210), (3000, -1.5, .7))
    return c, dict(base=base, bateria=bateria, furia=furia)


CANCIONES = {'nunca-pares': nunca_pares, 'alta-tension': alta_tension, 'mercado-de-neon': mercado_de_neon}
TASA = {'base': 80, 'bateria': 128, 'furia': 112}
TASA_DE = {'mercado-de-neon': {'base': 64, 'bateria': 112, 'furia': 96}}      # la más larga: para caber en 3 MB


def guarda_wav(ruta, x):
    y = (np.clip(x, -1, 1).T * 32767).astype('<i2')
    with wave.open(str(ruta), 'wb') as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes(y.tobytes())


# Mezcla final de cada capa: ganancia y ecualización.
MEZCLA = {
    'nunca-pares': dict(base=(.95, (62, -4, .6), (320, 1.5, .8)), bateria=(.86, (62, -3, .5), ('aire', 4000, -9)), furia=(1.5, ('aire', 2600, -5))),
    'alta-tension': dict(base=(.95, (62, -4, .6), (320, 1.5, .8)), bateria=(.66, (62, -3.5, .6), (900, 2, 1), ('aire', 4500, -2)), furia=(1.7, ('aire', 2600, -5))),
    'mercado-de-neon': dict(base=(1, (62, -4, .6), (320, 1.5, .8)), bateria=(.7, (62, -3.5, .6), (900, 3, 1), ('aire', 4500, -2)), furia=(1.6, ('aire', 2600, -5))),
}
EMPUJE = .62


def acaba(nombre, tmp='/tmp/filo', solo_mezcla=False):
    Path(tmp).mkdir(exist_ok=True)
    sinte.rng = np.random.default_rng(sum(map(ord, nombre)))
    crudo = Path(f'{tmp}/{nombre}-crudo.npz')
    if solo_mezcla:
        z = np.load(crudo)
        K, n, bpm = {k: z[k].astype(float) for k in CAPAS}, int(z['n']), float(z['bpm'])
    else:
        c, K = CANCIONES[nombre]()
        n, bpm = c.n, c.bpm
        np.savez(crudo, n=n, bpm=bpm, **{k: v.astype('f4') for k, v in K.items()})
    M = MEZCLA[nombre]
    K = {k: tono(v, ('alto', 28), ('bajo', 17000), *M[k][1:]) * M[k][0] * EMPUJE for k, v in K.items()}
    # mismo final para las tres: se limita la suma y se reparte la misma ganancia
    g = limita(sum(K.values()), .86)
    print(nombre, 'limitador:', round(20 * np.log10(g.min()), 1), 'dB peor,', round(20 * np.log10(g.mean()), 1), 'dB medio')
    pad = int(COLCHON * SR)

    def escribe(k):
        y = K[k] * g
        np.save(f'{tmp}/{nombre}-{k}.npy', y.astype('f4'))
        guarda_wav(f'{tmp}/{nombre}-{k}.wav', np.concatenate([y[:, -pad:], y, y[:, :pad]], 1))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/{nombre}-{k}.wav', '-c:a', 'libmp3lame', '-b:a', f'{TASA_DE.get(nombre, TASA)[k]}k',
                        '-compression_level', '2', '-map_metadata', '-1', str(AQUI.parent / f'{nombre}-{k}.mp3')], check=True)
    with ThreadPoolExecutor(3) as H:
        list(H.map(escribe, CAPAS))
    return dict(bucle=n / SR, bpm=bpm)


if __name__ == '__main__':
    f = AQUI.parent / 'canciones.json'
    solo = '--mezcla' in sys.argv
    for q in [a for a in sys.argv[1:] if a[0] != '-'] or CANCIONES:
        r = acaba(q, solo_mezcla=solo)
        d = json.loads(f.read_text()) if f.exists() else {}
        d[q] = r
        f.write_text(json.dumps(d, indent=1, sort_keys=True) + '\n')
