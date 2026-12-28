// El sonido de un video: la canción con todas sus pistas y los efectos del juego (Star Power…) en su lugar exacto.
// Nada suena mientras se crea: los efectos se anotan y al final el navegador lo mezcla todo de una vez.
import { SongAudio, muestras } from '../audio/audio.js';
import { volumen } from './guion.js';

export const TASA = 48000;

export class AudioVideo extends SongAudio {
  constructor() {
    super();
    this.efectos = [];
    this.v = 0; // el segundo del video en que va
  }

  playSample(nombre, vol = 1, delay = 0) {
    this.efectos.push({ nombre, vol, v: this.v + delay });
    return true;
  }

  // los de respaldo y el silencio al fallar no hacen falta: el bot no falla
  sfx() {}
  setMuted() {}

  // `g` es el guion → AudioBuffer estéreo de g.total segundos
  async mezcla(g) {
    const ctx = new OfflineAudioContext(2, Math.ceil(g.total * TASA), TASA);
    const cancion = ctx.createGain(), efectos = ctx.createGain();
    cancion.connect(ctx.destination);
    efectos.connect(ctx.destination);
    const [[, v0], ...resto] = volumen(g);
    for (const [nodo, vol] of [[cancion, 1], [efectos, 0.5]]) {
      nodo.gain.setValueAtTime(v0 * vol, 0);
      for (const [t, x] of resto) nodo.gain.linearRampToValueAtTime(x * vol, t);
    }
    const pon = (buf, cuando, desde, a, vol = 1) => {
      if (!buf || desde >= buf.duration) return;
      const s = ctx.createBufferSource(), n = ctx.createGain();
      s.buffer = buf;
      n.gain.value = vol;
      s.connect(n).connect(a);
      s.start(Math.max(0, cuando), desde);
    };
    for (const b of Object.values(this.buffers)) pon(b, -g.ini, Math.max(0, g.ini), cancion);
    for (const e of this.efectos) pon(muestras(e.nombre)[0], e.v, 0, efectos, e.vol);
    const out = await ctx.startRendering();
    // sin saturar: varias pistas a la vez pueden pasarse
    let tope = 0;
    const C = [out.getChannelData(0), out.getChannelData(1)];
    for (const c of C) for (let i = 0; i < c.length; i++) { const x = Math.abs(c[i]); if (x > tope) tope = x; }
    const k = tope > 0 ? Math.min(1.5, 0.95 / tope) : 1;
    for (const c of C) for (let i = 0; i < c.length; i++) c[i] *= k;
    return out;
  }
}
