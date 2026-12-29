# La Penumbra: «Sin fin», de 15.000 a 20.000 m

Un barrio sin corriente, con luna y sin lluvia. **La mecánica es la luz**: alumbrar
es un arma y también lo que te delata. Contrato general de zonas: `ZONAS.md`.

**El id es `apagon`, pero en pantalla nunca se llama así**: «el Apagón» ya es lo que
persigue por detrás en todo «Sin fin». Para la gente es «La Penumbra».

| Qué | Dónde |
|---|---|
| Ficha (nombre, consejos, sonidos) | `zonas/apagon.zona.js` |
| Los diez tramos, con sus faroles y tableros | `zonas/apagon.tramos.js` |
| Reglas y los tres rivales (números en `P`) | `zonas/apagon.motor.js` |
| Cielo, conos de luz, tablero, humo, cartel «Te ven», sonidos | `S/zonas/apagon.js` |
| Cómo se dibujan y animan los rivales | `S/zonas/apagon-cuerpos.js` |
| El barrio y su luz | `colabtex/filo3d/penumbra.py` (lo llama `hornea.py` si el id es `apagon`) |
| Los modelos | `colabtex/filo3d/combate/{sombra,buho,farsante}.py` |
| Los efectos | `audio/fuente/penumbra.py` → `audio/penumbra.mp3` |

(`S` = `colabtex/src/filo/`.)

## Reglas

- **Luz** (`alumbra`): farol encendido, foco de un búho o destello propio. El
  destello lo hacen el impulso (7,5 m, 0,7 s), el choque de espadas, el disparo,
  el mazazo y el poder.
- **Sombra**: a oscuras es humo y nada la corta. Con luz queda encandilada 1,5 s y
  ahí muere. Las tres armas alumbran, así que las tres pueden. También se la para en
  pleno salto con el tajo a tiempo.
- **Búho**: solo ve a quien está alumbrado (`e.pen.tu`, el cartel «Te ven»). De
  frente se cubre; se entra deslizándose, de un costado, o cruzando a tiempo.
- **Farsante**: a oscuras es uno; con luz son tres. **El de verdad es el único con
  sombra en el piso.** Pegarle a una copia la rompe y no lo mata.
- **Tablero amarillo**: un golpe prende la cuadra (los faroles `fila: true`) y
  encandila a las sombras del tramo; también deja a la vista a quien juega.
- Entran de a poco: sombras desde el comienzo, búhos desde el segundo tramo,
  farsantes desde el cuarto (`salen`).

## No romper

- **Siempre se ve dónde pisar.** La luna alumbra todo el piso, y las orillas y los
  muros para correr llevan pintura verde que brilla sola. Lo oscuro esconde
  rivales, nunca el camino. Si se baja la luna (`luna_fuerza`), mirar los diez tramos.
- Cada tramo tiene un paso a oscuras y uno alumbrado, y quien tiene tablero tiene
  faroles por prender (lo revisa el test).
- Los tramos se hornean **dos veces**: la luz normal y `<id>-<k>f.webp`, la que suman
  los faroles del tablero. Si se mueve un farol o una caja, hornear, `chico.py` y
  `solidos.cjs`.
- Las letras, pantallas y ventanas están muertas a propósito (`uNoche` en
  `materiales.js`). `uNoche`, `uFoco*`, `uFlash*` y el bloque `FILA` valen 0 en las
  demás zonas: no cuestan ni cambian nada ahí.
- No llueve: `mundo.js` esconde lluvia y salpicaduras si la ciudad trae `faroles`
  (también dentro de `espejo()`, que las volvía a mostrar), y la ficha pone `audio.lluvia: 0`.
- La sombra desviada o atravesada usa `m.tapaT` para que no suene a metal.
- `audio.voces` (`'evento:tipo': efecto`) cambia el sonido de un rival de zona; está
  en `sonido.js` y sirve a cualquier zona. Cada rival tiene su timbre: aliento la
  sombra, engranaje el búho, palos de teatro el farsante.
- La figura en el piso del farsante (`piso` en `apagon-cuerpos.js`) cae siempre hacia quien juega, sobre
  un charco de luz que llevan los tres: sin ese charco no se distinguía. Es la única pista: no quitarla.
- La malla del celular trae esquinas sin orientación; `materiales.js` las corrige, o la luz de la luna deja
  manchas negras. Mirar siempre con `c=baja`.
- El robot de los tests alumbra con el impulso antes de cortar; en el aire no gira y
  en la orilla se detiene, o se cae persiguiendo sombras.

## Probarla

`index.html?nivel=sinfin&desde=15000&dpr=1&c=media&inmune&arma=katana&semilla=3`, y
`colabtex/tests/filo-zona-apagon.test.cjs`.



Medido con el robot, 5 carreras de 50 s por arma cerca de los 18.500 m: 4 muertes por
km con katana, 12 con martillo y 9 con pistola (la primera zona a los 3.000 m: 10, 12
y 6). Si faltan cuerpos en `cuerpos`, el juego rellena con vigías: por eso hay 23.
