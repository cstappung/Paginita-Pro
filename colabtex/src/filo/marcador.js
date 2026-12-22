/* PROVISORIO de la Base (dueño: Página): tiempo, velocidad e impulso. */
export function crea(ctx) {
  const d = document.createElement('div'); d.className = 'marcador'; d.hidden = true; d.setAttribute('translate', 'no');
  d.innerHTML = '<i class="mira"></i><strong></strong><span></span><em><u></u></em>'; ctx.caja.appendChild(d); const [t, v, b] = ['strong', 'span', 'u'].map(q => d.querySelector(q));
  return { ve(si) { d.hidden = !si; }, suelta() { d.remove(); },
    cuadro(e) { t.textContent = e.t.toFixed(2).replace('.', ','); v.textContent = Math.round(Math.sqrt(e.vx * e.vx + e.vz * e.vz) * 3.6) + ' km/h'; b.style.transform = `scaleX(${Math.max(0, Math.min(1, e.lento ? e.lentoQ / .9 : 1 - e.dashC / .7))})`; } };
}
