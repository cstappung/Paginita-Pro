"""Canciones hechas fuera del programa (grabaciones completas, sin pistas sueltas).

  python cancion.py <nombre> <grabación.mp3>   escribe ../<nombre>-<capa>.mp3 y canciones.json

La grabación no se separa en instrumentos: suena tal cual. De ella salen dos
tramos y se le agrega una capa propia, al mismo pulso:
  base     un trozo tranquilo de la canción (la intro y la pausa)
  bateria  el trozo con todo; mientras suena, `base` se calla («turno»)
  furia    tambores y shamisen hechos aquí, encima, a toda velocidad o cortando
Cada capa da la vuelta en su propio largo; todos son múltiplos de una frase,
así que nunca se cruzan.
"""
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from sinte import *
import sinte
from musica import COLCHON, guarda_wav

AQUI = Path(__file__).parent
TASA = {'base': 80, 'bateria': 112, 'furia': 64}
ANTES, CRUCE = int(.012 * SR), int(.009 * SR)      # se corta 12 ms antes del golpe, con un cruce de 9 ms


# «Katana Boom Bap» atrasa un poco las semicorcheas impares; lo nuestro tiene que atrasarse igual o suena corrido.
ATRASO = .14


class Compases:
    """Ocho compases donde poner golpes por semicorchea, con el atraso de la canción."""

    def __init__(s, n8, compas, vel):
        s.P, s.s, s.vel = Pista(n8), compas / 16, vel

    def pon(s, c, i, x, g, pan=0.0):
        s.P.pon((c * 16 + i + (ATRASO if i % 2 == 1 else 0)) * s.s, x, g, pan)

    def cuerda(s, c, i, nota, g, largo=.5, pan=.15):
        s.pon(c, i, shamisen(hz(nota) * 441.6 / 440 * s.vel, largo, 1, .5), g, pan)

    def sale(s, *ecual):
        y = s.P.x + .22 * convoluciona(s.P.x, sala(.5, 2600, 200))
        return tono(y, ('alto', 62), (110, -2, .7), *ecual, ('aire', 2600, -5))


def dones(vel=1):
    return [taiko(82 * vel, .8, 1.0), taiko(80 * vel, .8, .8)]


def cueros(vel=1):
    return [taiko(148 * vel, .4, 1.3, .6), taiko(166 * vel, .35, 1.2, .7), taiko(139 * vel, .4, 1.3, .6)]


def redoble(C, ka):
    """El último medio compás: empuja la vuelta."""
    for i in range(8):
        C.pon(7, 12 + i / 2, ka[i % 3], .2 + .05 * i, .2 * (-1) ** i)


# Todo en fa menor pentatónica: fa la♭ si♭ do mi♭ (41 44 46 48 51).
def ninja(C):
    """Furia del nivel 1: taiko, palos y un shamisen grave. Deja libres el bombo (1 y 3) y la caja (2 y 4)."""
    don, ka, pal = dones(), cueros(), [madera(740), madera(830)]
    A = ((0, 1), (3, .7), (6, .8), (10, .9), (11, .55), (14, .75))
    B = ((0, 1), (3, .7), (6, .8), (8, .6), (10, .9), (13, .7), (14, .8), (15, .9))
    riff = (((0, 41), (3, 41), (6, 44), (7, 41), (10, 46), (12, 44), (14, 41)), ((0, 41), (3, 41), (6, 48), (8, 46), (10, 44), (14, 39)))
    for c in range(8):
        for i, v in (B if c % 4 == 3 else A):
            C.pon(c, i, don[i % 2], v * .55, -.12)
        for i in range(16):
            if i % 4 != 0 and (i * 7 + c * 3) % 5 < 3:
                C.pon(c, i, ka[(i + c) % 3], (.34 if i % 2 else .22) * float(rng.uniform(.8, 1.1)), .35 if i % 4 == 2 else -.4)
        if c % 2:
            C.pon(c, 7, pal[0], .16, .5), C.pon(c, 15, pal[1], .16, -.5)
        for i, m in riff[c % 2]:
            C.cuerda(c, i, m, .26)
    redoble(C, ka)
    return C.sale()


def galope(C):
    """Nivel 2, siempre al correr: cueros a galope (corchea y dos semicorcheas) que doblan la velocidad."""
    ka = cueros(1.05)
    for c in range(8):
        for q in range(4):
            for i, v in ((0, .5), (2, .62), (3, .42)):
                C.pon(c, q * 4 + i, ka[(q + i) % 3], v * float(rng.uniform(.88, 1.08)), (.3, 0, -.3)[i % 3])
    return C.sale()


def tormenta(C):
    """Furia del nivel 2: taikos grandes seguidos y el shamisen que no para, en semicorcheas."""
    don, ka = dones(1.06), cueros(1.1)
    vuelta = ((41, 41, 53, 41, 51, 41, 48, 41, 46, 41, 48, 41, 44, 46, 44, 41), (41, 41, 53, 41, 51, 41, 48, 51, 53, 51, 48, 46, 48, 46, 44, 39))
    for c in range(8):
        for i, v in ((0, 1), (2, .5), (3, .8), (6, .9), (8, .6), (10, .95), (11, .6), (14, .9)) + (((12, .8), (13, .7), (15, .9)) if c % 2 else ()):
            C.pon(c, i, don[i % 2], v * .55, -.12)
        for i, m in enumerate(vuelta[c % 2]):
            C.cuerda(c, i, m, .3 if i % 4 == 0 else .19, .34, .22)
    redoble(C, ka)
    return C.sale()


def aldea(C):
    """Nivel 3, siempre al correr: palos y taiko apagado en tresillo contra el pulso, como una fiesta de barrio, y cuerda suelta."""
    ka, pal = cueros(.92), [madera(620), madera(700)]
    for c in range(8):
        for k, v in enumerate((.6, .35, .5, .3, .62, .35)):          # seis en el compás: tresillo de blancas
            C.pon(c, k * 16 / 6, ka[k % 3], v, .3 * (-1) ** k)
        for i in (4, 10, 12):
            C.pon(c, i, pal[i % 4 // 2], .2, .45 if i == 10 else -.45)
        for i, m in (((0, 41), (6, 44), (8, 46)), ((2, 48), (6, 46), (10, 44)), ((0, 41), (6, 51), (8, 48)), ((2, 46), (4, 44), (8, 41)))[c % 4]:
            C.cuerda(c, i, m + 12, .2, .8, -.25)
    return C.sale()


def procesion(C):
    """Furia del nivel 3: el taiko más hondo a golpes largos, respuesta de cueros y el shamisen en acordes de quinta."""
    don, ka = dones(.84), cueros(.95)
    for c in range(8):
        for i, v in ((0, 1), (3, .6), (4, .55), (8, .95), (11, .7), (14, .85)):
            C.pon(c, i, don[i % 2], v * .62, -.1)
        for i in (5, 6, 7, 12, 13, 15):
            C.pon(c, i, ka[i % 3], .36 if i in (7, 15) else .25, .35 * (-1) ** i)
        for i, m in (((0, 41), (3, 41), (8, 44), (11, 46)), ((0, 41), (3, 41), (8, 48), (11, 46), (14, 44)))[c % 2]:
            C.cuerda(c, i, m, .28), C.cuerda(c, i + .12, m + 7, .18)
    redoble(C, ka)
    return C.sale()


def polvora(C):
    """Nivel 4, siempre al correr: bombo y palma de duelo, corcheas de cuero y mucho aire en medio para los disparos."""
    ka, pal, don = cueros(.95), [madera(560), madera(640)], dones(.9)
    for c in range(8):
        for i, v in ((0, 1), (6, .55), (8, .9)) + (((11, .6),) if c % 2 else ()):
            C.pon(c, i, don[i % 2], v * .6)
        for i in (4, 12):
            C.pon(c, i, ka[1], .6, .05), C.pon(c, i, pal[i // 12], .32, -.05)
        for i in range(2, 16, 4):
            C.pon(c, i, ka[i % 3], .22 * float(rng.uniform(.85, 1.1)), .35)
        for i, m in (((0, 41), (3, 44)), ((8, 46), (11, 44)), ((0, 41), (3, 48)), ((8, 44), (14, 39)))[c % 4]:
            C.cuerda(c, i, m, .3, .7, -.15)
    return C.sale()


def duelo(C):
    """Furia del nivel 4: semicorcheas de cuero al paso del gatillo (0,17 s) y el shamisen que contesta."""
    don, ka = dones(.95), cueros(1.08)
    for c in range(8):
        for i in range(16):
            C.pon(c, i, ka[(i + c) % 3], (.5 if i % 4 == 0 else .36 if i % 2 == 0 else .27) * float(rng.uniform(.88, 1.08)), .32 * (-1) ** i)
        for i, v in ((0, 1), (3, .7), (6, .85), (10, .8), (14, .9)):
            C.pon(c, i, don[i % 2], v * .5, -.1)
        for i, m in (((2, 53), (3, 51), (6, 48), (10, 46), (11, 48)), ((2, 53), (3, 56), (6, 53), (10, 51), (13, 48), (14, 46)))[c % 2]:
            C.cuerda(c, i, m, .3, .4, .25)
    redoble(C, ka)
    return C.sale()


# bpm y uno (segundo del primer golpe del tramo con todo) son de la grabación; tramos = (primer compás, compases)
# desde ahí. `vel` la acelera o frena como un disco (sube y baja también de nota); `suyo` = tambores propios que van
# siempre con ella al correr, con su ganancia; `aire` = agudos que se le quitan. Nota y metal afinan los efectos.
KATANA = dict(bpm=100.985, uno=19.0785, frase=8)
CANCIONES = {
    'katana-boom-bap': dict(KATANA, vel=1, base=((-8, 8), (32, 8)), bateria=((0, 32), (40, 8)), furia=ninja,
                            gana=dict(base=1.5, bateria=1.7, furia=3.5)),
    'katana-galope': dict(KATANA, vel=2 ** (2 / 12), base=((32, 8),), bateria=((40, 8), (16, 16)), suyo=(galope, .3), furia=tormenta, aire=-3,
                          gana=dict(base=2, bateria=1.2, furia=3.5)),
    'katana-aldea': dict(KATANA, vel=2 ** (-1 / 12), base=((-8, 8),), bateria=((8, 8), (24, 8), (0, 8)), suyo=(aldea, .34), furia=procesion, aire=-1,
                         gana=dict(base=1.5, bateria=1.4, furia=3.5)),
    # a esta velocidad la semicorchea dura 0,17 s, lo mismo que la pistola entre tiro y tiro
    'katana-polvora': dict(KATANA, vel=15 / .1667 / 100.985, base=((-8, 8),), bateria=((32, 8), (40, 8)), suyo=(polvora, .5), furia=duelo, aire=0,
                           gana=dict(base=1.5, bateria=2, furia=3.5)),
}
RE_A_FA, RE_A_DO = 2 ** (3 / 12), 2 ** (-2 / 12)      # nota y metal, a la velocidad de la grabación


def lee(ruta, vel=1):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', ruta, '-af', f'aresample={SR},asetrate={round(SR * vel)},aresample={SR}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, '<f4').reshape(-1, 2).T.astype(float)


def pega_tramos(x, uno, compas, tramos):
    """Une los tramos en un lazo. El final de cada uno sigue sonando 9 ms sobre el comienzo del que viene."""
    total = round(sum(c for _, c in tramos) * compas)
    y = np.zeros((2, total))
    t = 0
    u = np.linspace(0, 1, CRUCE)
    for a, c in tramos:
        i, n = round(uno * SR + a * compas) - ANTES, round((t + c) * compas) - round(t * compas)
        z = np.pad(x, ((0, 0), (max(0, -i), 0)))[:, max(i, 0):max(i, 0) + n + CRUCE].copy()
        z[:, :CRUCE] *= u
        z[:, n:] *= 1 - u
        np.add.at(y, (slice(None), (np.arange(n + CRUCE) + round(t * compas) - ANTES) % total), z)
        t += c
    return y


def acaba(nombre, ruta, tmp='/tmp/filo'):
    Path(tmp).mkdir(exist_ok=True)
    sinte.rng = np.random.default_rng(11)
    c = CANCIONES[nombre]
    vel = round(SR * c['vel']) / SR                  # la que de verdad da ffmpeg
    bpm = c['bpm'] * vel
    compas = 240 / bpm * SR
    n8 = round(c['frase'] * compas)
    x = lee(ruta, vel)
    if 'aire' in c:
        x = tono(x, ('aire', 3800, c['aire']))
    K = {k: pega_tramos(x, c['uno'] / vel, compas, c[k]) for k in ('base', 'bateria')}
    if 'suyo' in c:
        f, g = c['suyo']
        y = f(Compases(n8, compas, vel))
        y *= g / np.abs(y).max()
        K['bateria'] += y[:, np.arange(K['bateria'].shape[1]) % n8]
    K['furia'] = c['furia'](Compases(n8, compas, vel))
    K['furia'] /= np.abs(K['furia']).max() / .5
    r = {}
    pad = int(COLCHON * SR)
    for k, y in K.items():
        y = y * 10 ** (c['gana'][k] / 20)
        y = y * limita(y, .86)
        np.save(f'{tmp}/{nombre}-{k}.npy', y.astype('f4'))
        guarda_wav(f'{tmp}/{nombre}-{k}.wav', np.concatenate([y[:, -pad:], y, y[:, :pad]], 1))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/{nombre}-{k}.wav', '-c:a', 'libmp3lame', '-b:a', f'{TASA[k]}k',
                        '-compression_level', '2', '-map_metadata', '-1', str(AQUI.parent / f'{nombre}-{k}.mp3')], check=True)
        r[k] = y.shape[1] / SR
    return dict(bpm=round(bpm, 4), bucle=r['bateria'], capas=[r['base'], r['bateria'], r['furia']], turno=True, nota=round(RE_A_FA * vel, 4), metal=round(RE_A_DO * vel, 4))


if __name__ == '__main__':
    nombre, ruta = sys.argv[1:3]
    r = acaba(nombre, ruta)
    f = AQUI.parent / 'canciones.json'
    d = json.loads(f.read_text())
    d[nombre] = r
    f.write_text(json.dumps(d, indent=1, sort_keys=True) + '\n')
    print(nombre, r)
