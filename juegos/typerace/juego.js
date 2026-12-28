/* Type Race — un jugador (Solo Club, juegos/club/typerace/). Tres modos:

   - **Viaje**: quince paradas de Arica al estrecho de Magallanes, cada una
     con su postal y tres rivales. El puesto da las estrellas (1.º tres, 2.º
     dos, 3.º una) y con una se abre la parada siguiente.
   - **Carrera libre**: los ajustes que uno quiera, con rivales a la medida
     del promedio reciente y el fantasma de la mejor carrera.
   - **Clasificatoria**: palabras en inglés, sin turbos ni rivales. Es lo único
     que va a las tablas; la carrera viaja con su registro y el verificador
     (colabtex/src/juegos/solo/verifica/typerace.js) la rehace.

   La escena, los puestos y la caja de escribir son las mismas piezas de la
   sala (tablero.js, pista.js, vista.js). El avance del Viaje vive en este
   navegador y en la cuenta (`Club.guardarPartida`); lo demás, solo aquí.
   @controles: tactil teclado */
(function () {
  "use strict";
  const M = window.TypeRaceMotor, V = window.TypeRaceVista, T = window.TypeRaceTablero, P = window.TypeRacePista;
  const { esc, estiloDe, mmss, segs } = T;
  const $ = id => document.getElementById(id), raiz = document.documentElement;
  const Club = window.Club || null;
  const CUENTA = Club ? Club.storageKey("").replace(/^\.cuenta\./, "") : "local";
  const invitado = /[?&]invitado=1/.test(location.search);
  const lee = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  /* El avance es de la cuenta: en un computador compartido no se mezcla. */
  const K = k => Club ? Club.storageKey(k) : k;
  const entero = () => Math.round(performance.now());   // enteros: el verificador rehace la carrera con los mismos ms
  const tactil = matchMedia("(pointer:coarse)").matches;

  const POST = M.CAMINO.POSTALES, ZONA = Object.fromEntries(M.CAMINO.ZONAS.map(z => [z.id, z.n]));
  const COLORES = ["#ffc443", "#ff8a4c", "#ff7a9c", "#c59bff", "#7fb4ff", "#5fdccb", "#8fdc6e", "#f1ece2"];

  /* ---------- lo guardado ---------- */
  const pref = Object.assign({ modo: "viaje", nivel: "ruta", parada: -1, tecla: 0, color: 0, rivales: 1, clasif: 25 }, lee("tr.pref", {}));
  if (!M.NIVELES[pref.nivel]) pref.nivel = "ruta";
  if (!M.CLASIF_LARGOS.includes(pref.clasif)) pref.clasif = 25;
  let aj = M.ajustes(Object.assign({ largo: 25 }, lee("tr.ajustes", {}), { etapas: 1 }));
  const guardaPref = () => guarda("tr.pref", pref);
  let viaje = M.leeViaje(lee(K("tr.viaje"), null)), nubeLeida = false;
  const conCuenta = !!(Club && Club.guardarPartida && !invitado && CUENTA !== "local");
  function guardaViaje() {
    viaje = M.mezclaViaje(viaje, lee(K("tr.viaje"), null));   // otra pestaña pudo avanzar
    guarda(K("tr.viaje"), viaje);
    if (conCuenta && nubeLeida) Club.guardarPartida(JSON.stringify(viaje));
  }
  /* Sin haber leído la cuenta no se escribe en ella: se pisaría lo de otro
     dispositivo. */
  if (conCuenta) Club.pedirPartida((dato, error) => {
    if (error) return;
    nubeLeida = true;
    let nube = null; try { nube = dato && typeof dato.d === "string" ? JSON.parse(dato.d) : null; } catch (e) {}
    const junto = M.mezclaViaje(viaje, nube), falta = JSON.stringify(junto) !== JSON.stringify(M.leeViaje(nube));
    viaje = junto; guarda(K("tr.viaje"), viaje);
    if (falta) Club.guardarPartida(JSON.stringify(viaje));
    if (!run) pintaInicio();
  });
  const media = () => { const h = lee("tr.medias", []); return h.length ? Math.round(h.reduce((a, b) => a + b, 0) / h.length) : 0; };
  const claveDe = c => c.modo === "clasif" ? "clasif." + c.largo : [c.aj.idioma, c.aj.acentos ? 1 : 0, c.aj.texto, c.aj.largo || "t" + c.aj.tiempo].join(".");
  const recordDe = c => lee(c.modo === "clasif" ? K("tr.record." + claveDe(c)) : "tr.record." + claveDe(c), 0);

  /* ---------- sonido ---------- */
  let son = null;
  const sonar = (k, a, b) => {
    try {
      if (!son) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ac = new AC(); son = V.crearSonido(ac, ac.destination); }
      son[k](a, b);
    } catch (e) {}
  };

  /* ---------- las pantallas de elegir ---------- */
  const yo = () => ({ id: "yo", nombre: "Tú", color: COLORES[pref.color] || COLORES[0], tipo: pref.tecla || 0 });
  let escena = null;
  const estrellasHtml = n => "<b>" + "★".repeat(n) + "</b>" + "★".repeat(3 - n);

  function pintaInicio() {
    for (const b of document.querySelectorAll(".tr-modos button")) b.setAttribute("aria-selected", String(b.dataset.modo === pref.modo));
    for (const s of document.querySelectorAll(".tr-vista")) s.hidden = s.dataset.vista !== pref.modo;
    raiz.classList.toggle("tr-con-tabla", pref.modo === "clasif");
    if (pref.modo === "viaje") pintaViaje(); else if (escena) escena.para();
    if (pref.modo === "libre") pintaLibre();
    if (pref.modo === "clasif") pintaClasif();
    pintaGaraje();
  }
  /* La próxima parada: la primera abierta sin estrellas en este nivel. */
  function siguiente() { for (let i = 0; i < M.PARADAS; i++) if (M.abierta(viaje, i) && viaje.e[pref.nivel][i] === "0") return i; return M.PARADAS - 1; }
  const parada = () => pref.parada >= 0 && pref.parada < M.PARADAS && M.abierta(viaje, pref.parada) ? pref.parada : siguiente();

  function pintaViaje() {
    const i = parada(), p = POST[i], R = M.rivalesViaje(i, pref.nivel), nota = +viaje.e[pref.nivel][i];
    $("pZona").textContent = `Parada ${i + 1} de ${M.PARADAS}, ${ZONA[p.zona]}`;
    $("pNombre").textContent = p.n;
    $("niveles").innerHTML = Object.keys(M.NIVELES).map(n => `<button type="button" data-nivel="${n}" aria-pressed="${n === pref.nivel}">${M.NIVELES[n].n}<small>${M.sumaViaje(viaje, n)} de ${M.PARADAS * 3} ★</small></button>`).join("");
    $("rivales").innerHTML = R.map((r, k) => `<li><canvas width="240" height="138" data-r="${k}" aria-hidden="true"></canvas><span>${esc(r.n)}</span><em>${r.ppm} ppm</em></li>`).join("");
    for (const c of $("rivales").querySelectorAll("canvas")) P.retrato(c, R[c.dataset.r]);
    $("correViaje").textContent = "Correr";
    $("pNota").innerHTML = nota ? `Tu mejor resultado aquí: ${4 - nota}.º lugar.` : "Llega entre los tres primeros para seguir viaje.";
    if (!escena) escena = P.crear($("escena"), { tu: "Tú", paisaje: true });
    escena.pon([yo(), ...R.map(r => ({ id: r.id, nombre: r.n, color: r.color, tipo: r.tipo, cara: r.cara }))], { yo: "yo", zonas: [p.zona], total: 400 });
    escena.parte(); escena.corre();
    const cam = $("camino");
    if (!cam.children.length) {
      cam.innerHTML = M.CAMINO.ZONAS.map(z => `<div class="tr-zona"><canvas data-z="${z.id}" aria-hidden="true"></canvas><h3>${z.n}</h3><ol></ol></div>`).join("");
      requestAnimationFrame(paisajes);
    }
    [...cam.children].forEach((caja, z) => {
      caja.querySelector("ol").innerHTML = POST.map((q, k) => {
        if (q.zona !== M.CAMINO.ZONAS[z].id) return "";
        const n = +viaje.e[pref.nivel][k], ab = M.abierta(viaje, k);
        return `<li><button type="button" data-p="${k}" class="${n ? "hecha" : ab ? "toca" : ""}" ${ab ? "" : "disabled"} ${k === i ? 'aria-current="true"' : ""}><i>${k + 1}</i><span>${esc(q.n)}</span><em aria-label="${ab ? n + " de 3 estrellas" : "cerrada"}">${ab ? estrellasHtml(n) : "Aún cerrada"}</em></button></li>`;
      }).join("");
    });
  }
  const paisajes = () => { for (const c of document.querySelectorAll(".tr-zona canvas")) P.paisaje(c, c.dataset.z); };

  const GRUPOS = [
    ["idioma", "Idioma", [["es", "Español"], ["en", "Inglés"]]],
    ["acentos", "Tildes", [["1", "Con tildes"], ["0", "Sin tildes"]]],
    ["texto", "Texto", [["palabras", "Palabras sueltas"], ["postales", "Postales de Chile"], ["frases", "Refranes"], ["cuentos", "Cuentos"]]],
    ["largo", "Distancia", [["10", "10 palabras"], ["25", "25"], ["50", "50"], ["100", "100"], ["200", "200"], ["0", "Contrarreloj"]]],
    ["tiempo", "Tiempo", [["15", "15 s"], ["30", "30 s"], ["60", "1 min"], ["120", "2 min"], ["180", "3 min"]]],
    ["turbos", "Turbos", [["1", "Con turbos"], ["0", "Sin turbos"]]],
    ["rivales", "Rivales", [["1", "Tres rivales a tu medida"], ["0", "Solo tu fantasma"]]]
  ];
  const valor = k => k === "rivales" ? String(pref.rivales) : typeof aj[k] === "boolean" ? (aj[k] ? "1" : "0") : String(aj[k]);
  function pintaLibre() {
    $("ajustes").innerHTML = GRUPOS.filter(g => !(g[0] === "acentos" && aj.idioma !== "es") && !(g[0] === "tiempo" && aj.largo !== 0))
      .map(([k, t, op]) => `<div class="tr-grupo" data-k="${k}"><b>${t}</b><div>${op.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${valor(k) === v}">${n}</button>`).join("")}</div></div>`).join("");
    const m = media(), r = recordDe({ modo: "libre", aj });
    $("lMedia").textContent = m ? m + " ppm" : "Aún no corres";
    $("lRec").textContent = r ? r + " ppm" : "Sin récord";
    $("lNota").textContent = !pref.rivales ? "Corres contra tu fantasma, que repite tu mejor carrera con estos ajustes." : m ? `Tus rivales correrán cerca de ${rivalesLibre().join(", ")} ppm.` : "La primera vez los rivales van a paso tranquilo. Después se ajustan a ti.";
  }
  const rivalesLibre = () => { const m = media() || 35; return [m * 1.18, m, m * 0.85].map(Math.round); };

  function pintaClasif() {
    $("largos").innerHTML = M.CLASIF_LARGOS.map(n => `<button type="button" data-n="${n}" aria-pressed="${n === pref.clasif}">${n}<small>palabras</small></button>`).join("");
    const r = recordDe({ modo: "clasif", largo: pref.clasif });
    $("cRec").textContent = r ? r + " ppm" : "Sin récord";
    if (Club) Club.category("club-typerace-en-" + pref.clasif);
  }

  function pintaGaraje() {
    const c = yo().color;
    $("teclas").innerHTML = P.TECLAS.map((t, k) => `<button type="button" data-t="${k}" aria-pressed="${k === (pref.tecla || 0)}" aria-label="${t.t}"><canvas width="288" height="174"></canvas></button>`).join("");
    [...$("teclas").querySelectorAll("canvas")].forEach((l, k) => P.retrato(l, { nombre: "Tú", color: c, tipo: k }));
    $("colores").innerHTML = COLORES.map((x, k) => `<button type="button" data-c="${k}" style="--c:${x}" aria-pressed="${k === pref.color}" aria-label="Color ${k + 1}"></button>`).join("");
  }

  document.querySelector(".tr-modos").addEventListener("click", e => {
    const b = e.target.closest("[data-modo]"); if (!b) return;
    pref.modo = b.dataset.modo; guardaPref();
    if (run) sale(); else pintaInicio();
  });
  $("niveles").addEventListener("click", e => { const b = e.target.closest("[data-nivel]"); if (b) { pref.nivel = b.dataset.nivel; guardaPref(); pintaViaje(); } });
  $("camino").addEventListener("click", e => {
    const b = e.target.closest("[data-p]"); if (!b || b.disabled) return;
    pref.parada = +b.dataset.p; guardaPref(); pintaViaje();
    if (document.querySelector(".tr-parada").getBoundingClientRect().top < 0 || innerWidth < 900) document.querySelector(".tr-barra").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("ajustes").addEventListener("click", e => {
    const b = e.target.closest("button[data-v]"); if (!b) return;
    const k = b.closest("[data-k]").dataset.k;
    if (k === "rivales") { pref.rivales = +b.dataset.v; guardaPref(); }
    else {
      aj = M.ajustes(Object.assign({}, aj, { acentos: aj.acentos ? 1 : 0, turbos: aj.turbos ? 1 : 0, etapas: 1 }, { [k]: b.dataset.v }));
      guarda("tr.ajustes", { idioma: aj.idioma, acentos: aj.acentos ? 1 : 0, texto: aj.texto, largo: aj.largo, tiempo: aj.tiempo, turbos: aj.turbos ? 1 : 0 });
    }
    pintaLibre();
  });
  $("largos").addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b) { pref.clasif = +b.dataset.n; guardaPref(); pintaClasif(); } });
  $("teclas").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) { pref.tecla = +b.dataset.t; guardaPref(); pintaInicio(); } });
  $("colores").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (b) { pref.color = +b.dataset.c; guardaPref(); pintaInicio(); } });
  $("correViaje").addEventListener("click", () => corre({ modo: "viaje", parada: parada(), nivel: pref.nivel }));
  $("correLibre").addEventListener("click", () => corre({ modo: "libre", aj }));
  $("correClasif").addEventListener("click", () => corre({ modo: "clasif", largo: pref.clasif }));
  let anchoVisto = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== anchoVisto) { anchoVisto = innerWidth; paisajes(); } });

  /* ---------- la carrera ---------- */
  let run = null;            // {cfg, s, tab, vista, tick, salida, rivales, fantasma, …}
  let tabPulsado = -1e9;

  function corre(cfg, semilla) {
    limpia();
    cfg.semilla = semilla == null ? (Math.random() * 4294967296) >>> 0 : semilla;
    const viajeM = cfg.modo === "viaje", rank = cfg.modo === "clasif" ? "club-typerace-en-" + cfg.largo : null;
    const p = viajeM ? POST[cfg.parada] : null;
    const idioma = viajeM && aj.idioma === "en" ? "en" : "es";
    let pal;
    if (viajeM) { pal = p[idioma].split(/\s+/); if (idioma === "es" && !aj.acentos) pal = pal.map(M.sinAcentos); }
    else pal = rank ? M.textoClasif(cfg.semilla, CUENTA, cfg.largo) : M.textoCarrera(cfg.aj, cfg.semilla, 0);
    const libre = !viajeM && !rank && cfg.aj.largo === 0;
    const s = M.crear(pal, libre, { estricto: true, turbos: viajeM || (!rank && cfg.aj.turbos), semilla: cfg.semilla });
    const total = M.cuentas(s, 0).total;
    const R = viajeM ? M.rivalesViaje(cfg.parada, cfg.nivel) : !rank && pref.rivales ? M.rivales(rivalesLibre(), cfg.semilla) : [];
    const F = viajeM ? null : lee(rank ? K("tr.fantasma." + claveDe(cfg)) : "tr.fantasma." + claveDe(cfg), null);
    run = { cfg, s, rank, libre, total, rivales: R, fantasma: Array.isArray(F) && F.length > 2 ? F : null, tiempo: libre ? cfg.aj.tiempo * 1000 : 0,
      salida: rank ? 0 : entero() + 3300, orden: [], lugar: 0, llegaron: {}, traza: [], muestras: [], errAntes: 0, cambio: 0, luz: null, reg: [], ult: 0, t1: 0, w1: 0, avisoHasta: 0, fin: false };
    for (const r of R) r.ms = libre ? 0 : M.llegaRival(r, total);

    $("inicio").hidden = true; $("carrera").hidden = false;
    if (escena) escena.para();
    raiz.classList.add("tr-corriendo"); raiz.classList.toggle("tr-con-tabla", !!rank);
    if (Club) { if (rank) Club.category(rank); if (Club.inmersivo) Club.inmersivo(true, { apaisado: true }); }
    const tab = run.tab = T.crear($("carrera"), { tu: "Tú", alSalir: sale, salir: viajeM ? "‹ Mapa" : "‹ Volver" });
    const mudo = document.createElement("button"); mudo.type = "button"; mudo.className = "trc-salir tr-mudo";
    const pintaMudo = () => { const m = window.VolumenJuego && VolumenJuego.silenciado(); mudo.textContent = m ? "🔇" : "🔊"; mudo.setAttribute("aria-label", m ? "Activar el sonido" : "Silenciar"); };
    mudo.addEventListener("click", () => { if (window.VolumenJuego) VolumenJuego.silenciar(!VolumenJuego.silenciado()); pintaMudo(); }); pintaMudo();
    tab.el.querySelector(".trc-reloj").before(mudo);
    const pie = document.createElement("p"); pie.className = "tr-atajo"; pie.hidden = tactil; pie.innerHTML = "<kbd>Tab</kbd> y luego <kbd>Intro</kbd> para empezar de nuevo";
    $("carrera").appendChild(pie);
    /* Que la carrera entre entera en la ventana antes de partir (dentro de
       Juegos hay cabecera encima); espera a que el marco tome su alto. */
    if (!tactil) setTimeout(() => { if (run && run.tab === tab) tab.el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 350);
    tab.cabecera(1, 0, viajeM ? p.n : rank ? "Clasificatoria" : libre ? "Contrarreloj" : "Carrera libre",
      viajeM ? `${ZONA[p.zona]}, nivel ${M.NIVELES[cfg.nivel].n.toLowerCase()}` : rank ? `${cfg.largo} palabras en inglés` : `${M.TEXTOS[cfg.aj.texto].toLowerCase()}, ${cfg.aj.idioma === "en" ? "inglés" : "español"}`);
    const zonas = viajeM ? [p.zona] : M.rutaDe(rank ? { largo: cfg.largo } : cfg.aj, cfg.semilla, 0);
    tab.pista.pon([yo(), ...R.map(r => ({ id: r.id, nombre: r.n, color: r.color, tipo: r.tipo, cara: r.cara })), ...(run.fantasma ? [{ id: "fantasma", nombre: "Tu récord", color: "#cfd6e6", tipo: pref.tecla || 0, cara: "👻", fantasma: true }] : [])],
      { yo: "yo", zonas, total, libre });
    tab.pista.parte(); tab.pista.corre();
    run.vista = V.crear(tab.caja, {
      M, ahora: entero, puede: () => !!run && !run.fin && (rank || entero() >= run.salida),
      aviso: tactil ? "Toca aquí para abrir el teclado" : "Haz clic aquí o pulsa una tecla para escribir",
      alarga: st => { if (st.pal.length - st.i < 60) M.alarga(st, M.textoCarrera(cfg.aj, cfg.semilla, 0, st.pal.length + 100)); },
      fuerza: () => M.fuerzaTurbo(run.lugar || 1, R.length + 1),
      alTurbo: n => { sonar("turbo"); tab.pista.efecto("yo", "turbo"); tab.aviso(libre || !n ? "⚡ ¡Turbo!" : n === 1 ? "⚡ ¡Turbo! 1 palabra menos" : `⚡ ¡Turbo! ${n} palabras menos`, "turbo"); },
      registra: (tipo, valor, t, confiable) => {
        if (!rank) return;
        if (!run.reg.length) { run.t1 = performance.now(); run.w1 = Date.now(); }
        const e = [tipo, valor, run.reg.length ? Math.max(0, t - run.ult) : 0];
        if (!confiable) e.push("x");
        run.reg.push(e); run.ult = t;
      },
      alTecla: ev => {
        sonar("tecla", ev, s.racha);
        if (rank && !run.salida && s.t0) run.salida = s.t0;
        if (ev === "mal" || ev === "repite") tab.pista.efecto("yo", "mal");
        if (ev === "repite") run.avisoHasta = Date.now() + 1800;
        if (ev === "fin") acaba(); else { puestos(); datos(); }
      },
      alTab: () => { tabPulsado = performance.now(); },
      alEnter: () => { if (performance.now() - tabPulsado < 1500) corre(cfg); }
    });
    run.vista.pon(s); run.vista.quieta(!rank);
    run.vista.enfoca();
    run.tick = setInterval(paso, 80);
    teclado(); paso();
  }

  /* En qué va cada uno a los `t` ms de la largada. */
  function lecturas(t) {
    const q = M.cuentas(run.s, run.s.fin ? run.s.tFin : entero()), T2 = Math.max(1, run.total);
    const L = [{ ...yo(), d: q.d, w: run.s.t0 ? q.ppm : 0, ms: run.s.fin && !run.libre ? Math.max(1, run.s.tFin - run.salida) : 0 }];
    for (const r of run.rivales) {
      const ya = r.ms && t >= r.ms, d = t > 0 ? M.dRival(r, run.tiempo ? Math.min(t, run.tiempo) : t) : 0;
      L.push({ id: r.id, nombre: r.n, color: r.color, cara: r.cara, d: ya ? T2 : run.libre ? d : Math.min(T2 - 1, d), w: r.ppm, ms: ya ? r.ms : 0 });
    }
    const punta = Math.max(1, ...L.map(x => x.d));
    for (const x of L) x.a = run.libre ? x.d / punta * 0.92 : x.d / T2;
    return L;
  }
  const dF = t => run.fantasma && t > 0 ? M.dFantasma(run.fantasma, t) * (run.libre ? 1 : run.total) : 0;
  function puestos() {
    if (!run || run.podio) return;
    const { tab } = run, t = run.salida ? entero() - run.salida : -1, L = lecturas(t), hay = t > 400;
    const nuevo = hay ? M.puestos(L, run.orden) : L.map(x => x.id), por = Object.fromEntries(L.map(x => [x.id, x]));
    for (const x of L) {
      tab.pista.mueve(x.id, x.d);
      if (x.ms && !run.llegaron[x.id]) { run.llegaron[x.id] = 1; tab.pista.efecto(x.id, "llega"); if (x.id !== "yo") tab.aviso(`🏁 ${esc(x.nombre)} llegó ${nuevo.indexOf(x.id) + 1}.º`, "llega"); }
    }
    if (run.fantasma) tab.pista.mueve("fantasma", dF(t));
    if (hay && !run.fin && run.orden.length && t > 2500 && Date.now() - run.cambio > 700) {
      const a = run.orden.indexOf("yo"), b = nuevo.indexOf("yo");
      if (a !== b) {
        run.cambio = Date.now();
        const sube = b < a, otro = sube ? run.orden.slice(0, a).filter(u => nuevo.indexOf(u) > b).pop() : nuevo.slice(0, b).find(u => run.orden.indexOf(u) > a);
        if (otro) { tab.aviso(sube ? `▲ Pasaste a ${esc(por[otro].nombre)}` : `▼ Te pasó ${esc(por[otro].nombre)}`, sube ? "sube" : "baja"); sonar("puesto", sube); }
      }
    }
    run.orden = nuevo;
    tab.pista.marca("yo", { racha: run.s.racha });
    run.lugar = tab.puestos(nuevo.map(u => ({ ...por[u], dato: por[u].ms ? segs(por[u].ms) : hay ? por[u].w + " ppm" : "" })), "yo", hay);
  }
  function datos() {
    const { s, tab } = run, q = M.cuentas(s, s.fin ? s.tFin : entero()), t = run.salida ? entero() - run.salida : 0;
    const l = [{ v: s.t0 ? q.ppm : 0, t: "ppm" }, { v: q.prec + "%", t: "precisión", k: "prec" }, { v: q.racha, t: "de racha", k: "racha" + (q.racha >= 10 ? " arde" : "") }];
    if (run.fantasma && t > 0) { const n = Math.round((q.d - dF(t)) / 6); l.push({ v: (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n), t: "contra tu récord" }); }
    l.push(run.libre ? { v: q.p, t: "palabras", k: "der" } : { v: Math.max(0, M.hasta(s) - s.i), t: "para la meta", k: "der" });
    tab.datos(l);
    const obj = M.objetivo(s);
    if (Date.now() < run.avisoHasta) tab.consejo("Quedó mal: escríbela de nuevo desde el principio.", true);
    else if (s.esc && !obj.startsWith(s.esc)) tab.consejo("Hay un error: borra, o pulsa espacio para empezar la palabra otra vez.", true);
    else if (run.rank && !s.t0) tab.consejo("El reloj parte con tu primera letra.");
    else if (s.marcas && s.marcas[s.i] && s.limpia) { const f = M.fuerzaTurbo(run.lugar || 1, run.rivales.length + 1); tab.consejo(run.libre ? "⚡ Palabra turbo: escríbela sin errores y sales disparado." : `⚡ Palabra turbo: sin errores te ahorra ${f === 1 ? "1 palabra" : f + " palabras"} del final.`); }
    else tab.consejo("");
  }
  function paso() {
    if (!run) return;
    const { s, tab } = run, ya = entero(), t = run.salida ? ya - run.salida : -1;
    if (!run.rank) {
      const falta = -t, n = falta > 0 ? Math.min(3, Math.ceil(falta / 1000)) : falta > -900 ? 0 : null;
      if (n !== run.luz) { run.luz = n; tab.semaforo(n); if (n != null) sonar("cuenta", n); if (n === 0) { run.vista.quieta(false); run.vista.enfoca(); } }
      if (t >= 0 && !s.t0) s.t0 = run.salida;
      if (run.tiempo && t >= run.tiempo && !run.fin) { s.fin = true; s.tFin = run.salida + run.tiempo; acaba(); }
    }
    tab.pista.marcha(t >= 0);
    if (!run.fin && t >= 0) {
      const q = M.cuentas(s, ya), ult = run.traza[run.traza.length - 1];
      if (!ult || t - ult[0] >= 400) run.traza.push([t, run.libre ? q.d : +(q.d / Math.max(1, run.total)).toFixed(4)]);
      const seg = Math.floor(t / 1000);
      if (seg > run.muestras.length) { run.muestras.push({ ppm: q.ppm, err: q.e - run.errAntes }); run.errAntes = q.e; }
      tab.reloj(run.tiempo ? mmss(Math.max(0, run.tiempo - t) + 999) : mmss(t), run.tiempo && run.tiempo - t < 10000);
    } else if (!run.fin) tab.reloj(run.tiempo ? mmss(run.tiempo) : run.rank ? "0:00" : "");
    if (!run.podio) { puestos(); if (!run.fin) datos(); }
  }

  /* ---------- la llegada ---------- */
  function acaba() {
    if (!run || run.fin) return;
    run.fin = true;
    const r = run, { s, tab, cfg } = r;
    if (!s.fin) { s.fin = true; s.tFin = entero(); }
    const c = M.cuentas(s, s.tFin), ms = Math.max(1, s.tFin - r.salida);
    r.vista.quieta(true); r.vista.suelta(); tab.el.classList.add("quieta");
    tab.reloj(r.tiempo ? "0:00" : mmss(ms)); tab.pista.efecto("yo", "llega"); tab.consejo("");
    /* El lugar: contra el tiempo de los rivales, o contra lo que avanzaron. */
    const delante = r.rivales.filter(x => r.libre ? M.dRival(x, r.tiempo) > c.d : x.ms < ms).length, lugar = r.rivales.length ? delante + 1 : 0;
    const seg = Math.max(1, Math.round(ms / 1000));
    if (r.muestras.length < seg) r.muestras.push({ ppm: c.ppm, err: Math.max(0, c.e - r.errAntes) });
    const vale = c.ppm >= 5 && c.prec >= 75 && c.ms > 3000;
    if (vale) guarda("tr.medias", [...lee("tr.medias", []), c.ppm].slice(-8));
    /* Récord y fantasma, por combinación de ajustes. */
    let prev = 0, nuevo = false;
    if (cfg.modo !== "viaje") {
      prev = recordDe(cfg); nuevo = vale && c.ppm > prev;
      const k = x => r.rank ? K("tr." + x + "." + claveDe(cfg)) : "tr." + x + "." + claveDe(cfg);
      if (nuevo) guarda(k("record"), c.ppm);
      if (nuevo || (vale && !r.fantasma)) guarda(k("fantasma"), [...r.traza, [ms, r.libre ? c.d : 1]]);
    }
    let estrellas = 0, abre = -1, antes = 0;
    if (cfg.modo === "viaje") {
      estrellas = M.estrellasPuesto(lugar); antes = +viaje.e[cfg.nivel][cfg.parada];
      const cerrada = cfg.parada + 1 < M.PARADAS && !M.abierta(viaje, cfg.parada + 1);
      viaje = M.anotaViaje(viaje, cfg.nivel, cfg.parada, estrellas); guardaViaje();
      if (cerrada && M.abierta(viaje, cfg.parada + 1)) abre = cfg.parada + 1;
      if (estrellas && cfg.parada + 1 < M.PARADAS) { pref.parada = cfg.parada + 1; guardaPref(); }
    }
    const aviso = r.rank ? clasifica(c) : "";
    setTimeout(() => {
      if (run !== r) return;
      r.podio = true; clearInterval(r.tick);
      if (Club && Club.inmersivo) Club.inmersivo(false);
      if (r.rivales.length) {
        const D = [{ id: "yo", v: r.libre ? -c.d : ms }, ...r.rivales.map(x => ({ id: x.id, v: r.libre ? -M.dRival(x, r.tiempo) : x.ms }))].sort((a, b) => a.v - b.v);
        tab.puestos(D.map(x => ({ id: x.id, a: 1 })), null, false);
        tab.pista.podio(D.slice(0, 3).map(x => x.id)); tab.aprieta(0);
        sonar("podio", lugar === 1 ? 1 : 2);
      }
      tab.panel(final({ c, ms, lugar, estrellas, antes, abre, prev, nuevo, aviso }));
      const listo = performance.now() + 500;
      tab.extra.onclick = e => {
        const b = e.target.closest("[data-a]"); if (!b || performance.now() < listo) return;
        const a = b.dataset.a;
        if (a === "otra") corre(cfg); else if (a === "misma") corre(cfg, cfg.semilla); else if (a === "sale") sale();
        else if (a === "sigue") corre({ modo: "viaje", parada: cfg.parada + 1, nivel: cfg.nivel });
      };
      const pr = tab.extra.querySelector("[data-a]"); if (pr) pr.focus({ preventScroll: true });
      if (tactil) tab.el.scrollIntoView({ block: "start" });
    }, 1500);
  }
  function final({ c, ms, lugar, estrellas, antes, abre, prev, nuevo, aviso }) {
    const r = run, { cfg } = r, viajeM = cfg.modo === "viaje", ult = viajeM && cfg.parada === M.PARADAS - 1;
    const titulo = lugar ? (r.libre ? `Quedaste ${lugar}.º` : `Llegaste ${lugar}.º`) : r.libre ? "Se acabó el tiempo" : "Llegaste a la meta";
    const btn = (a, t, dos) => `<button type="button" class="trc-btn${dos ? " dos" : ""}" data-a="${a}">${t}</button>`;
    const botones = viajeM
      ? (estrellas && !ult ? btn("sigue", `Seguir a ${esc(POST[cfg.parada + 1].n)}`) + btn("otra", estrellas < 3 ? "Correr de nuevo" : "Repetir", 1) : btn("otra", "Intentar de nuevo")) + btn("sale", "Ver el mapa", 1)
      : btn("otra", "Otra carrera") + btn("misma", "El mismo texto", 1) + btn("sale", r.rank ? "Cambiar distancia" : "Cambiar ajustes", 1);
    const notas = [];
    if (viajeM) {
      if (!estrellas) notas.push(["Para seguir viaje tienes que llegar entre los tres primeros. Los turbos ayudan más mientras más atrás vas.", 0]);
      else if (ult && estrellas) notas.push(["¡Llegaste al final del camino! Cruzaste Chile de punta a punta escribiendo.", 1]);
      else if (abre >= 0) notas.push([`Se abrió la parada ${abre + 1}: ${esc(POST[abre].n)}.`, 1]);
      if (estrellas && estrellas < antes) notas.push([`Se queda tu mejor resultado aquí: ${4 - antes}.º lugar.`, 0]);
    } else if (nuevo && prev) notas.push([`¡Récord nuevo! Antes era ${prev} ppm.`, 1]);
    else if (prev) notas.push([`Tu récord con estos ajustes es ${Math.max(prev, nuevo ? c.ppm : 0)} ppm.`, 0]);
    if (aviso) notas.push([esc(aviso), 0]);
    const F = Object.entries(r.s.fallos).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return `<div class="tr-final">
      <div class="trc-llegada todo"><span class="gran">${titulo}</span>${viajeM ? `<span class="tr-estrellas" role="img" aria-label="${estrellas} de 3 estrellas">${estrellasHtml(estrellas)}</span>` : ""}
        <p><b>${c.ppm}</b>ppm</p><p><b>${c.prec}%</b>precisión</p>${r.libre ? `<p><b>${c.p}</b>palabras</p>` : `<p><b>${segs(ms)}</b>tiempo</p>`}<p><b>${c.rachaMax}</b>mejor racha</p>${r.s.marcas ? `<p><b>${c.turbos}</b>${c.turbos === 1 ? "turbo" : "turbos"}</p>` : ""}</div>
      ${notas.map(([t, n]) => `<p class="tr-aviso todo${n ? " nuevo" : ""}">${t}</p>`).join("")}
      <div class="trc-btns todo" style="margin:0">${botones}</div>
      <div><h2>Tu velocidad segundo a segundo</h2>${grafico(r.muestras)}</div>
      <div><h2>Las teclas que más te costaron</h2>${F.length ? `<ul class="tr-fallos">${F.map(([l, n]) => `<li><kbd translate="no">${esc(l)}</kbd>${n === 1 ? "1 vez" : n + " veces"}</li>`).join("")}</ul>` : `<p class="tr-bien">Ninguna: no fallaste una sola letra.</p>`}</div>
    </div>`;
  }
  /* Las ppm de cada segundo, con los errores de ese segundo como puntos rojos. */
  function grafico(m) {
    const W = 600, H = 120, B = 6, tope = Math.max(20, ...m.map(x => x.ppm)) * 1.1, n = m.length;
    const X = i => n === 1 ? W / 2 : 4 + (W - 8) * i / (n - 1), Y = v => H - B - (H - 2 * B) * v / tope;
    const pts = (n === 1 ? [[0, m[0].ppm], [W, m[0].ppm]] : m.map((x, i) => [X(i), x.ppm])).map(([x, v]) => x.toFixed(1) + "," + Y(v).toFixed(1));
    const er = m.map((x, i) => x.err > 0 ? `<rect class="err" x="${(X(i) - 2.5).toFixed(1)}" y="${H - B - 4 - Math.min(18, x.err * 6)}" width="5" height="${4 + Math.min(18, x.err * 6)}"/>` : "").join("");
    const hay = m.some(x => x.err > 0);
    return `<svg class="tr-graf" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="De ${m[0].ppm} a ${m[n - 1].ppm} ppm"><path class="area" d="M${pts[0].split(",")[0]},${H - B} L${pts.join(" L")} L${pts[pts.length - 1].split(",")[0]},${H - B} Z"/><line class="eje" x1="0" y1="${H - B}" x2="${W}" y2="${H - B}"/><polyline class="linea" points="${pts.join(" ")}"/>${er}</svg>
      <p class="tr-pie-graf"><span>Máximo: ${Math.max(...m.map(x => x.ppm))} ppm</span>${hay ? "<span>En rojo, tus errores</span>" : ""}<span>${n} s</span></p>`;
  }

  /* La carrera a la clasificación (dentro de Juegos y con cuenta). Devuelve
     qué se le dice a quien corrió. */
  function clasifica(c) {
    const r = run;
    if (!Club) return "Ábrela desde Juegos, con tu cuenta, para entrar a la tabla.";
    if (invitado) return "Modo invitado: inicia sesión en Juegos para entrar a la clasificación.";
    if (c.prec < 75) return "Con menos de 75 % de precisión la carrera no entra en la clasificación.";
    const res = M.rehace(r.cfg.semilla, CUENTA, r.cfg.largo, r.reg, true);
    if (res.error || !res.c || res.c.ppm < 1 || res.c.ms < 1) return "Esta carrera no se pudo registrar para la clasificación.";
    Club.result({ categoria: r.rank, puntos: res.c.ppm, tiempo: res.c.ms },
      { v: 2, u: CUENTA, s: r.cfg.semilla, e: r.reg, a: Math.max(1, Math.round(performance.now() - r.t1)), w: Math.max(1, Date.now() - r.w1) });
    return `Enviada a la clasificación: ${res.c.ppm} ppm.`;
  }
  addEventListener("club-rechazo", e => {
    if (!run || !run.fin || !e.detail || e.detail.categoria !== run.rank) return;
    const pon = () => { const q = run && run.tab.extra.querySelectorAll(".tr-aviso"); if (q && q.length) q[q.length - 1].textContent = "Esta carrera no entró en la clasificación: " + (e.detail.motivo || ""); };
    pon(); setTimeout(pon, 1700);
  });

  function limpia() {
    if (!run) return;
    clearInterval(run.tick); run.vista.destruir(); run.tab.destruir(); run = null;
    $("carrera").innerHTML = "";
  }
  function sale() {
    limpia();
    if (Club && Club.inmersivo) Club.inmersivo(false);
    raiz.classList.remove("tr-corriendo");
    $("carrera").hidden = true; $("inicio").hidden = false;
    pintaInicio();
  }
  document.addEventListener("keydown", e => {
    if (!run) return;
    if (e.key === "Tab" && !run.podio) { e.preventDefault(); tabPulsado = performance.now(); }
    else if (e.key === "Enter" && performance.now() - tabPulsado < 1500) { e.preventDefault(); corre(run.cfg); }
  });

  /* El teclado del celular tapa media pantalla: la escena se encoge. El alto
     de verdad lo sabe la ventana de arriba, no el marco. */
  let vv = null; try { vv = window.top.visualViewport; } catch (e) {} vv = vv || window.visualViewport;
  function teclado() {
    if (!run || !vv || !tactil) return;
    let alto = innerHeight; try { alto = window.top.innerHeight; } catch (e) {}
    run.tab.aprieta(!run.fin && raiz.classList.contains("club-inm") && vv.height < alto * 0.8 ? Math.round(vv.height) : 0);
  }
  if (vv) vv.addEventListener("resize", teclado);
  addEventListener("pagehide", () => { if (vv) vv.removeEventListener("resize", teclado); });

  /* El récord de la nube, si es mejor que el de este navegador. */
  addEventListener("club-record", e => {
    const m = /^club-typerace-en-(\d+)$/.exec((e.detail && e.detail.categoria) || ""), k = m && K("tr.record.clasif." + m[1]);
    if (k && e.detail.puntos > lee(k, 0)) { guarda(k, e.detail.puntos); if (!run && pref.modo === "clasif" && +m[1] === pref.clasif) $("cRec").textContent = e.detail.puntos + " ppm"; }
  });

  // `?repite=1`: la página la abrió la pestaña «Videos» del panel; aquí no se corre (repite.js).
  if (/[?&]repite=1(&|$)/.test(location.search)) {
    const q = document.createElement("script"); q.src = "../../typerace/repite.js?v=typerace-5"; document.head.append(q);
    return;
  }
  pintaInicio();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!run) { pintaInicio(); paisajes(); } });
})();
