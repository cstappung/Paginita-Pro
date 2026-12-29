# Antitrampas de FILO

Una tabla por nivel, `club-filo-<nivel>`: `puntos` es siempre 1 y compite
`tiempo`, los ms que da el motor (`motor.tiempo`, múltiplos exactos de 1/120 s).

## La prueba

`{v, l, o, u, n, j, k, r, a, w}`:

- `v`: `motor.VERSION`. **Cualquier cambio de física, combate o trazado de un
  nivel publicado la sube**: las pruebas viejas ya no se rehacen igual.
- `l`: el nivel. `o`: las opciones (`{poder}`); `tranquilo` e `inmune` no se
  mandan nunca y aquí se rechazan.
- `u`: la cuenta. `k`: el sello (`repeticion.js`), que ata cuenta, nivel, pasos
  y grabación.
- `n`: los pasos hasta la meta. `j`: la entrada de cada paso, en texto (unos
  5–10 KB por minuto con mouse; tope de 198 000 letras o `MAX_PASOS`).
- `r`: ms de reloj desde la primera tecla; `a` / `w`: lo jugado sin pausas
  según `performance.now` y según `Date.now`.

## Qué comprueba `solo/verifica/filo.js`

1. Que la carrera rehecha con el mismo motor y el mismo trazado llegue a la
   meta **justo en el paso `n`**, y que la grabación termine ahí.
2. Que `tiempo` sea el de `n` pasos, y que cuenta, nivel, versión y sello
   coincidan.
3. Que el reloj no vaya más rápido que el juego (`r` y `a` ≥ 0,9 × tiempo) y
   que los dos relojes coincidan (`dosRelojes`).
4. `sospecha` (filas ya guardadas): menos que la línea recta a 30 m/s, o un
   tiempo que no es de pasos enteros.

## «Sin fin» (`club-filo-sinfin`)

Aquí `puntos` son los metros y gana el mayor. `o` lleva además `semilla`, que
decide la ciudad, los rivales y las armas. La carrera rehecha no tiene meta: se
corre hasta el paso `n` y sus metros tienen que ser los de la fila. Los metros
solo suben, así que un pedazo de una carrera larga prueba un puntaje menor y
nunca uno mayor; por eso una grabación que llega al tope se corta y vale igual.

Su tope es propio: dos horas y 1.600.000 letras (`MAX_SINFIN`, `TEXTO_SINFIN`), en
vez de los 13 minutos y 200.000 de los niveles, que dejaban la marca pegada cerca
de los 6.500 m. Se rehace entera, por pedazos (`rehaceSuave`), para no trabar la
página. `o` con `desde` o `arma` (práctica de una zona) se rechaza.

## Lo que no puede ver

- El sello **no es un secreto**: el código es público. Frena copiar la fila de
  otra persona, no a quien escriba su propia prueba.
- Un programa que juegue bien (`robot.js` es uno) produce una carrera válida.
  Cámara lenta muy leve, bajo el 10 %, tampoco se nota.
- El navegador de quien mira es el que verifica: como en el resto del club, una
  fila mala se oculta, no se impide escribirla. Las reglas solo piden la forma.
