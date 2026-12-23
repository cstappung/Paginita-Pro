# FILO — las manos, los brazos y las piernas en primera persona

`S/{manos,tacto,piernas,espada}.js`, modelo `J/combate/brazos.*`. Pía pidió dos
veces mejorar esto: antes de tocarlo, mira el juego con la cámara de verdad,
quieta y en movimiento, y compara con lo que había.

## El modelo (`colabtex/filo3d/combate/`)
- `mano/derecha.glb`: malla anatómica «generic-hand» de WebXR Input Profiles,
  licencia MIT (`mano/LICENCIA.md`: el crédito va con ella). La izquierda es su espejo.
- `huesosmano.py`: lee la mano y resuelve los gestos. `agarra` cierra cada
  falange hasta tocar el mango: no escribir esos ángulos a mano. `python
  huesosmano.py` deja `mano/gestos.json`.
- `manos.py` (`rapido` para probar, ~3 min; sin eso, ~15): guante, placas,
  mangas, brazos, piernas y empuñadura → `brazos.*`. Después, `python chico.py
  ../../juegos/club/filo` para el celular. `brazos.py` solo queda
  por la empuñadura.
- El límite entre tela y gamuza es el atributo `claro`, suave por vértice:
  elegir material por cara lo deja dentado.

## `manos.js`: poner una mano
- `crea(M, H)` → `pon(l, p, q, dedos, cel)` con `l` = `DER` o `IZQ`: muñeca en `p`
  (cámara), giro `q` (`orienta(dedos, dorso)`) y una pose de dedos que se acerca a un
  gesto con `hacia(o, l, gesto, k)`. Gestos: `agarre, palma, relajada, puno, borde, roza, tensa`.
- `enMango(l, S, z, rol, p, q)`: la mano en un mango que se mueve con la matriz
  `S`; gira hasta 32° a su alrededor si con eso descansa la muñeca.
- **La muñeca nunca pasa de `TOPE`**: si la pose lo pide, cede el antebrazo. Una pose
  nueva se prueba con `forzada` (más de 1,6 deja el brazo entrando por un lado raro).
- El hombro es fijo (`HOMBRO`) y el brazo llega siempre hasta él: ninguna manga
  muestra su borde.

## Qué hace la izquierda
Siempre en el mango, salvo que tenga algo que tocar (`tacto.js`), en este orden:
borde al trepar o piso al caer fuerte, muro izquierdo, piso al deslizarse, pared que
pasa a menos de 0,8 m, pared de frente. También suelta para el embate, el molinete,
desenvainar y una caída larga. Solo lee `est.cerca`; nada de esto cambia reglas.
- Lo que está lejos o bajo (borde, piso) se toca **sobre la línea de la mirada**: la mano
  va cerca de los ojos y el agua salta en el punto real. Con `ENCIMA` se ve apoyada.
- Sin la sombra bajo la palma (`SOM`) la mano parece flotar.
- `ctx.contacto` = `{ tipo: muro|pared|frente|borde|piso, fuerza }`, para el sonido.
- En el muro derecho, la punta de la hoja se gira hasta el plano del muro y lo raspa.

## Las piernas
Se ven al deslizarse, en la `barrida` y en el `pisoton`. Van al final del índice
(`aparta`) y no se dibujan el resto del tiempo.

## Tajos
El medio de cada uno está atado a `PLANOS` (`cortes.js`). La preparación y el final
se acomodaron para que las dos muñecas descansen: girar el filo alivia más que mover la mano.

## Con la pistola (`pistola.js`, modelo `J/combate/pistola.*`)
- Mismas manos, `tacto.js` y `piernas.js`. `manopistola.py` busca cómo se toma el
  arma con la forma real de las dos cosas y deja `mano/pistola.json`: gestos
  (`gatillo, aprieta, fuera, sosten, carga, empuja`) y el lugar de cada mano
  (`toma`). Si cambia el mango o el gatillo: `manopistola.py`, `pistola.py`, `chico.py`.
- El pulgar derecho solo pasa al lado izquierdo si la mano gira detrás del mango
  (`rol` cerca de −0,75): con menos, queda del mismo lado que los nudillos.
- La izquierda sostiene siempre. Suelta para recargar, tocar algo (`tacto.js`), el
  muro derecho, el impulso y una caída larga; disparando en el suelo no suelta.
- Recarga: se anima el cargador (del cinturón al arma) y la mano va con él. `RECARGA`
  muestra el pie del mango a la izquierda; hacia el otro lado la mano lo tapa todo.
