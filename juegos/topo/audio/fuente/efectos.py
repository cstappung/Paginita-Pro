"""El Topo — los efectos. `python3 efectos.py` (desde esta carpeta)

Deja `../efectos.mp3` y `colabtex/src/juegos/topo-sonidos.js`.

Junta en una sola tira (un «sprite» de audio) los efectos hechos aquí y los
que vienen de ElevenLabs (carpeta `elevenlabs/`, originales sin tocar), y escribe el mapa de dónde
empieza cada uno. Una tira es una sola descarga en vez de cincuenta.

Los nombres dicen qué pasa en el juego, no cómo suena. Un nombre con varias
tomas (`paso`) las elige al azar; `bucle` marca los ambientes, que se repiten.
"""
import os, subprocess
import numpy as np
import instrumentos as I
from instrumentos import SR, filtra, hz, norm, nota, orillas, ruido, t_

rng = np.random.default_rng(23)
AQUI = os.path.dirname(os.path.abspath(__file__))


def suma(*partes, d=None):
    """partes: (segundo, volumen, sonido)."""
    n = max(int(t * SR) + len(x) for t, _, x in partes)
    if d:
        n = max(n, int(d * SR))
    out = np.zeros(n)
    for t, v, x in partes:
        a = int(t * SR)
        out[a:a + len(x)] += v * x
    return norm(out)


def curva(p, d):
    """Una línea por puntos [(segundo, valor)] muestreada a SR."""
    t = t_(d)
    return np.interp(t, [a for a, _ in p], [b for _, b in p])


def eco(x, seg=0.35, v=0.25, brillo=4000, cola=None):
    ir = I.sala(seg, brillo)[0]
    n = len(x) + int((cola if cola is not None else seg) * SR)
    m = 1 << int(np.ceil(np.log2(n + len(ir))))
    w = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]
    y = v * w
    y[:len(x)] += x
    return norm(orillas(y, 0.0005, 0.04))


# ---------- voces: un bicho chico que habla sin palabras ----------
VOCAL = {"a": (800, 1250, 2700), "e": (480, 1950, 2600), "i": (310, 2250, 3000), "o": (480, 880, 2500), "u": (330, 760, 2300), "m": (260, 1000, 2100)}


def voz(tono, vocales, d, env, chico=1.55, aire=0.05, ronco=0.0, tiembla=0.0):
    """tono: puntos (s, Hz); vocales: puntos (s, 'a'); env: puntos (s, volumen)."""
    f = curva(tono, d)
    t = t_(d)
    n = len(t)
    if tiembla:
        f = f * (1 + tiembla * np.sin(2 * np.pi * 7.5 * t))
    if ronco:
        g = np.interp(np.arange(n), np.arange(0, n + 400, 400), rng.normal(0, 1, len(np.arange(0, n + 400, 400))))
        f = f * (1 + ronco * 0.06 * g)
    fa = 2 * np.pi * np.cumsum(f) / SR
    F = np.stack([np.interp(t, [a for a, _ in vocales], [VOCAL[v][k] * chico for _, v in vocales]) for k in range(3)])
    A, W = (1, 0.7, 0.35), (110 * chico, 140 * chico, 220 * chico)
    x = np.zeros(n)
    for h in range(1, int(9000 / f.min()) + 1):
        fh = f * h
        g = sum(a * np.exp(-0.5 * ((fh - F[k]) / w) ** 2) for k, (a, w) in enumerate(zip(A, W))) + 0.03
        x += g * h ** -0.35 * np.sin(h * fa) * (fh < 11000)
    if ronco:
        x *= 1 - ronco * 0.7 * (0.5 + 0.5 * np.sin(fa / 2)) ** 2
    e = np.clip(curva(env, d), 0, None)
    x += aire * 6 * filtra(rng.standard_normal(n), 1500 * chico, 5000)
    return norm(orillas(x * e, 0.003, 0.02))


def glup(f0, f1, d=0.16, v=1.0):
    """Burbuja: un seno que sube rápido y se apaga."""
    t = t_(d)
    f = f0 * (f1 / f0) ** (t / d) ** 1.4
    return norm(orillas(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.35)), 0.004, 0.02)) * v


def granos(d, cuantos, bajo, alto, largo=0.012, cae=True):
    """Terroncitos: muchos golpes chicos repartidos al azar."""
    out = np.zeros(int((d + 0.05) * SR))
    for _ in range(cuantos):
        u = rng.uniform(0, 1) ** (1.6 if cae else 1)
        g = ruido(largo * rng.uniform(0.5, 1.6), bajo * rng.uniform(0.7, 1.4), alto * rng.uniform(0.6, 1.2))
        g = g * np.exp(-np.arange(len(g)) / (len(g) * 0.25)) * rng.uniform(0.15, 1) * (1 - 0.7 * u if cae else 1)
        a = int(u * d * SR)
        out[a:a + len(g)] += g
    return norm(out)


def soplo(d, p, ancho=0.5, env=None):
    """Aire que pasa: ruido con el centro que se mueve (por tramos cruzados)."""
    n = int(d * SR)
    k = 24
    out = np.zeros(n)
    w = np.linspace(0, k - 1, n)
    c = np.interp(np.linspace(0, d, k), [a for a, _ in p], [b for _, b in p])
    base = rng.standard_normal(n)
    for i in range(k):
        g = np.clip(1 - np.abs(w - i), 0, 1)
        if g.any():
            out += g * filtra(base, c[i] * (1 - ancho * 0.6), c[i] * (1 + ancho), 3)
    e = curva(env or [(0, 0), (d * 0.45, 1), (d, 0)], d)
    return norm(out * e)


def boing(f0=180, d=0.5, prof=0.5, vf=(14, 7)):
    t = t_(d)
    v = np.linspace(vf[0], vf[1], len(t))
    f = f0 * (1 + 0.6 * t / d) * (1 + prof * np.exp(-t / (d * 0.5)) * np.sin(2 * np.pi * np.cumsum(v) / SR))
    fa = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(fa) + 0.4 * np.sin(2 * fa) + 0.3 * np.sin(3 * fa) + 0.12 * np.sin(5 * fa)
    return norm(orillas(x * np.exp(-t / (d * 0.33)), 0.002, 0.03))


# ---------- el catálogo ----------
def paso(k):
    d = 0.13
    t = t_(d)
    f = [150, 128, 165, 140][k]
    cuerpo = np.sin(2 * np.pi * np.cumsum(f * (0.6 + 0.4 * np.exp(-t / 0.02))) / SR) * np.exp(-t / 0.026)
    roce = filtra(ruido(d, 350, 2200) * np.minimum(1, t / 0.006) * np.exp(-t / 0.024), 250, 2600)
    return suma((0, 0.75, cuerpo), (0.004, 0.6, roce), (0.02, 0.35, granos(0.07, 7, 900, 3800, 0.006)))


def voto():
    return suma((0, 0.9, I.tambor(50, 0.16)), (0, 0.7, I.modos(62, 0.14, [(1, 1, 0.03), (2.4, 0.5, 0.016)], 0.5, 1500)), (0.055, 0.22, ruido(0.05, 1200, 5000) * np.linspace(1, 0, int(0.05 * SR))))


def otro_voto():
    return suma((0, 1, glup(420, 900, 0.09)), (0.012, 0.5, I.caja_china(88)))


def caida():
    d = 0.42
    t = t_(d)
    f = 1500 * (380 / 1500) ** (t / d)
    s = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 8 * t))) / SR) * np.linspace(0.3, 1, len(t))
    plaf = suma((0, 1, I.tambor(46, 0.22)), (0, 0.5, glup(260, 120, 0.12)), (0.01, 0.5, granos(0.16, 16, 500, 2600)))
    return suma((0, 0.42, orillas(s, 0.02, 0.02)), (d - 0.01, 1, plaf), (d + 0.06, 0.45, voz([(0, 520), (0.1, 700), (0.2, 560)], [(0, "u"), (0.12, "o")], 0.2, [(0, 0), (0.03, 1), (0.2, 0)])))


def disfraz():
    d = 0.36
    n = int(d * SR)
    dientes = np.zeros(n)
    x = 0.0
    while x < d - 0.01:
        g = ruido(0.005, 1800 + 5200 * x / d, 9000) * np.exp(-t_(0.005) / 0.0013)
        a = int(x * SR)
        dientes[a:a + len(g)] += g[:n - a]
        x += 0.011 - 0.006 * x / d
    return eco(suma((0, 0.65, dientes), (0, 0.18, soplo(d, [(0, 1500), (d, 6000)])), (d - 0.02, 0.9, glup(180, 620, 0.12)), (d + 0.02, 0.75, boing(210, 0.6, 0.45))), 0.3, 0.12)


def risa():
    ps = []
    for i, (t, f) in enumerate([(0, 430), (0.15, 470), (0.29, 440), (0.42, 400), (0.55, 365), (0.7, 330)]):
        d = 0.11 if i < 5 else 0.3
        ps.append((t, 1 - i * 0.07, voz([(0, f * 1.18), (d * 0.4, f), (d, f * 0.78)], [(0, "e"), (d, "i" if i < 5 else "e")], d, [(0, 0), (0.012, 1), (d * 0.5, 0.7), (d, 0)], 1.35, 0.1, 0.35)))
    return eco(suma(*ps), 0.35, 0.14)


def traga():
    abre = voz([(0, 150), (0.12, 220)], [(0, "u"), (0.12, "a")], 0.13, [(0, 0), (0.06, 1), (0.13, 0)], 0.8, 0.12, 0.3)
    chasca = suma((0, 1, I.tambor(48, 0.12)), (0, 0.5, ruido(0.03, 900, 3500) * np.exp(-t_(0.03) / 0.006)))
    g1, g2 = glup(420, 120, 0.2), glup(110, 330, 0.17)
    return eco(suma((0, 0.5, abre), (0.13, 0.85, chasca), (0.3, 1, g1), (0.42, 0.95, g2), (0.36, 0.35, ruido(0.12, 200, 900) * np.hanning(int(0.12 * SR)))), 0.3, 0.12)


def eructo():
    d = 0.95
    x = voz([(0, 105), (0.15, 128), (0.55, 96), (0.95, 62)], [(0, "o"), (0.25, "a"), (0.6, "e"), (0.95, "o")], d, [(0, 0), (0.05, 1), (0.6, 0.85), (0.8, 0.55), (0.95, 0)], 0.92, 0.06, 0.9)
    t = t_(d)
    x = x * (0.62 + 0.38 * np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, d], [27, 17])) / SR))
    hipo = voz([(0, 500), (0.07, 880)], [(0, "i"), (0.07, "u")], 0.08, [(0, 0), (0.02, 1), (0.08, 0)], 1.4)
    return eco(suma((0, 1, norm(x)), (1.12, 0.35, hipo), d=1.3), 0.4, 0.16)


def grunido():
    d = 0.8
    x = voz([(0, 92), (0.2, 118), (0.8, 70)], [(0, "m"), (0.25, "o"), (0.8, "m")], d, [(0, 0), (0.1, 1), (0.5, 0.7), (0.8, 0)], 0.85, 0.08, 0.6)
    return eco(suma((0, 1, x), (0.72, 0.4, soplo(0.45, [(0, 900), (0.45, 350)], 0.6))), 0.4, 0.16)


def saluda():
    return suma((0, 0.8, voz([(0, 520), (0.07, 640)], [(0, "u"), (0.08, "o")], 0.09, [(0, 0), (0.02, 1), (0.09, 0)])),
                (0.11, 1, voz([(0, 640), (0.09, 900), (0.24, 760)], [(0, "a"), (0.1, "i"), (0.24, "i")], 0.25, [(0, 0), (0.03, 1), (0.16, 0.8), (0.25, 0)])))


def baila():
    ps = []
    for i, n in enumerate(("D5", "F5", "A5", "F5")):
        f = hz(nota(n)) * 0.98
        ps.append((i * 0.17, 0.8, voz([(0, f * 0.9), (0.04, f), (0.13, f * 0.97)], [(0, "a"), (0.13, "a")], 0.13, [(0, 0), (0.015, 1), (0.1, 0.6), (0.13, 0)], 1.5)))
        ps += [(i * 0.17 + 0.085 * j, 0.3 - 0.12 * j, I.huevo()) for j in (0, 1)]
    return eco(suma(*ps), 0.25, 0.1)


def acusa():
    return suma((0, 1, voz([(0, 430), (0.06, 720), (0.2, 610), (0.3, 420)], [(0, "e"), (0.12, "e"), (0.3, "i")], 0.3, [(0, 0), (0.012, 1), (0.18, 0.85), (0.3, 0)], 1.45, 0.08, 0.4)), (0.0, 0.35, I.tambor(52, 0.12)))


def llora():
    ps = []
    for i, (t, d) in enumerate(((0, 0.32), (0.4, 0.28), (0.74, 0.5))):
        f = 620 - i * 50
        ps.append((t, 1 - i * 0.12, voz([(0, f * 0.85), (0.08, f * 1.12), (d, f * 0.68)], [(0, "u"), (0.1, "a"), (d, "u")], d, [(0, 0), (0.05, 1), (d * 0.6, 0.6), (d, 0)], 1.5, 0.12, 0, 0.05)))
        if i:
            ps.append((t - 0.07, 0.25, soplo(0.07, [(0, 1800), (0.07, 3500)])))
    return eco(suma(*ps), 0.3, 0.12)


def apagon():
    ps = [(i * 0.085, 0.8 - i * 0.05, I.campanita(n, 0.9)) for i, n in enumerate((93, 89, 86, 81, 77, 74, 69, 65, 62))]
    d = 1.1
    t = t_(d)
    baja = np.sin(2 * np.pi * np.cumsum(220 * (55 / 220) ** (t / d)) / SR) * np.interp(t, [0, 0.3, 0.8, d], [0, 0.5, 1, 0])
    return eco(suma(*ps, (0.35, 0.9, baja)), 0.8, 0.3, 4000, 0.4)


def radio():
    d = 1.15
    t = t_(d)
    est = ruido(d, 900, 6000) * (0.35 + 0.65 * (np.interp(t * 30, np.arange(40), rng.uniform(0, 1, 40)) ** 1.5))
    f = np.interp(t, [0, 0.25, 0.5, 0.7, 1.15], [900, 2300, 700, 1700, 260]) * (1 + 0.03 * np.sin(2 * np.pi * 13 * t))
    pito = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return norm(orillas((0.75 * est + 0.4 * pito) * np.interp(t, [0, 0.03, 0.8, d], [0, 1, 0.8, 0]), 0.004, 0.05))


def derrumbe():
    d = 1.3
    t = t_(d)
    grave = ruido(d, 30, 140) * np.interp(t, [0, 0.12, 0.5, d], [0, 1, 0.6, 0])
    ps = [(0, 1, grave)]
    for _ in range(11):
        a = rng.uniform(0.05, 0.75)
        ps.append((a, rng.uniform(0.3, 0.75) * (1 - a * 0.5), suma((0, 1, I.tambor(int(rng.integers(33, 47)), 0.25)), (0, 0.6, granos(0.08, 6, 300, 1600, 0.02)))))
    ps += [(0.1, 0.6, granos(1.2, 70, 400, 2400, 0.018)), (0.7, 0.35, granos(0.9, 26, 1200, 4500, 0.008))]
    return eco(suma(*ps), 0.6, 0.2)


def alarma():
    x = I.metal([nota("A3"), nota("Eb4")], [0.17, 0.27], 0.72, 0.9)
    y = I.metal([nota("A4"), nota("Eb5")], [0.17, 0.27], 0.6, 0.9)
    return eco(suma((0, 1, x), (0, 0.35, y)), 0.35, 0.2)


def reparado():
    ps = [(i * 0.085, 0.75 + 0.03 * i, I.kalimba(nota(n))) for i, n in enumerate(("D5", "F#5", "A5", "D6", "F#6"))]
    ps += [(0.42 + i * 0.05, 0.16, I.campanita(n, 0.9)) for i, n in enumerate((93, 98, 102, 105))]
    return eco(suma(*ps), 0.8, 0.28, 6000, 0.3)


def exito():
    ps = [(i * 0.075, 0.8, I.marimba(nota(n))) for i, n in enumerate(("D5", "A5", "D6"))]
    ps += [(0.225, 0.4, I.kalimba(nota("F#6"))), (0.23, 0.14, I.campanita(nota("D7"), 0.8)), (0.225, 0.35, I.palma())]
    return eco(suma(*ps), 0.45, 0.2)


def fallo():
    x = I.metal([nota("Eb4")], [0.13], 0.55, 0.9)
    y = I.metal(list(np.linspace(nota("D4"), nota("A3"), 14)), [0.3 / 14] * 14, 0.55, 1.0)
    return eco(suma((0, 0.8, x), (0.15, 1, y)), 0.25, 0.12)


def tunel_baja():
    ps = [(i * 0.055, 0.6, soplo(0.06, [(0, 900 + 300 * (i % 2)), (0.06, 2400)], 0.8)) for i in range(6)]
    ps += [(0, 0.5, granos(0.4, 34, 500, 3000)), (0.36, 1, glup(320, 70, 0.26)), (0.37, 0.7, I.tambor(38, 0.3)), (0.36, 0.3, soplo(0.3, [(0, 900), (0.3, 200)]))]
    return eco(suma(*ps), 0.4, 0.16, 2500)


def tunel_sale():
    return suma((0, 0.4, granos(0.1, 9, 500, 2500, cae=False)), (0.09, 1, glup(170, 760, 0.1)), (0.1, 0.5, I.tambor(55, 0.12)), (0.12, 0.6, granos(0.35, 26, 600, 3600)))


def tunel_cambia():
    ps = [(i * 0.062, 0.9 - i * 0.05, suma((0, 1, I.tambor(47 + (i % 2) * 3, 0.07)), (0, 0.6, granos(0.03, 4, 400, 1400)))) for i in range(5)]
    return filtra(eco(suma(*ps), 0.45, 0.35, 1800), 0, 1500)


# ----- las misiones -----
def madera():
    return suma((0, 1, I.modos(64, 0.22, [(1, 1, 0.045), (2.35, 0.6, 0.028), (4.1, 0.25, 0.012)], 0.5, 1700)), (0, 0.5, I.tambor(52, 0.12)))


def bola(k):
    a, b = [(330, 640), (270, 560), (400, 830)][k]
    return suma((0, 1, glup(a, b, 0.11)), (0.05, 0.4, glup(b * 0.9, b * 1.5, 0.07)))


def carta():
    return norm(soplo(0.17, [(0, 2200), (0.17, 5200)], 0.8, [(0, 0), (0.03, 1), (0.17, 0)]) + 0.5 * np.r_[granos(0.1, 10, 2500, 8000, 0.004), np.zeros(int(0.17 * SR))][:int(0.17 * SR)])


def cosecha():
    return suma((0, 0.45, soplo(0.07, [(0, 700), (0.07, 1900)])), (0.055, 1, glup(260, 980, 0.1)), (0.07, 0.35, I.pizz(74)), (0.075, 0.3, granos(0.12, 9, 1500, 5000, 0.006)))


def cruje():
    d = 0.42
    n = int(d * SR)
    x = np.zeros(n)
    t = 0.0
    while t < d - 0.02:
        g = I.modos(70, 0.02, [(1, 1, 0.005), (1.7, 0.8, 0.004), (3.1, 0.6, 0.002)], 0.4, 2500)
        a = int(t * SR)
        x[a:a + len(g)] += g[:n - a] * rng.uniform(0.6, 1)
        t += np.interp(t, [0, 0.2, d], [0.012, 0.0055, 0.016])
    return norm(orillas(filtra(x, 300, 4200), 0.02, 0.06))


def pone():
    return suma((0, 0.5, soplo(0.05, [(0, 600), (0.05, 1600)])), (0.035, 1, glup(520, 210, 0.09)), (0.04, 0.7, I.modos(69, 0.1, [(1, 1, 0.022), (2.5, 0.5, 0.012)], 0.4, 2200)))


def revienta():
    return suma((0, 0.9, glup(700, 230, 0.07)), (0, 0.8, ruido(0.05, 600, 4500) * np.exp(-t_(0.05) / 0.01)), (0.02, 0.5, granos(0.18, 16, 700, 3200, 0.012)), (0.05, 0.35, glup(300, 620, 0.08)))


def salta():
    return suma((0, 1, boing(300, 0.26, 0.3, (18, 11))), (0, 0.3, soplo(0.12, [(0, 700), (0.12, 2000)])))


def aterriza():
    return suma((0, 1, I.tambor(48, 0.16)), (0, 0.55, glup(240, 130, 0.09)), (0.005, 0.4, I.modos(60, 0.1, [(1, 1, 0.02), (2.2, 0.5, 0.012)], 0.3, 1200)))


def chapuzon():
    t = t_(0.4)
    s = ruido(0.4, 700, 6500) * np.minimum(1, t / 0.012) * np.exp(-t / 0.075)
    ps = [(0, 0.8, s), (0.01, 0.8, glup(480, 170, 0.12))]
    ps += [(0.12 + i * 0.055, 0.45 - i * 0.07, glup(rng.uniform(350, 800), rng.uniform(900, 1500), 0.07)) for i in range(5)]
    return suma(*ps)


def lanza():
    return soplo(0.24, [(0, 500), (0.12, 2300), (0.24, 900)], 0.6)


def sirena():
    d = 0.75
    t = t_(d)
    f = np.interp(t, [0, 0.09, 0.55, d], [900, 1480, 1500, 1050]) * (1 + 0.006 * np.sin(2 * np.pi * 22 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.26) / SR)
    return norm(orillas((x + 1.1 * ruido(d, 1500, 8000)) * np.interp(t, [0, 0.05, 0.6, d], [0, 1, 0.9, 0]), 0.01, 0.05))


# ----- los ambientes, en anillo -----
def anillo(d, cosas):
    n = int(d * SR)
    out = np.zeros(n)
    for t, v, x in cosas:
        ix = (int(t * SR) + np.arange(len(x))) % n
        np.add.at(out, ix, v * x)
    return out


def aire(d, bajo, alto):
    """Ruido de fondo que da la vuelta sin costura: se filtra en el anillo entero."""
    n = int(d * SR)
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    X *= 1 / np.sqrt(1 + (bajo / np.maximum(f, 1e-3)) ** 4) / np.sqrt(1 + (f / alto) ** 4)
    return norm(np.fft.irfft(X, n))


def amb_huerta():
    d = 16
    t = t_(d)
    base = aire(d, 60, 260) * (0.75 + 0.25 * np.sin(2 * np.pi * 2 * t / d)) * 0.12
    cosas = []
    for t0, f in ((0.9, 900), (2.6, 1250), (4.9, 760), (6.2, 1420), (8.4, 1010), (10.1, 830), (11.3, 1300), (13.7, 950), (14.9, 1120)):
        cosas.append((t0, rng.uniform(0.12, 0.3), eco(glup(f, f * 1.45, 0.07), 1.5, 0.9, 3500, 1.4)))
    grillo = np.concatenate([np.r_[np.sin(2 * np.pi * 4300 * t_(0.018)) * np.hanning(int(0.018 * SR)), np.zeros(int(0.016 * SR))] for _ in range(4)])
    for a in (1.6, 2.15, 2.7, 7.0, 7.55, 12.2, 12.75, 13.3):
        cosas.append((a, 0.035, grillo))
    return norm(base + anillo(d, cosas), 0.8)


def amb_agua():
    d = 6
    cosas = [(rng.uniform(0, d), rng.uniform(0.05, 0.3), glup(f := rng.uniform(350, 1300), f * rng.uniform(1.2, 1.9), rng.uniform(0.03, 0.09))) for _ in range(170)]
    return norm(aire(d, 500, 2600) * 0.22 + anillo(d, cosas), 0.8)


def lee(n, a=0.0, b=None, baja=0, alto=SR, cabeza=True):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{AQUI}/elevenlabs/{n}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).astype(float)
    if cabeza:                                  # fuera el silencio de antes y de después
        e = np.abs(x) > np.abs(x).max() * 0.02
        i = np.flatnonzero(e)
        x = x[max(0, i[0] - 60):i[-1] + 1500]
    x = x[int(a * SR):int(b * SR) if b else None]
    return norm(orillas(filtra(x, baja, alto), 0.0008, 0.03))


def amb_fuego():
    """La tira de ElevenLabs ya da la vuelta; el mp3 no, así que se cruza su cola con su cabeza."""
    x = lee("fuego", cabeza=False)[1500:]
    k = int(0.5 * SR)
    y = x[k:-1500].copy()
    w = np.sin(np.linspace(0, np.pi / 2, k))
    y[-k:] = y[-k:] * w[::-1] + x[:k] * w
    p = np.sort(np.abs(y))[int(len(y) * 0.999)]
    return np.tanh(y / p * 0.8)


def final(cual):
    """Las cortinas del final son música, pero suenan como efecto: van aquí, en mono."""
    import musica
    return musica.__dict__[cual]().mean(axis=0)


# nombre: (volumen en dB LUFS-ish de pico percibido, [tomas])
CATALOGO = {
    "paso": (-27, [lambda k=k: paso(k) for k in range(4)]), "clic": (-23, [lambda: lee("clic")]),
    "ataque": (-14, [lambda: lee("ataque-2"), lambda: lee("ataque-1")]), "muere": (-15, [lambda: eco(lee("muere"), 0.3, 0.1)]),
    "campana": (-15, [lambda: eco(lee("campana"), 0.5, 0.16)]), "voto": (-17, [voto]), "otroVoto": (-22, [otro_voto]),
    "mazo": (-17, [lambda: lee("mazo")]), "tic": (-25, [lambda: I.caja_china(84)]), "caida": (-17, [caida]),
    "disfraz": (-16, [disfraz]), "risa": (-16, [risa]), "lombriz": (-13, [lambda: eco(lee("lombriz", baja=30), 0.4, 0.12)]),
    "traga": (-14, [traga]), "eructo": (-14, [eructo]), "grunido": (-16, [grunido]), "festejo": (-17, [lambda: eco(lee("festejo"), 0.3, 0.1)]),
    "saluda": (-19, [saluda]), "baila": (-19, [baila]), "acusa": (-18, [acusa]), "llora": (-19, [llora]),
    "apagon": (-15, [apagon]), "radio": (-20, [radio]), "derrumbe": (-13, [derrumbe]), "alarma": (-20, [alarma]), "reparado": (-16, [reparado]),
    "tunelBaja": (-17, [tunel_baja]), "tunelSale": (-17, [tunel_sale]), "tunelCambia": (-20, [tunel_cambia]),
    "exito": (-16, [exito]), "fallo": (-19, [fallo]), "nota": (-19, [lambda: I.kalimba(74, 1.0)]),
    "madera": (-19, [madera]), "bola": (-22, [lambda k=k: bola(k) for k in range(3)]), "carta": (-23, [carta]), "cosecha": (-18, [cosecha]),
    "cruje": (-21, [cruje]), "pone": (-19, [pone]), "revienta": (-18, [revienta]), "salta": (-20, [salta]), "aterriza": (-18, [aterriza]),
    "chapuzon": (-19, [chapuzon]), "lanza": (-23, [lanza]), "sirena": (-22, [sirena]),
    "ganaChampis": (-15, [lambda: final("gana_champis")]), "ganaTopos": (-15, [lambda: lee("final-topos")]),
    "ambHuerta": (-34, [amb_huerta]), "ambAgua": (-31, [amb_agua]), "ambFuego": (-31, [amb_fuego]),
}


def fuerza(x):
    """Qué tan fuerte se oye: el mejor cuarto de segundo, con el oído corregido (parecido a K)."""
    y = filtra(x, 90, 14000)
    y = y + 0.6 * filtra(y, 1500, 14000)
    k = int(0.25 * SR)
    c = np.cumsum(np.r_[0, y ** 2, np.zeros(k)])
    return 10 * np.log10((c[k:] - c[:-k]).max() / k + 1e-12)


def main(mp3, mapa):
    tira, M, pos = [np.zeros(int(0.1 * SR))], {}, int(0.1 * SR)
    for n, (db, tomas) in CATALOGO.items():
        for f in tomas:
            x = np.asarray(f(), float)
            x = x * 10 ** ((db - fuerza(x)) / 20)
            m = np.abs(x).max()
            if m > 0.95:                        # un golpe muy corto topa antes de llegar: se aprieta, no se recorta
                x = np.tanh(x / m * 1.4) / np.tanh(1.4) * 0.95
            largo = len(x)
            if n.startswith("amb"):             # colchón a los dos lados: el bucle no puede caer en silencio
                k = int(0.12 * SR)
                x = np.r_[x[-k:], x, x[:k]]
                M.setdefault(n, []).append([round((pos + k) / SR, 4), round(largo / SR, 4)])
            else:
                M.setdefault(n, []).append([round(pos / SR, 4), round(largo / SR, 4)])
            h = np.zeros(int(0.12 * SR))
            tira += [x, h]
            pos += len(x) + len(h)
    y = np.concatenate(tira)
    b = (np.clip(y, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "96k", mp3], input=b, check=True)
    with open(mapa, "w") as s:
        s.write("/* Generado por juegos/topo/audio/fuente/efectos.py: no editar a mano.\n   Dónde empieza y cuánto dura (s) cada efecto dentro de juegos/topo/audio/efectos.mp3. */\nexport const TP_SONIDOS = {\n")
        s.write(",\n".join(f'  {n}: [{", ".join(f"[{a}, {b}]" for a, b in v)}]' for n, v in M.items()) + "\n};\n")
    print(len(M), "efectos,", round(len(y) / SR, 1), "s")


if __name__ == "__main__":
    main(f"{AQUI}/../efectos.mp3", f"{AQUI}/../../../../colabtex/src/juegos/topo-sonidos.js")
