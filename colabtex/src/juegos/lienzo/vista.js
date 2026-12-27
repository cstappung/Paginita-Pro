/* La pantalla del Lienzo (`#lienzo`): el lienzo de 500×500 que pinta todo
   el salón, con zum y arrastre, la paleta, las cinco tizas y quién pintó
   cada píxel. Lo puro está en datos.js; los píxeles, en almacen.js.

   Pintar es elegir un color, tocar un píxel (queda marcado, con el color
   encima) y «Pintar»: un toque suelto no gasta una tiza, porque mover el
   lienzo con el dedo también es tocarlo. Con el teclado: flechas para
   mover la marca, Enter para pintar, + y − para el zum.

   ctx = {fb, usuario() → {uid, name}|null, esAdmin() → bool,
   nombre(uid) → texto, volver(), suena(nombre), silenciado(),
   silenciar(v)} */
import { escapeHtml } from "../../util.js";
import {
  LADO, PALETA, NOMBRES, ORDEN, clave, eligeTiza, tizas, falta, reloj, escritura,
  pixelEn, zum, encuadra, vistaEntera, VENTANA_MS
} from "./datos.js";
import { almacenLienzo, crearImagen } from "./almacen.js";
import { alternaPantalla, esTelefono } from "../celular.js";

const COLOR_GUARDADO = "jg.lienzo.color";
const enCel = () => document.documentElement.classList.contains("jg-cel-mundo");
const esPermiso = e => /permission/i.test(String(e && (e.code || e.message) || e));
const haceCuanto = ms => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 45) return "recién";
  if (s < 3600) return `hace ${Math.max(1, Math.round(s / 60))} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  return `hace ${Math.round(s / 86400)} d`;
};

export function crearLienzo(ctx) {
  const { fb } = ctx;
  const datos = almacenLienzo(fb);
  const imagen = crearImagen(PALETA);
  let raiz = null, canvas = null, g = null, offDatos = null, sigue = true;
  let vista = null, sel = null, color = (() => { try { const c = Number(localStorage.getItem(COLOR_GUARDADO)); return c >= 0 && c < PALETA.length ? c : 3; } catch (e) { return 3; } })();
  let cupo = null, cupoError = null, enviando = false, tic = 0, sucio = true, raf = 0, infoGen = 0, admin = false;
  // Un admin pinta con el límite de todos; el botón ∞ (solo admins) lo quita
  // mientras dure la visita. Nunca queda guardado: al volver, límite normal.
  let sinLimite = false;
  const punteros = new Map();
  let gesto = null;

  function montar(host) {
    raiz = document.createElement("section");
    raiz.className = "jg-lz";
    raiz.innerHTML = `
      <header class="jg-lz-cab">
        <button class="btn2 jg-lz-volver" type="button" aria-label="Volver al salón">← Salón</button>
        <div class="jg-lz-tit"><h1>🎨 Lienzo</h1><small>500 × 500 píxeles · cada uno pinta 5 por minuto</small></div>
        <div class="jg-lz-tizas" aria-live="polite"></div>
        <div class="jg-lz-acc">
          <button class="btn2 jg-lz-inf" type="button" hidden aria-pressed="false" title="Admin: pintar sin límite">∞</button>
          <button class="btn2 jg-lz-son" type="button"></button>
          <button class="btn2 jg-lz-pleno" type="button" aria-label="Pantalla completa" title="Pantalla completa">⛶</button>
        </div>
      </header>
      <div class="jg-lz-marco">
        <canvas tabindex="0" aria-label="Lienzo de 500 por 500 píxeles. Flechas para mover la marca, Enter para pintar, más y menos para acercar."></canvas>
        <div class="jg-lz-zum" role="group" aria-label="Zum">
          <button type="button" data-zum="1.6" aria-label="Acercar">+</button>
          <button type="button" data-zum="0.625" aria-label="Alejar">−</button>
          <button type="button" data-zum="0" aria-label="Ver el lienzo entero" title="Ver entero">⤢</button>
        </div>
        <p class="jg-lz-msg" hidden></p>
      </div>
      <footer class="jg-lz-pie">
        <p class="jg-lz-info" translate="no"></p>
        <div class="jg-lz-paleta" role="radiogroup" aria-label="Color">
          ${ORDEN.map(i => [PALETA[i], i]).map(([c, i]) => `<button type="button" role="radio" data-c="${i}" style="--c:${c}" aria-label="${NOMBRES[i]}" title="${NOMBRES[i]}"></button>`).join("")}
        </div>
        <button class="btn jg-lz-pintar" type="button">Pintar</button>
      </footer>`;
    host.appendChild(raiz);
    canvas = raiz.querySelector("canvas");
    g = canvas.getContext("2d");

    raiz.querySelector(".jg-lz-volver").onclick = () => { salPleno(); ctx.volver(); };
    raiz.querySelector(".jg-lz-pleno").onclick = alternaPleno;
    raiz.querySelector(".jg-lz-inf").onclick = () => { if (!admin) return; sinLimite = !sinLimite; mensaje(sinLimite ? "Modo sin límite: tus píxeles no gastan tiza." : "Vuelves a 5 píxeles por minuto.", 2500); pintaTizas(); };
    const son = raiz.querySelector(".jg-lz-son");
    const pintaSon = () => { const m = ctx.silenciado(); son.textContent = m ? "🔇" : "🔊"; son.setAttribute("aria-label", m ? "Activar el sonido" : "Silenciar"); son.title = son.getAttribute("aria-label"); };
    son.onclick = () => { ctx.silenciar(!ctx.silenciado()); pintaSon(); };
    pintaSon();
    for (const b of raiz.querySelectorAll("[data-zum]")) b.onclick = () => {
      const f = Number(b.dataset.zum), w = canvas.clientWidth, h = canvas.clientHeight;
      vista = f ? encuadra(zum(vista, f, w / 2, h / 2), w, h) : vistaEntera(w, h);
      sucio = true;
    };
    for (const b of raiz.querySelectorAll("[data-c]")) b.onclick = () => eligeColor(Number(b.dataset.c));
    raiz.querySelector(".jg-lz-pintar").onclick = pinta;
    eligeColor(color);

    canvas.addEventListener("pointerdown", abajo);
    canvas.addEventListener("pointermove", mueve);
    canvas.addEventListener("pointerup", arriba);
    canvas.addEventListener("pointercancel", ev => { punteros.delete(ev.pointerId); gesto = null; });
    canvas.addEventListener("wheel", rueda, { passive: false });
    canvas.addEventListener("keydown", tecla);
    document.addEventListener("fullscreenchange", alPleno);

    offDatos = datos.suscribe((cambios, err) => {
      imagen.actualiza(datos.colores, cambios);
      sucio = true;
      if (err) mensaje(esPermiso(err) ? "El lienzo espera que se publiquen las reglas de Firebase." : "No se pudo leer el lienzo. Revisa tu conexión.");
      else if (!datos.listo()) mensaje("Cargando el lienzo…");
      else mensaje("");
    });
    leeTizas();
    Promise.resolve(ctx.esAdmin ? ctx.esAdmin() : false).then(a => { admin = !!a; raiz && (raiz.querySelector(".jg-lz-inf").hidden = !admin); pintaTizas(); }, () => {});
    tic = setInterval(pintaTizas, 1000);
    const bucle = () => { if (!sigue) return; raf = requestAnimationFrame(bucle); if (sucio) dibuja(); };
    raf = requestAnimationFrame(bucle);
    pintaInfo();
  }

  /* ---------- tizas ---------- */
  async function leeTizas() {
    const u = ctx.usuario();
    if (!u) { cupo = {}; pintaTizas(); return; }
    try { cupo = await fb.leerTizasLienzo(u.uid); cupoError = null; }
    catch (e) { cupo = {}; cupoError = e; }
    pintaTizas();
  }
  function pintaTizas() {
    if (!raiz) return;
    const caja = raiz.querySelector(".jg-lz-tizas"), btn = raiz.querySelector(".jg-lz-pintar");
    const u = ctx.usuario();
    if (!u) {
      caja.innerHTML = "";
      btn.textContent = "Inicia sesión para pintar";
      btn.disabled = false;
      btn.dataset.login = "";
      return;
    }
    delete btn.dataset.login;
    const inf = raiz.querySelector(".jg-lz-inf");
    inf.setAttribute("aria-pressed", String(admin && sinLimite));
    inf.classList.toggle("activo", admin && sinLimite);
    inf.setAttribute("aria-label", admin && sinLimite ? "Pintando sin límite. Pulsa para volver a 5 por minuto" : "Pintar sin límite (solo administradores)");
    if (admin && sinLimite) {
      caja.innerHTML = `<span class="jg-lz-tiza lista"></span><b>Sin límite</b>`;
      btn.disabled = enviando || !sel;
      btn.textContent = sel ? "Pintar" : "Elige un píxel";
      return;
    }
    if (!cupo) { caja.textContent = "…"; btn.disabled = true; return; }
    const ahora = fb.ahora(), ts = tizas(cupo, ahora), n = ts.filter(t => t.libre).length;
    const espera = falta(cupo, ahora);
    caja.innerHTML = ts.slice().sort((a, b) => a.lista - b.lista).map(t => {
      const p = t.libre ? 1 : 1 - Math.min(1, (t.lista - ahora) / VENTANA_MS);
      return `<span class="jg-lz-tiza${t.libre ? " lista" : ""}" style="--p:${p.toFixed(3)}" aria-hidden="true"></span>`;
    }).join("") + `<b>${n ? `${n} de 5 listos` : `Próximo en ${reloj(espera)}`}</b>`;
    caja.setAttribute("aria-label", n ? `Te quedan ${n} píxeles` : `El próximo píxel en ${reloj(espera)}`);
    btn.disabled = enviando || !sel || !n;
    btn.textContent = !n ? `Espera ${reloj(espera)}` : sel ? "Pintar" : "Elige un píxel";
  }

  /* ---------- pintar ---------- */
  function eligeColor(c) {
    color = c;
    try { localStorage.setItem(COLOR_GUARDADO, String(c)); } catch (e) { /* opcional */ }
    for (const b of raiz.querySelectorAll("[data-c]")) b.setAttribute("aria-checked", String(Number(b.dataset.c) === c));
    sucio = true;
  }

  async function pinta() {
    const btn = raiz.querySelector(".jg-lz-pintar");
    if ("login" in btn.dataset) return;   // el botón de iniciar sesión (data-login) lo atiende la página
    const u = ctx.usuario();
    if (!u || !sel || enviando || !cupo) return;
    const libre = admin && sinLimite;
    const s = libre ? null : eligeTiza(cupo, fb.ahora());
    if (!libre && s < 0) { pintaTizas(); return; }
    const { x, y } = sel, i = y * LADO + x, c = color;
    enviando = true;
    pintaTizas();
    const antes = datos.pinta(i, c);
    const tizaAntes = s === null ? null : cupo[s];
    if (s !== null) cupo[s] = { k: clave(x, y), t: fb.ahora() };
    pintaTizas();
    try {
      await fb.pintaLienzo(escritura(u.uid, x, y, c, s, fb.marcaServidor(), fb.claveHistoriaLienzo()));
      ctx.suena("pone");
      pintaInfo(true);
    } catch (e) {
      datos.deshace(i, antes);
      if (s !== null) { if (tizaAntes) cupo[s] = tizaAntes; else delete cupo[s]; }
      mensaje(esPermiso(e) ? "No se pudo pintar: o te quedaste sin píxeles, o el lienzo espera que se publiquen las reglas de Firebase." : "No se pudo pintar. Revisa tu conexión.", 5000);
      leeTizas();
    } finally {
      enviando = false;
      pintaTizas();
    }
  }

  /* ---------- quién lo pintó ---------- */
  function pintaInfo(recien) {
    const p = raiz && raiz.querySelector(".jg-lz-info");
    if (!p) return;
    if (!sel) { p.innerHTML = esTelefono() ? `<span class="jg-lz-ayuda">Toca para acercarte y elegir un píxel.</span>` : `<span class="jg-lz-ayuda">Toca un píxel para elegirlo. Arrastra para moverte y usa la rueda o dos dedos para acercar.</span>`; return; }
    const { x, y } = sel, gen = ++infoGen;
    const coord = `<b>(${x}, ${y})</b>`;
    p.innerHTML = `${coord} <span class="jg-lz-quien">…</span>`;
    clearTimeout(pintaInfo.t);
    pintaInfo.t = setTimeout(async () => {
      if (!ctx.usuario()) { if (gen === infoGen) p.innerHTML = coord; return; }
      let r = null;
      try { r = await fb.leerPixelLienzo(clave(x, y)); } catch (e) { r = null; }
      if (gen !== infoGen) return;
      const pon = () => {
        if (gen !== infoGen) return;
        const q = p.querySelector(".jg-lz-quien");
        if (!q) return;
        if (!r || !r.pixel) { q.textContent = "· nadie lo ha pintado"; return; }
        const quien = r.uid ? ctx.nombre(r.uid) : "alguien";
        q.innerHTML = `· ${escapeHtml(NOMBRES[r.pixel.c] || "")} de <b>${escapeHtml(quien)}</b>, ${escapeHtml(haceCuanto(fb.ahora() - r.pixel.t))}`;
      };
      pon();
      setTimeout(pon, 900);   // el perfil llega después de la primera lectura
    }, recien ? 400 : 180);
  }

  /* ---------- dibujo ---------- */
  function dibuja() {
    sucio = false;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) { sucio = true; return; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    if (!vista) vista = vistaEntera(w, h);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const { x, y, z } = vista;
    g.imageSmoothingEnabled = false;
    g.save();
    g.translate(-x * z, -y * z);
    g.scale(z, z);
    g.fillStyle = "rgba(0,0,0,.25)";
    g.fillRect(-0.6 / z * 6, -0.6 / z * 6, LADO + 7.2 / z, LADO + 7.2 / z);
    g.drawImage(imagen.lienzo, 0, 0);
    g.restore();
    /* La cuadrícula, solo de cerca. */
    if (z >= 10) {
      g.strokeStyle = "rgba(0,0,0,.08)";
      g.lineWidth = 1;
      g.beginPath();
      const x0 = Math.max(0, Math.floor(x)), x1 = Math.min(LADO, Math.ceil(x + w / z));
      const y0 = Math.max(0, Math.floor(y)), y1 = Math.min(LADO, Math.ceil(y + h / z));
      for (let i = x0; i <= x1; i++) { const sx = Math.round((i - x) * z) + 0.5; g.moveTo(sx, (y0 - y) * z); g.lineTo(sx, (y1 - y) * z); }
      for (let j = y0; j <= y1; j++) { const sy = Math.round((j - y) * z) + 0.5; g.moveTo((x0 - x) * z, sy); g.lineTo((x1 - x) * z, sy); }
      g.stroke();
    }
    if (sel) {
      const sx = (sel.x - x) * z, sy = (sel.y - y) * z, t = Math.max(z, 6);
      const cx = sx + z / 2 - t / 2, cy = sy + z / 2 - t / 2;
      g.fillStyle = PALETA[color];
      g.fillRect(cx, cy, t, t);
      g.lineWidth = 2;
      g.strokeStyle = "#000";
      g.strokeRect(cx - 2, cy - 2, t + 4, t + 4);
      g.strokeStyle = "#fff";
      g.strokeRect(cx - 4, cy - 4, t + 8, t + 8);
    }
  }

  /* ---------- gestos ---------- */
  const punto = ev => { const r = canvas.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  function abajo(ev) {
    canvas.setPointerCapture(ev.pointerId);
    punteros.set(ev.pointerId, punto(ev));
    if (punteros.size === 1) gesto = { tipo: "toque", desde: punto(ev), vista: { ...vista }, movido: false };
    else if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      gesto = { tipo: "pinza", d: Math.hypot(a.x - b.x, a.y - b.y) || 1, m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, vista: { ...vista } };
    }
  }
  function mueve(ev) {
    if (!punteros.has(ev.pointerId) || !gesto) return;
    punteros.set(ev.pointerId, punto(ev));
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (gesto.tipo === "toque") {
      const p = punto(ev), dx = p.x - gesto.desde.x, dy = p.y - gesto.desde.y;
      if (!gesto.movido && Math.hypot(dx, dy) < 6) return;
      gesto.movido = true;
      vista = encuadra({ z: gesto.vista.z, x: gesto.vista.x - dx / gesto.vista.z, y: gesto.vista.y - dy / gesto.vista.z }, w, h);
      sucio = true;
    } else if (gesto.tipo === "pinza" && punteros.size >= 2) {
      const [a, b] = [...punteros.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      let v = zum(gesto.vista, d / gesto.d, gesto.m.x, gesto.m.y);
      v = { z: v.z, x: v.x - (m.x - gesto.m.x) / v.z, y: v.y - (m.y - gesto.m.y) / v.z };
      vista = encuadra(v, w, h);
      sucio = true;
    }
  }
  function arriba(ev) {
    const era = gesto;
    punteros.delete(ev.pointerId);
    if (era && era.tipo === "toque" && !era.movido) {
      const p = pixelEn(vista, ...Object.values(punto(ev)));
      if (p) {
        sel = p;
        /* Con el dedo y de lejos no se le acierta a un píxel: el primer toque
           acerca ahí mismo, y el siguiente ya elige la casilla exacta. */
        if (ev.pointerType === "touch" && vista.z < 12) acerca(p, 20);
        sucio = true; pintaInfo(); pintaTizas();
      }
    }
    if (!punteros.size) gesto = null;
    else if (era && era.tipo === "pinza") gesto = { tipo: "toque", desde: [...punteros.values()][0], vista: { ...vista }, movido: true };
  }
  /* Acerca en unos cuadros, con ese píxel al centro. */
  function acerca(p, z) {
    const w = canvas.clientWidth, h = canvas.clientHeight, v0 = { ...vista }, t0 = performance.now(), c0 = { x: v0.x + w / 2 / v0.z, y: v0.y + h / 2 / v0.z };
    const paso = t => {
      if (!sigue || punteros.size) return;
      const k = Math.min(1, Math.max(0, (t - t0) / 260)), s = 1 - (1 - k) ** 3, zz = v0.z * (z / v0.z) ** s;
      vista = encuadra({ z: zz, x: c0.x + (p.x + 0.5 - c0.x) * s - w / 2 / zz, y: c0.y + (p.y + 0.5 - c0.y) * s - h / 2 / zz }, w, h);
      sucio = true;
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  function rueda(ev) {
    ev.preventDefault();
    const p = punto(ev);
    vista = encuadra(zum(vista, Math.exp(-ev.deltaY * 0.0018), p.x, p.y), canvas.clientWidth, canvas.clientHeight);
    sucio = true;
  }
  function tecla(ev) {
    const mov = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (mov) {
      ev.preventDefault();
      if (!sel) sel = pixelEn(vista, w / 2, h / 2) || { x: 250, y: 250 };
      sel = { x: Math.max(0, Math.min(LADO - 1, sel.x + mov[0])), y: Math.max(0, Math.min(LADO - 1, sel.y + mov[1])) };
      /* Que la marca no se salga de la pantalla. */
      const sx = (sel.x - vista.x) * vista.z, sy = (sel.y - vista.y) * vista.z;
      if (sx < 20 || sy < 20 || sx > w - 20 || sy > h - 20) vista = encuadra({ z: vista.z, x: sel.x - w / 2 / vista.z, y: sel.y - h / 2 / vista.z }, w, h);
      sucio = true; pintaInfo(); pintaTizas();
    } else if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pinta(); }
    else if (ev.key === "+" || ev.key === "=") { vista = encuadra(zum(vista, 1.6, w / 2, h / 2), w, h); sucio = true; }
    else if (ev.key === "-") { vista = encuadra(zum(vista, 0.625, w / 2, h / 2), w, h); sucio = true; }
  }

  /* ---------- pantalla completa ----------
     La de verdad si el navegador la da (no en el iPhone); si no, la clase
     `pleno` lo extiende sobre la ventana igual. */
  function alternaPleno() {
    // en el celular ya ocupa todo: ⛶ solo esconde la barra del navegador
    if (enCel()) return alternaPantalla();
    if (raiz.classList.contains("pleno")) return salPleno();
    raiz.classList.add("pleno");
    document.documentElement.classList.add("jg-lz-pleno");
    if (raiz.requestFullscreen) raiz.requestFullscreen().catch(() => {});
    vista = null; sucio = true;
  }
  function salPleno() {
    if (!raiz || !raiz.classList.contains("pleno")) return;
    raiz.classList.remove("pleno");
    document.documentElement.classList.remove("jg-lz-pleno");
    if (document.fullscreenElement === raiz && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    vista = null; sucio = true;
  }
  function alPleno() { if (!document.fullscreenElement && raiz && raiz.classList.contains("pleno")) salPleno(); }

  let msgT = 0;
  function mensaje(t, ms) {
    const p = raiz && raiz.querySelector(".jg-lz-msg");
    if (!p) return;
    clearTimeout(msgT);
    p.textContent = t || "";
    p.hidden = !t;
    if (t && ms) msgT = setTimeout(() => { p.hidden = true; }, ms);
  }

  return {
    montar,
    /* La sesión cambió (entró o salió). */
    refresca() { leeTizas(); },
    destruir() {
      sigue = false;
      salPleno();
      cancelAnimationFrame(raf);
      clearInterval(tic);
      clearTimeout(msgT);
      if (offDatos) offDatos();
      document.removeEventListener("fullscreenchange", alPleno);
      if (raiz) raiz.remove();
      raiz = null;
    }
  };
}
