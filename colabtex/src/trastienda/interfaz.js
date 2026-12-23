/* Todo lo que va escrito encima: portada, pausa, notas, avisos y subtítulos. */
import { NOTAS, COMO } from "./textos.js";
export function crea(ctx) {
  const c = document.createElement("div"); c.className = "ts-ui"; ctx.caja.appendChild(c); const S = ctx.ajustes, tac = ctx.tactil;
  c.innerHTML = `
   <div class="ts-hud" aria-hidden="true"><i class="ts-punto"></i><div class="ts-usa" hidden><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><circle class="v" cx="20" cy="20" r="17" pathLength="100"/></svg><b></b><span></span></div>
     <div class="ts-aliento" hidden><i></i><span>Conteniendo la respiración</span></div><div class="ts-pila" hidden><i></i></div></div>
   <div class="ts-sub" aria-live="polite"></div><div class="ts-aviso" aria-live="polite"></div>
   <section class="ts-panel ts-portada"><div class="ts-col"><h1 translate="no">Trastienda</h1><p class="ts-lema">Para salir tienes que apagar la luz.</p>
     <div class="ts-carga"><i></i><span></span></div><div class="ts-bot" hidden><button class="ts-p" data-a="solo">Entrar</button><button data-a="juntos" class="ts-juntos">Entrar con un compañero</button><button data-a="como">Cómo se juega</button><button data-a="op">Opciones</button><button data-a="llena" class="ts-llena">Pantalla completa</button></div>
     <p class="ts-ojo">Juego de terror: oscuridad, persecuciones y luces que parpadean. En Opciones puedes suavizarlo. Se juega mejor con audífonos.</p></div></section>
   <section class="ts-panel ts-pausa" hidden><div class="ts-col"><h2>Pausa</h2><p class="ts-lema" data-pista></p><div class="ts-bot"><button class="ts-p" data-a="sigue">Seguir</button><button data-a="notas">Notas <span data-n></span></button><button data-a="como">Cómo se juega</button><button data-a="op">Opciones</button><button data-a="llena" class="ts-llena">Pantalla completa</button><button data-a="portada">Salir al inicio</button></div></div></section>
   <section class="ts-panel ts-fin" hidden><div class="ts-col"><h2></h2><p class="ts-lema"></p><dl></dl><div class="ts-bot"><button class="ts-p" data-a="juega">Entrar otra vez</button><button data-a="portada">Volver al inicio</button></div></div></section>
   <section class="ts-panel ts-hoja" hidden><article class="ts-papel"><div class="ts-txt"></div><footer><button data-a="ant" aria-label="Nota anterior">‹</button><span></span><button data-a="sig" aria-label="Nota siguiente">›</button></footer></article><button class="ts-p" data-a="cierra">Guardar la nota</button></section>
   <section class="ts-panel ts-op" hidden><div class="ts-col"><h2>Opciones</h2><div class="ts-filas"></div><div class="ts-bot"><button class="ts-p" data-a="listo">Listo</button></div></div></section>
   <section class="ts-panel ts-como" hidden><div class="ts-col"><h2>Cómo se juega</h2><p>Baja las palancas de los tres tableros y vuelve a la puerta verde. Los tubos de acero del cielo unen la puerta con cada tablero. Algo camina cuando tú caminas: detente a escuchar.</p><dl></dl><div class="ts-bot"><button class="ts-p" data-a="listo">Listo</button></div></div></section>
   <div class="ts-nombres" translate="no"></div><div class="ts-fps" translate="no" hidden></div>`;
  const $ = q => c.querySelector(q), P = { portada: $(".ts-portada"), pausa: $(".ts-pausa"), fin: $(".ts-fin"), hoja: $(".ts-hoja"), op: $(".ts-op"), como: $(".ts-como") };
  let vuelve = null, actual = "portada", hoja = 0, lista = [], subs = [];
  const ve = q => { for (const k in P) P[k].hidden = k !== q; actual = q; c.classList.toggle("abierto", !!q); const b = q && P[q].querySelector(".ts-p:not([hidden])"); if (b && !tac) setTimeout(() => b.focus({ preventScroll: true }), 30); };
  const FILAS = [["volumen", "Volumen", "vol"], ["sensibilidad", "Velocidad al mirar", "rango", 0.3, 2.2], ["calidad", "Calidad de imagen", "lista", [["auto", "Automática"], ["alta", "Alta"], ["media", "Media"], ["baja", "Baja"]]], ["tranquilo", "Modo tranquilo", "si", "Oye y ve menos, y descansa más"], ["destellos", "Luces que parpadean", "si"], ["movimiento", "Movimiento de cámara", "si"], ["sustos", "Sustos de golpe", "si", "Sin ellos, al atraparte solo se apaga todo"], ["subtitulos", "Subtítulos de sonidos", "si", "Dice qué suena y hacia dónde"], ["invertir", "Mirar con el eje invertido", "si"]];
  const filas = $(".ts-filas"); for (const [k, n, t, a, b] of FILAS) { const f = document.createElement("label"); f.className = "ts-fila"; f.innerHTML = `<span>${n}${t === "si" && a ? `<small>${a}</small>` : ""}</span>`; let e;
    if (t === "vol") { f.className += " v"; e = document.createElement("div"); e.setAttribute("data-volumen", ""); f.appendChild(e); if (window.VolumenJuego && window.VolumenJuego.control) window.VolumenJuego.control(e); }
    else if (t === "rango") { e = document.createElement("input"); e.type = "range"; e.min = a; e.max = b; e.step = 0.05; e.value = S[k]; e.oninput = () => ctx.accion("ajuste", { [k]: +e.value }); f.appendChild(e); }
    else if (t === "lista") { e = document.createElement("select"); for (const [v, w] of a) e.add(new Option(w, v)); e.value = S[k]; e.onchange = () => ctx.accion("ajuste", { [k]: e.value }); f.appendChild(e); }
    else { e = document.createElement("input"); e.type = "checkbox"; e.checked = !!S[k]; e.className = "ts-int"; e.onchange = () => ctx.accion("ajuste", { [k]: e.checked }); f.appendChild(e); } filas.appendChild(f); }
  const como = () => { const l = tac ? COMO.dedos : ctx.mando() ? COMO.mando.concat(COMO.teclado) : COMO.teclado; P.como.querySelector("dl").innerHTML = l.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(""); };
  const pinta = () => { const n = lista[hoja]; $(".ts-txt").innerHTML = n === undefined ? "<p>Todavía no encuentras ninguna nota.</p>" : NOTAS[n].map(p => `<p${p[0] === "—" ? ' class="f"' : ""}>${p}</p>`).join(""); P.hoja.querySelector("footer").hidden = lista.length < 2; P.hoja.querySelector("footer span").textContent = hoja + 1 + " de " + lista.length; };
  c.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a; ctx.toque();
    if (a === "llena") { ctx.accion("llena"); return; }
    if (a === "op" || a === "como") { vuelve = actual; if (a === "como") como(); ve(a); } else if (a === "listo") ve(vuelve); else if (a === "notas") { ui.notas(lista, null, "pausa"); } else if (a === "ant" || a === "sig") { hoja = (hoja + (a === "sig" ? 1 : lista.length - 1)) % lista.length; pinta(); }
    else if (a === "cierra") { if (vuelve === "pausa") { ve("pausa"); vuelve = null; } else ctx.accion("sigue"); } else ctx.accion(a); });
  addEventListener("keydown", e => { if (e.code === "Escape" || (actual === "hoja" && ["KeyE", "Tab", "KeyJ"].includes(e.code))) { if (actual === "hoja") { e.preventDefault(); P.hoja.querySelector("[data-a=cierra]").click(); } else if (actual === "op" || actual === "como") ve(vuelve); else if (actual === "pausa" && !e.repeat) ctx.accion("sigue"); } });
  const usa = $(".ts-usa"), arco = usa.querySelector(".v"), TXT = { nota: "Leer", pila: "Tomar la pila", tablero: "Mantén para bajar la palanca", casillero: "Esconderte", puerta: "Abrir", salida: "Mantén para abrir", sale: "Salir", rescate: "Mantén para sacar a tu compañero", toca: "Golpear la puerta" }; let ult = "", avT = 0;
  const nom = {};
  const ui = {
    raiz: c, ve, actual: () => actual,
    carga(p, t) { const b = $(".ts-carga"); b.firstElementChild.style.setProperty("--p", p); b.lastElementChild.textContent = t || ""; b.hidden = p >= 1; P.portada.querySelector(".ts-bot").hidden = p < 1; if (p >= 1 && actual === "portada") ve("portada"); },
    pausa(n, pista) { lista = n; $("[data-n]").textContent = n.length ? n.length + " de " + NOTAS.length : ""; $("[data-pista]").textContent = pista; ve("pausa"); },
    notas(n, cual, desde) { lista = n; hoja = cual === null || cual === undefined ? Math.max(0, n.length - 1) : n.indexOf(cual); vuelve = desde || null; P.hoja.querySelector(".ts-p").textContent = desde ? "Volver" : "Guardar la nota"; pinta(); ve("hoja"); },
    fin(gana, d) { P.fin.querySelector("h2").textContent = gana ? "Saliste" : "Te quedaste"; P.fin.querySelector(".ts-lema").textContent = gana ? "Detrás de la puerta verde hay una escalera que baja." : "Ya no se distingue dónde terminas tú y dónde empieza el muro."; P.fin.querySelector("dl").innerHTML = d.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(""); ve("fin"); },
    aviso(t, s = 4) { const a = $(".ts-aviso"); a.textContent = t; a.classList.add("on"); avT = s; },
    sub(t, lado) { if (!S.subtitulos) return; const k = t + lado; const h = subs.find(q => q.k === k); if (h) { h.v = 2.2; return; } const e = document.createElement("p"); e.textContent = `${lado === "izq" ? "‹ " : ""}[${t}]${lado === "der" ? " ›" : lado === "atras" ? " detrás de ti" : ""}`; $(".ts-sub").appendChild(e); subs.push({ k, e, v: 2.4 }); if (subs.length > 3) { subs[0].e.remove(); subs.shift(); } },
    grupo(g) { c.classList.toggle("linea", g === "linea"); for (const e of Object.values(nom)) e.remove(); for (const k in nom) delete nom[k]; },
    nombre(k, d) { let e = nom[k]; if (!d) { if (e) e.hidden = true; return; } if (!e) { e = nom[k] = document.createElement("span"); $(".ts-nombres").appendChild(e); } e.hidden = false; if (e.textContent !== d.t) e.textContent = d.t; e.style.left = d.x + "%"; e.style.top = d.y + "%"; e.style.opacity = d.o; },
    fps(t) { const f = $(".ts-fps"); f.hidden = false; f.textContent = t; },
    cuadro(est, j, dt, jugando) {
      if (avT > 0 && (avT -= dt) <= 0) $(".ts-aviso").classList.remove("on");
      for (let i = subs.length - 1; i >= 0; i--) if ((subs[i].v -= dt) <= 0) { subs[i].e.remove(); subs.splice(i, 1); }
      c.classList.toggle("juega", jugando); if (!jugando) return;
      let q = j.mira && !j.caido ? j.mira.q : ""; const n = est.tab[0] + est.tab[1] + est.tab[2]; let t = q ? TXT[q] : ""; if (q === "puerta") t = est.puertas[j.mira.i].ab ? "Cerrar" : "Abrir"; if (q === "salida" && n < 3) t = `Trabada: ${n === 2 ? "falta 1 tablero" : `faltan ${3 - n} tableros`}`;
      if (t !== ult) { ult = t; usa.hidden = !t; usa.querySelector("span").textContent = t; usa.querySelector("b").textContent = tac ? "" : ctx.mando() ? "A" : "E"; } arco.style.strokeDashoffset = 100 - 100 * Math.min(1, j.haz); usa.classList.toggle("haz", j.haz > 0);
      const al = $(".ts-aliento"); al.hidden = !(j.dentro >= 0 && !j.preso && (j.aguanta || j.aliento < 0.98)); al.firstElementChild.style.setProperty("--p", j.aliento); al.lastElementChild.textContent = j.aguanta ? "Conteniendo la respiración" : j.sinAire ? "Sin aire" : tac ? "Mantén el botón del viento para no respirar" : "Espacio para no respirar"; if (j.dentro >= 0 && !j.preso && !est.inq.fuera && est.inq.cerca < 9) al.hidden = false;
      const pi = $(".ts-pila"); pi.hidden = !j.linterna; pi.style.setProperty("--p", j.bateria); pi.classList.toggle("poca", j.bateria < 0.15);
    },
  };
  return ui;
}
