/* ---------- apuntar con el dedo en tableros de casillas chicas ----------
   En el teléfono una raya de Cuadritos o una casilla del Súper Gato mide
   menos que la yema: con un toque seco se jugaba la de al lado. Aquí el toque
   ilumina (`.jg-dedo`) lo más cercano que se puede jugar, se corrige
   deslizando sin soltar, y se juega al soltar. Soltar lejos lo anula.
   Solo con html.jg-cel y sin ratón: en el PC manda el clic de siempre.

   `sel`: lo que se puede jugar; `tope(svg)`: a cuántos px deja de valer;
   `suelta(el)`: jugarlo; `caja(el)`: qué medir, si no es el propio nodo. */
export function apuntaDedo(host, { activo, sel, tope, suelta, caja = e => e }) {
  let id = null, en = null, mudo = 0;
  const marca = el => {
    if (el === en) return;
    if (en) en.classList.remove("jg-dedo");
    en = el;
    if (en) en.classList.add("jg-dedo");
  };
  const cerca = ev => {
    const svg = host.querySelector("svg.jg-svg,svg.jg-cr-svg");
    if (!svg) return null;
    let mejor = null, d = tope(svg);
    for (const el of host.querySelectorAll(sel)) {
      const r = caja(el).getBoundingClientRect(), q = Math.hypot(ev.clientX - r.left - r.width / 2, ev.clientY - r.top - r.height / 2);
      if (q < d) { d = q; mejor = el; }
    }
    return mejor;
  };
  const abajo = ev => {
    if (id !== null || ev.pointerType === "mouse" || !document.documentElement.classList.contains("jg-cel")) return;
    if (!ev.target.closest("svg.jg-svg,svg.jg-cr-svg") || !activo()) return;
    id = ev.pointerId; marca(cerca(ev));
  };
  const mueve = ev => { if (ev.pointerId === id) marca(cerca(ev)); };
  const arriba = ev => {
    if (ev.pointerId !== id) return;
    const el = en && en.isConnected ? cerca(ev) : null;
    id = null; marca(null); mudo = Date.now() + 500;
    if (el && activo()) suelta(el);
  };
  const cancela = ev => { if (ev.pointerId === id) { id = null; marca(null); } };
  /* El clic que el navegador fabrica tras el toque repetiría la jugada. */
  const clic = ev => { if (Date.now() < mudo && ev.isTrusted && ev.target.closest("svg")) ev.stopPropagation(); };
  host.addEventListener("pointerdown", abajo);
  host.addEventListener("click", clic, true);
  addEventListener("pointermove", mueve);
  addEventListener("pointerup", arriba);
  addEventListener("pointercancel", cancela);
  return () => {
    host.removeEventListener("pointerdown", abajo);
    host.removeEventListener("click", clic, true);
    removeEventListener("pointermove", mueve);
    removeEventListener("pointerup", arriba);
    removeEventListener("pointercancel", cancela);
  };
}
