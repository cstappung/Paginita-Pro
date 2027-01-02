# Antitrampas de PRO TENIS (Solo Club)

Tres tablas: `club-tenis-copa` y `club-tenis-dobles` (100 por rival vencido más la
diferencia de puntos, tope 50 por rival) y `club-tenis-peloteo` (golpes seguidos,
tres vidas). La Escalera Pro y la Exhibición no dan puntaje.

## La prueba
`{v, u, p:[{s, g}]}`: versión del motor, la cuenta y, por partido, la semilla y los
golpes de la persona (`[Δpaso, fuerza, efecto, lado, atraso]` en enteros).
`solo/verifica/tenis.js` los vuelve a jugar con `juegos/club/tenis/motor.js`: el
rival, la física y el marcador salen de ahí.

Se rechaza si: es de otra versión u otra cuenta, los golpes no se leen, el partido
rehecho no termina o hace otro puntaje, hay partidos después de una derrota, el
reloj dice menos tiempo que el juego, o hay demasiados golpes «perfectos»
(40 o más y más del 85 %).

## Lo que no cubre
Un programa que juegue «humanamente mal» a propósito. Nivel de riesgo: medio.
