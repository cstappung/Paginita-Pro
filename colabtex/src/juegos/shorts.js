/* La pestaña «Videos» del panel (admin.js): las repeticiones reales de los
   récords, vistas en vertical y listas para bajar como .mp4 y subirlas a
   TikTok, Reels o Shorts.

   Se elige juego, tabla y récord; se baja la prueba de esa partida (la
   única descarga), se verifica como en el riel y se rehace con el motor del
   juego (repeticion.js), o lo rehace el propio juego en un marco oculto
   (shorts-juegos.js, las tablas con `dentro`). La escena está en shorts-escena.js, el tramo en
   shorts-datos.js, el sonido lo hace shorts-sonido.js y el archivo lo arma
   shorts-video.js.

   El nombre del jugador empieza apagado: publicarlo es decisión de quien
   hace el video, con permiso de esa persona.

   Vive en su propio nodo (`el`): el panel se repinta cada vez que alguien
   juega y lo mueve entero, sin cortar la vista ni la grabación. */
import { TABLAS, tablaDe, mejores, marcaDe, POR_JUEGO, VELOCIDADES, DURACIONES, FRASE_MAX, guion, instante, nombreArchivo } from "./shorts-datos.js";
import { ANCHO, ALTO, pintaVideo } from "./shorts-escena.js";
import { formatoPosible, sonidoPosible, grabaVideo } from "./shorts-video.js";
import { crearSonidista, conMusica, MUSICAS } from "./shorts-sonido.js";
import { crearRepro } from "./repeticion.js";
import { abreEnJuego } from "./shorts-juegos.js";
import { verificaClub } from "./solo/verifica.js";
import { formatoTiempo } from "./rieles-datos.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const coma = n => String(n).replace(".", ",");
const LLAVE_VOL = "jg.videos.volumen";
const leeVolumen = () => { try { const v = parseFloat(localStorage.getItem(LLAVE_VOL)); return v >= 0 && v <= 1 ? v : 0.7; } catch (e) { return 0.7; } };
const FUENTES = ['400 80px "Lilita One"', '600 40px "IBM Plex Sans"', '700 40px "IBM Plex Sans"'];

/* `ctx` = {fb, nombre(uid), vetados()}. */
export function crearShorts(ctx) {
  const el = document.createElement("div");
  el.className = "jg-sh";
  let solo = null, cat = "", fila = null, repro = null, estado = "", turno = 0, muerto = false;
  let segundos = 30, vel = 1, desde = NaN, frase = "", conNombre = false;
  let pintado = "", vivo = {}, g = null, v = 0, corre = true, antes = 0, raf = 0, logo = null;
  let prepara = null, demora = 0;                 // {meta} mientras se rehace la partida hasta ahí; lo que tardó la vez más larga
  let prueba = null, musica = "juego", volumen = leeVolumen(), mudo = false;
  let sonidista = null, sonido = null, tarea = null, espera = 0;       // el AudioBuffer del video tal como está armado, y quién lo está haciendo
  let ac = null, altavoz = null, suena = null;                          // la vista previa: {src, t0, v0} mientras se oye
  let grabando = null, archivo = null;            // {p} mientras graba; {url, nombre, file, peso, formato} al terminar

  el.innerHTML = `<div class="jg-adm-caja jg-sh-elige">
      <p class="jg-adm-nota">Partidas reales de los récords, rehechas con el motor de cada juego. Los videos salen en vertical, con los sonidos del juego y música.</p>
      <div class="jg-sh-fila"><label>Juego <select class="inp" data-juego translate="no"></select></label><label>Tabla <select class="inp" data-cat></select></label></div>
      <ol class="jg-sh-lista"></ol></div>
    <div class="jg-sh-taller" hidden>
      <div class="jg-sh-visor"><canvas aria-label="Vista previa del video"></canvas>
        <p class="jg-sh-prep" role="status" hidden></p>
        <button type="button" class="jg-sh-cierra" data-chico aria-label="Cerrar">✕</button></div>
      <div class="jg-adm-caja jg-sh-mandos">
        <div class="jg-adm-ctl"><button type="button" class="btn2" data-pp aria-label="Pausa">❚❚</button>
          <input type="range" min="0" step="10" data-v aria-label="Momento del video"><span class="jg-adm-t" translate="no"></span></div>
        <div class="jg-sh-son"><button type="button" class="btn2" data-mudo aria-pressed="false" aria-label="Silenciar">🔊</button>
          <input type="range" min="0" max="1" step="0.05" data-vol aria-label="Volumen de la vista previa"><small class="jg-sh-haz" role="status"></small></div>
        <label class="jg-sh-mus">Música <select class="inp" data-mus>${MUSICAS.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></label>
        <label>Frase de arriba <input class="inp" maxlength="${FRASE_MAX}" data-frase translate="no"></label>
        <div class="jg-sh-fila"><label>Duración <select class="inp" data-seg>${DURACIONES.map(s => `<option value="${s}">${s < 170 ? s + " segundos" : "Hasta 3 minutos"}</option>`).join("")}</select></label>
          <label>Velocidad <select class="inp" data-vel translate="no">${VELOCIDADES.map(x => `<option value="${x}">×${coma(x)}</option>`).join("")}</select></label></div>
        <label class="jg-sh-desde">Desde qué momento de la partida <input type="range" min="0" step="100" data-desde><small translate="no"></small></label>
        <label class="jg-adm-chk"><input type="checkbox" data-nombre> Mostrar el nombre del jugador (pídele permiso antes de publicarlo)</label>
        <p class="jg-adm-btns jg-sh-acciones"><button type="button" class="btn2" data-grande>Ver en grande</button><button type="button" class="btn" data-graba>Crear video</button></p>
        <div class="jg-sh-salida" role="status"></div>
      </div></div>`;
  const q = s => el.querySelector(s);
  const canvas = q("canvas"), taller = q(".jg-sh-taller"), visor = q(".jg-sh-visor"), salida = q(".jg-sh-salida");

  /* ---------- qué partida ---------- */
  const filasDe = c => mejores((solo || {})[c], ctx.vetados());
  function pintaTablas() {
    const con = TABLAS.filter(t => filasDe(t.cat).length);
    if (!con.length) { q(".jg-sh-lista").innerHTML = `<li class="jg-nada">${solo ? "Todavía no hay récords en estos juegos." : "Cargando las tablas…"}</li>`; return; }
    if (!con.some(t => t.cat === cat)) cat = con[0].cat;
    const juego = tablaDe(cat).juego, juegos = [...new Map(con.map(t => [t.juego, t.titulo]))];
    q("[data-juego]").innerHTML = juegos.map(([k, t]) => `<option value="${k}"${k === juego ? " selected" : ""}>${esc(t)}</option>`).join("");
    q("[data-cat]").innerHTML = con.filter(t => t.juego === juego).map(t => `<option value="${t.cat}"${t.cat === cat ? " selected" : ""}>${esc(t.modo)}</option>`).join("");
    pintaFilas();
  }
  function pintaFilas() {
    const t = tablaDe(cat);
    q(".jg-sh-lista").innerHTML = filasDe(cat).map(f => `<li><button type="button" class="btn2${fila && fila.partida === f.partida && fila.uid === f.uid ? " on" : ""}" data-uid="${esc(f.uid)}">
      <b>${f.puesto}</b> <span translate="no">${esc(ctx.nombre(f.uid) || f.nombre || "Jugador")}</span> <small>${esc(marcaDe(t, f))}${t.menor || t.sinTiempo ? "" : ` · ${formatoTiempo(f.tiempo)}`}</small></button></li>`).join("");
  }
  /* Las tablas nuevas que manda el panel. Con un <select> abierto o el
     video a medias no se tocan los menús: solo la lista. */
  function datos(d) {
    const primera = !solo;
    solo = d && d.solo;
    if (primera || !cat) pintaTablas(); else pintaFilas();
  }

  async function elige(f) {
    if (grabando) return;
    const mio = ++turno, tabla = tablaDe(cat);
    fila = Object.assign({ cat }, f); cierraRepro(); suelta(); despierta();
    pintaFilas();
    taller.hidden = true; di("Bajando la partida…");
    let r = null, error = "";
    try {
      const pr = await ctx.fb.leerPruebaSolo(cat, f.uid, f.partida);
      prueba = pr && pr.d ? JSON.parse(pr.d) : null;
      if (!prueba) error = "Esta partida es de antes de que se guardaran las repeticiones. Prueba con otra.";
      else {
        const motivo = await verificaClub(tabla.verifica || tabla.juego, { categoria: cat, puntos: f.puntos, tiempo: f.tiempo, partida: f.partida }, prueba, { uid: f.uid, ahora: Number.isFinite(pr.at) ? pr.at : undefined });
        if (motivo) error = "El verificador no acepta esta partida: " + motivo;
        else if (muerto || mio !== turno) return;
        else if (tabla.dentro) { di("Abriendo el juego…"); r = await abreEnJuego(tabla.juego, prueba, fila, () => !muerto && mio === turno); }
        else if (!(r = crearRepro(tabla.juego, prueba, { vertical: true }))) error = "Esta partida no se puede rehacer.";
      }
    } catch (e) { error = "No se pudo abrir la partida: " + (e && e.message || e); }
    const sobra = () => { if (!muerto && mio === turno) return false; if (r && r.destruir) r.destruir(); return true; };
    if (sobra()) return;
    di(error);
    if (!r) return;
    await Promise.all([cargaLogo(), ...FUENTES.map(x => document.fonts ? document.fonts.load(x).catch(() => {}) : null)]);
    if (sobra()) return;
    repro = r; demora = 0; vivo = {}; sonidista = crearSonidista();
    const base = POR_JUEGO[tabla.juego];
    vel = base.vel; frase = base.frase; desde = NaN;
    q(".jg-sh-mus").hidden = !conMusica(tabla.juego); q("[data-mus]").value = musica; q("[data-vol]").value = String(volumen);
    q("[data-vel]").value = String(vel); q("[data-seg]").value = String(segundos); q("[data-frase]").value = frase; q("[data-nombre]").checked = conNombre;
    taller.hidden = false;
    arma();
    taller.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function di(t) {
    estado = t;
    let p = q(".jg-sh-estado");
    if (!p) { p = document.createElement("p"); p.className = "jg-sh-estado jg-adm-nota"; p.setAttribute("role", "status"); q(".jg-sh-elige").append(p); }
    p.textContent = estado; p.hidden = !estado;
  }
  const cargaLogo = () => logo ? Promise.resolve() : new Promise(r => { const i = new Image(); i.onload = () => { logo = i; r(); }; i.onerror = () => r(); i.src = "marca/paginita-pro.png"; });

  function cierraRepro() { calla(); if (tarea) tarea.vivo = false; clearTimeout(espera); tarea = sonidista = sonido = null; prepara = null; dicePrep(-1); if (repro && repro.destruir) repro.destruir(); repro = null; }

  /* ---------- la vista previa ---------- */
  /* Los juegos que se muestran a sí mismos no saltan: llegar al minuto
     veinte es jugar veinte minutos. Se hace de a pedazos, con su avance a la
     vista. true cuando la partida quedó en `meta`. */
  async function llega(meta, sigue = () => true) {
    const r = repro, yo = prepara = { meta }, desde = performance.now();
    let ok = false;
    try { ok = await r.prepara(meta, p => { if (performance.now() - desde > 300) dicePrep(p); }, () => prepara === yo && !muerto && sigue()); }
    catch (e) { if (prepara === yo) { console.warn("[videos]", e); taller.hidden = true; cierraRepro(); di("La partida no se pudo rehacer: " + (e && e.message || e)); } return false; }
    if (prepara !== yo) return false;
    prepara = null; dicePrep(-1);
    if (ok) demora = Math.max(demora, performance.now() - desde);
    antes = performance.now();
    return ok;
  }
  function dicePrep(p) { const e = q(".jg-sh-prep"); e.hidden = p < 0; if (p >= 0) e.textContent = `Preparando la partida… ${Math.floor(p * 100)} %`; }
  const escena = () => { const t = tablaDe(fila.cat); return { repro, guion: g, juego: t.juego, titulo: t.titulo, modo: t.modo, frase, marca: marcaDe(t, fila), puesto: fila.puesto, nombre: conNombre ? ctx.nombre(fila.uid) || fila.nombre : "", logo, vivo }; };
  /* Rehace el guion tras cambiar algo; el video ya creado deja de valer. */
  function arma() {
    suelta(); pintado = "";
    g = guion({ dur: repro.dur, segundos, vel, desde });
    const d = q("[data-desde]");
    d.max = String(Math.ceil(g.tope)); d.value = String(Math.round(g.ini)); d.disabled = g.tope < 1;
    q(".jg-sh-desde small").textContent = `${formatoTiempo(g.ini)} – ${formatoTiempo(g.ini + g.jugado * g.vel)} / ${formatoTiempo(repro.dur)}`;
    q("[data-v]").max = String(Math.round(g.total));
    v = Math.min(v, g.total); if (corre) v = 0;
    if (!raf) { antes = performance.now(); raf = requestAnimationFrame(cuadro); }
    pideSonido();
  }

  /* ---------- el sonido ---------- */
  /* Se hace aparte y tarda unos segundos: la vista previa parte muda y se le
     suma en cuanto está. Cada cambio del video lo rehace, con una pausa para
     no empezar en cada paso de un deslizador. */
  function pideSonido(ya) {
    calla(); sonido = null; clearTimeout(espera);
    if (tarea) tarea.vivo = false;
    const yo = tarea = { vivo: true };
    yo.listo = new Promise(ok => { espera = setTimeout(() => ok(haceSonido(yo)), ya ? 0 : 600); });
    diceSonido("Preparando el sonido…");
  }
  async function haceSonido(yo) {
    const vivo = () => yo.vivo && !muerto && !!repro, tabla = tablaDe(fila.cat);
    try {
      while (prepara && vivo()) await new Promise(r => setTimeout(r, 120));      // primero la partida: las dos a la vez van el doble de lento
      if (!vivo()) return;
      const b = await sonidista.haz({ tabla, prueba, fila, guion: g, musica, vivo, avance: p => { if (vivo()) diceSonido(`Preparando el sonido… ${Math.floor(p * 100)} %`); } });
      if (!vivo() || !b) return;
      sonido = b; diceSonido("");
    } catch (e) {
      if (vivo()) { console.warn("[videos] sin sonido", e); yo.fallo = true; diceSonido("Sin sonido: " + (e && e.message || e)); }
    }
  }
  function diceSonido(t) { q(".jg-sh-haz").textContent = t; }
  /* Solo tras un toque: el navegador no deja sonar antes. */
  function despierta() {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); altavoz = ac.createGain(); altavoz.connect(ac.destination); ponVolumen(); }
      if (ac.state === "suspended") ac.resume().catch(() => {});
    } catch (e) { ac = null; }
  }
  function ponVolumen() { if (altavoz) altavoz.gain.value = mudo ? 0 : volumen ** 1.6; const b = q("[data-mudo]"); b.textContent = mudo ? "🔇" : "🔊"; b.setAttribute("aria-pressed", String(mudo)); b.setAttribute("aria-label", mudo ? "Activar el sonido" : "Silenciar"); }
  function calla() { if (suena) { try { suena.src.stop(); suena.src.disconnect(); } catch (e) { /* ya había terminado */ } } suena = null; }
  /* Con sonido, manda su reloj: así la imagen nunca se desfasa. */
  function sincroniza() {
    if (!sonido || !ac || ac.state !== "running" || !corre || prepara) return calla();
    if (suena && suena.b === sonido) {
      const va = suena.v0 + (ac.currentTime - suena.t0) * 1000;
      if (Math.abs(va - v) < 250) { v = Math.min(g.total, va); return; }
    }
    calla();
    const src = ac.createBufferSource(); src.buffer = sonido; src.connect(altavoz);
    src.start(0, Math.min(sonido.duration, v / 1000));
    suena = { src, b: sonido, t0: ac.currentTime, v0: v };
  }
  function cuadro(ahora) {
    raf = muerto || !repro ? 0 : requestAnimationFrame(cuadro);
    const dt = Math.max(0, Math.min(200, ahora - antes)); antes = ahora;   // el primer cuadro puede traer una hora anterior a la del botón
    if (!raf || grabando || !el.isConnected || taller.hidden) return calla();
    if (corre && !prepara) { v += dt; if (v >= g.total) { if (demora > 1500) { v = g.total; pausa(true); } else v = 0; } }   // si volver al principio es lento, se queda al final
    sincroniza();
    if (repro.prepara) {
      const meta = instante(g, v).juego;
      if (prepara ? Math.abs(meta - prepara.meta) > 1 : meta < repro.ahora - 1 || meta > repro.ahora + 4000 * Math.max(1, vel)) llega(meta);
      if (prepara || !repro) return;
    }
    const w = visor.clientWidth, h = visor.clientHeight, k = Math.min(w / ANCHO, h / ALTO), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!(k > 0)) return;
    const pw = Math.round(ANCHO * k * dpr), ph = Math.round(ALTO * k * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; canvas.style.width = pw / dpr + "px"; canvas.style.height = ph / dpr + "px"; }
    // En pausa y sin cambios no hay nada que volver a pintar.
    const visto = [v, pw, ph, frase, conNombre].join("|");
    if (!corre && visto === pintado) return;
    pintado = visto;
    const c = canvas.getContext("2d");
    c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
    pintaVideo(c, escena(), v);
    q("[data-v]").value = String(Math.round(v));
    q(".jg-adm-t").textContent = `${formatoTiempo(v)} / ${formatoTiempo(g.total)}`;
  }
  function pausa(si) { corre = !si; if (si) calla(); else despierta(); if (corre && g && v >= g.total - 1) v = 0; const b = q("[data-pp]"); b.textContent = corre ? "❚❚" : "▶"; b.setAttribute("aria-label", corre ? "Pausa" : "Ver"); }
  function grande(si) {
    if (visor.classList.contains("grande") === si) return;
    visor.classList.toggle("grande", si);
    document.documentElement.classList.toggle("jg-sh-abierto", si);
    if (si) { v = 0; pausa(false); if (visor.requestFullscreen) visor.requestFullscreen().catch(() => {}); }
    else if (document.fullscreenElement === visor) document.exitFullscreen().catch(() => {});
  }
  const alSalirPantalla = () => { if (!document.fullscreenElement) grande(false); };
  const alEsconder = () => { if (document.hidden) calla(); };
  const alTecla = e => { if (e.key === "Escape") grande(false); };

  /* ---------- el archivo ---------- */
  function suelta() { if (archivo) URL.revokeObjectURL(archivo.url); archivo = null; salida.innerHTML = ""; }
  const bloquea = si => { for (const c of el.querySelectorAll("select, input, [data-uid], [data-pp], [data-grande]")) c.disabled = si; q("[data-graba]").textContent = si ? "Cancelar" : "Crear video"; if (!si) q("[data-desde]").disabled = g.tope < 1; };
  async function graba() {
    if (grabando) { grabando.sigue = false; return; }
    suelta();
    const yo = grabando = { sigue: true }, t = tablaDe(fila.cat), d = Object.assign(escena(), { vivo: {} });
    bloquea(true);
    let texto = "";
    try {
      const formato = await formatoPosible(ANCHO, ALTO);
      if (!formato) texto = "Este navegador no puede crear el video. Ábrelo en Chrome o Edge al día, o usa «Ver en grande» y graba la pantalla.";
      else {
        salida.innerHTML = `<progress max="1" value="0"></progress>`;
        const barra = q("progress"), c = canvas.getContext("2d");
        // El sonido primero: si no estaba listo, se espera aquí.
        if (tarea && !sonido && !tarea.fallo) { const van = tarea; await Promise.race([van.listo, new Promise(ok => { const m = () => yo.sigue && !muerto ? setTimeout(m, 150) : ok(); m(); })]); }
        const formatoSonido = sonido && await sonidoPosible(sonido.sampleRate);
        const listo = yo.sigue && !muerto && (!repro.prepara || await llega(g.ini, () => yo.sigue));
        const blob = listo && yo.sigue && await grabaVideo({ ancho: ANCHO, alto: ALTO, total: g.total, formato, sonido, formatoSonido, sigue: () => yo.sigue && !muerto,
          pinta: (cx, ms) => pintaVideo(cx, d, ms),
          avance: (p, cv) => { barra.value = p; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cv, 0, 0, canvas.width, canvas.height); pintado = ""; } });
        if (blob && !muerto) {
          const nombre = nombreArchivo(t, fila);
          archivo = { url: URL.createObjectURL(blob), nombre, file: typeof File === "function" ? new File([blob], nombre, { type: "video/mp4" }) : null, peso: blob.size, raro: formato.mux !== "avc" || formatoSonido && formatoSonido.mux !== "aac", mudo: !formatoSonido };
        } else texto = muerto ? "" : "Video cancelado.";
      }
    } catch (e) { console.warn("[videos]", e); texto = "No se pudo crear el video: " + (e && e.message || e); }
    grabando = null;
    if (muerto) return;
    bloquea(false);
    if (!archivo) { salida.innerHTML = `<p class="jg-adm-nota">${esc(texto)}</p>`; return; }
    const comparte = archivo.file && navigator.canShare && navigator.canShare({ files: [archivo.file] });
    salida.innerHTML = `<p class="jg-adm-bien">✓ Video listo · ${coma((archivo.peso / 1e6).toFixed(1))} MB</p>
      ${archivo.mudo ? `<p class="jg-adm-nota">Salió sin sonido: este navegador no puede agregárselo. Créalo en Chrome o Edge al día, o ponle música al subirlo.</p>` : ""}
      ${archivo.raro ? `<p class="jg-adm-nota">Este navegador lo creó en un formato que YouTube acepta, pero TikTok e Instagram quizás no. Para esos, créalo en Chrome o Edge en un computador.</p>` : ""}
      <p class="jg-adm-btns jg-sh-acciones"><a class="btn" href="${archivo.url}" download="${esc(archivo.nombre)}">Descargar</a>${comparte ? `<button type="button" class="btn2" data-comparte>Compartir</button>` : ""}</p>`;
  }

  /* ---------- los eventos ---------- */
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const ds = b.dataset;
    if (ds.uid) { const f = filasDe(cat).find(x => x.uid === ds.uid); if (f) elige(f); }
    else if ("pp" in ds) pausa(corre);
    else if ("mudo" in ds) { mudo = !mudo; despierta(); ponVolumen(); }
    else if ("grande" in ds) grande(true);
    else if ("chico" in ds) grande(false);
    else if ("graba" in ds) graba();
    else if ("comparte" in ds && archivo) navigator.share({ files: [archivo.file] }).catch(() => {});
  });
  el.addEventListener("input", e => {
    const i = e.target, ds = i.dataset;
    if ("juego" in ds) { cat = TABLAS.find(t => t.juego === i.value && filasDe(t.cat).length).cat; pintaTablas(); }
    else if ("cat" in ds) { cat = i.value; pintaFilas(); }
    else if ("v" in ds) { v = +i.value; pausa(true); }
    else if ("seg" in ds) { segundos = +i.value; arma(); }
    else if ("vel" in ds) { vel = +i.value; arma(); }
    else if ("desde" in ds) { desde = +i.value; arma(); }
    else if ("vol" in ds) { volumen = +i.value; mudo = false; despierta(); ponVolumen(); try { localStorage.setItem(LLAVE_VOL, String(volumen)); } catch (er) { /* sin almacenamiento */ } }
    else if ("mus" in ds) { musica = i.value; suelta(); pideSonido(true); }
    else if ("frase" in ds) { frase = i.value; suelta(); }
    else if ("nombre" in ds) { conNombre = i.checked; suelta(); }
  });
  document.addEventListener("fullscreenchange", alSalirPantalla);
  document.addEventListener("keydown", alTecla);
  document.addEventListener("visibilitychange", alEsconder);
  pintaTablas();

  return {
    el, datos,
    destruir() {
      muerto = true; cierraRepro(); if (raf) cancelAnimationFrame(raf);
      grande(false); suelta();
      document.removeEventListener("fullscreenchange", alSalirPantalla);
      document.removeEventListener("keydown", alTecla);
      document.removeEventListener("visibilitychange", alEsconder);
      if (ac) ac.close().catch(() => {});
      el.remove();
    }
  };
}
