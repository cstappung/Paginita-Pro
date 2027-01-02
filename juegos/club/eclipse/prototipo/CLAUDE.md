# PRO HordaBonk · prototipo (partida al estilo HoloCure)

Aparte del juego publicado y sin enlazar desde el salón. Sin récords ni monedas.

- `datos.js` héroes, armas, objetos, fusiones · `poderes.js` armas propias, zonas y
  especiales · `juego.js` bucle, cartas, menús y dibujo. Scripts clásicos, sin build.
- Reglas del diseño: el daño enemigo es por contacto (solo el jefe dibuja avisos,
  en rojo); suelo apagado; tope de 250 enemigos; armas propias solo para su héroe.
- Usa `../heroes.webp` (8 héroes, 768 px de alto cada uno), `../rivales{0,1,2}.webp` y
  `arte/` (recortes que genera `recortar-arte.py`).
