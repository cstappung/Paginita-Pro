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

const $ = (s) => document.querySelector(s);
let estado = null, pedido = null, uid = null, recargar = () => {}, versionVista = null;

const EN_CURSO = new Set(["preparando", "actualizando", "publicando"]);
const FUENTES = { portalinmobiliario: "Portal Inmobiliario", toctoc: "TocToc", yapo: "Yapo", chilepropiedades: "ChilePropiedades" };
const hora = (ms) => new Date(ms).toLocaleString("es-CL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
const dia = (iso) => new Date(iso).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });

export function ponerUid(u) { uid = u; }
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
const pendiente = () => pedido && pedido.at && !enCurso() && (!estado?.inicio || pedido.at > estado.inicio);

function pintar() {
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
  else if (enCurso()) estadoHtml = `<p><span class="pill good">En curso</span> Partió a las ${esc(hora(estado.inicio))}: ${esc(estado.mensaje || "actualizando")}. Suele tardar alrededor de una hora; puedes cerrar esta ventana y seguir usando el mapa.</p>`;
  else if (estado.fase === "error") estadoHtml = `<p><span class="pill warn">La última falló</span> ${esc(estado.mensaje || "")}. Se siguen mostrando los datos anteriores.</p>`;
  else estadoHtml = `<p>La última terminó el ${esc(hora(estado.fin || estado.inicio))}.</p>`;

  const portales = Object.entries(estado?.portales || {}).map(([k, p]) =>
    `<tr><td>${esc(FUENTES[k] || k)}</td><td class="num">${fmt0(p?.avisos || 0)}</td><td>${p?.ok === false ? `<span class="pill warn">No respondió</span>` : "Bien"}</td></tr>`).join("");
  const ultimas = (estado?.ultimas || []).slice(-8).reverse().map((c) =>
    `<tr><td>${esc(hora(c.inicio))}</td><td>${c.motivo === "pedido" ? "Pedida" : c.motivo === "manual" ? "A mano" : "Diaria"}</td>
      <td>${c.ok ? "Bien" : `<span class="pill warn">Falló</span>`}</td><td class="num">${c.nuevos != null ? fmt0(c.nuevos) : "—"}</td></tr>`).join("");

  body.innerHTML = `
    <div class="rd-datos">
      <p class="rd-resumen"><b>${estado?.generado ? `Datos del ${esc(dia(estado.generado))}` : "Sin datos todavía"}</b>
        ${estado?.avisos ? ` · ${fmt0(estado.avisos)} avisos de Portal Inmobiliario, TocToc, Yapo y ChilePropiedades` : ""}</p>
      ${estadoHtml}
      ${pendiente() ? `<p><span class="pill">Pedida</span> ${esc(hora(pedido.at))}. ${espera ? `Partirá después de las ${esc(hora(prox))} (hay una pausa de 6 horas entre actualizaciones, para no sobrecargar a los portales).` : "Partirá en los próximos 30 minutos."}</p>` : ""}
      <button class="btn btn-primary" id="rd-pedir" ${puede ? "" : "disabled"}>Pedir actualización</button>
      <p class="note">Los datos se actualizan solos todos los días a las 6 de la mañana. Cualquiera con cuenta puede pedir una
        actualización extra: la hace un proceso automático en segundo plano y, al terminar, todos ven los datos nuevos.
        ${espera && !enCurso() ? `La próxima podrá partir a las ${esc(hora(prox))}.` : ""}</p>
      ${portales ? `<div class="sec-title">Última actualización por portal</div><table class="tbl"><tbody>${portales}</tbody></table>` : ""}
      ${ultimas ? `<div class="sec-title">Historial</div><table class="tbl"><thead><tr><th>Inicio</th><th>Tipo</th><th>Resultado</th><th class="num">Nuevos</th></tr></thead><tbody>${ultimas}</tbody></table>` : ""}
      <p class="note">Los precios son estimaciones hechas con precios de oferta, no tasaciones. Los avisos pertenecen a sus portales:
        esta herramienta es para uso personal y no publica quién vende ni sus datos de contacto.</p>
    </div>`;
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
