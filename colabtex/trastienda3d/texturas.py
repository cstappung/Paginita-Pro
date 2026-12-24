"""Materiales de Trastienda, hechos por programa (nada bajado de internet).
   python texturas.py   → ../../juegos/trastienda/tex/*.webp
   *_c: color. *_n: rg = relieve, b = aspereza. Todas se repiten sin costura."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../juegos/trastienda/tex/')
S = 1024
rng = np.random.default_rng(7)
Y, X = np.mgrid[0:S, 0:S] / S


def ruido(esc, oct=5, caida=0.5, sem=0, ex=1, ey=1, s=S):
    """Ruido suave que se repite: suma de octavas por la transformada."""
    r = np.random.default_rng(sem)
    fx = np.fft.fftfreq(s) * s / ex; fy = np.fft.fftfreq(s)[:, None] * s / ey
    f = np.sqrt(fx**2 + fy**2)
    amp = np.zeros((s, s))
    for o in range(oct):
        c = esc * 2**o
        amp += caida**o * np.exp(-((f - c) / (c * 0.45))**2) / c
    n = np.fft.ifft2(np.fft.fft2(r.normal(size=(s, s))) * amp).real
    n -= n.mean(); n /= n.std() + 1e-9
    return n


def gs(a, s): return nd.gaussian_filter(a, s, mode='wrap')
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def relieve(h, fuerza):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * fuerza; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * fuerza
    l = np.sqrt(dx**2 + dy**2 + 1)
    return -dx / l * .5 + .5, dy / l * .5 + .5


def guarda(nom, col, h, fuerza, asp, q=88, tam=None):
    c = Image.fromarray((np.clip(col, 0, 1) * 255 + .5).astype(np.uint8))
    nx, ny = relieve(h, fuerza)
    n = Image.fromarray((np.clip(np.dstack([nx, ny, asp]), 0, 1) * 255 + .5).astype(np.uint8))
    if tam: c = c.resize((tam, tam), Image.LANCZOS); n = n.resize((tam, tam), Image.LANCZOS)
    c.save(SAL + nom + '_c.webp', quality=q, method=6); n.save(SAL + nom + '_n.webp', quality=q + 4, method=6)


def papel():  # 1,2 m de lado: dos paños de 60 cm
    x = X * 1.2; y = Y * 1.2
    u = (x % 0.12) / 0.12; col = np.floor(x / 0.12)
    raya = sm(.03, .045, u) * sm(.13, .115, u) + sm(.87, .885, u) * sm(.97, .955, u)
    fina = sm(.165, .172, u) * sm(.19, .183, u) + sm(.81, .817, u) * sm(.835, .828, u)
    # Una ramita entre las rayas: tres hojas y un punto, alternadas.
    per = 0.15; v = ((y + (col % 2) * per / 2) % per) / per
    a = (u - .5) * .12; b = (v - .5) * per
    def hoja(cx, cy, ang, la, an):
        c, s = np.cos(ang), np.sin(ang); p = (a - cx) * c + (b - cy) * s; q = -(a - cx) * s + (b - cy) * c
        t = np.clip(p / la, -1, 1); w = an * (1 - t**2)
        return sm(.0012, -.0004, np.abs(q) - w) * (np.abs(p) < la)
    m = np.maximum.reduce([hoja(0, -.024, np.pi / 2, .017, .0055), hoja(-.0145, -.004, .75, .014, .0045), hoja(.0145, -.004, np.pi - .75, .014, .0045), hoja(0, .018, np.pi / 2, .016, .0011)])
    m = np.maximum(m, sm(.0042, .003, np.hypot(a, b - .043)))
    dib = np.clip(raya * .8 + fina * .7 + m, 0, 1)
    gasta = sm(-.9, 1.1, ruido(5, 5, .6, 3)) ; dib = gs(dib, .8) * (.45 + .55 * gasta)
    base = np.array([.785, .725, .535]); tinta = np.array([.655, .575, .375])
    c = base[None, None] * (1 - dib[..., None] * .8) + tinta[None, None] * dib[..., None] * .8
    vet = ruido(3, 4, .6, 5); fib = ruido(90, 2, .7, 6, 1, .25)
    c = c * (1 + .028 * vet + .016 * fib)[..., None]
    c[..., 2] *= 1 - .05 * sm(0, 2, vet)
    # Junta entre paños, con el borde apenas levantado
    j = np.minimum(np.abs(x - .6), np.minimum(x, 1.2 - x)); jun = np.exp(-(j / .0011)**2); bor = np.exp(-(j / .006)**2) * sm(-.2, 1.2, ruido(4, 3, .6, 9))
    c *= (1 - .33 * jun - .05 * bor)[..., None]
    h = gs(dib, 1) * .55 + ruido(120, 2, .7, 11) * .05 + ruido(14, 3, .6, 12) * .12 - jun * 1.2 + bor * 1.3
    asp = .74 + .05 * ruido(8, 4, .6, 13) - dib * .1
    guarda('papel', c, h, 1.3, asp, 86)


def alfombra():  # 0,9 m de lado
    n = 150  # rulos por lado: 6 mm
    r = np.random.default_rng(21); g = np.arange(n)
    px = (g[None] + .5 + r.uniform(-.36, .36, (n, n)) + (g[:, None] % 2) * .5) / n; py = (g[:, None] + .5 + r.uniform(-.36, .36, (n, n))) / n
    alt = r.uniform(.72, 1, (n, n)); tono = r.normal(0, 1, (n, n)); ang = r.uniform(0, np.pi, (n, n))
    h = np.zeros((S, S)); t = np.zeros((S, S)); R = S / n
    for j in range(n):
        for i in range(n):
            cx, cy = px[j, i] * S, py[j, i] * S; k = int(R * 1.1) + 1
            xs = np.arange(int(cx) - k, int(cx) + k + 1); ys = np.arange(int(cy) - k, int(cy) + k + 1)
            dx = (xs - cx)[None] / R; dy = (ys - cy)[:, None] / R; c, s = np.cos(ang[j, i]), np.sin(ang[j, i])
            u = dx * c + dy * s; v = -dx * s + dy * c
            q = 1 - (u / .92)**2 - (v / .66)**2
            z = np.sqrt(np.clip(q, 0, 1)) * alt[j, i] + .1 * np.sin(v * 9 + u * 5) * (q > 0)
            ix = np.ix_(ys % S, xs % S); m = z > h[ix]
            hh = h[ix]; hh[m] = z[m]; h[ix] = hh; tt = t[ix]; tt[m] = tono[j, i]; t[ix] = tt
    pisa = ruido(2.2, 4, .6, 23); peina = ruido(6, 4, .6, 24)
    h = h * (.86 - .1 * sm(0, 1.6, pisa)); som = sm(.05, .85, h)
    base = np.array([.575, .505, .365]); osc = np.array([.285, .235, .155])
    c = osc + (base - osc) * som[..., None]
    c = c * (1 + .075 * t + .05 * pisa + .035 * peina)[..., None]
    pelusa = ruido(260, 1, 1, 25) > 3.6; c = np.where(gs(pelusa.astype(float), .7)[..., None] > .25, c * 1.25 + .05, c)
    asp = .95 - .04 * som
    guarda('alfombra', c, h * 1.2 + peina * .12, 2.0, asp, 84)


def cielo():  # 1,2 m: cuatro palmetas de 60
    u = (X * 2) % 1; v = (Y * 2) % 1; b = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) * 600  # mm al borde
    cual = (np.floor(X * 2) + 2 * np.floor(Y * 2)).astype(int)
    fis = np.clip(ruido(26, 4, .75, 31, 1.9, 1) - 1.45, 0, 1.2) / 1.2   # grietas típicas de la fibra mineral
    por = np.clip(ruido(150, 1, 1, 32) - 1.9, 0, .8) / .8
    h = -fis * 1.5 - por * .9 + ruido(60, 3, .7, 33) * .09
    tono = np.array([1, .975, 1.008, .962])[cual]
    c = np.array([.845, .825, .755])[None, None] * (tono * (1 - .32 * fis - .3 * por + .012 * ruido(3, 4, .6, 34)))[..., None]
    borde = sm(16, 9.5, b)     # perfil metálico de 24 mm, a la vista
    canto = np.exp(-((b - 13.5) / 1.6)**2)
    met = np.array([.80, .785, .72]) * (1 + .015 * ruido(30, 2, .6, 35))[..., None]
    c = c * (1 - borde[..., None]) + met * borde[..., None]; c *= (1 - .55 * canto)[..., None]
    h = h * (1 - borde) + borde * 2.6 - canto * 1.2
    guarda('cielo', c, h, 1.1, .93 - .45 * borde, 84)


def mugre():  # r: manchas grandes, g: chorreos, b: fino, 4 m de lado
    s = 512
    m = ruido(2.2, 6, .62, 41, s=s); r = sm(.55, 1.9, m); bor = np.exp(-((m - .75) / .13)**2); r = np.clip(r * .75 + bor * .5, 0, 1)
    g = ruido(10, 5, .7, 42, 1, .09, s=s) * .7 + ruido(3, 3, .6, 43, s=s) * .6; g = sm(.5, 2.1, g)
    b = np.clip(ruido(9, 5, .7, 44, s=s) * .2 + .5, 0, 1)
    Image.fromarray((np.dstack([r, g, b]) * 255).astype(np.uint8)).save(SAL + 'mugre.webp', quality=90, method=6)


def lisos():  # pintura, cartón, madera: r = tono, g = aspereza, b = relieve (para los muebles)
    s = 512
    def tres(n, a, b, c): Image.fromarray((np.clip(np.dstack([a, b, c]), 0, 1) * 255).astype(np.uint8)).save(SAL + n + '.webp', quality=88, method=6)
    ray = np.clip(ruido(70, 2, .6, 51, .05, 1, s) - 2.2, 0, 1) + np.clip(ruido(60, 2, .6, 52, 1, .07, s) - 2.4, 0, 1)
    des = sm(1.35, 2.3, ruido(5, 7, .8, 53, s=s))
    tres('pintura', .5 + .03 * ruido(5, 5, .6, 54, s=s) - .15 * des + .10 * ray, .5 + .22 * des + .08 * ruido(12, 4, .6, 55, s=s) - .1 * ray, .5 - .3 * des - .2 * ray + .06 * ruido(80, 1, 1, 56, s=s))
    on = .5 + .5 * np.sin(np.arange(s) / s * 2 * np.pi * 64)[None] * np.ones((s, 1))
    tres('carton', .5 + .05 * ruido(4, 5, .6, 57, s=s) + .05 * ruido(90, 2, .7, 58, 1, .2, s) + .02 * on, .8 + .04 * ruido(9, 3, .6, 59, s=s), .5 + .06 * on + .08 * ruido(60, 2, .6, 60, s=s))
    vet = ruido(5, 6, .72, 61, .12, 1, s)
    tres('madera', .5 + .1 * np.sin(vet * 4.2) + .05 * ruido(80, 2, .7, 62, .06, 1, s), .5 + .06 * vet, .5 + .08 * ruido(90, 2, .7, 63, .05, 1, s))


if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True)
    for f in (papel, alfombra, cielo, mugre, lisos): f(); print(f.__name__)
    for f in sorted(os.listdir(SAL)): print(f, os.path.getsize(SAL + f) // 1024, 'KB')
