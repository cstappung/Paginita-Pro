# PRO TAMAGO GAME — antitrampas

Prueba: `{v: 1, s, u, j, n, a, w, fin}` — semilla, cuenta, jugadas
(«dPaso.x» en base 36; `s` es una sacudida), pasos jugados, reloj monótono,
reloj del sistema y si terminó.

El verificador rehace la partida con `juegos/club/tamago/motor.js` y exige:
los mismos puntos, el tiempo = pasos / 60, la cuenta del que juega, los dos
relojes de acuerdo y que el motor no haya ido más rápido que el reloj.
Rehace en tramos de 15 s para no congelar la página.

Límite: un programa que juegue con eventos reales saca una prueba válida. No
se mira el ritmo: el juego admite como mucho un huevo cada 0,45 s.
