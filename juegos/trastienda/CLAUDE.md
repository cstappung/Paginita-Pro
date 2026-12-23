# Trastienda (terror en los Backrooms)

Primera persona, realista, de tensión. Idea central: para abrir la salida hay
que bajar tres tableros, y cada uno apaga un tercio del lugar. El Inquilino
camina cuando tú caminas y da **un paso de más** cuando te detienes.
Estado: zona 1 (oficinas) para una persona. **Sin registrar en el salón ni en
Novedades** hasta que Pía lo pida. Falta: 2 a 4 personas, túneles, piscinas,
récords, logros y monedas.

## Dónde está cada cosa
- `motor/` (sin pantalla, corre en Node): `mapa.js` (plano por semilla, celdas de 0,2 m), `motor.js` (reglas, 60 pasos/s, `est.jug[]`, `est.ev`), `robot.js` (jugador de mentira).
- `colabtex/src/trastienda/` → `trastienda.js` con `npm run build:trastienda`. `luz*.js` calcula la luz con rebotes en workers; `materiales.js` los sombreadores; `mundo.js`, `criatura.js`, `vista.js` (cámara, mano, linterna), `salida.js` (post), `sonido.js`, `control.js`, `interfaz.js`, `textos.js` (notas de Nora).
- `colabtex/trastienda3d/`: `texturas.py`, `esculpe.py [inquilino|mano]`, `muebles.py` (necesitan `pip install bpy numpy scipy scikit-image pillow`), `suelto.py` (un solo .html para probar).
- `audio/fuente/sonidos.py` fabrica los tres mp3. Orígenes y licencias: `ORIGEN.md`.

## Reglas
- El motor es determinista: nada de `Math.random` ni reloj ahí; todo lo que se ve u oye sale de `est` y `est.ev`. Es lo que permitirá que un anfitrión lleve la partida de varios.
- `genera` reintenta hasta un plano que se pueda ganar y donde se despierte con luz. Si agregas muebles o salas, `tests/trastienda.test.cjs` lo comprueba.
- Justicia del Inquilino: pausa de 0,7 s al descubrirte; fuera de una persecución solo te atrapa al tocarte (1 m); atraparte cancela el llamado del tablero, y despertar da calma. No quitar.
- La luz va separada por circuito (rojo, verde, azul = tableros 0, 1, 2; alfa = tubos que parpadean): apagar es multiplicar, no recalcular.
- El reflejo de los tubos supone su grilla (x = 1,2 + 3a, z = 0,9 + 2,4b). Mover los tubos rompe el brillo.
- Sonido: cada ruido entra por la esquina por la que llegaría (`dobla`, usa `jug.dist`). Los tubos solo zumban con corriente. No poner música: el silencio después de cortar es el susto.
- La cabeza del Inquilino es una malla aparte más fina, pegada en el cuello; sus puntos van enteros con el hueso `cabeza` o la mandíbula se estira.
- Cerca (menos de 8 m) la cara te sigue; al atraparte la cámara va a `criatura.cara()` y la linterna lo alumbra desde abajo.
- Opciones para gente sensible: «tranquilo», sin destellos, sin sustos, menos movimiento, subtítulos de sonidos. Todo evento sonoro nuevo lleva su subtítulo con `dice()`.

## Probar
- `window.__trastienda`: `para = true` detiene el dibujo; `avanza(n, entrada)`, `pinta()`, `pon(x, z, giro, alza)`, `sinNegro()`, `ciego = true` (no dibuja), `ctx.muestraInq`, `ctx.libre(camara, criatura)` para capturas.
- `?semilla=`, `?c=alta|media|baja`, `?dpr=`, `?dedos` (controles táctiles), `?fps`.
- En la nube no hay tarjeta de video: con `c=alta` va a ~1 cuadro/s; sirve para mirar, no para medir fluidez.
