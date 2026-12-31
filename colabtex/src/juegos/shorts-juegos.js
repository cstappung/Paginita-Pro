/* Los juegos que muestran sus repeticiones **dentro del juego mismo**: la
   pestaña «Videos» abre su página en un marco oculto con `?repite=1`, le
   pasa la prueba de la partida y copia su lienzo. Así se ve con el dibujo
   de verdad y no hay que mantener otro visor (repeticion.js es el de los
   siete que sí lo tienen).

   El trato con cada juego (juegos/club/CLAUDE.md, «Repeticiones»):
     window.__repite(prueba, fila) → {dur, ancho, alto, reinicia(),
       avanza(ms), pinta(reloj) → canvas, marcador() → [[nombre, valor]…],
       suena({musica}), oye(ms)}
   (o una promesa de eso). Con `?repite=1` el juego no corre solo, no suena,
   no guarda y no manda nada; el tiempo lo mueve quien lo abrió. Suena solo
   si le piden `suena` (shorts-sonido.js lo hace en un marco aparte, con el
   audio ya cambiado por el de la cinta): puede devolver una función que dice
   true mientras le falte bajar algo, y desde ahí se llama a `oye(ms)` después
   de cada paso, para que siga su música. Ese marco lleva `__soloSonido`:
   nadie va a llamar a `pinta`.

   `abreEnJuego` devuelve lo mismo que `crearRepro` más `destruir()`. */
import { expande } from "./solo/verifica/prodefender.js";

const CLUB = j => `juegos/club/${j}/index.html?`;
export const DENTRO = {
  propac: CLUB("propac"), snaketd: CLUB("snaketd"), protiles: CLUB("protiles"), trigon: CLUB("trigon"), typerace: CLUB("typerace"),
  "tetris-elo": CLUB("tetris"), prodefender: CLUB("prodefender"), filo: CLUB("filo"), boxhead: "juegos/boxhead/index.html?club=1&"
};
/* Las pruebas que se guardan de otra forma que la que entiende el juego. */
const ABRE = { prodefender: expande };
const ESPERA = 30000;

const espera = ms => new Promise(r => setTimeout(r, ms));
export async function abreEnJuego(clave, prueba, fila, sigue = () => true, soloSonido = false) {
  const marco = document.createElement("iframe");
  marco.className = "jg-sh-marco"; marco.tabIndex = -1; marco.inert = true; marco.setAttribute("aria-hidden", "true");
  marco.src = DENTRO[clave] + "repite=1&cuenta=repite&invitado=1&embed=1&v=videos-2";
  document.body.append(marco);
  try {
    const hasta = performance.now() + ESPERA;
    let j = null;
    while (!j) {
      if (!sigue()) throw new Error("se eligió otra partida");
      const w = marco.contentWindow;
      if (w && typeof w.__repite === "function") { w.__soloSonido = soloSonido; if (w.document.fonts && !soloSonido) await Promise.race([w.document.fonts.ready, espera(4000)]); j = await w.__repite(ABRE[clave] ? ABRE[clave](prueba) : prueba, fila); }
      else if (performance.now() > hasta) throw new Error("el juego no terminó de cargar");
      else await espera(60);
    }
    return Object.assign(envuelve(j, () => marco.remove()), { ventana: marco.contentWindow });
  } catch (e) { marco.remove(); throw e; }
}

/* El lienzo del juego, llevado por el reloj del video. Las cifras las pone
   el video (varios de estos juegos las llevan en HTML, fuera del lienzo). */
export function envuelve(j, destruir) {
  let t = 0;
  return {
    dur: j.dur, aspecto: j.alto / j.ancho, destruir,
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
      const c = j.pinta(reloj * 1000);
      ctx.save();
      if (j.alto / j.ancho < 1.7) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(0, 0, w, h, w * 0.022); else ctx.rect(0, 0, w, h); ctx.clip(); }
      ctx.imageSmoothingQuality = "high"; ctx.drawImage(c, 0, 0, w, h);
      ctx.restore();
    },
    cifras: () => j.marcador(),
    suena: j.suena && (op => j.suena(op)), oye: ms => j.oye && j.oye(ms),
    get fin() { return t >= j.dur; }
  };
}
