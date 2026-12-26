# Trastienda: detalle

Compañero de `CLAUDE.md`. No se lee entero: `grep -n` el tema y leer esa parte.

## Niveles 6 y 7, el hospital y el supermercado (Pía, 26 dic 2026)

Pedido: que cada nivel tenga un objetivo distinto, y no «activar tres cosas y
salir por una puerta». El 6 es **escapar** y el 7 es **cazar**. Ninguno usa
tableros, fusibles ni escondites.

- **Dónde está.** Motor: `motor/hospital.js` y `motor/super.js` (plano, monstruo,
  robot, avisos por la red). Pantalla: `src/trastienda/fondo/` (`mundo.js` reparte;
  `hospital.js` y `super.js` ponen las cosas; `bestias.js`, los dos monstruos;
  `partida.js`, sucesos y luz; `sonido.js`; `textos.js`). Modelos: `trastienda3d/esculpe_fondo.py`
  y `muebles_fondo.py` (`piezas_fondo`, se baja al entrar). Sonido: `sonidos_fondo.py` → `audio/fondo.mp3`.
  En lo compartido solo hay enganches: `propio(est)` en `motor.js`, `deFondo` en
  `main.js`. Un nivel nuevo con reglas propias se agrega igual.
- **Dos sucesos para todo**: `hace` (lo de una persona) y `pasa` (lo que decide
  quien dirige). Van por la red y los aplica `aplica` de cada nivel; lo nuevo entra ahí,
  no en `MIOS`/`SUYOS`.
- **Los niveles 1 a 5 no cambian con la misma semilla** por culpa de estos dos: se comparó plano y partida.

### 6, el hospital: el Camillero
- Un corredor de 208 tramos que dobla sobre sí mismo. La alarma suena sola: no se puede esperar al comienzo.
- No se cansa y va más rápido que quien camina. Se le gana botando cosas (`tum`), cerrando cortafuegos (`cor`, `vida` 8,5, 7 y 6 s) y no siguiendo los letreros chuecos (`miente`), que llevan a un fondo ciego.
- El letrero derecho siempre dice la verdad y el chueco siempre miente: es la única pista, una prueba lo comprueba. Nunca van tres iguales seguidos.
- Después de cerrar un cortafuego hay 3 s en que seguir apretando no lo abre (`cerroT`): la misma tecla hace las dos cosas y la gente la deja apretada.
- Al atraparte se despierta en el último cortafuego que alguien pasó (`hito`).
- Si una puerta está entre él y alguien se decide por el camino a pie (`medio`), no por el lado: el pasillo da la vuelta y él cruzaba puertas cerradas.
- Medido (12 partidas): sin cuidado 1, cuidado medio 10, mucho 12, de a dos 12. Dura cerca de 2 min 40 s.

### 7, el supermercado: la Rastrera
- No ve ni oye: sigue las pisadas unos segundos detrás. El piso mojado no las guarda y lava los zapatos; la carne de los congeladores la distrae.
- Ganar: que cruce una cámara de frío detrás de ti, bajar la palanca con ella adentro y **mantener** el frío (6,5 s la cría, 9 la madre). Si se suelta, rompe la cortina y esa cámara no sirve más un rato (`rota` 40 s).
- La puerta de calle no se abre con la primera: era la cría. La segunda es más grande y sale a los 13 s.
- Cada cámara tiene palanca en las dos bocas. Sin eso no hay por dónde salir y volver.
- Es la escena más pesada (680 mil triángulos): lo lejano usa piezas simples, `DESDE` y `LEJOS` en `fondo/mundo.js`. Mueble nuevo con detalle: necesita su versión `…Lejos`.
- Medido: 7 a 8 de 8 con cuidado, una o dos personas.

### Trampas
- `aTinte` solo tiñe metal y tela.
- La captura mueve huesos que otros cuadros también mueven: las posiciones se ponen, no se suman (la Rastrera salía volando).
- La barra de «Aire» y «Frío» (`N.barra`) va arriba (`.ts-aliento.alto`): abajo quedaba debajo del aviso de la tecla.
- Pruebas: `tests/trastienda-fondo.test.cjs`. Escena de Novedades: `trastiendaurgencias`.
