/* La tienda de Navidad, a la vista: la ventana que se abre sola al entrar
 * al salón (una vez al día por aparato, o cuando hay un regalo sin abrir),
 * la franja del salón que la vuelve a abrir y la ruta `#navidad`.
 *
 * Es la tienda de Halloween (tienda-halloween.js) con tres cosas más:
 * - **Regalar.** Todo lo que se vende se puede comprar para otra persona:
 *   se escribe `tienda/<yo>/<artículo>-<su uid>` con el mismo precio, y la
 *   economía me lo cobra a mí y se lo da a ella (tienda.js, `leeRegalo`).
 *   Quien ya lo tiene sale tachado: la economía rechazaría el regalo (sin
 *   cobrarlo), pero no hay que dejar que nadie lo intente.
 * - **Abrir los regalos recibidos.** La primera vez que se ve un regalo,
 *   sale envuelto encima de la tienda y se abre con un clic. Lo ya abierto
 *   se recuerda por aparato (`jg.tiendaNv.abiertos.<uid>`).
 * - **El árbol.** La colección se ve como un árbol: cada artículo es un
 *   adorno que se enciende al tenerlo, la estrella se enciende con los
 *   trece, y debajo van los regalos hechos y recibidos.
 *
 * Reutiliza el esqueleto `.jg-th-*` de la ventana de Halloween con la piel
 * `.jg-tn` encima (juegos.html, «Tienda de Navidad: la ventana»). Se
 * repinta por firma, igual que aquella, para no reiniciar animaciones.
 */
import { MARCOS, FONDOS, requisito, estadisticas } from "./perfil-tarjeta.js";
import { avatarMarco, capaFondo } from "./perfil-vista.js";
import { NAVIDAD, RAREZAS_NV, PREMIOS_NAVIDAD, VENTA_NAVIDAD, precioDe, rarezaNv, tiendaNavidadAbierta,
  coleccionNavidad, edicion, claveRegalo, leeRegalo, regalosHechos, regalosRecibidos } from "./tienda.js";
import { MONEDA } from "./monedas-vista.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const miles = n => Math.round(n).toLocaleString("es-CL");
const CLAVE_VISTO = "jg.tiendaNv.visto";
const CLAVE_ABIERTOS = "jg.tiendaNv.abiertos.";
/* Nochebuena, 24 de diciembre a las 21:00 de Chile (UTC−3). */
const NOCHEBUENA = Date.UTC(2026, 11, 25, 0, 0, 0);

const ORDEN_RZ = ["mitico", "legendario", "epico", "raro"];
const porRareza = (a, b) => ORDEN_RZ.indexOf(rarezaNv(a.id)) - ORDEN_RZ.indexOf(rarezaNv(b.id));
export const marcosNv = () => MARCOS.filter(m => NAVIDAD[m.id]).sort(porRareza);
export const fondosNv = () => FONDOS.filter(f => NAVIDAD[f.id]).sort(porRareza);
const premio = id => PREMIOS_NAVIDAD.find(p => p.id === id);
const itemDe = id => MARCOS.find(m => m.id === id && m.nv) || FONDOS.find(f => f.id === id && f.nv) || null;
const tipoDe = id => MARCOS.some(m => m.id === id && m.nv) ? "marco" : "fondo";
/* Un dibujo chico por artículo, para los adornos del árbol y los regalos. */
const ICONO = { luces: "💡", gorro: "🧝", bastones: "🍭", acebo: "🌿", reno: "🦌", globonieve: "🔮", trineo: "🎅",
  nevada: "🏘️", chimenea: "🔥", taller: "🛠️", patinaje: "⛸️", boreal: "🌌", polonorte: "🛷",
  angel: "👼", envuelto: "🎁", nochebuena: "⭐" };

/* Cuánto queda hasta el cierre (o hasta otra hora), en partes. */
export function queda(ahora, hasta = VENTA_NAVIDAD.hasta) {
  const ms = Math.max(0, hasta - ahora);
  const s = Math.floor(ms / 1000);
  return { ms, d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}
export function quedaCorto(ahora) {
  const q = queda(ahora);
  if (q.d >= 1) return `${q.d} ${q.d === 1 ? "día" : "días"} y ${q.h} h`;
  if (q.h >= 1) return `${q.h} h ${String(q.m).padStart(2, "0")} min`;
  return `${q.m} min`;
}
/* «Faltan 3 días para Nochebuena», o «¡Es Nochebuena!» desde las 21:00 del 24. */
export function paraNochebuena(ahora) {
  const q = queda(ahora, NOCHEBUENA);
  if (!q.ms) return "¡Feliz Navidad!";
  if (q.d >= 1) return `Faltan ${q.d + (q.h ? 1 : 0)} ${q.d + (q.h ? 1 : 0) === 1 ? "día" : "días"} para Nochebuena`;
  return `Nochebuena en ${q.h} h ${String(q.m).padStart(2, "0")} min`;
}

/* ¿Se abre sola? Mientras se vende y si hoy (fecha local) no se abrió ya. */
const hoy = f => `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`;
export function debeAbrirseSola(ahora, visto) {
  return tiendaNavidadAbierta(ahora) && visto !== hoy(new Date(ahora));
}
export function yaVistaHoy() {
  try { return !debeAbrirseSola(Date.now(), localStorage.getItem(CLAVE_VISTO) || ""); } catch (e) { return false; }
}
function marcaVista() {
  try { localStorage.setItem(CLAVE_VISTO, hoy(new Date())); } catch (e) { /* sin almacenamiento */ }
}

/* Los regalos que `uid` recibió y ya abrió en este aparato. */
function abiertos(uid) {
  try { const v = JSON.parse(localStorage.getItem(CLAVE_ABIERTOS + uid) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function marcaAbierto(uid, id) {
  const v = abiertos(uid);
  if (!v.includes(id)) v.push(id);
  try { localStorage.setItem(CLAVE_ABIERTOS + uid, JSON.stringify(v)); } catch (e) { /* se volverá a abrir: no es grave */ }
}
/* Lo recibido que la economía ya le dio y que aquí no se ha abierto:
   [{id, de, at}], del más viejo al más nuevo. `compras` = uid → {…}. */
export function pendientesDe(uid, compras, vistos) {
  const mias = (compras || {})[uid] || {}, ya = new Set(vistos || []);
  return Object.entries(regalosRecibidos(uid, compras))
    .filter(([id]) => mias[id] && !ya.has(id))
    .map(([id, r]) => ({ id, de: r.de, at: r.at || 0 }))
    .sort((a, b) => a.at - b.at);
}
export function regalosSinAbrir(uid, datos) {
  if (!uid || !datos) return [];
  return pendientesDe(uid, datos.compras || datos.tienda, abiertos(uid));
}

/* La nieve: copos de HTML que caen (transform/opacity, nunca un SVG animado). */
const nieve = n => Array.from({ length: n }, (_, i) =>
  `<i class="tn-copo" style="--x:${((i * 37) % 100)}%;--t:${(6 + (i * 7) % 9)}s;--d:${(-(i * 1.7) % 9).toFixed(1)}s;--s:${(.5 + ((i * 13) % 10) / 12).toFixed(2)};--v:${((i % 5) - 2) * 9}px"></i>`).join("");
/* La guirnalda de luces de arriba: bombillas que se encienden por turnos. */
const COLORES = ["#ef4444", "#facc15", "#22c55e", "#38bdf8", "#e879f9"];
const guirnalda = n => `<span class="tn-guir" style="--n:${n}" aria-hidden="true">${Array.from({ length: n }, (_, i) =>
  `<i style="--c:${COLORES[i % COLORES.length]};--i:${i % 5}"></i>`).join("")}</span>`;

/* La franja del salón. Como la de Halloween: los marcos quietos hasta pasar
   el ratón (docs/claude/juegos/salon.md, «Lobby performance»). */
export const firmaYoTienda = y => y && y.nombre ? `${y.nombre}|${y.color}|${String(y.foto || "").length}|${String(y.foto || "").slice(-24)}` : "";
export function tiraTiendaNvHtml({ foto, nombre, color, ahora = Date.now() } = {}) {
  if (!tiendaNavidadAbierta(ahora)) return "";
  const av = (m, t, cls) => `<span class="th-tira-av ${cls}">${avatarMarco(foto || "", nombre || "?", color || "#dc2626", m, t)}</span>`;
  return `<button type="button" class="jg-th-tira jg-tn-tira" data-tienda-nv data-yo="${esc(firmaYoTienda({ foto, nombre, color }))}" aria-label="Abrir la tienda de Navidad">
    <span class="th-tira-cielo tn-tira-cielo" aria-hidden="true">${nieve(14)}</span>
    ${guirnalda(18)}
    <span class="th-tira-avs" aria-hidden="true">${av("reno", 44, "lado")}${av("trineo", 58, "centro")}${av("globonieve", 44, "lado")}</span>
    <span class="th-tira-tx">
      <small>🎄 Edición limitada · se puede regalar</small>
      <b>Tienda de Navidad</b>
      <span>13 marcos y fondos animados · <em data-tn-noche>${esc(paraNochebuena(ahora))}</em> · cierra en <em data-tn-cuenta>${esc(quedaCorto(ahora))}</em></span>
    </span>
    <span class="th-tira-btn">Ver la tienda <span aria-hidden="true">→</span></span>
  </button>`;
}
export function refrescaCuentas(raiz = document) {
  const t = quedaCorto(Date.now()), n = paraNochebuena(Date.now());
  for (const e of raiz.querySelectorAll("[data-tn-cuenta]")) if (e.textContent !== t) e.textContent = t;
  for (const e of raiz.querySelectorAll("[data-tn-noche]")) if (e.textContent !== n) e.textContent = n;
}

let abierta = null;
export const tiendaAbierta = () => !!abierta;
export function cierraTienda() { if (abierta) abierta(); }

/* Los adornos del árbol: trece sitios, de la punta a la base. */
const SITIOS = [[44, 31], [57, 33], [36, 47], [50, 49], [64, 46], [29, 63], [43, 65], [57, 64], [71, 62], [22, 79], [38, 81], [62, 82], [78, 78]];
const ARBOL = `<svg class="tn-arbol-svg" viewBox="0 0 200 230" aria-hidden="true">
  <defs><linearGradient id="tnPino" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#14532d"/></linearGradient></defs>
  <path d="M24 222h152" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".8"/>
  <rect x="89" y="200" width="22" height="22" rx="3" fill="#78350f"/>
  <path d="M100 26 34 104h26L22 158h30L8 204h184l-44-46h30l-38-54h26z" fill="url(#tnPino)"/>
  <path d="M100 26 34 104h26L22 158h30L8 204h18l40-46H52l38-54H72z" fill="#0f3d24" opacity=".35"/>
  <path d="M58 92q42 22 84-6M44 146q58 26 116-8M26 192q74 24 150-6" fill="none" stroke="#fde68a" stroke-width="2.2" stroke-dasharray="1 6" stroke-linecap="round" opacity=".9"/>
</svg>`;

/* ctx: {
     yo(): {uid, nombre, foto, color} | null (null = invitado)
     datos(cb): se suscribe a los datos del perfil; devuelve con qué soltar
     saldo(d): las monedas de ahora (null mientras se cuentan)
     cuenta(d): {parada, falta} de la economía (null mientras se cuenta)
     perfil(): el perfil guardado (para saber qué lleva puesto)
     conocidos(d): [{uid, nombre, foto, color}] a quién se le puede regalar
     comprar(clave, precio): Promise · equipar(tipo, id): Promise
     login(): inicia sesión · suena(nombre)
   } */
export function abreTiendaNavidad(ctx, elegido) {
  cierraTienda();
  marcaVista();
  const yo0 = ctx.yo();
  let D = null, sel = itemDe(elegido) ? elegido : "trineo", paso = "", error = "", ocupado = false, firma = "";
  let pestana = elegido === "arbol" ? "arbol" : premio(sel) ? "premios" : tipoDe(sel) === "fondo" ? "fondos" : "marcos";
  let para = "", busca = "";
  const aqui = {}, puestoAqui = {};
  let confirmaHasta = 0, fiesta = null, sobre = null;

  const capa = document.createElement("div");
  capa.className = "jg-modal-capa jg-th-capa jg-tn-capa";
  capa.id = "jgTiendaNv";
  capa.innerHTML = `
    <div class="jg-th jg-tn" role="dialog" aria-modal="true" aria-labelledby="tnTit">
      <div class="jg-th-cielo tn-cielo" aria-hidden="true"><i class="tn-aurora"></i>${nieve(26)}</div>
      ${guirnalda(30)}
      <div class="jg-th-xw"><button type="button" class="jg-th-x" aria-label="Cerrar" title="Cerrar">✕</button></div>
      <header class="jg-th-cab">
        <div class="jg-th-cab-tx">
          <span class="jg-th-sello">🎄 Edición limitada · <span data-tn-noche>${esc(paraNochebuena(Date.now()))}</span></span>
          <h2 id="tnTit" class="jg-th-tit">Tienda de Navidad</h2>
          <p class="jg-th-lema">Cómpratelo o <b>regálaselo a alguien</b>: lo que compres es para siempre; lo que no, se derrite el 26.</p>
        </div>
        <div class="jg-th-reloj" aria-label="Tiempo para que cierre"><small class="jg-th-reloj-t">Cierra en</small><span><b data-r="d">0</b><small>días</small></span><span><b data-r="h">0</b><small>h</small></span><span><b data-r="m">0</b><small>min</small></span><span><b data-r="s">0</b><small>seg</small></span></div>
      </header>
      <div class="jg-th-cuerpo">
        <section class="jg-th-probador" aria-label="Probador"></section>
        <section class="jg-th-cat" aria-label="Catálogo"></section>
      </div>
    </div>`;
  const $ = s => capa.querySelector(s);

  /* ---- el estado que se ve ---- */
  const yo = () => ctx.yo() || yo0;
  /* Lo escrito en `tienda/<yo>` tal cual, haya valido o no. */
  const escrito = () => { const u = yo(); return (u && D && D.tienda && D.tienda[u.uid]) || {}; };
  /* Lo comprado aquí que todavía no llegó en los datos. Una vez que llega,
     manda la economía: si no lo aceptó, no es tuyo, aunque se haya escrito.
     (Darlo por tuyo para siempre dejaba ponerse un marco que al recargar
     desaparecía.) */
  const aquiVivo = () => { const w = escrito(); return Object.fromEntries(Object.entries(aqui).filter(([k]) => !w[k])); };
  /* ¿Está frenada mi cuenta? (un gasto anterior sin fondos: lo que compre
     después no vale hasta que gane lo que falta). */
  const cuenta = () => (D && ctx.cuenta ? ctx.cuenta(D) : null);
  /* Escrito pero no aceptado por la economía. */
  const sinValer = k => {
    const u = yo();
    if (!u || !D || !escrito()[k]) return false;
    const c = (D.compras || D.tienda || {})[u.uid];
    return !(c && c[k]);
  };
  const frenadaTxt = c => `Antes hubo un gasto que se quedó sin fondos, y hasta que ganes ${miles(Math.max(0, (c && c.falta) || 0))} monedas más, nada de lo que compres después cuenta (lo ves en la página de monedas).`;
  const est = () => {
    const u = yo();
    if (!u || !D) return null;
    const e = estadisticas(u.uid, D);
    return Object.assign({}, e, { compras: Object.assign({}, e.compras, aquiVivo()) });
  };
  const tiene = (e, id) => {
    const it = itemDe(id);
    return !!(it && e && requisito(it, e).ok);
  };
  /* Las compras de todos con lo de aquí: lo mío, y lo que regalé ya puesto
     en la cuenta de quien lo recibe (como hará la economía). */
  const todas = () => {
    const c = Object.assign({}, (D && (D.compras || D.tienda)) || {}), u = yo();
    if (u) {
      const vivo = aquiVivo();
      c[u.uid] = Object.assign({}, c[u.uid], vivo);
      for (const k of Object.keys(vivo)) {
        const r = leeRegalo(k);
        if (r) c[r.para] = Object.assign({}, c[r.para], { [r.id]: c[r.para] && c[r.para][r.id] || vivo[k] });
      }
    }
    return c;
  };
  const saldo = () => {
    if (!D || !yo()) return null;
    const s = ctx.saldo(D);
    if (s == null) return null;
    const base = estadisticas(yo().uid, D).compras || {};
    const vivo = aquiVivo();
    return s - Object.keys(vivo).filter(k => !base[k]).reduce((t, k) => t + vivo[k].p, 0);
  };
  const cuantos = id => D ? edicion(id, "", todas()).total : null;
  const numero = id => yo() && D ? edicion(id, yo().uid, todas()).n : 0;
  const puesto = tipo => {
    if (puestoAqui[tipo]) return puestoAqui[tipo];
    const p = ctx.perfil() || {};
    return p[tipo] || (tipo === "marco" ? "anillo" : "color");
  };
  /* A quién se le puede regalar: todos los que salen en la economía menos yo. */
  const gente = () => {
    if (!D || !ctx.conocidos) return [];
    const u = yo();
    return ctx.conocidos(D).filter(x => x && x.uid && (!u || x.uid !== u.uid) && x.nombre);
  };
  const nombreDe = uid => { const x = D && ctx.conocidos ? ctx.conocidos(D).find(p => p.uid === uid) : null; return x ? x.nombre : "Alguien"; };
  /* ¿Ya lo tiene esa persona (o ya se lo regalé yo)? */
  const loTiene = (uid, id) => { const l = todas()[uid]; return !!(l && l[id]); };
  const yaSeLoRegale = (uid, id) => !!todas()[(yo() || {}).uid || ""]?.[claveRegalo(id, uid)];

  /* ---- pintar ---- */
  function arte(it, tam) {
    const u = yo() || { nombre: "?", foto: "", color: "#dc2626" };
    if (tipoDe(it.id) === "marco") return avatarMarco(u.foto, u.nombre, u.color, it.id, tam);
    return `<span class="jg-th-muestra" style="background:${esc(it.css(u.color))}">${capaFondo(it)}</span>`;
  }
  function tarjeta(it, e) {
    const rz = rarezaNv(it.id), pr = premio(it.id), mio = tiene(e, it.id), lleva = mio && puesto(tipoDe(it.id)) === it.id;
    const r = e ? requisito(it, e) : null;
    const pie = lleva ? `<span class="jg-th-it-p tuyo">✓ Puesto</span>`
      : mio ? `<span class="jg-th-it-p tuyo">✓ Tuyo</span>`
      : pr ? `<span class="jg-th-it-p">🎁 ${pr.por === "regalos" ? `Regala ${pr.n}` : `Con ${pr.n} artículos`}</span>`
      : sinValer(it.id) ? `<span class="jg-th-it-p">⏳ Sin valer aún</span>`
      : `<span class="jg-th-it-p">${MONEDA} ${miles(precioDe(it.id))}</span>`;
    const t = cuantos(it.id), n = mio ? numero(it.id) : 0;
    const quien = t == null ? "" : mio && n ? `<small class="jg-th-it-q tuyo">Tu edición: n.º ${n}</small>`
      : `<small class="jg-th-it-q">${t ? `👥 Lo ${t === 1 ? "tiene 1 persona" : `tienen ${t}`}` : "✨ Nadie lo tiene aún"}</small>`;
    return `<button type="button" class="jg-th-it ${tipoDe(it.id)} ${rz ? "r-" + rz : "r-premio"}${sel === it.id ? " sel" : ""}${mio ? " mio" : ""}${r && r.agotado ? " agotado" : ""}" data-th-it="${it.id}" aria-pressed="${sel === it.id}">
      <span class="jg-th-it-arte">${arte(it, 58)}</span>
      <span class="jg-th-it-rz">${rz ? esc(RAREZAS_NV[rz].n) : "Premio secreto"}</span>
      <b class="jg-th-it-n">${esc(it.n)}</b>${pie}${quien}</button>`;
  }
  /* El panel de regalar: buscar a alguien, elegirlo y confirmar. */
  function regalo(e, s, precio) {
    const it = itemDe(sel);
    if (paso === "regalo-ok" && para) {
      const nom = nombreDe(para);
      if (s == null) return `<button type="button" class="jg-th-comprar" disabled>Contando tus monedas…</button>`;
      if (s < precio) return `<button type="button" class="jg-th-comprar falta" disabled>Te faltan ${MONEDA} ${miles(precio - s)}</button><button type="button" class="jg-th-no" data-tn-cancela>Volver</button>`;
      return `<div class="jg-tn-para">🎁 Para <b translate="no">${esc(nom)}</b></div>
        <button type="button" class="jg-th-comprar seguro" data-tn-regala${ocupado ? " disabled" : ""}>${ocupado ? "Envolviendo…" : `Sí, regalar por ${MONEDA} ${miles(precio)}`}</button>
        <button type="button" class="jg-th-no" data-tn-otro>Elegir a otra persona</button>
        <p class="jg-th-nota">Le llegará envuelto, con tu nombre, y lo abrirá la próxima vez que entre. Te quedarán ${MONEDA} ${miles(s - precio)}.</p>`;
    }
    const q = busca.trim().toLowerCase();
    return `<div class="jg-tn-dest">
        <div class="jg-tn-dest-t"><b>¿A quién le regalas «${esc(it.n)}»?</b><button type="button" class="jg-th-no" data-tn-cancela>Cancelar</button></div>
        <input type="search" class="jg-tn-busca" placeholder="Busca por nombre…" value="${esc(busca)}" aria-label="Buscar a quién regalar" autocomplete="off">
        <div class="jg-tn-dest-lista" role="listbox">${listaGente(q)}</div>
      </div>`;
  }
  function listaGente(q) {
    if (!D) return `<p class="jg-th-nota">Cargando a la gente del salón…</p>`;
    const l = gente().filter(x => !q || x.nombre.toLowerCase().includes(q))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (!l.length) return `<p class="jg-th-nota">${q ? "Nadie con ese nombre." : "Todavía no hay a quién regalarle."}</p>`;
    return l.slice(0, 60).map(x => {
      const ya = loTiene(x.uid, sel), mio = yaSeLoRegale(x.uid, sel);
      return `<button type="button" class="jg-tn-per${ya ? " ya" : ""}" data-tn-para="${esc(x.uid)}"${ya ? " disabled" : ""}>
        ${avatarMarco(x.foto || "", x.nombre, x.color || "#0d9488", "anillo", 30)}
        <b translate="no">${esc(x.nombre)}</b><small>${mio ? "🎁 Se lo regalaste" : ya ? "Ya lo tiene" : "Regalar →"}</small></button>`;
    }).join("");
  }
  function probador(e) {
    const u = yo() || { nombre: "Tú", foto: "", color: "#dc2626" };
    const it = itemDe(sel), tipo = tipoDe(sel), rz = rarezaNv(sel), pr = premio(sel);
    const marco = tipo === "marco" ? sel : (tiene(e, puesto("marco")) || !itemDe(puesto("marco")) ? puesto("marco") : "anillo");
    const fondoId = tipo === "fondo" ? sel : puesto("fondo");
    const fondo = FONDOS.find(f => f.id === fondoId) || FONDOS[0];
    const s = saldo(), mio = tiene(e, sel), precio = precioDe(sel), lleva = mio && puesto(tipo) === sel;
    const abierto = tiendaNavidadAbierta(Date.now());
    let accion, regalar = "";
    if (!yo()) accion = `<button type="button" class="jg-th-comprar" data-th-login>Inicia sesión para comprar o regalar</button>`;
    else if (paso === "regalo" || paso === "regalo-ok") accion = regalo(e, s, precio);
    else {
      if (lleva) accion = `<button type="button" class="jg-th-comprar hecho" disabled>✓ Lo llevas puesto</button>`;
      else if (mio) accion = `<button type="button" class="jg-th-comprar poner" data-th-poner>${tipo === "marco" ? "Ponerme este marco" : "Poner este fondo"}</button>`;
      else if (pr) {
        const k = pr.por === "regalos" ? regalosHechos(e && e.compras) : coleccionNavidad(e && e.compras);
        accion = `<div class="jg-th-premio-txt">🎁 No se vende: se gana ${pr.por === "regalos" ? `<b>regalando ${pr.n}</b> artículos de esta tienda a otras personas. Llevas <b>${k}</b>.` : `teniendo <b>${pr.n}</b> artículos de esta tienda (los regalados a ti cuentan). Llevas <b>${k}</b>.`}</div>`;
      } else if (sinValer(sel)) {
        const c = cuenta();
        accion = `<div class="jg-th-premio-txt jg-tn-sinvaler">⏳ Tu compra de «${esc(it.n)}» está guardada, pero ${c && c.parada ? `todavía no vale. ${esc(frenadaTxt(c))} No hace falta volver a comprarla: cuando ganes lo que falta, vale sola y se cobra entonces.` : "la economía todavía no la cuenta. Recarga la página; si sigue así, avísanos en Informes (⚑) y no la vuelvas a comprar."}</div>`;
      } else if (s == null) accion = `<button type="button" class="jg-th-comprar" disabled>Contando tus monedas…</button>`;
      else if ((cuenta() || {}).parada) accion = `<button type="button" class="jg-th-comprar falta" disabled>Tu cuenta está frenada</button><p class="jg-th-nota">${esc(frenadaTxt(cuenta()))} Si compras ahora, no valdría.</p>`;
      else if (s < precio) accion = `<button type="button" class="jg-th-comprar falta" disabled>Te faltan ${MONEDA} ${miles(precio - s)}</button><p class="jg-th-nota">Juega en el salón, reclama tu recompensa diaria y vuelve: cierra en ${esc(quedaCorto(Date.now()))}. O pídeselo a alguien de regalo 😉</p>`;
      else if (paso === "confirma") accion = `<button type="button" class="jg-th-comprar seguro" data-th-si>Sí, comprar por ${MONEDA} ${miles(precio)}</button><button type="button" class="jg-th-no" data-th-no>No, todavía no</button><p class="jg-th-nota">Te quedarán ${MONEDA} ${miles(s - precio)}. Es para siempre.</p>`;
      else accion = `<button type="button" class="jg-th-comprar" data-th-comprar${ocupado ? " disabled" : ""}>${ocupado ? "Comprando…" : `Comprar por ${MONEDA} ${miles(precio)}`}</button>`;
      if (!pr && abierto && !(cuenta() || {}).parada) {
        const k = regalosHechos(e && e.compras), env = premio("envuelto");
        regalar = `<button type="button" class="jg-tn-regalar" data-tn-regalar>🎁 Regalárselo a alguien</button>
          <small class="jg-tn-regalar-n">${k >= env.n ? "✓ Ya ganaste «Envuelto para regalo»" : `Regala ${env.n - k} más y ganas el marco «Envuelto para regalo»`}</small>`;
      }
    }
    return `
      <div class="jg-th-esc${fondo.oscuro ? " oscuro" : ""}" style="background:${esc(fondo.css(u.color))}">${capaFondo(fondo)}
        <div class="jg-th-esc-yo">${avatarMarco(u.foto, u.nombre, u.color, marco, 84)}<b translate="no">${esc(u.nombre)}</b></div>
        <span class="jg-th-esc-et">Así te verían</span>
      </div>
      <div class="jg-th-ficha ${rz ? "r-" + rz : "r-premio"}">
        <span class="jg-th-it-rz">${rz ? esc(RAREZAS_NV[rz].n) : "Premio secreto"} · ${tipo}</span>
        <h3>${esc(it.n)}</h3>
        ${paso.startsWith("regalo") || sinValer(sel) ? "" : escasez(sel, mio)}
        ${accion}
        ${regalar}
        ${error ? `<p class="jg-th-err" role="alert">${esc(error)}</p>` : ""}
      </div>
      <div class="jg-th-saldo">${yo() ? `Tu saldo <b>${MONEDA} ${s == null ? "…" : miles(s)}</b>` : "Inicia sesión para ver tu saldo"}</div>
      ${coleccion(e)}`;
  }
  function escasez(id, mio) {
    const t = cuantos(id);
    if (t == null) return "";
    if (mio) { const n = numero(id); return n ? `<p class="jg-th-escasez tuyo">🏅 Tienes la edición <b>n.º ${n}</b> de ${t}. Nadie más tendrá ese número.</p>` : ""; }
    if (premio(id)) return `<p class="jg-th-escasez">👥 ${t ? `Solo ${t} ${t === 1 ? "persona lo ha ganado" : "personas lo han ganado"}.` : "Nadie lo ha ganado todavía."}</p>`;
    return `<p class="jg-th-escasez">${t ? `👥 Solo <b>${t}</b> ${t === 1 ? "persona lo tiene" : "personas lo tienen"}. Serías la edición <b>n.º ${t + 1}</b>.` : `✨ Nadie lo tiene todavía: serías la edición <b>n.º 1</b>.`}</p>`;
  }
  function coleccion(e) {
    const k = coleccionNavidad(e && e.compras), total = Object.keys(NAVIDAD).length;
    const g = regalosHechos(e && e.compras);
    const metas = PREMIOS_NAVIDAD.map(p => {
      const it = itemDe(p.id), v = p.por === "regalos" ? g : k, ok = v >= p.n;
      return `<button type="button" class="jg-th-meta${ok ? " ok" : ""}" data-th-it="${p.id}">
        <span class="jg-th-meta-arte">${arte(it, 34)}</span><small>${ok ? "✓ " : ""}${p.por === "regalos" ? `Regala ${p.n}` : p.n} · ${esc(it.n)}</small></button>`;
    }).join("");
    return `<div class="jg-th-col">
      <div class="jg-th-col-t"><b>Colección de Navidad</b><span>${k} de ${total}</span></div>
      <div class="jg-th-col-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${k}">
        <i style="width:${(k / total * 100).toFixed(1)}%"></i>
        ${Array.from({ length: total }, (_, i) => `<span class="${i < k ? "on" : ""}" style="left:${((i + 1) / total * 100).toFixed(1)}%"></span>`).join("")}
      </div>
      <div class="jg-th-metas">${metas}</div>
    </div>`;
  }
  /* El árbol: un adorno por artículo, la estrella con los trece, y los
     regalos debajo. Los adornos son HTML (brillan con opacidad). */
  function arbol(e) {
    const ids = [...marcosNv(), ...fondosNv()].sort(porRareza).map(it => it.id);
    const compras = (e && e.compras) || {}, u = yo();
    const k = coleccionNavidad(compras), total = ids.length, estrella = k >= total;
    const adornos = ids.map((id, i) => {
      const [x, y] = SITIOS[i], it = itemDe(id), si = !!compras[id];
      return `<button type="button" class="tn-adorno r-${rarezaNv(id)}${si ? " on" : ""}${sel === id ? " sel" : ""}" data-th-it="${id}" style="left:${x}%;top:${y}%;--i:${i % 5}" title="${esc(it.n)}${si ? " · tuyo" : ""}"><span>${ICONO[id]}</span></button>`;
    }).join("");
    const todo = todas(), mias = u ? todo[u.uid] || {} : {};
    const hechos = Object.keys(mias).map(leeRegalo).filter(Boolean);
    const recibidos = u ? Object.entries(regalosRecibidos(u.uid, todo)) : [];
    const cajas = [
      ...recibidos.map(([id, r]) => ({ id, txt: `De ${nombreDe(r.de)}`, de: true })),
      ...hechos.map(r => ({ id: r.id, txt: `Para ${nombreDe(r.para)}` }))
    ].slice(0, 10).map((c, i) => `<span class="tn-caja${c.de ? " de" : ""}" style="--c:${COLORES[i % COLORES.length]}" title="${esc(c.txt)} · ${esc(itemDe(c.id).n)}"><i>${ICONO[c.id]}</i><small translate="no">${esc(c.txt)}</small></span>`).join("");
    return `<div class="jg-tn-arbol">
        <div class="tn-arbol${estrella ? " lleno" : ""}">
          <i class="tn-estrella${estrella ? " on" : ""}" aria-hidden="true">★</i>
          ${ARBOL}${adornos}
        </div>
        <div class="tn-arbol-tx">
          <h3>Tu árbol de Navidad</h3>
          <p>Cada artículo de la tienda es un adorno: se enciende cuando es tuyo, <b>comprado o regalado</b>. Con los ${total} se enciende la estrella y ganas <b>«${esc(itemDe("nochebuena").n)}»</b>.</p>
          <div class="tn-arbol-cuenta"><b>${k}</b><span>de ${total} adornos encendidos</span></div>
          <p class="tn-arbol-sub">${!u ? "Inicia sesión para decorar tu árbol." : k >= 5 ? "✓ Con 5 ya ganaste «Ángel de Navidad»." : `Te faltan ${5 - k} para el «Ángel de Navidad».`}</p>
          <div class="tn-cajas">${cajas || `<small class="tn-cajas-nada">Aquí abajo irán los regalos que hagas y los que te lleguen.</small>`}</div>
        </div>
      </div>`;
  }
  function catalogo(e) {
    const P = [["marcos", "Marcos", marcosNv(), "se animan alrededor de tu foto"], ["fondos", "Fondos", fondosNv(), "la escena de tu tarjeta y tu perfil"],
      ["premios", "🎁 Premios", PREMIOS_NAVIDAD.map(p => itemDe(p.id)), "no se venden: se ganan"], ["arbol", "🎄 Tu árbol", null, "tu colección"]];
    const [, , lista, nota] = P.find(p => p[0] === pestana);
    const tabs = `<div class="jg-th-tabs" role="tablist">${P.map(([k, t, l]) => `<button type="button" role="tab" data-th-tab="${k}" aria-selected="${k === pestana}">${t}${l ? ` <small>${l.length}</small>` : ""}</button>`).join("")}<span class="jg-th-tabs-n">${esc(nota)}</span></div>`;
    if (!lista) return tabs + arbol(e);
    return tabs + `<div class="jg-th-rej${lista.length < 4 ? " pocos" : ""}">${lista.map(it => tarjeta(it, e)).join("")}</div>` +
      `<p class="jg-th-pie">${ORDEN_RZ.slice().reverse().map(r => `<span class="jg-th-rz r-${r}">${esc(RAREZAS_NV[r].n)} · ${MONEDA} ${miles(RAREZAS_NV[r].p)}</span>`).join(" ")}</p>`;
  }
  function pinta(forzar) {
    const e = est(), s = saldo();
    const t = D ? [...marcosNv(), ...fondosNv()].map(it => cuantos(it.id)).concat(PREMIOS_NAVIDAD.map(p => cuantos(p.id))) : null;
    const u = yo(), gl = paso === "regalo" ? gente().map(x => x.uid + x.nombre).join() : "";
    const f = JSON.stringify([sel, pestana, paso, para, error, ocupado, s, u ? [u.nombre, u.color, String(u.foto || "").length, String(u.foto || "").slice(-24)] : null, e ? Object.keys(e.compras || {}).sort() : null, puesto("marco"), puesto("fondo"), t, gl, D && Object.keys((D.compras || D.tienda) || {}).length, cuenta(), Object.keys(escrito()).sort()]);
    if (!forzar && f === firma) return;
    firma = f;
    /* Si se está escribiendo en el buscador, se conserva el foco. */
    const enfoco = document.activeElement && document.activeElement.classList.contains("jg-tn-busca");
    $(".jg-th-probador").innerHTML = probador(e);
    $(".jg-th-cat").innerHTML = catalogo(e);
    if (enfoco) { const i = $(".jg-tn-busca"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
    revisaSobres();
  }
  function reloj() {
    const q = queda(Date.now());
    for (const k of ["d", "h", "m", "s"]) {
      const b = capa.querySelector(`[data-r="${k}"]`), v = k === "d" ? String(q[k]) : String(q[k]).padStart(2, "0");
      if (b && b.textContent !== v) b.textContent = v;
    }
    refrescaCuentas(capa);
    if (paso === "confirma" && Date.now() > confirmaHasta) { paso = ""; pinta(); }
    if (!q.ms && !error) { error = "La tienda de Navidad cerró."; pinta(); }
  }

  /* ---- abrir los regalos recibidos ---- */
  function revisaSobres() {
    const u = yo();
    if (sobre || !u || !D || fiesta) return;
    const p = pendientesDe(u.uid, D.compras || D.tienda, abiertos(u.uid))[0];
    if (p) muestraSobre(p);
  }
  function muestraSobre(p) {
    const it = itemDe(p.id), u = yo();
    if (!it || !u) { if (u) marcaAbierto(u.uid, p.id); return; }
    const rz = rarezaNv(p.id);
    sobre = document.createElement("div");
    sobre.className = "jg-tn-sobre";
    sobre.setAttribute("role", "dialog");
    sobre.setAttribute("aria-label", "Te llegó un regalo");
    sobre.innerHTML = `<div class="tn-sobre-c">
        <small class="tn-sobre-de">🎁 ¡Te llegó un regalo!</small>
        <b class="tn-sobre-quien">De parte de <span translate="no">${esc(nombreDe(p.de))}</span></b>
        <button type="button" class="tn-paquete" data-tn-abre aria-label="Abrir el regalo">
          <i class="tn-paq-tapa"></i><i class="tn-paq-caja"></i><i class="tn-paq-lazo"></i>
          <span class="tn-paq-dentro">${arte(it, 110)}</span>
        </button>
        <span class="tn-sobre-hint">Toca el regalo para abrirlo</span>
        <div class="tn-sobre-res">
          <span class="jg-th-it-rz r-${rz}" style="--rz:${rz === "mitico" ? "#fb7185" : rz === "legendario" ? "#fbbf24" : rz === "epico" ? "#c084fc" : "#60a5fa"}">${esc(RAREZAS_NV[rz].n)} · ${tipoDe(p.id)}</span>
          <strong>${esc(it.n)}</strong>
          <div class="tn-sobre-bts"><button type="button" class="jg-th-comprar poner" data-tn-ponlo="${p.id}">${tipoDe(p.id) === "marco" ? "Ponérmelo ya" : "Ponerlo ya"}</button><button type="button" class="jg-th-no" data-tn-sigue>Seguir mirando</button></div>
        </div>
      </div>`;
    sobre._id = p.id;
    capa.appendChild(sobre);
    if (ctx.suena) ctx.suena("entra");
  }
  function abreSobre() {
    if (!sobre || sobre.classList.contains("abierto")) return;
    sobre.classList.add("abierto");
    marcaAbierto(yo().uid, sobre._id);
    const ps = ["❄️", "✨", "⭐", "🎉", "❤️", "💚"];
    sobre.insertAdjacentHTML("beforeend", Array.from({ length: 18 }, (_, i) => `<i class="tn-chispa" style="--a:${(i * 20)}deg;--d:${22 + (i * 5) % 14}vmin;--r:${(i % 2 ? 1 : -1) * (90 + i * 13)}deg;--t:${(.03 * (i % 6)).toFixed(2)}s">${ps[i % ps.length]}</i>`).join(""));
    if (ctx.suena) ctx.suena("cobra");
  }
  function cierraSobre() {
    if (!sobre) return;
    const s = sobre;
    if (!s.classList.contains("abierto")) marcaAbierto(yo().uid, s._id);
    sobre = null;
    s.classList.add("fuera");
    setTimeout(() => { s.remove(); revisaSobres(); }, 300);
  }

  /* ---- la fiesta de la compra ---- */
  function celebra(it, gano, n, paraQuien) {
    if (fiesta) fiesta.remove();
    const PIEZAS = ["🎄", "❄️", "🎁", "⭐", "🔔", "🦌", "🍪", "✨", "🧦", "☃️"];
    fiesta = document.createElement("div");
    fiesta.className = "jg-th-fiesta jg-tn-fiesta";
    fiesta.setAttribute("aria-live", "polite");
    fiesta.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="--a:${(i * 360 / 26).toFixed(0)}deg;--d:${(26 + (i * 7) % 18)}vmin;--r:${(i % 2 ? 1 : -1) * (120 + i * 17)}deg;--t:${(.05 * (i % 5)).toFixed(2)}s">${PIEZAS[i % PIEZAS.length]}</i>`).join("") +
      `<div class="jg-th-fiesta-c"><span>${arte(it, 92)}</span><b>${paraQuien ? "¡Regalo enviado!" : "¡Es tuyo!"}</b><small>${esc(it.n)}${paraQuien ? ` · para <span translate="no">${esc(paraQuien)}</span>` : ""}</small>${n ? `<strong>Edición n.º ${n}</strong>` : ""}` +
      (gano ? `<em>🎁 ¡Y desbloqueaste «${esc(gano.n)}», el premio secreto!</em>` : "") + `</div>`;
    capa.appendChild(fiesta);
    const f = fiesta, dura = gano ? 3600 : 2400;
    setTimeout(() => { if (f.parentNode) f.classList.add("fuera"); }, dura);
    setTimeout(() => { if (f.parentNode) f.remove(); if (fiesta === f) fiesta = null; revisaSobres(); }, dura + 500);
  }

  async function compra(destino) {
    const it = itemDe(sel), s = saldo(), precio = precioDe(sel);
    if (ocupado || !it || premio(sel)) return;
    if (!tiendaNavidadAbierta(Date.now())) { error = "La tienda de Navidad ya cerró."; pinta(); return; }
    if (s == null || s < precio) { paso = ""; pinta(); return; }
    if (destino && loTiene(destino, sel)) { error = "Esa persona ya lo tiene."; paso = "regalo"; para = ""; pinta(); return; }
    const id = sel, k = destino ? claveRegalo(id, destino) : id, e0 = est() || {};
    /* Cada artículo se escribe una sola vez (la regla): una compra que no
       valdría gasta esa vez, y una segunda siempre la rechaza Firebase. */
    const c = cuenta();
    if (c && c.parada) { error = "Tu cuenta está frenada: " + frenadaTxt(c); paso = ""; pinta(); return; }
    if (escrito()[k]) { error = destino ? "Ya se lo regalaste." : "Esa compra ya está guardada: no se puede comprar dos veces."; paso = ""; pinta(); return; }
    const antesCol = coleccionNavidad(e0.compras), antesReg = regalosHechos(e0.compras);
    ocupado = true; error = ""; pinta();
    try {
      await ctx.comprar(k, precio);
      aqui[k] = { p: precio };
      ocupado = false; paso = ""; para = ""; busca = "";
      pinta();
      const p = destino
        ? PREMIOS_NAVIDAD.find(x => x.por === "regalos" && antesReg < x.n && antesReg + 1 >= x.n)
        : PREMIOS_NAVIDAD.find(x => x.por === "coleccion" && antesCol < x.n && antesCol + 1 >= x.n);
      celebra(it, p ? itemDe(p.id) : null, destino ? 0 : numero(id), destino ? nombreDe(destino) : "");
      if (ctx.suena) ctx.suena("cobra");
    } catch (err) {
      ocupado = false;
      error = (destino ? "No se pudo regalar: " : "No se pudo comprar: ") + (err && (err.code || err.message) ? String(err.code || err.message) : String(err));
      pinta();
    }
  }
  async function pon(tipo, id) {
    if (ocupado) return;
    ocupado = true; error = ""; pinta();
    try {
      await ctx.equipar(tipo, id);
      puestoAqui[tipo] = id;
      if (ctx.suena) ctx.suena("gana");
    } catch (err) {
      error = "No se pudo guardar: " + (err && (err.code || err.message) ? String(err.code || err.message) : String(err));
    }
    ocupado = false; pinta();
  }

  capa.addEventListener("click", ev => {
    const t = ev.target;
    if (sobre) {
      if (t.closest("[data-tn-abre]")) { abreSobre(); return; }
      const pl = t.closest("[data-tn-ponlo]");
      if (pl) { const id = pl.getAttribute("data-tn-ponlo"); sel = id; pestana = tipoDe(id) === "fondo" ? "fondos" : "marcos"; cierraSobre(); pon(tipoDe(id), id); return; }
      if (t.closest("[data-tn-sigue]")) { cierraSobre(); return; }
      return;
    }
    if (t === capa || t.closest(".jg-th-x")) { cierra(); return; }
    const tab = t.closest("[data-th-tab]");
    if (tab) { pestana = tab.getAttribute("data-th-tab"); pinta(); return; }
    const it = t.closest("[data-th-it]");
    if (it) {
      const id = it.getAttribute("data-th-it");
      if (id !== sel) {
        sel = id; paso = ""; error = ""; para = "";
        if (pestana !== "arbol") pestana = premio(id) ? "premios" : tipoDe(id) === "fondo" ? "fondos" : "marcos";
        pinta(); if (ctx.suena) ctx.suena("clic");
      }
      if (matchMedia("(max-width: 760px)").matches) $(".jg-th-probador").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (t.closest("[data-th-comprar]")) { paso = "confirma"; confirmaHasta = Date.now() + 8000; error = ""; pinta(); return; }
    if (t.closest("[data-th-no]")) { paso = ""; pinta(); return; }
    if (t.closest("[data-th-si]")) { compra(""); return; }
    if (t.closest("[data-th-poner]")) { pon(tipoDe(sel), sel); return; }
    if (t.closest("[data-th-login]")) { cierra(); ctx.login(); return; }
    if (t.closest("[data-tn-regalar]")) { paso = "regalo"; para = ""; error = ""; pinta(); setTimeout(() => { const i = $(".jg-tn-busca"); if (i && !matchMedia("(pointer: coarse)").matches) i.focus(); }, 30); return; }
    if (t.closest("[data-tn-cancela]")) { paso = ""; para = ""; busca = ""; pinta(); return; }
    if (t.closest("[data-tn-otro]")) { paso = "regalo"; para = ""; pinta(); return; }
    const pp = t.closest("[data-tn-para]");
    if (pp && !pp.disabled) { para = pp.getAttribute("data-tn-para"); paso = "regalo-ok"; error = ""; pinta(); if (ctx.suena) ctx.suena("clic"); return; }
    if (t.closest("[data-tn-regala]")) { compra(para); return; }
  });
  capa.addEventListener("input", ev => {
    if (!ev.target.classList.contains("jg-tn-busca")) return;
    busca = ev.target.value;
    const l = $(".jg-tn-dest-lista");
    if (l) l.innerHTML = listaGente(busca.trim().toLowerCase());
  });
  const tecla = ev => {
    if (ev.key !== "Escape") return;
    if (sobre) cierraSobre();
    else if (paso.startsWith("regalo")) { paso = ""; para = ""; pinta(); }
    else cierra();
  };
  document.addEventListener("keydown", tecla);

  const off = ctx.datos ? ctx.datos(d => { D = d; pinta(); }) : null;
  const intervalo = setInterval(() => { reloj(); pinta(); }, 1000);
  function cierra() {
    if (abierta !== cierra) return;
    abierta = null;
    clearInterval(intervalo);
    document.removeEventListener("keydown", tecla);
    if (typeof off === "function") { try { off(); } catch (e) {} }
    capa.classList.add("cierra");
    setTimeout(() => capa.remove(), 220);
  }
  abierta = cierra;

  pinta(true); reloj();
  document.body.appendChild(capa);
  setTimeout(() => { try { $(".jg-th-x").focus({ preventScroll: true }); } catch (e) {} }, 40);
  if (ctx.suena) ctx.suena("entra");
  return cierra;
}
