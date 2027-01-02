# COMPONE la música de cada mapa y el golpe recibido, y los guarda en sonidos/.
# POR QUÉ ASÍ: cada escenario necesita sonar distinto (instrumentos, escala y ritmo propios), y generando
# los archivos nosotros no dependemos de canciones ajenas ni de licencias.
# Uso: python3 componer.py   (necesita numpy y ffmpeg)
import numpy as np, subprocess, os
SR = 32000                                   # muestras por segundo (de sobra para esta música)
azar = np.random.default_rng(7)              # semilla fija: siempre sale la misma canción
hz = lambda m: 440 * 2 ** ((m - 69) / 12)    # número de nota → frecuencia
def t_(d): return np.arange(int(d * SR)) / SR

def koto(m, d):                              # cuerda pulsada (Karplus-Strong): un ruido que se va afinando
    n = int(SR / hz(m)); buf = azar.uniform(-1, 1, n); buf = np.convolve(buf, np.ones(3) / 3, 'same'); out = np.empty(int(d * SR))
    for i in range(len(out)):
        k = i % n; out[i] = buf[k]; buf[k] = 0.996 * 0.5 * (buf[k] + buf[(k + 1) % n])
    return out * np.minimum(1, (d - t_(d)[:len(out)]) * 20)
def flauta(m, d):                            # seno con vibrato y un poco de aire
    t = t_(d); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t * 3))
    fase = 2 * np.pi * np.cumsum(f) / SR
    aire = np.convolve(azar.normal(0, 1, len(t)), np.ones(6) / 6, 'same') * 0.05
    return (np.sin(fase) + 0.18 * np.sin(2 * fase) + aire) * np.minimum(1, t / 0.09) * np.minimum(1, (d - t) / 0.15)
def campana(m, d):                           # parciales que no son múltiplos exactos: suena a metal
    t = t_(d); f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * c) for r, a, c in [(1, 1, 2.2), (2.76, .35, 4), (5.4, .12, 7)]) * np.minimum(1, t / 0.004)
def colchon(m, d):                           # cuerdas suaves de fondo: tres voces casi iguales
    t = t_(d); f = hz(m)
    y = sum(np.sin(2 * np.pi * f * x * t) + 0.3 * np.sin(4 * np.pi * f * x * t) + 0.12 * np.sin(6 * np.pi * f * x * t) for x in (0.996, 1, 1.005))
    y = y + 0.35 * sum(np.sin(2 * np.pi * f * x * t * k) / k for x in (1, 1.004) for k in (4, 5, 6))
    return y / 3 * np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 0.9)
def metal(m, d):                             # "bronce" grave para el volcán: armónicos recortados
    t = t_(d); f = hz(m); y = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 8))
    return np.tanh(1.6 * y) * np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.2)
def bajo(m, d):
    t = t_(d); return sum(a * np.sin(2 * np.pi * hz(m) * k * t) for k, a in [(1, .8), (2, .5), (3, .35), (4, .2), (6, .1)]) * np.exp(-t * 2.5) * np.minimum(1, t / 0.01)
def taiko(d=0.7, f0=110, f1=48):             # tambor grande: tono que cae + golpe de parche
    t = t_(d); f = f1 + (f0 - f1) * np.exp(-t * 18); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)
    parche = np.convolve(azar.normal(0, 1, len(t)), np.ones(14) / 14, 'same') * np.exp(-t * 40)
    aro_ = np.convolve(azar.normal(0, 1, len(t)), np.ones(5) / 5, 'same') * np.exp(-t * 28) * 0.7
    cuerpo = np.sin(2 * np.pi * f1 * 5.2 * t) * np.exp(-t * 14) * 0.45
    return (y * 0.8 + parche + aro_ + cuerpo) * np.minimum(1, t / 0.002)
def madera(f=900):                           # golpecito de bambú
    t = t_(0.09); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * 60)
def sacudida():                              # maraca / brasa
    t = t_(0.08); r = azar.normal(0, 1, len(t)); return (r - np.convolve(r, np.ones(5) / 5, 'same')) * np.exp(-t * 45)

class Pista:                                 # un lazo: lo que se sale por el final vuelve a entrar al principio
    def __init__(s, dur): s.x = np.zeros(int(round(dur * SR)))
    def pon(s, cuando, son, vol):
        i = (int(cuando * SR) + np.arange(len(son))) % len(s.x); np.add.at(s.x, i, son * vol)
    def eco(s, segundos, fuerza):            # reverberación barata: copias que se van apagando (también circulares)
        y = s.x.copy()
        for k, r in enumerate([1, 1.47, 2.13, 3.05, 4.2]): y += fuerza * 0.72 ** k * np.roll(s.x, int(segundos * r * SR))
        s.x = y

def guardar(nombre, x, fuerza, tasa='40k'):
    f = np.fft.rfft(x); hzs = np.fft.rfftfreq(len(x), 1 / SR)
    f *= np.clip(hzs / 140, 0.25, 1) * (1 + 0.8 * np.exp(-((np.log2(np.maximum(hzs, 1) / 700)) ** 2)))  # menos retumbo, más cuerpo
    x = np.fft.irfft(f, len(x))
    x = np.tanh(x / np.sqrt(np.mean(x ** 2)) * fuerza * 1.4) / 1.4                      # iguala el volumen medio
    margen = int(0.12 * SR); x = np.concatenate([x[-margen:], x, x[:margen]])   # colchón para repetir sin "clic"
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', tasa, f'sonidos/{nombre}.mp3'],
                   input=x.astype(np.float32).tobytes(), check=True)

def componer(nombre, bpm, acordes, escala, melodia, voz, fondo_fn, ritmo, fuerte_ritmo, extra=None):
    p = 60 / bpm; compas = 4 * p; dur = compas * 32
    base, fu = Pista(dur), Pista(dur)
    for n_ in range(32):
        c = n_ % 16; parte_b = n_ >= 16                       # B: acordes girados y melodía a la inversa
        raiz = acordes[(c // 2 + (2 if parte_b else 0)) % len(acordes)]; ini = n_ * compas
        if c % 2 == 0:
            for n in (0, 7, 12 + (3 if (raiz + 3) % 12 in escala else 4)):        # acorde largo de fondo
                base.pon(ini, fondo_fn(45 + raiz + n, compas * 2 + 0.6), 0.075)
        for golpe, nota in [(0, 0), (2.5, 7)]: base.pon(ini + golpe * p, bajo(33 + raiz + nota, p * 1.6), 0.22)
        for nota_t, grado, largo in melodia[(3 - c % 4 if parte_b else c % 4)]:    # la melodía
            if n_ < 2 or (parte_b and c < 2): continue                                                     # dos compases de entrada
            m = 57 + 12 * (grado // len(escala)) + escala[grado % len(escala)] + (12 if c >= 12 else 0)
            base.pon(ini + nota_t * p, voz(m, largo * p + (0.5 if voz is not koto else 0.9)), 0.2)
        ritmo(base, ini, p, c); fuerte_ritmo(fu, ini, p, c, 45 + raiz)
        if extra: extra(base, ini, p, c, raiz)
    base.eco(0.11, 0.22); fu.eco(0.05, 0.14)
    guardar(nombre + '-base', base.x, 0.14); guardar(nombre + '-fuerte', fu.x, 0.1, '32k')
    print(nombre, round(dur, 1), 's')

# ---- SANTUARIO LUNAR: noche quieta y misteriosa. Campanas, koto y cuerdas; escala japonesa "in". ----
def r_luna(b, ini, p, c):
    if c % 4 == 0: b.pon(ini, taiko(1.4, 80, 40), 0.3)
    b.pon(ini + 3 * p, madera(1250), 0.04)
def f_luna(f, ini, p, c, raiz):
    for g in (0, 1.5, 2, 3, 3.5): f.pon(ini + g * p, taiko(), 0.5 if g in (0, 2) else 0.28)
    for i in range(8): f.pon(ini + i * p / 2, koto(raiz + 12 + (7 if i % 2 else 0), 0.35), 0.12)
def x_luna(b, ini, p, c, raiz):
    if c % 2 == 1: b.pon(ini + 2 * p, campana(81 + [0, 7, 12, 5][c // 2 % 4], 2.6), 0.07)
componer('santuario', 84, [0, -4, -7, -5], [0, 1, 5, 7, 8],
    [[(0, 5, 1.5), (1.5, 6, .5), (2, 8, 2)], [(0, 7, 1), (1, 6, 1), (2, 5, 2)], [(0, 3, 1.5), (2, 5, 1), (3, 6, 1)], [(0, 5, 3)]],
    koto, colchon, r_luna, f_luna, x_luna)

# ---- JARDÍN DE JADE: verde y vivo. Flauta de bambú, koto saltarín y maderas; escala pentatónica mayor. ----
def r_jade(b, ini, p, c):
    for g, f in [(0, 700), (0.75, 950), (1.5, 700), (2.5, 950), (3, 1200), (3.5, 950)]: b.pon(ini + g * p, madera(f), 0.08)
    for i in range(8): b.pon(ini + i * p / 2, sacudida(), 0.018 if i % 2 else 0.01)
def f_jade(f, ini, p, c, raiz):
    for g in (0, 1, 2, 2.75, 3.5): f.pon(ini + g * p, taiko(0.5, 150, 70), 0.45)
    for i in range(16): f.pon(ini + i * p / 4, madera(500 + 140 * (i % 3)), 0.08)
def x_jade(b, ini, p, c, raiz):
    for i, n in enumerate([0, 7, 12, 16, 12, 7, 4, 7]): b.pon(ini + i * p / 2, koto(57 + raiz + n, 0.7), 0.075)
componer('jardin', 108, [3, -2, 0, -4], [0, 3, 5, 7, 10],
    [[(0, 5, 1), (1, 6, .5), (1.5, 7, 1.5), (3, 8, 1)], [(0, 7, 2), (2.5, 6, .5), (3, 5, 1)], [(0, 8, .75), (.75, 9, .75), (1.5, 10, 2)], [(0, 7, 1), (1, 5, 3)]],
    flauta, colchon, r_jade, f_jade, x_jade)

# ---- MAR DE CENIZA: guerra en un volcán. Tambores, bronces graves y brasas; escala frigia (tensa). ----
def r_fuego(b, ini, p, c):
    for g, v in [(0, .55), (.75, .25), (1.5, .35), (2, .55), (3, .3), (3.5, .4)]: b.pon(ini + g * p, taiko(0.6, 130, 45), v * 0.8)
    for i in range(8): b.pon(ini + i * p / 2, sacudida(), 0.03)
def f_fuego(f, ini, p, c, raiz):
    for i in range(16): f.pon(ini + i * p / 4, taiko(0.25, 220, 110), 0.34 if i % 4 == 0 else 0.15)
    for g in (0, 1.5, 3): f.pon(ini + g * p, metal(raiz + 12, p * 0.6), 0.16)
def x_fuego(b, ini, p, c, raiz):
    for i in range(8): b.pon(ini + i * p / 2, bajo(33 + raiz + (1 if i == 6 else 0), 0.3), 0.14)
componer('ceniza', 126, [0, 1, 0, -2], [0, 1, 3, 5, 7, 8, 10],
    [[(0, 7, 1.5), (1.5, 8, .5), (2, 7, 2)], [(0, 5, 1), (1, 4, 1), (2, 3, 2)], [(0, 7, 1), (1, 10, 1), (2, 11, 2)], [(0, 8, 1), (1, 7, 3)]],
    metal, colchon, r_fuego, f_fuego, x_fuego)

# ---- GOLPE RECIBIDO: un "tum" con cuerpo (se oye en el celular) y sin nada agudo. ----
t = t_(0.18); f = 190 + 260 * np.exp(-t * 45)
cuerpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24) + 0.35 * np.sin(2 * np.pi * np.cumsum(f * 1.9) / SR) * np.exp(-t * 40)
grave = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 22) * 0.5
soplo = np.convolve(azar.normal(0, 1, len(t)), np.ones(22) / 22, 'same') * np.exp(-t * 60) * 1.6
golpe = (cuerpo + grave + soplo) * np.minimum(1, t / 0.005)
golpe = np.concatenate([golpe / np.abs(golpe).max() * 0.85, np.zeros(400)])
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', 'sonidos/golpe-recibido.mp3'],
               input=golpe.astype(np.float32).tobytes(), check=True)
