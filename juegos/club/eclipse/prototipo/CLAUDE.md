# PRO HordaBonk · prototipo (partida al estilo HoloCure)

Aparte del juego publicado y sin enlazar desde el salón. Sin récords ni monedas.

- `datos.js` héroes, armas, objetos, fusiones · `poderes.js` armas propias, zonas y
  especiales · `juego.js` bucle, cartas, menús y dibujo. Scripts clásicos, sin build.
- `efectos.js`: sonidos **grabados** reutilizados de BoxHead, Yemas 2 y Pro Kingdoms (nada sintetizado).
- `animaciones.js`: brillos, proyectiles, zonas, muertes y poses del héroe (filas de `heroes.webp`).
- `mapas.js`: **cada mapa se juega distinto** (regla, terreno, enemigos, jefes y encargos). No se cambia
  de mapa en la partida: el récord, las medallas y la marca fantasma son **por mapa**.
- `arsenal.js`: armas, fusiones y habilidades **propias de cada héroe** (según su historia). Ninguna se
  comparte; los objetos y reliquias sí. Arma nueva = `DISPARO[id]` + ficha en `propias()` + ícono.
- `tabla.js`: clasificación top 10 por mapa (menú, final y en vivo). Hoy en `localStorage`; sin rivales inventados.
- `eventos.js`: 2 eventos y 2 enemigos **exclusivos de cada mapa**.
- `variedad.js`: enemigos con truco (`CLASES`), encargos, reliquias y cambio de mapa.
- Reglas del diseño: todo lo que pega se ve venir (aviso rojo o proyectil lento); suelo apagado; tope de 250 enemigos; cada arma es de un solo héroe.
- Usa `../heroes.webp` (8 héroes, 768 px de alto cada uno), `../rivales{0,1,2}.webp` y
  `arte/` (recortes que genera `recortar-arte.py`).
- La partida es **infinita**: el puntaje son las bajas. La dificultad (`aguante`, velocidad,
  daño) crece sin tope. Récords y medallas en `localStorage`; no dan poder (ranking justo).
