/* Dibuja Pro — dibuja, adivina y mira cómo se descompone.
 *
 * (Por dentro es `garabato`: el id viejo está en los puntajes, los logros y
 * las partidas guardadas. Ver el bloque de `motor.js`.)
 *
 * El reductor (`redGarabato` / `redVivoGarabato`) decide todo; esta
 * pantalla lo pinta y escribe sola las jugadas del reloj. Lo que hay que
 * saber:
 *
 * - **Lo que se ve depende de la hora.** Cada paso empieza con el rato en
 *   que el cuaderno pasa de mano (`inicio`), De memoria enseña el dibujo
 *   `GB_MIRAR_MS` antes de dejar dibujar, y las vitrinas van destapando
 *   entradas según `guionAlbumGarabato`. El motor ya cuenta esos ratos en
 *   el plazo; aquí un tic de 250 ms recalcula la «vista» y solo repinta si
 *   cambió.
 * - **El taller no se repinta al llegar jugadas.** El lienzo
 *   (`garabato-lienzo.js`), el cuadro de texto y la mesa de En vivo se
 *   montan una vez por paso o turno (la firma lleva su número). Lo que sí
 *   cambia dentro (la palabra, las respuestas) son regiones con su propia
 *   firma: `montaRegion` las olvida al volver a montar.
 * - **Las jugadas del reloj van en relevo**, como en Memazo: el primer
 *   asiento que sigue en la sala escribe `arranca`/`cierra` en cuanto
 *   tocan, y los demás esperan 1,8 s más por asiento.
 * - **Al acabarse el tiempo se manda solo** lo que haya en el lienzo o en
 *   el texto (a 2,5 s y a 0,3 s del plazo, si cambió desde el último
 *   envío), y por eso el `cierra` de un paso espera 1,5 s de más.
 * - **En vivo**, quien dibuja manda un lote cada `LOTE_MS` con lo que
 *   cambió, de a uno: si uno falla se reintenta antes de pedir otro. Quien
 *   mira los reparte en el tiempo (`crearVisor`).
 */
import {
  GB_VARIANTES, GB_FRASES, GB_LARGO, GB_LARGO_CUENTO, GB_LARGO_INTENTO, GB_DIB_MAX, GB_MIRAR_MS, GB_VOTO_MS, GB_ELIGE_MS,
  albumGarabato, esDibujoGarabato, unaObraGarabato, guionAlbumGarabato, duraEntradaGarabato, coloresGarabato, pistaGarabato, jugadasDe
} from "./motor.js";
import { crearLienzo } from "./garabato-lienzo.js";
import { imagenGarabato, reproduceGarabato, laminaCuaderno, cuadrosCuaderno, crearVisor, codigoDe, juntaLotes } from "./garabato-trazos.js";
import { crearGif } from "./garabato-gif.js";
import { suena } from "./sonido.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const RELEVO_MS = 1800;
const AUTO_MS = [2500, 300];
const HOLGURA_PASO = 1500, HOLGURA = 400;
const PELI_MS = 220;   // cada cuadro de la animación al reproducirla
const LOTE_MS = 700;   // En vivo: cada cuánto viaja lo dibujado
const VERBO = { escribe: "Escribir", dibuja: "Dibujar", adivina: "Adivinar", copia: "Copiar de memoria", capa: "Agregar al dibujo", cuadro: "Dibujar el cuadro", vivo: "Dibujar" };
const HIZO = { escribe: "escribió", dibuja: "dibujó", adivina: "creyó que era", copia: "lo copió de memoria", capa: "agregó", cuadro: "hizo este cuadro", vivo: "dibujó" };
/* Las reacciones que se pueden lanzar mientras se abre un cuaderno. Van al
   registro como `reac {a, e}` (el reductor no las mira) y cada pantalla las
   hace volar al verlas llegar. */
const REACCIONES = ["😂", "😍", "😮", "🔥", "💀", "👏"];
const REAC_CADA_MS = 900, REAC_TOPE = 40;
const CORA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.4-4.5-9.3-9C1.3 8 3.5 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.5 0 5.7 3.5 4.3 7-1.9 4.5-9.3 9-9.3 9z" fill="currentColor"/></svg>`;
export const LOGO = `<span class="jg-gb-logo" translate="no" aria-label="Dibuja Pro"><i>Dibuja</i><b>PRO</b></span>`;
const menosMovimiento = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const dedo = () => !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
/* Sube la vista hasta `el` si quedó fuera (arriba, o muy abajo). */
function alaVista(el, donde = "start") {
  if (!el || !el.getBoundingClientRect) return;
  const r = el.getBoundingClientRect(), alto = window.innerHeight || 800;
  if (r.top >= 0 && r.top < alto * .3 && donde === "start") return;
  if (donde !== "start" && r.top >= 60 && r.bottom <= alto) return;
  try { el.scrollIntoView({ block: donde, behavior: menosMovimiento() ? "auto" : "smooth" }); } catch (e) { el.scrollIntoView(); }
}

export function crearGarabato(ctx) {
  const { uid, jugar, terminar, ahora, mirando } = ctx;
  let host = null, muerto = false, est = null, p = null;
  let tic = null, tAuto = null, tEnvio = [], tPeli = null, tLote = null, hecho = "", hechoEn = 0;
  let vistaVista = "", antes = null, sonoVista = "";
  const firmas = {};
  /* El trabajo del paso en curso: su clave, el lienzo o el texto, y lo
     último que se mandó (para no mandarlo dos veces). */
  const sinTrabajo = () => ({ clave: "", lienzo: null, texto: "", enviado: "", enviando: false, fallo: "", ideas: null });
  let trabajo = sinTrabajo();
  let votando = false, saltando = false, eligiendo = false, verAlbum = 0, peli = { urls: [], i: 0 };
  let hiloVisto = "", parar = null, ticVisto = -1, fiestaVista = false, raspe = 0;
  /* En vivo: el visor de quien mira, el lote que está en camino. */
  let visor = null, loteVa = null, loteMandando = false;
  /* Reacciones: la última jugada ya vista (para hacer volar solo las nuevas)
     y cuántas lancé yo en este cuaderno. */
  let reacVista = null, reacMia = { a: -1, n: 0, t: 0 };

  function montar(donde) {
    host = donde;
    host.innerHTML = `
      <div class="jg-garabato">
        <div class="jg-gb-cabeza">
          <div class="jg-gb-fase" id="gbFase"></div>
          <div class="jg-gb-ruta" id="gbRuta"></div>
          <div class="jg-gb-reloj" id="gbReloj" hidden><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" class="va" pathLength="100"/></svg><b></b></div>
        </div>
        <div class="jg-gb-asientos" id="gbAsientos"></div>
        <div class="jg-gb-escena" id="gbEscena"></div>
        <div class="jg-gb-pie" id="gbPie"></div>
        <div class="jg-gb-vuelan" id="gbVuelan" aria-hidden="true"></div>
      </div>`;
    host.addEventListener("click", alClic);
    host.addEventListener("input", alEscribir);
    host.addEventListener("keydown", alTecla);
    tic = setInterval(alTic, 250);
    tPeli = setInterval(avanzaPeli, PELI_MS);
    tLote = setInterval(mandaLote, LOTE_MS);
  }

  function destruir() {
    muerto = true;
    if (parar) parar();
    clearInterval(tic); clearInterval(tPeli); clearInterval(tLote); clearTimeout(tAuto); tEnvio.forEach(clearTimeout);
    sueltaTrabajo(); sueltaVisor();
    if (host) { host.removeEventListener("click", alClic); host.removeEventListener("input", alEscribir); host.removeEventListener("keydown", alTecla); host.innerHTML = ""; }
    host = null;
  }
  function sueltaTrabajo() { if (trabajo.lienzo) trabajo.lienzo.destruir(); trabajo = sinTrabajo(); }
  function sueltaVisor() { if (visor) visor.destruir(); visor = null; }

  const jugadorDe = u => (est && est.jugadores.find(x => x.uid === u)) || null;
  const nombreDe = u => { const j = jugadorDe(u); return u === uid ? "Tú" : j ? j.nombre : "Alguien"; };
  const quien = u => `<b translate="no">${esc(nombreDe(u))}</b>`;
  const colorDe = u => esc((jugadorDe(u) || {}).color || "#888");
  const cara = (u, t) => { const j = jugadorDe(u); return `<span class="jg-con-marco">${j && ctx.avatar ? ctx.avatar(j, t) : ""}</span>`; };
  const soy = () => !mirando && !!jugadorDe(uid);
  const sigo = () => soy() && !est.fuera[uid];
  const activos = () => est.jugadores.filter(j => !est.fuera[j.uid]).map(j => j.uid);
  const miAsiento = () => est.jugadores.findIndex(j => j.uid === uid);
  const n = () => est.jugadores.length;
  const enVivo = () => est.variante === "vivo";
  const listar = (us, y = "y") => us.length < 2 ? us.join("") : us.slice(0, -1).join(", ") + ` ${y} ` + us[us.length - 1];
  const raspa = h => { const t = Date.now(); if (t - raspe > 120) { raspe = t; suena("trazo", h); } };

  function set(id, firma, html, despues) {
    if (firmas[id] === firma) return false;
    const el = host && host.querySelector("#" + id);
    if (!el) return false;
    firmas[id] = firma;
    el.innerHTML = html;
    if (despues) despues(el);
    return true;
  }
  const montaRegion = (...ids) => ids.forEach(id => { delete firmas[id]; });

  /* Cuántas entradas tiene una vitrina y cuántas ya se destaparon. */
  const entradasVitrina = () => unaObraGarabato(est.variante) ? est.albumes.length : est.pasos;
  const todoVisto = () => ahora() >= est.visto;
  function destapadas() {
    if (todoVisto()) return entradasVitrina();
    const t = ahora() - est.desde, g = guionAlbumGarabato(est.variante, entradasVitrina());
    let k = 0;
    while (k < g.length - 1 && t >= g[k]) k++;
    return k;
  }

  /* Qué se enseña ahora. */
  function vista() {
    if (!est || est.fase === "espera") return "espera";
    if (est.fase === "fin") return "fin";
    if (est.etapa === "arranque") return "arranque";
    const t = ahora();
    if (enVivo()) return est.etapa === "elige" && t < est.inicio ? "arranque" : est.etapa;
    if (est.etapa === "paso") {
      if (t < est.inicio) return est.k === 0 ? "arranque" : "pasa";
      if (est.tipo === "copia" && t < est.inicio + GB_MIRAR_MS) return "mirar";
      return "paso";
    }
    return est.etapa === "album" ? "album" : "espera";
  }

  /* ---------- lo que me toca en el paso ---------- */
  function miAlbum() {
    const i = miAsiento();
    return i < 0 ? null : est.albumes[albumGarabato(i, est.k, n())];
  }
  const anterior = al => (al && est.k > 0 ? al.entradas[est.k - 1] : null);
  /* Los códigos que hacen falta para ver la entrada `i` (en Entre todos, las
     capas de antes también). */
  const codigosDe = (al, i) => {
    const e = al.entradas[i];
    if (!e || e.vacio) return [];
    if (e.t === "capa") return al.entradas.slice(1, i + 1).filter(x => x.d && !x.vacio).map(x => x.d);
    const c = codigoDe(e);
    return c ? [c] : [];
  };
  const imagenDe = (al, i) => { const c = codigosDe(al, i); return c.length ? imagenGarabato(c) : ""; };
  const esDib = e => !!e && !e.vacio && esDibujoGarabato(e.t);

  const cita = t => `<q class="jg-gb-cita" translate="no">${esc(t)}</q>`;
  const nada = que => `<div class="jg-gb-nada">${que}</div>`;
  /* La consigna del paso: qué hay que hacer y con qué. */
  function consigna(al) {
    const v = est.variante, k = est.k, tipo = est.tipo, prev = anterior(al), hay = prev && !prev.vacio;
    if (tipo === "escribe") {
      if (v === "cuento") return k === 0 ? `<b>Empieza un cuento.</b><span>Escribe la primera línea: cada uno verá solo la anterior a la suya.</span>`
        : hay ? `<b>Sigue el cuento.</b><span>Esto es lo único que puedes leer:</span>${cita(prev.x)}` : `<b>Sigue el cuento.</b><span>La línea anterior quedó en blanco: invéntala tú.</span>`;
      if (v === "capas") return `<b>¿Qué van a dibujar entre todos?</b><span>Escribe un tema: cada uno le irá agregando algo encima.</span>`;
      return `<b>Escribe algo raro.</b><span>Alguien lo va a tener que dibujar.</span>`;
    }
    if (tipo === "adivina") return `<b>¿Qué es esto?</b><span>Escribe lo que crees que quiso dibujar${hay ? " " + quien(prev.uid) : ""}.</span>`;
    if (tipo === "dibuja") {
      if (al.modelo) return `<b>Haz el retrato de</b><span class="jg-gb-modelo-cara" style="--c:${colorDe(al.modelo)}">${cara(al.modelo, 44)}${al.modelo === uid ? "<b>ti mismo</b>" : quien(al.modelo)}</span>`;
      if (k === 0 && al.frase) return `<b>${v === "obra" ? "Tu obra maestra" : "Dibuja esto"}:</b>${cita(al.frase)}`;
      if (k === 0) return `<b>Dibuja lo que quieras.</b><span>El siguiente tendrá que adivinar qué es.</span>`;
      return hay ? `<b>Dibuja esto:</b>${cita(prev.x)}` : `<b>Dibuja lo que quieras.</b><span>La frase que te tocaba quedó en blanco.</span>`;
    }
    if (tipo === "copia") return `<b>Cópialo de memoria.</b><span>Lo más parecido que puedas a lo que acabas de ver.</span>`;
    if (tipo === "capa") {
      const tema = al.entradas[0];
      return `<b>Agrégale algo.</b>${tema && !tema.vacio ? cita(tema.x) : "<span>Nadie puso tema: tú decides.</span>"}`;
    }
    if (tipo === "cuadro") return k === 0 ? `<b>Dibuja el primer cuadro de una animación.</b><span>Los demás seguirán el movimiento.</span>`
      : `<b>Dibuja el cuadro siguiente.</b><span>El anterior se ve tenue debajo: muévelo un poquito.</span>`;
    return "";
  }

  /* Monta el trabajo del paso (una vez por paso). */
  function preparaTrabajo() {
    const clave = "k" + est.k;
    if (trabajo.clave === clave) return;
    sueltaTrabajo();
    trabajo.clave = clave;
    if (!esDibujoGarabato(est.tipo)) return;
    const al = miAlbum(), prev = anterior(al), v = est.variante;
    trabajo.lienzo = crearLienzo({
      debajo: est.tipo === "capa" ? al.entradas.slice(1, est.k).filter(e => e.d && !e.vacio).map(e => e.d) : [],
      cebolla: est.tipo === "cuadro" && prev && prev.d ? prev.d : null,
      ciego: v === "ciegas", unTrazo: v === "linea", espejo: v === "espejo",
      colores: v === "tres" ? coloresGarabato(Number(p.semilla) || 0, est.k, miAsiento()) : null,
      tinta: GB_DIB_MAX, alCambiar: estadoEnvio, raspa
    });
  }
  const tresIdeas = () => { const s = new Set(); while (s.size < 3) s.add(GB_FRASES[Math.floor(Math.random() * GB_FRASES.length)]); return [...s]; };
  const ideasHtml = () => `${trabajo.ideas.map((t, i) => `<button type="button" class="jg-gb-idea" data-idea="${i}" translate="no">${esc(t)}</button>`).join("")}<button type="button" class="jg-gb-mini" data-idea="otras">🎲 Otras ideas</button>`;

  function pasoHtml() {
    const al = miAlbum(), dibujo = esDibujoGarabato(est.tipo), prev = anterior(al), cuento = est.variante === "cuento";
    const envio = `<div class="jg-gb-envio"><button type="button" class="jg-gb-boton" id="gbListo">¡Listo!</button><span class="jg-gb-estado" id="gbEstado" role="status"></span></div>`;
    if (dibujo) return `<div class="jg-gb-taller"><div class="jg-gb-consigna">${consigna(al)}</div><div class="jg-gb-sitio" id="gbSitio"></div>${envio}</div>`;
    const idea = est.tipo === "escribe" && est.k === 0 && !cuento;
    if (idea && !trabajo.ideas) trabajo.ideas = tresIdeas();
    const adivina = est.tipo === "adivina", img = adivina && prev ? imagenDe(al, est.k - 1) : "";
    return `<div class="jg-gb-escrito${adivina ? " adivina" : ""}">
      ${adivina ? (img ? `<div class="jg-gb-lamina"><img src="${img}" alt="El dibujo que te llegó">${est.variante === "ciegas" ? `<div class="jg-gb-sello">🙈 Dibujado a ciegas</div>` : est.variante === "linea" ? `<div class="jg-gb-sello">〰️ De un solo trazo</div>` : ""}</div>` : nada("No dibujaron nada: inventa tú qué era.")) : ""}
      <div class="jg-gb-papel">
        <div class="jg-gb-consigna">${consigna(al)}</div>
        <textarea id="gbTexto" maxlength="${cuento ? GB_LARGO_CUENTO : GB_LARGO}" rows="${cuento ? 3 : 2}" placeholder="${adivina ? "Creo que es…" : cuento ? "Había una vez…" : "Un pingüino que…"}" translate="no" enterkeyhint="done">${esc(trabajo.texto)}</textarea>
        ${idea ? `<div class="jg-gb-ideas" id="gbIdeas">${ideasHtml()}</div>` : ""}
        ${envio}
      </div></div>`;
  }

  /* Lo que mandaría ahora, o null si no hay nada. */
  function jugadaPaso() {
    if (esDibujoGarabato(est.tipo)) {
      if (!trabajo.lienzo || trabajo.lienzo.vacio()) return null;
      return { d: trabajo.lienzo.codigo() };
    }
    const x = trabajo.texto.replace(/\s+/g, " ").trim();
    return x ? { x } : null;
  }

  function estadoEnvio() {
    const el = host && host.querySelector("#gbEstado"), btn = host && host.querySelector("#gbListo");
    if (!el || !btn || !est) return;
    const ya = (est.listosYa || []).includes(uid), j = jugadaPaso();
    btn.disabled = trabajo.enviando || !j;
    const igual = ya && JSON.stringify(j) === trabajo.enviado;
    btn.textContent = ya ? "Actualizar" : "¡Listo!";
    btn.classList.toggle("hecho", igual);
    el.classList.toggle("mal", !!trabajo.fallo);
    el.textContent = trabajo.fallo ? trabajo.fallo
      : !ya ? (j ? "" : esDibujoGarabato(est.tipo) ? "Dibuja algo primero." : "Escribe algo primero.")
      : igual ? `✓ Enviado. ${faltanTexto()} Puedes seguir retocando.` : "Tienes cambios sin enviar.";
  }
  function faltanTexto() {
    const f = (est.debe || []).filter(u => u !== uid).map(nombreDe);
    return !f.length ? "Ya terminaron todos." : f.length === 1 ? `Falta ${f[0]}.` : f.length > 3 ? `Faltan ${f.length}.` : `Faltan ${listar(f)}.`;
  }

  async function manda(solo) {
    const j = jugadaPaso();
    if (!j || trabajo.enviando || !est || est.etapa !== "paso") return;
    const t = trabajo;
    t.enviando = true; t.fallo = ""; estadoEnvio();
    try {
      if (await jugar({ t: "paso", uid, k: est.k, ...j, at: ahora() })) {
        t.enviado = JSON.stringify(j);
        suena(solo ? "ficha" : "entra");
      } else t.fallo = "No se pudo mandar. Prueba otra vez.";
    } catch (e) {
      console.warn("[garabato] no se pudo mandar", e);
      t.fallo = /permission/i.test(String(e && (e.code || e.message))) ? "La base rechazó el envío (¿reglas sin publicar?)." : "No se pudo mandar: " + ((e && e.message) || e);
    } finally { if (!muerto) { t.enviando = false; estadoEnvio(); } }
  }

  /* ---------- En vivo ---------- */
  async function mandaLote() {
    if (muerto || loteMandando || !est || !enVivo() || est.etapa !== "vivo" || est.dibuja !== uid || !trabajo.lienzo || trabajo.clave !== "v" + est.k) return;
    const k = est.k, l = loteVa || trabajo.lienzo.lote();
    if (!l) return;
    loteVa = l; loteMandando = true;
    try { if (await jugar({ t: "tz", uid, k, ...l, at: ahora() })) loteVa = null; }
    catch (e) { console.warn("[garabato] un lote no salió, se reintenta", e); }
    finally { loteMandando = false; if (est && est.k !== k) loteVa = null; }
  }
  async function eligePalabra(o) {
    if (eligiendo || est.etapa !== "elige" || est.dibuja !== uid) return;
    eligiendo = true; suena("entra");
    try { await jugar({ t: "elige", uid, k: est.k, o, at: ahora() }); } catch (e) { console.warn("[garabato] no se pudo elegir", e); }
    finally { eligiendo = false; }
  }
  async function prueba() {
    const inp = host && host.querySelector("#gbIntento");
    if (!inp || est.etapa !== "vivo" || est.dibuja === uid || uid in est.acerto) return;
    const x = inp.value.replace(/\s+/g, " ").trim();
    if (!x) return;
    inp.value = ""; inp.focus({ preventScroll: true });
    try { await jugar({ t: "prueba", uid, k: est.k, x: x.slice(0, GB_LARGO_INTENTO), at: ahora() }); }
    catch (e) { console.warn("[garabato] no se pudo responder", e); if (!muerto && !inp.value) inp.value = x; }
  }
  const sabe = () => est.dibuja === uid || uid in est.acerto || est.etapa === "muestra";
  /* La palabra: entera para quien la sabe; para los demás, sus huecos. */
  function palabraHtml() {
    if (sabe()) return { firma: "ve|" + est.palabra, html: `<small>${est.dibuja === uid ? "Dibuja" : "Era"}</small><b translate="no">${esc(est.palabra)}</b>` };
    const resta = Math.max(0, (est.plazo - ahora()) / (est.tiempo * 1000));
    const l = pistaGarabato(est.palabra, (Number(p.semilla) || 0) + est.k, resta);
    const largo = est.palabra.split(/[\s-]+/).map(w => w.length).join(" y ");
    return { firma: "tapa|" + l.join(""), html: `<small>${largo} letras</small><b class="huecos" translate="no" aria-label="${largo} letras">${l.map(c => c === " " ? "<i class=\"esp\"></i>" : c === "_" ? "<i></i>" : `<i class="ve">${esc(c)}</i>`).join("")}</b>` };
  }
  function respuestasHtml() {
    const soyD = est.dibuja === uid;
    return est.intentos.slice(-40).map(o => {
      if (o.ok) return `<li class="ok" style="--c:${colorDe(o.uid)}">${o.uid === uid ? "<b>¡Acertaste!</b>" : quien(o.uid) + " adivinó"} <i>+${est.acerto[o.uid]}</i></li>`;
      return `<li style="--c:${colorDe(o.uid)}"${o.cerca && (o.uid === uid || soyD) ? ' class="cerca"' : ""}>${quien(o.uid)} <span translate="no">${esc(o.x)}</span>${o.cerca && (o.uid === uid || soyD) ? " <i>¡cerca!</i>" : ""}</li>`;
    }).join("");
  }
  function vivoPieza() {
    const mio = est.dibuja === uid && sigo(), clave = "v" + est.k;
    return {
      firma: "vivo|" + est.k + "|" + (mio ? "d" : "a"),
      html: mio
        ? `<div class="jg-gb-taller en-vivo"><div class="jg-gb-consigna"><div class="jg-gb-palabra" id="gbPalabra"></div></div><div class="jg-gb-sitio" id="gbSitio"></div><ul class="jg-gb-dicen fila" id="gbDicen" aria-live="polite"></ul></div>`
        : `<div class="jg-gb-mesa-vivo"><div class="jg-gb-lamina"><canvas id="gbVisor" aria-label="El dibujo en vivo"></canvas></div>
          <div class="jg-gb-lado"><div class="jg-gb-palabra" id="gbPalabra"></div>
            <ul class="jg-gb-dicen" id="gbDicen" aria-live="polite"></ul>
            ${sigo() ? `<div class="jg-gb-responde" id="gbResponde"></div>` : ""}</div></div>`,
      despues: el => {
        montaRegion("gbPalabra", "gbDicen", "gbResponde");
        sueltaVisor();
        if (mio) {
          if (trabajo.clave !== clave) {
            sueltaTrabajo(); loteVa = null;
            trabajo.clave = clave;
            trabajo.lienzo = crearLienzo({ tinta: GB_DIB_MAX, raspa, previos: juntaLotes(est.lotes) });
          }
          el.querySelector("#gbSitio").appendChild(trabajo.lienzo.el);
        } else visor = crearVisor(el.querySelector("#gbVisor"), LOTE_MS);
        alaVista(el.firstElementChild);
      },
      sonido: () => suena("hoja")
    };
  }
  /* Lo que cambia dentro de la mesa de En vivo. */
  function pintaVivo() {
    const w = palabraHtml();
    set("gbPalabra", w.firma, w.html);
    set("gbDicen", est.intentos.length + "|" + est.k, respuestasHtml() || `<li class="nadie">${est.dibuja === uid ? "Aquí verás lo que van respondiendo." : "Escribe lo primero que se te ocurra: se puede probar muchas veces."}</li>`, el => { el.scrollTop = el.scrollHeight; el.scrollLeft = el.scrollWidth; });
    const ya = uid in est.acerto;
    set("gbResponde", ya ? "ya" : "no", ya ? `<div class="jg-gb-acerte">✓ La sacaste: <b>+${est.acerto[uid]}</b><small>Espera a que acierten los demás.</small></div>`
      : `<input id="gbIntento" type="text" maxlength="${GB_LARGO_INTENTO}" placeholder="¿Qué es?" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Tu respuesta" translate="no"><button type="button" class="jg-gb-boton" id="gbProbar">Probar</button>`,
      el => { const i = el.querySelector("input"); if (i && !dedo()) i.focus({ preventScroll: true }); });
    if (visor) visor.pon(est.lotes);
  }
  function eligeHtml() {
    const niv = ["Fácil", "Media", "Difícil · +10"];
    if (est.dibuja === uid && sigo()) return `<div class="jg-gb-cartel"><b class="grande">Te toca dibujar</b><span>¿Qué palabra quieres? Tienes unos segundos.</span>
      <div class="jg-gb-tres">${est.opciones.map((w, i) => `<button type="button" class="jg-gb-carta n${i}" data-elige="${i}"><small>${niv[i]}</small><b translate="no">${esc(w)}</b></button>`).join("")}</div></div>`;
    return `<div class="jg-gb-cartel" style="--c:${colorDe(est.dibuja)}">${cara(est.dibuja, 84)}<b class="grande">${quien(est.dibuja)} va a dibujar</b><span>Está eligiendo la palabra…</span></div>`;
  }
  function muestraHtml() {
    const d = est.delta, al = est.albumes[est.albumes.length - 1], img = al && al.frase === est.palabra ? imagenDe(al, 0) : "";
    const orden = est.jugadores.filter(j => !est.fuera[j.uid]).sort((x, y) => (d[y.uid] || 0) - (d[x.uid] || 0));
    const nadie = !est.orden.length;
    return `<div class="jg-gb-muestra-vivo"><div class="jg-gb-lamina">${img ? `<img src="${img}" alt="El dibujo">` : nada("No alcanzó a dibujar nada.")}</div>
      <div class="jg-gb-papel"><span>${nadie ? "Nadie la sacó. Era" : est.orden.length === orden.length - 1 ? "¡La sacaron todos! Era" : "Era"}</span><b class="grande" translate="no">${esc(est.palabra)}</b>
        <ol class="jg-gb-suma">${orden.map(j => `<li style="--c:${esc(j.color || "#888")}" class="${d[j.uid] ? "" : "cero"}">${cara(j.uid, 26)}${quien(j.uid)}${j.uid === est.dibuja ? "<small>dibujó</small>" : ""}<i>${d[j.uid] ? "+" + d[j.uid] : "0"}</i></li>`).join("")}</ol></div></div>`;
  }

  /* ---------- las vitrinas ---------- */
  const autor = (e, extra = "") => `<span class="jg-gb-quien" style="--c:${colorDe(e.uid)}">${cara(e.uid, 26)}${quien(e.uid)}<small>${extra || HIZO[e.t] || ""}</small></span>`;
  /* Una entrada en el mural: su autor, lo que hizo y su ❤. */
  function pieza(al, i, { votable = false, mio = null, final = false, pie = "" } = {}) {
    const e = al.entradas[i], dib = esDib(e), url = dib ? imagenDe(al, i) : "";
    const votos = (al.votos || {})[i] || 0;
    const cuerpo = e.vacio ? nada(esDibujoGarabato(e.t) ? "No dibujó nada" : "No escribió nada")
      : dib ? `<img src="${url}" alt="Dibujo de ${esc(nombreDe(e.uid))}" loading="lazy">` : `<p translate="no">${esc(e.x)}</p>`;
    const corazon = votable && !e.vacio && e.uid !== uid
      ? `<button type="button" class="jg-gb-cora${mio ? " sel" : ""}" data-voto="${al.a}.${i}" title="Mi favorito" aria-label="Mi favorito" ${mio !== null && !mio ? "disabled" : ""}>${CORA}</button>` : "";
    return `<figure class="jg-gb-pieza ${dib ? "es-dib" : "es-txt"}${e.uid === uid ? " mia" : ""}">${pie}<div class="jg-gb-cuerpo">${cuerpo}${corazon}${final && votos ? `<span class="jg-gb-votos">❤ ${votos}</span>` : ""}
      ${final && dib ? `<a class="jg-gb-baja" href="${url}" download="dibuja-pro.png" title="Guardar este dibujo" aria-label="Guardar este dibujo">⬇</a>` : ""}</div><figcaption>${autor(e)}</figcaption></figure>`;
  }
  /* El título de una obra en su galería. */
  const tituloObra = al => al.modelo ? `<div class="jg-gb-titulo">Retrato de ${quien(al.modelo)}</div>` : al.frase ? `<div class="jg-gb-titulo" translate="no">${esc(al.frase)}</div>` : "";
  function mural(al, o) {
    if (al === null) return `<div class="jg-gb-mural obras">${est.albumes.filter(a => a.entradas.length).map(a => pieza(a, 0, { ...o, mio: o.voto ? o.voto.w === a.a : null, pie: tituloObra(a) + (enVivo() ? `<div class="jg-gb-sacaron">${a.aciertos ? `${a.aciertos} ${a.aciertos === 1 ? "acertó" : "acertaron"}` : "Nadie la sacó"}</div>` : "") })).join("")}</div>`;
    if (est.variante === "cuento") return `<div class="jg-gb-cuento">${al.entradas.map((e, i) => lineaCuento(al, i, o)).join("")}</div>`;
    return `${est.variante === "animacion" ? peliHtml(al, al.entradas.length) : ""}<div class="jg-gb-mural${est.variante === "animacion" ? " cuadros" : ""}">${al.entradas.map((e, i) => pieza(al, i, { ...o, mio: o.voto ? o.voto.i === i : null })).join("")}</div>`;
  }
  function lineaCuento(al, i, { votable = false, voto = null, final = false, tipea: tip = false } = {}) {
    const e = al.entradas[i], mio = voto ? voto.i === i : null, votos = (al.votos || {})[i] || 0;
    return `<div class="jg-gb-linea${e.uid === uid ? " mia" : ""}" style="--c:${colorDe(e.uid)}">${cara(e.uid, 26)}<div>${e.vacio ? `<em>(en blanco)</em>` : tip ? `<p class="tipea" translate="no" data-x="${esc(e.x)}"><span></span></p>` : `<p translate="no">${esc(e.x)}</p>`}<small>${quien(e.uid)}</small></div>
      ${votable && !e.vacio && e.uid !== uid ? `<button type="button" class="jg-gb-cora${mio ? " sel" : ""}" data-voto="${al.a}.${i}" aria-label="Mi favorito" title="Mi favorito" ${mio !== null && !mio ? "disabled" : ""}>${CORA}</button>` : ""}${final && votos ? `<span class="jg-gb-votos">❤ ${votos}</span>` : ""}</div>`;
  }

  /* La película de una animación: los cuadros ya destapados, en bucle. */
  function peliHtml(al, hasta) {
    const urls = al.entradas.slice(0, hasta).filter(e => e.d && !e.vacio).map(e => imagenGarabato([e.d]));
    peli = { urls, i: Math.min(peli.i, Math.max(0, urls.length - 1)) };
    return urls.length ? `<div class="jg-gb-peli"><img id="gbPeli" src="${urls[peli.i]}" alt="La animación"><span>${urls.length} cuadro${urls.length === 1 ? "" : "s"}</span></div>` : "";
  }
  function avanzaPeli() {
    const img = host && host.querySelector("#gbPeli");
    if (!img || peli.urls.length < 2) return;
    peli.i = (peli.i + 1) % peli.urls.length;
    img.src = peli.urls[peli.i];
  }

  /* El escenario: la entrada que se acaba de destapar, grande, con aquello a
     lo que respondía al lado; y abajo la tira con las que ya pasaron. */
  function escenario(al, i, hasta) {
    const v = est.variante, una = unaObraGarabato(v), e = al.entradas[una ? 0 : i], ei = una ? 0 : i;
    const lienzo = `<canvas class="jg-gb-replay" data-al="${al.a}" data-i="${ei}" aria-label="Dibujo de ${esc(nombreDe(e.uid))}"></canvas>`;
    const texto = `<div class="jg-gb-dicho tipea" translate="no" data-x="${esc(e.x || "")}"><span></span></div>`;
    if (v === "cuento") return `<div class="jg-gb-cuento">${al.entradas.slice(0, hasta).map((x, k) => lineaCuento(al, k, { tipea: k === i })).join("")}</div>`;
    if (v === "animacion") return `<div class="jg-gb-acto">${peliHtml(al, hasta)}</div>`;
    const dib = esDib(e), cuerpo = e.vacio ? `<div class="jg-gb-dicho">${nada(esDibujoGarabato(e.t) ? "No dibujó nada" : "No escribió nada")}</div>` : dib ? lienzo : texto;
    let vino = "";
    if (una) vino = al.modelo ? `<div class="jg-gb-vino"><small>Retrato</small><b>¿Quién es?</b></div>` : `<div class="jg-gb-vino"><small>Le tocó</small><b translate="no">${esc(al.frase)}</b></div>`;
    else {
      const a = i ? al.entradas[i - 1] : null;
      if (!a && al.frase) vino = `<div class="jg-gb-vino"><small>La frase del juego</small><b translate="no">${esc(al.frase)}</b></div>`;
      else if (a && !a.vacio) vino = esDib(a) ? `<div class="jg-gb-vino foto"><small>${est.variante === "memoria" ? "Vio esto" : "Le llegó"}</small><img src="${imagenDe(al, i - 1)}" alt=""></div>` : `<div class="jg-gb-vino"><small>Le llegó</small><b translate="no">${esc(a.x)}</b></div>`;
    }
    return `<div class="jg-gb-acto ${dib ? "es-dib" : "es-txt"}">${vino}<div class="jg-gb-grande">${autor(e, e.t === "dibuja" && est.variante === "ciegas" ? "dibujó a ciegas 🙈" : "")}${cuerpo}</div></div>`;
  }
  function tira(hasta) {
    const v = est.variante, una = unaObraGarabato(v), tot = entradasVitrina();
    if (v === "cuento") return "";
    const al = est.albumes[est.a];
    return `<div class="jg-gb-tira" aria-hidden="true">${Array.from({ length: tot }, (_, i) => {
      /* Lo que está en escena no se adelanta en la tira: se dibuja arriba. */
      if (i >= hasta - 1) return `<i class="falta${i === hasta - 1 ? " ahora" : ""}"></i>`;
      const b = una ? est.albumes[i] : al, k = una ? 0 : i, e = b.entradas[k];
      return `<i style="--c:${colorDe(e.uid)}">${e.vacio ? "–" : esDib(e) ? `<img src="${imagenDe(b, k)}" alt="">` : `<span translate="no">${esc(e.x)}</span>`}</i>`;
    }).join("")}</div>`;
  }

  function vitrina() {
    const v = est.variante, una = unaObraGarabato(v), hasta = destapadas(), visto = todoVisto(), al = est.albumes[est.a];
    const miVoto = est.votos[uid] || null, puedo = sigo() && visto && !miVoto && !votando;
    const ya = (est.listosYa || []).length, voy = activos().length;
    const cab = una ? `<div class="jg-gb-show-cab"><b>${v === "retratos" ? "Los retratos" : "La galería"}</b><span>${est.albumes.length} obras</span></div>`
      : `<div class="jg-gb-show-cab" style="--c:${colorDe(al.uid)}">${cara(al.uid, 34)}<b>${al.uid === uid ? "Tu cuaderno" : `El cuaderno de ${quien(al.uid)}`}</b></div>`;
    let cuerpo;
    if (visto) cuerpo = mural(una ? null : al, { votable: sigo(), voto: miVoto });
    else if (!hasta) cuerpo = `<div class="jg-gb-tapa" style="--c:${una ? "var(--gb-acento)" : colorDe(al.uid)}"><div class="jg-gb-libro"><i></i><b>${una ? (v === "retratos" ? "Los retratos" : "La galería") : quien(al.uid)}</b></div></div>`;
    else cuerpo = escenario(una ? est.albumes[hasta - 1] : al, hasta - 1, hasta) + tira(hasta);
    const pidio = est.saltan.includes(uid);
    const abajo = !visto ? (sigo() && hasta ? `<button type="button" class="jg-gb-mini" data-salta="1" ${pidio ? "disabled" : ""}>${pidio ? `Esperando a los demás (${est.saltan.length} de ${Math.floor(voy / 2) + 1})` : est.saltan.length ? `Mostrar todo ya (${est.saltan.length} de ${Math.floor(voy / 2) + 1})` : "Mostrar todo ya"}</button>` : "")
      : !soy() ? `<span>Los jugadores están eligiendo su favorito.</span>`
      : miVoto ? `<span>${miVoto.i < 0 ? "Pasaste." : "❤ Ya elegiste tu favorito."} ${ya} de ${voy} listos.</span>`
      : `<span><b>Dale ❤ a tu parte favorita</b> (lo tuyo no vale).</span><button type="button" class="jg-gb-mini" data-voto="pasa">Paso</button>`;
    const reac = `<div class="jg-gb-reac" role="group" aria-label="Reaccionar">${REACCIONES.map(e => `<button type="button" data-reac="${e}" title="Reaccionar ${e}">${e}</button>`).join("")}</div>`;
    const ult = hasta ? (una ? est.albumes[hasta - 1].entradas[0] : al.entradas[hasta - 1]) : null;
    return {
      sonido: visto ? null : () => suena(hasta === 0 ? "hoja" : ult && esDib(ult) ? "lanza" : "carta"),
      firma: ["album", est.a, hasta, visto, miVoto ? miVoto.w + "." + miVoto.i : "", visto ? ya : est.saltan.join(), voy, soy(), votando].join("|"),
      html: `<div class="jg-gb-show${visto ? " visto" : ""}">${cab}${cuerpo}<div class="jg-gb-abajo">${soy() ? reac : ""}<div class="jg-gb-aviso">${abajo}</div></div></div>`,
      despues: el => {
        const c = el.querySelector(".jg-gb-replay");
        if (c) parar = reproduceGarabato(c, codigosDe(est.albumes[Number(c.dataset.al)], Number(c.dataset.i)), duraEntradaGarabato(v, 1) * .62);
        const tb = el.querySelector(".tipea");
        if (tb) parar = tipea(tb);
        const marca = est.a + "." + visto;
        if (hiloVisto !== marca) { hiloVisto = marca; alaVista(el.firstElementChild); }
        const h = el.querySelector(".jg-gb-tira .ahora");
        if (h) h.parentElement.scrollLeft = h.offsetLeft - h.parentElement.clientWidth / 2;
      },
    };
  }

  /* Lo más querido de la partida: la entrada (de un tipo) con más ❤. */
  function masQuerida(cond) {
    let mejor = null;
    for (const al of est.albumes) al.entradas.forEach((e, i) => {
      const v = (al.votos || {})[i] || 0;
      if (v > 0 && !e.vacio && cond(e) && (!mejor || v > mejor.v)) mejor = { al, i, e, v };
    });
    return mejor;
  }
  /* El cuaderno cuya frase más cambió entre la primera y la última. */
  function masDescompuesta() {
    if (["memoria", "capas", "animacion", "cuento", "obra", "retratos", "vivo"].includes(est.variante)) return null;
    const palabras = t => new Set(String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-zñ0-9]+/).filter(w => w.length > 2));
    let mejor = null;
    for (const al of est.albumes) {
      const textos = al.entradas.filter(e => e.x && !e.vacio).map(e => e.x);
      const ini = al.frase || textos[0], fin = textos[textos.length - 1];
      if (!ini || !fin || ini === fin || textos.length < (al.frase ? 1 : 2)) continue;
      const A = palabras(ini), B = palabras(fin);
      const comun = [...A].filter(w => B.has(w)).length, union = new Set([...A, ...B]).size || 1;
      const d = 1 - comun / union;
      if (!mejor || d > mejor.d) mejor = { al, ini, fin, d };
    }
    return mejor;
  }
  function premiosHtml() {
    const out = [], premio = (t, cuerpo, pie) => out.push(`<div class="jg-gb-premio"><span>${t}</span>${cuerpo}${pie ? `<small>${pie}</small>` : ""}</div>`);
    if (enVivo()) {
      const orden = est.albumes.filter(a => esDib(a.entradas[0]));
      const claro = orden.slice().sort((a, b) => b.aciertos - a.aciertos)[0], oscuro = orden.find(a => !a.aciertos);
      const lince = est.jugadores.slice().sort((a, b) => est.primeros[b.uid] - est.primeros[a.uid])[0];
      if (claro && claro.aciertos) premio("El más claro", `<img src="${imagenDe(claro, 0)}" alt="">`, `${quien(claro.uid)} · <span translate="no">${esc(claro.frase)}</span>`);
      if (oscuro) premio("El imposible", `<img src="${imagenDe(oscuro, 0)}" alt="">`, `${quien(oscuro.uid)} · era <span translate="no">${esc(oscuro.frase)}</span>`);
      if (lince && est.primeros[lince.uid]) premio("Ojo de lince", `<div class="jg-gb-premio-cara">${cara(lince.uid, 64)}</div>`, `${quien(lince.uid)} · primero en acertar ${est.primeros[lince.uid] === 1 ? "una vez" : est.primeros[lince.uid] + " veces"}`);
    } else {
      const dib = masQuerida(e => esDib(e)), txt = masQuerida(e => !!e.x), des = masDescompuesta();
      if (dib) premio("Dibujo más querido", `<img src="${imagenDe(dib.al, dib.i)}" alt="">`, `${quien(dib.e.uid)} · ❤ ${dib.v}`);
      if (txt) premio("Frase más querida", `<q translate="no">${esc(txt.e.x)}</q>`, `${quien(txt.e.uid)} · ❤ ${txt.v}`);
      if (des) premio("La que más se descompuso", `<q translate="no">${esc(des.ini)}</q><em>terminó en</em><q translate="no">${esc(des.fin)}</q>`);
    }
    return out.length ? `<div class="jg-gb-premios">${out.join("")}</div>` : "";
  }

  function final() {
    const vivo = enVivo(), val = u => est.corazones[u] || 0, pts = x => vivo ? `${x} pts` : `❤ ${x}`;
    const orden = est.jugadores.slice().sort((x, y) => val(y.uid) - val(x.uid));
    /* Con empate se comparte el lugar: 1, 1, 3… */
    const lugar = j => 1 + orden.filter(o => val(o.uid) > val(j.uid)).length;
    const hay = orden.some(j => val(j.uid)), corto = est.motivo === "abandono";
    const g = est.ganador ? jugadorDe(est.ganador) : null, primeros = orden.filter(j => lugar(j) === 1);
    const una = vivo || unaObraGarabato(est.variante), albumes = est.albumes.filter(al => al.entradas.length);
    if (verAlbum >= albumes.length) verAlbum = 0;
    const al = albumes[verAlbum];
    const guardar = `<div class="jg-gb-guarda"><button type="button" class="jg-gb-boton" data-gif="1">Compartir animado</button><button type="button" class="jg-gb-mini" data-lamina="1">Guardar como imagen</button></div>`;
    let ver = "";
    if (una && albumes.length) ver = `<div class="jg-gb-libros"><h3>${vivo ? "Todos los dibujos" : est.variante === "retratos" ? "Los retratos" : "La galería"}</h3>${guardar}</div>${mural(null, { final: true })}`;
    else if (al) ver = `<div class="jg-gb-libros"><h3>Los cuadernos</h3><div class="jg-gb-tabs" role="tablist">${albumes.map((a, i) => `<button type="button" role="tab" aria-selected="${i === verAlbum}" class="jg-gb-tab${i === verAlbum ? " sel" : ""}" data-ver="${i}" style="--c:${colorDe(a.uid)}">${cara(a.uid, 22)}<span translate="no">${esc(nombreDe(a.uid))}</span></button>`).join("")}</div>${guardar}</div>
      ${al.frase ? `<div class="jg-gb-vino suelta"><small>La frase del juego</small><b translate="no">${esc(al.frase)}</b></div>` : ""}${mural(al, { final: true })}`;
    let cabeza = "";
    if (corto) cabeza = `<div class="jg-gb-aviso">La partida terminó porque se fue demasiada gente.</div>`;
    else if (hay) {
      const podio = [2, 1, 3].map(l => orden.slice(0, 3).filter((j, i) => i + 1 === l)[0]).filter(Boolean);
      cabeza = `<div class="jg-gb-gana"><div class="jg-gb-gana-txt"><small>${g ? (g.uid === uid ? "¡Ganaste!" : "Gana") : "Empate"}</small><b${!g && primeros.length > 2 ? ' class="varios"' : ""}>${g ? `<b translate="no">${esc(g.nombre)}</b>` : primeros.length > 3 ? `Entre ${primeros.length}` : listar(primeros.map(j => quien(j.uid)))}</b><span>${pts(val(primeros[0].uid))}${g ? "" : " cada uno"}</span></div>
        <div class="jg-gb-podio">${podio.map(j => `<div class="p${lugar(j)}" style="--c:${esc(j.color || "#888")}">${cara(j.uid, lugar(j) === 1 ? 60 : 44)}<b translate="no">${esc(nombreDe(j.uid))}</b><i>${lugar(j)}</i><small>${pts(val(j.uid))}</small></div>`).join("")}</div></div>`;
    } else cabeza = `<div class="jg-gb-aviso">${vivo ? "Nadie sumó puntos esta vez." : "Nadie repartió corazones: es un empate."}</div>`;
    return {
      firma: ["fin", verAlbum, albumes.length, est.ganador].join("|"),
      html: `<div class="jg-gb-final">${cabeza}${corto ? "" : premiosHtml()}${ver || `<div class="jg-gb-aviso">La partida terminó antes de llenar los cuadernos.</div>`}</div>`,
      despues: el => {
        if (fiestaVista) return;
        fiestaVista = true;
        alaVista(el.firstElementChild);
        if (!corto && hay) { confeti(); suena(g && g.uid === uid ? "gana" : "capta", 5); }
      }
    };
  }

  /* Confeti de papelitos sobre la mesa. */
  function confeti() {
    const capa = host && host.querySelector("#gbVuelan");
    if (!capa || menosMovimiento()) return;
    const colores = ["#ff4d6d", "#ffd23f", "#06d6a0", "#2f9bff", "#a855f7", "#ff8a3d"];
    for (let i = 0; i < 80; i++) {
      const c = document.createElement("i");
      c.className = "jg-gb-confeti";
      c.style.cssText = `left:${Math.random() * 100}%;background:${colores[i % colores.length]};--d:${Math.random() * 720 - 360}deg;--x:${Math.random() * 120 - 60}px;animation-delay:${Math.random() * .8}s;animation-duration:${2.2 + Math.random() * 1.6}s`;
      capa.appendChild(c);
      setTimeout(() => c.remove(), 5000);
    }
  }

  /* El cuaderno que pasa: de quién lo recibo y a quién le paso el mío. */
  function pasaHtml() {
    const i = miAsiento(), N = n();
    const de = i >= 0 ? est.jugadores[(i - 1 + N) % N].uid : "", a = i >= 0 ? est.jugadores[(i + 1) % N].uid : "";
    return `<div class="jg-gb-cartel pasa"><b class="grande">¡Pasa el cuaderno!</b>
      ${de ? `<div class="jg-gb-pasa-fila"><span style="--c:${colorDe(de)}">${cara(de, 60)}${quien(de)}</span><i class="jg-gb-viaja"></i><span style="--c:${colorDe(uid)}">${cara(uid, 60)}${quien(uid)}</span></div>` : `<i class="jg-gb-viaja sola"></i>`}
      <span>Ahora toca <b>${VERBO[est.tipo].toLowerCase()}</b>${a ? `. El tuyo se lo llevó ${quien(a)}` : ""}</span></div>`;
  }

  /* Hace volar una reacción sobre la escena. */
  function vuela(e, de) {
    const capa = host && host.querySelector("#gbVuelan");
    if (!capa || !REACCIONES.includes(e)) return;
    const el = document.createElement("span");
    el.className = "jg-gb-vuela";
    el.style.left = (8 + Math.random() * 84) + "%";
    el.style.setProperty("--dx", Math.round(Math.random() * 60 - 30) + "px");
    el.innerHTML = `${e}<small translate="no">${esc(de)}</small>`;
    capa.appendChild(el);
    setTimeout(() => el.remove(), 2600);
    while (capa.children.length > 24) capa.firstChild.remove();
  }
  /* Escribe un texto letra a letra; devuelve cómo pararlo. */
  function tipea(b) {
    const x = b.getAttribute("data-x") || "", sp = b.querySelector("span");
    const fin = () => { sp.textContent = x; b.classList.remove("tipea"); };
    if (!sp || menosMovimiento()) { if (sp) fin(); return () => {}; }
    const cada = Math.max(12, Math.min(50, 1300 / Math.max(1, x.length)));
    let i = 0;
    const t = setInterval(() => {
      i = Math.min(x.length, i + 1);
      sp.textContent = x.slice(0, i);
      if (i >= x.length) { clearInterval(t); fin(); }
    }, cada);
    return () => { clearInterval(t); fin(); };
  }
  function miraReacciones() {
    const js = jugadasDe(p);
    const ult = js.length ? js[js.length - 1].k : "";
    if (reacVista === null) { reacVista = ult; return; }
    for (const j of js) {
      if (j.k <= reacVista || j.t !== "reac") continue;
      if (est.etapa === "album" ? Number(j.a) === est.a : est.etapa === "muestra" && Number(j.a) === est.k) vuela(j.e, nombreDe(j.uid));
    }
    reacVista = ult;
  }

  /* ---------- pintar ---------- */
  function chip(j) {
    const listos = new Set(est.listosYa || []), v = vistaVista, fuera = est.fuera[j.uid], vivo = enVivo();
    let marca = "";
    if (fuera) { /* se fue */ }
    else if (vivo && j.uid === est.dibuja && v !== "fin" && v !== "arranque") marca = `<i class="lapiz" title="Dibuja"></i>`;
    else if (v === "paso" || v === "mirar" || (v === "album" && todoVisto()) || v === "vivo") marca = listos.has(j.uid) ? `<i class="ok" title="Listo">✓</i>` : v === "album" || v === "vivo" ? "" : `<i class="esc" title="Trabajando"><s></s><s></s><s></s></i>`;
    return `<span class="jg-gb-chip${fuera ? " fuera" : ""}${j.uid === uid ? " yo" : ""}${listos.has(j.uid) && v !== "fin" ? " listo" : ""}" style="--c:${esc(j.color || "#888")}">${cara(j.uid, 26)}<span class="jg-gb-nom" translate="no">${esc(j.uid === uid ? "Tú" : j.nombre || "?")}</span><b>${vivo ? est.puntos[j.uid] || 0 : `❤ ${est.corazones[j.uid] || 0}`}</b>${marca}</span>`;
  }
  /* Por dónde va la partida: un punto por paso (o turno) y uno por cuaderno. */
  function rutaHtml(v) {
    if (v === "espera" || v === "fin" || v === "arranque") return "";
    const alb = v === "album", N = alb ? est.vitrinas : est.pasos, i = alb ? est.a : est.k, que = alb ? "Cuaderno" : "Paso";
    if (enVivo()) return `<span class="jg-gb-turno">Turno ${est.k + 1} de ${N}</span>`;
    if (N < 2) return "";
    return `<span class="jg-gb-puntos" aria-hidden="true">${Array.from({ length: N }, (_, k) => `<i class="${k < i ? "ya" : k === i ? "va" : ""}"></i>`).join("")}</span><span class="jg-gb-turno">${que} ${i + 1} de ${N}</span>`;
  }

  function pinta() {
    if (!host || !est) return;
    const v = vista();
    vistaVista = v;
    const varDe = GB_VARIANTES[est.variante] || GB_VARIANTES.clasico;
    const raiz = host.firstElementChild;
    if (raiz && raiz.dataset.v !== v) raiz.dataset.v = v;
    let fase;
    if (v === "espera" || v === "arranque") fase = varDe.n;
    else if (v === "pasa") fase = "¡Pasa el cuaderno!";
    else if (v === "mirar") fase = "¡Memorízalo!";
    else if (v === "paso") fase = VERBO[est.tipo];
    else if (v === "album") fase = est.variante === "obra" ? "La galería" : est.variante === "retratos" ? "Los retratos" : "Se abren los cuadernos";
    else if (v === "elige" || v === "vivo") fase = est.dibuja === uid ? "Dibujas tú" : `Dibuja ${nombreDe(est.dibuja)}`;
    else if (v === "muestra") fase = "La palabra era…";
    else fase = est.motivo === "abandono" ? "Partida terminada" : est.ganador ? (est.ganador === uid ? "¡Ganaste!" : "Ganó " + nombreDe(est.ganador)) : "Empate";
    set("gbFase", fase, `${LOGO}<span>${esc(fase)}</span>`);
    set("gbRuta", [v === "album", est.a, est.k, est.pasos, v === "espera" || v === "fin" || v === "arranque"].join(), rutaHtml(v));
    const firmaAs = [v, est.dibuja || "", (est.listosYa || []).join(","), est.jugadores.map(j => j.uid + (est.fuera[j.uid] ? "x" : "") + (est.corazones[j.uid] || 0)).join(","), v === "album" && todoVisto()].join("|");
    set("gbAsientos", v === "espera" ? "espera" : firmaAs, v === "espera" ? "" : est.jugadores.map(chip).join(""));

    let pz;
    if (v === "espera") {
      const faltan = 3 - est.jugadores.length;
      set("gbEscena", "espera", `<div class="jg-gb-espera"><div class="jg-gb-papel" id="gbSala"></div>${soy() ? `<div class="jg-gb-taller practica"><div class="jg-gb-consigna"><b>Mientras llegan, prueba los lápices.</b><span>Esto no lo ve nadie más.</span></div><div class="jg-gb-sitio" id="gbSitio"></div></div>` : ""}</div>`, el => {
        montaRegion("gbSala");
        const s = el.querySelector("#gbSitio");
        if (s) { sueltaTrabajo(); trabajo.clave = "practica"; trabajo.lienzo = crearLienzo({ raspa }); s.appendChild(trabajo.lienzo.el); }
      });
      set("gbSala", est.jugadores.map(j => j.uid).join(), `${LOGO}<div class="jg-gb-modo"><i aria-hidden="true">${varDe.ico}</i><div><b>${esc(varDe.n)}</b><p>${esc(varDe.d)}</p></div></div>
        <div class="jg-gb-sillas">${est.jugadores.map(j => `<span class="jg-con-marco" title="${esc(j.nombre)}">${ctx.avatar ? ctx.avatar(j, 40) : ""}</span>`).join("")}${Array.from({ length: Math.max(0, faltan) }, () => `<i>?</i>`).join("")}</div>
        <small>${faltan > 0 ? `${faltan === 1 ? "Falta 1" : "Faltan " + faltan} para empezar (de 3 a 12).` : "Cuando quien abrió la sala pulse Empezar, parten todos a la vez."}</small>`);
      pz = null;
    } else if (v === "arranque") pz = { firma: "arranque", html: `<div class="jg-gb-cartel inicio"><i class="jg-gb-ico" aria-hidden="true">${varDe.ico}</i><b class="grande">${esc(varDe.n)}</b><span>${esc(varDe.d)}</span></div>`, sonido: () => suena("reparte") };
    else if (v === "elige") pz = { firma: "elige|" + est.k, html: eligeHtml(), sonido: () => suena(est.dibuja === uid ? "gana" : "hoja"), despues: el => alaVista(el.firstElementChild) };
    else if (v === "vivo") pz = vivoPieza();
    else if (v === "muestra") pz = { firma: "muestra|" + est.k, html: muestraHtml() + (soy() ? `<div class="jg-gb-reac" role="group" aria-label="Reaccionar">${REACCIONES.map(e => `<button type="button" data-reac="${e}" title="Reaccionar ${e}">${e}</button>`).join("")}</div>` : ""), sonido: () => suena(est.orden.length ? "capta" : "pierde", 4), despues: el => alaVista(el.firstElementChild) };
    else if (v === "pasa") pz = { firma: "pasa|" + est.k, html: pasaHtml(), sonido: () => suena("hoja") };
    else if (v === "mirar" && soy()) {
      const al = miAlbum(), prev = anterior(al), img = prev ? imagenDe(al, est.k - 1) : "";
      pz = { firma: "mirar|" + est.k, html: `<div class="jg-gb-mirar"><b>Míralo bien: en unos segundos desaparece</b><div class="jg-gb-lamina">${img ? `<img src="${img}" alt="El dibujo que hay que copiar">` : nada("No dibujaron nada: tendrás que inventar.")}</div><i class="jg-gb-mecha" style="animation-duration:${Math.max(0, est.inicio + GB_MIRAR_MS - ahora())}ms"></i></div>`, despues: el => alaVista(el.firstElementChild) };
    } else if (v === "paso" && soy()) {
      preparaTrabajo();
      pz = { firma: "paso|" + est.k, html: pasoHtml(), despues: el => {
        const sitio = el.querySelector("#gbSitio");
        if (sitio && trabajo.lienzo) sitio.appendChild(trabajo.lienzo.el);
        const ta = el.querySelector("#gbTexto");
        if (ta && !dedo()) ta.focus({ preventScroll: true });
        alaVista(el.firstElementChild);
      }, sonido: () => suena("entra") };
    } else if (v === "paso" || v === "mirar") pz = { firma: "mira|" + est.k, html: `<div class="jg-gb-cartel"><b class="grande">${esc(VERBO[est.tipo])}</b><span>Están todos con su cuaderno. Verás todo cuando se abran.</span></div>` };
    else if (v === "album") pz = vitrina();
    else pz = final();
    if (pz) {
      if (firmas.gbEscena !== pz.firma) {
        if (parar) { parar(); parar = null; }
        if (v !== "vivo") sueltaVisor();
        if (trabajo.lienzo && !(v === "paso" && trabajo.clave === "k" + est.k) && !(v === "vivo" && trabajo.clave === "v" + est.k)) sueltaTrabajo();
      }
      const cambio = set("gbEscena", pz.firma, pz.html, pz.despues);
      if (cambio && pz.sonido && antes !== null && sonoVista !== pz.firma) { sonoVista = pz.firma; pz.sonido(); }
    }
    if (v === "paso" && soy()) estadoEnvio();
    if (v === "vivo") pintaVivo();

    const pie = v === "espera" ? "Pásale el enlace de la sala a tus amigos: de 3 a 12, y cuantos más, mejor."
      : v === "paso" || v === "mirar" ? "Si se acaba el tiempo se manda solo lo que tengas."
      : v === "vivo" ? "Antes aciertas, más puntos. Quien dibuja gana el promedio de la mesa."
      : v === "album" ? "Cada ❤ es un punto para quien hizo esa parte." : "";
    set("gbPie", pie, esc(pie));
    reloj();
  }

  function reloj() {
    const el = host && host.querySelector("#gbReloj");
    if (!el || !est) return;
    const v = vistaVista;
    let total = 0, urge = 10;
    if (v === "paso" || v === "vivo") total = est.plazo - est.inicio;
    else if (v === "elige") { total = GB_ELIGE_MS; urge = 4; }
    else if (v === "album" && todoVisto()) { total = GB_VOTO_MS; urge = 5; }
    el.hidden = !total;
    if (!total) return;
    const resta = Math.max(0, est.plazo - ahora()), q = Math.ceil(resta / 1000), b = el.lastElementChild;
    if (b.textContent !== String(q)) b.textContent = q;
    el.querySelector(".va").style.strokeDashoffset = 100 - 100 * Math.min(1, resta / total);
    el.classList.toggle("urge", q <= urge);
    const trabajando = (v === "paso" && soy() && !(est.listosYa || []).includes(uid)) || (v === "vivo" && !(uid in est.acerto));
    if (q <= 5 && q > 0 && q !== ticVisto && trabajando) { ticVisto = q; suena("clic"); }
  }

  function alTic() {
    if (!est || muerto) return;
    const v = vista();
    if (v !== vistaVista || v === "album") pinta();
    else { if (v === "vivo") { const w = palabraHtml(); set("gbPalabra", w.firma, w.html); if (trabajo.lienzo && ahora() >= est.plazo) trabajo.lienzo.bloquear(true); } reloj(); }
  }

  /* ---------- las jugadas del reloj ---------- */
  function programaEnvio() {
    tEnvio.forEach(clearTimeout); tEnvio = [];
    if (!sigo() || est.fase !== "jugando" || est.etapa !== "paso" || !est.plazo) return;
    const k = est.k;
    for (const a of AUTO_MS) {
      const falta = est.plazo - a - ahora();
      if (falta < -a) continue;
      tEnvio.push(setTimeout(() => {
        if (muerto || !est || est.etapa !== "paso" || est.k !== k || trabajo.clave !== "k" + k || trabajo.enviando) return;
        const j = jugadaPaso();
        if (j && JSON.stringify(j) !== trabajo.enviado) manda(true);
      }, Math.max(0, falta)));
    }
  }

  /* La jugada de reloj que toca ahora: `[clave, jugada, desde cuándo]`. */
  function deReloj() {
    if (est.etapa === "arranque") return ["arranca", { t: "arranca" }, 0];
    if (est.etapa === "album") return ["album." + est.a, { t: "cierra", e: "album", a: est.a }, est.completa ? 0 : est.plazo + HOLGURA];
    if (["paso", "elige", "vivo", "muestra"].includes(est.etapa)) return [est.etapa + "." + est.k, { t: "cierra", e: est.etapa, k: est.k }, est.completa ? 0 : est.plazo + (est.etapa === "paso" || est.etapa === "vivo" ? HOLGURA_PASO : HOLGURA)];
    return null;
  }
  function programa() {
    programaEnvio();
    clearTimeout(tAuto);
    if (!soy() || !est || est.fase !== "jugando") return;
    const slot = activos().indexOf(uid), r = deReloj();
    if (slot < 0 || !r) return;
    const [clave, jug, cuando] = r;
    if (hecho === clave && Date.now() - hechoEn < 5000) return;
    tAuto = setTimeout(async () => {
      if (muerto || !est || est.fase !== "jugando") return;
      const r2 = deReloj();
      if (!r2 || r2[0] !== clave) return;
      hecho = clave; hechoEn = Date.now();
      try { await jugar({ ...jug, uid, at: ahora() }); } catch (e) { hecho = ""; }
      if (!muerto) setTimeout(() => { if (!muerto) programa(); }, 5200);
    }, Math.max(0, cuando - ahora()) + slot * RELEVO_MS);
  }

  /* ---------- lo que hace la gente ---------- */
  function alEscribir(ev) {
    if (ev.target.id !== "gbTexto" || !est || est.etapa !== "paso") return;
    trabajo.texto = ev.target.value.slice(0, est.variante === "cuento" ? GB_LARGO_CUENTO : GB_LARGO);
    estadoEnvio();
  }
  function alTecla(ev) {
    if (ev.key !== "Enter" || ev.shiftKey || ev.isComposing) return;
    if (ev.target.id === "gbTexto") { ev.preventDefault(); manda(false); }
    /* Enter en la sala abre el chat: aquí es la respuesta. */
    else if (ev.target.id === "gbIntento") { ev.preventDefault(); ev.stopPropagation(); prueba(); }
  }

  async function alClic(ev) {
    if (!est) return;
    const en = s => ev.target.closest(s);
    if (est.fase === "fin") {
      const tab = en("[data-ver]");
      if (tab) { verAlbum = Number(tab.dataset.ver) || 0; peli.i = 0; suena("hoja"); pinta(); return; }
      const g = en("[data-lamina],[data-gif]");
      if (g) guardaCuaderno(g, !!g.dataset.gif);
      return;
    }
    if (est.fase !== "jugando") return;
    const re = en("[data-reac]");
    if (re && (vistaVista === "album" || vistaVista === "muestra") && soy()) {
      const t = Date.now(), a = vistaVista === "album" ? est.a : est.k;
      if (reacMia.a !== a) reacMia = { a, n: 0, t: 0 };
      if (t - reacMia.t < REAC_CADA_MS || reacMia.n >= REAC_TOPE) return;
      reacMia.t = t; reacMia.n++;
      re.classList.remove("pum"); void re.offsetWidth; re.classList.add("pum");
      try { await jugar({ t: "reac", uid, a, e: re.dataset.reac, at: ahora() }); } catch (er) { /* una reacción perdida no importa */ }
      return;
    }
    if (en("#gbListo") && vistaVista === "paso") { await manda(false); return; }
    if (en("#gbProbar") && vistaVista === "vivo") { await prueba(); return; }
    const el = en("[data-elige]");
    if (el && vistaVista === "elige") { await eligePalabra(Number(el.dataset.elige)); return; }
    const id = en("[data-idea]");
    if (id && vistaVista === "paso" && trabajo.ideas) {
      if (id.dataset.idea === "otras") { trabajo.ideas = tresIdeas(); const c = host.querySelector("#gbIdeas"); if (c) c.innerHTML = ideasHtml(); suena("cubilete"); return; }
      const ta = host.querySelector("#gbTexto");
      trabajo.texto = trabajo.ideas[Number(id.dataset.idea)] || "";
      if (ta) { ta.value = trabajo.texto; if (!dedo()) ta.focus(); }
      suena("clic"); estadoEnvio();
      return;
    }
    if (en("[data-salta]") && vistaVista === "album" && !todoVisto() && !saltando && !est.saltan.includes(uid)) {
      saltando = true;
      try { await jugar({ t: "salta", uid, a: est.a, at: ahora() }); } catch (e) { /* se verá igual */ } finally { saltando = false; }
      return;
    }
    const b = en("[data-voto]");
    if (b && vistaVista === "album" && sigo() && todoVisto() && !est.votos[uid] && !votando) {
      let w = est.a, i = -1;
      if (b.dataset.voto !== "pasa") [w, i] = b.dataset.voto.split(".").map(Number);
      votando = true;
      suena(i < 0 ? "clic" : "capta", 4);
      try { await jugar({ t: "corazon", uid, a: est.a, w, i, at: ahora() }); }
      catch (e) { console.warn("[garabato] no se pudo votar", e); }
      finally { if (!muerto) { votando = false; pinta(); } }
    }
  }

  /* Lo que se guarda: el cuaderno a la vista, o la galería entera. */
  function paraGuardar() {
    const nombre = u => (jugadorDe(u) || {}).nombre || "?", color = u => (jugadorDe(u) || {}).color;
    const lleva = (al, i, quien) => { const e = al.entradas[i], c = codigosDe(al, i); return { quien, color: color(e.uid), texto: e.vacio ? "" : e.x || "", codigos: c.length ? c : null }; };
    if (enVivo() || unaObraGarabato(est.variante)) {
      return { titulo: est.variante === "retratos" ? "Nuestros retratos" : "Nuestra galería", entradas: est.albumes.filter(a => a.entradas.length && esDib(a.entradas[0])).map(a => lleva(a, 0, `${a.modelo ? "Retrato de " + nombre(a.modelo) : a.frase} · ${nombre(a.uid)}`)) };
    }
    const al = est.albumes.filter(a => a.entradas.length)[verAlbum];
    const entradas = al.entradas.map((e, i) => lleva(al, i, `${nombre(e.uid)} ${HIZO[e.t] || ""}`));
    if (al.frase) entradas.unshift({ quien: "La frase del juego", color: "#ffd23f", texto: al.frase, codigos: null });
    return { titulo: "El cuaderno de " + nombre(al.uid), entradas };
  }
  async function guardaCuaderno(boton, gif) {
    if (boton.disabled) return;
    const dice = boton.textContent;
    boton.disabled = true;
    try {
      const { titulo, entradas } = paraGuardar();
      let blob, nombre;
      if (gif) {
        boton.textContent = "Armando…";
        await new Promise(r => setTimeout(r, 30));
        let g = null;
        const cuadro = (cx, ms) => { const { width: w, height: h } = cx.canvas; if (!g) g = crearGif(w, h); g.cuadro(cx.getImageData(0, 0, w, h).data, ms); };
        await cuadrosCuaderno(titulo, entradas, cuadro);
        blob = new Blob([g.bytes()], { type: "image/gif" }); nombre = "dibuja-pro.gif";
      } else {
        const cv = await laminaCuaderno(titulo, entradas);
        blob = await new Promise(r => cv.toBlob(r, "image/png")); nombre = "dibuja-pro.png";
      }
      if (muerto || !blob) return;
      /* En el celular se abre el menú de compartir; si no, se descarga. */
      const f = typeof File === "function" ? new File([blob], nombre, { type: blob.type }) : null;
      if (f && dedo() && navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f], title: "Dibuja Pro" }); return; } catch (e) { if (e && e.name === "AbortError") return; }
      }
      const a = document.createElement("a"), url = URL.createObjectURL(blob);
      a.href = url; a.download = nombre;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 20000);
    } catch (e) { console.warn("[garabato] no se pudo guardar", e); }
    finally { boton.disabled = false; boton.textContent = dice; }
  }

  function actualizar(partida, estado) {
    p = partida; est = estado;
    miraReacciones();
    if (antes && est.etapa === antes.etapa && est.k === antes.k) {
      const nuevos = (est.listosYa || []).filter(u => !(antes.listosYa || []).includes(u));
      if (est.etapa === "paso" && nuevos.some(u => u !== uid)) suena("ficha");
      else if (est.etapa === "vivo" && nuevos.length) suena(nuevos.includes(uid) ? "gana" : "capta", 2);
      else if (est.etapa === "album" && est.a === antes.a && nuevos.length) suena("madera");
    }
    pinta();
    antes = est;
    programa();
    if (est.ganador !== null && est.ganador !== undefined && !(p.fin && p.fin.at)) terminar(est.ganador, est.motivo);
  }

  return { montar, actualizar, destruir };
}
