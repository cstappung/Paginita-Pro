"""Los sonidos de los túneles y las piscinas: las mismas fuentes que sonidos.py (ORIGEN.md).
   python sonidos_hondo.py <carpeta con los dos paquetes de npm abiertos>
   → ../hondo.mp3 + .json. Los que empiezan con `l_` se repiten: traen medio segundo de más a cada lado."""
from taller import * # noqa: F403
E = {}
A = np.random.default_rng
def ruido(d, s): return A(s).normal(size=int(d * SR))
def t_(d): return np.arange(int(d * SR)) / SR
def cola(x, d): return np.concatenate([x, np.zeros(int(d * SR))])
def largo(x, d): return np.tile(x, int(np.ceil(d * SR / len(x))))[:int(d * SR)]
def lento(n, s, a, b, hz): p = A(s).uniform(a, b, int(n / SR * hz) + 3); return np.interp(np.arange(n) / SR * hz, np.arange(len(p)), p) # vaivén irregular

# --- pisadas: hormigón, azulejo y agua
ho = lee('Footsteps-Concrete-Corridor'); p = [i for i in golpes(ho, .3, .06) if .12 * SR < i < len(ho) - .5 * SR]; print('pisadas en hormigón', len(p))
hor = [norma(bordes(ho[i - int(.05 * SR):i + int(.34 * SR)], .008, .14)) for i in p]; H = lambda i: hor[i % len(hor)]
moj = lambda s, lo=500, hi=2600: norma(filtra(ruido(.13, s), lo, hi) * env(int(.13 * SR), (0, 0), (.12, 1), (.35, .25), (.5, .6), (1, 0))**2, 1)
for i in range(6): E[f't_pie{i}'] = H(i) * .8
for i in range(4):
    E[f't_charco{i}'] = mezcla((H(i + 6), .5, 0), (moj(i, 700, 5200), .34, .05), (moj(i + 9, 500, 3600), .16, .16)); E[f't_agacha{i}'] = filtra(tasa(H(i + 3), .9), hi=1700) * .75
    E[f't_corre{i}'] = mezcla((tasa(H(i + 1), 1.1), .95, 0), (filtra(lee('impact-deep-soft'), hi=260)[:int(.2 * SR)], .25, .04))
    E[f'p_pie{i}'] = mezcla((filtra(tasa(H(i + 2), 1.32), lo=240), .5, 0), (moj(i + 30, 900, 6500), .42, .035)); E[f'p_corre{i}'] = mezcla((filtra(tasa(H(i + 4), 1.45), lo=240), .7, 0), (moj(i + 40, 900, 7500), .6, .025), (moj(i + 44, 700, 5000), .25, .11))
sp = norma(lee('props-splash')); st = norma(lee('Bed-Stream')); PB, PS = norma(lee('pop-large-bubble')), norma(lee('pop-small-bubble'))
def chapoteo(k, d, s, lo, hi, burb): # un volumen de agua que se corre: caudal con la forma de un empujón, gotas y burbujas
    r = A(s); a = int(r.uniform(0, len(st) - d * SR * 1.4 - 10)); c = norma(filtra(st[a:a + int(d * SR)], lo, hi), 1) * env(int(d * SR), (0, 0), (.12, 1), (.3, .55), (.6, .28), (1, 0)); l = [(c, .7, 0), (filtra(tasa(sp, k), hi=hi), .6, .01)]
    return norma(mezcla(*l, *[((PB if r.random() < .4 else PS) * r.uniform(.3, 1), .18, r.uniform(.04, d * .8)) for _ in range(burb)]))
for i in range(5): E[f'agua{i}'] = chapoteo(.72 + .07 * i, .62, 60 + i, 260, 4200, 4) * .8                # caminar con agua en las piernas
for i in range(3): E[f'aguac{i}'] = chapoteo(.95 + .1 * i, .5, 70 + i, 300, 8500, 5) * .95                # correr en el agua
for i in range(3): E[f'aguaq{i}'] = filtra(chapoteo(.6 + .06 * i, .8, 80 + i, 200, 1300, 2), hi=1500) * .7 # moverse despacio
def burbujas(d, n, s, k=1): r = A(s); return mezcla(*[(tasa(PB if r.random() < .5 else PS, r.uniform(.45, 1.25) * k), r.uniform(.2, 1), t) for t in np.sort(r.uniform(0, d, n))])
E['zambulle'] = norma(mezcla((chapoteo(.5, 1.3, 91, 120, 9000, 9), .9, 0), (filtra(tasa(sp, .35), hi=600), .6, .08), (filtra(burbujas(1.5, 26, 92, .7), hi=900), .5, .35)))
E['asoma'] = norma(mezcla((chapoteo(.8, 1.0, 93, 400, 9500, 8), .8, 0), (norma(filtra(lee('props-drip'), lo=300)), .22, .5))) * .85
E['burbujas'] = norma(filtra(burbujas(1.7, 24, 94), hi=1300)) * .6

# --- túneles: vapor, llaves, herramientas, bengala
va_ = filtra(ruido(9, 101), 1100, 9500); va_ = norma(va_, 1) * (.74 + .26 * lento(len(va_), 102, 0, 1, 9)); hv = norma(filtra(ruido(9, 103), 180, 900), 1) * .32
E['l_vapor'] = norma(lazo(va_ + hv, 6.5), .5)
n = int(2.6 * SR); E['seapaga'] = norma(sum(filtra(ruido(2.6, 104 + i), f, f * 5) * env(n, (0, 0 if i else .7), (.05, 1), (.25 + i * .12, .5), (1, 0))**(1.4 + i * .3) for i, f in enumerate((1500, 700, 260)))) * .8
E['bocanada'] = norma(filtra(ruido(1.1, 108), 900, 9000) * env(int(1.1 * SR), (0, 0), (.04, 1), (.3, .4), (1, 0))**1.5) * .7
cr = lee('Door-Creak-Short'); rt = lee('mechanical-ratchet-heavy'); mh = lee('Metal-Hit'); sl = recorta(lee('Door-Metal-Slam')); met = lee('cinematic-metal-massive')
for i in range(3): E[f'gira{i}'] = norma(mezcla((filtra(tasa(cr, .42 + .06 * i)[:int(.95 * SR)], 110, 3000) * env(int(.95 * SR), (0, 0), (.2, 1), (.8, .7), (1, 0)), .8, 0), (norma(filtra(tasa(recorta(rt), .7), hi=2600)), .25, .1 + .1 * i))) * .75
E['llave'] = norma(mezcla((norma(filtra(tasa(cr, .33)[:int(1.3 * SR)], 90, 2400)), .7, 0), (norma(tasa(mh, .55)), .8, .95), (norma(filtra(lee('impact-deep-hard'), hi=400)), .6, .97), (E['seapaga'], .7, 1.0)))
E['callan'] = norma(mezcla((norma(filtra(bordes(tasa(met, .5)[:int(4 * SR)], .02, 2.4), 45, 1100)), .8, .2), (norma(filtra(lee('impact-heavy-soft'), hi=420)), .5, 0), (norma(filtra(lee('impact-heavy-soft'), hi=300)), .35, .62), (norma(filtra(lee('impact-heavy-soft'), hi=240)), .22, 1.35), (E['seapaga'], .25, .1)))
cp = norma(lee('money-coins-pour')); E['caja'] = norma(mezcla((norma(recorta(lee('mechanical-latch-heavy'))), .7, 0), (norma(filtra(tasa(cr, .9), 250, 5000))[:int(.7 * SR)], .35, .1), (norma(tasa(mh, 1.4)), .28, .55), (filtra(tasa(cp, .62), hi=3800), .35, .5))) * .75
def fierros(s, d, k): r = A(s); return norma(mezcla(*[(bordes(campana(tuple(r.uniform(700, 5200, 4)), r.uniform(.05, .16), int(r.integers(1e6))), .001, .02), r.uniform(.25, 1), t) for t in np.sort(r.uniform(0, d, k))]))
E['hurga0'] = mezcla((fierros(111, .7, 13), .5, 0), (filtra(tasa(cp, .7), 200, 3000), .35, 0)); E['hurga1'] = mezcla((fierros(112, .6, 10), .5, 0), (filtra(tasa(cp, .55), 200, 2600), .4, .1))
E['volante'] = norma(mezcla((norma(tasa(mh, .85)), .8, 0), (norma(filtra(tasa(recorta(rt), .85), hi=4000)), .4, .12), (norma(recorta(lee('mechanical-lock-heavy'))), .6, .42))) * .85
fc = lee('Detail-Fire-Crackles'); fg = norma(filtra(fc, lo=700)[:9 * SR]); fz = norma(filtra(ruido(9, 121), 2600, 13000), 1) * (.55 + .45 * lento(9 * SR, 122, 0, 1, 26)); E['l_bengala'] = norma(lazo(.30 * fz + .8 * fg + .10 * norma(filtra(ruido(9, 123), 150, 700), 1), 5), .45)
E['prendeb'] = norma(mezcla((filtra(ruido(.16, 124), 1500, 9000) * env(int(.16 * SR), (0, 0), (.2, .7), (1, .2)), .12, 0), (fz[:int(1.5 * SR)] * env(int(1.5 * SR), (0, 0), (.06, 1), (.35, .5), (1, 0)), .5, .17), (norma(filtra(lee('impact-light-hard'), hi=1500)), .3, .15))) * .8
E['bengala0'] = norma(bordes(campana((640, 1130, 1810, 2570), .13, 125), .001, .04) + 0) * .6; E['bengala1'] = norma(bordes(campana((760, 1290, 1990, 2870), .10, 126), .001, .03)) * .45
tr = lee('Mid-Train-Rumble-Loop')[int(2 * SR):int(10 * SR)]; E['tren'] = norma(filtra(tr * env(len(tr), (0, 0), (.45, 1), (.6, .9), (1, 0)), hi=260)) * .8
E['compuerta'] = norma(mezcla((norma(recorta(lee('mechanical-lock-heavy'))), .7, 0), (norma(tasa(sl, .62)), .9, .5), (norma(filtra(tasa(cr, .3), 80, 1800)), .5, .35), (norma(filtra(tr[int(2.4 * SR):][:int(2.8 * SR)], hi=400)) * env(int(2.8 * SR), (0, 0), (.2, 1), (1, 0)), .35, .4)))
E['casilleroT'] = norma(mezcla((norma(recorta(lee('mechanical-latch-heavy'))), .5, 0), (filtra(tasa(sl, 1.15), lo=120), .55, .18))) * .75

# --- el Farolero: bota de goma, linternas que se golpean entre sí, vidrio
def tintin(s, k, d): r = A(s); return norma(mezcla(*[(bordes(campana(tuple(f0 * m for m in (1, 2.31, 3.87, 5.13)), r.uniform(.10, .26), int(r.integers(1e6))), .002, .05), r.uniform(.25, 1), t) for t, f0 in zip(np.sort(r.uniform(0, d, k)), r.uniform(820, 2100, k))]))
for i in range(5): E[f'faro{i}'] = norma(mezcla((filtra(tasa(H(i * 2 + 1), .66), hi=2200), .85, 0), (filtra(tasa(mh, .5), hi=500), .3, 0), (tintin(130 + i, 5, .34), .34, .05)))
E['tintineo'] = tintin(139, 11, 1.1) * .6
ln = norma(lee('Light-Tube-Flicker-On')); lz = norma(filtra(lee('Detail-Tube-Buzz')[:4 * SR], lo=400), 1)
E['lapaga'] = norma(mezcla((norma(recorta(lee('mechanical-switch-heavy'))), .6, 0), (norma(tasa(mh, 1.15)), .30, 0), (filtra(ruido(.7, 141), 500, 5000) * env(int(.7 * SR), (0, .5), (.1, 1), (1, 0))**2, .12, .02), (bordes(campana((2310, 3890, 5400), .9, 142), .01, .3), .12, .03)))
E['lprende'] = norma(mezcla((norma(recorta(lee('mechanical-switch-heavy'))), .5, 0), (ln[:int(1.6 * SR)] * env(int(1.6 * SR), (0, 1), (.7, .6), (1, 0)), .5, .05), (lz[:int(1.4 * SR)] * env(int(1.4 * SR), (0, 0), (.3, .5), (.5, 1), (1, 0)), .20, .15))) * .8
def vidrio(x, s): # una garganta que resuena dentro de un frasco
    r = A(s); fs = r.uniform(900, 3300, 7); y = sum(reson(x, f, 26) * r.uniform(.5, 1) for f in fs); return .55 * norma(x, 1) + .75 * norma(y, 1)
E['vgarganta'] = norma(vidrio(voz(2.2, [23, 31, 26, 38, 20], [[300, 640, 2100], [420, 780, 2500], [320, 700, 2200]], .4, .30, 151), 1) * env(int(2.2 * SR), (0, 0), (.12, .8), (.5, 1), (.85, .6), (1, 0))) * .75
E['vgarganta2'] = norma(vidrio(voz(1.3, [46, 34, 19], [[480, 1050, 2600], [320, 720, 2200]], .34, .35, 152), 2) * env(int(1.3 * SR), (0, 0), (.08, 1), (.6, .7), (1, 0))) * .75
E['valiento'] = norma(vidrio(voz(2.4, [28, 24], [[560, 1250, 2700], [420, 950, 2400]], .95, .5, 153), 3) * env(int(2.4 * SR), (0, 0), (.3, .9), (.42, .15), (.52, .1), (.68, 1), (1, 0))) * .6
g = voz(1.9, [60, 210, 340, 300, 90], [[420, 900, 2500], [900, 1500, 3100], [820, 1400, 3000], [430, 880, 2400]], .4, .10, 154); g = np.tanh(norma(g, 1) * 5) * env(len(g), (0, 0), (.05, .6), (.2, 1), (.7, .8), (1, 0))
E['vgrito'] = norma(mezcla((norma(vidrio(filtra(g, 200, 6500), 4)), .8, .04), (norma(filtra(tasa(cr, .75), 500, 6000)), .45, 0), (norma(filtra(lee('impact-deep-hard'), hi=260)), .5, .05), (E['tintineo'], .5, .02))) * .92
ar = t_(2.6); E['arrullo'] = norma(sum(np.sin(2 * np.pi * f * ar + .9 * np.sin(2 * np.pi * 4.6 * ar)) / (i + 1) for i, f in enumerate((174, 262, 349, 523))) * env(len(ar), (0, 0), (.25, 1), (.7, .8), (1, 0)) + .5 * norma(filtra(voz(2.6, [58, 66, 54], [[330, 700, 2200], [420, 820, 2300]], .5, .12, 155), hi=1800), 1) * env(len(ar), (0, 0), (.3, 1), (1, 0))) * .5
gl = lee('Glass-Break-Bottle'); E['vatrapa'] = norma(mezcla((norma(filtra(lee('boom-hit-strong'), hi=500)), .9, 0), (E['vgarganta2'], .8, .12), (norma(gl)[:int(1.6 * SR)], .45, .3), (E['tintineo'], .45, .02), (norma(filtra(lee('reverse-whoosh-short-strong'), hi=2500)), .4, 1.2)))

# --- piscinas: bombas, desagües, boya, sillas
x = t_(5.5); hz = np.interp(x, [0, 1.6, 5.5], [9, 49, 49]); ph = 2 * np.pi * np.cumsum(hz) / SR; mot = sum(np.sin(ph * k + k) / k**.9 for k in (1, 2, 3, 4, 6, 9)); corr = norma(filtra(st[:len(x)], 200, 3500), 1)
E['bomba'] = norma(mezcla((norma(recorta(lee('Switch-Breaker-Heavy'))), .8, 0), (norma(filtra(mot, hi=900), 1) * env(len(x), (0, 0), (.25, 1), (.7, .8), (1, 0)), .42, .15), (corr * env(len(x), (0, 0), (.3, .4), (.5, 1), (1, 0)), .5, .3), (filtra(burbujas(3.6, 60, 161, .6), hi=900), .35, .9)))
xm = t_(8); ml = sum(np.sin(2 * np.pi * 49 * k * xm + k) / k for k in (1, 2, 3, 4, 6)) * (1 + .1 * np.sin(2 * np.pi * 1.5 * xm)); E['l_bomba'] = norma(lazo(norma(filtra(ml, hi=700), 1) * .6 + .25 * norma(filtra(st[:len(xm)], 200, 2400), 1), 4), .45)
E['sube'] = norma(filtra(st[2 * SR:9 * SR], 90, 3200) * env(7 * SR, (0, 0), (.25, 1), (.6, .8), (1, 0)) * 1.0 + .5 * filtra(st[9 * SR:16 * SR], hi=400) * env(7 * SR, (0, 0), (.4, 1), (1, 0)))
E['reja'] = norma(mezcla((norma(filtra(tasa(sl, .9), hi=900))[:int(.9 * SR)], .5, .75), (norma(filtra(tasa(cr, .55), 90, 900)), .5, .05), (filtra(burbujas(1.0, 14, 162, .7), hi=800), .5, .2))) * .8
for i in range(2): E[f'busca{i}'] = norma(filtra(mezcla((fierros(163 + i, .55, 5), .35, 0), (burbujas(.7, 12, 165 + i, .8), .7, 0)), hi=850)) * .7
E['conecta'] = norma(mezcla((norma(recorta(lee('mechanical-lock-heavy'))), .8, 0), (norma(recorta(lee('mechanical-latch-heavy'))), .6, .22), (norma(tasa(mh, 1.3)), .2, .2))) * .8
bo = lambda k: norma(mezcla((tasa(PB, .62 * k), .9, 0), (tasa(sp, 1.1 * k), .5, .01), (moj(171, 500, 3500), .2, .03))); E['boya0'] = bo(1) * .9; E['boya1'] = mezcla((bo(1.25), .55, 0), (norma(filtra(lee('foley-plastic-touch'), hi=2500)), .4, 0)) * .8
def pata(k): return filtra(tasa(mh, k), lo=140)
E['silla'] = norma(mezcla(*[(pata(1.05 + .09 * (i % 3)), .5 + .1 * (i % 2), i * .24) for i in range(4)], (norma(filtra(tasa(cr, 1.1), 300, 3500)), .25, .7), (norma(filtra(recorta(lee('foley-fabric-slide')), 150, 4000)), .3, .9))) * .7
r = A(172); E['sacude'] = norma(mezcla(*[(pata(r.uniform(.7, 1.0)), r.uniform(.5, 1), i * .085 + r.uniform(0, .025)) for i in range(8)], (norma(filtra(tasa(cr, .7), 200, 3000)), .5, 0), (chapoteo(.7, .8, 173, 250, 5000, 4), .45, 0)))
E['flotador'] = norma(mezcla((norma(recorta(lee('mechanical-lock-heavy'))), .7, 0), (norma(filtra(tasa(sl, .8), lo=100)), .7, .4), (chapoteo(.55, 1.6, 174, 150, 6000, 8), .6, .5)))
E['bombeo'] = norma(filtra(burbujas(1.6, 9, 175, .5), hi=500)) * .7 # un desagüe que traga, lejos

# --- el Bañista: ola sin nadie, dientes, voz bajo el agua
for i in range(4): E[f'ola{i}'] = norma(filtra(chapoteo(.42 + .05 * i, 1.15, 180 + i, 110, 1900, 3), hi=2100)) * .85
def bajoagua(x, s): return norma(filtra(x, 60, 620, 3), 1) + .35 * np.pad(norma(filtra(burbujas(len(x) / SR * .8, int(9 * len(x) / SR), s, .75), hi=900), 1), (0, len(x)))[:len(x)]
E['bgarganta'] = norma(bajoagua(voz(2.4, [52, 74, 61, 88, 40], [[300, 620, 2000], [520, 860, 2300], [340, 700, 2100]], .2, .2, 191) * env(int(2.4 * SR), (0, 0), (.2, 1), (.7, .8), (1, 0)), 1)) * .8
E['bgarganta2'] = norma(bajoagua(voz(1.4, [120, 90, 44], [[520, 1000, 2400], [340, 700, 2100]], .25, .22, 192) * env(int(1.4 * SR), (0, 0), (.08, 1), (.6, .7), (1, 0)), 2)) * .85
g = voz(1.8, [90, 330, 420, 380, 120], [[420, 900, 2500], [900, 1500, 3000], [850, 1450, 3000], [430, 880, 2400]], .3, .12, 193); g = np.tanh(norma(g, 1) * 4) * env(len(g), (0, 0), (.06, .6), (.2, 1), (.7, .8), (1, 0))
E['bgrito'] = norma(mezcla((bajoagua(g, 3), .8, .05), (norma(filtra(g, 700, 3500)), .16, .05), (E['zambulle'], .8, 0), (norma(filtra(lee('impact-deep-hard'), hi=260)), .5, .03))) * .92
r = A(194); ck = norma(filtra(lee('impact-light-hard'), 700, 5000)); E['dientes'] = norma(mezcla(*[(tasa(ck, r.uniform(1.1, 1.7)), r.uniform(.45, 1), i * .062 + r.uniform(0, .014)) for i in range(17)])) * .5
E['batrapa'] = norma(mezcla((norma(filtra(lee('boom-hit-strong'), hi=500)), .8, 0), (E['zambulle'], .9, .02), (E['dientes'], .55, .25), (norma(filtra(g, 120, 2600)), .5, .15), (norma(filtra(lee('reverse-whoosh-short-strong'), hi=2500)), .4, 1.2)))

# --- ambientes que se repiten
lap = filtra(st[3 * SR:15 * SR], 160, 1500); E['l_agua'] = norma(lazo(norma(lap, 1) * (.25 + .75 * lento(len(lap), 201, 0, 1, 1.3)**2) + .25 * norma(filtra(st[15 * SR:27 * SR], 90, 300), 1), 10), .5)
hu = filtra(ruido(8, 202), 40, 190); E['l_hondo'] = norma(lazo(norma(hu, 1) * (.7 + .3 * lento(len(hu), 203, 0, 1, .8)) + .25 * norma(filtra(np.resize(burbujas(7.5, 26, 204, .6), len(hu)), hi=500), 1), 6), .55)
vi = lee('Wind-Gust-Corridor')[:14 * SR]; E['l_corriente'] = norma(lazo(norma(filtra(vi, 60, 900), 1) + .35 * norma(filtra(largo(tr, 14), hi=120), 1), 12), .5)

tira, ix, t = [], {}, 0
for k, x in E.items():
    x = np.asarray(x); x = x if k[:2] == 'l_' else bordes(x, .002, .015); s = np.zeros(int(.05 * SR)); ix[k] = [round((t + len(s)) / SR, 4), round(len(x) / SR, 4)]; tira += [s, x, s]; t += len(x) + 2 * len(s)
mp3(np.concatenate(tira), 'hondo.mp3', '64k'); json.dump(ix, open(os.path.join(AQUI, '../hondo.json'), 'w'), separators=(',', ':'))
print(len(E), 'sonidos', round(t / SR, 1), 's', os.path.getsize(os.path.join(AQUI, '../hondo.mp3')) // 1024, 'KB')
