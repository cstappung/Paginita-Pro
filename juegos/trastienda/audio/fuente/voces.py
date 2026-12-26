"""Las voces de Trastienda: Tomás en susurro y Nora por teléfono.
   python voces.py <carpeta con los .onnx de Supertonic 3>   (pip install sherpa-onnx numpy scipy)
   La voz se genera y se le cambia la vibración de la garganta por aire: así se
   susurra de verdad, y queda sin timbre de máquina. Deja ../voces.mp3 y ../voces.json.
   python voces.py <carpeta> hotel   hace solo ../hotel.mp3 y ../hotel.json, lo que se dice nada más que en el nivel 4.
   Las frases son las de colabtex/src/trastienda/textos.js (FRASES y LLAMADAS)."""
import json, os, subprocess, sys
import numpy as np, sherpa_onnx as s
from scipy.linalg import solve_toeplitz
from scipy.signal import butter, lfilter, sosfiltfilt
AQUI = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1] + '/'; SR = 44100; rng = np.random.default_rng(7)
TOMAS, NORA = 6, 1
F = {
    'hola': ["Espérame. Voy contigo."], 'oye': ["Para. ¿Oíste eso?", "Shh. Escucha.", "Hay alguien más aquí."], 'detras': ["Está detrás de ti.", "No te des vuelta. Camina."],
    'ahi': ["Ahí. No te muevas."], 'corre': ["¡Corre!"], 'archivador': ["Aquí hay un archivador.", "Yo reviso este."], 'fusible': ["Encontré un fusible."], 'pila': ["Toma, una pila."], 'lata': ["Toma, una lata."],
    'gracias': ["Gracias.", "Pensé que no venías."], 'saca': ["Te tengo. Vamos.", "Ya estás. No hagas ruido."], 'tablero': ["Un tablero. Bájalo tú, yo vigilo."], 'corte': ["Se cortó la luz. Vámonos de aquí."],
    'salida': ["La luz verde. Es la salida."], 'espera': ["Te espero aquí."], 'sigue': ["Voy contigo."], 'sefue': ["Creo que se fue."],
    'nora': ["¿Aló? No bajes el último sin saber hacia dónde vas a correr.", "Cuelga rápido. Él también oye el teléfono.", "Ya no busco la salida. Encontré una escalera que baja.",
             "¿Aló? Si se apaga su lámpara, apaga la tuya. Ya.", "No te mira a ti. Mira lo que llevas en la mano.", "Desde aquí se oye agua. Mucha agua.",
             "Recepción. Tiene un visitante. Lo está esperando detrás de usted.", "¿Aló? Cuando suene la campanilla, date vuelta. No lo pienses.", "Está sonando una canción de cumpleaños. No sé de quién es."],
    # con T, los túneles; con P, las piscinas; con H, el hotel; con F, la fiesta
    'oyeT': ["Viene una luz.", "Escucha. Son sus linternas."], 'apagaT': ["Se apagó su luz. Apaga la tuya.", "Ya nos vio. A oscuras, camina."], 'archivadorT': ["Una caja de herramientas.", "Yo reviso esta."], 'fusibleT': ["Encontré un volante."], 'lataT': ["Toma, una bengala."], 'tableroT': ["Una llave de vapor. Ciérrala tú, yo vigilo."], 'corteT': ["Ya no sale vapor de este lado. Cuidado."], 'salidaT': ["Una luz verde. Es la compuerta."], 'oyeP': ["El agua se movió sola.", "Mira el reflejo."], 'debajoP': ["No te muevas. Está debajo.", "Shh. Que no se mueva el agua."], 'correP': ["¡Corre! ¡Sal del agua!"], 'archivadorP': ["Hay algo en ese desagüe.", "Yo me meto en este."], 'fusibleP': ["Encontré una llave."], 'lataP': ["Toma, una boya."], 'tableroP': ["Una bomba. Enciéndela tú, yo vigilo."], 'corteP': ["Está subiendo el agua."],
    'oyeH': ["No le quites los ojos de encima.", "Yo lo miro. Tú camina."], 'correH': ["¡La campanilla! ¡Date vuelta!"], 'archivadorH': ["Una maleta. Alguien no alcanzó a irse.", "Yo reviso esta."], 'lataH': ["Toma, un espejo."], 'salidaH': ["Una luz verde. Es el ascensor."],
    'oyeF': ["Está tarareando. Mira al piso.", "No lo mires. Por favor, no lo mires."], 'ahiF': ["Está aquí. Cierra los ojos."], 'correF': ["¡Corre! ¡No mires atrás!"], 'sefueF': ["Se aburrió. Ya puedes mirar."], 'archivadorF': ["Un regalo. No es para nosotros.", "Yo abro este."], 'fusibleF': ["Encontré una vela."], 'lataF': ["Toma, una caja de aplausos."], 'tableroF': ["Una torta. Sopla tú, yo vigilo."], 'corteF': ["Se apagó todo este lado."], 'salidaF': ["La luz verde. Vámonos de esta fiesta."],
}
HOTEL = {'libroH': ["El libro de registro. Ocho nunca se fueron."], 'pistaH': ["Un botón cosido. Esto era de él.", "Anótalo. Ya falta menos."], 'retratoH': ["¿Será él? Muéstraselo tú, yo lo miro."], 'noeraH': ["¡No era él!"], 'libreH': ["Se acordó. Vamos detrás de él."], 'corteH': ["Ese reloj andaba parado. Se va a cortar la luz."]}
SAL = 'voces'
if sys.argv[2:] == ['hotel']: F, SAL = HOTEL, 'hotel'
t = s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=D + 'duration_predictor.onnx', text_encoder=D + 'text_encoder.onnx', vector_estimator=D + 'vector_estimator.onnx', vocoder=D + 'vocoder.onnx', tts_json=D + 'tts.json', unicode_indexer=D + 'unicode_indexer.bin', voice_style=D + 'voice.bin'), num_threads=4)))
def habla(x, quien, v):
    g = s.GenerationConfig(); g.sid = quien; g.speed = v; g.num_steps = 12; g.extra = {'lang': 'es'}; a = np.array(t.generate(x, g).samples); i = np.flatnonzero(np.abs(a) > .012); return a[max(0, i[0] - 1500):i[-1] + 4000]
def pasa(x, lo, hi): return sosfiltfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def susurra(x, orden=46): # LPC: queda la boca (el filtro) y se cambia lo que la excita por ruido con la misma fuerza
    n, p = int(.026 * SR), int(.0065 * SR); w = np.hanning(n); y = np.zeros(len(x) + n); q = np.append(x[0], x[1:] - .94 * x[:-1])
    for i in range(0, len(x) - n, p):
        c = q[i:i + n] * w; r = np.correlate(c, c, 'full')[n - 1:n + orden]
        if r[0] < 1e-7: continue
        r[0] *= 1.0004; a = solve_toeplitz(r[:-1], r[1:]); g = np.sqrt(max(1e-12, r[0] - a @ r[1:]) / (w @ w)); y[i:i + n] += lfilter([g], np.append(1, -a), rng.normal(size=n)) * w
    return pasa(lfilter([1], [1, -.55], y[:len(x)]), 180, 11000)
norma = lambda x, k: np.tanh(x / (np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2)) + 1e-9) * k)
tira, ix, u = [], {}, 0
for k, l in F.items():
    for i, x in enumerate(l):
        if k == 'nora': y = habla(x, NORA, .9); m = len(y); y = norma(y, .3) * .5 + norma(susurra(y), .3) * .8; y = np.tanh(pasa(y, 380, 2900) * 2.2); y = norma(y + pasa(rng.normal(size=m), 500, 3000) * .012, .26)
        else: y = norma(susurra(habla(x, TOMAS, 1.12 if k[:5] in ('corre', 'noera') else 1.0)), .24)
        h = min(400, len(y) // 4); y[:h] *= np.linspace(0, 1, h); y[-h:] *= np.linspace(1, 0, h); z = np.zeros(int(.05 * SR)); ix[k + str(i)] = [round((u + len(z)) / SR, 4), round(len(y) / SR, 4)]; tira += [z, y, z]; u += len(y) + 2 * len(z)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', os.path.join(AQUI, f'../{SAL}.mp3')], input=np.concatenate(tira).astype('<f4').tobytes(), check=True)
json.dump(ix, open(os.path.join(AQUI, f'../{SAL}.json'), 'w'), separators=(',', ':')); print(len(ix), 'frases', round(u / SR, 1), 's', os.path.getsize(os.path.join(AQUI, f'../{SAL}.mp3')) // 1024, 'KB')
