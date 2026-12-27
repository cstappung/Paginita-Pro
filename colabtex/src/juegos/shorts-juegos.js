/* Los juegos que muestran sus repeticiones **dentro del juego mismo**: la
   pestaña «Videos» abre su página en un marco oculto con `?repite=1`, le
   pasa la prueba de la partida y copia su lienzo. Así se ve con el dibujo
   de verdad y no hay que mantener otro visor (repeticion.js es el de los
   siete que sí lo tienen).

   El trato con cada juego (juegos/club/CLAUDE.md, «Repeticiones»):
     window.__repite(prueba, fila) → {dur, ancho, alto, reinicia(),
       avanza(ms), pinta(reloj) → canvas, marcador() → [[nombre, valor]…]}
   (o una promesa de eso). Con `?repite=1` el juego no corre solo, no suena,
   no guarda y no manda nada; el tiempo lo mueve quien lo abrió.

   `abreEnJuego` devuelve lo mismo que `crearRepro` más `destruir()`. */
import { expande } from "./solo/verifica/prodefender.js";

const CLUB = j => `juegos/club/${j}/index.html?`;
export const DENTRO = {
  propac: CLUB("propac"), snaketd: CLUB("snaketd"), protiles: CLUB("protiles"), trigon: CLUB("trigon"), typerace: CLUB("typerace"),
  "tetris-elo": CLUB("tetris"), prodefender: CLUB("prodefender"), filo: CLUB("filo"), boxhead: "juegos/boxhead/index.html?club=1&"
};
/* Las pruebas que se guardan de otra forma que la que entiende el juego. */
const ABRE = { prodefender: expande };
const ESPERA = 30000, BARRA = 0.1;                    // la barra de arriba, en proporción al ancho

const espera = ms => new Promise(r => setTimeout(r, ms));
export async function abreEnJuego(clave, prueba, fila, sigue = () => true) {
  const marco = document.createElement("iframe");
  marco.className = "jg-sh-marco"; marco.tabIndex = -1; marco.inert = true; marco.setAttribute("aria-hidden", "true");
  marco.src = DENTRO[clave] + "repite=1&cuenta=repite&invitado=1&embed=1&v=videos-1";
  document.body.append(marco);
  try {
    const hasta = performance.now() + ESPERA;
    let j = null;
    while (!j) {
      if (!sigue()) throw new Error("se eligió otra partida");
      const w = marco.contentWindow;
      if (w && typeof w.__repite === "function") { if (w.document.fonts) await Promise.race([w.document.fonts.ready, espera(4000)]); j = await w.__repite(ABRE[clave] ? ABRE[clave](prueba) : prueba, fila); }
      else if (performance.now() > hasta) throw new Error("el juego no terminó de cargar");
      else await espera(60);
    }
    return envuelve(j, () => marco.remove());
  } catch (e) { marco.remove(); throw e; }
}

/* La escena: una barra con el marcador en vivo (varios de estos juegos lo
   llevan en HTML, fuera del lienzo) y debajo el lienzo del juego. */
export function envuelve(j, destruir) {
  const barra = j.marcador().length ? BARRA : 0;
  let t = 0;
  return {
    dur: j.dur, aspecto: j.alto / j.ancho + barra, destruir,
    get ahora() { return t; },
    en(ms) {
      const meta = Math.max(0, Math.min(j.dur, ms));
      if (meta < t - 0.5) { j.reinicia(); t = 0; }
      if (meta > t) { j.avanza(meta - t); t = meta; }
    },
    /* Lo mismo que `en`, de a pedazos: llegar al final de una partida larga es
       rehacerla entera y no puede congelar la página. false si se dejó a medias. */
    async prepara(ms, avance, sigue = () => true) {
      const meta = Math.max(0, Math.min(j.dur, ms));
      if (meta < t - 0.5) { j.reinicia(); t = 0; }
      const de = t;
      while (t < meta) {
        const hasta = performance.now() + 60;
        while (t < meta && performance.now() < hasta) { const d = Math.min(1000, meta - t); j.avanza(d); t += d; }
        if (avance) avance((t - de) / Math.max(1, meta - de));
        if (t < meta) await espera(0);
        if (!sigue()) return false;
      }
      return true;
    },
    pinta(ctx, w, h, reloj) {
      const b = barra * w, r = w * 0.022, alto = h - b;
      if (b) {
        const m = j.marcador(), cada = w / m.length;
        ctx.textBaseline = "middle";
        m.forEach(([nombre, valor], i) => {
          const x = cada * (i + 0.5), n = nombre + " ", v = typeof valor === "number" ? Math.round(valor).toLocaleString("es-CL") : String(valor);
          const chica = `600 ${b * 0.36}px "IBM Plex Sans", system-ui, sans-serif`, grande = `400 ${b * 0.58}px "Lilita One", system-ui, sans-serif`;
          ctx.font = chica; const wn = ctx.measureText(n).width; ctx.font = grande; const wv = ctx.measureText(v).width, x0 = x - (wn + wv) / 2;
          ctx.textAlign = "left"; ctx.fillStyle = "#ffffff";
          ctx.fillText(v, x0 + wn, b * 0.42); ctx.font = chica; ctx.globalAlpha = 0.75; ctx.fillText(n, x0, b * 0.45); ctx.globalAlpha = 1;
        });
      }
      const c = j.pinta(reloj * 1000);
      ctx.save();
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(0, b, w, alto, r); else ctx.rect(0, b, w, alto); ctx.clip();
      ctx.imageSmoothingQuality = "high"; ctx.drawImage(c, 0, b, w, alto);
      ctx.restore();
    },
    marcador: () => j.marcador(),
    get fin() { return t >= j.dur; }
  };
}
