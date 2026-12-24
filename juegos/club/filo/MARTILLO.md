# La maza de FILO («Mazo»)

`arma: 'martillo'`. Motor: `motor-martillo.js` (lo llama `motor-combate.js`).
Pantalla: `S/martillo.js` (poses y resortes), `S/impacto.js` (grieta, trozos,
polvo, temblor), `S/cortes.js` → `vuela()` (los cuerpos salen volando).
Modelo: `colabtex/filo3d/combate/martillo.py` → `J/combate/martillo*`.
Sonido: `J/audio/fuente/martillo.py` → `J/audio/martillo.{mp3,json}`.

La enseña el nivel 2 (`techos2`, ver `LECCIONES.md`) y sale en «Sin fin».

## Cómo pelea, y por qué así

Pía pidió un arma con la que se pelee distinto. La espada rodea la guardia; la
maza la aplasta, pero sale tarde.

- **Barrido** (clic en el piso): pega a los 0,17 s y barre casi media vuelta.
  Vigías y mastines salen volando y botan a los que tengan detrás. Escudo y
  ronin quedan con la guardia rota: el segundo golpe los termina.
- **Martillazo** (clic en el aire): cae sobre el rival cerca de la mira; más
  altura, onda más ancha. Sin piso abajo sale el barrido.
- **La cabeza tapa**: mientras la maza se levanta y pasa, las balas de frente
  rebotan (`desvia`); las que pilla el barrido vuelven (`devuelve`). Si el golpe
  le dio a alguien, tapa hasta el final. Si fue al aire, el descanso queda
  descubierto. Sin esto se moría 5 veces más por minuto que con la espada; así
  las tres armas quedan parejas (1,2 a 1,5 muertes por minuto en quien juega bien).
- **Terremoto** (poder): grieta de 17 m que se corta donde se acaba el piso.

`corta(i, -5)` = murió con la maza; `est.impacto` dice hacia dónde sale.
Sucesos propios: `mazo, picada, martillazo(x,y,z,radio), terremoto, grieta`.

## Trampas

- `est.maza`: 0 nada, 1 barrido, 2 cayendo, 3 descanso tras el martillazo.
- En las poses, la de abajo va plana y baja: más arriba, las mangas cruzaban
  toda la pantalla.
- En GLSL, `pow()` con base negativa pintaba un disco sólido: usar `q*q`.
- El modelo sale con las cinco piezas juntas (los UV cambian en cada corrida).
  La versión final se hornea sin el argumento `rapido`. Después,
  `python chico.py ../../juegos/club/filo` desde `colabtex/filo3d/` hace las de
  celular (`combate/m/`); sin ellas la calidad baja no carga.
