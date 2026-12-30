# FILO «Sin fin»: zonas cada 2.500 m

Pedido de Pía (29 dic 2026): cada tantos metros cambian el mapa, los enemigos y
**lo que hay que aprender**. Primero fue cada 5.000 m; el mismo día pidió cada 2.500
(llegar a los 30.000 tomaba demasiado) y **sin pantalla de carga entre zonas**. A los
15.000 la dificultad se queda fija y la carrera sigue. `J` = `juegos/club/filo/`, `S` = `colabtex/src/filo/`.

| Metros | id | archivo | notas |
|---|---|---|---|
| 0 | `sinfin` | `J/niveles/tramos.js` (Los Techos) | `J/SINFIN.md` |
| 2.500 | `canales` (Los Canales) | `J/zonas/canales.*` | `J/CANALES.md` |
| 5.000 | `fundicion` (La Fundición) | `J/zonas/fundicion.*` | `J/zonas/FUNDICION.md` |
| 7.500 | `apagon` («La Penumbra») | `J/zonas/apagon.*` | `J/PENUMBRA.md` |
| 10.000 | `corona` (La Corona), sigue sin fin | `J/zonas/corona.*` | `J/zonas/CORONA.md` |

**Cada zona toca una línea de `J/zonas/indice.js` y una de `S/zonas/indice.js`;
el resto son archivos propios.** Una línea `null` = todavía no está: la anterior
sigue de largo. Los ids solo llevan letras.

## Cómo pasa

- Nunca hay dos zonas a la vista. El último tramo termina en una compuerta
  (`S/compuerta.js`) que tapa lo de atrás; al cruzarla todo parte **otra vez desde
  z = 0** (lejos del cero la imagen tiembla), en el mismo cuadro y sin frenar:
  `motor.pasa` conserva velocidad, postura, altura sobre el piso y lugar a lo ancho.
  `e.inf.base` = los metros de antes, y siguen de corrido.
- La compuerta queda apenas pasada la marca (hasta unos 90 m, `I.calza`): cerca de
  ella se eligen tramos que terminen justo.
- **La ciudad que sigue se arma mientras se corre**, desde 1.800 m antes, en pedazos de
  3 ms por cuadro (`ritmo` de `S/mundo.js`): bajar, armar, subir texturas, compilar y
  un dibujo escondido (`entibia`). Todo trabajo nuevo de una zona va con `await paso()`
  adentro (o `ctx.mundo.ritmo()`): un pedazo largo se nota como un tirón en plena carrera.
- El nombre y las pistas salen en un aviso arriba, sin parar (`avisa`, `.fi-nz`). La
  tarjeta que tapa todo es solo el respaldo, si se llega antes de que esté armada.
- Llegar da una vida, el poder listo y pocos rivales al principio; el Apagón
  parte al salir del primer tramo y va más lento los primeros.
- `e.inf`: `zona` (índice), `zn` (tramo dentro de la zona), `n` (tramo de toda la
  carrera), `metros`, `dura` (0 a 1 hasta los 15.000 m; tres atacan a la vez desde 0,5).

## La ficha: `J/zonas/<id>.zona.js`

```js
const { tramo, costados, zona } = require('./escribe.js')();
tramo('muelle', 'El muelle', 84, [0, 0], 0, p => { p.techo(…); p.sitio(0, 0, -30, 'vb'); p.va(0, 0, -3); … p.dato('riel', { x: 0, y: 4, z: -20 }); p.fondo(-14); });
module.exports = zona({ id: 'canales', nombre: 'Los Canales', lema: '…', color: [.2, .8, .9],
  pistas: b => ['…'], entrada: 0, alto: 11, cuerpos: [['buzo', 6]], letras: { b: 'buzo' }, salen: { b: 0 },
  causas: { arpon: 'Te alcanzó el arpón' }, consejos: { arpon: b => `${b.corta} antes` }, reglas: require('./canales.motor.js') });
```

- Al menos **7 tramos** con las reglas de `niveles/tramos.js` (entran y salen
  hacia −z, 12 m libres al llegar, salen a 10 m de ancho); la primera caja de la
  ruta es `p.va(0, 0, -3)`. Que haya de largos distintos:
  así alguno calza con la compuerta.
- `desde` del tramo = cuántos tramos **de esta zona** hay que llevar. `entrada`: cuál
  sale siempre primero (el que enseña). `alto`: cuánto puede subir o bajar el camino.
- `cuerpos`: rivales propios y cuántos hay en el mundo (se arman al cargar: pocos).
  `letras`: su letra en `p.sitio`; v e m r son los de siempre. `salen`: desde qué
  tramo. `p.sitio(…, {solo: true})`: ahí nadie lo reemplaza; `{giro}` y lo que
  quieras: llega como `m.sitio`.
- `p.dato(clave, {…})` queda en `t.datos[clave]`, **sin correr**: súmale `p.x, p.y, p.z` en `pone`.
- `cruces: false`: con pistola no pone puentes entre tramos. `ciudad: false`: su
  módulo de pantalla dibuja todo. `apagon: 1.1`: cuánto corre el Apagón.
- `causas`: qué dice la muerte (`e.herida = 'arpon'`); `consejos`: qué se lee al revivir. Un texto por causa. `pistas(b, con)`: lo que lee en
  el aviso, de a una: cortas; `b` trae los nombres de los botones según se use teclado, mando o dedo.
- `audio: { archivo: '../zonas/canales', efectos: TIRA, cancion: 'katana-…', lluvia: .4 }`.

## Las reglas: `J/zonas/<id>.motor.js`

Todo es optativo. Mismo cuidado que `motor*.js`: **solo `Math.min, max, floor, ceil, abs, sqrt,
round, sign`**, nada de reloj ni azar (`U.seno`, `U.coseno`, o una cuenta con `e.pasos`);
lo revisa `tests/filo-zonas.test.cjs`. El estado va en `e` (nada en variables del
archivo: el que verifica corre varias carreras).

| Función | Cuándo |
|---|---|
| `inicia(e)`, `sale(e)` | al entrar y salir de la zona (`sale` va después de `quita` de cada tramo) |
| `pone(e, p, t)`, `quita(e, p, t)` | aparece o se va el tramo `t` puesto en `p.x, p.y, p.z` |
| `junta(e)` | se rehicieron `e.trazado.cajas` y `e.cajas`: agrega aquí las tuyas a `e.cajas` |
| `entra(e, p)` | empieza el tramo `p` |
| `antes(e, en, dt)` | antes de moverse |
| `mueve(e, en, dt)` → `true` | reemplaza el movimiento de ese paso; `motor-movimiento.js` exporta `util` (`desplaza`, `libre`, `toca`, `pisa`…) |
| `despues(e, en, dt)` | después de moverse **y de la pelea** |
| `antesRevive(e)`, `revive(e)` | al caer y al volver |
| `quiere(e, p, n)` → número | cuántos rivales lleva el tramo |
| `robot(e, en, m)` | cómo usa la mecánica quien juega en los tests (`robot.js`); cambia `en` |

`rivales: { buzo: { cuerpo: [alto, radio], talla: [y0, alto, r], firme, nace(m, i),
hace(e, m, i, dt, X, Y, Z, d, U), tapa(e, m, i, como, U) → true } }`

- `hace` corre en cada paso con el rival vivo; `X, Y, Z, d` = hacia quien juega. `U`:
  `hacia, anda, frena, gira, recarga, turno, hiere, topa, pisoEn, choca, aturde,
  descoloca, nace, vigia, corta, tapado, rompe, seno, coseno, largo`. Mientras avisa o ataca, `m.ataca = true`: cuenta para los
  turnos (nunca más de dos o tres a la vez). Avisa con `e.ev.push(['avisa', i, m.tipo])`.
- `tapa` → `true`: el golpe no lo mata (`como`: `tajo, vuelo, estocada, maza, tiro,
  explota, bala, cuerpo, cadena`). **Tiene que poder morir con las tres armas.**
- Los sucesos propios son `e.ev.push(['nombre', …])`; llegan a `evento` de tu pantalla.

## La pantalla: `S/zonas/<id>.js`

`export function crea(ctx, zona)` → `{ listo, cuadro(est, dt, a), evento(ev, est), reinicia(est), cambia(estado), calidad(c),
calienta(si), ve(si), suelta() }`. `ve(false)` lo esconde todo. Dibuja también a tus
`cuerpos`: `enemigos.js` y `cortes.js` se los saltan. `calienta(true)` muestra una vez lo que
aparece después, para que no se trabe. `ctx.pista(texto | b => texto, seg)`,
`ctx.dice(texto)`, `ctx.sonido.efecto(n, { de: {x, y, z}, est, g })`, `ctx.sonido.lazo(n, volumen, velocidad)`.

La ciudad se hornea igual que las otras (`filo3d/LEEME.md`), con
`node -p "JSON.stringify(require('./zonas/canales.zona.js'))"` como nivel: deja
`J/niveles/<id>.*` y `m/`. Después, `node filo3d/solidos.cjs`. Texturas propias: `tex: { fichas: 'canales-fichas.webp' }`
en su `.json`. Menos de 6 MB por zona; en pantalla, los límites de `CLAUDE.md`.

## Probarla

- `index.html?nivel=sinfin&desde=2500&dpr=1&c=media&inmune` (y `&arma=pistola`,
  `&semilla=7`). Con `desde` o `arma` **no cuenta**: ni marca, ni tabla, ni monedas.
  En la portada, quien ya llegó a una zona la puede practicar.
- `tests/filo-zona-<id>.test.cjs`: el robot cruza cada tramo con cada arma; cada
  rival mata si no haces nada y muere si haces lo que pide; la semilla repetida da lo mismo.
- Publicadas las cuatro el 29 dic 2026 con `motor.VERSION` 3 (4 desde que son cada 2.500 m): desde ahí, cambiar un tramo o una regla pide subirlo.
- Empezar de nuevo desde otra zona: `zonas.reinicia` vuelve a acomodar los tramos (si no, no se ve el piso). Mirarlo tras tocar `mundo.js` o `zonas.js`.
- `filo-zonas.test.cjs` cruza las cuatro compuertas de verdad, una tras otra: ahí se ve lo que una zona sola no muestra.

## La marca no tiene tope de 13 minutos

Antes la prueba de una carrera guardaba 13 minutos (unos 6.500 m) y ahí se pegaba la
marca. «Sin fin» guarda hasta dos horas (`repeticion.js`: `MAX_SINFIN`,
`TEXTO_SINFIN`; el mismo tope en `verifica.js` y en `firebase/database.rules.json`). Se
revisa igual que antes, completa, pero de a pedazos (`rehaceSuave`) para no trabar la página.
