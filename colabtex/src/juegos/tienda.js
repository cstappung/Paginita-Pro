/* La tienda de marcos y fondos: lo que se compra con monedas para el
   perfil. Puro y sin importaciones, para que lo lean igual las monedas
   (que cobran), el perfil (que desbloquea) y las pruebas en Node.

   Una compra es `tienda/<uid>/<artículo>` = {at, p}, escrita una vez y
   nunca borrada (las reglas exigen `at === now` y el precio exacto de ese
   artículo). Como las reglas no saben sumar lo ganado, la compra se repasa
   en `economia()` con el resto del gasto: solo vale si el saldo la cubre,
   y si no, la cuenta queda parada como con un sobre impago. */
export const PRECIO_TIENDA = 5000;

/* La tienda de Halloween: edición limitada, con rareza y precio por
   artículo. Se vende solo dentro de `VENTA_HALLOWEEN` (la regla de
   `tienda` repite la hora de cierre y los precios: si cambian, cambian
   los dos; tests/tienda.test.cjs lo comprueba). Lo comprado es para
   siempre; lo que no, desaparece del catálogo al cerrar. */
export const RAREZAS_HW = {
  raro: { n: "Raro", p: 3000 },
  epico: { n: "Épico", p: 5000 },
  legendario: { n: "Legendario", p: 7500 },
  mitico: { n: "Mítico", p: 10000 }
};
export const HALLOWEEN = {
  calabazas: "raro", murcielagos: "raro", telarana: "epico", fantasmas: "epico", caldero: "legendario", parca: "mitico",
  cementerio: "raro", calabazar: "raro", aquelarre: "epico", mansion: "legendario", lunasangre: "mitico"
};
/* Del 1 de octubre al 1 de noviembre incluido, hora de Chile (UTC−3 en
   esas fechas): cierra el 2 de noviembre a las 00:00. */
export const VENTA_HALLOWEEN = { desde: 1790823600000, hasta: 1793588400000 };
/* Los premios de coleccionista: no se venden, se ganan teniendo `n`
   artículos de Halloween comprados (y se re-chequean donde se ven). */
export const PREMIOS_HALLOWEEN = [
  { id: "reycalabaza", tipo: "marco", n: 5 },
  { id: "nocheeterna", tipo: "fondo", n: Object.keys(HALLOWEEN).length }
];

/* La tienda de Navidad: la segunda edición limitada, con las mismas
   rarezas y el mismo tope de 10 000. Trae algo que Halloween no tenía:
   **se puede regalar**. Un regalo es `tienda/<quien regala>/<id>-<uid de
   quien lo recibe>` (misma escritura única, mismo precio); la economía le
   cobra a quien regala y se lo da a quien recibe (ver `leeRegalo`). Del 1
   al 25 de diciembre incluido, hora de Chile (UTC−3 en verano): cierra el
   26 de diciembre a las 00:00. La regla de `tienda` repite los precios y la
   hora (tests/tienda.test.cjs lo comprueba). */
export const RAREZAS_NV = RAREZAS_HW;
export const NAVIDAD = {
  luces: "raro", gorro: "raro", bastones: "epico", acebo: "epico", reno: "legendario", globonieve: "legendario", trineo: "mitico",
  nevada: "raro", chimenea: "raro", taller: "epico", patinaje: "epico", boreal: "legendario", polonorte: "mitico"
};
export const VENTA_NAVIDAD = { desde: 1796094000000, hasta: 1798254000000 };
/* Tres premios que no se venden: el Ángel con 5 artículos, «Envuelto para
   regalo» por regalar 2 y la Nochebuena con los 13. */
export const PREMIOS_NAVIDAD = [
  { id: "angel", tipo: "marco", n: 5, por: "coleccion" },
  { id: "envuelto", tipo: "marco", n: 2, por: "regalos" },
  { id: "nochebuena", tipo: "fondo", n: Object.keys(NAVIDAD).length, por: "coleccion" }
];

export const TIENDA = {
  cometa: "marco", vortice: "marco", sakura: "marco", plasma: "marco", mariposas: "marco",
  estrellas: "fondo", olas: "fondo", lluvia: "fondo", fuegos: "fondo", holo: "fondo",
  calabazas: "marco", murcielagos: "marco", telarana: "marco", fantasmas: "marco", caldero: "marco", parca: "marco",
  cementerio: "fondo", calabazar: "fondo", aquelarre: "fondo", mansion: "fondo", lunasangre: "fondo",
  luces: "marco", gorro: "marco", bastones: "marco", acebo: "marco", reno: "marco", globonieve: "marco", trineo: "marco",
  nevada: "fondo", chimenea: "fondo", taller: "fondo", patinaje: "fondo", boreal: "fondo", polonorte: "fondo"
};

export const precioDe = id => HALLOWEEN[id] ? RAREZAS_HW[HALLOWEEN[id]].p : NAVIDAD[id] ? RAREZAS_NV[NAVIDAD[id]].p : PRECIO_TIENDA;
export const rarezaHw = id => HALLOWEEN[id] || "";
export const rarezaNv = id => NAVIDAD[id] || "";
/* ¿Se puede comprar a esta hora? Lo de siempre, siempre; lo de Halloween,
   dentro de su ventana. En la economía `t` es la hora del servidor que la
   regla fijó (`at === now`), así que no se puede adelantar. */
export const tiendaHalloweenAbierta = t => t >= VENTA_HALLOWEEN.desde && t < VENTA_HALLOWEEN.hasta;
export const tiendaNavidadAbierta = t => t >= VENTA_NAVIDAD.desde && t < VENTA_NAVIDAD.hasta;
export const aLaVenta = (id, t) => !!TIENDA[id] && (HALLOWEEN[id] ? tiendaHalloweenAbierta(t) : NAVIDAD[id] ? tiendaNavidadAbierta(t) : true);
/* Cuántos artículos de cada temporada tiene (`compras` = id → algo). */
export const coleccionHalloween = compras => Object.keys(HALLOWEEN).filter(id => compras && compras[id]).length;
export const coleccionNavidad = compras => Object.keys(NAVIDAD).filter(id => compras && compras[id]).length;

/* ---- Los regalos de Navidad ----
   La clave de un regalo es `<artículo>-<uid de quien lo recibe>`, escrita
   bajo quien regala. Solo se regala lo de Navidad. */
export const claveRegalo = (id, para) => `${id}-${para}`;
export function leeRegalo(k) {
  const m = /^([a-z]{1,20})-([A-Za-z0-9]{20,40})$/.exec(k || "");
  return m && NAVIDAD[m[1]] ? { id: m[1], para: m[2] } : null;
}
/* Cuántos regalos hizo (lo que aceptó la economía, o lo escrito tal cual). */
export const regalosHechos = compras => Object.keys(compras || {}).filter(k => leeRegalo(k)).length;
/* Lo que `uid` recibió de regalo: id → {de, at}. `compras` = uid → {…}. */
export function regalosRecibidos(uid, compras) {
  const out = {};
  for (const [u, l] of Object.entries(compras || {})) for (const [k, v] of Object.entries(l || {})) {
    const r = leeRegalo(k);
    if (r && r.para === uid && !out[r.id]) out[r.id] = { de: u, at: typeof v === "number" ? v : v && v.at };
  }
  return out;
}

/* El número de edición de un artículo de edición limitada: en qué orden
   lo consiguió cada cuenta (por la hora del servidor; empate, por uid) y
   cuántas lo tienen. `compras` = uid → {id: at} (lo que aceptó la
   economía) o uid → {id: {at, p}} (el nodo tal cual, mientras no hay
   economía). Lo que no trae hora (una compra recién hecha aquí) va al final.
   Un premio de coleccionista se numera por la hora de su `n`-ésima compra
   (o de su `n`-ésimo regalo, el de regalar). */
const horaDe = v => typeof v === "number" ? v : v && Number.isFinite(v.at) ? v.at : Infinity;
function ordenEdicion(filas, uid) {
  filas.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
  return { n: filas.findIndex(f => f[1] === uid) + 1, total: filas.length };
}
const PREMIOS = [...PREMIOS_HALLOWEEN.map(p => Object.assign({ cat: HALLOWEEN, por: "coleccion" }, p)), ...PREMIOS_NAVIDAD.map(p => Object.assign({ cat: NAVIDAD }, p))];
const horasPremio = (p, l) => (p.por === "regalos" ? Object.keys(l).filter(k => leeRegalo(k)) : Object.keys(p.cat).filter(k => l[k])).map(k => horaDe(l[k])).sort((a, b) => a - b);
export const esLimitado = id => !!(HALLOWEEN[id] || NAVIDAD[id] || PREMIOS.some(p => p.id === id));
export function edicion(id, uid, compras) {
  const premio = PREMIOS.find(p => p.id === id), filas = [];
  for (const [u, l] of Object.entries(compras || {})) {
    if (!l) continue;
    if (premio) {
      const horas = horasPremio(premio, l);
      if (horas.length >= premio.n) filas.push([horas[premio.n - 1], u]);
    } else if (l[id]) filas.push([horaDe(l[id]), u]);
  }
  return ordenEdicion(filas, uid);
}
/* Las ediciones de todo lo limitado que tiene `uid`: id → {n, total}. */
export function edicionesDe(uid, compras) {
  const mias = (compras || {})[uid] || {}, out = {};
  for (const id of [...Object.keys(HALLOWEEN), ...Object.keys(NAVIDAD)]) if (mias[id]) out[id] = edicion(id, uid, compras);
  for (const p of PREMIOS) if (horasPremio(p, mias).length >= p.n) out[p.id] = edicion(p.id, uid, compras);
  return out;
}
