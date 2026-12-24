/* Las tarjetas de los tres primeros niveles, que enseñan un arma cada uno. Una
   lección es una pista de `trazado.guia` con título (`leccion`): sale al llegar
   a su sitio, se queda hasta que uno hace lo que pide y ahí se marca. Si se
   pasa de largo no vuelve sola, pero sí al caerse antes de haberla hecho.

   Lo crea marcador.js dentro del suyo. Durante la carrera solo cambia textos. */
import { ayuda, chico, lanza, BOTON } from "./marcador.js";
import { frases } from "./teclas.js";

/* Lo que se dice distinto que en la pista corta del nivel. */
const DICE = {
  katana: {
    bala: b => `${b.corta} justo cuando llega la bala: vuelve a quien la disparó`,
    remata: b => `${b.corta} de nuevo: vuelas hasta el que quedó abierto`,
    impulso: b => `${b.impulso}: sales disparado. En el aire, mantenlo y el tiempo se frena`
  },
  martillo: {
    barrido: b => `Espera a tenerlos juntos y ${chico(b.corta)}: el golpe se los lleva a los dos`,
    martillazo: b => `Sube con el chorro y, en el aire, ${chico(b.corta)}: caes sobre ellos`,
    caida: b => `Déjate caer y ${chico(b.corta)} en el aire: con más altura, la onda crece`
  },
  pistola: {
    recargaR: b => `${b.recarga} para recargar cuando quieras. Sin balas, se recarga sola`,
    ronin: () => "Su espada desvía las balas: dispara cuando el aro se ponga dorado",
    cayendo: b => `Salta al vacío y ${chico(b.corta)} mientras caes: abajo te esperan tres`
  }
};
/* Qué suceso del motor cuenta como hecha. */
const uno = (...n) => q => n.includes(q[0]);
const HECHA = {
  salta: uno("salto"), corta: uno("corta"), remata: uno("vuela", "corta"), desliza: uno("desliza"), rompe: uno("rompe"), muro: uno("muro"), bala: uno("devuelve", "desvia"),
  duelo: uno("cruza"), trepa: uno("trepa"), chimenea: uno("saltoMuro"), escudo: uno("rompe", "corta"), impulso: uno("impulso"), ventila: uno("ventila"), poder: uno("poder"),
  barrido: uno("corta"), martillazo: uno("martillazo"), caida: uno("martillazo"), ronin: uno("rompe", "corta", "abre"),
  dispara: uno("tiro"), cerradura: uno("mueve"), recargaR: q => q[0] === "recarga" && q[1] > .5, recarga: q => q[0] === "recarga" && q[1] < .5, bidon: uno("explota"),
  gancho: uno("mueve"), vuelo: uno("mueve"), carga: uno("mueve"), tres: uno("mueve"), cayendo: uno("corta")
};
const MANDO = /[Gg]atillo (?:derecho|izquierdo)|Palanca izquierda|\b[BXY]\b|^A\b/g;
/* Las teclas las elige quien juega («,» o «<» también sirven): no se buscan en
   la frase, vienen marcadas con \x01 y \x02. */
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), marca = t => "\x01" + t + "\x02";
export const dibuja = (T, haz, con, ajuste) => con === "tecla" ? esc(texto(T, haz, con, frases(ajuste, marca))).replace(/\x01/g, "<kbd>").replace(/\x02/g, "</kbd>")
  : con === "mando" ? texto(T, haz, con).replace(MANDO, k => `<kbd>${k}</kbd>`) : texto(T, haz, con);

/* Lo que dice la tarjeta de una pista, y si el juego sabe cuándo la hiciste. */
export const texto = (T, haz, con, b = BOTON[con] || BOTON.tecla) => { const f = DICE[T.arma || "katana"][haz]; return f ? f(b) : ayuda(haz, con, T.arma, b); };
export const seMarca = haz => haz === "corre" || !!HECHA[haz];

export function crea(ctx, d) {
  const T = ctx.trazado, L = (T.guia || []).filter(g => g.leccion);
  const x = document.createElement("div"); x.className = "fi-leccion" + (T.arma === "pistola" ? " lado" : ""); x.setAttribute("role", "status");
  x.innerHTML = `<small></small><b></b><p></p><div class="fi-pasos" aria-hidden="true">${"<i></i>".repeat(L.length)}</div><svg viewBox="0 0 32 32" aria-hidden="true"><path d="m6 17 7 7L27 8" pathLength="1"/></svg>`;
  d.appendChild(x);
  const [cual, titulo, dice, pasos] = x.children, hechas = new Set(); let ve = null, lista = 0, fuera = 0;
  const activa = () => (ctx.ajustes || {}).lecciones !== false;
  const escribe = con => { dice.innerHTML = dibuja(T, ve.haz, con, (ctx.ajustes || {}).teclas); };
  const muestra = (g, con) => {
    ve = g; lista = 0; const i = L.indexOf(g);
    cual.textContent = `Lección ${i + 1} de ${L.length}`; titulo.textContent = g.leccion;
    escribe(con);
    [...pasos.children].forEach((e, k) => { e.className = k === i ? "aqui" : hechas.has(L[k]) ? "si" : ""; });
    x.classList.remove("ya"); x.classList.add("va"); lanza(x);
  };
  const esconde = () => { ve = null; lista = 0; x.classList.remove("va"); };
  return {
    activa,
    ajusta(con) { if (ve) escribe(con); },
    reinicia() { hechas.clear(); esconde(); x.classList.remove("ya"); },
    evento(q, est) {
      if (q[0] === "muere") { esconde(); return; }
      if (!ve || lista || !HECHA[ve.haz] || !HECHA[ve.haz](q)) return;
      hechas.add(ve); lista = est.t + .8; x.classList.add("ya"); pasos.children[L.indexOf(ve)].className = "si"; ctx.sonido?.toca?.("elige");
    },
    cuadro(est, con) {
      if (!activa() || est.muerto) { if (ve) esconde(); return; }
      if (ve && !lista && ve.haz === "corre" && est.partio && est.t > 1.4 && est.vx * est.vx + est.vz * est.vz > 30) { hechas.add(ve); lista = est.t + .8; x.classList.add("ya"); }
      if (lista && est.t > lista) esconde();
      // La más cerca de su centro entre las que faltan; la de ahora se queda hasta 12 m después de su sitio.
      let g = null, cerca = 1;
      for (const q of L) { if (hechas.has(q)) continue; const l = Math.hypot(q.x - est.x, q.z - est.z) / (q.r + 3); if (l < cerca) { cerca = l; g = q; } }
      if (g && g !== ve && !lista) { muestra(g, con); fuera = 0; }
      else if (ve && !lista && g !== ve) { if (Math.hypot(ve.x - est.x, ve.z - est.z) > ve.r + 14) { if (!fuera) fuera = est.t; else if (est.t - fuera > .8) esconde(); } }
    }
  };
}
