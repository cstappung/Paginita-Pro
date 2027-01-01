# Configuración de Firebase para ColabTeX

Pasos en la [consola de Firebase](https://console.firebase.google.com/project/mi-pagina-pro)
(una sola vez). El inicio de sesión con Google ya está habilitado.

> **IMPORTANTE:** cada vez que cambie un archivo de reglas en esta carpeta
> (`database.rules.json` o `storage.rules`) hay que publicarlo otra vez.
> Con el secreto del §6 lo hace solo el flujo «Publicar reglas de Firebase»
> al llegar a `main`; sin él, hay que pegarlo y **Publicar** en la consola
> — el deploy en GitHub Pages NO actualiza las reglas de Firebase. El CORS
> (§2b) y la función de Pro Kingdoms (§5) siguen siendo a mano.

## 0. Seguridad: lo que hay que hacer antes de abrir el sitio a más gente

La configuración de `colabtex/src/firebase.js` (la `apiKey` incluida) es
**pública por diseño**: va dentro de cada página y no se puede esconder, ni
siquiera haciendo privado el repositorio. Lo que protege los datos son las
**reglas** (este directorio) y unos ajustes de la consola. Lista de comprobación:

1. **Publicar las dos reglas otra vez** (`database.rules.json` en Realtime
   Database → Reglas y `storage.rules` en Storage → Reglas). La versión de
   octubre de 2026 cierra:
   - **Enlaces que daban rol de dueño.** Un editor podía fabricar un enlace
     con rol `owner`, entrar con él y quedarse con el proyecto. Ahora un
     enlace solo puede dar `edit` o `view`.
   - **El correo de todo el mundo.** `users/<uid>` era legible por cualquiera
     con sesión, y los uid de los demás están a la vista en cualquier sala de
     juegos. Ahora cada registro es privado y solo `users/<uid>/perfil` (apodo,
     foto, color, marco, bio) es público, con cada campo validado. ColabTeX y
     ColabDraw ya no guardan el correo, y borran el que había al iniciar
     sesión.
   - **Código metido en un color o una foto.** El color y la foto de un perfil
     o de una ficha de partida se pintan dentro de HTML. Las reglas solo
     aceptan `#rrggbb` y URLs `https://` (o una foto subida como imagen JPEG,
     PNG o WebP), y la web limpia además lo que lee (`juegos/sano.js`), lo que
     cubre los datos viejos.
   - **Informes.** Cualquiera podía borrar o reescribir los errores y marcar
     como resuelto lo de otros. Ahora un error se crea y se cuenta, pero solo
     un administrador lo borra. El estado de una sugerencia lo cambia quien la
     escribió o un administrador.
   - **Storage.** Cada archivo recuerda quién lo subió y solo esa persona lo
     reemplaza o lo borra. No se aceptan HTML ni JavaScript, que servidos desde
     un dominio de Google serían una página falsa gratis. Los archivos de antes
     siguen como estaban. Si alguien del proyecto vuelve a exportar una figura
     que subió otra persona, se guarda dentro de la base (si mide ≤ 3 MB). Si
     es más grande, la web pide subirla con otro nombre.
2. **Nombrarte administrador** (opcional, solo para Informes). Tu uid sale en
   **Authentication → Users**, columna *User UID*. En **Realtime Database →
   Datos**, crea en la raíz `admins/<tu uid>` = `true` (booleano, no texto).
   Con eso ves ✕ y ✓ en **Informes** y el escudo 🛡️ de **Juegos**, que abre
   el panel de administración (`juegos.html#admin`: récords por revisar con su
   repetición, auditoría, monedas y suspensiones). Nadie puede escribir ese
   nodo desde la web; solo tú, en la consola. Sin él todo funciona igual, pero
   nadie puede borrar errores del informe ni administrar Juegos.
3. **Restringir la API key por dominio.** [Google Cloud → APIs y servicios →
   Credenciales](https://console.cloud.google.com/apis/credentials?project=mi-pagina-pro)
   → la clave *Browser key (auto created by Firebase)* → **Restricciones de
   aplicaciones: Sitios web** y añade `https://www.paginita-pro.cl/*`, `https://paginita-pro.cl/*`,
   `https://<tu-usuario>.github.io/*`,
   `http://localhost:8123/*` y `https://mi-pagina-pro.firebaseapp.com/*`
   (lo usa el inicio de sesión). No impide que alguien use la clave desde un
   script, pero sí desde otra web.
4. **Dominios autorizados** (Authentication → Settings): deja solo los tuyos
   (ver la sección 3).
5. **Alertas de gasto.** Si el proyecto está en el plan Blaze, en Google Cloud
   → Facturación → **Presupuestos y alertas**, pon un presupuesto bajo (p. ej.
   5 USD) con aviso por correo. Un abuso se nota primero en la factura.
6. **App Check (recomendado).** Hace que la base y Storage solo atiendan a
   peticiones de tu página en un navegador real, no de un script que copió la
   configuración.
   1. Crea la clave en <https://www.google.com/recaptcha/admin/create>:
      tipo **reCAPTCHA v3** (basado en puntuación, sin casillas) y como
      dominios `paginita-pro.cl`, `www.paginita-pro.cl` y
      `cstappung.github.io` (localhost no hace falta: usa el token de
      depuración del paso 3). Google te da dos claves: la *de sitio*
      (pública) y la *secreta*.
   2. Consola de Firebase → **App Check** → **Apps** → la app web →
      **reCAPTCHA** → pega la clave **secreta** y guarda. No pulses
      «Aplicar» todavía (paso 4).
   3. Pega la clave **de sitio** en `APP_CHECK_SITE_KEY`, en
      `colabtex/src/firebase.js`, y ejecuta `npm run build` en `colabtex/`.
      Publica. Con eso todas las apps del sitio (Juegos, ColabTeX,
      ColabDraw, Informes) mandan su sello: comparten ese único archivo.
   4. Para la vista previa local, abre `http://localhost:8123`. La consola
      del navegador imprime un *debug token*: añádelo en App Check →
      **Administrar tokens de depuración**.
   5. Mira unos días las métricas de App Check (cuántas peticiones vienen
      verificadas). Cuando casi todas lo estén, pulsa **Aplicar** en Realtime
      Database y en Storage. Si lo aplicas antes de publicar el sitio con la
      clave, la web se queda sin base.
7. **Si alguien usa el webhook de Discord para mandar spam**, bórralo en Discord, crea otro y
   cambia `discord/webhook`. No hace falta tocar el código.

Lo que las reglas **no** pueden impedir sin un servidor propio, dicho claro:
un jugador con la consola abierta puede declararse ganador de una partida en
la que está (`partidas/<pid>/fin`) y así sumar a su clasificación; cualquiera
con sesión puede llenar el chat de una sala o mandar muchas sugerencias (el
chat general, al menos, solo deja un mensaje cada 20 s por cuenta);
cualquiera con sesión puede leer el webhook de Discord (a propósito, para que
se anuncie la sala de cualquiera) y mandar spam al canal; y el
elenco de Clue (`clueElenco`, nombres y fotos de personas reales) lo puede
leer cualquiera con sesión, porque todos los jugadores de una sala tienen que
ver los mismos personajes. Si eso último te preocupa, usa fotos que no sean
de cara.

Y en PRODROP: las reglas comprueban el precio y la hora de cada sobre, que
una oferta tenga un solo comprador y que un intercambio lo acepte quien lo
recibe, pero no pueden sumar lo que alguien ganó. Por eso la web no se fía
de lo escrito: un gasto (sobre, graduación o compra en el mercado) solo vale
si lo ganado alcanzaba para él. Uno sin fondos escrito a mano no cuenta, lo
que compraba no existe (la carta se queda con quien la vendía) y esa cuenta
queda parada hasta ganar lo que falta, así que el saldo nunca baja de cero.
Las imágenes de las cartas son personas reales
y están en el repositorio público, como cualquier archivo del sitio.

## 1. Reglas de Realtime Database (IMPORTANTE)

> **Re-roll de cartas (octubre de 2026):** cambiar diez cartas por una de
> la rareza siguiente escribe en `cartas/r`, y graduar la carta que sale
> necesita la regla de `cartas/g` nueva. Hasta volver a publicar las reglas,
> el re-roll falla con un aviso.

> **Salas dormidas (octubre de 2026):** una sala de juego en la que nadie
> juega durante 6 horas se cierra sola (`fin.motivo = "inactiva"`). Cada
> jugada apunta la hora en `partidas/<pid>/toque`, y la regla de `fin` deja
> que cualquiera con sesión cierre una sala con 6 horas sin `toque`. Hasta
> volver a publicar las reglas solo la cierran sus propios jugadores al
> abrirla, y las salas viejas que nadie abre se quedan en el vestíbulo
> (aunque ya no se ofrecen en «Salas abiertas»).

> **Más monedas (octubre de 2026):** las partidas del club que pagan viven
> en `clubJugadas` y los premios por quitarle un podio a alguien en
> `podios`. Hasta volver a publicar las reglas, esas monedas no se suman
> (todo lo demás sigue igual).

> **Mercado de cartas (octubre de 2026):** las ventas e intercambios viven
> en un nodo nuevo, `mercado`, y el sobre gratis cada 6 horas en
> `cartas/gratis`. Hasta volver a publicar las reglas, vender, comprar a
> otros, intercambiar y el sobre gratis fallan con un aviso.

> **PRODROP (octubre de 2026):** los sobres y las graduaciones viven en un
> nodo nuevo, `cartas`, y las cartas exhibidas en `users/<uid>/perfil/cartas`.
> Hasta volver a publicar las reglas, comprar un sobre falla y el abridor
> dice que faltan las reglas. La regla de `cartas/s` lleva escrita la fecha
> en que termina el precio de lanzamiento (50 hasta el 4 de octubre, luego 80): si se cambia en
> `juegos/prodrop/motor.js` (`PRECIO.promoHasta`), hay que cambiarla también
> en la regla y volver a publicar.

> **Monedas (octubre de 2026):** la racha de días jugando vive en un nodo
> nuevo, `diario`. Hasta volver a publicar las reglas, las monedas se ven
> igual (salen de partidas, récords y logros), pero los días seguidos no
> suman.

> **Sopa de letras (octubre de 2026):** sus clasificaciones (`club-sopa-…`)
> son categorías nuevas de `soloRanks`. Hasta volver a publicar las reglas, el
> juego funciona igual, pero los récords se quedan en el dispositivo.

> **Electrodle (octubre de 2026):** `club-electro-racha` y
> `club-electro-puntos` son categorías nuevas de `soloRanks` (los puntos, con
> tope de 1 000 000 en vez de 100 000). Hasta volver a publicar las reglas, el
> juego funciona igual, pero los récords se quedan en el dispositivo y se
> sincronizan solos la próxima vez que se abra después de publicarlas.

> **Integrodle (21 de octubre de 2026):** `club-integral-racha` y
> `club-integral-puntos` son categorías nuevas de `soloRanks` y
> `soloPruebas` (los puntos, con tope de 1 000 000), `integral` un juego
> nuevo de `clubJugadas` y `club-integral-racha` una racha más de
> `rachasClub`. Hasta volver a publicar las reglas el juego funciona igual,
> pero los récords se quedan en el dispositivo.

> **Frontera Batalla (octubre de 2026):** `club-frontera-…` son categorías
> nuevas de `soloRanks` y `frontera` un juego nuevo de `clubJugadas`. Hasta
> volver a publicar las reglas se juega igual, pero las rachas no llegan a la
> clasificación ni pagan las monedas por combate.

> **Sudoku Arcade (octubre de 2026):** `club-sudoku-racha`,
> `club-sudoku-arcade` y `club-sudoku-facil|medio|dificil|experto` son
> categorías nuevas de `soloRanks` (el arcade, con tope de 1 000 000; el
> clásico, con los puntos fijos en 1 porque compite el tiempo) y `sudoku` un
> juego nuevo de `clubJugadas`. Hasta volver a publicar las reglas se juega
> igual, pero los récords se quedan en el dispositivo (se sincronizan solos
> después de publicarlas) y las partidas no pagan monedas.

> **FANAL (octubre de 2026):** `club-fanal-travesia`, `club-fanal-sinfin`
> (puntos, con tope de 1 000 000) y `club-fanal-jornadas` (la jornada más
> lejana completada) son categorías nuevas de `soloRanks`, y `fanal` un juego
> nuevo de `clubJugadas`. Hasta volver a publicar las reglas se juega igual,
> pero los récords se quedan en el dispositivo (se sincronizan solos después
> de publicarlas) y las partidas no pagan monedas.

> **Atasco (octubre de 2026):** `club-atasco-estrellas` (las estrellas
> juntadas en todos los niveles, con el tope común de 100 000) es una
> categoría nueva de `soloRanks`, y `atasco` un juego nuevo de
> `clubJugadas`. El progreso de cada nivel va en `users/<uid>/club/atasco`,
> que ya era de su dueño, así que eso no necesita nada. Hasta volver a
> publicar las reglas se juega igual, pero las estrellas no entran en la
> clasificación (se mandan solas después de publicarlas) y no pagan monedas.

> **ALETEO (octubre de 2026):** `club-aleteo-vuelo` (los tubos del mejor
> vuelo, con tope de 100 000) es una categoría nueva de `soloRanks`, y
> `aleteo` un juego nuevo de `clubJugadas`. El progreso va en
> `users/<uid>/club/aleteo`, que ya era de su dueño. Hasta volver a publicar
> las reglas se juega igual, pero los vuelos no entran en la clasificación y
> no pagan monedas.

> **2048 (octubre de 2026):** `club-dosmil-puntos` (el puntaje de la
> partida, con tope de 4 000 000) y `club-dosmil-ficha` (la ficha más alta,
> una potencia de 2 hasta 262 144) son categorías nuevas de `soloRanks`, y
> `dosmil` un juego nuevo de `clubJugadas`. La partida a medias va en
> `users/<uid>/club/dosmil`, que ya era de su dueño. Hasta volver a publicar
> las reglas se juega igual, pero las partidas no entran en la clasificación
> y no pagan monedas.
>
> **Corrección (8 de octubre de 2026):** el `.validate` de `puntos` en
> `soloRanks` dejaba al 2048 en el tope general de 100 000, así que un
> puntaje mayor (o la ficha 131 072 / 262 144) se rechazaba con
> `PERMISSION_DENIED` y el récord no se guardaba. Ahora `club-dosmil-puntos`
> llega a 4 000 000 y `club-dosmil-ficha` a 1 000 000. Hay que volver a
> publicar las reglas.

> **Trigon (octubre de 2026):** `club-trigon-puntos` (el puntaje de la
> partida, con tope de 1 000 000) es una categoría nueva de `soloRanks` y
> `soloPruebas`, y `trigon` un juego nuevo de `clubJugadas`. La partida a
> medias vive solo en el navegador, así que no usa `users/<uid>/club`.
> Hasta volver a publicar las reglas se juega igual, pero las partidas no
> entran en la clasificación y no pagan monedas.

> **Trigon modo normal (octubre de 2026):** `club-trigon-normal` (el modo
> sin poderes, mismo tope de 1 000 000) se suma a `soloRanks` y
> `soloPruebas`. Hasta volver a publicar las reglas, las partidas del modo
> normal no entran en la clasificación.

> **Type Race (octubre de 2026):** cinco categorías nuevas de `soloRanks` y
> `soloPruebas`, `club-typerace-en-(10|25|50|100|200)` (las ppm de las palabras
> al azar en inglés, una tabla por largo; entran en el tope común de 100 000),
> y `typeraceclub` un juego nuevo de `clubJugadas`. Hasta volver a publicar las
> reglas se juega igual, pero las carreras no entran en la clasificación y no
> pagan monedas.

> **PRO TILES (octubre de 2026):** nueve categorías nuevas de `soloRanks`
> y `soloPruebas`, `club-protiles-(cristal|medianoche|calle|verano|neon|
> latido|estrellas|despegue|mezcla)` (una por canción y la mezcla, puntos con
> tope de 1 000 000), y `protiles` un juego nuevo de `clubJugadas`. Hasta
> volver a publicar las reglas se juega igual, pero las partidas no entran en
> la clasificación y no pagan monedas. En diciembre de 2026 se suman las cinco
> de los niveles nuevos: `club-protiles-(marea|altiplano|derrape|pixel|vertigo)`.

> **Pokelike (octubre de 2026):** `club-pokelike-puntos` (el puntaje de la
> run, con tope de 1 000 000) y `club-pokelike-pokedex` (especies distintas
> atrapadas en la run) son categorías nuevas de `soloRanks` y `soloPruebas`,
> y `pokelike` un juego nuevo de `clubJugadas`. Además, `pokedex/<uid>` (la
> Pokédex de cada cuenta, solo del dueño) es un nodo nuevo. Hasta volver a
> publicar las reglas se juega igual, pero las partidas no entran en la
> clasificación, no pagan monedas y la Pokédex queda solo en el navegador.

> **Metro Rush (octubre de 2026):** `club-metrorush-carrera` (los puntos de la
> mejor carrera, con tope de 1 000 000 000, porque en el juego se llega a
> millones) y `club-metrorush-distancia` (los metros de la carrera más larga,
> con tope de 1 000 000) son categorías nuevas de `soloRanks`, y `metrorush`
> un juego nuevo de `clubJugadas`. Hay que volver a publicar las reglas:
> hasta entonces se juega igual, pero los récords se quedan en el
> dispositivo (se sincronizan solos después de publicarlas) y las carreras
> no pagan monedas.

> **Metro Rush, fantasma y distancia de City (9 de octubre de 2026):**
> `club-metrorush-citydistancia` (los metros de la carrera más larga de City,
> con tope de 1 000 000) entra en las expresiones de `soloRanks`,
> `soloPruebas` y `clubJugadas`, y `metrorush` entra en la lista de juegos de
> `logros` (el logro «Cazafantasmas» se escribe en vivo, al ganarle al
> fantasma). Los modos Fantasma ya no tienen tabla de puntos propia: anotan
> en la tabla de distancia de su mundo. Hay que volver a publicar las reglas;
> hasta entonces el récord de distancia de City se queda en el dispositivo y
> el logro no se guarda.

> **PRO DEFENDER (18 de octubre de 2026):** cinco categorías nuevas de
> `soloRanks` y `soloPruebas`, `club-prodefender-(prado|dunas|glaciar|
> caldera|vacio)` (la ronda récord de cada reino, con tope de 100). No usa
> `clubJugadas` (no paga por partida: paga cada ronda nueva del récord) ni
> `users/<uid>/club` (la partida a medias vive en el navegador). Hasta volver
> a publicar las reglas se juega igual, pero las rondas no entran en la
> clasificación y no pagan monedas.

> **Ajedrez Club (16 de noviembre de 2026):** `club-ajedrez-bot1` a
> `club-ajedrez-bot4` (una victoria contra el bot de cada nivel: puntos = 1,
> compite el tiempo) y `club-ajedrez-puzles` (las estrellas de los puzles,
> con tope de 600) son categorías nuevas de `soloRanks` y `soloPruebas`, y
> `ajedrezclub` un juego nuevo de `clubJugadas`. No usa `users/<uid>/club`.
> Hasta volver a publicar las reglas se juega igual, pero las partidas no
> entran en la clasificación y no pagan monedas.

> **Pro BoxHead en el Solo Club (9 de noviembre de 2026):**
> `club-boxhead-(patio|sotano|cruce|fortaleza|laberinto)` (el nivel más alto
> al que se llegó en ese mapa) son categorías nuevas de `soloRanks` y
> `soloPruebas`, y `boxhead` un juego nuevo de `clubJugadas`. Hasta volver a
> publicar las reglas se juega igual, pero las partidas no entran en la
> clasificación y no pagan monedas.
>
> **Corrección (16 de noviembre de 2026):** la regla de `clubJugadas` decía
> `boxhead`, pero el cliente escribe `clubJugadas/<uid>/boxheadclub` (la
> clave del Club, `claveClub("boxhead")`, la misma que paga `monedas.js`).
> La escritura se rechazaba con `PERMISSION_DENIED` y ninguna partida de
> Pro BoxHead en el Solo Club pagaba monedas. Ahora la lista dice
> `boxheadclub`. Hay que volver a publicar las reglas.

> **PRO PACMAN (20 de octubre de 2026):** `club-propac-puntos` (el puntaje
> de la partida, con tope de 10 000 000) es una categoría nueva de
> `soloRanks` y `soloPruebas`, y `propac` un juego nuevo de `clubJugadas`.
> No usa `users/<uid>/club`. Hasta volver a publicar las reglas se juega
> igual, pero las partidas no entran en la clasificación y no pagan monedas.

> **Snake Club 3D (22 de diciembre de 2026):** las seis tablas
> `club-snaketd-(isla|locura)-(chico|mediano|grande)` (el puntaje, con tope
> de 1 000 000) son categorías nuevas de `soloRanks` y `soloPruebas`, y
> `snaketd` un juego nuevo de `clubJugadas`. Las reglas se publican solas al
> fusionar a `main`.

> **FILO (22 de diciembre de 2026):** las tablas `club-filo-<nivel>` (una por
> nivel, por tiempo; `puntos` siempre 1) son categorías nuevas de `soloRanks`
> y `soloPruebas`. Ya entran los doce niveles del plan
> (`techos`, `colmena`, `mercado` y `corona`, del 1 al 3), aunque el juego
> parta con tres. No usa `clubJugadas`: repetir un nivel no paga. Las reglas
> se publican solas al fusionar a `main`.

Tu base de datos está ahora en **modo de prueba** (abierta a cualquiera).
Antes de publicar el sitio:

1. Consola → **Realtime Database** → pestaña **Reglas**.
2. Pega el contenido completo de [`database.rules.json`](database.rules.json).
3. **Publicar**.

Qué garantizan estas reglas:
- Solo usuarios autenticados acceden a algo.
- Solo los miembros de un proyecto pueden leerlo; solo owner/editores escriben.
- Los de "solo lectura" no pueden modificar el documento (se valida en el servidor de Firebase, no solo en la interfaz).
- Unirse por enlace exige un token válido de ese proyecto (`tokenIndex`).
- Los lectores no pueden ver el token de edición.
- Un enlace solo da `edit` o `view`, nunca `owner`.
- `users/<uid>` es privado salvo `users/<uid>/perfil`.

### ⚠ Viajes pide publicar otra vez (2026-12-10)

La app **Viajes** (`viajes.html`, dividir gastos de un viaje) usa cuatro nodos
nuevos: `viajes`, `viajesTokens`, `misViajes` y `viajesRecibos`. Hasta que
vuelvas a pegar y publicar `database.rules.json`, la página abre con un aviso
amarillo que lo dice y no se puede crear ningún viaje. Lo que garantizan:

- un viaje solo lo leen y escriben quienes están en `viajes/<id>/acceso`;
- se entra únicamente con un enlace vigente de ESE viaje (`viajesTokens`), y
  siempre como `miembro`, nunca como administrador;
- una persona del viaje solo se puede vincular a la cuenta de quien lo hace,
  y no a una que ya tiene dueño;
- los gastos tienen forma fija (montos enteros, moneda de 3 letras, sin campos
  extra), los comentarios y la actividad van firmados con el `uid` de quien
  escribe y la actividad no se puede reescribir;
- borrar el viaje o sacar a alguien es solo de los administradores.

### ⚠ Si vienes de una versión anterior: los informes

La página **Informes** (errores recogidos, fallos y sugerencias) usa dos nodos
nuevos, `errors` y `feedback`, que **no existían** en las reglas de antes.
Mientras no vuelvas a pegar y publicar `database.rules.json`:

- la página de informes se abre pero sale vacía, con un aviso amarillo
  explicando justo esto;
- el botón ⚑ deja escribir el reporte pero al enviarlo falla, y ofrece
  descargarlo a un archivo para no perder lo escrito;
- los errores se siguen guardando en el navegador de cada persona.

O sea, no se rompe nada — simplemente no se comparte hasta que publiques las
reglas. Lo que garantizan una vez publicadas:

- cualquiera con sesión ve el informe entero (es del equipo, no de un proyecto);
- nadie puede firmar un reporte con el `uid` de otra persona;
- solo quien escribió un reporte puede editarlo o borrarlo, pero **cualquiera
  puede marcarlo como resuelto**;
- los textos tienen tope de tamaño, para que un error en bucle no llene la base.

### ⚠ Si vienes de una versión anterior: los juegos

La página **Juegos** usa otros tres nodos nuevos, `partidas`, `misPartidas` y
`ranks`, y le pasa exactamente lo mismo: mientras no publiques de nuevo
`database.rules.json`, el vestíbulo se abre con un aviso amarillo que nombra
esta causa y no se puede crear ni entrar en ninguna partida.

Lo que garantizan una vez publicadas:

- cualquiera con sesión lee las partidas — y puede, porque lo que se esconde
  en el escondite y la carta que se juega en cartas **no viajan en claro**:
  viaja su huella (SHA-256 con sal) y solo se revela cuando ya no sirve de
  nada. Con las reglas no habría bastado: leer la partida es justo lo que hace
  falta para jugarla;
- una jugada **se escribe una vez y no se reescribe** (`!data.exists()`), así
  que nadie vuelve atrás a cambiar la carta que jugó, y solo la firma quien la
  juega (`uid === auth.uid`);
- solo se entra en una sala que sigue en `esperando`, que es lo que impide que
  un tercero se meta en una partida empezada;
- la sala la borra su anfitrión y solo mientras no haya terminado;
- una fila de la clasificación solo la escribe su dueño, solo puede subir de
  una partida en una, y esa partida tiene que existir, haber terminado, ser de
  ese juego y tenerle a él dentro. Es lo que impide anotarse cien victorias a
  mano desde la consola del navegador.

### ⚠ Si publicaste las reglas antes de que existiera Reversi

Este es el caso que se lee como «el juego nuevo está roto». La regla que
valida el campo `juego` lleva **la lista de los juegos que existían el día
que copiaste el archivo**:

```
"juego": { ".validate": "newData.val() === 'escondite' || … || newData.val() === 'reversi'" }
```

Si tu copia publicada es anterior, `'reversi'` no está en esa lista y la base
**rechaza la sala al crearla**, con un `PERMISSION_DENIED` seco que no dice
nada más. Los otros tres juegos siguen funcionando, que es lo que despista.
Lo mismo vale para `misPartidas`, que es donde cada quien guarda la semilla de
su mano de cartas: sin esa regla la mano privada no se puede guardar.

El arreglo es el de siempre — volver a pegar `firebase/database.rules.json`
entero y **Publicar** — y no hay que tocar nada más. Desde la propia página
de juegos, cuando la base rechaza algo sale un cartel que lo explica y trae el
archivo al portapapeles con un botón.

### ⚠ Circuit Breakers (worms) pide publicar otra vez

Es el mismo caso que Reversi, dos veces: `'worms'` tiene que estar en la lista
del campo `juego`, y además hay un nodo nuevo, `vivo`, por donde viaja en
directo lo que hace quien tiene el turno (solo lo escriben los jugadores de
esa sala, y solo mientras la partida no termina). Sin publicar, la sala de
Circuit Breakers no se puede crear. El arreglo es el de siempre: pegar
`firebase/database.rules.json` entero y **Publicar** — o usar el botón
**Copiar las reglas** del cartel que sale en la página de juegos.

### ⚠ La voz de Yemas después de la partida pide publicar otra vez

`vivo/<pid>/voz` tiene ahora una regla propia que deja escribir a los
jugadores de la sala también cuando la partida ya terminó. Así el chat de
voz sigue funcionando en la pantalla del final y hasta que cada uno sale de
la sala. Sin publicar, las conexiones que ya estaban siguen hablando, pero
nadie puede entrar ni reconectarse a la voz después del fin.

### ⚠ Yemas pide publicar otra vez

`'yemas'` tiene que estar en la lista del campo `juego` y en la de `logros`.
El directo de cada huevo va por el nodo `vivo` que ya existe (`vivo/<pid>/y`),
así que no hay nodo nuevo. Sin publicar, la sala de Yemas no se puede crear.
El arreglo es el de siempre: pegar `firebase/database.rules.json` entero y
**Publicar**, o usar el botón **Copiar las reglas** del cartel de la página
de juegos.

### ⚠ El ajedrez pide publicar otra vez

`'ajedrez'` tiene que estar en la lista del campo `juego` y en la de `logros`.
No hay nodo nuevo: las jugadas van por `jugadas` como en Reversi, y el color
y el ritmo de la sala (`color`, `ritmo`) entran por `$otro`. Con el reloj se
añadió además una regla a `jugadas/$n/at`: en las salas de ajedrez la hora de
cada jugada tiene que estar a pocos segundos de la del servidor (de 8 s antes
a 3 s después). Sin publicarla el reloj funciona igual, pero esa hora no se
comprueba. Sin publicar, la sala de
ajedrez no se puede crear. El arreglo es el de siempre: pegar
`firebase/database.rules.json` entero y **Publicar**, o usar el botón
**Copiar las reglas** del cartel de la página de juegos.

### ⚠ Pokémon pide publicar otra vez

`'pokemon'` tiene que estar en la lista del campo `juego` y en la de
`logros`. No hay nodo nuevo: las elecciones van por `jugadas` (promesa y
revelación, ver `colabtex/src/juegos/pokemon/motor-pk.js`), el formato de la
sala entra como `formato` por `$otro`, y los equipos de cada uno viven en
`users/<uid>/pokemon`, que ya es solo de su dueño. Sin publicar, la sala de
Pokémon no se puede crear. El arreglo es el de siempre: pegar
`firebase/database.rules.json` entero y **Publicar**, o usar el botón
**Copiar las reglas** del cartel de la página de juegos.

### ⚠ Clue pide publicar otra vez, y un elenco a mano

`'clue'` tiene que estar en la lista del campo `juego` y en la de `logros`, y
hay un nodo nuevo, `clueElenco`, que se lee con sesión iniciada y no se
escribe desde la web. Sin publicar, la sala de Clue no se puede crear. El
arreglo es el de siempre: pegar `firebase/database.rules.json` entero y
**Publicar**, o usar el botón **Copiar las reglas** del cartel de la página
de juegos.

`clueElenco` son los personajes que se eligen al empezar: nombres y fotos de
gente de verdad, y por eso **no están en este repositorio**, que es público.
Se cargan una vez a mano en Realtime Database: crear el hijo `clueElenco`
en la raíz, abrirlo y, **ya dentro de él**, usar ⋮ → **Importar JSON** con el
archivo que te pasen. Ojo: importar sobre la raíz reemplazaría la base
entera. El archivo tiene esta forma:

```json
{ "apellido": { "n": "Nombre Apellido", "c": "Apellido", "f": "data:image/jpeg;base64,..." } }
```

La clave es el id del personaje (minúsculas, números y guiones, hasta 24),
`n` el nombre, `c` el corto y `f` una foto de unos 160×160 en data URL
(unos 8 KB). Hacen falta seis o más. Mientras no esté, el juego usa su
elenco inventado, así que se puede jugar igual.

### Consumo de Yemas

Ojo con el consumo: cada jugador escribe su posición unas doce veces por
segundo y recibe la de los demás. Con seis en la sala son del orden de
10 KB/s de bajada por persona, bastante más que cualquier otro juego. En el
plan gratuito (10 GB al mes) alcanza para varias decenas de horas de partidas
al mes; si se juega mucho conviene mirar el uso en la consola.

### ⚠ Teléfono Garabato (hoy Dibuja Pro) pide publicar otra vez (2026-12-15)

`'garabato'` entra en la lista del campo `juego`, en la de `logros` y en la de
`jugadas/$n/at` (los plazos de cada paso y de cada cuaderno se juzgan con la
hora del servidor). No hay nodo nuevo: frases, dibujos (texto codificado, en
`d`), corazones y cierres van por `jugadas` (`arranca`, `paso`, `corazon`,
`cierra`), y la modalidad y el tiempo entran como `variante` y `tiempo` por
`$otro`. Se publican solas al fusionar en `main` (workflow «Publicar reglas de
Firebase»); sin eso, la sala no se puede crear.

### ⚠ PRO GOLFITO pide publicar otra vez (2026-12-29)

`'minigolf'` entra en la lista del campo `juego` de `partidas`, en la de
`logros` y en la de `jugadas/$n/at` (los 45 segundos por golpe se juzgan con la
hora del servidor). No hay nodo nuevo; `variante`, `campo`, `hoyos` y
`dificultad` entran por `$otro`. Se publican solas al fusionar en `main`
(workflow «Publicar reglas de Firebase»); sin eso, la sala no se puede crear.

### ⚠ ¡Canta, Pollo! pide publicar otra vez (2026-12-25)

`'cantapollo'` entra en la lista del campo `juego` de `partidas`, en la de
`logros` y en la de `jugadas/$n/at` (los relojes de cada pregunta se juzgan con
la hora del servidor). No hay nodo nuevo; el ritmo entra como `ritmo` por
`$otro`. Se publican solas al fusionar en `main` (workflow «Publicar reglas de
Firebase»); sin eso, la sala no se puede crear.

### ⚠ Yemas 2 pide publicar otra vez (2026-12-25)

`'yemas2'` entra en la lista del campo `juego` de `partidas` y en la de
`logros`, y `soloRanks` acepta la tabla `yemas-zombis-nidal` (la ronda a la que
llegó la sala). No hay nodo nuevo. Se publican solas al fusionar en `main`
(workflow «Publicar reglas de Firebase»); sin eso, la sala no se puede crear.

### ⚠ El Topo pide publicar otra vez (2026-12-04, y otra vez el 2026-12-06)

`'topo'` tiene que estar en la lista del campo `juego` de `partidas` y en la
de `logros`. Desde el 2026-12-06, además, en la lista de juegos cuyo `at` de
cada jugada tiene que ser la hora del servidor (±8 s): El Topo se juega en
tiempo real y mide con esa hora las reuniones, la cuenta atrás del
generador y la espera entre sabotajes. No hay nodo nuevo: las opciones de
la sala (`topos`, `tareas`) entran por `$otro`, la pública de cada jugador
(`pk`) va en su ficha, la partida (reparto, censos, muertes, reuniones,
votos, reparaciones, semillas) va por `jugadas` y las posiciones van de
navegador a navegador por el buzón WebRTC que ya usan Yemas y HaxBall
(`vivo/<pid>/rtc`). Sin publicar, la sala de El Topo no se puede crear.
Pegar `firebase/database.rules.json` entero y **Publicar**.

### ⚠ Pro Kingdoms sale de la beta: hay que subir la función (2026-11-11)

Pro Kingdoms ya es de todos los que tienen cuenta. Dos pasos a mano:

1. **Sube la función** (sección 5): `firebase deploy --only functions --project
   mi-pagina-pro`. Trae `SOLO_BETA = false`. Hasta que la subas, el servidor
   sigue rechazando a quien no está en la lista de beta testers y esa gente
   juega en «○ Modo local» (su reino queda en su navegador).
2. **Publica las reglas** (sección 1). Lo único nuevo es un índice
   (`feedback` → `.indexOn: ["app"]`) para que la ventana «🐞 Reportes» del
   juego baje solo sus reportes. Sin publicarlas funciona igual, pero baja
   todos los de Informes cada vez que se abre.

La lista de beta testers y su pestaña del panel siguen ahí para el próximo
juego que salga a prueba; hoy no esconden nada.

### ⚠ Los beta testers (Pro Kingdoms) piden publicar otra vez (2026-11-02)

Hay un nodo nuevo, `betaTesters/<uid>` = `{at, por}`: la lista de quién juega
lo que todavía está a prueba (hoy, Pro Kingdoms). Solo un administrador la
escribe, desde la pestaña **Beta testers** del panel (`#admin` en Juegos).
Cada cuenta lee solo su propia entrada, y los administradores leen la lista
entera. Hasta publicar las reglas, nadie es beta tester (la lectura falla) y
el panel avisa que faltan. El arreglo es el de siempre: pega
`firebase/database.rules.json` entero y **Publicar**. Después, agrégate tú
también a la lista: ser administrador no te hace beta tester.

### ⚠ PRO DEFENDER guarda una sola partida por reino: pide publicar otra vez (2026-10-25)

Cada ronda del récord de PRO DEFENDER es una partida nueva con la prueba entera
desde la ronda 1, y antes quedaban todas en `soloPruebas` (hasta cien copias
crecientes por cuenta y reino, que la consola, las exportaciones y la auditoría
bajaban). Ahora la página borra la del récord anterior apenas se guarda la fila
nueva, y para eso la regla de `soloPruebas/$categoria/$uid/$partida` deja al
dueño **borrar** sus pruebas **salvo la que nombra su fila** de `soloRanks`
(nunca la del récord vigente; reescribir sigue sin poderse). Hasta publicarla,
el borrado falla en silencio y las copias se siguen juntando como antes: nada
se rompe. Las copias viejas que ya están ahí se pueden borrar a mano en la
consola (cualquier partida de `soloPruebas/club-prodefender-…/<uid>` que no
sea la `partida` de su fila).

### ⚠ El tope de descarga pide publicar otra vez

El plan gratuito trae unos 360 MB de descarga al día para todo el sitio.
Dos cosas lo protegen:

- **Las reglas ya no dejan bajar colecciones enteras.** `partidas` solo se
  puede leer con la consulta del vestíbulo (`orderByChild('estado')` +
  `equalTo('esperando')`) o sala por sala; `vivo`, `chat` y `soloPruebas`
  solo por su clave. Antes, una línea en la consola (`get(ref(db,
  'partidas'))`) bajaba el registro de jugadas de todas las partidas de la
  historia. **Esto es lo único que el servidor hace cumplir**, y hay que
  publicar las reglas para que valga.
- **Cada jugador tiene un tope de 90 MB al día** (`colabtex/src/consumo.js`; eran 80 hasta el
  25 de octubre de 2026).
  Juegos mide lo que baja por el WebSocket de la base, lo suma entre
  pestañas y aparatos de la misma cuenta (`users/<uid>/consumo`, que no
  necesita reglas nuevas) y, al llegar al tope, corta la conexión y tapa la
  página hasta la medianoche de Chile. Pasar de 40 MB en el día, 15 MB en
  cinco minutos en una pestaña, o llegar al tope deja un aviso en
  `sospechas/<uid>` con `c: "red-descarga"` (`p` = MB del día, `t` = MB de la
  ráfaga, `d` = `dia` / `rafaga` / `tope`). Los números están en `LIMITES`.
  Este tope corre en el navegador: quien reescribe el cliente o usa la API
  REST con su token lo salta. Frena el consumo descontrolado normal y deja
  el rastro; para lo demás están las reglas de arriba, App Check
  (sección 0) y vetar la cuenta (`vetados/<uid>`).

### ⚠ Chain Reaction (cadena) pide publicar otra vez

El mismo caso otra vez: `'cadena'` tiene que estar en la lista del campo
`juego`, y la sala guarda además el tamaño del tablero en un campo nuevo,
`malla` (solo admite `chica`, `clasica` o `grande`). Con las reglas viejas la
sala de Chain Reaction no se puede crear. El arreglo es el de siempre: pegar
`firebase/database.rules.json` entero y **Publicar**, o usar el botón
**Copiar las reglas** del cartel de la página de juegos.

### ⚠ El chat de sala y «en juego ahora» piden publicar otra vez

Dos nodos nuevos, los dos fuera de `partidas/`:

- `chat/<pid>` — la charla de cada sala. La leen todos los que tienen sesión y
  escribe cualquiera, jugador o espectador, pero **solo con su propio uid**,
  **una vez** por mensaje (no se editan) y solo mientras la partida existe;
  300 caracteres como mucho.
- `enCurso/<pid>` — el cartel con el que una partida empezada aparece en el
  vestíbulo para que otros la miren. Lo escriben solo sus jugadores y solo
  mientras no termina; lo puede borrar cualquiera cuando la partida ya acabó o
  ya no existe.

La votación para expulsar a alguien **no necesita nada nuevo**: los votos son
jugadas como cualquier otra, y viajan por `partidas/<pid>/jugadas`. Sin
publicar, las partidas se juegan igual, pero el chat no manda nada y el
vestíbulo no enseña las partidas en juego. El arreglo es el de siempre: pegar
`firebase/database.rules.json` entero y **Publicar**.

### ⚠ Catan pide publicar otra vez

Solo cambia la lista del campo `juego`, que ahora lleva `'catan'`. Las
opciones de la sala (`exp`, `baraja`, `amable`, `puerto`, `largo`) no son
`modo` a propósito: van por la regla genérica de los campos de la partida y
no necesitan nada. Sin publicar, la sala de Catan no se puede crear. El
arreglo es el de siempre: pegar `firebase/database.rules.json` entero y
**Publicar**, o usar el botón **Copiar las reglas** del cartel de la página de
juegos.

### ⚠ El antitrampas del Solo Club pide publicar otra vez

`soloRanks` ahora exige que cada fila tenga su prueba en `soloPruebas`, y
hay cuatro nodos nuevos: `rachasClub` (la racha diaria de verdad de la
Sopa, el Sudoku y Electrodle, que solo sube de a uno por día),
`soloPruebas` (la prueba de cada récord),
`sospechas` (las partidas que el verificador rechazó; solo las leen los
administradores) y `vetados` (cuentas que ya no pueden escribir récords;
solo las escribe un administrador). Ver `docs/antitrampas.md`.

Hasta publicar, los récords se siguen guardando con las reglas viejas,
pero sin prueba que auditar. Para vetar a alguien, en la consola:
`vetados/<uid>` = `{"at": <ms de ahora>, "m": "motivo"}`, y borrar sus filas
de `soloRanks`.

### ⚠ El panel de administración de Juegos pide publicar otra vez

Cuatro nodos nuevos, todos para el panel `juegos.html#admin`
(`colabtex/src/juegos/admin.js`), que solo ve quien está en `admins/<uid>`:

- `revisiones/<cat>/<uid>`: el récord del club que acaba de subir al podio
  (1.º a 3.º). Lo escribe el jugador, y la regla pide que sea su fila de
  verdad; solo lo leen y lo borran los administradores.
- `auditados/<cat>/<uid>` = `{p, ok, m, h?}`: el veredicto de la prueba de
  esa partida, para que ningún administrador la vuelva a bajar. Solo
  administradores.
- `ajustesMonedas/<uid>/<id>` = `{n, m, por, at}`: monedas sumadas o
  restadas a mano. Lo lee cualquiera con sesión (entra en el saldo de todos);
  lo escribe solo un administrador, una vez, y no se borra (para deshacerlo
  se pone otro al revés).
- `suspensiones/<uid>` = `{hasta, m, por, at}`: la suspensión con la
  pantalla de «WASTED». La lee su dueño (y los administradores); la escriben
  y la levantan solo los administradores, hasta un año.

Además, una cuenta **suspendida** ya no puede escribir récords,
partidas del club, podios, rachas, repeticiones ni el chat general (la misma
condición que `vetados`, con la hora de fin). Hasta publicar, el panel avisa
de que faltan las reglas y los jugadores no notan nada.

### ⚠ El Pase del Reino de Pro Kingdoms pide publicar otra vez (2026-11-04)

- `pkPase/<uid>/<período>` — `{at, p, s}`, la compra del Pase del Reino
  (2.500 monedas). Lo lee cualquiera con sesión (el saldo de monedas lo suma),
  lo escribe su dueño **una vez**, con la hora del servidor, el precio exacto y
  el período de esa hora (`s` igual a la clave); no se reescribe ni se borra.
- Con esta entrega hay que desplegar también la función (`firebase deploy
  --only functions`, §5): es la que lee `pkPase` para abrir la pista dorada.

Sin publicar, la compra falla con `PERMISSION_DENIED` y nadie paga nada.

### ⚠ Los super chats del chat general piden publicar otra vez

- `superChat/<uid>/<id del mensaje>` — `{at, p}`, el cobro de un super chat
  (100 o 300 monedas). Lo lee cualquiera con sesión (el saldo de monedas lo
  suma), lo escribe su dueño **una vez** y en la misma actualización que el
  mensaje, que lleva el mismo precio en `s`; no se reescribe ni se borra.
- `chatGeneral` gana dos campos (`s`, el precio, y `sa`, la hora, solo en los
  super) y un índice nuevo, `sa`, por el que se piden los que siguen vivos.

Sin publicar, el super chat no se puede mandar (dice que espera las reglas y
no cobra nada) y el chat normal sigue igual.

### ⚠ Los rieles del salón (chat general y mejores partidas) piden publicar otra vez

Tres nodos nuevos, para lo que se ve a los lados del salón en un PC ancho
(`colabtex/src/juegos/rieles.js`):

- `chatGeneral/<id>` — el chat general. Lo lee cualquiera con sesión; cada
  mensaje lo escribe su dueño **una vez**, 200 caracteres como mucho, y una
  cuenta vetada no escribe. Un administrador borra cualquier mensaje, y
  cualquiera con sesión puede borrar los de **más de un día** (el salón barre
  unos pocos al abrirse, para que el nodo no crezca para siempre).
- `chatGeneralUlt/<uid>` — `{at, k}`, el último mensaje de cada cuenta. Se
  escribe en la misma actualización que el mensaje, y la regla exige **20 s
  desde el anterior**: la espera la pone la base, no la página. Solo lo lee
  su dueño.
- `repeticiones/<categoría>/<uid>` — la mejor partida del día de cada cuenta
  en los juegos que rotan en el riel, en todos sus modos: Tetris (maratón,
  sprint, ultra), Snake (los seis modos en los cuatro tamaños), sortEm (10 y
  20), el buscaminas (fácil, medio, difícil) y 2048 (puntos y ficha), con su
  prueba antitrampas para que el salón la repita. Solo esas categorías, solo
  el día de hoy (en Chile), y solo si mejora la que ya había; `o` (la clave
  por la que se ordena) la recalcula la regla.

Sin publicar, el chat dice que espera las reglas y el riel de la izquierda
repite el récord histórico de cada tabla (que ya está en `soloPruebas`).
**Los modos nuevos se sumaron después**: con las reglas de antes, el riel
ya los muestra con su récord histórico, pero la mejor partida *del día* de
esos modos solo se guarda después de volver a publicar. El
arreglo es el de siempre: pegar `firebase/database.rules.json` entero y
**Publicar**.

### ⚠ PRO HERO pide publicar otra vez (2026-10-12)

Base de datos (pegar `firebase/database.rules.json` entero y **Publicar**):

- `heroMias/<uid>/<canción>` = `{g, b, s, at}`: tus mejores estrellas
  doradas y azules y tu mejor puntaje en cada canción. Solo lo lee y lo
  escribe su dueño, y solo puede subir.
- `heroCanciones/<canción>/<uid>` = `{n, s, e, o, p, d, m, at}`: el top de
  cada canción (lo que se ve bajo «Jugar»). Se lee por clave, una canción a
  la vez, nunca la colección entera; cada uno escribe su fila, solo si sube
  y nunca por encima de su `heroMias`.
- `soloRanks/club-hero-estrellas` (y su `soloPruebas`): la clasificación
  general por estrellas, con los campos `h` y `h5` (canciones con alguna
  dorada y con las cinco).
- `clubJugadas/<uid>/hero`: cada canción terminada paga 50, quince al día.
- `'hero'` en la lista del campo `juego` de `partidas` (las salas en línea),
  y la regla de `jugadas/$n/at` vale también para PRO HERO (el arranque
  sincronizado de la canción usa la hora del servidor).

Sin publicar, el juego se puede tocar pero la canción terminada dice que
«faltan publicar las reglas», no hay top ni clasificación, y la sala no se
puede crear.

**Storage**: `firebase/storage.rules` trae el bloque `match /hero/{allPaths=**}`
(las canciones, `hero/songs_save/…`, se leen con la sesión iniciada y nadie
las escribe desde la web; se suben con `gcloud storage rsync`) y
`firebase/cors.json` suma `http://localhost:8080`. Ya están publicados en
la consola: el repo solo se puso al día con lo que hay allá.

### ⚠ Tulones en línea pide publicar otra vez (2026-10-10)

`'tulones'` tiene que estar en la lista del campo `juego` y en la de
`logros`. No hay nodo nuevo: los turnos van por `jugadas` (`sale`,
`congela`, `reloj`, `plazo`), el tiempo y las rondas de la sala entran como
`tiempo` y `rondas` por `$otro`, y el directo del que trepa va por la malla
WebRTC de `vivo/<pid>/rtc`, como Boxhead. La regla de `jugadas/$n/at` ahora
vale también para Tulones: el plazo de cada turno se juzga con esa hora, así
que tiene que estar a pocos segundos de la del servidor. Sin publicar, la
sala de Tulones no se puede crear. El arreglo es el de siempre: pegar
`firebase/database.rules.json` entero y **Publicar**, o usar el botón
**Copiar las reglas** del cartel de la página de juegos.

### ⚠ Ruleta, blackjack, póker y plinko piden publicar otra vez (2026-10-18)

El nodo `casino/<uid>/<clave>` admite cuatro juegos más: `j: 'r'` (ruleta,
con las fichas en `b/<casilla>`, 10–500 en total), `'b'` (blackjack,
10–500, cada decisión en `a/<i>` = `{t, at}` con `t` en p/q/d/s), `'v'`
(póker, 10–100, el cambio en `x` = `{m, at}` con `m` de 0 a 31) y `'l'`
(plinko, filas `n` 8/12/16, riesgo `d` 0–2 con tope 500/200/50). Todo de
una vez y con `at === now`. Sin publicar, esos cuatro fallan con
PERMISSION_DENIED (el avión y el pingüino siguen andando). Pegar
`firebase/database.rules.json` entero y **Publicar**.

### ⚠ El Casino pide publicar otra vez (2026-10-18)

Nodo nuevo `casino/<uid>/<clave>` = `{j, p, d?, at}`: una ronda del avión
(`j: 'a'`) o del pingüino (`j: 'p'`, dificultad `d` 0–3). La regla exige
`at === now`, que la apuesta sea un entero entre 10 y el tope del juego
(avión 500; pingüino 1000/500/200/50 según la dificultad) y que no se
reescriba. Las marcas `t/<i>` (avión), `s/<i>` (pingüino) y `c` (retirarse)
son de una vez y valen `now`: de esa hora sale el azar
(`colabtex/src/juegos/casino-motor.js`). Lo lee cualquiera con sesión, como
los sobres de PRODROP: el saldo de todos sale de ahí. Sin publicar, apostar
falla con PERMISSION_DENIED. Pegar `firebase/database.rules.json` entero y
**Publicar**.

### La Pinta (2026-12-24)

`'pinta'` entra en la lista del campo `juego` y en la de `logros`. No hay
nodo nuevo: toques y fin de ronda van por `jugadas` (`pinta`, `tiempo`), las
opciones por `$otro` y el directo por la malla de `vivo/<pid>/rtc`. Se publica
sola al fusionar en `main` (`reglas-firebase.yml`).

### ⚠ HaxBall pide publicar otra vez (2026-10-13)

`'haxball'` tiene que estar en la lista del campo `juego` y en la de
`logros`. No hay nodo nuevo: los goles van por `jugadas` (`gol`, numerado),
la meta de la sala entra como `meta` por `$otro` y el directo (discos y
pelota) va por la malla WebRTC de `vivo/<pid>/rtc`, como Boxhead. Sin
publicar, la sala de HaxBall no se puede crear. Pegar
`firebase/database.rules.json` entero y **Publicar**.

### ⚠ Mario Kart Wii pide publicar otra vez (2026-10-17)

`'mkw'` tiene que estar en la lista del campo `juego` y en la de `logros`, y el
tope de `cupo` sube de 10 a **12** (una sala en línea de Mario Kart Wii admite
12; cada juego sigue limitando el suyo en `motor.js`). Un nodo nuevo, `mkw`:
`mkw/vr/{uid}` (el VR y el BR de Retro Rewind de cada uno) y
`mkw/records/{pista}-{cat}/{uid}` (su mejor tiempo por pista y categoría);
todos leen, cada uno escribe solo lo suyo, y un récord solo se reemplaza por
uno mejor (`juegos/mkw/docs/firebase-mkw.md` §4–6). El vestíbulo va por
`jugadas` (`ajuste`, `anfitrion`, `empieza`, `vuelve`) y las carreras van de
navegador a navegador por la malla WebRTC; `vivo/<pid>/rtc` solo presenta.
Sin publicar, la sala de Mario Kart Wii no se puede crear. Pegar
`firebase/database.rules.json` entero y **Publicar**.

**Storage** (2026-10-18): `firebase/storage.rules` suma el bloque
`match /mkw/{uid}/partidas.mkwp` — las partidas de cada persona en la nube
(un paquete por cuenta, ~0,1 MB): solo su dueño lo lee y lo escribe, tope de
8 MB, con `customMetadata.uid` igual al suyo y nunca HTML ni JavaScript. Sin
publicarlo el juego funciona igual, pero las partidas quedan solo en ese
navegador (la nube contesta «sin permiso» y el juego sigue con lo local).
Pegar `firebase/storage.rules` entero en Storage → Reglas y **Publicar**.

### ⚠ Budokai Tenkaichi 3 pide publicar otra vez (2026-10-14)

`'bt3'` tiene que estar en la lista del campo `juego` y en la de `logros`.
No hay nodo nuevo: el vestíbulo va por `jugadas` (`anfitrion`, `ajuste`,
`disco`, `empieza`, `vuelve`) y la pelea va de navegador a navegador por la
malla WebRTC; `vivo/<pid>/rtc` solo presenta a los dos al empezar cada pelea.
Sin publicar, la sala de BT3 no se puede crear (el juego de un jugador,
`juegos/bt3/`, funciona igual). Pegar `firebase/database.rules.json` entero y
**Publicar**.

### ⚠ Memazo pide publicar otra vez (2026-10-18)

`'memazo'` tiene que estar en la lista del campo `juego` y en la de
`logros`. No hay nodo nuevo: los memes, las notas y los cierres de cada
etapa van por `jugadas` (`arranca`, `meme`, `nota`, `cierra`), y las rondas
y el tiempo de la sala entran como `rondas` y `tiempo` por `$otro`. La regla
de `jugadas/$n/at` ahora vale también para Memazo: el plazo para escribir y
para calificar se juzga con esa hora. Sin publicar, la sala de Memazo no se
puede crear. Pegar `firebase/database.rules.json` entero y **Publicar**, o
usar el botón **Copiar las reglas** del cartel de la página de juegos.

**Plantillas reales y GIFs (también 2026-10-18).** La sala de Memazo elige
de dónde salen las plantillas. Las **reales** vienen de la API pública de
Imgflip y no piden nada. Los **GIFs** vienen de GIPHY, que pide una clave:

1. Crear una cuenta en [developers.giphy.com](https://developers.giphy.com/dashboard/)
   → *Create an App* → **API** (no SDK) y copiar su *API Key*.
2. En Realtime Database → Datos, crear el nodo `giphy` con un hijo `clave`
   y pegar ahí la clave (texto, sin comillas).

Las reglas nuevas traen `giphy` legible por quien tenga sesión y no
escribible desde la web, como `discord`. La clave queda a la vista de
quien juegue (cada navegador la usa para buscar), igual que la de
Firebase; GIPHY la limita por cantidad de llamadas, y si se abusa se
cambia por otra en ese nodo sin tocar el código. Sin clave, una sala de
GIFs ofrece los dibujos de la casa.

### ⚠ Pool 8 pide publicar otra vez (2026-10-20)

`'pool'` tiene que estar en la lista del campo `juego` y en la de `logros`.
No hay nodo nuevo: los tiros van por `jugadas` (`tiro` con `dx`, `dy`, `f`,
`a`, `b` y, si hace falta, `px`, `py`, `c`), y el formato de la sala entra
como `cupo` (2 = 1 contra 1, 4 = 2 contra 2), `pareja` y `guia` por `$otro`.
Sin publicar, la sala de Pool no se puede crear. **Tacos y cofres
(también 2026-10-20):** hay un nodo nuevo, `cofres/<uid>/<clave>` = `{at, p}`
(`at === now`, `p === 500`, una vez por clave); sin publicar, comprar un cofre
falla con `PERMISSION_DENIED` y el resto del Pool juega igual. El taco
equipado va en `users/<uid>/taco` y no pide reglas. Pegar
`firebase/database.rules.json` entero y **Publicar**, o usar el botón
**Copiar las reglas** del cartel de la página de juegos.

### ⚠ El cierre de la economía pide publicar otra vez (2026-10-25)

Cada pestaña de Juegos bajaba la historia entera de gastos (~3,8 MB) para
calcular las monedas. Ahora un administrador la «cierra»
(`colabtex/src/juegos/cierre.js`):

- `economiaCierre` = `{v, T, d, por, at}`: el estado de la economía hasta
  la hora `T`. Lo lee cualquiera con sesión; lo escribe solo un
  administrador.
- `archivo/…`: lo viejo de `casino`, `cartas` y `mercado`, con las mismas
  rutas. Solo lo leen y escriben los administradores.
- `juegosVersion/min`: la versión mínima de Juegos (el sello `?v=`). La
  lee cualquiera con sesión; la escribe un administrador. Una pestaña más
  vieja se tapa y pide recargar.
- Además: los administradores pueden borrar en `casino`, `cartas/s|g|r` y
  `mercado/o|t` (es lo que mueve al archivo); nadie puede volver a escribir
  una clave archivada, y una carta de un sobre archivado se puede graduar.

**El orden importa:**

1. Publicar estas reglas **antes del primer cierre**: sin ellas el cierre
   no se puede escribir.
2. Subir el código (la página nueva ya sabe leer el cierre).
3. El primer cierre está programado para el **lunes 26-10-2026 a la 1:30
   (Chile)** (`PRIMER_CIERRE` en `colabtex/src/juegos/cierre.js`): lo hace
   sola la página del primer administrador que tenga Juegos abierto desde
   esa hora. También se puede hacer antes a mano: `juegos.html#admin` →
   **Economía** → **Preparar cierre** → **Cerrar y archivar**. Después se
   rehace solo cada dos días.

Una pestaña abierta con la página vieja no conoce el cierre y, una vez
archivado lo viejo, ve saldos sin esa historia: podría dejar gastar lo que
no hay, y esa cuenta quedaría parada (se arregla con un ajuste en
**Monedas**). Lo ideal era esperar un día tras subir el código; el dueño
prefirió cerrar a la 1:30 y arreglar a mano lo que salga. Desde esta
versión existe `juegosVersion/min`: el cierre manual la sube y tapa las
pestañas con código más viejo, pero las abiertas antes de esta versión no
la conocen.

Si el panel dice que una cuenta parada frena el cierre, súmale lo que le
falta en la pestaña **Monedas** y vuelve a prepararlo.

### ⚠ Basta pide publicar otra vez (2026-12-04)

`'basta'` tiene que estar en la lista del campo `juego`, en la de
`jugadas/$n/at` (los plazos de cada etapa y el ¡Basta! se juzgan con esa
hora) y en la de `logros`. Los ajustes de la sala (`temas`, `propias`,
`cuantos`, `rondas`, `tiempo`, `cierre`, `juez`, `letras`, `puntaje`,
`charla`) entran por `$otro`, y la partida va por `jugadas` (`arranca`,
`lista`, `propone`, `retira`, `empieza`, `resp`, `basta`, `listo`, `objeta`,
`cierra`). El chat de voz es el de Yemas (`vivo/<pid>/voz`), sin cambios.

**Nodo nuevo, `bastaTemas`:** los temas más usados y los «hot topics»
(`{t, n, c, at}` por tema). Se lee solo con consulta (`orderByChild` `n` o
`at`, `limitToLast` ≤ 100) y cada escritura tiene que subir `n` en uno, no
subir `c` más de uno y llevar la hora del servidor. Límite honesto: alguien
con sesión y una consola puede inflar un tema de a uno, como pasa con el chat.
Sin publicar, la sala de Basta no se puede crear y las listas de populares
salen vacías (se ven los clásicos). Pegar `firebase/database.rules.json`
entero y **Publicar**.

### ⚠ Type Race pide publicar otra vez (2026-10-27)

`'typerace'` tiene que estar en la lista del campo `juego`, en la de
`jugadas/$n/at` (la largada y el corte se juzgan con esa hora) y en la de
`logros`. No hay nodo nuevo: los ajustes de la sala (`idioma`, `acentos`,
`texto`, `largo`, `final`, `tiempo`) entran por `$otro`, la carrera va por
`jugadas` (`arranca`, `meta`, `corta`) y la pista en vivo por
`vivo/<pid>/t/<uid>`, el mismo nodo del Tetris. Sin publicar, la sala de Type
Race no se puede crear (la práctica de un jugador, `juegos/typerace/`, no
toca Firebase y funciona igual). Pegar `firebase/database.rules.json` entero y
**Publicar**.

### PRO TAPAGOL (2026-12-29)

`'tapitas'` entra en la lista del campo `juego`, en la de `jugadas/$n/at` (el
reloj de cada tiro se juzga con esa hora) y en la de `logros`. No hay nodo
nuevo: el partido entero va por `jugadas`. Se publica solo al entrar a `main`.

### ⚠ Los desafíos de plantilla piden publicar otra vez (2026-10-27)

Un nodo nuevo, `plantillas` (`s`: lo que cada uno sube a la clasificación
de una plantilla; `p`: los premios cobrados, una vez cada uno), y un campo
nuevo en `cartas/s` (`pl`: los sobres gratis que regala un premio). Sin las
reglas publicadas, subir una plantilla o cobrar un premio falla con `PERMISSION_DENIED`
(el resto de PRODROP sigue igual). `test-rules.mjs` tiene sus casos («PRODROP: desafíos de plantilla»).

Además se quitó `users/<uid>/perfil/plantilla` («Mi plantilla» del perfil),
así que el orden importa por los dos lados: publica las reglas **justo
después** de que GitHub Pages sirva el sitio nuevo y sube la versión mínima
(`#admin` → Economía) para que recarguen las pestañas viejas. Una pestaña
vieja que guarde el perfil con su plantilla sería rechazada, y mientras las
reglas no estén, los desafíos no suben ni cobran.

### ⚠ El Pueblo de Mascotas pide publicar otra vez (2026-10-22)

Dos nodos nuevos para el Pueblo (la plaza y las visitas, estilo Pet Society):

- `mascotasPlaza/<uid>` = `{m, x, z, at, em?, ea?, b?, t?, ta?}`: quién
  pasea por la plaza, adónde va, su último gesto o baile y lo último que
  dijo (hasta 100 caracteres). Cada uno escribe solo la suya, con
  `at === now`, y se borra al salir o al desconectarse. Se lee **solo**
  con la consulta `orderByChild('at')` + `limitToLast(≤ 40)`: nadie baja
  la colección entera ni una entrada por clave.
- `mascotasCarinos/<dueño>/<origen~clave>/<visita>` = `{at}`: un cariño de
  una visita a la mascota de otro. Solo si esa mascota tiene estado, nunca
  a una propia, `at === now` y como mucho uno cada 20 horas por visita y
  mascota; no se borra. El dueño lee los suyos enteros; los demás, solo los
  de una mascota por su clave.

Sin publicar, el Pueblo abre pero nadie aparece en la plaza (el juego lo
dice) y hacer cariño da el aviso de reglas. El resto de Mascotas sigue
igual. Pegar `firebase/database.rules.json` entero y **Publicar**.

### ⚠ Mascotas pide publicar otra vez (2026-10-10)

Dos nodos nuevos, un cambio en el mercado y un campo nuevo del perfil:

- `mascotas/a`, `mascotas/r` y `mascotas/c`: las adopciones (la primera
  gratis, las demás 1000), los regalos (500) y las compras (comida a 20
  la ración, poción 1000, fondos 10–25, despedirse 0). Se escriben una vez
  y no se borran: son el gasto, como los sobres.
- `mascotasEstado/<uid>/<origen~clave>`: el estado de cada mascota (etapa,
  stats, lo que lleva puesto). Lo escribe su dueño y los demás lo leen por
  clave; nadie puede leer la colección entera.
- `mercado/o/$id/c` y `mercado/t/$id/dar|pedir`: además de las cartas
  aceptan objetos (`ob:<uid>~<clave>`) y mascotas (`ma:<uid>~<clave>`). Las
  ofertas de cartas de antes siguen valiendo igual.
- `users/<uid>/perfil/mascota`: la mascota del perfil (`{m, b}`). Sin
  publicar, guardar el perfil con una mascota elegida da
  `PERMISSION_DENIED` (el perfil entero, no solo la mascota).

Sin publicar, Mascotas no puede adoptar ni comprar (el juego lo dice en vez
de fallar mudo) y las ventas de mascotas u objetos dan `PERMISSION_DENIED`.
Pegar `firebase/database.rules.json` entero y **Publicar**.

### Aviso de salas nuevas en Discord (opcional)

Cada sala que se abre desde el vestíbulo puede anunciarse en un canal de
Discord: un mensaje con el juego, quién la abrió, las opciones elegidas y un
botón **Unirse a la sala**. No hace falta bot ni servidor. Es un *webhook*, y
el mensaje lo manda el navegador de quien abre la sala. Las revanchas no se
anuncian, y las salas abiertas desde `localhost` tampoco.

1. En Discord: **Editar canal → Integraciones → Webhooks → Nuevo webhook**.
   Ponle nombre y foto si quieres (el mensaje firma como «Paginita Pro ·
   Juegos») y pulsa **Copiar URL del webhook**.
2. Publica las reglas otra vez (pegar `firebase/database.rules.json` entero y
   **Publicar**). Traen un nodo nuevo, `discord`, que pueden leer los que
   tienen sesión (así se anuncia la sala de cualquiera) y que no puede
   escribir nadie desde la web.
3. En **Realtime Database → Datos**, crea a mano, en la raíz:
   - `discord/webhook` = la URL copiada
     (`https://discord.com/api/webhooks/…`).
   - `discord/mencion` (opcional) = `@here`, o `<@&ID_DEL_ROL>` para avisar
     a un rol. Sin este campo el mensaje no llama a nadie.

El mismo webhook anuncia también, a lo grande, cada récord de Mina Club,
Snake Club o Tetris Club que sube a alguien al podio (top 3) de su modalidad.
No necesita configuración aparte.

Para apagarlo, borra `discord/webhook`. Si alguien copia la URL y manda spam,
borra el webhook en Discord, crea otro y cambia el valor. No hace falta
recompilar ni publicar el sitio.

## 2. Reglas de Storage

1. Consola → **Storage** → pestaña **Reglas**.
2. Pega el contenido de [`storage.rules`](storage.rules) y publica.

Nota: en el plan gratuito (Spark), los proyectos creados después de octubre
de 2024 pueden no permitir activar Storage. **No pasa nada**: ColabTeX detecta
el fallo y guarda los archivos binarios (imágenes ≤ 3 MB) dentro de Realtime
Database automáticamente.

## 2b. CORS de Storage (OBLIGATORIO para descargar imágenes/PDF)

Si el sitio vive en un dominio distinto al de Firebase (p. ej.
`cstappung.github.io`), el navegador bloquea las descargas de Storage con un
error **CORS** (`No 'Access-Control-Allow-Origin' header…`). Esto pasa al
compilar un proyecto que usa una imagen o PDF subido a Storage. Hay que
autorizar el dominio en el bucket **una sola vez**:

1. Abre [Cloud Shell](https://console.cloud.google.com/?project=mi-pagina-pro&cloudshell=true)
   (el icono `>_` arriba a la derecha en la consola de Google Cloud). Ya viene
   con `gcloud`/`gsutil` autenticado a tu proyecto.
2. Sube el archivo [`cors.json`](cors.json) de esta carpeta (menú `⋮` → *Upload*
   en Cloud Shell) **o** créalo pegando su contenido con:

   ```
   cat > cors.json <<'EOF'
   [
     {
       "origin": ["https://www.paginita-pro.cl", "https://paginita-pro.cl", "https://cstappung.github.io", "http://localhost:8123", "http://127.0.0.1:8123"],
       "method": ["GET", "HEAD"],
       "maxAgeSeconds": 3600,
       "responseHeader": ["Content-Type", "Content-Range", "Accept-Ranges", "Content-Length"]
     }
   ]
   EOF
   ```

3. Aplícalo al bucket (ojo: el bucket es `firebasestorage.app`, el que aparece
   en `storageBucket` de la config):

   ```
   gcloud storage buckets update gs://mi-pagina-pro.firebasestorage.app --cors-file=cors.json
   ```

   (Alternativa con la herramienta antigua: `gsutil cors set cors.json gs://mi-pagina-pro.firebasestorage.app`.)

4. Verifica:

   ```
   gcloud storage buckets describe gs://mi-pagina-pro.firebasestorage.app --format="default(cors_config)"
   ```

Recarga la página (Ctrl+Shift+R) y vuelve a compilar: las imágenes/PDF ya se
descargan. Si más adelante cambias de dominio, añádelo a `origin` y repite el
paso 3.

## 3. Dominios autorizados para el login

Consola → **Authentication** → **Settings** → **Authorized domains** → *Add domain*:

- `www.paginita-pro.cl` y `paginita-pro.cl`  ← el dominio propio del sitio
- `TU-USUARIO.github.io`  ← el dominio de GitHub Pages donde publiques

(`localhost` ya viene autorizado, así que la vista previa local funciona sin más.)

### La app de la pantalla de inicio del iPhone (una vez)

En la página guardada en el inicio del iPhone la ventana emergente de
Google no vuelve a la app, así que ahí el sitio inicia sesión **por
redirección** y con el ayudante de Firebase servido desde el propio dominio
(`https://paginita-pro.cl/__/auth/…`, carpeta `__/` del repo, que copia el
flujo **Copiar el ayudante de inicio de sesión de Firebase** de GitHub
Actions; `_config.yml` le dice a GitHub Pages que publique esa carpeta).
Falta un paso que solo se hace en la consola:

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials?project=mi-pagina-pro)
   → **APIs y servicios → Credenciales** → el cliente **OAuth 2.0** de tipo
   *Aplicación web* (se llama «Web client (auto created by Google Service)»).
2. En **URI de redireccionamiento autorizados** → *Agregar URI*:
   `https://paginita-pro.cl/__/auth/handler` → **Guardar** (tarda unos minutos).

Sin ese paso, en la app del iPhone Google responde `redirect_uri_mismatch`;
Safari, Chrome y el PC no cambian (siguen con la ventana emergente). Para
renovar la copia del ayudante: Actions → ese flujo → *Run workflow*.

### «Iniciar sesión con GitHub» en ColabTeX (opcional, una vez)

El botón **⎇ GitHub** del editor funciona sin esto: cada persona puede pegar
un token personal. Este paso solo activa el botón «Iniciar sesión con
GitHub», que es más cómodo. No toca reglas de la base.

1. En GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**
   (en tu cuenta, o en la organización si el sitio es de una).
   - *Homepage URL*: `https://paginita-pro.cl`
   - *Authorization callback URL*: `https://mi-pagina-pro.firebaseapp.com/__/auth/handler`
   - Crear → copiar el **Client ID** y generar un **Client secret**.
2. Consola de Firebase → **Authentication → Sign-in method → Agregar
   proveedor → GitHub** → pegar Client ID y Client secret → **Habilitar**.
3. Opcional: en la misma pantalla, **Settings → User account linking**
   puede quedarse en «Link accounts that use the same email».

Mientras no esté hecho, el botón responde «El inicio de sesión con GitHub no
está activado en este sitio todavía» y el panel ofrece el token personal.
La credencial nunca pasa por la base: queda en el navegador de cada persona.

### Más formas de entrar: correo y GitHub (una vez)

El cuadro «Iniciar sesión» (`colabtex/src/inicio-sesion.js`) ofrece Google,
GitHub y correo con contraseña. Mientras una forma no esté
activada aquí, su botón responde «todavía no está activado» y nada más se
rompe. **No cambies** *Authentication → Settings → User account linking*:
debe quedar en «Link accounts that use the same email» (una cuenta por
correo), que es lo que hace que el mismo correo llegue a la misma cuenta.

**Correo y contraseña.** Consola de Firebase → **Authentication → Sign-in
method → Add new provider → Email/Password** → activar el primer
interruptor (no hace falta «Email link») → *Save*. Recomendado: en
**Authentication → Templates** poner el idioma de las plantillas en
*Spanish*, para que el correo de «¿Olvidaste tu contraseña?» llegue en
castellano.

**GitHub.** Si ColabTeX ya conectaba GitHub con «Iniciar sesión con
GitHub», el proveedor ya está activo y no hay nada que hacer. Si no:
1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**.
   Homepage: `https://paginita-pro.cl`. Callback:
   `https://mi-pagina-pro.firebaseapp.com/__/auth/handler`.
2. *Generate a new client secret*, y en Firebase → **Sign-in method → GitHub**
   pegar Client ID y secreto → *Save*.
GitHub admite una sola URL de vuelta, así que en la app del iPhone (que
vuelve por paginita-pro.cl) el botón de GitHub no aparece.

## 4. Publicar en GitHub Pages

Desde la carpeta del proyecto (el repo git ya está preparado):

```
git remote add origin https://github.com/TU-USUARIO/NOMBRE-REPO.git
git push -u origin main
```

Luego en GitHub: **Settings → Pages → Source: Deploy from a branch →
Branch: main / (root) → Save**. En un par de minutos el sitio queda en
`https://TU-USUARIO.github.io/NOMBRE-REPO/`.

### Dominio propio (www.paginita-pro.cl)

1. **DNS** (donde se administren los DNS del dominio; NIC Chile solo delega a
   unos servidores de nombres): un `CNAME` de `www` → `cstappung.github.io.`, y
   para el dominio desnudo cuatro `A` → `185.199.108.153`, `185.199.109.153`,
   `185.199.110.153`, `185.199.111.153` (y si se quiere IPv6, `AAAA` →
   `2606:50c0:8000::153` … `2606:50c0:8003::153`). Con Cloudflare, el registro
   va en «Solo DNS» (nube gris) hasta que GitHub emita el certificado.
2. GitHub → **Settings → Pages → Custom domain**: `www.paginita-pro.cl` →
   *Save*. Eso crea el archivo `CNAME` en la raíz del repo; no hay que
   borrarlo. Cuando el chequeo de DNS pase, marcar **Enforce HTTPS**.
3. Añadir el dominio en los tres sitios que dependen del origen: dominios
   autorizados del login (sección 3), CORS de Storage (sección 2b, paso 3) y la
   restricción de la API key (sección 0, punto 3).

Lo que el navegador guarda por origen (`localStorage`, IndexedDB, la sesión de
Google) no viaja al dominio nuevo: hay que iniciar sesión otra vez, y las
carpetas enlazadas con «Abrir en VS Code» se vuelven a elegir. Lo que vive en
Firebase (proyectos, partidas, monedas, cartas) sigue igual.

Avisos:
- El repo pesa ~220 MB por el motor LaTeX (`vendor/busytex/`). El archivo
  más grande (99.7 MiB) queda justo bajo el límite de 100 MiB de GitHub.
- GitHub Pages en cuentas gratuitas requiere que el repo sea **público**.

## 5. Servidor de Pro Kingdoms (Cloud Functions)

El mundo compartido de Pro Kingdoms (otros jugadores en tu mundo, mercado entre
personas, gremios, chat, conquista y ranking) lo atiende una Cloud Function,
`prokingdoms`, que está en la carpeta `functions/`. Usa el mismo servidor del
juego (`juegos/prokingdoms/server/sim.js`) y guarda su estado en la RTDB
(`prokingdoms/`, que nadie de la web puede leer). Pide el plan **Blaze**.
**Se publica sola** cuando un cambio suyo llega a `main` (flujo «Publicar
servidor de Pro Kingdoms» en la pestaña Actions), con la llave de la sección 6.
Los pasos de aquí abajo son para la primera vez o para subirla desde tu PC.
Mientras `juegos/prokingdoms/servidor.json` tenga la `url` vacía, el juego
sigue en modo local, como hasta ahora.

Una vez:

1. Instala la CLI de Firebase (necesitas Node 22 o más nuevo) e inicia sesión
   con la cuenta dueña del proyecto:

   ```
   npm install -g firebase-tools
   firebase login
   ```

2. En la carpeta del repo, actualizada (`git pull`), instala lo que usa la
   función:

   ```
   cd functions
   npm install
   cd ..
   ```

3. Publica las reglas de la base (sección 1). Traen `betaTesters` y el nodo
   cerrado `prokingdoms`. Lo de siempre: pega `firebase/database.rules.json`
   en la consola y pulsa **Publicar**.

4. Sube la función:

   ```
   firebase deploy --only functions --project mi-pagina-pro
   ```

   - La primera vez activa sola varias APIs de Google Cloud (Cloud Functions,
     Cloud Build, Artifact Registry, Cloud Run, Eventarc) y tarda unos
     minutos. Si pregunta algo, contesta que sí.
   - Si pregunta cuántos días guardar las imágenes de contenedor, contesta
     **1**: así no se acumulan y no cobran almacenamiento.
   - Antes de subir, copia sola a `functions/juego/` lo que necesita del juego
     (`prepara.js`, el predeploy de `firebase.json`).
   - Al terminar muestra la dirección: `Function URL (prokingdoms(us-central1)):
     https://prokingdoms-….a.run.app`. **Cópiala.** También responde en
     `https://us-central1-mi-pagina-pro.cloudfunctions.net/prokingdoms`.

5. Pon un tope de aviso de gasto: Google Cloud → Facturación → **Presupuestos y
   alertas** → un presupuesto de 5 USD con aviso por correo (sección 0, punto
   5). La función ya trae sus propios frenos: una sola instancia
   (`maxInstances: 1`), un límite de pedidos por IP y por jugador, y el juego
   sincroniza cada 15 s.

6. Pega la dirección en `juegos/prokingdoms/servidor.json` (`"url": "https://…"`)
   y publica el sitio. Desde ese momento, quienes abren Pro
   Kingdoms entran al mundo compartido: arriba ven «● Mundo 1» en vez de
   «○ Modo local». Si el servidor no contesta, el juego entra solo en modo
   local. (Hasta el 2026-11-11 solo entraban los beta testers: `SOLO_BETA`
   en `functions/index.js`.)

Cada vez que cambie `functions/` o el servidor del juego
(`juegos/prokingdoms/server/sim.js`, `js/data.js` o `js/world.js`), GitHub la
sube sola unos minutos después del merge. Si el flujo sale en rojo, sigue
funcionando el servidor anterior. Para lanzarlo a mano: **Actions** →
«Publicar servidor de Pro Kingdoms» → **Run workflow** sobre `main`.

Un cambio que reinicia el mundo (`D.MUNDO_VER`) **no** se publica solo, porque
borra los reinos de todos: hay que lanzarlo a mano marcando la casilla
«Acepto que se BORRE el mundo compartido».

Para ver qué pasa: `firebase functions:log --only prokingdoms`. Lo sospechoso
(recolección o recursos imposibles, ráfagas de pedidos) queda en ese registro
y en `prokingdoms/sospechas` en la base. Para reiniciar el mundo de cero,
borra el nodo `prokingdoms` en la consola y vuelve a subir la función (el
paso 4 apaga la instancia vieja, que tenía el mundo en memoria).

**Costo esperado**: $0 a esta escala. La capa gratis de Cloud Run (2 millones
de pedidos y 180.000 vCPU-segundos al mes) alcanza para miles de horas de
juego al mes; cada jugador conectado hace unos 240 pedidos por hora. Lo que
la función lee de la base (el estado del mundo al arrancar en frío, la
partida al entrar) cuenta como descarga de la RTDB. Escribir no se cobra.

Probarla sin tocar la base real, con los emuladores:

```
firebase emulators:start --only auth,database,functions --project mi-pagina-pro
cd functions && npm run prueba
```

## 6. Publicar las reglas solas desde GitHub (una vez)

El flujo `.github/workflows/reglas-firebase.yml` («Publicar reglas de
Firebase» en la pestaña Actions) publica `database.rules.json` y
`storage.rules` cada vez que llegan cambiados a `main`. Antes corre la prueba
completa de reglas y un ensayo en Firebase; si algo falla, no publica nada.
Para entrar a Firebase necesita una llave guardada en GitHub:

1. Abre las [cuentas de servicio de Google Cloud](https://console.cloud.google.com/iam-admin/serviceaccounts?project=mi-pagina-pro)
   con la misma cuenta de Google con la que entras a Firebase, y pulsa
   **Crear cuenta de servicio**.
2. Nombre: `github-reglas`. Pulsa **Crear y continuar**.
3. En «Otorga a esta cuenta de servicio acceso al proyecto» agrega tres
   roles: **Administrador de Firebase** (Firebase Admin), **Consumidor de
   Service Usage** (Service Usage Consumer) y **Usuario de cuentas de
   servicio** (Service Account User; sin él se publican las reglas, pero no
   el servidor de Pro Kingdoms). Pulsa **Continuar** y **Listo**.
4. En la lista, entra a `github-reglas@…` → pestaña **Claves** → **Agregar
   clave** → **Crear clave nueva** → **JSON** → **Crear**. Se descarga un
   archivo `.json`: es la llave, no la compartas.
   (Si Google dice que la creación de claves está deshabilitada por una
   política de la organización, hay que desactivar la política
   `iam.disableServiceAccountKeyCreation` del proyecto.)
5. En GitHub, abre [Settings → Secrets and variables → Actions](https://github.com/cstappung/Paginita-Pro/settings/secrets/actions)
   del repositorio (hace falta ser administradora del repo) y pulsa **New
   repository secret**. Nombre: `FIREBASE_SERVICE_ACCOUNT`. En «Secret»
   pega el contenido **completo** del archivo (ábrelo con el Bloc de notas,
   selecciona todo y copia). Pulsa **Add secret**.
6. Borra el archivo `.json` del computador (y de la papelera).
7. Pruébalo: pestaña **Actions** → «Publicar reglas de Firebase» → **Run
   workflow** sobre `main`. Si termina en verde, las reglas de la consola ya
   son las de `main` (en Database → Reglas → historial aparece la versión
   nueva).

Si la cuenta ya existía con dos roles, agrega el tercero en
[IAM](https://console.cloud.google.com/iam-admin/iam?project=mi-pagina-pro):
lápiz junto a `github-reglas@…` → **Agregar otro rol** → **Usuario de cuentas
de servicio** → **Guardar**. La llave de GitHub no cambia.

Sin el secreto el flujo igual valida las reglas, pero termina con un aviso
amarillo «Reglas sin publicar» y hay que publicarlas a mano como siempre.
Para cortarlo, borra el secreto en GitHub o la clave en Google Cloud.

## 7. Multicanal (una vez)

El servidor de Multicanal (`functions-multicanal/`) se publica solo desde
GitHub («Publicar servidor de Multicanal» en la pestaña Actions) cuando un
cambio suyo llega a `main`. Va aparte del de Pro Kingdoms y usa la misma llave
de la sección 6. Antes de la primera vez:

1. Activa tres servicios de Google Cloud con
   [este enlace](https://console.cloud.google.com/flows/enableapi?apiid=secretmanager.googleapis.com,cloudtasks.googleapis.com,cloudscheduler.googleapis.com&project=mi-pagina-pro)
   (Secret Manager, Cloud Tasks y Cloud Scheduler).
2. En [IAM](https://console.cloud.google.com/iam-admin/iam?project=mi-pagina-pro),
   lápiz junto a `github-reglas@…` → **Agregar otro rol**, tres veces:
   **Administrador de Secret Manager**, **Administrador de Cloud Tasks** y
   **Administrador de Cloud Scheduler** → **Guardar**.
3. Actions → «Publicar servidor de Multicanal» → **Run workflow** sobre `main`.
   Al final revisa cada pieza. Si alguna sale en `false`, a la cuenta
   `947244697252-compute@developer.gserviceaccount.com` le falta un permiso:
   - `llave`: **Usuario con acceso a secretos de Secret Manager**.
   - `archivos`: **Administrador de objetos de almacenamiento**.
   - `trabajos`: **Encolador de Cloud Tasks** y **Usuario de cuentas de
     servicio**.
4. Registra **una app por red**: con ella conectan sus canales todos los
   grupos, sin ver claves. En cada una agrega la dirección de redirección
   `https://paginita-pro.cl/multicanal/conectar.html`. Después entra a
   Multicanal con tu cuenta de administración → **Apps del sitio**
   (`multicanal.html#/sitio`), pega las claves y guarda. Mientras «Abierta a
   todos» esté sin marcar, solo tú puedes conectar; los demás ven
   «Próximamente». No hay que publicar nada para abrir una red.
   - **YouTube** (Google Cloud): activa YouTube Data API v3 y YouTube
     Analytics API, publica la pantalla de consentimiento y pide la
     [verificación](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification).
     En modo de prueba entran 100 personas que tú agregas y el permiso vence
     cada 7 días; publicada sin verificar, avisa y admite 100 en total.
     Permisos («Acceso a los datos»): `youtube.upload`, `youtube.readonly`,
     `yt-analytics.readonly` y `youtube.force-ssl` (comentarios, y editar
     videos ya publicados).
   - **TikTok**: app «Web» con Login Kit y Content Posting API. Hasta que la
     aprueben, solo Sandbox (10 cuentas). Publicar directo en cuentas
     públicas pide además una
     [auditoría](https://developers.tiktok.com/docs/en/content-sharing-guidelines),
     que rechaza herramientas de uso privado.
   - **Meta** (Instagram y Facebook): acceso avanzado de cada permiso
     (App Review) y
     [verificación del negocio](https://developers.facebook.com/documentation/development/graph-api/overview/access-levels).
     Antes, solo entran quienes tienen un rol en la app. Para los comentarios
     agrega `instagram_manage_comments`, `pages_read_user_content` y
     `pages_manage_engagement`, y **después** marca «Pedir permiso para leer y
     contestar comentarios» en Apps del sitio (antes, Meta rechaza el ingreso).
   - **Comentarios de TikTok**: TikTok no los entrega. Se leen con una clave de
     Buffer que incluya `engagements:read` y `engagements:write` (Claves).

La llave `MULTICANAL_LLAVE` la crea el flujo la primera vez y vive en Secret
Manager. **No la borres ni la cambies**: con otra, los grupos tendrían que
volver a conectar todas sus cuentas y pegar otra vez sus claves.

**Costo**: con poco uso, casi todo cabe en la capa gratis (el reloj que corre
cada minuto incluido). Lo que crece es subir videos: por eso hay topes de 3 GB
diarios por grupo y 25 GB entre todos (`LIMITS` en
`functions-multicanal/src/grupos.js`).
