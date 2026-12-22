/* PROVISORIO de la Base (dueño: Página): portada, pausa, carga y final. Se
   crea una sola vez, antes del primer nivel. */
export function crea(ctx) {
  const d = document.createElement('div'); d.className = 'menu'; ctx.caja.appendChild(d); const b = (q, t) => `<button type="button" data-q="${q}">${t}</button>`;
  d.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (q) ctx.accion(q.dataset.q, q.dataset.v); });
  return { get abierto() { return !d.hidden; }, esconde() { d.hidden = true; }, carga(p) { const e = d.querySelector('.p'); if (e) e.textContent = Math.round(p * 100) + ' %'; },
    muestra(cual, x = {}) {
      d.hidden = false;
      d.innerHTML = cual === 'carga' ? '<h1>Cargando</h1><p class="p"></p>' : cual === 'falla' ? '<h1>No se pudo cargar</h1><p>Recarga la página para intentarlo de nuevo.</p>'
        : cual === 'lista' ? '<h1>Todo listo</h1>' + b('sigue', 'Correr')
        : cual === 'pausa' ? '<h1>Pausa</h1>' + b('sigue', 'Seguir') + b('reinicia', 'Empezar de nuevo') + b('portada', 'Salir')
        : cual === 'fin' ? `<h1>${(x.ms / 1000).toFixed(2).replace('.', ',')} s</h1><p>Caídas: ${x.muertes}</p>` + b('reinicia', 'Otra vez') + b('portada', 'Salir')
        : '<h1>FILO</h1><p>WASD corre · Espacio salta · clic corta · C se desliza · clic derecho o E, impulso · R empieza de nuevo</p>' + b('juega', 'Jugar');
    } };
}
