"""Los sonidos de La cumbre: las mismas fuentes que sonidos.py (ORIGEN.md) y un canto propio.
   python sonidos_nieve.py <carpeta con los dos paquetes de npm abiertos>
   → ../nieve.mp3 + .json. Los que empiezan con `l_` se repiten: traen medio segundo de más a cada lado."""
from taller import * # noqa: F403
E = {}
A = np.random.default_rng
def ruido(d, s): return A(s).normal(size=int(d * SR))
def t_(d): return np.arange(int(d * SR)) / SR
def lento(n, s, a, b, hz): # un azar que cambia `hz` veces por segundo, sin saltos
    p = A(s).uniform(a, b, int(n / SR * hz) + 4); x = np.arange(n) / SR * hz; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); return p[i] * (1 - f) + p[i + 1] * f
def cortos(x, i, d, a=.004, b=.08): return bordes(x[i:i + int(d * SR)], a, b)

# --- nieve seca: se quiebra en muchos granitos, con el peso debajo
grano = [norma(lee('Footsteps-Grass-Boots')), norma(lee('Rubble-Debris-Crash'))]; gp = [i for i in golpes(grano[0], .3, .08) if i < len(grano[0]) - SR // 2]
def nieve(d, s, fino, peso, dens=1500):
    r = A(s); n = int(d * SR); x = np.zeros(n); en = env(n, (0, 0), (.10, .75), (.24, 1), (.42, .5), (.60, .62), (.80, .22), (1, 0))
    for u in r.uniform(0, 1, int(dens * d)):
        i = int(u * n); m = int(r.uniform(.0006, .0042) * SR); f = r.uniform(900, 5200) * fino
        if i + m < n: x[i:i + m] += np.sin(2 * np.pi * f * np.arange(m) / SR + r.uniform(0, 6)) * np.exp(-np.arange(m) / m * 4) * r.exponential(.5) * en[i]
    a = filtra(r.normal(size=n), 700, 4200) * en ** 1.5 * .30; k = gp[s % len(gp)]; g = norma(filtra(tasa(cortos(grano[0], max(0, k - 900), d * 1.0), .82), 260, 5200))[:n]
    b = filtra(r.normal(size=n), 45, 190) * env(n, (0, 0), (.12, 1), (.4, .35), (1, 0)); y = norma(x) * .62 + norma(a) * .34 + norma(b) * peso; y[:len(g)] += g * .28; return norma(bordes(filtra(y, hi=6800), .006, .06))
for i in range(6): E[f'n_pie{i}'] = nieve(.46 + .02 * (i % 3), 10 + i, .9 + .05 * (i % 3), .42)
for i in range(4): E[f'n_corre{i}'] = nieve(.30, 30 + i, 1.05, .62, 2100)
for i in range(4): E[f'n_lento{i}'] = nieve(.62, 40 + i, .82, .22, 1100) * .8

# --- plumas: tela suave en capas, y las cañas que se tocan
tela, tela2, papel = recorta(lee('foley-fabric-slide')), recorta(lee('foley-fabric-touch')), recorta(lee('foley-paper-slide'))
def plumas(d, s, lleno=1.0):
    r = A(s); n = int(d * SR); o = np.zeros(n + SR * 2)
    for k in range(int(9 * d * lleno) + 3):
        y = norma(tasa(tela if r.random() < .6 else tela2, r.uniform(.5, .95))); i = int(r.uniform(0, max(.02, d - .3)) * SR); y = y[:len(o) - i]; o[i:i + len(y)] += y * r.uniform(.2, .8)
    for k in range(int(60 * d * lleno)):
        i = int(r.uniform(0, d * .95) * SR); m = int(.004 * SR); o[i:i + m] += np.sin(2 * np.pi * r.uniform(1800, 4200) * np.arange(m) / SR) * np.exp(-np.arange(m) / 40) * r.exponential(.10)
    return norma(filtra(o[:n], 130, 5200) * env(n, (0, 0), (.18, .8), (.5, 1), (.8, .5), (1, 0)))
for i in range(4): E[f'pluma{i}'] = plumas(1.1 + .2 * i, 60 + i) * .8
E['abraza'] = norma(mezcla((plumas(2.2, 70, 1.8), .9, 0), (norma(filtra(tasa(papel, .5), 160, 1600))[:int(1.2 * SR)], .25, .3), (norma(filtra(ruido(.5, 71), 40, 160) * env(int(.5 * SR), (0, 0), (.2, 1), (1, 0))), .5, .55)))
E['sacude'] = norma(mezcla(*[(plumas(.34, 80 + k, 2.4), .9 - .05 * k, .13 * k) for k in range(7)]))
E['capa'] = norma(mezcla(*[(norma(filtra(tasa(tela, .45 + .08 * k), 70, 1500)), .6, .22 * k) for k in range(4)])) * .7

# --- el cuello, el pico y el aire que echa algo muy grande
cr, mad = norma(lee('Door-Creak-Short')), norma(lee('Wood-Crack'))
for i in range(3): y = filtra(tasa(cr, .34 + .06 * i), 60, 900); n = min(len(y), int(1.5 * SR)); E[f'cuello{i}'] = norma(y[:n] * (.35 + .65 * (lento(n, 90 + i, 0, 1, 14) > .45)) * env(n, (0, 0), (.2, 1), (.8, .6), (1, 0)))
def toc(f, s, d=.09): n = int(d * SR); q = np.arange(n) / SR; return np.sin(2 * np.pi * f * q) * np.exp(-q * 70) + .6 * np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q * 110) + .25 * filtra(A(s).normal(size=n), 1200, 5000) * np.exp(-q * 260)
E['pico0'] = norma(mezcla((toc(410, 1), 1, 0), (toc(360, 2), .5, .12)))
E['pico1'] = norma(mezcla(*[(toc(380 + 25 * (k % 3), 3 + k), .35 + .65 * np.sin(np.pi * (k + 1) / 16), .062 * k + .004 * (k % 2)) for k in range(15)]))
def huesudo(d, s, hz): # el callado: chasquidos secos en la garganta, cada vez más lentos
    r = A(s); o = np.zeros(int((d + .3) * SR)); t = 0.0
    while t < d: y = toc(r.uniform(170, 240), int(t * 999), .06); i = int(t * SR); o[i:i + len(y)] += y * r.uniform(.4, 1); t += (1 / hz) * (1 + 2.2 * (t / d) ** 2) * r.uniform(.85, 1.2)
    return norma(filtra(o, 90, 2600))
for i in range(2): E[f'mudo{i}'] = huesudo(1.5 + .5 * i, 100 + i, 17 - 3 * i)
for i in range(2): E[f'resopla{i}'] = norma(mezcla((voz(2.4, (52, 60, 44), ((280, 620, 1900), (380, 760, 2100), (240, 560, 1700)), .86, .25, 110 + i) * env(int(2.4 * SR), (0, 0), (.3, 1), (.7, .6), (1, 0)), 1, 0), (soplo(2.2, 330, 112 + i, i == 0), .20, .05)))
E['grune'] = norma(filtra(voz(1.5, (74, 96, 70), ((330, 780, 1900), (460, 980, 2300), (300, 700, 1800)), .35, .3, 115), 50, 2600) * (.45 + .55 * (np.sin(2 * np.pi * np.cumsum(np.interp(np.linspace(0, 1, int(1.5 * SR)), [0, 1], [21, 14])) / SR) > -.2)))
def chilla(d, fs, s): n = int(d * SR); f = np.interp(np.arange(n) / n, np.linspace(0, 1, len(fs)), fs) * (1 + .05 * lento(n, s, -1, 1, 70)); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(k * ph + k) / k ** .7 for k in range(1, 9)); return norma(np.tanh(1.6 * filtra(y * (.45 + .55 * lento(n, s + 1, 0, 1, 90)) + .7 * filtra(A(s + 2).normal(size=n), 1200, 6500), 350, 7000)) * env(n, (0, 0), (.04, 1), (.6, .85), (1, 0)))
E['toma'] = norma(mezcla((norma(filtra(lee('boom-hit-strong'), hi=420)), .8, 0), (chilla(1.25, (520, 1180, 1330, 940, 610), 120), .8, .03), (chilla(1.1, (311, 640, 700, 420), 124), .55, .06), (plumas(1.3, 128, 3), .7, 0), (E['pico1'], .5, .95)))
E['lejos'] = norma(filtra(mezcla((chilla(1.5, (300, 420, 395, 280), 130) * env(int(1.5 * SR), (0, 0), (.3, 1), (1, 0)), .8, 0), (chilla(1.2, (270, 350, 300), 133) * env(int(1.2 * SR), (0, 0), (.3, 1), (1, 0)), .5, 1.7)), 200, 1300))

# --- el viento. El que siempre está, el que silba en las piedras y el blanco
W, G2 = lee('Bed-Wind'), lee('Wind-Gust-Corridor')
def sopla(d, s, lo, hi, hz, amp): # un ruido cuya boca se abre y se cierra
    n = int(d * SR); x = A(s).normal(size=n); a = lento(n, s + 1, 0, 1, hz); return norma(sum(filtra(x, lo * (hi / lo) ** (k / 4), lo * (hi / lo) ** ((k + 1) / 4), 1) * (1 - amp + amp * np.clip(1 - np.abs(a * 4 - k - .5) * .55, 0, 1)) * (.8 ** k) for k in range(4)))
def silbido(d, s, f0, f1): n = int(d * SR); f = lento(n, s, f0, f1, .5) * (1 + .012 * lento(n, s + 2, -1, 1, 6)); x = A(s + 3).normal(size=n); w = 2 * np.pi * np.cumsum(f) / SR; am = lento(n, s + 1, 0, 1, .6) ** 2; b = filtra(x, hi=26); c = filtra(A(s + 4).normal(size=n), hi=26); return norma((b * np.sin(w) + c * np.cos(w)) * am)
def larga(x, d): k = int(np.ceil((d + 1.2) * SR / len(x))); return norma(np.tile(x, k))[:int((d + 1.2) * SR)]
E['l_viento'] = norma(lazo(mezcla((sopla(13.2, 140, 70, 900, .35, .75), .9, 0), (filtra(larga(W, 12), 90, 2400), .55, 0), (silbido(13.2, 144, 420, 640), .10, 0))[:int(13.2 * SR)], 12), .75)
E['l_silba'] = norma(lazo(norma(mezcla((silbido(11.2, 150, 520, 880), 1, 0), (silbido(11.2, 156, 780, 1240), .45, 0), (sopla(11.2, 160, 300, 2200, .6, .9), .22, 0))), 10), .7)
E['l_blanco'] = norma(np.tanh(1.5 * lazo(mezcla((sopla(13.2, 170, 55, 2600, .9, .6), 1, 0), (sopla(13.2, 174, 30, 150, .7, .5), .9, 0), (filtra(larga(G2, 12), 80, 4000), .5, 0), (silbido(13.2, 178, 330, 560), .25, 0), (filtra(ruido(13.2, 182), 3200, 8000) * (.2 + .8 * lento(int(13.2 * SR), 183, 0, 1, 5)), .035, 0))[:int(13.2 * SR)], 12)), .85)
x = norma(filtra(larga(G2, 5), 60, 3000))[:int(5 * SR)]; E['llega'] = norma(mezcla((x * env(len(x), (0, 0), (.55, .5), (.85, 1), (1, 0)), .6, 0), (sopla(5, 186, 40, 1800, .8, .3) * env(5 * SR, (0, .02), (.6, .4), (.88, 1), (1, 0)), 1, 0), (norma(filtra(lee('Thunder-Distant-Rumble'), hi=220))[:4 * SR], .7, .3)))
# debajo de las plumas: el viento lejos, un cuerpo que respira y un corazón que no es el tuyo
n = int(13.2 * SR); q = np.arange(n) / SR; resp = np.clip(np.sin(2 * np.pi * q / 6), 0, 1) ** 1.5; sale = np.clip(np.sin(2 * np.pi * q / 6 + np.pi * 1.05), 0, 1) ** 1.2; co = np.zeros(n)
for k in range(13):
    for a, v, f in ((0, 1, 44), (.34, .6, 52)): i = int((k * 1.0 + .2 + a) * SR); m = min(int(.3 * SR), n - i); co[i:i + m] += (np.sin(2 * np.pi * f * np.arange(m) / SR) * np.exp(-np.arange(m) / SR * 17) * v if m > 0 else 0)
E['l_abrigo'] = norma(lazo(norma(filtra(sopla(13.2, 190, 40, 260, .4, .5), hi=230)) * .34 + norma(filtra(ruido(13.2, 194), 180, 620)) * resp * .16 + norma(filtra(ruido(13.2, 195), 110, 420)) * sale * .24 + co * .62, 12), .8)
E['silencio'] = norma(sopla(3.5, 198, 50, 1500, 1, .4) * env(int(3.5 * SR), (0, 1), (.12, .5), (.4, .1), (1, 0))) # el viento se corta de golpe
E['cruje'] = norma(mezcla((norma(filtra(tasa(mad, .5), hi=1800)), .8, 0), (norma(filtra(lee('Boom-Low-Distant'), hi=240))[:int(2.2 * SR)], .7, .05), *[(norma(filtra(tasa(mad, .8 + .1 * k), 500, 3500)), .15, .3 + .17 * k) for k in range(4)]))
E['puertan'] = norma(mezcla((norma(tasa(recorta(lee('mechanical-lock-heavy')), .8)), .8, 0), (norma(filtra(tasa(cr, .6), 90, 2600))[:int(1.8 * SR)], .5, .45), (norma(filtra(recorta(lee('Door-Metal-Slam')), hi=1400)), .35, .4)))

# --- el canto: cuatro gargantas cansadas y una melodía propia, sin palabras, en una cinta gastada
P = 60 / 54; MEL = [(57, 2), (60, 1), (58, 1), (57, 3), (None, 1), (55, 2), (57, 1), (53, 1), (52, 3), (None, 1), (57, 2), (60, 1), (62, 1), (64, 2.5), (62, .5), (None, 1), (60, 1), (58, 1), (57, 1), (56, 1), (57, 3), (None, 1)]
TOT = sum(d for _, d in MEL) * P; n = int((TOT + 1.4) * SR); VOC = {'m': ((250, 60, 1), (1100, 160, .05), (2300, 260, .03)), 'u': ((310, 80, 1), (760, 110, .30), (2350, 220, .05)), 'o': ((430, 90, 1), (820, 120, .55), (2500, 240, .08))}
def garganta(oct_, quinta, atraso, s, vol):
    r = A(s); f0 = np.zeros(n); amp = np.zeros(n); abre = np.zeros(n); t = atraso; ult = MEL[0][0]
    for k, (m, d) in enumerate(MEL):
        i, j = int(t * SR), min(n, int((t + d * P) * SR)); L = j - i; t += d * P
        if L <= 0: break
        h = ult if m is None else m; u = np.arange(L) / SR; gl = np.clip(u / r.uniform(.16, .34), 0, 1); gl = gl * gl * (3 - 2 * gl); f0[i:j] = ult + (h - ult) * gl - .35 * np.exp(-u * 7) * (m is not None); ult = h
        if m is not None: fin = MEL[(k + 1) % len(MEL)][0] is None; amp[i:j] = np.minimum(1, .35 + u / .22) * (np.clip((L / SR - u) / .9, 0, 1) ** .8 if fin else 1) * (1 - .25 * u / (L / SR)) ; abre[i:j] = np.sin(np.pi * np.clip(u / (L / SR), 0, 1)) * (.35 + .65 * (d >= 2))
    f0[f0 == 0] = MEL[0][0]; k = np.hanning(int(.05 * SR)); amp = np.convolve(amp, k / k.sum(), 'same'); abre = np.convolve(abre, k / k.sum(), 'same')
    q = np.arange(n) / SR; hz = 440 * 2 ** ((f0 + oct_ + quinta - 69 + .16 * lento(n, s + 1, -1, 1, .7) + .10 * np.sin(2 * np.pi * (4.3 + .3 * (s % 3)) * q) * abre + .05 * lento(n, s + 2, -1, 1, 11)) / 12); ph = 2 * np.pi * np.cumsum(hz) / SR; o = np.zeros(n); G = lambda f, v: sum(g / (1 + ((f - c) / b) ** 2) for c, b, g in VOC[v])
    for h in range(1, 26):
        f = hz * h; w = np.clip((4200 - f) / 800, 0, 1)
        if w.max() <= 0: break
        o += np.sin(h * ph + s * h) * h ** -1.05 * w * (G(f, 'm') * (1 - abre) + G(f, 'o' if s % 2 else 'u') * abre)
    aire = sum(reson(r.normal(size=n), c, b) * g for c, b, g in ((420, 200, 1), (1300, 500, .5), (2900, 900, .35))); return (norma(o) * (.86 + .14 * lento(n, s + 3, -1, 1, 17)) + .05 * norma(aire)) * amp * vol
co = garganta(0, 0, 0, 201, 1) + garganta(0, 0, .07, 202, .75) + garganta(-12, 0, .03, 203, .8) + garganta(0, -5, .11, 204, .42)
co += .20 * lento(n, 206, .5, 1, .3) * garganta(-12, -7, .05, 207, 1)
eco = np.zeros(n); [eco.__iadd__(np.concatenate([np.zeros(int(d * SR)), filtra(co, hi=1500)])[:n] * v) for d, v in ((.11, .30), (.19, .24), (.31, .17), (.47, .10))]; co = co + eco
i = int(TOT * SR); c2 = co[:i + int(1.2 * SR)]; w = np.arange(len(c2)) + .0032 * SR * np.sin(2 * np.pi * np.arange(len(c2)) / i * 13) + .0007 * SR * np.sin(2 * np.pi * np.arange(len(c2)) / i * 161); c2 = np.interp(w, np.arange(len(c2)), c2) # la cinta patina
E['l_canto'] = norma(lazo(norma(filtra(np.tanh(1.7 * norma(c2, 1)), 95, 2900)) + .010 * filtra(A(209).normal(size=len(c2)), 600, 5000), TOT), .85)
E['nota'] = norma(bordes(c2[int(4 * P * SR):int(7.4 * P * SR)], .25, .9)) # una sola nota larga: un pájaro que tararea encima tuyo

if __name__ == '__main__':
    tira, ix, t = [], {}, 0
    for k, x in E.items():
        x = np.asarray(x); x = x if k[:2] == 'l_' else bordes(x, .002, .015); s = np.zeros(int(.05 * SR)); ix[k] = [round((t + len(s)) / SR, 4), round(len(x) / SR, 4)]; tira += [s, x, s]; t += len(x) + 2 * len(s)
    mp3(np.concatenate(tira), 'nieve.mp3', '64k'); json.dump(ix, open(os.path.join(AQUI, '../nieve.json'), 'w'), separators=(',', ':'))
    print(len(E), 'sonidos', round(t / SR, 1), 's', os.path.getsize(os.path.join(AQUI, '../nieve.mp3')) // 1024, 'KB', 'malos:', [k for k, x in E.items() if not np.isfinite(x).all() or np.abs(x).max() < .1])
