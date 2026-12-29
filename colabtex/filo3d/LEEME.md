# Fábrica de la ciudad de Nimbo (FILO)

Aquí se fabrica lo que `src/filo/mundo.js` solo muestra. Nada de esto viaja al
navegador: su resultado queda en `juegos/club/filo/tex/` y `niveles/`.

| Paso | Qué hace |
|---|---|
| `texturas.py <fotos> <tex>` | materiales desde fotos CC0 (ver `tex/ORIGEN.md`) |
| `letreros.py <letras> <tex>` | letreros, calcos y `celdas.json` |
| `fondo.py <tex> 4096 24` | el horizonte `pano.webp` |
| `cuartos.py <tex> [muestras]` | las 16 piezas con gente que se ven tras las ventanas, `cuartos.webp` |
| `hornea.py <nivel.json> <niveles> [lado] [muestras] [sectores]` | viste el nivel (`viste.py`), calcula la luz y deja `<id>.bin`, `<id>.json`, `<id>-k.webp` (luz) y `<id>-kd.webp` (de dónde viene) |
| `node solidos.cjs` | **después de cada `hornea.py`**: `niveles/solidos.js`, los edificios que se ven alrededor para que el motor los haga chocar (solo los alcanzables) |
| `chico.py ../../juegos/club/filo` | **al final siempre**: copia todo a mitad de tamaño en `tex/m/` y `niveles/m/`, que es lo que baja la calidad «baja» |

Preparar una vez: `python -m venv v && v/bin/pip install bpy opencv-python-headless numpy pillow`.
El nivel se pasa a JSON con:
`node -p "JSON.stringify(require('./niveles/techos1.trazado.js'))" > nivel.json` (desde `juegos/club/filo/`)

- **Si cambia una caja del trazado hay que volver a correr `hornea.py`**: la malla
  y la luz se calculan juntas. Ensayo: `1024 16` (~1 min por sector con 4
  núcleos). Entrega: `2048 48` (~5 min por sector). Se pueden repartir sectores
  («0,1,2») y juntar después con muestras `0`, que solo rehace la malla.
- El azar de `viste.py` sale del nombre del nivel: la misma entrada da la misma
  ciudad. Quitar o agregar un adorno corre el azar de los que siguen.
- El orden de `CAPAS` en `texturas.py` es el número de capa que lee `materiales.js`.
- `FLECHAS` en `viste.py` son las flechas grandes de los giros, por nivel.
- Colores de `capa` en el grupo `luz` (`viste.py`): 0 fijo, 1 y 2 flechas que
  corren, 3 descarta lo negro. Un piso con tinte (0,0,0) es canal de agua.
- `tren.py` viste los niveles con `trazado.tren`: los vagones son sectores
  comunes y la vía con sus edificios es un tramo de 80 m (`via`) que `mundo.js`
  repite y corre a `tren.v`. Lo que está en la vía no puede dar luz a los
  vagones calculados; los postes que pasan se iluminan en vivo (`uFarol`).
  Lo que pasa barre todo el recorrido: `tests/filo-ciudad.test.cjs` revisa que
  no atraviese nada. Correrlo después de `hornea.py` y `chico.py`.
- `TEMA` en `viste.py` cambia el barrio: `techos4` es `puerto` (`puerto.py`:
  bodegas, mamparas con vano, contenedores, carguero y grúas de muelle). Un muro
  de menos de 1 m es mampara y no lleva torre debajo: la torre taparía la puerta.
- Con `partes` o `blancos` en el trazado (nivel de la pistola) actúa la `Veda`:
  toda pieza (`@entera` o `with M.una()`) que tape un blanco desde el recorrido
  o entre donde algo se mueve se deshace completa. Lo que dibuja `tiros.js`
  (grúas, cables) reserva su lugar en `LIBRE`. En el puerto no hay letras
  verdes: ese color es de los blancos.
- «Sin fin» (`sinfin.trazado.js`) hornea sus 13 tramos uno al lado del otro, a
  `aparte` metros, un tramo por sector; el juego los corre a su lugar. Los
  letreros de torres que quedan fuera de la franja se saltan (`en_franja`).
- `muestras 0` rehace la malla y no toca la luz: sirve para mirar un nivel antes
  de calcularlo.
- Peso: un nivel completo (tex + niveles) tiene que caber en 8 MB. Las normales
  van en calidad 40; más arriba no se nota y pesa el doble.
- `canales` (zona 5.000–10.000 m) usa `canales.py`: casas inundadas, muelles, mercado
  y grúas; su nivel sale de `zonas/canales.zona.js` por `node -p "JSON.stringify(…)"`.
  El agua no se hornea (la dibuja `src/filo/zonas/canales-agua.js` a `agua: −3,4`).
  Sus rivales, la barca y el aparejo: `combate/canales.py <nombre> [rapido]`.
