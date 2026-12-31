/* La barra de voz de una sala pintada por la página (Basta, el Topo y
   Yemas 2).

   El chat de voz es el mismo de Yemas (`voz.js`: WebRTC entre navegadores,
   la base solo de buzón en `vivo/<pid>/voz`); esto es solo la barra con
   sus botones, sin el marco de por medio. Yemas tiene su propia copia
   porque además le avisa al marco quién habla.

   - **Micrófono abierto por omisión.** En Basta se escribe con el teclado,
     así que «pulsar V» no sirve mientras el foco está en un campo; la V
     queda como opción para quien prefiera hablar a ratos.
   - **Dos partes que se repintan por separado**: los controles solo cuando
     cambia el modo (repintarlos cada vez que alguien habla cerraba el
     desplegable en la mano) y la gente, con su luz de «está hablando».
   - **Se vuelve a entrar sola** al recargar la misma sala o en la revancha
     (`sessionStorage`, por el `origen` de la sala nueva), como en Yemas.
   - La voz dura lo que dura la sala abierta: `destruir()` cuelga. */
import * as fb from "../fb-juegos.js";
import { crearVoz } from "./voz.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function crearBarraVoz({ uid, pid, clave = "voz", nota = "Habla con la sala mientras juegan.", nombre = u => u, alCambiar = null }) {
  const RECUERDA = clave + ".voz";
  const recuerda = v => { try { if (v) sessionStorage.setItem(RECUERDA, v); else sessionStorage.removeItem(RECUERDA); } catch {} };
  const recordada = () => { try { return sessionStorage.getItem(RECUERDA) || ""; } catch { return ""; } };
  let barra = null, voz = null, estado = null, puede = false, auto = false, muerto = false;

  const disponible = () => typeof RTCPeerConnection !== "undefined" && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  function pinta() {
    if (!barra) return;
    const s = estado;
    barra.hidden = !puede || !disponible();
    if (barra.hidden) return;
    const firma = JSON.stringify([!!s?.activo, s?.modo, s?.silencio]);
    if (barra.dataset.firma !== firma) {
      barra.dataset.firma = firma;
      barra.innerHTML = !s?.activo
        ? `<button class="btn2" data-v="entrar">🎙 Entrar a la voz</button><span class="jg-voz-nota">${esc(nota)}</span>`
        : `<button class="btn2" data-v="salir">🎙 Salir de la voz</button>
           <select data-v="modo" title="Cómo se abre tu micrófono">
             <option value="abierto"${s.modo === "abierto" ? " selected" : ""}>Micrófono abierto</option>
             <option value="ptt"${s.modo === "ptt" ? " selected" : ""}>Pulsar V para hablar (o micrófono cerrado)</option>
           </select>
           <button class="btn2" data-v="silencio" title="Dejar de oír a los demás">${s.silencio ? "🔇 Sin sonido" : "🔈 Oyendo"}</button>
           <span class="jg-voz-gente"></span>`;
    }
    const gente = barra.querySelector(".jg-voz-gente");
    if (!gente || !s?.activo) return;
    const chips = s.pares.map(x => {
      const mal = x.estado === "failed" ? " mal" : x.estado === "connected" ? "" : " espera";
      const habla = s.hablan.includes(x.uid) ? " habla" : "";
      const tip = x.estado === "failed" ? "No se pudo conectar: sus redes no dejan una conexión directa"
        : x.estado === "connected" ? "Conectado" : "Conectando…";
      return `<span class="jg-voz-chip${mal}${habla}" title="${tip}" translate="no">${esc(nombre(x.uid))}</span>`;
    }).join("");
    const html = `<span class="jg-voz-yo${s.hablando ? " habla" : ""}">${s.hablando ? "● Hablando" : "○ Callado"}</span>` +
      (chips || '<span class="jg-voz-nota">Nadie más en la voz todavía.</span>');
    if (gente.innerHTML !== html) gente.innerHTML = html;
  }

  async function entrar() {
    if (muerto) return;
    if (!voz) voz = crearVoz({ uid, senal: fb.senalVoz(pid, uid), alCambiar: s => { estado = s; pinta(); alCambiar?.(s); } });
    try {
      await voz.entrar();
      if (!estado || estado.modo !== "abierto") voz.ponModo("abierto");
      recuerda(pid);
    } catch (err) {
      console.warn("[voz] entrar", err);
      if (!barra) return;
      barra.dataset.firma = "";
      barra.innerHTML = `<button class="btn2" data-v="entrar">🎙 Entrar a la voz</button><span class="jg-voz-nota mal">No hay micrófono: ${
        err && err.name === "NotAllowedError" ? "el navegador no dio permiso." : "no se pudo abrir."}</span>`;
    }
  }

  function alClic(ev) {
    const b = ev.target.closest("[data-v]");
    if (!b) return;
    const v = b.getAttribute("data-v");
    if (v === "entrar") entrar();
    else if (v === "salir") { recuerda(""); voz?.salir(); }
    else if (v === "silencio") voz?.silenciar(!estado?.silencio);
  }
  function alCambio(ev) {
    if (ev.target.matches('[data-v="modo"]')) voz?.ponModo(ev.target.value);
  }
  const teclaV = on => e => {
    if (e.code !== "KeyV" || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "") || e.target?.isContentEditable) return;
    voz?.hablar(on);
  };
  const abajo = teclaV(true), arriba = teclaV(false);

  return {
    /* Para un juego en un marco, que tiene el foco y avisa él la V. */
    hablar: on => voz?.hablar(on),
    /* La barra va donde diga la pantalla. */
    montar(el) {
      barra = el;
      barra.classList.add("jg-voz");
      barra.hidden = true;
      barra.addEventListener("click", alClic);
      barra.addEventListener("change", alCambio);
      window.addEventListener("keydown", abajo);
      window.addEventListener("keyup", arriba);
    },
    /* `jugador`: solo los de la sala usan la voz (las reglas de `vivo`). */
    actualizar(jugador, origen) {
      puede = !!jugador;
      pinta();
      if (!auto && puede && !voz) {
        auto = true;
        const antes = recordada();
        if (antes && (antes === pid || antes === origen)) entrar();
      }
    },
    destruir() {
      muerto = true;
      voz?.salir();
      window.removeEventListener("keydown", abajo);
      window.removeEventListener("keyup", arriba);
      if (barra) { barra.removeEventListener("click", alClic); barra.removeEventListener("change", alCambio); }
      barra = null;
    }
  };
}
