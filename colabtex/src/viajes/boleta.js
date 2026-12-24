"use strict";
/* ============================================================
   Viajes — la boleta: ítems, quién consumió cada uno, y la propina

   La parte PURA (ni DOM ni Firebase; tests/boleta.test.cjs). Todo el
   dinero en enteros de la unidad menor, como en calc.js.

   Una boleta en edición:
     { moneda, desc, fecha, cat,
       items: [{ d, q, m, p: [pid…] }],   // m = precio de la LÍNEA (no por unidad)
       dcto, cargo,                       // de toda la boleta, siempre ≥ 0
       impreso,                           // lo que dice el papel, sin propina (0 = no se sabe)
       prop: { t: "pct"|"monto", v, por: { pid: { t: "pct"|"monto", v } } } }

   La propina general es un porcentaje para todos (10 % por omisión) o un
   monto total de la mesa; quien está en `por` tiene la suya, y con un monto
   total el resto cubre lo que falta.

   Se guarda como un gasto normal del viaje (modo "items") con `pagan` y
   `deben` ya calculados: los saldos no saben nada de boletas. Lo de aquí
   va compacto en `entrada.b`, solo para volver a editarla.
   ============================================================ */
import { repartir, categoria, CATEGORIAS, esFecha, sugerirCategoria } from "./calc.js";
import { aMenor, leerMonto, decimales, MONEDAS } from "./monedas.js";

export const PROPINA_ESTANDAR = 10;
export const MAX_ITEMS = 80;
const TOPE_ENTRADA = 8000;       // el de la regla de `entrada`

export const nuevaBoleta = (moneda, fecha) => ({
  moneda, desc: "", fecha, cat: "comida", items: [], dcto: 0, cargo: 0, impreso: 0,
  prop: { t: "pct", v: PROPINA_ESTANDAR, por: {} }
});

const suma = m => Object.values(m).reduce((s, n) => s + n, 0);
const entero = n => (Number.isFinite(n) ? Math.round(n) : 0);
const positivo = n => Math.max(0, entero(n));

/* ---------- la cuenta ----------
   1. cada ítem se parte en iguales entre sus personas;
   2. el descuento y los cargos se reparten según lo consumido;
   3. la propina de cada uno sale de lo suyo ya con descuento.
   El total es la suma de las partes, así que siempre cuadra. Con ítems
   sin asignar devuelve igual lo que va (para la vista previa) y ok=false. */
export function calcularBoleta(b) {
  const sub = {}, sinAsignar = [];
  let sumaItems = 0, asignado = 0;
  b.items.forEach((it, i) => {
    const m = positivo(it.m);
    if (!m) return;
    sumaItems += m;
    const ps = [...new Set(it.p || [])];
    if (!ps.length) { sinAsignar.push(i); return; }
    asignado += m;
    for (const [p, n] of Object.entries(repartir(m, ps.map(p => [p, 1])))) sub[p] = (sub[p] || 0) + n;
  });
  const neto = sumaItems - positivo(b.dcto) + positivo(b.cargo);
  const r = { sumaItems, neto, consumo: {}, propina: {}, deben: {}, totalPropina: 0, total: 0, sinAsignar, falta: sumaItems - asignado, error: "", ok: false };
  if (!sumaItems) { r.error = "Agrega los ítems de la boleta."; return r; }
  if (neto <= 0) { r.error = "El descuento es mayor que lo consumido."; return r; }
  const parte = sinAsignar.length ? Math.round(neto * asignado / sumaItems) : neto;
  r.consumo = parte === asignado ? sub : (asignado && repartir(parte, Object.entries(sub))) || {};
  Object.assign(r.propina, propinas(b.prop, r.consumo));
  for (const p of new Set([...Object.keys(r.consumo), ...Object.keys(r.propina)])) {
    const n = (r.consumo[p] || 0) + (r.propina[p] || 0);
    if (n) r.deben[p] = n;
  }
  r.totalPropina = suma(r.propina);
  r.total = neto + r.totalPropina;
  if (sinAsignar.length) r.error = sinAsignar.length === 1 ? "Falta decir quién consumió 1 ítem." : `Falta decir quién consumió ${sinAsignar.length} ítems.`;
  else r.ok = suma(r.deben) === r.total;
  return r;
}
function propinas(prop, consumo) {
  const P = prop || {}, por = P.por || {}, out = {}, generales = [];
  for (const [p, n] of Object.entries(consumo)) {
    const x = por[p];
    if (!x) { generales.push([p, n]); continue; }
    out[p] = x.t === "monto" ? positivo(x.v) : Math.round(n * Math.max(0, x.v || 0) / 100);
  }
  /* Se redondea la suma y no persona por persona: así el 10 % de la mesa da
     lo mismo que imprime la boleta. Si la propina es un monto para la mesa,
     lo que alguien puso aparte se descuenta de lo que cubre el resto. */
  const mesa = P.t === "monto"
    ? Math.max(0, positivo(P.v) - suma(out))
    : Math.round(generales.reduce((s, g) => s + g[1], 0) * Math.max(0, P.v || 0) / 100);
  if (mesa) Object.assign(out, repartir(mesa, generales) || {});
  for (const p of Object.keys(out)) if (!out[p]) delete out[p];
  return out;
}

/* «3 cervezas $9.000» → tres ítems de una, para dárselas a personas distintas. */
export function separarItem(items, i) {
  const it = items[i], n = Math.min(it.q || 1, 20);
  if (n < 2) return items;
  const partes = repartir(positivo(it.m), Array.from({ length: n }, (_, k) => [k, 1])) || {};
  const sueltos = Array.from({ length: n }, (_, k) => ({ d: it.d, q: 1, m: partes[k] || 0, p: [...it.p] }));
  return [...items.slice(0, i), ...sueltos, ...items.slice(i + 1)];
}

/* ---------- guardar y volver a abrir ----------
   Las personas van una vez y los ítems las nombran por posición: con sus
   ids repetidos en cada ítem, una boleta larga entre ocho pasaba el tope
   de la regla y el JSON quedaba cortado. */
export function aEntrada(b, pagador) {
  for (let largo = 60; ; largo -= 15) {
    const g = [...new Set([...b.items.flatMap(it => it.p), ...Object.keys(b.prop.por || {})])];
    const txt = JSON.stringify({
      modo: "items", pagador, b: {
        v: 1, g, i: b.items.filter(it => it.m > 0).map(it => [String(it.d || "").slice(0, largo), it.q || 1, it.m, it.p.map(p => g.indexOf(p))]),
        dc: b.dcto || 0, ca: b.cargo || 0, im: b.impreso || 0,
        pr: { t: b.prop.t, v: b.prop.v, por: Object.fromEntries(Object.entries(b.prop.por || {}).map(([p, x]) => [g.indexOf(p), [x.t, x.v]])) }
      }
    });
    if (txt.length <= TOPE_ENTRADA) return txt;
    if (largo <= 15) return null;
  }
}
/* De un gasto guardado a la boleta, o null si no nació de una. Los
   índices repetidos aparecen al fusionar a dos personas del viaje. */
export function deGasto(g) {
  let e;
  try { e = JSON.parse((g && g.entrada) || "null"); } catch (x) { return null; }
  const c = e && e.b;
  if (!c || !Array.isArray(c.i) || !Array.isArray(c.g)) return null;
  const por = {};
  for (const [i, x] of Object.entries((c.pr && c.pr.por) || {})) if (c.g[i] && Array.isArray(x)) por[c.g[i]] = { t: x[0], v: x[1] };
  return {
    moneda: g.moneda, desc: g.desc, fecha: g.fecha, cat: g.cat || "comida",
    items: c.i.map(x => ({ d: x[0], q: x[1], m: x[2], p: [...new Set((x[3] || []).map(i => c.g[i]).filter(Boolean))] })),
    dcto: c.dc || 0, cargo: c.ca || 0, impreso: c.im || 0,
    prop: { t: (c.pr && c.pr.t) || "pct", v: c.pr ? c.pr.v : PROPINA_ESTANDAR, por }, pagador: e.pagador
  };
}

/* ================================================================
   LO QUE SE LEYÓ DE LA FOTO → una boleta que cuadre

   El lector (leerTexto, más abajo) entrega montos «humanos»:
     { comercio, fecha, moneda, categoria, items: [{ nombre, cantidad, unitario, total }],
       descuento, cargo, subtotal, total, propina }
   ================================================================ */
export function deLectura(l, monedaDef, hoy) {
  const moneda = MONEDAS.some(m => m[0] === l.moneda) ? l.moneda : monedaDef;
  const n = x => { const v = Number(x); return Number.isFinite(v) ? aMenor(v, moneda) : 0; };
  let dcto = Math.abs(n(l.descuento)), cargo = positivo(n(l.cargo));
  let items = [], restas = 0;
  for (const it of (Array.isArray(l.items) ? l.items : []).slice(0, MAX_ITEMS)) {
    const q = Math.min(999, Math.max(1, Math.round(Number(it.cantidad)) || 1));
    const uni = n(it.unitario);
    const m = n(it.total) || uni * q;
    if (m < 0) { restas -= m; continue; }          // «Promo 2x1  −3.990»: un descuento escrito como ítem
    if (!m) continue;
    items.push({ d: limpiaNombre(it.nombre), q, m, u: uni, p: [], ...(it.duda ? { duda: true } : {}) });
  }
  /* El descuento puede venir en su línea, como ítem negativo o en los dos. */
  if (restas && restas !== dcto) dcto += restas;
  const s = () => items.reduce((a, it) => a + it.m, 0);
  const propina = positivo(n(l.propina)), subtotal = positivo(n(l.subtotal));
  /* Un total menor que un ítem es un número al que le faltó un pedazo. */
  const total = dcto || positivo(n(l.total)) >= Math.max(0, ...items.map(it => it.m)) ? positivo(n(l.total)) : 0;
  /* Lo que debería dar sin propina. En Chile el papel trae la propina
     sugerida sumada al final o no, según el local: vale la cifra que calce. */
  const cifras = [total, total - propina, subtotal, subtotal - dcto + cargo].filter(x => x > 0);
  const calza = x => cifras.includes(x);
  if (cifras.length && !calza(s() - dcto + cargo)) {
    /* Tomó el precio por unidad como si fuera el de la línea. */
    const porQ = items.map(it => (it.q > 1 && it.m === it.u ? { ...it, m: it.u * it.q } : it));
    const sq = porQ.reduce((a, it) => a + it.m, 0);
    if (sq !== s() && calza(sq - dcto + cargo)) items = porQ;
    /* Un «cargo» que ya venía en los precios (el IVA), o un descuento ya aplicado a cada línea. */
    else if (cargo && calza(s() - dcto)) cargo = 0;
    else if (dcto && calza(s() + cargo)) dcto = 0;
    else if ((dcto || cargo) && calza(s())) { dcto = 0; cargo = 0; }
  }
  const neto = s() - dcto + cargo;
  const impreso = calza(neto) ? neto : (total ? (propina && total - propina > 0 && subtotal && total - propina === subtotal - dcto + cargo ? total - propina : total) : subtotal);
  let desc = String(l.comercio || "").replace(/\s+/g, " ").trim().slice(0, 80);
  if (/\p{Lu}{5}/u.test(desc) && desc === desc.toUpperCase()) desc = desc.toLowerCase().replace(/(^|[\s'&.-])\p{L}/gu, c => c.toUpperCase());
  const cat = CATEGORIAS.some(c => c.id === l.categoria) ? l.categoria : sugerirCategoria(desc) || "comida";
  /* Una fecha futura o de hace años es un error de lectura. */
  const fecha = esFecha(l.fecha) && !(l.fecha > hoy) && Number(hoy.slice(0, 4)) - Number(l.fecha.slice(0, 4)) <= 2 ? l.fecha : hoy;
  return Object.assign(nuevaBoleta(moneda, fecha), {
    desc, cat: categoria(cat).id, items: items.map(({ u, ...it }) => it), dcto, cargo, impreso
  });
}
function limpiaNombre(s) {
  const t = String(s || "").replace(/\s+/g, " ").replace(/^[\s\-–—*.:|]+|[\s\-–—*.:|]+$/g, "").slice(0, 60);
  /* TODO EN MAYÚSCULAS, como imprimen las cajas, se lee peor en la lista. */
  return t && t === t.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(t) ? t.charAt(0) + t.slice(1).toLowerCase() : t || "Ítem";
}

/* ---------- el texto que saca el lector del teléfono ----------
   Una línea es un ítem si termina en un precio y no es una de las de
   siempre (total, IVA, RUT, vuelto…). */
const RUIDO = /\b(r\.?u\.?t|boleta|factura|folio|ticket|mesa|garz[oó]n|mesero|atendid|cajer|caja|fecha|hora|fono|tel[eé]?f|direcci|avda?\b|giro|s\.?i\.?i|timbre|resoluci|verifique|gracias|vuelto|cambio|efectivo|tarjeta|d[eé]bito|cr[eé]dito|visa|mastercard|redcompra|transbank|aprobaci|operaci|cuotas|puntos|cliente|comensal|personas|www|http|n[°ºo]\s*\d|i\.?v\.?a|neto|exento|cash|change|card|orden|pedido|sucursal|art[ií]culos|items?:)/i;
const NUM = "-?\\$?\\s?-?\\d{1,3}(?:[.,]\\d{3})+(?:[.,]\\d{2})?|-?\\$?\\s?-?\\d+(?:[.,]\\d{1,2})?";
export function leerTexto(texto, moneda) {
  const dec = decimales(moneda);
  const out = { comercio: "", fecha: "", items: [], descuento: 0, cargo: 0, subtotal: 0, total: 0, propina: 0 };
  const precio = t => {
    let s = t.replace(/\s/g, "");
    /* «12.90» en pesos es un «12.900» al que se le perdió la última cifra:
       mejor un ítem casi bien (la suma avisa que no cuadra) que uno menos. */
    if (!dec && /^-?\$?\d{1,3}[.,]\d{2}$/.test(s)) s += "0";
    const v = leerMonto(s.replace(/-/g, ""), moneda);
    if (!Number.isFinite(v)) return NaN;
    /* Sin separador de miles ni «$», un número chico es una mesa o una cantidad, no un precio. */
    if (dec ? !/[.,]\d{2}$/.test(s) && !s.includes("$") : !/[.,]\d{3}/.test(s) && !s.includes("$") && v < 100) return NaN;
    return s.includes("-") ? -v : v;
  };
  const alFinal = new RegExp(`^(.*?)(?:^|[\\s.:=…_]+|(?=\\$))(${NUM})\\s*-?\\s*[A-Za-z*|]?$`);
  /* «Av. Providencia 1373»: una cifra de miles sin punto ni «$» solo se
     cree si en toda la boleta los precios vienen así, o entre los ítems. */
  const pelado = t => !dec && /^\d{4,}$/.test(t.trim());
  let previa = "";                                   // un nombre cuyo precio viene en la línea de abajo
  for (const cruda of String(texto || "").split(/\n/)) {
    /* «12. 900» y «12 .900» son un solo número partido por el lector. */
    const l = cruda.replace(/(\d)\s?([.,])\s?(?=\d{3}(?!\d))/g, "$1$2").replace(/(\d)€/g, "$10").replace(/[|_~«»"“”]+/g, " ").replace(/\s+/g, " ").trim()
      .replace(/ [sS§] ?(?=\d{1,3}[.,]\d{3}(?!\d))/g, " $")      // un «$» borroso
      .replace(/^(?:1|\p{Lu}{1,2}) (?=\d{1,2} \p{L})/u, "")          // el borde izquierdo, leído como un 1 o una letra
      .replace(/^\p{L}{1,2}(?=\d{1,2}\s+\p{L})|^\S{1,2}\s+(?=\d{6,14}\s)/u, "")
      .replace(/(\d)(?:\s+[^\d\s]{1,2}){1,3}$/, "$1");   // el borde del papel, leído como letras
    if (l.length < 3) continue;
    const f = !out.fecha && /(?:^|\D)(\d{1,2})[/.-](\d{1,2})[/.-](20\d\d|\d\d)(?!\d)/.exec(l);
    if (f) {                                         // día/mes/año; al revés solo si no hay otra (12/20/2026)
      const dm = +f[2] > 12 ? [f[2], f[1]] : [f[1], f[2]];
      const iso = `${f[3].length === 2 ? "20" + f[3] : f[3]}-${dm[1].padStart(2, "0")}-${dm[0].padStart(2, "0")}`;
      if (esFecha(iso)) { out.fecha = iso; previa = ""; continue; }
    }
    const x = alFinal.exec(l);
    let v = x ? precio(x[2]) : NaN;
    if (x && /-\s*[A-Za-z]?$/.test(l) && v > 0) v = -v;
    let nombre = x ? x[1].trim() : l;
    if (!Number.isFinite(v) || !v) {
      if (!out.comercio && /[A-Za-zÁÉÍÓÚÑáéíóúñ]{4}/.test(l) && !RUIDO.test(l)) out.comercio = l.replace(/[^\p{L}\p{N}\s&'.-]/gu, "").trim();
      else previa = /[A-Za-zÁÉÍÓÚÑáéíóúñ]{3}/.test(l) && !RUIDO.test(l) ? l : "";
      continue;
    }
    const a = Math.abs(v);
    if (/propina|servicio sug|tip\b|gratuity/i.test(nombre) && !/^(sub)?\s*total/i.test(nombre)) { out.propina = a; previa = ""; continue; }
    if (/sub\s*-?\s*total|\S{1,3}t[o0]ta[l1i]\b/i.test(nombre)) { out.subtotal = a; previa = ""; continue; }
    if (/\bt[o0]ta[l1i]\b|monto a pagar/i.test(nombre)) { if (!/ahorr|descuento|iva/i.test(nombre)) out.total = Math.max(out.total, a); previa = ""; continue; }
    if (/desc(uen)?to|dcto|dscto|rebaja|ahorro|oferta|promo|discount/i.test(nombre) && (v < 0 || /desc|dcto|dscto|rebaja|ahorro|discount/i.test(nombre))) { out.descuento += a; previa = ""; continue; }
    if (/env[ií]o|despacho|delivery|cubierto|\btax\b/i.test(nombre)) { out.cargo += a; previa = ""; continue; }
    if (RUIDO.test(nombre) || out.total) { previa = ""; continue; }      // después del total viene el pago
    nombre = nombre.replace(/^\d{6,14}\s+/, "");                          // el código de barras
    let q = 1;
    const u = new RegExp(`(\\d{1,3})\\s*(?:un\\.?|u\\.?)?\\s*[xX*@]{1,2}\\s*(${NUM})$`).exec(nombre);
    if (u) { q = +u[1]; nombre = nombre.slice(0, u.index).trim(); }       // «COCA COLA 2 x 1.990   3.980»
    else {
      const c = /^(\d{1,2})\s*(?:[xX*]\s*|un\.?\s+)?(?=[A-Za-zÁÉÍÓÚÑáéíóúñ])/.exec(nombre);
      if (c) { q = +c[1] || 1; nombre = nombre.slice(c[0].length); }
      const uni = new RegExp(`\\s(${NUM})$`).exec(nombre);               // columna de precio por unidad
      const pu = uni ? precio(uni[1]) : NaN;
      if (pu > 0 && Math.abs(pu * q - a) < 0.005) nombre = nombre.slice(0, uni.index);
    }
    if (!/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}/.test(nombre)) {
      if (!previa) continue;
      nombre = previa.replace(/^\d{6,14}\s+/, "");
    }
    previa = "";
    out.items.push({ nombre, cantidad: q || 1, total: v, pelado: pelado(x[2]) });
  }
  const primero = out.items.findIndex(it => !it.pelado);
  out.items = out.items.filter((it, i) => !it.pelado || i > primero).map(({ pelado: _, ...it }) => it);
  return out;
}

/* ---------- varias lecturas de la misma foto → una ----------
   Cada pasada del lector se equivoca en otra cifra. Se alinean los ítems
   por nombre y se busca, entre los precios que alguna pasada leyó, la
   combinación que suma lo impreso. Si no la hay, gana el más leído y el
   ítem queda con `duda`, para que la pantalla lo marque. */
export function cuadraLectura(l, moneda) {
  if (!l.items.length || !(l.total || l.subtotal)) return false;
  const b = deLectura(l, moneda, "2100-01-01");
  return !!b.impreso && b.items.reduce((s, it) => s + it.m, 0) - b.dcto + b.cargo === b.impreso;
}
const pares = s => { const t = s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), r = []; for (let i = 0; i < t.length - 1; i++) r.push(t.slice(i, i + 2)); return r; };
function parecido(a, b) {
  const x = pares(a), y = pares(b), n = x.length + y.length;
  if (!n) return 0;
  let c = 0;
  for (const p of x) { const i = y.indexOf(p); if (i >= 0) { c++; y.splice(i, 1); } }
  return 2 * c / n;
}
export function combinaLecturas(lecturas, moneda) {
  const buenas = lecturas.filter(l => l.items.length);
  if (buenas.length < 2) return { lectura: buenas[0] || lecturas[0], cuadra: !!buenas[0] && cuadraLectura(buenas[0], moneda) };
  const base = buenas.reduce((a, b) => (b.items.length > a.items.length ? b : a));
  /* filas: el ítem de la base y lo que leyó cada pasada para él */
  const filas = base.items.map(it => ({ it, votos: new Map([[it.total, 1]]), vistas: 1, leidos: [it] }));
  for (const l of buenas) {
    if (l === base) continue;
    let desde = 0;
    for (const it of l.items) {
      let mejor = -1, max = 0.5;
      for (let k = desde; k < filas.length; k++) {
        const s = parecido(filas[k].it.nombre, it.nombre) + (filas[k].votos.has(it.total) ? 0.3 : 0);
        if (s > max) { max = s; mejor = k; }
      }
      if (mejor >= 0) {
        const f = filas[mejor];
        f.votos.set(it.total, (f.votos.get(it.total) || 0) + 1); f.vistas++; f.leidos.push(it); desde = mejor + 1;
      } else { filas.splice(desde, 0, { it, votos: new Map([[it.total, 1]]), vistas: 1, leidos: [it] }); desde++; }
    }
  }
  /* El nombre es el que más se parece a los de las otras pasadas: la basura
     del borde («+ £ JUGU») cambia en cada una. */
  for (const f of filas) {
    const nota = a => f.leidos.reduce((s, b) => s + parecido(a.nombre, b.nombre), 0) - (/^\p{L}{3}/u.test(a.nombre) ? 0 : 0.5);
    const x = f.leidos.reduce((a, b) => (nota(b) > nota(a) + 1e-9 ? b : a));
    f.it = { ...x };
  }
  const n = buenas.length;
  const mas = campo => {                                // la cifra más leída de cada campo
    const v = new Map();
    for (const l of buenas) if (l[campo]) v.set(l[campo], (v.get(l[campo]) || 0) + 1);
    return [...v].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  };
  const [subs, tots, props, dctos, cargos] = ["subtotal", "total", "propina", "descuento", "cargo"].map(mas);
  /* `null` = ese renglón no era un ítem (solo si no lo vieron todas) */
  const ops = filas.map(f => {
    const o = [...f.votos];
    /* En pesos casi todo termina en 0: «6.988» también puede ser un 6.980. */
    if (moneda === "CLP") for (const m of f.votos.keys()) if (m % 10 && !o.some(x => x[0] === m - m % 10)) o.push([m - m % 10, 0.5]);
    o.sort((a, b) => b[1] - a[1]);
    if (f.vistas < n) { o.push([null, n - f.vistas]); o.sort((a, b) => b[1] - a[1]); }
    return o;
  });
  const arma = (elige, x) => ({
    ...base, ...x,
    comercio: (buenas.find(l => l.comercio) || base).comercio, fecha: (buenas.find(l => l.fecha) || base).fecha,
    items: filas.map((f, i) => ({ ...f.it, total: elige[i][0] })).filter(it => it.total !== null)
  });
  const e = 10 ** decimales(moneda), ent = x => Math.round((x || 0) * e);
  /* Con muchas combinaciones alguna calza por casualidad: solo se busca
     contra cifras leídas dos veces igual, o que cuadran entre sí. */
  const firme = (campo, x) => buenas.filter(l => l[campo] === x).length > 1
    || buenas.some(l => l[campo] === x && l.subtotal && l.propina && ent(l.subtotal) + ent(l.propina) === ent(l.total));
  for (const descuento of [...dctos, 0]) for (const cargo of [...cargos, 0]) {
    const metas = new Map();
    for (const s of subs) if (firme("subtotal", s)) { metas.set(ent(s), { subtotal: s, total: 0 }); metas.set(ent(s) - ent(descuento) + ent(cargo), { subtotal: s, total: 0 }); }
    for (const t of tots) if (firme("total", t)) { metas.set(ent(t), { total: t, subtotal: 0 }); for (const p of props) if (p < t && firme("propina", p)) metas.set(ent(t) - ent(p), { total: t, propina: p, subtotal: 0 }); }
    let quedan = 4000;
    const elige = [];
    const busca = (i, suma) => {
      if (quedan-- <= 0) return null;
      if (i === ops.length) return suma > 0 && metas.get(suma - ent(descuento) + ent(cargo)) || null;
      for (const o of ops[i]) { elige[i] = o; const r = busca(i + 1, suma + ent(o[0])); if (r) return r; }
      return null;
    };
    const r = busca(0, 0);
    if (r) {
      const l = arma(elige, { descuento, cargo, propina: r.propina || props[0] || 0, subtotal: r.subtotal, total: r.total });
      if (cuadraLectura(l, moneda)) return { lectura: l, cuadra: true };
    }
  }
  const elige = ops.map((o, i) => { const c = o.find(x => x[0] !== null); return o[0][0] === null && filas[i].vistas * 2 < n ? o[0] : c; });
  const l = arma(elige, { descuento: dctos[0] || 0, cargo: cargos[0] || 0, propina: props[0] || 0, subtotal: subs[0] || 0, total: tots[0] || 0 });
  let k = 0;
  filas.forEach((f, i) => { if (elige[i][0] !== null) { if (f.votos.size > 1 || f.vistas * 2 < n + 1) l.items[k].duda = true; k++; } });
  return { lectura: l, cuadra: false };
}

/* ---------- el detalle para mandar por WhatsApp ---------- */
export function resumenBoleta({ b, nombre, fmt, pagadores = [], datosPago, soloDeudas = true }) {
  const c = calcularBoleta(b);
  const $ = n => fmt(n, b.moneda);
  const L = [`🧾 ${b.desc || "Boleta"}: ${$(c.total)}` + (c.totalPropina ? ` (con ${$(c.totalPropina)} de propina)` : "")];
  for (const [p, n] of Object.entries(c.deben).sort((x, y) => y[1] - x[1])) {
    const suyos = b.items.filter(it => it.m > 0 && it.p.includes(p)).map(it => (it.q > 1 ? it.q + "× " : "") + it.d + (it.p.length > 1 ? ` (1/${it.p.length})` : ""));
    L.push("", `*${nombre(p)}: ${$(n)}*`, suyos.join(", ") + (c.propina[p] ? ` + propina ${$(c.propina[p])}` : ""));
  }
  if (pagadores.length && soloDeudas) {
    L.push("", `Pagó ${pagadores.map(nombre).join(" y ")}.`);
    for (const p of pagadores) if (datosPago && datosPago(p)) L.push(`Datos de ${nombre(p)}: ${datosPago(p)}`);
  }
  return L.join("\n");
}
