/* ONO — la mesa: perspectiva, cartas que vuelan, luces y chispas.
 *
 * No sabe nada de reglas. `ono.js` le dice «de aquí a aquí, esta carta» y
 * ella hace que se vea como una carta tirada sobre una mesa.
 *
 * Tres capas, de atrás hacia delante:
 *   1. `.on-mundo` → `.on-plano`: la mesa inclinada (CSS 3D). Dentro van el
 *      paño, el mazo, el descarte y las **sombras** de lo que vuela.
 *   2. Los asientos y la mano: planos, de cara a la pantalla.
 *   3. `.on-aire` → otro `.on-plano` con **la misma perspectiva**: lo que
 *      vuela. Está aparte para pasar por encima de la mano y los asientos;
 *      como la proyección es idéntica, al posarse coincide con el descarte.
 *
 * Coordenadas del plano: (0,0) es el centro de la mesa, x a la derecha, y
 * hacia mí, z hacia arriba. `proyecta` va del plano a la pantalla y
 * `deFrente` hace el camino contrario, para que una carta salga exactamente
 * de donde está dibujada en la mano.
 *
 * Los vuelos son animaciones del navegador (WAAPI) con la trayectoria ya
 * calculada en cuadros: corren aparte del código, así que repintar la mesa
 * en un celular modesto no las traba.
 */
import { TONO, naipe3d } from "./ono-cartas.js";

const PERSP = 1200;
const RAD = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);
const tope = (v, a, b) => Math.max(a, Math.min(b, v));

export function crearMesa({ escena, plano, aire, lienzo, rotulos, quieto, luego }) {
  /* La medida de la mesa, que depende solo del tamaño de la escena. */
  let m = null, vuelos = 0, alVaciar = null, muerta = false;
  let chispas = [], rafCh = 0, tCh = 0;

  /* ---------- medir ---------- */
  function mide({ manoAlto = 150, arriba = 44 } = {}) {
    const W = escena.clientWidth, H = escena.clientHeight;
    if (!W || !H) return m;
    const chico = W <= 620, bajo = H < 480;
    const T = bajo ? 34 : chico ? 31 : 41;
    const c = Math.cos(T * RAD), s = Math.sin(T * RAD);
    const carta = bajo ? 62 : chico ? tope(W * .225, 66, 96) : tope(Math.min(W * .115, H * .165), 84, 128);
    const avatar = bajo ? 32 : chico ? 40 : 52;
    /* El borde de arriba deja sitio al asiento del fondo; el de abajo se
       mete un poco bajo la mano. */
    const y0 = arriba + avatar * (bajo ? 1.1 : 1.55), y1 = H - manoAlto * (chico ? .93 : .78);
    const alto = Math.max(120, y1 - y0);
    let ry = alto / (2 * c);
    for (let i = 0; i < 6; i++) ry = alto * (1 - (ry * s / PERSP) ** 2) / (2 * c);
    const rx = Math.min(W / 2 - (chico ? 32 : bajo ? 96 : 92), Math.max(ry * 1.9, 330), 620);
    /* En un celular alto la mesa no se estira hasta parecer un túnel: lo
       que sobra se reparte: arriba para los nombres, abajo para los botones. */
    const cabe = ry;
    ry = Math.min(ry, rx * 1.55);
    const cx = W / 2, cy = y1 - ry * c * PERSP / (PERSP - ry * s) - (cabe - ry) * c * .9;
    m = { W, H, chico, bajo, T, c, s, carta, avatar, rx, ry, cx, cy, sep: carta * (chico ? .66 : .82) };
    const e = escena.style;
    e.setProperty("--cx", cx.toFixed(1) + "px");
    e.setProperty("--cy", cy.toFixed(1) + "px");
    e.setProperty("--incl", T + "deg");
    e.setProperty("--rx", rx.toFixed(1) + "px");
    e.setProperty("--ry", ry.toFixed(1) + "px");
    e.setProperty("--ct", carta.toFixed(1) + "px");
    e.setProperty("--sep", m.sep.toFixed(1) + "px");
    e.setProperty("--av", avatar + "px");
    escena.classList.toggle("chico", chico);
    escena.classList.toggle("bajo", bajo);
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    lienzo.dataset.k = dpr;
    return m;
  }

  function proyecta(x, y, z = 0) {
    const Y = y * m.c - z * m.s, Z = y * m.s + z * m.c, k = PERSP / (PERSP - Z);
    return { x: m.cx + x * k, y: m.cy + Y * k, k };
  }
  /* La postura de una carta que se ve de frente en el punto (sx, sy) de la
     escena con ancho `w`; `prof` = a qué distancia de mis ojos. */
  function deFrente(sx, sy, w, rz = 0, prof = 90) {
    const k = PERSP / (PERSP - prof), X = (sx - m.cx) / k, Y = (sy - m.cy) / k;
    return { x: X, y: Y * m.c + prof * m.s, z: -Y * m.s + prof * m.c, rx: -m.T, rz, s: w / m.carta / k };
  }
  const enMesa = (x, y, rz = 0, z = 0) => ({ x, y, z, rx: 0, rz, s: 1 });
  const mazo = () => enMesa(-m.sep, 0, 0, 16);
  const descarte = (g = 0, dx = 0, dy = 0, z = 8) => enMesa(m.sep + dx, dy, g, z);

  /* ---------- los asientos ----------
     `k` = 0 soy yo (abajo). Los demás se reparten en un arco que deja libre
     el lado de la mano; mirando, todos dan la vuelta entera. */
  function asiento(k, n, mirando) {
    let a;
    if (mirando) a = 90 + k * 360 / n;
    else if (k === 0) a = 90;
    else {
      const hueco = n === 2 ? 180 : n === 3 ? (m.chico ? 128 : 112) : n === 4 ? 92 : m.chico ? 74 : 70;
      a = n === 2 ? 270 : 90 + hueco + (k - 1) * (360 - 2 * hueco) / (n - 2);
    }
    const x = Math.cos(a * RAD) * m.rx * (m.chico ? 1 : 1.06), y = Math.sin(a * RAD) * m.ry * 1.06;
    const p = proyecta(x, y, 0);
    const mx = m.avatar * .5 + (m.chico ? 17 : 30);
    return { x: tope(p.x, mx, m.W - mx), y: p.y, a: Math.atan2(y, x) / RAD, px: x, py: y };
  }

  /* ---------- volar ---------- */
  const tr = p => `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,${p.z.toFixed(1)}px) rotateX(${p.rx.toFixed(1)}deg) rotateZ(${p.rz.toFixed(1)}deg) rotateY(${(p.ry || 0).toFixed(1)}deg) scale(${p.s.toFixed(3)})`;
  const N = 20;

  function sigue(anim, ms, fin) {
    let hecho = false;
    const acaba = () => {
      if (hecho) return;
      hecho = true;
      if (!muerta && fin) fin();
      vuelos = Math.max(0, vuelos - 1);
      if (!vuelos && alVaciar && !muerta) alVaciar();
    };
    if (anim) { anim.onfinish = acaba; anim.oncancel = acaba; }
    setTimeout(acaba, ms + 700);
  }

  /* Una carta de `de` a `a`. `c` es su código («» si nunca se ve la cara).
     `gira`: "abre" sale de espaldas y cae mostrando la cara, "cierra" al
     revés, "" no se da vuelta. `estilo`: "tira" (cae con peso) o "desliza"
     (llega frenando, para la mano). `de` y `a` pueden ser funciones: se
     preguntan al despegar, que es cuando la mano ya está en su sitio. */
  function vuela({ c = "", de, a, gira = "", dur = 520, retraso = 0, alto = 120, vueltas = 0, estilo = "tira", al, fin }) {
    vuelos++;
    const sale = () => {
      if (muerta || !m) return;
      const p0 = typeof de === "function" ? de() : de, p1 = typeof a === "function" ? a() : a;
      if (!p0 || !p1) { sigue(null, -700, fin); return; }
      const el = document.createElement("div"), so = document.createElement("i");
      el.className = "on-vuelo"; so.className = "on-sombra";
      el.innerHTML = naipe3d(c);
      const F = [], S = [], tira = estilo === "tira";
      const h = alto * tope(Math.hypot(p1.x - p0.x, p1.y - p0.y) / 420, .45, 1.15);
      for (let i = 0; i <= N; i++) {
        const t = i / N, u = tira ? 1 - (1 - t) ** 1.9 : 1 - (1 - t) ** 2.6;
        /* La altura: sube frenando y, si se tira, cae acelerando. */
        const cima = tira ? .4 : .45, q = t < cima ? 1 - ((cima - t) / cima) ** 2 : 1 - ((t - cima) / (1 - cima)) ** 2;
        const g = suave(tope((t - .08) / (tira ? .62 : .7), 0, 1));
        const p = {
          x: lerp(p0.x, p1.x, u), y: lerp(p0.y, p1.y, u), z: lerp(p0.z, p1.z, u) + h * Math.max(0, q),
          rx: lerp(p0.rx, p1.rx, suave(tope(t * 1.15, 0, 1))), rz: lerp(p0.rz + vueltas * 360, p1.rz, u), s: lerp(p0.s, p1.s, suave(t)),
          ry: gira === "abre" ? 180 * (1 - g) : gira === "cierra" ? 180 * g : c ? 0 : 180
        };
        F.push({ offset: t, transform: tr(p) });
        const lejos = tope(p.z / 260, 0, 1);
        S.push({ offset: t, transform: `translate3d(${(p.x + p.z * .16).toFixed(1)}px,${(p.y + p.z * .1).toFixed(1)}px,1px) rotateZ(${p.rz.toFixed(1)}deg) scale(${(p.s * (1 + lejos * .35)).toFixed(3)})`, opacity: (.5 * (1 - lejos * .8)).toFixed(2) });
      }
      aire.appendChild(el); plano.appendChild(so);
      if (al) al();
      const an = el.animate(F, { duration: dur, easing: "linear", fill: "both" });
      so.animate(S, { duration: dur, easing: "linear", fill: "both" });
      sigue(an, dur, () => { el.remove(); so.remove(); if (fin) fin(); });
    };
    if (retraso > 0) luego(sale, retraso); else sale();
  }

  /* ---------- luces, golpes y letreros ---------- */

  /* Todo se estremece un poco con el golpe de una carta. */
  function sacude(f = 1) {
    if (quieto() || !escena.animate) return;
    const d = 3 * f, el = escena.querySelector(".on-camara");
    if (el) el.animate([{ transform: "none" }, { transform: `translate(${-d}px,${d * 1.3}px) rotate(${-.12 * f}deg)` }, { transform: `translate(${d * .8}px,${-d * .7}px) rotate(${.1 * f}deg)` },
      { transform: `translate(${-d * .4}px,${d * .3}px)` }, { transform: "none" }], { duration: 200 + 90 * f, easing: "ease-out" });
  }

  /* El color nuevo cruza el paño como una ola que nace en el descarte. La
     luz de la sala cambia ya; el paño, cuando la ola terminó de cubrirlo. */
  let tinte = null;
  function tinta(col, ola) {
    if (tinte === col) return;
    const tela = plano.querySelector(".on-tela"), pon = () => { tela.className = "on-tela t-" + (tinte || "nada"); };
    pon();                       // si venía otra ola a medias, se da por hecha
    tela.innerHTML = "";
    tinte = col;
    escena.dataset.tinte = col;
    if (!ola || !m || quieto() || !tela.animate) { pon(); return; }
    const o = document.createElement("i"), x = `calc(50% + ${m.sep}px)`;
    o.className = "on-ola t-" + (col || "nada");
    tela.appendChild(o);
    const an = o.animate([{ clipPath: `circle(4% at ${x} 50%)` }, { clipPath: `circle(125% at ${x} 50%)` }], { duration: 760, easing: "cubic-bezier(.3,.1,.3,1)", fill: "both" });
    const fuera = () => { if (o.parentNode) { pon(); o.remove(); } };
    an.onfinish = fuera;
    setTimeout(fuera, 1300);
  }

  /* Un anillo que se abre en el paño donde cayó la carta. */
  function onda(col, g = 1) {
    if (quieto()) return;
    const o = document.createElement("i");
    o.className = "on-onda t-" + (col || "N");
    plano.appendChild(o);
    const p = descarte();
    const base = `translate3d(${p.x}px,${p.y}px,2px)`;
    const an = o.animate([{ opacity: .95, transform: base + " scale(.55)" }, { opacity: 0, transform: base + ` scale(${1.7 + g * .7})` }], { duration: 520 + g * 160, easing: "cubic-bezier(.15,.7,.3,1)", fill: "both" });
    an.onfinish = () => o.remove();
    setTimeout(() => o.remove(), 1600);
  }

  /* El haz que apunta a quien le toca. Vive en el paño, así que solo hace
     falta un ángulo; se acumula por el camino corto. */
  let angAcum = null;
  function foco(a, largo, color) {
    const f = plano.querySelector(".on-foco");
    if (!f) return;
    if (a == null) { f.classList.add("off"); return; }
    angAcum = angAcum === null ? a : angAcum + ((((a - angAcum) % 360) + 540) % 360 - 180);
    f.style.setProperty("--a", angAcum.toFixed(1) + "deg");
    f.style.setProperty("--l", largo.toFixed(0) + "px");
    f.style.setProperty("--c", color);
    f.classList.remove("off");
  }

  /* El aro de flechas da un latigazo al cambiar el sentido. */
  function latigo() {
    const g = plano.querySelector(".on-led svg");
    if (quieto() || !g || !g.getAnimations) return;
    for (const an of g.getAnimations()) {
      try { an.updatePlaybackRate(14); luego(() => an.updatePlaybackRate(5), 380); luego(() => an.updatePlaybackRate(1), 800); } catch (e) { /* sin latigazo */ }
    }
  }

  /* Un letrero grande que entra de golpe sobre la mesa. */
  function rotulo(html, cls = "", retraso = 0, dura = 950) {
    luego(() => {
      if (!m || quieto()) return;
      const el = document.createElement("div");
      el.className = "on-rotulo" + (cls ? " " + cls : "");
      el.innerHTML = html;
      el.style.left = m.cx + "px";
      el.style.top = (m.cy - m.carta * .12) + "px";
      for (const v of rotulos.querySelectorAll(".on-rotulo")) v.remove();
      rotulos.appendChild(el);
      const b = "translate(-50%,-50%) ";
      const an = el.animate([
        { offset: 0, opacity: 0, transform: b + "scale(2.4) rotate(-9deg)" },
        { offset: .16, opacity: 1, transform: b + "scale(.94) rotate(-4deg)" },
        { offset: .24, opacity: 1, transform: b + "scale(1.04) rotate(-4deg)" },
        { offset: .74, opacity: 1, transform: b + "scale(1) rotate(-3deg)" },
        { offset: 1, opacity: 0, transform: b + "scale(.86) translateY(-26px) rotate(-3deg)" }
      ], { duration: dura, easing: "ease-out", fill: "both" });
      an.onfinish = () => el.remove();
      setTimeout(() => el.remove(), dura + 800);
    }, retraso);
  }

  /* Un grito corto sobre alguien. `p` = punto de la escena. */
  function grito(p, txt, tipo = "") {
    if (!p) return;
    const el = document.createElement("div");
    el.className = "on-grito" + (tipo ? " " + tipo : "");
    el.textContent = txt;
    /* Quien está pegado a un borde no pierde medio grito. */
    rotulos.appendChild(el);
    const w = el.offsetWidth / 2 + 6;
    el.style.left = tope(p.x, w, Math.max(w, m.W - w)) + "px";
    el.style.top = Math.max(52, p.y) + "px";
    const an = el.animate([
      { offset: 0, opacity: 0, transform: "translate(-50%,-20%) scale(.3)" },
      { offset: .16, opacity: 1, transform: "translate(-50%,-95%) scale(1.2)" },
      { offset: .28, opacity: 1, transform: "translate(-50%,-100%) scale(1)" },
      { offset: .8, opacity: 1, transform: "translate(-50%,-112%) scale(1)" },
      { offset: 1, opacity: 0, transform: "translate(-50%,-160%) scale(.94)" }
    ], { duration: 1400, easing: "ease-out", fill: "both" });
    an.onfinish = () => el.remove();
    setTimeout(() => el.remove(), 2200);
  }

  /* ---------- chispas y papel picado ---------- */
  function chispea(x, y, colores, n = 18, o = {}) {
    if (quieto() || !m) return;
    const f = o.fuerza || 1;
    for (let i = 0; i < n && chispas.length < 260; i++) {
      const a = o.arriba ? -Math.PI / 2 + (Math.random() - .5) * 1.5 : Math.random() * Math.PI * 2, v = (90 + Math.random() * 260) * f;
      chispas.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (o.arriba ? 1 : .62) - 60 * f, g: o.papel ? 300 : 520, r: o.papel ? 1.2 : 3.2,
        w: o.papel ? 5 + Math.random() * 5 : 2 + Math.random() * 3, papel: !!o.papel, gi: Math.random() * 6, vg: (Math.random() - .5) * 12,
        t: 0, vida: (o.papel ? 1.9 : .5) + Math.random() * (o.papel ? 1.1 : .35), c: colores[i % colores.length]
      });
    }
    if (!rafCh) { tCh = performance.now(); rafCh = requestAnimationFrame(pasoCh); }
  }
  function pasoCh(ahora) {
    rafCh = 0;
    if (muerta) return;
    const dt = Math.min(.05, Math.max(0, (ahora - tCh) / 1000)); tCh = ahora;
    const g = lienzo.getContext("2d"), k = Number(lienzo.dataset.k) || 1;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, m.W, m.H);
    for (const p of chispas) {
      p.t += dt; p.vy += p.g * dt;
      const fr = Math.exp(-p.r * dt); p.vx *= fr; p.vy *= p.papel ? Math.exp(-1.6 * dt) : fr;
      p.x += p.vx * dt; p.y += p.vy * dt; p.gi += p.vg * dt;
      const q = 1 - p.t / p.vida;
      if (q <= 0) continue;
      g.globalAlpha = Math.min(1, q * 1.8);
      g.fillStyle = p.c;
      if (p.papel) { g.save(); g.translate(p.x, p.y); g.rotate(p.gi); g.scale(1, Math.cos(p.gi * 1.7)); g.fillRect(-p.w / 2, -p.w / 3, p.w, p.w * .66); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, p.w * (.4 + .6 * q), 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
    chispas = chispas.filter(p => p.t < p.vida && p.y < m.H + 40);
    if (chispas.length) rafCh = requestAnimationFrame(pasoCh);
    else g.clearRect(0, 0, m.W, m.H);
  }

  /* El golpe entero de una carta al caer. */
  function impacto(col, fuerza = 1) {
    const p = proyecta(m.sep, 0, 6), t = TONO[col || "N"];
    onda(col, fuerza);
    sacude(fuerza);
    chispea(p.x, p.y, col ? [t, "#fff", t] : [TONO.R, TONO.A, TONO.V, TONO.Z], Math.round(9 + 13 * fuerza), { fuerza: .7 + fuerza * .3 });
  }

  function destruir() {
    muerta = true;
    cancelAnimationFrame(rafCh);
    chispas = [];
  }

  return {
    mide, proyecta, deFrente, enMesa, mazo, descarte, asiento, vuela, sacude, tinta, onda, foco, latigo, rotulo, grito, chispea, impacto, destruir,
    get m() { return m; }, get vuelos() { return vuelos; }, alVaciar(f) { alVaciar = f; }
  };
}
