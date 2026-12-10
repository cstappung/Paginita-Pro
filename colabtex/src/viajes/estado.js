"use strict";
/* Viajes — el estado compartido entre vistas y el «modelo» de un viaje
   (los datos crudos de la base ya ordenados y con lo que se calcula de
   ellos: quién soy yo, mis saldos, etc.). */
import * as C from "./calc.js";

export const S = {
  user: null,
  mis: {},              // misViajes/<uid>: {tid: at}
  misListo: false,
  viajes: {},           // tid → { datos, error }
  ruta: { vista: "lista" },
  filtro: { q: "", cat: "", persona: "" },
  saldosPorMoneda: false,
  actividad: [],
  conectado: true,
  tasasHoy: null,       // { r: {USD: 1, CLP: …}, dia, fuente }
  falloReglas: null,
  verArchivados: false
};

let pintar = () => {};
export const alPintar = f => { pintar = f; };
export const render = () => pintar();

/* ---------- rutas (en el hash, para que «atrás» del teléfono funcione) ----------
   #/                lista de viajes
   #/v/<tid>[/<tab>] un viaje
   #/unir/<token>    el enlace de invitación */
export function leerRuta() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const p = h.split("/").filter(Boolean);
  if (p[0] === "v" && p[1]) return { vista: "viaje", tid: p[1], tab: p[2] || "gastos" };
  if (p[0] === "unir" && p[1]) return { vista: "unir", token: p[1] };
  return { vista: "lista" };
}
export function ir(ruta) {
  const h = ruta.vista === "viaje" ? `#/v/${ruta.tid}${ruta.tab && ruta.tab !== "gastos" ? "/" + ruta.tab : ""}`
    : ruta.vista === "unir" ? `#/unir/${ruta.token}` : "#/";
  if (location.hash !== h) location.hash = h; else render();
}

/* ---------- el modelo de un viaje ----------
   Se recalcula solo cuando cambian los datos (misma referencia → mismo
   modelo), porque lo piden la lista, la cabecera y cada pestaña. */
const cache = new WeakMap();
export function modelo(tid) {
  const v = S.viajes[tid];
  if (!v || !v.datos || !v.datos.meta) return null;
  const d = v.datos;
  if (cache.has(d)) return cache.get(d);
  const meta = d.meta;
  const base = meta.moneda || "CLP";
  const personas = Object.entries(d.personas || {}).map(([id, p]) => Object.assign({ id }, p))
    .sort((a, b) => (a.at || 0) - (b.at || 0));
  const pmap = Object.fromEntries(personas.map(p => [p.id, p]));
  const gastos = Object.entries(d.gastos || {}).map(([id, g]) => Object.assign({ id }, g))
    .sort((a, b) => (b.fecha || "").localeCompare(a.fecha || "") || (b.at || 0) - (a.at || 0));
  const uid = S.user && S.user.uid;
  const yoP = personas.find(p => p.uid === uid);
  const acceso = d.acceso || {};
  const sal = C.saldos(gastos, base)[base] || {};
  const est = C.estadisticas(gastos, base);
  const m = {
    tid, meta, base, personas, pmap, gastos, acceso, tasas: d.tasas || {},
    yo: yoP ? yoP.id : null,
    rol: uid && acceso[uid] ? acceso[uid].rol : null,
    saldos: sal, est,
    nombre: pid => (pmap[pid] ? pmap[pid].nombre : "Alguien")
  };
  m.miSaldo = m.yo ? (sal[m.yo] || 0) : 0;
  m.esDueno = m.rol === "owner";
  cache.set(d, m);
  return m;
}

/* Tasa por omisión para un gasto en `moneda`: la fija del viaje, si la
   hay; si no, la de hoy; si no hay internet, la última que se usó en el
   viaje para esa moneda. */
export function tasaSugerida(m, moneda) {
  if (moneda === m.base) return 1;
  if (m.tasas[moneda] > 0) return m.tasas[moneda];
  const r = S.tasasHoy && S.tasasHoy.r;
  if (r && r[moneda] && r[m.base]) return Number((r[m.base] / r[moneda]).toPrecision(7));
  const previo = m.gastos.find(g => g.moneda === moneda && g.tasa > 0);
  return previo ? previo.tasa : null;
}

/* Las monedas que ya se usaron en el viaje, la del viaje primero: son las
   que se ofrecen arriba del selector. */
export function monedasDelViaje(m) {
  const vistas = new Set([m.base]);
  for (const g of m.gastos) vistas.add(g.moneda);
  for (const k of Object.keys(m.tasas)) vistas.add(k);
  return [...vistas];
}
