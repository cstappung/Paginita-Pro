# La Corona (desde los 10.000 m, última zona de «Sin fin»)

Contrato común: `../ZONAS.md`. Aquí solo lo propio.

| Qué | Dónde |
|---|---|
| Ficha, textos, sonidos | `corona.zona.js` |
| Reglas (determinista, sin `sin/cos/hypot`) | `corona.motor.js` |
| 12 tramos y sus espejos (`-e`) | `corona.tramos.js` |
| Lo que el robot de los tests no sabe | `corona.robot.js` |
| Pantalla | `S/zonas/corona.js` y `S/zonas/corona/{luz,cielo,piezas,efectos,rivales,sonidos}.js` |
| Modelos | `colabtex/filo3d/combate/corona.py` |
| Sonido | `../audio/fuente/corona.py` → `corona.mp3` + `corona.json` |
| Tests | `colabtex/tests/filo-zona-corona.test.cjs` |

## La mecánica: darse vuelta

- Saltar y, en el aire, saltar otra vez: se cae hacia el techo. Una vez por salto
  (`cor.q`); la devuelven pisar, un muro o matar.
- **No se invierte la gravedad: se gira el mundo** media vuelta en torno al eje z
  (`gira`: x→X−x, y→Y−y, giro→−giro). Así el motor, los golpes y la pistola no saben
  nada. `cor.volt`, `cor.X`, `cor.Y` dicen si está girado. Lo propio (ondas, cortinas)
  vive **derecho**: `derecho(e, r)` da dónde está quien juega ahí.
- Solo se da vuelta si hay dónde caer (`destino`). Si a la velocidad que traía se
  pasaba del borde, `cor.guia` lo acompaña hasta el piso: sin eso, apretar cerca
  de un borde mataba.
- La vuelta ocurre en pasos pares: la mirada se graba en esos.
- `m.inv` = lo que mide un rival que cuelga de cabeza respecto a quien juega (0 si
  no); su `y` es la parte de abajo del cuerpo. No le entra nada salvo su propia bala.
  `enemigos.js` también lo mira, para los rivales de siempre.

## Los rivales (cada uno pide otra cosa)

- **Reflejo** (`R`): dispara desde la otra cara. Darse vuelta lo descoloca ~1 s; si no
  cae, se cambia él.
- **Plomo** (`P`): de frente rebota todo; cerca suyo se salta la mitad y no se puede dar
  vuelta. Muere solo si le caen encima (`m.roto`; también martillazo o tiro desde arriba).
  Su onda se salta desde fuera del campo, o se cruza con impulso.
- **Satélite** (`S`): su estrella persigue pero dobla mal. Cortarla o darse vuelta cerca.
- **Gemelos** (`G`, siempre de a dos, uno por cara): si cae uno, el otro lo levanta en
  3,6 s. Si no hay espacio para la pareja, no hay lazo.
- **Cortinas de luz** (`t.cortinas`): tapan media altura; hay que ir por la otra cara.

## La pantalla

- `ciudad: false`: todo lo dibuja este módulo. `raiz` tiene el mundo derecho y gira con
  el motor; la cámara rueda de vuelta en 0,46 s. Con «inclinación» apagada o modo
  tranquilo no rueda: hay un velo blanco corto.
- Los sombreadores piensan en derecho: `der()` deshace el giro. Una luz nueva usa
  `uSolD`, no la dirección del motor.
- La hora cambia cada 2.500 m (noche, alba, amanecer, día, ocaso, aurora) y después
  vuelve: por eso no se repite pasada la última zona. De día se baja `uLejos`, el brillo
  que separa a los rivales de la noche: si no, se borran contra el cielo claro.
- `cortes.js` va con otra reserva, solo para Reflejo y Gemelo. No le pases la muerte de
  un Plomo o un Satélite: no tiene esos modelos y se cae.
- Dentro de la zona se reemplazan `ctx.mundo.piso/fuerza/espejo/destello`; `ve(false)` los deja.

## Medir

Robot con las tres armas: ~10,5 m/s e inmune no se cae. Sin inmune muere cada 60 a 80 s
a los 20.000 m y cada 15 a 20 s a los 32.000, medido cuando las zonas eran cada
5.000 m: hoy equivale a 10.000 y 16.000 (en la ciudad, a los 1.500, cada
25 a 40 s).
Tras tocar un tramo o una regla, correr el test: cruza los 23 tramos con cada arma.
