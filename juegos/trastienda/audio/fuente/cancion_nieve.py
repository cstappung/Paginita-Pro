"""La canción que cantan los pájaros de La cumbre: la suma a la tira del nivel 7
   como `l_cancion`.  python cancion_nieve.py <canción.mp3>
   Correr siempre justo después de sonidos_nieve.py, que deja la tira sin ella (y
   así el juego vuelve solo al canto propio). El mp3 original no se guarda aquí."""
import json, os, subprocess as sp, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); TIRA = os.path.join(AQUI, '../nieve.mp3'); INDICE = TIRA[:-3] + 'json'
SR = 44100
DURA = 82  # segundos del comienzo que se usan; después vuelve a empezar

def lee(p): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
fuerza = lambda x: float(np.sqrt(np.mean(x * x)))

def ecualiza(x, puntos):
    f = np.fft.rfftfreq(len(x), 1 / SR); db = np.interp(np.log2(np.maximum(f, 1)), [np.log2(a) for a, _ in puntos], [b for _, b in puntos])
    return np.fft.irfft(np.fft.rfft(x) * 10 ** (db / 20), len(x))

def parejo(x):  # los pasajes que se apagan suben a la mitad, para que el viento no los tape
    k = 50; x = x[:len(x) // k * k]; p = np.add.reduceat(x * x, np.arange(0, len(x), k)) / k; h = np.hanning(3 * SR // k); p = np.convolve(p, h / h.sum(), 'same')
    n = np.interp(np.arange(len(x)), np.arange(len(p)) * k, np.sqrt(p + 1e-9)); m = np.median(n); return x * (m / np.maximum(n, m * .12)) ** .6

def lazo(x, cruce):  # el final se funde con el comienzo, y se repite el primer segundo, como espera `bucles()` en sonido.js
    k = int(cruce * SR); u = np.linspace(0, 1, k); c = x[:-k].copy(); c[:k] = x[:k] * np.sqrt(u) + x[-k:] * np.sqrt(1 - u); return np.concatenate([c, c[:SR]])

if __name__ == '__main__':
    tira = lee(TIRA); ix = json.load(open(INDICE)); assert 'l_cancion' not in ix, 'ya está: correr antes sonidos_nieve.py'
    x = lee(sys.argv[1]); w = SR // 10; e = np.array([fuerza(x[i:i + w]) for i in range(0, len(x) - w, w)]); x = x[int(np.argmax(e > e.max() * .03)) * w:][:DURA * SR]
    # Más del 90 % de su fuerza está bajo 150 Hz, que un parlante chico no da: se bajan los graves y se levanta lo que sí se oye.
    x = parejo(ecualiza(x, [(1, -60), (35, -30), (60, -16), (110, -10), (180, 0), (400, 6), (900, 9), (3000, 9), (7000, 3), (16000, -6)]))
    x = np.tanh(x / fuerza(x) * .55); x = lazo(x * .2 / fuerza(x), 2.5)
    z = np.zeros(int(.05 * SR)); ix['l_cancion'] = [round((len(tira) + len(z)) / SR, 4), round(len(x) / SR, 4)]
    sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', TIRA], input=np.concatenate([tira, z, x, z]).astype(np.float32).tobytes(), check=True)
    json.dump(ix, open(INDICE, 'w'), separators=(',', ':')); print(ix['l_cancion'], os.path.getsize(TIRA) // 1024, 'KB', 'pico', round(np.abs(x).max(), 2))
