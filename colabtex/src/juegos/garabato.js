/* Teléfono Garabato — escribe, dibuja, adivina y mira cómo se descompone.
 *
 * El reductor (`redGarabato` en motor.js) decide todo; esta pantalla lo
 * pinta y escribe sola las jugadas del reloj. Lo que hay que saber:
 *
 * - **Lo que se ve depende de la hora.** Cada paso empieza con el rato en
 *   que el cuaderno pasa de mano (`inicio`), De memoria enseña el dibujo
 *   `GB_MIRAR_MS` antes de dejar dibujar, y las vitrinas van destapando
 *   entradas cada `GB_ENTRADA_MS`. El motor ya cuenta esos ratos en el
 *   plazo; aquí un tic de 250 ms recalcula la «vista» y solo repinta si
 *   cambió.
 * - **El editor no se repinta al llegar jugadas.** El lienzo
 *   (`garabato-lienzo.js`) o el cuadro de texto se montan una vez por
 *   paso (la firma lleva el número de paso) y viven hasta que se cierra.
 *   Lo escrito se guarda en `texto` para que un repintado no lo borre.
 * - **Las jugadas del reloj van en relevo**, como en Memazo: el primer
 *   asiento que sigue en la sala escribe `arranca`/`cierra` en cuanto
 *   tocan, y los demás esperan 1,8 s más por asiento.
 * - **Al acabarse el tiempo se manda solo** lo que haya en el lienzo o en
 *   el texto (a 2,5 s y a 0,3 s del plazo, si cambió desde el último
 *   envío), y por eso el `cierra` de un paso espera 1,5 s de más.
 */
import {
  GB_VARIANTES, GB_FRASES, GB_LARGO, GB_LARGO_CUENTO, GB_DIB_MAX, GB_MIRAR_MS,
  albumGarabato, esDibujoGarabato, revelaAlbumGarabato, GB_INTRO_MS, GB_ENTRADA_MS, GB_CUADRO_MS, GB_VOTO_MS, jugadasDe
} from "./motor.js";
import { crearLienzo } from "./garabato-lienzo.js";
import { imagenGarabato, reproduceGarabato, laminaCuaderno } from "./garabato-trazos.js";
import { suena } from "./sonido.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const RELEVO_MS = 1800;
const AUTO_MS = [2500, 300];
const HOLGURA_PASO = 1500, HOLGURA = 400;
const PELI_MS = 220;   // cada cuadro de la animación al reproducirla
const VERBO = { escribe: "Escribir", dibuja: "Dibujar", adivina: "Adivinar", copia: "Copiar de memoria", capa: "Agregar al dibujo", cuadro: "Dibujar el cuadro" };
/* Las reacciones que se pueden lanzar mientras se abre un cuaderno. Van al
   registro como `reac {a, e}` (el reductor no las mira) y cada pantalla las
   hace volar al verlas llegar. */
const REACCIONES = ["😂", "😍", "😮", "🔥", "💀", "👏"];
const REAC_CADA_MS = 900, REAC_TOPE = 40;
const CORA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.4-4.5-9.3-9C1.3 8 3.5 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.5 0 5.7 3.5 4.3 7-1.9 4.5-9.3 9-9.3 9z" fill="currentColor"/></svg>`;
/* Sube la vista hasta `el` si quedó fuera (arriba, o muy abajo). */
function alaVista(el, donde = "start") {
  if (!el || !el.getBoundingClientRect) return;
  const r = el.getBoundingClientRect(), alto = window.innerHeight || 800;
  if (r.top >= 0 && r.top < alto * .35 && donde === "start") return;
  if (donde !== "start" && r.top >= 60 && r.bottom <= alto) return;
  const suave = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  try { el.scrollIntoView({ block: donde, behavior: suave ? "smooth" : "auto" }); } catch (e) { el.scrollIntoView(); }
}
const ICONO = { escribe: "✍️", dibuja: "🖍️", adivina: "🤔", copia: "🧠", capa: "🧩", cuadro: "🎞️" };

export function crearGarabato(ctx) {
  const { uid, jugar, terminar, ahora, mirando } = ctx;
  let host = null, muerto = false, est = null, p = null;
  let tic = null, tAuto = null, tEnvio = [], tPeli = null, hecho = "", hechoEn = 0;
  let vistaVista = "", antes = null, sonoVista = "";
  const firmas = {};
  /* El trabajo del paso en curso: su clave, el lienzo o el texto, y lo
     último que se mandó (para no mandarlo dos veces). */
  let trabajo = { clave: "", lienzo: null, texto: "", enviado: "", enviando: false, fallo: "" };
  let votando = false, verAlbum = 0, peli = { urls: [], i: 0 };
  let hiloVisto = "", parar = null, ticVisto = -1, fiestaVista = false;
  /* Reacciones: la última jugada ya vista (para hacer volar solo las nuevas)
     y cuántas lancé yo en este cuaderno. */
  let reacVista = null, reacMia = { a: -1, n: 0, t: 0 };

  function montar(donde) {
    host = donde;
    host.innerHTML = `
      <div class="jg-garabato">
        <div class="jg-barra">
          <div class="jg-fase" id="gbFase"></div>
          <div class="jg-grow"></div>
          <div class="jg-gb-reloj" id="gbReloj"></div>
          <div class="jg-gb-tiempo" id="gbTiempo"><i></i></div>
        </div>
        <div class="jg-gb-vuelan" id="gbVuelan" aria-hidden="true"></div>
        <div class="jg-gb-asientos" id="gbAsientos"></div>
        <div class="jg-gb-escena" id="gbEscena"></div>
        <div class="jg-pie" id="gbPie"></div>
      </div>`;
    host.addEventListener("click", alClic);
    host.addEventListener("input", alEscribir);
    host.addEventListener("keydown", alTecla);
    tic = setInterval(alTic, 250);
    tPeli = setInterval(avanzaPeli, PELI_MS);
  }

  function destruir() {
    muerto = true;
    if (parar) parar();
    clearInterval(tic); clearInterval(tPeli); clearTimeout(tAuto); tEnvio.forEach(clearTimeout);
    if (trabajo.lienzo) trabajo.lienzo.destruir();
    if (host) { host.removeEventListener("click", alClic); host.removeEventListener("input", alEscribir); host.removeEventListener("keydown", alTecla); host.innerHTML = ""; }
    host = null;
  }

  const jugadorDe = u => (est && est.jugadores.find(x => x.uid === u)) || null;
  const nombreDe = u => { const j = jugadorDe(u); return u === uid ? "Tú" : j ? j.nombre : "Alguien"; };
  const soy = () => !mirando && !!jugadorDe(uid);
  const activos = () => est.jugadores.filter(j => !est.fuera[j.uid]).map(j => j.uid);
  const miAsiento = () => est.jugadores.findIndex(j => j.uid === uid);
  const n = () => est.jugadores.length;

  function set(id, firma, html, despues) {
    if (firmas[id] === firma) return false;
    firmas[id] = firma;
    const el = host && host.querySelector("#" + id);
    if (!el) return false;
    el.innerHTML = html;
    if (despues) despues(el);
    return true;
  }

  /* Cuántas entradas tiene una vitrina y cuántas ya se destaparon. */
  const entradasVitrina = () => est.variante === "obra" ? est.albumes.length : est.pasos;
  function destapadas() {
    const t = ahora() - est.desde - GB_INTRO_MS / 2;
    if (t < 0) return 0;
    const cada = est.variante === "animacion" ? GB_CUADRO_MS : est.variante === "obra" ? GB_ENTRADA_MS * 0.7 : GB_ENTRADA_MS;
    return Math.min(entradasVitrina(), Math.floor(t / cada) + 1);
  }
  const todoVisto = () => ahora() >= est.desde + revelaAlbumGarabato(est.variante, entradasVitrina());

  /* Qué se enseña ahora. */
  function vista() {
    if (!est || est.fase === "espera") return "espera";
    if (est.fase === "fin") return "fin";
    if (est.etapa === "arranque") return "arranque";
    const t = ahora();
    if (est.etapa === "paso") {
      if (t < est.inicio) return est.k === 0 ? "arranque" : "pasa";
      if (est.tipo === "copia" && t < est.inicio + GB_MIRAR_MS) return "mirar";
      return "paso";
    }
    if (est.etapa === "album") return "album";
    return "espera";
  }

  /* ---------- lo que me toca en el paso ---------- */
  function miAlbum() {
    const i = miAsiento();
    return i < 0 ? null : est.albumes[albumGarabato(i, est.k, n())];
  }
  const anterior = al => (al && est.k > 0 ? al.entradas[est.k - 1] : null);
  const imagenDe = (al, i) => {
    const e = al.entradas[i];
    if (!e || e.vacio || !e.d) return "";
    if (e.t === "capa") return imagenGarabato(al.entradas.slice(1, i + 1).filter(x => x.d && !x.vacio).map(x => x.d));
    return imagenGarabato([e.d]);
  };

  /* La consigna del paso: qué hay que hacer y con qué. */
  function consigna(al) {
    const v = est.variante, k = est.k, tipo = est.tipo, prev = anterior(al);
    const cita = t => `<div class="jg-gb-cita" translate="no">«${esc(t)}»</div>`;
    const nada = (que) => `<div class="jg-gb-nada">${que}</div>`;
    if (tipo === "escribe") {
      if (v === "cuento") return k === 0 ? `<b>Empieza un cuento.</b> Escribe la primera línea: los demás solo verán la anterior a la suya.`
        : prev && !prev.vacio ? `<b>Sigue el cuento.</b> Esto es lo único que puedes leer:${cita(prev.x)}` : `<b>Sigue el cuento.</b>${nada("La línea anterior quedó en blanco: invéntala tú.")}`;
      if (v === "capas") return `<b>¿Qué van a dibujar entre todos?</b> Escribe un tema: cada uno le irá agregando algo encima.`;
      return `<b>Escribe una frase rara.</b> Alguien la va a tener que dibujar.`;
    }
    if (tipo === "adivina") {
      const img = prev ? imagenDe(al, k - 1) : "";
      const de = prev ? jugadorDe(prev.uid) : null;
      return `<b>¿Qué es esto?</b> Escribe lo que crees que dibujaron.
        ${img ? `<figure class="jg-gb-modelo-fig"><img class="jg-gb-modelo" src="${img}" alt="El dibujo que te llegó">${de ? `<figcaption style="--c:${esc(de.color || "#888")}"><span class="jg-con-marco">${ctx.avatar ? ctx.avatar(de, 20) : ""}</span>Lo dibujó <b translate="no">${esc(nombreDe(de.uid))}</b>${est.variante === "ciegas" ? " a ciegas 🙈" : ""}</figcaption>` : ""}</figure>` : nada("No dibujaron nada: inventa una frase.")}`;
    }
    if (tipo === "dibuja") {
      if (k === 0 && al.frase) return `<b>${v === "obra" ? "Tu obra maestra" : "Dibuja esto"}:</b>${cita(al.frase)}`;
      if (k === 0) return `<b>Dibuja lo que quieras.</b> El siguiente tendrá que adivinar qué es.`;
      return prev && !prev.vacio ? `<b>Dibuja esto:</b>${cita(prev.x)}` : `<b>Dibuja lo que quieras:</b>${nada("La frase quedó en blanco.")}`;
    }
    if (tipo === "copia") return `<b>Cópialo de memoria.</b> Dibuja lo más parecido que puedas a lo que acabas de ver.`;
    if (tipo === "capa") {
      const tema = al.entradas[0];
      return `<b>Agrégale algo al dibujo.</b> ${tema && !tema.vacio ? `El tema es${cita(tema.x)}` : "Nadie puso tema: tú decides."} Lo de abajo no se puede borrar.`;
    }
    if (tipo === "cuadro") return k === 0 ? `<b>Dibuja el primer cuadro de una animación.</b> Los demás seguirán el movimiento.`
      : `<b>Dibuja el cuadro siguiente.</b> El anterior se ve tenue debajo: muévelo un poquito.`;
    return "";
  }

  /* Monta el trabajo del paso (una vez por paso). */
  function preparaTrabajo() {
    const clave = "k" + est.k;
    if (trabajo.clave === clave) return;
    if (trabajo.lienzo) trabajo.lienzo.destruir();
    trabajo = { clave, lienzo: null, texto: "", enviado: "", enviando: false, fallo: "" };
    if (!esDibujoGarabato(est.tipo)) return;
    const al = miAlbum(), prev = anterior(al);
    const debajo = est.tipo === "capa" ? al.entradas.slice(1, est.k).filter(e => e.d && !e.vacio).map(e => e.d) : [];
    const cebolla = est.tipo === "cuadro" && prev && prev.d ? prev.d : null;
    trabajo.lienzo = crearLienzo({ debajo, cebolla, ciego: est.variante === "ciegas", tinta: GB_DIB_MAX, alCambiar: estadoEnvio });
  }

  function pasoHtml() {
    const al = miAlbum();
    const dibujo = esDibujoGarabato(est.tipo);
    const largo = est.variante === "cuento" ? GB_LARGO_CUENTO : GB_LARGO;
    const idea = est.tipo === "escribe" && est.k === 0 && est.variante !== "cuento";
    return `<div class="jg-gb-tarea${dibujo ? " dibujo" : " texto"}">
      <div class="jg-gb-consigna"><span class="jg-gb-paso">${ICONO[est.tipo]} Paso ${est.k + 1} de ${est.pasos}</span>${consigna(al)}</div>
      ${dibujo ? `<div class="jg-gb-sitio" id="gbSitio"></div>`
        : `<div class="jg-gb-escribir">
          <textarea id="gbTexto" maxlength="${largo}" rows="${est.variante === "cuento" ? 3 : 2}" placeholder="${est.tipo === "adivina" ? "Creo que es…" : est.variante === "cuento" ? "Había una vez…" : "Un pingüino que…"}" translate="no">${esc(trabajo.texto)}</textarea>
          ${idea ? `<button class="jg-gb-mini" data-idea="1" title="Dame una idea">🎲 Dame una idea</button>` : ""}
        </div>`}
      <div class="jg-gb-envio"><button class="btn" id="gbListo">¡Listo!</button><span class="jg-gb-estado" id="gbEstado"></span></div>
    </div>`;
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
    const ya = (est.listosYa || []).includes(uid);
    const j = jugadaPaso();
    btn.disabled = trabajo.enviando || !j;
    btn.textContent = ya ? "Actualizar" : "¡Listo!";
    el.classList.toggle("mal", !!trabajo.fallo);
    el.textContent = trabajo.fallo ? trabajo.fallo
      : !ya ? (j ? "" : esDibujoGarabato(est.tipo) ? "Dibuja algo primero." : "Escribe algo primero.")
      : JSON.stringify(j) === trabajo.enviado ? `✓ Enviado. ${faltanTexto()} Puedes seguir y actualizarlo mientras quede tiempo.` : "Tienes cambios sin enviar.";
  }

  function faltanTexto() {
    const f = (est.debe || []).filter(u => u !== uid).map(nombreDe);
    return !f.length ? "Ya terminaron todos." : f.length === 1 ? `Falta ${f[0]}.` : `Faltan ${f.slice(0, -1).join(", ")} y ${f[f.length - 1]}.`;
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

  /* ---------- las vitrinas ---------- */
  function entradaHtml(al, i, { votable = false, mio = null, final = false, numero = true, nueva = false } = {}) {
    const e = al.entradas[i];
    const j = jugadorDe(e.uid) || { color: "#888" };
    const quien = `<span class="jg-gb-quien" style="--c:${esc(j.color || "#888")}"><span class="jg-con-marco">${ctx.avatar ? ctx.avatar(j, 22) : ""}</span><b translate="no">${esc(nombreDe(e.uid))}</b>${numero ? `<small>${VERBO[e.t] ? VERBO[e.t].toLowerCase() : ""}${est.variante === "ciegas" && e.d ? " · 🙈 a ciegas" : ""}</small>` : ""}</span>`;
    let cuerpo;
    if (e.vacio) cuerpo = `<div class="jg-gb-nada">${esDibujoGarabato(e.t) ? "No dibujó nada" : "No escribió nada"}</div>`;
    else if (e.d && nueva) cuerpo = `<canvas class="jg-gb-dib jg-gb-replay" width="800" height="600" data-al="${al.a}" data-i="${i}" aria-label="Dibujo de ${esc(nombreDe(e.uid))}"></canvas>`;
    else if (e.d) {
      const url = imagenDe(al, i);
      cuerpo = `<img class="jg-gb-dib" src="${url}" alt="Dibujo de ${esc(nombreDe(e.uid))}">${final ? `<a class="jg-gb-baja" href="${url}" download="garabato.png" title="Guardar el dibujo">⬇</a>` : ""}`;
    } else cuerpo = nueva ? `<div class="jg-gb-burbuja tipea" translate="no" data-x="${esc(e.x)}"><span></span><i class="jg-gb-cursor"></i></div>` : `<div class="jg-gb-burbuja" translate="no">${esc(e.x)}</div>`;
    const votos = (al.votos || {})[i] || 0;
    const corazon = votable && !e.vacio && e.uid !== uid
      ? `<button class="jg-gb-cora${mio ? " sel" : ""}" data-voto="${al.a}.${i}" title="Mi favorito" aria-label="Mi favorito" ${mio !== null && !mio ? "disabled" : ""}>${CORA}</button>` : "";
    return `<div class="jg-gb-entrada ${e.d ? "es-dib" : "es-txt"}${e.uid === uid ? " mia" : ""}${nueva ? " nueva" : ""}">${quien}<div class="jg-gb-cuerpo">${cuerpo}${corazon}${final && votos ? `<span class="jg-gb-votos">❤ ${votos}</span>` : ""}</div></div>`;
  }

  function cabeAlbum(al) {
    const j = jugadorDe(al.uid) || { color: "#888" };
    return `<div class="jg-gb-cab" style="--c:${esc(j.color || "#888")}"><span class="jg-con-marco">${ctx.avatar ? ctx.avatar(j, 30) : ""}</span>
      <span>${al.uid === uid ? "<b>Tu cuaderno</b>" : `El cuaderno de <b translate="no">${esc(nombreDe(al.uid))}</b>`}</span>
      ${al.frase ? `<span class="jg-gb-frase-dada">Frase del juego: <q translate="no">${esc(al.frase)}</q></span>` : ""}</div>`;
  }

  /* La película de una animación: los cuadros ya destapados, en bucle. */
  function peliHtml(al, hasta) {
    const urls = al.entradas.slice(0, hasta).filter(e => e.d && !e.vacio).map(e => imagenGarabato([e.d]));
    peli = { urls, i: Math.min(peli.i, Math.max(0, urls.length - 1)) };
    return urls.length ? `<div class="jg-gb-peli"><img id="gbPeli" src="${urls[peli.i]}" alt="La animación"><span>🎞️ ${urls.length} cuadro${urls.length === 1 ? "" : "s"}</span></div>` : "";
  }
  function avanzaPeli() {
    const img = host && host.querySelector("#gbPeli");
    if (!img || peli.urls.length < 2) return;
    peli.i = (peli.i + 1) % peli.urls.length;
    img.src = peli.urls[peli.i];
  }

  function vitrina() {
    const v = est.variante, hasta = destapadas(), visto = todoVisto();
    const miVoto = est.votos[uid];
    const puedo = soy() && visto && !miVoto && !votando;
    const ya = (est.listosYa || []).length, voy = activos().length;
    let cuerpo, cab;
    if (v === "obra") {
      cab = `<div class="jg-gb-cab"><span>🖼️ <b>La galería</b>: elige la mejor obra maestra</span></div>`;
      cuerpo = `<div class="jg-gb-galeria">${est.albumes.slice(0, hasta).map((al, k) => `<figure>${al.frase ? `<figcaption translate="no">«${esc(al.frase)}»</figcaption>` : ""}${entradaHtml(al, 0, { votable: puedo || !!miVoto, mio: miVoto ? miVoto.w === al.a : null, nueva: k === hasta - 1 && !visto })}</figure>`).join("")}</div>`;
    } else {
      const al = est.albumes[est.a];
      cab = cabeAlbum(al) + `<div class="jg-gb-cuenta">Cuaderno ${est.a + 1} de ${est.vitrinas}</div>`;
      const lista = al.entradas.slice(0, hasta).map((e, i) => entradaHtml(al, i, { votable: puedo || !!miVoto, mio: miVoto ? miVoto.i === i : null, nueva: i === hasta - 1 && !visto })).join("");
      const tapa = hasta === 0 ? `<div class="jg-gb-tapa" style="--c:${esc((jugadorDe(al.uid) || {}).color || "#888")}"><span class="jg-gb-tapa-cuad">📒</span><b>${al.uid === uid ? "Tu cuaderno" : `El cuaderno de <span translate="no">${esc(nombreDe(al.uid))}</span>`}</b><small>Se abre en un momento…</small></div>` : "";
      cuerpo = tapa + (v === "animacion" ? peliHtml(al, hasta) : "") + `<div class="jg-gb-hilo${v === "animacion" ? " cuadros" : ""}" id="gbHilo">${lista}</div>`;
    }
    let abajo;
    if (!visto) abajo = `<div class="jg-gb-aviso">Mirando… cuando se vea todo podrás darle ❤ a tu favorito.</div>`;
    else if (!soy()) abajo = `<div class="jg-gb-aviso">Los jugadores están eligiendo su favorito.</div>`;
    else if (miVoto) abajo = `<div class="jg-gb-aviso">${miVoto.i < 0 ? "Pasaste en este cuaderno." : "❤ Ya elegiste tu favorito."} Esperando a los demás…</div>`;
    else abajo = `<div class="jg-gb-aviso">Toca ❤ en tu parte favorita${v === "obra" ? "" : " de este cuaderno"} (no vale lo tuyo). <button class="jg-gb-mini" data-voto="pasa">Paso</button></div>`;
    const reac = `<div class="jg-gb-reac" role="group" aria-label="Reaccionar">${REACCIONES.map(e => `<button type="button" data-reac="${e}" title="Reaccionar ${e}">${e}</button>`).join("")}</div>`;
    const ultima = v === "obra" ? (est.albumes[hasta - 1] || {}).entradas?.[0] : est.albumes[est.a].entradas[hasta - 1];
    return {
      sonido: visto ? null : () => suena(hasta === 0 ? "cubilete" : ultima && ultima.d ? "lanza" : "carta"),
      firma: ["album", est.a, hasta, visto, miVoto ? miVoto.w + "." + miVoto.i : "", ya, voy, soy(), votando].join("|"),
      html: `<div class="jg-gb-vitrina">${cab}${cuerpo}${reac}${abajo}<div class="jg-gb-faltan">${visto ? `${ya} de ${voy} ya eligieron` : `${hasta} de ${entradasVitrina()}`}</div></div>`,
      despues: el => {
        const c = el.querySelector(".jg-gb-replay");
        if (c) {
          const al = est.albumes[Number(c.dataset.al)], i = Number(c.dataset.i), e = al.entradas[i];
          const capas = e.t === "capa" ? al.entradas.slice(1, i + 1).filter(x => x.d && !x.vacio).map(x => x.d) : [e.d];
          parar = reproduceGarabato(c, capas, est.variante === "animacion" ? 650 : 2200);
        }
        const tb = el.querySelector(".jg-gb-burbuja.tipea");
        if (tb) parar = tipea(tb);
        if (hiloVisto !== est.a + "." + hasta) {
          const primera = hiloVisto.split(".")[0] !== String(est.a);
          hiloVisto = est.a + "." + hasta;
          const nueva = el.querySelector(".jg-gb-entrada.nueva");
          if (primera) alaVista(el.firstElementChild);
          else if (nueva) alaVista(nueva, "nearest");
        }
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
    if (!["clasico", "frase", "alreves", "ciegas", "relampago"].includes(est.variante)) return null;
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
    const out = [];
    const dib = masQuerida(e => !!e.d), txt = masQuerida(e => !!e.x), des = masDescompuesta();
    const quien = u => `<b translate="no">${esc(nombreDe(u))}</b>`;
    if (dib) out.push(`<div class="jg-gb-premio"><i>🖼️</i><span>Dibujo más querido</span><img src="${imagenDe(dib.al, dib.i)}" alt=""><small>${quien(dib.e.uid)} · ❤ ${dib.v}</small></div>`);
    if (txt) out.push(`<div class="jg-gb-premio"><i>✍️</i><span>Frase más querida</span><q translate="no">${esc(txt.e.x)}</q><small>${quien(txt.e.uid)} · ❤ ${txt.v}</small></div>`);
    if (des) out.push(`<div class="jg-gb-premio"><i>🌀</i><span>La que más se descompuso</span><q translate="no">${esc(des.ini)}</q><em>↓</em><q translate="no">${esc(des.fin)}</q></div>`);
    return out.length ? `<div class="jg-gb-premios">${out.join("")}</div>` : "";
  }

  function final() {
    const cor = u => est.corazones[u] || 0;
    const orden = est.jugadores.slice().sort((x, y) => cor(y.uid) - cor(x.uid));
    /* Con empate se comparte el lugar: 1, 1, 3… */
    const lugar = j => 1 + orden.filter(o => cor(o.uid) > cor(j.uid)).length;
    const podio = orden.slice(0, 3).map(j => { const l = lugar(j); return `<div class="jg-gb-podio-p p${l}" style="--c:${esc(j.color || "#888")}">
      <span class="jg-con-marco">${ctx.avatar ? ctx.avatar(j, l === 1 ? 54 : 40) : ""}</span><b translate="no">${esc(nombreDe(j.uid))}</b><span>❤ ${cor(j.uid)}</span><i>${l}</i></div>`; }).join("");
    const albumes = est.albumes.filter(al => al.entradas.length);
    if (verAlbum >= albumes.length) verAlbum = 0;
    const al = albumes[verAlbum];
    let ver = "";
    if (est.variante === "obra") ver = `<div class="jg-gb-galeria">${albumes.map(a => `<figure>${a.frase ? `<figcaption translate="no">«${esc(a.frase)}»</figcaption>` : ""}${entradaHtml(a, 0, { final: true })}</figure>`).join("")}</div>`;
    else if (al) ver = `<div class="jg-gb-tabs">${albumes.map((a, i) => `<button class="jg-gb-tab${i === verAlbum ? " sel" : ""}" data-ver="${i}" translate="no">${esc(nombreDe(a.uid))}</button>`).join("")}</div>
      <div class="jg-gb-cab-fila">${cabeAlbum(al)}<button class="jg-gb-mini" data-lamina="${verAlbum}" title="Guardar el cuaderno entero como imagen">⬇ Guardar el cuaderno</button></div>${est.variante === "animacion" ? peliHtml(al, al.entradas.length) : ""}
      <div class="jg-gb-hilo abierto${est.variante === "animacion" ? " cuadros" : ""}">${al.entradas.map((e, i) => entradaHtml(al, i, { final: true })).join("")}</div>`;
    const hayCor = orden.some(j => cor(j.uid));
    const g = est.ganador ? jugadorDe(est.ganador) : null;
    const suya = g ? masQuerida(e => e.uid === g.uid) : null;
    const empatados = !g && hayCor ? orden.filter(j => lugar(j) === 1) : [];
    let cabeza = "";
    if (est.motivo === "abandono") cabeza = `<div class="jg-gb-aviso">La partida terminó porque se fue demasiada gente.</div>`;
    else if (g) cabeza = `<div class="jg-gb-gana" style="--c:${esc(g.color || "#888")}"><span class="jg-con-marco">${ctx.avatar ? ctx.avatar(g, 64) : ""}</span>
        <div><small>${g.uid === uid ? "¡Ganaste!" : "Gana la partida"}</small><b translate="no">${esc(nombreDe(g.uid))}</b><span>con ❤ ${cor(g.uid)}</span></div>
        ${suya ? (suya.e.d ? `<img src="${imagenDe(suya.al, suya.i)}" alt="Su parte más querida" title="Su parte más querida">` : `<q translate="no" title="Su parte más querida">${esc(suya.e.x)}</q>`) : ""}</div>`;
    else if (empatados.length) cabeza = `<div class="jg-gb-gana empate"><div><small>Empate</small><b translate="no">${empatados.map(j => esc(nombreDe(j.uid))).join(" y ")}</b><span>con ❤ ${cor(empatados[0].uid)} cada uno</span></div></div>`;
    return {
      firma: ["fin", verAlbum, albumes.length, est.ganador].join("|"),
      html: `<div class="jg-gb-final">
        ${cabeza}
        ${est.motivo === "abandono" || !hayCor ? "" : `<div class="jg-gb-podio">${podio}</div>`}
        ${est.motivo === "abandono" ? "" : premiosHtml()}
        ${albumes.length ? `<div class="jg-gb-cuenta">📚 Los cuadernos de la partida</div>${ver}` : `<div class="jg-gb-aviso">La partida terminó antes de llenar los cuadernos.</div>`}
      </div>`,
      despues: el => {
        if (fiestaVista) return;
        fiestaVista = true;
        alaVista(el.firstElementChild);
        if (est.motivo !== "abandono" && hayCor) { confeti(); suena(g && g.uid === uid ? "gana" : "capta", 5); }
      }
    };
  }

  /* Confeti de papelitos sobre la mesa. */
  function confeti() {
    const capa = host && host.querySelector("#gbVuelan");
    if (!capa || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const colores = ["#ff5d8f", "#ffd166", "#06d6a0", "#118ab2", "#8e24aa", "#ff8a3d"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("i");
      c.className = "jg-gb-confeti";
      c.style.left = Math.random() * 100 + "%";
      c.style.background = colores[i % colores.length];
      c.style.setProperty("--d", (Math.random() * 720 - 360) + "deg");
      c.style.setProperty("--x", (Math.random() * 120 - 60) + "px");
      c.style.animationDelay = Math.random() * .8 + "s";
      c.style.animationDuration = 2.2 + Math.random() * 1.6 + "s";
      capa.appendChild(c);
      setTimeout(() => c.remove(), 5000);
    }
  }

  /* El cuaderno que pasa: de quién lo recibo y a quién le paso el mío. */
  function pasaHtml() {
    const i = miAsiento(), N = n();
    const de = i >= 0 ? est.jugadores[(i - 1 + N) % N] : null, a = i >= 0 ? est.jugadores[(i + 1) % N] : null;
    const cara = (j, t) => j ? `<span class="jg-gb-pasa-quien" style="--c:${esc(j.color || "#888")}"><span class="jg-con-marco">${ctx.avatar ? ctx.avatar(j, 44) : ""}</span><b translate="no">${esc(nombreDe(j.uid))}</b><small>${t}</small></span>` : "";
    return `<div class="jg-gb-pasa">
      ${de ? `<div class="jg-gb-pasa-fila">${cara(de, "te pasa su cuaderno")}<div class="jg-gb-cuaderno">📒</div>${cara(jugadorDe(uid), "")}</div>` : `<div class="jg-gb-cuaderno">📒</div>`}
      <b>¡Pasa el cuaderno!</b>
      <span>Paso ${est.k + 1} de ${est.pasos}: ${ICONO[est.tipo]} ${VERBO[est.tipo].toLowerCase()}${a && de ? ` · el tuyo se lo llevó <b translate="no">${esc(nombreDe(a.uid))}</b>` : ""}</span>
    </div>`;
  }

  /* Hace volar una reacción sobre la escena. */
  function vuela(e, quien) {
    const capa = host && host.querySelector("#gbVuelan");
    if (!capa || !REACCIONES.includes(e)) return;
    const el = document.createElement("span");
    el.className = "jg-gb-vuela";
    el.style.left = (8 + Math.random() * 84) + "%";
    el.style.setProperty("--dx", Math.round(Math.random() * 60 - 30) + "px");
    el.innerHTML = `${e}<small translate="no">${esc(quien)}</small>`;
    capa.appendChild(el);
    setTimeout(() => el.remove(), 2600);
    while (capa.children.length > 24) capa.firstChild.remove();
  }
  /* Escribe el texto de una burbuja letra a letra; devuelve cómo pararlo. */
  function tipea(b) {
    const x = b.getAttribute("data-x") || "", sp = b.querySelector("span");
    const fin = () => { sp.textContent = x; b.classList.remove("tipea"); };
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { fin(); return () => {}; }
    const cada = Math.max(18, Math.min(55, 1400 / Math.max(1, x.length)));
    let i = 0, vivo = true;
    const t = setInterval(() => {
      if (!vivo) return;
      i = Math.min(x.length, i + 1);
      sp.textContent = x.slice(0, i);
      if (i >= x.length) { clearInterval(t); fin(); }
    }, cada);
    return () => { vivo = false; clearInterval(t); fin(); };
  }
  function miraReacciones() {
    const js = jugadasDe(p);
    const ult = js.length ? js[js.length - 1].k : "";
    if (reacVista === null) { reacVista = ult; return; }
    for (const j of js) {
      if (j.k <= reacVista || j.t !== "reac") continue;
      if (est.etapa === "album" && Number(j.a) === est.a) vuela(j.e, nombreDe(j.uid));
    }
    reacVista = ult;
  }

  /* ---------- pintar ---------- */
  function chip(j) {
    const listos = new Set(est.listosYa || []);
    const fuera = est.fuera[j.uid];
    let marca = "";
    if (!fuera && (vistaVista === "paso" || vistaVista === "mirar")) marca = listos.has(j.uid) ? `<i class="ok" title="Ya terminó">✓</i>` : `<i class="esc" title="Trabajando">✎</i>`;
    if (!fuera && vistaVista === "album" && todoVisto()) marca = listos.has(j.uid) ? `<i class="ok" title="Ya eligió">✓</i>` : "";
    return `<span class="jg-gb-chip${fuera ? " fuera" : ""}${j.uid === uid ? " yo" : ""}" style="--c:${esc(j.color || "#888")}">
      <span class="jg-gb-ava jg-con-marco">${ctx.avatar ? ctx.avatar(j, 24) : ""}</span>
      <span class="jg-gb-nom" translate="no">${esc(j.uid === uid ? "Tú" : j.nombre || "?")}</span><b>❤ ${est.corazones[j.uid] || 0}</b>${marca}</span>`;
  }

  function pinta() {
    if (!host || !est) return;
    const v = vista();
    vistaVista = v;
    const nombreVar = (GB_VARIANTES[est.variante] || {}).n || "";
    let fase;
    if (v === "espera") fase = "Esperando a que entre la gente…";
    else if (v === "arranque") fase = "Repartiendo cuadernos…";
    else if (v === "pasa") fase = "¡Pasa el cuaderno!";
    else if (v === "mirar") fase = "¡Memoriza el dibujo!";
    else if (v === "paso") fase = `${nombreVar} · ${VERBO[est.tipo]}` + ((est.listosYa || []).includes(uid) ? " ✓" : "");
    else if (v === "album") fase = est.variante === "obra" ? "La galería" : `Abriendo los cuadernos (${est.a + 1} de ${est.vitrinas})`;
    else fase = est.motivo === "abandono" ? "Partida terminada por abandono" : est.ganador ? (est.ganador === uid ? "🏆 ¡Tus garabatos fueron los favoritos!" : "Ganó " + nombreDe(est.ganador)) : "Empate de corazones";
    set("gbFase", fase, `<span class="jg-gb-fase">${esc(fase)}</span>`);
    const firmaAs = [v, (est.listosYa || []).join(","), est.jugadores.map(j => j.uid + (est.fuera[j.uid] ? "x" : "") + (est.corazones[j.uid] || 0)).join(","), v === "album" && todoVisto()].join("|");
    set("gbAsientos", v === "espera" ? "espera" : firmaAs, v === "espera" ? "" : est.jugadores.map(chip).join(""));

    let pieza;
    const varDe = GB_VARIANTES[est.variante] || GB_VARIANTES.clasico;
    if (v === "espera") pieza = { firma: "espera|" + est.jugadores.length, html: `<div class="jg-gb-portada"><div class="jg-gb-logo">✏️ Teléfono <b>Garabato</b></div>
      <div class="jg-gb-modo"><span>${varDe.ico}</span><div><b>${esc(varDe.n)}</b><p>${esc(varDe.d)}</p></div></div>
      <div class="jg-gb-sillas">${est.jugadores.map(j => `<span class="jg-con-marco" title="${esc(j.nombre)}">${ctx.avatar ? ctx.avatar(j, 34) : ""}</span>`).join("")}${Array.from({ length: Math.max(0, 3 - est.jugadores.length) }, () => `<i>?</i>`).join("")}</div>
      <small>${est.jugadores.length < 3 ? `Faltan ${3 - est.jugadores.length} para empezar (de 3 a 12).` : "Cuando quien abrió la sala pulse Empezar, cada uno abre su cuaderno."}</small></div>` };
    else if (v === "arranque") pieza = { firma: "arranque", html: `<div class="jg-gb-portada"><div class="jg-gb-logo">${varDe.ico} ${esc(varDe.n)}</div><p>${esc(varDe.d)}</p><small>Repartiendo cuadernos…</small></div>`, sonido: () => suena("reparte") };
    else if (v === "pasa") pieza = { firma: "pasa|" + est.k, html: pasaHtml(), sonido: () => suena("reparte") };
    else if (v === "mirar" && soy()) {
      const al = miAlbum(), prev = anterior(al), img = prev ? imagenDe(al, est.k - 1) : "";
      pieza = { firma: "mirar|" + est.k, html: `<div class="jg-gb-mirar"><b>🧠 Memoriza este dibujo: en unos segundos desaparece</b>${img ? `<img class="jg-gb-modelo grande" src="${img}" alt="El dibujo que hay que copiar">` : `<div class="jg-gb-nada">No dibujaron nada: tendrás que inventar.</div>`}<div class="jg-gb-barra-mirar" style="animation-duration:${Math.max(0, est.inicio + GB_MIRAR_MS - ahora())}ms"></div></div>`, despues: el => alaVista(el.firstElementChild) };
    } else if ((v === "paso" || v === "mirar") && soy()) {
      preparaTrabajo();
      pieza = { firma: "paso|" + est.k, html: pasoHtml(), despues: el => {
        const sitio = el.querySelector("#gbSitio");
        if (sitio && trabajo.lienzo) sitio.appendChild(trabajo.lienzo.el);
        const ta = el.querySelector("#gbTexto");
        if (ta && !matchMedia("(pointer: coarse)").matches) ta.focus({ preventScroll: true });
        alaVista(el.firstElementChild);
      }, sonido: () => suena("entra") };
    } else if (v === "paso" || v === "mirar") pieza = { firma: "mira|" + est.k, html: `<div class="jg-gb-portada"><div class="jg-gb-logo">${ICONO[est.tipo]} ${esc(VERBO[est.tipo])}</div><small>Paso ${est.k + 1} de ${est.pasos}. Verás todo cuando se abran los cuadernos.</small></div>` };
    else if (v === "album") pieza = vitrina();
    else pieza = final();
    if (firmas.gbEscena !== pieza.firma && parar) { parar(); parar = null; }
    const cambio = set("gbEscena", pieza.firma, pieza.html, pieza.despues);
    if (cambio && pieza.sonido && antes !== null && sonoVista !== pieza.firma) { sonoVista = pieza.firma; pieza.sonido(); }
    if (v === "paso" && soy()) estadoEnvio();

    let pie;
    if (v === "espera") pie = "Pásale el enlace de la sala a tus amigos: de 3 a 12, y cuantos más, más se descompone.";
    else if (v === "paso" || v === "mirar" || v === "pasa" || v === "arranque") pie = "Si se acaba el tiempo se manda solo lo que tengas. Cuando todos terminan, el cuaderno pasa a la mano siguiente.";
    else if (v === "album") pie = "Cada ❤ es un punto para quien hizo esa parte. Gana quien junte más.";
    else pie = "Gana quien juntó más ❤. Abre cada cuaderno para verlo entero y guarda los dibujos que quieras con ⬇.";
    set("gbPie", pie, `<span class="jg-nota">${esc(pie)}</span>`);
    reloj();
  }

  function reloj() {
    const el = host && host.querySelector("#gbReloj");
    if (!el || !est) return;
    const v = vistaVista;
    let s = "";
    if ((v === "paso" || v === "mirar") && est.plazo) {
      const q = Math.max(0, Math.ceil((est.plazo - ahora()) / 1000));
      s = (esDibujoGarabato(est.tipo) ? "🖍️ " : "✍️ ") + q + " s";
      el.classList.toggle("urge", q <= 10);
      if (q <= 5 && q > 0 && q !== ticVisto && v === "paso" && soy() && !(est.listosYa || []).includes(uid)) { ticVisto = q; suena("clic"); }
    } else if (v === "album" && todoVisto() && est.plazo) {
      const q = Math.max(0, Math.ceil((est.plazo - ahora()) / 1000));
      s = "❤ " + q + " s";
      el.classList.toggle("urge", q <= 5);
    }
    if (el.textContent !== s) el.textContent = s;
    const barra = host.querySelector("#gbTiempo");
    if (barra) {
      let f = -1;
      if ((v === "paso" || v === "mirar") && est.plazo > est.inicio) f = (est.plazo - ahora()) / (est.plazo - est.inicio);
      else if (v === "album" && todoVisto()) f = (est.plazo - ahora()) / GB_VOTO_MS;
      barra.classList.toggle("on", f >= 0);
      barra.firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, f))})`;
      barra.classList.toggle("urge", f >= 0 && f < .15);
    }
  }

  function alTic() {
    if (!est || muerto) return;
    const v = vista();
    if (v !== vistaVista || v === "album") pinta(); else reloj();
  }

  /* ---------- las jugadas del reloj ---------- */
  function programaEnvio() {
    tEnvio.forEach(clearTimeout); tEnvio = [];
    if (!soy() || !est || est.fase !== "jugando" || est.etapa !== "paso" || !est.plazo) return;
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

  function programa() {
    programaEnvio();
    clearTimeout(tAuto);
    if (!soy() || !est || est.fase !== "jugando") return;
    const slot = activos().indexOf(uid);
    if (slot < 0) return;
    let clave, jug, cuando;
    if (est.etapa === "arranque") { clave = "arranca"; jug = { t: "arranca" }; cuando = 0; }
    else if (est.etapa === "paso") { clave = "paso." + est.k; jug = { t: "cierra", e: "paso", k: est.k }; cuando = est.completa ? 0 : est.plazo + HOLGURA_PASO; }
    else if (est.etapa === "album") { clave = "album." + est.a; jug = { t: "cierra", e: "album", a: est.a }; cuando = est.completa ? 0 : est.plazo + HOLGURA; }
    else return;
    if (hecho === clave && Date.now() - hechoEn < 5000) return;
    const espera = Math.max(0, cuando - ahora()) + slot * RELEVO_MS;
    tAuto = setTimeout(async () => {
      if (muerto || !est || est.fase !== "jugando") return;
      const ahoraClave = est.etapa === "arranque" ? "arranca" : est.etapa === "paso" ? "paso." + est.k : "album." + est.a;
      if (ahoraClave !== clave) return;
      hecho = clave; hechoEn = Date.now();
      try { await jugar({ ...jug, uid, at: ahora() }); } catch (e) { hecho = ""; }
      if (!muerto) setTimeout(() => { if (!muerto) programa(); }, 5200);
    }, espera);
  }

  /* ---------- lo que hace la gente ---------- */
  function alEscribir(ev) {
    if (ev.target.id !== "gbTexto" || !est || est.etapa !== "paso") return;
    trabajo.texto = ev.target.value.slice(0, est.variante === "cuento" ? GB_LARGO_CUENTO : GB_LARGO);
    estadoEnvio();
  }
  function alTecla(ev) {
    if (ev.target.id === "gbTexto" && ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); manda(false); }
  }

  async function alClic(ev) {
    if (!est) return;
    const tab = ev.target.closest("[data-ver]");
    if (tab && est.fase === "fin") { verAlbum = Number(tab.getAttribute("data-ver")) || 0; peli.i = 0; suena("clic"); pinta(); return; }
    const lam = ev.target.closest("[data-lamina]");
    if (lam && est.fase === "fin") { guardaCuaderno(Number(lam.getAttribute("data-lamina")) || 0, lam); return; }
    if (est.fase !== "jugando") return;
    const re = ev.target.closest("[data-reac]");
    if (re && vistaVista === "album" && soy()) {
      const t = Date.now();
      if (reacMia.a !== est.a) reacMia = { a: est.a, n: 0, t: 0 };
      if (t - reacMia.t < REAC_CADA_MS || reacMia.n >= REAC_TOPE) return;
      reacMia.t = t; reacMia.n++;
      const e = re.getAttribute("data-reac");
      re.classList.remove("pum"); void re.offsetWidth; re.classList.add("pum");
      try { await jugar({ t: "reac", uid, a: est.a, e, at: ahora() }); } catch (er) { /* una reacción perdida no importa */ }
      return;
    }
    if (ev.target.closest("#gbListo") && vistaVista === "paso") { await manda(false); return; }
    if (ev.target.closest("[data-idea]") && vistaVista === "paso") {
      const ta = host.querySelector("#gbTexto");
      trabajo.texto = GB_FRASES[Math.floor(Math.random() * GB_FRASES.length)];
      if (ta) { ta.value = trabajo.texto; ta.focus(); }
      suena("clic"); estadoEnvio();
      return;
    }
    const b = ev.target.closest("[data-voto]");
    if (b && vistaVista === "album" && soy() && todoVisto() && !est.votos[uid] && !votando) {
      const d = b.getAttribute("data-voto");
      let w = est.a, i = -1;
      if (d !== "pasa") { const [x, y] = d.split(".").map(Number); w = x; i = y; }
      votando = true;
      suena(i < 0 ? "clic" : "capta", 4);
      try { await jugar({ t: "corazon", uid, a: est.a, w, i, at: ahora() }); }
      catch (e) { console.warn("[garabato] no se pudo votar", e); }
      finally { if (!muerto) { votando = false; pinta(); } }
    }
  }

  /* Guarda el cuaderno `i` del final como una sola imagen. */
  async function guardaCuaderno(i, boton) {
    const al = est.albumes.filter(a => a.entradas.length)[i];
    if (!al) return;
    boton.disabled = true;
    try {
      const entradas = al.entradas.map((e, k) => {
        const j = jugadorDe(e.uid) || {};
        return { quien: (j.nombre || "?") + " · " + (VERBO[e.t] || "").toLowerCase(), color: j.color, texto: e.vacio ? "" : e.x, imagen: e.vacio ? "" : e.d ? imagenDe(al, k) : "" };
      });
      if (al.frase) entradas.unshift({ quien: "Frase del juego", color: "#7a1d64", texto: al.frase });
      const url = await laminaCuaderno("El cuaderno de " + ((jugadorDe(al.uid) || {}).nombre || "?"), entradas);
      const a = document.createElement("a");
      a.href = url; a.download = "cuaderno-garabato.png";
      document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { console.warn("[garabato] no se pudo guardar el cuaderno", e); }
    finally { boton.disabled = false; }
  }

  function actualizar(partida, estado) {
    p = partida; est = estado;
    miraReacciones();
    if (antes && est.etapa === "paso" && antes.etapa === "paso" && est.k === antes.k) {
      const nuevos = (est.listosYa || []).filter(u => !(antes.listosYa || []).includes(u) && u !== uid).length;
      if (nuevos) suena("ficha");
    }
    if (antes && est.etapa === "album" && antes.etapa === "album" && est.a === antes.a && (est.listosYa || []).length > (antes.listosYa || []).length) suena("madera");
    if (est.etapa !== "paso" && trabajo.lienzo) { trabajo.lienzo.destruir(); trabajo = { clave: "", lienzo: null, texto: "", enviado: "", enviando: false, fallo: "" }; }
    pinta();
    antes = est;
    programa();
    if (est.ganador !== null && est.ganador !== undefined && !(p.fin && p.fin.at)) terminar(est.ganador, est.motivo);
  }

  return { montar, actualizar, destruir };
}
