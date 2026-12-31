/* ============================================================
   El panel de administración (`#admin`), solo para quien está en
   `admins/<uid>` (eso se escribe a mano en la consola de Firebase).

   Las pestañas:
   - **Récords**: cada récord del club que sube al podio (1.º a 3.º) de su
     tabla deja una revisión (`revisiones/<cat>/<uid>`). Aquí se abre, se
     baja su prueba, se pasa por el verificador y —en Tetris, Snake, sortEm
     y el buscaminas, los juegos que repeticion.js sabe rehacer— se ve la
     repetición de la partida. Se conserva o se elimina.
   - **Auditoría**: lo que hacía `scripts/auditar-club.cjs` sobre una
     exportación, hecho aquí contra la base viva. Primero las señales que
     no piden bajar nada (la tabla ya está en memoria: es la misma lectura
     que usan las monedas y los logros); después, a pedido, las pruebas que
     nadie auditó todavía. Cada veredicto se guarda en `auditados`, así que
     ningún administrador vuelve a bajar la misma prueba.
   - **Videos**: las repeticiones de los récords en vertical, para bajarlas
     como .mp4 y subirlas a las redes (shorts.js).
   - **Monedas**: sumar o restar a una cuenta (`ajustesMonedas`). Antes de
     escribir se comprueba que restar no deje la cuenta «parada» (una
     compra suya quedaría sin fondos y se anularía).
   - **Suspensiones**: dejar a alguien fuera de Juegos el tiempo que se
     elija, con la pantalla de «WASTED» (castigo.js). También el veto de
     siempre, para las tablas.
   - **Serie 01**: quién ve la colección de los profes de PRODROP
     (`prodropSerie1`). Es solo de vista: quitar a alguien no le toca
     ninguna carta, solo deja de verlas hasta que se le vuelva a poner.
   - **Juegos privados**: quién ve y juega BT3 y Mario Kart Wii (la lista
     de amigos del disco privado). No está en Firebase: la guarda el Worker
     del disco (`/amigos`, juegos/bt3/fuente/disco/worker.js), que comprueba
     por su cuenta que quien la cambia es administrador.
   - **Beta testers**: quién juega lo que todavía está a prueba
     (`betaTesters`; las entradas del salón con `beta: true`, hoy Pro
     Kingdoms). Se pone y se quita igual que la Serie 01.
   - **Economía**: el cierre de la economía (cierre.js). Calcula el
     estado hasta ayer, comprueba que con él salen las mismas cuentas y
     pasa lo viejo de `casino`, `cartas` y `mercado` al archivo, para que
     cada pestaña del sitio baje menos. Y «Recalcular»: junta el archivo
     con lo vivo, rehace todo desde cero y dice qué cuenta no cuadra.

   El panel es la cara, no la llave: las reglas de Firebase vuelven a
   comprobar que quien escribe está en `admins`.
   ============================================================ */
import {
  auditaSenales, auditadosMalos, pruebasPendientes, AUDITORIA_V, juntaHallazgos, listaRevisiones,
  duracionMs, formatoDuracion, duracionTexto, listaSuspensiones, ajusteValido, sumaAjustes, listaAjustes, AJUSTE_MAX
} from "./admin-datos.js";
import { verificaClub, juegoDeCategoria, sospechaFila, VERIFICADORES } from "./solo/verifica.js";
import { crearRepro } from "./repeticion.js";
import { crearShorts } from "./shorts.js";
import { repDe } from "./rieles-datos.js";
import { nombreCategoria } from "./perfil-tarjeta.js";
import { monedasDe, formatoMonedas, copiasDe, economia } from "./monedas.js";
import { hacerCierre, verificaCierre, conArchivo, enVivo, MARGEN_CIERRE, AUTO_CIERRE_DIAS, PRIMER_CIERRE } from "./cierre.js";
import { MOTOR, SERIE1 } from "./prodrop-cartas.js";
import { MONEDA } from "./monedas-vista.js";   // la moneda dibujada: el emoji 🪙 sale como un cuadrito en algunos equipos

// Escapa texto para meterlo en HTML sin que nadie cuele etiquetas
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Milisegundos a «12,34 s»
const seg = ms => Number.isFinite(ms) ? (ms / 1000).toLocaleString("es-CL", { maximumFractionDigits: 2 }) + " s" : "—";
// Una fecha corta, en la hora de quien mira
const fecha = at => at ? new Date(at).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" }) : "—";
// Bytes a «12 kB» / «1,2 MB»
const peso = b => b < 1e6 ? Math.round(b / 1000) + " kB" : (b / 1e6).toLocaleString("es-CL", { maximumFractionDigits: 1 }) + " MB";
const PRESETS = [["1h", "1 hora"], ["1d", "1 día"], ["3d", "3 días"], ["1s", "1 semana"], ["30d", "30 días"]];

/* `ctx` = {uid, fb, datos (datosPerfil), nombre(uid), ahora(), ver (el sello
   de esta pestaña si es la página publicada, o "")}. */
export function crearAdmin(ctx) {
  const { uid: yo, fb } = ctx;
  let host = null, muerto = false;
  let pestaña = "records";
  let datos = null, adm = { revisiones: {}, suspensiones: {}, vetados: {} }, errAdm = {};
  let auditados = null, cargandoAud = false, verificando = null, autoVerificado = false;   // verificando: {hechas, total, bytes}
  let verSinPrueba = false;
  let cuenta = "";                       // la cuenta elegida en Monedas / Suspensiones
  let detalle = null;                    // {categoria, uid, partida, nombre, puntos, tiempo, lugar, origen}
  let videos = null;                     // la pestaña «Videos» (shorts.js), viva mientras está abierta
  let player = null;                     // el reproductor abierto (se destruye al cerrar)
  const pruebas = new Map();             // "cat|uid|partida" → {prueba, at, bytes, motivo} ya bajadas en esta visita
  let offDatos = null, offAdm = null, offSerie1 = null, aviso = "";
  let serie1 = {};                       // prodropSerie1: {uid: {at, por}}
  let betas = {}, errBetas = null, offBetas = null;   // betaTesters: {uid: {at, por}}
  /* La pestaña «Juegos privados»: lo que contestó el Worker del disco
     ({amigos, fijos, correos}; null = todavía no se pidió), si se está
     pidiendo y el error de la última vez ({estado}). Se pide al abrir la
     pestaña, no al montar: cada pedido es una llamada al Worker. */
  let privados = null, pidiendoPriv = false, errPriv = null;
  /* La pestaña Economía: el cierre preparado ({c, dif, ms}), el avance de
     la escritura ({hechas, total}) y el recálculo desde el archivo
     ({cargando} o {full, difs, ms}). */
  let prep = null, escribiendo = null, recalculo = null;
  let verMin = null, offVer = null;     // juegosVersion/min: la versión que se exige

  /* ---------- la cáscara ---------- */
  function montar(h) {
    host = h;
    /* Con «Videos» abierta, una partida nueva solo le cambia la lista: un
       repintado cerraría el menú que se esté usando. */
    offDatos = ctx.datos(d => { datos = d; if (videos && host.contains(videos.el)) videos.datos(d); else pinta(); });
    offAdm = fb.watchAdmin((d, err) => { adm = d; errAdm = err; pinta(); });
    offSerie1 = fb.watchSerie1(l => { serie1 = l; pinta(); });
    offBetas = fb.watchBetaTesters((l, err) => { betas = l; errBetas = err; pinta(); });
    offVer = fb.watchVersionMinima(v => { verMin = v; pinta(); });
    host.addEventListener("click", alClic);
    host.addEventListener("submit", alEnviar);
    host.addEventListener("input", alEscribir);
    pinta();
  }
  function destruir() {
    muerto = true;
    if (offDatos) offDatos();
    if (offAdm) offAdm();
    if (offSerie1) offSerie1();
    if (offBetas) offBetas();
    if (offVer) offVer();
    cierraPlayer();
    if (videos) { videos.destruir(); videos = null; }
    if (host) { host.removeEventListener("click", alClic); host.removeEventListener("submit", alEnviar); host.removeEventListener("input", alEscribir); host.innerHTML = ""; }
  }

  const permiso = e => /permission/i.test(String(e && (e.code || e.message)));
  function pinta() {
    if (muerto || !host) return;
    /* El repintado no toca el reproductor: vive en su propio nodo y se
       mueve tal cual al HTML nuevo. */
    const pl = host.querySelector(".jg-adm-player");
    if (videos && pestaña !== "videos") { videos.destruir(); videos = null; }
    const foco = document.activeElement && host.contains(document.activeElement) ? document.activeElement.id : "";
    /* Lo escrito en los formularios sobrevive al repintado: las tablas
       cambian cada vez que alguien juega, y cada cambio repinta. */
    const escrito = {};
    for (const i of host.querySelectorAll("input[id], select[id]")) escrito[i.id] = i.value;
    const nRev = listaRevisiones(adm.revisiones, datos && datos.solo).length;
    const nSus = listaSuspensiones(adm.suspensiones, ctx.ahora()).length;
    const sinReglas = Object.values(errAdm || {}).some(permiso);
    host.innerHTML = `<section class="jg-adm">
      <header class="jg-adm-cab"><h1>🛡️ Administración</h1>
        <p>Lo que se hace aquí lo vuelven a comprobar las reglas de Firebase. Las pruebas de las partidas solo se bajan cuando hacen falta.</p></header>
      ${sinReglas ? `<p class="jg-adm-aviso">Faltan publicar las reglas nuevas en la consola de Firebase (revisiones, suspensiones, auditados, ajustesMonedas). Hasta entonces el panel no puede leer ni escribir.</p>` : ""}
      ${aviso ? `<p class="jg-adm-aviso" role="status">${esc(aviso)}</p>` : ""}
      <nav class="jg-adm-tabs" role="tablist">
        ${[["records", `Récords${nRev ? ` <b>${nRev}</b>` : ""}`], ["auditoria", "Auditoría"], ["videos", "Videos"], ["monedas", "Monedas"], ["suspensiones", `Suspensiones${nSus ? ` <b>${nSus}</b>` : ""}`], ["serie1", "Serie 01"], ["beta", `Beta testers${Object.keys(betas).length ? ` <b>${Object.keys(betas).length}</b>` : ""}`], ["privados", "Juegos privados"], ["economia", "Economía"]]
          .map(([k, t]) => `<button type="button" role="tab" class="btn2${pestaña === k ? " on" : ""}" data-tab="${k}" aria-selected="${pestaña === k}">${t}</button>`).join("")}
      </nav>
      ${detalle ? detalleHtml() : ""}
      <div class="jg-adm-cuerpo">${pestaña === "records" ? recordsHtml() : pestaña === "auditoria" ? auditoriaHtml() : pestaña === "videos" ? `<div class="jg-sh-sitio"></div>` : pestaña === "monedas" ? monedasHtml() : pestaña === "serie1" ? serie1Html() : pestaña === "beta" ? betaHtml() : pestaña === "privados" ? privadosHtml() : pestaña === "economia" ? economiaHtml() : suspensionesHtml()}</div>
    </section>`;
    if (pl) { const sitio = host.querySelector(".jg-adm-player-sitio"); if (sitio) sitio.replaceWith(pl); else cierraPlayer(); }
    if (pestaña === "videos") {
      if (!videos) { videos = crearShorts({ fb, nombre: u => ctx.nombre(u), vetados: () => adm.vetados }); if (datos) videos.datos(datos); }
      host.querySelector(".jg-sh-sitio").replaceWith(videos.el);
    }
    for (const [id, v] of Object.entries(escrito)) { const i = host.querySelector("#" + id); if (i && id !== "admBusca") i.value = v; }
    if (foco) { const f = host.querySelector("#" + foco); if (f) { f.focus(); if (f.setSelectionRange && typeof f.value === "string") f.setSelectionRange(f.value.length, f.value.length); } }
  }

  const nombre = u => ctx.nombre(u) || u.slice(0, 8) + "…";

  /* ---------- récords por revisar ---------- */
  function recordsHtml() {
    if (!datos) return `<p class="jg-nada">Cargando las tablas…</p>`;
    const l = listaRevisiones(adm.revisiones, datos.solo);
    if (!l.length) return `<p class="jg-nada">No hay récords esperando. Cada vez que alguien sube al podio de una tabla del club aparece aquí.</p>`;
    return `<ul class="jg-adm-lista">${l.map(r => `<li class="${r.vigente ? "" : "viejo"}">
      <div><b>${esc(nombreCategoria(r.categoria))}</b> · ${["", "🥇", "🥈", "🥉"][r.lugar] || ""} puesto ${esc(r.lugar)}
        <small>${esc(r.nombre || nombre(r.uid))} · ${esc(r.puntos)} pts · ${seg(r.tiempo)} · ${fecha(r.at)}</small>
        ${r.vigente ? "" : `<small class="jg-adm-mal">La fila ya no es esta partida (mejoró otra vez o se borró).</small>`}</div>
      <span class="jg-adm-btns">
        ${r.vigente ? `<button type="button" class="btn2" data-ver="${esc(r.categoria)}|${esc(r.uid)}|${esc(r.partida)}|revision">Ver</button>` : ""}
        <button type="button" class="btn2" data-descarta="${esc(r.categoria)}|${esc(r.uid)}">Descartar</button></span></li>`).join("")}</ul>`;
  }

  /* ---------- el detalle de una partida: prueba, veredicto y repetición ---------- */
  function detalleHtml() {
    const d = detalle, k = d.categoria + "|" + d.uid + "|" + d.partida, p = pruebas.get(k);
    const fila = ((datos && datos.solo) || {})[d.categoria] && datos.solo[d.categoria][d.uid];
    const vigente = !!(fila && fila.partida === d.partida);
    let estado = `<p class="jg-nada">Bajando la prueba…</p>`;
    if (p) {
      estado = p.error ? `<p class="jg-adm-mal">${esc(p.error)}</p>`
        : `<p class="${p.motivo ? "jg-adm-mal" : "jg-adm-bien"}">${p.motivo ? "✗ El verificador la rechaza: " + esc(p.motivo) : "✓ El verificador la acepta."}</p>
           <p class="jg-adm-nota">Prueba de ${peso(p.bytes)} · guardada el ${fecha(p.at)}.</p>
           ${p.repro ? `<div class="jg-adm-player-sitio"></div>` : `<p class="jg-adm-nota">Este juego todavía no tiene repetición: solo se puede ver el veredicto del verificador${p.prueba ? " y la prueba en bruto" : ""}.</p>
             ${p.prueba ? `<details><summary>Ver la prueba</summary><pre class="jg-adm-pre">${esc(JSON.stringify(p.prueba, null, 1).slice(0, 20000))}</pre></details>` : ""}`}`;
    }
    return `<section class="jg-adm-detalle" aria-label="Partida">
      <header><div><b>${esc(nombreCategoria(d.categoria))}</b><small>${esc(d.nombre || nombre(d.uid))} · ${esc(fila ? fila.puntos : d.puntos)} pts · ${seg(fila ? fila.tiempo : d.tiempo)}${vigente ? "" : " · ya no está en la tabla"}</small></div>
        <button type="button" class="btn2" data-cierra>✕</button></header>
      ${estado}
      <div class="jg-adm-btns">
        ${vigente ? `<button type="button" class="btn2" data-conserva>✓ Conservar</button>
        <button type="button" class="btn2 jg-adm-rojo" data-elimina>🗑 Eliminar récord</button>
        <button type="button" class="btn2 jg-adm-rojo" data-elimina-susp>🗑 Eliminar y suspender…</button>` : ""}
      </div></section>`;
  }

  async function abreDetalle(categoria, uid, partida, origen) {
    cierraPlayer();
    const fila = ((datos && datos.solo) || {})[categoria] && datos.solo[categoria][uid];
    const r = ((adm.revisiones || {})[categoria] || {})[uid];
    detalle = { categoria, uid, partida, origen, nombre: (fila && fila.nombre) || (r && r.n) || "", puntos: fila ? fila.puntos : r && r.pts, tiempo: fila ? fila.tiempo : r && r.t };
    pinta();
    host.querySelector(".jg-adm-detalle")?.scrollIntoView({ block: "start", behavior: "smooth" });
    const k = categoria + "|" + uid + "|" + partida;
    if (!pruebas.has(k)) {
      const juego = juegoDeCategoria(categoria);
      let x;
      try {
        const pr = await fb.leerPruebaSolo(categoria, uid, partida);            // la única descarga: la prueba de esta partida
        if (!pr) x = { error: "No hay prueba guardada para esta partida." };
        else {
          let prueba = null;
          try { prueba = pr.d ? JSON.parse(pr.d) : null; } catch (e) { prueba = null; }
          const dato = { categoria, puntos: detalle.puntos, tiempo: detalle.tiempo, partida };
          const motivo = juego ? await verificaClub(juego, dato, prueba, { uid, ahora: Number.isFinite(pr.at) ? pr.at : undefined }) : null;
          x = { prueba, at: pr.at, bytes: (pr.d || "").length, motivo, repro: !!(prueba && crearRepro(juego, prueba)) };
          /* El veredicto queda para la auditoría: no se vuelve a bajar. */
          fb.apuntaAuditado(categoria, uid, { p: partida, ok: !motivo, m: motivo || "", vv: AUDITORIA_V }).then(() => { if (auditados) ((auditados[categoria] = auditados[categoria] || {})[uid] = { p: partida, ok: !motivo, m: motivo || "", vv: AUDITORIA_V }); }, () => {});
        }
      } catch (e) { x = { error: "No se pudo bajar la prueba: " + (e && e.message || e) }; }
      pruebas.set(k, x);
    }
    if (muerto || !detalle || detalle.categoria !== categoria || detalle.uid !== uid) return;
    pinta();
    const p = pruebas.get(k);
    if (p && p.repro) montaPlayer(juegoDeCategoria(categoria), p.prueba);
  }

  /* El reproductor: la partida rehecha paso a paso con el mismo motor
     (repeticion.js), con barra para saltar y velocidad. */
  function montaPlayer(juego, prueba) {
    cierraPlayer();
    const sitio = host.querySelector(".jg-adm-player-sitio");
    const repro = crearRepro(juego, prueba);
    if (!sitio || !repro) return;
    const el = document.createElement("div");
    el.className = "jg-adm-player";
    el.innerHTML = `<div class="jg-adm-lienzo"><canvas></canvas></div>
      <div class="jg-adm-ctl"><button type="button" class="btn2" data-pp aria-label="Pausa">❚❚</button>
        <input type="range" min="0" max="${Math.round(repro.dur)}" step="10" value="0" aria-label="Momento de la partida">
        <span class="jg-adm-t" translate="no"></span>
        <select aria-label="Velocidad">${[1, 2, 4, 8, 16].map(v => `<option value="${v}">×${v}</option>`).join("")}</select></div>
      <p class="jg-adm-nota jg-adm-marca" translate="no"></p>`;
    sitio.replaceWith(el);
    const canvas = el.querySelector("canvas"), rango = el.querySelector("input"), vel = el.querySelector("select");
    const pp = el.querySelector("[data-pp]"), tx = el.querySelector(".jg-adm-t"), marca = el.querySelector(".jg-adm-marca");
    let t = 0, corre = true, antes = performance.now(), raf = 0;
    const cuadro = ahora => {
      raf = requestAnimationFrame(cuadro);
      if (corre) { t = Math.min(repro.dur, t + (ahora - antes) * (+vel.value || 1)); if (t >= repro.dur) { corre = false; pp.textContent = "▶"; pp.setAttribute("aria-label", "Ver"); } }
      antes = ahora;
      dibuja(ahora);
    };
    function dibuja(ahora) {
      const caja = canvas.parentElement, w = caja.clientWidth;
      if (!w) return;
      const h = Math.min(Math.round(w * repro.aspecto), Math.round(window.innerHeight * 0.7));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        canvas.style.width = w + "px"; canvas.style.height = h + "px";
      }
      repro.en(t);                                                                // deja el motor en este instante
      const g = canvas.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      repro.pinta(g, w, h, ahora / 1000);
      rango.value = String(Math.round(t));
      tx.textContent = seg(t) + " / " + seg(repro.dur);
      const m = repro.marcador();
      marca.textContent = `En pantalla: ${m.puntos} pts · ${seg(m.tiempo)}${m.extra ? " · " + m.extra : ""}`;
    }
    pp.onclick = () => { if (!corre && t >= repro.dur) t = 0; corre = !corre; pp.textContent = corre ? "❚❚" : "▶"; pp.setAttribute("aria-label", corre ? "Pausa" : "Ver"); };
    rango.oninput = () => { t = +rango.value; };
    raf = requestAnimationFrame(cuadro);
    player = { el, para: () => cancelAnimationFrame(raf) };
  }
  function cierraPlayer() { if (player) { player.para(); player.el.remove(); player = null; } }

  async function eliminaDetalle() {
    const d = detalle;
    if (!d || !confirm(`¿Eliminar el récord de ${d.nombre || nombre(d.uid)} en ${nombreCategoria(d.categoria)}? Se borran la fila y su prueba; no se puede deshacer.`)) return false;
    try {
      await fb.borraRecord(d.categoria, d.uid, d.partida, !!repDe(d.categoria));
      aviso = "Récord eliminado.";
      detalle = null; cierraPlayer();
      pinta();
      return true;
    } catch (e) { alert("No se pudo eliminar: " + (e && e.message || e)); return false; }
  }

  /* ---------- la auditoría ---------- */
  const revisadaAMano = (cat, u, partida) => { const a = ((auditados || {})[cat] || {})[u]; return !!(a && a.h && a.p === partida); };
  function hallazgos() {
    const solo = (datos && datos.solo) || {};
    const sen = auditaSenales(solo, sospechaFila, adm.vetados).filter(h => !revisadaAMano(h.categoria, h.uid, h.partida));
    const malos = auditadosMalos(solo, auditados, adm.vetados).filter(h => verSinPrueba || !h.motivos.every(m => /sin prueba/.test(m)));
    return juntaHallazgos(sen, malos);
  }
  function auditoriaHtml() {
    if (!datos) return `<p class="jg-nada">Cargando las tablas…</p>`;
    if (!auditados) {
      if (!cargandoAud) { cargandoAud = true; fb.leerAuditados().then(a => { auditados = a; }, () => { auditados = {}; }).then(() => { cargandoAud = false; pinta(); }); }
      return `<p class="jg-nada">Leyendo lo ya auditado…</p>`;
    }
    const pend = pruebasPendientes(datos.solo, auditados, juegoDeCategoria);
    /* Lo pendiente se audita solo, una vez por visita: al subir
       AUDITORIA_V todos los récords vuelven a pasar por los verificadores
       sin que nadie tenga que acordarse de pulsar. */
    if (pend.length && !verificando && !autoVerificado) { autoVerificado = true; setTimeout(() => { if (!muerto && !verificando) verificaPendientes(); }, 0); }
    const l = hallazgos();
    const total = Object.values(datos.solo || {}).reduce((n, f) => n + Object.keys(f || {}).length, 0);
    return `<div class="jg-adm-caja">
        <p><b>${l.length}</b> filas sospechosas de ${total}. Las señales (forma de la partida, marca inverosímil o anómala) no bajan nada: la tabla ya está cargada.</p>
        ${verificando ? `<p>Verificando pruebas… <b>${verificando.hechas}</b> de ${verificando.total} · bajado ${peso(verificando.bytes)}</p>`
          : pend.length ? `<p><button type="button" class="btn" data-verifica>Verificar ${pend.length} prueba${pend.length === 1 ? "" : "s"} sin auditar</button>
            <small class="jg-adm-nota">Cada prueba se baja una sola vez: su veredicto queda guardado para todos los administradores.</small></p>`
          : `<p class="jg-adm-bien">✓ Todas las pruebas de las tablas ya están auditadas.</p>`}
        <label class="jg-adm-chk"><input type="checkbox" data-sinprueba${verSinPrueba ? " checked" : ""}> Mostrar también las filas cuyo único problema es no tener prueba (casi siempre anteriores a la verificación)</label>
      </div>
      ${l.length ? `<ul class="jg-adm-lista">${l.map(h => `<li>
        <div><b>${esc(nombreCategoria(h.categoria))}</b> · ${esc(h.nombre || nombre(h.uid))}${h.vetado ? " <em>(vetada)</em>" : ""}
          <small>${esc(h.puntos)} pts · ${seg(h.tiempo)}</small>
          <ul class="jg-adm-motivos">${h.motivos.map(m => `<li>${esc(m)}</li>`).join("")}</ul></div>
        <span class="jg-adm-btns">
          ${juegoDeCategoria(h.categoria) ? `<button type="button" class="btn2" data-ver="${esc(h.categoria)}|${esc(h.uid)}|${esc(h.partida)}|auditoria">Ver</button>` : ""}
          <button type="button" class="btn2" data-buena="${esc(h.categoria)}|${esc(h.uid)}|${esc(h.partida)}">Es buena</button>
          <button type="button" class="btn2 jg-adm-rojo" data-borra="${esc(h.categoria)}|${esc(h.uid)}|${esc(h.partida)}">Eliminar</button></span></li>`).join("")}</ul>`
        : `<p class="jg-nada">Nada llama la atención.</p>`}`;
  }

  /* Baja y verifica las pruebas pendientes, de a tres a la vez, guardando
     cada veredicto en `auditados` apenas sale. */
  async function verificaPendientes() {
    const pend = pruebasPendientes(datos.solo, auditados, juegoDeCategoria);
    verificando = { hechas: 0, total: pend.length, bytes: 0 };
    pinta();
    let i = 0;
    const una = async () => {
      while (i < pend.length && !muerto) {
        const { categoria, uid, juego, fila } = pend[i++];
        let ok = true, m = "";
        try {
          const pr = await fb.leerPruebaSolo(categoria, uid, fila.partida);
          if (!pr) { if (VERIFICADORES[juego].PRUEBA > 0) { ok = false; m = "sin prueba (anterior a la verificación, o escrita a mano)"; } }
          else {
            verificando.bytes += (pr.d || "").length;
            let prueba = null, ilegible = false;
            try { prueba = pr.d ? JSON.parse(pr.d) : null; } catch (e) { ilegible = true; }
            const motivo = ilegible ? "prueba ilegible" : await verificaClub(juego, { categoria, puntos: fila.puntos, tiempo: fila.tiempo, partida: fila.partida }, prueba, { uid, ahora: Number.isFinite(pr.at) ? pr.at : undefined });
            if (motivo) { ok = false; m = motivo; }
          }
          await fb.apuntaAuditado(categoria, uid, { p: fila.partida, ok, m, vv: AUDITORIA_V });
          ((auditados[categoria] = auditados[categoria] || {})[uid] = { p: fila.partida, ok, m, vv: AUDITORIA_V });
        } catch (e) { console.warn("[admin] no se pudo auditar", categoria, uid, e); }
        verificando.hechas++;
        if (verificando.hechas % 3 === 0) pinta();
      }
    };
    await Promise.all([una(), una(), una()]);
    verificando = null;
    pinta();
  }

  /* ---------- monedas ---------- */
  /* Las cuentas que se conocen: quien tiene alguna fila en las tablas o
     cobró algo. Sin abrir el perfil de nadie (eso sería una escucha por
     cuenta). */
  function cuentas() {
    const s = new Set();
    for (const k of ["ranks", "solo", "logros"]) for (const t of Object.values((datos && datos[k]) || {})) for (const u of Object.keys(t || {})) s.add(u);
    for (const k of ["diario", "clubJugadas", "ajustes"]) for (const u of Object.keys((datos && datos[k]) || {})) s.add(u);
    for (const u of Object.keys((datos && datos.cartas && datos.cartas.s) || {})) s.add(u);
    // quien solo sale en el cierre de la economía (lo suyo ya está archivado)
    if (datos && datos.completo && datos.cierre) for (const u of Object.keys(economia(datos).usuarios)) s.add(u);
    for (const u of Object.keys(serie1)) s.add(u);
    for (const u of Object.keys(betas)) s.add(u);
    for (const a of (privados && privados.amigos) || []) s.add(a.uid);
    return [...s];
  }
  function buscadorHtml(ph) {
    const q = String(host && host.querySelector("#admBusca") ? host.querySelector("#admBusca").value : "").trim().toLowerCase();
    const res = q.length < 2 ? [] : cuentas().filter(u => u.toLowerCase().startsWith(q) || nombre(u).toLowerCase().includes(q)).slice(0, 8);
    return `<div class="jg-adm-busca"><input id="admBusca" class="inp" type="search" placeholder="${esc(ph)}" autocomplete="off" value="${esc(q)}">
      ${res.length ? `<ul>${res.map(u => `<li><button type="button" class="btn2" data-cuenta="${esc(u)}"><b translate="no">${esc(nombre(u))}</b> <small translate="no">${esc(u)}</small></button></li>`).join("")}</ul>` : ""}
      ${cuenta ? `<p>Cuenta elegida: <b translate="no">${esc(nombre(cuenta))}</b> <small translate="no">${esc(cuenta)}</small></p>` : ""}</div>`;
  }
  function monedasHtml() {
    if (!datos) return `<p class="jg-nada">Cargando…</p>`;
    let ficha = "";
    if (cuenta) {
      const m = monedasDe(cuenta, datos), aj = listaAjustes(datos.ajustes, cuenta);
      ficha = `<div class="jg-adm-caja">
        <p>Saldo: <b>${formatoMonedas(m.saldo)} ${MONEDA}</b> · ganadas ${formatoMonedas(m.total)} · gastadas ${formatoMonedas(m.gastadas)}${m.parada ? ` · <span class="jg-adm-mal">parada (le faltan ${formatoMonedas(m.falta)})</span>` : ""}</p>
        <p>Ajustes acumulados: <b>${formatoMonedas(sumaAjustes(datos.ajustes, cuenta))}</b></p>
        <form class="jg-adm-form" data-form="ajuste">
          <label>Cantidad (negativa para restar) <input id="admCant" class="inp" type="number" step="1" min="-${AJUSTE_MAX}" max="${AJUSTE_MAX}" required></label>
          <label>Motivo <input id="admMotivoM" class="inp" maxlength="200" placeholder="Premio del torneo, devolución, corrección…" required></label>
          <button class="btn" type="submit">Aplicar</button>
        </form>
        ${aj.length ? `<h3>Historial</h3><ul class="jg-adm-hist">${aj.map(a => `<li><b class="${a.n < 0 ? "jg-adm-mal" : "jg-adm-bien"}">${a.n > 0 ? "+" : ""}${formatoMonedas(a.n)}</b> ${esc(a.m)} <small>${fecha(a.at)} · por ${esc(nombre(a.por || ""))}</small></li>`).join("")}</ul>` : ""}
        ${datos.completo ? "" : `<p class="jg-adm-nota">Todavía no llegan todas las lecturas: el saldo puede estar incompleto.</p>`}
      </div>`;
    }
    return buscadorHtml("Busca una cuenta por nombre o uid") + ficha;
  }
  async function aplicaAjuste() {
    const n = Math.trunc(+host.querySelector("#admCant").value), motivo = host.querySelector("#admMotivoM").value.trim();
    if (!cuenta || !ajusteValido(n) || !motivo) { alert(`La cantidad tiene que ser un entero distinto de cero, de hasta ${formatoMonedas(AJUSTE_MAX)}, y hace falta un motivo.`); return; }
    if (!datos.completo) { alert("Espera a que lleguen todas las lecturas: sin ellas no se puede comprobar el saldo."); return; }
    /* Restar no puede dejar la cuenta parada: eso anularía compras que ya
       hizo. Se prueba con el ajuste puesto antes de escribirlo. */
    if (n < 0) {
      const prueba = Object.assign({}, datos, { ajustes: Object.assign({}, datos.ajustes, { [cuenta]: Object.assign({}, (datos.ajustes || {})[cuenta], { _prueba: { n } }) }) });
      const m = monedasDe(cuenta, prueba), antes = monedasDe(cuenta, datos);
      /* El saldo nunca baja de cero (monedas.js lo promete), y una compra
         que ya hizo no puede quedar sin fondos. */
      if ((m.parada && !antes.parada) || m.saldo < 0) { alert(`Restar ${formatoMonedas(-n)} dejaría la cuenta en negativo o anularía una compra suya. Como mucho se pueden restar ${formatoMonedas(Math.max(0, antes.saldo))} (y menos si vendió cartas después de gastar).`); return; }
    }
    if (!confirm(`¿${n > 0 ? "Sumar" : "Restar"} ${formatoMonedas(Math.abs(n))} monedas a ${nombre(cuenta)}?`)) return;
    try { await fb.ajustaMonedas(cuenta, n, motivo, yo); aviso = `Ajuste de ${n > 0 ? "+" : ""}${formatoMonedas(n)} aplicado a ${nombre(cuenta)}.`; vacia("#admCant", "#admMotivoM"); }
    catch (e) { aviso = "No se pudo aplicar: " + (permiso(e) ? "las reglas no lo permiten (¿están publicadas?)" : (e && e.message || e)); }
    pinta();
  }

  /* ---------- economía: el cierre ---------- */
  function economiaHtml() {
    if (!datos) return `<p class="jg-nada">Cargando…</p>`;
    const ci = datos.cierre, ahora = ctx.ahora();
    const dias = ms => (ms / 864e5).toLocaleString("es-CL", { maximumFractionDigits: 1 });
    const estado = ci && Number.isFinite(ci.T)
      ? `<p>Último cierre: hasta <b>${fecha(ci.T)}</b> (hace ${dias(ahora - ci.T)} días) · ${peso((ci.d || "").length)} · por ${esc(nombre(ci.por || ""))}.
          Se rehace solo cuando un administrador tiene Juegos abierto y pasaron ${AUTO_CIERRE_DIAS} días.</p>`
      : `<p>Todavía no hay ningún cierre: cada pestaña del sitio baja la historia entera de gastos al abrirse. El primero se hace solo desde el <b>${fecha(PRIMER_CIERRE)}</b>, en la página del primer administrador que tenga Juegos abierto (o aquí, a mano).</p>`;
    let p = "";
    if (escribiendo) p = `<p class="jg-adm-nota">Escribiendo… ${escribiendo.hechas} de ${escribiendo.total} rutas. No cierres la pestaña (si se corta, se vuelve a cerrar y listo).</p>`;
    else if (prep && prep.calculando) p = `<p class="jg-adm-nota">Calculando y comprobando el cierre…</p>`;
    else if (prep) {
      const c = prep.c;
      if (c.nada) p = `<p class="jg-adm-nota">${esc(c.motivo)}</p>`;
      else p = `<div class="jg-adm-caja"><p>Cierre hasta <b>${fecha(c.T)}</b>: ${peso(c.bytes)} para cada pestaña, y ${formatoMonedas(c.archivar.length)} registros pasan al archivo.</p>
        ${prep.dif.length ? `<p class="jg-adm-mal">No cuadra (${prep.dif.length} diferencias), así que no se puede escribir:</p><ul class="jg-adm-hist">${prep.dif.slice(0, 20).map(x => `<li translate="no">${esc(x)}</li>`).join("")}</ul>`
          : `<p class="jg-adm-bien">Comprobado: con el cierre salen exactamente las mismas cuentas (${seg(prep.ms)}).</p>
             <button type="button" class="btn" data-escribe-cierre>Cerrar y archivar</button>`}</div>`;
    }
    const frenos = prep && prep.c && prep.c.frenos && prep.c.frenos.length ? `<div class="jg-adm-caja"><p>Las cuentas paradas no se cierran: el cierre llega hasta antes de su primer gasto sin fondos. Para destrabarlo, súmale lo que le falta (pestaña Monedas):</p>
      <ul class="jg-adm-hist">${prep.c.frenos.map(f => `<li><button type="button" class="btn2" data-cuenta-monedas="${esc(f.uid)}" translate="no">${esc(nombre(f.uid))}</button> parada desde ${fecha(f.desde)} · le faltan ${formatoMonedas(f.falta)} ${MONEDA}</li>`).join("")}</ul></div>` : "";
    let r = "";
    if (recalculo && recalculo.cargando) r = `<p class="jg-adm-nota">Bajando el archivo y rehaciendo la historia entera…</p>`;
    else if (recalculo && recalculo.error) r = `<p class="jg-adm-mal">${esc(recalculo.error)}</p>`;
    else if (recalculo) r = `<div class="jg-adm-caja"><p>Con la historia entera (archivo ${peso(recalculo.bytes)}, ${seg(recalculo.ms)}): ${recalculo.difs.length
        ? `<b class="jg-adm-mal">${recalculo.difs.length} cuentas no cuadran</b> con lo que se ve ahora.</p><ul class="jg-adm-hist">${recalculo.difs.slice(0, 30).map(x => `<li><span translate="no">${esc(nombre(x.uid))}</span>: ahora ${formatoMonedas(x.ahora)}, desde cero ${formatoMonedas(x.full)}${x.parada ? " (parada desde cero)" : ""}</li>`).join("")}</ul>`
        : `todas las cuentas cuadran.</p>`}
      <button type="button" class="btn2" data-rehace-cierre>Rehacer el cierre desde cero</button></div>`;
    const version = `<div class="jg-adm-caja"><p>Versión mínima de Juegos: <b>${esc(verMin || "ninguna")}</b> · esta pestaña: <b>${esc(ctx.ver || "no publicada")}</b>.
        Una pestaña más vieja queda tapada y pide recargar (si nadie la mira, se recarga sola). Cerrar la economía la sube a la de esta pestaña antes de archivar.</p>
      ${ctx.ver && (!verMin || ctx.ver > verMin) ? `<button type="button" class="btn2" data-exige-version>Exigir esta versión a todos</button>` : ""}</div>`;
    return `${version}<div class="jg-adm-caja">${estado}
      <p>El cierre guarda el estado de la economía hasta ayer (${dias(MARGEN_CIERRE)} día de margen) y pasa lo viejo de casino, cartas y mercado a <code>archivo/</code>, que solo leen los administradores.</p>
      <span class="jg-adm-btns"><button type="button" class="btn2" data-prepara-cierre ${datos.completo && !escribiendo ? "" : "disabled"}>Preparar cierre</button>
      <button type="button" class="btn2" data-recalcula ${datos.completo && !escribiendo ? "" : "disabled"}>Recalcular desde el archivo</button></span></div>
      ${p}${frenos}${r}`;
  }
  /* Prepara un cierre sobre `base` y lo comprueba contra esa misma base.
     Al rehacerlo desde cero, `base` es la historia entera: se comprueba sin
     todo lo archivable (lo que quedará vivo), pero solo se mueve al archivo
     lo que todavía no está ahí. */
  function preparaCierre(base, desdeCero) {
    if (!fb.alDia()) { prep = { c: { nada: true, motivo: "Sin conexión estable con la base (o recién vuelta): los datos pueden estar viejos. Espera unos segundos y vuelve a prepararlo." }, dif: [] }; return; }
    const t = performance.now(), c = hacerCierre(base, ctx.ahora() - MARGEN_CIERRE);
    /* Lo ya archivado no se rehace: un cierre que no llega al de ahora
       (una cuenta parada desde antes) dejaría fuera esos registros. */
    const ahoraT = datos.cierre && Number.isFinite(datos.cierre.T) ? datos.cierre.T : -Infinity;
    if (!c.nada && c.T < ahoraT) { prep = { c: { nada: true, frenos: c.frenos, motivo: `Desde cero el cierre llegaría solo hasta ${fecha(c.T)}, antes del de ahora (${fecha(ahoraT)}), por las cuentas paradas de abajo. Destrábalas primero.` }, dif: [] }; return; }
    if (desdeCero && !c.nada) c.archivar = enVivo(datos, c.archivar);
    prep = { c, dif: c.nada ? [] : verificaCierre(base, c, datos), ms: performance.now() - t };
  }
  async function escribeElCierre() {
    const c = prep && prep.c;
    if (!c || c.nada || prep.dif.length) return;
    if (!fb.alDia()) { aviso = "Se perdió la conexión con la base: vuelve a preparar el cierre."; prep = null; pinta(); return; }
    /* Un cierre congela lo que el código de esta pestaña aceptó: con uno
       viejo, lo que se agregó después (la tienda de Navidad) se pierde. */
    if (ctx.codigoAlDia && !(await ctx.codigoAlDia())) { aviso = "Esta pestaña tiene una versión vieja de Juegos (o no se pudo comprobar): recárgala y vuelve a preparar el cierre."; prep = null; pinta(); return; }
    if (!confirm(`¿Cerrar la economía hasta ${fecha(c.T)} y pasar ${c.archivar.length} registros al archivo?`)) return;
    escribiendo = { hechas: 0, total: c.archivar.length * 2 + 1 }; pinta();
    try {
      /* Primero se tapan las pestañas con código viejo: no conocen el
         cierre y, sin la historia archivada, verían saldos de más. */
      if (ctx.ver && (!verMin || ctx.ver > verMin)) await fb.exigeVersion(ctx.ver);
      await fb.escribeCierre(c.nodo, c.archivar, yo, (h, t) => { escribiendo = { hechas: h, total: t }; pinta(); });
      aviso = `Cierre escrito hasta ${fecha(c.T)}.`; prep = null; recalculo = null;
    } catch (e) { aviso = "No se pudo terminar: " + (permiso(e) ? "las reglas no lo permiten (¿están publicadas?)" : (e && e.message || e)) + ". Se puede volver a cerrar."; }
    escribiendo = null; pinta();
  }
  async function recalcula() {
    recalculo = { cargando: true }; prep = null; pinta();
    try {
      const t = performance.now(), archivo = await fb.leerArchivo(), full = conArchivo(datos, archivo);
      full.completo = true;
      const difs = [];
      for (const u of new Set([...Object.keys(economia(full).usuarios), ...Object.keys(economia(datos).usuarios)])) {
        const a = monedasDe(u, datos), b = monedasDe(u, full);
        if (a.saldo !== b.saldo || a.parada !== b.parada) difs.push({ uid: u, ahora: a.saldo, full: b.saldo, parada: b.parada });
      }
      recalculo = { full, difs, bytes: JSON.stringify(archivo).length, ms: performance.now() - t };
    } catch (e) { recalculo = { error: "No se pudo leer el archivo: " + (permiso(e) ? "las reglas no lo permiten (¿están publicadas?)" : (e && e.message || e)) }; }
    pinta();
  }

  // Deja en blanco campos del formulario (tras aplicar, para no repetirlo sin querer)
  const vacia = (...sel) => { for (const q of sel) { const i = host.querySelector(q); if (i) i.value = ""; } };

  /* ---------- suspensiones ---------- */
  function suspensionesHtml() {
    const ahora = ctx.ahora(), l = listaSuspensiones(adm.suspensiones, ahora);
    const vet = Object.entries(adm.vetados || {});
    return buscadorHtml("Busca una cuenta para suspender") + (cuenta ? `<div class="jg-adm-caja">
        <form class="jg-adm-form" data-form="suspende">
          <label>Duración <span class="jg-adm-presets">${PRESETS.map(([v, t]) => `<button type="button" class="btn2" data-dur="${v}">${t}</button>`).join("")}</span>
            <input id="admDur" class="inp" placeholder="p. ej. 2h, 3d, 1s, 1d 12h" required></label>
          <label>Motivo (lo verá en la pantalla) <input id="admMotivoS" class="inp" maxlength="300" placeholder="Récords falsos en Tetris" required></label>
          <button class="btn2 jg-adm-rojo" type="submit">Suspender a ${esc(nombre(cuenta))}</button>
        </form>
        <p class="jg-adm-btns">${(adm.vetados || {})[cuenta] ? `<button type="button" class="btn2" data-quitaveto="${esc(cuenta)}">Quitar el veto de las tablas</button>`
          : `<button type="button" class="btn2 jg-adm-rojo" data-veta="${esc(cuenta)}">Vetar de las tablas (para siempre)</button>`}</p>
      </div>` : "") +
      `<h3>Suspendidas ahora</h3>` + (l.length ? `<ul class="jg-adm-lista">${l.map(s => `<li><div><b translate="no">${esc(nombre(s.uid))}</b>
          <small>quedan ${formatoDuracion(s.hasta - ahora)} · hasta ${fecha(s.hasta)} · por ${esc(nombre(s.por))}</small><small translate="no">«${esc(s.m)}»</small></div>
          <span class="jg-adm-btns"><button type="button" class="btn2" data-levanta="${esc(s.uid)}">Levantar</button></span></li>`).join("")}</ul>` : `<p class="jg-nada">Nadie está suspendido.</p>`) +
      `<h3>Vetadas de las tablas</h3>` + (vet.length ? `<ul class="jg-adm-lista">${vet.map(([u, v]) => `<li><div><b translate="no">${esc(nombre(u))}</b><small>${fecha(v && v.at)}${v && v.m ? " · " + esc(v.m) : ""}</small></div>
          <span class="jg-adm-btns"><button type="button" class="btn2" data-quitaveto="${esc(u)}">Quitar veto</button></span></li>`).join("")}</ul>` : `<p class="jg-nada">Nadie está vetado.</p>`);
  }
  async function aplicaSuspension(uidS, dur, motivo) {
    const ms = duracionMs(dur);
    if (!uidS || !ms || !motivo) { alert("Hace falta una cuenta, una duración que se entienda (30m, 2h, 3d, 1s; hasta un año) y un motivo."); return false; }
    if (uidS === yo) { alert("No puedes suspenderte a ti mismo."); return false; }
    if (!confirm(`¿Suspender a ${nombre(uidS)} durante ${duracionTexto(ms)}?`)) return false;
    try {
      await fb.suspende(uidS, ctx.ahora() + ms, motivo, yo);
      aviso = `${nombre(uidS)} queda suspendida ${duracionTexto(ms)}.`;
      vacia("#admDur", "#admMotivoS"); pinta(); return true;
    }
    catch (e) { alert("No se pudo suspender: " + (permiso(e) ? "las reglas no lo permiten (¿están publicadas?)" : (e && e.message || e))); return false; }
  }

  /* ---------- la Serie 01 de PRODROP ----------
     Quién ve las cartas de los profes. Para el resto no existen en ninguna
     pantalla, pero siguen siendo suyas: la economía no lee esta lista. */
  const deSerie1 = u => (datos && datos.completo ? copiasDe(u, datos).filter(x => MOTOR.coleccionDe(x.k) === SERIE1).length : null);
  const cuantas = n => n == null ? "" : ` · tiene ${n} ${n === 1 ? "carta" : "cartas"} de la serie`;
  function serie1Html() {
    const l = Object.entries(serie1).sort((a, b) => nombre(a[0]).localeCompare(nombre(b[0])));
    const ficha = cuenta ? `<div class="jg-adm-caja">
        <p><b translate="no">${esc(nombre(cuenta))}</b> ${serie1[cuenta] ? "ve la Serie 01" : "<b>no</b> ve la Serie 01"}${cuantas(deSerie1(cuenta))}.</p>
        <p class="jg-adm-btns">${serie1[cuenta] ? `<button type="button" class="btn2 jg-adm-rojo" data-quitas1="${esc(cuenta)}">Quitarle la Serie 01</button>`
          : `<button type="button" class="btn" data-pons1="${esc(cuenta)}">Mostrarle la Serie 01</button>`}</p>
      </div>` : "";
    return `<p class="jg-adm-nota">La Serie 01 (los profes) solo la ve quien está en esta lista: para el resto no aparece en PRODROP, los perfiles, el mercado, las tablas ni los drops. Quitar a alguien no le quita ninguna carta: siguen en su colección y las vuelve a ver si se le pone otra vez. Tú también tienes que estar en la lista para verla.</p>` +
      buscadorHtml("Busca una cuenta para mostrarle o quitarle la serie") + ficha +
      `<h3>La ven (${l.length})</h3>` + (l.length ? `<ul class="jg-adm-lista">${l.map(([u, v]) => `<li><div><b translate="no">${esc(nombre(u))}</b>
          <small>desde ${fecha(v && v.at)}${v && v.por ? " · por " + esc(nombre(v.por)) : ""}${cuantas(deSerie1(u))}</small></div>
          <span class="jg-adm-btns"><button type="button" class="btn2" data-quitas1="${esc(u)}">Quitar</button></span></li>`).join("")}</ul>`
        : `<p class="jg-nada">Nadie la ve todavía.</p>`);
  }

  /* ---------- beta testers ----------
     Quién juega lo que todavía está a prueba: las entradas del salón con
     `beta: true` (hoy, Pro Kingdoms). Para el resto no aparecen en el
     salón ni en el buscador, y su ruta muestra un cartel. */
  function betaHtml() {
    const l = Object.entries(betas).sort((a, b) => nombre(a[0]).localeCompare(nombre(b[0])));
    const ficha = cuenta ? `<div class="jg-adm-caja">
        <p><b translate="no">${esc(nombre(cuenta))}</b> ${betas[cuenta] ? "es beta tester" : "<b>no</b> es beta tester"}.</p>
        <p class="jg-adm-btns">${betas[cuenta] ? `<button type="button" class="btn2 jg-adm-rojo" data-quitabeta="${esc(cuenta)}">Quitarle la beta</button>`
          : `<button type="button" class="btn" data-ponbeta="${esc(cuenta)}">Hacerla beta tester</button>`}</p>
      </div>` : "";
    return (errBetas && permiso(errBetas) ? `<p class="jg-adm-aviso">Falta publicar las reglas nuevas (<code>betaTesters</code>) en la consola de Firebase: hasta entonces nadie es beta tester y esta lista no se puede leer ni escribir.</p>` : "") +
      `<p class="jg-adm-nota">Los beta testers juegan lo que todavía está a prueba: hoy, <b>Pro Kingdoms</b>. Para el resto no aparece en el salón ni en el buscador, y quien llega por el enlace ve un cartel. Tú también tienes que estar en la lista para jugarlo.</p>` +
      buscadorHtml("Busca una cuenta para hacerla beta tester o quitársela") + ficha +
      `<h3>Beta testers (${l.length})</h3>` + (l.length ? `<ul class="jg-adm-lista">${l.map(([u, v]) => `<li><div><b translate="no">${esc(nombre(u))}</b>
          <small>desde ${fecha(v && v.at)}${v && v.por ? " · por " + esc(nombre(v.por)) : ""}</small></div>
          <span class="jg-adm-btns"><button type="button" class="btn2" data-quitabeta="${esc(u)}">Quitar</button></span></li>`).join("")}</ul>`
        : `<p class="jg-nada">Todavía no hay beta testers.</p>`);
  }

  /* ---------- juegos privados (BT3 y Mario Kart Wii) ----------
     La lista de amigos del disco privado. La guarda el Worker del disco,
     no Firebase: aquí solo se le pide (ctx.amigos, bt3-amigos.js). */
  async function cargaPrivados() {
    if (pidiendoPriv || !ctx.amigos) return;
    pidiendoPriv = true; pinta();
    try { privados = await ctx.amigos.lista(); errPriv = null; }
    catch (err) { errPriv = err; }
    pidiendoPriv = false; pinta();
  }
  // Qué pasó, en palabras: el número HTTP dice de quién es el problema
  const porQuePriv = err => !err ? "" : err.estado === 404 ? "el Worker del disco es de antes de esta lista: el dueño tiene que volver a pegar worker.js en Cloudflare"
    : err.estado === 403 ? "el Worker no te reconoce como administrador (¿estás en admins con el valor true?)"
    : err.estado === 409 ? "la lista está llena"
    : err.estado === 0 ? (err.message || "no se pudo llegar al Worker") : "el Worker contestó " + err.estado;
  async function cambiaPrivado(u, poner) {
    try {
      await ctx.amigos.cambia(u, poner);
      aviso = poner ? `${nombre(u)} ya está en la lista. Tiene que recargar la página para ver los juegos.`
        : `${nombre(u)} ya no está en la lista (puede tardar un minuto en notarse).`;
      privados = await ctx.amigos.lista(); errPriv = null;
    } catch (err) { aviso = "No se pudo: " + porQuePriv(err) + "."; }
    pinta();
  }
  /* Dos listas: quién está (con «Quitar») y
     quién no (con «Agregar»), sobre todas las cuentas que el panel conoce
     (`cuentas()`: quien jugó o cobró algo alguna vez). El cuadro de arriba
     filtra las dos por nombre; la de «no están» se corta en PRIV_TOPE
     filas para no pintar cientos de botones. */
  const PRIV_TOPE = 60;
  function privadosHtml() {
    const nota = `<p class="jg-adm-nota"><b>Budokai Tenkaichi 3</b> y <b>Mario Kart Wii</b> solo los ve y los juega quien está en amigos: para el resto no aparecen en ninguna parte del sitio. Agrega solo a quien el dueño quiera dentro. Tú también tienes que estar para jugarlos. Quien agregues tiene que recargar la página para verlos.</p>`;
    if (!privados) return nota + (errPriv ? `<p class="jg-adm-aviso">No se pudo leer la lista: ${esc(porQuePriv(errPriv))}.</p><p class="jg-adm-btns"><button type="button" class="btn2" data-recargapriv>Reintentar</button></p>`
      : `<p class="jg-nada">Cargando…</p>`);
    // lo escrito en el filtro (se lee del cuadro que ya está en pantalla, como hace el buscador)
    const q = String(host && host.querySelector("#admFiltroPriv") ? host.querySelector("#admFiltroPriv").value : "").trim().toLowerCase();
    const pasa = u => !q || u.toLowerCase().startsWith(q) || nombre(u).toLowerCase().includes(q);
    const porNombre = (a, b) => nombre(a).localeCompare(nombre(b));
    const puesto = new Map(privados.amigos.map(a => [a.uid, a]));   // los agregados desde el panel
    const deDueño = new Set(privados.fijos || []);                  // los uid que el dueño puso en Cloudflare
    const dentro = [...new Set([...puesto.keys(), ...deDueño])].filter(pasa).sort(porNombre);
    const fuera = cuentas().filter(u => !puesto.has(u) && !deDueño.has(u) && pasa(u)).sort(porNombre);
    const filaDentro = u => {
      const a = puesto.get(u);
      return `<li><div><b translate="no">${esc(nombre(u))}</b>
          <small>${a ? `desde ${fecha(a.at)}${a.por ? " · por " + esc(nombre(a.por)) : ""}` : "lo puso el dueño en Cloudflare"}</small></div>
          <span class="jg-adm-btns">${a ? `<button type="button" class="btn2 jg-adm-rojo" data-quitapriv="${esc(u)}">Quitar</button>` : ""}</span></li>`;
    };
    const filaFuera = u => `<li><div><b translate="no">${esc(nombre(u))}</b> <small translate="no">${esc(u.slice(0, 8))}…</small></div>
          <span class="jg-adm-btns"><button type="button" class="btn" data-ponpriv="${esc(u)}">Agregar</button></span></li>`;
    return nota +
      `<div class="jg-adm-busca"><input id="admFiltroPriv" class="inp" type="search" placeholder="Filtra por nombre" autocomplete="off" value="${esc(q)}"></div>` +
      `<h3>✅ En amigos (${dentro.length})</h3>` +
      (dentro.length ? `<ul class="jg-adm-lista">${dentro.map(filaDentro).join("")}</ul>` : `<p class="jg-nada">${q ? "Nadie con ese nombre." : "Todavía nadie."}</p>`) +
      (privados.correos ? `<p class="jg-adm-nota">Además hay ${privados.correos} ${privados.correos === 1 ? "cuenta que el dueño puso" : "cuentas que el dueño puso"} por correo en Cloudflare: aquí pueden salir abajo como si no estuvieran, pero ya entran.</p>` : "") +
      `<h3>➕ No están en amigos (${fuera.length})</h3>` +
      (fuera.length ? `<ul class="jg-adm-lista">${fuera.slice(0, PRIV_TOPE).map(filaFuera).join("")}</ul>` +
          (fuera.length > PRIV_TOPE ? `<p class="jg-adm-nota">Se muestran ${PRIV_TOPE} de ${fuera.length}: escribe un nombre arriba para encontrar al resto.</p>` : "")
        : `<p class="jg-nada">${q ? "Nadie con ese nombre." : "No queda nadie por agregar."}</p>`);
  }

  /* ---------- los eventos ---------- */
  const partes = s => String(s || "").split("|");
  async function alClic(e) {
    const b = e.target.closest("button, input[type=checkbox]");
    if (!b || !host.contains(b)) return;
    const ds = b.dataset;
    if (ds.tab) { pestaña = ds.tab; aviso = ""; pinta(); if (pestaña === "privados" && !privados) cargaPrivados(); return; }
    if ("recargapriv" in ds) { errPriv = null; cargaPrivados(); return; }
    if (ds.ponpriv) { cambiaPrivado(ds.ponpriv, true); return; }
    if (ds.quitapriv) {
      if (confirm(`¿Quitar a ${nombre(ds.quitapriv)} de los juegos privados? Deja de verlos y de poder jugarlos.`)) cambiaPrivado(ds.quitapriv, false);
      return;
    }
    if ("sinprueba" in ds) { verSinPrueba = b.checked; pinta(); return; }
    if (ds.ver) { const [c, u, p, o] = partes(ds.ver); abreDetalle(c, u, p, o); return; }
    if ("cierra" in ds) { detalle = null; cierraPlayer(); pinta(); return; }
    if ("conserva" in ds && detalle) {
      try { await fb.conservaRecord(detalle.categoria, detalle.uid, detalle.partida); if (auditados) ((auditados[detalle.categoria] = auditados[detalle.categoria] || {})[detalle.uid] = { p: detalle.partida, ok: true, h: true }); aviso = "Récord conservado."; detalle = null; cierraPlayer(); }
      catch (err) { aviso = "No se pudo: " + (err && err.message || err); }
      pinta(); return;
    }
    if ("elimina" in ds) { eliminaDetalle(); return; }
    if ("eliminaSusp" in ds && detalle) {
      const u = detalle.uid, c = detalle.categoria;
      const dur = prompt(`¿Cuánto tiempo suspender a ${nombre(u)}? (30m, 2h, 3d, 1s…)`, "1d");
      if (!dur) return;
      const motivo = prompt("Motivo (lo verá en la pantalla):", `Récord falso en ${nombreCategoria(c)}`);
      if (!motivo) return;
      if (await eliminaDetalle()) await aplicaSuspension(u, dur, motivo);
      return;
    }
    if (ds.descarta) { const [c, u] = partes(ds.descarta); fb.descartaRevision(c, u).catch(err => alert(err && err.message || err)); return; }
    if (ds.verifica !== undefined && !verificando) { verificaPendientes(); return; }
    if (ds.buena) {
      const [c, u, p] = partes(ds.buena);
      try { await fb.apuntaAuditado(c, u, { p, ok: true, m: "revisada a mano", h: true }); ((auditados[c] = auditados[c] || {})[u] = { p, ok: true, h: true }); } catch (err) { alert(err && err.message || err); }
      pinta(); return;
    }
    if (ds.borra) {
      const [c, u, p] = partes(ds.borra);
      if (!confirm(`¿Eliminar la fila de ${nombre(u)} en ${nombreCategoria(c)}? Se borran la fila y su prueba.`)) return;
      try { await fb.borraRecord(c, u, p, !!repDe(c)); if (auditados && auditados[c]) delete auditados[c][u]; aviso = "Fila eliminada."; } catch (err) { aviso = "No se pudo: " + (err && err.message || err); }
      pinta(); return;
    }
    if (ds.cuenta) { cuenta = ds.cuenta; const i = host.querySelector("#admBusca"); if (i) i.value = ""; pinta(); return; }
    if (ds.dur) { const i = host.querySelector("#admDur"); if (i) i.value = ds.dur; return; }
    if (ds.levanta) { if (confirm(`¿Levantar la suspensión de ${nombre(ds.levanta)}?`)) fb.levantaSuspension(ds.levanta).catch(err => alert(err && err.message || err)); return; }
    if (ds.veta) { const m = prompt(`Motivo del veto a ${nombre(ds.veta)}:`, ""); if (m !== null) fb.veta(ds.veta, m).catch(err => alert(err && err.message || err)); return; }
    if (ds.pons1) {
      const u = ds.pons1;
      try { await fb.habilitaSerie1(u, yo); aviso = `${nombre(u)} ya ve la Serie 01.`; }
      catch (err) { aviso = "No se pudo: " + (permiso(err) ? "las reglas no lo permiten (¿están publicadas?)" : (err && err.message || err)); }
      pinta(); return;
    }
    if (ds.quitas1) {
      const u = ds.quitas1;
      if (!confirm(`¿Dejar de mostrarle la Serie 01 a ${nombre(u)}? No pierde ninguna carta: solo deja de verlas.`)) return;
      try { await fb.quitaSerie1(u); aviso = `${nombre(u)} ya no ve la Serie 01 (sus cartas siguen siendo suyas).`; }
      catch (err) { aviso = "No se pudo: " + (permiso(err) ? "las reglas no lo permiten (¿están publicadas?)" : (err && err.message || err)); }
      pinta(); return;
    }
    if (ds.ponbeta) {
      const u = ds.ponbeta;
      try { await fb.ponBeta(u, yo); aviso = `${nombre(u)} ya es beta tester.`; }
      catch (err) { aviso = "No se pudo: " + (permiso(err) ? "las reglas no lo permiten (¿están publicadas?)" : (err && err.message || err)); }
      pinta(); return;
    }
    if (ds.quitabeta) {
      const u = ds.quitabeta;
      if (!confirm(`¿Quitarle la beta a ${nombre(u)}? Deja de ver los juegos a prueba (su partida queda en su navegador por si vuelve).`)) return;
      try { await fb.quitaBeta(u); aviso = `${nombre(u)} ya no es beta tester.`; }
      catch (err) { aviso = "No se pudo: " + (permiso(err) ? "las reglas no lo permiten (¿están publicadas?)" : (err && err.message || err)); }
      pinta(); return;
    }
    // el cálculo tarda un segundo: primero se pinta el «Calculando…»
    if ("preparaCierre" in ds) { prep = { calculando: true }; pinta(); setTimeout(() => { preparaCierre(datos, false); pinta(); }, 30); return; }
    if ("escribeCierre" in ds) { escribeElCierre(); return; }
    if ("exigeVersion" in ds) {
      if (!confirm(`¿Exigir la versión ${ctx.ver}? Toda pestaña de Juegos más vieja quedará tapada hasta recargar.`)) return;
      try { await fb.exigeVersion(ctx.ver); aviso = `Versión mínima: ${ctx.ver}.`; } catch (err) { aviso = "No se pudo: " + (permiso(err) ? "las reglas no lo permiten (¿están publicadas?)" : (err && err.message || err)); }
      pinta(); return;
    }
    if ("recalcula" in ds) { recalcula(); return; }
    if ("rehaceCierre" in ds && recalculo && recalculo.full) { const full = recalculo.full; prep = { calculando: true }; pinta(); setTimeout(() => { preparaCierre(full, true); pinta(); }, 30); return; }
    if (ds.cuentaMonedas) { cuenta = ds.cuentaMonedas; pestaña = "monedas"; pinta(); return; }
    if (ds.quitaveto) { if (confirm(`¿Quitar el veto a ${nombre(ds.quitaveto)}?`)) fb.quitaVeto(ds.quitaveto).catch(err => alert(err && err.message || err)); return; }
  }
  function alEnviar(e) {
    const f = e.target.closest("form[data-form]");
    if (!f) return;
    e.preventDefault();
    if (f.dataset.form === "ajuste") aplicaAjuste();
    if (f.dataset.form === "suspende") aplicaSuspension(cuenta, host.querySelector("#admDur").value, host.querySelector("#admMotivoS").value.trim());
  }
  /* El buscador repinta mientras se escribe (pinta() conserva el foco). */
  function alEscribir(e) { if (e.target.id === "admBusca" || e.target.id === "admFiltroPriv") pinta(); }

  return { montar, destruir };
}
