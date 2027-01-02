/* El «Más» del celular (≤ 720 px, el mismo corte que la barra de abajo en
   juegos.html).

   Antes la barra de abajo tenía ocho pestañas apretadas y, encima, dos
   botones flotantes —la burbuja 💬 del chat general y el ⚑ de informes—
   que tapaban el ▶ de las tarjetas de la columna derecha (ALETEO,
   Atasco…). Ahora:

   - La barra tiene cinco: Jugar, Ranking, Monedas, Mascotas y «Más». Las
     otras (Logros, Casino, Sobres, Mercado) siguen siendo los mismos
     botones `#tab…`, que el CSS esconde de la barra; aquí se copian su
     icono y su nombre, y tocar la ficha llama a su `click()`, así que
     su ruta y su candado de invitado no se duplican.
   - El chat y el ⚑ viven en esa hoja, debajo de las secciones. La pestaña
     «Más» lleva la cuenta roja de lo no leído del chat.
   - Fuera de las vistas de menú (una sala, un juego del club) no hay barra:
     queda solo la burbuja del chat, que en el celular abre esta misma hoja
     sin las secciones (`abre(true)`), con el chat y el ⚑ juntos.

   - Abajo, lo de la cabecera que en 360 px no cabe (modo oscuro, panel,
     «Salir»): también copian el botón original y llaman a su `click()`.

   En el PC nada cambia: «Más» no se ve y los botones flotan como siempre.
   Lo único que tiene que saber de afuera: cómo abrir el chat y el
   formulario de informes. */

const ICONO_CHAT = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor"/></svg>`;

/* ctx: { secciones: ["tabLogros", …], abreChat(), abreInforme("bug"|"idea"),
   urlInformes } */
export function crearMas(ctx) {
  const fondo = document.createElement("div");
  fondo.className = "jg-mas-fondo";
  const hoja = document.createElement("div");
  hoja.className = "jg-mas";
  hoja.setAttribute("role", "dialog");
  hoja.setAttribute("aria-modal", "true");
  hoja.setAttribute("aria-label", "Más");
  hoja.innerHTML = `<div class="jg-mas-cab"><b>Más</b><button type="button" class="jg-mas-cierra" aria-label="Cerrar">×</button></div>
    <div class="jg-mas-secc"></div>
    <div class="jg-mas-ayuda">
      <button type="button" data-mas="chat"><span class="jg-mas-ic jg-mas-ic-chat">${ICONO_CHAT}</span><span><b>Chat general</b><small>Habla con todo el salón.</small></span><b class="jg-cg-n" hidden></b></button>
      <button type="button" data-mas="bug"><span class="jg-mas-ic">⚠</span><span><b>Contar un fallo</b><small>Algo no funciona como debería.</small></span></button>
      <button type="button" data-mas="idea"><span class="jg-mas-ic">💡</span><span><b>Sugerir una mejora</b><small>Algo que falta o se puede hacer mejor.</small></span></button>
      <a href="${ctx.urlInformes || "informes.html"}" target="_blank" rel="noopener">📋 Ver todos los informes</a>
    </div>
    <div class="jg-mas-cuenta"><button type="button" data-de="btnTema"></button><button type="button" data-de="btnAdmin">🛡️ Panel</button><button type="button" data-de="btnLogout">Cerrar sesión</button></div>`;
  document.body.append(fondo, hoja);

  const secc = hoja.querySelector(".jg-mas-secc");
  const nChat = hoja.querySelector("[data-mas=chat] .jg-cg-n");
  const tab = document.getElementById("tabMas");
  const nTab = tab ? tab.querySelector(".jg-cg-n") : null;

  // Una ficha por sección escondida de la barra: su icono y su nombre.
  const fichas = ctx.secciones.map(id => {
    const orig = document.getElementById(id);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "jg-mas-ficha";
    b.dataset.tab = id;
    const ic = orig.querySelector(".tab-i, .jg-moneda");
    if (ic) b.appendChild(ic.cloneNode(true));
    const nom = document.createElement("span");
    nom.textContent = (orig.querySelector(".tab-c") || orig.querySelector(".tab-l")).textContent;
    b.appendChild(nom);
    b.onclick = () => { cierra(); orig.click(); };
    secc.appendChild(b);
    return { b, orig };
  });

  const cuenta = [...hoja.querySelectorAll(".jg-mas-cuenta button")].map(b => {
    const orig = document.getElementById(b.dataset.de);
    b.onclick = () => { if (b.dataset.de !== "btnTema") cierra(); orig.click(); pintaCuenta(); };
    return { b, orig };
  });
  function pintaCuenta() {
    for (const { b, orig } of cuenta) b.hidden = orig.style.display === "none"; // el estilo lo pone mostrar()
    cuenta[0].b.textContent = document.documentElement.dataset.tema === "oscuro" ? "☀ Modo claro" : "☾ Modo oscuro";
  }

  let abierta = false;
  function abre(soloAyuda) {
    // El candado y la sección en curso se copian al abrir: los pone pintaTabs.
    for (const f of fichas) {
      f.b.classList.toggle("bloq", f.orig.classList.contains("bloq"));
      f.b.classList.toggle("on", f.orig.classList.contains("on"));
      if (f.orig.title) f.b.title = f.orig.title; else f.b.removeAttribute("title");
    }
    pintaCuenta();
    abierta = true;
    const h = document.documentElement;
    h.classList.toggle("jg-mas-solo", !!soloAyuda);
    h.classList.add("jg-mas-abierto");
    if (tab) tab.setAttribute("aria-expanded", "true");
    hoja.querySelector(soloAyuda ? "[data-mas=chat]" : ".jg-mas-cierra").focus({ preventScroll: true });
  }
  function cierra() {
    if (!abierta) return;
    abierta = false;
    document.documentElement.classList.remove("jg-mas-abierto", "jg-mas-solo");
    if (tab) tab.setAttribute("aria-expanded", "false");
  }

  fondo.onclick = cierra;
  hoja.querySelector(".jg-mas-cierra").onclick = cierra;
  hoja.querySelector("[data-mas=chat]").onclick = () => { cierra(); ctx.abreChat(); };
  hoja.querySelector("[data-mas=bug]").onclick = () => { cierra(); ctx.abreInforme("bug"); };
  hoja.querySelector("[data-mas=idea]").onclick = () => { cierra(); ctx.abreInforme("idea"); };
  hoja.querySelector("a").onclick = cierra;
  if (tab) tab.onclick = () => (abierta ? cierra() : abre(false));
  const tecla = ev => { if (ev.key === "Escape" && abierta) { ev.preventDefault(); cierra(); } };
  document.addEventListener("keydown", tecla);

  // La cuenta roja del chat, en la pestaña y en la fila del chat.
  function sinLeer(n) {
    const txt = n > 9 ? "9+" : String(n);
    for (const el of [nChat, nTab]) {
      if (!el) continue;
      el.hidden = !n;
      el.textContent = txt;
    }
    if (tab) tab.setAttribute("aria-label", n ? `Más (${n} mensajes sin leer en el chat)` : "Más");
  }

  return { abre, cierra, sinLeer, abierta: () => abierta };
}
