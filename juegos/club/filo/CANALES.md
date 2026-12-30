# FILO «Sin fin»: Los Canales (2.500 a 5.000 m)

La ciudad baja, inundada. Lo que se aprende es el **gancho**. Contrato común:
`ZONAS.md`. Pedido de Pía (29 dic 2026): desde los 5.000 m (hoy 2.500), mapa, mecánicas y
enemigos distintos, no «uno más».

| Qué | Dónde |
|---|---|
| Reglas (gancho, barcas, rivales, robot) | `zonas/canales.motor.js` (números en `G`) |
| Tramos, textos, sonido | `zonas/canales.zona.js` |
| Pantalla | `src/filo/zonas/canales.js` (argollas, cuerda, barcas, arpón), `canales-cuerpos.js` (rivales, poses, mitades), `canales-efectos.js` (soga, chorro, marca, onda, gotas), `canales-agua.js` |
| Ciudad y modelos | `filo3d/canales.py`, `filo3d/combate/canales.py` |
| Sonidos | `audio/fuente/canales.py` → `python efectos.py canales` → `zonas/canales.mp3` y `.json` |
| Pruebas | `tests/filo-zona-canales.test.cjs` |

## Reglas

- **Gancho**: saltar otra vez en el aire mirando una argolla. La cuerda se recoge
  sola, el columpio se empuja solo y suelta al subir. Si vuelve hacia atrás, empuja
  hacia donde se mira (`remonta`) y al soltar sale siempre hacia allá: antes, quien
  llegaba sin velocidad quedaba colgando hasta que lo pillaba la crecida.
- La argolla recién soltada no se puede volver a tomar por 0,4 s (`deja`).
- **Barcas**: aguantan 0,55 s, se hunden y vuelven a flotar. La cubierta es el techo.
- **El agua mata** (`agua`, y −3,4). En el embarcadero hay un pontón: ahí se aprende.
- **Buzo**: sale en un chorro y clava un arpón con cuerda que arrastra. Un golpe con
  cualquier arma, o colgarse, corta la cuerda y lo saca del agua, vendido, a la cubierta.
- **Libélula**: flota donde la hoja no llega y marca un círculo; se la engancha.
- **Raya**: lomo blindado; su onda se salta. Después, o si le caen encima, queda volcada.
- Regla para leerlos: lo que amarra se corta, a lo que vuela uno se engancha, lo que va
  por el piso se salta. Un rival nuevo aquí tiene que pedir otra respuesta.

## Trampas

- El plano del agua tiene 5 × 5 pedazos: con 24, una fila de vértices caía justo bajo
  la cámara y el agua tapaba las cubiertas.
- El agua refleja con el espejo del piso (`ctx.zona.agua` en `mundo.js`): un solo espejo.
- La mano que se cuelga es el caso `cuerda` de `tacto.js`: lo pide `ctx.cuelga` (punto
  del que cuelga) y contesta en `ctx.palma` (la palma, vista desde la cámara).
- Los avisos usan los signos de siempre: aro rojo que se cierra, viene el ataque;
  dorado, ahora. Las argollas son celestes y se ponen doradas a tiro.
- Las barcas se dibujan con su modelo liviano desde 11 m: con cuatro cerca, el
  cuadro pasaba los 450 mil triángulos.
- Medir: 10 partidas simuladas por arma desde el comienzo de la zona avanzan entre 300 y 2.500 m
  más, sin que ninguna muerte pase de un tercio. Si «apagon» sube, algo dejó de cruzarse.
