/* ============================================================
   Radar — «Actualizar datos»: reemplaza a datos.js de la app original.

   Aquí nadie descarga avisos desde su navegador (los portales no lo
   permiten y sería abusar de ellos). La actualización la hace el proceso
   automático .github/workflows/radar-datos.yml: una vez al día y cuando
   alguien la pide con el botón. Esta ventana muestra en qué va, cuándo
   fue la última, y deja pedir otra (como mucho una cada 6 h).
   ============================================================ */
import * as fb from "./fb-radar.js";
import { proximaPosible } from "./eventos.js";
import { esc, fmt0, toast } from "./util.js";
import { enlaceMarcador } from "./marcador.js";

const $ = (s) => document.querySelector(s);
let estado = null, pedido = null, uid = null, recargar = () => {}, versionVista = null, admin = false;
const enviados = [];   // lo mandado con el marcador en esta visita

const EN_CURSO = new Set(["preparando", "actualizando", "publicando"]);
const FUENTES = { portalinmobiliario: "Portal Inmobiliario", toctoc: "TocToc", yapo: "Yapo", chilepropiedades: "ChilePropiedades" };
const hora = (ms) => new Date(ms).toLocaleString("es-CL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
const dia = (iso) => new Date(iso).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });

export function ponerUid(u) { uid = u; }
export function ponerAdmin(v) { admin = !!v; pintar(); }
/** radar-main.js: llegó una página del marcador (envios.js) */
export function anotarEnvio(texto) { enviados.unshift({ at: Date.now(), texto }); enviados.length = Math.min(enviados.length, 8); pintar(); }
export function ponerVersionVista(v) { versionVista = v; }

export function initDatos(load) {
  recargar = load;
  const modal = $("#modal-datos");
  $("#btn-datos").onclick = abrir;
  $("#scrape-pill").onclick = abrir;
  $("#health-badge").onclick = abrir;
  modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest("[data-close]")) modal.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.hidden = true; });
  pintar();
}

function abrir() {
  $("#modal-datos").hidden = false;
  pintar();
}

/** Lo llama radar-main.js con cada cambio de radar/estado o radar/pedido. */
export function alCambiar(nuevoEstado, nuevoPedido) {
  const antes = estado;
  estado = nuevoEstado;
  pedido = nuevoPedido;
  pintar();
  if (antes && estado?.version && versionVista && estado.version !== versionVista && estado.fase === "listo") {
    toast("Llegaron datos nuevos de los portales.", 15000, { label: "Cargar", fn: () => (window.RADAR_RECARGAR ? window.RADAR_RECARGAR() : recargar(true)) });
  }
}

const enCurso = () => estado && EN_CURSO.has(estado.fase) && Date.now() - (estado.inicio || 0) < 7 * 3600e3;
const lectura = () => estado?.lectura || estado?.inicio;   // las de «envío» no leen portales
const pendiente = () => pedido && pedido.at && !enCurso() && (!lectura() || pedido.at > lectura());

/* ---------- el avance, paso a paso (puerta «Todavía no hay datos» y ventana de datos) ---------- */
const PASOS = [
  ["turno", "Esperando turno", "El proceso automático revisa cada media hora si hay una actualización pedida."],
  ["motor", "Instalando el motor", "Prepara el programa que lee los portales (un par de minutos)."],
  ["preparando", "Preparando", "Baja tu zip o los datos guardados."],
  ["actualizando", "Leyendo los portales", "Portal Inmobiliario, TocToc, Yapo y ChilePropiedades, comuna por comuna, con pausas para no sobrecargarlos."],
  ["publicando", "Calculando y publicando", "Precios de mercado, rentabilidad y el mapa."],
];
/** «00:16» si es hoy, si no «20 dic, 00:16» */
const horaC = (ms) => new Date(ms).toDateString() === new Date().toDateString()
  ? new Date(ms).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false }) : hora(ms);
const min = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`; };
/** Próxima revisión del proceso automático (cron 7 y 37 de cada hora; GitHub suele atrasarse unos minutos) */
function proximaRevision(ahora) {
  const d = new Date(ahora);
  const m = d.getUTCMinutes();
  const sig = m < 7 ? 7 : m < 37 ? 37 : 67;
  d.setUTCMinutes(sig, 0, 0);
  return d.getTime();
}
/** En qué paso va: índice en PASOS, o -1 si no hay nada pedido ni en curso */
function pasoActual(ahora = Date.now()) {
  if (enCurso()) return Math.max(2, PASOS.findIndex(([k]) => k === estado.fase));
  if (pendiente()) return estado?.turno && estado.turno >= pedido.at - 60000 && ahora - estado.turno < 30 * 60000 ? 1 : 0;
  return -1;
}
export function progresoHTML() {
  const ahora = Date.now();
  const i = pasoActual(ahora);
  if (i < 0) {
    if (estado?.fase === "error") return `<div class="rd-prog"><p><span class="pill warn">La última actualización falló</span> ${esc(estado.mensaje || "")}</p></div>`;
    return "";
  }
  const curso = enCurso();
  const av = curso ? Math.max(0.01, estado.avance || 0) : 0;
  const pasado = curso ? ahora - (estado.inicio || ahora) : 0;
  const resta = curso && av > 0.08 && av < 0.99 ? pasado * (1 - av) / av : null;
  let detalle;
  if (i === 0) {
    const prox = proximaPosible(estado, ahora);
    detalle = prox > ahora
      ? `Pedida a las ${esc(horaC(pedido.at))}. Hay una pausa de 6 horas entre actualizaciones: podrá partir después de las ${esc(horaC(prox))}.`
      : `Pedida a las ${esc(horaC(pedido.at))}. La próxima revisión es cerca de las ${esc(horaC(proximaRevision(ahora)))} (a veces se atrasa unos minutos).`;
  } else if (i === 1) detalle = `Partió hace ${min(ahora - estado.turno)}.`;
  else detalle = `${esc(estado.mensaje || "")}${estado.tareas?.[1] ? ` · ${fmt0(estado.tareas[0])} de ${fmt0(estado.tareas[1])} búsquedas` : ""}.
    Partió hace ${min(pasado)}${resta != null ? ` · quedan unos ${min(resta)}` : ""}.`;
  return `<div class="rd-prog">
    <ol class="rd-pasos">${PASOS.map(([k, t, d], j) => `<li class="${j < i ? "hecho" : j === i ? "ahora" : ""}"><i>${j < i ? "✓" : j + 1}</i>
      <div><b>${t}</b>${j === i ? `<small>${d}</small>` : ""}</div></li>`).join("")}</ol>
    ${curso ? `<div class="rd-prog-barra"><i style="width:${Math.round(av * 100)}%"></i></div><div class="rd-prog-pct">${Math.round(av * 100)}%</div>` : ""}
    <p class="note">${detalle} Puedes cerrar esta página: la actualización sigue sola y, al terminar, el Radar se abre con los datos.</p>
  </div>`;
}
function pintarPuerta() {
  const el = $("#rd-progreso");
  if (!el) return;
  el.innerHTML = progresoHTML();
  const b = $("#rd-pedir-primera");
  if (b) b.hidden = pasoActual() >= 0;
}
setInterval(() => { pintarPuerta(); if (!$("#modal-datos")?.hidden) pintar(); }, 30000);   // «hace X min»

function pintar() {
  pintarPuerta();
  // la píldora de arriba
  const pill = $("#scrape-pill");
  if (pill) {
    pill.hidden = !enCurso() && !pendiente();
    $("#scrape-pill-text").textContent = enCurso() ? (estado.mensaje || "Actualizando…") : "Actualización pedida";
    $("#scrape-pill-bar").style.width = enCurso() ? `${Math.round((estado.avance || 0) * 100)}%` : "0%";
  }
  const hb = $("#health-badge");
  const caidos = Object.entries(estado?.portales || {}).filter(([, p]) => p && p.ok === false).map(([k]) => FUENTES[k] || k);
  if (hb) {
    hb.hidden = !caidos.length;
    hb.textContent = `⚠ ${caidos.length === 1 ? caidos[0] + " no respondió" : caidos.length + " portales no respondieron"}`;
  }
  const foto = $("#radar-foto");
  if (foto) foto.textContent = estado?.generado ? `Datos del ${dia(estado.generado)}` : "Sin datos";

  const body = $("#datos-body");
  if (!body || $("#modal-datos").hidden) return;
  const ahora = Date.now();
  const prox = proximaPosible(estado, ahora);
  const puede = !!uid && !enCurso() && !pendiente();
  const espera = prox > ahora;

  let estadoHtml;
  if (!estado) estadoHtml = `<p>Todavía no se ha publicado ninguna actualización.</p>`;
  else if (enCurso()) estadoHtml = progresoHTML();
  else if (estado.fase === "error") estadoHtml = `<p><span class="pill warn">La última falló</span> ${esc(estado.mensaje || "")}. Se siguen mostrando los datos anteriores.</p>`;
  else estadoHtml = `<p>La última terminó el ${esc(hora(estado.fin || estado.inicio))}.</p>`;

  const portales = Object.entries(estado?.portales || {}).map(([k, p]) =>
    `<tr><td>${esc(FUENTES[k] || k)}</td><td class="num">${fmt0(p?.avisos || 0)}</td><td>${p?.ok === false ? `<span class="pill warn">No respondió</span>` : p?.casa ? "Bien (vía ayudante)" : p?.navegador ? `Vía tu navegador (${esc(dia(p.navegador))})` : "Bien"}</td></tr>`).join("");
  const ultimas = (estado?.ultimas || []).slice(-8).reverse().map((c) =>
    `<tr><td>${esc(hora(c.inicio))}</td><td>${c.motivo === "pedido" ? "Pedida" : c.motivo === "manual" ? "A mano" : c.motivo === "envio" ? "Del navegador" : "Diaria"}</td>
      <td>${c.ok ? "Bien" : `<span class="pill warn">Falló</span>`}</td><td class="num">${c.nuevos != null ? fmt0(c.nuevos) : "—"}</td></tr>`).join("");

  body.innerHTML = `
    <div class="rd-datos">
      <p class="rd-resumen"><b>${estado?.generado ? `Datos del ${esc(dia(estado.generado))}` : "Sin datos todavía"}</b>
        ${estado?.avisos ? ` · ${fmt0(estado.avisos)} avisos de Portal Inmobiliario, TocToc, Yapo y ChilePropiedades` : ""}</p>
      ${estadoHtml}
      ${pendiente() ? progresoHTML() : ""}
      <button class="btn btn-primary" id="rd-pedir" ${puede ? "" : "disabled"}>Pedir actualización</button>
      <p class="note">Los datos se actualizan solos todos los días a las 6 de la mañana. Cualquiera con cuenta puede pedir una
        actualización extra: la hace un proceso automático en segundo plano y, al terminar, todos ven los datos nuevos.
        ${espera && !enCurso() ? `La próxima podrá partir a las ${esc(hora(prox))}.` : ""}</p>
      ${portales ? `<div class="sec-title">Última actualización por portal</div><table class="tbl"><tbody>${portales}</tbody></table>` : ""}
      ${ultimas ? `<div class="sec-title">Historial</div><table class="tbl"><thead><tr><th>Inicio</th><th>Tipo</th><th>Resultado</th><th class="num">Nuevos</th></tr></thead><tbody>${ultimas}</tbody></table>` : ""}
      ${admin ? seccionMarcador() : ""}
      <p class="note">Los precios son estimaciones hechas con precios de oferta, no tasaciones. Los avisos pertenecen a sus portales:
        esta herramienta es para uso personal y no publica quién vende ni sus datos de contacto.</p>
    </div>`;
  const mk = body.querySelector("#rd-marcador");
  if (mk) mk.onclick = (e) => { e.preventDefault(); toast("Arrástralo a tu barra de marcadores y úsalo en una página de Portal Inmobiliario.", 6000); };
  const b = body.querySelector("#rd-pedir");
  if (b) b.onclick = async () => {
    b.disabled = true;
    try {
      await fb.pedirActualizacion(uid);
      toast("Listo: la actualización quedó pedida. Te aviso cuando lleguen los datos nuevos.", 6000);
    } catch (e) {
      toast(/permission/i.test(e.message) ? "Alguien la pidió hace muy poco: espera unos minutos." : "No se pudo pedir: " + e.message, 6000);
      b.disabled = false;
    }
  };
}

/* ---------- admins: el marcador «Enviar al Radar» (marcador.js, envios.js) ---------- */
function seccionMarcador() {
  const radar = location.origin + location.pathname;
  const pi = estado?.portales?.portalinmobiliario;
  return `<div class="sec-title">Portal Inmobiliario desde tu navegador</div>
    <div class="rd-marcador">
      <p>Portal Inmobiliario no deja que el proceso automático lo lea. Con este botón le pasas al Radar lo que tú estás mirando en el portal.</p>
      <a class="btn btn-primary" id="rd-marcador" href="${esc(enlaceMarcador(radar))}" draggable="true" title="Arrástralo a tu barra de marcadores">⇪ Enviar al Radar</a>
      <ol>
        <li><b>Arrastra el botón azul a tu barra de marcadores.</b> Si no la ves, muéstrala con Ctrl+Shift+B (Cmd+Shift+B en Mac).</li>
        <li>Abre en Portal Inmobiliario una búsqueda, por ejemplo departamentos en venta en Providencia, y pulsa el marcador. Cada página manda unos 48 avisos: pasa a la siguiente y vuelve a pulsarlo.</li>
        <li>Para la ubicación exacta de uno que te interese, abre su ficha y pulsa el marcador ahí.</li>
      </ol>
      <p class="note">El botón solo toma lo que ya está en tu pantalla: no navega solo ni se salta las verificaciones del portal. Funciona en el navegador del computador, no en el celular.
        Lo enviado aparece en el mapa en la próxima revisión automática, normalmente dentro de unas horas.
        ${pi?.navegador ? `Último envío juntado: ${esc(hora(pi.navegador))}.` : ""}</p>
      ${enviados.length ? `<ul class="rd-enviados">${enviados.map((x) => `<li>${esc(horaC(x.at))} · ${esc(x.texto)}</li>`).join("")}</ul>` : ""}
    </div>`;
}
