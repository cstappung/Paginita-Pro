"""Basta — los sonidos. `python3 efectos.py <carpeta sounds del paquete>`

Deja `../efectos.mp3` y `colabtex/src/juegos/basta-sonidos.js`.

La materia prima es «SFX Kit by Wyzowl» (CC0, sin crédito obligatorio), que
viene en el paquete de npm `@fastmotion/sfx@0.7.0`, carpeta `sounds/`. Son
sonidos MODELADOS por programa (papel, lápiz, madera, campanitas), no
grabaciones. Las grabaciones de verdad son las cartas y los nudillos de
Kenney (CC0) que ya usaba Flip 7 (`juegos/audio/flip7-*.wav`): van debajo de
las notas, los puntos y los timbres, y les dan el cuerpo.

Aquí se cortan en trazos sueltos, se superponen y pasan todos por la misma
pieza chica, para que suenen sobre una sola mesa. Lo afinado está en do mayor
pentatónico: cualquier par de sonidos que se cruce suena bien.

Un nombre con varias tomas no repite dos veces seguidas la misma. Cuánto se
oye cada uno NO se decide aquí (todos salen parejos) sino en `BA_MEZCLA`, en
`basta-sonido.js`.
"""
import os, subprocess, sys
import numpy as np

SR = 44100
rng = np.random.default_rng(29)
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(f"{AQUI}/../../../..")
KIT = sys.argv[1] if len(sys.argv) > 1 else "sounds"
leidos = {}


# ---------- herramientas ----------
def abre(ruta):
    if ruta not in leidos:
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
        x = np.frombuffer(r.stdout, np.float32).astype(float)
        leidos[ruta] = x / np.abs(x).max()
    return leidos[ruta]


def orillas(x, a=0.001, b=0.012):
    x = x.copy()
    na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb) ** 1.5
    return x


def filtra(x, bajo=0, alto=SR, orden=2):
    m = len(x) + 2048
    X = np.fft.rfft(x, m)
    f = np.maximum(np.fft.rfftfreq(m, 1 / SR), 1e-3)
    if bajo:
        X = X / np.sqrt(1 + (bajo / f) ** (2 * orden))
    if alto < SR:
        X = X / np.sqrt(1 + (f / alto) ** (2 * orden))
    return np.fft.irfft(X, m)[:len(x)]


def afina(x, vel):
    """Más agudo y corto (vel > 1) o más grave y largo."""
    if vel == 1:
        return x
    return np.interp(np.arange(0, len(x) - 1, vel), np.arange(len(x)), x)


def kit(n, a=0.0, b=None, vel=1.0, bajo=0, alto=SR, sale=0.012):
    x = abre(f"{KIT}/{n}.flac")
    x = x[int(a * SR):int(b * SR) if b else None]
    return orillas(filtra(afina(x, vel), bajo, alto), 0.001, sale)


def mesa(n, vel=1.0, bajo=0, alto=SR, b=None):
    x = abre(f"{RAIZ}/juegos/audio/flip7-{n}.wav")
    x = x[:int(b * SR) if b else None]
    return orillas(filtra(afina(x, vel), bajo, alto), 0.0005, 0.02)


def trazos(n, corte=0.12, hueco=0.03, minimo=0.03):
    """Los trazos de una escritura, por separado: donde la punta deja el papel se corta."""
    x = abre(f"{KIT}/writing-and-drawing/{n}.flac")
    h = int(0.005 * SR)
    e = np.sqrt(np.convolve(x ** 2, np.ones(h) / h, "same"))
    hay = np.flatnonzero(e > e.max() * corte)
    cortes = np.flatnonzero(np.diff(hay) > hueco * SR)
    ini = np.r_[hay[0], hay[cortes + 1]]
    fin = np.r_[hay[cortes], hay[-1]]
    return [orillas(x[max(0, a - 80):b + 200], 0.002, 0.012) for a, b in zip(ini, fin) if b - a > minimo * SR]


def suma(*partes):
    """partes: (segundo, volumen, sonido)."""
    n = max(int(t * SR) + len(x) for t, _, x in partes)
    out = np.zeros(n)
    for t, v, x in partes:
        a = int(t * SR)
        out[a:a + len(x)] += v * x
    return out


def _pieza():
    """Una pieza chica con la mesa cerca: pocos rebotes y una cola corta y opaca."""
    n = int(0.22 * SR)
    ir = filtra(rng.standard_normal(n) * np.exp(-np.arange(n) / (0.045 * SR)), 180, 3800, 1) * 0.06
    for ms, v in ((3.1, 0.35), (7.3, 0.25), (11.9, -0.2), (17.7, 0.14)):
        ir[int(ms * SR / 1000)] += v
    return ir


PIEZA = _pieza()


def en_pieza(x, moja=0.35):
    n = len(x) + len(PIEZA)
    m = 1 << int(np.ceil(np.log2(n)))
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(PIEZA, m), m)[:n] * moja
    y[:len(x)] += x
    vivo = np.flatnonzero(np.abs(y) > np.abs(y).max() * 0.004)
    return orillas(y[:vivo[-1] + 1], 0.0004, 0.03)


def parejo(x, veces=1):
    """Todos a la misma fuerza: la de su tramo más fuerte (60 ms), sin pasar de pico."""
    h = int(0.06 * SR)
    y = filtra(x, 120, SR)
    r = np.sqrt(np.convolve(y ** 2, np.ones(h) / h, "same").max())
    x = x * 0.16 * veces / r
    p = np.abs(x).max()
    return np.where(np.abs(x) > 0.6, np.sign(x) * (0.6 + 0.3 * np.tanh((np.abs(x) - 0.6) / 0.3)), x) if p > 0.6 else x


# ---------- la materia ----------
LAPIZ = trazos("writing-pencil-write") + trazos("writing-pen-write")
LAPIZ.sort(key=len)
ESC, UTIL, PAPEL, GOLPE = "writing-and-drawing/", "everyday-props/", "foley/", "impacts/"


def golpe_papel(v=1.0, k=0):
    """Algo plano que cae sobre un cuaderno: la carta grabada, y debajo el papel."""
    return suma((0, 1, mesa(f"carta-{k % 3 + 1}", v, 120, 9000, 0.16)), (0.004, 0.35, kit(PAPEL + "foley-paper-touch", vel=v, alto=7000)))


# ---------- el catálogo ----------
def toque(k):
    """Un botón: la yema sobre el papel."""
    return suma((0, 1, kit(PAPEL + "foley-card-touch", vel=(0.8, 0.88)[k], alto=5200)), (0.001, 0.25, mesa("toc-1", 1.7, 200, 4000, 0.06)))


def nota(k):
    """Una nota adhesiva que se pega: baja el papel, y el dedo la alisa."""
    v = (1, 1.09, 0.93, 1.16)[k]
    return suma((0, 1, golpe_papel(v, k)), (0.045, 0.32, kit(PAPEL + "foley-paper-slide", 0.12, 0.3, v * 1.35, 500, 8000, 0.06)))


def despega(k):
    v = (1.35, 1.5)[k]
    return suma((0, 0.8, kit(UTIL + "props-tape", 0.24, 0.6, v, 300, 9000, 0.05)), (0.3, 0.5, kit(PAPEL + "foley-paper-touch", vel=0.9, alto=5000)))


def hoja(k):
    """La página que se da vuelta: 0,62 s, como en la pantalla."""
    v = (1, 0.94, 1.07)[k]
    return suma((0, 0.5, kit(PAPEL + "foley-paper-slide", vel=v * 1.1, bajo=250, alto=7500)), (0.02, 1, kit(UTIL + "props-page-turn", vel=v, alto=10000)),
                (0.46 / v, 0.35, mesa(f"carta-{k + 1}", 0.8, 80, 3500, 0.2)))


def ideas(k):
    """Hojear: otras sugerencias."""
    a = (0, 0.24)[k]
    return suma((0, 0.8, kit("money/money-notes", a, a + 0.34, 1.12, 250, 7500, 0.04)), (0.26, 0.5, kit(PAPEL + "foley-paper-touch", alto=6000)))


def baraja():
    return suma((0, 0.9, kit("money/money-notes", vel=1.25, bajo=200, alto=8000, sale=0.05)), (0.62, 0.9, golpe_papel(0.95, 1)))


def rueda(k):
    """La lengüeta de cartón que va saltando de clavo en clavo."""
    v = (1, 1.05, 0.95, 1.09)[k]
    return suma((0, 1, kit(PAPEL + "foley-card-touch", vel=0.72 * v, alto=6500)), (0.001, 0.7, kit(PAPEL + "foley-wood-touch", 0.008, 0.07, 1.75 * v, 300, 5000, 0.03)))


def sello():
    """La letra queda: timbre de goma contra la hoja, y el lápiz la encierra en un círculo."""
    return suma((0, 1, kit(GOLPE + "impact-medium-firm", alto=6000)), (0, 0.8, mesa("toc-2", 0.62, 40, 2500)), (0.006, 0.4, kit(PAPEL + "foley-paper-touch", vel=0.85, alto=7000)),
                (0.2, 0.42, kit(ESC + "writing-pencil-draw", 0.06, 0.46, 1.05, 400, 9000, 0.05)))


def letra(k):
    """Un trazo de lápiz. Es lo que suena al escribir: corto y al fondo."""
    x = LAPIZ[k * (len(LAPIZ) - 1) // 7][:int(0.09 * SR)]
    return filtra(orillas(x, 0.002, 0.016), 350, 7500)


def renglon(k):
    """Una respuesta que se escribe sola al revisar: tres o cuatro trazos."""
    ps, t = [], 0.0
    for j in range(4 if k % 2 else 3):
        x = LAPIZ[(k * 3 + j * 5) % len(LAPIZ)][:int(0.12 * SR)]
        ps.append((t, 1 - 0.12 * j, orillas(x, 0.002, 0.02)))
        t += len(x) / SR + 0.012 + 0.012 * (j % 2)
    return filtra(suma(*ps), 350, 8000)


def titulo():
    """Se subraya el tema."""
    return kit(ESC + "writing-pencil-draw", 0.06, 0.5, 1.12, 300, 9000, 0.06)


def visto(k):
    return suma((0, 1, kit(ESC + "writing-pencil-tick", vel=(1, 1.1)[k], bajo=250, alto=9000)), (0.15, 0.22, mesa("carta-1", 1.3, 200, 5000, 0.08)))


def tacha(k):
    """Una cruz: dos trazos decididos."""
    v = (1.0, 0.92)[k]
    x = kit(ESC + "writing-scribble", (0.11, 0.42)[k], (0.21, 0.52)[k], v * 0.8, 250, 8000, 0.03)
    return suma((0, 1, x), (0.15, 1, afina(x[::1], 0.92)), (0.15, 0.3, mesa("toc-1", 0.9, 80, 2500, 0.09)))


def borra():
    return kit(ESC + "writing-eraser", 0.02, 0.36, 1.05, 200, 6500, 0.05)


def reclamo():
    """Alguien puso una ✗: dos nudillos en la mesa, el segundo más grave."""
    return suma((0, 0.8, mesa("toc-1", 1.05, 60, 5000)), (0.13, 1, mesa("toc-2", 0.92, 60, 5000)))


def punto(k):
    """El puntaje: un timbre chico."""
    v = (1, 1.08, 0.94, 1.14)[k]
    return suma((0, 1, kit(GOLPE + "impact-light-firm", vel=v, alto=5500)), (0, 0.5, mesa(f"carta-{k % 3 + 1}", 1.1 * v, 150, 6500, 0.09)))


def estrella():
    return suma((0, 0.5, kit(ESC + "writing-pencil-tick", vel=1.15, bajo=300)), (0.13, 0.6, kit("tones/tone-ding-high", alto=9000)), (0.13, 0.35, kit("shimmers/shimmer-short-soft", alto=9000)))


def listo():
    """Otro llenó todos los temas: deja el lápiz en la mesa."""
    return suma((0, 1, kit(PAPEL + "foley-wood-touch", vel=1.5, bajo=200, alto=6000)), (0.075, 0.6, kit(PAPEL + "foley-wood-touch", vel=1.62, bajo=200, alto=6000)), (0.12, 0.35, kit(PAPEL + "foley-wood-touch", vel=1.7, bajo=200, alto=6000)),
                (0.16, 0.2, kit(PAPEL + "foley-wood-slide", 0.12, 0.3, 1.3, 300, 5000, 0.08)))


def completo():
    """Tienes todo lleno y ya puedes gritar."""
    return suma((0, 0.45, kit(ESC + "writing-pencil-draw", 0.06, 0.4, 1.3, 400, 9000, 0.05)), (0.16, 0.9, kit("notifications/notification-success-soft")), (0.42, 0.25, kit("tones/tone-ding-mid", alto=7000)))


def mano():
    """La palma sobre la mesa: respuesta inmediata al apretar ¡BASTA!"""
    return suma((0, 1, kit(GOLPE + "impact-medium-soft", alto=3500)), (0, 0.5, kit("interface/click-clap-soft", vel=0.75, alto=4000)))


def metal(f, d, modos, golpe=0.5):
    """Una pieza de metal golpeada: cada modo son dos senos casi iguales, y ese batido es lo que la hace sonar a campana y no a pito."""
    t = np.arange(int(d * SR)) / SR
    x = sum(v * np.exp(-t / tau) * (np.sin(2 * np.pi * f * r * t) + 0.7 * np.sin(2 * np.pi * (f * r + 1.7 + 0.6 * i) * t + i)) for i, (r, v, tau) in enumerate(modos))
    palo = filtra(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t / 0.004)
    return orillas(x / np.abs(x).max() + golpe * palo / np.abs(palo).max(), 0.0004, 0.08)


RING = [(1, 1, 0.55), (1.504, 0.55, 0.42), (2.0, 0.7, 0.38), (2.67, 0.5, 0.26), (3.38, 0.4, 0.18), (4.53, 0.3, 0.11), (5.9, 0.22, 0.07), (7.4, 0.15, 0.04)]


def golpazo():
    """El timbre gigante contra la mesa, con todo el peso."""
    return suma((0, 1, kit(GOLPE + "impact-deep-hard", b=0.9, sale=0.3)), (0, 0.8, kit(GOLPE + "impact-heavy-hard")), (0, 0.6, mesa("toc-2", 0.5, 30, 2400)), (0.002, 0.45, kit("interface/click-clap-firm", vel=0.8, alto=7000)),
                (0, 0.5, kit("booms-and-bass/bass-sub-drop-short", b=0.8, sale=0.3)), (0.11, 0.14, kit(PAPEL + "foley-wood-touch", vel=1.5)), (0.18, 0.1, kit(PAPEL + "foley-wood-touch", vel=1.7)))


def basta_ring():
    """Se acabó el asalto: el golpe y la campana del ring, tres veces."""
    c = 0.3
    return suma((0.13, 0.6, kit("reverse-whooshes/reverse-whoosh-short-strong", 0.2, alto=7000)), (c, 1, golpazo()),
                *[(c + a, v, metal(523.25, 1.7, RING)) for a, v in ((0, 0.62), (0.17, 0.52), (0.34, 0.6))])


def basta_cine():
    """Un golpe de película: bombo enorme y un acorde de metales que se abre."""
    c = 0.3
    t = np.arange(int(1.5 * SR)) / SR
    acorde = np.zeros(len(t))
    for f, v in ((65.4, 1), (130.8, 1), (196, 0.8), (261.6, 0.8), (392, 0.6), (523.3, 0.45)):
        for h in range(1, 13):               # el brillo entra después del golpe y se va antes, como en un metal soplado
            if f * h < 9000:
                for des in (-0.004, 0.0035):
                    acorde += v / h ** 1.1 * np.minimum(1, t / (0.008 + 0.006 * h)) * np.exp(-t * (1.6 + 0.5 * h)) * np.sin(2 * np.pi * f * h * (1 + des) * t + rng.uniform(0, 6))
    return suma((0.13, 0.7, kit("reverse-whooshes/reverse-whoosh-short-strong", 0.2)), (c, 1, golpazo()), (c, 0.7, kit("cinematic-hits/cinematic-slam-big", b=1.7, sale=0.7)), (c, 0.75, orillas(acorde / np.abs(acorde).max(), 0.001, 0.4)))


def basta_silbato():
    """¡Alto el juego!: pitazo de árbitro que termina en el golpe."""
    c, d = 0.3, 0.62
    t = np.arange(int(d * SR)) / SR
    bola = np.sin(2 * np.pi * np.cumsum(36 + 5 * np.sin(2 * np.pi * 3 * t)) / SR)          # la bolita que gira adentro
    f = 2350 * (1 + 0.02 * bola) * np.interp(t, [0, 0.03, 0.5, d], [0.9, 1, 1.01, 0.93])
    fa = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(fa) + 0.6 * np.sin(fa * 1.183) + 0.18 * np.sin(2 * fa)) * (0.72 + 0.28 * bola) + 0.35 * filtra(rng.standard_normal(len(t)), 1800, 6000)
    x *= np.interp(t, [0, 0.015, 0.05, 0.5, d], [0, 1, 0.85, 0.9, 0])
    return suma((0.1, 0.36, x / np.abs(x).max()), (c, 1, golpazo()))


def basta():
    """¡BASTA! Cae el timbre gigante y golpea la mesa a los 0,3 s, junto con la
    pantalla. Es lo único del juego que suena así de fuerte. Sin voces: la dueña
    no quiere que el sonido diga la palabra."""
    return basta_ring()


def reloj(k):
    """Los últimos cinco segundos: tic, tac."""
    a = (0.0, 1.0)[k]
    return suma((0, 1, kit("time/time-clock", a, a + 0.12, (1, 0.9)[k], 150, 7000, 0.05)), (0, 0.45, kit(PAPEL + "foley-wood-touch", vel=(1.45, 1.25)[k], bajo=150, alto=3500)))


def tiempo():
    """Se acabó: los lápices abajo."""
    return suma((0, 0.7, kit("time/time-timer", alto=8000)), (0.5, 0.5, listo()))


def empieza():
    """Una marimba corta: ¡a jugar! (la hoja que se da vuelta suena aparte)."""
    return suma((0, 0.8, kit("notifications/notification-success-fanfare")), (0.2, 0.2, kit("tones/tone-ding-high", alto=7000)))


def ya_esta():
    """Ese tema ya estaba."""
    return suma((0, 1, kit("notifications/notification-failure-knock", alto=5000)), (0.02, 0.3, kit(PAPEL + "foley-paper-touch", alto=5000)))


def cuenta():
    """Los totales suben: 0,8 s, frenando como el número."""
    ps, t, d = [], 0.0, 0.024
    n = 0
    while t < 0.74:
        ps.append((t, 0.55 + 0.45 * t, kit("data/data-tick", vel=0.9 + 0.35 * t + 0.03 * (n % 3))))
        ps.append((t, 0.2, kit(PAPEL + "foley-card-touch", vel=0.9 + 0.2 * t, alto=4500)))
        d *= 1.135
        t += d
        n += 1
    return suma(*ps)


def desliza():
    """Las filas cambian de puesto."""
    return suma((0, 1, kit(PAPEL + "foley-paper-slide", vel=0.72, bajo=180, alto=5500, sale=0.1)), (0.66, 0.5, golpe_papel(0.9, 2)))


def escalon(k):
    """Un escalón del podio: una caja de madera que sube y topa, y su nota (do, mi, sol)."""
    v = (0.86, 0.95, 1.04)[k]
    return suma((0, 0.3, kit(PAPEL + "foley-wood-slide", 0.05, 0.4, 1.15, 120, 4000, 0.06)), (0.3, 1, kit(GOLPE + "impact-medium-firm", vel=v, alto=6000)), (0.3, 0.6, mesa("toc-2", 0.7 * v, 40, 3000)),
                (0.31, 0.6, kit(f"tones/tone-step-{k + 1}")))


def corona():
    return suma((0, 0.5, kit("notifications/notification-success-sparkle")), (0.2, 0.55, kit("tones/tone-ding-mid")), (0.28, 0.5, kit("tones/tone-ding-high")), (0.2, 0.3, kit("shimmers/shimmer-medium-soft")))


def fiesta():
    """Papel picado y unos pocos aplausos: es una mesa de amigos, no un estadio."""
    ap = kit("celebration/celebration-applause-small", alto=8000, sale=0.5)
    ap = ap + 0.7 * np.r_[np.zeros(int(0.137 * SR)), afina(ap, 0.94)][:len(ap)]
    return suma((0, 0.7, kit("celebration/celebration-popper", alto=9000)), (0.04, 0.4, kit("celebration/celebration-confetti")), (0.22, 0.55, orillas(ap, 0.05, 0.6)))


def premio(k):
    return suma((0, 0.7, golpe_papel(1 + 0.06 * k, k)), (0.02, 0.5, kit(f"tones/tone-step-{k + 2}", alto=6000)))


CATALOGO = [("toque", toque, 2), ("nota", nota, 4), ("despega", despega, 2), ("hoja", hoja, 3), ("ideas", ideas, 2), ("baraja", baraja, 0), ("rueda", rueda, 4), ("sello", sello, 0), ("letra", letra, 8),
            ("renglon", renglon, 6), ("titulo", titulo, 0), ("visto", visto, 2), ("tacha", tacha, 2), ("borra", borra, 0), ("reclamo", reclamo, 0), ("punto", punto, 4), ("estrella", estrella, 0), ("listo", listo, 0),
            ("completo", completo, 0), ("mano", mano, 0), ("basta", basta, 0), ("reloj", reloj, 2), ("tiempo", tiempo, 0), ("empieza", empieza, 0), ("yaEsta", ya_esta, 0), ("cuenta", cuenta, 0), ("desliza", desliza, 0),
            ("escalon", escalon, 3), ("corona", corona, 0), ("fiesta", fiesta, 0), ("premio", premio, 4)]
SECOS = {"letra", "renglon", "toque", "rueda"}          # muy seguidos o muy cortos: menos pieza, para que no se empasten


FUERTES = {"basta": 2.3}                                  # el ¡BASTA!, sobre todo lo demás


def main():
    tira, mapa, t = [np.zeros(int(0.1 * SR))], [], 0.1
    for nombre, f, tomas in CATALOGO:
        L = []
        for k in range(tomas or 1):
            x = parejo(en_pieza(f(k) if tomas else f(), 0.18 if nombre in SECOS else 0.35), FUERTES.get(nombre, 1))
            L.append([round(t, 4), round(len(x) / SR, 4)])
            tira += [x, np.zeros(int(0.12 * SR))]
            t = sum(map(len, tira)) / SR
        mapa.append(f"  {nombre}: [{', '.join(f'[{a}, {d}]' for a, d in L)}]")
    x = np.concatenate(tira).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "112k", f"{AQUI}/../efectos.mp3"], input=x.tobytes(), check=True)
    with open(f"{RAIZ}/colabtex/src/juegos/basta-sonidos.js", "w") as s:
        s.write("/* Generado por juegos/basta/audio/fuente/efectos.py: no editar a mano.\n   Dónde empieza y cuánto dura (s) cada toma dentro de juegos/basta/audio/efectos.mp3. */\nexport const BA_SONIDOS = {\n" + ",\n".join(mapa) + "\n};\n")
    print(f"{t:.1f} s, {len(mapa)} sonidos")


if __name__ == "__main__":
    main()
