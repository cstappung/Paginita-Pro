// De una sesión de video a un .mp4, en el navegador y sin servidor: WebCodecs codifica cada cuadro y el sonido, y
// mp4-muxer arma el archivo. No graba la pantalla.
import { respira } from './sesion.js';

// De mejor a peor. H.264 y AAC los aceptan todas las redes; lo demás queda para el navegador que no los traiga
const VIDEO = [
  { codec: 'avc1.64002a', mux: 'avc', fps: 60 }, { codec: 'avc1.4d002a', mux: 'avc', fps: 60 },
  { codec: 'avc1.640028', mux: 'avc', fps: 30 }, { codec: 'avc1.42e028', mux: 'avc', fps: 30 },
  { codec: 'vp09.00.41.08', mux: 'vp9', fps: 30 },
];
const AUDIO = [{ codec: 'mp4a.40.2', mux: 'aac' }, { codec: 'opus', mux: 'opus' }];
const ajusteV = (f, width, height) => ({ codec: f.codec, width, height, framerate: f.fps, bitrate: f.fps === 60 ? 12e6 : 8e6, ...(f.mux === 'avc' ? { avc: { format: 'avc' } } : {}) });
const ajusteA = (f, sampleRate) => ({ codec: f.codec, sampleRate, numberOfChannels: 2, bitrate: 192000 });

async function primero(lista, Codificador, ajuste) {
  for (const f of lista) {
    try { if ((await Codificador.isConfigSupported(ajuste(f))).supported) return f; } catch { /* el siguiente */ }
  }
  return null;
}
// {video, audio} que sirven aquí, o null si el navegador no puede
export async function formatos(ancho, alto, tasa) {
  if (typeof VideoEncoder !== 'function' || typeof AudioEncoder !== 'function') return null;
  const video = await primero(VIDEO, VideoEncoder, (f) => ajusteV(f, ancho, alto));
  const audio = await primero(AUDIO, AudioEncoder, (f) => ajusteA(f, tasa));
  return video && audio ? { video, audio } : null;
}

// `avance(0…1)` cuenta cómo va; `sigue()` en false cancela (y devuelve null)
export async function graba({ sesion, formato, avance, sigue }) {
  const { Muxer, ArrayBufferTarget } = await import('../../vendor/mp4-muxer-5.2.2/mp4-muxer.min.mjs');
  const { canvas, guion } = sesion, { fps } = formato.video, tasa = 48000;
  const muxer = new Muxer({
    target: new ArrayBufferTarget(), fastStart: 'in-memory',
    video: { codec: formato.video.mux, width: canvas.width, height: canvas.height, frameRate: fps },
    audio: { codec: formato.audio.mux, numberOfChannels: 2, sampleRate: tasa },
  });
  let fallo = null;
  const error = (e) => { fallo = e; };
  const ev = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error });
  const ea = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error });
  const revisa = () => { if (fallo) throw fallo; return sigue(); };
  try {
    ev.configure(ajusteV(formato.video, canvas.width, canvas.height));
    ea.configure(ajusteA(formato.audio, tasa));
    const n = Math.round(guion.total * fps);
    let cedido = performance.now();
    for (let i = 0; i < n; i++) {
      if (!revisa()) return null;
      sesion.cuadro(i / fps, 1 / fps);
      const cuadro = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
      try { ev.encode(cuadro, { keyFrame: i % (fps * 2) === 0 }); } finally { cuadro.close(); }
      while (ev.encodeQueueSize > 6 && revisa()) await respira();
      if (performance.now() - cedido > 40) { avance(i / n); await respira(); cedido = performance.now(); }
    }
    await ev.flush();
    if (!revisa()) return null;
    // el sonido va al final: recién ahí se sabe cuándo sonó cada efecto
    const mezcla = await sesion.audio.mezcla(guion), L = mezcla.getChannelData(0), R = mezcla.getChannelData(1), B = 4800;
    for (let i = 0; i < L.length; i += B) {
      if (!revisa()) return null;
      const k = Math.min(B, L.length - i), data = new Float32Array(k * 2);
      data.set(L.subarray(i, i + k), 0);
      data.set(R.subarray(i, i + k), k);
      const a = new AudioData({ format: 'f32-planar', sampleRate: tasa, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / tasa), data });
      try { ea.encode(a); } finally { a.close(); }
      while (ea.encodeQueueSize > 40 && revisa()) await respira();
    }
    await ea.flush();
    if (!revisa()) return null;
    muxer.finalize();
    avance(1);
    return new Blob([muxer.target.buffer], { type: 'video/mp4' });
  } finally {
    for (const e of [ev, ea]) if (e.state !== 'closed') e.close();
  }
}
