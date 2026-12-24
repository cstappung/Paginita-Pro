# Yemas 2: el trato entre el juego y las armas

Dos ramas trabajan a la vez. **El juego** (`claude/yemas2-juego`) pone los números, el
disparo, la cámara, los zombis y el mapa. **Las armas** ponen el modelo, las manos, las
animaciones, el fogonazo, las vainas y los sonidos. Para no chocar:

| Carpeta | Dueño |
|---|---|
| `juegos/yemas2/armas/**` (código, sonidos, texturas, su `CLAUDE.md`) | armas |
| `colabtex/tests/yemas2-armas.test.cjs` | armas |
| todo lo demás de `juegos/yemas2/`, y el registro en la página | juego |

El juego hace `import('./armas/armas.js')`; si no existe todavía, usa
`js/armas-provisorias.js`, que cumple este mismo trato y sirve de ejemplo. Por eso basta
agregar la carpeta: no hay que tocar nada del juego. Los módulos internos de `armas/` se
importan entre sí con ruta relativa y heredan el `?v=` así:
`import(new URL('./x.js' + new URL(import.meta.url).search, import.meta.url))`.
Three es `three@0.160.0` (`three`, `three/addons/…`), desde el import map de la página.

## Las armas y sus números

Están en `js/arsenal.js`. El id de texto (`batidora`) es la clave de todo. Las armas no
guardan números propios: leen `ARSENAL[id]`, y las animaciones **duran lo que diga la tabla**.
Si una animación necesita otro tiempo, se propone el cambio y lo hace el juego.

`cascarita` pistola inicial · `codorniz` revólver pesado · `batidora` y `merengue`
subfusiles · `omelet` fusil automático · `benedictina` fusil de ráfagas · `revuelta`
escopeta de bombeo · `docena` ametralladora con caja · `poche` cerrojo con mira óptica ·
`volcan` lanzacohetes de dos tubos · `fotonica` pistola de energía · `alborada` la
maravilla del mapa · `sarten` cuerpo a cuerpo · lanzables `duro` y `gallina`.

La Alborada es un cañón de sonido: bocina de gramófono de latón, un diapasón y un «corazón
de sol» que brilla. Canta el amanecer y trisa las cáscaras. Se arma con esas tres piezas en
el mapa. Todo es original: ni nombres, ni siluetas copiadas, ni sonidos de otros juegos.

## Lo que exporta `armas/armas.js`

```js
export const VERSION = 1;
export async function prepara({ renderer, calidad, base }) // lo común; una vez. `base`: URL de armas/, optativa
export async function carga(ids)                          // baja esos modelos; la promesa termina con todos
export function crearVista({ escena, camara, calidad, alSonar })  // primera persona
export function modeloMundo(id, { mejorada })             // tercera persona, pared y caja
export function piezaAlborada(cual)                       // 'bocina' | 'diapason' | 'sol'
export function crearSonidos(ctx, salida)                 // WebAudio
```

`calidad` es `'baja' | 'media' | 'alta'`. En `baja` (celulares) no usar `transmission` ni
texturas de más de 512.

Cada arma se descarga cuando hace falta. El juego llama a `carga(ids)` al entrar al mapa, con
las de pared y la caja. Si `equipa` recibe una que no ha llegado, la vista la pide sola;
`modeloMundo` devuelve al tiro un `Object3D` que se llena cuando llega.

### Primera persona: `crearVista`

`escena` y `camara` son solo del arma: se dibuja encima del mundo, cámara quieta en el
origen mirando a `-z`, 55° de campo, metros reales. El juego pone en la escena un mapa de
ambiente (`escena.environment` está **siempre**, en todas las calidades) y una luz que imita la del lugar; la vista no agrega luces fijas, solo el
fogonazo. Devuelve:

```js
vista.equipa(id, { mejorada })   // empieza a subir; dura ARSENAL[id].sacar
vista.guarda()                   // baja; dura .guardar. Después viene equipa()
vista.dispara({ ultima })        // UN tiro. `ultima`: la corredera queda atrás
vista.enSeco()                   // gatillo sin balas
vista.golpea()                   // sartenazo rápido con cualquier arma; dura sarten.cadencia
vista.lanza(tipo)                // 'duro' | 'gallina'; dura LANZABLES[tipo].lanzar
vista.bebe(color)                // tomarse una mejora, 2.4 s; color de la botella
vista.aterriza(fuerza)           // 0–1
vista.paso(dt, e)                // cada cuadro
vista.boca(destino)              // Vector3: punta del cañón, en la escena del arma
vista.destruir()
```

La vista **no decide nada**: ni balas, ni daño, ni cuándo termina una recarga. `e` es:

```js
{ ver,            // false: mirando con la óptica, caído o de espectador
  apunta,         // 0 cadera … 1 ojo en la mira
  mov, sprint, desliz, agachado,  // 0–1, ya suavizados
  aire,           // bool
  lado, adelante, // -1…1, hacia dónde camina
  dyaw, dpitch,   // cuánto giró la cámara este cuadro (radianes)
  balas, cargador, gatillo,       // para casquetes, cintas y tambores
  recarga }       // null, o { fase, p, vacia, faltan }
```

`recarga.fase` es `'entera'`, o `'inicio' | 'cartucho' | 'fin'` en las de a un cartucho;
`p` va de 0 a 1 en esa fase. Si `recarga` pasa a `null` antes de llegar a 1 se canceló
(correr, cambiar, golpear) y la mano vuelve sola. La animación se calcula **desde `p`**, no
con un reloj propio, porque una mejora del mapa acorta la recarga a la mitad.

Al apuntar, el centro de la mira queda en el centro exacto de la pantalla con `apunta = 1`:
ahí pega la bala. El juego mueve la cámara (retroceso, campo de visión); la vista mueve solo
el arma. Mundo y arma se dibujan en el mismo lienzo lineal; al final va el brillo (*bloom*) y
después ACES + sRGB, exposición 1. Con `optica: true` el juego tapa la pantalla con la mira desde `apunta > .95`.

`alSonar(nombre)` avisa los ruidos de la animación en su momento justo: `peine-fuera`,
`peine-dentro`, `corredera`, `cerrojo`, `cartucho`, `bomba`, `sacar`, `seco`…

### Tercera persona: `modeloMundo`

Devuelve un `Object3D` nuevo: empuñadura en el origen, cañón a `-z`, arriba `+y`, metros,
hasta 2.500 triángulos y tres materiales. Lleva `userData.boca` y `userData.manoIzq`
(Vector3 locales). Lo usan los otros huevos, las siluetas de la pared y la caja sorpresa.
Geometrías y materiales se comparten entre copias y llevan `userData.compartido = true`.

### Sonidos: `crearSonidos(ctx, salida)`

`{ dispara(id, { mejorada, destino }), suena(nombre, { id, destino }) }`. `destino` es el nodo
donde conectar (el juego pasa un panner para los demás); sin él, `salida`. Nunca
`ctx.destination`: así el volumen y el silencio de la página los gobiernan. La explosión de
granadas y cohetes también: `suena('explosion', { destino })`.

## Presupuesto

Menos de 40.000 triángulos por arma en primera persona, 12 llamadas de dibujo, unos
350 KB de archivos por arma, 5 MB entre todas, cerca de 1 MB al partir (cascarita, sartén,
manos y texturas comunes) y nada descargado de otra parte que Three. Al menos un vistazo a
`crearVista` con las trece armas debe correr sin errores en Node o en el navegador del test.
