/* ¡Canta, Pollo! — la mesa de práctica: tú contra bots, sin sala ni red.

   Habla el mismo idioma que la conexión en línea (`red.js`), así que la
   pantalla (`main.js`) no sabe con cuál juega. Ese contrato:

     conexion = {
       modo: "practica" | "online", yo, mirando,
       jugadores: [{uid, nombre, bot?}],   // por asiento
       sec: {sem, sal} | null,             // de aquí sale mi secreto cuando soy el pollo
       ahora() → ms,                       // el reloj con que se comparan los plazos
       suscribir(cb) → deja de escuchar    // cb(est) en cada cambio
       jugar(j),                           // una jugada mía, sin uid
       ocupado(bool),                      // «estoy animando»: la sala no tapa el final
       revisa() → [{uid, r, que}],         // solo en línea: quién hizo trampa, con las semillas a la vista
       destruir()
     }                                                                          */
(function (raiz) {
  "use strict";
  const M = raiz.CantaPolloMotor || require("./motor.js"), B = raiz.CantaPolloBots || require("./bots.js");
  const NOMBRES = ["Inspector Marraqueta", "Cabo Sopaipilla", "Sargento Pebre", "Detective Chuchoca", "Comisario Charquicán"];

  /* op: {bots, rol: "pollo"|"detective", ritmo, rondas, semilla, ahora} */
  function crearMesa(op) {
    op = op || {};
    const n = Math.max(1, Math.min(3, op.bots || 1)), azar = Math.random, ahora = op.ahora || (() => Date.now());
    const nom = M.baraja(NOMBRES, azar);
    const jugadores = [{ uid: "yo", nombre: op.nombre || "Tú" }].concat(Array.from({ length: n }, (_, i) => ({ uid: "bot" + (i + 1), nombre: nom[i], bot: true })));
    const p = { ritmo: op.ritmo || "tranquilo", rondas: op.rondas, semilla: op.semilla >>> 0 };
    /* La semilla se busca hasta que el orden de las sillas sea el que pidió. */
    if (!p.semilla) do p.semilla = (azar() * 4294967296) >>> 0; while (op.rol && (M.reducir([], jugadores, p).orden[0] === "yo") !== (op.rol === "pollo"));
    const secs = {}; jugadores.forEach(j => { secs[j.uid] = { sem: Math.floor(azar() * 1e9), sal: Math.floor(azar() * 1e12).toString(36) }; });
    const log = [], oyentes = new Set(), cita = {};
    let est = M.reducir(log, jugadores, p), reloj = null;

    function escribe(uid, j) {
      log.push(Object.assign({ uid, at: ahora() }, j));
      const antes = est; est = M.reducir(log, jugadores, p);
      if (est.k !== antes.k || est.ocupado > antes.ocupado) jugadores.forEach(x => { if (x.bot) cita[x.uid] = Math.max(ahora(), est.ocupado) + demora(x.uid); });
      if (est.fase === "fin" && Object.keys(est.semillas).length < jugadores.length) { jugadores.forEach(x => log.push(Object.assign({ uid: x.uid, t: "s" }, secs[x.uid]))); est = M.reducir(log, jugadores, p); }
      oyentes.forEach(cb => { try { cb(est); } catch (e) { console.error(e); } });
    }
    /* Cuánto se demora un bot en hacer lo suyo: lo que se demoraría una persona,
       y el pollo, además, lo que dura su cara de palo. */
    function demora(uid) {
      const suyo = est.turno === uid, f = M.RITMOS[p.ritmo] || 1;
      if (est.etapa === "respuesta" && suyo) return 3200 + azar() * 1800;
      if (est.etapa === "pregunta") return (suyo ? 1500 + azar() * 2200 : 900 + azar() * 4000) * Math.min(1.2, f);
      return 700 + azar() * 1300;
    }
    function paso() {
      if (est.fase === "fin") return;
      const t = ahora();
      if (est.etapa === "arranque") return escribe("yo", { t: "arranca" });
      const R = est.R; if (!R) return;
      const mia = M.autoPollo(est, M.secretoDe(secs[R.pollo], R.r));
      if (mia && (est.etapa !== "cierre" || t > est.desde + 200)) return escribe(R.pollo, mia);
      for (const j of jugadores) {
        if (!j.bot || t < (cita[j.uid] || 0) || est.fuera[j.uid]) continue;
        const x = B.decide(est, j.uid, secs[j.uid], azar);
        if (x) return escribe(j.uid, x);
        cita[j.uid] = t + 1400 + azar() * 1600;
      }
      if (t >= est.plazo + 200) escribe("yo", { t: "cierra", r: R.r, k: est.k, e: est.etapa });
    }
    reloj = setInterval(paso, 180);
    return {
      modo: "practica", yo: "yo", mirando: false, sec: secs.yo, jugadores, ahora, ritmo: p.ritmo, semilla: p.semilla,
      suscribir(cb) { oyentes.add(cb); cb(est); return () => oyentes.delete(cb); },
      jugar(j) { if (j && est.fase !== "fin") escribe("yo", j); },
      ocupado() {}, paso,
      destruir() { clearInterval(reloj); oyentes.clear(); }
    };
  }
  raiz.CantaPolloMesa = { crear: crearMesa };
  if (typeof module === "object" && module.exports) module.exports = { crear: crearMesa };
})(typeof globalThis !== "undefined" ? globalThis : this);
