/* De una escena que se pinta por instantes a un archivo .mp4, en el
   navegador y sin servidor: WebCodecs codifica cada cuadro y mp4-muxer los
   mete en el archivo. No graba la pantalla: pinta cuadro por cuadro, así que
   el video sale parejo aunque el computador sea lento. El sonido llega ya
   hecho (shorts-sonido.js) y se codifica a la par. */
import { Muxer, ArrayBufferTarget } from "mp4-muxer";

/* De mejor a peor. H.264 lo aceptan todas las redes; VP9 queda para los
   navegadores que no traen H.264, y YouTube sí lo recibe. */
const FORMATOS = [
  { codec: "avc1.64002a", mux: "avc", fps: 60 }, { codec: "avc1.4d002a", mux: "avc", fps: 60 },
  { codec: "avc1.640028", mux: "avc", fps: 30 }, { codec: "avc1.42e028", mux: "avc", fps: 30 },
  { codec: "vp09.00.41.08", mux: "vp9", fps: 30 }
];
const ajustes = (f, width, height) => Object.assign({ codec: f.codec, width, height, framerate: f.fps, bitrate: f.fps === 60 ? 11e6 : 7e6 },
  f.mux === "avc" ? { avc: { format: "avc" } } : {});

export async function formatoPosible(width, height) {
  if (typeof VideoEncoder !== "function" || typeof VideoFrame !== "function") return null;
  for (const f of FORMATOS) {
    try { if ((await VideoEncoder.isConfigSupported(ajustes(f, width, height))).supported) return f; } catch (e) { /* el siguiente */ }
  }
  return null;
}

/* AAC es lo que esperan todas; Opus, lo que hay donde no viene AAC. */
const SONIDOS = [{ codec: "mp4a.40.2", mux: "aac" }, { codec: "opus", mux: "opus" }];
const ajustesSonido = (f, sampleRate) => ({ codec: f.codec, sampleRate, numberOfChannels: 2, bitrate: 192000 });
export async function sonidoPosible(sampleRate) {
  if (typeof AudioEncoder !== "function" || typeof AudioData !== "function") return null;
  for (const f of SONIDOS) {
    try { if ((await AudioEncoder.isConfigSupported(ajustesSonido(f, sampleRate))).supported) return f; } catch (e) { /* el siguiente */ }
  }
  return null;
}

/* Cede el hilo sin setTimeout, que en una pestaña de fondo espera un segundo. */
const respira = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });

/* `pinta(ctx, ms)` dibuja el instante; `avance(0..1, canvas)` cuenta cómo va;
   `sigue()` en false cancela (y devuelve null). `sonido`: el AudioBuffer con
   todo lo que se oye, y `formatoSonido` de `sonidoPosible`; sin ellos, mudo. */
export async function grabaVideo({ ancho, alto, total, formato, pinta, avance, sigue, sonido, formatoSonido }) {
  const conSonido = !!(sonido && formatoSonido);
  const canvas = document.createElement("canvas");
  canvas.width = ancho; canvas.height = alto;
  const ctx = canvas.getContext("2d", { alpha: false });
  const muxer = new Muxer(Object.assign({ target: new ArrayBufferTarget(), fastStart: "in-memory", video: { codec: formato.mux, width: ancho, height: alto, frameRate: formato.fps } },
    conSonido ? { audio: { codec: formatoSonido.mux, numberOfChannels: 2, sampleRate: sonido.sampleRate } } : {}));
  let fallo = null;
  const enc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { fallo = e; } });
  const encS = conSonido ? new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { fallo = e; } }) : null;
  /* El sonido va medio segundo por delante de la imagen, de a décimas. */
  let oido = 0;
  const suena = hasta => {
    const hz = sonido.sampleRate, fin = Math.min(sonido.length, Math.round(total / 1000 * hz), Math.round(hasta * hz)), trozo = Math.round(hz / 10);
    while (oido < fin && !fallo) {
      const n = Math.min(trozo, fin - oido), data = new Float32Array(n * 2);
      for (let c = 0; c < 2; c++) data.set(sonido.getChannelData(Math.min(c, sonido.numberOfChannels - 1)).subarray(oido, oido + n), n * c);
      const d = new AudioData({ format: "f32-planar", sampleRate: hz, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(oido * 1e6 / hz), data });
      try { encS.encode(d); } finally { d.close(); }
      oido += n;
    }
  };
  try {
    enc.configure(ajustes(formato, ancho, alto));
    if (encS) encS.configure(ajustesSonido(formatoSonido, sonido.sampleRate));
    const n = Math.max(1, Math.round(total / 1000 * formato.fps));
    let cedido = performance.now();
    for (let i = 0; i < n; i++) {
      if (fallo) throw fallo;
      if (!sigue()) return null;
      pinta(ctx, i * 1000 / formato.fps);
      if (encS) suena(i / formato.fps + 0.5);
      const cuadro = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / formato.fps), duration: Math.round(1e6 / formato.fps) });
      try { enc.encode(cuadro, { keyFrame: i % (formato.fps * 2) === 0 }); } finally { cuadro.close(); }
      while (enc.encodeQueueSize > 6 && !fallo && sigue()) await respira();
      if (performance.now() - cedido > 40) { avance(i / n, canvas); await respira(); cedido = performance.now(); }
    }
    if (encS) { suena(Infinity); await encS.flush(); }
    await enc.flush();
    if (fallo) throw fallo;
    if (!sigue()) return null;
    muxer.finalize();
    avance(1, canvas);
    return new Blob([muxer.target.buffer], { type: "video/mp4" });
  } finally { for (const e of [enc, encS]) if (e && e.state !== "closed") e.close(); }
}
