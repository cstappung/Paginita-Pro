/* Las portadas en movimiento. Cada foto (`portadas-3d.js`) lleva en `data-v`
   la dirección de su video sin extensión: unos segundos en bucle que parten
   justo en el cuadro de la foto, así que al empezar no se nota el cambio.
   Una portada se mueve SOLO mientras se la señala —el cursor encima, el foco
   del teclado o el dedo apoyado— y nunca hay más de un video a la vez
   (pedido de la dueña, dic 2026: con todas moviéndose, la página cansaba y
   gastaba de más). Al irse, el video se desvanece, se quita y queda la foto.
   Ninguna se mueve con «reducir movimiento», con el ahorro de datos, con la
   pestaña escondida ni en el banner en pausa.
   No hace falta avisar al repintar una lista: se escucha en el documento. */

/* Lo que se señala: el trozo más chico que tenga una portada dentro. */
const ZONA = ".jg-mn,.jg-ban,.jg-mn-arte,.jg-bv-portada,button,a";
/* Cuánto hay que quedarse encima (ms): cruzar la lista con el ratón, o
   desplazarla con el dedo, no pide videos. */
export const esperaVideo = tipo => (tipo === "touch" ? 220 : tipo === "teclado" ? 0 : 90);
const ADIOS = 220;         // lo que dura el desvanecido (`.jg-foto-v` en juegos.html)

let zona = null, foto = null, video = null, turno = 0, vetado = false;

const pide = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
const sinVideos = () => vetado || document.hidden || pide("(prefers-reduced-motion: reduce)") || !!(navigator.connection && navigator.connection.saveData);

/* H.264 primero (casi todos lo decodifican por hardware); webm para quien no lo trae. */
let ext = null;
function extension() {
  if (ext === null) {
    const v = document.createElement("video");
    ext = !v.canPlayType ? "" : v.canPlayType('video/mp4; codecs="avc1.64001f"') ? "mp4" : v.canPlayType('video/webm; codecs="vp9"') ? "webm" : "";
  }
  return ext;
}

/* La foto de una zona. En el banner, la de la diapositiva que se ve. */
function fotoDe(z) {
  if (!z.matches(".jg-ban")) return z.querySelector("img[data-v]");
  return z.classList.contains("pausa") ? null : z.querySelector(".jg-ban-c.on img[data-v]");
}
function zonaDe(el) {
  for (let z = el && el.closest ? el.closest(ZONA) : null; z; z = z.parentElement && z.parentElement.closest(ZONA)) if (z.matches(".jg-ban") || z.querySelector("img[data-v]")) return z;
  return null;
}

function quita() {
  const v = video;
  foto = video = null;
  if (!v) return;
  v.classList.remove("va");
  setTimeout(() => { v.pause(); v.remove(); v.removeAttribute("src"); v.load(); }, ADIOS);   // suelta el decodificador
}
function pone(img) {
  const e = extension(), [ruta, huella] = img.dataset.v.split("?");
  if (!e) return;
  const v = document.createElement("video");
  v.className = img.className + " jg-foto-v";
  v.muted = v.loop = v.playsInline = true;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
  v.disablePictureInPicture = v.disableRemotePlayback = true;
  v.tabIndex = -1; v.preload = "auto";
  v.addEventListener("playing", () => { if (video === v) v.classList.add("va"); }, { once: true });
  v.addEventListener("error", () => { if (video === v) { delete img.dataset.v; quita(); } });
  v.src = `${ruta}.${e}?${huella}`;
  foto = img; video = v;
  img.after(v);
  const p = v.play();
  /* El modo de bajo consumo del iPhone no deja empezar: se queda la foto. */
  if (p) p.catch(err => { if (err && err.name === "NotAllowedError" && video === v) { vetado = true; quita(); } });
}

/* Deja corriendo la de la zona señalada, y ninguna otra. */
function revisa() {
  turno = 0;
  if (zona && !zona.isConnected) zona = null;
  const img = zona && !sinVideos() ? fotoDe(zona) : null;
  if (img === foto && (!img || video.isConnected)) return;
  quita();
  if (img) pone(img);
}
function señala(z, tipo) {
  if (z === zona) return;
  zona = z;
  clearTimeout(turno);
  if (foto && (!z || fotoDe(z) !== foto)) quita();
  if (z) turno = setTimeout(revisa, esperaVideo(tipo));
}
/* Lo llama el banner al cambiar de diapositiva, al pausar y al reanudar. */
export const repasaVideos = () => { if (zona) { clearTimeout(turno); turno = setTimeout(revisa, 60); } };

export function animaPortadas() {
  document.addEventListener("pointerover", e => señala(zonaDe(e.target), e.pointerType));
  /* El dedo se levanta o empieza a desplazar, o el cursor sale de la ventana. */
  document.addEventListener("pointerout", e => { if (!e.relatedTarget) señala(null); });
  document.addEventListener("pointercancel", () => señala(null));
  document.addEventListener("focusin", e => { let v = false; try { v = e.target.matches(":focus-visible"); } catch (x) { /* navegador viejo */ } if (v) señala(zonaDe(e.target), "teclado"); });
  document.addEventListener("focusout", e => { if (zona && zona.contains(e.target) && !zona.matches(":hover")) señala(null); });
  document.addEventListener("visibilitychange", revisa);
}
