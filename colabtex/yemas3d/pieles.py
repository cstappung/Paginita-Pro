"""De qué están hechos los bichos del Balneario. Cada material recibe puntos, normales
y sus piezas, y devuelve (color, aspereza, brillo propio, cuánto se tiñe, relieve)."""
import numpy as np
from esculpe import fbm, ruido, celdas, paso01 as ps, mez, hexa

def lin(n, t): # degradado entre varios colores
    t = np.clip(t, 0, 1) * (len(n) - 1); i = np.minimum(t.astype(int), len(n) - 2); C = np.array([hexa(x) for x in n]); f = (t - i)[:, None]; return C[i] * (1 - f) + C[i + 1] * f
def cerca(P, Z):
    c = np.stack([z['c'] for z in Z]); d = np.linalg.norm(P[:, None] - c[None], axis=-1); return d.argmin(1), c

def cascara(tonos=('#8f7f5c', '#c9b88f', '#e6d9b6'), verde='#55613a', esc=1., grieta=1., celda=.17, lum=0.):
    def f(P, N, Z):
        p = P / esc; q = p + np.stack([fbm(p, 6, 3), fbm(p, 6, 4), fbm(p, 6, 5)], -1) * .035
        n = fbm(p, 4, 1); c = lin(tonos, n * .8 + .55); b, az = celdas(q, celda, 2); m = ps(-.1, .35, fbm(p, 2.2, 7)); gr = (1 - ps(0, .012, b)) * m * grieta; b2, _ = celdas(q, celda * .34, 5); g2 = (1 - ps(0, .006, b2)) * ps(.2, .5, fbm(p, 3, 9)) * grieta
        c = c * (1 - .12 * (az - .5)[:, None] * m[:, None]); pe, pa = celdas(p, .03, 8); pc = (pa > .72) * ps(.004, .012, pe) * ps(-.2, .3, fbm(p, 5, 11)); c = mez(c, hexa('#6b4a2c'), pc * .55)
        v = ps(.05, .55, fbm(p, 3, 13) - N[:, 1] * .45 + .05); c = mez(c, hexa(verde), v * .75); esc2 = ps(.25, .6, fbm(p * [1, .25, 1], 14, 15) - N[:, 1] * .2); c = mez(c, hexa('#4a3b26'), esc2 * .5)
        c = mez(c, hexa('#1c130a'), np.clip(gr + g2 * .7, 0, 1) * .92); return c, .42 + .25 * n + .3 * gr - .12 * v, gr * lum, 0, (-.006 * gr - .0025 * g2 + .0012 * fbm(p, 60, 17, 3) - .0012 * (pe < .006)) * esc
    return f

def carne(tonos=('#2a0f12', '#5c1f1c', '#8c4030'), esc=1., asp=.22, vena='#1f0a18', arruga=1.):
    def f(P, N, Z):
        p = P / esc; q = p + np.stack([fbm(p, 9, 21), fbm(p, 9, 22), fbm(p, 9, 23)], -1) * .03; n = fbm(p, 7, 24); r = 1 - np.abs(fbm(q, 11, 25)) * 3.4; r = np.clip(r, 0, 1) ** 3
        c = mez(lin(tonos, n + .5), hexa(vena), r * .6); return c, asp + .12 * n, 0, 0, (.004 * r + .004 * fbm(q * [1, 2.6, 1], 12, 27, 3) * arruga) * esc
    return f

def piel(tonos=('#4c5638', '#87905e', '#b9b487'), punta='#6e3a34', esc=1., asp=.36, vena='#3a4a4c'):
    def f(P, N, Z):
        p = P / esc; q = p + np.stack([fbm(p, 8, 31), fbm(p, 8, 32), fbm(p, 8, 33)], -1) * .035; n = fbm(p, 5, 34); r = np.clip(1 - np.abs(fbm(q, 8, 35)) * 5, 0, 1) ** 2; w = fbm(p, 26, 36, 3)
        m = ps(.12, .4, fbm(p, 6, 37)); b, a = celdas(q, .035, 6); c = lin(tonos, n * .9 + .5 + w * .14); c = mez(c, hexa(vena), r * .55); c = mez(c, hexa(punta), m * .5); c = c * (1 - .18 * (1 - ps(0, .006, b)))[:, None]
        return c, asp + .14 * w - .08 * m, 0, 0, (.0035 * r + .003 * w - .002 * (1 - ps(0, .007, b))) * esc
    return f

def liso(col, asp=.5, ruga=.0, col2=None, esc=1., luz=0., f2=6, tinte=0.):
    def f(P, N, Z):
        p = P / esc; n = fbm(p, f2, 41); c = mez(np.broadcast_to(hexa(col), (len(P), 3)), hexa(col2 or col), np.clip(n * 1.6 + .5, 0, 1)); return c * (1 + .12 * fbm(p, 34, 42, 3))[:, None], asp + .15 * n, luz, tinte, ruga * fbm(p, 40, 43, 3) * esc
    return f

def diente(P, N, Z):
    j, c = cerca(P, Z); h = np.linalg.norm(P - c[j], axis=-1) / np.array([z['r'] for z in Z])[j]; n = fbm(P, 30, 51); return lin(['#f0e4c0', '#d8c08a', '#7a5a34'], .25 + n * .7 + .35 * (1 - h)), .28, 0, 0, .002 * fbm(P * [1, .2, 1], 90, 52, 2)

# Ojo: cada pieza trae hacia dónde mira. Pupila rasgada, iris con hebras y venas en lo blanco.
def ojo(iris=('#ffdf5a', '#f08a1a', '#5a1e08'), blanco='#d9d3a8', pupila=(.10, .42), luz=1., apertura=.62):
    def f(P, N, Z):
        j, c = cerca(P, Z); D = np.stack([np.asarray(z['dato'], float) / np.linalg.norm(z['dato']) for z in Z])[j]; q = P - c[j]; q /= np.linalg.norm(q, axis=1, keepdims=True); co = (q * D).sum(1); an = np.arccos(np.clip(co, -1, 1)); X = np.cross([0., 1, 0], D); X /= np.linalg.norm(X, axis=1, keepdims=True); Y = np.cross(D, X); x, y = (q * X).sum(1), (q * Y).sum(1)
        a = np.arctan2(y, x); t = an / apertura; h = .5 + .5 * np.sin(a * 34 + 3 * np.sin(a * 9)); ci = lin(iris, np.clip(t * .85 + h * .22 - .05, 0, 1)); m = 1 - ps(.94, 1.02, t); r = np.clip(1 - np.abs(fbm(q + c[j] * 7, 3.2, 61)) * 7, 0, 1) * ps(1., 1.8, t); w = mez(np.broadcast_to(hexa(blanco), (len(P), 3)), hexa('#a03a22'), r * .8); w = mez(w, hexa('#7a7a4a'), ps(1.6, 2.6, t) * .7)
        c2 = mez(w, ci, m); pu = 1 - ps(.85, 1.1, np.hypot(x / pupila[0], y / pupila[1])); c2 = mez(c2, hexa('#0a0503'), pu); bo = np.exp(-((t - 1) / .07) ** 2); c2 = mez(c2, hexa('#2a1206'), bo * .8)
        return c2, .08, m * (1 - pu) * (.45 + .55 * h) * luz * (1 - .3 * t), 0, -.02 * .1 * m
    return f

def tela(col, raya=None, ancho=.075, eje=1, trama=.0009, sucio=.8, asp=.88, tinte=1., esc=1.):
    def f(P, N, Z):
        p = P / esc; w = np.stack([fbm(p, 5, 71), fbm(p, 5, 72)], -1) * .012; c = np.broadcast_to(hexa(col), (len(P), 3)).copy(); ti = np.full(len(P), tinte)
        if raya: r = ps(-.05, .05, np.sin((p[:, eje] + w[:, 0]) / ancho * np.pi)); c = mez(c, hexa(raya), r); ti = ti * (1 - r)
        s = ps(-.1, .5, fbm(p, 4, 73) + .1); c = mez(c, hexa('#4a4a30'), s * .55 * sucio); c = mez(c, hexa('#2a2218'), ps(.2, .5, fbm(p, 9, 75)) * .5 * sucio); tr = fbm(p, 60, 78, 2) * 2
        return c * (.93 + .09 * tr)[:, None], asp - .3 * s * sucio * .5, 0, ti * (1 - s * .4), (trama * tr + .007 * fbm(p * [1, .45, 1], 8, 77, 3)) * esc
    return f

def alga(tonos=('#141c0c', '#2f3f16', '#6b7a26'), esc=1., asp=.3):
    def f(P, N, Z): p = P / esc; n = fbm(p, 9, 81); h = np.sin(p[:, 0] * 260 + 6 * fbm(p, 6, 82)) * .5 + .5; return lin(tonos, n + .42 + .25 * h) , asp, 0, 0, (.002 * h + .003 * fbm(p, 30, 83, 2)) * esc
    return f

def metal(base='#8a6a34', oxido='#5a2c14', verdin='#3f7a68', asp=.34, gasto=.55, esc=1., golpes=1.):
    def f(P, N, Z):
        p = P / esc; n = fbm(p, 5, 91); w = fbm(p, 24, 92, 3); o = ps(.55 - gasto, .85 - gasto, n + w * .35 + .12 - N[:, 1] * .12); v = ps(.05, .4, fbm(p, 7, 94) - N[:, 1] * .1) * o; c = np.broadcast_to(hexa(base), (len(P), 3)) * (1 + .16 * w)[:, None]; c = mez(c, hexa(oxido), o * .85); c = mez(c, hexa(verdin), v * .75); b, a = celdas(p, .11, 9)
        return c, asp + .45 * o + .06 * w, 0, 0, (-.0035 * golpes * np.exp(-(b * 20) ** 2) * 0 + .003 * fbm(p, 7, 96, 2) * golpes + .0016 * o * w) * esc
    return f

def soga(col='#8a7448', esc=1., paso=.03):
    def f(P, N, Z): p = P / esc; h = np.sin((p[:, 1] * 1.3 + p[:, 0] + p[:, 2] * .8) / paso * 2 * np.pi) * .5 + .5; return hexa(col) * (.45 + .6 * h)[:, None] * (1 + .25 * fbm(p, 40, 98, 2))[:, None], .92, 0, 0, .006 * h * esc
    return f

def puntos(P, paso, sem=0):
    """Como celdas, pero la distancia al centro: sirve para manchas y anillos."""
    from esculpe import _V; celdas(P[:1], paso, sem); T, az, L = _V[(round(paso, 4), sem)]; d, i = T.query((P + L / 2) % L - L / 2, workers=1); return d, az[i]

def quitina(tonos, punta=None, esc=1.):
    def f(P, N, Z):
        p = P / esc; n = fbm(p, 5, 121); w = fbm(p, 22, 122, 3); d, a = puntos(p, .042, 11); g = (a > .35) * (1 - ps(.004, .014, d)); c = lin(tonos, n * .9 + .48 + .16 * w + .12 * N[:, 1]); c = mez(c, hexa(tonos[2]) * 1.08, g * .6); m = ps(.12, .42, fbm(p, 7, 124)); c = mez(c, hexa(tonos[0]) * .55, m * .7)
        if punta: k, _c = cerca(P, Z); z = ps(.35, .75, np.linalg.norm(P - np.mean([q['c'] for q in Z], 0), axis=1) / (max(np.linalg.norm(q['c'] - np.mean([q['c'] for q in Z], 0)) for q in Z) + 1e-6) - .3); c = mez(c, hexa(punta), z * .0)
        return c, .3 + .2 * n + .12 * m, 0, 0, (.004 * g + .0022 * w + .004 * fbm(p, 6, 126, 2)) * esc
    return f

def moteado(tonos=('#3a2c14', '#7a6428', '#b89a4a'), mancha='#241a10'):
    def f(P, N, Z): d, a = puntos(P + fbm(P, 6, 131)[:, None] * .03, .15, 14); r = .03 + .035 * a; m = 1 - ps(r, r + .012, d); an = np.exp(-((d - r - .02) / .008) ** 2); n = fbm(P, 5, 132); w = fbm(P, 24, 133, 3); c = lin(tonos, n * .8 + .5 + w * .2 - N[:, 1] * .15); c = mez(c, hexa(mancha), m * .85); c = mez(c, hexa('#e8d088'), an * .5); e, _ = puntos(P, .024, 15); return c, .34 + .14 * w, 0, 0, .004 * (1 - ps(.003, .011, e)) + .003 * w
    return f

def puas(C, R):
    def f(P, N, Z): h = np.clip((np.linalg.norm((P - C) * [1, 1.06, 1], axis=1) - R) / .2, 0, 1); n = fbm(P, 20, 141); c = lin(['#6a4a22', '#d8bc7c', '#f4e8c4', '#3a1c10'], h * 1.05 + n * .1); return c, .34, 0, 0, .0015 * fbm(P, 60, 142, 2)
    return f

# Piel de pulpo con anillos que alumbran.
def anillos(tonos=('#2c1230', '#6a2a50', '#a8587a'), esc=1., luz=1.):
    def f(P, N, Z):
        p = P / esc; q = p + np.stack([fbm(p, 8, 151), fbm(p, 8, 152), fbm(p, 8, 153)], -1) * .02; d, a = puntos(q, .115, 21); r = .016 + .016 * a; an = np.exp(-((d - r) / .0042) ** 2) * (a > .3); n = fbm(p, 6, 154); w = fbm(p, 26, 155, 3); e, _ = puntos(p, .02, 22); c = lin(tonos, n * .9 + .46 + w * .25 - N[:, 1] * .08); c = mez(c, hexa(tonos[0]) * .5, np.exp(-(d / (r + .012)) ** 4) * (a > .3) * .8); c = mez(c, hexa('#3ad8ff'), an * .95)
        return c, .2 + .14 * w, an * luz, 0, (.0032 * (1 - ps(.002, .009, e)) + .004 * fbm(q, 11, 157, 2) + .002 * an) * esc
    return f

def percebe(P, N, Z): n = fbm(P, 20, 101); h = np.clip(1 - np.abs(fbm(P, 34, 102, 2)) * 4, 0, 1); return lin(['#5d5a4c', '#a79f8c', '#d8d2c0'], n * .7 + .5 + .2 * h), .8, 0, 0, .004 * h
def yema(luz=1., tonos=('#ff9a1a', '#ffc83a', '#fff0a0')):
    def f(P, N, Z): n = fbm(P, 9, 111); return lin(tonos, n + .5), .12, luz * (.75 + .5 * n), 0, .003 * fbm(P, 14, 112, 2)
    return f
