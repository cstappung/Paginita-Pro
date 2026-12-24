"""Herramientas para fabricar los sonidos de Trastienda (las usan sonidos.py y sonidos_hondo.py)."""
import os, subprocess, sys, glob, json
import numpy as np
from scipy import signal as sg
SR = 44100; AQUI = os.path.dirname(os.path.abspath(__file__)); BASE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/snd'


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
def campana(fs, d, s): # lata: parciales que no calzan entre sí
    n = int(d * SR); t = np.arange(n) / SR; r = np.random.default_rng(s); return sum(np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-t * (16 + f / 260)) / (i + 1)**.6 for i, f in enumerate(fs)) + filtra(r.normal(size=n), 2500, 9000) * np.exp(-t * 240) * 1.6
def lazo(x, d, c=1.0): # se repite sin salto: la cola se funde con el comienzo; medio segundo de más a cada lado
    n, m = int(d * SR), int(c * SR); y = x[:n + m].copy(); w = np.sin(np.linspace(0, np.pi / 2, m)); w = w[:, None] if y.ndim > 1 else w
    y[:m] = y[:m] * w + y[n:n + m] * w[::-1]; y = y[:n]; h = int(.5 * SR); return np.concatenate([y[-h:], y, y[:h]])
def mp3(x, n, k): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(1 if x.ndim == 1 else 2), '-i', '-', '-b:a', k, os.path.join(AQUI, '..', n)], input=np.clip(x, -1, 1).astype('<f4').tobytes(), check=True)
def soplo(d, f, s, ent): n = int(d * SR); x = np.random.default_rng(s).normal(size=n); y = reson(x, f, 500) + .6 * reson(x, f * 2.6, 900) + .12 * filtra(x, lo=3500); return norma(filtra(y, lo=220) * (env(n, (0, 0), (.55, 1), (.9, .7), (1, 0)) if ent else env(n, (0, 0), (.12, 1), (.5, .5), (1, 0))))
