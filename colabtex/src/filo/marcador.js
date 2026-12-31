/* Lo que se ve mientras corres: el tiempo contra la medalla, el impulso
   alrededor de la mira, el poder, y los avisos que hay que entender sin leer
   (de dónde te apuntan, cómo caíste, cuánto ganas o pierdes en cada punto).

   Solo lee `est`. Escribe en el DOM lo que cambió y nada más: aquí no se crea
   ningún elemento durante la carrera. */
import { MEDALLAS_FILO, nivelFilo, relojFilo } from "../juegos/solo/filo-niveles.js";
import { marcas } from "./marcas.js";
import { ARMA, crea as creaVidas } from "./vidas.js";
import { crea as creaLeccion } from "./leccion.js";
import { alReves, frases, lee as leeTeclas, rotulo } from "./teclas.js";

const CAUSA = { bala: "Te dieron", culatazo: "Te golpeó el vigía", mastin: "Te alcanzó el mastín", escudo: "Te embistió el escudo", ronin: "Te alcanzó su espada", caida: "Al vacío", aplasta: "Te cayó encima", portico: "Chocaste con un pórtico", viga: "Chocaste con la viga", brazo: "Chocaste con el brazo", cable: "Chocaste con el cable", apagon: "Te alcanzó el Apagón" };
const NOMBRE = { oro: "Oro", plata: "Plata", bronce: "Bronce" };
const RADIO = 17, LARGO = 2 * Math.PI * RADIO;
const RACHA_S = 2.6;      // segundos entre cortes para que sigan contando juntos

/* Las ayudas de `trazado.guia`: una línea, con el botón de lo que tengas en
   las manos (las teclas, las que eligió: `ponTeclas`). Salen la primera vez que se corre un nivel, y vuelven si te caes
   dos veces seguidas en el mismo tramo. */
export const BOTON = {
  tecla: frases(),
  mando: { corre: "Palanca izquierda", mira: "derecha", salta: "A", desliza: "B", corta: "Gatillo derecho", impulso: "Gatillo izquierdo", recarga: "X", poder: "Y", avanza: "la palanca", sigue: "sin soltar la palanca" },
  dedo: { corre: "Arrastra el dedo", salta: "Desliza hacia arriba", desliza: "Desliza hacia abajo", corta: "Toca", impulso: "Mantén el dedo y suelta", recarga: "Toca Recargar", sigue: "y corres por ella" }
};
export const ponTeclas = ajuste => { BOTON.tecla = frases(ajuste); };
/* En medio de una frase, «Clic» va en minúscula y una tecla de una letra no. El
   \x01 es la marca de leccion.js. */
export const chico = t => t.replace(/^\x01?[A-ZÁÉÍÓÚÑ](?=[a-záéíóúñ])/, x => x.toLowerCase());
/* Con pistola hay otras pistas, y las de pelear se dicen de otra forma. */
const conPistola = (b, con) => {
  const D = con === "dedo", tira = b.corta;
  return {
    dispara: D ? "Toca lo que quieras darle: hacia ahí sale el tiro" : `${tira} para disparar: seis balas`,
    cerradura: `Dispárale a la caja ${D ? "verde: toca encima" : "verde"} y se abre la puerta`,
    bidon: "Dispárale al bidón rojo: se lleva a todos los que tenga cerca",
    gancho: "Dispárale al mando verde: la pantalla cae y corres por ella",
    vuelo: "La puerta de arriba está cerrada: dispárale en el aire",
    carga: "Dispárale al mando verde: cae el contenedor y pasas por él",
    tres: "Tres cajas verdes, un portón: dispárales a todas",
    falta3: "Faltan tres cajas verdes: mira a los lados y arriba",
    falta2: "Faltan dos cajas verdes: mira a los lados y arriba",
    falta1: "Falta una caja verde: mira a los lados y arriba",
    cayendo: "Déjate caer y dispara mientras caes",
    recarga: `${b.impulso}: el impulso recarga al instante`,
    seco: `Sin balas: ${con === "dedo" ? "toca Recargar" : b.recarga + " recarga"}, y el impulso lo hace al instante`,
    rafaga: D ? "Toca Ráfaga: les da a todos los que tengas al frente" : `${b.poder}: les da a todos los que tengas al frente`
  };
};
const PELEA_PISTOLA = {
  corta: "dispara", poder: "rafaga", remata: "Quedó abierto: dispárale", duelo: "Dispárale cuando el aro se pone dorado",
  bala: "También puedes dispararle a la bala: la rompes en el aire", culatazo: "No dejes que se te acerque: dispárale de lejos", mastin: "Dispárale al mastín apenas parta hacia ti",
  escudo: "El tercer tiro le abre el escudo. Deslizándote no te tapa", ronin: "Su espada desvía las balas: dispara cuando el aro se ponga dorado", aplasta: "Dispárale de lejos: lo que cuelga cae ahí mismo"
};
/* Con la maza todo se dice antes: el golpe sale tarde. */
const PELEA_MARTILLO = {
  corta: b => `${b.corta} un poco antes de llegar: el mazo demora en salir`, remata: b => `${b.corta} otra vez: con la guardia rota, cae`, duelo: b => `${b.corta} antes de tenerlo encima: el mazo le rompe la guardia`,
  poder: (b, con) => `${con === "dedo" ? "Toca Terremoto" : b.poder}: una grieta se lleva a todos los que tengas en línea`, escudo: b => `${b.corta} dos veces: el primer mazazo le abre el escudo`, ronin: () => "Pégale de lejos: el mazo llega más allá que su espada",
  bala: b => `${b.corta} cuando dispare: el mazo tapa las balas al girar`, culatazo: () => "Pégale antes de tenerlo encima", mastin: b => `Salta y ${chico(b.corta)}: caes sobre él con todo`, rompe: b => `${b.corta}: el mazo le rompe la guardia de frente`
};
export function ayuda(haz, con, arma, b = BOTON[con] || BOTON.tecla) {
  const pega = con === "dedo" ? "desliza hacia arriba y corres por ella" : `salta y no sueltes ${b.avanza}`;
  if (arma === "martillo" && PELEA_MARTILLO[haz]) return PELEA_MARTILLO[haz](b, con);
  if (arma === "pistola" && PELEA_PISTOLA[haz]) { const t = PELEA_PISTOLA[haz]; return conPistola(b, con)[t] || t; }
  return ({
    ...conPistola(b, con),
    corre: con === "dedo" ? `${b.corre} para mirar: corres sin tocar nada` : `${b.corre} para correr, ${b.mira} para mirar`,
    salta: `${b.salta} para saltar`,
    desliza: `${b.desliza} para pasar por debajo`,
    corta: `${b.corta} para cortar al pasar`,
    muro: `Salta hacia la pantalla ${b.sigue}`,
    trepa: `Salta hacia el borde ${con === "dedo" ? "y trepas" : b.sigue + " y trepas"}`,
    chimenea: "Salta de una pared a la otra para subir",
    escudo: "El escudo tapa el frente: deslízate o ve por el lado",
    rompe: con === "dedo" ? "Desliza hacia abajo contra él: le rompes la guardia" : `${b.desliza} para deslizarte contra él: rompes su guardia`,
    remata: `${b.corta}: vuelas al que quedó abierto`,
    duelo: `${b.corta} cuando el aro se pone dorado`,
    impulso: `${b.impulso}: sales disparado hacia donde miras`,
    parte: con === "dedo" ? "Toca la pantalla para partir" : "",
    poder: con === "dedo" ? "Toca Estocada y atraviesa a quienes tengas al frente" : `${b.poder}: atraviesa a quienes tengas al frente`,
    ventila: "Entra al ventilador: te lanza hacia arriba",
    caida: "Déjate caer: desde arriba también se corta",
    // Los pórticos del tren: cada color se pasa de una sola forma (moviles.js).
    portico: con === "dedo" ? "Ámbar: desliza abajo. Rosado: a la derecha. Celeste: salta" : `Ámbar: ${b.desliza}. Rosado: a la derecha. Celeste: ${b.salta}`,
    viga: `Viga ámbar: ${con === "dedo" ? "desliza hacia abajo" : b.desliza + " para pasar por debajo"}`,
    brazo: `Brazo rosado: ${con === "dedo" ? "arrastra a la derecha en el borde izquierdo" : con === "mando" ? "córrete a la derecha" : b.derecha + " para correrte a la derecha"}`,
    cable: `Cable celeste: ${con === "dedo" ? "desliza hacia arriba" : b.salta} para saltarlo`,
    cambio: `${b.salta} para cambiar de tren`,
    // Los consejos de quien ya cayó dos veces en el mismo tramo.
    pantalla: `Arrímate a la pantalla, ${pega}`,
    pared: `Arrímate a la pared, ${pega}`,
    borde: "Salta más tarde, justo en el borde",
    bala: "Corta justo cuando llega la bala y se la devuelves",
    culatazo: `${con === "dedo" ? "Toca" : "Córtalo"} cuando el aro se ponga dorado, o deslízate contra él`,
    mastin: "Espera al mastín de frente y corta cuando salte",
    ronin: `Espera el aro dorado: si ${con === "dedo" ? "tocas" : "cortas"} antes, te tapa`,
    calma: "¿Muy difícil? En la pausa puedes pasar al modo tranquilo"
  })[haz] || "";
}
/* Qué decirle a quien insiste, según cómo y dónde murió. Lo del muro sale de
   las cajas del nivel: sirve en cualquier parte, haya o no una pista cerca. */
const DE_PELEA = /^(corre|corta|barrido|martillazo|caida|ronin|escudo|bala|remata|duelo|rompe|poder|dispara|recargaR|bidon|cayendo)$/;   // no ayudan a quien cayó al vacío
export function consejo(T, causa, x, z) {
  if (causa !== "caida") return causa;
  let papel = "", cerca = 6;
  for (const c of T.cajas) {
    if (!c[6] || !c[6].muro) continue;
    const l = Math.hypot(Math.max(c[0] - x, 0, x - c[3]), Math.max(c[2] - z, 0, z - c[5]));
    if (l < cerca) { cerca = l; papel = c[6].papel; }
  }
  if (papel) return papel === "pantalla" ? "pantalla" : "pared";
  let haz = "borde", r = 12;
  for (const g of T.guia || []) { const l = Math.hypot(g.x - x, g.z - z); if (l < r && !DE_PELEA.test(g.haz)) { r = l; haz = g.haz; } }
  return haz === "salta" ? "borde" : haz;
}

/* El color del próximo pórtico que viene. El que va a pasar por encima (estás
   en un vagón hundido) no cuenta. */
export function viene(est) {
  let tipo = "", cerca = 45;
  for (const c of est.moviles) { const l = est.z - c[5]; if (l > 0 && l < cerca && c[1] < est.y + 1.8 && c[4] > est.y) { cerca = l; tipo = c[6]; } }
  return tipo;
}
/* Qué pórtico fue: el más cercano de los que hay en la vía en ese paso. */
export function porticoDe(est) {
  let tipo = "portico", cerca = 4;
  for (const c of est.moviles || []) { const l = Math.max(c[2] - est.z, 0, est.z - c[5]); if (l < cerca) { cerca = l; tipo = c[6]; } }
  return tipo;
}

/* Qué decir cuando alguien cae: ×2, ×3… si caen seguidos, y Cadena ×3 si a ese
   se llegó volando desde el anterior (`vuela`). La cuenta es una sola, para que
   no salte de ×4 a Cadena ×2. El primero no dice nada. */
export function cuenta() {
  let n = 0, cuando = -9, volo = false;
  return {
    vuela() { volo = true; },
    corta(t) {
      const sigue = t - cuando < RACHA_S; cuando = t; n = sigue ? n + 1 : 1;
      const x = n > 1 ? (volo ? "Cadena ×" : "×") + n : ""; volo = false; return x;
    },
    borra() { n = 0; cuando = -9; volo = false; }
  };
}

/* Vuelve a lanzar la animación de CSS de un aviso. getAnimations() no entrega
   las que ya terminaron, así que se guarda: sin esto cada aviso salía una vez. */
const LANZADAS = new WeakMap();
export function lanza(el) {
  if (!el.getAnimations) return;
  const v = el.getAnimations();
  if (v.length) LANZADAS.set(el, v);
  for (const a of LANZADAS.get(el) || []) { a.cancel(); a.play(); }
}

export function crea(ctx) {
  const T = ctx.trazado, G0 = T.guia || [], K = ctx.motor.K, sitio = nivelFilo(T.id);
  const metas = T.tramos ? {} : sitio ? sitio.medallas : { oro: T.medallas[0] * 1000, plata: T.medallas[1] * 1000, bronce: T.medallas[2] * 1000 };
  const d = document.createElement("div");
  d.className = "fi-hud" + (ctx.tactil ? " fi-dedo" : ""); d.hidden = true; d.setAttribute("translate", "no");
  d.innerHTML = `
    <div class="fi-reloj"><b>0:00,00</b><span class="fi-med oro"><i></i><span></span></span></div>
    <div class="fi-quedan" hidden><b></b><span>${T.arma === "pistola" ? "por tumbar" : "por cortar"}</span></div>
    <svg class="fi-mira" viewBox="-24 -24 48 48" aria-hidden="true"><circle r="1.7" class="p"/><circle r="${RADIO}" class="f"/><circle r="${RADIO}" class="i" transform="rotate(-90)" stroke-dasharray="${LARGO}"/></svg>
    <div class="fi-peligro" aria-hidden="true">${"<i></i>".repeat(4)}</div>
    <div class="fi-racha" aria-hidden="true"></div>
    <div class="fi-parcial" aria-hidden="true"><b></b><span></span></div>
    <div class="fi-ayuda" role="status"></div>
    <div class="fi-poder"><i></i><span>${ctx.tactil ? "Poder" : "<kbd></kbd> <span class=\"fi-cual\">" + ARMA[T.arma || "katana"].poder + "</span>"}</span></div>
    <div class="fi-cae" aria-hidden="true"></div><div class="fi-causa" aria-hidden="true"></div>
    <div class="fi-vuelve" aria-hidden="true"><svg viewBox="-50 -50 100 100"><circle r="44" transform="rotate(-90)" pathLength="1"/></svg><span>Prepárate</span></div>
    <button type="button" class="fi-son" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path class="s" d="M15 9.2a4 4 0 0 1 0 5.6M17.4 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="n" d="m15.5 9.5 5 5m0-5-5 5"/></svg>${ctx.tactil ? "" : "<kbd></kbd>"}<b></b></button>
    <div class="fi-vel"><b>0</b> km/h</div>`;
  ctx.caja.appendChild(d);
  const $ = s => d.querySelector(s);
  const reloj = $(".fi-reloj b"), meta = $(".fi-reloj .fi-med"), metaT = $(".fi-reloj .fi-med span"), quedan = $(".fi-quedan"), quedanN = $(".fi-quedan b");
  const aro = $(".fi-mira .i"), mira = $(".fi-mira"), flechas = [...d.querySelectorAll(".fi-peligro i")], racha = $(".fi-racha"), parcial = $(".fi-parcial");
  const poder = $(".fi-poder"), poderI = $(".fi-poder i"), cae = $(".fi-cae"), guia = $(".fi-ayuda"), causa = $(".fi-causa"), vuelve = $(".fi-vuelve"), son = $(".fi-son"), sonT = $(".fi-son b"), vel = $(".fi-vel b");
  const inf = T.tramos ? creaVidas(ctx, d) : null, lec = T.enseña && G0.some(g => g.leccion) ? creaLeccion(ctx, d) : null, cual = $(".fi-cual");      // «Sin fin»: metros y vidas en vez de reloj y medallas
  const caen = cuenta(); let mejor = [], velV = 0, previo = {}, turno = 0;
  const G = G0, PARTE = { haz: "parte" }, PODER = { haz: "poder" }, TAPA = { vigia: { haz: "rompe", veces: 0 }, ronin: { haz: "ronin", veces: 0 }, escudo: { haz: "escudo", veces: 0 } }, PELEA = { rompe: 1, remata: 1, duelo: 1, escudo: 1 }, VUELA = { haz: "remata", veces: 0, max: 1 }, SECO = { haz: "seco", veces: 0 }, VIA = {}; let nuevo = false, dada = null, hasta = 0, tramo = -1, caidas = 0, mira1 = 0, pronto = null, pide = false;
  const manos = () => ctx.tactil ? "dedo" : globalThis.Mando && Mando.conectado && Mando.conectado() ? "mando" : "tecla";
  /* La ayuda que toca donde está: la primera vez, todas; si no, solo la del
     tramo donde te caes, que se busca un poco antes de llegar. */
  function busca(est) {
    const insiste = caidas > 1; if (!nuevo && !insiste) return null;
    // Entre dos pistas que se pisan, la más cerca de su centro.
    let mejor = null, cerca = 1;
    for (const g of G) { if (g.leccion && !insiste && lec?.activa()) continue; const l = Math.hypot(g.x - est.x, g.z - est.z) / (g.r + (insiste ? 7 : 3)); if (l < cerca) { cerca = l; mejor = g; } }
    return mejor;
  }

  /* Lo que se enseña en medio de la pelea, justo cuando pasa: `seg` a la vista,
     pocas veces, esté donde esté quien juega. */
  function enseña(g, est, seg) { if (g.veces++ < (g.max || 2) && (nuevo || caidas > 0)) { dada = g; hasta = est.t + seg; guia.textContent = ayuda(g.haz, manos(), T.arma); } }
  const solo = (est, l) => !est.malos.some(m => m.vivo && Math.hypot(m.x - est.x, m.y - est.y, m.z - est.z) < l);

  /* Lo que no es del tren: un consejo o lo que se enseña en la pelea dura lo
     suyo; después manda la pista de donde estás. El aviso del poder espera a
     que no quede nadie cerca y a que se lea la que hay, y cede si llegas a
     otra, porque esa enseña lo que viene ahora. */
  function sigue(est) {
    const corre = dada && est.t < hasta, z = busca(est);
    if (corre && dada !== PODER && dada.haz !== "parte" && !G.includes(dada)) return dada;
    // Con alguien encima no se cambia cómo vencerlo por el salto que viene después.
    if (z && dada && PELEA[dada.haz] && !PELEA[z.haz] && est.t < hasta + 2 && !solo(est, 8)) return dada;
    if (z && (z !== dada || corre)) { if (dada === PODER && corre) pide = true; return z; }
    if (dada === PODER && corre) return dada;
    return pide && est.poder >= 1 && !corre && solo(est, 15) ? PODER : z;
  }

  /* Quien se queda parado delante de una cortina cerrada no sabe cómo seguir:
     la pista vuelve a salir siempre, y dice cuántas cajas faltan. */
  const CERRADA = [null, { haz: "falta1" }, { haz: "falta2" }, { haz: "falta3" }], UNA = { haz: "cerradura" }; let frente = -1, desde = 0;
  function atascado(est) {
    let k = -1; const A = est.partes || [];
    for (let i = 0; i < A.length; i++) { const p = T.partes[i], c = p.caja; if (p.tipo === "cortina" && A[i].t < 0 && Math.abs(est.y - c[1]) < 2 && Math.hypot((c[0] + c[3]) / 2 - est.x, (c[2] + c[5]) / 2 - est.z) < 7) k = i; }
    if (k !== frente || est.t < desde) { frente = k; desde = est.t; }
    if (k < 0 || est.t - desde < 1.6 || !solo(est, 8)) return null;
    const con = T.partes[k].con; if (!Array.isArray(con) || con.length < 2) return UNA;
    let n = 0; for (const b of con) if (est.blancos[b].vivo) n++; return CERRADA[Math.min(3, n)];
  }

  /* La primera vez en el tren, cada pórtico avisa cómo se pasa cuando viene
     llegando (dos veces por color, y otras dos si te golpea). Manda sobre las
     demás ayudas: la de otro color puesta encima mata. Se apaga al pasarlo. */
  function llega(est) {
    const tipo = est.moviles && est.partio ? viene(est) : "";
    if (dada && VIA[dada.haz] && (tipo ? dada.haz !== tipo : dada === VIA[dada.haz])) dada = null;
    if (!tipo || (dada && dada.haz === "calma" && est.t < hasta)) return null;
    const g = VIA[tipo] || (nuevo ? VIA[tipo] = { haz: tipo, veces: 0 } : null);
    return g && (g === dada || g.veces++ < 2) ? g : null;
  }

  /* Escribe solo si cambió. */
  const pon = (k, v, f) => { if (previo[k] !== v) { previo[k] = v; f(v); } };
  const proxima = ms => MEDALLAS_FILO.slice().find(k => ms <= metas[k]) || "";

  function reinicia(est) {
    inf?.reinicia(est && est.inf ? est : null); lec?.reinicia();
    mejor = marcas().de(T.id).p || []; caen.borra(); previo = {}; turno = 0; nuevo = !marcas().de(T.id).hecho; dada = pronto = null; pide = false; vuelve.classList.remove("va"); hasta = 0; tramo = -1; caidas = 0; guia.classList.remove("va");
    for (const e of [racha, parcial, cae, causa]) e.classList.remove("va");
  }
  /* ×3 junto a la mira; las palabras (Choque, Remata) van centradas más
     arriba, para no tapar al rival. `mal` = no entró. */
  /* Lo que ponen las zonas de «Sin fin»: causas de muerte y consejos en su ficha
     (`causas`, `consejos`: texto o función de los botones), y desde su módulo
     `ctx.dice(texto, mal)` y `ctx.pista(texto o función, segundos)`. */
  const llano = f => typeof f === "function" ? f(BOTON[manos()] || BOTON.tecla, manos()) : f, deZona = haz => llano(ctx.zona?.consejos?.[haz]);
  const PISTA = { haz: "zona", veces: 0 }; ctx.pista = (x, seg = 3) => { dada = PISTA; hasta = ctx.est().t + seg; guia.textContent = llano(x); }; ctx.dice = (x, mal) => dice(x, mal);
  const dice = (x, mal) => { racha.textContent = x; racha.classList.toggle("mal", !!mal); racha.classList.toggle("voz", x[0] !== "×"); racha.classList.add("va"); lanza(racha); };
  function evento(ev, est) {
    const q = ev[0]; inf?.evento(ev, est); lec?.evento(ev, est);
    if (q === "zona") { dada = null; return; }
    if (q === "arma") { if (cual) cual.textContent = ARMA[ev[1]].poder; dada = null; for (const k in TAPA) TAPA[k].veces = 0; return; }
    if (q === "martillazo") { mira.classList.add("da"); lanza(mira); return; }
    if (q === "corta") {
      const x = caen.corta(est.t); if (x) dice(x); else racha.classList.remove("va");
      mira.classList.add("da"); lanza(mira);
    } else if (q === "cargado") { pide = nuevo && !lec?.activa(); }
    else if (q === "vuela") caen.vuela();
    // La guardia rota con el cuerpo. Los que tumba el que sale volando no avisan.
    else if (q === "rompe") { if (ev[2] !== "bolos" && ev[2] !== "onda") { dice("Remata"); if (T.arma !== "martillo") enseña(VUELA, est, 1.4); } }
    else if (q === "descoloca") enseña(VUELA, est, 1.2);
    else if (q === "devuelve") dice("Devuelta");
    // El duelo: ev[5] = choques que faltan para que quede abierto.
    else if (q === "cruza") { dice(ev[5] > 0 ? "Choque" : "Remata"); mira.classList.add("da"); lanza(mira); }
    // Se enseña justo cuando te bloquean (dos veces por rival): corriendo, la
    // pista del suelo pasa en medio segundo y no se alcanza a leer.
    else if (q === "para") {
      dice("Te tapó", true);
      const m = est.malos[ev[1]]; if (m && TAPA[m.tipo]) enseña(TAPA[m.tipo], est, 2.8);
    }
    else if (q === "rebota") { const m = est.malos[ev[1]]; if (m?.tipo === "ronin") dice("Te la desvió", true); if (m && TAPA[m.tipo]) enseña(TAPA[m.tipo], est, 2.4); }
    else if (q === "abre" && T.arma === "pistola") dice("Remata");
    else if (q === "choca") dice("En el aire");
    else if (q === "seco" && nuevo) enseña(SECO, est, 2.4);
    else if (q === "muere") { const por = ev[1] === "portico" ? porticoDe(est) : ev[1]; if (por !== ev[1]) VIA[por] = { haz: por, veces: 0 }; for (const k in TAPA) TAPA[k].veces = 0; caen.borra(); caidas = tramo === est.punto ? caidas + 1 : 1; tramo = est.punto; dada = null; causa.textContent = ctx.zona?.causas?.[por] || CAUSA[por] || ""; for (const e of [cae, causa]) { e.classList.add("va"); lanza(e); } racha.classList.remove("va");
      /* A la segunda caída seguida, un consejo; a la cuarta, el modo tranquilo.
         Los del pórtico y el duelo salen desde la primera: se ganan de una
         sola forma. */
      pronto = caidas < 2 && !ctx.zona?.consejos?.[por] && ev[1] !== "portico" && ev[1] !== "ronin" ? null : { haz: caidas % 4 === 0 && !est.op.tranquilo ? "calma" : consejo(T, por, est.x, est.z) }; }
    else if (q === "revive") { if (pronto) { dada = pronto; hasta = est.t + (pronto.haz === "calma" ? 4.5 : 3.2); guia.textContent = deZona(pronto.haz) || ayuda(pronto.haz, manos(), T.arma); pronto = null; } }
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
    const ms = ctx.motor.tiempo(est); if (lec && (est.partio || !ctx.tactil)) lec.cuadro(est, manos());
    if (inf) inf.cuadro(est); else pon("t", relojFilo(ms), v => { reloj.textContent = v; });
    if (!inf) pon("m", proxima(ms), k => { meta.className = "fi-med " + (k || "no"); metaT.textContent = k ? `${NOMBRE[k]} ${relojFilo(metas[k])}` : "Sin medalla"; });
    let vivos = 0; for (const m of est.malos) if (m.vivo) vivos++;
    if (++mira1 % 6 === 0) {
      /* En el celular nada se mueve hasta el primer toque: hay que decirlo siempre. */
      const g = est.muerto ? null : ctx.tactil && !est.partio ? PARTE : llega(est) || atascado(est) || sigue(est);
      if (g === PODER) pide = false;
      if (g && g !== dada) { dada = g; hasta = est.t + (g.haz === "portico" ? 5 : g === PODER ? 3 : 2.6); guia.textContent = ayuda(g.haz === "muro" && caidas > 1 ? "pantalla" : g.haz, manos(), T.arma); }
      pon("g", !!dada && (g === dada || est.t < hasta), x => { guia.classList.toggle("va", x); });
    }
    if (T.meta && T.meta.limpia) { pon("q", vivos, v => { quedanN.textContent = v; quedan.hidden = !v; }); }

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
  /* Las teclas que eligió: en las ayudas, en el poder y en el parlante. */
  function teclas() {
    const a = (ctx.ajustes || {}).teclas; ponTeclas(a); if (ctx.tactil) return;
    const m = leeTeclas(a), pinta = (en, id) => { const k = en.querySelector("kbd"), c = m[id][0]; k.textContent = c ? rotulo(c, a && a.letras) : ""; k.hidden = !c; };
    pinta(poder, "poder"); pinta(son, "silencia"); mias = alReves(m); lec?.ajusta(manos()); dada = null;
  }
  let mias = {};
  const ajusta = () => { teclas(); d.classList.toggle("fi-botones", !!(ctx.tactil && ctx.ajustes && ctx.ajustes.botones)); };
  /* Volumen a la vista mientras se corre. Con el mouse capturado no hay cómo
     tocarlo: M (o la que se eligió; llega por control.js) silencia y + o − lo mueven, si no son de otra acción. Es el mismo del resto del sitio. */
  const V = globalThis.VolumenJuego, viejo = new AbortController();
  let sonE = 0;
  function pintaSon(ver) {
    const no = V.silenciado() || !V.volumen(), t = no ? "Activar el sonido" : "Silenciar";
    son.classList.toggle("no", no); son.setAttribute("aria-label", t); son.setAttribute("aria-pressed", String(no)); son.title = t;
    if (!ver) return;
    sonT.textContent = no ? "Sin sonido" : V.volumen() + " %"; son.classList.add("ve"); clearTimeout(sonE); sonE = setTimeout(() => son.classList.remove("ve"), 1200);
  }
  const calla = () => { if (!V) return; V.silenciar(!V.silenciado()); pintaSon(true); };
  if (V) {
    son.addEventListener("click", e => { e.stopPropagation(); calla(); son.blur(); }, { signal: viejo.signal });
    addEventListener("keydown", e => {
      if (d.hidden || ctx.estado() !== "juega" || e.ctrlKey || e.metaKey || e.altKey || mias[e.code]) return;
      if (e.key === "+" || e.key === "-") { V.fijar(V.volumen() + (e.key === "+" ? 10 : -10)); pintaSon(true); }
    }, { signal: viejo.signal });
  } else son.hidden = true;
  ajusta(); reinicia();
  return { ajusta, calla, reinicia, evento, cuadro, ve(si) { d.hidden = !si; if (si && V) pintaSon(); }, suelta() { viejo.abort(); clearTimeout(sonE); d.remove(); },
    /* La cuenta corta al volver de la pausa: un aro que se cierra. */
    vuelve(si) { vuelve.classList.toggle("va", !!si); if (!si) return; for (const e of [causa, cae, racha, parcial]) e.classList.remove("va"); lanza(vuelve.querySelector("circle")); },
    /* Antes de la primera carrera se pintan una vez los avisos, para que el navegador ya los tenga compuestos. */
    calienta(si) { d.classList.toggle("fi-calienta", !!si); } };
}
