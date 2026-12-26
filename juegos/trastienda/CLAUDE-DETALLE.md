# Trastienda: detalle

Compañero de `CLAUDE.md`. No se carga solo: busca el tema con `grep -n` y lee esa parte.

## El hotel (nivel 4): quién era el Botones
Pedido de diciembre de 2026: que cada nivel tenga un objetivo distinto, no «activar tres cosas y salir». Este es **investigar**.

- **El caso** (`motor/hotel.js`, `prepara`): ocho huéspedes con cinco rasgos de sí o no (`ras`: pelo cano, bigote, lentes, humita, clavel rojo). Los siete falsos difieren del Botones en **exactamente dos** rasgos, cada uno en un par distinto. Por eso cuatro pistas dejan siempre a uno solo y tres suelen dejar a dos: se puede arriesgar. No cambiar cómo se reparten sin correr la prueba «una sola respuesta».
- **Las pistas** (`est.hotel.pis`, cinco): 0 el libro del mostrador, 1 y 2 sus maletas (un botón negro cosido en la tapa), 3 el ropero de su pieza, 4 mirarlo a él de cerca, con luz, 1,4 s. El rastro es libro → ropero → maleta → maleta (`sabe`); los dos planos de Nora llevan directo a las maletas (`o.meta`). La pista 4 es siempre el cuello o el clavel, lo único que se puede ver en el uniforme.
- **El retrato**: uno a la vez por persona (`j.cua`); al descolgar otro, el anterior vuelve al muro, y también si te atrapa. Con uno en las manos el Botones vuelve antes. Mostrarlo es mantener «usar» 1,4 s a menos de 3,1 m, con él a la vista.
- **Si era él**: `est.hotel.libre`, estado `libre` del Botones (`guia`), los tres `est.tab` en 1 (eso abre la salida, como en los demás niveles) y no vuelve a cazar. **Si no**: `cua[i] = 2` (ojos cosidos, descartado), oscuridad (`furia`) y viene por ti.
- **`est.tab` no es algo que se toque**: `avanza` echa a andar relojes según lo que se sabe. Así `est.negro`, la música y el final siguen leyendo lo mismo que en los otros niveles.
- **El timbre** (`llama`) lo trae al mostrador: sin eso, quien ya sabía la respuesta daba vueltas sin encontrarlo.
- **En sala** (`red.js`): `pista`, `descuelga`, `muestra` y `llama` viajan como sucesos, y `o.w[6]` lleva el estado entero (15 letras, `cuenta`/`lee`) por si se pierde uno. Lo que averigua una persona les llega a todas; tachar es de cada una.
- **La libreta** (`libreta.js`) reemplaza a las notas en este nivel desde que se lee el libro (Tab, J o el botón). A solas se abre sola al leerlo; en sala no, porque el juego no se detiene.
- **Los retratos** se dibujan en un canvas por partida (`retratos`, `cara`, `oleo`), la misma hoja para los muros, la mano y la libreta. Los rasgos tienen que leerse de una mirada: probar los ocho juntos al tocar `cara`.
- El Botones lleva puesto **siempre** su cuello y su clavel verdaderos (`puesto`, colgado de `ctx.huesos()`).
- Medido (12 semillas): descuidado 11 de 12 en 46 a 106 s, cuidadoso 12 de 12 en 127 a 188 s, con Tomás 6 de 6; atrapa entre 0,1 y 0,3 veces por partida.
- Pruebas: `colabtex/tests/trastienda-hotel.test.cjs`.
