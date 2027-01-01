# PRO TAPAGOL (id `tapitas`, antes «PRO TAPITAS»)

Fútbol de mesa por turnos, como el de Plato: seis tapitas por lado, un tiro
cada uno. Es juego de sala (1 contra 1, o 2 contra 2 con `cupo` 4) y página de
práctica (`juegos/tapitas/`: contra el robot, o dos o cuatro en el mismo aparato).

## Archivos (`colabtex/src/juegos/`)

| Archivo | Qué tiene |
|---|---|
| `tapitas-motor.js` | Física, reglas, países, formaciones y el reductor. Puro |
| `tapitas-bot.js` | El robot de la práctica (la sala no lo usa) |
| `tapitas.js` | La pantalla: apuntar, animar, elegir equipo, orientación |
| `tapitas-vista.js` | Dibujo en canvas: cancha, latas, pelota |
| `tapitas-banderas.js`, `juegos/tapitas/banderas.webp` | Las 211 banderas **reales** (flag-icons, MIT) en una hoja, en el orden de `TP_EQUIPOS`. Un país nuevo: correr `scripts/banderas-tapitas.cjs` y subir su `?v=` (en `tapitas-banderas.js` y en el `preload`). No dibujarlas a mano: el dueño lo tomó, con razón, como un insulto al país |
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
- **Las tapas se meten en el arco** (lo pidió el dueño) y se quedan ahí; desde
  adentro se tiran como cualquiera. Para que dos en la red no lo sellen, como
  pasó la primera vez, `FONDO` (134) es tan hondo que con una tapa al fondo la
  pelota igual pasa **entera**, que es cuando vale el gol (lo pidió el dueño).
  Si se achica `FONDO` o crece un radio, eso se rompe (hay prueba). Si unas
  tapas trabadas la dejan a medias, vuelve a la cancha (`tiro.tr`).
- **Del saque no hay gol, y se saca con toda la fuerza** (las dos cosas las
  pidió el dueño): la mesa parte siempre igual y un tiro aprendido era gol. En
  ese tiro (`t.s` = 1) los arcos están cerrados y la pelota rebota en la línea
  (`m.tiro.cierra`). Las formaciones además tapan casi todos esos tiros.
- **La fuerza máxima no debe ser siempre lo mejor** (lo pidió el dueño). Tres
  cosas lo sostienen: la rapidez crece pareja con la fuerza (`TP.V * f`, así un
  tiro medio cruza la cancha), un pase que **le llega** a la que recibe (velocidad del
  choque, no la fuerza del tiro) a más de `TP.PARA` (cerca
  del 90 % de la fuerza) no se controla («¡Muy fuerte!») y desde `TP_FIRME` tiembla el pulso (`tpPulso`: la
  flecha se mueve en `pulsa()` y sale hacia donde esté al soltar; el robot
  yerra igual). El temblor es de la pantalla: por el registro viaja la
  dirección final. Medido: siempre a fondo rinde 20, uno medio 24 y
  eligiendo bien 28. Antes a fondo rendía lo mismo que elegir.
- **El pase** (`mesa.con`): si la pelota llega de una tapa propia a otra propia
  sin tocar al rival, se le pega aunque sea de refilón (`recibe`) y se deslizan
  juntas. Al quedar quietas **la pelota no se mueve más**: la tapa la rodea
  hasta quedar detrás, mirando al arco (`tpGira`), y aparta a las que estorban.
  **Es fácil a propósito**: con `PARA` 1750 el dueño lo encontró muy difícil
  (a fuerza 0,8 salía 1 de 3; hoy 9 de 10). Además, la que pasa a menos de
  `IMAN` de una tuya y a menos de `IMANV` se le pega igual (`alcanza`).
  Solo esa tapa tira, y ya no gira con el dedo: el dueño vio mal que se pudiera
  elegir cualquier ángulo. `TP_AIRE` (el hueco) deja apuntar unos 20° por lado.
  Hasta `TP_PASES` seguidos, nunca en el saque (`tiro.p`). En pareja tira el
  compañero. Si se acaba el tiempo la pierde.
- **El arco mide un tercio del ancho** (`ARCO` 250): con 312 el dueño lo vio
  demasiado generoso. Hoy hay un gol cada 10 tiros.
- **El arquero es más grande** (`RA`) y lleva aro dorado: al dueño le gusta.
- **No hay guía de puntería** (la sacó el dueño): ni línea de puntos, ni
  círculo, ni trayectoria, ni aviso de autogol. Solo el anillo de fuerza y una
  flecha **hacia donde sale la tapa** (hacia el dedo el dueño la leyó al revés). No volver a ponerla.
- Las tapas miran la pelota (`miran()`): quietas, se inclinan un poco hacia
  ella. Solo dibujo. Sin puntas ni «nariz» en el borde (el dueño las sacó).
- **Dos contra dos**: como el pool, quien abrió la sala juega con el puesto
  `pareja` (1–3). Los bandos alternan y dentro de cada uno se turnan
  (`tirador`, `S.van`). `asientos[b]` es el jefe (elige país; si se va, pasa al
  otro), `turno` es quien tira, y el ganador es `"eq:a"` / `"eq:b"`
  (`equiposTapitas` para `ganoEn`). No comparar `ganador` con un uid. Un bando
  pierde por abandono o ausencia solo cuando no le queda nadie.
- **Toda formación es un espejo exacto** sobre el eje de arco a arco (lo pidió
  el dueño; hay prueba). No volver a poner una diagonal.
- **Es gol cuando el centro de la pelota cruza la línea y sigue**: `TRAGA` la
  empuja hasta el fondo. Antes una lenta quedaba parada en la red sin contar y
  sin que nadie la alcanzara, en 6 de cada 10 partidos.
- `TP_MINIMA`: con menos fuerza la tapa no se movía y servía para pasar turno.
- En pareja y por internet el jefe elige el país (`pais` lo va mostrando) y su
  compañero la formación (`forma`, `S.eligio`).
- Si se toca `TP`, `TP_FORMAS` o el robot, volver a medir con partidos de
  robots, 150 o más por formación y en Difícil **y** Experto (el orden cambia
  entre niveles). Hoy, en Normal: entre 46 y 53 %.
- **El límite de tiros crece con los goles** (`tpLimite`: 70, 90, 120; gol de
  oro por 40 más). Con 70 fijos, a 5 goles casi nadie llegaba.
- **La cancha no cambia de tamaño con el dedo puesto** (`debe` en `ajusta()`) y
  la fila de abajo mide fijo en el celular: el texto cambia de largo al tocar.
- Apretar antes del turno se guarda (`pre`, `adelanta()`) y parte solo.
- El robot tiene cuatro niveles y además un estilo (`TP_ESTILOS`), que cambia
  qué tiros busca y no cuánto sabe. En la práctica está la **Copa** (cuatro
  rondas, `RONDAS` en `tapitas-main.js`), guardada en el equipo.
- Lo que se ve al apuntar es lo que se tira: `afina()` cambia `tira.dir`, y la
  flecha y el tiro leen ese mismo valor.
- `motor.js` no puede importar: el reductor le llega por
  `globalThis.TapitasMotor`.
- `OPCIONES.tapitas` lleva sus valores escritos ahí mismo:
  `rapidas.test.cjs` evalúa ese trozo sin los `import`.
- **Solo países**, por continente; nada de clubes. La fuerza se muestra con
  un anillo, **sin porcentaje** (lo pidió el dueño).

## Pantalla

- **Letras propias**: `titulo.woff2` (Paytone One) y `texto.woff2` (Rubik), OFL,
  recortadas a las latinas y guardadas en `juegos/tapitas/`. Desde Google a
  veces no llegaban y los títulos salían en Arial. Los letreros usan
  `.tp-letra` + `tpLetra()`: trazo abajo y copia con degradé encima (`data-t`).
  El borde hecho con sombras salía escalonado.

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
- **Gol en contra**: letrero blanco «Gol de X» (`cartel(..., "mal")`), sin
  confeti ni acercamiento. El dorado «¡GOOOL!» es solo para los propios.
- **Nombres largos**: las tarjetas de teléfono usan `CORTOS`; los títulos se
  achican con `tpCabe` en vez de cortarse. Un país nuevo de más de diez letras
  se prueba a 320 px y en teléfono acostado.
- La mesa de pie con tarjetas al lado (`.lado.depie`) pone al rival arriba,
  como en la cancha. En la sala el botón `#jgCabSon` se ve también en el PC.

## Solo en la práctica (`tapitas-main.js`)

- **Retos del día** (`tapitas-retos.js`): cinco jugadas, iguales para todos.
  `BANCO` guarda 80 semillas por tipo y la mesa sale de jugarlas. **Si cambia
  la física o `tpApunta`, `BANCO` se rearma** con `tpSirve(n, i)` (probar `n`
  corridos hasta juntarlas); la prueba «retos» avisa. Un reto entra por el
  quinto parámetro de `tpReduce`, que la sala no pasa nunca.
- `falta` de cada reto mira el gol y repite el intento si no cumplió la
  consigna: «Pase y gol» se ganaba con un tiro directo.
- Los intentos de un reto se guardan (`.retos.int`) y las estrellas quedan
  fijas la primera vez: la física es exacta y repetir el tiro daba tres.
- **Tres copas** (`COPAS`): Bronce, Plata y Oro; ganar una abre la siguiente.
  Cada una guarda su llave (`.copa1..3`) y su partido a medias
  (`.partidoCopa1..3`), que se sigue: si no, se reiniciaba gratis uno que iba
  perdiendo. El país se elige una vez por copa (`copa.e`). `vit.met` es la
  mejor copa de cada país y da el color de la lata.
- Los retos con `uno` son de un tiro: un pase cuenta como intento fallado.
- `gusta` en `TP_ESTILOS` hace que el estilo anunciado se note y `pulso`
  empareja los cuatro (que el estilo no pese más que el nivel). Al tocarlos,
  medir victorias por estilo contra un robot sin estilo: deben rondar 50 %.
- **Trofeos** (`tapitas-main.js`): `vit.cta` son las cuentas de siempre y
  `MEDALLAS` se calculan de ellas, no se guardan. Todo lo que las cambie pasa
  por `anota()`, que avisa las nuevas. Ganar una Copa con un país deja sus
  tapas de ese metal (`oro` en `tpKits`), solo aquí: la sala no lo pasa.
- Fácil usa `TP_SUAVE` en los dos primeros partidos y tras dos derrotas.
- La Copa perdona una derrota (`copa.u`). Copas y racha en `.vitrina`.
- En un PC a pantalla completa (`.ancha`) el marcador va al lado; el ancho de
  esa columna está en `ajusta()`, en `.ancha` y en el `header` de la página.
- Un pase exige que la pelota viaje `TP_LARGO`; si no, era un rebote.
- El `_5` de `dondeVa` es la física del partido guardado: si se cambia el motor,
  subirlo, o un partido a medias se rejuega distinto.
- Un novato simulado le gana a Fácil cerca de 7 de cada 10 partidos, a Normal
  4 y a Difícil 3. Al tocar los niveles, volver a medirlo.
