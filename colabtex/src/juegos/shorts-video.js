/* De una escena que se pinta por instantes a un archivo .mp4, en el
   navegador y sin servidor: WebCodecs codifica cada cuadro y mp4-muxer los
   mete en el archivo. No graba la pantalla: pinta cuadro por cuadro, así que
   el video sale parejo aunque el computador sea lento. No lleva sonido: las
   repeticiones no lo guardan. */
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

/* Cede el hilo sin setTimeout, que en una pestaña de fondo espera un segundo. */
const respira = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });

/* `pinta(ctx, ms)` dibuja el instante; `avance(0..1, canvas)` cuenta cómo va;
   `sigue()` en false cancela (y devuelve null). */
export async function grabaVideo({ ancho, alto, total, formato, pinta, avance, sigue }) {
  const canvas = document.createElement("canvas");
  canvas.width = ancho; canvas.height = alto;
  const ctx = canvas.getContext("2d", { alpha: false });
  const muxer = new Muxer({ target: new ArrayBufferTarget(), fastStart: "in-memory", video: { codec: formato.mux, width: ancho, height: alto, frameRate: formato.fps } });
  let fallo = null;
  const enc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { fallo = e; } });
  try {
    enc.configure(ajustes(formato, ancho, alto));
    const n = Math.max(1, Math.round(total / 1000 * formato.fps));
    let cedido = performance.now();
    for (let i = 0; i < n; i++) {
      if (fallo) throw fallo;
      if (!sigue()) return null;
      pinta(ctx, i * 1000 / formato.fps);
      const cuadro = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / formato.fps), duration: Math.round(1e6 / formato.fps) });
      try { enc.encode(cuadro, { keyFrame: i % (formato.fps * 2) === 0 }); } finally { cuadro.close(); }
      while (enc.encodeQueueSize > 6 && !fallo && sigue()) await respira();
      if (performance.now() - cedido > 40) { avance(i / n, canvas); await respira(); cedido = performance.now(); }
    }
    await enc.flush();
    if (fallo) throw fallo;
    if (!sigue()) return null;
    muxer.finalize();
    avance(1, canvas);
    return new Blob([muxer.target.buffer], { type: "video/mp4" });
  } finally { if (enc.state !== "closed") enc.close(); }
}
