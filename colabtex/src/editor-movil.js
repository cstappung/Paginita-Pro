/* El editor en el celular (ColabTeX y ColabDraw, ≤ 760 px).

   En el PC los paneles van lado a lado; en 360 px de ancho ninguno se podía
   usar. Aquí se ve uno a la vez y se cambia con una barra abajo. Los paneles
   no se desmontan ni se esconden con `display:none` (el lienzo y el PDF miden
   su caja para acomodarse): quedan apilados y el CSS muestra el que dice
   `html[data-panel]`. En el PC este módulo no hace nada que se vea.

   paneles: [{ k, nombre, ic }] · pasos: [[selector, k]] tocar eso lleva a k. */
export function crearEditorMovil({ raiz, paneles, inicial, pasos = [], alCambiar }) {
  const barra = document.createElement("nav");
  barra.className = "em-barra";
  barra.setAttribute("aria-label", "Paneles del editor");
  for (const p of paneles) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.k = p.k;
    b.innerHTML = `<i aria-hidden="true">${p.ic}</i><span>${p.nombre}</span>`;
    b.onclick = () => ve(p.k);
    barra.appendChild(b);
  }
  raiz.appendChild(barra);
  function ve(k) {
    document.documentElement.dataset.panel = k;
    for (const b of barra.children) b.setAttribute("aria-pressed", String(b.dataset.k === k));
    window.dispatchEvent(new Event("resize"));
    if (alCambiar) alCambiar(k);
  }
  raiz.addEventListener("click", e => {
    for (const [sel, k] of pasos) if (e.target.closest && e.target.closest(sel)) { ve(k); return; }
  });
  ve(inicial);
  return { ve };
}
