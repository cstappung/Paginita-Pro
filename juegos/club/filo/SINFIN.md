# «Sin fin», el modo infinito de FILO

Cada 2.500 m cambia la zona (mapa, rivales y mecánica): `ZONAS.md`.

Nivel `sinfin` (`infinito: true`), se abre al terminar el nivel 1. Motor:
`motor-infinito.js`; tramos: `niveles/tramos.js`; el trazado:
`niveles/sinfin.trazado.js`. Pantalla: `S/vidas.js` (metros, vidas, brasas,
arma, Apagón), `S/puerta.js` (arco que anuncia el arma), `S/mudanza.js` (la
ciudad que se recicla), `S/armas.js` (carga y cambia las tres armas).

## Las reglas

- La ciudad se arma con 13 tramos en orden al azar según una semilla, sin
  repetir ninguno de los últimos cinco. Con más tramos, más rivales y más bravos.
- **Vidas**: se parte con 3, tope 5. Morir gasta una y se sigue en ese tramo.
- **Brasas**: cada tramo limpio (sin morir y sin dejar a nadie en pie) da una.
  Con 4 se gana una vida; cada vida pide una brasa más (tope 8). Morir apaga
  las que se llevaban.
  En pantalla no se dice «brasa»: es el rombo ámbar junto a las vidas, que se
  llena, con «2 de 4 tramos limpios para otra vida» y qué falta en este tramo.
  Pía pidió que recuperar vidas se notara: no volver a dejarlo en puntitos.
- **Arma nueva cada 3 tramos.** Las tres primeras son siempre espada, maza y
  pistola; después al azar, sin repetir la que se tiene. El arco se ve dos
  tramos antes (`arma(g, n + 2)`).
- **El Apagón** se come la ciudad por detrás: esperar cuesta una vida.
- **Puntaje: los metros**, que solo suben.
- `calma`: en los primeros seis tramos apuntan más lento y la bala viene más
  suave. Sin eso, quien recién empieza duraba 20 segundos.

Los números están en `I`. Simulado con 40 partidas por perfil (no son
personas): principiante 700 m y 80 s; intermedio 1.400 m y 2,5 min; quien juega
bien 1.400 m, y uno de cada diez pasa 2.800 m. Medallas de monedas en
`solo/filo-niveles.js` (`PAGO_SINFIN`: 250, 600, 1200 y 2500 m).

## Con la pistola hay que abrirse paso

Pedido de Pía (23 dic 2026): en «Sin fin» la pistola tiene que abrir partes del
mapa, como en su nivel. Los modelos están en `niveles/cierres.js`: portones
(`A` a `D`), pantalla que se suelta (`I`, `J`), contenedor (`K`) y bidón (`O`).

- Solo en tramos que se cruzan con pistola: un portón (a veces dos) y un cruce
  de más de 20 m al salir. El primero siempre es el contenedor, el más fácil.
- Son copias fijas (`RANURAS`) que el motor muda (`modulo`, `comb.muda`) y
  `tiros.js` dibuja (`mudate`). Sin luz horneada: caben en cualquier tramo.
- Dónde cabe un portón lo dice el tramo (`cierre`), y necesita fachada a los
  dos lados. Mide 9,4 m: con 6,2 un robot que solo insistía con saltos e impulsos casi siempre lo pasaba.
- Bajo el contenedor no puede haber nada que se pise: con el caballete a −3 m
  se cruzaba sin disparar. El hueco no puede bajar de 22 m (a 19 se saltaba).
- Con pistola sale un rival menos. Así las tres armas quedan parejas; antes
  quien empieza moría el doble con ella.

## Agregar o cambiar un tramo

- Un tramo va de z 0 a −`L`, con todas sus cajas adentro; `sale` es donde
  termina el piso. `sitios` = dónde puede haber rivales y de qué tipo (`v m e r`).
  `desde` = primer tramo en que puede salir. El test lo hace correr por el robot.
- La luz se hornea por tramo, separado de los demás (`aparte`): cambiar cajas
  obliga a hornear (`hornea.py`, unos 5 minutos por tramo) y a pasar `chico.py`.
- Los letreros de torres que no se dibujan se saltan (`en_franja` en `viste.py`):
  quedaban flotando.
- Los cuerpos son un grupo fijo (`RANURAS`): `llega(i)` y `va(i)` los mudan.

## Clasificación

Tabla `club-filo-sinfin`: `puntos` son los metros y gana el mayor. La prueba es
la misma de los niveles más `o.semilla`; el verificador la corre entera y
compara los metros. No tiene modo tranquilo en la tabla.

## Para mirarlo

`index.html?nivel=sinfin&c=media&dpr=1&semilla=5&inmune`. Avisos y notas usan
animación de CSS con reloj de verdad: para fotografiarlos hay que pausarlas con
`document.getAnimations()`. `MUDA` en `mundo.js` marca lo que solo
hace este modo.
