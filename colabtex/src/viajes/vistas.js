"use strict";
/* ============================================================
   Viajes — las pantallas: la lista de viajes y el viaje con sus
   pestañas (Gastos, Saldos, Resumen, Actividad, Grupo).
   ============================================================ */
import * as C from "./calc.js";
import * as M from "./monedas.js";
import * as fb from "./fb-viajes.js";
import { S, modelo, ir, render } from "./estado.js";
import { esc, $, $$, avatar, nombreHtml, plata, aviso, fallo, confirmar, compartir, copiar, descargar, nombreArchivo } from "./ui.js";
import * as F from "./formularios.js";
import { editorBoleta, vistaBoleta } from "./boleta-ui.js";
import { timeAgo } from "../util.js";

const fmt = (n, c) => M.formato(n, c);
const clase = n => (n > 0 ? "pos" : n < 0 ? "neg" : "cero");

/* «Te deben $X» / «Debes $X» / «A mano». */
function frase(n, cod, tu = true) {
  if (n > 0) return `<small>${tu ? "te deben" : "le deben"}</small><b>${plata(n, cod)}</b>`;
  if (n < 0) return `<small>${tu ? "debes" : "debe"}</small><b>${plata(-n, cod)}</b>`;
  return `<small>&nbsp;</small><b>a mano ✓</b>`;
}

/* ================================================================
   LISTA DE VIAJES
   ================================================================ */
export function vistaLista(host) {
  const tids = Object.keys(S.mis).sort((a, b) => (S.mis[b] || 0) - (S.mis[a] || 0));
  const ms = tids.map(modelo).filter(Boolean);
  const cargando = !S.misListo || tids.some(t => !S.viajes[t] || (!S.viajes[t].datos && !S.viajes[t].error));
  const esBoleta = m => m.meta.tipo === "boleta";
  const activos = ms.filter(m => !m.meta.archivado && !esBoleta(m));
  const boletas = ms.filter(m => !m.meta.archivado && esBoleta(m));
  const archivados = ms.filter(m => m.meta.archivado);

  /* Lo que me deben y debo en total, por moneda (no se suman pesos con euros). */
  const tot = {};
  for (const m of ms) {
    if (!m.miSaldo) continue;
    const t = tot[m.base] || (tot[m.base] = { a: 0, d: 0 });
    m.miSaldo > 0 ? (t.a += m.miSaldo) : (t.d -= m.miSaldo);
  }
  const resumen = Object.entries(tot).map(([c, t]) => `
    ${t.a ? `<div class="rg pos"><small>En total te deben</small><b>${plata(t.a, c)}</b></div>` : ""}
    ${t.d ? `<div class="rg neg"><small>En total debes</small><b>${plata(t.d, c)}</b></div>` : ""}`).join("");

  const tarjeta = m => {
    const n = m.personas.length;
    return `<a class="vcard" href="#/v/${esc(m.tid)}">
      <span class="vc-emoji">${esc(m.meta.emoji || "🧳")}</span>
      <span class="vc-info"><b translate="no">${esc(m.meta.nombre)}</b>
        <small>${esBoleta(m) ? esc(C.fechaLarga((m.gastos.find(g => g.tipo !== "pago") || {}).fecha)) : esc(C.rangoFechas(m.meta.desde, m.meta.hasta) || "Sin fechas")} · ${n} ${n === 1 ? "persona" : "personas"}</small>
        <small>${esBoleta(m) ? plata(m.est.total, m.base) : m.est.n ? `${m.est.n} ${m.est.n === 1 ? "gasto" : "gastos"} · ${plata(m.est.total, m.base)}` : "Sin gastos todavía"}</small></span>
      <span class="vc-saldo ${clase(m.miSaldo)}">${m.yo ? frase(m.miSaldo, m.base) : "<small>sin elegir</small><b>¿quién eres?</b>"}</span>
    </a>`;
  };

  host.innerHTML = `
    <div class="lista-top">
      <div><h1>Mis viajes</h1><p class="sub">Anota quién pagó qué y la app te dice quién le debe a quién. Gratis, sin límites y sin anuncios.</p></div>
      <div class="lista-bot"><button class="btn2 grande" id="bBoleta">📷 Dividir una boleta</button><button class="btn grande" id="bNuevo">＋ Nuevo viaje</button></div>
    </div>
    ${resumen ? `<div class="resumen-global">${resumen}</div>` : ""}
    ${activos.length ? `<div class="vgrid">${activos.map(tarjeta).join("")}</div>` : cargando ? '<div class="cargando"><span class="spin"></span> Cargando tus viajes…</div>' : boletas.length ? "" : `
      <div class="vacio-grande">
        <div class="vg-emoji">🧳✈️🏖️</div>
        <h2>Tu primer viaje</h2>
        <p>Crea un viaje, invita a tus amigos con un enlace y anoten los gastos a medida que van saliendo.</p>
        <button class="btn grande" id="bNuevo2">＋ Crear un viaje</button>
        <div class="features">
          <div><span>💱</span><b>Varias monedas</b><small>Cada gasto en la suya, con el tipo de cambio del día.</small></div>
          <div><span>➗</span><b>Como quieran</b><small>Iguales, montos, %, partes, ajustes o ítem por ítem.</small></div>
          <div><span>📷</span><b>Lee la boleta</b><small>Sácale una foto, marca qué pidió cada uno y suma la propina.</small></div>
          <div><span>🔗</span><b>Invita con un enlace</b><small>Por WhatsApp; quien no tenga cuenta igual puede figurar.</small></div>
          <div><span>🤝</span><b>Menos transferencias</b><small>Simplifica las deudas al mínimo para quedar a mano.</small></div>
        </div>
      </div>`}
    ${boletas.length ? `<h2 class="lista-h2">🧾 Boletas sueltas</h2><div class="vgrid">${boletas.map(tarjeta).join("")}</div>` : ""}
    ${archivados.length ? `<details class="archivados" ${S.verArchivados ? "open" : ""}><summary>🗄 Archivados (${archivados.length})</summary><div class="vgrid">${archivados.map(tarjeta).join("")}</div></details>` : ""}`;
  const nuevo = () => F.formularioViaje();
  $("#bNuevo", host).onclick = nuevo;
  $("#bBoleta", host).onclick = () => editorBoleta(null);
  if ($("#bNuevo2", host)) $("#bNuevo2", host).onclick = nuevo;
  const det = $(".archivados", host);
  if (det) det.ontoggle = () => { S.verArchivados = det.open; };
}

/* ================================================================
   UN VIAJE
   ================================================================ */
const TABS = [["gastos", "🧾", "Gastos"], ["saldos", "⚖️", "Saldos"], ["resumen", "📊", "Resumen"], ["actividad", "🕑", "Actividad"], ["grupo", "👥", "Grupo"]];

export function vistaViaje(host) {
  const { tid, tab } = S.ruta;
  const v = S.viajes[tid];
  if (v && v.error) {
    host.innerHTML = `<div class="vacio-grande"><div class="vg-emoji">🔒</div><h2>No puedes ver este viaje</h2>
      <p>Puede que lo hayan borrado o que ya no estés en él.</p><a class="btn" href="#/">Volver a mis viajes</a></div>`;
    return;
  }
  const m = modelo(tid);
  if (!m) { host.innerHTML = '<div class="cargando"><span class="spin"></span> Abriendo el viaje…</div>'; return; }
  if (m.meta.tipo === "boleta" && vistaBoleta(host, m)) {
    if ($("#vbQuien", host)) $("#vbQuien", host).onclick = () => F.elegirPersona(tid);
    return;
  }
  const meta = m.meta;
  const tu = m.yo ? m.est.consumo[m.yo] || 0 : 0;
  const dias = C.diasEntre(meta.desde, meta.hasta);
  host.innerHTML = `
    <div class="vhead">
      <a href="#/" class="volver">← Mis viajes</a>
      <div class="vh-main">
        <span class="vh-emoji">${esc(meta.emoji || "🧳")}</span>
        <div class="vh-tit"><h1 translate="no">${esc(meta.nombre)}</h1>
          <div class="vh-sub">${meta.desde || meta.hasta ? `<span>📅 ${esc(C.rangoFechas(meta.desde, meta.hasta))}${dias > 1 ? ` · ${dias} días` : ""}</span>` : ""}
            <span>💱 ${esc(m.base)}</span>${meta.archivado ? "<span>🗄 archivado</span>" : ""}</div>
        </div>
        <div class="vh-gente" id="bGente" title="Ver el grupo">${m.personas.slice(0, 6).map(p => avatar(p, 30)).join("")}${m.personas.length > 6 ? `<span class="av mas">+${m.personas.length - 6}</span>` : ""}</div>
        <button class="btn2 invitar" id="bInvitar">👋 Invitar</button>
      </div>
      ${meta.nota ? `<p class="vh-nota" translate="no">${esc(meta.nota)}</p>` : ""}
    </div>
    ${m.yo ? `
    <div class="saldo-hero ${clase(m.miSaldo)}">
      <div class="sh-main">${m.miSaldo > 0 ? `<small>Te deben</small><b>${plata(m.miSaldo, m.base)}</b>`
        : m.miSaldo < 0 ? `<small>Debes</small><b>${plata(-m.miSaldo, m.base)}</b>`
        : `<small>Tu saldo</small><b>Estás a mano ✓</b>`}</div>
      <div class="sh-datos"><span><small>Total del viaje</small>${plata(m.est.total, m.base)}</span><span><small>Tu parte</small>${plata(tu, m.base)}</span></div>
      ${m.miSaldo ? '<button class="btn2 sh-btn" id="bSaldar">Ver cómo saldar →</button>' : ""}
    </div>` : `
    <div class="banner">👋 Todavía no dices quién eres en este viaje. <button class="btn" id="bQuien">Elegir mi nombre</button></div>`}
    <nav class="tabs">${TABS.map(([id, ico, nom]) => `<a href="#/v/${esc(tid)}${id === "gastos" ? "" : "/" + id}" class="${tab === id ? "on" : ""}"><span>${ico}</span>${nom}</a>`).join("")}</nav>
    <div id="tabc"></div>
    <div class="fab">
      <button class="fab2" id="fabPago" title="Registrar un pago entre dos personas">💸 <span>Pago</span></button>
      <button class="fab2" id="fabBoleta" title="Leer una boleta y dividirla por ítems">📷 <span>Boleta</span></button>
      <button class="fab1" id="fabGasto">＋ Agregar gasto</button>
    </div>`;
  $("#bInvitar", host).onclick = () => F.invitar(tid);
  $("#bGente", host).onclick = () => ir({ vista: "viaje", tid, tab: "grupo" });
  if ($("#bQuien", host)) $("#bQuien", host).onclick = () => F.elegirPersona(tid);
  if ($("#bSaldar", host)) $("#bSaldar", host).onclick = () => ir({ vista: "viaje", tid, tab: "saldos" });
  $("#fabGasto", host).onclick = () => {
    if (!m.personas.length) { aviso("Primero agrega a alguien al viaje"); return; }
    F.formularioGasto(tid);
  };
  $("#fabBoleta", host).onclick = () => editorBoleta(tid);
  $("#fabPago", host).onclick = () => { if (m.personas.length < 2) aviso("Hacen falta al menos dos personas"); else F.formularioPago(tid); };
  const c = $("#tabc", host);
  ({ gastos: tabGastos, saldos: tabSaldos, resumen: tabResumen, actividad: tabActividad, grupo: tabGrupo }[tab] || tabGastos)(c, m);
}

/* ---------- Gastos ---------- */
function tabGastos(c, m) {
  const f = S.filtro;
  if (!m.gastos.length) {
    c.innerHTML = `<div class="vacio-grande chico"><div class="vg-emoji">🧾</div><h2>Sin gastos todavía</h2>
      <p>Toca <b>＋ Agregar gasto</b> cada vez que alguien pague algo: el almuerzo, la bencina, el alojamiento… Con <b>📷</b> puedes leer una boleta y dividirla por ítems.</p>
      ${m.personas.length < 2 ? '<p class="pista">Consejo: primero agrega a los demás en la pestaña <a href="#/v/' + esc(m.tid) + '/grupo">Grupo</a> o invítalos con el enlace.</p>' : ""}</div>`;
    return;
  }
  const q = f.q.trim().toLowerCase();
  const lista = m.gastos.filter(g => {
    if (f.cat && (f.cat === "pago" ? g.tipo !== "pago" : g.cat !== f.cat || g.tipo === "pago")) return false;
    if (f.persona && !(g.pagan && g.pagan[f.persona]) && !(g.deben && g.deben[f.persona])) return false;
    if (q && !`${g.desc} ${g.nota || ""} ${C.categoria(g.cat).nombre}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const porDia = new Map();
  for (const g of lista) { if (!porDia.has(g.fecha)) porDia.set(g.fecha, []); porDia.get(g.fecha).push(g); }
  const fila = g => {
    const pago = g.tipo === "pago";
    const cat = C.categoria(g.cat);
    const paga = Object.keys(g.pagan || {});
    const quienPago = pago ? `${nombreHtml(m.pmap[paga[0]])} le pagó a ${nombreHtml(m.pmap[Object.keys(g.deben)[0]])}`
      : paga.length === 1 ? `Pagó ${nombreHtml(m.pmap[paga[0]])}` : `Pagaron ${paga.length}`;
    const n = Object.keys(g.deben || {}).length;
    let mio = "";
    if (m.yo && !pago) {
      const net = ((g.pagan || {})[m.yo] || 0) - ((g.deben || {})[m.yo] || 0);
      const dentro = (g.pagan || {})[m.yo] || (g.deben || {})[m.yo];
      mio = !dentro ? '<small class="cero">no participas</small>'
        : net > 0 ? `<small class="pos">prestaste ${plata(net, g.moneda)}</small>`
        : net < 0 ? `<small class="neg">te toca ${plata(-net, g.moneda)}</small>` : '<small class="cero">pagaste lo tuyo</small>';
    }
    const conv = g.moneda !== m.base ? `<small class="conv">≈ ${plata(C.enMoneda(g, m.base).total, m.base)}</small>` : "";
    return `<button class="gfila${pago ? " pago" : ""}" data-gid="${esc(g.id)}">
      <span class="g-ico">${pago ? "💸" : cat.emoji}</span>
      <span class="g-txt"><b translate="no">${pago ? "Pago" : esc(g.desc)}</b><small>${quienPago}${pago ? "" : ` · ${n === m.personas.length && n > 1 ? "todos" : n + (n === 1 ? " persona" : " personas")}`}${g.recibo ? " · 📷" : ""}${g.nota ? " · 📝" : ""}</small></span>
      <span class="g-mon"><b>${plata(g.total, g.moneda)}</b>${conv}${mio}</span>
    </button>`;
  };
  const opsCat = `<option value="">Todas las categorías</option>${C.CATEGORIAS.map(x => `<option value="${x.id}"${f.cat === x.id ? " selected" : ""}>${x.emoji} ${esc(x.nombre)}</option>`).join("")}<option value="pago"${f.cat === "pago" ? " selected" : ""}>💸 Pagos</option>`;
  const opsPer = `<option value="">Todas las personas</option>${m.personas.map(p => `<option value="${esc(p.id)}"${f.persona === p.id ? " selected" : ""}>${esc(p.nombre)}</option>`).join("")}`;
  const sumaFiltrada = lista.filter(g => g.tipo !== "pago").reduce((s, g) => s + C.enMoneda(g, m.base).total, 0);
  c.innerHTML = `
    <div class="filtros">
      <input class="inp busca" id="fQ" placeholder="🔎 Buscar…" value="${esc(f.q)}" autocomplete="off">
      <select class="inp" id="fCat">${opsCat}</select>
      <select class="inp" id="fPer">${opsPer}</select>
    </div>
    ${f.q || f.cat || f.persona ? `<div class="pista filtrado">${lista.length} de ${m.gastos.length} · gastos filtrados: ${plata(sumaFiltrada, m.base)} <button class="lnk" id="fLimpia">Quitar filtros</button></div>` : ""}
    ${lista.length ? [...porDia].map(([dia, gs]) => {
      const t = gs.filter(g => g.tipo !== "pago").reduce((s, g) => s + C.enMoneda(g, m.base).total, 0);
      return `<div class="dia"><div class="dia-cab"><span>${esc(C.fechaLarga(dia))}</span><span>${t ? plata(t, m.base) : ""}</span></div>${gs.map(fila).join("")}</div>`;
    }).join("") : '<div class="vacio">Nada coincide con el filtro.</div>'}`;
  $("#fQ", c).oninput = e => { f.q = e.target.value; render(); };
  $("#fCat", c).onchange = e => { f.cat = e.target.value; render(); };
  $("#fPer", c).onchange = e => { f.persona = e.target.value; render(); };
  if ($("#fLimpia", c)) $("#fLimpia", c).onclick = () => { f.q = ""; f.cat = ""; f.persona = ""; render(); };
  $$("[data-gid]", c).forEach(b => b.onclick = () => F.detalleGasto(m.tid, b.dataset.gid));
}

/* ---------- Saldos ---------- */
function tabSaldos(c, m) {
  const porMoneda = S.saldosPorMoneda;
  const simpl = m.meta.simplificar !== false;
  const grupos = porMoneda ? C.saldos(m.gastos) : { [m.base]: m.saldos };
  const transf = simpl
    ? Object.fromEntries(Object.entries(grupos).map(([cur, b]) => [cur, C.simplificar(b)]).filter(([, t]) => t.length))
    : C.deudasDirectas(m.gastos, porMoneda ? null : m.base);
  const monedas = new Set(m.gastos.map(g => g.moneda));
  const bloque = (cur, bal) => {
    const max = Math.max(1, ...Object.values(bal).map(Math.abs));
    return `<div class="card">
      ${porMoneda ? `<div class="card-t">${esc(cur)} · ${esc(M.nombreMoneda(cur))}</div>` : ""}
      ${m.personas.map(p => {
        const n = bal[p.id] || 0;
        const w = Math.round(Math.abs(n) / max * 100);
        return `<div class="sfila">
          ${avatar(p, 32)}
          <span class="s-nom">${nombreHtml(p)}${p.id === m.yo ? ' <i class="tu">tú</i>' : ""}</span>
          <span class="s-barra"><span class="${clase(n)}" style="width:${n ? Math.max(w, 3) : 0}%"></span></span>
          <span class="s-mon ${clase(n)}">${frase(n, cur, p.id === m.yo)}</span>
        </div>`;
      }).join("")}</div>`;
  };
  const lista = Object.entries(transf).flatMap(([cur, ts]) => ts.map(t => ({ ...t, cur })));
  c.innerHTML = `
    ${monedas.size > 1 ? `<div class="seg ancho" id="sModo"><button data-pm="0" class="${porMoneda ? "" : "on"}">Todo en ${esc(m.base)}</button><button data-pm="1" class="${porMoneda ? "on" : ""}">Cada moneda por separado</button></div>
      <p class="pista">${porMoneda ? "Los dólares se devuelven en dólares, los pesos en pesos… sin convertir nada." : `Todo convertido a ${esc(m.base)} con la tasa de cada gasto.`}</p>` : ""}
    ${Object.keys(grupos).length ? Object.entries(grupos).map(([cur, b]) => bloque(cur, b)).join("") : '<div class="card"><div class="vacio">Todavía no hay saldos: no hay gastos.</div></div>'}
    <div class="card">
      <div class="card-t fl">🤝 Para quedar a mano
        <label class="switch" title="Simplificar deudas"><input type="checkbox" id="sSimpl" ${simpl ? "checked" : ""}><span></span>Simplificar</label></div>
      <p class="pista">${simpl ? "Con el mínimo de transferencias: puede que le pagues a alguien con quien no compartiste nada directamente, pero el resultado es el mismo y hay que hacer menos pagos." : "Cada uno le paga a quien le adelantó plata, compensando lo que se deben mutuamente."}</p>
      ${lista.length ? lista.map((t, i) => {
        const datos = m.pmap[t.para] && m.pmap[t.para].pago;
        const yoDebo = t.de === m.yo, meDeben = t.para === m.yo;
        return `<div class="tfila${yoDebo ? " yo-debo" : meDeben ? " me-deben" : ""}">
          <div class="t-quien">${avatar(m.pmap[t.de], 30)}<span class="t-fl">→</span>${avatar(m.pmap[t.para], 30)}
            <span class="t-txt"><b>${nombreHtml(m.pmap[t.de])}</b> le paga a <b>${nombreHtml(m.pmap[t.para])}</b></span></div>
          <div class="t-acc"><b class="t-mon">${plata(t.monto, t.cur)}</b><button class="btn2 chico" data-t="${i}">✓ Pagado</button></div>
          ${datos ? `<div class="t-datos"><span translate="no">🏦 ${esc(datos)}</span><button class="lnk" data-copia="${i}">Copiar</button></div>` : ""}
        </div>`;
      }).join("") : '<div class="todo-ok">🎉 ¡Todos a mano! Nadie le debe nada a nadie.</div>'}
      <div class="acciones"><button class="btn2" id="sCompartir">📤 Compartir resumen</button>${lista.length ? '<button class="btn2" id="sCopiar">📋 Copiar texto</button>' : ""}</div>
    </div>`;
  $$("[data-pm]", c).forEach(b => b.onclick = () => { S.saldosPorMoneda = b.dataset.pm === "1"; render(); });
  $("#sSimpl", c).onchange = e => fb.guardarMeta(m.tid, { simplificar: e.target.checked }).catch(err => fallo("No se pudo", err));
  $$("[data-t]", c).forEach(b => b.onclick = () => {
    const t = lista[+b.dataset.t];
    F.formularioPago(m.tid, { de: t.de, para: t.para, monto: t.monto, moneda: t.cur });
  });
  $$("[data-copia]", c).forEach(b => b.onclick = () => copiar(m.pmap[lista[+b.dataset.copia].para].pago));
  const texto = () => C.resumenTexto({
    viaje: m.meta, nombre: m.nombre, transferencias: transf, total: m.est.total, fmt,
    datosPago: p => m.pmap[p] && m.pmap[p].pago
  });
  $("#sCompartir", c).onclick = () => compartir(m.meta.nombre, texto());
  if ($("#sCopiar", c)) $("#sCopiar", c).onclick = () => copiar(texto());
}

/* ---------- Resumen ---------- */
function tabResumen(c, m) {
  const e = m.est, b = m.base;
  if (!e.n) { c.innerHTML = '<div class="vacio-grande chico"><div class="vg-emoji">📊</div><h2>Aquí verás en qué se fue la plata</h2><p>Cuando haya gastos.</p></div>'; return; }
  const np = Math.max(1, m.personas.length);
  const fechas = Object.keys(e.porDia).sort();
  const dias = C.diasEntre(m.meta.desde, m.meta.hasta) || (fechas.length ? C.diasEntre(fechas[0], fechas[fechas.length - 1]) : 1);
  const cats = Object.entries(e.porCategoria).sort((x, y) => y[1] - x[1]);
  const maxCat = cats.length ? cats[0][1] : 1;
  const pres = m.meta.presupuesto || 0;
  const pct = pres ? Math.round(e.total / pres * 100) : 0;
  /* Los días del gráfico: del primero al último gasto (o las fechas del
     viaje), incluidos los días sin gastos, para que se vea el ritmo. */
  let ini = m.meta.desde && fechas[0] ? (m.meta.desde < fechas[0] ? m.meta.desde : fechas[0]) : fechas[0];
  let fin = m.meta.hasta && fechas.length ? (m.meta.hasta > fechas[fechas.length - 1] ? m.meta.hasta : fechas[fechas.length - 1]) : fechas[fechas.length - 1];
  const serie = [];
  if (ini && fin && C.diasEntre(ini, fin) <= 120) {
    for (let d = new Date(ini + "T00:00:00Z"); d <= new Date(fin + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
      const k = d.toISOString().slice(0, 10); serie.push([k, e.porDia[k] || 0]);
    }
  } else fechas.forEach(k => serie.push([k, e.porDia[k]]));
  const maxDia = Math.max(1, ...serie.map(x => x[1]));
  c.innerHTML = `
    <div class="stats">
      <div class="stat"><small>Total gastado</small><b>${plata(e.total, b)}</b><span>${e.n} ${e.n === 1 ? "gasto" : "gastos"}</span></div>
      <div class="stat"><small>Por persona</small><b>${plata(Math.round(e.total / np), b)}</b><span>${np} ${np === 1 ? "persona" : "personas"}</span></div>
      <div class="stat"><small>Por día</small><b>${plata(Math.round(e.total / Math.max(1, dias)), b)}</b><span>${dias} ${dias === 1 ? "día" : "días"}</span></div>
      ${m.yo ? `<div class="stat"><small>Tu parte</small><b>${plata(e.consumo[m.yo] || 0, b)}</b><span>pagaste ${plata(e.pagado[m.yo] || 0, b)}</span></div>` : ""}
    </div>
    ${pres ? `<div class="card"><div class="card-t fl">🎯 Presupuesto <span class="pista">${plata(e.total, b)} de ${plata(pres, b)}</span></div>
      <div class="pres"><span class="${pct > 100 ? "neg" : pct > 85 ? "alerta" : "pos"}" style="width:${Math.min(100, pct)}%"></span></div>
      <p class="pista">${pct > 100 ? `Se pasaron por ${plata(e.total - pres, b)} (${pct} %).` : `Van en el ${pct} %: quedan ${plata(pres - e.total, b)}.`}</p></div>` : ""}
    <div class="card"><div class="card-t">🏷 Por categoría</div>
      ${cats.map(([id, n]) => { const k = C.categoria(id); return `<div class="cfila"><span class="c-ico">${k.emoji}</span><span class="c-nom">${esc(k.nombre)}</span>
        <span class="c-barra"><span style="width:${Math.max(2, Math.round(n / maxCat * 100))}%"></span></span>
        <span class="c-mon">${plata(n, b)}<small>${Math.round(n / e.total * 100)} %</small></span></div>`; }).join("")}</div>
    <div class="card"><div class="card-t">👥 Por persona</div>
      <div class="tabla"><div class="tr th"><span></span><span>Pagó</span><span>Le tocó</span><span>Saldo</span></div>
      ${m.personas.map(p => { const s = m.saldos[p.id] || 0; return `<div class="tr"><span class="t-p">${avatar(p, 24)}${nombreHtml(p)}</span>
        <span>${plata(e.pagado[p.id] || 0, b)}</span><span>${plata(e.consumo[p.id] || 0, b)}</span><span class="${clase(s)}">${plata(s, b, { signo: true })}</span></div>`; }).join("")}</div>
      <p class="pista">«Saldo» incluye los pagos que ya se hicieron entre ustedes.</p></div>
    ${serie.length > 1 ? `<div class="card"><div class="card-t">📅 Día a día</div>
      <div class="dias">${serie.map(([k, n], i) => `<div class="d-col" title="${esc(C.fechaLarga(k))}: ${esc(fmt(n, b))}"><span class="d-bar" style="height:${n ? Math.max(3, Math.round(n / maxDia * 100)) : 0}%"></span><small>${i % Math.ceil(serie.length / 16) === 0 || n ? esc(k.slice(8)) : "&nbsp;"}</small></div>`).join("")}</div></div>` : ""}
    ${Object.keys(e.porMoneda).length > 1 ? `<div class="card"><div class="card-t">💱 Monedas</div>${Object.entries(e.porMoneda).map(([cur, n]) => `<div class="mfila"><span class="c-nom">${esc(cur)} · ${esc(M.nombreMoneda(cur))}</span><span class="c-mon">${plata(n, cur)}</span></div>`).join("")}</div>` : ""}
    ${e.mayor ? `<div class="card mayor"><span>🏆 El gasto más grande:</span> <b translate="no">${esc(e.mayor.desc)}</b> · ${plata(e.mayor.monto, b)}</div>` : ""}`;
}

/* ---------- Actividad ---------- */
function tabActividad(c, m) {
  const lista = S.actividad;
  const ICO = { gasto: "➕", editar: "✎", borrar: "🗑", pago: "💸", comentario: "💬", persona: "👤", viaje: "🧳" };
  c.innerHTML = `<div class="card">${lista.length ? lista.map(a => {
    const p = m.personas.find(x => x.uid === a.uid);
    return `<${a.gid ? `button data-gid="${esc(a.gid)}"` : "div"} class="afila">
      <span class="a-ico">${ICO[a.tipo] || "•"}</span>
      <span class="a-txt"><b translate="no">${esc(p ? p.nombre : a.nombre || "Alguien")}</b> <span translate="no">${esc(a.texto)}</span><small>${esc(timeAgo(a.at))}</small></span>
    </${a.gid ? "button" : "div"}>`;
  }).join("") : '<div class="vacio">Todavía no pasa nada en este viaje.</div>'}</div>`;
  $$("[data-gid]", c).forEach(b => b.onclick = () => {
    if (m.gastos.some(g => g.id === b.dataset.gid)) F.detalleGasto(m.tid, b.dataset.gid);
    else aviso("Ese gasto ya no existe");
  });
}

/* ---------- Grupo y ajustes ---------- */
function tabGrupo(c, m) {
  const uid = S.user.uid;
  const accesos = Object.entries(m.acceso).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
  const personaDe = u => m.personas.find(p => p.uid === u);
  const tasas = Object.entries(m.tasas);
  c.innerHTML = `
    <div class="card">
      <div class="card-t fl">👥 Personas del viaje <button class="btn2 chico" id="gInv">👋 Invitar con enlace</button></div>
      ${m.personas.map(p => { const s = m.saldos[p.id] || 0; return `<div class="pfila" data-pid="${esc(p.id)}">
        ${avatar(p, 34)}
        <span class="p-txt"><b><span translate="no">${esc(p.nombre)}</span>${p.id === m.yo ? ' <i class="tu">tú</i>' : ""}</b>
          <small>${p.uid ? "🔗 con cuenta" : "sin cuenta · puede unirse con el enlace"}${p.pago ? " · 🏦 datos para transferir" : ""}</small></span>
        <span class="p-sal ${clase(s)}">${plata(s, m.base, { signo: true })}</span>
        <span class="p-ed">✎</span></div>`; }).join("")}
      <button class="btn2 ancho" id="gMas">＋ Agregar persona</button>
      <p class="pista">No hace falta que todos tengan cuenta: agrega a quien sea y anótale gastos. Si después entra con el enlace, elige su nombre y queda vinculado.</p>
    </div>

    <div class="card">
      <div class="card-t">🔐 Quiénes pueden abrir el viaje</div>
      ${accesos.map(([u, a]) => { const p = personaDe(u); return `<div class="pfila acc">
        ${p ? avatar(p, 28) : '<span class="av" style="width:28px;height:28px">?</span>'}
        <span class="p-txt"><b><span translate="no">${esc(p ? p.nombre : "Cuenta sin nombre elegido")}</span>${u === uid ? ' <i class="tu">tú</i>' : ""}</b>
          <small>${a.rol === "owner" ? "⭐ administra el viaje" : "puede ver y anotar gastos"}</small></span>
        ${m.esDueno && u !== uid ? `<span class="p-acc">
          <button class="lnk" data-rol="${esc(u)}">${a.rol === "owner" ? "Quitar admin" : "Hacer admin"}</button>
          <button class="lnk peligro-t" data-fuera="${esc(u)}">Sacar</button></span>` : ""}
      </div>`; }).join("")}
      <p class="pista">Todos los que entran pueden anotar, editar y borrar gastos (como en Splitwise). Los administradores además pueden sacar a alguien y borrar el viaje.</p>
    </div>

    <div class="card">
      <div class="card-t">⚙️ El viaje</div>
      <div class="ajuste"><span><b>Nombre, fechas, presupuesto</b><small translate="no">${esc(m.meta.emoji || "")} ${esc(m.meta.nombre)}</small></span><button class="btn2 chico" id="gDatos">Editar</button></div>
      <div class="ajuste"><span><b>Moneda del viaje</b><small>${esc(m.base)} · ${esc(M.nombreMoneda(m.base))}</small></span><button class="btn2 chico" id="gMon">Cambiar</button></div>
      <div class="ajuste col"><span><b>Tipos de cambio fijos</b><small>Si acordaron un cambio (por ejemplo, el dólar a lo que lo compraron en la casa de cambio), fíjalo aquí y se usa en los gastos nuevos en esa moneda.</small></span>
        ${tasas.length ? `<div class="tasas">${tasas.map(([cur, t]) => `<span class="tasa-chip">1 ${esc(cur)} = ${esc(String(t).replace(".", ","))} ${esc(m.base)} <button class="x peq" data-qt="${esc(cur)}" aria-label="Quitar">✕</button></span>`).join("")}</div>` : ""}
        <div class="tasa-nueva"><select class="inp" id="gTMon">${F.opcionesMoneda("USD", ["USD", "EUR", "ARS", "BRL", "PEN"]).replace(`<option value="${m.base}"`, `<option disabled value="${m.base}"`)}</select>
          <input class="inp" id="gTVal" inputmode="decimal" placeholder="tasa en ${esc(m.base)}"><button class="btn2 chico" id="gTOk">Fijar</button></div>
      </div>
    </div>

    <div class="card">
      <div class="card-t">📦 Exportar e importar</div>
      <div class="acciones">
        <button class="btn2" id="gCsv">⤓ Planilla (.csv)</button>
        <button class="btn2" id="gJson">⤓ Respaldo (.json)</button>
        <button class="btn2" id="gSw">⤒ Importar de Splitwise</button>
      </div>
      <p class="pista">La planilla se abre en Excel o Google Sheets: una fila por gasto, cuánto puso o le tocó a cada uno, y los saldos al final.</p>
    </div>

    <div class="card zona">
      <div class="card-t">🧹 Al terminar el viaje</div>
      <div class="ajuste"><span><b>${m.meta.archivado ? "Desarchivar" : "Archivar"}</b><small>${m.meta.archivado ? "Vuelve a la lista principal." : "Lo saca de la lista principal sin borrar nada (para todos)."}</small></span><button class="btn2 chico" id="gArch">${m.meta.archivado ? "Desarchivar" : "Archivar"}</button></div>
      <div class="ajuste"><span><b>Salir del viaje</b><small>Dejas de verlo; tus gastos siguen ahí para los demás.</small></span><button class="btn2 chico peligro-t" id="gSalir">Salir</button></div>
      ${m.esDueno ? '<div class="ajuste"><span><b>Borrar el viaje</b><small>Para todos y para siempre: gastos, fotos y comentarios.</small></span><button class="btn2 chico peligro" id="gBorrar">Borrar</button></div>' : ""}
    </div>`;

  $("#gInv", c).onclick = () => F.invitar(m.tid);
  $("#gMas", c).onclick = () => F.formularioPersona(m.tid);
  $$("[data-pid]", c).forEach(f => f.onclick = () => F.formularioPersona(m.tid, f.dataset.pid));
  $$("[data-rol]", c).forEach(b => b.onclick = async () => {
    const u = b.dataset.rol, nuevo = m.acceso[u].rol === "owner" ? "miembro" : "owner";
    try { await fb.cambiarRol(m.tid, u, nuevo); } catch (e) { fallo("No se pudo", e); }
  });
  $$("[data-fuera]", c).forEach(b => b.onclick = async () => {
    const p = personaDe(b.dataset.fuera);
    if (!await confirmar("¿Sacar del viaje?", `${p ? `<b translate="no">${esc(p.nombre)}</b>` : "Esa cuenta"} ya no podrá abrir el viaje. Sus gastos se quedan. Si el enlace de invitación sigue activo podría volver a entrar: genera uno nuevo.`, { si: "Sacar", peligro: true })) return;
    try { await fb.quitarAcceso(m.tid, b.dataset.fuera); fb.actividad(m.tid, S.user, `sacó del viaje a ${p ? p.nombre : "una cuenta"}`, "persona"); } catch (e) { fallo("No se pudo", e); }
  });
  $("#gDatos", c).onclick = () => F.formularioViaje(m.tid);
  $("#gMon", c).onclick = () => F.cambiarMoneda(m.tid);
  $$("[data-qt]", c).forEach(b => b.onclick = () => fb.guardarTasa(m.tid, b.dataset.qt, 0).catch(e => fallo("No se pudo", e)));
  const sugiereTasa = async () => {
    try { S.tasasHoy = S.tasasHoy || await M.tasasDeHoy(); const t = M.cruzar(S.tasasHoy.r, $("#gTMon", c).value, m.base); $("#gTVal", c).placeholder = t ? `hoy: ${String(t).replace(".", ",")}` : "tasa"; } catch (e) { /* */ }
  };
  $("#gTMon", c).onchange = sugiereTasa; sugiereTasa();
  $("#gTOk", c).onclick = async () => {
    const cur = $("#gTMon", c).value;
    const t = Number($("#gTVal", c).value.replace(/\s/g, "").replace(",", "."));
    if (cur === m.base || !(t > 0)) { aviso("Escribe cuántos " + m.base + " vale 1 " + cur, { error: true }); return; }
    try { await fb.guardarTasa(m.tid, cur, M.redondeaTasa(t)); fb.actividad(m.tid, S.user, `fijó el cambio: 1 ${cur} = ${t} ${m.base}`, "viaje"); aviso("Tasa fijada ✓"); } catch (e) { fallo("No se pudo", e); }
  };
  $("#gCsv", c).onclick = () => descargar(C.aCSV(m.meta, m.gastos, m.personas), nombreArchivo(m.meta.nombre, "csv"), "text/csv;charset=utf-8");
  $("#gJson", c).onclick = () => descargar(JSON.stringify({
    exportado: new Date().toISOString(), viaje: m.meta, personas: m.personas.map(({ id, nombre, color, pago }) => ({ id, nombre, color, pago })),
    gastos: m.gastos, tasas: m.tasas, saldos: m.saldos
  }, null, 2), nombreArchivo(m.meta.nombre, "json"), "application/json");
  $("#gSw", c).onclick = () => F.importarSplitwise(m.tid);
  $("#gArch", c).onclick = async () => {
    try { await fb.guardarMeta(m.tid, { archivado: !m.meta.archivado }); fb.actividad(m.tid, S.user, m.meta.archivado ? "desarchivó el viaje" : "archivó el viaje", "viaje"); aviso(m.meta.archivado ? "Desarchivado" : "Archivado 🗄"); }
    catch (e) { fallo("No se pudo", e); }
  };
  $("#gSalir", c).onclick = async () => {
    const otros = accesos.filter(([u]) => u !== uid);
    if (!otros.length) { aviso("Eres el único en el viaje: si ya no lo quieres, bórralo.", { ms: 6000 }); return; }
    if (m.miSaldo && !await confirmar("Todavía hay cuentas pendientes", `Tu saldo es ${plata(m.miSaldo, m.base, { signo: true })}. ¿Salir igual?`, { si: "Salir igual", peligro: true })) return;
    if (!m.miSaldo && !await confirmar("¿Salir del viaje?", "Dejarás de verlo. Para volver necesitas que te inviten de nuevo.", { si: "Salir", peligro: true })) return;
    try {
      /* Si me voy y era el único administrador, el más antiguo pasa a serlo:
         un viaje sin nadie que lo administre no se podría borrar. */
      const admins = accesos.filter(([u, a]) => a.rol === "owner" && u !== uid);
      if (m.esDueno && !admins.length) await fb.cambiarRol(m.tid, otros[0][0], "owner");
      await fb.actividad(m.tid, S.user, "salió del viaje", "persona");
      await fb.salirDelViaje(m.tid, uid);
      ir({ vista: "lista" });
    } catch (e) { fallo("No se pudo salir", e); }
  };
  if ($("#gBorrar", c)) $("#gBorrar", c).onclick = async () => {
    if (!await confirmar("¿Borrar el viaje para todos?", `Se borran <b>${m.gastos.length}</b> movimientos, las fotos y los comentarios de <b translate="no">${esc(m.meta.nombre)}</b>. No se puede deshacer. Si quieres guardar algo, descarga antes la planilla.`, { si: "Borrar para siempre", peligro: true })) return;
    try { await fb.borrarViaje(m.tid, m.meta.token, uid); ir({ vista: "lista" }); aviso("Viaje borrado"); }
    catch (e) { fallo("No se pudo borrar", e); }
  };
}

/* ================================================================
   UNIRSE con el enlace
   ================================================================ */
export async function vistaUnir(host) {
  const token = S.ruta.token;
  host.innerHTML = '<div class="cargando"><span class="spin"></span> Abriendo la invitación…</div>';
  let inv = null;
  try { inv = await fb.leerInvitacion(token); } catch (e) { inv = null; }
  if (S.ruta.token !== token) return;
  if (!inv || !inv.tid) {
    host.innerHTML = `<div class="vacio-grande"><div class="vg-emoji">🔗</div><h2>Este enlace ya no sirve</h2>
      <p>Puede que lo hayan cambiado por uno nuevo o desactivado. Pide que te manden el enlace otra vez.</p><a class="btn" href="#/">Ir a mis viajes</a></div>`;
    return;
  }
  if (await fb.soyMiembro(inv.tid, S.user.uid)) { ir({ vista: "viaje", tid: inv.tid }); return; }
  host.innerHTML = `<div class="unir">
    <div class="u-emoji">${esc(inv.emoji || "🧳")}</div>
    <p class="pista">${inv.por ? `<span translate="no">${esc(inv.por)}</span> te invitó a` : "Te invitaron a"}</p>
    <h1 translate="no">${esc(inv.nombre || "un viaje")}</h1>
    <p>${inv.emoji === "🧾" ? "Para ver la cuenta y lo que le toca a cada uno." : "Para dividir los gastos del viaje entre todos."}</p>
    <button class="btn grande" id="uOk">${inv.emoji === "🧾" ? "Ver la boleta" : "Unirme al viaje"}</button>
    <a class="lnk" href="#/">Ahora no</a></div>`;
  $("#uOk", host).onclick = async () => {
    $("#uOk", host).disabled = true;
    try {
      await fb.unirse(token, inv.tid, S.user);
      S.pedirQuien = inv.tid;
      ir({ vista: "viaje", tid: inv.tid });
    } catch (e) { $("#uOk", host).disabled = false; fallo("No se pudo entrar", e); }
  };
}
