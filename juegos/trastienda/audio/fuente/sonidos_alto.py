"""Los sonidos del hotel y de la fiesta: las mismas fuentes que sonidos.py (ORIGEN.md).
   python sonidos_alto.py <carpeta con los dos paquetes de npm abiertos>
   → ../alto.mp3 + .json. Los que empiezan con `l_` se repiten: traen medio segundo de más a cada lado."""
from taller import * # noqa: F403
E = {}
A = np.random.default_rng
def ruido(d, s): return A(s).normal(size=int(d * SR))
def t_(d): return np.arange(int(d * SR)) / SR
def lento(n, s, a, b, hz): p = A(s).uniform(a, b, int(n / SR * hz) + 3); return np.interp(np.arange(n) / SR * hz, np.arange(len(p)), p) # vaivén irregular
def parciales(l, d): t = t_(d); return sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / c) for i, (f, a, c) in enumerate(l)) # (tono, volumen, segundos que dura)
def pasos(n, sep=.3): x = lee(n); p = [i for i in golpes(x, sep, .06) if .12 * SR < i < len(x) - .5 * SR]; print(n, len(p)); return [norma(bordes(x[i - int(.04 * SR):i + int(.30 * SR)], .008, .12)) for i in p]
tab, alf, hor = pasos('Footsteps-Floorboards'), pasos('Footsteps-Carpet-Boots'), pasos('Footsteps-Concrete-Corridor')
D = lambda l, i: l[i % len(l)]
cr, tela, tela2, madera = lee('Door-Creak-Short'), recorta(lee('foley-fabric-slide')), recorta(lee('foley-fabric-touch')), recorta(lee('foley-wood-touch'))
papel, papel2, plas = recorta(lee('foley-paper-slide')), recorta(lee('foley-paper-touch')), recorta(lee('foley-plastic-touch'))
sordo = norma(filtra(lee('impact-heavy-soft'), hi=300)); grave = norma(filtra(lee('impact-deep-hard'), hi=260))

# --- el hotel: relojes, maletas, roperos, ascensor
tr = recorta(lee('mechanical-ratchet-light')); tp = recorta(lee('mechanical-ratchet-heavy'))
for i in range(3): E[f'cuerda{i}'] = norma(mezcla((norma(tasa(tr, .82 + .05 * i)), .8, 0), (norma(filtra(tasa(tp, 1.05 + .06 * i), hi=5000)), .45, .04), (norma(filtra(tasa(cr, 1.5)[:int(.5 * SR)], 500, 5000)), .10, .1))) * .7
E['engrana'] = norma(mezcla((norma(recorta(lee('mechanical-latch-heavy'))), .8, 0), (norma(parciales([(1480, .6, .25), (2210, .4, .2), (3170, .3, .12)], .6)), .16, .02), (sordo, .5, .02)))
def gong(d=5.5): return norma(filtra(mezcla((norma(parciales([(174, .9, 2.6), (262, .45, 2.0), (349, 1, 1.9), (418, .5, 1.5), (523, .35, 1.1), (701, .3, .8), (1046, .18, .4), (1570, .12, .2)], d)), 1, 0), (norma(filtra(lee('impact-light-hard'), hi=2200)), .25, 0)), lo=90))
E['gong'] = bordes(gong(), .002, .8) * .85
ck = lee('Detail-Clock-Ticking'); g = golpes(ck, .3, .25); print('tictac', len(g), len(ck) / SR)
tic = [norma(filtra(bordes(ck[max(0, i - 500):i + int(.12 * SR)], .004, .06), lo=250)) for i in g[2:6]]; c = np.zeros(int(9 * SR))
for k in range(8): x = tasa(D(tic, k), .80 if k % 2 else .88); i = int(k * SR); c[i:i + len(x)] += x * (1 if k % 2 else .8); y = filtra(D(tab, 3), hi=500)[:int(.1 * SR)]; c[i:i + len(y)] += y * .25
E['l_reloj'] = np.concatenate([c[int(7.5 * SR):8 * SR], c[:8 * SR], c[:int(.5 * SR)]]) * .6      # un segundo por golpe, y calza al repetirse
E['arranca'] = norma(mezcla((D(tic, 0), .5, .2), (D(tic, 1), .6, 1.2), (gong(3.6), .5, .35), (D(tic, 0), .5, 2.2), (norma(filtra(tasa(cr, .5), 90, 1600))[:int(1.2 * SR)], .15, 0)))
E['mariposa'] = norma(mezcla((norma(recorta(lee('mechanical-lock-light'))), .8, 0), (norma(tasa(tr, 1.1))[:int(.4 * SR)], .5, .25), (norma(parciales([(2350, .6, .1), (3720, .4, .08)], .3)), .18, .02))) * .8
lt = recorta(lee('click-latch-firm')); E['maleta'] = norma(mezcla((norma(lt), .7, 0), (norma(tasa(lt, 1.06)), .7, .16), (norma(filtra(tasa(cr, 1.25), 300, 4500))[:int(.5 * SR)], .3, .3), (norma(filtra(tasa(tela, .8), hi=5000)), .3, .35))) * .8
for i in range(2): E[f'ropa{i}'] = norma(mezcla((norma(filtra(tasa(tela, .8 + .15 * i), 150, 6000)), .8, 0), (norma(filtra(tasa(tela2, .7), hi=3500)), .5, .22 + .1 * i), (norma(filtra(tasa(papel, .8), hi=4000)), .15, .15))) * .6
pu = recorta(lee('Door-Wood-Open-Close')); E['pomo'] = norma(mezcla((norma(filtra(recorta(lee('click-latch-medium')), hi=5000)), .7, 0), (norma(filtra(madera, hi=2500)), .4, .05))) * .6
E['ropero'] = norma(mezcla((norma(filtra(tasa(cr, 1.05), 200, 3200))[:int(.5 * SR)], .28, 0), (norma(filtra(tasa(pu[-int(.9 * SR):], 1.1), hi=4200)), .9, .22), (norma(filtra(D(tab, 5), hi=700)), .6, .34))) * .8
gt, gs = recorta(lee('foley-glass-touch')), recorta(lee('foley-glass-slide'))
E['espejo0'] = norma(mezcla((norma(filtra(D(alf, 2), hi=900)), .8, 0), (norma(tasa(gt, .8)), .45, .01), (norma(filtra(madera, hi=3000)), .4, .13))) * .8; E['espejo1'] = norma(mezcla((norma(filtra(D(alf, 4), hi=900)), .6, 0), (norma(tasa(gt, .95)), .35, .01))) * .6
def din(f, d): return norma(parciales([(f, 1, d * .45), (f * 2.01, .5, d * .3), (f * 2.76, .32, d * .2), (f * 5.4, .2, d * .08), (f * 8.1, .1, d * .04)], d))
E['ascensor'] = norma(mezcla((din(1175, 2.2), .55, 0), (norma(filtra(lee('mechanical-slider-heavy'), hi=3500)), .8, .7), (norma(filtra(tasa(lee('Mid-Rain-Indoor-Cabin-Roof')[SR:SR * 3], .5), 40, 220)) * env(4 * SR, (0, 0), (.3, 1), (1, 0)), .3, .4), (sordo, .8, 1.5)))
E['vigas'] = norma(mezcla((norma(filtra(tasa(cr, .45), 90, 1300))[:int(1.6 * SR)], .7, 0), (norma(filtra(lee('Wood-Crack'), hi=1800)), .3, .7))) * .6

# --- el Botones: charol, tela que cruje, campanilla
for i in range(5): E[f'charol{i}'] = norma(mezcla((norma(filtra(tasa(D(tab, i * 2), 1.05), lo=90, hi=4500)), .8, 0), (norma(filtra(tasa(cr, 2.3 + .2 * i)[:int(.16 * SR)], 900, 6000)) * env(int(.16 * SR) if len(tasa(cr, 2.3 + .2 * i)) > .16 * SR else 1, (0, 0), (.3, 1), (1, 0)), .13, .06)))
def costura(d, s, f0): # hilo grueso que corre por la tela: muchos tirones chicos, cada vez más seguidos
    r = A(s); n = int(d * SR); p = np.zeros(n); t = .02
    while t < d - .05: i = int(t * SR); p[i:i + 60] += np.hanning(60) * r.uniform(.3, 1); u = t / d; t += r.uniform(.6, 1.4) / np.interp(u, [0, .5, 1], [f0, f0 * 2.6, f0 * 1.2])
    y = sum(reson(p, f, b) * v for f, b, v in ((520, 120, 1), (1350, 220, .8), (2900, 500, .5))); return norma(mezcla((norma(y), .8, 0), (norma(filtra(tasa(tela, .55), 200, 3500))[:n], .4, 0)))
E['costura0'] = costura(1.5, 21, 26) * .6; E['costura1'] = costura(.8, 22, 48) * .7
E['campanilla'] = norma(mezcla((din(2093, 1.6), .8, 0), (din(2093, 1.6), .6, .13), (din(2093, 1.9), 1, .26))) * .9
bt = [norma(filtra(tasa(plas, 1.2 + .12 * k), lo=600)) for k in range(5)]; r = A(31)
E['hatrapa'] = norma(mezcla((norma(filtra(lee('boom-hit-strong'), hi=500)), .9, 0), (costura(1.3, 23, 60), .7, .05), *[(D(bt, k), r.uniform(.12, .35), .25 + r.uniform(0, .9)) for k in range(16)], (din(2093, 1.4), .30, .1), (norma(filtra(lee('reverse-whoosh-short-strong'), hi=2500)), .4, 1.2)))

# --- la fiesta: papel, velas, cajas, mantel
for i in range(2): E[f'papel{i}'] = norma(mezcla((norma(tasa(papel, .85 + .2 * i)), .7, 0), (norma(tasa(papel2, .9)), .6, .2), (norma(tasa(papel, 1.2)), .4, .34))) * .65
E['regalo'] = norma(mezcla((norma(tasa(papel, .7)), .8, 0), (norma(filtra(tasa(tela2, 1.2), lo=500)), .4, .05), (norma(tasa(papel, 1.15)), .6, .25))) * .75
E['soplido'] = norma(mezcla((soplo(.75, 620, 41, False), .8, 0), (norma(filtra(ruido(.75, 42), 300, 2600) * env(int(.75 * SR), (0, 0), (.15, 1), (.6, .5), (1, 0))), .4, 0))) * .75
E['sopla'] = norma(mezcla((E['soplido'], .9, 0), (norma(filtra(ruido(.5, 43), 900, 7000) * env(int(.5 * SR), (0, 0), (.05, 1), (.3, .3), (1, 0))), .25, .25)))
E['seapagan'] = norma(mezcla((sordo, .7, .1), (norma(filtra(tasa(lee('celebration-applause-small'), .72), 200, 2300))[:int(2.6 * SR)] * env(int(2.6 * SR), (0, 0), (.15, 1), (.5, .5), (1, 0)), .38, .35), (norma(filtra(ruido(1.6, 44), 1500, 7000) * env(int(1.6 * SR), (0, .6), (.1, 1), (1, 0))**2), .15, 0)))    # las velas, y un aplauso que nadie da
E['clava'] = norma(mezcla((norma(filtra(tasa(lee('pop-small-in'), .5), hi=1600)), .6, 0), (norma(filtra(tasa(tela2, .6), hi=1800)), .6, .02))) * .7
E['cajita0'] = norma(mezcla((norma(tasa(plas, .7)), .9, 0), (norma(tasa(plas, .85)), .5, .16), (norma(filtra(lee('move-spring'), lo=300)), .16, .02))) * .85; E['cajita1'] = norma(tasa(plas, .9)) * .55
ap = lee('celebration-applause-small'); al = np.concatenate([ap[int(.3 * SR):int(1.5 * SR)]] * 8)[:int(8 * SR)]; ch = norma(np.tanh(norma(filtra(al, 650, 3400), 1) * 2.4), 1) * (.75 + .25 * np.sin(2 * np.pi * 5.1 * t_(len(al) / SR)[:len(al)]))
E['l_aplausos'] = norma(lazo(ch + .10 * norma(filtra(np.tile(tasa(tr, 1.4), 40)[:len(ch)], lo=900), 1), 5.5), .5)       # aplauso de parlante chico, con la cuerda andando
E['mantel'] = norma(mezcla((norma(filtra(tasa(tela, .62), hi=4500)), .9, 0), (norma(filtra(tasa(tela2, .5), hi=1800)), .5, .28), (norma(filtra(D(tab, 1), hi=500)), .3, .45))) * .75
cn = t_(1.3); f0 = np.interp(cn, [0, .08, .9, 1.3], [290, 392, 384, 250]); ph = 2 * np.pi * np.cumsum(f0) / SR; cq = np.tanh(sum(np.sin(ph * k) / k**.6 for k in range(1, 12)) * .8) * env(len(cn), (0, 0), (.05, 1), (.75, .8), (1, 0))
E['corneta'] = norma(filtra(cq, 300, 2600)) * .5   # un espantasuegras, lejos

# --- el Animador: goma, aire y un tarareo sin boca
zap = lambda i: norma(mezcla((norma(filtra(tasa(D(hor, i * 2), .62), hi=1500)), .9, 0), (norma(filtra(tasa(plas, .5), hi=1800)), .3, .05)))
def chirri(d, fs, s, amp=.35): # dos gomas que se frotan: el tono salta a tirones
    n = int(d * SR); r = A(s); f = np.interp(np.arange(n) / n, np.linspace(0, 1, len(fs)), fs) * (1 + .05 * lento(n, s, -1, 1, 34)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.sign(np.sin(ph)) * .4 + np.sin(ph) + .5 * np.sin(2 * ph + 1); y *= (.35 + .65 * lento(n, s + 1, 0, 1, 40)); return norma(filtra(y + amp * r.normal(size=n), 260, 5200))
for i in range(5): E[f'zapaton{i}'] = norma(mezcla((zap(i), .9, 0), (bordes(chirri(.13, [620 + 60 * i, 1050 + 50 * i], 50 + i), .02, .06), .12, .09)))
for i in range(3): d = .55 + .05 * i; n = int(d * SR); E[f'infla{i}'] = norma(mezcla((norma(filtra(ruido(d, 60 + i), 500, 5000) * env(n, (0, 0), (.2, 1), (.7, .9), (1, 0))), .7, 0), (chirri(d, [380 + 120 * i, 560 + 170 * i], 63 + i) * env(n, (0, 0), (.4, .7), (.9, 1), (1, 0)), .45, 0))) * .75
E['goma0'] = bordes(chirri(1.0, [310, 420, 360, 300], 71), .1, .3) * .5; E['goma1'] = bordes(chirri(.6, [420, 700, 560], 72), .06, .2) * .6
n = int(1.5 * SR); E['chillido'] = norma(mezcla((chirri(1.5, [700, 1500, 1650, 1400, 1750], 73, .2) * env(n, (0, 0), (.08, 1), (.8, .8), (1, 0)), .8, 0), (chirri(1.5, [1040, 2200, 2450, 2100, 2600], 74, .2) * env(n, (0, 0), (.15, 1), (1, 0)), .4, .02), (grave, .6, 0), (norma(filtra(lee('reverse-whoosh-short-strong'), hi=4000)), .3, 0))) * .9
n = int(2.4 * SR); bl = np.interp(np.arange(n) / n, [0, .3, .8, 1], [190, 150, 95, 40]) * (1 + .12 * lento(n, 75, -1, 1, 22)); pf = np.maximum(0, np.sin(2 * np.pi * np.cumsum(bl) / SR))**3
E['desinfla'] = norma(filtra(pf * (1 + .5 * ruido(2.4, 76)) + .10 * ruido(2.4, 77), 200, 4200) * env(n, (0, 0), (.04, 1), (.6, .7), (1, 0))) * .8
po = np.zeros(int(.5 * SR)); po[:int(.012 * SR)] = A(78).normal(size=int(.012 * SR)); E['revienta'] = norma(mezcla((norma(po), 1, .42), (norma(lee('celebration-popper'))[:int(.6 * SR)], .5, .42), (chirri(.42, [900, 2300], 79) * env(int(.42 * SR), (0, .3), (1, 1)), .45, 0), (norma(filtra(lee('boom-hit-strong'), hi=500)), .9, .43), (norma(filtra(lee('reverse-whoosh-short-strong'), hi=2500)), .4, 1.5)))
# «Cumpleaños feliz» (de dominio público), lento, sin letra y un poco bajo de tono
SOL = [(0, .75), (0, .25), (2, 1), (0, 1), (5, 1), (4, 2), (0, .75), (0, .25), (2, 1), (0, 1), (7, 1), (5, 2), (0, .75), (0, .25), (12, 1), (9, 1), (5, 1), (4, 1), (2, 2), (10, .75), (10, .25), (9, 1), (5, 1), (7, 1), (5, 2.6)]
pul, tot = .74, sum(d for _, d in SOL); n = int(tot * pul * SR) + SR * 2; f, a, t = np.zeros(n), np.zeros(n), 0.0; r = A(81)
for s, d in SOL:
    i, j = int(t * SR), int((t + d * pul) * SR); f[i:j] = 116 * 2 ** ((s + r.normal(0, .16)) / 12); m = j - i; a[i:j] = np.interp(np.arange(m) / m, [0, .07 / d, .7, .93, 1], [.0, 1, .85, .35, 0]); t += d * pul
f[f == 0] = 116; f = filtra(f - 116, hi=7, o=1) + 116; tt = np.arange(n) / SR; f *= 1 + .011 * np.sin(2 * np.pi * 4.7 * tt) * lento(n, 82, .2, 1, 1.5) - .012 * lento(n, 83, 0, 1, .4); ph = np.cumsum(f) / SR; gl = np.exp(-((ph % 1) / .16)**2) + .02 * r.normal(size=n)
h = reson(gl, 235, 70) + .28 * reson(gl, 980, 160) + .15 * reson(gl, 2150, 260); h = norma(filtra(h, 95, 3000), 1) * a + .035 * norma(filtra(ruido(n / SR + .01, 84)[:n], 400, 2600), 1) * a; h = .8 * h + .35 * norma(reson(h, 640, 40), 1) * a.max()   # la resonancia de adentro del globo
E['l_tarareo'] = norma(np.concatenate([np.zeros(int(.5 * SR)), h, np.zeros(int(.5 * SR))]), .6)

tira, ix, t = [], {}, 0
for k, x in E.items():
    x = np.asarray(x); x = x if k[:2] == 'l_' else bordes(x, .002, .015); s = np.zeros(int(.05 * SR)); ix[k] = [round((t + len(s)) / SR, 4), round(len(x) / SR, 4)]; tira += [s, x, s]; t += len(x) + 2 * len(s)
mp3(np.concatenate(tira), 'alto.mp3', '64k'); json.dump(ix, open(os.path.join(AQUI, '../alto.json'), 'w'), separators=(',', ':'))
print(len(E), 'sonidos', round(t / SR, 1), 's', os.path.getsize(os.path.join(AQUI, '../alto.mp3')) // 1024, 'KB')
