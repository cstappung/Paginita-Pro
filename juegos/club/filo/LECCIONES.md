# Los tres primeros niveles enseñan

Pedido de Pía (23 dic 2026): el 1 enseña lo básico con la espada (`techos1`), el
2 el martillo (`techos2`) y el 3 la pistola (`techos4`). El tren (`techos3`)
quedó cuarto. Los ids no siguen el orden: manda `niveles/indice.js`.

- Una lección es una pista con título: `pista(x, z, r, haz, 'Título')`. La
  tarjeta es `S/leccion.js`; el texto sale de `DICE` ahí o de `ayuda()`.
- Se marca cuando el motor avisa que se hizo (`HECHA`). Una `haz` nueva necesita
  su entrada; `tests/filo-pagina.test.cjs` lo revisa.
- `carga()` antes de la lección del poder: el punto de control lo deja lleno, y
  así el poder siempre se puede probar al llegar.
- Con pistola la tarjeta va al costado (`.lado`): arriba tapaba los blancos.
- Se apagan en Ajustes (`ajustes.lecciones`).
- `trazado.calma` (balas y punterías más lentas) solo está en `techos2`: en los
  otros dos subía las muertes, porque la bala lenta descoloca el corte.
- Las cajas de los niveles no se mueven (la luz está horneada); rivales y
  pistas sí.
- R recarga y **Retroceso** empieza de nuevo: lejos de la mano a propósito, para
  no perder una carrera larga por accidente.
