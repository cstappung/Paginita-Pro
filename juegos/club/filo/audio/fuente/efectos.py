"""Efectos y ambientes de FILO.

  python efectos.py [nombre…]   escribe ../efectos.mp3 (una sola tira) y efectos.json,
                                 y los lazos ../lluvia.mp3, ../techo.mp3, ../ciudad.mp3

Mezcla síntesis propia con grabaciones CC0 (dominio público, sin crédito
obligatorio) de dos paquetes de npm, que se bajan solos a DESCARGAS:
  com.mavrodiev.asset-library 1.4.0   Freesound (lluvia, truenos, pisadas, metal)
  @fastmotion/sfx                     SFX Kit de Wyzowl (golpes, soplidos)
Los archivos exactos usados están en ORIGEN.md.
"""
import io
import json
import subprocess
import sys
import tarfile
import urllib.request
from functools import lru_cache
from pathlib import Path
import numpy as np
from sinte import *
import sinte
from musica import guarda_wav, campana_metal

AQUI = Path(__file__).parent
DESCARGAS = Path('/tmp/filo/descargas')
PAQUETES = {'ml': ('com.mavrodiev.asset-library', '1.4.0'), 'fm': ('@fastmotion/sfx', '0.7.0')}


@lru_cache(None)
def paquete(k):
    nombre, version = PAQUETES[k]
    d = DESCARGAS / k
    if not d.exists():
        m = json.load(urllib.request.urlopen('https://registry.npmjs.org/' + nombre))
        t = m['versions'][version]['dist']['tarball']
        d.mkdir(parents=True)
        tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(t).read())).extractall(d, filter='data')
    return d / 'package' / ('Sounds' if k == 'ml' else 'sounds')


@lru_cache(None)
def _lee(k, ruta):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(paquete(k) / ruta), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, '<f4').reshape(-1, 2).T.astype(float)


def graba(k, ruta, a=0, b=None, tono_=1.0, mono=True):
    """Trozo [a, b) s de una grabación, a otra altura si se pide y con pico 1."""
    x = _lee(k, ruta)
    x = x[:, int(a * SR):None if b is None else int(b * SR)]
    if mono:
        x = x.mean(0)
    if tono_ != 1:
        n = int(x.shape[-1] / tono_)
        i = np.arange(n) * tono_
        x = np.interp(i, np.arange(x.shape[-1]), x) if mono else np.stack([np.interp(i, np.arange(c.size), c) for c in x])
    return bordes(x / (np.abs(x).max() + 1e-9), .0006, .01)


def suma(largo, *capas):
    """capas = (segundo, señal, ganancia)"""
    y = np.zeros(int(largo * SR))
    for t, x, g in capas:
        i = int(t * SR)
        m = min(x.size, y.size - i)
        if m > 0:
            y[i:i + m] += bordes(x[:m], 1e-5, min(.014, m / SR / 4)) * g
    return bordes(y, .0005, min(.08, largo * .25))


def az(a, b):
    return float(sinte.rng.uniform(a, b))


# ---------- ladrillos ----------
def gotas(largo, cuantas, baja=.1, f=(900, 4200)):
    """Burbujas: cada gota es un pitido cortísimo que sube. Así suena el agua."""
    n = int(largo * SR)
    y = np.zeros(n)
    for _ in range(cuantas):
        i = int(min(.97, sinte.rng.exponential(baja) / largo) * n)
        f0, d = np.exp(az(np.log(f[0]), np.log(f[1]))), az(.004, .018)
        m = min(int(d * 5 * SR), n - i)
        t = np.arange(m) / SR
        y[i:i + m] += np.sin(2 * np.pi * f0 * (t + 9 * t * t)) * np.exp(-t / d) * az(.15, 1) ** 2 * np.minimum(1, t / .0006)
    return y


def chapoteo(largo=.2, g=1.0, f=2600):
    n = int(largo * SR)
    a = filtro(filtro(ruido(n), f, .6, 'banda') * 3, 900, .7, 'alto')
    e = .8 * cae(n, .018)
    k = int(.03 * SR)
    e[k:] += .75 * np.minimum(1, np.arange(n - k) / SR / .012) * cae(n - k, .038)
    grano = np.interp(np.arange(n), np.arange(0, n, 90), sinte.rng.uniform(.2, 1.4, len(range(0, n, 90))))
    return (a * e * grano + gotas(largo, 16, .06) * .28) * g


def modos(f, largo, lista, brillo=1.0):
    n = int(largo * SR)
    y = np.zeros(n)
    for r, g, d in lista:
        if f * r < 17000:
            y += g * brillo ** np.log2(r) * np.sin(2 * np.pi * (f * r * np.arange(n) / SR + az(0, 1))) * cae(n, d)
    return y


ACERO = ((1, .5, .30), (2.76, 1, .26), (2.79, .7, .22), (5.40, .8, .16), (5.47, .5, .13), (8.93, .6, .09), (13.3, .4, .05), (18.6, .25, .03))
PANEL = ((1, 1, .06), (1.47, .7, .05), (2.09, .6, .035), (2.9, .4, .025), (4.3, .25, .015))


def chispazo(largo=.3, f=5200):
    n = int(largo * SR)
    y = np.zeros(n)
    t = 0.0
    while t < largo * .8:
        i = int(t * SR)
        m = min(int(az(.001, .007) * SR), n - i)
        y[i:i + m] += ruido(m) * np.exp(-np.arange(m) / m * 3) * az(.4, 1.6) * np.exp(-t / largo * 2.2)
        t += sinte.rng.exponential(.009)
    return filtro(y, f, .7, 'banda') * 3


def barrido(largo, f0, f1, curva_=.5, k=1.5):
    n = int(largo * SR)
    u = np.arange(n) / n
    return satura(seno(f0 * (f1 / f0) ** u ** curva_, n), k)


def filo_aire(largo, f0, f1, pico=.3, q=2.2):
    """El aire que corta la hoja: ruido con una resonancia que barre y un silbido fino."""
    n = int(largo * SR)
    u = np.arange(n) / n
    e = np.exp(-((u - pico) / np.where(u < pico, .11, .2)) ** 2)
    c = f0 * (f1 / f0) ** (.5 - .5 * np.cos(np.pi * np.clip(u * 1.3, 0, 1)))
    r = ruido(n)
    y = filtro(r, c, q, 'banda') * 2.4 + filtro(r, c * 2.6, q * 2, 'banda') * 1.6 + filtro(r, c * .4, 1.2, 'banda') * .9
    return y * e ** 1.3


FM = lambda r, *a, **k: graba('fm', r + '.flac', *a, **k)
ML = lambda r, *a, **k: graba('ml', r + '.ogg', *a, **k)
PISADAS = 'Effects/Footsteps/Footsteps-Concrete-Corridor'


@lru_cache(None)
def pisadas():
    """Ataques de la grabación de pasos en hormigón, los más limpios."""
    x = _lee('ml', PISADAS + '.ogg').mean(0)
    e = np.sqrt(np.convolve(x ** 2, np.ones(220) / 220, 'same'))
    r, i = [], 0
    um = e.max() * .22
    while i < x.size - SR // 3:
        if e[i] > um:
            r.append(i - 260)
            i += SR // 4
        i += 40
    return [bordes(x[max(0, i):i + int(.2 * SR)] / np.abs(x[max(0, i):i + int(.2 * SR)]).max(), .001, .05) for i in r]


# ---------- los efectos ----------
def paso(k):
    P = pisadas()
    p = P[k * 2 % len(P)]
    g = FM('impacts/impact-medium-' + ('soft', 'firm')[k % 2], tono_=az(.82, 1.05))
    return suma(.24, (0, g, .55), (0, filtro(p, 700, .7, 'alto'), .42), (.004, chapoteo(.22, 1, az(2100, 3300)), .62), (0, seno(np.linspace(105, 58, 3000), 3000) * cae(3000, .022), .5))


def pared(k):
    f = (196, 220, 175, 247)[k]
    return suma(.24, (0, FM('impacts/impact-light-firm', tono_=az(.8, 1)), .6), (0, modos(f, .22, PANEL), .3), (0, FM('foley/foley-plastic-touch', tono_=az(.7, .95)), .35),
                (.006, chispazo(.12, 6800), .13), (.004, chapoteo(.16, 1, 3600), .22))


def metal(k):                  # ductos, cajas, equipos de aire: chapa hueca y mojada
    f = (148, 171, 139, 185)[k]
    return suma(.34, (0, FM('impacts/impact-medium-firm', tono_=az(.85, 1.05)), .5), (0, modos(f, .32, ((1, 1, .075), (1.62, .8, .06), (2.41, .6, .05), (3.77, .45, .035), (5.9, .3, .025))), .36),
                (0, ML('Effects/Impacts/Metal-Hit', 0, .3, tono_=az(.62, .75)), .22), (.004, chapoteo(.2, 1, az(2600, 3800)), .4))


def trepa():
    return suma(.5, (0, FM('impacts/impact-light-firm', tono_=.8), .7), (.0, FM('foley/foley-fabric-slide', tono_=1.05), .7), (.13, FM('impacts/impact-medium-soft', tono_=.9), .6), (.135, chapoteo(.2, 1, 2600), .4))


def ventila():
    n = int(.95 * SR)
    u = np.arange(n) / n
    y = filtro(ruido(n), 260 + 1500 * np.sin(np.pi * u) ** 2, .9, 'banda') * 3 * np.sin(np.pi * u ** .5) ** 1.4 * (1 + .35 * np.sin(2 * np.pi * (34 * u - 9 * u * u)))
    return suma(1, (0, y, .8), (0, FM('booms-and-bass/boom-hit-soft', 0, .8, tono_=1.3), .5), (.03, FM('whooshes/whoosh-medium-hard', .1), .6))


def salto(k):
    return suma(.42, (0, FM('foley/foley-fabric-slide', tono_=1.15 + .1 * k), .4), (0, paso(k), .6), (.01, FM('whooshes/whoosh-fast-soft', tono_=.8 + .08 * k), .5))


def salto_muro(k):
    return suma(.5, (0, FM('impacts/impact-heavy-firm', tono_=1.15 + .1 * k), .7), (0, modos(165 + 30 * k, .3, PANEL), .3), (.0, chispazo(.2, 6200), .2), (.02, FM('whooshes/whoosh-fast-medium', tono_=.78), .75), (.0, FM('foley/foley-fabric-slide', tono_=1.3), .3))


def cae_suave():
    return suma(.4, (0, FM('impacts/impact-heavy-soft'), .75), (.004, chapoteo(.34, 1, 2200), .75), (0, FM('foley/foley-fabric-touch'), .35), (.05, gotas(.34, 26, .1), .3))


def cae_fuerte():
    return suma(.8, (0, FM('impacts/impact-deep-firm', 0, .7), .8), (0, FM('impacts/impact-heavy-hard'), .5), (.004, chapoteo(.55, 1.2, 1900), .85), (.02, FM('everyday-props/props-splash'), .35), (0, FM('foley/foley-fabric-touch', tono_=.8), .4), (.08, gotas(.7, 60, .18), .35))


def desliza():
    return suma(.5, (0, FM('impacts/impact-heavy-soft', tono_=1.2), .5), (0, FM('foley/foley-wood-slide', tono_=1.2), .3), (.0, chapoteo(.45, 1.1, 3000), .7), (.02, FM('whooshes/whoosh-fast-medium', tono_=.7), .5))


def _lazo(y, cruza=.25):
    k = int(cruza * SR)
    u = np.linspace(0, np.pi / 2, k)
    a = y[..., :-k].copy()
    a[..., :k] = a[..., :k] * np.sin(u) + y[..., -k:] * np.cos(u)
    return a


def roce():                    # lazo: deslizarse por el agua
    n = int(1.85 * SR)
    a = filtro(ruido(n), 3400, .5, 'banda') * 1.6 + filtro(ruido(n), 700, .8, 'banda') * .9
    gr = np.interp(np.arange(n), np.arange(0, n, 260), sinte.rng.uniform(.45, 1.25, len(range(0, n, 260))))
    return _lazo(a * gr + gotas(1.85, 90, .9) * .35 + filtro(ruido(n), 210, 2, 'banda') * .8)


def zumba():                   # lazo: la pantalla gigante bajo los pies (100 Hz y sus armónicos)
    n = int(1.85 * SR)
    t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * 100 * k * t + k) / k ** .8 for k in (1, 2, 3, 4, 6, 8, 12, 16)) * .3
    y = satura(y * (1 + .3 * np.sin(2 * np.pi * 5 * t)), 2)
    z = np.zeros(n)
    for _ in range(5):
        i = int(az(0, 1.4) * SR)
        c = chispazo(.12, 7000)
        z[i:i + c.size] += c * az(.2, .6)
    return _lazo(y * .55 + z * .5 + filtro(ruido(n), 2600, .7, 'banda') * .55)


def impulso():
    n = int(.6 * SR)
    chorro = filtro(ruido(n), 700 + 6500 * cae(n, .06), 1.1, 'banda') * 2.5 * cae(n, .12)
    return suma(.85, (0, FM('booms-and-bass/boom-hit-soft', 0, .8, tono_=1.25), .65), (0, FM('whooshes/whoosh-fast-hard', .05, tono_=.72), .95), (0, chorro, .5),
                (0, barrido(.22, 1900, 170, .45) * cae(int(.22 * SR), .06), .3), (0, FM('swipes/swipe-fast-firm', tono_=.8), .4))


def lento():
    n = int(1.1 * SR)
    u = np.arange(n) / n
    cinta = filtro(sierra(220 * 2 ** (-2.6 * u ** .6), n, 0.) + sierra(331 * 2 ** (-2.6 * u ** .6), n, .3), 2600 * (1 - u) ** 2 + 120, 1.4) * (1 - u) ** 1.6
    return suma(1.15, (0, FM('booms-and-bass/bass-sub-drop-short', 0, 1.1), .7), (0, cinta, .33), (0, FM('risers-and-fallers/faller-1s-strong', tono_=.75), .5))


def latido():
    n = int(.24 * SR)
    g = seno(np.linspace(74, 40, n), n) * cae(n, .055) * np.minimum(1, np.arange(n) / 260)
    h = filtro(FM('impacts/impact-deep-soft', 0, .24), 180, .7)
    return suma(.55, (0, g, 1), (0, h, .5), (.19, g, .66), (.19, h, .3))


def vuelve():
    x = FM('reverse-whooshes/reverse-whoosh-short-strong')
    return suma(.5, (0, x, .8), (0, barrido(.34, 130, 900, 2.2) * np.linspace(0, 1, int(.34 * SR)) ** 2, .2))


def tajo(k):
    f = ((900, 5200), (5000, 1100), (700, 6800))[k]
    r = (1174.7, 880.0, 1318.5)[k] * 2
    n = int(.36 * SR)
    hoja = modos(r, .36, ((1, .5, .10), (1.51, .4, .08), (2.76, .5, .06), (4.07, .3, .04))) * np.minimum(1, np.arange(n) / SR / .05)
    return suma(.42, (0, filo_aire(.3, *f), 1.0), (0, FM('whooshes/whoosh-fast-hard', .035, tono_=1.12 + .08 * k), .75), (.0, FM('swishes-and-zips/swish-hard', tono_=.9), .4), (.035, hoja, .085))


def corta(k):
    n = int(.3 * SR)
    # desgarro: ruido a tirones por dos resonancias
    tir = np.interp(np.arange(n), np.arange(0, n, 380), sinte.rng.uniform(0, 1.6, len(range(0, n, 380))))
    des = (filtro(ruido(n), np.linspace(2600, 600, n), 2, 'banda') * 2 + filtro(ruido(n), 5200, 1, 'banda')) * tir * cae(n, .075)
    servo = barrido(.45, (950, 720, 1200)[k], 60, .55, 2.5) * cae(int(.45 * SR), .13) * (np.sin(2 * np.pi * 47 * np.arange(int(.45 * SR)) / SR) > -.3)
    m = modos((1174.7, 1760, 1396.9)[k], .7, ACERO)
    return suma(.95, (0, FM('impacts/impact-heavy-hard', tono_=.92 + .07 * k), .85), (0, FM('booms-and-bass/boom-hit-soft', 0, .5, tono_=1.1), .75), (0, des, 1.0), (0, ML('Effects/Impacts/Metal-Hit', tono_=1.25 + .15 * k), .4),
                (.002, m, .13), (.03, servo, .2), (.02, chispazo(.6, 5600), .5), (.0, ML('Effects/Interior/Spark-Zap-Short', tono_=.9 + .1 * k), .35), (.06, gotas(.5, 30, .14, (500, 2600)), .22))


def devuelve(k):
    f = (1760, 2349.3, 1975.5)[k]
    n = int(.42 * SR)
    pium = barrido(.42, 5200 - 500 * k, 1100, .8, 1.2) * cae(n, .11) * (1 + .5 * np.sin(2 * np.pi * 38 * np.arange(n) / SR))
    return suma(1.0, (0, modos(f, .95, ACERO, 1.15), .34), (0, ML('Effects/Impacts/Metal-Hit', tono_=1.7 + .2 * k), .65), (0, FM('impacts/impact-light-hard', tono_=1.2), .7), (.012, pium, .16), (.0, chispazo(.35, 7400), .5), (0, FM('booms-and-bass/boom-hit-soft', 0, .3, tono_=1.6), .4))


def bloquea():
    return suma(.8, (0, FM('cinematic-hits/cinematic-metal-big', 0, .8, tono_=1.3), .75), (0, modos(311, .7, ACERO, .8), .3), (0, ML('Effects/Impacts/Metal-Hit', tono_=.75), .7), (0, chispazo(.35, 5000), .5), (0, FM('impacts/impact-heavy-hard'), .5))


def dispara(k):
    n = int(.3 * SR)
    rayo = barrido(.3, 3600 - 600 * k, 150, .38, 3) * cae(n, .055)
    return suma(.62, (0, rayo, .5), (0, filtro(ruido(n), 2200, .5, 'banda') * cae(n, .022) * 3, .8), (0, FM('booms-and-bass/boom-hit-medium', 0, .6, tono_=1.5 + .15 * k), .7), (0, FM('impacts/impact-medium-hard'), .6), (.02, chispazo(.3, 3600), .25))


def avisa_vigia():
    n = int(.95 * SR)
    u = np.arange(n) / n
    f = 240 * 2 ** (2.6 * u ** 1.5)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR + 2.5 * u * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR))
    y = y + .35 * filtro(sierra(f * 2.01, n, 0.), 5200, 1)
    pul = .55 + .45 * (np.sin(2 * np.pi * np.cumsum(6 + 26 * u ** 2) / SR) > 0)
    y = filtro(y * filtro(pul, 90, .7) * (.12 + .88 * u ** 1.6), 260, .7, 'alto')
    return suma(.96, (0, y, .6), (0, filtro(ruido(n), 1000 + 5000 * u, 3, 'banda') * u ** 2, .35))


def avisa_escudo():
    n = int(.45 * SR)
    u = np.arange(n) / n
    y = filtro(sierra(70 * 2 ** (1.3 * u), n, 0.) + cuadrada(71 * 2 ** (1.3 * u), n), 500 + 1800 * u, 2) * u ** .8
    return suma(.48, (0, y, .7), (0, FM('mechanical/mechanical-latch-heavy'), .7), (.3, FM('mechanical/mechanical-lock-heavy', .3, .46), .5))


def _grunte(largo, f0, f1, k=4.0):
    n = int(largo * SR)
    u = np.arange(n) / n
    f = f0 * (f1 / f0) ** u * (1 + .25 * np.sin(2 * np.pi * 31 * np.arange(n) / SR))
    y = satura(sierra(f, n, 0.) + sierra(f * 1.03, n) + ruido(n) * .6, k)
    return (filtro(y, 480 + 500 * u, 3, 'banda') * 1.4 + filtro(y, 1500, 3, 'banda') * .8) * np.sin(np.pi * np.clip(u * 1.05, 0, 1)) ** .6


def avisa_mastin():
    return suma(.42, (0, _grunte(.38, 62, 88), .8), (0, FM('mechanical/mechanical-ratchet-heavy', tono_=1.4), .3))


def salta_mastin():
    return suma(.6, (0, _grunte(.45, 120, 62, 5), .85), (.0, FM('whooshes/whoosh-medium-medium', .08, tono_=1.1), .8), (0, FM('impacts/impact-medium-hard'), .5))


def bala():
    n = int(.42 * SR)
    u = np.linspace(-1, 1, n)
    f = 1500 - 620 * np.tanh(u * 5)
    y = filtro(ruido(n), f * 1.6, 3, 'banda') * 2 + .35 * seno(f, n) + .25 * filtro(sierra(f * .5, n, 0.), 3000, 1)
    return bordes(y * np.exp(-(u / .26) ** 2), .01, .03)


def chispa(k):
    n = int(.3 * SR)
    pi = barrido(.3, (4200, 3300, 5200)[k], (1500, 900, 2300)[k], .7, 1) * cae(n, .06)
    return suma(.42, (0, FM('impacts/impact-light-hard', tono_=1.1 + .2 * k), .8), (0, modos((2100, 1650, 2600)[k], .3, ACERO), .16), (.004, pi, .2), (0, chispazo(.34, 6200), .75))


def gatillo():                 # «ahora»: 0,25 s antes del disparo. Agudo y seco, para oírlo sobre todo
    n = int(.16 * SR)
    y = (seno(2349.3, n) + .6 * seno(3520, n) + .3 * cuadrada(2349.3, n)) * cae(n, .03)
    z = np.zeros(n)
    k = int(.055 * SR)
    z[k:] = y[:n - k] * .9
    return suma(.17, (0, y * .7 + z, .6), (0, FM('mechanical/mechanical-switch-light', tono_=1.3), .5))


def despierta():
    return suma(.62, (0, _grunte(.32, 74, 128, 5), .8), (.24, _grunte(.3, 150, 96, 5), .8), (0, FM('mechanical/mechanical-latch-heavy', tono_=1.1), .5))


def golpea():
    return suma(.6, (0, FM('whooshes/whoosh-fast-hard', .02, tono_=.6), .9), (.07, FM('impacts/impact-deep-firm', 0, .5, tono_=1.1), .7), (.07, ML('Effects/Impacts/Metal-Hit', tono_=.6), .4), (.08, chapoteo(.35, 1, 2000), .4))


def abre():
    n = int(.5 * SR)
    quiebre = sum(suma(.7, (az(0, .16), modos(az(1500, 4200), .3, ACERO), az(.1, .3))) for _ in range(9))
    return suma(.8, (0, FM('impacts/impact-heavy-hard'), .9), (0, quiebre, .35), (0, chispazo(.5, 5200), .7), (0, barrido(.5, 1600, 90, .5, 2) * cae(n, .14), .3), (0, ML('Effects/Impacts/Metal-Hit', tono_=1.05), .5))


def despena():
    n = int(1.0 * SR)
    u = np.arange(n) / n
    y = filtro(sierra(620 * 2 ** (-2.2 * u) * (1 + .05 * np.sin(2 * np.pi * 17 * u)), n, 0.), 2400 * (1 - u) + 300, 2) * (1 - u) ** 1.2
    return suma(1.05, (0, y, .5), (0, FM('whooshes/whoosh-slow-medium', .15, tono_=1.1), .6), (0, chispazo(.4, 4200), .3))


def cargado():
    y = sum(suma(.9, (i * .055, campana_metal(f, int(.7 * SR), 1), g)) for i, (f, g) in enumerate(((587.3, .5), (880, .5), (1174.7, .6), (1760, .5))))
    return suma(.95, (0, y, .4), (0, FM('swishes-and-zips/zip-in-medium', tono_=1.1), .3))


def poder():
    return suma(1.5, (0, FM('booms-and-bass/boom-hit-strong', 0, 1.4), .9), (0, FM('whooshes/whoosh-medium-hard', .12, tono_=.95), .95), (0, FM('cinematic-hits/cinematic-metal-big', 0, 1.3, tono_=1.2), .5), (.03, modos(1174.7, 1.2, ACERO), .26), (.0, filo_aire(.5, 600, 8000, .2), .9), (.03, chispazo(.7, 6000), .4))


def muere():
    n = int(.34 * SR)
    # el mundo se traba: el mismo trocito repetido cada vez más grave
    t = FM('digital/digital-glitch-clear', 0, .05)
    tr = [(.05 + i * .042, graba('fm', 'digital/digital-glitch-clear.flac', 0, .05, tono_=1 - .11 * i), .34 - .035 * i) for i in range(7)]
    return suma(.8, (0, FM('impacts/impact-deep-hard', 0, .75), 1), (0, FM('impacts/impact-heavy-hard', tono_=.8), .6), (0, filtro(ruido(n), 1800, .5, 'banda') * cae(n, .03) * 3, .6), *tr, (.02, barrido(.5, 420, 38, .5, 3) * cae(int(.5 * SR), .16), .4))


def muere_caida():
    x = FM('whooshes/whoosh-medium-hard', 0, .4)
    tr = [(.24 + i * .042, graba('fm', 'digital/digital-glitch-clear.flac', 0, .05, tono_=.9 - .1 * i), .34 - .04 * i) for i in range(6)]
    return suma(.8, (0, x, .7), (.2, FM('booms-and-bass/boom-hit-soft', 0, .55), .8), *tr, (0, barrido(.5, 520, 40, 1.2, 2) * np.linspace(.2, 1, int(.5 * SR)), .22))


def revive():
    return suma(.42, (0, FM('reverse-whooshes/reverse-whoosh-short-strong', .14, .4, tono_=1.1), .7), (.2, FM('digital/digital-blip-clear', tono_=1.1), .3), (.2, FM('impacts/impact-light-firm'), .5), (.2, campana_metal(587.3, int(.2 * SR), 1), .12))


def punto():
    y = suma(1.3, (0, campana_metal(587.3, SR, 1), .5), (.09, campana_metal(880, SR, 1), .5), (.18, campana_metal(1174.7, SR, 1), .6))
    return suma(1.3, (0, y, .5), (0, FM('booms-and-bass/boom-hit-soft', 0, .7), .3))


def fin():
    n = int(3.4 * SR)
    y = np.zeros(n)
    for i, f in enumerate((146.8, 220, 293.7, 440, 587.3, 740, 880)):       # re mayor: se abre el cielo
        v = super_sierra(f, n, 5, 14).mean(0)
        y += filtro(v, 500 + 5200 * cae(n, .7), .9) * adsr(n, .004, .8, .35, 1.6) * .3
    c = suma(3.4, *[(i * .07, campana_metal(f, 2 * SR, 1), .4) for i, f in enumerate((587.3, 740, 880, 1174.7, 1480, 1760))])
    return suma(3.4, (0, y, .55), (0, c, .5), (0, FM('booms-and-bass/boom-hit-strong'), .9), (0, choque(2.6).mean(0), .4), (0, FM('whooshes/whoosh-slow-hard', .38), .5))


def pasa():
    return suma(.07, (0, FM('mechanical/mechanical-switch-light', tono_=1.2), .5), (0, seno(1174.7, 2400) * cae(2400, .012), .3))


def elige():
    return suma(.34, (0, FM('interface/click-toggle-on-firm'), .6), (0, campana_metal(587.3, int(.3 * SR), 1), .25), (.05, campana_metal(880, int(.28 * SR), 1), .3), (0, FM('swishes-and-zips/swish-medium'), .35))


def medalla():
    return suma(1.4, *[(i * .08, campana_metal(f, SR, 1), .42) for i, f in enumerate((587.3, 880, 1174.7, 1480))], (0, FM('impacts/impact-deep-soft', 0, 1), .5), (.24, modos(2349, 1.1, ACERO), .1))


def trueno_lejos():
    x = ML('Effects/Weather/Thunder-Distant-Rumble', 14.6, 20.6)
    return suma(5.4, (0, bordes(x + .5 * satura(x, 3), .25, 1.6), .7))


def trueno_medio():
    return suma(5.6, (0, bordes(filtro(ML('Effects/Weather/Thunder-Mid-Crack-Rumble', .75, 6.4), 4200, .6), .03, 2.2), .9))


def sirena():
    n = int(4.2 * SR)
    t = np.arange(n) / SR
    f = 640 + 210 * np.sin(2 * np.pi * .47 * t - 1.2)
    y = filtro(cuadrada(f * (1.03 - .015 * t), n), 1300, 1.2) * np.sin(np.pi * t / 4.2) ** 1.5
    ir = sala(2.6, 1600, 300)
    m = convoluciona(np.stack([np.pad(y, (0, SR))] * 2), ir).mean(0)[:n]
    return bordes(m / np.abs(m).max(), .2, .8)


# nombre → (función, sonoridad final en dB, máximo de pico)
E = {}
for i in range(6):
    E[f'paso{i + 1}'] = (lambda i=i: paso(i), -23)
for i in range(4):
    E[f'pared{i + 1}'] = (lambda i=i: pared(i), -22)
    E[f'metal{i + 1}'] = (lambda i=i: metal(i), -21.5)
for i in range(2):
    E[f'salto{i + 1}'] = (lambda i=i: salto(i), -21)
    E[f'saltoMuro{i + 1}'] = (lambda i=i: salto_muro(i), -18)
    E[f'dispara{i + 1}'] = (lambda i=i: dispara(i), -16)
for i in range(3):
    E[f'tajo{i + 1}'] = (lambda i=i: tajo(i), -17)
    E[f'corta{i + 1}'] = (lambda i=i: corta(i), -12)
    E[f'devuelve{i + 1}'] = (lambda i=i: devuelve(i), -14)
    E[f'chispa{i + 1}'] = (lambda i=i: chispa(i), -19)
E.update(gatillo=(gatillo, -17), despierta=(despierta, -18), golpea=(golpea, -14), abre=(abre, -13), despena=(despena, -20), trepa=(trepa, -20), ventila=(ventila, -15), cae1=(cae_suave, -20), cae2=(cae_fuerte, -15), desliza=(desliza, -18), roce=(roce, -22), zumba=(zumba, -24), impulso=(impulso, -14), lento=(lento, -16), latido=(latido, -17),
         vuelve=(vuelve, -18), bloquea=(bloquea, -14), avisaVigia=(avisa_vigia, -20), avisaEscudo=(avisa_escudo, -18), avisaMastin=(avisa_mastin, -17), saltaMastin=(salta_mastin, -16), bala=(bala, -19),
         cargado=(cargado, -19), poder=(poder, -11), muere=(muere, -11), muereCaida=(muere_caida, -13), revive=(revive, -17), punto=(punto, -19), fin=(fin, -13), pasa=(pasa, -27), elige=(elige, -20),
         medalla=(medalla, -17), trueno1=(trueno_lejos, -20), trueno2=(trueno_medio, -18), sirena=(sirena, -24))
LAZOS = ('roce', 'zumba')


def fuerza(y):
    """Sonoridad de los 80 ms más fuertes, con el oído menos sensible al grave."""
    z = filtro(y, 160, .6, 'alto') * .85 + y * .15
    e = np.convolve(z ** 2, np.ones(3528) / 3528, 'same') if y.size > 3528 else np.array([(z ** 2).mean()])
    return 10 * np.log10(e.max() + 1e-12)


def hace(k):
    sinte.rng = np.random.default_rng(sum(map(ord, k)) * 7)
    f, db = E[k]
    y = filtro(f(), 32, .7, 'alto')
    y = y * 10 ** ((db - fuerza(y)) / 20)
    p = np.abs(y).max()
    if p > .8:                                    # se pasa: satura los picos en vez de bajar todo
        y = .8 * np.tanh(y / .8 * 1.05)
    return y if k in LAZOS else bordes(y, .0004, .02)


def tira(tmp):
    """Todo en un solo mp3. Empieza con una marca: el lector busca dónde quedó y corrige el atraso del formato."""
    y = [np.zeros(int(.1 * SR))]
    m = np.zeros(int(.2 * SR))
    m[:40] = .9 * np.hanning(80)[40:]
    y.append(m)
    t = .3
    idx = {}
    for k in E:
        x = hace(k)
        np.save(f'{tmp}/fx-{k}.npy', x.astype('f4'))
        if k in LAZOS:                            # con su propia vuelta a cada lado
            c = int(.05 * SR)
            x = np.concatenate([x[-c:], x, x[:c]])
            idx[k] = [round(t + .05, 5), round((x.size - 2 * c) / SR, 5)]
        else:
            idx[k] = [round(t, 5), round(x.size / SR, 5)]
        y += [x, np.zeros(int(.06 * SR))]
        t += (x.size + int(.06 * SR)) / SR
    y = np.concatenate(y)
    guarda_wav(f'{tmp}/efectos.wav', np.stack([y, y]))
    mp3(f'{tmp}/efectos.wav', 'efectos', 80, mono=True)
    (AQUI.parent / 'efectos.json').write_text('{\n' + ',\n'.join(f' "{k}": {json.dumps(v)}' for k, v in idx.items()) + '\n}\n')
    return y.size / SR


def mp3(wav, nombre, kb, mono=False):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, *(['-ac', '1'] if mono else []), '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-compression_level', '2', '-map_metadata', '-1', str(AQUI.parent / f'{nombre}.mp3')], check=True)


# ---------- ambientes en lazo ----------
def pareja(x, ventana=.35):
    """Quita los altibajos de una grabación para que el lazo no se note."""
    n = int(ventana * SR)
    e = np.sqrt(np.convolve((x ** 2).mean(0), np.ones(n) / n, 'same'))
    return x * np.clip(np.median(e) / (e + 1e-9), .4, 2.2)


def lluvia():
    x = pareja(filtro(graba('ml', 'Soundscape/Mid/Mid-Rain-Steady-Close.ogg', 9, 25, mono=False), 260, .7, 'alto'))
    x = _lazo(x / x.std(), 1.0)
    y = pareja(filtro(graba('ml', 'Soundscape/Mid/Mid-Rain-On-Canopy.ogg', 8, 24, mono=False), 1400, .7, 'alto'))
    x = x + .3 * _lazo(y / y.std(), 1.0)
    n = x.shape[1]
    P = Pista(n)                                  # goterones cerca, en charcos y barandas
    for _ in range(420):
        g = gotas(.09, 2, .004, (700, 3800)) if az(0, 1) < .7 else modos(az(900, 3200), .12, PANEL) * .5
        P.pon(az(0, n), g, az(.1, 1) ** 2.2 * 1.6, az(-1, 1))
    return tono(x * .16 + P.x * .16, (420, -3, .8), ('aire', 6000, 2))


def techo():
    x = pareja(filtro(graba('ml', 'Soundscape/Mid/Mid-Rain-On-Canopy.ogg', 10, 21.2, mono=False), 120, .7, 'alto'))
    x = _lazo(x / x.std(), 1.0)
    return tono(x * .15, ('bajo', 5200), (320, 4, .9))


def ciudad():
    L = 15
    n = int(L * SR)
    t = np.arange(n + SR) / SR
    r = np.stack([filtro(ruido(n + SR), 150, .6), filtro(ruido(n + SR), 150, .6)]) * 5
    tr = np.stack([filtro(filtro(ruido(n + SR), 700, .6), 200, .6, 'alto') * (1 + .5 * np.sin(2 * np.pi * t * f + a)) for f, a in ((.13, 0), (.17, 2))]) * 1.5
    x = _lazo(r + tr, 1.0)
    z = graba('ml', 'Soundscape/Bed/Bed-Drone-Deep-Loop.ogg', 0, 9.6, mono=False)
    P = Pista(n)
    P.pon(0, bordes(z, 2, 2), .8), P.pon(5 * SR + SR // 2, bordes(z, 2, 2), .8)
    ne = graba('ml', 'Soundscape/Details/Detail-Tube-Buzz.ogg', 1, 17, mono=False)
    ne = _lazo(ne / ne.std(), 1.0)[:, :n]
    Q = Pista(n)
    for _ in range(7):                            # autos voladores: pasan lejos
        d = az(2, 4)
        m = int(d * SR)
        u = np.linspace(-1, 1, m)
        f = az(90, 170) * (1 - .12 * np.tanh(u * 3))
        v = filtro(satura(sierra(f, m) + sierra(f * 1.007, m), 2), 700, .8) + filtro(ruido(m), 1100, .8, 'banda')
        p = np.sign(az(-1, 1)) * u
        Q.pon(az(0, n), np.stack([v * np.sqrt(.5 - .45 * p), v * np.sqrt(.5 + .45 * p)]) * np.exp(-(u / .4) ** 2), az(.08, .22))
    q = Q.x + .8 * convoluciona(Q.x, sala(2.8, 1800, 150)) * .3
    return tono(x * .1 + P.x * .16 + q * .5, ('alto', 34), ('bajo', 5000)) + ne * .0045


def lazo(nombre, y, kb, tmp):
    p = int(.12 * SR)
    y = y * min(1, .8 / np.abs(y).max()) if nombre != 'lluvia' else .8 * np.tanh(y * 1.6)
    np.save(f'{tmp}/lazo-{nombre}.npy', y.astype('f4'))
    guarda_wav(f'{tmp}/{nombre}.wav', np.concatenate([y[:, -p:], y, y[:, :p]], 1))
    mp3(f'{tmp}/{nombre}.wav', nombre, kb)
    f = AQUI.parent / 'ambientes.json'
    d = json.loads(f.read_text()) if f.exists() else {}
    d[nombre] = y.shape[1] / SR
    f.write_text(json.dumps(d, indent=1, sort_keys=True) + '\n')


if __name__ == '__main__':
    tmp = '/tmp/filo'
    Path(tmp).mkdir(exist_ok=True)
    q = sys.argv[1:] or ['efectos', 'lluvia', 'techo', 'ciudad']
    if 'efectos' in q:
        print('efectos', round(tira(tmp), 1), 's')
    for k, f, kb in (('lluvia', lluvia, 112), ('techo', techo, 80), ('ciudad', ciudad, 80)):
        if k in q:
            sinte.rng = np.random.default_rng(len(k))
            lazo(k, f(), kb, tmp)
            print(k)
