/* El partido en línea visto desde el marco. La sala (colabtex/src/juegos/tenis.js) dice quién es quién y a qué hora se
   parte; los golpes van por la malla; las decisiones del registro son solo «partió» y «perdí este juego». */
import { creaRollback } from "./rollback.js";
const DEMORA = 3200;
export function creaEnLinea(x) {
  const { manda, M, W, $, nombres } = x; let conf = null, R = null, go = 0, off = 0, rell = 0, ultEnv = 0, juegos = 0, espera = 0, pedi = 0, vistoFin = false, L = null;
  const hora = () => Date.now() + off, debe = () => Math.max(0, Math.floor((hora() - go - DEMORA) * .06)), envia = (extra = {}) => { ultEnv = performance.now(); manda({ tipo: "estado", e: { ...R.paquete(), ...extra } }); };
  const aviso = (t, s) => { $("#guia").hidden = false; $("#guia").innerHTML = `<b>${t}</b>${s ? " " + s : ""}`; $("#guia").dataset.h = ""; };
  function vestibulo() {
    if (!conf || R) return; const otro = conf.nombres[1 - conf.yo], yoListo = conf.listos[conf.yo], suyo = conf.listos[1 - conf.yo];
    const c = x.abreHoja(`<h2>${conf.mirando ? "Partido en línea" : "Contra " + limpio(otro)}</h2><p>${{ dura: "Cancha dura", arcilla: "Arcilla", pasto: "Pasto" }[conf.op.piso]}, gana el primero en llegar a ${conf.op.juegos} ${conf.op.juegos > 1 ? "juegos" : "juego"}, ${conf.op.dobles ? "en dobles: tu control mueve a los dos de tu equipo" : "uno contra uno"}. Los dos ven la cancha desde su propio lado.</p>${conf.mirando ? "" : `<p>${yoListo ? suyo ? "Empezando…" : `Esperando a <b translate="no">${limpio(otro)}</b>…` : "Conecta tu celular antes de empezar: el partido no se puede pausar."}</p><div class="fila">${yoListo ? "" : `<button type="button" class="bt si" data-x="ok">Estoy listo</button>`}<button type="button" class="bt" data-x="c">Celular</button></div>`}`, () => {});
    c.onclick = ev => { const k = ev.target.dataset?.x; if (k === "ok") { x.son.abre(); manda({ tipo: "preparado" }); ev.target.textContent = "Listo"; ev.target.disabled = true; } else if (k === "c") { c.onclick = null; x.hojaCelular(1); const o = setInterval(() => { if ($("#hoja").hidden) { clearInterval(o); vestibulo(); } }, 200); } };
  }
  const limpio = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function parte() {
    if (R || !conf || !go) return; x.cierraHoja(); nombres[0] = conf.nombres[0]; nombres[1] = conf.nombres[1]; for (const j of [0, 1]) W.viste(j, look(j), x.raq[j]); if (conf.op.dobles) x.parejas(); R = creaRollback(M, conf.op, conf.yo); x.limpia(); x.arranca(conf.op, "linea", "A jugar", nombres[0] + " contra " + nombres[1]); W.lado = conf.yo; x.pon(R.estado, 1); W.empieza(R.estado); juegos = 0;
    if (debe() > 240) { pedi = performance.now(); envia({ pide: 1 }); }   // se entró tarde: hay que copiar el partido
  }
  const look = j => { try { if (conf.looks?.[j]) return x.sanitizeLook(conf.looks[j]); } catch {} return x.lookDe(j); };
  function sucesos(e) { for (const s of e.ev) { x.suceso(s); if (s.t === "juego") { const n = e.jue[0] + e.jue[1]; if (n > juegos) { juegos = n; if (s.j !== conf.yo && !conf.mirando) L = { n, en: e.t }; } } } }
  return {
    get yo() { return conf?.yo || 0; }, listo() { manda({ tipo: "listo" }); aviso("Entrando a la sala…"); },
    recibe(d) {
      if (d.canal !== "tenis-padre") return;
      if (d.tipo === "config") { const nuevo = !conf; conf = d; if (nuevo) $("#guia").hidden = true; if (!R) { for (const j of [0, 1]) if (d.looks?.[j]) W.viste(j, look(j), x.raq[j]); vestibulo(); } else if (d.cambioLook !== undefined) W.viste(d.cambioLook, look(d.cambioLook), x.raq[d.cambioLook]); }
      else if (d.tipo === "hora") off = d.off; else if (d.tipo === "go") { go = d.at; parte(); }
      else if (d.tipo === "vivo" && R && d.e) {
        const e = d.e; if (e.pide && !conf.mirando) { envia({ foto: R.foto() }); return; }
        if (e.foto && (pedi || R.distinto && conf.yo === 1)) { if (R.copiaDe(e.foto, Math.max(debe(), e.foto.tk))) { pedi = 0; x.pon(R.estado, 1); W.empieza(R.estado); W.lado = conf.yo; juegos = R.estado.jue[0] + R.estado.jue[1]; } return; }
        if (pedi) return; const nuevos = R.recibe(e); if (nuevos) { x.pon(R.estado, rell); W.corrige(R.estado, nuevos); for (const q of nuevos) for (const s of q.ev) if (s.j === 1 - conf.yo && (s.t === "golpe" || s.t === "gesto")) x.suceso(s); }
        if (R.distinto && conf.yo === 1 && !pedi) { pedi = performance.now(); envia({ pide: 1 }); }
      } else if (d.tipo === "acabo" && !vistoFin) { vistoFin = true; if (R && R.estado.fase !== "fin") aviso(d.texto || "Terminó el partido"); }
    },
    avanza(dt) {
      if (!R || !conf) return; const ahora = performance.now(), quiero = Math.max(0, (hora() - go - DEMORA) * .06); let n = 0; const e0 = R.estado;
      if (pedi) { if (ahora - pedi > 1500) { pedi = ahora; envia({ pide: 1 }); } aviso("Poniéndose al día…"); return; }
      while (R.estado.t + 1 <= quiero && n++ < 8) { if (R.frenado && R.estado.fase !== "fin") { espera += dt; if (espera > .4) aviso("Esperando a " + limpio(nombres[1 - conf.yo]) + "…", "Su conexión está lenta o cerró la pestaña."); break; } if (espera > .4) $("#guia").hidden = true; espera = 0; const gs = conf.mirando ? [] : x.toma(), e = R.tic(gs); W.tic(e); sucesos(e); if (gs.length) envia(); if (L && R.seguro.t > L.en) { manda({ tipo: "juego", n: L.n }); L = null; } }
      rell = Math.max(0, Math.min(1, quiero - R.estado.t)); x.pon(R.estado, rell); if (ahora - ultEnv > 50 && !conf.mirando) envia(); else if (L && R.seguro.t > L.en) { manda({ tipo: "juego", n: L.n }); L = null; }
    }, fin() {},
  };
}
