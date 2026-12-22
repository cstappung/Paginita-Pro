"""Caja de sonidos de FILO: osciladores, filtros, batería y mezcla circular.

Todo lo que se mezcla en una `Pista` da la vuelta: lo que se pasa del final
(colas, ecos, reverberación) cae al principio. Por eso los lazos de música
no tienen costura.
"""
import numpy as np
from numba import njit
from scipy import fft as F

SR = 44100
rng = np.random.default_rng(7)


def hz(n):
    return 440.0 * 2 ** ((np.asarray(n, float) - 69) / 12)


# ---------- osciladores ----------
@njit(cache=True, fastmath=True)
def _sierra(f, ph):
    y = np.empty(f.size)
    for i in range(f.size):
        d = f[i] / 44100.0
        v = 2 * ph - 1
        if ph < d:
            t = ph / d
            v -= t + t - t * t - 1
        elif ph > 1 - d:
            t = (ph - 1) / d
            v -= t * t + t + t + 1
        y[i] = v
        ph += d
        if ph >= 1:
            ph -= 1
    return y


def curva(f, n):
    return np.full(n, float(f)) if np.isscalar(f) or np.ndim(f) == 0 else np.asarray(f, float)


def sierra(f, n, fase=None):
    return _sierra(curva(f, n), rng.random() if fase is None else fase)


def cuadrada(f, n, ancho=.5, fase=0.0):
    f = curva(f, n)
    return (_sierra(f, fase) - _sierra(f, (fase + ancho) % 1)) * .7


def seno(f, n, fase=0.0):
    return np.sin(2 * np.pi * (np.cumsum(curva(f, n)) / SR + fase))


def ruido(n):
    return rng.standard_normal(n) * .33


def super_sierra(f, n, voces=7, cents=14, ancho=1.0):
    """Varias sierras desafinadas repartidas en estéreo."""
    s = np.zeros((2, n))
    for k in range(voces):
        u = (k / (voces - 1)) * 2 - 1
        v = sierra(curva(f, n) * 2 ** (u * cents / 1200), n)
        p = (.5 + .5 * ancho * (u if k % 2 else -u))
        s[0] += v * np.cos(p * np.pi / 2)
        s[1] += v * np.sin(p * np.pi / 2)
    return s / np.sqrt(voces)


# ---------- filtros ----------
@njit(cache=True, fastmath=True)
def _svf(x, g, k, modo):
    a = b = 0.0
    y = np.empty(x.size)
    for i in range(x.size):
        gi = g[i]
        a1 = 1 / (1 + gi * (gi + k))
        v3 = x[i] - b
        v1 = a1 * a + gi * a1 * v3
        v2 = b + gi * a1 * a + gi * gi * a1 * v3
        a = 2 * v1 - a
        b = 2 * v2 - b
        y[i] = v2 if modo == 0 else (x[i] - k * v1 - v2 if modo == 1 else v1 * k)
    return y


def filtro(x, fc, q=.7, modo='bajo'):
    m = {'bajo': 0, 'alto': 1, 'banda': 2}[modo]
    if x.ndim == 2:
        return np.stack([filtro(c, fc, q, modo) for c in x])
    g = np.tan(np.pi * np.clip(curva(fc, x.size), 12, SR * .46) / SR)
    return _svf(np.ascontiguousarray(x, dtype=np.float64), g, 1 / q, m)


@njit(cache=True, fastmath=True)
def _escalera(x, g, r):
    """Filtro de escalera de 4 polos con saturación: el ácido."""
    s = np.zeros(4)
    y = np.empty(x.size)
    u = 0.0
    for i in range(x.size):
        G = g[i] / (1 + g[i])
        e = np.tanh(x[i] - r * u)
        for k in range(4):
            v = (e - s[k]) * G
            e = v + s[k]
            s[k] = e + v
        u = e
        y[i] = e * (1 + r * .4)
    return y


def escalera(x, fc, r=2.0):
    n = x.size
    return _escalera(x, np.tan(np.pi * np.clip(curva(fc, n), 20, SR * .4) / SR), r)


def satura(x, k=2.0):
    return np.tanh(x * k) / np.tanh(k)


# ---------- envolventes ----------
def cae(n, t):
    return np.exp(-np.arange(n) / SR / t)


def adsr(n, a=.005, d=.1, s=.6, r=.05):
    t = np.arange(n) / SR
    y = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d))
    k = min(n, int(r * SR))
    if k:
        y[-k:] *= np.linspace(1, 0, k) ** 1.5
    return y


def bordes(x, a=.002, b=.01):
    x = np.array(x, float)
    i, j = max(1, int(a * SR)), max(1, int(b * SR))
    x[..., :i] *= np.linspace(0, 1, i)
    x[..., -j:] *= np.linspace(1, 0, j)
    return x


# ---------- mezcla circular ----------
class Pista:
    def __init__(s, n):
        s.n = n
        s.x = np.zeros((2, n))

    def pon(s, t, y, g=1.0, pan=0.0):
        """t en muestras. y mono o estéreo."""
        t = int(round(t)) % s.n
        if y.ndim == 1:
            p = (pan + 1) * np.pi / 4
            y = np.stack([y * np.cos(p), y * np.sin(p)]) * 1.414
        k = 0
        m = y.shape[1]
        while k < m:
            c = min(m - k, s.n - t)
            s.x[:, t:t + c] += y[:, k:k + c] * g
            k += c
            t = 0


def convoluciona(x, ir):
    """Convolución circular: la cola del final vuelve al principio."""
    n = x.shape[1]
    h = np.zeros((2, n))
    for k in range(0, ir.shape[1], n):
        c = ir[:, k:k + n]
        h[:, :c.shape[1]] += c
    return F.irfft(F.rfft(x, axis=1, workers=2) * F.rfft(h, axis=1, workers=2), n, axis=1, workers=2)


def sala(t=1.6, brillo=6000, grave=250, pre=.012):
    n = int(t * 1.3 * SR)
    ir = np.stack([ruido(n), ruido(n)]) * 10 ** (-3 * np.arange(n) / SR / t)
    ir = filtro(filtro(ir, np.linspace(brillo, brillo * .25, n), .6), grave, .6, 'alto')
    k = int(pre * SR)
    ir = np.concatenate([np.zeros((2, k)), ir], 1)
    return ir / np.sqrt((ir ** 2).sum(1).mean())


def ecos(paso, n=7, baja=.55, cruza=True):
    ir = np.zeros((2, int(paso * (n + 1))))
    for k in range(1, n + 1):
        c = k % 2
        ir[c, int(k * paso)] = baja ** k
        if not cruza:
            ir[1 - c, int(k * paso)] = baja ** k
    return ir


def tono(x, *bandas):
    """Ecualizador circular. bandas = (hz, dB, ancho en octavas) o ('bajo'|'alto', hz)."""
    n = x.shape[1]
    f = np.maximum(F.rfftfreq(n, 1 / SR), 1)
    g = np.ones(f.size)
    for b in bandas:
        if b[0] == 'alto':
            g *= 1 / np.sqrt(1 + (b[1] / f) ** 6)
        elif b[0] == 'bajo':
            g *= 1 / np.sqrt(1 + (f / b[1]) ** 6)
        elif b[0] == 'aire':
            g *= 10 ** (b[2] / 20 / (1 + (b[1] / f) ** 2))
        else:
            g *= 10 ** (b[1] / 20 * np.exp(-.5 * (np.log2(f / b[0]) / b[2]) ** 2))
    return F.irfft(F.rfft(x, axis=1, workers=2) * g, n, axis=1, workers=2)


@njit(cache=True)
def _baja_sube(o, sube):
    y = o.copy()
    v = 1.0
    for v_ in range(2):          # dos vueltas: el estado también da la vuelta
        for i in range(o.size):
            v = min(o[i], v + (1 - v) * sube)
            y[i] = v
    return y


def limita(suma, techo=.89, sube_ms=60, mira_ms=3):
    """Ganancia común de un limitador que mira adelante (circular)."""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    o = np.minimum(1, techo / np.maximum(np.abs(suma).max(0), 1e-9))
    m = int(mira_ms * SR / 1000)
    o = minimum_filter1d(o, 2 * m + 1, mode='wrap')
    o = _baja_sube(o, 1 - np.exp(-1 / (sube_ms * SR / 1000)))
    return uniform_filter1d(minimum_filter1d(o, m, mode='wrap'), m, mode='wrap')


def bombea(n, golpes, hondo=.75, t=.13):
    """El bajo se agacha con cada bombo."""
    g = np.ones(n)
    m = int(t * 3 * SR)
    forma = 1 - hondo * np.exp(-(np.arange(m) / SR / t) ** 1.6 * 1.6)
    forma[:int(.002 * SR)] = np.linspace(1, 1 - hondo, int(.002 * SR))
    for k in golpes:
        i = (int(k) + np.arange(m)) % n
        g[i] = np.minimum(g[i], forma)
    return g


# ---------- batería ----------
def bombo(largo=.3, hondo=46, golpe=170, k=2.4, cola=.1):
    n = int(largo * SR)
    t = np.arange(n) / SR
    f = hondo + golpe * np.exp(-t / .014) + 55 * np.exp(-t / .05)
    y = seno(f, n) * cae(n, cola)
    y += filtro(ruido(n), 3500, .8, 'banda') * cae(n, .004) * 1.3
    return bordes(satura(y, k), .0005, .03)


def caja(largo=.32, cuerpo=196, aire=.12, k=2.0):
    n = int(largo * SR)
    t = np.arange(n) / SR
    c = seno(cuerpo * (1 + .7 * np.exp(-t / .008)), n) * cae(n, .062)
    c += .55 * seno(cuerpo * 1.71, n) * cae(n, .038)
    r = filtro(filtro(ruido(n), 1300, .6, 'alto'), 9500, .7)
    r = r * (cae(n, aire) + 1.6 * cae(n, .012))
    chas = filtro(ruido(n), 4200, 1.2, 'banda') * cae(n, .02) * 2
    return bordes(satura(c * .95 + r * 1.15 + chas * .7, k), .0004, .04)


def palmas(largo=.28):
    n = int(largo * SR)
    e = np.zeros(n)
    for d, g in ((0, .7), (.011, .8), (.021, .9), (.032, 1)):
        i = int(d * SR)
        e[i:] += g * cae(n - i, .009 if d < .03 else .085)
    return bordes(filtro(filtro(ruido(n), 1500, 1.1, 'banda') * 2, 800, .7, 'alto') * e, .0004, .03)


def plato(largo=.06, abre=.02, f0=1.0, tono_=.45):
    n = int(max(largo, .02) * SR)
    m = sum(cuadrada(f * f0, n, .5, rng.random()) for f in (2053, 3077, 4021, 5477, 6331, 8123)) / 6
    y = m * tono_ + ruido(n) * 1.2
    return bordes(filtro(filtro(y, 7200, .8, 'alto'), 15000, .7) * cae(n, abre), .0004, .008)


def choque(largo=2.6):
    n = int(largo * SR)
    s = np.stack([ruido(n), ruido(n)]) * 1.4
    for c in s:
        for f in rng.uniform(3000, 11000, 24):
            c += .06 * seno(f, n, rng.random()) * cae(n, rng.uniform(.3, 1.1))
    s = filtro(filtro(s, 3200, .6, 'alto'), 15500, .7)
    return bordes(s * (cae(n, .55) + .7 * cae(n, .04)), .0004, .2)


def tambor(f=110, largo=.3, k=1.8, piel=.25):
    n = int(largo * SR)
    t = np.arange(n) / SR
    y = seno(f * (1 + .55 * np.exp(-t / .022)), n) * cae(n, largo * .32)
    y += .35 * seno(f * 1.59, n) * cae(n, largo * .14)
    y += filtro(ruido(n), 1900, .8, 'banda') * cae(n, .012) * piel * 6
    return bordes(satura(y, k), .0005, .03)


def subida(largo, f0=400, f1=9000):
    n = int(largo * SR)
    u = np.linspace(0, 1, n)
    s = np.stack([ruido(n), ruido(n)])
    s = filtro(s, f0 * (f1 / f0) ** u, 1.6, 'banda') * 2.2
    return bordes(s * u ** 2.2, .01, .006)


def caida(largo=1.6, f0=190, f1=32):
    n = int(largo * SR)
    u = np.arange(n) / n
    return bordes(satura(seno(f0 * (f1 / f0) ** (u ** .5), n) * (1 - u) ** 1.4, 1.6), .002, .05)


# ---------- sonidos de samurái ----------
def taiko(f=78, largo=.9, golpe=1.0, seco=.0):
    """Tambor grande de cuero. `golpe` = cuánto palo se oye; `seco` = 1 lo apaga con la mano."""
    n = int(largo * SR)
    t = np.arange(n) / SR
    baja = 1 + .35 * np.exp(-t / .018) + .05 * np.exp(-t / .12)
    k = 1 - .65 * seco
    y = sum(g * np.sin(2 * np.pi * np.cumsum(f * r * baja) / SR) * np.exp(-t / (d * k))
            for r, g, d in ((1, 1, .26), (1.59, .55, .13), (2.14, .38, .09), (2.65, .25, .06), (3.5, .16, .04)))
    piel = filtro(ruido(n), 950, .9, 'banda') * np.exp(-t / .012) * 2.2 + filtro(ruido(n), 320, .8, 'banda') * np.exp(-t / .035) * 1.6
    return bordes(satura(y * .8 + piel * golpe, 1.6), .0006, .04)


def madera(f=880, largo=.12):
    """Dos palos que chocan (hyoshigi), sin brillo."""
    n = int(largo * SR)
    t = np.arange(n) / SR
    y = sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, g, d in ((1, 1, .018), (1.51, .5, .012), (2.47, .25, .007)))
    return bordes(y + filtro(ruido(n), 1400, .8, 'banda') * np.exp(-t / .003), .0004, .02)


@njit(cache=True, fastmath=True)
def _cuerda(x, largo_, apaga, brillo, roza):
    n = x.size
    y = np.zeros(n)
    L = int(largo_)
    fr = largo_ - L
    v = 0.0
    for i in range(n):
        s = x[i]
        if i > L + 1:
            r = y[i - L] * (1 - fr) + y[i - L - 1] * fr
            v += brillo * (r - v)
            # la cuerda roza el mástil al subir: de ahí el zumbido del shamisen
            s += apaga * (v if v < roza else roza + (v - roza) * .55)
        y[i] = s
    return y


def shamisen(f, largo=.7, fuerza=1.0, brillo=.55, apaga=.988):
    """Cuerda pulsada con púa grande sobre una caja de cuero: ataque de tambor y zumbido corto."""
    n = int(largo * SR)
    # el filtro del lazo atrasa (1-b)/b muestras: se descuenta para que quede afinada
    L = SR / float(f) - (1 - brillo) / brillo
    p = np.zeros(n)
    m = int(SR / float(f))
    p[:m] = filtro(rng.uniform(-1, 1, m), 3200, .6)
    c = int(m * .13) + 1                          # pulsada cerca del puente
    p[c:] -= .8 * p[:-c].copy()
    y = _cuerda(p, L, apaga, brillo, .22)
    t = np.arange(n) / SR
    caja_ = filtro(y, 420, 1.1, 'banda') * .8 + filtro(y, 900, 1.3, 'banda') * .7 + y * .5
    pua = filtro(ruido(n), 700, 1, 'banda') * np.exp(-t / .009) * 1.5
    y = filtro(caja_, 70, .7, 'alto') + pua * .5
    return bordes(y / (np.abs(y).max() + 1e-9) * fuerza, .0005, .06)
