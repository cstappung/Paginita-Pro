/* Lo que FILO recuerda de cada cuenta: tus mejores tiempos, los tiempos en
   cada punto y la grabación de tu mejor carrera (la silueta).

   Vive en este navegador (`filo.marcas`, por cuenta) y viaja a la cuenta con
   la partida a medias del club (`Club.guardarPartida`), menos las grabaciones:
   esas ya están guardadas junto al récord y se piden cuando hacen falta. */
import { NIVELES_FILO, categoriaFilo, nivelDeCategoriaFilo } from "../juegos/solo/filo-niveles.js";

const club = () => (typeof window !== "undefined" && window.Club) || null;
const clave = k => { const c = club(); return c && c.storageKey ? c.storageKey(k) : k; };
const lee = k => { try { return JSON.parse(localStorage.getItem(clave(k)) || "null"); } catch (e) { return null; } };
const guarda = (k, v) => { try { localStorage.setItem(clave(k), JSON.stringify(v)); return true; } catch (e) { return false; } };
const metrosBuenos = v => Number.isSafeInteger(v) && v > 0 && v < 1e5;      // los de «Sin fin»
const msBueno = v => Number.isSafeInteger(v) && v > 0 && v < 36e5;

/* Una sola para todo el juego: la usan el menú, la carrera y la silueta. */
let unica = null;
export const marcas = () => unica || (unica = creaMarcas());

function creaMarcas() {
  let m = limpia(lee("filo.marcas"));
  const oyentes = new Set();
  const avisa = () => { for (const f of oyentes) f(); };

  function limpia(v) {
    const r = {};
    for (const [id, x] of Object.entries(v || {})) {
      if (!/^[a-z]+[0-9]*$/.test(id) || !x || typeof x !== "object") continue;
      r[id] = { ms: msBueno(x.ms) ? x.ms : 0, p: Array.isArray(x.p) ? x.p.filter(msBueno).slice(0, 40) : [], hecho: !!x.hecho || msBueno(x.ms), ...(metrosBuenos(x.m) && { m: x.m }) };
    }
    return r;
  }
  /* Junta dos registros: gana el mejor tiempo, y «hecho» no se pierde nunca. */
  function junta(b) {
    let cambio = false;
    for (const [id, x] of Object.entries(b)) {
      const y = m[id];
      if (!y) { m[id] = x; cambio = true; continue; }
      if (x.ms && (!y.ms || x.ms < y.ms)) { y.ms = x.ms; y.p = x.p; cambio = true; }
      if (x.m && !(y.m >= x.m)) { y.m = x.m; cambio = true; }
      if (x.hecho && !y.hecho) { y.hecho = true; cambio = true; }
    }
    return cambio;
  }
  const sube = () => { const c = club(); if (c && c.guardarPartida) c.guardarPartida(JSON.stringify({ v: 1, m })); };

  const c = club();
  if (c && c.pedirPartida) c.pedirPartida((dato, error) => {
    if (error) return;                                        // no se pudo leer: lo de aquí no se toca ni se sube encima
    let nube = null;
    try { nube = JSON.parse((dato && (typeof dato === "string" ? dato : dato.d)) || "null"); } catch (e) { /* ilegible: como si no hubiera */ }
    const antes = JSON.stringify(m), cambio = junta(limpia(nube && nube.m));
    if (cambio) { guarda("filo.marcas", m); avisa(); }
    if (JSON.stringify(m) !== JSON.stringify(limpia(nube && nube.m)) && antes !== "{}") sube();
  });
  /* Tu fila de la tabla: puede traer un tiempo de otro dispositivo. */
  if (typeof addEventListener === "function") addEventListener("club-record", e => {
    const d = e.detail || {}, n = nivelDeCategoriaFilo(d.categoria), ms = d.propio ? d.propio.tiempo : d.tiempo;
    if (n && n.infinito) { const v = Number(d.propio ? d.propio.puntos : d.puntos); if (metrosBuenos(v) && junta({ [n.id]: { ms: 0, p: [], hecho: true, m: v } })) { guarda("filo.marcas", m); avisa(); } return; }
    if (n && msBueno(ms) && junta({ [n.id]: { ms, p: [], hecho: true } })) { guarda("filo.marcas", m); avisa(); }
  });

  return {
    de: id => m[id] || { ms: 0, p: [], hecho: false },
    /* El primero siempre; los demás, al terminar el anterior (en cualquier modo). */
    abierto(id) { if (id === "sinfin") return !!(m[NIVELES_FILO[0].id] || {}).hecho; const i = NIVELES_FILO.findIndex(n => n.id === id); return i <= 0 || !!(m[NIVELES_FILO[i - 1].id] || {}).hecho; },
    /* Anota una llegada. Devuelve {record, antes}. */
    anota(id, ms, puntos, tranquilo) {
      const x = m[id] || (m[id] = { ms: 0, p: [], hecho: false }), antes = x.ms;
      x.hecho = true;
      const record = !tranquilo && (!antes || ms < antes);
      if (record) { x.ms = ms; x.p = puntos.slice(0, 40); }
      guarda("filo.marcas", m); sube(); avisa();
      return { record, antes };
    },
    /* «Sin fin»: los metros de una carrera (0 si no compite). */
    anotaMetros(id, v) {
      const x = m[id] || (m[id] = { ms: 0, p: [], hecho: false }), antes = x.m || 0, record = v > antes;
      x.hecho = true; if (record) x.m = v;
      guarda("filo.marcas", m); sube(); avisa();
      return { record, antes };
    },
    /* La grabación de tu mejor carrera: {v, o, n, j} o null. Primero la de
       este navegador; si no está o es más lenta que tu récord, la de la cuenta. */
    async grabacion(id) {
      const aqui = lee("filo.silueta." + id), ms = (m[id] || {}).ms || 0;
      if (aqui && typeof aqui.j === "string" && (!ms || aqui.ms <= ms)) return aqui;
      const c = club();
      if (!c || !c.pedirPruebaPropia) return null;
      const d = await new Promise(f => { const t = setTimeout(() => f(null), 6000); c.pedirPruebaPropia(categoriaFilo(id), x => { clearTimeout(t); f(x); }); });
      try { const p = JSON.parse(d || "null"); return p && typeof p.j === "string" && p.l === id ? p : aqui; } catch (e) { return aqui; }
    },
    guardaGrabacion: (id, g) => guarda("filo.silueta." + id, g),
    alCambiar(f) { oyentes.add(f); return () => oyentes.delete(f); }
  };
}
