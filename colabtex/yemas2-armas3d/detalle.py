"""El grano fino de los materiales: baldosas de 256 px que se repiten sin costura.
Tres planos en gris por capa (inclinación x, inclinación y, variación), apilados
en juegos/yemas2/armas/modelos/detalle.webp. La veta corre a lo largo de u, que en
el arma es el largo del cañón."""
import os, numpy as np, cv2
N = 256; rng = np.random.default_rng(7); fx = np.fft.fftfreq(N)[None] * N; fy = np.fft.fftfreq(N)[:, None] * N
nor = lambda a: (a - a.mean()) / (a.std() + 1e-9)
def ruido(lo, hi, ax=1, ay=1, pend=0):
    """Ruido de banda: frecuencias entre lo y hi ciclos por baldosa, estirado por ejes."""
    f = np.hypot(fx * ax, fy * ay); m = np.exp(-np.maximum(0, lo - f) ** 2 / (.3 * lo + 1) ** 2) * np.exp(-np.maximum(0, f - hi) ** 2 / (.3 * hi + 1) ** 2) / np.maximum(f, 1) ** pend; m[0, 0] = 0; return nor(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * m).real)
def celdas(n, lado=1):
    """Distancias a los dos puntos más cercanos (Voronoi que se repite)."""
    p = rng.random((n, 2)) * N; y, x = np.mgrid[:N, :N]; d = np.stack([np.hypot(((x - a + N / 2) % N - N / 2), ((y - b + N / 2) % N - N / 2) * lado) for a, b in p]); i = d.argmin(0); d.sort(0); return d[0], d[1], i
def rayas(n, largo, ancho, ang=None, fuerza=.6):
    a = np.zeros((N * 3, N * 3), 'f4')
    for _ in range(n):
        x, y = rng.random(2) * N; t = rng.normal(0, .5) if ang is None else rng.normal(ang, .12); l = largo * rng.lognormal(0, .6); w = rng.uniform(.3, 1) * fuerza; b = np.zeros_like(a)
        for i in (0, 1, 2):
            for j in (0, 1, 2): p = np.array([x + i * N, y + j * N]); q = p + l * np.array([np.cos(t), np.sin(t)]); cv2.line(b, tuple(int(k * 16) for k in p), tuple(int(k * 16) for k in q), float(w), max(1, int(ancho)), cv2.LINE_AA, 4)
        a = np.maximum(a, b)
    return a[N:2 * N, N:2 * N]
def manchas(umbral, *a): r = ruido(*a); return np.clip((r - umbral) * 1.5, 0, 1)
capas = []
def capa(n, alto, var, k): capas.append((n, alto * k, np.clip(.5 + var, 0, 1)))

ray = rayas(26, 60, 1)
capa('pavon', ruido(20, 90) + .4 * ruido(4, 14), .10 * ruido(2, 8, pend=1) + .05 * ruido(25, 90), .16)
capa('cepillado', ruido(20, 120, 14, 1) + .5 * ruido(8, 40, 10, 1), .10 * ruido(10, 120, 14, 1) + .07 * ruido(2, 6), .22)
d1, d2, ii = celdas(420); capa('fundido', nor(np.minimum(d2 - d1, 5)) * .7 + ruido(14, 40) * .8 + .5 * ruido(40, 110), .10 * ruido(4, 18, pend=1) + .05 * ruido(20, 60), .62)
v = ruido(3, 12, 9, 1, .5); veta = np.sin(v * 2.6 + fy * 0) ; poro = np.clip(ruido(24, 90, 12, 1) - 1.1, 0, 2); capa('nogal', .5 * veta - 1.5 * poro + .3 * ruido(30, 90, 8, 1), .17 * veta + .10 * ruido(6, 30, 10, 1) - .22 * poro, .30)
d1, d2, ii = celdas(330); g = np.clip((d2 - d1) / 3.2, 0, 1); capa('cuero', 2.2 * g ** .6 + .35 * ruido(30, 90) + .5 * ruido(3, 9), .16 * (g - .7) + .07 * ruido(3, 10, pend=1), .62)
y, x = np.mgrid[:N, :N] / N * 2 * np.pi; tr = 32; s = np.sign(np.sin(x * tr / 2) * np.sin(y * tr / 2)); hil = np.where(s > 0, np.abs(np.sin(x * tr / 2)) * (.6 + .4 * np.abs(np.sin(y * tr / 2))), np.abs(np.sin(y * tr / 2)) * (.6 + .4 * np.abs(np.sin(x * tr / 2)))); capa('tela', 2.6 * hil + .4 * ruido(40, 110), .22 * (hil - .6) + .08 * ruido(3, 12) + .05 * ruido(20, 110, 1, 8), .5)
d1, _, ii = celdas(260); po = np.exp(-(d1 / 1.5) ** 2) * (np.arange(260) % 3 > 0)[ii]; d3, _, ij = celdas(90); mo = np.clip(1.6 - d3 / (1.2 + 4.2 * rng.random(90) ** 3)[ij], 0, 1); capa('cascara', .9 * ruido(9, 34) - 2.0 * po + .25 * ruido(40, 100), -.45 * mo + .05 * ruido(2, 8), .20)
d1, d2, _ = celdas(900); capa('plastico', nor(np.minimum(d1, 4)) + .3 * ruido(30, 90), .06 * ruido(2, 10, pend=1) + .03 * ruido(30, 90), .26)
capa('esmalte', .8 * ruido(4, 12) + .25 * ruido(14, 40), .10 * ruido(2, 8, pend=1) + .10 * ray, .07)
capa('rayas', -1.2 * rayas(90, 34, 1), .42 * rayas(150, 40, 1, fuerza=1) - .22 + .12 * manchas(.4, 2, 9, 1, 1, 1) + .05 * ruido(20, 90), .5)
k = 16; m = np.abs(((x / 2 / np.pi * k + y / 2 / np.pi * k) % 1) - .5) + np.abs(((x / 2 / np.pi * k - y / 2 / np.pi * k) % 1) - .5); capa('moleteado', 5.5 * m, .2 * (m - .5) + .05 * ruido(4, 40), 1)

# grietas del horno: borde de celdas grandes, torcido, con ramas finas que no llegan a cerrar
def borde(n, tuerce):
    p = rng.random((n, 2)) * N; y, x = np.mgrid[:N, :N]; x = x + ruido(3, 14, pend=1) * tuerce; y = y + ruido(3, 14, pend=1) * tuerce; q = np.stack([np.stack([(x - a + N / 2) % N - N / 2, (y - b + N / 2) % N - N / 2]) for a, b in p]); d = (q ** 2).sum(1); o = np.argsort(d, 0)[:2]; A, B = (np.take_along_axis(q, o[k][None, None], 0)[0] for k in (0, 1)); return np.abs((((A + B) / 2) * (B - A) / (np.linalg.norm(B - A, axis=0) + 1e-6)).sum(0))
g1 = borde(9, 5); g2 = borde(34, 4) + 9 * np.clip(ruido(2, 5) + .25, 0, 1); gr = np.minimum(g1 * (.75 + .3 * np.clip(ruido(2, 6), -1, 1)), g2 * 1.7); capa('grietas', 1.6 * np.clip(gr / 5, 0, 1), np.clip(gr / 22, 0, 1) - .5, .5)

fil = []
for n, h, var in capas:
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2; print(n, 'inclinación', round(float(np.hypot(gx, gy).mean()), 3), 'variación', round(float(var.mean()), 2), round(float(var.std()), 3)); fil.append(np.concatenate([.5 - gx / 2, .5 - gy / 2, var], 1))
im = (np.clip(np.concatenate(fil), 0, 1) * 255 + .5).astype('u1'); sal = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../../juegos/yemas2/armas/modelos/detalle.webp'); cv2.imwrite(sal, im, [cv2.IMWRITE_WEBP_QUALITY, 70]); print([c[0] for c in capas], im.shape, os.path.getsize(sal) // 1024, 'KB')
