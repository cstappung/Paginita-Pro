/* El marcador de «Sin fin»: metros, vidas, brasas, el arma y el Apagón. Lo crea
   marcador.js dentro del suyo cuando el nivel trae `tramos`, y lo llama en cada
   cuadro; aquí tampoco se crea nada durante la carrera. */
import { marcas } from "./marcas.js";
import { lanza } from "./marcador.js";

const ARMA = {
  katana: { n: "Katana", poder: "Estocada", como: ["Choca, rompe la guardia y remata"] },
  martillo: { n: "Mazo", poder: "Terremoto", como: ["Pega antes de tenerlos encima", "En el aire, cae con todo sobre ellos"] },
  pistola: { n: "Pistola", poder: "Ráfaga", como: ["Seis balas: el impulso recarga"] }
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
    <div class="fi-vidas" role="img"></div><div class="fi-brasas" role="img"></div>
    <div class="fi-lleva"><svg viewBox="0 0 32 34" aria-hidden="true"></svg><b></b><span></span></div>
    <div class="fi-toma" aria-hidden="true"><svg viewBox="0 0 32 34"></svg><b></b><span></span></div>
    <div class="fi-anota" aria-hidden="true"></div>
    <div class="fi-apagon" aria-hidden="true"><i></i></div>`;
  d.appendChild(x); d.classList.add("fi-coninf");
  const $ = s => x.querySelector(s), m = $(".fi-metros b"), rec = $(".fi-metros span"), vid = $(".fi-vidas"), bra = $(".fi-brasas"), lleva = $(".fi-lleva"), toma = $(".fi-toma"), anota = $(".fi-anota"), apa = $(".fi-apagon"), apaI = $(".fi-apagon i"), som = $(".fi-sombra");
  vid.innerHTML = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1 19 12 10 23 1 12z"/></svg>'.repeat(5); bra.innerHTML = "<i></i>".repeat(8);
  let previo = {}, antes = 0, dije = false;
  const pon = (k, v, f) => { if (previo[k] !== v) { previo[k] = v; f(v); } };
  const dibuja = (el, a) => { el.querySelector("svg").innerHTML = DIBUJO[a]; el.querySelector("b").textContent = ARMA[a].n; };
  const dice = (t, mal) => { anota.textContent = t; anota.classList.toggle("mal", !!mal); anota.classList.add("va"); lanza(anota); };
  function pinta(est) {
    const g = est.inf;
    pon("v", g.vidas, v => { [...vid.children].forEach((e, i) => { e.setAttribute("class", i < v ? "si" : ""); e.style.display = i < Math.max(3, v) ? "" : "none"; }); vid.setAttribute("aria-label", `${v} vidas`); });
    pon("b", g.brasas + "/" + g.pide, () => { [...bra.children].forEach((e, i) => { e.className = i < g.brasas ? "si" : ""; e.style.display = i < g.pide ? "" : "none"; }); bra.setAttribute("aria-label", `${g.brasas} de ${g.pide} brasas para otra vida`); });
    pon("a", est.arma, a => dibuja(lleva, a));
    pon("q", ctx.motor.infinito.I.cada - g.n % ctx.motor.infinito.I.cada, q => { lleva.querySelector("span").textContent = q === 1 ? "Cambia al terminar este tramo" : `Cambia en ${q} tramos`; });
  }
  return {
    reinicia(est) { previo = {}; antes = marcas().de("sinfin").m || 0; dije = !antes; for (const e of [toma, anota]) e.classList.remove("va"); rec.textContent = antes ? "Récord " + metros(antes) : ""; som.style.opacity = "0"; if (est) pinta(est); },
    evento(ev, est) {
      const q = ev[0], g = est.inf;
      if (q === "arma") { dibuja(toma, ev[1]); const c = ARMA[ev[1]].como; toma.querySelector("span").textContent = c[Math.floor(g.n / 3) % c.length]; toma.classList.add("va"); lanza(toma); }
      else if (q === "vida") { dice("Recuperaste una vida"); vid.classList.add("da"); lanza(vid); }
      else if (q === "brasa") { const f = ev[2] - ev[1]; dice(f > 0 ? `Tramo limpio: ${f === 1 ? "falta una brasa" : `faltan ${f} brasas`}` : "Tramo limpio"); bra.classList.add("da"); lanza(bra); }
      else if (q === "tramo" && !ev[2] && est.t - (g.ultima || 0) > 1) { /* sin limpiar: no se reta a nadie */ }
      else if (q === "muere") dice(g.vidas > 1 ? `Te quedan ${g.vidas} vidas` : g.vidas === 1 ? "Última vida" : "Se acabó", true);
    },
    cuadro(est) {
      const g = est.inf; pinta(est); pon("m", Math.floor(g.metros), v => { m.textContent = metros(v); if (!dije && v > antes) { dije = true; dice("Récord tuyo"); rec.textContent = "Récord nuevo"; } });
      // el Apagón: una raya que se llena mientras más cerca lo tienes, y al final los bordes se cierran
      const l = g.n > 0 ? g.sombra - est.z : 99, c = Math.max(0, Math.min(1, 1 - l / 45)); pon("s", Math.round(c * 40), v => { apa.classList.toggle("ve", v > 0); apa.classList.toggle("ya", v > 26); apaI.style.transform = `scaleX(${v / 40})`; som.style.opacity = String(Math.max(0, (v / 40 - .55) * 2).toFixed(2)); });
    }
  };
}
