/* ¡Canta, Pollo! — la conexión en línea, dentro del iframe de la sala.

   Habla con `colabtex/src/juegos/cantapollo.js` (el cartero) por
   `postMessage`, y hacia la pantalla ofrece el mismo contrato que la mesa de
   práctica (ver `mesa.js`).

   - **De la sala hacia aquí**: `config` una vez (quién soy, los jugadores con
     su promesa `hmazo`, la semilla, el ritmo, mi secreto `{sem, sal}` y el
     desfase con el reloj del servidor) y `jugadas` en cada cambio.
   - **De aquí hacia la sala**: `jugar`; la sala firma, pone la hora y escribe.

   Lo que la pantalla no ve pasa aquí solo: dar la partida, cerrar las etapas
   que se vencen, contestar lo que solo el pollo sabe y revelar la semilla al
   final. Cada paso se manda una vez por estado y se repite si en `REINTENTO`
   nada cambió. Los relojes los cierra cualquiera, por turnos de asiento, para
   que nadie se quede pegado porque otro cerró la pestaña. */
(function (raiz) {
  "use strict";
  const M = raiz.CantaPolloMotor;
  const PADRE = "cantapollo-padre", HIJO = "cantapollo-hijo";
  const REINTENTO = 6000, RELEVO = 1700, MARGEN = 350;

  function conectar() {
    return new Promise((resolver, rechazar) => {
      if (!raiz.parent || raiz.parent === raiz) { rechazar(new Error("Esta partida se abre desde la sala de Juegos.")); return; }
      let cfg = null, jugadas = [], est = null, reloj = null, inicio = 0;
      const oyentes = new Set(), enviados = new Map();
      const manda = (tipo, datos) => raiz.parent.postMessage(Object.assign({ canal: HIJO, tipo }, datos || {}), location.origin);
      const ahora = () => Date.now() + (cfg ? cfg.desfase : 0);
      const jugar = j => manda("jugar", { j });
      const una = (clave, f) => { const t = enviados.get(clave); if (t && Date.now() - t < REINTENTO) return; enviados.set(clave, Date.now()); f(); };
      const avisa = () => oyentes.forEach(cb => { try { cb(est); } catch (e) { console.error(e); } });

      /* La huella de cada semilla revelada, para que la revisión del final la
         compare con la promesa de la ficha (`hmazo`). La saca el navegador
         aparte y, cuando está, se vuelve a pintar. */
      const huellas = {};
      function saca(sem, sal) {
        const id = sem + "|" + sal;
        if (id in huellas || !raiz.crypto || !raiz.crypto.subtle) return;
        huellas[id] = "";
        raiz.crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(sem) + "|" + sal))
          .then(b => { huellas[id] = Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join(""); avisa(); }, () => {});
      }
      const huella = j => (sem, sal) => huellas[sem + "|" + sal] || j.hmazo;

      function recalcula() {
        est = M.reducir(jugadas, cfg.jugadores, { semilla: cfg.semilla, ritmo: cfg.ritmo });
        for (const u in est.semillas) saca(est.semillas[u].sem, est.semillas[u].sal);
        automaticos(); avisa();
      }
      function automaticos() {
        if (!cfg || !est || cfg.mirando || !cfg.sec) return;
        const yo = cfg.yo;
        if (est.fase === "fin") { if (!est.semillas[yo]) una("s", () => jugar({ t: "s", sem: cfg.sec.sem, sal: cfg.sec.sal })); return; }
        if (est.fuera[yo]) return;
        const fila = cfg.jugadores.map(j => j.uid).filter(u => !est.fuera[u]), puesto = Math.max(0, fila.indexOf(yo));
        if (est.etapa === "arranque") { if (Date.now() - inicio >= puesto * 2500) una("arranca", () => jugar({ t: "arranca" })); return; }
        const R = est.R; if (!R) return;
        if (R.pollo === yo) { const j = M.autoPollo(est, M.secretoDe(cfg.sec, R.r)); if (j) una("p" + est.k + j.t + est.hechos.length, () => jugar(j)); }
        if (ahora() >= est.plazo + MARGEN + puesto * RELEVO) una("c" + est.k, () => jugar({ t: "cierra", r: R.r, k: est.k, e: est.etapa }));
      }

      function mensaje(e) {
        if (e.source !== raiz.parent || e.origin !== location.origin || !e.data || e.data.canal !== PADRE) return;
        const d = e.data;
        if (d.tipo === "config" && !cfg) {
          const sec = d.sec && Number.isFinite(Number(d.sec.sem)) && typeof d.sec.sal === "string" ? { sem: Number(d.sec.sem), sal: d.sec.sal } : null;
          cfg = {
            yo: String(d.yo || ""), mirando: !!d.mirando, semilla: d.semilla >>> 0, ritmo: d.ritmo, sec, desfase: Number(d.desfase) || 0,
            jugadores: (d.jugadores || []).map(j => ({ uid: String(j.uid), nombre: String(j.nombre || "Jugador"), hmazo: j.hmazo || "" }))
          };
          inicio = Date.now();
          const conexion = {
            modo: "online", yo: cfg.yo, mirando: cfg.mirando || !sec, sec, jugadores: cfg.jugadores, ahora,
            suscribir(cb) { oyentes.add(cb); if (est) cb(est); return () => oyentes.delete(cb); },
            jugar(j) { if (!conexion.mirando && j) jugar(j); },
            revisa: () => est ? cfg.jugadores.flatMap(j => M.auditar(est, [j], huella(j)).filter(x => x.uid === j.uid)) : [],
            ocupado(v) { manda("ocupado", { v: !!v }); },
            destruir() { clearInterval(reloj); raiz.removeEventListener("message", mensaje); oyentes.clear(); }
          };
          reloj = setInterval(automaticos, 400);
          resolver(conexion);
          recalcula();
          return;
        }
        if (d.tipo === "jugadas" && Array.isArray(d.lista)) { jugadas = d.lista; if (cfg) { if (Number.isFinite(d.desfase)) cfg.desfase = d.desfase; recalcula(); } }
      }
      raiz.addEventListener("message", mensaje);
      manda("listo");
    });
  }

  raiz.CantaPolloRed = { conectar };
})(typeof globalThis !== "undefined" ? globalThis : this);
