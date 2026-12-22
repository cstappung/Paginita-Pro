/* Type Race — la caja donde se escribe, compartida por el modo de un
   jugador y la sala. Pinta las palabras de `motor.js` en tres renglones que
   se van corriendo (el renglón en curso queda arriba o al medio), con la
   palabra que toca resaltada y un cursor que se desliza de letra en letra.

   Se escribe en un <input> transparente puesto encima de la caja: así el
   celular saca su teclado al tocarla, y las tildes con tecla muerta llegan
   ya compuestas. Lo que diga el campo pasa al motor; esta vista no decide
   nada, solo pinta y avisa (`alTecla`) para que quien la use suene.

   Las palabras de turbo (`s.marcas`) van con un rayo, que se apaga si la
   palabra ya lleva un error; las que un turbo ahorró, al final del texto,
   quedan tachadas. Cuántas ahorra lo dice quien la usa (`op.fuerza`).

   Los colores son variables CSS (`--tr-*`) con valores por omisión, para
   que cada pantalla ponga los suyos. */
(function (raiz, fabrica) {
  const V = fabrica(raiz.TypeRaceMotor);
  if (typeof module === "object" && module.exports) module.exports = V;
  else raiz.TypeRaceVista = V;
})(typeof globalThis !== "undefined" ? globalThis : this, function (Mglobal) {
  "use strict";

  const CSS = `
.tr-caja{position:relative;--tr-l:1.95em;font:600 var(--tr-tam,27px)/var(--tr-l) "Overpass Mono","IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;color:var(--tr-tenue,#8a8f98);user-select:none;-webkit-user-select:none;cursor:text;outline:none}
.tr-ventana{height:calc(var(--tr-l)*var(--tr-filas,3));overflow:hidden;position:relative}
.tr-texto{display:flex;flex-wrap:wrap;column-gap:.6em;transition:transform .2s cubic-bezier(.3,.8,.4,1);will-change:transform}
.tr-p{white-space:nowrap;position:relative}
.tr-p::before{content:"";position:absolute;inset:.2em -.24em;border-radius:.32em;z-index:-1}
.tr-texto,.tr-p{isolation:isolate}
.tr-p.hecha{color:var(--tr-hecha,#4b9a70)}
.tr-p.hecha .tr-l.ok{color:inherit}
.tr-p.toca{color:var(--tr-pend,#5d5a66)}
.tr-p.toca::before{background:var(--tr-toca,#00000012)}
.tr-p.mala{text-decoration:underline;text-decoration-color:var(--tr-mal,#e5484d);text-underline-offset:.25em;text-decoration-thickness:2px}
.tr-p.turbo:not(.hecha){color:var(--tr-turbo-tinta,#5a3d00)}
.tr-p.turbo:not(.hecha)::before{background:var(--tr-turbo,#ffcf3f)}
.tr-p.turbo:not(.hecha)::after{content:"";position:absolute;right:-.5em;top:-.02em;width:.62em;height:.8em;background:var(--tr-rayo,#e8590c);clip-path:polygon(62% 0,8% 58%,44% 58%,30% 100%,92% 38%,54% 38%,78% 0)}
.tr-p.turbo.apagada:not(.hecha){color:var(--tr-pend,#5d5a66)}
.tr-p.turbo.apagada:not(.hecha)::before{background:var(--tr-toca,#00000012)}
.tr-p.turbo.apagada:not(.hecha)::after{background:var(--tr-tenue,#8a8f98);opacity:.6}
.tr-p.gano::before{background:var(--tr-turbo,#ffcf3f);animation:trGano .7s ease-out both}
.tr-p.ahorrada{opacity:.42;text-decoration:line-through;text-decoration-thickness:.12em;text-decoration-color:var(--tr-rayo,#e8590c)}
.tr-p.repite{animation:trRepite .32s ease-out}
.tr-l.ok{color:var(--tr-texto,#1f2328)}
.tr-l.mal{color:#fff;background:var(--tr-mal,#e5484d);border-radius:.16em}
.tr-l.extra{color:#fff;background:var(--tr-mal,#e5484d);opacity:.75}
@keyframes trGano{from{transform:scale(1.25);opacity:1}to{transform:scale(1);opacity:0}}
@keyframes trRepite{20%{transform:translateX(-6px)}45%{transform:translateX(5px)}70%{transform:translateX(-3px)}}
.tr-cursor{position:absolute;left:0;top:0;width:3px;height:1.2em;margin-top:calc((var(--tr-l) - 1.2em)/2);background:var(--tr-acento,#e2b714);border-radius:2px;transition:transform .08s linear;pointer-events:none}
.tr-caja:not(.foco) .tr-cursor,.tr-caja.quieta .tr-cursor{opacity:0}
.tr-caja.pulsa .tr-cursor{animation:trLate 1s step-end infinite}
@keyframes trLate{50%{opacity:0}}
.tr-campo{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;padding:0;margin:0;font-size:16px;color:transparent;background:transparent;caret-color:transparent;cursor:text;z-index:2}
.tr-velo{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:1;opacity:0;transition:opacity .15s}
.tr-velo span{font:800 15px/1.3 "Overpass",system-ui,sans-serif;color:#231c2c;background:#ffcf3f;border-radius:9px;padding:9px 16px 7px;box-shadow:0 4px 14px #0004}
.tr-caja.dormida .tr-velo{opacity:1}
@media (max-width:600px){.tr-caja{--tr-tam:21px;--tr-l:1.8em}}
@media (prefers-reduced-motion:reduce){.tr-texto,.tr-cursor{transition:none}.tr-p.repite,.tr-p.gano::before{animation:none}.tr-p.gano::before{opacity:0}}`;

  function estilo(doc) {
    if (doc.getElementById("tr-estilo")) return;
    const st = doc.createElement("style");
    st.id = "tr-estilo"; st.textContent = CSS;
    doc.head.appendChild(st);
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Una palabra: sus letras contra lo escrito. Lo que sobra va detrás,
     en rojo. */
  function palabraHtml(obj, escrito, cerrada) {
    let h = "";
    const n = Math.max(obj.length, escrito == null ? 0 : escrito.length);
    for (let k = 0; k < n; k++) {
      const e = escrito == null ? undefined : escrito[k];
      if (k >= obj.length) h += `<span class="tr-l extra">${esc(e)}</span>`;
      else if (e === undefined) h += `<span class="tr-l">${esc(obj[k])}</span>`;
      else h += `<span class="tr-l ${e === obj[k] ? "ok" : "mal"}">${esc(obj[k])}</span>`;
    }
    const mala = cerrada && escrito !== obj;
    return { h, mala };
  }

  /* `op`: {M (el motor, si no está en global), alTecla(ev), puede() →
     bool (si se acepta tecleo ahora), ahora() → ms, registra(tipo, valor, t,
     confiable) (la clasificación guarda cada entrada para rehacer la carrera),
     fuerza() → cuántas palabras ahorra un turbo ahora, alTurbo(n, s), aviso
     (texto del velo sin foco)}. */
  function crear(host, op) {
    op = op || {};
    const M = op.M || Mglobal;
    const doc = host.ownerDocument;
    estilo(doc);
    const caja = doc.createElement("div");
    caja.className = "tr-caja dormida";
    caja.setAttribute("translate", "no");
    caja.innerHTML = `<div class="tr-ventana"><div class="tr-texto"></div><i class="tr-cursor"></i></div>
      <div class="tr-velo"><span>${esc(op.aviso || "Toca aquí para escribir")}</span></div>
      <input class="tr-campo" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Escribe el texto">`;
    host.appendChild(caja);
    const texto = caja.querySelector(".tr-texto"), cursor = caja.querySelector(".tr-cursor"), campo = caja.querySelector(".tr-campo");
    let s = null, firmas = [], desp = 0, pulsaT = 0, turbosVistos = 0;
    const ahora = () => (op.ahora ? op.ahora() : performance.now());
    const puede = () => !op.puede || op.puede();

    function pon(estado) {
      s = estado; firmas = []; desp = 0; turbosVistos = s ? s.turbos : 0;
      texto.innerHTML = "";
      texto.style.transform = "";
      campo.value = s ? s.esc : "";
      refresca();
    }
    function asegura() {
      while (texto.children.length < s.pal.length) {
        const sp = doc.createElement("span");
        sp.className = "tr-p";
        texto.appendChild(sp);
      }
    }
    function pinta(k) {
      const sp = texto.children[k];
      if (!sp) return;
      const obj = s.pal[k], hecha = k < s.i, toca = k === s.i && !s.fin, tope = M.hasta ? M.hasta(s) : s.pal.length;
      const escrito = hecha ? s.hechas[k] : k === s.i ? s.esc : null;
      const turbo = !!(s.marcas && s.marcas[k]), clases = "tr-p" + (hecha ? " hecha" : "") + (toca ? " toca" : "") + (turbo ? " turbo" : "")
        + (turbo && toca && !s.limpia ? " apagada" : "") + (k >= tope ? " ahorrada" : "");
      const firma = obj + "|" + (escrito == null ? "\u0000" : escrito) + clases;
      if (firmas[k] === firma) return;
      firmas[k] = firma;
      const r = palabraHtml(obj, escrito, hecha);
      sp.className = clases + (r.mala ? " mala" : "");
      sp.innerHTML = r.h;
    }
    /* `desde`: la palabra en la que estaba antes de esta entrada. Una sola
       entrada puede cerrar varias (el autocompletado del celular, teclear
       muy rápido), y todas esas hay que repintarlas. */
    function refresca(desde) {
      if (!s) return;
      asegura();
      const de = Math.min(s.i, desde == null ? s.i : desde);
      if (!firmas.length) for (let k = 0; k < s.pal.length; k++) pinta(k);
      else {
        for (let k = Math.max(0, de - 2); k <= Math.min(s.pal.length - 1, s.i + 1); k++) pinta(k);
        for (let k = Math.max(s.i + 1, s.pal.length - (s.ahorro || 0)); k < s.pal.length; k++) pinta(k);
      }
      colocaCursor();
    }
    /* El renglón de la palabra en curso queda en el medio en cuanto hay uno
       por encima (con solo dos renglones, arriba); el cursor va tras la
       última letra escrita. */
    function colocaCursor() {
      const sp = texto.children[Math.min(s.i, s.pal.length - 1)];
      if (!sp) return;
      const L = parseFloat(getComputedStyle(texto).lineHeight) || sp.offsetHeight || 1;
      const fila = Math.round(sp.offsetTop / L);
      const visibles = Math.round(texto.parentNode.offsetHeight / L);
      const quiere = Math.max(0, visibles > 2 ? fila - 1 : fila) * L;
      if (quiere !== desp) { desp = quiere; texto.style.transform = `translateY(${-desp}px)`; }
      let x;
      if (s.fin) { x = sp.offsetLeft + sp.offsetWidth; }
      else {
        const letras = sp.children, n = s.esc.length;
        if (n === 0) x = sp.offsetLeft;
        else { const l = letras[Math.min(n, letras.length) - 1]; x = sp.offsetLeft + (l ? l.offsetLeft + l.offsetWidth : 0); }
      }
      const y = sp.offsetTop - desp;
      cursor.style.transform = `translate(${x}px,${y}px)`;
      caja.classList.remove("pulsa");
      clearTimeout(pulsaT);
      pulsaT = setTimeout(() => caja.classList.add("pulsa"), 600);
    }

    /* Lo que diga el campo, al motor. Un espacio en el medio (pegar,
       teclear muy rápido en el celular) se reparte: lo de antes cierra la
       palabra y lo de después empieza la siguiente. */
    function alEntrar(evento) {
      if (!s) return;
      if (!puede() || s.fin) { campo.value = s.esc; return; }
      const t = ahora(), desde = s.i;
      if (op.registra) op.registra(0, campo.value, t, !evento || evento.isTrusted !== false);
      const ev = M.entrada(s, campo.value, t);
      if (s.libre && op.alarga) op.alarga(s);
      /* Los turbos ganados: la palabra se cerró sin errores. */
      let ganados = 0;
      while (s.pend > 0) { s.pend--; ganados += M.impulsa(s, op.fuerza ? op.fuerza() : 1); }
      campo.value = s.esc;
      refresca(desde);
      if (s.turbos > turbosVistos) {
        turbosVistos = s.turbos;
        for (let k = desde; k < s.i; k++) if (s.marcas[k] && texto.children[k]) texto.children[k].classList.add("gano");
        if (op.alTurbo) op.alTurbo(ganados, s);
      }
      if (ev === "repite") { const sp = texto.children[s.i]; if (sp) { sp.classList.remove("repite"); void sp.offsetWidth; sp.classList.add("repite"); } }
      if (ev && op.alTecla) op.alTecla(ev, s);
    }
    function alBajar(e) {
      if (!s) return;
      if (e.key === "Backspace" && campo.value === "" && puede()) {
        const v = M.retrocede(s);
        if (v != null) {
          e.preventDefault(); campo.value = v; refresca();
          if (op.registra) op.registra(1, "", ahora(), e.isTrusted !== false);
          if (op.alTecla) op.alTecla("atras", s);
        }
      }
      if (e.key === "Tab" && op.alTab) { e.preventDefault(); op.alTab(e); }
      if (e.key === "Enter" && op.alEnter) { e.preventDefault(); op.alEnter(e); }
    }
    const enFoco = () => { caja.classList.add("foco"); caja.classList.remove("dormida"); };
    const sinFoco = () => { caja.classList.remove("foco"); caja.classList.add("dormida"); };
    campo.addEventListener("input", alEntrar);
    campo.addEventListener("keydown", alBajar);
    campo.addEventListener("focus", enFoco);
    campo.addEventListener("blur", sinFoco);
    campo.addEventListener("paste", e => e.preventDefault());
    campo.addEventListener("drop", e => e.preventDefault());
    /* Una tecla en cualquier parte de la página trae el foco a la caja,
       salvo que se esté escribiendo en otro campo (el chat). */
    const tecla = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || doc.activeElement === campo) return;
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key.length !== 1 || !caja.isConnected || caja.offsetParent === null) return;
      if (!puede()) return;
      campo.focus({ preventScroll: true });
    };
    doc.addEventListener("keydown", tecla, true);
    const alRedimensionar = () => { if (s) { desp = -1; colocaCursor(); } };
    const win = doc.defaultView;
    win.addEventListener("resize", alRedimensionar);

    return {
      pon, refresca,
      enfoca: () => campo.focus({ preventScroll: true }),
      suelta: () => campo.blur(),
      quieta: v => caja.classList.toggle("quieta", !!v),
      el: caja,
      destruir() {
        clearTimeout(pulsaT);
        doc.removeEventListener("keydown", tecla, true);
        win.removeEventListener("resize", alRedimensionar);
        caja.remove();
      }
    };
  }

  /* El sonido de las teclas: un clic corto de ruido filtrado (más grave
     en el espacio, áspero en el error) y un acorde al terminar. Sale por
     `destino`, que en la sala es el bus de efectos y en la práctica el
     altavoz que gobierna `volumen.js`. */
  function crearSonido(ac, destino) {
    let ruido = null;
    const buf = () => {
      if (ruido) return ruido;
      ruido = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.05), ac.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      return ruido;
    };
    function clic(f, v, q) {
      const t = ac.currentTime;
      const n = ac.createBufferSource(); n.buffer = buf();
      const fl = ac.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f * (0.94 + Math.random() * 0.12); fl.Q.value = q;
      const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      n.connect(fl); fl.connect(g); g.connect(destino); n.start(t); n.stop(t + 0.06);
    }
    function tono(f, t0, dur, v, tipo) {
      const t = ac.currentTime + t0;
      const o = ac.createOscillator(); o.type = tipo || "triangle"; o.frequency.value = f;
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(destino); o.start(t); o.stop(t + dur + 0.02);
    }
    /* Un barrido de ruido: el soplido del turbo y el rebaje del adelantamiento. */
    function barrido(f0, f1, dur, v) {
      const t = ac.currentTime, n = ac.createBufferSource(); n.buffer = largo();
      const fl = ac.createBiquadFilter(); fl.type = "bandpass"; fl.Q.value = 1.2; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(fl); fl.connect(g); g.connect(destino); n.start(t); n.stop(t + dur + 0.02);
    }
    let soplo = null;
    const largo = () => {
      if (soplo) return soplo;
      soplo = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = soplo.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return soplo;
    };
    const acorde = (fs, paso, dur, v, tipo) => fs.forEach((f, i) => tono(f, i * paso, dur, v, tipo));
    const despierta = () => { if (ac.state === "suspended") ac.resume(); };
    return {
      ctx: ac,
      /* `racha`: las palabras seguidas sin errores suben el tono del espacio. */
      tecla(ev, racha) {
        despierta();
        if (ev === "ok") clic(3000, 0.42, 1.3);
        else if (ev === "palabra") { clic(1500, 0.5, 1.1); if (racha > 2) tono(392 * Math.pow(2, Math.min(racha, 24) / 24), 0, 0.09, 0.035, "sine"); }
        else if (ev === "atras") clic(2300, 0.26, 2);
        else if (ev === "mal") { clic(900, 0.5, 0.8); tono(150, 0, 0.07, 0.06, "square"); }
        else if (ev === "repite") { clic(500, 0.6, 0.7); tono(196, 0, 0.09, 0.07, "square"); tono(147, 0.08, 0.12, 0.07, "square"); }
        else if (ev === "fin") acorde([523, 659, 784, 1047, 1319], 0.08, 0.4, 0.12);
      },
      cuenta(n) { despierta(); tono(n ? 440 : 880, 0, n ? 0.16 : 0.5, 0.15, "square"); if (!n) barrido(300, 2400, 0.5, 0.2); },
      turbo() { despierta(); barrido(400, 5200, 0.6, 0.34); acorde([392, 587, 784], 0.045, 0.22, 0.09, "sawtooth"); },
      puesto(sube) { despierta(); if (sube) acorde([659, 988], 0.07, 0.16, 0.09); else acorde([494, 370], 0.08, 0.16, 0.06, "sine"); },
      podio(n) { despierta(); acorde(n === 1 ? [523, 523, 523, 698, 880, 784, 880, 1047] : [440, 554, 659, 880], n === 1 ? 0.13 : 0.12, 0.42, 0.12); }
    };
  }

  return { crear, palabraHtml, crearSonido };
});
