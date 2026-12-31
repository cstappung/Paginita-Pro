# De dónde sale cada cosa

- **Mapa, luz, texturas, muebles, mano e Inquilino**: hechos por programa en este repositorio (`colabtex/trastienda3d/`).
- **Letra de las notas**: Reenie Beanie (SIL OFL 1.1, `letra/LICENSE-ReenieBeanie.txt`), del paquete `@fontsource/reenie-beanie`.
- **Voz del Inquilino, respiración, corazón, zumbido de oídos y apagón**: síntesis (`audio/fuente/sonidos.py`).
- **Grabaciones, todas CC0 1.0**, cortadas y mezcladas por ese mismo programa:
  - `@fastmotion/sfx` 0.7.0 (SFX Kit): papel, tela, plástico, madera, pestillos, interruptores, golpes, graves, metal, teléfono, cajones.
  - `com.mavrodiev.asset-library` 1.4.0 (de Freesound): pisadas en alfombra (jop9798 142008), palanca (kyles 451933), interruptor (sribubba 130153), chispa (elliott.klein 189630), golpe sordo (leonelmail 504626), madera que cruje (utsuru 183450), puerta de madera (amholma 344360), puerta de metal (Lunardrive 48980), chirrido (JarredGibb 219499), gota (beskhu 273870), sala (Sheyvan 570015), ventilación (moai15 336387), tono grave (Fission9 567220), tubo (Nox_Sound 553075), neón (ftpalad 119910).
  - Para los túneles y las piscinas, de los mismos dos paquetes: pisadas en hormigón, arroyo, salpicadura, burbujas, gotas, fuego que crepita, golpe de metal, monedas (fierros de la caja de herramientas), tubo que prende, botella que se quiebra, tren y viento de pasillo.
- **Voces del Farolero y del Bañista, vapor, bengala, bombas**: síntesis (`audio/fuente/sonidos_hondo.py`).
- **Hospital y supermercado** (`audio/fuente/sonidos_fondo.py`): alarma, rugidos, camilla, cortafuegos, cortinas, frío y pisadas, por síntesis y con recortes de los mismos dos paquetes. Modelos: `trastienda3d/esculpe_fondo.py` y `muebles_fondo.py`.
- **La cumbre** (`audio/fuente/sonidos_nieve.py`): viento, pisadas, plumas, respiración, graznidos y el canto (melodía propia), por síntesis y con recortes de los mismos dos paquetes. El cerro, los pájaros y la gente se dibujan por programa (`colabtex/src/trastienda/nieve/`), sin modelos de nadie. La idea de los pájaros viene del «Opium Bird» o «Erosion Bird», publicado por @drevfx en TikTok en 2023; no se usa material suyo. **La canción** que cantan es un pasaje de «Interface», de Sgarz (la de esos videos), ecualizado por `cancion_nieve.py`: es de su autor y no tenemos su licencia; se retira si lo pide (cómo, en `CLAUDE-DETALLE.md`).
- **Hotel y fiesta** (`audio/fuente/sonidos_alto.py`): relojes, campanilla, ascensor, tarareo, globo y aplausos, por síntesis y con recortes de los mismos dos paquetes.

- **Grito de quien juega**: `DSPDIEHI` de Freedoom 0.13 (© 2001–2024 Contributors to the Freedoom project, licencia BSD de 3 cláusulas; texto en `audio/fuente/voz/LICENSE-Freedoom.txt`), con respiración agregada por síntesis.
- **Voces de Tomás (voz 6 del modelo) y Nora (voz 1)**: generadas con Supertonic 3 (© 2025 Supertone Inc., licencia MIT del paquete), tomado de los paquetes de npm `@3sln/donki-lle-voice-multi*` y usado con `sherpa-onnx`; pasadas a susurro por programa (`audio/fuente/voces.py`). No imitan a nadie.

Para rehacer el sonido: bajar los dos paquetes con `npm pack`, abrirlos en una carpeta y `python sonidos.py <carpeta>` `python sonidos_hondo.py <carpeta>`, `python sonidos_fondo.py <carpeta>` y `python sonidos_alto.py <carpeta>`. Para las voces: juntar los pedazos de los tres paquetes `donki-lle-voice-multi` (cada `c/NNN.js` es un trozo en base64; `voice.js` dice de qué archivo) y `python voces.py <carpeta con los .onnx>`.
