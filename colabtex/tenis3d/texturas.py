"""Las texturas de la cancha (y sus relieves), calculadas aquí para no bajar fotos de nadie.

  python texturas.py ../../juegos/club/tenis/estadio/

Cada superficie sale en un cuadro de 2×2 m que se repite sin costuras (el ruido se fabrica con la transformada de
Fourier, que por construcción empalma el borde derecho con el izquierdo). Un solo archivo por superficie:
  R, G = hacia dónde se inclina el grano (el «mapa de normales»: de ahí salen los brillitos y las sombras del relieve)
  B    = manchas de color (1 = el color base)
El navegador solo tiene que leer una imagen, que es mucho más barato que calcular ruido píxel por píxel."""
import sys, numpy as np
from PIL import Image
S = sys.argv[1]; N = 1024; M = 2.0; rng = np.random.default_rng(3)
fx = np.fft.fftfreq(N, M / N); FX, FY = np.meshgrid(fx, fx)          # ciclos por metro

def ruido(onda_x, onda_y=None, banda=.7):
    """ruido que empalma, con granos de `onda_x`×`onda_y` metros; queda con desviación 1"""
    onda_y = onda_y or onda_x; f = np.hypot(FX * onda_x, FY * onda_y) + 1e-9; filtro = np.exp(-(np.log(f) ** 2) / (2 * banda ** 2)); filtro[0, 0] = 0
    r = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * filtro)); return r / r.std()

def sellos(cuantos, largo, ancho, giro, altura):
    """estampa muchas piedrecitas o briznas (elipses) al azar, dando la vuelta por los bordes"""
    h = np.zeros((N, N), np.float32); px = N / M
    for _ in range(cuantos):
        a = giro(); L, W = largo() * px, ancho() * px; r = int(max(L, W)) + 1; y, x = np.mgrid[-r:r + 1, -r:r + 1]
        u = x * np.cos(a) + y * np.sin(a); v = -x * np.sin(a) + y * np.cos(a); d = 1 - (u / L) ** 2 - (v / W) ** 2
        if not (d > 0).any(): continue
        cy, cx = rng.integers(0, N, 2); ys = (cy + y) % N; xs = (cx + x) % N; z = np.where(d > 0, np.sqrt(np.maximum(d, 0)) * altura(), 0)
        np.maximum.at(h, (ys, xs), z.astype(np.float32))
    return h

def guarda(nombre, alto, color, fuerza):
    """alto en metros → inclinación; color alrededor de 1"""
    paso = M / N; dx = (np.roll(alto, -1, 1) - np.roll(alto, 1, 1)) / (2 * paso); dy = (np.roll(alto, -1, 0) - np.roll(alto, 1, 0)) / (2 * paso)
    nx, ny = -dx * fuerza, -dy * fuerza; l = np.sqrt(nx * nx + ny * ny + 1)
    im = np.stack([nx / l * .5 + .5, ny / l * .5 + .5, np.clip(color * .5, 0, 1)], -1)
    Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(f"{S}/{nombre}.webp", quality=90, method=6); print(nombre, "listo")

u = rng.uniform
# cancha dura: pintura acrílica con arena (granos de ~3 mm), con leves diferencias de la pasada del rodillo
grano = ruido(.006, banda=.45); fino = ruido(.0045, banda=.4)
alto = .00045 * np.maximum(grano, -.4) + .00018 * fino + .0003 * ruido(.06)
color = 1 + .045 * grano.clip(-2, 2) + .03 * ruido(.11) + .025 * ruido(.5) + .018 * ruido(.9, .07)
guarda("piso_dura", alto, color, .85)
# arcilla: ladrillo molido, con piedrecitas y las rayas del escobillón
piedras = sellos(22000, lambda: u(.0025, .006), lambda: u(.002, .005), lambda: u(0, 6.28), lambda: u(.0008, .0028))
alto = piedras + .0006 * ruido(.012) + .0007 * ruido(.5, .025) + .0012 * ruido(.18)
color = 1 + .11 * ruido(.006).clip(-2, 2) + .07 * (piedras > .0018) + .05 * ruido(.08) + .06 * ruido(.4) + .04 * ruido(.7, .03)
guarda("piso_arcilla", alto, color, .7)
# pasto: miles de briznas cortas, casi todas acostadas en la dirección del corte
briznas = sellos(42000, lambda: u(.007, .018), lambda: u(.0012, .0022), lambda: np.pi / 2 + rng.normal(0, .45), lambda: u(.001, .006))
alto = briznas + .0015 * ruido(.07)
color = .72 + 95 * briznas + .06 * ruido(.03) + .07 * ruido(.25) + .05 * ruido(.8)
guarda("piso_pasto", alto, color / color.mean(), .45)
