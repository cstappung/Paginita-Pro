/* El hilo con la sala. Dentro de juegos.html este marco habla con
   colabtex/src/juegos/trastienda.js por postMessage; nunca toca Firebase.
   En pruebas (`?canal=x&n=2&yo=0`) los marcos se hablan por BroadcastChannel. */
const PADRE = "trastienda-padre", HIJO = "trastienda-hijo";
export function crea(ctx, { empieza, reempieza, baja, espera: alEsperar, falla }) {
  const par = new URLSearchParams(location.search), canal = par.get("canal"), enSala = par.get("modo") === "online" && window.parent !== window, activa = !!canal || enSala;
  let red = null, est = null, conf = null, ya = null, lista, bc = null, hecho = false; const espera = new Promise(r => { lista = r; }); let vistos = {};
  const manda = (tipo, d) => { if (enSala) window.parent.postMessage({ canal: HIJO, tipo, ...d }, location.origin); };
  // La primera vez abre el juego; si llega la de otra sala, el anfitrión partió de nuevo con los mismos.
  const config = c => { if (conf && conf.sala === c.sala) return; const otra = !!conf; conf = c; ya = null; vistos = {}; if (!otra) { empieza(c); lista(); } else { red = null; reempieza(c); } };
  // El buzón de la voz (juegos/voz.js): quién está en ella y los mensajes para conectarse. En pruebas lo hacen los propios marcos.
  const V = { men: null, pres: null, ok: null, no: null, en: {}, s: null }, yoU = () => conf.jugadores[conf.yo].uid, avisa = v => { V.en = v || {}; if (V.pres) V.pres(V.en); };
  const senal = {
    entra: s => new Promise((ok, no) => { V.s = s; V.ok = ok; V.no = no; setTimeout(() => no(new Error("la sala no contestó")), 15000); if (bc) { bc.postMessage({ voz: "en", u: yoU(), s, hola: 1 }); ok(); } else manda("voz", { q: "entra", s }); }),
    sale() { V.s = null; V.en = {}; if (bc) bc.postMessage({ voz: "en", u: yoU(), s: null }); else manda("voz", { q: "sale" }); },
    envia(para, m) { if (bc) bc.postMessage({ voz: "m", para, de: yoU(), m }); else manda("voz", { q: "envia", para, m }); },
    alMensajes(f) { V.men = f; return () => { V.men = null; }; }, alPresentes(f) { V.pres = f; f(V.en); return () => { V.pres = null; }; },
  };
  const vozSala = d => { if (d.q === "dentro") { if (V.ok) V.ok(); } else if (d.q === "falla") { if (V.no) V.no(new Error("sin permiso de la sala")); } else if (d.q === "presentes") avisa(d.v); else if (d.q === "mensaje" && V.men) V.men(d.de, d.m); };
  const vozCanal = d => { if (!conf) return; if (d.voz === "m") { if (d.para === yoU() && V.men) V.men(d.de, d.m); return; } const v = { ...V.en }; if (d.s) v[d.u] = d.s; else delete v[d.u]; avisa(v); if (d.hola && V.s) bc.postMessage({ voz: "en", u: yoU(), s: V.s }); };
  const llega = (k, o) => { if (red && k >= 0) red.entra(k, o); };
  if (canal) { bc = new BroadcastChannel("trastienda-" + canal); bc.onmessage = ({ data }) => (data.voz ? vozCanal(data) : data.nivel ? baja(data.nivel) : data.otra ? data.para === conf.yo && config(data.otra) : llega(data.k, data.o)); const n = +par.get("n") || 2; setTimeout(() => config({ sala: canal, yo: +par.get("yo") || 0, anfitrion: 0, semilla: +par.get("semilla") || 7, nivel: par.has("nivel") ? +par.get("nivel") : 1, jugadores: Array.from({ length: n }, (_, i) => ({ uid: "p" + i, nombre: "Persona " + (i + 1) })) }), 0); }
  if (enSala) {
    addEventListener("message", e => {
      if (e.source !== window.parent || e.origin !== location.origin || !e.data || e.data.canal !== PADRE) return; const d = e.data;
      if (d.tipo === "config" && Array.isArray(d.jugadores)) { const yo = d.jugadores.findIndex(j => j.uid === d.yo); config({ yo, anfitrion: Math.max(0, d.jugadores.findIndex(j => j.uid === d.anfitrion)), sala: String(d.sala || ""), origen: String(d.origen || ""), mira: !!d.mirando || yo < 0, semilla: d.semilla >>> 0 || 1, nivel: [0, 2, 3, 4, 5, 6, 7, 8].includes(d.nivel) ? d.nivel : 1, jugadores: d.jugadores.slice(0, 4) }); }
      else if (d.tipo === "vivo" && d.v && conf) { for (const u in d.v) { const o = d.v[u], k = conf.jugadores.findIndex(j => j.uid === u); if (!o || vistos[u] === o.q) continue; vistos[u] = o.q; llega(k, o); } }
      else if (d.tipo === "voz") vozSala(d);
      else if (d.tipo === "marcador" && conf) { ya = d; aparta(); cuenta(); if (d.nivel > 0) baja(d.nivel); }
      else if (d.tipo === "espera") alEsperar(String(d.t || ""));
      else if (d.tipo === "falla") falla(d.que);
    });
    manda("listo", {});
  }
  function aparta() { if (red && ya) for (const u of ya.fuera || []) { const k = conf.jugadores.findIndex(j => j.uid === u); if (k >= 0 && (!est.jug[k].ido || est.jug[k].falta)) red.va(k); } }
  // Lo que ya quedó escrito en la sala manda: sirve al que recarga y al que se perdió un aviso.
  function cuenta() {
    if (!est || !ya || !ya.hechos) return;
    conf.jugadores.forEach((j, k) => { const h = ya.hechos[j.uid], p = est.jug[k]; if (!h || p.fuera || !p.vivo) return; if (k === est.yo) hecho = true; p.preso = 0; p.caido = 0; if (h.q === "sale") p.fuera = true; else p.vivo = false; });
  }
  return {
    activa, senal, lista: espera, une(r, e) { red = r; est = e; hecho = false; aparta(); cuenta(); },
    envia(o) { if (bc) bc.postMessage({ k: o.k, o }); else if (!conf.mira) manda("estado", { e: o }); },
    // Cómo te fue: una sola vez, y es lo único que queda en el registro de la sala.
    hecho(q, m) { if (!q || hecho || !conf || conf.mira) return; hecho = true; manda("hecho", { q, s: Math.floor(est.t), n: est.jug[est.yo].notas.length, ...m }); },
    // Solo el anfitrión: la puerta que abrió en la antesala, y partir de nuevo (`nivel` 0: por la antesala).
    elige(n) { if (bc) { bc.postMessage({ nivel: n }); baja(n); } else manda("nivel", { n }); },
    otra(nivel) { if (!bc) { manda("otra", { nivel }); return; } const c = { ...conf, sala: canal + (Date.now() % 1e6), semilla: Math.random() * 1e9 | 0, nivel }; for (let k = 0; k < c.jugadores.length; k++) if (k !== c.yo) bc.postMessage({ otra: { ...c, yo: k }, para: k }); config(c); },
    sale() { manda("salir", {}); },
    elegido: () => (ya && ya.nivel) || 0, // la puerta que se abrió mientras aquí todavía se cargaba la antesala
    // Ya no queda nadie adentro: cierra la sala aunque a alguien se le haya ido la pestaña sin contar la suya.
    cierra() { if (hecho) setTimeout(() => manda("cierra", {}), 6000); },
  };
}
