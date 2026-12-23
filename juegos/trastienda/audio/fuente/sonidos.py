"""Los sonidos de Trastienda: grabaciones CC0 (ORIGEN.md) y voces hechas por
   programa.  python sonidos.py <carpeta con los dos paquetes de npm abiertos>
   → ../efectos.mp3 + .json (una sola tira con cortes) y ../tubo.mp3, ../sala.mp3"""
import json, os, subprocess, sys, glob
import numpy as np
from scipy import signal as sg
SR = 44100; AQUI = os.path.dirname(os.path.abspath(__file__)); BASE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/snd'
rng = np.random.default_rng(3)


def lee(n, est=False):
    f = [p for p in glob.glob(BASE + '/**/' + n + '.*', recursive=True) if p.endswith(('.ogg', '.flac'))][0]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', str(SR), '-ac', '2' if est else '1', '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(r, '<f4').astype(float); return a.reshape(-1, 2) if est else a


def filtra(x, lo=None, hi=None, o=2):
    if lo and hi: s = sg.butter(o, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = sg.butter(o, lo, 'high', fs=SR, output='sos')
    else: s = sg.butter(o, hi, 'low', fs=SR, output='sos')
    return sg.sosfilt(s, x, axis=0)
def tasa(x, k): n = int(len(x) / k); return np.interp(np.arange(n) * k, np.arange(len(x)), x)
def norma(x, p=.8): return x / (np.abs(x).max() + 1e-9) * p
def bordes(x, a=.003, b=.02): x = x.copy(); n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def mezcla(*l): # (señal, volumen, segundo)
    n = max(int(t * SR) + len(s) for s, _, t in l); o = np.zeros(n)
    for s, v, t in l: i = int(t * SR); o[i:i + len(s)] += s * v
    return o
def recorta(x, u=.012): e = np.abs(x) > u * np.abs(x).max(); i = np.flatnonzero(e); return x[max(0, i[0] - 90):i[-1] + 900]
def golpes(x, sep, u=.2): # dónde empieza cada golpe
    e = filtra(np.abs(x), hi=40); e /= e.max(); p, _ = sg.find_peaks(e, height=u, distance=int(sep * SR)); return p
def env(n, *p): t = np.linspace(0, 1, n); return np.interp(t, [a for a, _ in p], [b for _, b in p])
def reson(x, f, bw):
    r = np.exp(-np.pi * bw / SR); return sg.lfilter([1 - r], [1, -2 * r * np.cos(2 * np.pi * f / SR), r * r], x)


def voz(dur, tono, formas, aire, temblor=.18, sem=0):
    """Garganta: pulsos irregulares y aire por tres cavidades. `tono` y `formas` van de una punta a otra."""
    r = np.random.default_rng(sem); n = int(dur * SR); p = np.zeros(n); t = 0.0
    while t < dur:
        i = int(t * SR); u = t / dur; f = np.interp(u, np.linspace(0, 1, len(tono)), tono)
        if i < n - 40: p[i:i + 30] += np.hanning(30) * r.uniform(.5, 1) * (1 if r.random() > .12 else .2)
        t += max(.002, r.normal(1, temblor) / f)
    a = filtra(r.normal(size=n), 200, 7000) * .035; s = p * (1 - aire) + a * aire * 2.2; o = np.zeros(n); B = 512; fs = np.array(formas, float)
    for k, (bw, g) in enumerate(((90, 1), (130, .7), (240, .42))): # las cavidades se mueven despacio: bloques con traslape
        w = np.hanning(B * 2)
        for i in range(0, n - B * 2, B): f = np.interp(i / n, np.linspace(0, 1, len(fs)), fs[:, k]); q = max(0, i - 1500); o[i:i + B * 2] += reson(s[q:i + B * 2], f, bw)[i - q:] * w * g
    return o


E = {}
# --- tus pisadas en alfombra
al = lee('Footsteps-Carpet-Boots'); p = golpes(al, .28); p = [i for i in p if i > .12 * SR and i < len(al) - .4 * SR]
pasos = [norma(bordes(al[i - int(.09 * SR):i + int(.27 * SR)], .01, .08)) for i in p]; print('pisadas', len(pasos))
moj = lambda s: norma(filtra(np.random.default_rng(s).normal(size=int(.13 * SR)), 500, 2600) * env(int(.13 * SR), (0, 0), (.12, 1), (.35, .25), (.5, .6), (1, 0))**2, 1)
for i in range(6): E[f'pie{i}'] = pasos[i % len(pasos)] * .8
for i in range(4): E[f'charco{i}'] = mezcla((pasos[(i + 6) % len(pasos)], .55, 0), (moj(i), .22, .055), (moj(i + 9), .10, .15))
for i in range(4): E[f'agacha{i}'] = filtra(tasa(pasos[(i + 3) % len(pasos)], .85), hi=1500) * .7
for i in range(4): E[f'corre{i}'] = mezcla((tasa(pasos[(i + 1) % len(pasos)], 1.12), .9, 0), (filtra(lee('impact-deep-soft'), hi=300)[:int(.2 * SR)], .28, .05))
# --- las suyas: más pesadas, con papel mojado
pap = lee('foley-paper-slide'); pap2 = lee('foley-paper-touch'); thu = norma(filtra(lee('Thud-Heavy-Dirt'), hi=420))
for i in range(5):
    q = tasa(pap, .5 + .07 * i); a = int(rng.uniform(0, max(1, len(q) - .5 * SR))); c = bordes(q[a:a + int(.42 * SR)], .05, .2)
    E[f'suyo{i}'] = mezcla((tasa(pasos[(i * 2) % len(pasos)], .62), .8, 0), (bordes(thu[:int(.35 * SR)], .004, .2), .5, .09), (norma(filtra(c, 250, 4200)), .20, .05))
E['roce'] = norma(filtra(bordes(tasa(pap, .42)[:int(2.2 * SR)], .1, .5), 180, 3600)) * .5
# --- su voz
E['garganta'] = norma(voz(2.3, [19, 27, 23, 31, 17], [[330, 780, 2300], [400, 900, 2400], [350, 820, 2250]], .32, .34, 1) * env(int(2.3 * SR), (0, 0), (.12, .8), (.5, 1), (.85, .6), (1, 0))) * .75
E['garganta2'] = norma(voz(1.5, [34, 24, 15], [[420, 1000, 2500], [320, 740, 2200]], .3, .4, 2) * env(int(1.5 * SR), (0, 0), (.08, 1), (.6, .7), (1, 0))) * .75
E['aliento'] = norma(voz(2.6, [30, 24], [[520, 1150, 2600], [410, 900, 2400]], .93, .5, 3) * env(int(2.6 * SR), (0, 0), (.3, .9), (.42, .15), (.52, .1), (.68, 1), (1, 0))) * .6
cre = tasa(lee('Door-Creak-Short'), .47); gr = voz(1.9, [34, 120, 205, 170, 60], [[420, 900, 2400], [820, 1350, 2900], [760, 1250, 2700], [430, 850, 2300]], .45, .12, 4); gr = np.tanh(norma(gr, 1) * 5) * env(len(gr), (0, 0), (.06, .5), (.22, 1), (.7, .8), (1, 0))
E['grito'] = norma(mezcla((filtra(gr, 180, 5200), .8, .05), (norma(filtra(cre, 200, 4000)), .5, 0), (norma(filtra(lee('impact-deep-hard'), hi=260)), .5, .06))) * .92
E['susurro'] = norma(voz(1.7, [40, 40], [[300, 2100, 2800], [620, 1200, 2500], [310, 2000, 2900], [500, 900, 2400]], 1, .5, 5) * env(int(1.7 * SR), (0, 0), (.1, .7), (.25, .2), (.35, .9), (.5, .15), (.62, 1), (.8, .3), (1, 0))) * .5
# --- tu cuerpo
def soplo(d, f, s, ent): n = int(d * SR); x = np.random.default_rng(s).normal(size=n); y = reson(x, f, 500) + .6 * reson(x, f * 2.6, 900) + .12 * filtra(x, lo=3500); return norma(filtra(y, lo=220) * (env(n, (0, 0), (.55, 1), (.9, .7), (1, 0)) if ent else env(n, (0, 0), (.12, 1), (.5, .5), (1, 0))))
E['entra1'] = soplo(.62, 900, 11, 1) * .4; E['sale1'] = soplo(.8, 620, 12, 0) * .4; E['entra2'] = soplo(.42, 1150, 13, 1) * .6; E['sale2'] = soplo(.46, 720, 14, 0) * .62
E['jadeo'] = mezcla((soplo(.34, 1300, 15, 1), .85, 0), (soplo(.5, 760, 16, 0), .8, .36), (soplo(.36, 1200, 17, 1), .6, .95), (soplo(.5, 700, 18, 0), .55, 1.3))
def lat(f, d): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (f * t + 14 * (1 - np.exp(-t * 28)) / 28)) * np.exp(-t * 19) * env(n, (0, 0), (.03, 1), (1, 1))
E['latido'] = norma(mezcla((lat(44, .3), 1, 0), (lat(52, .22), .62, .17)))
E['zumbaoidos'] = (lambda n, t: (np.sin(2 * np.pi * 5230 * t) + .5 * np.sin(2 * np.pi * 5262 * t)) * env(n, (0, 0), (.02, 1), (.3, .5), (1, 0)) * .12)(int(4 * SR), np.arange(int(4 * SR)) / SR)
# Tu grito al atraparte: aire que entra de golpe y un grito corto (Freedoom, BSD-3; ver ORIGEN.md). La grabación
# llega hasta 5,5 kHz: el brillo que falta es soplo que sigue su misma fuerza.
gz = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(AQUI, 'voz/grito-freedoom.wav'), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout; gz = np.frombuffer(gz, '<f4').astype(float)
def mio(k, dur, s):
    g = norma(filtra(tasa(gz, k), 180, 7000), 1); n = min(len(g), int(dur * SR)); g = g[:n]; e = filtra(np.abs(g), hi=25); e = np.clip(e / e.max(), 0, 1)
    br = norma(filtra(np.random.default_rng(s).normal(size=n), 3200, 9500), 1); return bordes(np.tanh(g * 1.5) / .9 + br * e * .10, .008, .14)
E['migrito'] = norma(mezcla((soplo(.17, 1500, 31, 1), .42, 0), (mio(1.07, .70, 32), 1, .15), (soplo(.4, 900, 33, 0), .22, .80))) * .95
E['susto'] = norma(mezcla((soplo(.24, 1650, 34, 1), 1, 0), (soplo(.3, 800, 35, 0), .25, .27))) * .7                                      # se te corta el aire
E['tiembla'] = norma(sum(np.pad(soplo(.16, 1250 - i * 40, 40 + i, 1) * (1 - i * .16), (int(i * .13 * SR), int((4 - i) * .13 * SR))) for i in range(5)))[:int(.8 * SR)] * .6 # respiración entrecortada
# --- cosas
E['linterna'] = norma(recorta(lee('mechanical-switch-light'))) * .5
E['nota'] = norma(recorta(pap2)) * .5; E['pila'] = norma(mezcla((recorta(lee('mechanical-latch-light')), .8, 0), (recorta(lee('foley-plastic-touch')), .6, .12))) * .6
E['cinta'] = norma(filtra(tasa(recorta(lee('foley-fabric-slide')), 1.7), lo=900)) * .5
br = lee('Switch-Breaker-Heavy'); E['palanca'] = norma(recorta(br)) * .95
n = int(2.6 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(100 * np.exp(-t * .9)) / SR; caida = sum(np.sin(ph * k + k) / k**.8 for k in (1, 2, 3, 4, 6, 8)) * np.exp(-t * 1.5)
E['corte'] = norma(mezcla((norma(recorta(lee('Switch-Breaker-Household'))), .7, 0), (norma(filtra(lee('boom-hit-strong'), hi=700)), .75, .03), (norma(caida), .42, .04), (norma(lee('Spark-Zap-Short')), .22, .02), (norma(filtra(lee('impact-heavy-soft'), hi=500)), .4, .55), (norma(filtra(lee('impact-heavy-soft'), hi=350)), .25, 1.05)))
E['traba'] = norma(mezcla((recorta(lee('mechanical-latch-heavy')), .8, 0), (recorta(lee('mechanical-lock-heavy')), .7, .16)))
E['rechina'] = norma(recorta(lee('mechanical-ratchet-heavy'))) * .5
dw = lee('Door-Wood-Open-Close'); g = golpes(filtra(dw, lo=80), .5, .12); print('puerta', len(dw) / SR, [round(i / SR, 2) for i in g])
E['abre'] = norma(bordes(dw[:int(2.0 * SR)], .01, .35)) * .7; i = g[-1]; E['cierra'] = norma(bordes(dw[max(0, i - int(.45 * SR)):i + int(.9 * SR)], .1, .4)) * .85
E['golpe'] = norma(mezcla((norma(lee('impact-heavy-firm')), .8, 0), (norma(filtra(lee('impact-deep-firm'), hi=500)), .7, .01)))
E['portazo'] = norma(mezcla((norma(lee('Wood-Crack'))[:int(1.4 * SR)], .8, 0), (norma(lee('impact-heavy-hard')), .9, .02), (norma(recorta(lee('Door-Metal-Slam'))), .3, .1)))
sl = recorta(lee('Door-Metal-Slam')); E['casillero'] = norma(mezcla((recorta(lee('mechanical-latch-heavy')), .5, 0), (filtra(tasa(sl, 1.25), lo=140), .5, .18))) * .75
E['salida'] = norma(mezcla((recorta(lee('mechanical-lock-heavy')), .8, 0), (tasa(sl, .8), .9, .5), (norma(filtra(cre, 120, 2500)), .4, .3)))
E['atrapa'] = norma(mezcla((norma(filtra(lee('boom-hit-strong'), hi=500)), .9, 0), (norma(filtra(tasa(pap, .6), 200, 5000)), .55, .02), (E['garganta2'], .9, .15), (norma(filtra(lee('reverse-whoosh-short-strong'), hi=2500)), .5, 1.2)))
def campana(fs, d, s): # lata: parciales que no calzan entre sí
    n = int(d * SR); t = np.arange(n) / SR; r = np.random.default_rng(s); return sum(np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-t * (16 + f / 260)) / (i + 1)**.6 for i, f in enumerate(fs)) + filtra(r.normal(size=n), 2500, 9000) * np.exp(-t * 240) * 1.6
E['lata0'] = norma(bordes(campana((1180, 2050, 3390, 4720, 6130), .34, 51), .001, .05)) * .9; E['lata1'] = norma(bordes(campana((1320, 2290, 3110, 5010, 6680), .26, 52), .001, .05)) * .7
E['toma'] = norma(mezcla((campana((1510, 2620, 4100), .1, 53), .5, .03), (recorta(lee('foley-plastic-touch')), .6, 0))) * .45
E['cajon'] = norma(mezcla((norma(filtra(tasa(recorta(lee('mechanical-ratchet-heavy')), .8), 150, 3500)), .35, .02), (norma(filtra(tasa(lee('foley-wood-slide'), .8), 250, 4200))[:int(1.0 * SR)], .6, 0), (norma(filtra(tasa(sl, 1.5), lo=200))[:int(.5 * SR)], .5, .72))) * .75
E['revuelve'] = norma(mezcla((norma(pap2), .7, 0), (norma(tasa(pap, 1.2))[:int(.7 * SR)], .6, .25), (norma(tasa(pap2, 1.2)), .5, .7))) * .5
E['despliega'] = norma(mezcla((norma(tasa(pap, 1.35))[:int(.5 * SR)], .8, 0), (norma(tasa(pap2, .85)), .8, .22), (norma(tasa(pap2, 1.3)), .4, .5))) * .55
E['encaja'] = norma(mezcla((norma(recorta(lee('mechanical-latch-heavy'))), .8, 0), (norma(lee('Spark-Zap-Short'))[:int(.3 * SR)], .25, .05))) * .8
E['manilla'] = norma(mezcla((norma(recorta(lee('mechanical-latch-heavy'))), .8, 0), (norma(filtra(tasa(lee('Door-Creak-Short'), 1.35), 300, 5000))[:int(.55 * SR)], .32, .10))) * .6
E['tela'] = norma(filtra(recorta(lee('foley-fabric-slide')), 150, 5000)) * .5
# --- lejos: el edificio
met = lee('cinematic-metal-massive'); E['edificio0'] = norma(filtra(bordes(tasa(met, .45)[:int(5 * SR)], .3, 2), 50, 900)) * .7; E['edificio1'] = norma(filtra(lee('impact-heavy-soft'), hi=380)) * .7
E['edificio2'] = norma(filtra(tasa(lee('foley-wood-slide'), .4), 80, 1100)) * .5; E['gota'] = norma(recorta(lee('Drip-Single'))) * .5; E['telefono'] = norma(filtra(lee('phone-ring-classic')[:int(3 * SR)], 350, 3000)) * .5
E['grave'] = norma(filtra(bordes(lee('bass-rumble-long'), .4, 1.5), hi=160)) * .8

tira, ix, t = [], {}, 0
for k, x in E.items():
    x = bordes(np.asarray(x), .002, .015); s = np.zeros(int(.05 * SR)); ix[k] = [round((t + len(s)) / SR, 4), round(len(x) / SR, 4)]; tira += [s, x, s]; t += len(x) + 2 * len(s)
def mp3(x, n, k): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(1 if x.ndim == 1 else 2), '-i', '-', '-b:a', k, os.path.join(AQUI, '..', n)], input=np.clip(x, -1, 1).astype('<f4').tobytes(), check=True)
mp3(np.concatenate(tira), 'efectos.mp3', '96k'); json.dump(ix, open(os.path.join(AQUI, '../efectos.json'), 'w'), separators=(',', ':'))

def lazo(x, d, c=1.0): # se repite sin salto: la cola se funde con el comienzo; medio segundo de más a cada lado
    n, m = int(d * SR), int(c * SR); y = x[:n + m].copy(); w = np.sin(np.linspace(0, np.pi / 2, m)); w = w[:, None] if y.ndim > 1 else w
    y[:m] = y[:m] * w + y[n:n + m] * w[::-1]; y = y[:n]; h = int(.5 * SR); return np.concatenate([y[-h:], y, y[:h]])
ne = lee('Detail-Neon-Hum'); tb = lee('Detail-Tube-Buzz'); T = np.arange(int(12 * SR)) / SR
zum = sum(a * np.sin(2 * np.pi * f * T + f) for f, a in ((100, .5), (200, .42), (300, .20), (400, .22), (600, .10), (800, .06), (1200, .03)))
zum = .55 * norma(zum) * (1 + .05 * np.sin(2 * np.pi * .5 * T)) + .55 * norma(filtra(ne[:len(T)], 90, 6000)) + .22 * norma(filtra(tb[:len(T)], lo=700)); mp3(norma(lazo(zum, 10), .6), 'tubo.mp3', '80k')
sa = lee('Bed-Room-Tone', True)[:18 * SR]; ve = lee('Mid-Ventilation-Hum', True)[:18 * SR]; dr = np.tile(lee('Bed-Drone-Deep-Loop', True), (2, 1))[:18 * SR]
sala = .5 * filtra(norma(sa), lo=30) + .5 * filtra(norma(ve), hi=1800) + .45 * filtra(norma(dr), hi=140); mp3(norma(lazo(sala, 16), .6), 'sala.mp3', '96k')
print(len(E), 'efectos', round(t / SR, 1), 's'); [print(f, os.path.getsize(os.path.join(AQUI, '..', f)) // 1024, 'KB') for f in ('efectos.mp3', 'tubo.mp3', 'sala.mp3')]
