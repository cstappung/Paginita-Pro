# Fútbol Tapitas (id `tapitas`)

Fútbol de mesa por turnos, como el de Plato: seis tapitas por lado, un tiro
cada uno. Es juego de sala (dos personas) y página de práctica
(`juegos/tapitas/`: contra el robot, o dos en el mismo aparato).

## Archivos (`colabtex/src/juegos/`)

| Archivo | Qué tiene |
|---|---|
| `tapitas-motor.js` | Física, reglas, países, formaciones y el reductor. Puro |
| `tapitas-bot.js` | El robot de la práctica (la sala no lo usa) |
| `tapitas.js` | La pantalla: apuntar, animar, elegir equipo, orientación |
| `tapitas-vista.js`, `tapitas-banderas.js` | Dibujo en canvas: cancha, latas, 211 banderas |
| `tapitas-estilo.js` | El CSS, en el módulo porque lo usan las dos páginas |
| `tapitas-sonido.js`, `tapitas-musica.js` | Efectos sintetizados y el tema «Fiesta en la tribuna» |
| `../tapitas-main.js` | La práctica → `juegos/tapitas/app.js` (`npm run build:tapitas`) |

Pruebas: `tests/tapitas.test.cjs`.

## Reglas que no se rompen

- **La física es determinista**: cada aparato repite los mismos tiros y debe
  llegar a la misma mesa. Paso fijo y solo `+ − × ÷ sqrt` (`sin`, `pow`… dan
  distinto en cada navegador). El ángulo y la fuerza viajan como enteros.
- **Cambiar una constante de `TP` cambia las partidas a medio jugar.**
- **El índice del país viaja en las jugadas**: un país nuevo va al final de
  la lista entera, nunca en medio.
- **Al arco solo entra la pelota.** Con las tapas pudiendo quedarse en la red,
  dos bastaban para sellarla (0,8 % de goles).
- **El saque va con fuerza ≤ `TP_SAQUE`**: la mesa parte siempre igual y un
  tiro aprendido era gol casi seguro. Lo aplica el reductor (`est.saque`); la
  pantalla y el robot lo respetan.
- Si se toca `TP`, `TP_FORMAS` o el robot, volver a medir con partidos de
  robots: hoy 45 tiros por partido a 3, ninguna formación bajo 40 % ni sobre
  61 %, 0 goles de saque, y Difícil > Normal > Fácil (cerca de 9 de cada 10).
- Lo que se ve al apuntar es lo que se tira: `afina()` cambia `tira.dir`, y la
  guía y el tiro leen ese mismo valor.
- La línea guía corre la física de verdad (`traza()`): si se cambia el motor
  no hay que tocarla.
- `motor.js` no puede importar: el reductor le llega por
  `globalThis.TapitasMotor`.
- `OPCIONES.tapitas` lleva sus valores escritos ahí mismo:
  `rapidas.test.cjs` evalúa ese trozo sin los `import`.
- **Solo países**, por continente; nada de clubes. La fuerza se muestra con
  un anillo, **sin porcentaje** (lo pidió el dueño).

## Pantalla

- El menú de la práctica tiene de fondo un partido de robots: es
  `crearTapitas` con `demo: true` (sin sonido, sin botones).
- El partido de práctica se guarda en `jg.tapitas.practica.partido`.

- `ajusta()` mide y decide la orientación; el botón `data-giro` la fija
  (`jg.tapitas.cancha.cel` / `.pc` en localStorage). La clase `lado` pone el
  marcador al costado: celular acostado, o cancha de pie en un PC.
- La lista de países no se rehace al elegir (perdería el scroll): `marca()`
  cambia solo lo marcado.
- En el PC los botones de abajo van juntos al centro: las esquinas son del
  chat y del ⚑, que flotan encima.
- Pantalla completa: en la sala es la del sitio (`html.jg-inm`); en la
  práctica, `#llena`, que en el iPhone (sin esa función) solo esconde la
  cabecera.
