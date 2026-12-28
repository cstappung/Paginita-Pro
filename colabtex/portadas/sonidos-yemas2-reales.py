"""Los disparos, recargas y movimientos de Yemas 2, armados con grabaciones reales CC0 de Freesound.

    python3 colabtex/portadas/sonidos-yemas2-reales.py [carpeta] [nombre…]

`carpeta` guarda las grabaciones originales (se bajan solas si faltan; no van al repo). Con
nombres al final rehace solo esos. Escribe juegos/yemas2/sonidos/<nombre>-<toma>.mp3, imprime
la tabla de js/muestras.js y los autores están en juegos/yemas2/ORIGEN-SONIDOS.md. Pide numpy, scipy y ffmpeg.

Cada sonido es [cuán fuerte suena en el juego (dB), cuánto satura, tomas]: el volumen de la tabla
sale de medir lo grabado, así que cambiar una capa no desequilibra nada.
Una toma es una lista de capas: t(grabación, desde, hasta, volumen, …). Cada trozo se lleva
primero a pico 1, así que `g` dice cuánto pesa esa capa y no depende de cómo vino grabada.
"""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt

HZ = 44100
AQUI = os.path.dirname(os.path.abspath(__file__))
SALE = os.path.join(AQUI, '../../juegos/yemas2/sonidos')
DE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/yemas2-originales'
SOLO = set(sys.argv[2:])

# id de Freesound: (usuario, autor)
F = {
  # disparos
  855652: 7157894, 683186: 3692246, 683175: 3692246, 330634: 2017016, 163456: 2263027, 217805: 3368369, 427598: 3094998,
  855841: 7157894, 855842: 7157894, 855843: 7157894, 427596: 3094998, 212601: 1654571, 212607: 1654571, 427595: 3094998, 473846: 6142149,
  145209: 2598732, 514228: 7542558, 484036: 6142149, 483536: 6142149, 521377: 10847299, 186930: 545448, 127845: 1931452,
  # electricidad, agua, metal
  853286: 9129912, 512471: 7372230, 189630: 2816253, 403252: 7809148, 475094: 9608356, 195439: 3634316,
  188381: 3501487, 168861: 1993921, 403970: 7841975, 392624: 5440319, 397611: 7586736, 361922: 5902584, 369428: 5450487, 29671: 199517, 395422: 3336062, 369394: 5622625,
  # recargas
  719243: 7157894, 104407: 61794, 171208: 1769769, 379977: 5937039, 171209: 1769769, 171614: 968159, 855601: 71257, 855599: 71257,
  171632: 968159, 263513: 4675419, 589849: 3670066, 803266: 16571147, 104408: 61794, 370345: 2558531, 802673: 4835746, 508746: 1934171, 370344: 2558531,
  52202: 626508, 693125: 7157894, 210102: 3278936, 205126: 3310361, 501560: 8644110, 151271: 2578041, 278205: 4965320, 320353: 8335, 847479: 13695398,
  674568: 7157894, 725402: 7157894, 540066: 9250976, 725400: 7157894, 725403: 7157894, 388819: 932959, 614622: 12672694, 876008: 16682330,
  # el cuerpo y lo demás
  60013: 71257, 420668: 6544098, 569109: 10612333, 493505: 9961300, 504383: 9961300, 684452: 12716775, 328935: 5117035, 464489: 4814007, 646663: 13085623, 540272: 11242864, 530618: 9271584,
  529567: 1380975, 202015: 1992412, 457036: 9159316, 778028: 8927049, 506913: 4129624, 131599: 823769, 580872: 12681134, 878238: 19512113, 22440: 120830,
}

_c = {}
def lee(i):
    if i in _c: return _c[i]
    os.makedirs(DE, exist_ok=True); f = os.path.join(DE, f'{i}_{F[i]}.mp3')
    if not os.path.exists(f): subprocess.run(['curl', '-sf', '-m', '60', '-o', f, f'https://cdn.freesound.org/previews/{i // 1000}/{i}_{F[i]}-hq.mp3'], check=True)
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(HZ), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    _c[i] = np.frombuffer(b, np.float32).astype(np.float64); return _c[i]
def filtro(x, tipo, f, n=2): return sosfilt(butter(n, f, tipo, fs=HZ, output='sos'), x)

def t(i, a, z, g=1., v=1., hp=0, lp=0, en=0., fin=None, ent=0., pega=False):
    """Un trozo de la grabación `i`. v: velocidad (y tono). en: cuándo entra. pega: empieza justo en el golpe."""
    x = lee(i)[int(a * HZ):int(z * HZ)].copy()
    if hp: x = filtro(x, 'highpass', hp)
    if lp: x = filtro(x, 'lowpass', lp)
    x /= np.abs(x).max() + 1e-9
    if pega: x = x[max(0, int(np.argmax(np.abs(x) > .2)) - 60):]
    if v != 1: x = np.interp(np.arange(0, len(x) - 1, v), np.arange(len(x)), x)
    n = min(len(x), int((fin if fin is not None else min(.12, len(x) / HZ * .35)) * HZ))
    if n: x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    k = max(24, int(ent * HZ)); x[:k] *= np.linspace(0, 1, k)
    return int(en * HZ), x * g
def cae(capa, d):
    """La capa se apaga sola en `d` segundos: saca un golpe seco de una grabación larga."""
    en, x = capa; x = x[:int(d * 1.7 * HZ)]; return en, x * np.exp(-np.arange(len(x)) / HZ / d * 3) * np.minimum(1, np.arange(len(x), 0, -1) / HZ / .04)
def mezcla(capas, duro=0, pico=.92, cola=.06):
    n = max(e + len(x) for e, x in capas); y = np.zeros(n)
    for e, x in capas: y[e:e + len(x)] += x
    y = filtro(y, 'highpass', 28)
    if duro: y = np.tanh(y * duro / (np.abs(y).max() + 1e-9))
    k = min(n, int(cola * HZ)); y[-k:] *= np.linspace(1, 0, k)
    return y * pico / (np.abs(y).max() + 1e-9)

# ---------- disparos ----------
# El golpe grave que se siente en el pecho sale de una ametralladora pesada, solo por debajo de `lp`.
def bajo(g, d=.16, v=1., lp=170): return cae(t(212607, 0, .5, g, v, lp=lp, pega=True), d)
# El cerrojo que va y vuelve, apenas después del tiro.
def meca(g, i=0, v=1.): a = [(263513, 1.55, 1.75), (263513, 2.86, 3.05), (802673, 1.23, 1.4)][i % 3]; return t(*a, g, v, hp=900, en=.035)
R = {}
pistola = [(.1, 1.0), (1.62, 2.5), (3.19, 4.1)]
R['d-cascarita'] = [-16, 2.2, [[t(855652, a, z, 1, 1.04, fin=.5, pega=True), bajo(.35, .1, 1.2), t(589849, .255, .4, .12, hp=1200, en=.05)] for a, z in pistola]]
R['d-codorniz'] = [-13.5, 2.6, [
  [t(683186, 0, .9, 1, .94, fin=.4, pega=True), t(683175, 0, 1.5, .5, .94, en=.01, fin=.9, pega=True), bajo(.8, .22)],
  [t(683186, 0, .9, 1, .91, fin=.4, pega=True), t(330634, 0, .8, .5, .9, fin=.4, pega=True), t(683175, .05, 1.5, .4, .9, en=.05, fin=.9), bajo(.8, .22, .95)],
  [t(683175, 0, 1.6, 1, .97, fin=.9, pega=True), t(330634, 0, .5, .4, .95, fin=.3, pega=True), bajo(.8, .22, 1.04)]]]
R['d-batidora'] = [-17.5, 2.2, [[t(163456, 0, .42, 1, .96 + d, fin=.25, pega=True), t(217805, 0, .5, .45, .9 + d, hp=300, fin=.35, pega=True), bajo(.6, .09, 1.05 + d), meca(.18, k, 1.1)] for k, d in enumerate([0, .02, -.02, .035])]]
R['d-merengue'] = [-18, 2., [[t(217805, 0, .42, 1, 1.1 + d, hp=140, fin=.28, pega=True), t(163456, 0, .3, .5, 1.22 + d, fin=.2, pega=True), bajo(.4, .07, 1.3 + d), meca(.2, k + 1, 1.35)] for k, d in enumerate([0, .025, -.02, .045])]]
R['d-omelet'] = [-15.5, 2.4, [[t(i, 0, .75, 1, .98 + d, fin=.5, pega=True), bajo(.75, .12, .95), meca(.16, k)] for k, (i, d) in enumerate([(855841, 0), (855842, .01), (855843, .02), (855841, .035)])]]
R['d-benedictina'] = [-16, 2.3, [[t(427598, 0, .6, 1, 1.12 + d, fin=.35, pega=True), t(427596, 0, .9, .55, 1.08 + d, hp=250, fin=.6, pega=True), bajo(.45, .09, 1.2), meca(.18, k + 1, 1.2)] for k, d in enumerate([0, .025, -.02])]]
R['d-docena'] = [-15, 2.6, [[t(212601 if k % 2 else 212607, 0, .75, 1, .96 + d, fin=.45, pega=True), t(855843, 0, .7, .6, .86 + d, hp=250, fin=.4, pega=True), bajo(.7, .15, .85), meca(.2, k, .85)] for k, d in enumerate([0, .0, -.03, .03])]]
R['d-revuelta'] = [-12.5, 2.8, [
  [t(427595, 0, 1.3, 1, .92, fin=.8, pega=True), t(473846, 0, 1.4, .7, .92, fin=.8, pega=True), bajo(1, .26, .8)],
  [t(427595, 0, 1.3, .8, .88, fin=.8, pega=True), t(145209, 1.2, 1.6, .5, .95, fin=.2, pega=True), t(473846, 0, 1.4, .7, .96, fin=.8, pega=True), bajo(1, .26, .84)],
  [t(473846, 0, 1.4, 1, .9, fin=.8, pega=True), t(145209, 2.27, 2.7, .4, .9, fin=.2, pega=True), bajo(1, .26, .77)]]]
R['d-poche'] = [-12, 2.8, [
  [t(514228, 0, 2.2, 1, .95, fin=1.4, pega=True), t(484036, 0, 1.4, .6, .95, fin=1, pega=True), bajo(1, .3, .75)],
  [t(483536, 0, 1.9, .9, .9, fin=1.4, pega=True), t(514228, 0, 2.2, .8, .9, fin=1.4, pega=True), bajo(1, .3, .72)]]]
R['d-volcan'] = [-13, 2.4, [[t(521377, 0, 1.3, .75, .85, fin=.6, pega=True), t(186930, 0, 1.8, .9, .9, fin=1.2, pega=True), cae(t(127845, 0, 1.2, .8, .9, lp=300, pega=True), .5)]]]
R['d-fotonica'] = [-17, 1.8, [[t(512471, 0, .22, .8, .62 + d, lp=9000, fin=.12, pega=True), t(853286, .72, 1.1, .5, .8 + d, lp=7000, fin=.2, pega=True), t(330634, 0, .4, .7, 1.25, fin=.25, pega=True), bajo(.6, .13, 1.1)] for d in (0, .05, -.04)]]
def diapason(hz, g, d=1.6, en=0): return cae(t(361922, .1, 3., g, hz / 440, en=en, ent=.003), d)
RE = [146.8, 220, 293.7, 370, 440, 659.3]
R['d-alborada'] = [-14, 1.7, [[*[diapason(f, .42 * .9 ** i, 1.9) for i, f in enumerate(RE)], t(369428, 0, 2.2, .5, 1.1, fin=1.4, pega=True), cae(t(186930, 0, 1.2, .9, .8, lp=900, pega=True), .5), bajo(1, .4, .7), t(569109, .3, 1.3, .22, 1.3, hp=300, fin=.7, ent=.05)]]]
R['d-burbujera'] = [-18, 1.6, [[t(569109, .5 + q, 1., .5, 1.5, hp=200, fin=.3, ent=.03), t(403970, .22, .8, .7, 1.2 + q, fin=.3, pega=True), t(188381, .6, .95, 1, .7 + q, en=.13), t(168861, 1.36 + q, 1.7, .35, 1.4, en=.24), t(168861, 4.1, 4.4, .3, 1.7 + q, en=.36)] for q in (0, .08, .16)]]
R['d-centella'] = [-13, 2.4, [[t(475094, 0, 1.8, .8, 1.15 + q, fin=1.1, pega=True), t(195439, .55, 1.8, .5, 1.3, fin=.8, pega=True), t(403252, .79, 1.25, .5, 1 + q, fin=.2, pega=True), t(512471, 0, .22, .7, .8 + q, pega=True), t(330634, 0, .5, .6, .9, fin=.3, pega=True), bajo(1, .24, .8)] for q in (0, .07)]]
# lo que suma un arma prensada: una chispa y un diapasón cortos
R['d-prensada'] = [-27, 0, [[t(853286, .24 + q, .6 + q, .6, 1.2, hp=700, fin=.25, pega=True), diapason(1175, .5, .35), diapason(1760, .3, .25)] for q in (0, .5)]]

# ---------- lo que hacen las manos ----------
# `-pistola`, `-fusil`… es para esa clase de arma; sin apellido, para todas.
R['m-sacar'] = [-28, 0, [[t(388819, .2, .75, .7, 1.1), t(725400, 5.0, 5.4, 1, 1, en=.12)], [t(493505, .08, .5, .5, 1.1), t(725400, 6.27, 6.62, 1, 1.05, en=.1)]]]
R['m-guardar'] = [-30, 0, [[t(388819, .2, .75, 1, .92), t(493505, .1, .5, .3, .9)], [t(725400, 4.38, 4.7, .6, .9), t(388819, .2, .7, .8, 1.05, en=.06)]]]
R['m-roce'] = [-33, 0, [[t(725400, 5.0, 5.2)], [t(725403, .64, .84, hp=200)], [t(725403, 2.32, 2.52, hp=200)]]]
R['m-seco'] = [-25, 0, [[t(674568, 0, .28)], [t(725402, 0, .4)], [t(540066, 1.03, 1.22)]]]
R['m-peine-fuera'] = [-26, 0, [[t(719243, 0, .46)], [t(104407, .2, .66, hp=150), t(719243, .28, .46, .35, en=.05)], [t(171208, .5, .82, hp=150), t(719243, 0, .16, .4)]]]
R['m-peine-fuera-fusil'] = [-25, 0, [[t(104407, .18, .66, .8, .84, hp=90), t(719243, 0, .46, .5, .88)], [t(171208, .5, .82, .9, .85, hp=90), t(104407, .3, .66, .6, .9, en=.05)]]]
R['m-peine-dentro'] = [-24, 0, [[t(379977, 0, .36), t(171209, 1.21, 1.5, .5, hp=90, en=.09)], [t(171614, .08, .5), t(379977, .1, .3, .5, 1.06, en=.06)], [t(379977, 0, .34, .7, .94), t(171614, .18, .5, .8, .95, en=.1)]]]
R['m-peine-dentro-fusil'] = [-23, 0, [[t(171614, .08, .5, 1, .86), t(171209, 1.21, 1.5, .7, .8, hp=70, en=.12)], [t(379977, 0, .36, .8, .84), t(855601, .83, 1.12, .5, hp=200, en=.1), t(171209, 1.21, 1.5, .8, .76, hp=70, en=.11)]]]
R['m-corredera-atras'] = [-25, 0, [[t(589849, .1, .262)], [t(803266, .11, .275)]]]
R['m-corredera'] = [-24, 0, [[t(589849, .25, .6, pega=True)], [t(803266, .265, .5, pega=True), t(104408, 0, .25, .6)], [t(589849, 1.86, 2.2, 1, .97, pega=True)]]]
R['m-cerrojo-atras'] = [-24, 0, [[t(171632, .16, .37)], [t(855599, .05, .44, .9, 1.1)]]]
R['m-cerrojo'] = [-23, 0, [[t(171632, .36, .8, pega=True), t(263513, 1.55, 1.85, .4, pega=True)], [t(855599, .44, .85, pega=True), t(263513, 2.86, 3.15, .5, pega=True)]]]
R['m-cerrojo-atras-precision'] = [-24.5, 0, [[t(370345, .37, .8)], [t(370345, 4.86, 5.3)]]]
R['m-cerrojo-precision'] = [-23, 0, [[t(370345, .8, 1.15)], [t(370345, 5.77, 6.05)]]]
R['m-cerrojo-sube'] = [-24, 0, [[t(370345, .09, .37)], [t(370345, 4.29, 4.6)]]]
R['m-cerrojo-baja'] = [-24, 0, [[t(370345, 1.15, 1.6)], [t(370345, 6.05, 6.4)]]]
R['m-cartucho'] = [-23.5, 0, [[t(508746, a, z, hp=80)] for a, z in ((1.52, 1.95), (2.53, 2.93), (2.98, 3.3), (4.46, 4.88))]]
R['m-bomba-atras'] = [-22.5, 0, [[t(370344, a, z, 1, .96)] for a, z in ((1.5, 1.86), (2.47, 2.74), (3.31, 3.6))]]
R['m-bomba'] = [-21, 0, [[t(370344, a, z, 1, .96, pega=True), t(171209, 1.21, 1.5, .4, .9, hp=70)] for a, z in ((1.86, 2.25), (2.735, 3.1), (3.595, 4.))]]
R['m-abre'] = [-24, 0, [[t(52202, .36, .75), t(151271, 0, .3, .5, 1.2, hp=100)]]]
R['m-cierra'] = [-22, 0, [[t(52202, 5.38, 5.85, pega=True), t(171209, 1.21, 1.6, .7, .8, hp=60)]]]
R['m-vainas'] = [-25, 0, [[t(693125, .7, 1.75)], [t(210102, 9.94, 11., .9), t(205126, .45, 1.4, .5, 1.1, en=.09)]]]
R['m-tambor'] = [-25.5, 0, [[t(501560, 5.5, 5.95), t(151271, 0, .2, .3, 1.4, hp=300)]]]
R['m-palanca'] = [-24, 0, [[t(151271, 0, .45, 1, 1.25, hp=120), t(278205, .1, .4, .4)]]]
R['m-tapa-abre'] = [-24.5, 0, [[t(320353, .44, .9, 1, 1.15), t(725400, 4.98, 5.16, .5)]]]
R['m-tapa'] = [-23, 0, [[t(320353, 2.15, 2.65, 1, 1.05, pega=True), t(263513, 4.26, 4.5, .5, pega=True)]]]
R['m-caja'] = [-23, 0, [[t(320353, 3.35, 3.95, 1, .95, pega=True), t(847479, 5.62, 6.2, .5, en=.03)]]]
R['m-cinta'] = [-26, 0, [[t(847479, 5.6, 6.1, .8), t(205126, 3.18, 3.7, .5, 1.2)], [t(847479, 9.32, 9.75, .8), t(205126, 5.44, 5.9, .5, 1.15)]]]
R['m-capsula-fuera'] = [-24, 0, [[t(719243, 0, .4, .9), t(853286, .7, 1.2, .5, .7, lp=6000, en=.04, fin=.3)]]]
R['m-capsula-dentro'] = [-23.5, 0, [[t(379977, 0, .36), t(853286, .24, .75, .5, 1.05, lp=7000, en=.08, fin=.25)]]]
R['m-carga-luz'] = [-24, 0, [[t(379977, 0, .12, .5), *[diapason(f, .5 * .8 ** i, .45, .02 + i * .06) for i, f in enumerate((660, 990, 1320))]]]]
R['m-corazon-fuera'] = [-24, 0, [[t(151271, 0, .4, .7, hp=120), diapason(294, .7, .9, .03), diapason(147, .5, .9, .06)]]]
R['m-corazon-dentro'] = [-22, 0, [[t(320353, 2.15, 2.6, .9, .9, pega=True), *[diapason(f, .45 * .88 ** i, 1.1, .04 + i * .05) for i, f in enumerate(RE[:5])]]]]
R['m-corcho'] = [-23, 0, [[t(392624, .1, .5)]]]
R['m-glu'] = [-23, 0, [[t(403970, .2, .95)], [t(403970, .3, 1.05, 1, .86)]]]
R['m-sopla'] = [-23, 0, [[t(569109, .4, 1.1, 1, 1.25, hp=150, ent=.12, fin=.25)]]]
R['m-chispazo'] = [-23.5, 0, [[t(512471, 0, .22, .9, .9), t(189630, 0, .17, .6, .9, hp=300, en=.13), t(403252, .79, 1.05, .5, 1.1, en=.16)]]]
R['m-cuerda'] = [-27, 0, [[t(614622, .82, 1.24, lp=9000)], [t(614622, 1.31, 1.72, lp=9000)]]]
R['m-seguro'] = [-24, 0, [[t(876008, 1.05, 1.4)], [t(876008, .08, .4)]]]
R['m-lanza'] = [-24, 0, [[t(60013, 0, .43, .8, 1.1), t(493505, .08, .5, .5)], [t(420668, 0, .18, .8, .8), t(493505, .1, .6, .5, .95)]]]
R['m-trago'] = [-23, 0, [[t(397611, .18, .45, 1, .95)], [t(403970, .22, .5, 1, .8)]]]

# ---------- el cuerpo ----------
R['salta'] = [-30, 0, [[t(493505, .06, .5, .7, 1.1), t(504383, .12, .3, .5, 1.3)], [t(493505, .1, .55, .7, .95), t(530618, .6, .85, .4, 1.1, hp=200)]]]
R['cae'] = [-23, 0, [[t(464489, .28, .75, pega=True), t(530618, .6, .9, .3, hp=300, en=.03)], [t(646663, .2, .5, 1, .95, pega=True), t(493505, .15, .55, .2, en=.03)], [t(540272, 0, .3, .8, .85), t(464489, .28, .7, .7, 1.1, pega=True)]]]
R['desliza'] = [-23, 0, [
  [t(504383, .1, 1.0, 1, 1, fin=.45, ent=.03), t(328935, 8.35, 9.2, .5, .95, hp=120, fin=.4, ent=.05), t(464489, .28, .6, .5, .9, pega=True), t(493505, .06, .6, .3)],
  [t(684452, 1.68, 2.6, 1, 1, hp=90, fin=.45, ent=.03), t(504383, .2, 1.0, .7, .92, fin=.45, ent=.05), t(646663, .2, .5, .5, .85, pega=True), t(530618, .55, .9, .2, hp=300, en=.05)]]]
R['zas'] = [-20, 0, [[t(60013, 0, .43, 1, 1.2), t(493505, .1, .5, .25)], [t(420668, 0, .18, 1, .7), t(60013, 0, .4, .5, 1.05)]]]
R['sartenpared'] = [-22, 0, [[t(529567, .15, .7, pega=True)], [t(202015, .15, .46, pega=True)]]]

# ---------- avisos y mundo ----------
R['acierto'] = [-28, 0, [[t(457036, 0, .13, 1, 1.15), t(778028, 0, .12, .5, 1.1)], [t(457036, 0, .13, 1, 1.22), t(778028, 0, .12, .5, 1.2)], [t(457036, 0, .13, 1, 1.08), t(778028, 0, .12, .5)]]]
R['acierto-cabeza'] = [-23.5, 0, [[t(457036, 0, .13, .8, 1.05), t(506913, .21, .44, .9, 1.25, pega=True)], [t(457036, 0, .13, .8, 1.1), t(506913, .21, .44, .9, 1.32, pega=True)]]]
R['nopuedo'] = [-26, 0, [[t(674568, 0, .22, 1, .7), t(171614, .3, .5, .6, .7, lp=1500, en=.09)]]]
R['palanca'] = [-21, 0, [[t(131599, .3, 1.3, fin=.6)]]]
R['tomar'] = [-26, 0, [[t(580872, .17, .54)]]]
R['dial'] = [-26, 0, [[t(878238, 0, .2)], [t(674568, 0, .2, 1, 1.3, hp=300)]]]
R['latido'] = [-20, 0, [[t(22440, 0, .66)]]]
R['rayo'] = [-16, 1.6, [[t(403252, .79, 1.3, .7), t(512471, 0, .22, .9, .85), t(475094, .15, .9, .6, 1.3, fin=.5)], [t(403252, 1.68, 2.2, .7), t(512471, 0, .22, .9, .95), t(475094, .15, .9, .5, 1.4, fin=.5)]]]
R['trueno'] = [-15, 0, [[t(475094, .1, 3.4, 1, .8, fin=1.5), t(186930, 0, 1.8, .7, .5, lp=300, fin=1.2, en=.2)], [t(475094, .1, 2.6, 1, .62, lp=3500, fin=1.5), t(195439, .55, 3., .3, .8, lp=900, fin=1.5)]]]
R['pompa'] = [-22, 0, [[t(188381, .6, .95), t(168861, 1.36, 1.7, .4, 1.5, en=.06)], [t(188381, 2.95, 3.3), t(168861, 2.52, 2.9, .4, 1.5, en=.06)]]]
R['pisoton'] = [-14, 2, [[cae(t(127845, 0, 1.2, 1, .8, lp=260, pega=True), .6), bajo(1, .4, .6), t(464489, .28, .75, .35, .6, lp=900, pega=True)]]]

# ---------- campanas y avisos de ronda: las mismas melodías de siempre, con una campana de verdad ----------
NOTA = lambda n: 440 * 2 ** ((n - 69) / 12)
CAMPANA = 0.
def campana(n, g=1., en=0., d=3.):
    global CAMPANA
    if not CAMPANA:  # la nota de la grabación: el parcial más fuerte
        x = lee(29671)[int(1.6 * HZ):int(3.6 * HZ)]; S = np.abs(np.fft.rfft(x * np.hanning(len(x)))); f = np.fft.rfftfreq(len(x), 1 / HZ); S[f < 60] = 0; CAMPANA = f[S.argmax()]
    return cae(t(29671, 1.47, 8., g, NOTA(n) / CAMPANA, en=en, pega=True), d)
def fondo(n, g, dur, en=0.): v = NOTA(n) / 110; return t(395422, 0, min(4., dur * v), g, v, lp=900, en=en, ent=.5, fin=1.2)
def timbal(g, en=0., v=1.): return t(369394, 0, 3., g, v, en=en, fin=1.5, pega=True)
for k, n in enumerate((62, 66, 69, 74)): R[f'camp{k}'] = [-19, 0, [[campana(n, 1, 0, 3.2)]]]
R['ronda'] = [-19, 0, [[timbal(1), timbal(.5, 1.24, .8), *[campana(n - 12, .5, i * .62, 3.4) for i, n in enumerate((57, 60, 64, 63))], fondo(45, .35, 4), fondo(40, .3, 4, .6)]]]
R['finronda'] = [-21, 0, [[*[campana(n - 12, .6, i * .44, 2.6) for i, n in enumerate((69, 67, 64, 60, 57))], fondo(45, .3, 3.5, .4)]]]
R['fin'] = [-18, 0, [[timbal(.8), *[campana(n - 12, .55, i * .7, 3.4) for i, n in enumerate((64, 63, 60, 57, 52, 45))], fondo(40, .4, 4, .5), timbal(.7, 3.5, .75)]]]
R['caja'] = [-20, 0, [[*[c for i, n in enumerate((60, 64, 67, 72, 69, 74, 71, 76, 72, 79, 77, 81, 84)) for c in (diapason(NOTA(n + 12), .5, .8, i * (.13 + i * .011)), diapason(NOTA(n + 12) * 3, .14, .2, i * (.13 + i * .011)), t(876008, 1.06, 1.09, .1, 1.5, hp=1500, en=i * (.13 + i * .011)))]]]]
R['reanima'] = [-20, 0, [[t(493505, .1, .6, .4), *[diapason(NOTA(n), .6, .9, .05 + i * .1) for i, n in enumerate((60, 67, 72))]]]]
R['aparece'] = [-21, 0, [[t(569109, .4, 1.1, .3, 1.1, hp=150, ent=.15, fin=.25), diapason(NOTA(84), .5, .9, .3), diapason(NOTA(91), .3, .7, .38)]]]
R['alma'] = [-24, 0, [[t(569109, .3, 1.3, .6, .9, hp=200, lp=3000, ent=.25, fin=.5), diapason(NOTA(76), .4, .8, .1), diapason(NOTA(83), .25, .7, .2)]]]
R['caido'] = [-19, 0, [[t(540272, 0, .3, .9, .75), t(646663, .2, .5, .8, .8, pega=True, en=.16), t(493505, .06, .6, .5, .85, en=.05), bajo(.5, .3, .7)]]]
R['beber'] = [-23, 0, [[t(392624, .1, .5, .5), *[t(397611, .18, .45, .9, .9 + i * .05, en=.4 + i * .27) for i in range(4)]]]]
R['mejora'] = [-21, 0, [[*[diapason(NOTA(n), .6, .9, i * .07) for i, n in enumerate((72, 76, 79, 84))], t(506913, .21, .44, .25, 1.6, en=.2)]]]

def fuerza(x):
    """Lo fuerte que se oye: la energía del mejor octavo de segundo, sin los graves que un parlante chico no da."""
    e = np.convolve(np.pad(filtro(x, 'highpass', 150, 1) ** 2, (0, HZ // 8)), np.ones(HZ // 8) / (HZ // 8), 'valid'); return 10 * np.log10(e.max() + 1e-12)

if __name__ == '__main__':
    os.makedirs(SALE, exist_ok=True); tabla, total = [], 0
    for n, (nivel, duro, tomas) in R.items():
        if SOLO and n not in SOLO: continue
        ondas = [mezcla(c, duro) for c in tomas]; F_ = [fuerza(x) for x in ondas]; piso = min(F_)
        # las armas salen por un canal a .8 y el resto por uno a .9 (audio.js)
        vol = round(10 ** ((nivel - piso) / 20) / (.8 if n[:2] in ('d-', 'm-') else .9), 2)
        for i, (x, f) in enumerate(zip(ondas, F_)):
            x = x * 10 ** ((piso - f) / 20)
            s = os.path.join(SALE, f'{n}-{i + 1}.mp3')
            subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k' if n[1] != '-' else '96k', s], input=x.astype(np.float32).tobytes(), check=True); total += os.path.getsize(s)
        tabla.append(f"'{n}': [{len(tomas)}, {vol:g}]" if '-' in n else f'{n}: [{len(tomas)}, {vol:g}]')
    print('  ' + ', '.join(tabla) + ','); print(round(total / 1024), 'KB', file=sys.stderr)
