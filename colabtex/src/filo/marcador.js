/* Lo que se ve mientras corres: el tiempo contra la medalla, el impulso
   alrededor de la mira, el poder, y los avisos que hay que entender sin leer
   (de dónde te apuntan, cómo caíste, cuánto ganas o pierdes en cada punto).

   Solo lee `est`. Escribe en el DOM lo que cambió y nada más: aquí no se crea
   ningún elemento durante la carrera. */
import { MEDALLAS_FILO, nivelFilo, relojFilo } from "../juegos/solo/filo-niveles.js";
import { marcas } from "./marcas.js";

const CAUSA = { bala: "Te dieron", culatazo: "Te golpeó el vigía", mastin: "Te alcanzó el mastín", escudo: "Te embistió el escudo", caida: "Al vacío", portico: "Chocaste con un pórtico" };
const NOMBRE = { oro: "Oro", plata: "Plata", bronce: "Bronce" };
const RADIO = 17, LARGO = 2 * Math.PI * RADIO;
const RACHA_S = 2.6;      // segundos entre cortes para que sigan contando juntos

/* Las ayudas de `trazado.guia`: una línea, con el botón de lo que tengas en
   las manos. Salen la primera vez que se corre un nivel, y vuelven si te caes
   dos veces seguidas en el mismo tramo. */
const BOTON = {
  tecla: { corre: "W", salta: "Espacio", desliza: "C", corta: "Clic", impulso: "Clic derecho o E", sigue: "sin soltar W" },
  mando: { corre: "Palanca izquierda", salta: "A", desliza: "B", corta: "Gatillo derecho", impulso: "Gatillo izquierdo", sigue: "sin soltar la palanca" },
  dedo: { corre: "Arrastra el dedo", salta: "Desliza hacia arriba", desliza: "Desliza hacia abajo", corta: "Toca", impulso: "Mantén el dedo y suelta", sigue: "y corres por ella" }
};
export function ayuda(haz, con) {
  const b = BOTON[con] || BOTON.tecla;
  return ({
    corre: con === "dedo" ? `${b.corre} para mirar: corres sin tocar nada` : `${b.corre} para correr`,
    salta: `${b.salta} para saltar desde el tubo ámbar`,
    desliza: `${b.desliza} para pasar por debajo`,
    corta: `${b.corta} para cortar al pasar`,
    muro: `Salta hacia la pantalla ${b.sigue}`,
    trepa: `Salta hacia el borde ${con === "dedo" ? "y trepas" : b.sigue + " y trepas"}`,
    chimenea: "Salta de una pared a la otra para subir",
    escudo: "El escudo tapa el frente: deslízate o ve por el lado",
    impulso: `${b.impulso}: sales disparado hacia donde miras`,
    parte: con === "dedo" ? "Toca la pantalla para partir" : "",
    poder: con === "dedo" ? "Toca Estocada y atraviesa a quienes tengas al frente" : `${con === "mando" ? "Y" : "Q"}: atraviesa a quienes tengas al frente`,
    ventila: "Entra al ventilador: te lanza hacia arriba",
    caida: "Déjate caer: desde arriba también se corta",
    portico: `Pórtico: ${b.desliza[0].toLowerCase() + b.desliza.slice(1)} o hazte a un lado`,
    cambio: `${b.salta} para cambiar de tren`
  })[haz] || "";
}

export function crea(ctx) {
  const T = ctx.trazado, K = ctx.motor.K, sitio = nivelFilo(T.id);
  const metas = sitio ? sitio.medallas : { oro: T.medallas[0] * 1000, plata: T.medallas[1] * 1000, bronce: T.medallas[2] * 1000 };
  const d = document.createElement("div");
  d.className = "fi-hud" + (ctx.tactil ? " fi-dedo" : ""); d.hidden = true; d.setAttribute("translate", "no");
  d.innerHTML = `
    <div class="fi-reloj"><b>0:00,00</b><span class="fi-med oro"><i></i><span></span></span></div>
    <div class="fi-quedan" hidden><b></b><span>por cortar</span></div>
    <svg class="fi-mira" viewBox="-24 -24 48 48" aria-hidden="true"><circle r="1.7" class="p"/><circle r="${RADIO}" class="f"/><circle r="${RADIO}" class="i" transform="rotate(-90)" stroke-dasharray="${LARGO}"/></svg>
    <div class="fi-peligro" aria-hidden="true">${"<i></i>".repeat(4)}</div>
    <div class="fi-racha" aria-hidden="true"></div>
    <div class="fi-parcial" aria-hidden="true"><b></b><span></span></div>
    <div class="fi-ayuda" role="status"></div>
    <div class="fi-poder"><i></i><span>${ctx.tactil ? "Poder" : "<kbd>Q</kbd> Estocada"}</span></div>
    <div class="fi-cae" aria-hidden="true"><span></span></div>
    <div class="fi-vel"><b>0</b> km/h</div>`;
  ctx.caja.appendChild(d);
  const $ = s => d.querySelector(s);
  const reloj = $(".fi-reloj b"), meta = $(".fi-reloj .fi-med"), metaT = $(".fi-reloj .fi-med span"), quedan = $(".fi-quedan"), quedanN = $(".fi-quedan b");
  const aro = $(".fi-mira .i"), mira = $(".fi-mira"), flechas = [...d.querySelectorAll(".fi-peligro i")], racha = $(".fi-racha"), parcial = $(".fi-parcial");
  const poder = $(".fi-poder"), poderI = $(".fi-poder i"), cae = $(".fi-cae"), guia = $(".fi-ayuda"), caeT = $(".fi-cae span"), vel = $(".fi-vel b");
  let mejor = [], n = 0, cuando = -9, velV = 0, previo = {}, turno = 0;
  const G = T.guia || [], PARTE = { haz: "parte" }, PODER = { haz: "poder" }; let nuevo = false, dada = null, hasta = 0, tramo = -1, caidas = 0, mira1 = 0;
  const manos = () => ctx.tactil ? "dedo" : globalThis.Mando && Mando.conectado && Mando.conectado() ? "mando" : "tecla";
  /* La ayuda que toca donde está: la primera vez, todas; si no, solo la del
     tramo donde te caes, que se busca un poco antes de llegar. */
  function busca(est) {
    const insiste = caidas > 1; if (!nuevo && !insiste) return null;
    for (const g of G) if (Math.hypot(g.x - est.x, g.z - est.z) < g.r + (insiste ? 7 : 3)) return g;
    return null;
  }

  /* Escribe solo si cambió. */
  const pon = (k, v, f) => { if (previo[k] !== v) { previo[k] = v; f(v); } };
  /* Vuelve a lanzar una animación de CSS sin crear nada. */
  const lanza = el => { for (const a of el.getAnimations ? el.getAnimations() : []) { a.cancel(); a.play(); } };
  const proxima = ms => MEDALLAS_FILO.slice().find(k => ms <= metas[k]) || "";

  function reinicia() {
    mejor = marcas().de(T.id).p || []; n = 0; cuando = -9; previo = {}; turno = 0; nuevo = !marcas().de(T.id).hecho; dada = null; hasta = 0; tramo = -1; caidas = 0; guia.classList.remove("va");
    for (const e of [racha, parcial, cae]) e.classList.remove("va");
  }
  function evento(ev, est) {
    const q = ev[0];
    if (q === "corta") {
      n = est.t - cuando < RACHA_S ? n + 1 : 1; cuando = est.t;
      if (n > 1) { racha.textContent = "×" + n; racha.classList.add("va"); lanza(racha); }
      mira.classList.add("da"); lanza(mira);
    } else if (q === "cargado") { if (nuevo) { dada = PODER; hasta = est.t + 3; guia.textContent = ayuda("poder", manos()); } }
    else if (q === "devuelve") { racha.textContent = "Devuelta"; racha.classList.add("va"); lanza(racha); }
    else if (q === "muere") { n = 0; caidas = tramo === est.punto ? caidas + 1 : 1; tramo = est.punto; dada = null; caeT.textContent = CAUSA[ev[1]] || ""; cae.classList.add("va"); lanza(cae); racha.classList.remove("va"); }
    else if (q === "punto") {
      caidas = 0;
      const ms = ctx.motor.tiempo(est), i = turno++, antes = mejor[i];
      parcial.firstChild.textContent = relojFilo(ms);
      const s = parcial.lastChild; s.textContent = antes ? (ms <= antes ? "−" : "+") + (Math.abs(ms - antes) / 1000).toFixed(2).replace(".", ",") : "";
      parcial.classList.toggle("bien", !!antes && ms <= antes); parcial.classList.toggle("mal", !!antes && ms > antes);
      parcial.classList.add("va"); lanza(parcial);
    }
  }
  function cuadro(est, dt) {
    if (d.hidden) return;
    const ms = ctx.motor.tiempo(est);
    pon("t", relojFilo(ms), v => { reloj.textContent = v; });
    pon("m", proxima(ms), k => { meta.className = "fi-med " + (k || "no"); metaT.textContent = k ? `${NOMBRE[k]} ${relojFilo(metas[k])}` : "Sin medalla"; });
    let vivos = 0; for (const m of est.malos) if (m.vivo) vivos++;
    if (++mira1 % 6 === 0) {
      /* En el celular nada se mueve hasta el primer toque: hay que decirlo siempre. */
      const g = est.muerto ? null : ctx.tactil && !est.partio ? PARTE : dada === PODER && est.t < hasta ? PODER : busca(est);
      if (g && g !== dada) { dada = g; hasta = est.t + 2.6; guia.textContent = ayuda(g.haz, manos()); }
      pon("g", !!dada && (g === dada || est.t < hasta), x => { guia.classList.toggle("va", x); });
    }
    if (T.meta.limpia) { pon("q", vivos, v => { quedanN.textContent = v; quedan.hidden = !v; }); }

    // El impulso: el aro se llena al recargar y se vacía mientras frenas el tiempo.
    const v = est.lento ? est.lentoQ / K.lentoMax : 1 - Math.max(0, est.dashC) / K.dashEspera;
    pon("i", Math.round(Math.max(0, Math.min(1, v)) * 60), x => { aro.style.strokeDashoffset = String(LARGO * (1 - x / 60)); });
    pon("l", est.lento ? 2 : v >= 1 ? 1 : 0, x => { mira.classList.toggle("lento", x === 2); mira.classList.toggle("listo", x === 1); });
    pon("p", Math.round((est.poder || 0) * 40), x => { poderI.style.transform = `scaleX(${x / 40})`; poder.classList.toggle("listo", x === 40); poder.classList.toggle("nada", !x); });

    // De dónde te apuntan: una marca en el borde, solo de quien no está a la vista.
    let f = 0;
    if (!est.muerto) for (const m of est.malos) {
      if (f === flechas.length) break;
      if (!m.vivo || !(m.ap > .15)) continue;
      const x = m.x - est.x, z = m.z - est.z, giro = (ctx.mira ? ctx.mira().giro : est.giro) * Math.PI / 2048;
      let a = Math.atan2(x, -z) + giro; a = Math.atan2(Math.sin(a), Math.cos(a));       // 0 = al frente, + = a la derecha
      if (Math.abs(a) < .6) continue;
      const e = flechas[f++]; e.style.transform = `rotate(${a.toFixed(2)}rad)`; e.style.opacity = String(Math.min(1, m.ap).toFixed(2));
    }
    pon("f", f, k => { for (let i = k; i < flechas.length; i++) flechas[i].style.opacity = "0"; });

    velV += (Math.sqrt(est.vx * est.vx + est.vz * est.vz) * 3.6 - velV) * Math.min(1, dt * 12);
    pon("v", Math.round(velV), x => { vel.textContent = x; });
  }
  const ajusta = () => d.classList.toggle("fi-botones", !!(ctx.tactil && ctx.ajustes && ctx.ajustes.botones));
  ajusta(); reinicia();
  return { ajusta, reinicia, evento, cuadro, ve(si) { d.hidden = !si; }, suelta() { d.remove(); },
    /* Antes de la primera carrera se pintan una vez los avisos, para que el navegador ya los tenga compuestos. */
    calienta(si) { d.classList.toggle("fi-calienta", !!si); } };
}
