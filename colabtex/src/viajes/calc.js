"use strict";
/* ============================================================
   Viajes — las cuentas

   La parte PURA de la app: cómo se reparte un gasto, cuánto debe cada
   uno, qué transferencias dejan a todos a mano, las estadísticas y el
   CSV. Ni DOM ni Firebase: se prueba con `node --test`
   (tests/viajes.test.cjs).

   Un gasto, tal como vive en la base:
     { tipo: "gasto"|"pago", desc, cat, fecha "AAAA-MM-DD",
       total, moneda, tasa,          // total en unidad menor; tasa = 1 moneda en la del viaje
       pagan: {pid: n}, deben: {pid: n},   // enteros, cada mapa suma `total`
       modo, entrada (JSON del formulario), nota, … }

   `pagan` y `deben` se guardan YA calculados, con el modo y lo que se
   escribió al lado solo para poder volver a editarlo. Así el saldo no
   depende de cómo se repartió cada gasto: un pago entre dos personas
   («Ana le devuelve a Beto») es el mismo objeto con tipo "pago",
   pagan {ana} y deben {beto}.
   ============================================================ */
import { decimales, deMenor, aMenor } from "./monedas.js";

/* ---------- categorías ---------- */
export const CATEGORIAS = [
  { id: "alojamiento", nombre: "Alojamiento", emoji: "🏨" },
  { id: "comida", nombre: "Comida", emoji: "🍽️" },
  { id: "super", nombre: "Supermercado", emoji: "🛒" },
  { id: "bares", nombre: "Bares y fiesta", emoji: "🍻" },
  { id: "transporte", nombre: "Transporte", emoji: "🚕" },
  { id: "vuelos", nombre: "Vuelos", emoji: "✈️" },
  { id: "auto", nombre: "Auto y bencina", emoji: "⛽" },
  { id: "actividades", nombre: "Tours y entradas", emoji: "🎟️" },
  { id: "compras", nombre: "Compras", emoji: "🛍️" },
  { id: "salud", nombre: "Salud", emoji: "💊" },
  { id: "regalos", nombre: "Regalos", emoji: "🎁" },
  { id: "servicios", nombre: "Seguros y trámites", emoji: "🧾" },
  { id: "comunicacion", nombre: "Internet y teléfono", emoji: "📶" },
  { id: "otros", nombre: "Otros", emoji: "📦" }
];
const CAT = new Map(CATEGORIAS.map(c => [c.id, c]));
export const categoria = id => CAT.get(id) || CAT.get("otros");

/* El orden importa: «pasaje aéreo» es un vuelo antes que un transporte y
   la «entrada a la disco» es fiesta antes que una actividad. */
const PALABRAS = [
  ["alojamiento", /hotel|hostal|hostel|airbnb|booking|caba[ñn]a|depto|departamento|arriendo casa|camping|alojamiento|posada|motel|refugio/],
  ["vuelos", /vuelo|avi[oó]n|latam|\bsky\b|jetsmart|aerol[ií]nea|pasaje a[eé]reo|aeropuerto|ryanair|iberia|avianca|flybondi|equipaje/],
  ["auto", /bencina|nafta|gasolina|combustible|di[eé]sel|peaje|\btag\b|estacionamiento|parking|rent ?a ?car|arriendo (de )?auto|copec|shell|\bypf\b|petrobras/],
  ["transporte", /uber|cabify|didi|taxi|\bbus\b|micro|metro|tren|colectivo|transfer|ferry|barco|lancha|bici|pasaje|bip/],
  ["bares", /cerveza|chela|\bbar\b|\bpub\b|disco|carrete|copete|trago|vino|pisco|fiesta|cover|previa|terremoto/],
  ["super", /super|l[ií]der|jumbo|unimarc|tottus|santa isabel|carrefour|mercado|minimarket|almac[eé]n|feria|verdura|fruta|oxxo/],
  ["comida", /almuerzo|cena|desayuno|\bonce\b|comida|restor[aá]n|restaurante|pizza|sushi|burger|hamburguesa|caf[eé]|helado|empanada|asado|completo|snack|delivery|rappi|pedidos ?ya|picada/],
  ["actividades", /tour|excursi[oó]n|entrada|museo|parque|ticket|kayak|trekking|clase de|\bski\b|telef[eé]rico|termas|gu[ií]a|concierto|show/],
  ["salud", /farmacia|remedio|m[eé]dico|doctor|cl[ií]nica|hospital|bloqueador|repelente/],
  ["regalos", /regalo|souvenir|recuerdo/],
  ["comunicacion", /\bsim\b|chip|internet|wifi|roaming|e-?sim|datos m[oó]viles|recarga/],
  ["servicios", /seguro|visa|tr[aá]mite|lavander[ií]a|comisi[oó]n|propina|aduana/],
  ["compras", /ropa|zapatilla|tienda|compras?|mall|outlet|duty free/]
];
export function sugerirCategoria(desc) {
  const d = String(desc || "").toLowerCase();
  if (!d.trim()) return null;
  for (const [id, re] of PALABRAS) if (re.test(d)) return id;
  return null;
}

/* ---------- repartir enteros ----------
   Reparte `total` (entero) según pesos, sin perder ni inventar una sola
   unidad: cada uno se lleva la parte entera de lo suyo y las unidades
   que sobran van a los de mayor resto (empate: el que va antes). $100
   entre tres da 34 + 33 + 33, siempre en el mismo orden, así que dos
   personas viendo el mismo gasto ven el mismo reparto. Devuelve null si
   no hay pesos positivos; omite a quien le toca 0. */
export function repartir(total, pesos) {
  const filas = pesos.map(([k, w]) => [k, Number(w)]).filter(([, w]) => w > 0 && Number.isFinite(w));
  const suma = filas.reduce((s, [, w]) => s + w, 0);
  if (!filas.length || !(suma > 0)) return null;
  const f = filas.map(([k, w], i) => {
    const x = total * w / suma;
    const e = Math.floor(x + 1e-9);
    return { k, e, r: x - e, i };
  });
  const orden = [...f].sort((a, b) => b.r - a.r || a.i - b.i);
  let falta = total - f.reduce((s, x) => s + x.e, 0);
  for (let j = 0; falta > 0; j++, falta--) orden[j % orden.length].e++;
  for (let j = orden.length - 1; falta < 0; j--, falta++) orden[(j % orden.length + orden.length) % orden.length].e--;
  const out = {};
  for (const x of f) if (x.e) out[x.k] = x.e;
  return out;
}

const suma = m => Object.values(m || {}).reduce((s, n) => s + n, 0);
const unicos = a => [...new Set((Array.isArray(a) ? a : []).filter(Boolean))];

/* ---------- modos de reparto ---------- */
export const MODOS = [
  { id: "igual", nombre: "Iguales", ayuda: "Todos los marcados pagan lo mismo." },
  { id: "exacto", nombre: "Montos", ayuda: "Escribe cuánto le toca a cada uno." },
  { id: "porcentaje", nombre: "%", ayuda: "Un porcentaje por persona; tienen que sumar 100 %." },
  { id: "partes", nombre: "Partes", ayuda: "Por partes: quien pone 2 paga el doble que quien pone 1 (útil para parejas o niños)." },
  { id: "ajuste", nombre: "± Ajustes", ayuda: "Iguales, pero con un extra o un descuento para alguien (el que pidió el plato caro)." },
  { id: "items", nombre: "Ítems", ayuda: "Ítem por ítem de la boleta; la diferencia con el total (propina, impuestos) se reparte en proporción a lo que consumió cada uno." }
];

/* Calcula lo que le toca a cada uno.
   entrada según el modo:
     igual       { p: [pid…] }
     partes      { v: {pid: partes} }
     porcentaje  { v: {pid: %} }
     exacto      { v: {pid: monto} }            (montos «humanos», 12,5)
     ajuste      { p: [pid…], v: {pid: ±monto} }
     items       { items: [{d, m, p: [pid…]}] }
   Devuelve { deben, falta, extra, ok, error }: `falta` es lo que queda
   sin asignar (negativo si sobra) para que el formulario lo diga. */
export function calcularReparto(modo, entrada, total, moneda) {
  const e = entrada || {};
  const r = (deben, falta = 0, error = "", extra = 0) => {
    const d = deben || {};
    return { deben: d, falta, extra, error, ok: !error && falta === 0 && Object.keys(d).length > 0 && suma(d) === total };
  };
  if (!(total > 0)) return r({}, 0, "Escribe el monto.");
  switch (modo) {
    case "igual": {
      const ps = unicos(e.p);
      if (!ps.length) return r({}, total, "Marca al menos a una persona.");
      return r(repartir(total, ps.map(p => [p, 1])));
    }
    case "partes": {
      const pares = Object.entries(e.v || {}).filter(([, w]) => Number(w) > 0);
      if (!pares.length) return r({}, total, "Pon cuántas partes le tocan a cada uno.");
      return r(repartir(total, pares));
    }
    case "porcentaje": {
      const pares = Object.entries(e.v || {}).map(([p, w]) => [p, Number(w)]).filter(([, w]) => w > 0);
      if (!pares.length) return r({}, total, "Pon el porcentaje de cada uno.");
      const pct = pares.reduce((s, [, w]) => s + w, 0);
      if (Math.abs(pct - 100) > 1e-6) {
        const parcial = Math.min(total, Math.round(total * pct / 100));
        const d = repartir(parcial, pares) || {};
        const quedan = Math.round((100 - pct) * 1000) / 1000;
        return r(d, total - suma(d), quedan > 0 ? `Falta repartir un ${fmtNum(quedan)} %.` : `Sobra un ${fmtNum(-quedan)} %.`);
      }
      return r(repartir(total, pares));
    }
    case "exacto": {
      const d = {};
      for (const [p, v] of Object.entries(e.v || {})) {
        const n = aMenor(v, moneda);
        if (n < 0) return r({}, total, "No puede haber montos negativos.");
        if (n > 0) d[p] = n;
      }
      return r(d, total - suma(d));
    }
    case "ajuste": {
      const ps = unicos(e.p);
      if (!ps.length) return r({}, total, "Marca al menos a una persona.");
      const adj = {};
      for (const p of ps) adj[p] = aMenor((e.v || {})[p] || 0, moneda) || 0;
      const resto = total - suma(adj);
      if (resto < 0) return r({}, resto, "Los ajustes suman más que el total.");
      const base = repartir(resto, ps.map(p => [p, 1])) || {};
      const d = {};
      for (const p of ps) {
        const n = (base[p] || 0) + adj[p];
        if (n < 0) return r({}, 0, "Con ese descuento a alguien le tocaría menos de cero.");
        if (n > 0) d[p] = n;
      }
      return r(d);
    }
    case "items": {
      const items = (Array.isArray(e.items) ? e.items : []).map(it => ({ m: aMenor(it.m, moneda) || 0, p: unicos(it.p) }));
      const sub = {};
      let sumaItems = 0;
      for (const it of items) {
        if (!(it.m > 0)) continue;
        if (!it.p.length) return r({}, total, "Cada ítem tiene que tener a alguien.");
        sumaItems += it.m;
        for (const [p, n] of Object.entries(repartir(it.m, it.p.map(p => [p, 1])))) sub[p] = (sub[p] || 0) + n;
      }
      if (!sumaItems) return r({}, total, "Agrega los ítems de la boleta.");
      const extra = total - sumaItems;
      if (extra < 0) return r(sub, extra, "Los ítems suman más que el total.");
      const reparteExtra = extra > 0 ? repartir(extra, Object.entries(sub)) : {};
      const d = {};
      for (const p of Object.keys(sub)) d[p] = sub[p] + (reparteExtra[p] || 0);
      return r(d, 0, "", extra);
    }
  }
  return r({}, total, "Modo de reparto desconocido.");
}
const fmtNum = x => String(Math.round(x * 100) / 100).replace(".", ",");

/* Lo que pagó cada uno: un solo pagador, o varios con su monto. */
export function calcularPagan(entrada, total, moneda) {
  if (typeof entrada === "string") return { pagan: entrada ? { [entrada]: total } : {}, falta: entrada ? 0 : total, ok: !!entrada && total > 0 };
  const d = {};
  for (const [p, v] of Object.entries(entrada || {})) { const n = aMenor(v, moneda); if (n > 0) d[p] = n; }
  const falta = total - suma(d);
  return { pagan: d, falta, ok: total > 0 && falta === 0 && Object.keys(d).length > 0 };
}

/* ¿El gasto cuadra? Lo comprueba el formulario antes de guardar y la
   lectura antes de contar: un gasto que no suma lo mismo por los dos
   lados desequilibraría todos los saldos del viaje. */
export function esValido(g) {
  if (!g || !(g.total > 0) || !Number.isInteger(g.total)) return false;
  for (const lado of ["pagan", "deben"]) {
    const m = g[lado];
    if (!m || typeof m !== "object") return false;
    const vals = Object.values(m);
    if (!vals.length || vals.some(n => !Number.isInteger(n) || n <= 0)) return false;
    if (suma(m) !== g.total) return false;
  }
  return g.tasa > 0;
}

/* ---------- conversión a la moneda del viaje ----------
   Se convierte el TOTAL y luego se reparte con los mismos pesos, en vez
   de convertir a cada persona por separado: redondear cada parte por su
   lado descuadraba el gasto en uno o dos pesos, y con cien gastos el
   viaje entero dejaba de sumar cero. */
export function enMoneda(g, base) {
  if (g.moneda === base) return { total: g.total, pagan: g.pagan || {}, deben: g.deben || {} };
  const T = Math.round(deMenor(g.total, g.moneda) * (Number(g.tasa) || 0) * 10 ** decimales(base));
  if (!(T > 0)) return { total: 0, pagan: {}, deben: {} };
  return {
    total: T,
    pagan: repartir(T, Object.entries(g.pagan || {})) || {},
    deben: repartir(T, Object.entries(g.deben || {})) || {}
  };
}

/* Saldo de cada persona: positivo = le deben, negativo = debe.
   Con `base` todo se convierte y sale { [base]: {pid: n} }; sin ella,
   cada moneda va por su lado ({ USD: {…}, CLP: {…} }), que es lo que
   quiere quien prefiere devolver los dólares en dólares. */
export function saldos(gastos, base) {
  const out = {};
  for (const g of gastos) {
    if (!esValido(g)) continue;
    const m = base ? enMoneda(g, base) : g;
    const cur = base || g.moneda;
    const b = out[cur] || (out[cur] = {});
    for (const [p, n] of Object.entries(m.pagan)) b[p] = (b[p] || 0) + n;
    for (const [p, n] of Object.entries(m.deben)) b[p] = (b[p] || 0) - n;
  }
  for (const cur of Object.keys(out)) {
    for (const p of Object.keys(out[cur])) if (!out[cur][p]) delete out[cur][p];
    if (!Object.keys(out[cur]).length) delete out[cur];
  }
  return out;
}

/* ---------- quién le paga a quién ----------
   Simplificado: el mínimo práctico de transferencias. Primero se casan
   las deudas que coinciden exactas (una transferencia en vez de dos),
   luego el mayor deudor le paga al mayor acreedor hasta que nadie debe
   nada. Con n personas salen como mucho n − 1 transferencias, aunque
   Ana nunca le haya prestado nada a Carla directamente. */
export function simplificar(bal) {
  const acre = [], deu = [];
  for (const [p, n] of Object.entries(bal || {})) {
    if (n > 0) acre.push({ p, n }); else if (n < 0) deu.push({ p, n: -n });
  }
  const out = [];
  const cmp = (a, b) => b.n - a.n || (a.p < b.p ? -1 : a.p > b.p ? 1 : 0);
  acre.sort(cmp); deu.sort(cmp);
  for (const d of deu) {
    const a = acre.find(x => x.n === d.n && x.n > 0);
    if (a) { out.push({ de: d.p, para: a.p, monto: d.n }); a.n = 0; d.n = 0; }
  }
  let A = acre.filter(x => x.n > 0), D = deu.filter(x => x.n > 0);
  while (A.length && D.length) {
    A.sort(cmp); D.sort(cmp);
    const a = A[0], d = D[0], m = Math.min(a.n, d.n);
    out.push({ de: d.p, para: a.p, monto: m });
    a.n -= m; d.n -= m;
    A = A.filter(x => x.n > 0); D = D.filter(x => x.n > 0);
  }
  return out;
}

/* Sin simplificar: lo que cada uno le debe a cada otro según los gastos
   en que estuvieron juntos (en cada gasto, quien quedó debiendo le debe
   a quien adelantó, en proporción), compensado par a par. Devuelve
   { moneda: [{de, para, monto}] }. */
export function deudasDirectas(gastos, base) {
  const M = {};
  for (const g of gastos) {
    if (!esValido(g)) continue;
    const m = base ? enMoneda(g, base) : g;
    const cur = base || g.moneda;
    const net = {};
    for (const [p, n] of Object.entries(m.pagan)) net[p] = (net[p] || 0) + n;
    for (const [p, n] of Object.entries(m.deben)) net[p] = (net[p] || 0) - n;
    const acre = Object.entries(net).filter(([, n]) => n > 0);
    const mc = M[cur] || (M[cur] = {});
    for (const [d, n] of Object.entries(net)) {
      if (n >= 0) continue;
      for (const [a, x] of Object.entries(repartir(-n, acre) || {})) {
        const k = d + "\u0000" + a;
        mc[k] = (mc[k] || 0) + x;
      }
    }
  }
  const out = {};
  for (const [cur, mc] of Object.entries(M)) {
    const lista = [];
    const vistos = new Set();
    for (const k of Object.keys(mc)) {
      const [d, a] = k.split("\u0000");
      const par = d < a ? d + "\u0000" + a : a + "\u0000" + d;
      if (vistos.has(par)) continue;
      vistos.add(par);
      const x = (mc[d + "\u0000" + a] || 0) - (mc[a + "\u0000" + d] || 0);
      if (x > 0) lista.push({ de: d, para: a, monto: x });
      else if (x < 0) lista.push({ de: a, para: d, monto: -x });
    }
    lista.sort((x, y) => y.monto - x.monto);
    if (lista.length) out[cur] = lista;
  }
  return out;
}

/* ---------- estadísticas (en la moneda del viaje) ---------- */
export function estadisticas(gastos, base) {
  const r = { total: 0, n: 0, pagos: 0, porCategoria: {}, porDia: {}, consumo: {}, pagado: {}, mayor: null, porMoneda: {} };
  for (const g of gastos) {
    if (!esValido(g)) continue;
    const m = enMoneda(g, base);
    if (g.tipo === "pago") { r.pagos += m.total; continue; }
    r.total += m.total; r.n++;
    const c = g.cat || "otros";
    r.porCategoria[c] = (r.porCategoria[c] || 0) + m.total;
    if (g.fecha) r.porDia[g.fecha] = (r.porDia[g.fecha] || 0) + m.total;
    r.porMoneda[g.moneda] = (r.porMoneda[g.moneda] || 0) + g.total;
    for (const [p, n] of Object.entries(m.deben)) r.consumo[p] = (r.consumo[p] || 0) + n;
    for (const [p, n] of Object.entries(m.pagan)) r.pagado[p] = (r.pagado[p] || 0) + n;
    if (!r.mayor || m.total > r.mayor.monto) r.mayor = { id: g.id, desc: g.desc, monto: m.total };
  }
  return r;
}

/* ---------- fechas ---------- */
export function hoyISO(d = new Date()) {
  const z = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export const esFecha = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const FMT_FECHA = new Intl.DateTimeFormat("es-CL", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const FMT_FECHA_CORTA = new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "short", timeZone: "UTC" });
const FMT_FECHA_ANIO = new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const aFecha = s => new Date(s + "T00:00:00Z");
export const fechaLarga = s => esFecha(s) ? FMT_FECHA.format(aFecha(s)) : "";
export const fechaCorta = s => esFecha(s) ? FMT_FECHA_CORTA.format(aFecha(s)) : "";
export function rangoFechas(desde, hasta) {
  if (!esFecha(desde) && !esFecha(hasta)) return "";
  if (esFecha(desde) && esFecha(hasta)) {
    if (desde === hasta) return FMT_FECHA_ANIO.format(aFecha(desde));
    return `${FMT_FECHA_CORTA.format(aFecha(desde))} – ${FMT_FECHA_ANIO.format(aFecha(hasta))}`;
  }
  return FMT_FECHA_ANIO.format(aFecha(esFecha(desde) ? desde : hasta));
}
export function diasEntre(desde, hasta) {
  if (!esFecha(desde) || !esFecha(hasta)) return 0;
  return Math.round((aFecha(hasta) - aFecha(desde)) / 864e5) + 1;
}

/* ---------- CSV ---------- */
const celda = v => {
  const s = v == null ? "" : String(v);
  return /[",\n\r;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const numCSV = (n, cod) => deMenor(n, cod).toFixed(decimales(cod));

/* Una fila por gasto con el neto de cada persona (pagó − le tocaba) en
   la moneda del gasto, como el CSV de Splitwise, y al final el saldo de
   cada uno en la moneda del viaje. Lleva BOM para que Excel lea las
   tildes. `personas`: [{id, nombre}]. */
export function aCSV(viaje, gastos, personas) {
  const base = viaje.moneda;
  const cab = ["Fecha", "Descripción", "Categoría", "Tipo", "Monto", "Moneda", `Tasa a ${base}`, `Monto en ${base}`, "Pagó", "Nota", ...personas.map(p => p.nombre)];
  const L = [cab.map(celda).join(",")];
  const nombre = id => (personas.find(p => p.id === id) || {}).nombre || "?";
  const orden = [...gastos].filter(esValido).sort((a, b) => (a.fecha || "").localeCompare(b.fecha || "") || (a.at || 0) - (b.at || 0));
  for (const g of orden) {
    const m = enMoneda(g, base);
    const net = {};
    for (const [p, n] of Object.entries(g.pagan)) net[p] = (net[p] || 0) + n;
    for (const [p, n] of Object.entries(g.deben)) net[p] = (net[p] || 0) - n;
    L.push([
      g.fecha, g.desc, g.tipo === "pago" ? "Pago" : categoria(g.cat).nombre, g.tipo === "pago" ? "Pago" : "Gasto",
      numCSV(g.total, g.moneda), g.moneda, g.tasa, numCSV(m.total, base),
      Object.entries(g.pagan).map(([p, n]) => `${nombre(p)} ${numCSV(n, g.moneda)}`).join(" + "),
      g.nota || "",
      ...personas.map(p => numCSV(net[p.id] || 0, g.moneda))
    ].map(celda).join(","));
  }
  const bal = saldos(gastos, base)[base] || {};
  L.push(["", `Saldo final (${base})`, "", "", "", "", "", "", "", "", ...personas.map(p => numCSV(bal[p.id] || 0, base))].map(celda).join(","));
  return "﻿" + L.join("\r\n") + "\r\n";
}

/* CSV según RFC 4180 (comillas, comillas dobladas, saltos dentro de
   comillas). Admite «;» como separador si la cabecera lo usa (Excel en
   español). */
export function leerCSV(texto) {
  const t = String(texto || "").replace(/^﻿/, "");
  const primera = t.split(/\r?\n/, 1)[0] || "";
  const sep = (primera.match(/;/g) || []).length > (primera.match(/,/g) || []).length ? ";" : ",";
  const filas = [];
  let fila = [], campo = "", comillas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (comillas) {
      if (c === '"') { if (t[i + 1] === '"') { campo += '"'; i++; } else comillas = false; }
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      fila.push(campo); filas.push(fila); fila = []; campo = "";
    } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  return filas.filter(f => f.some(c => c.trim()));
}

/* ---------- importar desde Splitwise ----------
   El CSV que exporta Splitwise de un grupo: Date, Description, Category,
   Cost, Currency y una columna por persona con su NETO en ese gasto
   (pagó − le tocaba). La última fila, «Total balance», no tiene fecha.
   Del neto no se puede saber quién pagó cuánto si pagaron varios, pero
   sí reconstruir un gasto que deja exactamente los mismos saldos (ver
   `desdeNetos`). */
const CAT_SPLITWISE = [
  [/hotel|rent|lodging|alojamiento|hospedaje/i, "alojamiento"], [/plane|flight|avi[oó]n|vuelo/i, "vuelos"],
  [/gas\/fuel|fuel|parking|\bcar\b|combustible|gasolina|estacionamiento/i, "auto"],
  [/taxi|bus|train|transport|bicycle|transporte/i, "transporte"], [/groceries|supermercado|comestibles/i, "super"],
  [/liquor|alcohol|licor/i, "bares"], [/dining|food|restaurant|comida|restaurante|cena/i, "comida"],
  [/entertainment|movies|games|sports|music|entretenimiento/i, "actividades"], [/medical|salud|m[eé]dic/i, "salud"],
  [/gift|regalo/i, "regalos"], [/clothing|household|electronics|furniture|ropa|hogar/i, "compras"],
  [/insurance|taxes|seguro|impuesto/i, "servicios"], [/phone|tv|internet|tel[eé]fono/i, "comunicacion"]
];
export function categoriaSplitwise(c) {
  for (const [re, id] of CAT_SPLITWISE) if (re.test(c || "")) return id;
  return "otros";
}
export function leerSplitwise(texto) {
  const filas = leerCSV(texto);
  if (filas.length < 2) throw new Error("El archivo está vacío.");
  const cab = filas[0].map(c => c.trim());
  if (cab.length < 6) throw new Error("No parece un CSV exportado de Splitwise (faltan columnas).");
  const personas = cab.slice(5);
  const gastos = [];
  for (const f of filas.slice(1)) {
    const fecha = (f[0] || "").trim().slice(0, 10);
    if (!esFecha(fecha)) continue;
    const moneda = (f[4] || "").trim().toUpperCase();
    const costo = Number(String(f[3] || "").replace(",", "."));
    if (!/^[A-Z]{3}$/.test(moneda) || !(costo > 0)) continue;
    const netos = {};
    personas.forEach((nom, i) => {
      const n = Number(String(f[5 + i] || "0").replace(",", "."));
      if (n) netos[nom] = n;
    });
    const catTxt = (f[2] || "").trim();
    gastos.push({ fecha, desc: (f[1] || "").trim() || "(sin descripción)", catTxt, moneda, costo, netos, pago: /^(payment|pago)$/i.test(catTxt) });
  }
  if (!gastos.length) throw new Error("No encontré gastos con fecha en el archivo.");
  return { personas, gastos };
}
/* De los netos de un gasto (enteros que suman cero) saca un `pagan` y un
   `deben` que dejan los mismos saldos. Si pagó una sola persona el
   resultado es exacto; si pagaron varias, se supone que lo hicieron en
   proporción a su neto. Si el redondeo dejó la suma en ±1, el que más
   pesa absorbe la diferencia. */
export function desdeNetos(totalMenor, netos) {
  const n = {};
  for (const [k, v] of Object.entries(netos)) if (v) n[k] = v;
  const desfase = suma(n);
  if (desfase) {
    const k = Object.keys(n).sort((a, b) => Math.abs(n[b]) - Math.abs(n[a]))[0];
    if (k) n[k] -= desfase;
  }
  const pos = Object.entries(n).filter(([, v]) => v > 0);
  const sumPos = pos.reduce((s, [, v]) => s + v, 0);
  if (!sumPos) return null;
  const T = Math.max(totalMenor, sumPos);
  const pagan = repartir(T, pos);
  const deben = {};
  for (const [k, v] of Object.entries(n)) {
    const x = v > 0 ? pagan[k] - v : -v;
    if (x > 0) deben[k] = x;
  }
  return { total: T, pagan, deben };
}

/* ---------- el resumen para mandar por WhatsApp ---------- */
export function resumenTexto({ viaje, nombre, transferencias, total, fmt, datosPago }) {
  const L = [`${viaje.emoji || "🧳"} ${viaje.nombre} — cuentas al ${fechaCorta(hoyISO())}`];
  if (total != null) L.push(`Total gastado: ${fmt(total, viaje.moneda)}`);
  L.push("");
  const lista = Object.entries(transferencias).flatMap(([cur, ts]) => ts.map(t => ({ ...t, cur })));
  if (!lista.length) L.push("✅ Todos a mano, nadie le debe nada a nadie.");
  else {
    L.push("Para quedar a mano:");
    for (const t of lista) L.push(`• ${nombre(t.de)} → ${nombre(t.para)}: ${fmt(t.monto, t.cur)}`);
    const conDatos = [...new Set(lista.map(t => t.para))].filter(p => datosPago && datosPago(p));
    if (conDatos.length) {
      L.push("", "Datos para transferir:");
      for (const p of conDatos) L.push(`${nombre(p)}: ${datosPago(p)}`);
    }
  }
  return L.join("\n");
}
