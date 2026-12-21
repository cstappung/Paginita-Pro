"""El Topo — los instrumentos: todo sintetizado con numpy, sin muestras ajenas.

Cuerda pulsada (Karplus-Strong), láminas de madera y metal (modos), silbido,
clarinete, tuba y percusión de mano. Cada función devuelve un arreglo mono a
44,1 kHz con pico cercano a 1; la mezcla está en `musica.py`.
"""
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


NOTAS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def nota(s):
    """'F#5' o 'Bb4' -> número MIDI."""
    n, i = NOTAS[s[0]], 1
    while s[i] in "#b":
        n += 1 if s[i] == "#" else -1
        i += 1
    return n + 12 * (int(s[i:]) + 1)


def t_(d):
    return np.arange(int(d * SR)) / SR


def norm(x, p=1.0):
    m = np.abs(x).max()
    return x * (p / m) if m > 0 else x


def orillas(x, a=0.002, b=0.01):
    x = x.copy()
    na, nb = min(len(x), max(1, int(a * SR))), min(len(x), max(1, int(b * SR)))
    x[:na] *= np.linspace(0, 1, na)
    x[-nb:] *= np.linspace(1, 0, nb)
    return x


def filtra(x, bajo=0, alto=SR, orden=2):
    """Pasabanda suave en frecuencia (Butterworth de magnitud, sin fase)."""
    n = len(x)
    m = 1 << int(np.ceil(np.log2(n + 2048)))
    X = np.fft.rfft(x, m)
    f = np.fft.rfftfreq(m, 1 / SR)
    H = np.ones_like(f)
    if bajo:
        H *= 1 / np.sqrt(1 + (bajo / np.maximum(f, 1e-3)) ** (2 * orden))
    if alto < SR / 2:
        H *= 1 / np.sqrt(1 + (f / alto) ** (2 * orden))
    return np.fft.irfft(X * H, m)[:n]


def ruido(d, bajo=0, alto=SR, orden=2):
    return norm(filtra(rng.standard_normal(int(d * SR)), bajo, alto, orden))


def cuerda(n, d, brillo=0.5, cae=0.996, punto=0.2):
    """Karplus-Strong por bloques de un período; se afina remuestreando."""
    f = hz(n)
    P = max(8, int(np.ceil(SR / f)))
    N = int(d * SR * 1.1) + 2 * P
    exc = rng.uniform(-1, 1, P)
    k = max(1, int((1 - brillo) * 12))
    exc = np.convolve(np.r_[exc, exc, exc], np.ones(k) / k, "same")[P:2 * P]
    q = max(1, int(P * punto))
    exc = exc - np.roll(exc, q)          # el punto donde se pulsa
    exc -= exc.mean()
    y = np.zeros(N)
    y[:P] = exc
    s = 0.5
    for i in range(P, N, P):
        j = min(N, i + P)
        a = y[i - P:j - P]
        b = np.r_[y[i - P - 1] if i > P else 0.0, a[:-1]]
        y[i:j] = cae * ((1 - s) * a + s * b)
    fr = SR / (P + 0.5)
    pos = np.arange(int(d * SR)) * (f / fr)
    pos = pos[pos < N - 1]
    return norm(orillas(np.interp(pos, np.arange(N), y), 0.001, 0.02))


def modos(n, d, L, golpe=0.0, gf=3000):
    """Lámina: suma de modos (razón, volumen, cuánto dura) y el clic del palo."""
    t, f = t_(d), hz(n)
    x = np.zeros_like(t)
    for r, v, c in L:
        if f * r < SR * 0.45:
            x += v * np.sin(2 * np.pi * f * r * t) * np.exp(-t / c)
    if golpe:
        g = ruido(0.02, gf * 0.5, gf * 1.8) * np.exp(-t_(0.02) / 0.004)
        x[:len(g)] += golpe * g[:len(x)]
    return norm(orillas(x, 0.0008, 0.02))


def marimba(n, d=0.9):
    k = 2 ** (-(n - 60) / 24)
    return modos(n, d, [(1, 1, 0.22 * k), (3.93, 0.3, 0.06 * k), (9.6, 0.1, 0.02 * k)], 0.18, 1800)


def xilofono(n, d=0.5):
    k = 2 ** (-(n - 72) / 24)
    return modos(n, d, [(1, 1, 0.11 * k), (3.0, 0.45, 0.06 * k), (6.1, 0.2, 0.025 * k)], 0.35, 3500)


def kalimba(n, d=1.4):
    return modos(n, d, [(1, 1, 0.42), (2.02, 0.08, 0.2), (5.43, 0.16, 0.05), (8.9, 0.06, 0.025)], 0.22, 2400)


def vibra(n, d=2.4):
    x = modos(n, d, [(1, 1, 0.9), (3.98, 0.18, 0.25), (10.1, 0.05, 0.05)], 0.05, 2500)
    return x * (1 + 0.22 * np.sin(2 * np.pi * 4.6 * t_(d)[:len(x)]))/1.22


def campanita(n, d=1.8):
    return modos(n, d, [(1, 1, 0.6), (2.76, 0.5, 0.3), (5.4, 0.25, 0.14), (8.9, 0.12, 0.07)], 0.05, 6000)


def pizz(n, d=0.42):
    x = cuerda(n, d, 0.35, 0.985, 0.28)
    t = t_(d)[:len(x)]
    return norm(filtra(x, 90, 4200) * np.exp(-t / 0.11))


def bajo(n, d=0.8):
    x = cuerda(n, d, 0.12, 0.993, 0.3)
    t = t_(d)[:len(x)]
    c = np.sin(2 * np.pi * hz(n) * t) * np.exp(-t / 0.33)
    dedo = ruido(0.03, 300, 1500) * np.exp(-t_(0.03) / 0.008)
    y = filtra(x, 35, 1300) * 0.55 * np.exp(-t / 0.3) + 0.8 * c
    y[:len(dedo)] += 0.09 * dedo
    return norm(orillas(y, 0.004, 0.05))


def ukelele(ns, d=0.5, baja=True, seco=0.16):
    out = np.zeros(int((d + 0.1) * SR))
    for i, n in enumerate(ns if baja else ns[::-1]):
        x = cuerda(n, d, 0.6, 0.99, 0.22)
        t = t_(d)[:len(x)]
        a = int(i * 0.011 * SR)
        out[a:a + len(x)] += x * np.exp(-t / seco) * (0.8 + 0.2 * i / len(ns))
    return norm(filtra(out, 180, 6500))


def _portamento(ns, ds, desliza=0.035, vib=0.0, vf=5.6, retraso=0.12):
    """La curva de tono de una frase ligada (en Hz), con vibrato que entra tarde."""
    N = int(sum(ds) * SR)
    m = np.zeros(N)
    v = np.zeros(N)
    a = 0
    for n, d in zip(ns, ds):
        b = min(N, a + int(round(d * SR)))
        m[a:b] = n
        tt = np.arange(b - a) / SR
        v[a:b] = np.clip((tt - retraso) / 0.15, 0, 1)
        a = b
    m[a:] = ns[-1]
    k = max(3, int(desliza * SR))
    h = np.hanning(k)
    m = np.convolve(np.r_[np.full(k, m[0]), m, np.full(k, m[-1])], h / h.sum(), "same")[k:-k]
    t = np.arange(N) / SR
    return hz(m + vib * v * np.sin(2 * np.pi * vf * t)), t


def silbido(ns, ds, vib=0.28):
    """Una frase silbada: casi un seno, con aire, un ataque que sube y vibrato."""
    f, t = _portamento(ns, ds, 0.04, vib)
    N = len(t)
    env = np.zeros(N)
    a = 0
    for i, d in enumerate(ds):
        b = min(N, a + int(round(d * SR)))
        L = b - a
        e = np.minimum(1, np.arange(L) / (0.03 * SR)) * (0.8 + 0.2 * np.sin(np.linspace(0.3, np.pi, L)))
        r = min(L, int(0.035 * SR))
        e[-r:] *= np.linspace(1, 0.35 if i < len(ds) - 1 else 0, r)
        f[a:b] *= 2 ** (-0.7 / 12 * np.exp(-np.arange(L) / (0.022 * SR)))
        env[a:b] = e
        a = b
    fa = 2 * np.pi * np.cumsum(f) / SR
    aire = filtra(rng.standard_normal(N), 900, 5000)
    x = np.sin(fa) + 0.05 * np.sin(2 * fa) + 0.018 * np.sin(3 * fa)
    x += 0.035 * aire * (1 + 0.7 * np.sin(fa))
    return norm(orillas(x * env))


def clarinete(ns, ds, brillo=1.0, vib=0.08, corto=1.0):
    """Impares fuertes y pares débiles; el timbre se abre con el soplo."""
    f, t = _portamento(ns, ds, 0.018, vib, 5.0, 0.2)
    N = len(t)
    env = np.zeros(N)
    a = 0
    for i, d in enumerate(ds):
        b = min(N, a + int(round(d * SR)))
        L = b - a
        u = max(1, int(L * corto))
        e = np.zeros(L)
        e[:u] = np.minimum(1, np.arange(u) / (0.022 * SR)) * (0.85 + 0.15 * np.sin(np.linspace(0, np.pi, u)))
        r = min(u, int(0.03 * SR))
        e[u - r:u] *= np.linspace(1, 0.15 if (i < len(ds) - 1 and corto >= 1) else 0, r)
        env[a:b] = e
        a = b
    fa = 2 * np.pi * np.cumsum(f) / SR
    x = np.zeros(N)
    for h, v in [(1, 1), (2, .05), (3, .42), (4, .05), (5, .22), (6, .04), (7, .1), (9, .05), (11, .025)]:
        x += v * brillo ** (h / 3) * np.sin(h * fa) * env ** (1 + h * 0.12) * (f * h < 14000)
    x += 0.012 * filtra(rng.standard_normal(N), 1500, 6000) * env
    return norm(orillas(filtra(x, 100, 5200)))


def metal(ns, ds, brillo=0.6, corto=0.85):
    """Tuba / trombón de juguete: todos los armónicos, que llegan un poco después."""
    f, t = _portamento(ns, ds, 0.02, 0.05, 5.0, 0.25)
    N = len(t)
    env, ab = np.zeros(N), np.zeros(N)
    a = 0
    for d in ds:
        b = min(N, a + int(round(d * SR)))
        L = b - a
        u = max(1, int(L * corto))
        e = np.zeros(L)
        e[:u] = np.minimum(1, np.arange(u) / (0.03 * SR)) * (0.75 + 0.25 * np.exp(-np.arange(u) / (0.12 * SR)))
        r = min(u, int(0.045 * SR))
        e[u - r:u] *= np.linspace(1, 0, r)
        env[a:b] = e
        a = b
    fa = 2 * np.pi * np.cumsum(f) / SR
    x = np.zeros(N)
    for h in range(1, 14):
        x += (brillo ** (h - 1)) * np.sin(h * fa) * env ** (1 + (h - 1) * 0.3) * (f * h < 12000)
    return norm(orillas(filtra(x, 40, 3800)))


def cuerdas(ns, d, tremolo=0.0, f_trem=12.0):
    """Sección de cuerdas: sierras desafinadas entre sí, pasadas por un filtro."""
    t = t_(d)
    x = np.zeros_like(t)
    for n in ns:
        for det in (-0.08, -0.03, 0.04, 0.09):
            f = hz(n + det)
            ph = rng.uniform(0, 1)
            x += 2 * ((f * t + ph) % 1) - 1
    x = filtra(x, 160, 2600)
    if tremolo:
        x *= 1 - tremolo * (0.5 + 0.5 * np.cos(2 * np.pi * f_trem * t))
    return norm(orillas(x, 0.03, 0.06))


# ---------- percusión de mano ----------
def chasquido():
    t = t_(0.12)
    x = ruido(0.12, 1300, 4200, 3) * np.exp(-t / 0.013)
    y = ruido(0.12, 900, 2400, 3) * np.exp(-t / 0.03) * 0.4
    r = int(0.009 * SR)
    x[r:] += 0.7 * x[:-r].copy()
    return norm(x + y)


def palma():
    out = np.zeros(int(0.2 * SR))
    for k, dt in enumerate((0, 0.008, 0.017, 0.024)):
        a = int(dt * SR)
        t = t_(0.17)
        out[a:a + len(t)] += ruido(0.17, 700, 3200) * np.exp(-t / (0.008 if k < 3 else 0.045)) * (0.7 + 0.1 * k)
    return norm(out)


def bombo(suave=1.0):
    t = t_(0.28)
    f = 48 + 60 * np.exp(-t / 0.022)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.085)
    c = ruido(0.02, 800, 3500) * np.exp(-t_(0.02) / 0.004)
    x[:len(c)] += 0.07 * suave * c
    return norm(orillas(x))


def escobilla(larga=False):
    d = 0.22 if larga else 0.09
    t = t_(d)
    e = np.minimum(1, t / (0.05 if larga else 0.004)) * np.exp(-t / (0.09 if larga else 0.022))
    return norm(ruido(d, 3200, 11000) * e)


def caja_china(n=84):
    return modos(n, 0.16, [(1, 1, 0.018), (1.52, 0.6, 0.012), (2.9, 0.3, 0.007)], 0.3, 2600)


def huevo():
    t = t_(0.07)
    return norm(ruido(0.07, 5000, 14000) * np.minimum(1, t / 0.012) * np.exp(-t / 0.016))


def tambor(n=45, d=0.4):
    t = t_(d)
    f = hz(n) * (1 + 0.5 * np.exp(-t / 0.02))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.3))
    x += 0.25 * ruido(d, 100, 900) * np.exp(-t / 0.03)
    return norm(orillas(x))


def platillo(d=1.8):
    t = t_(d)
    return norm(ruido(d, 3500, 15000) * np.exp(-t / (d * 0.28)))


# ---------- sala ----------
def sala(seg=0.9, brillo=5200, antes=0.012, semilla=3):
    r = np.random.default_rng(semilla)
    n = int((seg * 1.3) * SR)
    t = np.arange(n) / SR
    out = []
    for _ in range(2):
        x = r.standard_normal(n) * np.exp(-t * 6.9 / seg)
        x = 0.65 * filtra(x, 180, brillo) + 0.35 * filtra(x, 180, brillo * 0.45)
        x = np.r_[np.zeros(int(antes * SR)), x]
        out.append(x / np.sqrt((x ** 2).sum()))
    return np.stack(out)
