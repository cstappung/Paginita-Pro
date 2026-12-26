"""Los sonidos del hospital y del supermercado: las mismas fuentes que sonidos.py (ORIGEN.md).
   python sonidos_fondo.py <carpeta con los dos paquetes de npm abiertos>
   → ../fondo.mp3 + .json. Los que empiezan con `l_` se repiten: traen medio segundo de más a cada lado."""
from taller import * # noqa: F403
E = {}
A = np.random.default_rng
def ruido(d, s): return A(s).normal(size=int(d * SR))
def t_(d): return np.arange(int(d * SR)) / SR
def lento(n, s, a, b, hz): p = A(s).uniform(a, b, int(n / SR * hz) + 3); return np.interp(np.arange(n) / SR * hz, np.arange(len(p)), p)
def parciales(l, d): t = t_(d); return sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / c) for i, (f, a, c) in enumerate(l))
def pasos(n, sep=.3): x = lee(n); p = [i for i in golpes(x, sep, .06) if .12 * SR < i < len(x) - .5 * SR]; return [norma(bordes(x[i - int(.04 * SR):i + int(.30 * SR)], .008, .12)) for i in p]
hor, tab = pasos('Footsteps-Concrete-Corridor'), pasos('Footsteps-Floorboards'); D = lambda l, i: l[i % len(l)]
cr, tela, tela2, plas, papel = lee('Door-Creak-Short'), recorta(lee('foley-fabric-slide')), recorta(lee('foley-fabric-touch')), recorta(lee('foley-plastic-touch')), recorta(lee('foley-paper-slide'))
sordo, grave = norma(filtra(lee('impact-heavy-soft'), hi=300)), norma(filtra(lee('impact-deep-hard'), hi=260)); boom = norma(filtra(lee('boom-hit-strong'), hi=500))
porton, choque, metal = recorta(lee('Door-Metal-Slam')), recorta(lee('Metal-Hit')), recorta(lee('impact-medium-hard')); cerr, pest = recorta(lee('mechanical-latch-heavy')), recorta(lee('mechanical-lock-heavy')); corre, cort = recorta(lee('mechanical-slider-heavy')), recorta(lee('mechanical-shutter-heavy'))
vid, bot = recorta(lee('foley-glass-touch')), recorta(lee('Glass-Break-Bottle')); escom = recorta(lee('Rubble-Debris-Crash')); mon = recorta(lee('money-coins-pour')); salp = recorta(lee('props-splash'))
def rod(d, f, s, k=40): n = int(d * SR); return norma(filtra(filtra(ruido(d, s), hi=900), lo=60) * (.4 + .6 * lento(n, s + 1, 0, 1, k)) + .25 * filtra(ruido(d, s + 2), f, f * 2.2) * lento(n, s + 3, 0, 1, k * .7))
def chilla(d, fs, s, amp=.12): # goma o metal que raspa: el tono salta a tirones
    n = int(d * SR); f = np.interp(np.arange(n) / n, np.linspace(0, 1, len(fs)), fs) * (1 + .03 * lento(n, s, -1, 1, 40)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.sin(ph) + .5 * np.sin(2 * ph + 1) + .3 * np.sin(3.01 * ph); return norma(filtra(y * (.3 + .7 * lento(n, s + 1, 0, 1, 55)) + amp * A(s).normal(size=n), 300, 7000))

# --- tus pasos sobre piso encerado (los dos niveles)
for i in range(6): E[f's_pie{i}'] = norma(mezcla((norma(filtra(D(hor, i), 70, 3200)), .9, 0), (norma(filtra(tasa(plas, .7 + .05 * i), hi=2600)), .10, .02), *([(bordes(chilla(.07, [1500 + 90 * i, 1900], 100 + i), .01, .04), .05, .07)] if i % 3 == 1 else [])))
for i in range(4): E[f's_corre{i}'] = norma(mezcla((norma(filtra(D(hor, i * 2 + 1), 60, 4200)), .9, 0), (sordo[:int(.2 * SR)], .35, 0), (bordes(chilla(.09, [1300 + 120 * i, 2100], 110 + i), .01, .05), .09 if i % 2 else .03, .06)))

# --- el hospital
cs = (520, 1210, 2280, 3390)
E['cae0'] = norma(mezcla((norma(campana((410, 987, 1630, 2790), 1.0, 5)), .55, .02), (norma(choque), .6, 0), (norma(campana((520, 1240, 1980), .7, 6)), .35, .28), (norma(tasa(tela, .8)), .3, 0), (sordo, .8, .0), (norma(campana((610, 1410), .5, 7)), .2, .45)))        # el perchero
E['cae1'] = norma(mezcla((norma(tasa(porton, 1.25)), .7, .05), (sordo, .9, .03), *[(norma(tasa(vid, .8 + .1 * k)), .28, .10 + .07 * k) for k in range(6)], (norma(bot), .35, .12), *[(norma(tasa(plas, .7 + .1 * k)), .3, .2 + .11 * k) for k in range(5)], (norma(escom)[:int(1.2 * SR)], .30, .05)))   # la repisa con frascos
E['cae2'] = norma(mezcla((norma(tasa(tela, .55)), .7, 0), (norma(campana(cs, .8, 8)), .4, .10), (norma(tasa(choque, 1.3)), .35, .09), (sordo, .6, .1), (norma(campana((700, 1500), .4, 9)), .18, .33)))                       # el biombo
E['barra'] = norma(filtra(tasa(cr, .75), 120, 3000))[:int(.7 * SR)] * .6
E['cierraf'] = norma(mezcla((norma(filtra(tasa(porton, .82), hi=5000)), 1, .06), (boom, .7, .06), (norma(tasa(cerr, .85)), .7, .32), (norma(tasa(pest, .9)), .5, .55)))
E['abref'] = norma(mezcla((norma(tasa(pest, 1.05)), .8, 0), (norma(filtra(tasa(cr, .9), 120, 3500))[:int(.6 * SR)], .35, .2)))
for i in range(3): E[f'embate{i}'] = norma(mezcla((norma(filtra(tasa(porton, 1.02 + .07 * i), hi=3800)), .9, 0), (boom, .8, 0), (norma(tasa(mon, 1.3))[:int(.4 * SR)], .16, .05), (norma(filtra(tasa(cr, 1.5), 300, 4000))[:int(.25 * SR)], .2, .12)))
E['rompef'] = norma(mezcla((norma(porton), .9, 0), (boom, 1, 0), (norma(escom)[:int(1.6 * SR)], .5, .05), (norma(campana((300, 730, 1490, 2310), 1.4, 12)), .5, .1), (norma(tasa(porton, .7)), .7, .55)))
E['pabellon'] = norma(mezcla((norma(filtra(tasa(porton, .95), hi=4200)), .8, 0), (norma(filtra(tasa(porton, 1.08), hi=4200)), .7, .07), (boom, .7, 0), (norma(filtra(tasa(cr, .8), 150, 3000))[:int(.9 * SR)], .25, .3)))
E['choca'] = norma(mezcla((norma(choque), .8, 0), (norma(campana(cs, 1.1, 14)), .5, .01), (norma(tasa(mon, 1.1))[:int(.6 * SR)], .25, .03), (sordo, 1, 0), (chilla(.4, [900, 600], 15), .16, .03)))
E['aparta'] = norma(mezcla((norma(filtra(tasa(corre, .7), 90, 3500)), .8, 0), (chilla(.7, [420, 510, 380], 16) * env(int(.7 * SR), (0, 0), (.2, 1), (1, 0)), .3, .05), (norma(campana((610, 1410, 2300), .5, 17)), .25, .5)))
E['curva'] = norma(mezcla((chilla(.75, [820, 1240, 1100, 700], 18) * env(int(.75 * SR), (0, 0), (.15, 1), (.7, .7), (1, 0)), .8, 0), (rod(.75, 700, 19), .4, 0))) * .8
# las ruedas: una de las cuatro chilla una vez por vuelta
n = int(6.2 * SR); r1 = rod(6.2, 1100, 21, 30); vu = np.zeros(n); per = 5 / 12
for k in range(int(6.2 / per)): y = chilla(.16, [1050 + 40 * (k % 3), 1420, 1180], 22 + k % 4) * env(int(.16 * SR), (0, 0), (.4, 1), (1, 0)); i = int(k * per * SR); m = min(len(y), n - i); vu[i:i + m] += y[:m]
tin = np.zeros(n); rr = A(26)
for k in range(38): y = norma(campana((1900 + rr.uniform(0, 900), 3600 + rr.uniform(0, 900)), .16, k)); i = int(rr.uniform(0, 6) * SR); m = min(len(y), n - i); tin[i:i + m] += y[:m] * rr.uniform(.1, .5)
E['l_ruedas'] = norma(lazo(r1 * .8 + vu * .22 + tin * .16, 5), .7)
al = t_(4.6); u = (al % 1.0); pit = np.where(u < .5, 587.3, 466.2); al2 = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(pit) / SR)) * np.where((u % .5) < .42, 1, 0); al2 = norma(filtra(al2, 350, 1100), .5)[int(.5 * SR):int(4.5 * SR)]; E['l_alarma'] = np.concatenate([al2, al2[:SR]])  # dos tonos por segundo, apagado, como desde otro piso
for i in range(5): E[f'zueco{i}'] = norma(mezcla((norma(filtra(D(tab, i * 2), 90, 2600)), .8, 0), (norma(filtra(D(hor, i), 200, 3500)), .5, .015), (norma(tasa(plas, .6)), .12, .05)))
def masca(d, tono, s, aire): x = voz(d, tono, [(320, 900, 2300), (290, 820, 2250), (330, 940, 2300)], aire, .05, s); return norma(filtra(filtra(x, hi=1300), lo=90))   # detrás de una mascarilla
n = int(2.2 * SR); E['masca0'] = norma(mezcla((masca(1.0, [92, 98, 90], 31, .35) * env(SR, (0, 0), (.3, 1), (1, 0)), .6, 0), (norma(filtra(ruido(1.0, 32), 250, 1500)) * env(SR, (0, 0), (.4, 1), (1, 0)), .5, 1.0))) * .7
E['masca1'] = norma(masca(.9, [120, 150, 118, 96], 33, .15) * env(int(.9 * SR), (0, 0), (.1, 1), (.7, .8), (1, 0))) * .8
E['cgrito'] = norma(mezcla((masca(1.7, [96, 210, 255, 240, 130], 34, .12) * env(int(1.7 * SR), (0, 0), (.12, 1), (.7, .9), (1, 0)), .9, 0), (chilla(1.0, [500, 1300, 900], 35) * env(SR, (0, 0), (.3, 1), (1, 0)), .3, .1), (boom, .6, 0)))
E['catrapa'] = norma(mezcla((boom, 1, 0), (norma(choque), .8, 0), (norma(campana(cs, 1, 36)), .4, .02), *[(norma(tasa(cerr, 1.15 + .06 * k)), .65, .45 + .27 * k) for k in range(4)], *[(norma(tasa(tela, 1.3)), .3, .35 + .27 * k) for k in range(4)], (norma(E['l_ruedas'][SR:SR * 2]) * env(SR, (0, 0), (.3, 1), (1, .4)), .3, 1.5)))
def din(f, d): return norma(parciales([(f, 1, d * .45), (f * 2.01, .5, d * .3), (f * 2.76, .32, d * .2)], d))
bl = voz(2.4, [150, 180, 140, 170, 160, 120], [(500, 1500, 2500), (320, 2100, 2700), (620, 1200, 2400), (400, 1700, 2500), (550, 1000, 2400), (450, 1400, 2500)], .2, .03, 37); b2 = bl * (lento(len(bl), 38, 0, 1, 7) > .25)
E['megafono'] = norma(filtra(np.tanh(norma(mezcla((din(660, 1.4), .6, 0), (din(528, 1.6), .6, .45), (norma(b2), .7, 1.5)), 1) * 2), 450, 2300)) * .55     # llaman a alguien; no se entiende a quién

# --- el supermercado
for i in range(5): E[f'palma{i}'] = norma(mezcla((norma(filtra(tasa(D(hor, i * 2), .72), hi=1400)), .9, 0), (norma(filtra(tasa(salp, 1.5 + .12 * i), 300, 5000))[:int(.14 * SR)] * env(len(tasa(salp, 1.5 + .12 * i)[:int(.14 * SR)]), (0, 1), (1, 0)), .30, .005), *[(norma(tasa(recorta(lee('click-tap-firm')), 1.2 + .1 * k)), .13, .012 + .016 * k + .004 * (i % 3)) for k in range(4)]))
def olfa(d, s, f=900): n = int(d * SR); return norma(filtra(reson(A(s).normal(size=n), f, 500) + .7 * reson(A(s + 1).normal(size=n), f * 2.4, 900), lo=250) * env(n, (0, 0), (.25, 1), (.7, .7), (1, 0)))
E['olf0'] = norma(mezcla(*[(olfa(.13 + .02 * (k % 2), 40 + k, 850 + 60 * k), .6 + .1 * k, .19 * k) for k in range(5)], (olfa(.6, 47, 600) * .6, .5, 1.1))) * .8
E['olf1'] = norma(mezcla(*[(olfa(.10, 50 + k, 1000 + 50 * k), .7, .13 * k) for k in range(7)])) * .8
def moja(d, s): # baba: muchas burbujas chicas
    n = int(d * SR); r = A(s); p = np.zeros(n)
    for i in (r.uniform(0, max(.01, d - .02), int(d * 60)) * SR).astype(int): m = min(80, n - i); p[i:i + m] += np.hanning(80)[:m] * r.uniform(.2, 1)
    return norma(reson(p, 1500, 300) + .6 * reson(p, 2700, 500))
E['rgarg'] = norma(mezcla((norma(voz(1.1, [62, 88, 74, 58], [(420, 1050, 2300), (520, 1250, 2500), (380, 950, 2250)], .35, .35, 57)), .9, 0), (moja(1.1, 58), .18, 0))) * .85
n = int(1.6 * SR); E['rgrito'] = norma(mezcla((norma(np.tanh(2 * norma(voz(1.6, [180, 520, 610, 560, 300], [(700, 1500, 2900), (950, 1900, 3300), (900, 1800, 3200), (600, 1300, 2700)], .25, .22, 59), 1))) * env(n, (0, 0), (.06, 1), (.7, .8), (1, 0)), .9, 0), (norma(voz(1.4, [70, 130, 90], [(500, 1100, 2300), (600, 1300, 2500)], .3, .4, 60)), .5, .05), (moja(1.4, 61), .15, .1)))
E['madre'] = norma(mezcla((norma(filtra(tasa(E['rgrito'], .52), hi=2600)), .9, 0), (boom, .8, 0), (norma(filtra(tasa(lee('Boom-Low-Distant'), 1), hi=300))[:int(3 * SR)], .6, .1)))
E['ratrapa'] = norma(mezcla((boom, 1, 0), (norma(E['rgrito']), .8, .02), (moja(1.3, 62), .4, .5), (norma(tasa(tela, .7)), .5, .1), (norma(filtra(lee('Wood-Crack'), hi=2500))[:int(.5 * SR)], .5, .9)))
for i in range(3): E[f'mastica{i}'] = norma(mezcla((moja(.45, 63 + i), .9, 0), (norma(filtra(tasa(papel, .5 + .1 * i), hi=1500))[:int(.4 * SR)], .3, .05), (norma(filtra(tasa(lee('Wood-Crack'), 1.5 + .2 * i), 300, 3000))[:int(.12 * SR)], .25, .2))) * .8
for i in range(2): E[f'hielo{i}'] = norma(mezcla((norma(filtra(tasa(recorta(lee('foley-glass-slide')), .8 + .2 * i), lo=700)), .4, 0), (norma(filtra(tasa(papel, 1.3), lo=500)), .5, .1), *[(norma(tasa(vid, 1.4 + .15 * k)), .15, .08 + .09 * k) for k in range(4)])) * .6
E['tapa'] = norma(mezcla((norma(filtra(tasa(corre, 1.3), 150, 5000)), .7, 0), (norma(tasa(plas, .6)), .5, .35), (sordo, .3, .35))) * .7
E['carne0'] = norma(mezcla((norma(filtra(tasa(tela2, .5), hi=1600)), .8, 0), (norma(filtra(tasa(salp, 1.2), hi=3000))[:int(.25 * SR)], .5, 0), (sordo, .7, 0))); E['carne1'] = norma(mezcla((norma(filtra(tasa(tela2, .6), hi=1500)), .8, 0), (moja(.2, 66), .3, 0))) * .6
lam = np.zeros(int(1.0 * SR)); rr = A(67); tt = 0.0; k = 0
while tt < .42: y = norma(campana((700 + rr.uniform(-80, 80), 1650 + rr.uniform(-200, 200), 3100), .18, 200 + k)); i = int(tt * SR); lam[i:i + len(y)] += y * (.5 + tt); tt += .034 - .02 * tt / .42; k += 1
E['cortina'] = norma(mezcla((norma(lam), .45, 0), (norma(cort), .5, 0), (norma(tasa(porton, 1.1)), 1, .34), (boom, .9, .34), (norma(tasa(mon, 1.4))[:int(.5 * SR)], .15, .38)))
E['cortinab'] = norma(mezcla((norma(np.concatenate([lam[::-1][-int(.9 * SR):]])), .5, .1), (norma(filtra(tasa(corre, .6), 80, 3000)), .7, 0), (norma(tasa(choque, 1.2)), .3, 1.0))) * .7
E['mandazo'] = norma(mezcla((norma(tasa(recorta(lee('Switch-Breaker-Heavy')), .95)), .9, 0), (norma(tasa(cerr, .8)), .4, .05)))
for i in range(3): E[f'lamina{i}'] = norma(mezcla((norma(campana((230 + 20 * i, 610, 1190, 1870, 2650), .8, 70 + i)), .6, 0), (norma(tasa(porton, 1.3 + .1 * i)), .6, 0), (boom, .8, 0), (norma(tasa(lam, 1.6)), .12, .05)))   # su cuerpo contra la cortina
E['rompec'] = norma(mezcla((norma(porton), .9, 0), (boom, 1, 0), (norma(lam), .5, .05), (norma(escom)[:int(1.5 * SR)], .4, .08), (norma(tasa(choque, .7)), .5, .5), (norma(E['rgrito']), .5, .35)))
rr = A(80); ck = np.zeros(int(3.0 * SR))
for k in range(90): d = .02 + rr.uniform(0, .05); y = norma(parciales([(1800 + rr.uniform(0, 3500), 1, d / 3), (900 + rr.uniform(0, 1500), .5, d / 2)], d)); i = int((rr.beta(2, 1.6) * 2.7) * SR); ck[i:i + len(y)] += y * rr.uniform(.1, 1)
E['congela'] = norma(mezcla((norma(ck), .55, 0), (norma(filtra(tasa(lee('Wood-Crack'), .8), lo=600))[:int(.7 * SR)], .4, 1.5), (norma(filtra(ruido(2.6, 81), 2500, 9000)) * env(int(2.6 * SR), (0, 0), (.6, 1), (1, 0)), .16, 0), (parciales([(2637, .5, .9), (3951, .4, .7), (5274, .2, .5)], 2.0), .10, 1.8), (sordo, .7, 2.3)))
ve = lee('Mid-Ventilation-Hum'); ve = np.tile(ve, 1 + int(10 * SR / len(ve)))[:10 * SR]; E['l_frio'] = norma(lazo(norma(filtra(tasa(ve, 1.25), lo=90)) + .5 * norma(filtra(ruido(8, 82), 300, 2500)), 5), .6)
mq = lee('Detail-Vending-Machine'); mq = np.tile(mq, 1 + int(8 * SR / len(mq)))[:8 * SR]; E['l_nevera'] = norma(lazo(filtra(mq, 50, 1500), 5), .5)
E['automaticas'] = norma(mezcla((din(988, 1.6), .5, 0), (din(784, 1.8), .5, .35), (norma(filtra(corre, hi=4000)), .8, .7), (norma(filtra(tasa(corre, 1.05), hi=4000)), .5, 1.1)))
E['carritol'] = norma(mezcla((rod(2.4, 1400, 83, 24) * env(int(2.4 * SR), (0, 0), (.2, 1), (.8, .7), (1, 0)), .8, 0), (norma(tasa(mon, .9))[:int(.8 * SR)], .15, .4), (norma(choque), .3, 2.25))) * .6
E['altavoz'] = norma(filtra(np.tanh(norma(mezcla((din(784, 1.0), .6, 0), (din(988, 1.0), .6, .28), (din(1175, 1.4), .6, .56), (norma(tasa(b2, .93)), .7, 1.6)), 1) * 2), 450, 2500)) * .5
# El hilo musical: una bossa que nadie eligió, por parlantes de techo y un poco más lenta de lo que debiera
P = 60 / 84; TOT = 32 * P; n = int((TOT + 3) * SR); mu = np.zeros(n)
def nota(m, t, d, v, tipo):
    f = 440 * 2 ** ((m - 69) / 12); q = t_(d)
    y = {'p': np.sin(2 * np.pi * f * q + 1.6 * np.exp(-q * 5) * np.sin(2 * np.pi * f * 2 * q)) * np.exp(-q * 2.2), 'v': (np.sin(2 * np.pi * f * q) + .35 * np.sin(2 * np.pi * f * 4 * q) * np.exp(-q * 9)) * np.exp(-q * 1.6) * (1 + .25 * np.sin(2 * np.pi * 5 * q)), 'b': (np.sin(2 * np.pi * f * q) + .3 * np.sin(4 * np.pi * f * q)) * np.exp(-q * 2.6)}[tipo]
    y = y * np.minimum(1, q / .006) * np.minimum(1, (d - q) / .05); i = int(t * SR); mu[i:i + len(y)] += y[:n - i] * v
AC = [(41, (60, 64, 69)), (41, (60, 64, 67)), (43, (58, 62, 65)), (36, (58, 62, 64)), (45, (60, 64, 67)), (38, (57, 60, 66)), (43, (58, 62, 65)), (36, (58, 61, 64))]
for c, (b, ac) in enumerate(AC):
    t0 = c * 4 * P; [nota(b + o, t0 + k * P, P * .9, .42, 'b') for k, o in ((0, 0), (1.5, 7), (2, 7), (3.5, 0))]
    for k in (0, 1.5, 3) if c % 2 == 0 else (.5, 2, 3): [nota(m, t0 + k * P, P * 1.3, .13, 'p') for m in ac]
ME = [(0, 72, 1.5), (1.5, 76, .5), (2, 74, 1), (3, 69, 1), (4.5, 72, .5), (5, 67, 2.5), (8, 70, 1.5), (9.5, 74, .5), (10, 77, 1), (11, 74, 1), (12.5, 76, .5), (13, 72, 2.5), (16, 79, 1.5), (17.5, 76, .5), (18, 72, 1), (19, 76, 1), (20.5, 78, .5), (21, 74, 2.5), (24, 77, 1), (25, 74, 1), (26, 70, 1), (27, 74, 1), (28, 73, 1), (29, 70, 1), (30, 67, 2)]
for a, m, d in ME: nota(m, a * P, d * P + .5, .30, 'v')
sh = np.zeros(n); esc = norma(filtra(ruido(.05, 85), lo=5000) * env(int(.05 * SR), (0, 0), (.2, 1), (1, 0)))
for k in range(64): i = int(k * P / 2 * SR); sh[i:i + len(esc)] += esc * (.10 if k % 2 else .06) * (1.6 if k % 8 in (0, 3, 6) else 1)
i = int(TOT * SR); mu[:n - i] += mu[i:]; mu = mu[:i] + sh[:i]; w = 1 + .004 * np.sin(2 * np.pi * np.arange(i) / SR / TOT * 9) ; ph = np.cumsum(w); ph = ph / ph[-1] * (i - 1); mu = np.interp(ph, np.arange(i), mu)
mu = norma(filtra(np.tanh(1.8 * norma(np.concatenate([mu[-SR:], mu, mu[:SR]]), 1)), 260, 3000)); h = int(.5 * SR); E['l_hilo'] = mu[SR - h:SR + i + h] * .6

tira, ix, t = [], {}, 0
for k, x in E.items():
    x = np.asarray(x); x = x if k[:2] == 'l_' else bordes(x, .002, .015); s = np.zeros(int(.05 * SR)); ix[k] = [round((t + len(s)) / SR, 4), round(len(x) / SR, 4)]; tira += [s, x, s]; t += len(x) + 2 * len(s)
mp3(np.concatenate(tira), 'fondo.mp3', '64k'); json.dump(ix, open(os.path.join(AQUI, '../fondo.json'), 'w'), separators=(',', ':'))
print(len(E), 'sonidos', round(t / SR, 1), 's', os.path.getsize(os.path.join(AQUI, '../fondo.mp3')) // 1024, 'KB', 'malos:', [k for k, x in E.items() if not np.isfinite(x).all() or np.abs(x).max() < .1])
