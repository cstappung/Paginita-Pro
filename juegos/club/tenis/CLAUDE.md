# PRO TENIS (`juegos/club/tenis/`, id `tenis`)

Tenis estilo Wii Sports: la cancha se ve en el computador y el celular es la
raqueta. Club `#solo/tenis` y sala en línea `tenis` (`colabtex/src/juegos/tenis.js`,
que carga esta misma página con `?modo=online`).

## Mapa
- `motor.js` — simulación determinista (física, puntos, rival, dobles). La usan el
  juego, el verificador antitrampas y el online. **Se edita a mano** (no se compila).
- `colabtex/src/tenis/` — pantalla (`main.js`), 3D, sonido, celular y online.
  Compilar: `node scripts/build-tenis.js` (genera `tenis.js` y `control.js`).
- `escalera.js` — Escalera Pro (nivel 0–2400, «Pro» en 1000).
- `estadio/` — texturas horneadas en Blender (`colabtex/tenis3d/`).

## Reglas
- Cambiar la física o el rival de `motor.js` sube `VERSION`: las pruebas viejas no se rejuegan.
- `build-tenis.js` parcha el texto de `juegos/hero/js/rock/escena.js` (los
  personajes son los rockeros de PRO HERO): si cambia allá, la compilación avisa.
- La clave de logros y monedas es `tenisclub` (la sala es `tenis`).
- Modos: Copa, Escalera Pro, Exhibición, Peloteo, dos jugadores y en línea. Solo
  Copa y Peloteo dan puntaje; Escalera y Exhibición son sin conexión, y el nivel
  de la Escalera vive en este navegador (`localStorage`), sin tabla.
- Los jugadores no tienen que ser fotorrealistas; el estadio sí. Nada de MakeHuman.
- Cada cambio visual se compara a ciegas (actual contra nuevo) antes de entrar.

## Retraso del celular (no lo subas)

- `gesto.js` avisa dos veces: `alInicio` en la primera lectura del movimiento (mensaje `ini`:
  el PC mueve la raqueta con `W.amaga`) y `alGolpe` a los 45 ms como mucho. No alargar esa espera.
- El golpe va por los dos canales y dos veces por el que no reenvía; `n` quita las copias.
  Un canal seguro solo hace esperar a todo cuando el wifi pierde un paquete.
- El celular mide el viaje (`ping`/`eco`), lo muestra y lo manda en `ida`; el PC lo suma a `a`
  (tope 6 pasos = 100 ms) para juzgar el golpe cuando se hizo y no cuando llegó.
- La postura va en cada lectura (~60/s): mueve la raqueta entre golpes y mantiene despierto el wifi.
- Sin conexión directa los golpes van por la base («Conectado por internet»): es lento, no hay arreglo aquí.

## Sombras (dos trampas)

- El juego usa three **r160** (la de PRO HERO): no existe `shadow.intensity`, se ignora en
  silencio. Para aclarar la sombra se toca el material (`estadio.js`, piso).
- La caja de sombras del sol se mide **vista desde el sol**: ahí el largo de la cancha cae a lo
  ancho (`left/right` ±16,5). Con ±8,5 tres de cuatro jugadores no tenían sombra.
