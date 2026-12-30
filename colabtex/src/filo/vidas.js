/* El marcador de «Sin fin»: metros, vidas, el arma y el Apagón. Junto a las
   vidas va la próxima, un rombo ámbar que se llena con cada tramo limpio (en el
   motor, `brasas` de `pide`), y abajo qué falta para que este tramo cuente. Lo crea
   marcador.js dentro del suyo cuando el nivel trae `tramos`, y lo llama en cada
   cuadro; aquí tampoco se crea nada durante la carrera. */
import { marcas } from "./marcas.js";
import { lanza } from "./marcador.js";

const ARMA = {
  katana: { n: "Katana", poder: "Estocada", como: ["Choca, rompe la guardia y remata"] },
  martillo: { n: "Mazo", poder: "Terremoto", como: ["Pega antes de tenerlos encima", "En el aire, cae con todo sobre ellos"] },
  pistola: { n: "Pistola", poder: "Ráfaga", como: ["Dispara a los círculos verdes: abren el paso", "Seis balas: el impulso recarga"] }
};
/* Siluetas de una sola línea: se reconocen de reojo. */
const DIBUJO = {
  katana: '<path d="M4 28 29 5l-1 4L8 28zM3 24l7 7M2 32l4-4"/>',
  martillo: '<path d="m14 6 12 12-6 6L8 12zM15 19 4 31"/>',
  pistola: '<path d="M3 10h26v6H15l-2 4H10L8 29H3l2-11H3zM15 16v3"/>'
};
const metros = m => Math.floor(m).toLocaleString("es-CL") + " m";
export { ARMA, metros };

export function crea(ctx, d) {
  const x = document.createElement("div"); x.className = "fi-inf";
  x.innerHTML = `<div class="fi-sombra" aria-hidden="true"></div><div class="fi-metros"><b>0 m</b><span></span></div>
    <div class="fi-cuenta"><div class="fi-vidas" role="img"></div><div class="fi-brasas" role="img"></div><p class="fi-falta"></p><p class="fi-este"></p></div>
    <div class="fi-lleva"><svg viewBox="0 0 32 34" aria-hidden="true"></svg><b></b><span></span></div>
    <div class="fi-toma" aria-hidden="true"><svg viewBox="0 0 32 34"></svg><b></b><span></span></div>
    <div class="fi-anota" aria-hidden="true"></div><i class="fi-vuela" aria-hidden="true"></i>
    <div class="fi-gana" aria-hidden="true"><svg viewBox="0 0 20 24"><path d="M10 1 19 12 10 23 1 12z"/></svg><b>Vida recuperada</b><span></span></div>
    <div class="fi-apagon" aria-hidden="true"><i></i></div>`;
  d.appendChild(x); d.classList.add("fi-coninf");
  const $ = s => x.querySelector(s), m = $(".fi-metros b"), rec = $(".fi-metros span"), vid = $(".fi-vidas"), bra = $(".fi-brasas"), lleva = $(".fi-lleva"), toma = $(".fi-toma"), anota = $(".fi-anota"), apa = $(".fi-apagon"), apaI = $(".fi-apagon i"), som = $(".fi-sombra"), falta = $(".fi-falta"), este = $(".fi-este"), vuela = $(".fi-vuela"), gana = $(".fi-gana");
  const R = '<path d="M10 1 19 12 10 23 1 12z"/>';
  vid.innerHTML = `<svg viewBox="0 0 20 24" aria-hidden="true">${R}</svg>`.repeat(5) + `<svg class="fi-prox" viewBox="0 0 20 24" aria-hidden="true"><g>${R}</g>${R}</svg>`; const prox = vid.lastChild, nivel = prox.firstChild; bra.innerHTML = "<i></i>".repeat(8);
  let previo = {}, antes = 0, dije = false, regalo = null, traia = 0;
  const pon = (k, v, f) => { if (previo[k] !== v) { previo[k] = v; f(v); } };
  const dibuja = (el, a) => { el.querySelector("svg").innerHTML = DIBUJO[a]; el.querySelector("b").textContent = ARMA[a].n; };
  const dice = (t, mal) => { anota.textContent = t; anota.classList.toggle("mal", !!mal); anota.classList.add("va"); lanza(anota); };
  function pinta(est) {
    const g = est.inf;
    const I = ctx.motor.infinito.I, lleno = g.vidas >= I.tope;
    pon("v", g.vidas, v => { for (let i = 0; i < 5; i++) vid.children[i].style.display = i < v ? "" : "none"; for (let i = 0; i < 5; i++) vid.children[i].setAttribute("class", "si"); prox.style.display = lleno ? "none" : ""; vid.setAttribute("aria-label", v === 1 ? "Una vida" : `${v} vidas`); });
    pon("b", g.brasas + "/" + g.pide + lleno, () => {
      [...bra.children].forEach((e, i) => { e.className = i < g.brasas ? "si" : ""; e.style.display = !lleno && i < g.pide ? "" : "none"; });
      nivel.style.clipPath = `inset(${(100 - 100 * g.brasas / g.pide).toFixed(0)}% 0 0 0)`;
      falta.textContent = lleno ? "Vidas al máximo" : `${g.brasas} de ${g.pide} tramos limpios para otra vida`; bra.setAttribute("aria-label", falta.textContent);
    });
    // Este tramo: cuántos quedan en pie, si ya está limpio o si ya no cuenta.
    let n = 0; const p = g.puestos.find(o => o.n === g.n); if (p) for (const i of p.malos) { const q = est.malos[i]; if (q.vivo && q.y > p.y + est.trazado.tramos[p.k].fondo) n++; }
    pon("e", lleno ? -2 : g.limpio ? n : -1, v => { este.className = "fi-este" + (v === -1 ? " mal" : v === 0 ? " si" : ""); este.textContent = v === -2 ? "" : v === -1 ? "Caíste: este tramo no cuenta" : v === 0 ? "Tramo limpio: llega al siguiente" : v === 1 ? "Falta un rival en este tramo" : `Faltan ${v} rivales en este tramo`; });
    pon("a", est.arma, a => dibuja(lleva, a));
    pon("q", ctx.motor.infinito.I.cada - g.n % ctx.motor.infinito.I.cada, q => { lleva.querySelector("span").textContent = q === 1 ? "Cambia al terminar este tramo" : `Cambia en ${q} tramos`; });
  }
  /* Con la pistola: a quien se queda parado frente a algo cerrado se le dice qué hacer. */
  const ABRE = { cortina: "Dispara al círculo verde para abrir", letrero: "Suelta la pantalla: dispara al círculo verde", carga: "Baja el contenedor: dispara al círculo verde" }; let frente = null, desde = 0;
  function cerrado(est) {
    const q = est.arma === "pistola" && !est.muerto ? est.partes.find(p => p.t < 0 && est.z > p.caja[5] && est.z - p.caja[5] < 9 && Math.abs(est.y - p.caja[1] - (p.tipo === "cortina" ? 0 : p.va[1])) < 4) : null;
    if (q !== frente) { frente = q; desde = est.t; } else if (q && est.t - desde > 1.6) { desde = est.t + 3; dice(q.con.length > 1 ? "Dispara a los tres círculos verdes" : ABRE[q.tipo]); }
  }
  return {
    reinicia(est) { frente = null; previo = {}; antes = marcas().de("sinfin").m || 0; dije = !antes; regalo = null; traia = 0; for (const e of [toma, anota, vuela, gana]) e.classList.remove("va"); rec.textContent = antes ? "Récord " + metros(antes) : ""; som.style.opacity = "0"; if (est) pinta(est); },
    evento(ev, est) {
      const q = ev[0], g = est.inf;
      if (q === "arma") { if (regalo) regalo.t = est.t + 2.5; dibuja(toma, ev[1]); const c = ARMA[ev[1]].como; toma.querySelector("span").textContent = c[Math.min(c.length - 1, g.armas.slice(0, Math.floor(g.n / 3)).filter(a => a === ev[1]).length)]; toma.classList.add("va"); lanza(toma); }
      else if (q === "vida") { if (est.ev.some(z => z[0] === "zona")) return; /* la de llegar a una zona la dice el aviso */ regalo = { t: est.t, x: g.vidas >= ctx.motor.infinito.I.tope ? "Ya tienes todas las que caben" : `Ahora tienes ${g.vidas}. La próxima pide ${g.pide} tramos limpios` }; traia = 0; }
      else if (q === "brasa") { const lleno = g.vidas >= ctx.motor.infinito.I.tope, f = ev[2] - ev[1]; traia = ev[1]; dice(lleno ? "Tramo limpio" : `Tramo limpio: ${f === 1 ? "falta uno" : `faltan ${f}`} para otra vida`); if (!lleno) for (const e of [vuela, vid, bra]) { e.classList.add(e === vuela ? "va" : "da"); lanza(e); } }
      else if (q === "tramo" && !ev[2] && est.t - (g.ultima || 0) > 1) { /* sin limpiar: no se reta a nadie */ }
      else if (q === "muere") { const p = traia && g.vidas > 0 ? ". El rombo se vació" : ""; traia = 0; dice((g.vidas > 1 ? `Te quedan ${g.vidas} vidas` : g.vidas === 1 ? "Última vida" : "Se acabó") + p, true); }
    },
    cuadro(est) {
      const g = est.inf; pinta(est); cerrado(est);
      if (regalo && est.t >= regalo.t) { gana.lastChild.textContent = regalo.x; regalo = null; for (const e of [gana, vid]) { e.classList.add(e === gana ? "va" : "da"); lanza(e); } }
      pon("m", Math.floor(g.metros), v => { m.textContent = metros(v); if (!dije && v > antes) { dije = true; dice("Récord tuyo"); rec.textContent = "Récord nuevo"; } });
      // el Apagón: una raya que se llena mientras más cerca lo tienes, y al final los bordes se cierran
      const l = g.n > 0 ? g.sombra - est.z : 99, c = Math.max(0, Math.min(1, 1 - l / 45)); pon("s", Math.round(c * 40), v => { apa.classList.toggle("ve", v > 0); apa.classList.toggle("ya", v > 26); apaI.style.transform = `scaleX(${v / 40})`; som.style.opacity = String(Math.max(0, (v / 40 - .55) * 2).toFixed(2)); });
    }
  };
}
