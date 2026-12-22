"""Basta — el grito. `pip install numpy pyworld && python3 grito.py`

Deja `grito-1.flac` a `grito-3.flac`, que `efectos.py` mezcla con el golpe.

De dónde salen las voces: `voces/0.flac` a `9.flac` son diez personas que no
existen (0–4 agudas, 5–9 graves) diciendo «¡BASTA!» con el modelo de voz
abierto Supertonic 3 (sherpa-onnx, `lang: es`, 16 pasos, velocidad 1). Lo
dicen hablando, no gritando. Aquí cada una se vuelve a cantar con WORLD
(`pyworld`) como suena un grito: más aguda, con la «a» final sostenida y
cayendo, la boca abierta (formantes arriba) y mucha más fuerza entre 1 y
5 kHz. Diez personas, dos veces cada una y no del todo a tiempo, más una que
manda: eso es una mesa gritando. En las tres tomas manda alguien distinto.
"""
import os, subprocess
import numpy as np
import pyworld as pw

SR, CUADRO = 44100, 5.0                      # muestras por segundo y ms por cuadro de WORLD
CPS = 1000 / CUADRO
AQUI = os.path.dirname(os.path.abspath(__file__))
TA = 0.42                                    # segundo en que revienta la «T» de BAS-TA en lo que devuelve `grita`
ALTO = {0: 455, 1: 490, 2: 430, 3: 520, 4: 470, 5: 300, 6: 275, 7: 262, 8: 285, 9: 245}   # a cuántos Hz grita cada una
rng = np.random.default_rng(1)


def lee(ruta):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)


def fuerza(x):
    return np.sqrt((x ** 2).mean())


def banda(x, a, b):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < a) | (f > b)] = 0
    y = np.fft.irfft(X, len(x))
    h = int(SR / CPS)
    n = len(y) // h
    e = np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1))
    return e / e.max()


def partes(x):
    """En cuadros: dónde empieza la «b», el centro de la «a», la «s» (dos puntas) y la segunda «a»."""
    voz, silba = banda(x, 150, 1500), banda(x, 4500, 14000)
    a = b = silba.argmax()
    while silba[a - 1] > 0.18:
        a -= 1
    while silba[b + 1] > 0.18:
        b += 1
    p = np.flatnonzero(voz[:a] > 0.08)
    huecos = np.flatnonzero(np.diff(p) > 12)
    ini = p[huecos[-1] + 1] if len(huecos) else p[0]
    ta = b + 4 + np.flatnonzero(voz[b + 4:] > 0.1)[0]
    return ini, ini + 3 + voz[ini + 3:a - 4].argmax(), a, b, ta


def analiza(k):
    x = lee(f"{AQUI}/voces/{k}.flac")
    f0, t = pw.harvest(x, SR, f0_floor=70, f0_ceil=600, frame_period=CUADRO)
    f0 = pw.stonemask(x, f0, t, SR)
    return x, partes(x), pw.cheaptrick(x, f0, t, SR), pw.d4c(x, f0, t, SR)


VOZ = {k: analiza(k) for k in ALTO}


def lento(n, k):
    """Un temblor lento entre −1 y 1, para que nada quede quieto."""
    m = n // k + 3
    return np.interp(np.arange(n) / k, np.arange(m), rng.normal(0, 0.5, m))


def grita(quien, alto, largo=0.52, cae=0.15, tubo=1.07, ronco=0.0):
    x, (ini, v, sa, sb, ta), espectro, aire = VOZ[quien]
    n1, n2 = int(sa - ini) + 7, int(largo * CPS)
    # Qué cuadro del original va en cada momento: BAS tal como lo dijo (ahí está la «b»); de TA, solo el arranque, y luego la «a» fuerte sostenida.
    llega = np.clip((np.arange(n2) - 2) / 5, 0, 1)
    de = np.r_[ini - 6 + np.arange(n1), (1 - llega) * (ta + 0.8 * np.arange(n2)) + llega * (v + 3 + 3 * lento(n2, 14))]
    de = np.clip(np.round(de).astype(int), 0, len(espectro) - 1)
    S, A, N = espectro[de].copy(), aire[de].copy(), len(de)
    S[n1:] *= np.minimum(np.median(espectro[v - 2:v + 5].max(1)) / S[n1:].max(1), np.r_[np.full(6, 3.0), np.full(n2 - 6, 1e9)])[:, None]   # el soplido de la «t» no se infla
    S[:n1] *= (np.median(S[n1 + 10:].max(1)) / np.maximum(S[:n1].max(1), S[:n1].max() * 0.02))[:, None] ** 0.25
    f = np.arange(S.shape[1]) * SR / 2 / (S.shape[1] - 1)
    S = np.array([np.interp(f / tubo, f, s) for s in S])
    A = np.array([np.interp(f / tubo, f, a) for a in A])
    S *= 10 ** (np.interp(np.log2(np.maximum(f, 50)), np.log2([50, 300, 700, 1300, 2800, 4500, 8000, 20000]), [-9, -6, 0, 5, 11, 9, 4, -4]) / 10)
    u = np.linspace(0, 1, n2)
    tono = alto * np.r_[np.interp(np.linspace(0, 1, n1), [0, 0.5, 1], [0.80, 0.90, 0.94]), np.interp(u, [0, 0.1, 0.3, 0.7, 1], [0.95, 1.05, 1 - cae * 0.3, 1 - cae * 0.7, 0.8 - cae * 0.6])]
    tono *= 1 + 0.012 * lento(N, 9) + (0.006 + 0.05 * ronco) * rng.normal(0, 1, N)
    A = np.clip(A + 0.25 * ronco, 1e-6, 1 - 1e-6)
    y = pw.synthesize(*map(np.ascontiguousarray, (tono, S, A)), SR, CUADRO)
    c = int(n1 / CPS * SR)
    bas, taa = y[:c].copy(), y[c:].copy()
    r = int(0.012 * SR)
    bas[:r] *= np.linspace(0, 1, r)
    bas[-r:] *= np.linspace(1, 0, r)
    t = np.arange(len(taa)) / SR
    taa *= np.interp(t, [0, 0.012, 0.03, 0.06, 0.45 * largo, 0.8 * largo, largo - 0.01, t[-1]], [0, 0.12, 0.7, 1, 0.9, 0.52, 0.03, 0])
    if ronco:                                # la garganta raspa a la mitad del tono
        fa = 2 * np.pi * np.cumsum(np.interp(t * CPS, np.arange(n2), tono[n1:])) / SR
        taa *= 1 - 0.45 * ronco * (0.5 + 0.5 * np.sin(fa / 2))
    s = x[int((sa - 1) / CPS * SR):int((sb + 2) / CPS * SR)]
    s = np.interp(np.linspace(0, len(s) - 1, int(0.085 * SR)), np.arange(len(s)), s / fuerza(s)) * np.hanning(int(0.085 * SR)) ** 0.4
    k = x[int((ta - 6) / CPS * SR):int((ta + 1) / CPS * SR)]
    out = np.zeros(int(1.3 * SR))
    for seg, vol, z in ((TA - 0.101 - n1 / CPS, 0.85 / fuerza(bas), bas), (TA - 0.115, 0.6, s), (TA - 0.024, 0.4 / np.abs(k).max(), k), (TA, 1 / fuerza(taa[:len(taa) // 2]), taa)):
        i = int(seg * SR)
        out[i:i + len(z)] += vol * z
    return out


def mesa(manda):
    out = np.zeros(int(1.4 * SR))

    def pon(y, vol, tarde):
        i = int(tarde * SR)
        out[i:i + len(y)] += vol * y / fuerza(y[int((TA + 0.02) * SR):int((TA + 0.28) * SR)])
    for q, alto in ALTO.items():
        if q != manda:
            pon(grita(q, alto * rng.uniform(0.96, 1.04), rng.uniform(0.36, 0.5), rng.uniform(0.05, 0.35), ronco=0.3 if q > 4 else 0.1), 0.40, 0.002 + rng.uniform(0, 0.014))
            pon(grita(q, alto * rng.uniform(0.84, 1.12), rng.uniform(0.34, 0.56), rng.uniform(0, 0.45), rng.uniform(1, 1.16), 0.2), 0.22, 0.004 + rng.uniform(0, 0.022))
    pon(grita(manda, ALTO[manda] * 1.06, ronco=0.35 if manda > 4 else 0.15), 1.5, 0)
    return out / np.abs(out).max() * 0.95


if __name__ == "__main__":
    for i, manda in enumerate((5, 1, 8), 1):
        y = mesa(manda).astype(np.float32)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-sample_fmt", "s16", f"{AQUI}/grito-{i}.flac"], input=y.tobytes(), check=True)
