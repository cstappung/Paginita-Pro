"use strict";
/* ============================================================
   Viajes — dividir una boleta: el editor por pasos (foto → ítems →
   quién consumió qué → propina y cuenta) y la página de una boleta
   suelta.

   Sirve para tres cosas con el mismo código:
   - un gasto de un viaje (`editorBoleta(tid)`), con sus personas;
   - una boleta suelta (`editorBoleta(null)`), con gente que se agrega
     aquí mismo: al guardar crea un «viaje» con meta.tipo = "boleta", así
     el enlace, los saldos y los pagos funcionan igual;
   - volver a abrir cualquiera de las dos (`{ gasto }`).

   En el paso de asignar se elige a una persona y se tocan sus ítems, y no
   al revés: con ocho personas, ocho botones por ítem no caben en un
   teléfono.
   ============================================================ */
import * as C from "./calc.js";
import * as B from "./boleta.js";
import * as M from "./monedas.js";
import * as fb from "./fb-viajes.js";
import { abrirImagen, fotoParaGuardar, leerFotos, MAX_FOTOS } from "./lector.js";
import { S, modelo, tasaSugerida, monedasDelViaje, ir } from "./estado.js";
import { esc, $, $$, modal, confirmar, aviso, fallo, avatar, nombreHtml, plata, copiar, compartir } from "./ui.js";
import { opcionesMoneda, formularioPersona, formularioGasto, invitar } from "./formularios.js";

const PASOS = ["Foto", "Ítems", "Quién", "Cuenta"];
const PCTS = [0, 10, 12, 15, 20];
const TODOS = "*";
const nPct = v => String(v).replace(".", ",");
const leePct = t => { const x = Number(String(t).replace(/[\s%]/g, "").replace(",", ".")); return x >= 0 && x <= 100 ? Math.round(x * 100) / 100 : NaN; };

/* ---------- borrador ----------
   En el teléfono, abrir la cámara puede cerrar la página por falta de
   memoria, y una boleta a medio repartir no se puede perder por eso. */
const claveBorrador = tid => `viajes.boleta.${S.user.uid}.${tid || "suelta"}`;
const leeBorrador = tid => { try { const b = JSON.parse(localStorage.getItem(claveBorrador(tid))); return b && Date.now() - b.at < 3 * 864e5 ? b : null; } catch (e) { return null; } };
const borraBorrador = tid => { try { localStorage.removeItem(claveBorrador(tid)); } catch (e) { /* */ } };
function guardaBorrador(tid, d) {
  const pone = x => localStorage.setItem(claveBorrador(tid), JSON.stringify(Object.assign({ at: Date.now() }, x)));
  try { pone(d); } catch (e) { try { pone(Object.assign({}, d, { recibo: null })); } catch (e2) { /* sin espacio */ } }
}

/* Nombres de otros viajes y boletas, los más repetidos primero: casi
   siempre se sale con la misma gente. */
function conocidos() {
  const n = new Map();
  for (const tid of Object.keys(S.viajes)) {
    const m = modelo(tid);
    if (m) for (const p of m.personas) if (p.uid !== S.user.uid) n.set(p.nombre, (n.get(p.nombre) || 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1]).map(x => x[0]);
}

export function editorBoleta(tid, { gasto = null } = {}) {
  const m = tid ? modelo(tid) : null;
  if (tid && !m) return;
  const vieja = gasto ? B.deGasto(gasto) : null;
  if (gasto && !vieja) return formularioGasto(tid, gasto);

  const monedaDef = m ? m.base : (() => { try { return localStorage.getItem("viajes.monedaBoleta") || "CLP"; } catch (e) { return "CLP"; } })();
  let personas = m ? m.personas.map(p => ({ ...p })) : [{ id: "yo", nombre: S.user.name.slice(0, 60), uid: S.user.uid, color: fb.COLORES[0] }];
  const E = {
    b: vieja || B.nuevaBoleta(monedaDef, C.hoyISO()),
    paso: vieja ? 2 : 0,
    quien: m && !m.yo && personas[0] ? personas[0].id : m ? m.yo : "yo",
    pagador: "", pv: {}, tasa: gasto ? gasto.tasa : null,
    imgs: [], recibo: undefined, reciboViejo: null, leyendo: false, aviso: "", propDe: null
  };
  E.pagador = E.quien || "";
  if (vieja) {
    E.pagador = vieja.pagador || Object.keys(gasto.pagan)[0];
    if (E.pagador === "varios") for (const [p, n] of Object.entries(gasto.pagan)) E.pv[p] = M.aTexto(n, gasto.moneda);
    /* El menú de propina general usa `pagador` aparte; no va dentro de la boleta. */
    delete E.b.pagador;
    if (gasto.recibo) fb.leerRecibo(tid, gasto.id).then(d => { if (d && /^data:image\//.test(d)) { E.reciboViejo = d; pinta(); } }).catch(() => {});
  }
  /* Una boleta suelta sin pagos puede corregir su moneda: el «viaje» la sigue. */
  const cambiaBase = !!(gasto && m.meta.tipo === "boleta" && !m.gastos.some(g => g.tipo === "pago"));
  const conv = () => !!m && !cambiaBase && E.b.moneda !== m.base;
  const $n = n => plata(n, E.b.moneda);
  const persona = id => personas.find(p => p.id === id);
  const nombre = id => (persona(id) || { nombre: "Alguien" }).nombre;
  const yaNo = () => { for (const it of E.b.items) it.p = it.p.filter(persona); for (const p of Object.keys(E.b.prop.por)) if (!persona(p)) delete E.b.prop.por[p]; };
  yaNo();

  let guardado = false;
  const md = modal(`
    <div class="md-cab"><h3 id="bTit"></h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="b-pasos" id="bPasos">${PASOS.map((p, i) => `<button type="button" data-paso="${i}"><i>${i + 1}</i><span>${p}</span></button>`).join("")}</div>
    <div class="md-cuerpo" id="bCuerpo"></div>
    <div class="md-pie" id="bPie"></div>`, {
    ancho: 600, clase: "md-boleta",
    alCerrar: () => { if (!guardado && !gasto && E.b.items.length) aviso("La boleta quedó a medias: sigue cuando quieras.", { ms: 5000 }); }
  });
  const caja = md.caja, el = id => $("#" + id, caja), cuerpo = el("bCuerpo");
  const recuerda = () => { if (!gasto && E.b.items.length) guardaBorrador(tid, { b: E.b, paso: E.paso, personas: m ? null : personas, pagador: E.pagador, pv: E.pv, recibo: E.recibo || null }); };

  /* ---------- pasos ---------- */
  const puede = i => i === 0 ? !gasto : i === 1 || E.b.items.some(it => it.m > 0);
  function ve(i) {
    if (E.leyendo || !puede(i)) return;
    E.b.items = E.b.items.filter(it => it.m > 0 || i <= 1);
    E.paso = i; E.propDe = null;
    pinta(); cuerpo.scrollTop = 0;
  }
  el("bPasos").onclick = e => { const b = e.target.closest("[data-paso]"); if (b) ve(+b.dataset.paso); };

  function pinta() {
    if (!caja.isConnected) return;
    el("bTit").textContent = gasto ? "Editar boleta" : tid ? "Boleta del viaje" : "Dividir una boleta";
    $$("[data-paso]", caja).forEach(b => { const i = +b.dataset.paso; b.className = i === E.paso ? "on" : i < E.paso ? "ya" : ""; b.disabled = E.leyendo || !puede(i); });
    [pasoFoto, pasoItems, pasoQuien, pasoCuenta][E.paso]();
    recuerda();
  }
  const pie = (msj, atras, sigue, texto, listo = true) => {
    el("bPie").innerHTML = `<div class="cuadre" id="bMsj">${msj}</div>
      <button class="btn2" id="bAtras">${atras === null ? "Cancelar" : "← Atrás"}</button>
      ${texto ? `<button class="btn" id="bSigue"${listo ? "" : " disabled"}>${texto}</button>` : ""}`;
    el("bAtras").onclick = () => (atras === null ? md.cerrar() : ve(atras));
    if (texto) el("bSigue").onclick = sigue;
  };

  /* ---------- 1. foto ---------- */
  function pasoFoto() {
    const tactil = window.matchMedia("(pointer: coarse)").matches;
    const bor = !gasto && !E.b.items.length ? leeBorrador(tid) : null;
    cuerpo.innerHTML = E.leyendo ? `
      <div class="b-leyendo">${E.imgs.length ? `<div class="b-foto-lee"><img src="${esc(E.recibo || "")}" alt=""><span></span></div>` : ""}
        <b id="bLee">Leyendo la boleta…</b><div class="pres"><span id="bLeeP" style="width:0"></span></div>
        <p class="pista">Toma unos segundos. La primera vez puede demorar un poco más.</p></div>` : `
      ${bor ? `<div class="banner b-bor"><span>Tienes una boleta a medias${bor.b.desc ? ` de <b translate="no">${esc(bor.b.desc)}</b>` : ""} (${bor.b.items.length} ${bor.b.items.length === 1 ? "ítem" : "ítems"}).</span>
        <span class="acciones" style="margin:0"><button class="btn" id="bSeguir">Seguir</button><button class="lnk" id="bDescarta">Descartar</button></span></div>` : ""}
      ${E.aviso ? `<div class="b-aviso">${esc(E.aviso)}</div>` : ""}
      <div class="b-fotos">
        ${tactil ? '<label class="b-foto"><span>📷</span><b>Tomar foto</b><small>Con la cámara</small><input type="file" accept="image/*" capture="environment" data-foto hidden></label>' : ""}
        <label class="b-foto" id="bSuelta"><span>🖼️</span><b>Subir imagen</b><small>${tactil ? "De tu galería" : "O arrástrala o pégala aquí"}</small><input type="file" accept="image/*" multiple data-foto hidden></label>
      </div>
      <ul class="b-tips"><li>Con buena luz, estirada y de frente.</li><li>Si es muy larga, sube hasta ${MAX_FOTOS} fotos juntas, en orden.</li><li>Después puedes corregir lo que haga falta.</li></ul>
      <button class="btn2 ancho" id="bMano">✍️ Escribir los ítems a mano</button>`;
    pie("", null, null, "");
    if (E.leyendo) return;
    if (bor) {
      el("bSeguir").onclick = () => {
        E.b = bor.b; if (bor.personas) personas = bor.personas;
        E.pagador = bor.pagador; E.pv = bor.pv || {}; E.recibo = bor.recibo || undefined; yaNo();
        ve(Math.min(3, Math.max(1, bor.paso)));
      };
      el("bDescarta").onclick = () => { borraBorrador(tid); pinta(); };
    }
    $$("[data-foto]", caja).forEach(i => i.onchange = () => recibe([...i.files]));
    el("bMano").onclick = () => { if (!E.b.items.length) E.b.items.push({ d: "", q: 1, m: 0, p: [] }); E.paso = 1; pinta(); const i = $("[data-d]", caja); if (i) i.focus(); };
    const z = el("bSuelta");
    z.ondragover = e => { e.preventDefault(); z.classList.add("encima"); };
    z.ondragleave = () => z.classList.remove("encima");
    z.ondrop = e => { e.preventDefault(); recibe([...e.dataTransfer.files]); };
  }
  caja.addEventListener("paste", e => { const f = [...((e.clipboardData && e.clipboardData.files) || [])]; if (E.paso === 0 && f.length) recibe(f); });
  caja.tabIndex = -1; caja.focus({ preventScroll: true });

  async function recibe(files) {
    files = files.filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
    if (!files.length || E.leyendo) return;
    E.aviso = "";
    let nuevas;
    try { nuevas = await Promise.all(files.map(abrirImagen)); } catch (e) { E.aviso = e.message; E.paso = 0; pinta(); return; }
    const antes = E.imgs;
    E.imgs = [...antes, ...nuevas].slice(0, MAX_FOTOS);
    if (antes.length + nuevas.length > MAX_FOTOS) aviso(`Se usan las primeras ${MAX_FOTOS} fotos.`);
    E.recibo = fotoParaGuardar(E.imgs) || undefined;
    E.leyendo = true; E.paso = 0; pinta();
    try {
      const { lectura, cuadra } = await leerFotos(E.imgs, E.b.moneda, (t, f) => {
        const a = el("bLee"), p = el("bLeeP");
        if (a) a.textContent = t;
        if (p) { p.parentElement.classList.toggle("sinfin", f === null); p.style.width = f === null ? "" : Math.round(f * 100) + "%"; }
      });
      const nueva = B.deLectura(lectura, E.b.moneda, C.hoyISO());
      E.b = Object.assign(nueva, { desc: nueva.desc || E.b.desc, prop: E.b.prop });
      E.tasa = null; E.paso = 1;
      E.aviso = cuadra ? "" : nueva.items.some(it => it.duda) ? "Algunos precios no se leyeron bien: compara los marcados con la boleta." : "Compara los ítems con la boleta: puede faltar alguno o haber un precio mal leído.";
    } catch (e) { E.aviso = e.message || "No se pudo leer la foto."; E.imgs = antes; if (E.b.items.length) E.paso = 1; }
    E.leyendo = false; pinta();
  }

  /* ---------- 2. ítems ---------- */
  function pasoItems() {
    const b = E.b, foto = E.recibo || (E.recibo === undefined && E.reciboViejo);
    cuerpo.innerHTML = `
      ${E.aviso ? `<div class="b-aviso">${esc(E.aviso)}</div>` : ""}
      <div class="b-datos">${foto ? `<button type="button" class="b-mini" id="bVer" title="Ver la foto"><img src="${esc(foto)}" alt="Ver la foto"></button>` : ""}
        <div class="b-datos-c"><input class="inp grande" id="bDesc" maxlength="80" placeholder="¿De dónde es? (ej.: Liguria)" autocomplete="off" translate="no">
          <div class="b-fila2"><input type="date" class="inp" id="bFecha" aria-label="Fecha"><select class="inp" id="bMon" aria-label="Moneda">${opcionesMoneda(b.moneda, m ? monedasDelViaje(m) : ["CLP", "USD", "EUR", "ARS", "BRL", "PEN"])}</select></div></div></div>
      <div class="b-lista">${b.items.map((it, i) => `<div class="b-ed${it.duda ? " duda" : ""}">
        <input class="inp b-q" data-q="${i}" inputmode="numeric" aria-label="Cantidad" value="${it.q || 1}">
        <input class="inp" data-d="${i}" maxlength="60" placeholder="Ítem" aria-label="Ítem" value="${esc(it.d)}" translate="no" autocomplete="off">
        <input class="inp num" data-m="${i}" inputmode="decimal" placeholder="0" aria-label="Precio" value="${it.m ? esc(M.aTexto(it.m, b.moneda)) : ""}">
        <button type="button" class="x" data-x="${i}" aria-label="Quitar ítem">✕</button></div>`).join("")}</div>
      <div class="acciones"><button type="button" class="btn2 chico" id="bMas">＋ Agregar ítem</button>
        ${gasto || E.imgs.length >= MAX_FOTOS ? "" : `<label class="btn2 chico archivo">📷 ${E.imgs.length ? "Sumar otra foto" : "Leer una foto"}<input type="file" accept="image/*" multiple id="bOtra" hidden></label>`}</div>
      <p class="pista">El precio es el de la línea completa: 3 cervezas a $3.000 son $9.000.</p>
      <div class="b-cierre">
        <label>Descuento<input class="inp num" id="bDcto" inputmode="decimal" placeholder="0" value="${b.dcto ? esc(M.aTexto(b.dcto, b.moneda)) : ""}"></label>
        <label>Envío u otros cargos<input class="inp num" id="bCargo" inputmode="decimal" placeholder="0" value="${b.cargo ? esc(M.aTexto(b.cargo, b.moneda)) : ""}"></label>
        <label>Total de la boleta, sin propina<input class="inp num" id="bImp" inputmode="decimal" placeholder="opcional" value="${b.impreso ? esc(M.aTexto(b.impreso, b.moneda)) : ""}"></label>
      </div>
      <div id="bCuadra"></div>`;
    el("bDesc").value = b.desc; el("bFecha").value = b.fecha;
    pie("", gasto ? null : 0, () => ve(2), "Asignar ítems →");
    const lee = t => { const x = M.leerMonto(t, b.moneda); return Number.isFinite(x) ? M.aMenor(x, b.moneda) : 0; };
    const cuadra = () => {
      const c = B.calcularBoleta(b), dif = b.impreso ? b.impreso - c.neto : 0;
      const ok = c.sumaItems > 0 && c.neto > 0;
      el("bCuadra").innerHTML = !c.sumaItems ? "" : !dif || !b.impreso ? `<div class="b-suma ok"><span>${b.impreso ? "✓ Suma lo mismo que la boleta" : "Total sin propina"}</span><b>${$n(c.neto)}</b></div>`
        : `<div class="b-suma mal"><span>Los ítems suman <b>${$n(c.neto)}</b> y la boleta dice <b>${$n(b.impreso)}</b>. ${dif > 0 ? `Faltan ${$n(dif)}` : `Sobran ${$n(-dif)}`}: revisa si hay un ítem mal leído.</span>
          <button type="button" class="lnk" id="bDif">${dif > 0 ? "Anotarlo como otro cargo" : "Anotarlo como descuento"}</button></div>`;
      if (el("bDif")) el("bDif").onclick = () => {
        /* Primero se achica lo contrario, para no dejar un cargo y un descuento a la vez. */
        let d = dif;
        if (d > 0) { const x = Math.min(d, b.dcto); b.dcto -= x; b.cargo += d - x; } else { d = -d; const x = Math.min(d, b.cargo); b.cargo -= x; b.dcto += d - x; }
        pinta();
      };
      if (b.impreso && !dif) for (const it of b.items) delete it.duda;      // si suma, ya no hay nada que revisar
      $$(".b-ed", cuerpo).forEach((f, i) => f.classList.toggle("duda", !!b.items[i].duda));
      el("bSigue").disabled = !ok; el("bMsj").textContent = c.sumaItems && !ok ? c.error : ""; el("bMsj").className = "cuadre mal";
      $$("[data-paso]", caja).forEach(x => { x.disabled = !puede(+x.dataset.paso); });
      recuerda();
    };
    const oye = (sel, f) => $$(sel, cuerpo).forEach(i => i.oninput = () => { f(i); cuadra(); });
    oye("[data-d]", i => { b.items[+i.dataset.d].d = i.value; });
    oye("[data-q]", i => { b.items[+i.dataset.q].q = Math.min(999, Math.max(1, parseInt(i.value, 10) || 1)); });
    oye("[data-m]", i => { const it = b.items[+i.dataset.m]; it.m = Math.max(0, lee(i.value)); delete it.duda; });
    oye("#bDcto", i => { b.dcto = Math.max(0, lee(i.value)); });
    oye("#bCargo", i => { b.cargo = Math.max(0, lee(i.value)); });
    oye("#bImp", i => { b.impreso = Math.max(0, lee(i.value)); });
    oye("#bDesc", i => { b.desc = i.value; });
    oye("#bFecha", i => { b.fecha = i.value || C.hoyISO(); });
    el("bMon").onchange = () => {
      /* Los montos escritos valen lo mismo en la otra moneda: 12,50 sigue siendo 12,50. */
      const de = b.moneda, a = el("bMon").value, x = n => M.aMenor(M.deMenor(n, de), a);
      b.moneda = a; E.tasa = null;
      for (const it of b.items) it.m = x(it.m);
      b.dcto = x(b.dcto); b.cargo = x(b.cargo); b.impreso = x(b.impreso);
      if (b.prop.t === "monto") b.prop.v = x(b.prop.v);
      for (const p of Object.values(b.prop.por)) if (p.t === "monto") p.v = x(p.v);
      pinta();
    };
    $$("[data-x]", cuerpo).forEach(x => x.onclick = () => { b.items.splice(+x.dataset.x, 1); pinta(); });
    el("bMas").onclick = () => {
      if (b.items.length >= B.MAX_ITEMS) { aviso(`Hasta ${B.MAX_ITEMS} ítems por boleta.`); return; }
      b.items.push({ d: "", q: 1, m: 0, p: [] }); pinta(); $$("[data-d]", cuerpo).pop().focus();
    };
    if (el("bOtra")) el("bOtra").onchange = async e => {
      const f = [...e.target.files];
      if (b.items.some(it => it.p.length) && !await confirmar("¿Leer la boleta de nuevo?", "Se vuelve a leer con todas las fotos y se pierde lo que ya asignaste.", { si: "Leer de nuevo" })) return;
      recibe(f);
    };
    if (el("bVer")) el("bVer").onclick = () => modal(`<div class="b-zoom"><img src="${esc(foto)}" alt=""></div><div class="md-pie"><button class="btn2" data-cerrar>Cerrar</button></div>`, { ancho: 900 });
    cuadra();
  }

  /* ---------- 3. quién consumió qué ---------- */
  async function agregar(nom) {
    nom = nom.trim().slice(0, 60);
    if (!nom) return;
    const ya = personas.find(p => p.nombre.toLowerCase() === nom.toLowerCase());
    if (ya) { E.quien = ya.id; pinta(); return; }
    const p = { nombre: nom, color: fb.COLORES[personas.length % fb.COLORES.length] };
    if (tid) {
      try { p.id = await fb.agregarPersona(tid, { ...p }); fb.actividad(tid, S.user, `agregó a ${nom}`, "persona"); }
      catch (e) { fallo("No se pudo agregar", e); return; }
    } else p.id = "n" + Date.now().toString(36) + personas.length;
    personas.push(p); E.quien = p.id; pinta();
  }
  function pasoQuien() {
    const b = E.b, c = B.calcularBoleta(b);
    if (E.quien !== TODOS && !persona(E.quien)) E.quien = personas[0] ? personas[0].id : TODOS;
    const sug = tid ? [] : conocidos().filter(n => !personas.some(p => p.nombre.toLowerCase() === n.toLowerCase())).slice(0, 8);
    const faltan = c.sinAsignar.length;
    const y = cuerpo.scrollTop, barra = el("bGente"), x = barra ? barra.scrollLeft : 0;
    cuerpo.innerHTML = `
      <div class="b-barra">
        <div class="b-gente" id="bGente">
          ${personas.map(p => `<button type="button" class="b-per${E.quien === p.id ? " on" : ""}" data-per="${esc(p.id)}" aria-pressed="${E.quien === p.id}">${avatar(p, 38)}<span translate="no">${esc(p.nombre)}</span><small>${c.consumo[p.id] ? $n(c.consumo[p.id]) : "—"}</small></button>`).join("")}
          <button type="button" class="b-per${E.quien === TODOS ? " on" : ""}" data-per="${TODOS}" aria-pressed="${E.quien === TODOS}"><span class="av b-todos">👥</span><span>Todos</span><small>compartido</small></button>
        </div>
        <form class="b-nueva" id="bNueva"><input class="inp" id="bNom" maxlength="60" placeholder="＋ Agregar a alguien" autocomplete="off" enterkeyhint="done" translate="no"><button class="btn2">Agregar</button></form>
        ${sug.length ? `<div class="b-sug">${sug.map(n => `<button type="button" class="chip-p varios" data-sug="${esc(n)}">＋ <span translate="no">${esc(n)}</span></button>`).join("")}</div>` : ""}
        <p class="b-guia">${E.quien === TODOS ? "Toca lo que <b>compartieron todos</b>." : `Toca lo que consumió <b translate="no">${esc(nombre(E.quien))}</b>.`} <span class="pista">Si un ítem es de varios, se divide en partes iguales.</span>
          ${!tid && persona(E.quien) && E.quien !== "yo" ? '<button type="button" class="lnk" id="bQuita">Quitar de la lista</button>' : ""}</p>
      </div>
      <div class="b-items">${b.items.map((it, i) => {
        const mio = E.quien === TODOS ? it.p.length === personas.length : it.p.includes(E.quien);
        return `<div class="b-it${mio ? " mio" : ""}${it.p.length ? "" : " nadie"}">
          <button type="button" class="b-it-b" data-it="${i}" aria-pressed="${mio}"><span class="chk${mio ? " on" : ""}">${mio ? "✓" : ""}</span>
            <span class="b-it-n"><span translate="no">${it.q > 1 ? `<b>${it.q}×</b> ` : ""}${esc(it.d || "Ítem")}</span>
              <span class="b-it-p">${it.p.length ? (it.p.length === personas.length && it.p.length > 2 ? "<small>todos</small>" : it.p.map(p => avatar(persona(p), 20)).join("")) + (it.p.length > 1 ? `<small>${$n(Math.round(it.m / it.p.length))} c/u</small>` : "") : "<small>sin asignar</small>"}</span></span>
            <b class="b-it-m">${$n(it.m)}</b></button>
          ${it.q > 1 && it.q <= 20 ? `<button type="button" class="lnk b-sep" data-sep="${i}">Separar en ${it.q}</button>` : ""}</div>`;
      }).join("")}</div>
      ${faltan && personas.length > 1 ? `<button type="button" class="btn2 ancho" id="bResto">👥 Repartir entre todos lo que falta (${$n(c.falta)})</button>` : ""}`;
    pie(faltan ? `Falta${faltan > 1 ? "n" : ""} ${faltan} ${faltan > 1 ? "ítems" : "ítem"} por asignar` : "✓ Todo asignado", 1, () => ve(3), "Propina y cuenta →", !faltan);
    el("bMsj").className = "cuadre " + (faltan ? "mal" : "ok");
    el("bGente").scrollLeft = x; cuerpo.scrollTop = y;
    $$("[data-per]", cuerpo).forEach(a => a.onclick = () => { E.quien = a.dataset.per; pinta(); });
    $$("[data-sug]", cuerpo).forEach(a => a.onclick = () => agregar(a.dataset.sug));
    el("bNueva").onsubmit = async e => { e.preventDefault(); if (!el("bNom").value.trim()) return; await agregar(el("bNom").value); if (el("bNom")) el("bNom").focus(); el("bGente").scrollLeft = 1e5; };
    $$("[data-it]", cuerpo).forEach(a => a.onclick = () => {
      const it = b.items[+a.dataset.it];
      if (E.quien === TODOS) it.p = it.p.length === personas.length ? [] : personas.map(p => p.id);
      else it.p = it.p.includes(E.quien) ? it.p.filter(p => p !== E.quien) : [...it.p, E.quien];
      pinta();
    });
    $$("[data-sep]", cuerpo).forEach(a => a.onclick = () => { b.items = B.separarItem(b.items, +a.dataset.sep); pinta(); });
    if (el("bQuita")) el("bQuita").onclick = () => { personas = personas.filter(p => p.id !== E.quien); if (E.pagador === E.quien) E.pagador = "yo"; yaNo(); pinta(); };
    if (el("bResto")) el("bResto").onclick = () => { for (const it of b.items) if (!it.p.length) it.p = personas.map(p => p.id); pinta(); };
  }

  /* ---------- 4. propina, quién pagó y la cuenta ---------- */
  const pagos = c => {
    if (E.pagador === "cadauno") return { ok: c.ok, pagan: { ...c.deben }, falta: 0 };
    if (E.pagador !== "varios") return C.calcularPagan(persona(E.pagador) ? E.pagador : "", c.total, E.b.moneda);
    return C.calcularPagan(Object.fromEntries(Object.entries(E.pv).filter(([p]) => persona(p)).map(([p, t]) => [p, M.leerMonto(t, E.b.moneda) || 0])), c.total, E.b.moneda);
  };
  function pasoCuenta() {
    const b = E.b, P = b.prop, c = B.calcularBoleta(b), y = cuerpo.scrollTop;
    const otro = P.t === "pct" && !PCTS.includes(P.v);
    const cv = conv();
    if (cv && !(E.tasa > 0)) E.tasa = tasaSugerida(m, b.moneda);
    const suya = p => { const x = P.por[p]; return !x ? (P.t === "pct" ? nPct(P.v || 0) + " %" : "igual que todos") : x.t === "monto" ? "monto fijo" : x.v ? nPct(x.v) + " %" : "sin propina"; };
    const quienes = personas.filter(p => c.consumo[p.id] || c.propina[p.id]);
    cuerpo.innerHTML = `
      <div class="sec-t" style="margin-top:0">Propina para todos</div>
      <div class="seg b-seg" id="bProp">${PCTS.map(v => `<button type="button" data-pct="${v}" class="${P.t === "pct" && P.v === v ? "on" : ""}">${v ? v + " %" : "Sin"}</button>`).join("")}<button type="button" data-pct="otro" class="${otro ? "on" : ""}">Otro %</button><button type="button" data-pct="monto" class="${P.t === "monto" ? "on" : ""}">Monto</button></div>
      ${otro || P.t === "monto" ? `<label class="b-otra">${otro ? "Porcentaje" : "Propina total de la mesa"}<input class="inp num" id="bPropV" inputmode="decimal" value="${esc(P.t === "monto" ? (P.v ? M.aTexto(P.v, b.moneda) : "") : P.v === null ? "" : nPct(P.v))}" placeholder="0"></label>` : ""}
      <p class="pista b-prop-p">Se calcula sobre lo que consumió cada uno. Toca la propina de alguien para cambiársela solo a esa persona.</p>
      <div class="filas" id="bPersonas">${quienes.map(p => `<div class="fila b-cta">${avatar(p, 30)}<span class="b-cta-n"><span class="fn" translate="no">${esc(p.nombre)}</span>
          <small>Consumo <span data-con="${esc(p.id)}"></span></small></span>
          <button type="button" class="b-prop-b${P.por[p.id] ? " propia" : ""}" data-prop="${esc(p.id)}" title="Cambiar su propina"><small data-suya="${esc(p.id)}">${suya(p.id)}</small><span data-pro="${esc(p.id)}"></span></button>
          <b class="prev" data-tot="${esc(p.id)}"></b></div>
        ${E.propDe === p.id ? `<div class="b-prop-ed">
          <button type="button" class="chip-p varios${P.por[p.id] ? "" : " on"}" data-pp="igual">Igual que todos</button>${[0, 5, 10, 15, 20].map(v => `<button type="button" class="chip-p varios${P.por[p.id] && P.por[p.id].t === "pct" && P.por[p.id].v === v ? " on" : ""}" data-pp="${v}">${v ? v + " %" : "Sin propina"}</button>`).join("")}
          <label>o un monto<input class="inp num" id="bPropM" inputmode="decimal" placeholder="0" value="${P.por[p.id] && P.por[p.id].t === "monto" ? esc(M.aTexto(P.por[p.id].v, b.moneda)) : ""}"></label></div>` : ""}`).join("")}</div>
      <div class="b-total"><span>Consumo <b>${$n(c.neto)}</b></span><span>Propina <b id="bTp"></b></span><span class="gr">Total <b id="bTt"></b></span></div>
      ${cv ? `<div class="tasa"><span>1 ${b.moneda} =</span><input class="inp" id="bTasa" inputmode="decimal" value="${E.tasa ? String(E.tasa).replace(".", ",") : ""}" placeholder="?"><span>${m.base}</span><span class="equiv" id="bEq"></span></div>` : ""}
      <div class="sec-t">¿Quién pagó?</div>
      <div class="chips" id="bPaga">${personas.map(p => `<button type="button" class="chip-p${E.pagador === p.id ? " on" : ""}" data-pid="${esc(p.id)}">${avatar(p, 22)}<span translate="no">${esc(p.nombre)}</span></button>`).join("")}
        <button type="button" class="chip-p varios${E.pagador === "varios" ? " on" : ""}" data-pid="varios">👥 Varios</button><button type="button" class="chip-p varios${E.pagador === "cadauno" ? " on" : ""}" data-pid="cadauno">🙋 Cada uno lo suyo</button></div>
      ${E.pagador === "varios" ? `<div class="filas">${personas.map(p => `<label class="fila">${avatar(p, 26)}<span class="fn" translate="no">${esc(p.nombre)}</span><input class="inp num" data-pv="${esc(p.id)}" inputmode="decimal" placeholder="0" value="${esc(E.pv[p.id] || "")}"></label>`).join("")}</div>` : ""}`;
    pie("", 2, guardar, gasto ? "Guardar" : tid ? "Agregar al viaje" : "Guardar y compartir");
    /* Los números se refrescan solos, sin repintar: repintar mientras se
       escribe la propina cerraba el teclado del celular. */
    const numeros = () => {
      const c = B.calcularBoleta(b), pg = pagos(c);
      for (const [k, mapa] of [["con", c.consumo], ["pro", c.propina], ["tot", c.deben]]) $$(`[data-${k}]`, cuerpo).forEach(s => { s.innerHTML = $n(mapa[s.dataset[k]] || 0); });
      $$("[data-suya]", cuerpo).forEach(s => { const id = s.dataset.suya; s.textContent = suya(id); s.parentNode.classList.toggle("propia", !!P.por[id]); });
      const abierta = E.propDe && P.por[E.propDe];
      $$("[data-pp]", cuerpo).forEach(a => a.classList.toggle("on", a.dataset.pp === "igual" ? !abierta : !!abierta && abierta.t === "pct" && abierta.v === +a.dataset.pp));
      el("bTp").innerHTML = $n(c.totalPropina); el("bTt").innerHTML = $n(c.total);
      if (el("bEq")) el("bEq").textContent = E.tasa > 0 ? "≈ " + M.formato(Math.round(M.deMenor(c.total, b.moneda) * E.tasa * 10 ** M.decimales(m.base)), m.base) : "";
      let msj = "", ok = false;
      if (!c.ok) msj = c.error || "Revisa los montos";
      else if (cv && !(E.tasa > 0)) msj = "Falta el tipo de cambio";
      else if (!pg.ok) msj = E.pagador === "varios" ? (pg.falta > 0 ? `Falta anotar quién pagó ${M.formato(pg.falta, b.moneda)}` : `Lo pagado se pasa en ${M.formato(-pg.falta, b.moneda)}`) : "Elige quién pagó";
      else ok = true;
      el("bMsj").textContent = msj; el("bMsj").className = "cuadre" + (ok ? "" : " mal"); el("bSigue").disabled = !ok;
      recuerda();
    };
    const lee = t => { const x = M.leerMonto(t, b.moneda); return x > 0 ? M.aMenor(x, b.moneda) : 0; };
    cuerpo.scrollTop = y;
    el("bProp").onclick = e => {
      const a = e.target.closest("[data-pct]"); if (!a) return;
      const v = a.dataset.pct;
      /* `null` = «otro» todavía sin escribir (cuenta como 0). */
      if (v === "otro") Object.assign(P, { t: "pct", v: null }); else if (v === "monto") Object.assign(P, { t: "monto", v: c.totalPropina }); else Object.assign(P, { t: "pct", v: +v });
      pinta(); if (el("bPropV")) { el("bPropV").focus(); el("bPropV").select(); }
    };
    if (el("bPropV")) el("bPropV").oninput = () => { const t = el("bPropV").value; P.v = P.t === "monto" ? lee(t) : t.trim() ? leePct(t) || 0 : null; numeros(); };
    $$("[data-prop]", cuerpo).forEach(a => a.onclick = () => { E.propDe = E.propDe === a.dataset.prop ? null : a.dataset.prop; pinta(); });
    $$("[data-pp]", cuerpo).forEach(a => a.onclick = () => { if (a.dataset.pp === "igual") delete P.por[E.propDe]; else P.por[E.propDe] = { t: "pct", v: +a.dataset.pp }; E.propDe = null; pinta(); });
    if (el("bPropM")) el("bPropM").oninput = () => { const t = el("bPropM").value.trim(); if (t) P.por[E.propDe] = { t: "monto", v: lee(t) }; else delete P.por[E.propDe]; numeros(); };
    el("bPaga").onclick = e => { const a = e.target.closest("[data-pid]"); if (a) { E.pagador = a.dataset.pid; pinta(); } };
    $$("[data-pv]", cuerpo).forEach(i => i.oninput = () => { E.pv[i.dataset.pv] = i.value; numeros(); });
    if (el("bTasa")) el("bTasa").oninput = () => { const x = Number(el("bTasa").value.replace(/\s/g, "").replace(",", ".")); E.tasa = x > 0 ? x : null; numeros(); };
    if (cv && !S.tasasHoy) M.tasasDeHoy().then(t => { S.tasasHoy = t; if (!(E.tasa > 0) && E.paso === 3) pinta(); }).catch(() => {});
    numeros();
  }

  /* ---------- guardar ---------- */
  async function guardar() {
    const b = E.b;
    if (b.prop.v === null) b.prop.v = 0;
    const c = B.calcularBoleta(b), pg = pagos(c);
    if (!c.ok || !pg.ok) return;
    const boton = el("bSigue"); boton.disabled = true;
    const arma = (b, pagan, deben, pagador) => {
      const entrada = B.aEntrada(b, pagador);
      if (!entrada) throw new Error("la boleta tiene demasiados ítems; júntalos o divídela en dos");
      const g = {
        tipo: "gasto", desc: (b.desc.trim() || "Boleta").slice(0, 120), cat: b.cat, total: c.total, moneda: b.moneda,
        tasa: conv() ? Number(E.tasa) : 1, fecha: b.fecha, pagan, deben, modo: "items", entrada,
        por: gasto ? gasto.por || S.user.uid : S.user.uid, at: gasto ? gasto.at || Date.now() : Date.now()
      };
      if (E.recibo || (gasto && gasto.recibo)) g.recibo = true;
      if (gasto) { if (gasto.nota) g.nota = gasto.nota; g.editadoPor = S.user.uid; g.editado = Date.now(); }
      return g;
    };
    try {
      if (tid) {
        const gid = gasto ? gasto.id : fb.nuevoGastoId(tid), g = arma(b, pg.pagan, c.deben, E.pagador);
        const u = { [`viajes/${tid}/gastos/${gid}`]: g };
        if (cambiaBase) { u[`viajes/${tid}/meta/moneda`] = b.moneda; u[`viajes/${tid}/meta/nombre`] = g.desc.slice(0, 80); }
        await fb.actualizar(u);
        if (E.recibo) await fb.guardarRecibo(tid, gid, E.recibo).catch(e => fallo("La foto no se guardó", e));
        fb.actividad(tid, S.user, `${gasto ? "editó" : "agregó"} la boleta «${g.desc}» (${M.formato(c.total, b.moneda)})`, gasto ? "editar" : "gasto", gid);
        S.ultimaMoneda = Object.assign({}, S.ultimaMoneda, { [tid]: b.moneda });
        aviso(gasto ? "Boleta actualizada" : "Boleta agregada ✓");
      } else {
        const nueva = await fb.crearBoleta({ nombre: (b.desc.trim() || "Boleta").slice(0, 80), moneda: b.moneda }, S.user, personas, ids => {
          const x = Object.fromEntries(Object.entries(ids)), mapa = o => Object.fromEntries(Object.entries(o).map(([p, n]) => [x[p], n]));
          const b2 = { ...b, items: b.items.map(it => ({ ...it, p: it.p.map(p => x[p]) })), prop: { ...b.prop, por: mapa(b.prop.por) } };
          return arma(b2, mapa(pg.pagan), mapa(c.deben), x[E.pagador] || E.pagador);
        }, E.recibo);
        try { localStorage.setItem("viajes.monedaBoleta", b.moneda); } catch (e) { /* */ }
        if (nueva.sinFoto) fallo("La foto no se guardó", nueva.sinFoto);
        ir({ vista: "viaje", tid: nueva.tid });
      }
      if (!gasto) borraBorrador(tid);
      guardado = true; md.cerrar();
    } catch (e) { boton.disabled = false; fallo("No se pudo guardar", e); }
  }

  pinta();
}

/* ---------- el detalle por persona ---------- */
export function detallePersonas(b, m, { editar = false } = {}) {
  const c = B.calcularBoleta(b);
  return Object.entries(c.deben).sort((x, y) => y[1] - x[1]).map(([p, n]) => {
    const suyos = b.items.filter(it => it.m > 0 && it.p.includes(p));
    return `<details class="b-det" data-det="${esc(p)}"><summary>${avatar(m.pmap[p], 32)}<span class="fn">${nombreHtml(m.pmap[p])}${p === m.yo ? ' <i class="tu">tú</i>' : ""}</span><b>${plata(n, b.moneda)}</b></summary>
      ${suyos.map(it => `<div><span translate="no">${it.q > 1 ? it.q + "× " : ""}${esc(it.d)}</span>${it.p.length > 1 ? `<small>entre ${it.p.length}</small>` : ""}<span>${plata(Math.round(it.m / it.p.length), b.moneda)}</span></div>`).join("")}
      ${b.dcto || b.cargo ? `<div><span>${b.dcto && b.cargo ? "Descuento y cargos" : b.dcto ? "Descuento" : "Cargos"}</span><span>${plata((c.consumo[p] || 0) - suyos.reduce((s, it) => s + Math.round(it.m / it.p.length), 0), b.moneda, { signo: true })}</span></div>` : ""}
      ${c.propina[p] ? `<div><span>Propina</span><span>${plata(c.propina[p], b.moneda)}</span></div>` : ""}
      ${editar ? `<div><button class="lnk" data-per="${esc(p)}">✎ Editar nombre y datos</button></div>` : ""}</details>`;
  }).join("");
}
export function textoBoleta(g, b, m) {
  const c = B.calcularBoleta(b), pagan = Object.keys(g.pagan);
  return B.resumenBoleta({ b, nombre: m.nombre, fmt: M.formato, pagadores: pagan, datosPago: p => m.pmap[p] && m.pmap[p].pago, soloDeudas: Object.entries(c.deben).some(([p, n]) => (g.pagan[p] || 0) !== n) });
}

/* ================================================================
   LA PÁGINA DE UNA BOLETA SUELTA
   ================================================================ */
export function vistaBoleta(host, m) {
  const { tid } = m;
  const g = m.gastos.find(x => x.tipo !== "pago"), b = g && B.deGasto(g);
  if (!b) return false;                                  // le borraron o cambiaron la boleta: se ve como un viaje
  const c = B.calcularBoleta(b);
  const deudas = C.simplificar(m.saldos), pagos = m.gastos.filter(x => x.tipo === "pago");
  const pagan = Object.keys(g.pagan);
  host.innerHTML = `
    <div class="vhead"><a href="#/" class="volver">← Mis viajes y boletas</a>
      <div class="vh-main"><span class="vh-emoji">🧾</span>
        <div class="vh-tit"><h1 translate="no">${esc(g.desc)}</h1><div class="vh-sub"><span>📅 ${esc(C.fechaLarga(g.fecha))}</span><span>${pagan.length === 1 ? `Pagó ${nombreHtml(m.pmap[pagan[0]])}` : "Pagaron varios"}</span></div></div></div></div>
    ${m.yo ? "" : '<div class="banner">👋 ¿Cuál de estas personas eres? <button class="btn" id="vbQuien">Elegir mi nombre</button></div>'}
    <div class="b-hero"><div><small>Total</small><b>${plata(c.total, b.moneda)}</b></div><div><small>Consumo</small><span>${plata(c.neto, b.moneda)}</span></div><div><small>Propina</small><span>${plata(c.totalPropina, b.moneda)}</span></div></div>
    <div class="acciones b-acc"><button class="btn" id="vbComp">📤 Compartir la cuenta</button><button class="btn2" id="vbEd">✎ Editar</button><button class="btn2" id="vbInv">👋 Invitar</button></div>
    <div class="card"><div class="card-t">Cuánto le toca a cada uno</div>${detallePersonas(b, m, { editar: true })}</div>
    <div class="card"><div class="card-t">🤝 Quién le paga a quién</div>
      ${deudas.length ? deudas.map((t, i) => { const d = m.pmap[t.para] && m.pmap[t.para].pago; return `<div class="tfila${t.de === m.yo ? " yo-debo" : t.para === m.yo ? " me-deben" : ""}">
        <div class="t-quien">${avatar(m.pmap[t.de], 30)}<span class="t-fl">→</span>${avatar(m.pmap[t.para], 30)}<span class="t-txt"><b>${nombreHtml(m.pmap[t.de])}</b> le paga a <b>${nombreHtml(m.pmap[t.para])}</b></span></div>
        <div class="t-acc"><b class="t-mon">${plata(t.monto, m.base)}</b><button class="btn2 chico" data-pag="${i}">✓ Pagado</button></div>
        ${d ? `<div class="t-datos"><span translate="no">🏦 ${esc(d)}</span><button class="lnk" data-dat="${esc(t.para)}">Copiar</button></div>` : ""}</div>`; }).join("") : '<div class="todo-ok">🎉 ¡Todos a mano!</div>'}
      ${deudas.length && m.pmap[deudas[0].para] && !m.pmap[deudas[0].para].pago ? `<button class="lnk" id="vbDatos">🏦 Agregar los datos para transferirle a <span translate="no">${esc(m.nombre(deudas[0].para))}</span></button>` : ""}
      ${pagos.length ? `<div class="sec-t">Pagos hechos</div>${pagos.map(x => `<button class="pfila b-pago" data-edp="${esc(x.id)}"><span class="p-txt"><span>✓ ${nombreHtml(m.pmap[Object.keys(x.pagan)[0]])} → ${nombreHtml(m.pmap[Object.keys(x.deben)[0]])}</span></span><b>${plata(x.total, x.moneda)}</b></button>`).join("")}` : ""}</div>
    ${g.recibo ? '<div class="card"><div class="card-t">📷 La boleta</div><div id="vbFoto"><span class="pista">Cargando la foto…</span></div></div>' : ""}
    <div class="card"><div class="ajuste"><span><b>¿Hay más gastos con esta gente?</b><small>Conviértela en un viaje y sigan anotando ahí.</small></span><button class="btn2 chico" id="vbViaje">Convertir</button></div>
      ${m.esDueno ? '<div class="ajuste"><span><b>Borrar la boleta</b><small>Para todos los que la ven.</small></span><button class="btn2 chico peligro" id="vbBorra">Borrar</button></div>' : ""}</div>`;
  const el = id => $("#" + id, host);
  const texto = () => textoBoleta(g, b, m);
  el("vbComp").onclick = () => compartir(g.desc, texto());
  el("vbEd").onclick = () => editorBoleta(tid, { gasto: g });
  el("vbInv").onclick = () => invitar(tid);
  /* La vista se repinta con cada cambio de la base: lo que estaba abierto sigue abierto. */
  $$("[data-det]", host).forEach(d => { const k = tid + d.dataset.det; d.open = abiertos.has(k); d.ontoggle = () => { d.open ? abiertos.add(k) : abiertos.delete(k); }; });
  $$("[data-per]", host).forEach(x => x.onclick = () => formularioPersona(tid, x.dataset.per));
  $$("[data-dat]", host).forEach(x => x.onclick = () => copiar(m.pmap[x.dataset.dat].pago));
  if (el("vbDatos")) el("vbDatos").onclick = () => formularioPersona(tid, deudas[0].para);
  $$("[data-edp]", host).forEach(x => x.onclick = () => borraPago(pagos.find(p => p.id === x.dataset.edp)));
  async function borraPago(p) {
    if (await confirmar("¿Deshacer este pago?", "La deuda vuelve a aparecer como pendiente.", { si: "Deshacer" })) fb.borrarGasto(tid, p.id).catch(e => fallo("No se pudo", e));
  }
  /* Un toque y listo: es el monto exacto de la deuda, no hay nada que llenar. */
  $$("[data-pag]", host).forEach(x => x.onclick = async () => {
    const t = deudas[+x.dataset.pag], gid = fb.nuevoGastoId(tid);
    x.disabled = true;
    try {
      await fb.guardarGasto(tid, gid, { tipo: "pago", desc: "Pago", cat: "pago", total: t.monto, moneda: m.base, tasa: 1, fecha: C.hoyISO(), pagan: { [t.de]: t.monto }, deben: { [t.para]: t.monto }, por: S.user.uid, at: Date.now() });
      fb.actividad(tid, S.user, `registró un pago: ${m.nombre(t.de)} → ${m.nombre(t.para)} (${M.formato(t.monto, m.base)})`, "pago", gid);
      aviso("Pagado ✓", { accion: "Deshacer", alAccion: () => fb.borrarGasto(tid, gid).catch(e => fallo("No se pudo", e)) });
    } catch (e) { x.disabled = false; fallo("No se pudo guardar", e); }
  });
  if (g.recibo) fotoDe(tid, g).then(d => {
    const h = el("vbFoto"); if (!h) return;
    if (!d) { h.innerHTML = '<span class="pista">La foto no está disponible.</span>'; return; }
    h.innerHTML = `<img src="${esc(d)}" alt="Foto de la boleta" class="recibo-img">`;
    h.firstChild.onclick = () => modal(`<div class="b-zoom"><img src="${esc(d)}" alt=""></div><div class="md-pie"><button class="btn2" data-cerrar>Cerrar</button></div>`, { ancho: 900 });
  });
  el("vbViaje").onclick = async () => {
    if (!await confirmar("¿Convertir en un viaje?", "Sigue todo igual, con las mismas personas, y además podrán agregar otros gastos. No se puede volver atrás.", { si: "Convertir" })) return;
    fb.guardarMeta(tid, { tipo: undefined, emoji: "🧳" }).catch(e => fallo("No se pudo", e));
  };
  if (el("vbBorra")) el("vbBorra").onclick = async () => {
    if (!await confirmar("¿Borrar la boleta?", `Se borra <b translate="no">${esc(g.desc)}</b> con sus pagos y su foto. No se puede deshacer.`, { si: "Borrar", peligro: true })) return;
    try { await fb.borrarViaje(tid, m.meta.token, S.user.uid); ir({ vista: "lista" }); aviso("Boleta borrada"); } catch (e) { fallo("No se pudo borrar", e); }
  };
  return true;
}
/* La vista se repinta con cada cambio de la base; la foto se baja una vez. */
const abiertos = new Set(), fotos = new Map();
function fotoDe(tid, g) {
  const k = tid + g.id + (g.editado || "");
  if (!fotos.has(k)) fotos.set(k, fb.leerRecibo(tid, g.id).then(d => (d && /^data:image\//.test(d) ? d : null), () => null));
  return fotos.get(k);
}
