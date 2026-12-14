# MKW RETRO — Mario Kart Wii (+ Retro Rewind) en el navegador

**Glosario** del principio de `docs/bitacora.md` (qué es y qué hace, con una comparación eléctrica si ayuda).

## Decisiones tomadas

- **E6 cerrada el 2026-11-07 14:10** (§237.14) y **R11 hecha en local** (§236). Lo que sigue es la etapa E del plan
  combinado (`docs/plan-combinado.md`): **W10 parte B**, que arranca por §207.4 punto 1 (el Worker B con su propio bucle
  de solo dibujo, sin el planificador de hilos); la arrancada exacta está en §238. Sin commit, PR ni publicación nuevos.

- **El producto es Mario Kart Wii con Retro Rewind instalado** (perfil `retro-rewind` de WiiCompiled desde la
  primera compilación). El juego base solo sirve de referencia para depurar.
- **Todo se simula y se prueba en el banco** (`banco/`), como el de BT3: páginas sueltas tipo artifact con ✓/✗
  visibles, datos falsos con la forma del juego (nunca datos reales), Worker/Firebase/WebRTC locales y pruebas
  de Playwright. Ninguna pieza se da por buena sin su prueba en el banco.
- **Documentar cada paso** en `docs/bitacora.md` (qué, por qué, comando exacto, resultado, trampas) y marcar el
  avance en `PLAN.md` (el registro de avances lleva **fecha y hora**: `**AAAA-MM-DD HH:MM** — …`). Lo repetible va en un script comentado en `herramientas/`.
- **Todo el trabajo vive en esta carpeta** (`C:\Users\zilon\Desktop\Gaming\MKW RETRO`).
- **60 fps** (la velocidad nativa del juego), no 30 como BT3. Presupuesto: 16,7 ms por cuadro.
- **WebGPU**, no WebGL2: aurora (el renderizador de WiiCompiled) ya habla WebGPU vía Dawn.
- **El producto final corre siempre en la página**, nunca como app descargable (el dueño, 2026-10-29). Un programa nativo (`compilar-nativo.py`, §153) es solo un instrumento de medida: nunca se entrega. La app de Android del plan de rendimiento (N10) quedó descartada.
- **JSPI** como en BT3 (Chrome/Edge escritorio y Android). Sin iPhone.
- **Controles: teclado, mandos (Gamepad API, varios a la vez) y celular** (mando táctil + dirigir inclinando el
  teléfono). Todo llega al juego como un mando de GameCube por un gancho de la página.
- **Celulares: sí, en Chrome de Android** (el dueño, 2026-10-26, «coloca compatibilidad con móviles», §113; antes,
  el 2026-10-19, habían quedado fuera del lanzamiento). El mando en pantalla se edita botón por botón como en BT3
  (mover, agrandar, agregar, ocultar). Probado por el dueño con el juego: los controles andan; **el rendimiento no**
  (30 fps en un Oppo Find X9 Pro: frena la tarjeta de video, ~34 ms por imagen, §115; falta el perfil por pasada para saber qué parte). **Meta: 60 fps también en
  celulares de gama menor, sin sacrificar nada** (12 karts y todos los efectos: solo optimizar el motor, el dueño §114.6).
- Disco: PAL `RMCP01` revisión 0 (`Mario Kart Wii (Europe Australia) (EnFrDeEsIt)/…rvz`).

## Reglas (no negociables)

- **Nada del juego entra a git ni se publica**: ni la imagen, ni lo extraído (`main.dol`, `StaticR.rel`, `.szs`),
  ni el C++ generado por el traductor (**es el ejecutable de Nintendo traducido**), ni el `.wasm` del juego.
  Todo eso está en `.gitignore`; revisar `git status` antes de cada commit.
- El `.wasm`/`.js` del juego se sirve **solo** desde R2 detrás del Worker de amigos (como el disco de BT3).
  La página, la sala y la red sí pueden ser públicas.
- Los archivos de Retro Rewind (`RetroRewind6/`) no tienen licencia de redistribución publicada: tampoco se suben.
- WiiCompiled y WheelWizard son **GPL‑3.0**: lo que derive de su código (el runtime adaptado) es GPL‑3.0. Para
  la lógica de WheelWizard (rksys, friend codes, Miis) reimplementar desde la documentación pública (Tockdom).
- Repos de terceros en `terceros/` (ignorados): sus cambios se guardan como parches en `parches/`, con el commit
  fijado en `herramientas/versiones.md` (igual que `parche.diff` de BT3).
- Firebase y el Worker los publica el dueño a mano. **PR/merge en Paginita-Pro: nunca sin decírselo antes y esperar
  su confirmación explícita, cada vez** (el dueño, 2026-10-26: «no hagas PR sin decirme y pedirme confirmar»). Un «sí»
  anterior no vale para el PR siguiente, aunque sea del mismo tema.
- **Quitar rivales NO es una opción para mejorar el rendimiento** (el dueño, 2026-10-26: «grábalo bien», §114.7).
  Siempre 12 karts (humanos + la CPU que completa la parrilla), en el celular, en un PC justo y en la sala. No se
  propone ni como ajuste, «modo celular» o prueba. Tampoco se sacan efectos (§114.6): el rendimiento se gana
  **optimizando el motor y la página**.
- **Decompilar uno mismo** (el dueño, 2026-10-19): si un detalle del juego no está documentado o la decompilación de
  internet no se alcanza, se saca del juego mismo: el C++ traducido (`terceros/Wiicompiled/generated/build_shards/`,
  cada función es `func_<DIRECCIÓN>`), la memoria del juego corriendo o el desensamblado de `extraido/`. Nunca frenar
  ni adivinar. Es código de Nintendo: se lee aquí para entender (fórmulas, tablas, direcciones, redondeos) y se escribe
  una implementación propia o un gancho; nunca se copia, sube ni publica.

## Carpetas

| Carpeta | Qué es | ¿En git? |
|---|---|---|
| `docs/` | Análisis y notas | sí |
| `parches/` | Nuestros cambios a WiiCompiled (diff) | sí |
| `herramientas/` | Scripts de instalación/compilación, `versiones.md` | sí (salvo `emsdk/`, `cache/`) |
| `banco/` | Banco de pruebas (simuladores, páginas tipo artifact, Playwright) | sí |
| `web/` | Nuestro código para la web: `headless/` (aurora sin pantalla, extras vacíos), `node/` (correr el juego en Node y su prueba). Sin nada del juego | sí |
| `terceros/` | Clones de WiiCompiled y WheelWizard; Retro Rewind; y **dentro de `terceros/Wiicompiled/`** lo que produce el traductor (`generated/`, `build/`, `Assets/`, `PulsarPacks/`) | **nunca** |
| `extraido/` | Archivos del disco (`nodtool extract`) | **nunca** |

Para retraducir desde cero: `powershell -ExecutionPolicy Bypass -File herramientas\traducir.ps1`.
Para compilar el juego a wasm: `python herramientas/compilar-web.py`; correrlo en Node: `node web/node/correr.mjs 300`;
probarlo: `node web/node/prueba-arranque.mjs` (13 puntos ✓/✗).
En el navegador (fase 3): librerías de aurora `bash herramientas/bajar-deps-aurora.sh` (una vez), compilar
`python herramientas/compilar-web.py --modo navegador`, jugar `node web/navegador/servidor.mjs` → http://127.0.0.1:8140/ (o `jugar.bat suelto`)
(solo esta PC; `MKW_LATENCIA=50` simula la red hasta R2), probar `node web/navegador/prueba-navegador.mjs 1800` (Playwright, 22 puntos; 30 s: el ajuste de ritmo del sonido por worklet, §88, centra la cola pasados ~20 s; o 21 con un monitor que no es múltiplo de 60 Hz: ahí no se exige «parejos en pantalla»; `cd banco && npm install`
la primera vez). Partidas: `node web/navegador/prueba-partidas.mjs` (6 puntos); en la nube (dos navegadores, la sala falsa): `node web/navegador/prueba-nube.mjs` (9 puntos). Celular: `node web/navegador/prueba-tactil.mjs`
(Pixel 7 emulado, 15 puntos). Manejar el juego con teclas y fotos: `node web/navegador/guion.mjs "K:2500 K:2000 …"` (ver su
cabecera; `P:ms` = perfil, `R` = recargar, `K~ms` = mantener; `--semilla` = guarda la semilla de pipelines
(`pipelines.bin`) y suma la de bloques (`bloques.json`, correrlo 3 veces) en `build/web/navegador/`: van con el `.wasm`,
nunca a git). CPU por cuadro en la carrera: `bash herramientas/medir-cpu.sh <etiqueta> ["&param=valor"]` (traza del
ritmo + `herramientas/tiempos-cuadro.mjs`). **Como en la página real** (§54): `node herramientas/sitio-local.mjs` →
http://127.0.0.1:8150/juegos.html?mkw=1 (el sitio de `terceros/Paginita-Pro` servido como GitHub Pages, sin COOP/COEP, y
el juego en el marco de Juegos; lo privado desde un "Worker" en 8151 con CORS y 50 ms de latencia; la página lo pide con
`?privado=ORIGEN`). Medir ahí: `node herramientas/medir-sitio.mjs --perfil pc|cpu4|celular --etiqueta X [--items]
[--visitas 2] [--red 50] [--extra "&param=…"]` (CPU por cuadro, ritmo en pantalla, GPU, hilo ocupado, heap, MB bajados →
`build/web/datos/medir-sitio/`). Lo que ve un jugador en línea (una pestaña, 60 s de carrera: cuadros, refrescos justos/repetidos/saltados, latido): `node herramientas/medir-enlinea.mjs ["&param=…" …]` (§63). Programa para publicar: `python herramientas/compilar-web.py --modo navegador --final` (con la memoria fija de W29, §244: 768 MB con la ventana de H6, `--memoria-crece` = como antes; con `MKW_WIICOMPILED=terceros/Wiicompiled-motor-h6 MKW_AURORA=terceros/aurora-main-viejo-motor`, si no sale la línea vieja; el que se publica, §261: `build/web-final-w30` = W30 + todo lo adoptado: `MKW_WIICOMPILED=terceros/Wiicompiled-motor-w30 MKW_AURORA=terceros/aurora-main-viejo-motor python herramientas/compilar-web.py --modo navegador --final --carpeta build/web-final-w30` o `bash herramientas/tanda-cierre.sh compilar` (semillas y comprimir); el anterior, `build/web-e6-w29-clip`, §248) (con PGO solo, §228.2: `herramientas/pgo_final.py` arma o reusa el perfil — el programa que cuenta en `<carpeta>-pgo-gen`, las 3 carreras de `herramientas/pgo/guion-*.txt` con la partida base, ~15 min la primera vez — en `%TEMP%/mkw-pgo/`, nunca a git; `--sin-pgo` o `MKW_PGO=0` = sin él)
(sin nombres de funciones + `mkw.wasm.br`, 16 MB; o `node herramientas/comprimir-build.mjs`). Caminos viejos para
comparar: `?esperaToma=0`, `?atrasada=0`, `?compas=0`, `?huella=0`, `?voces=0`, `?staging=mapeo`, `?audio=viejo`.
## Learned rules
- Preload all race assets, including the lap-3 Lakitu, before the countdown; never download during a race, and start only when everyone is 100% loaded.
<!-- end claude-reflect -->

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit` (`grep -n "^#" CLAUDE-DETALLE.md` lists every section). New delivery notes and long explanations go there; this file keeps only what every edit needs.

Sections: Conexión de la sala (§236) · «Cada uno su kart» (§275b, el segundo modo de re… · La largada pareja (§250) · Borrar por partes (§251) · Ocultar los avisos de lag (§262) · La bienvenida y Controles estilo Big Picture (§2… · Los bugs del multijugador de la v2.0 (§269) · La sala contra el Single Player (§269b) · Nada se baja en la carrera y la sala larga junta… · El simulador de sala mixta (§281) · El panel de récords en el sitio (§267) · N8 en elegir personaje y el medidor Imagen/Juego… · Elegir personaje en la gama baja (§273) · ⚡ Auto calibración: máxima fluidez (§274) · El PR #403 de WiiCompiled (§277, adoptado) · El «▶» del mando en pantalla abre el menú (§286) · El tablero de la decompilación (§289) · W30, «igual entre nosotros, no igual a la Wii» (… · La página entra directo al juego · Abrir directo por código · Los 3 modos de la sala · La sala sin Retro WFC · Volver tras recargar, fin de la carrera y puntos · El VR de la sala · El contador de los que faltan · El selector de pistas · Menú de inicio «JloKart Wii» · El sonido sale por un AudioWorklet · El precalentado de pipelines va siempre con tope · El plan de rendimiento, solo la página · `jugar.bat` = la página de Juegos en esta PC, so… · Las pruebas en Chrome van sin sonido · Un lento no frena a los demás · Publicar (§65, lo hace el dueño: `docs/publicar.… · Los 6 Mii invitados · Trofeos y fantasmas de RR · La Contrarreloj contra el mejor de la página · La largada y la primera visita · El descanso, el VR y la parrilla entre carreras · Los niveles de la CPU · El vestíbulo de la sala · El «Modo consola» · La red según el crítico, la carga de la sala, In… · Desconexiones, «Pedir copa», los mandos del siti… · Afinar la red · Listo para el PR · «🛰 Todo por Cloudflare» · Menos llamadas al Worker · Los mandos como en BT3 y la barra de descarga · Gráficos opcionales y el medidor · Llegar con la copa andando · Reasignar todo · La hoja «Controles» · El celular · La vibración · En el teléfono, solo los eventos · El paso 5 del plan de rendimiento · WiiCompiled v0.9.3 (N15a, §170) · M8, primera pasada · M1 y M2 · Los anillos de subida · El paso 15, lo que se hizo · N8: dibujar a 30 y mostrar 60 · La etapa 0 del plan v4 · La etapa E4b · La etapa E5
