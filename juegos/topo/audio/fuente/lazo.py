"""El Topo — deja en `partida.mp3`, `reunion.mp3` y `peligro.mp3` los bucles que toca el juego.

    python3 lazo.py            (desde esta carpeta; necesita numpy y ffmpeg)

Cada archivo es UNA vuelta con 0,12 s de más a cada lado (el COLCHON de
`sonido.js`). La vuelta de los temas propios la da `musica.py`, exacta. La de
la reunión viene de ElevenLabs, que no hace bucles: aquí se busca el largo en
compases donde el final más se parece al principio y se cruza la costura.
Imprime los segundos de cada vuelta: van en `bucle:` de `CANCIONES`.
"""
import os, subprocess
import numpy as np
import musica
from instrumentos import SR

AQUI = os.path.dirname(os.path.abspath(__file__))
COLCHON = int(0.12 * SR)


def abre(n):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{AQUI}/elevenlabs/{n}.mp3", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).T.astype(float)


def flujo(m, paso=256, n=1024):
    v = np.lib.stride_tricks.sliding_window_view(m, n)[::paso] * np.hanning(n)
    return np.log1p(20 * np.abs(np.fft.rfft(v, axis=1)))[:, :300]


def recorta(x, bpm, compases):
    """Una vuelta de x: (y, parecido de la costura 0–1)."""
    S = flujo(x.mean(0))
    S = S - S.mean(0)
    fr = SR / 256
    mejor = (-1, 0, 0)
    a = int(1.2 * fr)
    for k in compases:
        for L in np.arange(k * 240 / bpm - 0.12, k * 240 / bpm + 0.12, 1 / fr):
            l = int(round(L * fr))
            for s in range(a, len(S) - l - int(1.0 * fr), 8):
                u, w = S[s - a // 2:s + a // 2], S[s + l - a // 2:s + l + a // 2]
                if len(w) < len(u):
                    continue
                c = float((u * w).sum() / np.sqrt((u ** 2).sum() * (w ** 2).sum()))
                if c + 0.004 * k > mejor[0]:      # a igual parecido, la vuelta más larga
                    mejor = (c + 0.004 * k, s, l, k, c)
    _, s, l, k, c = mejor
    s, l = s * 256, l * 256
    # afinar con la onda misma: el corrimiento donde calzan mejor las dos orillas
    m, q = x.mean(0), 2048
    u = m[s - q:s + q]
    l += max(range(-400, 401), key=lambda d: float((u * m[s + l + d - q:s + l + d + q]).sum()))
    z = int(0.09 * SR)
    y = x[:, s:s + l].copy()
    w = np.sin(np.linspace(0, np.pi / 2, z))
    y[:, -z:] = y[:, -z:] * w[::-1] + x[:, s - z:s] * w
    return y, k, c


def guarda(n, x, kb=128):
    y = np.concatenate([x[:, -COLCHON:], x, x[:, :COLCHON]], axis=1)
    b = (np.clip(y.T, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libmp3lame", "-b:a", f"{kb}k", f"{AQUI}/../{n}.mp3"], input=b, check=True)
    print(n, "bucle:", round(x.shape[1] / SR, 5))


if __name__ == "__main__":
    guarda("partida", musica.partida())
    guarda("peligro", musica.peligro())
    y, k, c = recorta(abre("reunion"), 116, (16, 20, 22, 23))
    print("reunion:", k, "compases, costura", round(c, 3))
    guarda("reunion", y)
