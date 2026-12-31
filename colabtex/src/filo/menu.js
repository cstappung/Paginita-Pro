/* Las pantallas de FILO que no son correr: la portada con los niveles, la
   carga, la pausa, la llegada, los ajustes y los controles.

   No sabe nada del motor ni de la escena. Pide las cosas por
   `ctx.accion(que, valor)`:

     'juega' (id del nivel) · 'sigue' · 'reinicia' · 'portada' ·
     'ajuste' ({clave: valor})

   y `main.js` contesta mostrando la pantalla que toque. Los colores dicen lo
   mismo que en la ciudad: ámbar, desde donde se salta (la acción principal);
   cian, donde se cae (tu marca, la llegada); magenta, Centella y el peligro. */
import { SINFIN_FILO, MEDALLAS_FILO, categoriaFilo, nivelFilo, relojFilo } from "../juegos/solo/filo-niveles.js";
import { metros } from "./vidas.js";
import { marcas as lasMarcas } from "./marcas.js";
import { LUGARES, alReves, esDeFabrica, frases, lee as leeTeclas, letra, nombreDe, pon as ponTecla, rechazo, rotulo } from "./teclas.js";

const NOMBRE_MEDALLA = { oro: "Oro", plata: "Plata", bronce: "Bronce" };
const CONSEJOS = [
  "El tubo ámbar marca desde dónde saltar. El cian, dónde caer.",
  "Salta hacia una pantalla gigante sin soltar el avance y correrás por ella.",
  "Corta justo cuando llega la bala: vuelve a quien la disparó.",
  "En el aire, mantén el impulso para frenar el tiempo y elegir hacia dónde salir.",
  "Deslízate antes de un borde: llegas más rápido al salto.",
  b => `Con pistola, ${b ? b.recarga + " recarga" : "toca Recargar"}; el impulso lo hace al instante.`,
  "Si te detienes, te apuntan. Nunca pares."
];
/* [nombre, computador, mando, celular]. `@accion` son teclas que se pueden
   cambiar (teclas.js); `null` en mando, que sigue la casilla de arriba. */
const CONTROLES = [
  ["Correr", "", "", "Corres sin tocar nada"],
  ["Adelante", "@adelante", "Palanca izquierda", ""],
  ["Atrás", "@atras", null, ""],
  ["Izquierda", "@izquierda", null, ""],
  ["Derecha", "@derecha", null, ""],
  ["Mirar", "Mouse", "Palanca derecha", "Arrastra el dedo"],
  ["Saltar", "@salta", "A", "Desliza hacia arriba"],
  ["Deslizarte", "@desliza", "B", "Desliza hacia abajo"],
  ["Cortar o disparar", "@tajo", "Gatillo derecho", "Toca"],
  ["Impulso", "@impulso", "Gatillo izquierdo", "Mantén y suelta"],
  ["Correrte de lado", "", "", "Arrastra en el borde izquierdo"],
  ["Frenar", "", "", "En el borde izquierdo, hacia abajo"],
  ["Poder", "@poder", "Y", "El botón de la derecha, al cargarse"],
  ["Recargar la pistola", "@recarga", "X", "El botón de la derecha"],
  ["Empezar de nuevo", "@reinicia", "", ""],
  ["Silenciar", "@silencia", "", "El parlante de arriba"],
  ["Volumen", "<kbd>+</kbd><kbd>−</kbd>", "", ""],
  ["Pausa", "@pausa", "Start", "❚❚"]
];
const REGLAS = [
  ["Tres vidas", "Caer cuesta una y vuelves al comienzo del tramo."],
  ["Recuperarlas cuesta", "Cuatro tramos limpios llenan el rombo ámbar y te dan otra. Limpio es sin caer y sin dejar a nadie en pie. Si caes, el rombo se vacía."],
  ["El arma cambia", "Cada tres tramos: katana, mazo o pistola."],
  ["El Apagón", "La ciudad se apaga detrás de ti. No te quedes esperando."],
  ["Cada 2.500 m, otra zona", "Cambian el mapa, los rivales y la forma de moverte. Llegar da una vida."]
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const moneda = (m, texto) => `<span class="fi-med ${m || "no"}"${texto ? "" : ' aria-hidden="true"'}><i></i>${texto ? `<span>${texto}</span>` : ""}</span>`;

export function crea(ctx) {
  const host = ctx.caja, marcas = lasMarcas();
  /* Los niveles que se ofrecen, con lo que de ellos sabe el sitio. Uno que
     todavía no está en filo-niveles.js (o el de prueba, si es el único) se
     muestra igual, con las medallas de su trazado. */
  const ofrece = ctx.niveles.filter(n => !n.oculto && !(nivelFilo(n.id) || {}).enObra), NIVELES = (ofrece.length ? ofrece : ctx.niveles).map((t, i) => nivelFilo(t.id) ||
    (t.tramos ? { ...SINFIN_FILO } : { id: t.id, n: i + 1, sector: "Los Techos", nombre: t.nombre, medallas: { oro: t.medallas[0] * 1000, plata: t.medallas[1] * 1000, bronce: t.medallas[2] * 1000 } }));
  const ZONAS = (ctx.niveles.find(n => n.tramos) || {}).zonas?.filter(Boolean) || [];
  const info = id => NIVELES.find(n => n.id === id) || NIVELES[0];
  const medalla = (n, ms) => ms && n.medallas ? MEDALLAS_FILO.find(k => ms <= n.medallas[k]) || "" : "";
  const aj = () => ctx.ajustes || {};
  const pide = (que, v) => { if (ctx.accion) ctx.accion(que, v); };
  const suena = n => { if (ctx.suena) ctx.suena(n); };
  const tactil = !!ctx.tactil;
  let pantalla = "", encima = "", elegido = primero(), dato = null, consejo = 0, llegada = "", remate = 0;

  const raiz = document.createElement("div");
  raiz.className = "fi-menu" + (tactil ? " fi-dedo" : ""); raiz.hidden = true;
  raiz.innerHTML = `
    <section class="fi-pan fi-portada" data-pan="portada" hidden>
      <div class="fi-izq">
        <h1 class="fi-logo" translate="no" aria-label="FILO"><span aria-hidden="true">FILO</span><span aria-hidden="true">FILO</span></h1>
        <p class="fi-lema">Cruza los techos de Nimbo. Un golpe y se acaba, para ellos y para ti.</p>
        <div class="fi-niveles" role="radiogroup" aria-label="Nivel"></div>
        <div class="fi-fila"><button type="button" class="fi-b fi-ir" data-a="juega">Correr</button><button type="button" class="fi-b" data-a="tranquilo" aria-pressed="false">Modo tranquilo</button></div>
        <p class="fi-nota fi-gira">Gira el teléfono: acostado se ve mucho más ciudad.</p>
        <p class="fi-nota" data-t="tranquilo" hidden>El tiempo va más lento y perdona más. No entra en la clasificación.</p>
        <nav class="fi-fila fi-pie"><button type="button" class="fi-t" data-a="controles">Controles</button><button type="button" class="fi-t" data-a="ajustes">Ajustes</button><button type="button" class="fi-t" data-a="pleno">Pantalla completa</button><button type="button" class="fi-t" data-a="salir">Volver a Juegos</button><span data-volumen></span></nav>
      </div>
      <aside class="fi-der"><div class="fi-ficha"></div><div class="fi-tabla"></div></aside>
    </section>
    <section class="fi-pan fi-carga" data-pan="carga" hidden>
      <p class="fi-donde"></p><h2></h2>
      <div class="fi-barra" role="progressbar" aria-label="Cargando" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <p class="fi-paso" aria-live="polite"></p><p class="fi-consejo"></p>
    </section>
    <section class="fi-pan fi-lista" data-pan="lista" hidden>
      <p class="fi-donde"></p><h2></h2><button type="button" class="fi-b fi-ir" data-a="sigue">${tactil ? "Toca para correr" : "Haz clic para correr"}</button>
    </section>
    <section class="fi-pan fi-falla" data-pan="falla" hidden>
      <h2>No se pudo cargar el nivel</h2><p>Revisa tu conexión y vuelve a intentarlo.</p>
      <div class="fi-fila"><button type="button" class="fi-b fi-ir" data-a="recarga">Intentar de nuevo</button><button type="button" class="fi-b" data-a="salir">Volver a Juegos</button></div><p class="fi-nota" translate="no"></p>
    </section>
    <section class="fi-pan fi-pausa" data-pan="pausa" hidden>
      <h2>Pausa</h2>
      <div class="fi-col"><button type="button" class="fi-b fi-ir" data-a="sigue">Seguir</button><button type="button" class="fi-b" data-a="reinicia">Empezar de nuevo</button><button type="button" class="fi-b" data-a="ajustes">Ajustes</button><button type="button" class="fi-b" data-a="controles">Controles</button><button type="button" class="fi-b" data-a="calma"></button><button type="button" class="fi-b" data-a="portada">Elegir nivel</button></div>
      <p class="fi-nota">Cambiar de modo empieza el nivel de nuevo.</p>
      <div class="fi-vol" data-volumen></div>
    </section>
    <section class="fi-pan fi-fin" data-pan="fin" hidden>
      <p class="fi-donde"></p>
      <p class="fi-tiempo" translate="no"></p>
      <p class="fi-dif"></p>
      <ul class="fi-metas"></ul>
      <dl class="fi-datos"></dl>
      <ol class="fi-tramos" aria-label="Diferencia con tu récord en cada punto" hidden></ol>
      <p class="fi-aviso" role="status" hidden></p>
      <div class="fi-fila"><button type="button" class="fi-b fi-ir" data-a="siguiente">Siguiente nivel</button><button type="button" class="fi-b" data-a="reinicia">Otra vez</button><button type="button" class="fi-b" data-a="portada">Elegir nivel</button></div>
    </section>
    <section class="fi-pan fi-caja" data-pan="ajustes" role="dialog" aria-label="Ajustes" hidden>
      <div class="fi-tapa"><h2>Ajustes</h2><button type="button" class="fi-t" data-a="cierra">Listo</button></div>
      <div class="fi-ajustes"></div>
    </section>
    <section class="fi-pan fi-caja" data-pan="controles" role="dialog" aria-label="Controles" hidden>
      <div class="fi-tapa"><h2>Controles</h2><button type="button" class="fi-t" data-a="cierra">Listo</button></div>${tactil ? "" : '<p class="fi-dice" role="status"></p>'}
      <div class="fi-rueda"><table class="fi-ctl"><thead><tr><th scope="col"></th><th scope="col">Computador</th><th scope="col">Mando</th>${tactil ? '<th scope="col">Celular</th>' : ""}</tr></thead><tbody></tbody></table>
      ${tactil ? "" : '<button type="button" class="fi-b fi-fabrica" data-a="fabrica">Volver a las teclas de siempre</button>'}
      <p class="fi-nota">${tactil ? "En el aire, mantén el dedo para frenar el tiempo y suéltalo para salir disparado." : "En el aire, mantén el impulso para frenar el tiempo y suéltalo para salir disparado."}</p></div>
    </section>`;
  host.appendChild(raiz);
  const $ = (s, el = raiz) => el.querySelector(s), pan = k => $(`[data-pan=${k}]`);

  function primero() {
    const n = NIVELES.filter(x => marcas.abierto(x.id));
    return (n.find(x => !marcas.de(x.id).hecho) || n[n.length - 1] || NIVELES[0]).id;
  }

  /* ---------- portada ---------- */
  function pintaNiveles() {
    $(".fi-niveles").innerHTML = NIVELES.map(n => {
      const m = marcas.de(n.id), si = marcas.abierto(n.id), med = medalla(n, m.ms);
      return `<button type="button" role="radio" class="fi-niv" data-nivel="${n.id}" aria-checked="${n.id === elegido}" tabindex="${n.id === elegido ? 0 : -1}"${si ? "" : " disabled"}>
        <span class="fi-num" translate="no">${n.n}</span><span class="fi-nom"><b>${esc(n.nombre)}</b><small>${si ? (m.ms ? `Tu marca: <span translate="no">${relojFilo(m.ms)}</span>` : n.infinito ? (m.m ? `Tu marca: <span translate="no">${metros(m.m)}</span>` : "Tres vidas, tres armas") : m.hecho ? "Terminado en modo tranquilo" : n.enseña ? "Aprende: " + n.enseña : "Sin correr todavía") : n.infinito ? "Termina el primer nivel para abrirlo" : "Termina el anterior para abrirlo"}</small></span>
        ${si ? n.infinito ? "" : moneda(med) : '<svg class="fi-can" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 0 1 8 0v2m-9 0h10v7H3z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'}</button>`;
    }).join("");
  }
  function pintaFicha() {
    const n = info(elegido), m = marcas.de(elegido);
    if (n.infinito) { const Z = ZONAS.filter(z => z.desde && z.desde <= (m.m || 0)); $(".fi-ficha").innerHTML = `<p class="fi-donde">${esc(n.sector)}</p><h2>${esc(n.nombre)}</h2><ul class="fi-reglas">${REGLAS.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("")}</ul>${Z.length ? `<div class="fi-ensayo"><b>Practicar una zona a la que ya llegaste</b><small>No cuenta para tu marca ni para la clasificación.</small><div class="fi-fila">${Z.map(z => `<button type="button" class="fi-b" data-ensayo="${z.desde}">${esc(z.nombre)} · ${metros(z.desde)}</button>`).join("")}</div></div>` : ""}`; return; }
    $(".fi-ficha").innerHTML = `<p class="fi-donde">${esc(n.sector)}</p><h2>${esc(n.nombre)}</h2>${n.enseña ? `<p class="fi-ensena">Este nivel enseña ${n.enseña}, paso a paso.</p>` : ""}
      <ul class="fi-metas">${metas(n, m.ms)}</ul>`;
  }
  const metas = (n, ms) => !n.medallas ? "" : MEDALLAS_FILO.map(k => `<li class="${ms && ms <= n.medallas[k] ? "si" : ""}">${moneda(k, NOMBRE_MEDALLA[k])}<b translate="no">${relojFilo(n.medallas[k])}</b></li>`).join("");
  function tabla() {
    /* El panel de clasificación lo arma conexion.js; aquí solo se le da sitio. */
    const r = document.querySelector(".club-ranking"), t = $(".fi-tabla");
    if (r && r.parentNode !== t) t.appendChild(r);
    if (window.Club) window.Club.category(categoriaFilo(elegido));
  }
  function elige(id, foco) {
    if (!marcas.abierto(id)) return;
    const cambio = id !== elegido; elegido = id;
    pintaNiveles(); pintaFicha();
    if (cambio) { if (window.Club) window.Club.category(categoriaFilo(id)); }
    if (foco) { const b = $(`[data-nivel=${id}]`); if (b) b.focus(); }
  }
  const pintaTranquilo = () => { const v = !!aj().tranquilo; $("[data-a=tranquilo]").setAttribute("aria-pressed", String(v)); $("[data-t=tranquilo]").hidden = !v; };

  /* ---------- ajustes ---------- */
  const DESLIZA = [["sens", "Sensibilidad al mirar", .2, 3, .05, v => v.toFixed(2).replace(".", ",")], ["musica", "Música", 0, 1, .05, v => Math.round(v * 100) + " %"]];
  const TICA = [["invertir", "Invertir arriba y abajo al mirar"], ["balanceo", "Balanceo de la cámara al correr"], ["inclinacion", "Inclinar la cámara en los muros"], ["estela", "Estela de velocidad"], ["silueta", "Correr junto a tu mejor carrera"], ["lecciones", "Lecciones en los tres primeros niveles"], ...(tactil ? [["botones", "Botones en pantalla"]] : [])];
  function pintaAjustes() {
    const a = aj();
    $(".fi-ajustes").innerHTML = `
      <div class="fi-aj"><span>Volumen general</span><div data-volumen></div></div>
      ${DESLIZA.map(([k, t, min, max, st, f]) => { const v = Number.isFinite(a[k]) ? a[k] : k === "sens" ? 1 : .7; return `<label class="fi-aj"><span>${t}</span><input type="range" data-aj="${k}" min="${min}" max="${max}" step="${st}" value="${v}"><output translate="no">${f(v)}</output></label>`; }).join("")}
      <div class="fi-aj"><span id="fiCal">Calidad de imagen</span><div class="fi-seg" role="group" aria-labelledby="fiCal">${[["auto", "Automática"], ["alta", "Alta"], ["media", "Media"], ["baja", "Baja"]].map(([v, t]) => `<button type="button" data-cal="${v}" aria-pressed="${(a.calidad || "auto") === v}">${t}</button>`).join("")}</div></div>
      ${TICA.map(([k, t]) => `<label class="fi-aj fi-tic"><input type="checkbox" data-aj="${k}"${a[k] === undefined ? (k === "invertir" || k === "botones" ? "" : " checked") : a[k] ? " checked" : ""}><span>${t}</span></label>`).join("")}
      ${tactil ? "" : '<div class="fi-aj"><span>Teclas</span><div class="fi-seg"><button type="button" class="fi-otras" data-a="controles">Cambiar las teclas</button></div></div>'}
      <p class="fi-nota">Si te mareas, apaga el balanceo, la inclinación y la estela.</p>`;
    if (window.VolumenJuego) window.VolumenJuego.control($(".fi-ajustes [data-volumen]"));
  }
  /* ---------- controles: cambiar las teclas ---------- */
  /* `espera` = el lugar que aguarda una tecla: {id, i, desde}. */
  const AYUDA = "Haz clic en una tecla para cambiarla. Con + agregas una segunda. Se guardan en este navegador.";
  let espera = null;
  const mapa = () => leeTeclas(aj().teclas), nombra = c => rotulo(c, (aj().teclas || {}).letras);
  const dice = (t, mal) => { const p = $(".fi-dice"); if (p) { p.textContent = t; p.classList.toggle("mal", !!mal); } };
  function casillas(id, m) {
    return Array.from({ length: LUGARES }, (_, i) => {
      const c = m[id][i], va = espera && espera.id === id && espera.i === i, falta = !c && !i, t = va ? "Aprieta una tecla" : c ? nombra(c) : falta ? "Sin tecla" : "+";
      return `<button type="button" class="fi-tecla${va ? " va" : c ? "" : falta ? " falta" : " mas"}" data-tecla="${id}" data-lugar="${i}"${[...t].length === 1 ? ' translate="no"' : ""} aria-label="${esc(nombreDe(id) + ": " + (va ? "aprieta una tecla" : c ? nombra(c) + ", cambiar" : falta ? "sin tecla, elegir" : "agregar otra tecla"))}">${esc(t)}</button>`;
    }).join("");
  }
  function pintaControles() {
    const m = mapa(), L = CONTROLES.filter(f => tactil ? f[3] : f[1]);
    $(".fi-ctl tbody").innerHTML = L.map((f, k) => {
      let n = 1; while (L[k + n] && L[k + n][2] === null) n++;
      return `<tr><th scope="row">${f[0]}</th><td>${tactil ? "" : f[1][0] === "@" ? casillas(f[1].slice(1), m) : f[1]}</td>${f[2] === null ? "" : `<td${n > 1 ? ` rowspan="${n}"` : ""}>${f[2]}</td>`}${tactil ? `<td>${f[3]}</td>` : ""}</tr>`;
    }).join("");
    if (!tactil) $(".fi-fabrica").hidden = esDeFabrica(m);
  }
  const casilla = () => $(`[data-tecla=${espera.id}][data-lugar="${espera.i}"]`);
  function aguarda(id, i) {
    espera = { id, i, desde: performance.now() }; pintaControles(); casilla().focus({ preventScroll: true });
    dice(`${nombreDe(id)}: aprieta la tecla nueva${mapa()[id][i] ? ", o Supr para quitar la que está" : ""}. Para usar el botón izquierdo del mouse, haz clic ahí mismo. Esc cancela.`);
  }
  function deja(t, mal) { if (!espera) return; const b = espera; espera = null; pintaControles(); dice(t || AYUDA, mal); $(`[data-tecla=${b.id}][data-lugar="${b.i}"]`).focus({ preventScroll: true }); }
  function asigna(c, l) {
    const { id, i } = espera, no = c && rechazo(c); if (no) { dice(no + " Prueba con otra, o Esc para cancelar.", true); return; }
    const antes = mapa(); if ((antes[id][i] || "") === c) return deja();
    const { mapa: m, de } = ponTecla(antes, id, i, c), letras = { ...(aj().teclas || {}).letras }; if (c) { delete letras[c]; if (l) letras[c] = l; }
    pide("ajuste", { teclas: { mapa: m, letras } }); suena("elige");
    const quedo = !de ? "" : m[de].length ? ` Era de ${nombreDe(de)}, que ahora usa ${m[de].map(nombra).join(" o ")}.` : ` Era de ${nombreDe(de)}, que quedó sin tecla: elígele otra.`;
    deja((c ? `${nombreDe(id)} ahora usa ${nombra(c)}.` : m[id].length ? `${nombreDe(id)} quedó con ${m[id].map(nombra).join(" o ")}.` : `${nombreDe(id)} quedó sin tecla: elígele otra.`) + quedo
      + (/^Shift/.test(c) ? " Si Windows muestra un aviso al apretar Mayús cinco veces, desactívalo ahí mismo." : ""), !m[id].length || !!de && !m[de].length);
  }
  if (!tactil) {
    addEventListener("mousedown", e => {
      if (raiz.hidden || encima !== "controles") return;
      if (e.button > 2) e.preventDefault();
      if (!espera) return;
      // El izquierdo solo vale sobre la casilla (en otra parte cancela, en `click`), y un doble clic no asigna.
      if (!e.button && (!e.target.closest || e.target.closest("button") !== casilla())) return;
      e.preventDefault(); e.stopPropagation(); if (performance.now() - espera.desde > 350) asigna("M" + e.button);
    }, true);
    addEventListener("mouseup", e => { if (encima === "controles" && e.button > 2) e.preventDefault(); }, true);
    raiz.addEventListener("contextmenu", e => { if (encima === "controles") e.preventDefault(); });
  }

  raiz.addEventListener("input", e => {
    const k = e.target.dataset && e.target.dataset.aj; if (!k) return;
    const v = e.target.type === "checkbox" ? e.target.checked : Number(e.target.value), d = DESLIZA.find(x => x[0] === k);
    if (d) e.target.nextElementSibling.textContent = d[5](v);
    pide("ajuste", { [k]: v });
  });

  /* ---------- llegada ---------- */
  function pintaFin(d) {
    const r = d.resultado || { ms: d.ms || 0 }, n = info(d.trazado ? d.trazado.id : elegido), sig = NIVELES[NIVELES.indexOf(n) + 1], p = pan("fin");
    const pistola = !!d.trazado && d.trazado.arma === "pistola";
    $("[data-a=siguiente]", p).hidden = false; $("[data-a=reinicia]", p).textContent = "Otra vez"; p.classList.toggle("fi-final", !!r.infinito);
    if (r.infinito) return pintaFinal(r, n, p);
    p.dataset.medalla = r.medalla || "";
    $(".fi-donde", p).textContent = r.medalla ? `${n.nombre} · ${NOMBRE_MEDALLA[r.medalla]}` : `${n.nombre} · Terminado`;
    $(".fi-tiempo", p).textContent = relojFilo(r.ms);
    const falta = [...MEDALLAS_FILO].reverse().find(k => r.ms > n.medallas[k]);
    $(".fi-dif", p).innerHTML = r.tranquilo ? "En modo tranquilo el tiempo no compite, pero abre el nivel siguiente."
      : r.record && r.antes ? `Récord tuyo por <b translate="no">${dif(r.antes - r.ms)}</b>` : r.record ? "Tu primera marca en este nivel" : r.ms === r.antes ? "Igualaste tu récord"
      : `A <b translate="no">${dif(r.ms - r.antes)}</b> de tu récord`;
    $(".fi-dif", p).classList.toggle("si", !!r.record);
    $(".fi-metas", p).innerHTML = r.tranquilo ? "" : metas(n, r.ms);
    $(".fi-datos", p).innerHTML = [[pistola ? "Rivales" : "Cortes", r.malos ? `${r.malos - r.quedan} de ${r.malos}` : r.cortes], pistola ? ["Puntería", r.tiros ? Math.round(100 * r.aciertos / r.tiros) + " %" : "—"] : ["Balas devueltas", r.devueltas], ["Caídas", r.muertes], ...(falta && !r.tranquilo ? [[`Te faltó para ${NOMBRE_MEDALLA[falta].toLowerCase()}`, dif(r.ms - n.medallas[falta])]] : [])]
      .map(([k, v]) => `<div><dt>${k}</dt><dd translate="no">${v || 0}</dd></div>`).join("");
    /* Dónde ganaste o perdiste tiempo contra tu récord anterior. */
    const tr = $(".fi-tramos", p), ps = [...(r.puntos || []), r.ms], pr = r.previos && r.previos.length ? [...r.previos, r.antes] : [];
    tr.hidden = r.tranquilo || !r.antes || pr.length !== ps.length;
    tr.innerHTML = tr.hidden ? "" : ps.map((v, i) => { const x = v - (i ? ps[i - 1] : 0) - (pr[i] - (i ? pr[i - 1] : 0)); const u = Math.abs(x) < 5; return `<li class="${u ? "" : x < 0 ? "bien" : "mal"}"><span>${i === ps.length - 1 ? "Meta" : "Tramo " + (i + 1)}</span><b translate="no">${(u ? "" : x < 0 ? "−" : "+") + (Math.abs(x) / 1000).toFixed(2).replace(".", ",")}</b></li>`; }).join("");
    avisa(r.larga ? "Fue una carrera muy larga y su tiempo no entra en la clasificación. El nivel queda terminado." : "");
    const b = $("[data-a=siguiente]", p), hay = !!sig && marcas.abierto(sig.id);
    b.hidden = !hay; $("[data-a=reinicia]", p).classList.toggle("fi-ir", !hay);
    b.dataset.nivel = hay ? sig.id : "";
  }
  /* El final de «Sin fin»: cuántos metros aguantaste y qué hiciste en el camino. */
  function pintaFinal(r, n, p) {
    p.dataset.medalla = ""; $(".fi-donde", p).textContent = `${n.nombre} · Se acabaron las vidas`; $(".fi-tiempo", p).textContent = metros(r.metros);
    $(".fi-dif", p).innerHTML = r.ensayo ? "Fue una práctica: no cuenta para tu marca ni para la clasificación." : r.tranquilo ? "En modo tranquilo los metros no compiten." : r.record && r.antes ? `Récord tuyo por <b translate="no">${metros(r.vale - r.antes)}</b>` : r.record ? "Tu primera marca" : r.vale === r.antes ? "Igualaste tu récord" : `A <b translate="no">${metros(r.antes - r.vale)}</b> de tu récord`;
    $(".fi-dif", p).classList.toggle("si", !!r.record); $(".fi-metas", p).innerHTML = ""; const tr = $(".fi-tramos", p); tr.hidden = true; tr.innerHTML = "";
    $(".fi-datos", p).innerHTML = [["Rivales", r.bajas], ["Tramos", r.tramos], ["Tramos limpios", r.limpios], ["Tiempo", relojFilo(r.ms)]].map(([k, v]) => `<div><dt>${k}</dt><dd translate="no">${v || 0}</dd></div>`).join("");
    avisa(r.vale < r.metros ? `Fue tan larga que en la clasificación cuentan los primeros ${metros(r.vale)}.` : ""); $("[data-a=siguiente]", p).hidden = true; $("[data-a=reinicia]", p).classList.add("fi-ir");
  }
  const dif = ms => ((Math.max(0, ms) / 1000).toFixed(2) + " s").replace(".", ",");
  function avisa(t) { const a = $(".fi-aviso"); a.textContent = t; a.hidden = !t; }
  if (typeof addEventListener === "function") addEventListener("club-rechazo", e => { if (pantalla === "fin") avisa("Esta carrera no se guardó: " + ((e.detail && e.detail.motivo) || "")); });

  /* ---------- mostrar y esconder ---------- */
  function ve() {
    const k = encima || pantalla;
    raiz.hidden = !k; raiz.dataset.en = k;
    for (const s of raiz.children) s.hidden = s.dataset.pan !== k;
    host.classList.toggle("fi-enmenu", !!k);
  }
  function foco() {
    const p = pan(encima || pantalla); if (!p || tactil) return;
    const b = $(".fi-ir:not([hidden])", p) || $("button", p); if (b) b.focus({ preventScroll: true });
  }
  function muestra(cual, d) {
    pantalla = cual; encima = ""; espera = null; dato = d || null;
    if (cual === "portada") { if (llegada) { elegido = llegada; llegada = ""; } if (!marcas.abierto(elegido)) elegido = primero(); pintaNiveles(); pintaFicha(); pintaTranquilo(); tabla(); if (window.VolumenJuego) window.VolumenJuego.control($(".fi-portada [data-volumen]")); }
    if (cual === "carga") { const n = info(dato && dato.trazado ? dato.trazado.id : elegido); $(".fi-carga .fi-donde").textContent = n.sector; $(".fi-carga h2").textContent = n.nombre; $(".fi-consejo").textContent = (t => typeof t === "function" ? t(tactil ? null : frases(aj().teclas)) : t)(CONSEJOS[consejo++ % CONSEJOS.length]); carga(0, ""); }
    if (cual === "pausa") $("[data-a=calma]").textContent = aj().tranquilo ? "Salir del modo tranquilo" : "Modo tranquilo";
    if (cual === "pausa" && window.VolumenJuego) window.VolumenJuego.control($(".fi-pausa .fi-vol"));
    if (cual === "lista") { const n = info(dato && dato.trazado ? dato.trazado.id : elegido); $(".fi-lista .fi-donde").textContent = n.sector; $(".fi-lista h2").textContent = n.nombre; }
    if (cual === "falla") $(".fi-falla .fi-nota").textContent = (dato && dato.error) || "";
    if (cual === "fin") { llegada = dato.trazado ? dato.trazado.id : ""; pintaFin(dato); if (dato.resultado && dato.resultado.medalla) suena("medalla"); }
    /* La llegada tiene su remate: primero el tiempo, y los botones un instante
       después, para que el último corte no apriete «Siguiente nivel». */
    clearTimeout(remate); raiz.classList.toggle("fi-llega", cual === "fin");
    ve(); pan(cual).scrollTop = 0;
    if (cual === "fin") remate = setTimeout(() => { raiz.classList.remove("fi-llega"); if (pantalla === "fin" && !encima) foco(); }, 900); else foco();
  }
  function carga(f, texto) {
    const v = Math.max(0, Math.min(1, +f || 0));
    $(".fi-barra i").style.transform = `scaleX(${v})`; $(".fi-barra").setAttribute("aria-valuenow", String(Math.round(v * 100)));
    if (texto !== undefined) $(".fi-paso").textContent = texto;
  }
  const esconde = () => { pantalla = encima = ""; espera = null; ve(); if (document.activeElement && raiz.contains(document.activeElement)) document.activeElement.blur(); };
  function abre(cual) { encima = cual; espera = null; if (cual === "ajustes") pintaAjustes(); else { pintaControles(); if (!tactil) dice(AYUDA); } ve(); pan(cual).scrollTop = $(".fi-rueda").scrollTop = 0; foco(); }
  function cierra() { if (!encima) return false; const de = encima; encima = ""; espera = null; ve(); const b = $(`[data-pan=${pantalla}] [data-a=${de}]`); if (b) b.focus({ preventScroll: true }); return true; }
  function pleno() {
    const c = window.Club;
    if (c && c.pleno) c.pleno(!c.pleno());
    else if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }

  raiz.addEventListener("click", e => {
    const b = e.target.closest("button"); if (espera && b !== casilla()) deja();
    if (!b || raiz.classList.contains("fi-llega")) return;
    suena("elige");
    if (b.dataset.cal) { for (const x of b.parentNode.children) x.setAttribute("aria-pressed", String(x === b)); pide("ajuste", { calidad: b.dataset.cal }); return; }
    if (b.dataset.tecla) { if (!espera) aguarda(b.dataset.tecla, +b.dataset.lugar); return; }
    if (b.dataset.ensayo) { pide("ensayo", +b.dataset.ensayo); return; }
    const a = b.dataset.a;
    if (!a && b.dataset.nivel) { elige(b.dataset.nivel, true); return; }
    if (a === "juega") pide("juega", elegido);
    else if (a === "siguiente") { llegada = ""; elegido = b.dataset.nivel; pide("juega", elegido); }
    else if (a === "tranquilo") { pide("ajuste", { tranquilo: !aj().tranquilo }); pintaTranquilo(); }
    else if (a === "calma") { pide("ajuste", { tranquilo: !aj().tranquilo }); pintaTranquilo(); pide("reinicia"); }
    else if (a === "ajustes" || a === "controles") abre(a);
    else if (a === "cierra") cierra();
    else if (a === "fabrica") { pide("ajuste", { teclas: undefined }); pintaControles(); dice("Volvieron las teclas de siempre."); foco(); }
    else if (a === "pleno") pleno();
    else if (a === "recarga") location.reload();
    else if (a === "salir") { const v = document.querySelector(".club-volver"); if (v) v.click(); else location.href = "../../../juegos.html"; }
    else if (a) pide(a);
  });
  raiz.addEventListener("dblclick", e => { const b = e.target.closest("[data-nivel]"); if (b && !b.dataset.a) pide("juega", elegido); });
  let sobre = null;
  raiz.addEventListener("pointerover", e => { const b = e.target.closest("button:not(:disabled)"); if (b !== sobre) { sobre = b; if (b && e.pointerType === "mouse") suena("pasa"); } });
  /* Las teclas del menú no llegan al juego: apretar la de saltar en la pausa no debe saltar. */
  addEventListener("keydown", e => {
    if (raiz.hidden) return;
    if (espera) {
      e.preventDefault(); e.stopPropagation(); if (e.repeat) return;
      if (e.code === "Escape") deja(); else if (e.code === "Delete") asigna(""); else asigna(e.code, letra(e));
      return;
    }
    const n = e.target && e.target.dataset && !e.target.dataset.a && e.target.dataset.nivel;
    if (e.code === "Escape") { if (cierra()) { e.preventDefault(); e.stopPropagation(); } else if (pantalla === "pausa") { e.stopPropagation(); pide("sigue"); } return; }
    if (encima || /^(INPUT|SELECT)$/.test((e.target && e.target.tagName) || "")) { e.stopPropagation(); return; }
    if (n && /^Arrow(Up|Down)$/.test(e.code)) {
      const l = NIVELES.filter(x => marcas.abierto(x.id)), i = l.findIndex(x => x.id === n) + (e.code === "ArrowUp" ? -1 : 1);
      if (l[i]) elige(l[i].id, true); e.preventDefault();
    } else if (/^Arrow/.test(e.code)) {
      const l = [...pan(pantalla).querySelectorAll("button:not([disabled]):not([hidden])")].filter(b => b.tabIndex >= 0), i = l.indexOf(document.activeElement);
      const s = l[(i + (/Up|Left/.test(e.code) ? l.length - 1 : 1)) % l.length]; if (s) { s.focus(); e.preventDefault(); }
    } else if (!/^(Enter|Space|Tab)$/.test(e.code) && alReves(mapa())[e.code] === "reinicia" && (pantalla === "fin" || pantalla === "pausa") && !e.repeat) pide("reinicia");
    if (pantalla !== "carga") e.stopPropagation();
  }, true);

  marcas.alCambiar(() => { if (pantalla === "portada") { pintaNiveles(); pintaFicha(); } });

  return { muestra, esconde, carga, marcas, get abierto() { return encima || pantalla; }, get nivel() { return elegido; }, suelta() { raiz.remove(); } };
}
