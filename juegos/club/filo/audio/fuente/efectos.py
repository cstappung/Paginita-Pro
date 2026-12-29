"""Efectos y ambientes de FILO.

  python efectos.py [efectos|pistola|martillo|fundicion|lluvia|techo|ciudad]   escribe ../efectos.mp3 (una sola tira) y efectos.json,
                                 y los lazos ../lluvia.mp3, ../techo.mp3, ../ciudad.mp3

Que no suene a maquinita: nada de pitidos que suben o bajan, campanitas ni
rayos láser. Un golpe es peso, metal y aire; la nota, si hay, es grave.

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
from musica import guarda_wav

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
def gotas(largo, cuantas, baja=.1, f=(420, 1500)):
    """Burbujas: cada gota es un pitido cortísimo que sube. Así suena el agua."""
    n = int(largo * SR)
    y = np.zeros(n)
    for _ in range(cuantas):
        i = int(min(.97, sinte.rng.exponential(baja) / largo) * n)
        f0, d = np.exp(az(np.log(f[0]), np.log(f[1]))), az(.004, .018)
        m = min(int(d * 5 * SR), n - i)
        t = np.arange(m) / SR
        y[i:i + m] += np.sin(2 * np.pi * f0 * (t + 1.5 * t * t)) * np.exp(-t / d) * az(.1, .7) ** 2 * np.minimum(1, t / .0006)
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


ACERO = ((1, .9, .20), (1.013, .7, .17), (2.76, .75, .11), (2.83, .5, .09), (5.40, .35, .05), (5.52, .25, .04), (8.93, .15, .02))
PANEL = ((1, 1, .06), (1.47, .7, .05), (2.09, .6, .035), (2.9, .4, .025), (4.3, .25, .015))


def chispazo(largo=.3, f=3000):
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
                (.006, chispazo(.12), .13), (.004, chapoteo(.16, 1, 3600), .22))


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
    return suma(.5, (0, FM('impacts/impact-heavy-firm', tono_=1.15 + .1 * k), .7), (0, modos(140 + 20 * k, .3, PANEL), .3), (.0, chispazo(.2), .2), (.02, FM('whooshes/whoosh-fast-medium', tono_=.78), .75), (.0, FM('foley/foley-fabric-slide', tono_=1.3), .3))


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
        c = chispazo(.12)
        z[i:i + c.size] += c * az(.2, .6)
    return _lazo(y * .55 + z * .5 + filtro(ruido(n), 2600, .7, 'banda') * .55)


def impulso():
    n = int(.6 * SR)
    chorro = filtro(ruido(n), 380 + 2600 * cae(n, .07), .8, 'banda') * 2.2 * cae(n, .13)
    return suma(.85, (0, FM('booms-and-bass/boom-hit-soft', 0, .8, tono_=1.1), .8), (0, FM('whooshes/whoosh-fast-hard', .05, tono_=.55), 1), (0, chorro, .55), (0, FM('foley/foley-fabric-slide', tono_=1.1), .3))


def lento():
    """El mundo se hunde bajo el agua: un golpe sordo, el aire que se va y una respiración. Sin notas."""
    n = int(1.5 * SR)
    t = np.arange(n) / SR
    hunde = filtro(ruido(n), 1500 * np.exp(-t / .16) + 130, .7) * 2.4 * np.exp(-t / .34)
    aire = filtro(filtro(ruido(n), 620, 1.6, 'banda') + .5 * filtro(ruido(n), 1350, 2, 'banda'), 1900, .7) * 2.2
    aire *= np.exp(-((t - .52) / np.where(t < .52, .2, .3)) ** 2)
    return suma(1.55, (0, filtro(FM('impacts/impact-deep-soft', 0, 1.2, tono_=.8), 420, .7), 1), (0, hunde, .55), (0, aire, .22))


def hondo():                   # lazo: lo que se oye por dentro mientras el tiempo va lento
    n = int(2.85 * SR)
    t = np.arange(n) / SR
    y = filtro(ruido(n), 120, .8) * 6 + filtro(ruido(n), 260 + 50 * np.sin(2 * np.pi * t / 1.3), 1.4, 'banda') * 1.3
    return _lazo(y, .5)


def tajo(k):
    f = ((520, 2500), (2300, 600), (430, 3000))[k]
    return suma(.42, (0, filo_aire(.3, *f, q=1.5), 1.0), (0, FM('whooshes/whoosh-fast-hard', .035, tono_=.82 + .06 * k), .85), (.0, FM('swishes-and-zips/swish-hard', tono_=.75), .4), (.0, FM('foley/foley-fabric-touch', tono_=1.1), .2))


def corta(k):
    n = int(.3 * SR)
    # desgarro: ruido a tirones por dos resonancias
    tir = np.interp(np.arange(n), np.arange(0, n, 380), sinte.rng.uniform(0, 1.6, len(range(0, n, 380))))
    des = (filtro(ruido(n), np.linspace(1700, 420, n), 1.6, 'banda') * 2 + filtro(ruido(n), 2900, .8, 'banda') * .7) * tir * cae(n, .08)
    return suma(.95, (0, FM('impacts/impact-heavy-hard', tono_=.8 + .06 * k), .9), (0, taiko((92, 104, 84)[k], .5, 1.2, .4), .8), (0, des, .9), (0, ML('Effects/Impacts/Metal-Hit', tono_=.8 + .1 * k), .5),
                (.002, modos((392, 466, 349)[k], .6, ACERO), .12), (.02, chispazo(.5), .3), (.06, gotas(.5, 24, .14), .16), (.05, FM('impacts/impact-medium-firm', tono_=.8), .35))


def devuelve(k):
    f = (587.3, 698.5, 523.3)[k]
    return suma(1.0, (0, ML('Effects/Impacts/Metal-Hit', tono_=1.05 + .1 * k), .9), (0, modos(f, .9, ACERO), .15), (0, FM('impacts/impact-heavy-hard', tono_=1.1), .6), (.0, chispazo(.3), .35), (0, FM('cinematic-hits/cinematic-metal-big', 0, .7, tono_=1.5), .4), (.01, FM('whooshes/whoosh-fast-medium', .06, tono_=.8), .4))


# ---------- espada contra espada ----------
HOJA = ((1, 1, .34), (1.007, .8, .3), (2.41, .7, .2), (2.43, .5, .17), (3.9, .4, .1), (5.6, .22, .06))


def roce_acero(largo, f0, f1, grano=.004):
    """Filo que corre contra metal: ruido a tirones dentro de las resonancias de una hoja."""
    n = int(largo * SR)
    f = f0 * (f1 / f0) ** (np.arange(n) / n)
    p = max(8, int(grano * SR))
    g = np.interp(np.arange(n), np.arange(0, n, p), sinte.rng.uniform(.15, 1.6, len(range(0, n, p))))
    r_ = ruido(n) * g
    return sum(a * filtro(r_, f * k, q, 'banda') for k, a, q in ((1, 2.2, 7), (1.62, 1.6, 8), (2.37, 1, 8)))


def desenvaina():
    """La hoja sale de la vaina de madera: roce que se abre y un canto corto al quedar libre."""
    a = roce_acero(.34, 620, 1250) * np.linspace(.25, 1, int(.34 * SR)) ** 1.3
    return suma(.8, (0, FM('foley/foley-wood-slide', tono_=.95), .4), (0, a, .75), (.31, modos(587.3, .45, HOJA, .75), .3), (.3, FM('impacts/impact-light-firm', tono_=.8), .35), (.3, filo_aire(.25, 500, 1100, .2, 1.5), .5))


def avisa_ronin():
    """Levanta la espada: el aire se junta y aprieta medio segundo, y se corta de golpe."""
    n = int(.48 * SR)
    u = np.arange(n) / n
    aire = filtro(ruido(n), 380 + 1100 * u ** 1.6, 1.8, 'banda') * 2.4 * u ** 1.6
    cuero = sum(suma(.5, (t, taiko(150, .12, 1.2, .8), g)) for t, g in ((0, .4), (.16, .5), (.3, .65), (.4, .85)))
    y = suma(.5, (0, aire, .9), (0, roce_acero(.48, 700, 1000, .009) * u ** 2, .6), (0, cuero, .3))
    y[int(.47 * SR):] *= np.linspace(1, 0, y.size - int(.47 * SR))
    return y


def arremete():
    """«Ahora»: el silbido corto del tajo que viene. Pega desde el primer instante."""
    n = int(.17 * SR)
    t = np.arange(n) / SR
    y = filtro(ruido(n), 2100 * np.exp(-t / .16), 2.4, 'banda') * 2.6 + filtro(ruido(n), 900 * np.exp(-t / .2), 1.4, 'banda') * 1.6
    return suma(.2, (0, y * np.exp(-((t - .012) / np.where(t < .012, .006, .075)) ** 2), 1), (0, pronto(FM('swishes-and-zips/swish-hard', tono_=.8), .001), .5))


def cruza(k):
    """Las dos espadas se encuentran: golpe hondo, dos hojas que cantan juntas y el filo que resbala."""
    a, b = ((293.7, 440), (440, 587.3), (220, 440))[k]
    resbala = roce_acero(.3, 1150, 640) * cae(int(.3 * SR), .1)
    return suma(1.1, (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.86 + .09 * k), .001), .9), (0, pronto(FM('cinematic-hits/cinematic-metal-big', 0, 1, tono_=1.15), .001), .5),
                (0, modos(a, 1.05, HOJA, 1), .55), (.003, modos(b * 1.004, .95, HOJA, .95), .42), (0, taiko((74, 82, 68)[k], .8, 1.1), .42), (0, FM('impacts/impact-heavy-hard', tono_=.95), .35),
                (.03, resbala, .9), (.01, chispazo(.4), .35))


def para(k):
    """Te tapa el corte: metal seco, chico y sin canto."""
    return suma(.34, (0, pronto(ML('Effects/Impacts/Metal-Hit', 0, .3, tono_=1.0 + .12 * k), .001), .7), (0, modos((349, 392)[k], .2, ((1, 1, .035), (2.41, .7, .025), (3.9, .4, .015))), .6), (0, pronto(FM('impacts/impact-medium-hard'), .001), .7))


def fusil(k):
    """La hoja contra el fusil del Vigía: polímero y hierro hueco, sin el canto de otra espada."""
    return suma(.42, (0, pronto(FM('impacts/impact-medium-hard', tono_=.9 + .1 * k), .001), .8), (0, pronto(FM('foley/foley-plastic-touch', tono_=.7), .001), .5), (0, modos((262, 294)[k], .3, PANEL), .5),
                (0, pronto(ML('Effects/Impacts/Metal-Hit', 0, .35, tono_=.7 + .08 * k), .001), .45), (.02, FM('mechanical/mechanical-latch-heavy', tono_=.9), .3), (0, taiko(96, .3, 1, .5), .3))


def rompe(k):
    """Un cuerpo contra una armadura: peso, placas que ceden y el aire que se le va."""
    placas = sum(suma(.6, (az(.01, .17), modos(az(190, 520), .2, PANEL), az(.15, .4))) for _ in range(6))
    n = int(.25 * SR)
    aire = filtro(ruido(n), 620, 1.3, 'banda') * 2 * cae(n, .07)
    return suma(.62, (0, pronto(FM('impacts/impact-deep-firm', 0, .6, tono_=1.05 - .07 * k), .001), .9), (0, taiko((70, 78, 64)[k], .5, .8, .4), .45), (0, pronto(FM('impacts/impact-heavy-hard', tono_=.8), .001), .6), (0, placas, 1.1), (.0, aire, .9), (.0, FM('foley/foley-fabric-touch', tono_=.7), .4))


def vuela():
    """Salir disparada hacia el rival: el aire se cierra y sube. El corte lo interrumpe."""
    n = int(.32 * SR)
    u = np.arange(n) / n
    y = filtro(ruido(n), 300 + 1500 * u ** 1.5, 1.5, 'banda') * 2.6 * (.25 + .75 * u)
    return suma(.34, (0, y, .9), (0, FM('whooshes/whoosh-fast-medium', .05, tono_=.8), .5), (0, FM('foley/foley-fabric-slide', tono_=1.2), .25))


def descoloca():
    """Pierde la guardia: la armadura se descuadra, bajito."""
    return suma(.3, (0, FM('foley/foley-plastic-touch', tono_=.75), .5), (.05, modos(310, .14, PANEL), .3), (.11, modos(240, .15, PANEL), .35), (.1, FM('impacts/impact-light-soft', tono_=.85), .5))


def giro():
    """La espada da una vuelta en la mano después del corte: dos soplidos y la empuñadura."""
    return suma(.42, (0, filo_aire(.2, 420, 1100, .45, 1.4), .7), (.13, filo_aire(.22, 520, 1300, .4, 1.4), .9), (.3, FM('foley/foley-fabric-touch', tono_=.9), .4))


def palma(k):                  # el guante mojado se planta en el muro: blando y corto, sin chasquido
    return suma(.2, (0, FM('impacts/impact-medium-soft', tono_=1.15 + .12 * k), .8), (0, chapoteo(.16, 1, 1300 + 300 * k), .45), (.01, FM('foley/foley-fabric-touch', tono_=.9 + .1 * k), .4))


def frota():                   # lazo: el guante resbala por hormigón mojado, a tironcitos
    n = int(.95 * SR)
    g = np.interp(np.arange(n), np.arange(0, n, 420), sinte.rng.uniform(.35, 1.3, len(range(0, n, 420))))
    y = filtro(ruido(n), 560, .8, 'banda') * 2 + filtro(ruido(n), 1350, 1, 'banda') * .9
    return _lazo(y * g + gotas(.95, 14, .9) * .2, .15)


def rasca():                   # lazo: la punta de la espada por el suelo mojado
    n = int(1.05 * SR)
    y = roce_acero(1.05, 900, 900, .006) + .6 * filtro(ruido(n), 480, 1.2, 'banda')
    for _ in range(7):
        i = int(az(0, .85) * SR)
        c = chispazo(.1)
        y[i:i + c.size] += c * az(.2, .5)
    return _lazo(y, .15)


def bloquea():
    return suma(.8, (0, FM('cinematic-hits/cinematic-metal-big', 0, .8, tono_=1.3), .75), (0, modos(196, .7, ACERO, .8), .3), (0, ML('Effects/Impacts/Metal-Hit', tono_=.75), .7), (0, chispazo(.35), .5), (0, FM('impacts/impact-heavy-hard'), .5))


def dispara(k):
    n = int(.3 * SR)
    return suma(.7, (0, filtro(ruido(n), 1500, .4, 'banda') * cae(n, .018) * 3.4, .9), (0, filtro(ruido(n), 480, .7, 'banda') * cae(n, .06) * 3, .6), (0, FM('booms-and-bass/boom-hit-medium', 0, .65, tono_=1.25 + .12 * k), .9), (0, FM('impacts/impact-heavy-hard', tono_=1.1), .7), (.05, FM('mechanical/mechanical-latch-heavy', tono_=1.2), .2))


def pronto(x, antes=.002):
    """Quita la espera del comienzo de una grabación: el golpe cae a los `antes` segundos."""
    i = int(np.argmax(np.abs(x) > .35 * np.abs(x).max()))
    return bordes(x[max(0, i - int(antes * SR)):], .0008, .01)


def avisa_vigia():
    """El rifle toma carga: un trinquete que se acelera sobre un motor grave. Aprieta, no sube de nota."""
    n = int(.95 * SR)
    u = np.arange(n) / n
    f = 98 * 2 ** (.5 * u ** 1.4)
    y = satura(sierra(f, n, 0.) + sierra(f * 1.012, n) + .6 * sierra(f * 2.99, n), 2)
    y = filtro(filtro(y, 350 + 1500 * u ** 1.7, 1.3), 130, .7, 'alto') * (.2 + .8 * u ** 1.5)
    c = pronto(FM('mechanical/mechanical-switch-heavy', tono_=.95))[:int(.05 * SR)]
    t, tics = 0.0, []
    while t < .9:
        k = t / .95
        tics.append((t, suma(.06, (0, c, .8), (0, modos(1180, .05, PANEL), .5), (0, modos(1720, .04, PANEL), .3)), .45 + .55 * k))
        t += .125 * (1 - k) ** .9 + .026
    return suma(.96, (0, y, .4), *tics)


def avisa_escudo():
    """Dos golpes de placa contra el suelo, el segundo más fuerte, y el roce que empuja: hierro grande."""
    n = int(.45 * SR)
    u = np.arange(n) / n
    placa = suma(.4, (0, pronto(FM('impacts/impact-heavy-hard', tono_=.9)), .8), (0, modos(233, .38, ((1, 1, .1), (1.48, .8, .08), (2.3, .7, .06), (3.6, .4, .04))), .7), (0, pronto(ML('Effects/Impacts/Metal-Hit', 0, .4, tono_=.55)), .6))
    roza = filtro(ruido(n), 520, 1.6, 'banda') * np.interp(np.arange(n), np.arange(0, n, 300), sinte.rng.uniform(.2, 1.5, len(range(0, n, 300)))) * u * 2.5
    return suma(.48, (0, placa, .7), (.2, placa, 1), (.2, roza[int(.2 * SR):], .5))


def _grunte(largo, f0, f1, k=4.0):
    n = int(largo * SR)
    u = np.arange(n) / n
    f = f0 * (f1 / f0) ** u * (1 + .25 * np.sin(2 * np.pi * 31 * np.arange(n) / SR))
    y = satura(sierra(f, n, 0.) + sierra(f * 1.03, n) + ruido(n) * .6, k)
    return (filtro(y, 480 + 500 * u, 3, 'banda') * 1.4 + filtro(y, 1500, 3, 'banda') * .8) * np.sin(np.pi * np.clip(u * 1.05, 0, 1)) ** .6


def avisa_mastin():
    return suma(.42, (0, _grunte(.4, 58, 96, 5), 1), (0, filtro(_grunte(.4, 87, 140, 6), 900, 1.2, 'banda'), .7))


def salta_mastin():
    return suma(.6, (0, _grunte(.45, 120, 62, 5), .85), (.0, FM('whooshes/whoosh-medium-medium', .08, tono_=1.1), .8), (0, FM('impacts/impact-medium-hard'), .5))


def bala():
    n = int(.42 * SR)
    u = np.linspace(-1, 1, n)
    f = 950 - 380 * np.tanh(u * 5)
    y = filtro(ruido(n), f * 1.5, 1.6, 'banda') * 2 + filtro(ruido(n), f * .5, 1.2, 'banda') * 1.6
    return bordes(y * np.exp(-(u / .22) ** 2), .01, .03)


def chispa(k):
    return suma(.42, (0, FM('impacts/impact-light-hard', tono_=.85 + .15 * k), .9), (0, ML('Effects/Impacts/Metal-Hit', 0, .35, tono_=1.1 + .15 * k), .4), (0, chispazo(.3), .55), (.004, FM('impacts/impact-medium-hard', tono_=1.1), .4))


def gatillo():
    """«Ahora»: 0,25 s antes del disparo. El cerrojo del rifle, seco, cerca y desde el primer milisegundo."""
    c = pronto(FM('mechanical/mechanical-switch-heavy'), .001)
    d = pronto(FM('mechanical/mechanical-latch-heavy', .06, tono_=1.1), .001)
    return suma(.2, (0, d, 1), (0, c, .8), (0, modos(1320, .14, ((1, 1, .03), (1.37, .8, .022), (1.81, .6, .016))), .7), (0, filtro(ruido(int(.02 * SR)), 1700, .8, 'banda') * cae(int(.02 * SR), .005), 1.2))


def despierta():
    return suma(.62, (0, _grunte(.32, 74, 128, 5), .8), (.24, _grunte(.3, 150, 96, 5), .8), (0, FM('mechanical/mechanical-latch-heavy', tono_=1.1), .5))


def golpea():
    return suma(.6, (0, FM('whooshes/whoosh-fast-hard', .02, tono_=.6), .9), (.07, FM('impacts/impact-deep-firm', 0, .5, tono_=1.1), .7), (.07, ML('Effects/Impacts/Metal-Hit', tono_=.6), .4), (.08, chapoteo(.35, 1, 2000), .4))


def abre():
    quiebre = sum(suma(.7, (az(0, .16), modos(az(500, 1500), .3, PANEL), az(.1, .3))) for _ in range(9))
    return suma(.8, (0, FM('impacts/impact-heavy-hard'), .9), (0, quiebre, .35), (0, chispazo(.5), .7), (0, ML('Effects/Impacts/Metal-Hit', tono_=1.05), .5))


def despena():
    return suma(1.05, (0, FM('whooshes/whoosh-slow-medium', .15, tono_=.8), .9), (0, _grunte(.5, 96, 58, 4), .35), (0, chispazo(.4), .2), (.0, FM('impacts/impact-medium-hard', tono_=.8), .4))


# Lo que lleva nota es shamisen grave y taiko, en re y la: el juego lo lleva al tono de cada canción.
RE, LA = 146.83, 220.0


def rasga(*notas, largo=1.0, paso_=.028, brillo=.5):
    """Las cuerdas del shamisen una tras otra, de grave a agudo."""
    return suma(largo, *((i * paso_, shamisen(f, largo - i * paso_, 1, brillo, .992), 1 - .12 * i) for i, f in enumerate(notas)))


def remate(k):
    """El golpe que cae al ritmo después de cada corte: taiko y una cuerda grave. Cuatro notas que suben."""
    f = (RE / 2, LA / 2, RE, LA)[k]
    return suma(.62, (0, taiko((74, 82, 88, 96)[k], .55, 1.1, .2), .8), (0, shamisen(f, .6, 1, .5), .8), (0, shamisen(f * 1.5, .5, 1, .45), .35))


def cargado():
    return suma(1.0, (0, rasga(RE / 2, LA / 2, RE, largo=1), .6), (0, taiko(82, .7, .6), .5), (.0, FM('mechanical/mechanical-lock-heavy', .28, .46), .5))


def poder():
    return suma(1.5, (0, FM('booms-and-bass/boom-hit-strong', 0, 1.4), .7), (0, taiko(66, 1.2, 1.2), .9), (0, FM('whooshes/whoosh-medium-hard', .12, tono_=.95), .95), (0, FM('cinematic-hits/cinematic-metal-big', 0, 1.3, tono_=1.2), .5), (.03, modos(293.7, 1.1, ACERO), .2), (.0, filo_aire(.5, 350, 3200, .2, 1.4), .9), (.03, chispazo(.6), .25))


def muere():
    """Un golpe seco y se va el aire. Nada de fallas digitales."""
    n = int(.6 * SR)
    t = np.arange(n) / SR
    apaga = filtro(ruido(n), 2600 * np.exp(-t / .07) + 110, .7) * 2.4 * np.exp(-t / .16)
    return suma(.8, (0, FM('impacts/impact-deep-hard', 0, .75, tono_=.9), .7), (0, taiko(58, .8, .9), .8), (0, FM('impacts/impact-heavy-hard', tono_=.7), .7), (0, apaga, .8), (.0, ML('Effects/Impacts/Metal-Hit', tono_=.6), .35), (.03, FM('foley/foley-fabric-touch', tono_=.7), .3))


def muere_caida():
    x = FM('whooshes/whoosh-medium-hard', 0, .4, tono_=.75)
    n = int(.5 * SR)
    t = np.arange(n) / SR
    return suma(.8, (0, x, .9), (.22, FM('impacts/impact-deep-soft', 0, .55, tono_=.85), 1), (.22, filtro(ruido(n), 1500 * np.exp(-t / .06) + 100, .7) * 2 * np.exp(-t / .14), .6))


def revive():
    return suma(.42, (0, FM('reverse-whooshes/reverse-whoosh-short-strong', .14, .4, tono_=.85), .7), (.2, FM('impacts/impact-medium-firm', tono_=.85), .7), (.2, FM('foley/foley-fabric-touch'), .3), (.2, taiko(150, .2, 1.2, .7), .35))


def punto():
    return suma(1.4, (0, taiko(74, 1.1, .8), .8), (.09, rasga(RE / 2, LA / 2, largo=1.3), .5), (0, madera(740), .12))


def fin():
    """Redoble corto, el golpe grande y el shamisen abierto. Quinta sola: calza en mayor y en menor."""
    redoble = [(.07 * i, taiko(150 + 6 * (i % 3), .3, 1.2, .5), .16 + .07 * i) for i in range(6)]
    n = int(2.9 * SR)
    y = np.zeros(n)
    for f in (RE / 2, LA / 2, RE, LA):            # un fondo oscuro que sostiene el final
        y += filtro(super_sierra(f, n, 5, 10).mean(0), 240 + 500 * cae(n, .9), .7) * adsr(n, .04, .9, .35, 1.6) * .3
    return suma(3.4, *redoble, (.42, taiko(62, 1.8, 1.1), 1), (.42, FM('booms-and-bass/boom-hit-strong', tono_=.85), .6), (.44, rasga(RE / 2, LA / 2, RE, LA, largo=2.6, paso_=.04), .75),
                (.42, y, .4), (.42, FM('cinematic-hits/cinematic-drum-big'), .5), (1.26, taiko(82, .5, 1, .3), .4), (1.41, taiko(82, .5, 1, .3), .5), (1.56, taiko(62, 1.6, 1.1), .8))


def pasa():
    return suma(.09, (0, FM('foley/foley-wood-touch', 0, .09), .5), (0, FM('mechanical/mechanical-switch-light', tono_=.8), .2))


def elige():
    return suma(.4, (0, FM('impacts/impact-medium-soft', tono_=.9), .8), (0, FM('mechanical/mechanical-switch-heavy'), .4), (0, shamisen(RE / 2, .38, 1, .5), .35))


def medalla():
    return suma(1.8, (0, shamisen(RE / 2, 1.2, 1, .5, .992), .5), (.15, shamisen(LA / 2, 1.2, 1, .5, .992), .5), (.3, rasga(RE, LA, largo=1.4), .55), (0, taiko(82, .5, .8, .3), .5), (.3, taiko(62, 1.3, 1), .9))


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
    E[f'cruza{i + 1}'] = (lambda i=i: cruza(i), -11)
for i in range(3):
    E[f'rompe{i + 1}'] = (lambda i=i: rompe(i), -13)
for i in range(2):
    E[f'fusil{i + 1}'] = (lambda i=i: fusil(i), -14)
E.update(vuela=(vuela, -18), descoloca=(descoloca, -25))
for i in range(2):
    E[f'para{i + 1}'] = (lambda i=i: para(i), -17)
E.update(desenvaina=(desenvaina, -19), avisaRonin=(avisa_ronin, -20), arremete=(arremete, -15), giro=(giro, -23), rasca=(rasca, -22), palma1=(lambda: palma(0), -25), palma2=(lambda: palma(1), -25), frota=(frota, -24))
for i in range(4):
    E[f'remate{i + 1}'] = (lambda i=i: remate(i), -16)
for i in range(3):
    E[f'tajo{i + 1}'] = (lambda i=i: tajo(i), -17)
    E[f'corta{i + 1}'] = (lambda i=i: corta(i), -12)
    E[f'devuelve{i + 1}'] = (lambda i=i: devuelve(i), -14)
    E[f'chispa{i + 1}'] = (lambda i=i: chispa(i), -19)
E.update(gatillo=(gatillo, -17), despierta=(despierta, -18), golpea=(golpea, -14), abre=(abre, -13), despena=(despena, -20), trepa=(trepa, -20), ventila=(ventila, -15), cae1=(cae_suave, -20), cae2=(cae_fuerte, -15), desliza=(desliza, -18), roce=(roce, -22), zumba=(zumba, -24), impulso=(impulso, -14), lento=(lento, -16), hondo=(hondo, -22),
         bloquea=(bloquea, -14), avisaVigia=(avisa_vigia, -20), avisaEscudo=(avisa_escudo, -18), avisaMastin=(avisa_mastin, -17), saltaMastin=(salta_mastin, -16), bala=(bala, -19),
         cargado=(cargado, -19), poder=(poder, -11), muere=(muere, -11), muereCaida=(muere_caida, -13), revive=(revive, -17), punto=(punto, -19), fin=(fin, -13), pasa=(pasa, -27), elige=(elige, -20),
         medalla=(medalla, -17), trueno1=(trueno_lejos, -20), trueno2=(trueno_medio, -18), sirena=(sirena, -24))
# Los del nivel con pistola van en su propia tira, que solo baja ese nivel (pistola.py).
PISTOLA = {}
LAZOS = ('roce', 'zumba', 'hondo', 'rasca', 'frota', 'vuelo', 'canal', 'horno')


def fuerza(y):
    """Sonoridad de los 80 ms más fuertes, con el oído menos sensible al grave."""
    z = filtro(y, 160, .6, 'alto') * .85 + y * .15
    e = np.convolve(z ** 2, np.ones(3528) / 3528, 'same') if y.size > 3528 else np.array([(z ** 2).mean()])
    return 10 * np.log10(e.max() + 1e-12)


def hace(k):
    sinte.rng = np.random.default_rng(sum(map(ord, k)) * 7)
    f, db = (E if k in E else PISTOLA)[k]
    y = filtro(f(), 32, .7, 'alto')
    y = filtro(.42 * y + .58 * filtro(y, 2600, .5), 9500, .6)      # agudos más bajos: menos arcade
    y = y * 10 ** ((db - fuerza(y)) / 20)
    p = np.abs(y).max()
    if p > .8:                                    # se pasa: satura los picos en vez de bajar todo
        y = .8 * np.tanh(y / .8 * 1.05)
    return y if k in LAZOS else bordes(y, .0004, .02)


def tira(tmp, nombre='efectos', claves=None):
    """Todo en un solo mp3. Empieza con una marca: el lector busca dónde quedó y corrige el atraso del formato."""
    y = [np.zeros(int(.1 * SR))]
    m = np.zeros(int(.2 * SR))
    m[:40] = .9 * np.hanning(80)[40:]
    y.append(m)
    t = .3
    idx = {}
    for k in claves or E:
        x = hace(k)
        np.save(f'{tmp}/fx-{k}.npy', x.astype('f4'))
        if k in LAZOS:                            # con su propia vuelta a cada lado
            c = int(.05 * SR)
            x = np.concatenate([x[-c:], x, x[:c]])
            idx[k] = [round(t + .05, 5), round((x.size - 2 * c) / SR, 5)]
        else:
            idx[k] = [round(t, 5), round(x.size / SR, 5)]
        y += [x, np.zeros(int(.035 * SR))]
        t += (x.size + int(.035 * SR)) / SR
    y = np.concatenate(y)
    Path(f'{tmp}/{nombre}.wav').parent.mkdir(parents=True, exist_ok=True)
    guarda_wav(f'{tmp}/{nombre}.wav', np.stack([y, y]))
    mp3(f'{tmp}/{nombre}.wav', nombre, 80, mono=True)
    (AQUI.parent / f'{nombre}.json').write_text('{\n' + ',\n'.join(f' "{k}": {json.dumps(v)}' for k, v in idx.items()) + '\n}\n')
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
        g = gotas(.09, 2, .004, (450, 1700)) if az(0, 1) < .6 else modos(az(420, 1300), .12, PANEL) * .5
        P.pon(az(0, n), g, az(.1, 1) ** 2.2 * 1.6, az(-1, 1))
    return tono(x * .16 + P.x * .16, (420, -2, .8), ('aire', 4500, -6), ('bajo', 11000))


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
    return tono(x * .1 + P.x * .16 + q * .5, ('alto', 34), ('bajo', 3500)) + ne * .002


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
    q = sys.argv[1:] or ['efectos', 'pistola', 'martillo', 'lluvia', 'techo', 'ciudad']
    if 'efectos' in q:
        print('efectos', round(tira(tmp), 1), 's')
    if 'pistola' in q:
        from pistola import arma
        PISTOLA.update(arma(globals()))
        print('pistola', round(tira(tmp, 'pistola', PISTOLA), 1), 's')
    if 'martillo' in q:
        from martillo import arma as maza
        MARTILLO = maza(globals())
        PISTOLA.update(MARTILLO)
        print('martillo', round(tira(tmp, 'martillo', MARTILLO), 1), 's')
    if 'canales' in q:                            # una zona de «Sin fin»: su tira vive con ella, en zonas/
        from canales import arma as zona
        CANALES = zona(globals())
        PISTOLA.update(CANALES)
        Path('/tmp/zonas').mkdir(exist_ok=True)
        print('canales', round(tira(tmp, '../zonas/canales', CANALES), 1), 's')
    if 'fundicion' in q:                          # una zona de «Sin fin»: su tira vive con ella, en zonas/
        from fundicion import arma as nave
        FUNDICION = nave(globals())
        PISTOLA.update(FUNDICION)
        Path('/tmp/zonas').mkdir(exist_ok=True)
        print('fundicion', round(tira(tmp, '../zonas/fundicion', FUNDICION), 1), 's')
    if 'corona' in q:                             # la zona de los 20.000 m: queda junto a su ficha
        from corona import arma as corona
        CORONA = corona(globals())
        PISTOLA.update(CORONA)
        LAZOS += ('viento', 'cortina', 'peso')
        print('corona', round(tira(tmp, '../zonas/corona', CORONA), 1), 's')
    for k, f, kb in (('lluvia', lluvia, 112), ('techo', techo, 80), ('ciudad', ciudad, 80)):
        if k in q:
            sinte.rng = np.random.default_rng(len(k))
            lazo(k, f(), kb, tmp)
            print(k)
