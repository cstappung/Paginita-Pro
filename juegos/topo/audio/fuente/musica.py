"""El Topo — la música. `python3 musica.py <carpeta>` escribe los WAV.

Todo sale del mismo gancho silbado en Re menor: la partida lo canta entero, la
reunión lo susurra a pedazos, el peligro lo corre y los dos finales lo cierran
(en mayor para los champis, con tuba para los topos). La reunión y el final
de los topos que suenan hoy son los de ElevenLabs (`elevenlabs/`): los de
aquí quedan de repuesto, listos por si algún día hay que sacar aquellos. Las tres primeras son
bucles: se mezclan en un anillo (la cola del último compás cae sobre el
primero, reverberación incluida) y por eso la vuelta no se nota.
"""
import sys, wave
from functools import lru_cache
import numpy as np
import instrumentos as I
from instrumentos import SR, nota

azar = np.random.default_rng(11)


@lru_cache(None)
def _suena(fn, args):
    return getattr(I, fn)(*args)


class Pista:
    """Un lienzo estéreo de `compases`; si es bucle, lo que se pasa vuelve al inicio."""

    def __init__(s, bpm, compases, swing=0.0, bucle=True, cola=0.0):
        s.b = 60 / bpm
        s.swing = swing
        s.bucle = bucle
        s.n = int(round((compases * 4 * s.b + cola) * SR))
        s.seco = np.zeros((2, s.n))
        s.eco = np.zeros((2, s.n))

    def seg(s, compas, corchea):
        """Corchea (0–8, con fracciones) a segundos; las impares llegan tarde si hay swing."""
        c = compas * 8 + corchea
        e = np.floor(c)
        par, r = e // 2, e % 2
        return (par + (0.5 + s.swing) * r + (c - e) * 0.5) * s.b

    def pon(s, x, t, vol=0.3, pan=0.0, eco=0.15, humano=0.004):
        a = int(round((t + azar.normal(0, humano)) * SR))
        g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.2
        v = vol * (1 + azar.normal(0, 0.05))
        if s.bucle:
            ix = (a + np.arange(len(x))) % s.n
        else:
            a = max(0, a)
            x = x[:max(0, s.n - a)]
            ix = a + np.arange(len(x))
        for c in (0, 1):
            np.add.at(s.seco[c], ix, x * v * g[c])
            np.add.at(s.eco[c], ix, x * v * g[c] * eco)

    def toca(s, fn, args, compas, corchea, **k):
        s.pon(_suena(fn, tuple(args)), s.seg(compas, corchea), **k)

    def frase(s, fn, notas, compas, corto=None, **k):
        """notas: [(corchea, 'D5', cuánto en corcheas)]; las que se tocan van ligadas."""
        grupos, g = [], []
        for c, n, d in notas:
            if g and abs(g[-1][0] + g[-1][2] - c) > 1e-6:
                grupos.append(g); g = []
            g.append((c, n, d))
        grupos.append(g)
        for g in grupos:
            t0 = s.seg(compas, g[0][0])
            ds = [s.seg(compas, c + d) - s.seg(compas, c) for c, _, d in g]
            a = [[nota(n) for _, n, _ in g], ds]
            x = getattr(I, fn)(*a, **({"corto": corto} if corto else {}))
            s.pon(x, t0, humano=0.002, **k)

    def mezcla(s, seg=0.8, brillo=5000, humedo=1.0, drive=1.0):
        ir = I.sala(seg, brillo)
        out = np.zeros_like(s.seco)
        for c in (0, 1):
            if s.bucle:
                h = np.zeros(s.n); m = min(s.n, ir.shape[1]); h[:m] = ir[c][:m]
                w = np.fft.irfft(np.fft.rfft(s.eco[c]) * np.fft.rfft(h), s.n)
            else:
                m = 1 << int(np.ceil(np.log2(s.n + ir.shape[1])))
                w = np.fft.irfft(np.fft.rfft(s.eco[c], m) * np.fft.rfft(ir[c], m), m)[:s.n]
            out[c] = s.seco[c] + humedo * w
        # un filtro circular quita lo que hay bajo 32 Hz sin romper el bucle
        F = np.fft.rfft(out, axis=1); f = np.fft.rfftfreq(s.n, 1 / SR)
        F = F / np.sqrt(1 + (38 / np.maximum(f, 1e-3)) ** 4)
        F = F * (1 + 1.5 * f ** 2 / (f ** 2 + 2600 ** 2)) * (1 - 0.22 / (1 + (f / 110) ** 2))   # más aire, menos barriga
        out = np.fft.irfft(F, s.n, axis=1)
        out = np.tanh(out * drive * 1.1) / 1.1
        return out * (0.86 / np.abs(out).max())


def escribe(ruta, x):
    y = (np.clip(x.T, -1, 1) * 32767).astype("<i2")
    with wave.open(ruta, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())


AC = {  # acorde -> (bajo, quinta, voces del medio)
    "Dm": ("D2", "A1", ["D4", "F4", "A4"]), "Gm": ("G1", "D2", ["D4", "G4", "Bb4"]),
    "A7": ("A1", "E2", ["C#4", "G4", "A4"]), "Bb": ("Bb1", "F2", ["D4", "F4", "Bb4"]),
    "F": ("F1", "C2", ["C4", "F4", "A4"]), "C7": ("C2", "G1", ["C4", "E4", "Bb4"]),
    "D7": ("D2", "A1", ["C4", "F#4", "A4"]), "E7": ("E2", "B1", ["D4", "G#4", "B4"]),
    "D": ("D2", "A1", ["D4", "F#4", "A4"]), "G": ("G1", "D2", ["D4", "G4", "B4"]),
    "A": ("A1", "E2", ["C#4", "E4", "A4"]),
}

# El gancho: «du-du-DUU, di-du DU-du». Tres notas que suben, un semitono pícaro y vuelta a casa.
GANCHO = [
    [(0, "D5", 1), (2, "D5", 1), (3, "F5", 1), (4, "A5", 2), (6, "G#5", 1), (7, "A5", 1)],
    [(0, "F5", 1.5), (2, "D5", 1.5)],
    [(0, "G5", 1), (2, "G5", 1), (3, "Bb5", 1), (4, "D6", 2), (6, "C#6", 1), (7, "D6", 1)],
    [(0, "Bb5", 1), (1, "A5", 1), (2, "G5", 1), (3, "E5", 1.5)],
    [(0, "D5", 1), (2, "D5", 1), (3, "F5", 1), (4, "A5", 2), (6, "G#5", 1), (7, "A5", 1)],
    [(0, "F5", 1.5), (2, "D5", 1.5)],
    [(0, "D5", 1), (1, "F5", 1), (2, "Bb5", 2), (4, "A5", 1), (5, "G5", 1), (6, "E5", 1), (7, "C#5", 1)],
    [(0, "D5", 2.5)],
]
RESPUESTA = {1: [(4, "A4"), (5, "C5"), (6, "D5"), (7, "F5")], 3: [(5, "C#5"), (6, "E5"), (7, "G5")],
             5: [(4, "D5"), (5, "C5"), (6, "A4"), (7, "F4")], 7: [(4, "A4"), (5, "A4"), (6, "D5")]}
VUELTA = [["Dm"], ["Dm"], ["Gm"], ["A7"], ["Dm"], ["Dm"], ["Bb", "A7"], ["Dm"]]
PUENTE = [["F"], ["C7"], ["F"], ["D7"], ["Gm"], ["C7"], ["F", "A7"], ["Dm", "A7"]]
CANTO_B = [
    [(0, "A5", 2), (2, "C6", 2), (4, "A5", 1), (5, "F5", 1), (6, "C5", 1.5)],
    [(0, "Bb5", 2), (2, "G5", 2), (4, "E5", 1), (5, "G5", 1), (6, "Bb5", 1.5)],
    [(0, "A5", 2), (2, "C6", 2), (4, "F6", 2), (6, "C6", 1.5)],
    [(0, "A5", 1), (1, "F#5", 1), (2, "A5", 1), (3, "C6", 1), (4, "D6", 3)],
    [(0, "Bb5", 2), (2, "D6", 2), (4, "Bb5", 1), (5, "G5", 1), (6, "D5", 1.5)],
    [(0, "G5", 2), (2, "Bb5", 2), (4, "G5", 1), (5, "E5", 1), (6, "C5", 1.5)],
    [(0, "F5", 1), (1, "G5", 1), (2, "A5", 2), (4, "G5", 1), (5, "E5", 1), (6, "C#5", 1.5)],
    [(0, "D5", 3)],
]


def ac(L, corchea):
    return AC[L[0] if len(L) == 1 or corchea < 4 else L[1]]


def bajo2(p, c, L, sig, vol=0.36, anda=False):
    """En dos: fundamental, quinta y una nota de paso medio tono debajo de la que viene."""
    r = ac(L, 0)
    p.toca("bajo", (nota(r[0]), 0.75), c, 0, vol=vol, eco=0.05)
    q = ac(L, 4)
    p.toca("bajo", (nota(q[0] if len(L) > 1 else q[1]), 0.6), c, 4, vol=vol * 0.92, eco=0.05)
    if anda:
        p.toca("bajo", (nota(q[0]) + (3 if "m" in L[-1] else 4), 0.3), c, 6, vol=vol * 0.7, eco=0.05)
    s = nota(AC[sig[0]][0])
    p.toca("bajo", (s - 1 if c % 2 else s + 1, 0.25), c, 7, vol=vol * 0.62, eco=0.05)


def puntillas(p, c, L, vol=0.13, pan=0.35):
    """Las cuerdas pellizcadas de puntillas, a contratiempo."""
    for k, e in enumerate((1, 3, 5, 7)):
        v = ac(L, e)[2]
        p.toca("pizz", (nota(v[(k + c) % 3]),), c, e, vol=vol, pan=pan, eco=0.22)
        p.toca("pizz", (nota(v[(k + c + 1) % 3]) + 12,), c, e, vol=vol * 0.55, pan=pan + 0.2, eco=0.22)


def bateria(p, c, nivel=1, relleno=False):
    p.toca("bombo", (), c, 0, vol=0.26, eco=0.03)
    if nivel > 1:
        p.toca("bombo", (), c, 4, vol=0.18, eco=0.03)
        p.toca("bombo", (), c, 3, vol=0.1, eco=0.03)
    for e in (2, 6):
        p.toca("chasquido", (), c, e, vol=0.2, pan=-0.25, eco=0.35)
        if nivel > 2:
            p.toca("palma", (), c, e, vol=0.11, pan=0.2, eco=0.3)
    if nivel > 0:
        for e, v in ((0, .5), (2, .9), (3, .55), (4, .5), (6, .9), (7, .6)):
            p.toca("escobilla", (False,), c, e, vol=0.11 * v, pan=0.3, eco=0.12)
        p.toca("escobilla", (True,), c, 1, vol=0.03, pan=0.3, eco=0.12)
    if relleno:
        for k, e in enumerate((4, 5, 6, 6.5, 7, 7.5)):
            p.toca("caja_china", (79 + k * 2,), c, e, vol=0.09 + 0.012 * k, pan=-0.4 + 0.15 * k, eco=0.3)


def partida():
    p = Pista(116, 40, swing=0.12)
    for s, tipo in enumerate("abcda"):          # A, B… cada letra son 8 compases
        ult = s == 4
        for k in range(8):
            c = s * 8 + k
            V = PUENTE if tipo == "c" else VUELTA
            L, sig = V[k], V[(k + 1) % 8]
            if tipo == "d":                      # el respiro: bajo, chasquidos y susurros
                bajo2(p, c, L, sig, 0.38, True)
                bateria(p, c, 0, k == 7)
                p.toca("caja_china", (77,), c, 3, vol=0.07, pan=0.45, eco=0.4)
                p.toca("caja_china", (72,), c, 7, vol=0.05, pan=0.45, eco=0.4)
                continue
            bajo2(p, c, L, sig, anda=tipo == "c" or ult)
            puntillas(p, c, L, 0.12 if tipo != "c" else 0.08)
            bateria(p, c, {"a": 1, "b": 2, "c": 2}[tipo] + (1 if ult else 0), k == 7)
            if tipo == "c" or ult:
                for e, b in ((2, True), (5, False), (6, True)):
                    v = [nota(n) + 12 for n in ac(L, e)[2]]
                    x = _suena("ukelele", (tuple(v), 0.4, b, 0.12))
                    p.pon(x, p.seg(c, e), vol=0.1 if tipo == "c" else 0.075, pan=-0.45, eco=0.15)
        for k in range(8):
            c = s * 8 + k
            if tipo in "ab":
                p.frase("silbido", GANCHO[k], c, vol=0.155, pan=-0.05, eco=0.4)
                for e, n in RESPUESTA.get(k, []):
                    p.toca("marimba", (nota(n) + (12 if ult else 0),), c, e, vol=0.24, pan=0.28, eco=0.25)
            if tipo == "b" or ult:               # la segunda voz, una tercera por debajo
                seg = {"D5": "A4", "F5": "D5", "A5": "F5", "G#5": "E5", "G5": "D5", "Bb5": "G5", "D6": "Bb5",
                       "C#6": "A5", "E5": "C#5", "C#5": "A4"}
                for e, n, d in GANCHO[k]:
                    p.toca("marimba", (nota(seg[n]),), c, e, vol=0.15, pan=0.4, eco=0.25)
            if ult and k in (0, 2, 4, 6):
                for e, n, d in GANCHO[k]:
                    p.toca("kalimba", (nota(n) + 12,), c, e, vol=0.055, pan=-0.4, eco=0.4)
            if tipo == "c":
                p.frase("clarinete", CANTO_B[k], c, vol=0.15, pan=0.1, eco=0.3)
                v = ac(PUENTE[k], 0)[2]
                for e, i in ((0, 0), (1, 1), (3, 2), (4, 1), (6, 2), (7, 0)):
                    p.toca("kalimba", (nota(ac(PUENTE[k], e)[2][i]) + 12,), c, e, vol=0.085, pan=-0.3, eco=0.35)
        if tipo == "d":
            G = [(1, "D3", 1), (2, "F3", 1), (3, "A3", 2.5)], [(1, "G#3", 1), (2, "A3", 1), (3, "F3", 2)], \
                [(1, "G3", 1), (2, "Bb3", 1), (3, "D4", 2.5)], [(1, "C#4", 1), (2, "D4", 1), (3, "Bb3", 1), (4, "A3", 2)]
            for k in range(8):
                c = s * 8 + k
                if k < 7:
                    p.frase("clarinete", G[k % 4], c, corto=0.8, vol=0.17, pan=0.15, eco=0.35)
                if k % 2:
                    for e, n in ((5, "A5"), (6, "D6")) if k < 4 else ((4, "F5"), (5, "A5"), (6, "D6"), (7, "A5")):
                        p.toca("kalimba", (nota(n),), c, e, vol=0.1, pan=-0.35, eco=0.6)
            p.frase("silbido", [(4, "A4", 1), (5, "B4", 1), (6, "C#5", 1), (7, "E5", 1)], s * 8 + 7, vol=0.13, eco=0.5)
    return p.mezcla(0.75, 5200)


def reunion():
    """Quién fue. Poca nota y mucho aire, para que se pueda hablar encima."""
    p = Pista(104, 16, swing=0.12)
    B = [["D2", 0], ["D2", 3], ["F2", 4], ["G2", 6], ["G#2", 7]], [["A2", 0], ["A2", 3], ["F2", 4], ["E2", 6], ["C#2", 7]]
    for c in range(16):
        g = 5 if 8 <= c < 12 else 0
        for n, e in B[c % 2]:
            p.toca("bajo", (nota(n) + g - (12 if g and nota(n) > 41 else 0), 0.55), c, e, vol=0.34 if e in (0, 4) else 0.25, eco=0.06)
        for e in (0, 2, 4, 6):
            p.toca("caja_china", (84 if e % 4 == 0 else 79,), c, e, vol=0.075, pan=0.4, eco=0.35)
        for e in (2, 6):
            p.toca("chasquido", (), c, e, vol=0.13, pan=-0.3, eco=0.45)
        p.toca("escobilla", (True,), c, 3, vol=0.03, pan=0.2, eco=0.2)
    F = {0: [(1, "D4", 1), (2, "F4", 1), (3, "A4", 2.5)], 2: [(1, "G#4", 1), (2, "A4", 1), (3, "F4", 3)],
         4: [(1, "D4", 1), (2, "F4", 1), (3, "A4", 1), (4, "C5", 1), (5, "B4", 2.5)], 6: [(0, "Bb4", 1), (1, "A4", 1), (2, "E4", 1), (3, "C#4", 3)],
         8: [(1, "G4", 1), (2, "Bb4", 1), (3, "D5", 2.5)], 10: [(1, "C#5", 1), (2, "D5", 1), (3, "Bb4", 3)],
         12: [(1, "A4", 1), (2, "G#4", 1), (3, "A4", 1), (4, "F4", 3)], 14: [(0, "E4", 1), (1, "F4", 1), (2, "E4", 1), (3, "C#4", 1), (4, "D4", 3)]}
    for c, f in F.items():
        p.frase("clarinete", f, c, vol=0.13, pan=0.12, eco=0.4)
    for c, L in {1: [(4, "D5"), (5, "A5")], 3: [(4, "F5"), (6, "G#5")], 5: [(4, "D5"), (5, "F5"), (6, "B5")], 7: [(5, "G5"), (6, "C#6")],
                 9: [(4, "G5"), (5, "D6")], 11: [(4, "Bb5"), (6, "C#6")], 13: [(5, "A5"), (6, "D6")], 15: [(5, "A4"), (6, "C#5"), (7, "E5")]}.items():
        for e, n in L:
            p.toca("vibra", (nota(n),), c, e, vol=0.09, pan=-0.35, eco=0.5)
    return p.mezcla(1.0, 4200)


def peligro():
    """Correr: el gancho al doble, tuba en los tiempos y cuerdas nerviosas."""
    p = Pista(152, 16)
    A = [["Dm"], ["Dm"], ["Gm"], ["A7"], ["Dm"], ["Bb"], ["E7"], ["A7"]]
    H = [(0, "D5"), (1, "D5"), (1.5, "F5"), (2, "A5"), (3, "G#5"), (3.5, "A5"), (4, "F5"), (5, "D5"), (6, "A5"), (7, "F5")]
    H2 = [(0, "G5"), (1, "G5"), (1.5, "Bb5"), (2, "D6"), (3, "C#6"), (3.5, "D6"), (4, "Bb5"), (5, "G5"), (6, "D6"), (7, "Bb5")]
    H3 = [(k / 2, n) for k, n in enumerate("A5 G5 E5 C#5 E5 G5 A5 Bb5 A5 G5 E5 C#5 A4 C#5 E5 G5".split())]
    H4 = [(k / 2, n) for k, n in enumerate("D6 A5 F5 D5 F5 A5 D6 F6 E6 C#6 A5 G5 E5 C#5 A4 A4".split())]
    H5 = [(k / 2, n) for k, n in enumerate("D5 F5 Bb5 F5 D5 F5 Bb5 D6 Bb5 F5 D5 F5 Bb5 D6 F6 D6".split())]
    H6 = [(k / 2, n) for k, n in enumerate("E5 G#5 B5 D6 B5 G#5 E5 G#5 B5 D6 E6 D6 B5 G#5 E5 D5".split())]
    M = [H, H4, H2, H3, H, H5, H6, H3]
    for c in range(16):
        L = A[c % 8]
        a = AC[L[0]]
        for e, n in ((0, a[0]), (2, a[1]), (4, a[0]), (6, a[1])):
            x = I.metal([nota(n) + (12 if nota(n) < 34 else 0)], [p.b * 0.55], 0.5, 0.8)
            p.pon(x, p.seg(c, e), vol=0.21, pan=-0.1, eco=0.12)
            p.toca("bajo", (nota(n), 0.35), c, e, vol=0.24, eco=0.04)
        for k in range(16):
            e = k / 2
            if k % 4 != 0:
                p.toca("pizz", (nota(a[2][k % 3]) + 12, 0.25), c, e, vol=0.1 if k % 2 == 0 else 0.065, pan=0.4, eco=0.2)
            p.toca("huevo", (), c, e, vol=0.055 if k % 2 == 0 else 0.032, pan=0.25, eco=0.1)
        for e in (0, 4):
            p.toca("bombo", (), c, e, vol=0.27, eco=0.04)
        for e in (2, 6, 7.5) if c % 4 != 3 else (2, 5, 6, 6.5, 7, 7.5):
            p.toca("palma", (), c, e, vol=0.13, pan=-0.2, eco=0.22)
        for e, n in M[c % 8]:
            p.toca("xilofono", (nota(n) + 12,), c, e, vol=0.14, pan=0.15 if c < 8 else -0.15, eco=0.25)
            if c >= 8:
                p.toca("marimba", (nota(n), 0.4), c, e, vol=0.13, pan=0.3, eco=0.2)
        v = [nota(n) for n in a[2]]
        x = I.cuerdas([v[0], v[2]] if c % 2 == 0 else [v[1], v[2]], 4 * p.b, 0.75, 152 / 60 * 4)
        p.pon(x, p.seg(c, 0), vol=0.06, pan=-0.35, eco=0.3)
        if c % 8 == 7:
            p.frase("clarinete", [(4, "A4", 1), (5, "Bb4", 1), (6, "B4", 1), (7, "C#5", 1)], c, vol=0.12, eco=0.3)
    return p.mezcla(0.7, 5200)


def gana_champis():
    p = Pista(132, 3, swing=0.08, bucle=False, cola=2.6)
    f = [(0, "D5", 1), (2, "D5", 1), (3, "F#5", 1), (4, "A5", 2), (6, "G#5", 1), (7, "A5", 1)], \
        [(0, "B5", 1), (1, "A5", 1), (2, "B5", 1), (3, "C#6", 1), (4, "D6", 1), (5, "A5", 1), (6, "B5", 1), (7, "C#6", 1)], [(0, "D6", 5)]
    for c, L in enumerate((["D"], ["G", "A"], ["D"])):
        p.frase("silbido", f[c], c, vol=0.15, eco=0.35)
        for e, n, d in f[c]:
            p.toca("marimba", (nota(n) - 12,), c, e, vol=0.2, pan=0.3, eco=0.25)
            p.toca("campanita", (nota(n) + 12, 1.0), c, e, vol=0.05, pan=-0.3, eco=0.4)
        if c < 2:
            for e in (0, 4):
                p.toca("bajo", (nota(ac(L, e)[0]), 0.6), c, e, vol=0.36, eco=0.05)
                p.toca("bombo", (), c, e, vol=0.28, eco=0.05)
            for e in (2, 6):
                p.toca("palma", (), c, e, vol=0.24, eco=0.3)
            for e, b in ((0, True), (2, True), (3, False), (4, True), (6, True), (7, False)):
                v = tuple(nota(n) + 12 for n in ac(L, e)[2])
                p.pon(_suena("ukelele", (v, 0.5, b, 0.16)), p.seg(c, e), vol=0.16, pan=-0.4, eco=0.15)
        else:
            v = tuple(nota(n) for n in ("D4", "F#4", "A4", "D5", "F#5"))
            p.pon(I.ukelele(v, 1.8, True, 0.7), p.seg(2, 0), vol=0.3, pan=-0.3, eco=0.3)
            p.toca("bajo", (nota("D2"), 1.8), 2, 0, vol=0.42, eco=0.08)
            p.toca("bombo", (), 2, 0, vol=0.34, eco=0.1)
            p.toca("platillo", (2.2,), 2, 0, vol=0.09, eco=0.2)
            p.pon(I.metal([nota("D4")], [p.b * 3], 0.62, 0.9), p.seg(2, 0), vol=0.09, pan=0.2, eco=0.3)
            p.pon(I.metal([nota("A4")], [p.b * 3], 0.62, 0.9), p.seg(2, 0), vol=0.08, pan=-0.2, eco=0.3)
            for k, n in enumerate("D5 F#5 A5 D6 F#6 A6 D7".split()):
                p.toca("campanita", (nota(n), 1.4), 2, 1 + k * 0.33, vol=0.075, pan=-0.5 + k * 0.16, eco=0.6)
            p.toca("palma", (), 2, 4, vol=0.2, eco=0.4); p.toca("palma", (), 2, 5, vol=0.24, eco=0.4)
    return p.mezcla(0.9, 6500)


def gana_topos():
    p = Pista(108, 3, swing=0.12, bucle=False, cola=2.6)
    f = [(0, "D2", 1), (2, "D2", 1), (3, "F2", 1), (4, "A2", 2), (6, "G#2", 1), (7, "A2", 1)], \
        [(0, "Bb2", 1), (1, "A2", 1), (2, "F2", 1), (3, "E2", 1), (4, "C#2", 2.2)]
    for c in (0, 1):
        for e, n, d in f[c]:
            p.pon(I.metal([nota(n)], [p.b * d * 0.5], 0.6, 0.78), p.seg(c, e), vol=0.36, eco=0.2)
            p.toca("pizz", (nota(n) + 24,), c, e, vol=0.16, pan=0.35, eco=0.3)
            p.toca("bajo", (nota(n), 0.4), c, e, vol=0.16, eco=0.05)
        for e in (2, 6):
            p.toca("chasquido", (), c, e, vol=0.22, pan=-0.3, eco=0.5)
        p.toca("caja_china", (76,), c, 1, vol=0.08, pan=0.4, eco=0.4)
    t = _desliza(nota("A4"), nota("D4"), 0.42)
    p.pon(t, p.seg(1, 6.2), vol=0.17, pan=0.15, eco=0.35)
    for n, v in (("D2", .4), ("A2", .28), ("D3", .22), ("F3", .16), ("A3", .12)):
        p.pon(I.metal([nota(n)], [p.b * 2.6], 0.66, 0.92), p.seg(2, 0.6), vol=v, pan=(nota(n) - 48) / 60, eco=0.3)
    p.toca("tambor", (38, 1.0), 2, 0.6, vol=0.5, eco=0.3)
    p.toca("bombo", (), 2, 0.6, vol=0.3, eco=0.2)
    p.toca("platillo", (1.8,), 2, 0.6, vol=0.05, eco=0.2)
    p.toca("pizz", (nota("D4"),), 2, 6, vol=0.2, pan=0.3, eco=0.5)
    p.toca("pizz", (nota("D3"),), 2, 7, vol=0.24, pan=-0.2, eco=0.5)
    return p.mezcla(1.1, 4800)


def _desliza(a, b, d):
    """El clarinete que resbala de una nota a otra."""
    k = 24
    return I.clarinete(list(np.linspace(a, b, k)), [d / k] * k, 1.0, 0.0)


if __name__ == "__main__":
    ir = sys.argv[1] if len(sys.argv) > 1 else "."
    for n in sys.argv[2:] or ["partida", "reunion", "peligro", "gana_champis", "gana_topos"]:
        x = globals()[n]()
        escribe(f"{ir}/{n.replace('_', '-')}.wav", x)
        print(n, x.shape[1], round(x.shape[1] / SR, 3), "s")
