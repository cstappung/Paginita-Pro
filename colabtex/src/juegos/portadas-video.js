/* Las portadas en movimiento. Cada foto (`portadas-3d.js`) lleva en `data-v`
   la dirección de su video sin extensión: unos segundos en bucle que parten
   justo en el cuadro de la foto, así que al empezar no se nota el cambio.
   Aquí se decide cuáles corren, porque un video cuesta batería y datos:
   - solo las que se ven, y como mucho `TOPE` a la vez (las más centradas);
     al salir de la pantalla el video se quita y queda la foto;
   - si con ellos el equipo dibuja a tirones, el tope baja a la mitad (`mide`);
   - ninguna con «reducir movimiento», con el ahorro de datos o con la
     pestaña escondida; la pausa del banner también las para.
   No hace falta avisar al repintar una lista: el `load` de cada imagen
   (que sube por captura) la anota sola. */
const HOLGURA = "0px 0px 40px 0px";
let corre = null;          // el que vigila qué se ve; null mientras no haya nada
const seVen = new Set();   // fotos en pantalla
const videos = new Map();  // foto → su <video>
let turno = 0, vetado = false;

const pide = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
const sinVideos = () => vetado || document.hidden || pide("(prefers-reduced-motion: reduce)") || !!(navigator.connection && navigator.connection.saveData);
/* En el celular caben pocas tarjetas y hay menos con qué moverlas. */
export const topeVideos = (tactil, nucleos) => (tactil ? 6 : nucleos && nucleos < 6 ? 10 : 18);
let freno = Infinity, midiendo = false;
const tope = () => Math.min(freno, topeVideos(pide("(pointer: coarse)"), navigator.hardwareConcurrency));
/* ¿Da abasto el equipo? Se cuentan los cuadros que los videos se saltan en
   dos segundos: si es más de uno de cada cinco, el tope baja a la mitad
   (hasta 2) y se vuelve a medir. No sirve contar los cuadros de la página:
   Chrome la baja a propósito al ritmo del video, aunque vaya sobrado. */
function mide() {
  if (midiendo || videos.size < 3) return;
  midiendo = true;
  setTimeout(() => {
    const van = [...videos.values()].filter(v => v.getVideoPlaybackQuality && !v.paused);
    const cuenta = () => van.reduce((s, v) => { const q = v.getVideoPlaybackQuality(); return [s[0] + q.droppedVideoFrames, s[1] + q.totalVideoFrames]; }, [0, 0]);
    const a = cuenta();
    setTimeout(() => {
      midiendo = false;
      const b = cuenta(), total = b[1] - a[1];
      if (document.hidden || van.some(v => !v.isConnected) || total < van.length * 10) return;   // cambió a medio medir: no cuenta
      if ((b[0] - a[0]) / total > 0.2) { freno = Math.max(2, Math.floor(van.length / 2)); reparte(); }
    }, 2000);
  }, 1200);
}

/* H.264 primero (casi todos lo decodifican por hardware); webm para quien no lo trae. */
let ext = null;
function extension() {
  if (ext === null) {
    const v = document.createElement("video");
    ext = !v.canPlayType ? "" : v.canPlayType('video/mp4; codecs="avc1.64001f"') ? "mp4" : v.canPlayType('video/webm; codecs="vp9"') ? "webm" : "";
  }
  return ext;
}

function quita(img) {
  const v = videos.get(img);
  if (!v) return;
  videos.delete(img);
  v.pause(); v.remove(); v.removeAttribute("src"); v.load();   // suelta el decodificador ya
}
function pone(img) {
  const e = extension(), [ruta, huella] = img.dataset.v.split("?");
  if (!e || videos.has(img)) return;
  const v = document.createElement("video");
  v.className = img.className + " jg-foto-v";
  v.muted = v.loop = v.playsInline = true;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
  v.disablePictureInPicture = v.disableRemotePlayback = true;
  v.tabIndex = -1; v.preload = "auto";
  v.addEventListener("playing", () => v.classList.add("va"), { once: true });
  v.addEventListener("error", () => { if (videos.get(img) === v) { delete img.dataset.v; quita(img); } });
  v.src = `${ruta}.${e}?${huella}`;
  videos.set(img, v);
  img.after(v);
  const p = v.play();
  /* El modo de bajo consumo del iPhone no deja empezar: se queda la foto. */
  if (p) p.catch(err => { if (err && err.name === "NotAllowedError") { vetado = true; reparte(); } });
}

/* Deja corriendo las que corresponde, de la más centrada a la más lejana. */
function reparte() {
  turno = 0;
  for (const img of seVen) if (!img.isConnected) { seVen.delete(img); corre.unobserve(img); }
  for (const img of videos.keys()) if (!seVen.has(img)) quita(img);
  if (sinVideos()) { for (const img of [...videos.keys()]) quita(img); return; }
  const cx = innerWidth / 2, cy = innerHeight / 2;
  const orden = [...seVen].filter(i => i.dataset.v && !i.closest(".jg-ban.pausa")).map(img => {
    const r = img.getBoundingClientRect();
    return { img, d: Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) };
  }).sort((a, b) => a.d - b.d).slice(0, tope()).map(x => x.img);
  const van = new Set(orden);
  for (const img of [...videos.keys()]) if (!van.has(img)) quita(img);
  orden.forEach(pone);
  mide();
}
/* Un respiro antes de repartir: al desplazarse rápido no se piden videos
   de tarjetas que solo pasan. */
const luego = (ms = 140) => { clearTimeout(turno); turno = setTimeout(reparte, ms); };
/* Lo llama el banner al pausar o reanudar. */
export const repasaVideos = () => { if (corre) luego(0); };

export function animaPortadas() {
  if (corre || typeof IntersectionObserver !== "function") return;
  corre = new IntersectionObserver(es => {
    for (const e of es) e.isIntersecting ? seVen.add(e.target) : seVen.delete(e.target);
    luego();
  }, { rootMargin: HOLGURA, threshold: 0.25 });
  const anota = img => { if (img.dataset && img.dataset.v && !img.dataset.vista) { img.dataset.vista = "1"; corre.observe(img); } };
  document.addEventListener("load", e => { if (e.target.tagName === "IMG") anota(e.target); }, true);
  document.querySelectorAll("img[data-v]").forEach(i => { if (i.complete) anota(i); });
  document.addEventListener("visibilitychange", () => luego(0));
}
