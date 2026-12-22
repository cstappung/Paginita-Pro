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


def ninja(n8, compas):
    """Ocho compases: taiko, palos y un shamisen grave en fa. Deja libres el bombo (1 y 3) y la caja (2 y 4)."""
    P = Pista(n8)
    s = compas / 16
    don = [taiko(82, .8, 1.0), taiko(80, .8, .8)]
    ka = [taiko(148, .4, 1.3, .6), taiko(166, .35, 1.2, .7), taiko(139, .4, 1.3, .6)]
    pal = [madera(740), madera(830)]
    A = ((0, 1), (3, .7), (6, .8), (10, .9), (11, .55), (14, .75))
    B = ((0, 1), (3, .7), (6, .8), (8, .6), (10, .9), (13, .7), (14, .8), (15, .9))
    for c in range(8):
        for i, v in (B if c % 4 == 3 else A):
            P.pon((c * 16 + i) * s, don[i % 2], v * .55, -.12)
        for i in range(16):
            if i % 4 != 0 and (i * 7 + c * 3) % 5 < 3:
                P.pon((c * 16 + i) * s, ka[(i + c) % 3], (.34 if i % 2 else .22) * float(rng.uniform(.8, 1.1)), .35 if i % 4 == 2 else -.4)
        if c % 2:
            P.pon((c * 16 + 7) * s, pal[0], .16, .5), P.pon((c * 16 + 15) * s, pal[1], .16, -.5)
        if c == 7:                                 # redoble que empuja la vuelta
            for i in range(8):
                P.pon((c * 16 + 12 + i / 2) * s, ka[i % 3], .2 + .05 * i, .2 * (-1) ** i)
    # fa menor pentatónica, grave: fa2 la♭2 si♭2 do3 mi♭3
    riff = (((0, 41), (3, 41), (6, 44), (7, 41), (10, 46), (12, 44), (14, 41)), ((0, 41), (3, 41), (6, 48), (8, 46), (10, 44), (14, 39)))
    for c in range(8):
        for i, m in riff[c % 2]:
            P.pon((c * 16 + i) * s, shamisen(hz(m) * 441.6 / 440, .5, 1, .5), .26, .15)
    r = sala(.5, 2600, 200)
    y = P.x + .22 * convoluciona(P.x, r)
    return tono(y, ('alto', 62), (110, -2, .7), ('aire', 2600, -5))


# pulso = bpm; uno = segundo del primer golpe del tramo con todo; tramos = (primer compás, compases) desde ahí
CANCIONES = {
    'katana-boom-bap': dict(bpm=100.985, uno=19.0785, frase=8, base=((-8, 8), (32, 8)), bateria=((0, 32), (40, 8)), furia=ninja,
                            gana=dict(base=1.5, bateria=1.7, furia=3.5), nota=1.1892, metal=.8909),
}


def lee(ruta):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', ruta, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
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
    compas = 240 / c['bpm'] * SR
    x = lee(ruta)
    K = {k: pega_tramos(x, c['uno'], compas, c[k]) for k in ('base', 'bateria')}
    K['furia'] = c['furia'](round(c['frase'] * compas), compas)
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
    return dict(bpm=c['bpm'], bucle=r['bateria'], capas=[r['base'], r['bateria'], r['furia']], turno=True, nota=c['nota'], metal=c['metal'])


if __name__ == '__main__':
    nombre, ruta = sys.argv[1:3]
    r = acaba(nombre, ruta)
    f = AQUI.parent / 'canciones.json'
    d = json.loads(f.read_text())
    d[nombre] = r
    f.write_text(json.dumps(d, indent=1, sort_keys=True) + '\n')
    print(nombre, r)
