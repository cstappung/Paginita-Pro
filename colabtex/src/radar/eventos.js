/* ============================================================
   Radar — novedades de las alertas y de los favoritos (puro, sin
   navegador: lo prueba tests/radar.test.cjs).

   En la app original las calculaba el servidor al terminar cada
   actualización y las guardaba en SQLite. Aquí no hay servidor propio:
   cada navegador las deduce de los datos publicados, que traen la fecha
   en que apareció cada aviso (`first_seen`) y el historial de precios de
   los que cambiaron (`fichas.historial`). Así no hay que guardar qué
   avisos cumplían ayer: basta la fecha en que se creó la alerta.

   - «nuevo»: cumple los filtros y apareció DESPUÉS del día de la alerta.
   - «rebaja»: cumple y, después de ese día, bajó 1% o más respecto del
     menor precio que tenía antes (en la misma moneda: un cambio de UF a
     pesos no es rebaja).
   - Favoritos (alerta 0): solo rebajas posteriores al día en que se
     guardó.
   ============================================================ */

export const REBAJA_MIN = 0.01;
export const MAX_EVENTOS = 400;

/* Claves de Realtime Database: no admiten . $ # [ ] / ni controles. */
export function clave(s) {
  return encodeURIComponent(String(s)).replace(/\./g, "%2E").replace(/[$#[\]]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}
export function desclave(k) {
  try { return decodeURIComponent(k); } catch { return k; }
}

/** Rebajas de un historial [[fecha, valor, moneda], …] posteriores a `desde` (AAAA-MM-DD). */
export function rebajas(historial, desde) {
  const out = [];
  if (!Array.isArray(historial)) return out;
  const min = {};
  for (const [fecha, valor, mon] of historial) {
    if (!(valor > 0)) continue;
    const antes = min[mon];
    if (antes != null && fecha > desde && valor <= antes * (1 - REBAJA_MIN)) {
      out.push({ fecha, precio: valor, prev: antes, cur: mon });
    }
    if (antes == null || valor < antes) min[mon] = valor;
  }
  return out;
}

const precioDe = (l) => (l.cur === "UF" ? l.price_uf : l.price_clp);

/**
 * alertas: [{id, desde, news, drops, lista}]  (lista = avisos que cumplen hoy)
 * favs:    [{id, desde, aviso}]               (aviso = el aviso vigente o null)
 * historial: fichas.historial
 * leidos:  Set de claves ya leídas; leidoHasta: fecha AAAA-MM-DD (todo lo anterior o igual está leído)
 * Devuelve las novedades de la más reciente a la más antigua.
 */
export function calcularEventos({ alertas = [], favs = [], historial = {}, leidos = new Set(), leidoHasta = "" }) {
  const evs = [];
  const add = (alertId, kind, l, fecha, extra = {}) => {
    const id = clave(`${alertId}|${kind}|${l.id}|${fecha}`);
    evs.push({
      id, alert_id: alertId, kind, listing_id: l.id, data: l, at: fecha,
      price: extra.precio ?? precioDe(l), cur: extra.cur ?? l.cur, prev: extra.prev ?? null, prev_cur: extra.prev != null ? extra.cur : null,
      read: leidos.has(id) || (!!leidoHasta && fecha <= leidoHasta),
    });
  };
  for (const a of alertas) {
    for (const l of a.lista || []) {
      if (a.news !== false && l.first_seen && l.first_seen > a.desde) add(a.id, "nuevo", l, l.first_seen);
      if (a.drops !== false) for (const r of rebajas(historial[l.id], a.desde)) add(a.id, "rebaja", l, r.fecha, r);
    }
  }
  for (const f of favs) {
    if (!f.aviso) continue;
    for (const r of rebajas(historial[f.aviso.id], f.desde)) add(0, "rebaja", f.aviso, r.fecha, r);
  }
  evs.sort((x, y) => (x.at < y.at ? 1 : x.at > y.at ? -1 : 0));
  return evs.slice(0, MAX_EVENTOS);
}

/** Cuándo se puede pedir otra actualización (ms desde 1970) según la última corrida. */
export const ESPERA_ENTRE_CORRIDAS = 6 * 3600 * 1000;
export function proximaPosible(estado, ahora = Date.now()) {
  // `lectura`: la última que leyó portales (las de «envío» solo juntan lo del navegador y no cuentan)
  const ini = estado && +(estado.lectura || estado.inicio);
  if (!ini) return ahora;
  return Math.max(ahora, ini + ESPERA_ENTRE_CORRIDAS);
}
