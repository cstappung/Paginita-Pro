"use strict";
/* ============================================================
   Radar Inmobiliario — oportunidades de inversión en el Gran Santiago

   Página: radar.html. Notas para Claude: docs/claude/radar.md.

   La interfaz viene de la app original (Python + Leaflet, sin build):
   sus módulos están en radar/ casi sin cambios. Lo propio de Paginita:
   - radar/estatico.js responde los fetch("/api/…") de esa interfaz;
   - radar/nube.js guarda favoritos, notas y alertas en la cuenta;
   - radar/fb-radar.js lee los avisos de Firebase Storage;
   - radar/actualizar.js muestra y pide la actualización en segundo
     plano, que hace .github/workflows/radar-datos.yml (radar/motor/).
   ============================================================ */
import "./radar/leaflet-global.js";
import "./radar/estatico.js";
import { watchAuth, logout } from "./firebase.js";
import { iniciarSesion, esCancelado, resultadoLogin } from "./inicio-sesion.js";
import * as fb from "./radar/fb-radar.js";
import * as nube from "./radar/nube.js";
import { state, DEFAULT_FILTERS } from "./radar/state.js";
import { ponerNombre } from "./radar/mio.js";
import { iniciar } from "./radar/main.js";
import { alCambiar, ponerUid, ponerVersionVista, ponerAdmin, anotarEnvio } from "./radar/actualizar.js";
import { escucharEnvios } from "./radar/envios.js";
import { abrirNotas } from "./radar/notas.js";
import { store, toast } from "./radar/util.js";
import { createReportWidget } from "./report-widget.js";
import * as rep from "./fb-reports.js";

const $ = (id) => document.getElementById(id);
const VER = (document.currentScript && document.currentScript.src.split("?v=")[1]) || "";

let user = null, soyAdmin = null, estado = null, pedido = null, offEstado = null, offPedido = null, versionCargada = null, arrancada = false;

function verPuerta(que) {
  for (const id of ["rd-puerta-login", "rd-puerta-espera", "rd-puerta-error"]) $(id).hidden = id !== que;
  $("rd-puerta").hidden = !que;
  $("rd-puerta-cargando").hidden = true;
}

async function cargarVersion(v) {
  nube.ponerVersion(v);
  ponerVersionVista(v);
  if (window.RADAR_OLVIDAR) window.RADAR_OLVIDAR();
  versionCargada = v;
  fb.limpiarCache(v);
}

/* Datos nuevos publicados mientras la página estaba abierta: se cargan
   solo si la persona lo pide (el aviso lo pone actualizar.js). */
async function recargarDatos() {
  if (estado?.version && estado.version !== versionCargada) await cargarVersion(estado.version);
  return iniciar();
}

async function arrancar() {
  if (arrancada) return;
  if (!estado?.version) { verPuerta("rd-puerta-espera"); prepararSemilla(); return; }
  arrancada = true;
  verPuerta(null);
  await cargarVersion(estado.version);
  const mio = await fb.leerMio(user.uid).catch(() => ({ favs: {}, alertas: {}, leidos: {}, leidoHasta: "", recientes: {}, filtros: "" }));
  nube.ponerCuenta(user.uid, mio);
  ponerUid(user.uid);
  state.favs = new Set(nube.favIds());
  store("ri.favs", [...state.favs]);
  store("ri.favsSynced", true);
  // los filtros siguen a la cuenta: en otro computador o en el celular parte donde quedó
  const f = nube.filtrosGuardados();
  if (f) state.filters = { ...DEFAULT_FILTERS(), ...f, zone: null, q: "" };
  window.RADAR_FILTROS = nube.guardarFiltrosCuenta;
  ponerNombre(user.displayName);
  await iniciar();
}

function escuchar() {
  offEstado = fb.escucharEstado((e, err) => {
    if (err) { verPuerta("rd-puerta-error"); $("rd-error-txt").textContent = err.message || String(err); return; }
    estado = e;
    alCambiar(estado, pedido);
    if (!arrancada) arrancar();
  });
  offPedido = fb.escucharPedido((p) => { pedido = p; alCambiar(estado, pedido); });
}

function pintarCuenta() {
  const c = $("rd-cuenta");
  if (!user) { c.hidden = true; return; }
  c.hidden = false;
  const foto = $("rd-cuenta-foto");
  foto.src = user.photoURL || "";
  foto.hidden = !user.photoURL;
  $("rd-cuenta-nombre").textContent = user.displayName || "Tu cuenta";
}

$("rd-login").onclick = async () => {
  $("rd-login").disabled = true;
  try { await iniciarSesion(); } catch (e) { if (!esCancelado(e)) alert("No se pudo iniciar sesión: " + (e.message || e)); }
  $("rd-login").disabled = false;
};
$("rd-salir").onclick = () => logout().then(() => location.reload());
$("rd-pedir-primera").onclick = async () => {
  try { await fb.pedirActualizacion(user.uid); $("rd-pedir-primera").textContent = "Pedida ✓"; $("rd-pedir-primera").disabled = true; }
  catch (e) { $("rd-pedir-primera").textContent = "No se pudo pedir"; }
};
$("btn-notas").onclick = () => abrirNotas();

/* Admins: subir el zip original desde la puerta «Todavía no hay datos» (fb-radar.subirSemilla) */
let semillaLista = false;
async function prepararSemilla() {
  if (semillaLista) return;
  semillaLista = true;
  if (!user || !(await fb.esAdmin(user.uid))) return;
  $("rd-semilla").hidden = false;
  const txt = $("rd-semilla-txt"), barra = $("rd-semilla-barra"), elegir = $("rd-semilla-elegir");
  $("rd-semilla-archivo").onchange = (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!/\.zip$/i.test(f.name)) { txt.textContent = "Tiene que ser un archivo .zip."; return; }
    elegir.classList.add("rd-off");
    barra.hidden = false;
    txt.textContent = `Subiendo ${f.name} (${(f.size / 1048576).toFixed(1).replace(".", ",")} MB)…`;
    const t = fb.subirSemilla(user.uid, f, (a) => { barra.firstElementChild.style.width = `${Math.round(a * 100)}%`; });
    t.then(async () => {
      try { await fb.pedirActualizacion(user.uid); } catch { /* pedida hace menos de 10 min: igual sirve */ }
      txt.textContent = "Listo: el zip quedó guardado y la primera actualización está pedida. Parte en menos de media hora y tarda alrededor de una hora; esta página se abrirá sola cuando termine.";
      $("rd-pedir-primera").textContent = "Pedida ✓";
      $("rd-pedir-primera").disabled = true;
    }, (err) => {
      elegir.classList.remove("rd-off");
      barra.hidden = true;
      txt.textContent = "No se pudo subir: " + (err.code || err.message || err);
    });
  };
}

resultadoLogin().catch(() => {});
watchAuth((u) => {
  if (user && !u) { location.reload(); return; }
  user = u;
  pintarCuenta();
  if (!u) { verPuerta("rd-puerta-login"); return; }
  fb.esAdmin(u.uid).then((v) => { soyAdmin = v; ponerAdmin(v); });
  if (!offEstado) escuchar();
});

window.RADAR_RECARGAR = recargarDatos;

/* El marcador «Enviar al Radar» (radar/marcador.js) abre esta página en la
   ventana «radarEnvio» y le pasa lo que hay en la página de Portal
   Inmobiliario que la persona está mirando (radar/envios.js). */
escucharEnvios({
  listo: () => (!user ? { espera: "Inicia sesión en la pestaña del Radar que se abrió; el envío sigue solo después." }
    : soyAdmin === null ? undefined
      : soyAdmin ? true : "Solo las cuentas administradoras pueden enviar avisos al Radar."),
  uid: () => user.uid,
  subir: fb.subirEnvio,
  alRecibir: (texto) => { anotarEnvio(texto); toast(texto, 8000); }
});

/* Botón de reportes (⚑), como en el resto del sitio. */
try {
  createReportWidget({
    app: "radar", ver: VER, urlInformes: "informes.html",
    getUser: () => (user ? { uid: user.uid, name: user.displayName || "" } : null),
    enviar: (r, u) => rep.sendFeedback(r, { uid: u.uid, userName: u.name })
  });
} catch (e) { /* sin widget no pasa nada */ }
