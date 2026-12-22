# Fábrica de la ciudad de Nimbo (FILO)

Aquí se fabrica lo que `src/filo/mundo.js` solo muestra. Nada de esto viaja al
navegador: su resultado queda en `juegos/club/filo/tex/` y `niveles/`.

| Paso | Qué hace |
|---|---|
| `texturas.py <fotos> <tex>` | materiales desde fotos CC0 (ver `tex/ORIGEN.md`) |
| `letreros.py <letras> <tex>` | letreros, calcos y `celdas.json` |
| `fondo.py <tex> 4096 24` | el horizonte `pano.webp` |
| `hornea.py <nivel.json> <niveles> [lado] [muestras] [sectores]` | viste el nivel (`viste.py`), calcula la luz y deja `<id>.bin`, `<id>.json`, `<id>-k.webp` (luz) y `<id>-kd.webp` (de dónde viene) |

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
