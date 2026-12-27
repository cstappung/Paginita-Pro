/* Teclado y ratón, mando y dedos → la entrada de la partida. */
export function crea(ctx) {
  const K = new Set(), S = ctx.ajustes, m = { giro: 0, alza: 0 }; let captura = false, pulso = {}, tac = null; const el = ctx.caja;
  const TEC = { KeyW: "ad", ArrowUp: "ad", KeyS: "at", ArrowDown: "at", KeyA: "iz", ArrowLeft: "iz", KeyD: "de", ArrowRight: "de", ShiftLeft: "corre", ShiftRight: "corre", KeyC: "agachaF", KeyE: "usa", KeyF: "linterna", KeyQ: "cinta", KeyG: "lanza", KeyT: "orden", Space: "aguanta" };
  let agachado = false;
  const mueve = (x, y, f) => { m.giro -= x * f * S.sensibilidad; m.alza = Math.max(-1.45, Math.min(1.45, m.alza - y * f * S.sensibilidad * (S.invertir ? -1 : 1))); };
  /* Mientras se juega, ninguna tecla hace lo suyo en el navegador (buscar, guardar, ir atrás, el menú de Alt), salvo recargar,
     pantalla completa y las del sistema. Agacharse NO va en Ctrl: Ctrl+W, agachado y caminando, cierra la pestaña y no se puede evitar.
     Lo que abre un panel corta el evento: si no, la misma tecla llegaba a interfaz.js, que lo cerraba al instante, y Tab terminaba en la pausa. */
  const delSistema = e => e.metaKey || /^F(5|11|12)$/.test(e.code) || e.altKey && e.code === "F4";
  addEventListener("keydown", e => {
    if (ctx.estado() !== "juega") return; const q = TEC[e.code]; if (!delSistema(e)) e.preventDefault();
    const abre = e.code === "Escape" || e.code === "KeyP" ? "pausa" : e.code === "Tab" || e.code === "KeyJ" ? "notas" : "";
    if (abre) { e.stopImmediatePropagation(); if (!e.repeat && !e.altKey) ctx.accion(abre); return; }
    if (e.code === "ControlLeft" && !e.repeat) ctx.accion("ctrl");
    if (e.code === "KeyM") { if (!e.repeat) ctx.accion("mudo"); return; }
    if (q) { if (q === "agachaF" && !e.repeat) agachado = !agachado; K.add(q); }
  });
  addEventListener("keyup", e => { if (ctx.estado() === "juega" && e.key === "Alt") e.preventDefault(); });
  // Los botones «atrás» y «adelante» del ratón y la rueda (que movía la página de la sala por detrás)
  for (const t of ["mousedown", "mouseup", "auxclick"]) addEventListener(t, e => { if (e.button > 2) e.preventDefault(); });
  addEventListener("wheel", e => { if (ctx.estado() === "juega" || e.ctrlKey) e.preventDefault(); }, { passive: false });
  // Cerrar o recargar en plena partida pregunta antes: es lo único que frena a Ctrl+W en una ventana.
  addEventListener("beforeunload", e => { if (ctx.estado() === "juega" && !ctx.prueba) { e.preventDefault(); e.returnValue = ""; } });
  addEventListener("keyup", e => { const q = TEC[e.code]; if (q) K.delete(q); });
  addEventListener("blur", () => { K.clear(); if (ctx.estado() === "juega" && !ctx.prueba) ctx.accion("pausa"); });
  let salta = 0; document.addEventListener("pointerlockchange", () => { salta = 2; }); // al capturar el ratón, Chrome manda a veces un salto enorme
  document.addEventListener("mousemove", e => { if (salta > 0) { salta--; return; } if (captura && ctx.estado() === "juega" && Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 300) mueve(e.movementX, e.movementY, 0.0021); });
  document.addEventListener("mousedown", e => { if (ctx.estado() !== "juega" || !captura) return; if (e.button === 0) K.add("usa"); if (e.button === 2) K.add("aguanta"); if (e.button === 1) { e.preventDefault(); K.add("lanza"); } });
  document.addEventListener("mouseup", e => { if (e.button === 0) K.delete("usa"); if (e.button === 2) K.delete("aguanta"); if (e.button === 1) K.delete("lanza"); });
  el.addEventListener("contextmenu", e => e.preventDefault());
  document.addEventListener("pointerlockchange", () => { const c = document.pointerLockElement === el; if (captura && !c && ctx.estado() === "juega") ctx.accion("pausa"); captura = c; if (c && ctx.estado() !== "juega") document.exitPointerLock(); });
  const pide = () => { if (!ctx.tactil && el.requestPointerLock && !document.pointerLockElement) { try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) { /* se mira arrastrando */ } } };
  // Tras Escape el navegador niega el ratón un segundo: el primer clic lo vuelve a tomar, o el puntero se saldría de la ventana.
  el.addEventListener("mousedown", e => { if (ctx.estado() === "juega" && !captura && !ctx.prueba) { e.preventDefault(); pide(); } });
  // Sin captura del ratón (a veces el navegador la niega), se mira arrastrando
  let arr = null; el.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && !captura && ctx.estado() === "juega") arr = [e.clientX, e.clientY]; });
  addEventListener("pointermove", e => { if (arr && !captura) { mueve(e.clientX - arr[0], e.clientY - arr[1], 0.004); arr = [e.clientX, e.clientY]; } }); addEventListener("pointerup", () => { arr = null; });

  /* --- dedos: izquierda camina (con fuerza, corre), derecha mira --- */
  const D = { pal: null, mira: null }, bot = {};
  if (ctx.tactil) {
    tac = document.createElement("div"); tac.className = "ts-tactil"; tac.innerHTML = `<div class="ts-palo" hidden><i></i></div>` + [["usa", "Usar", "M8 12V5a2 2 0 0 1 4 0v6m0-3a2 2 0 0 1 4 0v3m0-1a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-1c-3 0-4-1-6-4l-2-4a2 2 0 0 1 3-2l1 1"], ["linterna", "Linterna", "M6 3h12v4l-3 4v10H9V11L6 7zM6 7h12"], ["agacha", "Agacharse", "M12 4v12m-6-6 6 6 6-6M5 20h14"], ["aguanta", "Contener", "M4 9h10a3 3 0 1 0-3-3M4 13h14a3 3 0 1 1-3 3M4 17h6"], ["lanza", "Lanzar una lata", "M8 8h8v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1zM9 5h6l1 3H8zM19 4l2-2M20 8h2M4 4 2 2"], ["cinta", "Cinta", "M5 5l14 14M19 5 5 19"], ["micro", "Tu micrófono", "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3"], ["orden", "Tu compañero: espera o sígueme", "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M18 8v5M18 16v.5"]].map(([k, t, p]) => `<button type="button" data-b="${k}" aria-label="${t}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg></button>`).join("") + `<button type="button" data-b="menu" aria-label="Pausa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 5v14M16 5v14"/></svg></button><button type="button" data-b="notas" aria-label="Notas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/></svg></button>`;
    el.appendChild(tac); const palo = tac.querySelector(".ts-palo"), bola = palo.firstChild;
    tac.querySelectorAll("button").forEach(b => { bot[b.dataset.b] = b; const k = b.dataset.b;
      b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* ya soltó */ } if (k === "menu") ctx.accion("pausa"); else if (k === "notas") ctx.accion("notas"); else if (k === "micro") { ctx.accion("micro", true); return; } else if (k === "agacha") { agachado = !agachado; b.classList.toggle("on", agachado); } else K.add(k); b.classList.add("ap"); });
      const s = () => { if (k === "micro") { ctx.accion("micro", false); return; } K.delete(k); b.classList.remove("ap"); }; b.addEventListener("pointerup", s); b.addEventListener("pointercancel", s); });
    el.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" || ctx.estado() !== "juega" || e.target.closest("button,.ts-panel")) return; const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < r.width * 0.42 && !D.pal) { D.pal = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; palo.hidden = false; palo.style.left = x + "px"; palo.style.top = y + "px"; bola.style.transform = ""; } else if (!D.mira) D.mira = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    addEventListener("pointermove", e => { if (D.pal && e.pointerId === D.pal.id) { let x = (e.clientX - D.pal.x) / 52, y = (e.clientY - D.pal.y) / 52; const l = Math.hypot(x, y); D.pal.l = l; if (l > 1) { x /= l; y /= l; } D.pal.dx = x; D.pal.dy = y; bola.style.transform = `translate(${x * 40}px,${y * 40}px)`; palo.classList.toggle("corre", l > 1.45 && y < -0.5); } else if (D.mira && e.pointerId === D.mira.id) { mueve(e.clientX - D.mira.x, e.clientY - D.mira.y, 0.0062); D.mira.x = e.clientX; D.mira.y = e.clientY; } });
    const fin = e => { if (D.pal && e.pointerId === D.pal.id) { D.pal = null; palo.hidden = true; palo.classList.remove("corre"); } if (D.mira && e.pointerId === D.mira.id) D.mira = null; }; addEventListener("pointerup", fin); addEventListener("pointercancel", fin);
  }
  // El botón que se mantiene dentro del escondite cambia con el nivel: respirar, cerrar los ojos, agarrarse.
  const MANT = [null, ["Contener la respiración", "M4 9h10a3 3 0 1 0-3-3M4 13h14a3 3 0 1 1-3 3M4 17h6"], ["Cerrar los ojos", "M3 10c5 6 13 6 18 0M6 14l-2 3M12 15v3.500M18 14l2 3"], ["Agarrarte", "M7 12V7a1.500 1.500 0 0 1 3 0v4M10 10V5a1.500 1.500 0 0 1 3 0v5M13 10V6a1.500 1.500 0 0 1 3 0v6M16 10a1.500 1.500 0 0 1 3 0v4a7 7 0 0 1-7 7c-4 0-5-3-7-7a1.500 1.500 0 0 1 2-2"], ["Vigilarlo por la persiana", "M2 12c5-7 15-7 20 0-5 7-15 7-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"], ["Cerrar los ojos", "M3 10c5 6 13 6 18 0M6 14l-2 3M12 15v3.500M18 14l2 3"]], TIRA = [null, "Lanzar una lata", "Lanzar una bengala", "Lanzar una boya", "Lanzar un espejo", "Lanzar una caja de aplausos", null, null, "Tirar la carne"];
  // En el hospital, el supermercado y la cumbre no hay escondites que aguantar, y en el hospital y la cumbre nada que tirar: esos botones se van.
  ctx.nombraBotones = n => { if (!bot.aguanta) return; const m = MANT[n]; bot.aguanta.hidden = !m; if (m) { bot.aguanta.setAttribute("aria-label", m[0]); bot.aguanta.querySelector("path").setAttribute("d", m[1]); } bot.lanza.hidden = !TIRA[n]; if (TIRA[n]) bot.lanza.setAttribute("aria-label", TIRA[n]); };
  const zona = v => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84); let antes = [];
  // Al abrir un panel se suelta todo, también los dedos: si el dedo se levantaba con el panel encima, al volver seguías caminando solo.
  const suelta = () => { K.clear(); D.pal = D.mira = null; if (tac) { const p = tac.querySelector(".ts-palo"); p.hidden = true; p.classList.remove("corre"); tac.querySelectorAll(".ap").forEach(b => b.classList.remove("ap")); if (bot.agacha) bot.agacha.classList.toggle("on", agachado); } };
  return {
    mira: m, pon(g, a) { m.giro = g; m.alza = a || 0; }, bot, tac,
    toma() { suelta(); pulso = {}; pide(); },
    deja() { suelta(); if (document.pointerLockElement) document.exitPointerLock(); },
    micro(activa, abierto) { el.classList.toggle("en-voz", activa); if (bot.micro) { bot.micro.classList.toggle("on", abierto); bot.micro.setAttribute("aria-pressed", abierto); } },
    conMando: () => !!(navigator.getGamepads && [...navigator.getGamepads()].find(p => p && p.connected)),
    lee(dt) {
      const e = { ax: (K.has("de") ? 1 : 0) - (K.has("iz") ? 1 : 0), az: (K.has("at") ? 1 : 0) - (K.has("ad") ? 1 : 0), corre: K.has("corre"), agacha: agachado, usa: K.has("usa"), linterna: K.has("linterna"), cinta: K.has("cinta"), lanza: K.has("lanza"), orden: K.has("orden"), aguanta: K.has("aguanta") };
      if (D.pal) { e.ax = D.pal.dx; e.az = D.pal.dy; if (Math.hypot(e.ax, e.az) < 0.18) e.ax = e.az = 0; e.corre = D.pal.l > 1.45 && D.pal.dy < -0.5; if (e.corre) { e.az = -1; } }
      const p = navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected && q.axes.length > 3);
      if (p) {
        const b = i => p.buttons[i] && p.buttons[i].value > 0.4, x = zona(p.axes[0]), y = zona(p.axes[1]); if (x || y) { e.ax = x; e.az = y; }
        const rx = zona(p.axes[2]), ry = zona(p.axes[3]); mueve(rx * Math.abs(rx), ry * Math.abs(ry), dt * 3.1);
        e.corre = e.corre || b(10) || b(7); e.usa = e.usa || b(0); e.linterna = e.linterna || b(3); e.cinta = e.cinta || b(5); e.lanza = e.lanza || b(2); e.orden = e.orden || b(4); e.aguanta = e.aguanta || b(6); if (b(1) && !antes[1]) agachado = !agachado; if (b(12) !== !!antes[12]) ctx.accion("micro", !!b(12)); if (b(9) && !antes[9]) ctx.accion("pausa"); if (b(8) && !antes[8]) ctx.accion("notas"); antes = p.buttons.map((_, i) => b(i));
      }
      if (e.corre && agachado && e.az < -0.3) { agachado = false; if (bot.agacha) bot.agacha.classList.remove("on"); }
      e.giro = m.giro; e.alza = m.alza; return e;
    },
  };
}
