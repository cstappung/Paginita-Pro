/* El medidor de descarga va antes que todo: tiene que estar puesto antes
   de que el SDK abra su primera conexión con la base. */
import { crearMedidor, alDescargar, enMB } from "./consumo.js";
import { crearSolo } from "./juegos/solo/club.js";
import { esRachaClub, rachaClub, resultadoClub, mejorClub, esEloClub } from "./juegos/solo/club-datos.js";
import { VERIFICADORES, juegoDeCategoria, textoPrueba, pruebaGuardable, verificaClub, DE_INVITADO } from "./juegos/solo/verifica.js";
import { crearFrontera } from "./juegos/frontera.js";
import { crearAdmin } from "./juegos/admin.js";
import { merecesRevision } from "./juegos/admin-datos.js";
import { hacerCierre, verificaCierre, MARGEN_CIERRE, AUTO_CIERRE_DIAS, PRIMER_CIERRE } from "./juegos/cierre.js";
import { esTrampa, castiga, revisaCastigo, castigoActivo, configuraCastigo, hastaDeCuenta } from "./juegos/castigo.js";
"use strict";
/* ============================================================
   Juegos — la página

   Quinta página del sitio. Misma cuenta de Google y misma base que
   ColabTeX, ColabDraw e Informes, así que no hay nada que configurar:
   quien ya entra en el editor, ya puede jugar.

   Este archivo no sabe jugar a nada. Es el vestíbulo, la sesión y el
   cartero: elige el módulo que toca, le pasa la partida ya reducida y
   le presta dos funciones —`jugar` y `terminar`— para escribir en la
   base. Las reglas de los tres juegos viven enteras en `juegos/motor.js`,
   y lo que se ve, en su módulo. Tres decisiones que sí son de aquí:

   1. **El número de jugada lo lleva la página, y reintenta.** El
      registro es un apéndice y la regla de la base exige que la casilla
      esté vacía, así que cuando los dos escriben la jugada 4 a la vez
      uno de los dos aborta. Aquí eso no es un error: se sube al 5 y se
      vuelve a intentar. Sin este bucle, la primera vez que dos personas
      pulsan a la vez uno se queda sin jugada y sin saber por qué.
   2. **Una partida tiene enlace propio** (`#p/<pid>`). Un juego de dos
      empieza casi siempre por «pásame el enlace», y buscarse en una
      lista de salas es un rodeo que nadie quiere dar. El vestíbulo
      sigue estando para quien no tiene a quién escribirle.
   3. **La clasificación la apunta cada uno de su partida.** Al ver el
      `fin` escrito, cada navegador lee su propia fila, le suma la
      partida y la vuelve a guardar — nunca la del otro, que es lo único
      que las reglas dejan hacer sin un servidor. `acumula` se niega a
      contar dos veces la misma partida, así que recargar la página con
      la partida terminada no infla el marcador.
   ============================================================ */
import { leeReto, enlaceReto, superaReto, textoReto } from "./juegos/reto.js";
import { watchAuth, logout, AVISO_RECAPTCHA, evento, esCuentaNueva, conRedireccion } from "./firebase.js";
import { iniciarSesion, esCancelado, resultadoLogin } from "./inicio-sesion.js";
import * as fb from "./fb-juegos.js";
import { escapeHtml, timeAgo, colorForUid } from "./util.js";
import { AJ_RITMOS, varianteTrastienda, Y2_MAPAS, mapaYemas2, JUEGOS, TR_TEXTOS, TR_LARGOS, TR_FINALES, TR_TIEMPOS, TR_ETAPAS, reducir, jugadasDe, acumula, cupoDe, minimoDe, TAMANOS, etiquetaTamano, meToca, progreso, CR_MALLAS, mayoriaExpulsion, MODOS_F7, MODOS_UNO, CT_EXPANSIONES, YM_VARIANTES, YM_LARGOS, YM_MAPAS, nombreZombis, mapaYemas, varianteYemas, ganoEn, ordenaRanks, BX_VARIANTES, BX_METAS, BX_MAPAS, BX_MUTADORES, varianteBoxhead, mapaBoxhead, rondaBoxhead, PT_VARIANTES, PT_MAPAS, PT_RONDAS, PT_TIEMPOS, HB_METAS, HB_CANCHAS, HB_TIEMPOS, equiposHaxball, GT_VARIANTES, TL_TIEMPOS, TL_RONDAS, MZ_TIEMPOS, MZ_RONDAS, MZ_FUENTES, BA_TEMAS_MODOS, BA_PROPIAS, BA_CUANTOS, BA_RONDAS, BA_TIEMPOS, BA_CIERRES, BA_JUECES, BA_LETRAS, BA_PUNTAJES, BA_MEJOR, BA_CHARLAS, BA_REVISIONES, salaInactiva, ultimaActividad, INACTIVA_MS, TP_TAREAS, TP_ENFRIAS, TP_VOTACIONES, TP_VISTAS, GB_VARIANTES, GB_TIEMPOS, GB_VUELTAS } from "./juegos/motor.js";
import { crearEscondite } from "./juegos/escondite.js";
import { crearCartas } from "./juegos/cartas.js";
import { crearCuadritos } from "./juegos/cuadritos.js";
import { crearOrbita } from "./juegos/orbita.js";
import { crearReversi } from "./juegos/reversi.js";
import { crearPool } from "./juegos/pool.js";
import { crearTapitas } from "./juegos/tapitas.js";
import { crearGato } from "./juegos/gato.js";
import { crearAjedrez, piezaSvg } from "./juegos/ajedrez.js";
import { crearPokemon } from "./juegos/pokemon.js";
import { FORMATOS as PK_FORMATOS, FORMATO_POR as PK_FORMATO_POR } from "./juegos/pokemon/formatos.js";
import { abreEquipos } from "./juegos/pokemon/equipos.js";
import { crearWorms } from "./juegos/worms.js";
import { crearCadena } from "./juegos/cadena.js";
import { crearFlip7 } from "./juegos/flip7.js";
import { crearCacho } from "./juegos/cacho.js";
import { crearOno } from "./juegos/ono.js";
import { crearCatan } from "./juegos/catan.js";
import { crearPresidente } from "./juegos/presidente.js";
import { crearSpicy } from "./juegos/spicy.js";
import { crearTetris } from "./juegos/tetris.js";
import { crearYemas } from "./juegos/yemas.js";
import { crearYemas2 } from "./juegos/yemas2.js";
import { crearBoxhead } from "./juegos/boxhead.js";
import { crearTrastienda } from "./juegos/trastienda.js";
import { avanceTrastienda } from "./juegos/trastienda-avance.js";
import { crearTulones } from "./juegos/tulones.js";
import { crearMemazo } from "./juegos/memazo.js";
import { crearTyperace } from "./juegos/typerace.js";
import { crearBasta } from "./juegos/basta.js";
import { crearTopo } from "./juegos/topo.js";
import { crearGarabato } from "./juegos/garabato.js";
import { crearPinta } from "./juegos/pinta.js";
import { crearHaxball } from "./juegos/haxball.js";
import { crearAjuste } from "./juegos/ajuste-pantalla.js";
import { crearBt3, crearBt3Solo, alPedirSalaBt3 } from "./juegos/bt3.js";
import { crearMkw, crearMkwSolo, pistasMkw, fantasmaMkw } from "./juegos/mkw.js";
import { bt3Visible, revisaBt3, alCambiarBt3, listaAmigosBt3, cambiaAmigoBt3 } from "./juegos/bt3-amigos.js";
import { crearHero, ponHero } from "./juegos/hero.js";
import { fijaVeRock, veRock, fichaRock } from "./juegos/rock-datos.js";
import { fotoRock, pideFotosRock } from "./juegos/rock-fotos.js";
import { crearHeroSala } from "./juegos/hero-sala.js";
import { crearClue } from "./juegos/clue.js";
import { crearCantapollo } from "./juegos/cantapollo.js";
import { crearMinigolf } from "./juegos/minigolf.js";
import { crearTenis, fijaPropiasTenis, rockeroDe } from "./juegos/tenis.js";
import { abreReglas, tieneReglas } from "./juegos/reglas.js";
import { fotoPortada, fotoBanner, archivosPortada } from "./juegos/portadas-foto.js";
import { animaPortadas, repasaVideos } from "./juegos/portadas-video.js";
import { crearRanks, categoriaVigente } from "./juegos/ranks.js";
import { LOGROS, detecta, deFila, deMarca, SOLO_PREFIJO } from "./juegos/logros.js";
import { podioSolo, miMarcaSolo, miFilaMulti } from "./juegos/ficha-datos.js";
import { crearLogros } from "./juegos/logros-vista.js";
import { monedasDe, formatoMonedas, registraMarea, pagoMareas, valorLogro, registraDia, diaChile as diaMonedas, pagoDia, rachaHoy,
  registraJugadaClub, PAGO_CLUB, topeClub, PODIO, topMonedas, cuentasEconomia, economia, ultimosPodios, monedasProdefender, dropsRock, ganariaInvitado } from "./juegos/monedas.js";
import { precioDe, tiendaHalloweenAbierta, tiendaNavidadAbierta } from "./juegos/tienda.js";
import { tiraTiendaHtml, refrescaCuentas, abreTiendaHalloween, yaVistaHoy, tiendaAbierta, firmaYoTienda } from "./juegos/tienda-halloween.js";
import { tiraTiendaNvHtml, refrescaCuentas as refrescaCuentasNv, abreTiendaNavidad, yaVistaHoy as yaVistaHoyNv, tiendaAbierta as tiendaNvAbierta, regalosSinAbrir } from "./juegos/tienda-navidad.js";
import { abreEstrenos, tocaEstrenos, estrenosAbiertos } from "./juegos/estrenos.js";
import { PRECIO_COFRE, abreCofre, esTaco, TACOS } from "./juegos/tacos.js";
import { crearMonedas, topHtml, MONEDA } from "./juegos/monedas-vista.js";
import { crearReferidos, topReferidosHtml } from "./juegos/referidos-vista.js";
import { referidos as referidosDe } from "./juegos/referidos.js";
import { tintaVisible, cssTintas, nombreHtml } from "./juegos/tintas.js";
import { crearCasino } from "./juegos/casino.js";
import { crearProdrop } from "./juegos/prodrop.js";
import { crearMascotas } from "./juegos/mascotas.js";
import { crearProKingdoms } from "./juegos/prokingdoms.js";
import { crearMascotasPerfil } from "./juegos/perfil-mascota.js";
import { mejoresDropsMascotas, pedidoObjeto } from "./juegos/mascotas-datos.js";
import { fotoDe, pideFotos } from "./juegos/visor-mascota.js";
import { crearMercado } from "./juegos/mercado.js";
import { mejoresDrops, miniCarta, cifras as cifrasCartas, MOTOR, rankingColeccion, fijaSerie1, veSerie1 } from "./juegos/prodrop-cartas.js";
import { mezcla, abrePerfil, esFotoGoogle } from "./juegos/perfil.js";
import { abreMini, cierraMini, miniAbierta, crearPaginaPerfil, avatarMarco, quien } from "./juegos/perfil-vista.js";
import { campeones, estadisticas, ordenMarca, nombreCategoria, marcoVisible, valorMarca, nombreJuego } from "./juegos/perfil-tarjeta.js";
import { abreTuAnio } from "./juegos/tu-anio-vista.js";
import { enTemporada as anioEnTemporada } from "./juegos/tu-anio.js";
import { fotoSana, colorSano } from "./juegos/sano.js";
import { suena, silenciar, silenciado, ambientar, ajustarMusica, activarAudio, salidaFx } from "./juegos/sonido.js";
import { montaReproductor } from "./juegos/reproductor.js";
import { createReportWidget } from "./report-widget.js";
import { crearRieles } from "./juegos/rieles.js";
import { crearLienzo } from "./juegos/lienzo/vista.js";
import { crearMini } from "./juegos/lienzo/mini.js";
import { crearMas } from "./juegos/mas-movil.js";
import { crearCelular, esTelefono, CEL_PROPIO, alternaPantalla, pintaPantalla, abreSonido, iconoSonido } from "./juegos/celular.js";
import { crearCazas } from "./juegos/cazas-vista.js";
import { repDe, entradaRep, mejoraRep } from "./juegos/rieles-datos.js";
import { anunciaSala, anunciaPodio, puestoSolo, conRecord, ordenSolo } from "./juegos/discord.js";
import { crearSalon, ICONO_SOLO, ICONO_MULTI, CANDADO, plataformas } from "./juegos/salon.js";
import { limpia as limpiaTusJuegos, anotaJugado, alternaFavorito, esFavorito, junta as juntaTusJuegos, filaTusJuegos, idDeRuta, GUARDA_TUS_JUEGOS } from "./juegos/tus-juegos.js";
import { EN_PRUEBA, enPrueba } from "./juegos/en-prueba.js";
import { monedasFilo } from "./juegos/solo/filo-niveles.js";
import { SOLOS, entradasSalon, nuevos, diasDesde, modoSalon, esClaveInvitado, UID_INVITADO, MOTIVO_CUENTA, enMovil, enPc, juegoDeNovedad, rutaLibre, DESTACADOS_INVITADO, COLOR_SOLO, GENERO, bloqueado, limpiaNombreInvitado, sugiereNombreInvitado, NOMBRE_INVITADO_MAX, novedadPideCuenta, ordenaNovedades, ordenaEntradas, anchasSalon, SALAS_EN_OBRA } from "./juegos/salon-datos.js";
/* Las salas «trabajando para usted» (SALAS_EN_OBRA). `?salasObra=0` en la
   dirección las deja abrir igual, para probarlas mientras se arreglan. */
const PROBAR_OBRA = /[?&]salasObra=0(&|$)/.test(location.search);
const salaEnObra = k => (!PROBAR_OBRA && SALAS_EN_OBRA[k]) || null;
import { indiceBusqueda, buscaJuegos } from "./juegos/buscador.js";
import { montaHalloween, halloweenHtml } from "./juegos/halloween.js";
import { montaNavidad, navidadHtml } from "./juegos/navidad.js";
import { montaPaisaje, luzDeBase, saludoDe } from "./juegos/paisaje-salon.js";
/* Solo en ESTA PC, para probar un juego de punta a punta: el arnés local de Mario Kart (juegos/mkw/herramientas/
   experiencia.mjs, el jugar.bat del proyecto) pone window.__JG_SOLO = ["mkw"] y el catálogo muestra solo ese juego
   (su sala y su «un jugador»). En el sitio publicado no existe: se ven todos. */
const SOLO_LOCAL = typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && Array.isArray(window.__JG_SOLO)
  ? new Set(window.__JG_SOLO) : null;

const $ = id => document.getElementById(id);
const VER = (document.currentScript && document.currentScript.src.split("?v=")[1]) || "";

const FABRICAS = {
  orbita: crearOrbita, escondite: crearEscondite, cartas: crearCartas,
  cuadritos: crearCuadritos, reversi: crearReversi, worms: crearWorms,
  cadena: crearCadena, flip7: crearFlip7, cacho: crearCacho, uno: crearOno, catan: crearCatan,
  presidente: crearPresidente, spicy: crearSpicy, tetris: crearTetris, yemas: crearYemas, yemas2: crearYemas2, clue: crearClue, cantapollo: crearCantapollo, minigolf: crearMinigolf,
  ajedrez: crearAjedrez, pokemon: crearPokemon, boxhead: crearBoxhead, trastienda: crearTrastienda, gato: crearGato, tulones: crearTulones, hero: crearHeroSala, haxball: crearHaxball, pinta: crearPinta, bt3: crearBt3, memazo: crearMemazo, mkw: crearMkw, pool: crearPool, typerace: crearTyperace, topo: crearTopo, basta: crearBasta, garabato: crearGarabato,
  tapitas: c => crearTapitas({ ...c, salidaFx }),
  tenis: crearTenis
};

const ICONO = { tenis: "🎾", minigolf: "⛳", trastienda: "🚪", basta: "✋", orbita: "✦", escondite: "🔍", cartas: "🔥", cuadritos: "▦", reversi: "⚫", worms: "💥", cadena: "⚛", flip7: "🃏", cacho: "🎲", uno: "🟥", catan: "⬢", presidente: "👑", spicy: "🌶", tetris: "▤", yemas: "🥚", yemas2: "🐔", clue: "🕵️", cantapollo: "🐥", ajedrez: "♞", pokemon: "◓", boxhead: "▣", gato: "#", tulones: "🩲", hero: "🎸", haxball: "⚽", pinta: "🐒", bt3: "🐉", memazo: "🖼️", mkw: "🏁", pool: "🎱", typerace: "⌨" , topo: "🕳️", garabato: "✏️", tapitas: "🥅" };
/* Los clubes de un jugador, con sus claves de la clasificación y los
   mismos signos que llevan en su tarjeta del vestíbulo. */
const ICONO_TODOS = { ...ICONO, mascotas: "🐣", prokingdoms: "👑", general: "★", minas: "✦", snake: "ϟ", snaketd: "◆", filo: "🗡️", tetrisclub: "▤", sortem: "↔", bbtan: "●", sopa: "🔤", electro: "⚡", integral: "∫", frontera: "🏰", sudoku: "🔢", fanal: "🪔", atasco: "🚗", aleteo: "🐦", dosmil: "🟨", trigon: "🔺", typeraceclub: "⌨️", boxheadclub: "🧟", ajedrezclub: "♞", protiles: "🎹", pokelike: "◓", metrorush: "🚇", tulones: "🩲", hero: "🎸", prodefender: "🛡️", eclipse: "🌘", propac: "🟡", tenisclub: "🎾", yzombis: "🧟" };

/* Lo que puede elegir quien abre la sala, por juego. Vive aquí y no en
   `motor.js` porque son controles y no reglas: el motor ya recorta lo
   que llegue (`cupoDe`, `ladoDe`), así que una sala creada a mano en la
   base tampoco puede pedir un tablero que no existe. Un juego que no
   aparezca aquí no ofrece nada y su tarjeta sale con el botón solo. */
/* Cuántos pueden entrar, del mínimo al cupo del juego: sale de `JUEGOS`
   para que subir el tope de un juego sea cambiar un número en un sitio. */
/* El cupo es cuánta gente cabe, y una sala es para dos o más aunque el
   juego deje empezar con uno (Yemas en zombis): el anfitrión arranca
   con «Empezar con 1» sin esperar a nadie. */
/* Un juego de sala a prueba (`beta: true` en JUEGOS): en el salón solo lo ven
   los beta testers y los admins. Quien recibe el enlace de una sala sí entra. */
const salonVe = k => !(JUEGOS[k] && JUEGOS[k].beta) || state.beta === true || !!state.admin;
const cupoMin = k => Math.max(2, JUEGOS[k].minimo);
const cupos = k => Array.from({ length: JUEGOS[k].cupo - cupoMin(k) + 1 },
  (_, i) => ({ v: cupoMin(k) + i, t: cupoMin(k) + i + " jugadores" }));

/* Cada opción: `{clave, etiqueta, por, valores:[{v, t, c?, si?}], si?, avanzada?, ayuda?, oculta?, enRapidas?}`.
   El salón (`salon.js`, «las opciones de la sala») elige el control: `c`
   es el texto corto de su botón y `t` el largo (título, Discord); `si(ops)`
   esconde la opción —o un valor— cuando no afecta a lo ya elegido;
   `avanzada` la pliega en «Más ajustes»; `enRapidas` no la pinta, porque
   las rápidas ya son esa misma lista (sigue siendo una opción de la sala). */
const OPCIONES = {
  /* PRO TENIS: 1 contra 1 o dobles (cada persona mueve a los dos de su lado),
     cuántos juegos hay que ganar y en qué cancha. */
  tenis: [
    { clave: "dobles", etiqueta: "Cancha", por: 0, valores: [{ v: 0, t: "1 contra 1", c: "1 vs 1" }, { v: 1, t: "Dobles: 2 contra 2", c: "2 vs 2" }] },
    { clave: "juegos", etiqueta: "Partido a", por: 2, valores: [1, 2, 3, 6].map(v => ({ v, t: v + (v > 1 ? " juegos" : " juego"), c: String(v) })) },
    { clave: "piso", etiqueta: "Superficie", por: "dura", valores: [{ v: "dura", t: "Cancha dura", c: "Dura" }, { v: "arcilla", t: "Arcilla" }, { v: "pasto", t: "Pasto" }] }
  ],
  /* En el ajedrez lo único que se elige es el color de quien abre; «al
     azar» lo decide la semilla de la sala, que nadie controla. */
  ajedrez: [
    { clave: "ritmo", etiqueta: "Ritmo", por: "10+0",
      valores: [...Object.keys(AJ_RITMOS).map(v => ({ v, t: `${AJ_RITMOS[v]} · ${v}` })), { v: "libre", t: "Sin reloj" }] },
    { clave: "color", etiqueta: "Color de quien abre", por: "azar",
      valores: [{ v: "azar", t: "Al azar" }, { v: "blancas", t: "Blancas" }, { v: "negras", t: "Negras" }] }
  ],
  cuadritos: [
    { clave: "cupo", etiqueta: "Jugadores", valores: cupos("cuadritos") },
    { clave: "lado", etiqueta: "Tablero", por: TAMANOS.mediano.lado,
      valores: Object.keys(TAMANOS).map(k => ({ v: TAMANOS[k].lado, t: etiquetaTamano(k), c: TAMANOS[k].nombre })) }
  ],
  worms: [
    { clave: "cupo", etiqueta: "Cuadrillas", valores: cupos("worms") },
    { clave: "mapa", etiqueta: "Mapa", valores: [
      { v: "substation", t: "Valle del reactor" }, { v: "alpine", t: "Cordillera Boreal" },
      { v: "desert", t: "Desierto de cobre" }, { v: "tidal", t: "Puerto de tormenta" }] },
    { clave: "escuadra", etiqueta: "Robots por cuadrilla", por: 4,
      valores: [2, 3, 4, 6].map(n => ({ v: n, t: n + " robots", c: String(n) })) },
    { clave: "tiempo", etiqueta: "Tiempo por turno", por: 45,
      valores: [30, 45, 60].map(n => ({ v: n, t: n + " s" })) }
  ],
  cadena: [
    { clave: "cupo", etiqueta: "Jugadores", valores: cupos("cadena") },
    { clave: "malla", etiqueta: "Tablero", por: "clasica",
      valores: Object.keys(CR_MALLAS).map(k => ({ v: k, t: `${CR_MALLAS[k].nombre} ${CR_MALLAS[k].cols}×${CR_MALLAS[k].filas}` })) }
  ],
  flip7: [
    { clave: "cupo", etiqueta: "Jugadores", valores: cupos("flip7") },
    { clave: "modo", etiqueta: "Modo", por: "normal",
      valores: Object.keys(MODOS_F7).map(v => ({ v, t: MODOS_F7[v] })) }
  ],
  cacho: [
    { clave: "cupo", etiqueta: "Jugadores", valores: cupos("cacho") },
    { clave: "sicil", etiqueta: "Partida", por: 0,
      valores: [{ v: 0, t: "Normal" }, { v: 1, t: "Siciliana" }] }
  ],
  uno: [
    { clave: "cupo", etiqueta: "Jugadores", valores: cupos("uno") },
    { clave: "modo", etiqueta: "Versión", por: "clasico",
      valores: Object.keys(MODOS_UNO).map(v => ({ v, t: MODOS_UNO[v], c: { nomercyx: "Sin piedad+", allwild: "Comodín" }[v] || MODOS_UNO[v] })) }
  ],
  /* Catan: de 2 a 6 (con 5 o 6 entra sola la ampliación: isla grande y
     fase especial de construcción), y cada expansión o variante en su
     propio control. Los campos no son `modo` a propósito: `modo` está
     en la lista blanca de las reglas, y estos van por `$otro`. El
     primer valor de cada lista es el de siempre, que es el que queda
     elegido — `por: 0` se leería como «sin valor por omisión». */
  catan: [
    { clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("catan") },
    { clave: "exp", etiqueta: "Expansión", por: "base",
      valores: Object.keys(CT_EXPANSIONES).map(v => ({ v, t: CT_EXPANSIONES[v] })) },
    { clave: "baraja", etiqueta: "Dados", avanzada: true, valores: [{ v: 0, t: "Dos dados" }, { v: 1, t: "Baraja de eventos", c: "Baraja" }] },
    { clave: "amable", etiqueta: "Ladrón", avanzada: true, valores: [{ v: 0, t: "Normal" }, { v: 1, t: "Amistoso" }] },
    { clave: "puerto", etiqueta: "Puertos", avanzada: true, valores: [{ v: 0, t: "Normales" }, { v: 1, t: "Maestro del puerto", c: "Maestro" }] },
    { clave: "largo", etiqueta: "Partida", valores: [{ v: 0, t: "Estándar" }, { v: -2, t: "Corta (−2 puntos)", c: "Corta" }, { v: 2, t: "Larga (+2 puntos)", c: "Larga" }] }
  ],
  /* En el Presidente el cupo es cuántos se sientan a la mesa a la vez:
     la sala admite a más, que esperan a que alguien se levante. */
  presidente: [
    { clave: "cupo", etiqueta: "Asientos", por: 6, valores: cupos("presidente") }
  ],
  spicy: [{ clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("spicy") }],
  tetris: [{ clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("tetris") }],
  yemas: [
    { clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("yemas") },
    { clave: "variante", etiqueta: "Modo", por: "todos",
      valores: Object.keys(YM_VARIANTES).map(v => ({ v, t: YM_VARIANTES[v], c: { todos: "Todos", equipos: "Equipos", bandera: "Bandera", zombis: "Zombis" }[v] })) },
    /* La meta depende del modo (bajas, bajas del equipo o banderas): se
       elige el largo y el motor lo traduce con `YM_LARGOS`; la ayuda lo
       dice en números. En zombis no hay meta. */
    { clave: "largo", etiqueta: "Partida", por: 1, si: o => o.variante !== "zombis",
      ayuda: o => { const n = (YM_LARGOS[o.variante] || YM_LARGOS.todos)[o.largo]; return o.variante === "bandera" ? `Gana quien capture ${n} ${n === 1 ? "bandera" : "banderas"}.` : o.variante === "equipos" ? `Gana el equipo que llegue a ${n} bajas.` : `Gana quien llegue a ${n} bajas.`; },
      valores: ["Corta", "Normal", "Larga"].map((t, i) => ({ v: i,
        t: `${t} (${YM_LARGOS.todos[i]} / ${YM_LARGOS.equipos[i]} bajas, ${YM_LARGOS.bandera[i]} 🚩)`, c: t })) },
    { clave: "mapa", etiqueta: "Mapa", por: "nacht", si: o => o.variante === "zombis",
      valores: Object.keys(YM_MAPAS).map(v => ({ v, t: YM_MAPAS[v], c: { nacht: "Nacht", kino: "Kino", nuketown: "Nuketown", riese: "Der Riese", pueblo: "Pueblo" }[v] })) }
  ],
  yemas2: [
    { clave: "mapa", etiqueta: "Mapa", por: "nidal",
      ayuda: o => o.mapa === "balneario" ? "Un pueblo de playa en plena tormenta: el doble de grande, con enemigos propios y mejoras sin misión." : "La granja abandonada: más chica y a oscuras.",
      valores: Object.keys(Y2_MAPAS).map(v => ({ v, t: Y2_MAPAS[v], c: { nidal: "El Nidal", balneario: "Balneario" }[v] })) },
    { clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("yemas2") }
  ],
  /* Gato: la variante, no `modo` (las reglas lo restringen). */
  gato: [{ clave: "variante", etiqueta: "Modo", por: "clasico",
    valores: Object.keys(GT_VARIANTES).map(v => ({ v, t: GT_VARIANTES[v], c: { clasico: "Clásico", super: "Super Gato" }[v] })) }],
  clue: [{ clave: "cupo", etiqueta: "Detectives", por: 4, valores: cupos("clue") }],
  /* ¡Canta, Pollo!: todos pasan una vez por la silla; el ritmo estira o encoge los relojes. */
  cantapollo: [
    { clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("cantapollo") },
    { clave: "ritmo", etiqueta: "Ritmo", por: "normal",
      valores: [{ v: "tranquilo", t: "Tranquilo" }, { v: "normal", t: "Normal" }, { v: "rapido", t: "Rápido" }] }
  ],
  /* PRO GOLFITO: ninguna clave es `modo`. En equipos la sala pide número par, de 4 en adelante (`cupoDe`). */
  minigolf: [
    { clave: "variante", etiqueta: "Modalidad", por: "individual",
      valores: [{ v: "individual", t: "Individual" }, { v: "mejor", t: "Equipos: cuenta la mejor bola", c: "Mejor bola" }, { v: "alterno", t: "Equipos: una bola por equipo, por turnos", c: "Una bola" }] },
    { clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("minigolf").map(x => x.v % 2 || x.v < 4 ? { ...x, si: o => !o.variante || o.variante === "individual" } : x) },
    { clave: "dificultad", etiqueta: "Dificultad", por: "normal",
      valores: [{ v: "facil", t: "Mapas fáciles", c: "Fácil" }, { v: "normal", t: "Mapas normales", c: "Normal" }, { v: "experto", t: "Mapas expertos", c: "Experto" }, { v: "mixta", t: "En subida: de fáciles a expertos", c: "En subida" }] },
    { clave: "campo", etiqueta: "Escenario", por: "gira",
      valores: [{ v: "gira", t: "Gira mundial (al azar)", c: "🌍 Gira" }, { v: "jardin", t: "Jardín del Molino", c: "🌻 Jardín" }, { v: "pirata", t: "Isla Pirata", c: "🏴‍☠️ Pirata" }, { v: "volcan", t: "Volcán Perdido", c: "🦖 Volcán" }, { v: "nieve", t: "Cumbre Nevada", c: "⛄ Nieve" }, { v: "feria", t: "Feria Nocturna", c: "🎡 Feria" }, { v: "espacio", t: "Estación Orbital", c: "🪐 Espacio" }] },
    { clave: "hoyos", etiqueta: "Hoyos", por: 6, valores: [{ v: 3, t: "3 hoyos", c: "3" }, ...[6, 9].map(v => ({ v, t: v + " hoyos", c: String(v), si: o => !o.campo || o.campo === "gira" || o.dificultad === "mixta" }))] }
  ],
  /* Trastienda: el nivel no se elige aquí, sino caminando en la antesala (`crear` decide si se parte en ella). */
  trastienda: [{ clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("trastienda") }],
  /* Boxhead: el cupo es cuántos caben; la partida arranca con los que
     hayan entrado (en cooperativo, incluso uno solo), y cuántos son
     decide cuántos enemigos salen por nivel. */
  boxhead: [
    { clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("boxhead") },
    { clave: "variante", etiqueta: "Modo", por: "coop",
      valores: Object.keys(BX_VARIANTES).map(v => ({ v, t: BX_VARIANTES[v], c: { coop: "Coop", versus: "Versus", equipos: "Equipos", infectado: "Infectado", jefes: "Jefes" }[v] })) },
    { clave: "mapa", etiqueta: "Mapa", por: "patio",
      valores: Object.keys(BX_MAPAS).map(v => ({ v, t: BX_MAPAS[v] })) },
    /* La meta solo cuenta en versus: bajas para ganar (por equipos, el doble, para el equipo). */
    { clave: "meta", etiqueta: "Bajas para ganar", por: BX_METAS[1], si: o => o.variante === "versus" || o.variante === "equipos",
      ayuda: o => o.variante === "equipos" ? `Por equipos se cuenta el doble: ${2 * o.meta} bajas para el equipo.` : "",
      valores: BX_METAS.map(n => ({ v: n, t: n + " bajas (" + 2 * n + " por equipos)", c: String(n) })) },
    /* Un mutador cambia una regla de la sala (Fase 3.5); 0 es ninguno (el vestíbulo lee "" como 0). */
    { clave: "mut", etiqueta: "Mutador", por: 0, avanzada: true,
      valores: [{ v: 0, t: "Ninguno" }, ...Object.keys(BX_MUTADORES).map(v => ({ v, t: BX_MUTADORES[v], c: { sangre: "Sangre", cristal: "Cristal", veloz: "Veloz", municion: "Munición", blindados: "Blindados" }[v] }))] }
  ],
  /* PRO HERO: solo cuántos caben; la canción se elige dentro de la sala. */
  hero: [{ clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("hero") }],
  /* BT3: el formato es el cupo. Dos es un duelo; más es un torneo de eliminación directa (redTorneoBt3), que
     el organizador empieza cuando están todos. */
  bt3: [{ clave: "cupo", etiqueta: "Formato", por: 2, valores: [
    { v: 2, t: "Duelo (1 contra 1)", c: "Duelo" }, { v: 4, t: "Torneo, hasta 4", c: "Torneo de 4" }, { v: 8, t: "Torneo, hasta 8", c: "Torneo de 8" }] }],
  /* Mario Kart Wii: SOLO el modo de la sala (pedido del dueño, 2026-10-19: «al abrir sala, no cuántas personas: los
     modos»): copa o playlist (redMkw: MKW_MODOS), sin el Wi-Fi del juego. Caben 4 (cada piloto es un jugador de
     verdad en todas las consolas; la CPU completa los 12). Se guarda como `estilo` (las reglas de Firebase reservan
     `modo` para los valores de otros juegos). En el vestíbulo el anfitrión lo cambia y elige la cilindrada; la copa o la lista se eligen en el juego (§74).
     El cupo no se pregunta (el dueño, 2026-10-20: «por defecto es para el número máximo de jugadores»): toda sala
     nace con el máximo (oculta: la ficha no la muestra, pero va al crearla; sin ella cupoDe la dejaba en 2). */
  mkw: [{ clave: "cupo", etiqueta: "Pilotos", por: JUEGOS.mkw.cupo, oculta: true, valores: [{ v: JUEGOS.mkw.cupo, t: JUEGOS.mkw.cupo + " pilotos" }] },
    { clave: "estilo", etiqueta: "Modo", por: "copa", ayuda: o => o.estilo === "copa" ? "Una copa del juego: 4 carreras con puntos." : "Una lista de pistas, con sugerencias.", valores: [
      { v: "copa", t: "Modo copa (una copa del juego, 4 carreras con puntos)", c: "Copa" }, { v: "playlist", t: "Modo playlist (una lista de pistas, con sugerencias)", c: "Playlist" }] }],
  /* La Pinta: ninguna opción se llama `modo` (lista cerrada en las reglas). */
  pinta: [
    { clave: "cupo", etiqueta: "Jugadores", por: 8, valores: cupos("pinta") },
    { clave: "variante", etiqueta: "Modo", por: "mancha", valores: Object.keys(PT_VARIANTES).map(v => ({ v, t: PT_VARIANTES[v] })) },
    { clave: "mapa", etiqueta: "Mapa", por: "cerro", valores: Object.keys(PT_MAPAS).map(v => ({ v, t: PT_MAPAS[v] })) },
    { clave: "rondas", etiqueta: "Rondas", por: 4, valores: PT_RONDAS.map(v => ({ v, t: String(v) })) },
    { clave: "tiempo", etiqueta: "Cada ronda", por: 90, avanzada: true, valores: PT_TIEMPOS.map(v => ({ v, t: v + " s" })) }
  ],
  /* HaxBall: cuántos caben, a cuántos goles y en qué cancha. Los equipos se
     eligen en el vestíbulo de la sala y el anfitrión arranca desde dos. */
  haxball: [
    { clave: "cupo", etiqueta: "Jugadores", por: 8, valores: cupos("haxball") },
    { clave: "meta", etiqueta: "Goles para ganar", por: HB_METAS[1],
      valores: HB_METAS.map(n => ({ v: n, t: n + " goles", c: String(n) })) },
    { clave: "mapa", etiqueta: "Cancha", por: "clasica",
      valores: Object.keys(HB_CANCHAS).map(v => ({ v, t: HB_CANCHAS[v] })) },
    /* Minutos de juego; al acabarse gana quien va arriba y, empatados, gol de oro. */
    { clave: "tiempo", etiqueta: "Tiempo límite", por: 0,
      valores: HB_TIEMPOS.map(v => ({ v, t: v ? v + " min" : "Sin límite" })) },
    { clave: "sprint", etiqueta: "Sprint (Shift)", por: 1, avanzada: true, valores: [{ v: 1, t: "Activado" }, { v: 0, t: "Desactivado" }] }
  ],
  /* Tulones: `tiempo` son los segundos de cada turno y `rondas` 0 es sin fin
     (gana el último en pie). Ninguno es `modo`. */
  tulones: [
    { clave: "cupo", etiqueta: "Jugadores", por: 4, valores: cupos("tulones") },
    { clave: "tiempo", etiqueta: "Turno", por: 45, valores: TL_TIEMPOS.map(v => ({ v, t: v + " s" })) },
    { clave: "rondas", etiqueta: "Rondas", valores: TL_RONDAS.map(v => ({ v, t: v ? String(v) : "Sin fin" })) },
    /* Cada ronda nueva suma un segundo por cada otro jugador en pie. */
    { clave: "acumula", etiqueta: "Tiempo", valores: [{ v: 0, t: "Fijo" }, { v: 1, t: "Se acumula cada ronda", c: "Se acumula" }] }
  ],
  /* Pool 8: uno contra uno (`cupo` 2) o dos contra dos (`cupo` 4). En
     parejas el anfitrión juega con quien entre en el puesto elegido; en
     uno contra uno `pareja` no se usa. `guia` es la línea de puntería. */
  pool: [
    { clave: "cupo", etiqueta: "Formato", valores: [{ v: 2, t: "1 contra 1" }, { v: 4, t: "2 contra 2" }] },
    { clave: "guia", etiqueta: "Línea guía", valores: [{ v: 1, t: "Con línea guía", c: "Con línea" }, { v: 0, t: "Sin línea guía", c: "Sin línea" }] },
    { clave: "pareja", etiqueta: "Mi compañero", si: o => Number(o.cupo) === 4, valores: [{ v: 1, t: "El primero que entre", c: "El 1.º" }, { v: 2, t: "El segundo que entre", c: "El 2.º" }, { v: 3, t: "El tercero que entre", c: "El 3.º" }] }
  ],
  /* PRO TAPAGOL: uno contra uno o dos contra dos, como el pool. `turno` son los segundos por tiro (0 = sin reloj). */
  tapitas: [
    { clave: "cupo", etiqueta: "Formato", antes: true, valores: [{ v: 2, t: "1 contra 1" }, { v: 4, t: "2 contra 2" }] },
    { clave: "pareja", etiqueta: "Mi compañero", si: o => Number(o.cupo) === 4, valores: [{ v: 1, t: "El primero que entre", c: "El 1.º" }, { v: 2, t: "El segundo que entre", c: "El 2.º" }, { v: 3, t: "El tercero que entre", c: "El 3.º" }] },
    { clave: "goles", etiqueta: "Goles para ganar", por: 3, valores: [2, 3, 5].map(v => ({ v, t: v + " goles", c: String(v) })) },
    { clave: "turno", etiqueta: "Tiempo por tiro", por: 25, valores: [15, 25, 40, 0].map(v => ({ v, t: v ? v + " s" : "Sin reloj" })) }
  ],
  /* Type Race: una carrera única o una copa por etapas, y con qué texto.
     Ninguna clave es `modo`. El contrarreloj (largo 0) siempre va con reloj
     (`ajustesTyperace`), y el tiempo solo cuenta con reloj. */
  typerace: [
    { clave: "cupo", etiqueta: "Corredores", por: 4, valores: cupos("typerace") },
    { clave: "etapas", etiqueta: "Copa", por: 3, valores: TR_ETAPAS.map(v => ({ v, t: v === 1 ? "Una sola carrera" : `Copa de ${v} etapas`, c: v === 1 ? "1 carrera" : v + " etapas" })) },
    { clave: "idioma", etiqueta: "Idioma", por: "es", valores: [{ v: "es", t: "Español" }, { v: "en", t: "English" }] },
    { clave: "acentos", etiqueta: "Tildes", por: 1, si: o => o.idioma === "es", valores: [{ v: 1, t: "Con tildes" }, { v: 0, t: "Sin tildes" }] },
    { clave: "texto", etiqueta: "Texto", por: "palabras", valores: Object.keys(TR_TEXTOS).map(v => ({ v, t: TR_TEXTOS[v], c: { palabras: "Palabras", postales: "Postales", frases: "Refranes", cuentos: "Cuentos" }[v] })) },
    { clave: "largo", etiqueta: "Largo", por: 25, valores: TR_LARGOS.map(v => ({ v, t: v ? v + " palabras" : "Contrarreloj (texto sin fin)", c: v ? String(v) : "Reloj" })) },
    { clave: "turbos", etiqueta: "Turbos", por: 1, valores: [{ v: 1, t: "Con turbos" }, { v: 0, t: "Sin turbos (solo velocidad)", c: "Sin turbos" }] },
    { clave: "final", etiqueta: "Final", por: "margen", si: o => Number(o.largo) !== 0,
      valores: Object.keys(TR_FINALES).map(v => ({ v, t: TR_FINALES[v], c: { margen: "30 s más", todos: "Todos llegan", primero: "Al primero", tiempo: "Con tiempo" }[v] })) },
    { clave: "tiempo", etiqueta: "Límite de tiempo", por: 60, si: o => o.final === "tiempo" || Number(o.largo) === 0,
      valores: TR_TIEMPOS.map(v => ({ v, t: v < 60 ? v + " s" : v / 60 + " min" })) }
  ],
  /* Basta: muchas perillas a propósito (la dueña: «hartas configuraciones»),
     pero con configuraciones rápidas arriba y lo menos usado plegado.
     Ninguna clave es `modo`; `propias` solo se ve si cada uno propone y
     `cuantos` con clásicos o al azar. Sin reloj no se ofrece «Solo el reloj». */
  basta: [
    { clave: "cupo", etiqueta: "Jugadores", por: 6, valores: cupos("basta") },
    { clave: "temas", etiqueta: "Temas", por: "clasicos",
      ayuda: o => ({ clasicos: "Nombre, Animal, País o ciudad…: los de siempre. El anfitrión puede cambiarlos.", anfitrion: "El anfitrión arma la lista antes de empezar.", cada: "Cada jugador propone los suyos y todos ven la lista.", azar: "Sorteados del banco de temas. El anfitrión puede cambiarlos." })[o.temas],
      valores: Object.keys(BA_TEMAS_MODOS).map(v => ({ v, t: BA_TEMAS_MODOS[v], c: { clasicos: "Clásicos", anfitrion: "Anfitrión", cada: "Cada uno", azar: "Al azar" }[v] })) },
    { clave: "propias", etiqueta: "Temas por jugador", por: 2, si: o => o.temas === "cada", valores: BA_PROPIAS.map(v => ({ v, t: v + (v > 1 ? " temas" : " tema"), c: String(v) })) },
    { clave: "cuantos", etiqueta: "Cuántos temas", por: 8, si: o => o.temas === "clasicos" || o.temas === "azar", valores: BA_CUANTOS.map(v => ({ v, t: v + " temas", c: String(v) })) },
    { clave: "rondas", etiqueta: "Rondas (letras)", por: 5, valores: BA_RONDAS.map(v => ({ v, t: v + " rondas", c: String(v) })) },
    { clave: "tiempo", etiqueta: "Tiempo por ronda", por: 120, valores: BA_TIEMPOS.map(v => ({ v, t: v ? (v < 120 ? v + " s" : v / 60 + " min") : "Sin reloj", c: v ? (v % 60 ? (v / 60 | 0) + ":" + String(v % 60).padStart(2, "0") : v / 60 + " min") : "Sin reloj" })) },
    { clave: "cierre", etiqueta: "Al gritar ¡Basta!", por: "basta0",
      ayuda: o => ({ basta0: "Quien llena todo grita ¡Basta! y la ronda se corta en el acto.", basta3: "Al gritar ¡Basta!, los demás tienen 3 segundos.", basta10: "Al gritar ¡Basta!, los demás tienen 10 segundos.", reloj: "Sin ¡Basta!: la ronda dura lo que marque el reloj (o hasta que todos terminen)." })[o.cierre],
      valores: Object.keys(BA_CIERRES).map(v => ({ v, t: BA_CIERRES[v], c: { basta0: "Al instante", basta3: "+3 s", basta10: "+10 s", reloj: "Solo reloj" }[v], si: v === "reloj" ? (o => Number(o.tiempo) !== 0) : undefined })) },
    { clave: "revision", etiqueta: "Tiempo por tema al revisar", por: 30,
      ayuda: o => Number(o.revision) === 0 ? "Los temas se revisan de a uno y se pasa al siguiente cuando todos votan." : "Los temas se revisan de a uno: se pasa al siguiente cuando todos votan o se acaba el tiempo.",
      valores: BA_REVISIONES.map(v => ({ v, t: v ? v + " s por tema" : "Sin límite (hasta que todos voten)", c: v ? v + " s" : "Sin límite" })) },
    { clave: "juez", etiqueta: "Quién revisa", por: "mayoria", avanzada: true, valores: Object.keys(BA_JUECES).map(v => ({ v, t: BA_JUECES[v], c: { mayoria: "La mayoría", anfitrion: "El anfitrión", libre: "Todo vale" }[v] })) },
    { clave: "puntaje", etiqueta: "Puntaje", por: "clasico", avanzada: true, ayuda: o => o.puntaje === "proporcional" ? "Todas parten con ✓ de todos; quien no está de acuerdo quita el suyo. Vale 10 × la parte de ✓ (4 de 5 = 8), 5 × si es repetida y 20 × si nadie más contestó." : "",
      valores: Object.keys(BA_PUNTAJES).map(v => ({ v, t: BA_PUNTAJES[v], c: { clasico: "Clásico 20·10·5", simple: "Simple 10·5", proporcional: "Por votos ✓" }[v], si: v === "proporcional" ? (o => o.juez !== "libre") : undefined })) },
    { clave: "mejor", etiqueta: "Voto a la mejor respuesta", por: "no", avanzada: true, ayuda: o => o.mejor === "si" ? "Al revisar, cada uno da una ⭐ a la mejor respuesta de la ronda (no la propia): suma 1 punto." : "",
      valores: Object.keys(BA_MEJOR).map(v => ({ v, t: BA_MEJOR[v], c: { no: "No", si: "Sí ⭐" }[v] })) },
    { clave: "letras", etiqueta: "Letras", por: "faciles", avanzada: true, ayuda: o => o.letras === "faciles" ? "Sin K, Ñ, Q, W, X, Y ni Z." : "Todo el abecedario menos la Ñ.",
      valores: Object.keys(BA_LETRAS).map(v => ({ v, t: BA_LETRAS[v], c: { faciles: "Sin las difíciles", todas: "Todas" }[v] })) },
    { clave: "charla", etiqueta: "Charla al final", por: 120, avanzada: true, valores: BA_CHARLAS.map(v => ({ v, t: v < 60 ? v + " s" : v / 60 + " min para leer y comentar", c: v / 60 + " min" })) }
  ],
  /* El Topo: cuántos topos (dos solo cuentan con siete o más: `toposTp`)
     y cuántas tareas (estaciones del mapa) tiene cada champi. */
  topo: [
    { clave: "cupo", etiqueta: "Jugadores", por: 6, valores: cupos("topo") },
    { clave: "topos", etiqueta: "Topos", por: 1, valores: [{ v: 1, t: "Un topo", c: "Uno" }, { v: 2, t: "Dos topos (con 7 o más)", c: "Dos", si: o => Number(o.cupo) >= 7 }] },
    { clave: "tareas", etiqueta: "Tareas por champi", por: 6, valores: TP_TAREAS.map(v => ({ v, t: v + " tareas" + (v === 4 ? " (corta)" : v === 8 ? " (larga)" : ""), c: String(v) })) },
    { clave: "enfria", etiqueta: "Espera entre ataques", por: 22, avanzada: true, valores: TP_ENFRIAS.map(v => ({ v, t: v + " s entre ataques del topo", c: v + " s" })) },
    { clave: "votacion", etiqueta: "Tiempo para votar", por: 60, avanzada: true, valores: TP_VOTACIONES.map(v => ({ v, t: v + " s de votación (tras 15 s de charla)", c: v + " s" })) },
    { clave: "confirmar", etiqueta: "Confirmar expulsiones", por: 1, avanzada: true, valores: [{ v: 1, t: "Se dice si el expulsado era topo", c: "Sí" }, { v: 0, t: "No se dice hasta el final", c: "No" }] },
    { clave: "vista", etiqueta: "Vista de los champis", por: "normal", avanzada: true, valores: TP_VISTAS.map(v => ({ v, t: { corta: "Corta: la linterna alumbra poco", normal: "Normal", larga: "Larga: se ve más lejos" }[v], c: { corta: "Corta", normal: "Normal", larga: "Larga" }[v] })) }
  ],
  /* Dibuja Pro: la modalidad (`variante`, no `modo`) y cuánto hay para
     dibujar (escribir y adivinar tienen su tiempo fijo). La modalidad se
     elige en las rápidas, que ya muestran las quince (`enRapidas`). */
  garabato: [
    { clave: "cupo", etiqueta: "Jugadores", por: 8, valores: cupos("garabato") },
    { clave: "variante", etiqueta: "Modalidad", por: "clasico", enRapidas: true, valores: Object.keys(GB_VARIANTES).map(v => ({ v, t: GB_VARIANTES[v].ico + " " + GB_VARIANTES[v].n, c: GB_VARIANTES[v].n })) },
    { clave: "tiempo", etiqueta: "Para dibujar", por: 90, valores: GB_TIEMPOS.map(v => ({ v, t: v < 60 ? v + " s" : v % 60 ? v + " s" : v / 60 + " min", c: v + " s" })) },
    { clave: "vueltas", etiqueta: "Turnos de cada uno", por: 2, si: o => o.variante === "vivo", valores: GB_VUELTAS.map(v => ({ v, t: v === 1 ? "Cada uno dibuja una vez" : `Cada uno dibuja ${v} veces`, c: String(v) })) }
  ],
  /* Memazo: de dónde salen las plantillas (`fuente`, no `modo`), cuántas
     rondas y cuánto se tiene para escribir cada meme. */
  memazo: [
    { clave: "cupo", etiqueta: "Jugadores", por: 6, valores: cupos("memazo") },
    { clave: "fuente", etiqueta: "Plantillas", por: "reales", valores: Object.keys(MZ_FUENTES).map(v => ({ v, t: MZ_FUENTES[v], c: { reales: "Reales", gif: "GIFs", dibujos: "Dibujos" }[v] })) },
    { clave: "rondas", etiqueta: "Rondas", por: 3, valores: MZ_RONDAS.map(v => ({ v, t: v + " rondas", c: String(v) })) },
    { clave: "tiempo", etiqueta: "Para escribir", por: 90, valores: MZ_TIEMPOS.map(v => ({ v, t: v + " s" })) }
  ],
  /* El formato decide qué equipos valen (el validador de Showdown); se
     guarda como `formato` y no como `modo`, que las reglas restringen. */
  pokemon: [{ clave: "formato", etiqueta: "Formato", por: PK_FORMATO_POR,
    valores: Object.entries(PK_FORMATOS).map(([v, t]) => ({ v, t })) }]
};

/* Configuraciones rápidas: arriba de las opciones, para no tener que tocar
   cada perilla. Solo fijan lo que nombran (nunca el cupo: cuánta gente
   viene no es un estilo de juego); si lo elegido coincide con una, sale
   marcada, y si no, «Personalizada». */
const RAPIDAS = {
  basta: [
    { id: "clasico", ico: "✋", nombre: "Clásico", desc: "8 temas de siempre, 5 rondas de 2 min",
      ops: { temas: "clasicos", cuantos: 8, rondas: 5, tiempo: 120, cierre: "basta0", revision: 30, juez: "mayoria", puntaje: "clasico", mejor: "no", letras: "faciles", charla: 120 } },
    { id: "rapido", ico: "⚡", nombre: "Rápido", desc: "6 temas, 3 rondas de 1 min",
      ops: { temas: "clasicos", cuantos: 6, rondas: 3, tiempo: 60, cierre: "basta0", revision: 20, juez: "mayoria", puntaje: "clasico", mejor: "no", letras: "faciles", charla: 60 } },
    { id: "creativo", ico: "🎨", nombre: "Creativo", desc: "Cada uno propone 2 temas",
      ops: { temas: "cada", propias: 2, rondas: 5, tiempo: 120, cierre: "basta0", revision: 30, juez: "mayoria", puntaje: "clasico", mejor: "no", letras: "faciles", charla: 180 } },
    { id: "desafio", ico: "🔥", nombre: "Desafío", desc: "10 temas al azar, todas las letras",
      ops: { temas: "azar", cuantos: 10, rondas: 7, tiempo: 90, cierre: "basta0", revision: 30, juez: "mayoria", puntaje: "clasico", mejor: "no", letras: "todas", charla: 120 } },
    { id: "votos", ico: "⭐", nombre: "Por votos", desc: "Puntos según los ✓ y ⭐ a la mejor",
      ops: { temas: "clasicos", cuantos: 8, rondas: 5, tiempo: 120, cierre: "basta0", revision: 45, juez: "mayoria", puntaje: "proporcional", mejor: "si", letras: "faciles", charla: 120 } }
  ],
  ajedrez: [
    { id: "bala", ico: "⚡", nombre: "Bala", desc: "1 minuto por lado", ops: { ritmo: "1+0" } },
    { id: "blitz", ico: "🔥", nombre: "Blitz", desc: "3 min + 2 s por jugada", ops: { ritmo: "3+2" } },
    { id: "rapida", ico: "⏱", nombre: "Rápida", desc: "10 minutos por lado", ops: { ritmo: "10+0" } },
    { id: "libre", ico: "☕", nombre: "Sin reloj", desc: "Con calma, sin tiempo", ops: { ritmo: "libre" } }
  ],
  worms: [
    { id: "escaramuza", ico: "⚡", nombre: "Escaramuza", desc: "2 robots, turnos de 30 s", ops: { escuadra: 2, tiempo: 30 } },
    { id: "estandar", ico: "💥", nombre: "Estándar", desc: "4 robots, turnos de 45 s", ops: { escuadra: 4, tiempo: 45 } },
    { id: "guerra", ico: "☢️", nombre: "Guerra total", desc: "6 robots, turnos de 60 s", ops: { escuadra: 6, tiempo: 60 } }
  ],
  catan: [
    { id: "clasico", ico: "⬢", nombre: "Clásico", desc: "Las reglas de la caja", ops: { exp: "base", baraja: 0, amable: 0, puerto: 0, largo: 0 } },
    { id: "amistoso", ico: "🤝", nombre: "Amistoso", desc: "Baraja de eventos, ladrón amable", ops: { exp: "base", baraja: 1, amable: 1, puerto: 0, largo: 0 } },
    { id: "corto", ico: "⚡", nombre: "Partida corta", desc: "Se gana con 2 puntos menos", ops: { exp: "base", baraja: 0, amable: 0, puerto: 0, largo: -2 } },
    { id: "mar", ico: "⛵", nombre: "Navegantes", desc: "Islas, barcos y piratas", ops: { exp: "mar", baraja: 0, amable: 0, puerto: 0, largo: 0 } }
  ],
  pinta: [
    { id: "mancha", ico: "🎨", nombre: "La mancha", desc: "Cada pintado ayuda a pintar", ops: { variante: "mancha", rondas: 4, tiempo: 90 } },
    { id: "lleva", ico: "🖐️", nombre: "La lleva", desc: "Uno solo la lleva: pásala", ops: { variante: "lleva", rondas: 4, tiempo: 90 } },
    { id: "corta", ico: "⚡", nombre: "Corta", desc: "2 rondas de un minuto", ops: { variante: "mancha", rondas: 2, tiempo: 60 } }
  ],
  haxball: [
    { id: "rapido", ico: "⚡", nombre: "Rápido", desc: "A 3 goles o 3 minutos", ops: { meta: 3, tiempo: 3 } },
    { id: "clasico", ico: "⚽", nombre: "Clásico", desc: "A 5 goles, sin límite", ops: { meta: 5, tiempo: 0 } },
    { id: "largo", ico: "🏆", nombre: "Partidazo", desc: "A 7 goles o 10 minutos", ops: { meta: 7, tiempo: 10 } }
  ],
  typerace: [
    { id: "copa", ico: "🏆", nombre: "Copa", desc: "3 etapas, puntos por puesto", ops: { etapas: 3, texto: "palabras", largo: 25, turbos: 1, final: "margen" } },
    { id: "unica", ico: "🏁", nombre: "Carrera única", desc: "De Arica a la Patagonia, 50 palabras", ops: { etapas: 1, texto: "palabras", largo: 50, turbos: 1, final: "margen" } },
    { id: "travesia", ico: "🗻", nombre: "Gran travesía", desc: "5 etapas con postales de Chile", ops: { etapas: 5, texto: "postales", largo: 50, turbos: 1, final: "margen" } },
    { id: "reloj", ico: "⏱", nombre: "Contrarreloj", desc: "3 etapas de 1 minuto", ops: { etapas: 3, texto: "palabras", largo: 0, turbos: 1, final: "tiempo", tiempo: 60 } },
    { id: "pura", ico: "⌨", nombre: "Pura velocidad", desc: "50 palabras, sin turbos", ops: { etapas: 1, texto: "palabras", largo: 50, turbos: 0, final: "todos" } }
  ],
  /* Dibuja Pro: una rápida por modalidad, que es lo que la gente
     viene a elegir (el tiempo para dibujar queda en las opciones). */
  garabato: Object.keys(GB_VARIANTES).map(v => ({ id: v, ico: GB_VARIANTES[v].ico, nombre: GB_VARIANTES[v].n, desc: GB_VARIANTES[v].r, ops: { variante: v } })),
  memazo: [
    { id: "rapido", ico: "⚡", nombre: "Rápido", desc: "3 rondas de 60 s", ops: { rondas: 3, tiempo: 60 } },
    { id: "normal", ico: "🖼️", nombre: "Normal", desc: "3 rondas de 90 s", ops: { rondas: 3, tiempo: 90 } },
    { id: "largo", ico: "🎬", nombre: "Larga", desc: "5 rondas de 2 min", ops: { rondas: 5, tiempo: 120 } }
  ],
  tulones: [
    { id: "rapido", ico: "⚡", nombre: "Rápido", desc: "Turnos de 30 s, 3 rondas", ops: { tiempo: 30, rondas: 3, acumula: 0 } },
    { id: "normal", ico: "🩲", nombre: "Normal", desc: "Turnos de 45 s, sin fin", ops: { tiempo: 45, rondas: 0, acumula: 0 } },
    { id: "aguante", ico: "⏳", nombre: "Aguante", desc: "El tiempo se acumula", ops: { tiempo: 45, rondas: 0, acumula: 1 } }
  ],
  /* Un juego de una sola perilla (ONO, Flip 7) recibe igual sus rápidas:
     el botón dice el nombre de la versión y la tarjeta qué la hace
     distinta, que es lo que no sabe quien nunca la jugó. */
  uno: [
    { id: "clasico", ico: "🃏", nombre: "Clásico", desc: "El de siempre", ops: { modo: "clasico" } },
    { id: "nomercy", ico: "💀", nombre: "Sin piedad", desc: "+10, ruleta y fuera con 25", ops: { modo: "nomercy" } },
    { id: "nomercyx", ico: "☠️", nombre: "Sin piedad+", desc: "Con monedas y muerte súbita", ops: { modo: "nomercyx" } },
    { id: "allwild", ico: "🌈", nombre: "Todo comodín", desc: "Todas las cartas son comodín", ops: { modo: "allwild" } },
    { id: "liar", ico: "🤥", nombre: "Mentiroso", desc: "Boca abajo: se vale mentir", ops: { modo: "liar" } }
  ],
  /* El Topo: lo que cambia el ritmo son las tareas. Los dos topos no van
     en ninguna: solo valen con siete o más, y con menos `sana` las
     devolvería a uno y la rápida no saldría marcada nunca. */
  topo: [
    { id: "rapida", ico: "⚡", nombre: "Rápida", desc: "4 tareas por champi", ops: { tareas: 4 } },
    { id: "normal", ico: "🍄", nombre: "Normal", desc: "6 tareas por champi", ops: { tareas: 6 } },
    { id: "larga", ico: "🕵️", nombre: "Larga", desc: "8 tareas: más tiempo al topo", ops: { tareas: 8 } }
  ],
  flip7: [
    { id: "normal", ico: "🎴", nombre: "Normal", desc: "La caja de 94 cartas", ops: { modo: "normal" } },
    { id: "venganza", ico: "😈", nombre: "Vengeance", desc: "Robos, cambios y cartas negativas", ops: { modo: "venganza" } },
    { id: "super", ico: "🔥", nombre: "Super Vengeance", desc: "Vengeance con los 14 y más cartas", ops: { modo: "super" } }
  ],
  yemas: [
    { id: "todos", ico: "🔫", nombre: "Todos contra todos", desc: "El primero a 15 bajas", ops: { variante: "todos", largo: 1 } },
    { id: "equipos", ico: "🤝", nombre: "Equipos", desc: "Dos equipos, a 30 bajas", ops: { variante: "equipos", largo: 1 } },
    { id: "bandera", ico: "🚩", nombre: "Bandera", desc: "Captura 3 banderas", ops: { variante: "bandera", largo: 1 } },
    { id: "zombis", ico: "🧟", nombre: "Zombis", desc: "Juntos contra las oleadas", ops: { variante: "zombis" } }
  ],
  /* Boxhead: el mapa queda libre (es gusto, no estilo de juego). */
  boxhead: [
    { id: "coop", ico: "🤝", nombre: "Cooperativo", desc: "Juntos contra la horda", ops: { variante: "coop", mut: 0 } },
    { id: "versus", ico: "⚔️", nombre: "Versus", desc: "Todos contra todos, a 10 bajas", ops: { variante: "versus", meta: 10, mut: 0 } },
    { id: "infectado", ico: "🦠", nombre: "Infectado", desc: "Quien cae se contagia; aguanta 3 min", ops: { variante: "infectado", mut: 0 } },
    { id: "jefes", ico: "👹", nombre: "Jefes", desc: "Un jefe por nivel, en equipo", ops: { variante: "jefes", mut: 0 } }
  ],
  /* Pokémon: 22 formatos en una lista; las rápidas son los cuatro que
     piden casi todos. */
  pokemon: [
    { id: "ou", ico: "🏆", nombre: "Competitivo", desc: "Gen 9 OU, con tu equipo", ops: { formato: "gen9ou" } },
    { id: "azar", ico: "🎲", nombre: "Al azar", desc: "Random Battle: equipo sorteado", ops: { formato: "gen9randombattle" } },
    { id: "libre", ico: "🕊️", nombre: "Libre", desc: "Sin reglas de tier", ops: { formato: "gen9customgame" } },
    { id: "lc", ico: "🐣", nombre: "Little Cup", desc: "Solo Pokémon bebés, nivel 5", ops: { formato: "gen9lc" } }
  ]
};

/* La pestaña del manual que abre cada sala: la de su variante. */
const modoReglas = (juego, o) => juego === "tenis" ? "normal" : juego === "cacho" ? (Number(o.sicil) || 0)
  : juego === "catan" ? (o.exp === "mar" ? "mar" : "base")
  : juego === "yemas" ? (o.variante || "todos")
  : juego === "boxhead" ? (o.variante || "coop")
  : juego === "gato" ? (o.variante === "super" ? "super" : "clasico")
  : juego === "garabato" ? (GB_VARIANTES[o.variante] ? o.variante : "clasico")
  : juego === "bt3" ? (Number(o.cupo) > 2 ? "torneo" : "duelo") : o.modo;

const state = {
  user: null,           // el perfil ya aplicado: lo que se pinta
  invitado: false,      // sin sesión: se ve el salón y se juega a lo de un jugador
  admin: false,         // `admins/<uid>`: ve el escudo 🛡️ y el panel #admin (null mientras se comprueba)
  beta: false,          // `betaTesters/<uid>`: juega lo que está a prueba (hoy, nada); null mientras se comprueba
  base: null,           // lo que dice Google, sin tocar
  vista: "vestibulo",     // vestibulo | partida | ranks
  pid: "",
  partida: null,
  estado: null,
  salas: [],
  mias: [],
  fallo: null,            // por qué no se puede leer (reglas sin publicar, casi siempre)
  cargando: false,
  enCurso: [],            // partidas empezadas que se pueden mirar
  popular: leePopular(),  // juego → cuánto se ha jugado (ordena el catálogo)
  tablas: {},             // ranks/<juego>/<uid>, leído con la popularidad
  soloTablas: {}          // soloRanks/<cat>/<uid> reducido ({nombre, puntos, tiempo}): el podio de la ficha de un juego del club
};

/* El orden del catálogo es el de la última visita mientras llega el de
   hoy: si no, las tarjetas saltarían de sitio medio segundo después de
   pintarse, justo cuando uno va a hacer clic. */
function leePopular() {
  try { return JSON.parse(localStorage.getItem("jg.popular") || "{}") || {}; } catch (e) { return {}; }
}
/* Los de un jugador, con su clave de popularidad. Cuentan como juegos en
   la marquesina: el «18» fijo de antes se quedó atrás con cada club. */
const CLUBES = ["club-tenis", "club-minas", "club-snake", "club-snaketd", "club-filo", "club-tetris", "club-sortem", "club-bbtan", "club-sopa", "club-electro", "club-integral", "club-frontera", "club-sudoku", "club-fanal", "club-atasco", "club-aleteo", "club-dosmil", "club-trigon", "club-typerace", "club-protiles", "club-pokelike", "club-metrorush", "club-tulones", "club-hero", "club-prodefender", "club-eclipse", "club-propac", "club-boxhead", "club-ajedrez"];
function ordenPopular(claves) {
  const n = state.popular, pos = Object.fromEntries(claves.map((k, i) => [k, i]));
  return claves.slice().sort((a, b) => (n[b] || 0) - (n[a] || 0) || pos[a] - pos[b]);
}

let offSalas = null, offMias = null, offPartida = null, offReloj = null, offEnCurso = null, offCastigo = null, offSuspension = null, offSerie1 = null, offBeta = null;
let offChat = null, chatMsgs = [], chatFirma = "";
let jugadasVistas = -1;   // cuántas jugadas tenía el registro la última vez
let ultimoCambio = 0;     // cuándo creció el registro por última vez (reloj local)
let relojVotos = 0;       // repinta los botones de votar, que dependen del tiempo
let enCursoToque = 0;     // cuándo se anunció la partida en «En juego ahora»
let cancelarLimpieza = null;
let modulo = null, pidMontado = "", mirandoMontado = false;
let vistaPintada = "";
let ranks = null;
let logrosVista = null;
let paginaPerfil = null;
let monedasVista = null, casinoVista = null;
let prodropVista = null;
let mascotasVista = null;
let proKingdomsVista = null;
let lienzoVista = null;
let mercadoVista = null;
let adminVista = null;
let individual = null;
let proximo = 0;          // el número de jugada que toca escribir
const enVuelo = new Set(); // jugadas de esta pestaña aún sin confirmar (ver `terminar`)
let anotada = "";         // partida ya sumada a la clasificación desde esta pestaña
let finEnviado = "";
let finCerrado = "";        // partida cuyo cartel de fin se ha cerrado a mano
let finVivo = "";           // partida que esta pestaña vio en juego, sin terminar
let finDesde = 0;           // cuándo se vio el final (0: aún no, o la pantalla sigue contando)
let finReloj = 0;           // el temporizador que sacará el cartel
let finSonado = "";         // partida cuya fanfarria ya sonó
let dentroVistos = -1;    // cuánta gente había en la sala la última vez
let tocaba = false;       // si la última foto de la partida esperaba algo de mí
const TITULO = document.title;

/* ---------- perfiles ----------
   La ficha que guarda la partida se escribe una vez y no se puede
   reescribir — así nadie se cambia el nombre a mitad de duelo — así
   que el apodo, la foto y el color vivos se superponen encima al
   pintar, y un cambio se ve también en las partidas de ayer.

   Se escucha **bajo demanda**: el primero que pregunta por un uid
   abre la escucha, y desde entonces llega sola. Traer `users`
   entero habría sido bajarse el perfil de todo el que haya entrado
   jamás en ColabTeX para pintar dos nombres. */
const perfiles = new Map();   // uid -> perfil (o null: no tiene)
const oyendo = new Map();     // uid -> cómo dejar de escucharlo

function perfilDe(uid) {
  if (!uid) return null;
  if (!oyendo.has(uid)) {
    /* Un perfil que no se puede leer no es un fallo de la página:
       se pinta la ficha y ya, que es lo que había antes de esto. */
    oyendo.set(uid, fb.watchPerfil(uid, (p, err) => {
      if (err) { perfiles.set(uid, null); return; }
      if (state.base && uid === state.base.uid) fotoGoogle(p);   // antes del «nada cambió»: sin perfil, también
      const antes = JSON.stringify(perfiles.get(uid) || null);
      if (JSON.stringify(p || null) === antes) return;
      perfiles.set(uid, p || null);
      if (state.base && uid === state.base.uid) aplicaPropio();
      perfilesNuevos.add(uid);
      if (perfilesNuevos.size === 1) setTimeout(repintaPerfiles, PERFILES_MS);
    }));
    perfiles.set(uid, perfiles.get(uid) || null);
  }
  return perfiles.get(uid) || null;
}

/* Los perfiles llegan de a decenas al abrir el salón (cada avatar del chat,
   de los tops y de las tiras escucha el suyo), y cada uno repintaba la
   página entera y rehacía la hoja de los nombres de color, que obliga a
   recalcular el estilo de todo. Se juntan los que llegan casi a la vez. */
const PERFILES_MS = 60, perfilesNuevos = new Set();
function repintaPerfiles() {
  const mini = miniAbierta(), toca = !!(mini && perfilesNuevos.has(mini.uid));
  perfilesNuevos.clear();
  pintaTintas();
  if (state.estado) vistePerfiles(state.estado);
  if (ranks) ranks.refresca();
  if (logrosVista) logrosVista.refresca();
  if (paginaPerfil) paginaPerfil.refresca();
  if (monedasVista) monedasVista.refresca();
  if (prodropVista) prodropVista.refresca();
  if (mercadoVista) mercadoVista.refresca();
  if (individual && individual.refresca) individual.refresca();
  if (toca) mini.refresca();
  render();
}

/* El nombre que se ve de alguien en una fila congelada (una sala, un
   mensaje, un récord): su apodo vivo si lo puso, y si no el que trae la
   fila, que es el de su cuenta de Google al escribirla. Así el apodo sale
   en todas partes, no solo donde la pantalla ya pasaba por `mezcla`. */
const nombreVivo = (uid, n) => { const p = uid ? perfilDe(uid) : null; return (p && p.nick) || n || ""; };

/* El color del nombre (juegos/tintas.js): una hoja para toda la página
   con el color visible de cada perfil que se está escuchando. Se rehace
   cuando llega un perfil o cambian los referidos; ningún nombre se
   repinta. Sin las lecturas de las monedas completas, vale lo guardado. */
let hojaTintas = null;
function pintaTintas() {
  const d = datosP && datosP.completo ? datosP : null, de = d ? referidosDe(d).de : null;
  const porUid = {};
  for (const [uid, p] of perfiles) if (p && p.tinta) porUid[uid] = tintaVisible(p.tinta, de ? (de[uid] || []).length : null);
  const css = cssTintas(porUid);
  if (!hojaTintas) {
    if (!css) return;
    hojaTintas = document.createElement("style");
    hojaTintas.id = "jgTintas";
    document.head.appendChild(hojaTintas);
  }
  if (hojaTintas.textContent !== css) hojaTintas.textContent = css;
}

/* Se escribe **dentro** de cada ficha en vez de cambiarla por otra
   para no romper ninguna referencia que el reductor haya dejado
   apuntando a ella — `auditaCartas`, sin ir más lejos, lee el
   `hmazo` de estos mismos objetos. */
function vistePerfiles(est) {
  for (const j of (est && est.jugadores) || []) {
    const p = perfilDe(j.uid);
    if (p) Object.assign(j, mezcla(j, p));
    /* El marco va en la ficha para que entre en la firma de repintado de
       cada pantalla: si llega tarde (el perfil, o lo ganado), se repinta. */
    j.marco = marcoDeUid(j.uid);
  }
}

/* La foto de Google solo la conoce la sesión de cada uno: los demás la
   veían únicamente donde una fila la había copiado (una sala, la tabla de
   un juego de sala), así que en el top de monedas y en tantos otros
   sitios salía la inicial. Quien no eligió foto (`foto` sin poner, o una
   URL de Google vieja) publica la suya en `users/<uid>/perfil/foto`, que
   cualquiera con sesión lee. Una foto subida o «sin foto» (`""`) no se
   tocan. El editor sigue leyendo esa URL como «usa la de Google». */
function fotoGoogle(p) {
  const b = state.base, g = b && b.photo;
  if (!g || !esFotoGoogle(g)) return;
  const f = p ? p.foto : undefined;
  const sinElegir = f === undefined || f === null || (esFotoGoogle(f) && f !== g);
  if (!sinElegir) return;
  fb.ponFotoPerfil(b.uid, g).catch(e => console.warn("[juegos] no se pudo publicar la foto de Google", e));
}

/* Lo propio se aplica sobre lo de Google, que es lo único que hay
   cuando todavía no se ha tocado nada. */
function aplicaPropio() {
  const b = state.base;
  if (!b) return;
  const m = mezcla({ nombre: b.name, foto: b.photo, color: b.color },
                   perfiles.get(b.uid) || null);
  state.user = { uid: b.uid, name: m.nombre, photo: m.foto, color: m.color };
  pintaUsuario();
  /* La franja de la tienda de Halloween se escribió con el salón, a veces
     antes de que llegara el perfil (y salía la foto de Google): se rehace
     aquí con la foto y el nombre del perfil. */
  for (const [sel, hace] of [[".jg-th-tira:not(.jg-tn-tira)", tiraTiendaHtml], [".jg-tn-tira", tiraTiendaNvHtml]]) {
    const tira = document.querySelector(sel);
    if (!tira) continue;
    const h = hace(Object.assign({}, yoTienda() || {}));
    if (!h) tira.remove();
    else if (tira.getAttribute("data-yo") !== firmaYo()) tira.outerHTML = h;
  }
}

/* Las reglas limitan a 400 caracteres la `foto` de la ficha y la de
   la clasificación — caben de sobra una URL de Google, y ninguna
   foto subida por nadie. Mandar la data URL entera ahí no es que se
   vea mal: la base **rechaza la escritura entera**, así que crear
   una sala con foto propia habría fallado con PERMISSION_DENIED. Va
   vacía, y al pintar se superpone el perfil, que no tiene tope. */
const fotoBreve = f => { const s = fotoSana(f, false); return s.length <= 400 ? s : ""; };

/* ---------- el perfil público ----------
   La tarjeta y la página leen lo mismo que la pestaña de logros (ranks,
   soloRanks y logros: `fb.watchLogros`), con una sola escucha para toda
   la sesión que se abre la primera vez que alguien toca una foto. Firebase
   junta las escuchas del mismo nodo, así que la pestaña de logros no lo
   baja dos veces. */
let datosP = null, offDatosP = null;
const nadaPk = () => {};
const oyentesP = new Set();
/* En el salón, la llegada se prepara por partes. Cada escritura de cualquiera
   (una partida del club, un sobre, una ronda del casino) rehace las monedas
   de todos, los n.º 1 y los tops, y de un tirón eso congelaba la página
   cien milisegundos o más. Aquí se calcula en trozos, cada uno en su turno,
   sobre el objeto nuevo, mientras la página sigue mostrando el anterior; al
   final se cambia y cada oyente repinta en su propio turno. Lo que llegue a
   mitad de camino espera a la vuelta siguiente, y siempre gana lo último. */
const DATOS_SALON_MS = 150;
let crudosP = null, preparando = false;
const turno = () => new Promise(ok => setTimeout(ok, 0));
function ponDatosP(d) { datosP = conDerivados(Object.assign({}, d, { completo: !!d.completo })); }
function avisaDatosP() {
  if (!datosP) return;
  pintaTintas();
  for (const f of [...oyentesP]) f(datosP);
  cierraSiToca();
}
async function preparaDatosP() {
  if (preparando) return;
  preparando = true;
  try {
    while (crudosP) {
      await new Promise(ok => setTimeout(ok, DATOS_SALON_MS));
      if (!crudosP) break;   // se salió del salón y ya se avisó de un tirón
      const de = crudosP, d = conDerivados(Object.assign({}, de, { completo: !!de.completo }));
      if (d.completo) for (const paso of [economia, topMonedas, x => x.lideres, campeones, x => state.user && estadisticas(state.user.uid, x)]) { paso(d); await turno(); }
      if (!crudosP) break;
      datosP = d;
      if (crudosP === de) crudosP = null;
      pintaTintas();
      for (const f of [...oyentesP]) { await turno(); if (datosP !== d) break; if (oyentesP.has(f)) f(d); }
      if (datosP === d) cierraSiToca();
    }
  } finally { preparando = false; }
}
function datosPerfil(cb) {
  oyentesP.add(cb);
  if (!offDatosP) offDatosP = fb.watchLogros(d => {
    /* Todos los nodos que lee `watchLogros` (las monedas los necesitan
       todos: el mercado y las partidas del club también mueven el saldo),
       en un objeto nuevo por llegada, que es lo que invalida las memorias
       de juegos/monedas.js. En el salón, por partes (`preparaDatosP`); en
       las demás vistas (casino, tienda, mercado) al tiro. */
    if (state.vista === "vestibulo" && datosP) { crudosP = Object.assign({}, d); preparaDatosP(); return; }
    crudosP = null;
    ponDatosP(d);
    avisaDatosP();
  }, () => (state.user ? state.user.uid : ""));
  else if (datosP) setTimeout(() => { if (oyentesP.has(cb)) cb(datosP); }, 0);
  return () => oyentesP.delete(cb);
}
/* ---------- el cierre de la economía, solo (juegos/cierre.js) ----------
   La página de un administrador rehace el cierre cuando pasaron
   AUTO_CIERRE_DIAS desde el anterior, con la misma comprobación que el
   botón del panel: si algo no cuadra, no escribe. Una vez por sesión, a los
   20 s de tener los datos (el cálculo pesa un segundo). El primero, desde
   PRIMER_CIERRE (cierre.js), la hora que eligió el dueño: si la página ya
   está abierta antes, espera a esa hora con un temporizador. */
let cierreIntentado = false, primeroProgramado = false;
function cierraSiToca() {
  if (cierreIntentado || state.admin !== true || !datosP || !datosP.completo || !state.user || dormida) return;
  const ci = datosP.cierre, t = fb.ahora();
  if (!ci) {
    if (t < PRIMER_CIERRE) {
      if (!primeroProgramado && PRIMER_CIERRE - t < 2 * 864e5) { primeroProgramado = true; setTimeout(cierraSiToca, PRIMER_CIERRE - t + 1000); }
      return;
    }
  } else if (!Number.isFinite(ci.T) || t - ci.T < MARGEN_CIERRE + AUTO_CIERRE_DIAS * 864e5) return;
  cierreIntentado = true;
  setTimeout(async () => {
    if (!datosP || !datosP.completo || !state.user || state.admin !== true) return;
    // sin conexión (o recién vuelta) los datos pueden ser viejos: se reintenta con la próxima lectura
    if (dormida || !fb.alDia()) { cierreIntentado = false; return; }
    /* Solo cierra el código de hoy: uno viejo no conoce lo que se agregó
       después (la tienda de Navidad), lo rechaza y el cierre lo congela así. */
    if (!(await codigoAlDia())) { console.warn("[cierre] esta pestaña tiene una versión vieja de Juegos; no cierra"); return; }
    const c = hacerCierre(datosP, fb.ahora() - MARGEN_CIERRE);
    if (c.nada || !c.archivar.length) return;
    const dif = verificaCierre(datosP, c);
    if (dif.length) { console.warn("[cierre] no cuadra; no se escribe", dif.slice(0, 20)); return; }
    try { await fb.escribeCierre(c.nodo, c.archivar, state.user.uid); console.info(`[cierre] hasta ${new Date(c.T).toISOString()}, ${c.archivar.length} registros al archivo`); }
    catch (e) { console.warn("[cierre]", e); }
  }, 20000);
}
/* La Serie 01 de PRODROP cambió para alguien (prodrop-cartas.js): lo que
   se ve de las cartas sale de los mismos datos, así que se vuelven a
   mandar en un objeto nuevo (las memorias se invalidan y todo el que
   escucha repinta), y el vestíbulo rehace sus novedades. */
function alCambiarSerie1(lista, uid) {
  if (!fijaSerie1(lista, uid)) return;
  if (datosP) {
    datosP = conDerivados(Object.assign({}, datosP));
    for (const f of [...oyentesP]) f(datosP);
  }
  if (prodropVista) prodropVista.refresca();
  vesFirma = "";
  if (state.vista === "vestibulo") render();
}
/* Lo que el perfil necesita y no está en ningún nodo: el n.º 1 de monedas
   y el de la colección de PRODROP (piden la economía entera) y lo que la
   economía aceptó de la tienda. Perezosos y no enumerables: se calculan la
   primera vez que alguien pinta un marco, una vez por llegada. */
function conDerivados(d) {
  let lid = null, com = null, des = null;
  Object.defineProperty(d, "lideres", { enumerable: false, get: () => lid || (lid = lideresDe(d)) });
  Object.defineProperty(d, "compras", { enumerable: false, get: () => com || (com = comprasDe(d)) });
  Object.defineProperty(d, "desafios", { enumerable: false, get: () => des || (des = desafiosDe(d)) });
  /* Las tablas del club que existen hoy (ranks.js): el perfil no lista
     las de versiones viejas de un juego (el Snake y el buscaminas de antes). */
  Object.defineProperty(d, "vigente", { enumerable: false, value: categoriaVigente });
  return d;
}
function lideresDe(d) {
  if (!d.completo) return {};
  const m = topMonedas(d), c = rankingColeccion(d, 2) || [];
  return {
    monedas: m.length >= 2 ? m[0].uid : "",
    prodrop: c.length >= 2 && c[0].tiene > 0 ? c[0].uid : ""
  };
}
function comprasDe(d) {
  if (!d.completo) return d.tienda || {};
  const out = {};
  for (const [u, x] of Object.entries(economia(d).usuarios || {})) if (x.tienda && Object.keys(x.tienda).length) out[u] = x.tienda;
  return out;
}
/* Los clubes cuyo Desafío de plantilla cobró cada uno (los marcos de club). */
function desafiosDe(d) {
  if (!d.completo) return {};
  const out = {};
  for (const [u, x] of Object.entries(economia(d).usuarios || {})) if (x.desafios && Object.keys(x.desafios).length) out[u] = x.desafios;
  return out;
}
/* ---------- los tacos de Pool ----------
   Lo que se tiene sale de `economia()` (los cofres que aceptó); lo que se
   equipa es `users/<uid>/taco`, un id suelto que se comprueba contra lo
   que esa cuenta tiene al pintar, como los marcos: un id escrito a mano
   que no se ganó se ve como el taco de escuela. */
const tacoCache = new Map(), tacoOyendo = new Set(), tacoOyentes = new Set();
const avisaTacos = () => { for (const f of [...tacoOyentes]) f(); };
function tacoDeUid(uid) {
  if (!uid) return "escuela";
  if (!tacoOyendo.has(uid)) {
    tacoOyendo.add(uid);
    fb.watchTaco(uid, v => { tacoCache.set(uid, v); avisaTacos(); });
  }
  const id = tacoCache.get(uid);
  if (!esTaco(id)) return "escuela";
  if (TACOS[id].regalo) return id;
  if (datosP && datosP.completo) {
    const e = economia(datosP).usuarios[uid];
    if (!(e && e.tacos[id])) return "escuela";
  }
  return id;
}
const claveCofre = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join("");
const tacosPool = {
  alCambiar(fn) {
    tacoOyentes.add(fn);
    const off = datosPerfil(() => fn());
    return () => { tacoOyentes.delete(fn); off(); };
  },
  estado() {
    const u = state.user.uid, listo = !!(datosP && datosP.completo);
    const e = listo ? economia(datosP).usuarios[u] : null, m = listo ? monedasDe(u, datosP) : null;
    return { listo, saldo: m ? m.saldo : 0, parada: !!(m && m.parada), poseidos: (e && e.tacos) || {}, equipado: tacoDeUid(u) };
  },
  async comprar() {
    const u = state.user.uid, est = tacosPool.estado();
    if (!est.listo || est.parada || est.saldo < PRECIO_COFRE) throw new Error("Sin saldo para el cofre.");
    const clave = claveCofre();
    const x = await fb.comprarCofre(u, clave, PRECIO_COFRE);
    const id = abreCofre(u, clave, x.at);
    suena("gana");
    return { id, dup: !!est.poseidos[id] || !!TACOS[id].regalo };
  },
  async equipar(id) {
    const u = state.user.uid, est = tacosPool.estado();
    if (!esTaco(id) || !(TACOS[id].regalo || est.poseidos[id])) return;
    await fb.equiparTaco(u, id);
    tacoCache.set(u, id);
    avisaTacos();
    suena("clic");
  }
};

/* El marco que se ve en una foto cualquiera (tops, chips, tiras): el del
   perfil vivo, comprobado contra lo que esa persona tiene ganado. */
const marcoDeUid = uid => uid ? marcoVisible(perfilDe(uid), datosP ? estadisticas(uid, datosP) : null) : "anillo";

/* La mascota de cada perfil: su estado se lee por clave, y se relee por
   detrás si tiene más de dos minutos (perfil-mascota.js). */
const mascotasPerfil = crearMascotasPerfil((uid, k) => fb.leeEstadoMascota(uid, k, true));
/* Lo que el editor ofrece de Mascotas: mis mascotas (no a la venta) y mis
   bailes, con su vista. Sin la economía entera, nada (y se conserva la
   elegida). */
function mascotaEditor(uid, d) {
  if (!d || !d.completo) return { opciones: null, vista: () => null };
  const opciones = mascotasPerfil.opciones(uid, d);
  return {
    opciones,
    vista(c, b, cb) {
      const x = opciones.mascotas.find(y => y.c === c);
      if (!x) return null;
      const baile = b ? (opciones.bailes.find(y => y.b === b) || {}).id || null : null;
      return mascotasPerfil.vista(uid, c, x.m, baile, d, cb);
    }
  };
}

const ctxPerfil = {
  yo: () => state.user && state.user.uid,
  mascota: (uid, p, d, cb) => mascotasPerfil.deUid(uid, p, d, cb),
  perfil: uid => perfilDe(uid),
  colorDe: uid => colorForUid(uid || ""),
  datos: datosPerfil,
  ir: h => ir(h),
  editar: pestana => editaPerfil(pestana),
  propio: () => state.base ? { nombre: state.base.name, foto: state.base.photo, color: state.base.color } : null
};
/* Cualquier foto o nombre con `data-perfil` abre la tarjeta; tocar la
   misma otra vez la cierra. */
function alTocarPerfil(e) {
  const el = e.target.closest && e.target.closest("[data-perfil]");
  if (!el || !state.user || el.closest(".jg-mini, .jg-modal")) return;
  const uid = el.getAttribute("data-perfil");
  if (!uid) return;
  e.preventDefault();
  const m = miniAbierta();
  if (m && m.uid === uid) { cierraMini(); return; }
  const pista = uid === state.user.uid ? ctxPerfil.propio()
    : { nombre: el.getAttribute("data-nombre") || "", foto: el.getAttribute("data-foto") || "" };
  abreMini(uid, el, ctxPerfil, pista);
  suena("clic");
}

/* El editor necesita saber qué marcos tiene ganados: espera a los datos
   (como mucho cuatro segundos; sin ellos, los que se ganan salen cerrados). */
async function editaPerfil(pestana) {
  const b = state.base;
  if (!b) return;
  const d = datosP || await new Promise(ok => {
    let off = null;
    const t = setTimeout(() => { if (off) off(); ok(null); }, 4000);
    off = datosPerfil(x => { clearTimeout(t); setTimeout(() => off(), 0); ok(x); });
  });
  abrePerfil({
    base: { nombre: b.name, foto: b.photo, color: b.color },
    perfil: perfiles.get(b.uid) || null,
    est: d ? estadisticas(b.uid, d) : null,
    uid: b.uid, colorDe: colorForUid, pestana,
    saldo: () => datosP && datosP.completo ? monedasDe(b.uid, datosP).saldo : null,
    mascota: mascotaEditor(b.uid, d),
    referidos: d && d.completo ? (referidosDe(d).de[b.uid] || []).length : null,
    onComprar: async id => { await fb.comprarTienda(b.uid, id, precioDe(id)); },
    onTiendaHw: () => abreTienda(),
    onTiendaNv: () => abreTiendaNv(),
    onGuardar: async p => {
      /* El editor no conoce las cartas exhibidas (se eligen en PRODROP):
         sin esto, guardar el perfil las borraría. */
      const cartas = (perfiles.get(b.uid) || {}).cartas;
      if (cartas) p = Object.assign({}, p, { cartas });
      /* La mascota la elige el editor; si no pudo ofrecerla (sin datos),
         devuelve la que había. Nunca se pierde por guardar otra cosa. */
      const mascota = (perfiles.get(b.uid) || {}).mascota;
      if (mascota && !p.mascota && !(d && d.completo)) p = Object.assign({}, p, { mascota });
      await fb.guardarPerfil(b.uid, p);
      /* La escucha traerá lo mismo en un instante; adelantarlo aquí
         evita que el botón se cierre sobre el avatar de antes. */
      perfiles.set(b.uid, Object.assign({}, p));
      trasCambiarPerfil();
      suena("clic");
    }
  });
}
function trasCambiarPerfil() {
  pintaTintas();
  aplicaPropio();
  if (state.estado) vistePerfiles(state.estado);
  if (ranks) ranks.refresca();
  if (paginaPerfil) paginaPerfil.refresca();
  render();
}

/* ---------- la tienda de Halloween ----------
   La ventana (juegos/tienda-halloween.js) se abre sola al entrar al salón
   una vez al día, desde la franja del salón, desde el editor del perfil y
   con `#tienda` (el enlace de Inicio). Compra con el precio de cada
   artículo (tienda.js) y se lo pone escribiendo solo `marco` o `fondo`
   del perfil, sin tocar lo demás. */
function yoTienda() {
  const b = state.base;
  if (!b) return null;
  /* `state.user` ya es la cuenta con el perfil encima (aplicaPropio): la
     foto que la persona eligió, no la de Google. */
  const u = state.user || {};
  const q = quien(b.uid, perfiles.get(b.uid) || null, null, { nombre: u.name || b.name, foto: u.photo || b.photo, color: u.color || b.color }, colorForUid);
  return { uid: b.uid, nombre: q.nombre, foto: q.foto, color: q.color };
}
const firmaYo = () => firmaYoTienda(yoTienda());
function abreTienda(elegido) {
  abreTiendaHalloween({
    yo: yoTienda,
    datos: cb => state.user ? datosPerfil(cb) : (() => {}),
    saldo: d => d && d.completo && state.user ? monedasDe(state.user.uid, d).saldo : null,
    perfil: () => (state.user && perfiles.get(state.user.uid)) || null,
    comprar: async id => { await fb.comprarTienda(state.user.uid, id, precioDe(id)); },
    equipar: async (tipo, id) => {
      const uid = state.user.uid;
      await fb.ponEnPerfil(uid, tipo, id);
      perfiles.set(uid, Object.assign({}, perfiles.get(uid) || {}, { [tipo]: id }));
      trasCambiarPerfil();
    },
    login: () => entrarConGoogle("", "tienda-hw"),
    suena
  }, elegido);
}
/* La tienda de Navidad (juegos/tienda-navidad.js): lo mismo, más regalar
   (necesita a quién: `conocidos`) y los regalos recibidos por abrir. */
function abreTiendaNv(elegido) {
  abreTiendaNavidad({
    yo: yoTienda,
    datos: cb => state.user ? datosPerfil(cb) : (() => {}),
    saldo: d => d && d.completo && state.user ? monedasDe(state.user.uid, d).saldo : null,
    perfil: () => (state.user && perfiles.get(state.user.uid)) || null,
    cuenta: d => d && d.completo && state.user ? (m => ({ parada: m.parada, falta: m.falta }))(monedasDe(state.user.uid, d)) : null,
    conocidos: conocidosTienda,
    comprar: async (clave, p) => { await fb.comprarTienda(state.user.uid, clave, p); },
    equipar: async (tipo, id) => {
      const uid = state.user.uid;
      await fb.ponEnPerfil(uid, tipo, id);
      perfiles.set(uid, Object.assign({}, perfiles.get(uid) || {}, { [tipo]: id }));
      trasCambiarPerfil();
    },
    login: () => entrarConGoogle("", "tienda-nv"),
    suena
  }, elegido);
}
/* La gente a quien se puede regalar: todo el que sale en la economía, con
   el apodo y la foto de su perfil si ya se escuchó (no se abre una escucha
   por persona: con el nombre de las tablas basta para elegir). Memoria por
   llegada de datos: la lista se pide en cada repintado. */
let conocidosMem = null;
function conocidosTienda(d) {
  if (conocidosMem && conocidosMem.d === d) return conocidosMem.l;
  const l = cuentasEconomia(d).map(x => {
    const q = quien(x.uid, perfiles.get(x.uid) || null, null, { nombre: x.nombre, foto: x.foto, color: colorForUid(x.uid) }, colorForUid);
    return { uid: x.uid, nombre: q.nombre === "Jugador" && !x.nombre ? "" : q.nombre, foto: q.foto, color: q.color };
  });
  conocidosMem = { d, l };
  return l;
}
const tiendaDelante = () => tiendaAbierta() || tiendaNvAbierta();
/* Se abre sola: con sesión, en el salón, una vez al día por aparato, y
   solo si no hay otra ventana delante (la bienvenida, una ficha, el editor).
   La de Navidad también cuando hay un regalo sin abrir, aunque hoy ya salió. */
function quizaAbreTienda() {
  if (tiendaNavidadAbierta(Date.now())) { quizaAbreTiendaNv(); return; }
  if (!tiendaHalloweenAbierta(Date.now()) || yaVistaHoy()) return;
  setTimeout(() => {
    if (!state.user || state.vista !== "vestibulo" || tiendaDelante() || yaVistaHoy()) return;
    if (document.querySelector(".jg-modal-capa, .jg-bv") || salon.abiertaPara()) return;
    abreTienda();
  }, 1400);
}
function quizaAbreTiendaNv() {
  const puede = () => state.user && state.vista === "vestibulo" && !tiendaDelante()
    && !document.querySelector(".jg-modal-capa, .jg-bv") && !salon.abiertaPara();
  if (!yaVistaHoyNv()) { setTimeout(() => { if (puede() && !yaVistaHoyNv()) abreTiendaNv(); }, 1400); return; }
  /* Ya salió hoy: solo vuelve si llegó un regalo. Se mira una vez, con los
     datos que el salón ya escucha. */
  if (!state.user) return;
  const uid = state.user.uid;
  let off = null;
  off = datosPerfil(d => {
    if (!d || !d.completo) return;
    setTimeout(() => { if (off) off(); }, 0);
    if (regalosSinAbrir(uid, d).length) setTimeout(() => { if (puede()) abreTiendaNv("arbol"); }, 1400);
  });
  setTimeout(() => { if (off) off(); }, 20000);
}
/* Los estrenos (juegos/estrenos.js): la ventana de «mira lo nuevo», media
   para cada juego. Sale sola en el salón, con cuenta o de invitado, con las
   mismas condiciones que la tienda (nada más delante) y después de ella:
   si la tienda está en temporada y aún no salió hoy, hoy le toca a la tienda. */
function quizaAbreEstrenos() {
  if (!tocaEstrenos() || (tiendaHalloweenAbierta(Date.now()) && !yaVistaHoy()) || (tiendaNavidadAbierta(Date.now()) && !yaVistaHoyNv())) return;
  setTimeout(() => {
    if (state.vista !== "vestibulo" || estrenosAbiertos() || tiendaDelante() || !tocaEstrenos() || castigoActivo()) return;
    if (document.querySelector(".jg-modal-capa, .jg-bv, .jg-fin-capa") || $("jgBienvenida") || salon.abiertaPara()) return;
    abreEstrenos({ ir, ficha: id => salon.abre(id), suena });
  }, 1600);
}
/* `#tienda` no es una vista: abre la ventana encima de lo que hubiera y
   la dirección vuelve a la ruta de antes (`hashPrevio`), para que la barra
   y la vista no se contradigan. */
/* `#navidad` abre la de Navidad. `#tienda` (el enlace viejo de Inicio)
   abre la que esté vendiendo: la de Navidad en diciembre. */
const RUTAS_TIENDA = ["#tienda", "#navidad"];
let hashPrevio = RUTAS_TIENDA.includes(location.hash) ? "" : (location.hash || "");
function revisaRutaTienda() {
  const h = location.hash || "";
  if (!RUTAS_TIENDA.includes(h)) { hashPrevio = h; return false; }
  try { history.replaceState(null, "", location.pathname + location.search + hashPrevio); } catch (e) { location.hash = hashPrevio; }
  if (h === "#navidad" || tiendaNavidadAbierta(Date.now())) abreTiendaNv(); else abreTienda();
  return true;
}
/* «Tu año en Paginita» (juegos/tu-anio-vista.js): `#anio` abre el cuento
   sobre la vista en que se estaba, como la tienda, y la dirección vuelve a
   la ruta de antes. Espera a saber si hay sesión (`sesionResuelta`): sin
   ella, la portada pide iniciarla. */
let sesionResuelta = false, cierraAnio = null;
function revisaRutaAnio() {
  if ((location.hash || "") !== "#anio") return false;
  if (!sesionResuelta) return true;
  const previo = hashPrevio === "#anio" ? "" : hashPrevio;
  try { history.replaceState(null, "", location.pathname + location.search + previo); } catch (e) { location.hash = previo; }
  abreAnio();
  return true;
}
/* Lo que se sabe de un juego para el resumen: nombre, género, color e
   icono, sea de sala (`JUEGOS`) o del club (`SOLOS`, cuyas claves a veces
   llevan «club»: `hero` en clubJugadas es `heroclub` en el salón). */
function infoJuegoAnio(j) {
  const s = SOLOS.find(x => x.id === j) || SOLOS.find(x => x.id === j + "club");
  const r = JUEGOS[j];
  return {
    ...archivosPortada(r ? j : s ? s.id : j),
    nombre: r ? r.nombre : (s ? s.nombre : nombreJuego(j)),
    genero: GENERO[j] || (s && s.genero) || "",
    color: (r && r.color) || COLOR_SOLO[j] || (s && COLOR_SOLO[s.id]) || "#f6bc64",
    icono: ICONO_TODOS[j] || (s && s.icono) || "🎮"
  };
}
function abreAnio() {
  if (cierraAnio) return;
  const u = state.user;
  cierraAnio = abreTuAnio({
    uid: u ? u.uid : "", invitado: !u, ahora: () => fb.ahora(),
    datos: cb => u ? datosPerfil(cb) : (() => {}),
    perfil: uid => perfilDe(uid) || (u && uid === u.uid ? { nombre: u.name, foto: u.photo, color: u.color } : null),
    colorDe: colorForUid, est: d => estadisticas(u.uid, d), mon: d => monedasDe(u.uid, d),
    info: infoJuegoAnio, categoria: nombreCategoria, orden: { ranks: ordenaRanks, club: ordenMarca },
    entrar: () => entrarConGoogle("", "anio"),
    alCerrar: () => { cierraAnio = null; }
  });
  evento("jg_anio_abre", { invitado: u ? 0 : 1 });
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-tienda-hw]");
  if (b) { ev.preventDefault(); abreTienda(b.getAttribute("data-tienda-hw") || ""); return; }
  const n = ev.target.closest && ev.target.closest("[data-tienda-nv]");
  if (n) { ev.preventDefault(); abreTiendaNv(n.getAttribute("data-tienda-nv") || ""); }
});
setInterval(() => { refrescaCuentas(); refrescaCuentasNv(); }, 30000);

function pintaUsuario() {
  const u = state.user;
  $("userName").innerHTML = u ? nombreHtml(u.uid, escapeHtml(u.name)) : "";
  const av = $("userAvatar");
  if (!u) { av.textContent = ""; av.removeAttribute("data-perfil"); return; }
  av.setAttribute("data-perfil", u.uid);
  av.title = "Tu perfil";
  if (u.photo) av.innerHTML = `<img src="${escapeHtml(u.photo)}" alt="" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover">`;
  else { av.textContent = (u.name || "?").charAt(0).toUpperCase(); av.style.background = u.color; }
}

/* La cabecera según quién mira: con sesión, nombre, foto, monedas y
   salir; como invitado, un único botón de «Iniciar sesión» que está a la
   vista en cualquier pantalla (también dentro de un juego). */
function mostrar() {
  const dentro = !!state.user;
  $("viewMain").style.display = dentro || state.invitado ? "" : "none";
  for (const id of ["userName", "userAvatar", "btnPerfil", "btnLogout", "userSaldo", "userMonedas", "userReferir"]) $(id).style.display = dentro ? "" : "none";
  $("btnEntrar").style.display = state.invitado ? "" : "none";
  /* El escudo del panel solo lo ve quien está en `admins/<uid>`. */
  $("btnAdmin").style.display = dentro && state.admin ? "" : "none";
  document.documentElement.classList.toggle("jg-invitado", state.invitado);
}

/* ---------- el invitado ----------
   Sin sesión no hay muro: se entra directo al salón en modo invitado. Se
   juega a todo lo de un jugador menos PRO HERO y Tenkaichi 3
   (`CON_CUENTA_SOLO`); lo multijugador
   se ve, con su candado, porque la base solo deja escribir a quien inició
   sesión. Lo que no se puede como invitado no se esconde: se explica y se
   ofrece la cuenta (`MOTIVO_CUENTA`, la ficha bloqueada).

   «Como invitado no se guarda nada» tiene que ser verdad también en este
   navegador, así que lo que los juegos dejaron con la cuenta «invitado» se
   borra al empezar otra visita. Una visita es una sesión de la pestaña
   (`sessionStorage`): recargar a mitad de partida no la pierde. */
const INVITADO = { uid: UID_INVITADO, name: "Invitado", photo: "", color: "#8a8399", invitado: true };
/* El nombre que eligió el invitado (`pideNombreInvitado`), solo en esta
   pestaña: no se escribe en ningún otro lado. "" mientras no elige. */
const CLAVE_NOMBRE_INV = "jg.invitado.nombre";
function nombreInvitado() {
  try { return limpiaNombreInvitado(sessionStorage.getItem(CLAVE_NOMBRE_INV) || ""); } catch (e) { return nombreInvMemoria; }
}
let nombreInvMemoria = "";
function ponNombreInvitado(n) {
  nombreInvMemoria = limpiaNombreInvitado(n);
  try { sessionStorage.setItem(CLAVE_NOMBRE_INV, nombreInvMemoria); } catch (e) { /* queda en memoria */ }
}
/* El usuario de la Frontera para el invitado, con su nombre. */
const invitadoConNombre = () => Object.assign({}, INVITADO, { name: nombreInvitado() || INVITADO.name });

/* «¿Cómo te llamamos?»: al abrir su primer juego, el invitado elige un
   nombre (uno sugerido ya escrito, así que jugar sigue a un toque). Sale
   encima del juego, que ya está cargando detrás. `cambiar` es el enlace
   «Cambiar» del salón, que lo vuelve a abrir con el nombre actual. */
function quitaNombreInvitado() { const c = $("jgNomInv"); if (c) c.remove(); }
function pideNombreInvitado(cambiar) {
  if (!state.invitado || $("jgNomInv") || castigoActivo() || (!cambiar && nombreInvitado())) return;
  const c = document.createElement("div");
  c.id = "jgNomInv";
  c.className = "jg-nom";
  c.setAttribute("role", "dialog");
  c.setAttribute("aria-modal", "true");
  c.setAttribute("aria-labelledby", "jgNomInvT");
  const actual = nombreInvitado() || sugiereNombreInvitado();
  c.innerHTML = `<form class="jg-invg-caja jg-nom-caja">
    <span class="jg-invg-ico" aria-hidden="true">👋</span>
    <div class="jg-invg-txt"><small>MODO INVITADO</small>
      <b id="jgNomInvT">¿Cómo te llamamos?</b>
      <p>Es tu nombre mientras juegas en esta visita. Como invitado no se guarda nada: ni el nombre ni tus puntajes.</p></div>
    <label class="jg-nom-campo">
      <input type="text" name="nombre" aria-label="Tu nombre de invitado" maxlength="${NOMBRE_INVITADO_MAX}" autocomplete="nickname" enterkeyhint="go" spellcheck="false" translate="no" value="${escapeHtml(actual)}"></label>
    <div class="jg-invg-btns"><button class="btn" type="submit">¡A jugar!</button><button class="btn2" type="button" data-login data-origen="nombre-invitado">Mejor inicio sesión</button></div>
  </form>`;
  const campo = c.querySelector("input");
  c.querySelector("form").onsubmit = ev => {
    ev.preventDefault();
    const n = limpiaNombreInvitado(campo.value) || actual;
    evento("jg_invitado_nombre", { cambio: n === actual ? 0 : 1, desde: cambiar ? "salon" : "juego" });
    ponNombreInvitado(n);
    quitaNombreInvitado();
    pintaNombreInvitado();
  };
  c.addEventListener("keydown", ev => { if (ev.key === "Escape") c.querySelector("form").requestSubmit(); });
  document.body.appendChild(c);
  /* En el celular el teclado taparía medio juego: el nombre sugerido ya
     sirve, así que no se enfoca solo; en el PC sí, seleccionado. */
  if (!enCelular()) { campo.focus({ preventScroll: true }); campo.select(); }
}
/* Donde ya se ve el nombre (el saludo, la barra del juego, el aviso del
   salón), se cambia sin repintar la pantalla entera. */
function pintaNombreInvitado() {
  const n = nombreInvitado();
  for (const el of document.querySelectorAll("[data-nombre-inv]")) el.textContent = n || INVITADO.name;
  for (const el of document.querySelectorAll("[data-con-nombre-inv]")) el.hidden = !n;
}
function limpiaInvitado() {
  try {
    if (sessionStorage.getItem("jg.visitaInvitado")) return;
    sessionStorage.setItem("jg.visitaInvitado", "1");
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (esClaveInvitado(k)) localStorage.removeItem(k);
    }
  } catch (e) { /* sin almacenamiento: tampoco hay nada que borrar */ }
}
/* ¿Esta pestaña fue invitado en esta visita? Es la marca de `limpiaInvitado`,
   así que sobrevive a recargar. Lo que un invitado dejó en este navegador
   solo pasa a una cuenta si la persona entró desde aquí; lo que quedó de
   otra visita (otra persona, quizá) no. */
function vinoDeInvitado() {
  try { return sessionStorage.getItem("jg.visitaInvitado") === "1"; } catch (e) { return false; }
}
const nombreSolo = id => (SOLOS.find(x => x.id === id) || {}).nombre || id;
const marcaInvitado = d => valorMarca(d.categoria, d);
/* La ruta del club (`tetris`) y la clave de sus logros, monedas y nombre
   (`tetrisclub`) son lo mismo salvo en el Tetris. */
// (Type Race igual: la sala se llama `typerace`, el club `typeraceclub`; y el ajedrez, `ajedrez` y `ajedrezclub`.)
const CLAVE_CLUB = { tenis: "tenisclub", tetris: "tetrisclub", typerace: "typeraceclub", boxhead: "boxheadclub", ajedrez: "ajedrezclub" };
const claveClub = juego => CLAVE_CLUB[juego] || juego;
/* Los destacados que además se llevan la partida a medias o el avance. */
const AVANCE_INVITADO = new Set(["bbtan", "fanal", "trigon", "dosmil"]);

/* El aviso al invitado que acaba de terminar una partida de un destacado
   (solo/club.js lo llama solo con una marca nueva suya): todavía no se
   guardó, y con iniciar sesión pasa a la cuenta (`subeDeInvitado`). Cuelga
   de <body>, encima del juego también en el modo celular. FANAL manda dos
   resultados a la vez (travesía y jornadas): el segundo no tapa al primero. */
function ofreceGuardar(juego, dato) {
  if (!state.invitado) return;
  if ($("jgInvGuarda") && $("jgInvGuarda").dataset.reto) return;   // «¡Le ganaste!» se queda: la franja de invitado sigue ofreciendo guardar
  if (dato.categoria === "club-fanal-jornadas" && $("jgInvGuarda")) return;
  quitaOfreceGuardar();
  const c = document.createElement("div");
  c.id = "jgInvGuarda";
  c.className = "jg-invg";
  c.setAttribute("role", "dialog");
  c.setAttribute("aria-labelledby", "jgInvGuardaT");
  c.innerHTML = `<div class="jg-invg-caja">
    <button class="jg-invg-x" type="button" data-cierra aria-label="Cerrar">✕</button>
    <span class="jg-invg-ico" aria-hidden="true">🏆</span>
    <div class="jg-invg-txt"><small>${escapeHtml(nombreSolo(claveClub(juego)))} · ${escapeHtml(marcaInvitado(dato))}</small>
      <b id="jgInvGuardaT">¿Guardamos esta partida?</b>
      <p>Juegas como invitado, así que tu puntaje todavía no se guardó. Inicia sesión y pasa a tu cuenta y a la clasificación${AVANCE_INVITADO.has(juego) ? ", junto con tu avance para seguir después" : ""}.${lineaGanaria(claveClub(juego))}</p></div>
    <div class="jg-invg-btns"><button class="btn" type="button" data-login data-origen="aviso-guardar">Iniciar sesión y guardar</button><button class="btn2" type="button" data-cierra>Ahora no</button></div>
  </div>`;
  for (const b of c.querySelectorAll("[data-cierra]")) b.onclick = () => { evento("jg_invitado_aviso_cierra", { juego }); quitaOfreceGuardar(); };
  document.body.appendChild(c);
  evento("jg_invitado_aviso", { juego, categoria: dato.categoria });
  suena("entra");
}
function quitaOfreceGuardar() { const c = $("jgInvGuarda"); if (c) c.remove(); }

/* ---------- lo que lleva la visita ----------
   Cada partida del club que termina en esta pestaña (`alTerminar` de
   crearSolo, con o sin cuenta): cuántas, la mejor de cada modalidad y la
   última. Solo en memoria: alimenta el aviso al invitado («con cuenta ya
   llevarías…»), el botón de retar a un amigo y el reto que llegó por enlace. */
const visita = {};
function anotaVisita(clave, d) {
  const v = visita[clave] || (visita[clave] = { jugadas: 0, mejores: {}, ultimo: null });
  v.jugadas++;
  v.ultimo = d;
  const antes = v.mejores[d.categoria];
  const mejoro = mejorClub(d, antes);
  if (mejoro) v.mejores[d.categoria] = d;
  return mejoro;
}
const ganariaDe = clave => { const v = visita[clave]; return v ? ganariaInvitado(clave, v.jugadas, v.mejores) : { monedas: 0, logros: [] }; };
const nombresLogros = (clave, ids) => ids.map(id => ((LOGROS[clave] || []).find(l => l.id === id) || {}).n).filter(Boolean);
function lineaGanaria(clave) {
  const g = ganariaDe(clave);
  if (!g.monedas) return "";
  return ` Con esa cuenta te llevarías ${MONEDA} <strong>${g.monedas.toLocaleString("es-CL")}</strong>${g.logros.length ? ` y ${g.logros.length === 1 ? "un logro" : g.logros.length + " logros"}` : ""}.`;
}

/* El invitado que termina una partida de un juego que no guarda nada (los
   que no son destacados): lo que una cuenta le habría pagado en esta
   visita, con las reglas de la economía (`ganariaInvitado`), y las dos
   salidas que lo hacen volver: crearse la cuenta o retar a alguien. Sale
   con la primera partida de cada juego y después solo cuando la cuenta
   sumaría un logro nuevo o mejora su marca, para no tapar el juego en cada
   intento. Las partidas de los destacados ya tienen su aviso
   (`ofreceGuardar`), que lleva la misma línea. */
const perdidoVisto = {};
function avisaPerdido(clave, d, mejoro) {
  if (!state.invitado) return;
  const g = ganariaDe(clave);
  const visto = perdidoVisto[clave];
  if (visto && !mejoro && g.logros.length <= visto.logros) return;
  perdidoVisto[clave] = { logros: g.logros.length };
  quitaOfreceGuardar();
  const nombre = nombreInvitado() || INVITADO.name;
  const logros = nombresLogros(clave, g.logros);
  const c = document.createElement("div");
  c.id = "jgInvGuarda";
  c.className = "jg-invg";
  c.setAttribute("role", "dialog");
  c.setAttribute("aria-labelledby", "jgInvGuardaT");
  c.innerHTML = `<div class="jg-invg-caja">
    <button class="jg-invg-x" type="button" data-cierra aria-label="Cerrar">✕</button>
    <span class="jg-invg-ico" aria-hidden="true">${g.monedas ? MONEDA : "🎮"}</span>
    <div class="jg-invg-txt"><small>${escapeHtml(nombreSolo(clave))} · ${escapeHtml(valorMarca(d.categoria, d))}</small>
      <b id="jgInvGuardaT">¡Buena partida, <span translate="no">${escapeHtml(nombre)}</span>!</b>
      <p>${g.monedas ? `Con una cuenta, en esta visita ya llevarías ${MONEDA} <strong>${g.monedas.toLocaleString("es-CL")}</strong>${logros.length ? ` y ${logros.length === 1 ? "el logro" : "los logros"} <strong>${logros.slice(0, 3).map(escapeHtml).join("</strong>, <strong>")}</strong>${logros.length > 3 ? ` y ${logros.length - 3} más` : ""}` : ""}. ` : ""}Como invitado no se guarda: crea tu cuenta (gratis, con Google, GitHub o tu correo) y empiezas a sumar desde la próxima partida.</p></div>
    <div class="jg-invg-btns"><button class="btn" type="button" data-login data-origen="perdiste">Crear cuenta gratis</button><button class="btn2" type="button" data-reto-de="${escapeHtml(clave)}">📣 Retar</button></div>
  </div>`;
  for (const b of c.querySelectorAll("[data-cierra]")) b.onclick = () => { evento("jg_perdiste_cierra", { juego: clave }); quitaOfreceGuardar(); };
  document.body.appendChild(c);
  evento("jg_perdiste_ver", { juego: clave, monedas: g.monedas, logros: g.logros.length });
}

/* ---------- instalar como app (manifest.webmanifest) ----------
   Quien ya jugó en esta visita y vuelve al salón recibe, una vez, la
   invitación a instalar Paginita Pro en su inicio: tener el ícono es lo
   que más hace volver en el celular. En Android y el PC Chrome ofrece su
   propio botón (`beforeinstallprompt`, que se guarda para usarlo aquí); en
   el iPhone no hay botón posible y se explica el gesto (Compartir →
   Agregar a inicio). Nunca en la app ya instalada, y «Ahora no» la calla
   14 días en este aparato (`jg.instalar.no`, solo esa fecha). */
const enApp = () => { try { return navigator.standalone === true || matchMedia("(display-mode: standalone)").matches; } catch (e) { return false; } };
const esIos = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let avisoInstalar = null, instalarVisto = false;
addEventListener("beforeinstallprompt", ev => { ev.preventDefault(); avisoInstalar = ev; });
addEventListener("appinstalled", () => { evento("jg_instalar_hecho"); quitaInstalar(); });
function quitaInstalar() { const c = $("jgInstalar"); if (c) c.remove(); }
function ofreceInstalar() {
  if (instalarVisto || enApp() || $("jgInstalar") || $("jgInvGuarda") || $("jgNomInv") || $("jgBienvenida")) return;
  if (!Object.values(visita).some(v => v.jugadas > 0)) return;
  const ios = esIos() && !avisoInstalar;
  if (!avisoInstalar && !ios) return;   // ni botón del navegador ni iPhone: no hay cómo
  try { if (Date.now() - Number(localStorage.getItem("jg.instalar.no") || 0) < 14 * 864e5) return; } catch (e) { /* sin almacenamiento: se ofrece */ }
  instalarVisto = true;
  const c = document.createElement("div");
  c.id = "jgInstalar";
  c.className = "jg-invg";
  c.setAttribute("role", "dialog");
  c.setAttribute("aria-labelledby", "jgInstalarT");
  c.innerHTML = `<div class="jg-invg-caja">
    <button class="jg-invg-x" type="button" data-no aria-label="Cerrar">✕</button>
    <img class="jg-instalar-ico" src="marca/icono-192.png" alt="" width="44" height="44">
    <div class="jg-invg-txt"><small>GRATIS · SIN TIENDA DE APPS</small>
      <b id="jgInstalarT">Ten Paginita Pro en tu inicio</b>
      <p>${ios ? "Toca <strong>Compartir</strong> <span aria-hidden=\"true\">(el cuadrado con la flecha ⬆)</span> y luego <strong>«Agregar a inicio»</strong>. Se abre a pantalla completa, como una app." : "Se abre a pantalla completa, como una app, y vuelves a tus juegos con un toque."}</p></div>
    <div class="jg-invg-btns">${ios ? "" : '<button class="btn" type="button" data-si>Instalar</button>'}<button class="btn2" type="button" data-no>${ios ? "Entendido" : "Ahora no"}</button></div>
  </div>`;
  c.querySelector("[data-si]")?.addEventListener("click", async () => {
    const e = avisoInstalar; avisoInstalar = null; quitaInstalar();
    if (!e) return;
    try { e.prompt(); const r = await e.userChoice; evento(r && r.outcome === "accepted" ? "jg_instalar_acepta" : "jg_instalar_rechaza"); } catch (err) { /* el navegador lo negó */ }
  });
  for (const b of c.querySelectorAll("[data-no]")) b.addEventListener("click", () => {
    evento("jg_instalar_cierra", { tipo: ios ? "ios" : "boton" });
    try { localStorage.setItem("jg.instalar.no", String(Date.now())); } catch (e) { /* nada */ }
    quitaInstalar();
  });
  document.body.appendChild(c);
  evento("jg_instalar_ver", { tipo: ios ? "ios" : "boton" });
}

/* ---------- reta a un amigo (reto.js) ----------
   El reto que llegó por enlace se guarda en la pestaña (sobrevive a
   recargar) y se quita de la barra de direcciones, para que el enlace que
   esta persona comparta después no arrastre el reto de otro. */
let retoActivo = null;
function recogeReto() {
  const r = leeReto(location.search);
  try {
    if (r) sessionStorage.setItem("jg.reto", JSON.stringify(r));
    else retoActivo = leeReto(enlaceReto(JSON.parse(sessionStorage.getItem("jg.reto") || "null") || {}));
  } catch (e) { /* sin almacenamiento: dura lo que dura la página */ }
  if (r) {
    retoActivo = r;
    evento("jg_reto_llega", { categoria: r.categoria });
    try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (e) { /* queda en la URL */ }
  }
}
const juegoDeReto = r => { const j = r ? juegoDeCategoria(r.categoria) : ""; return claveClub(j) || ""; };
/* La franja del reto, encima del juego que corresponde. */
function franjaReto(clave) {
  const r = retoActivo;
  if (!r || juegoDeReto(r) !== clave) return null;
  const p = document.createElement("p");
  p.className = "jg-reto-tira";
  p.setAttribute("role", "note");
  p.innerHTML = `<span aria-hidden="true">🥊</span><span><b translate="no">${escapeHtml(r.nombre)}</b> te reta: supera <b>${escapeHtml(valorMarca(r.categoria, r))}</b> en ${escapeHtml(nombreCategoria(r.categoria))}.</span>`;
  return p;
}
function avisaRetoGanado(clave, d) {
  const r = retoActivo;
  if (!r || !superaReto(d, r)) return;
  retoActivo = null;
  try { sessionStorage.removeItem("jg.reto"); } catch (e) { /* nada */ }
  for (const t of document.querySelectorAll(".jg-reto-tira")) t.remove();
  evento("jg_reto_gana", { categoria: r.categoria });
  quitaOfreceGuardar();
  const c = document.createElement("div");
  c.id = "jgInvGuarda";
  c.className = "jg-invg";
  c.setAttribute("role", "dialog");
  c.setAttribute("aria-labelledby", "jgInvGuardaT");
  c.dataset.reto = "1";
  c.innerHTML = `<div class="jg-invg-caja">
    <button class="jg-invg-x" type="button" data-cierra aria-label="Cerrar">✕</button>
    <span class="jg-invg-ico" aria-hidden="true">🏆</span>
    <div class="jg-invg-txt"><small>${escapeHtml(nombreCategoria(d.categoria))} · ${escapeHtml(valorMarca(d.categoria, d))}</small>
      <b id="jgInvGuardaT">¡Le ganaste a <span translate="no">${escapeHtml(r.nombre)}</span>!</b>
      <p>Superaste su ${escapeHtml(valorMarca(r.categoria, r))}. Ahora te toca a ti: mándale tu marca, o rétale a otra persona.</p></div>
    <div class="jg-invg-btns"><button class="btn" type="button" data-reto-de="${escapeHtml(clave)}">📣 Devolver el reto</button><button class="btn2" type="button" data-cierra>Seguir</button></div>
  </div>`;
  for (const b of c.querySelectorAll("[data-cierra]")) b.onclick = quitaOfreceGuardar;
  document.body.appendChild(c);
  suena("entra");
}
/* Compartir: la mejor marca de la visita en la última modalidad jugada (o,
   sin partidas, una invitación a ese juego). La hoja de compartir del
   teléfono; en el PC, WhatsApp Web y el enlace copiado. */
async function retar(clave) {
  const v = visita[clave], d = v && v.ultimo ? (v.mejores[v.ultimo.categoria] || v.ultimo) : null;
  const e = SOLOS.find(x => x.id === clave) || SOLOS.find(x => x.ruta === "#solo/" + clave) || {};
  const nombre = state.user ? String(state.user.name || "").split(" ")[0] : nombreInvitado();
  const url = location.origin + location.pathname + (d ? enlaceReto({ categoria: d.categoria, puntos: d.puntos, tiempo: d.tiempo, nombre }) : "") + (e.ruta || "");
  const texto = textoReto(e.nombre || nombreSolo(clave), d ? valorMarca(d.categoria, d) : "");
  evento("jg_reto_comparte", { juego: clave, marca: d ? 1 : 0 });
  try {
    if (navigator.share) { await navigator.share({ title: "Paginita Pro", text: texto, url }); return; }
  } catch (err) { if (err && err.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(texto + " " + url); avisaGuardado("Enlace copiado", "Pégalo donde quieras, o mándalo por WhatsApp"); } catch (err) { /* sin portapapeles */ }
  window.open("https://wa.me/?text=" + encodeURIComponent(texto + " " + url), "_blank", "noopener");
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-reto-de]");
  if (b) retar(b.getAttribute("data-reto-de"));
});

/* Lo que el invitado jugó en esta pestaña y quedó pendiente (solo/club.js,
   `DE_INVITADO`) pasa a la cuenta con la que acaba de entrar: se verifica
   otra vez (la prueba sigue siendo de la cuenta «invitado», y verifica.js
   la acepta así), se guarda como cualquier récord y cuenta como partida
   del club, con sus logros y monedas. Si no se puede escribir, queda
   pendiente en la cuenta y `crearSolo` la reintenta al abrir el juego. */
let subiendoInvitado = false;
async function subeDeInvitado(u) {
  if (subiendoInvitado || !vinoDeInvitado()) return;
  subiendoInvitado = true;
  try {
    for (const juego of DE_INVITADO) {
      const k = "jg.club.pendientes." + UID_INVITADO + "." + juego;
      let lista = {};
      try { lista = JSON.parse(localStorage.getItem(k) || "{}") || {}; localStorage.removeItem(k); } catch (e) { lista = {}; }
      for (const v of Object.values(lista)) {
        const dato = resultadoClub(juego, v);
        if (!dato || v.prueba === undefined || v.prueba === null) continue;
        const motivo = await verificaClub(juego, dato, v.prueba, { uid: u.uid });
        if (motivo) { console.warn("[juegos] la partida de invitado no se pudo comprobar", juego, motivo); continue; }
        if (!state.user || state.user.uid !== u.uid) return;
        const fila = Object.assign({}, dato, { nombre: String(u.name || "").slice(0, 80) });
        try {
          const previa = await fb.leerSolo(dato.categoria).then(f => f.find(x => x.uid === u.uid) || null, () => null);
          const res = await guardaClub(dato.categoria, u.uid, fila, v.prueba);
          alResultadoClub(claveClub(juego))(dato, previa, v.prueba);
          evento("jg_invitado_guardado", { juego, categoria: dato.categoria, record: res && res.committed ? 1 : 0 });
          avisaGuardado(res && res.committed ? `Guardamos tu partida de ${nombreSolo(claveClub(juego))}` : `Tu partida de ${nombreSolo(claveClub(juego))} quedó en tu cuenta`,
            res && res.committed ? marcaInvitado(dato) + " · ya está en la clasificación" : marcaInvitado(dato) + " · tu récord guardado era mejor");
        } catch (e) {
          console.warn("[juegos] no se pudo subir la partida de invitado", e);
          const kc = "jg.club.pendientes." + u.uid + "." + juego;
          try {
            const suyos = JSON.parse(localStorage.getItem(kc) || "{}") || {};
            const ya = suyos[dato.categoria];
            if (!ya || dato.puntos > ya.puntos || dato.puntos === ya.puntos && dato.tiempo < ya.tiempo) suyos[dato.categoria] = Object.assign({}, dato, { prueba: v.prueba, h: v.h });
            localStorage.setItem(kc, JSON.stringify(suyos));
          } catch (e2) { /* sin almacenamiento */ }
        }
      }
    }
  } finally { subiendoInvitado = false; }
}
function avisaGuardado(titulo, detalle) {
  toastCola = toastCola.then(() => new Promise(fin => {
    const t = document.createElement("div");
    t.className = "jg-logro-toast";
    t.setAttribute("role", "status");
    t.innerHTML = `<span class="i">✅</span><span><small>Partida de invitado</small><b>${escapeHtml(titulo)}</b><em>${escapeHtml(detalle)}</em></span>`;
    document.body.appendChild(t);
    suena("entra");
    setTimeout(() => { t.classList.add("sale"); setTimeout(() => { t.remove(); fin(); }, 400); }, 4200);
  }));
}

/* ---------- la bienvenida (solo en el celular) ----------
   Quien llega por primera vez desde un teléfono y sin sesión ve, antes del
   salón, una sola pantalla para jugar ya: su nombre de invitado (uno
   sugerido) y los cuatro destacados en grande; ver todo el salón e iniciar
   sesión quedan debajo, como salidas secundarias. Antes la primera
   pantalla era iniciar sesión / crear cuenta / «continuar como
   invitado», y pedir cuenta antes de jugar hacía que los nuevos se fueran
   sin jugar a nada. Una sola vez por aparato (`jg.bienvenida`, que
   también se marca al iniciar sesión), solo en la portada (un enlace a un
   juego o a una sala va directo a lo suyo) y nunca a quien tiene cuenta. */
const enCelular = () => {
  try { return matchMedia("(pointer:coarse)").matches && Math.min(innerWidth, innerHeight) <= 600; } catch (e) { return false; }
};
function vioBienvenida() { try { return !!localStorage.getItem("jg.bienvenida"); } catch (e) { return true; } }
function marcaBienvenida() { try { localStorage.setItem("jg.bienvenida", "1"); } catch (e) { /* sin almacenamiento: se verá otra vez */ } }
function cierraBienvenida() {
  const c = $("jgBienvenida");
  if (!c) return;
  c.remove();
  document.documentElement.classList.remove("jg-bv-abierta");
}
function abreBienvenida() {
  if ($("jgBienvenida") || !state.invitado || state.vista !== "vestibulo" || castigoActivo() || vioBienvenida() || !enCelular()) return;
  const c = document.createElement("div");
  c.id = "jgBienvenida";
  c.className = "jg-bv";
  c.setAttribute("role", "dialog");
  c.setAttribute("aria-modal", "true");
  c.setAttribute("aria-labelledby", "jgBvT");
  const tarjetas = DESTACADOS_INVITADO.map(id => {
    const e = SOLOS.find(x => x.id === id);
    return e ? `<a class="jg-bv-juego" href="${e.ruta}" data-bv-juego style="--c:${COLOR_SOLO[id] || "#f6bc64"}">
      <span class="jg-bv-portada" aria-hidden="true">${fotoPortada(id, { ya: true })}<i class="jg-bv-play">${PLAY}</i></span>
      <b>${escapeHtml(e.nombre)}</b><small>${escapeHtml(e.genero)}</small></a>` : "";
  }).join("");
  const libres = SOLOS.filter(x => !x.beta && !bloqueado(Object.assign({ modo: x.tipo === "bots" ? "bots" : "solo" }, x), true)).length;
  c.innerHTML = `<div class="jg-bv-caja" tabindex="-1">
    <section class="jg-bv-paso" data-paso="1">
      <span class="jg-eyebrow">PAGINITA PRO · SALÓN DE JUEGOS</span>
      <h1 id="jgBvT">Juega ya, sin cuenta</h1>
      <p>${libres} juegos para jugar solo, gratis y sin registrarte. Toca uno y empiezas.</p>
      <label class="jg-bv-nombre"><span>¿Cómo te llamamos?</span>
        <input type="text" maxlength="${NOMBRE_INVITADO_MAX}" autocomplete="nickname" enterkeyhint="done" spellcheck="false" translate="no" value="${escapeHtml(nombreInvitado() || sugiereNombreInvitado())}" data-bv-nombre></label>
      <div class="jg-bv-juegos">${tarjetas}</div>
      <div class="jg-bv-btns">
        <button class="btn2" type="button" data-bv="salon">Ver todos los juegos</button>
        <button class="jg-bv-inv" type="button" data-bv="entrar">Ya tengo cuenta · Iniciar sesión</button>
      </div>
      <p class="jg-bv-nota">Como invitado no se guarda nada. Con una cuenta (de Google, GitHub o con tu correo; se crea en el mismo paso) guardas récords, logros y monedas, y juegas en línea con tus amigos.</p>
      <p class="jg-bv-nota jg-recaptcha">${AVISO_RECAPTCHA}</p>
    </section>
  </div>`;
  /* El nombre vale en cuanto se elige un juego o el salón: así el juego no
     lo vuelve a preguntar. */
  const guardaNombreBv = () => {
    const campo = c.querySelector("[data-bv-nombre]");
    if (campo) ponNombreInvitado(limpiaNombreInvitado(campo.value) || campo.defaultValue);
  };
  c.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.matches("[data-bv-nombre]")) { ev.preventDefault(); ev.target.blur(); } });
  c.addEventListener("click", ev => {
    const b = ev.target.closest("[data-bv]"), j = ev.target.closest("[data-bv-juego]");
    if (j) { guardaNombreBv(); evento("jg_bienvenida_juego", { juego: j.getAttribute("href").slice(6) }); marcaBienvenida(); cierraBienvenida(); return; }   // el enlace lleva al juego
    if (!b) return;
    const que = b.getAttribute("data-bv");
    evento("jg_bienvenida_elige", { opcion: que, paso: "1" });
    /* Iniciar sesión: la ventana de Google. La bienvenida se queda hasta
       que llega la cuenta (watchAuth la cierra); si se cancela, sigue aquí
       para elegir otra cosa. */
    if (que === "entrar") { entrarConGoogle("", "bienvenida-entrar"); return; }
    if (que === "salon") { guardaNombreBv(); marcaBienvenida(); cierraBienvenida(); pintaNombreInvitado(); }
  });
  document.body.appendChild(c);
  document.documentElement.classList.add("jg-bv-abierta");
  evento("jg_bienvenida_ver");
  c.querySelector(".jg-bv-caja").focus({ preventScroll: true });
}

/* Iniciar sesión sin perder el hilo. `juego` es la ficha desde la que se
   pidió: al volver con la cuenta se reabre, ya desbloqueada, y el botón
   principal queda a un toque. Desde una partida compartida (#p/…) la ruta
   no cambia, así que al entrar se cae directo en la sala. */
let trasLogin = "";
/* `origen` dice qué botón lo pidió (la bienvenida, el aviso tras una
   partida de invitado, la franja de un destacado…), para Analytics:
   `jg_login_pide` al tocarlo y `login`/`sign_up` (los nombres estándar de
   GA4) si termina en una cuenta, con el mismo origen. */
/* En la app del iPhone el inicio de sesión es una redirección
   (firebase.js, `conRedireccion`): la página se va y vuelve, así que el
   juego a reabrir y el origen viajan en `sessionStorage` y se recogen al
   cargar (`recogeLoginRedirigido`). */
const CLAVE_LOGIN_VUELTA = "jg.login.vuelta";
function recogeLoginRedirigido() {
  if (!conRedireccion) return;
  let v = null;
  try { v = JSON.parse(sessionStorage.getItem(CLAVE_LOGIN_VUELTA) || "null"); sessionStorage.removeItem(CLAVE_LOGIN_VUELTA); } catch (e) { v = null; }
  if (v && typeof v.juego === "string") trasLogin = v.juego;
  resultadoLogin().then(r => {
    if (r) evento(esCuentaNueva(r) ? "sign_up" : "login", { method: r.metodo || "google", origen: v && typeof v.origen === "string" ? v.origen : "otro", app: 1 });
    if (r && esCuentaNueva(r)) ofreceApodo(r.user);
  }, e => {
    trasLogin = "";
    console.warn("[juegos] el inicio de sesión no volvió bien", e);
    alert((e && e.message) || ("No se pudo iniciar sesión: " + ((e && e.code) || e)));
  });
}
/* Una cuenta recién creada en una pestaña que jugó como invitado con un
   nombre: se le ofrece seguir llamándose así (el apodo del perfil, que se
   ve en salas, rankings y el chat) en vez del nombre de Google. Nunca se
   escribe sin el «sí». Después, el nombre de invitado se borra. */
function ofreceApodo(u) {
  const nombre = nombreInvitado();
  if (!u || !u.uid || !nombre || !vinoDeInvitado() || $("jgApodo")) return;
  const google = String(u.displayName || "").trim();
  if (google && google.split(" ")[0] === nombre) return;
  const c = document.createElement("div");
  c.id = "jgApodo";
  c.className = "jg-invg";
  c.setAttribute("role", "dialog");
  c.setAttribute("aria-labelledby", "jgApodoT");
  c.innerHTML = `<div class="jg-invg-caja">
    <span class="jg-invg-ico" aria-hidden="true">🏷️</span>
    <div class="jg-invg-txt"><small>CUENTA CREADA</small>
      <b id="jgApodoT">¿Te seguimos llamando <span translate="no">${escapeHtml(nombre)}</span>?</b>
      <p>Es el nombre que usaste como invitado. Se verá en las salas, los rankings y el chat; lo puedes cambiar cuando quieras en tu perfil.</p></div>
    <div class="jg-invg-btns"><button class="btn" type="button" data-si>Sí, usar <span translate="no">${escapeHtml(nombre)}</span></button><button class="btn2" type="button" data-no>${google ? `Usar <span translate="no">${escapeHtml(google.split(" ")[0])}</span>` : "No"}</button></div>
  </div>`;
  const listo = si => {
    evento("jg_apodo_invitado", { usa: si ? 1 : 0 });
    c.remove();
    try { sessionStorage.removeItem(CLAVE_NOMBRE_INV); } catch (e) { /* nada */ }
  };
  c.querySelector("[data-si]").onclick = () => {
    listo(true);
    fb.ponNickPerfil(u.uid, nombre).then(() => {
      perfiles.set(u.uid, Object.assign({}, perfiles.get(u.uid) || {}, { nick: nombre }));
      avisaGuardado("Apodo listo", `Ahora eres ${nombre} en Juegos`);
    }, e => console.warn("[juegos] no se pudo guardar el apodo", e));
  };
  c.querySelector("[data-no]").onclick = () => listo(false);
  document.body.appendChild(c);
}
async function entrarConGoogle(juego, origen) {
  trasLogin = juego || "";
  const desde = String(origen || (juego ? "ficha" : "otro")).slice(0, 40);
  evento("jg_login_pide", { origen: desde });
  if (conRedireccion) { try { sessionStorage.setItem(CLAVE_LOGIN_VUELTA, JSON.stringify({ juego: trasLogin, origen: desde })); } catch (e) { /* sin almacenamiento: vuelve al salón */ } }
  try {
    const r = await iniciarSesion();
    evento(esCuentaNueva(r) ? "sign_up" : "login", { method: r.metodo || "google", origen: desde });
    if (esCuentaNueva(r)) ofreceApodo(r.user);
  }
  catch (e) {
    trasLogin = "";
    const cod = (e && e.code) || "";
    /* Cerrar el cuadro o la ventana del proveedor es cambiar de idea, no un error
       (los demás errores los explica el propio cuadro). */
    if (esCancelado(e)) { evento("jg_login_cancela", { origen: desde }); return; }
    alert("No se pudo iniciar sesión: " + (cod || (e && e.message) || e));
  }
}

/* Lo que sustituye a una pantalla que necesita cuenta (la clasificación,
   una partida compartida…): qué es, por qué pide cuenta y la salida. */
/* Un juego a prueba (en-prueba.js) solo se abre con cuenta de beta tester o
   de administrador; en el servidor local, siempre. Devuelve la tarjeta que se
   muestra en su lugar, o "" si se puede jugar. */
function pruebaCerrada() {
  if (state.beta === true || state.admin || location.hostname === "localhost") return "";
  const espera = state.user && (state.beta === null || state.admin === null);
  return `<section class="jg-puerta" aria-labelledby="jgPuertaT"><h2 id="jgPuertaT">${espera ? "Comprobando…" : "Todavía no está abierto"}</h2>
    <p>${espera ? "Un momento." : "Este juego se está probando y se abrirá pronto para todos."}</p>
    <div class="jg-puerta-btns"><a class="btn2" href="#">Volver al salón</a></div></section>`;
}
/* Llegó si la cuenta puede verlo: se vuelve a armar la vista del juego. */
function revisaPrueba() {
  if (state.vista.startsWith("solo-") && enPrueba(state.vista.slice(5)) && !individual) { vistaPintada = ""; render(); }
}
function puertaHtml(m) {
  return `<section class="jg-puerta" aria-labelledby="jgPuertaT">
    <span class="jg-puerta-ico" aria-hidden="true">${CANDADO}</span>
    <h2 id="jgPuertaT">${escapeHtml(m.t)}</h2>
    <p>${escapeHtml(m.d)}</p>
    <div class="jg-puerta-btns">
      <button class="btn" type="button" data-login>Iniciar sesión</button>
      <a class="btn2" href="#">Volver al salón</a>
    </div>
    <p class="jg-puerta-nota">Sin cuenta puedes jugar, como invitado, a todos los juegos de un jugador menos PRO HERO.</p>
    <p class="jg-puerta-nota jg-recaptcha">${AVISO_RECAPTCHA}</p>
  </section>`;
}

/* ---------- escribir en la partida ----------
   El bucle del punto 1 de la cabecera. `proximo` es lo que esta
   pestaña cree que toca; el registro que ha llegado por la escucha es
   la otra fuente, y se toma la mayor de las dos, porque la escucha
   puede ir un instante por detrás de lo que uno mismo acaba de
   escribir. */
const soyJugador = () => !!(state.partida && state.partida.jugadores && state.user &&
  state.partida.jugadores[state.user.uid]);

async function jugar(jugada) {
  if (!state.pid) return false;
  /* Quien mira no juega. Las reglas ya lo impiden (una jugada la firma
     un jugador de la sala), pero los módulos tienen temporizadores que
     escriben solos — Flip 7 manda aportes — y un espectador no debe
     ni intentarlo. */
  if (!soyJugador()) return false;
  /* Una partida terminada no acepta más jugadas, y el sitio de decirlo
     es este y no cada juego. La regla de la base ya lo exige
     (`jugadas/$n` pide que `fin` no exista) y el reductor ignora todo lo
     que llegue detrás de un ganador — pero sin este portón la escritura
     fallaba en silencio, el módulo no se enteraba, y la última jugada se
     podía repetir con su animación infinitas veces. Se mira `est.fase`
     además de `fin` porque el reductor sabe que la partida acabó antes
     de que `fb.terminar` llegue a escribirlo.

     La única excepción es `t: "s"`, la revelación de la semilla del
     mazo en cartas: llega justo cuando la partida acaba de acabar, y
     es lo que deja auditarla. La regla de la base también la deja
     pasar mientras `fin` no esté escrito, que es por lo que se manda
     antes de `terminar`. En el Presidente pasa lo mismo con `llave`: la
     de la ronda que se cortó al votar acabar se revela con la partida
     ya acabada para el reductor, antes de escribir `fin`. */
  if (state.partida && state.partida.fin) return false;
  if (state.estado && state.estado.fase === "fin" && jugada.t !== "s" && jugada.t !== "llave") return false;
  const enBase = Object.keys((state.partida && state.partida.jugadas) || {}).length;
  let n = Math.max(proximo, enBase);
  const pid = state.pid;
  /* Se apunta en `enVuelo` ANTES de llamar a `fb.jugar`, no al volver:
     el `terminar` que esta misma jugada provoca corre dentro de esa
     llamada (ver `terminar`), y para entonces tiene que poder verla. */
  let suelta;
  const tarea = new Promise(r => { suelta = r; });
  enVuelo.add(tarea);
  try {
    for (let i = 0; i < 25; i++, n++) {
      if (await fb.jugar(pid, n, jugada)) { proximo = n + 1; tocaSala(pid); return true; }
    }
    throw new Error("No se pudo escribir la jugada: la partida va demasiado rápida.");
  } finally { enVuelo.delete(tarea); suelta(); }
}

/* La sala sigue viva: se apunta la hora de la jugada (`toque`), como
   mucho cada diez minutos por pestaña. Con seis horas sin toque la sala
   se cierra sola (ver `salaInactiva`); diez minutos de holgura no
   cambian nada y ahorran una escritura por jugada. */
let ultimoToque = 0;
function tocaSala(pid) {
  if (Date.now() - ultimoToque < 10 * 60e3) return;
  ultimoToque = Date.now();
  fb.tocaSala(pid).catch(() => { ultimoToque = 0; });
}
/* Cerrar una sala dormida, una vez por sala y sesión. Sin las reglas
   nuevas publicadas solo lo consigue alguien que juega en ella. */
const cerrandoInactivas = new Set();
function cierraInactiva(pid) {
  if (cerrandoInactivas.has(pid)) return;
  cerrandoInactivas.add(pid);
  fb.cierraInactiva(pid).catch(e => console.warn("[juegos] no se pudo cerrar la sala dormida", e));
}

/* El módulo canta el ganador en cuanto lo ve; los dos lo cantan, y
   suele ser a la vez. Escribirlo una vez por pestaña basta, y el
   segundo `update` es idéntico al primero.

   Lo que no puede hacer es cantarlo antes de que la jugada ganadora
   esté en el servidor, y eso es exactamente lo que pasaba en la pestaña
   de quien ganaba. `runTransaction` del SDK dispara el evento local
   (el valor optimista) de forma síncrona y SÓLO DESPUÉS envía la
   transacción (`repoStartTransaction`: primero
   `eventQueueRaiseEventsForChangedPath`, luego
   `repoSendReadyTransactions`). Nuestro `onValue` repinta dentro de ese
   evento, el módulo ve al ganador y llama aquí, y el `set(fin)` salía
   por el socket antes que la jugada. El servidor aplicaba `fin`, la
   regla de `jugadas/$n` (que `fin` no exista) rechazaba la jugada
   ganadora y el SDK la revertía: la partida quedaba cerrada sin su
   última jugada — nadie veía la cadena final y el perdedor conservaba
   sus puntos de antes. Por eso se espera a que se confirme toda jugada
   de esta pestaña que siga en vuelo, y sólo se cierra si, tras ello,
   la partida sigue acabada. */
async function terminar(ganador, motivo) {
  const pid = state.pid;
  if (!pid || finEnviado === pid || !soyJugador()) return;
  finEnviado = pid;
  if (enVuelo.size) {
    await Promise.allSettled([...enVuelo]);
    if (state.pid !== pid) return;
    const acabada = (state.partida && state.partida.fin) || (state.estado && state.estado.fase === "fin");
    if (!acabada) { finEnviado = ""; return; }   // la jugada no entró: la partida sigue
  }
  try { await fb.terminar(pid, ganador, motivo); }
  catch (e) { if (finEnviado === pid) finEnviado = ""; console.warn("[juegos] no se pudo cerrar la partida", e); }
}

/* ---------- clasificación ---------- */
async function anotar(p) {
  const u = state.user;
  if (!p || !p.fin || !u || anotada === state.pid) return;
  if (!(p.jugadores || {})[u.uid]) return;         // mirón: no juega, no puntúa
  if (p.juego === "haxball" && !equiposHaxball(p)[u.uid]) return;   // quedó sin equipo: miró el partido
  if (p.fin.motivo === "inactiva") return;          // se cerró sola: no se jugó
  if (p.juego === "hero") return;                   // PRO HERO clasifica por estrellas (hero.js), no por salas
  if (p.juego === "bt3") return;                    // BT3: el juego no dice quién ganó; la sala no clasifica
  if (p.juego === "mkw") return;                    // Mario Kart Wii: tampoco
  if (p.juego === "typerace" && Object.keys(p.jugadores || {}).length < 2) return;   // correr solo es práctica: no clasifica
  anotada = state.pid;
  /* Yemas zombis no va a la tabla de Yemas: es cooperativo y lo que
     clasifica es la ronda a la que llegó la sala, por mapa, como un
     récord del club (`yemas-zombis-<mapa>`). */
  if (p.juego === "yemas" && varianteYemas(p) === "zombis") {
    const ronda = (reducir(p) || {}).ronda || 0;
    if (ronda < 1) return;
    const tiempo = Math.min(604800000, Math.max(1, Math.round((+p.fin.at || 0) - (+p.at || 0)) || 1));
    try {
      await guardaConPodio(`yemas-zombis-${mapaYemas(p)}`, u.uid, { nombre: u.name, puntos: ronda, tiempo, partida: state.pid }, false);
    } catch (e) { anotada = ""; console.warn("[juegos] no se pudo apuntar la ronda de zombis", e); }
    return;
  }
  /* Pro BoxHead cooperativo, además de la fila de la sala (que paga la
     partida y da los logros de sala), anota la ronda a la que llegó en la
     MISMA tabla por mapa del Solo Club (`club-boxhead-<mapa>`): el récord
     es uno solo jugando solo o en grupo. Sin prueba que rehacer (como Yemas
     zombis), por eso solo con dos o más jugadores (`con` = un compañero: la
     regla comprueba que estuvo en la sala) y sin los mutadores que regalan
     la partida. Un fallo aquí no estorba a la fila de la sala. */
  if (p.juego === "boxhead" && varianteBoxhead(p) === "coop") {
    const r = rondaBoxhead(p, u.uid);
    if (r) guardaConPodio(`club-boxhead-${mapaBoxhead(p)}`, u.uid, { nombre: u.name, puntos: r.ronda, tiempo: r.tiempo, partida: state.pid, con: r.con }, false)
      .catch(e => console.warn("[juegos] no se pudo apuntar la ronda de Pro BoxHead", e));
  }
  /* Yemas 2: la fila de la sala y, aparte, la ronda a la que llegaron. */
  if (p.juego === "yemas2") {
    const ronda = (reducir(p) || {}).ronda || 0, tiempo = Math.min(604800000, Math.max(1, Math.round((+p.fin.at || 0) - (+p.at || 0)) || 1));
    if (ronda >= 1) guardaConPodio(`yemas-zombis-${mapaYemas2(p)}`, u.uid, { nombre: u.name, puntos: ronda, tiempo, partida: state.pid }, false)
      .catch(e => console.warn("[juegos] no se pudo apuntar la ronda de Yemas 2", e));
    if (p.fin.motivo === "marea" && ganoEn(p, p.fin.ganador, u.uid)) cobraMarea(u.uid, state.pid);
  }
  const g = p.fin.ganador || "";
  const res = !g ? "empate" : (ganoEn(p, g, u.uid) ? "ganada" : "perdida");
  try {
    const previa = await fb.leerRank(p.juego, u.uid);
    const fila = acumula(previa, res, state.pid, { nombre: u.name, foto: fotoBreve(u.photo) });
    if (fila) {
      await fb.guardarRank(p.juego, u.uid, fila);
      const antes = new Set(deFila(previa));
      for (const id of deFila(fila)) if (!antes.has(id)) celebra(p.juego, id);
    }
  } catch (e) {
    anotada = "";
    console.warn("[juegos] no se pudo apuntar la partida", e);
  }
}

/* La misión del Balneario: 10.000 la primera vez y 1.000 después, una vez
   por día de Chile. Si hoy ya cobró, se le dice: no cobrar en silencio
   después de una hora de partida parece un error. */
async function cobraMarea(uid, pid) {
  try {
    const previa = await fb.leerMarea(uid), reg = registraMarea(previa, diaMonedas(), pid);
    if (!reg) { if (previa.p !== pid) avisaMonedas("🌊", "¡Otra vez la marea bajó!", "Hoy ya cobraste esta misión: mañana vuelve a pagar", 0, "podio"); return; }
    await fb.apuntaMarea(uid, reg);
    avisaMonedas("🌊", "¡La marea bajó!", reg.n === 1 ? "Entregaste la ofrenda en Yemas 2" : "Entregaste la ofrenda otra vez", pagoMareas(reg.n) - pagoMareas(reg.n - 1), "podio");
  } catch (e) { console.warn("[juegos] no se pudo cobrar la misión del Balneario", e); }
}

/* ---------- monedas ----------
   El saldo se calcula (juegos/monedas.js) de las mismas cuatro lecturas
   que usan el perfil y los logros, con la escucha compartida de
   `datosPerfil`: el vestíbulo pinta el top y la cabecera tu saldo. Lo
   único que se escribe es el día jugado, una vez al día, al terminar una
   partida de sala o del club; la regla de `diario` comprueba el resto. */
let offMonedas = null, datosMonedas = null, diaMarcado = -1;
function pintaMonedas() {
  const u = state.user, d = datosMonedas;
  const chip = $("userMonedas");
  if (chip) {
    /* La racha va pegada al saldo: 🔥 encendida si hoy ya contó, apagada
       (y titilando) si todavía falta jugar hoy para no perderla. */
    const di = u && d ? (d.diario || {})[u.uid] : null, hoy = diaMonedas(), r = rachaHoy(di, hoy), ya = !!(di && di.dia === hoy);
    const h = `${MONEDA} ${u && d && d.completo ? formatoMonedas(monedasDe(u.uid, d).saldo) : "…"}` +
      (r ? `<span class="jg-racha-chip${ya ? "" : " falta"}" title="${r} ${r === 1 ? "día seguido" : "días seguidos"}${ya ? "" : " · reclama hoy tu recompensa diaria para no perder la racha"}">🔥${r}</span>` : "");
    // solo si cambió: se repinta con cada lectura (la racha titila con CSS)
    if (chip.dataset.html !== h) { chip.dataset.html = h; chip.innerHTML = h; }
  }
  /* Cada lectura de Firebase llega aquí, y casi nunca cambia lo que se ve:
     reescribir igual las tiras volvía a cargar sus 24 fotos de cartas y
     hacía que i18n.js repasara todo ese texto, en cada lectura. */
  if (u && d) ponHtml($("vesMonedas"), () => topHtml(d, u.uid, perfilDe, colorForUid));
  if (cazas && $("vesCazas") && !$("vesCazas")._cz) cazas.monta($("vesCazas"));
  if (u && d && d.completo) {
    ponHtml($("vesDrops"), () => dropsHtml(d));
    ponHtml($("vesTops"), () => topsLista(d));
  }
  pintaDropsMascotas();
  pintaDropsRock();
  if (u && d && d.completo) ponHtml($("vesReferidos"), () => topRefs(u.uid, d, true));
  if (referidosUi) referidosUi.refresca();
}
/* Escribe `html()` en `caja` solo si cambió desde la última vez. */
function ponHtml(caja, html) {
  if (!caja) return;
  const h = html();
  if (caja._html === h) return;
  caja._html = h;
  caja.innerHTML = h;
}
/* El «+» junto al saldo: canjear un código de referido y referir a otros
   (juegos/referidos-vista.js). Lee las mismas lecturas que el saldo. */
let referidosUi = null;
const topRefs = (uid, d, cta) => topReferidosHtml(d, uid, perfilDe, colorForUid, x => ({ nombre: nombreEnDatos(x, d), foto: fotoEnDatos(x, d) }), { cta });
function montaReferidos() {
  referidosUi = crearReferidos({
    boton: $("userReferir"),
    uid: () => state.user && state.user.uid,
    datos: () => datosMonedas,
    fb,
    avisa: avisaMonedas,
    nombre: x => nombreVivo(x, nombreEnDatos(x, datosMonedas || {})) || (state.user && x === state.user.uid ? state.user.name : ""),
    alFallar: e => {
      if (!esPermiso(e)) return false;
      referidosUi.cierra();
      capaReglas((e && (e.code || e.message)) || "", null);
      return true;
    },
    top: () => topRefs(state.user && state.user.uid, datosMonedas, false)
  });
}
/* El nombre que alguien dejó en sus filas, si no tiene perfil. */
function nombreEnDatos(uid, d) {
  for (const t of [...Object.values(d.ranks || {}), ...Object.values(d.solo || {})]) if (t && t[uid] && t[uid].nombre) return t[uid].nombre;
  return "";
}
/* La foto (de Google) que dejó en una tabla de juego de sala, para quien
   todavía no la tiene en su perfil: es lo que ya hacía la mini tarjeta
   (perfil-tarjeta.js), y sin esto el top mostraba la inicial al lado de
   una tarjeta con foto. */
function fotoEnDatos(uid, d) {
  for (const t of Object.values((d && d.ranks) || {})) if (t && t[uid] && t[uid].foto) return t[uid].foto;
  return "";
}
/* Los últimos drops de PRODROP, en orden de salida (la más reciente
   primero): solo épicas y legendarias, con quién las sacó y cuándo. */
const haceCuanto = at => {
  const m = Math.max(0, Math.round((fb.ahora() - at) / 60000));
  return m < 1 ? "recién" : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`;
};
function dropsHtml(d) {
  const l = mejoresDrops(d, 24);
  if (!l.length) {
    const n = cifrasCartas(d);
    return `<p class="jg-nada">Nadie ha sacado todavía una épica. ${n.sobres ? `Van ${n.sobres} sobres abiertos.` : "Estrena PRODROP."} <a href="#cartas">Abrir un sobre →</a></p>`;
  }
  return l.map(c => {
    const q = quien(c.uid, perfilDe(c.uid), null, { nombre: nombreEnDatos(c.uid, d), foto: fotoEnDatos(c.uid, d) }, colorForUid);
    return `<div class="jg-drop">${miniCarta(c)}<span class="jg-drop-quien" data-perfil="${escapeHtml(c.uid)}" data-nombre="${escapeHtml(q.nombre)}">${avatarMarco(q.foto, q.nombre, q.color, marcoDeUid(c.uid), 18, c.uid)}<b translate="no">${nombreHtml(c.uid, escapeHtml(q.nombre))}</b></span><small class="jg-drop-cuando">${c.rr ? "♻ re-roll · " : ""}${haceCuanto(c.at)}</small></div>`;
  }).join("");
}
/* Los últimos legendarios de Mascotas (objetos y bailes de los regalos),
   con quién los sacó y cuándo. Las fotos las saca el visor (three.js no
   entra en este paquete), y solo cuando la tira se ve: el salón no carga
   el juego entero para quien nunca baja hasta aquí. */
let dropsMVista = false;
/* Las tiras de Mascotas y de Batalla de Rock muestran los últimos seis
   (la de PRODROP, 24): cada uno es una foto 3D que hay que sacar y un
   avatar con marco, y en un PC modesto 24 por tira pesaban (dueño, oct. 2026). */
const DROPS_3D = 6;
function pintaDropsMascotas() {
  const caja = $("vesDropsM"), u = state.user, d = datosMonedas;
  if (!caja || !u || !d || !d.completo) return;
  const l = mejoresDropsMascotas(d, DROPS_3D);
  const ped = x => x.item.kind === "dance" ? null : pedidoObjeto(x.item);
  const firma = JSON.stringify([l.map(x => x.c), dropsMVista, l.map(x => { const p = ped(x); return !!(p && fotoDe(p.key)); })]);
  if (caja.dataset.f === firma) return;
  caja.dataset.f = firma;
  if (!l.length) {
    caja.innerHTML = `<p class="jg-nada">Nadie ha sacado todavía un legendario: cada regalo 🎁 trae uno con un 6 % de probabilidad. <a href="#mascotas">Abrir un regalo →</a></p>`;
    return;
  }
  if (dropsMVista) pideFotos(l.map(ped).filter(p => p && !fotoDe(p.key)), () => pintaDropsMascotas());
  caja.innerHTML = l.map(x => {
    const q = quien(x.uid, perfilDe(x.uid), null, { nombre: nombreEnDatos(x.uid, d), foto: fotoEnDatos(x.uid, d) }, colorForUid);
    const p = ped(x), f = p && fotoDe(p.key);
    return `<div class="jg-drop jg-dropm">
      <span class="jg-dropm-f"${f && f.src ? ` style="background-image:url('${escapeHtml(f.src)}')"` : ""} title="${escapeHtml(x.ficha.nombre)}">${f && f.src ? "" : `<i>${escapeHtml(x.ficha.emoji)}</i>`}<em>★</em></span>
      <b class="jg-dropm-n">${escapeHtml(x.ficha.nombre)}</b>
      <span class="jg-drop-quien" data-perfil="${escapeHtml(x.uid)}" data-nombre="${escapeHtml(q.nombre)}">${avatarMarco(q.foto, q.nombre, q.color, marcoDeUid(x.uid), 18, x.uid)}<b translate="no">${nombreHtml(x.uid, escapeHtml(q.nombre))}</b></span>
      <small class="jg-drop-cuando">${haceCuanto(x.at)}</small></div>`;
  }).join("");
}
/* Los últimos legendarios de Batalla de Rock. Las fotos (rock-fotos.js, un worker con la escena de rock) se
   piden solo cuando la tira se ve, y quedan en localStorage con la misma clave que usa el editor del juego. */
let dropsRVista = false;
function pintaDropsRock() {
  const caja = $("vesDropsR"), u = state.user, d = datosMonedas;
  if (!caja || !u || !d || !d.completo) return;
  const l = dropsRock(d, DROPS_3D);
  const firma = JSON.stringify([l.map(x => x.uid + x.k), dropsRVista, l.map(x => !!fotoRock(x.v))]);
  if (caja.dataset.f === firma) return;
  caja.dataset.f = firma;
  if (!l.length) {
    caja.innerHTML = `<p class="jg-nada">Nadie ha sacado todavía un legendario: 1 de cada 10 cajas de rock trae uno. <a href="#solo/hero">Abrir una caja →</a></p>`;
    return;
  }
  if (dropsRVista) pideFotosRock(l.map(x => x.v), () => pintaDropsRock());
  caja.innerHTML = l.map(x => {
    const q = quien(x.uid, perfilDe(x.uid), null, { nombre: nombreEnDatos(x.uid, d), foto: fotoEnDatos(x.uid, d) }, colorForUid);
    const f = fotoRock(x.v), fi = fichaRock(x.v);
    return `<div class="jg-drop jg-dropm">
      <span class="jg-dropm-f"${f ? ` style="background-image:url('${escapeHtml(f)}');background-size:cover"` : ""} title="${escapeHtml(fi.nombre)} · ${escapeHtml(fi.cat)}">${f ? "" : `<i>${escapeHtml(fi.emoji)}</i>`}<em>★</em></span>
      <b class="jg-dropm-n">${escapeHtml(fi.nombre)}</b>
      <span class="jg-drop-quien" data-perfil="${escapeHtml(x.uid)}" data-nombre="${escapeHtml(q.nombre)}">${avatarMarco(q.foto, q.nombre, q.color, marcoDeUid(x.uid), 18, x.uid)}<b translate="no">${nombreHtml(x.uid, escapeHtml(q.nombre))}</b></span>
      <small class="jg-drop-cuando">${x.dup ? "repetido · " : ""}${haceCuanto(x.at)}</small></div>`;
  }).join("");
}
function vigilaDropsRock(h) {
  const caja = h.querySelector("#vesDropsR");
  if (!caja || dropsRVista || typeof IntersectionObserver === "undefined") { if (caja) pintaDropsRock(); return; }
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    dropsRVista = true;
    pintaDropsRock();
  }, { rootMargin: "200px" });
  io.observe(caja);
  pintaDropsRock();
}

/* Pide las fotos cuando la tira entra en pantalla (una vez por salón). */
function vigilaDropsMascotas(h) {
  const caja = h.querySelector("#vesDropsM");
  if (!caja || dropsMVista || typeof IntersectionObserver === "undefined") { if (caja) pintaDropsMascotas(); return; }
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    dropsMVista = true;
    pintaDropsMascotas();
  }, { rootMargin: "200px" });
  io.observe(caja);
  pintaDropsMascotas();
}

/* La recompensa diaria se reclama con un clic (el botón de `rachaHtml`,
   sobre el top de monedas y en la pestaña #monedas). Lee el registro
   fresco, porque la caja puede estar pintada desde ayer, y escribe lo
   mismo que comprueba la regla de `diario/$uid`. */
async function reclamaDia(btn) {
  const u = state.user, hoy = diaMonedas();
  if (!u || diaMarcado === hoy) return;
  diaMarcado = hoy;
  document.querySelectorAll("[data-reclama-dia]").forEach(b => { b.disabled = true; b.textContent = "Cobrando…"; });
  try {
    const reg = registraDia(await fb.leerDiario(u.uid), hoy);
    if (reg) {
      await fb.apuntaDiario(u.uid, reg);
      suena("gana");
      avisaMonedas("🔥", reg.racha > 1 ? `¡${reg.racha} días seguidos!` : "¡Recompensa diaria!",
        `+${formatoMonedas(pagoDia(reg.racha))} monedas hoy · mañana +${formatoMonedas(pagoDia(reg.racha + 1))} si vuelves`, pagoDia(reg.racha), "racha");
    }
  } catch (e) {
    diaMarcado = -1;   // sin reglas publicadas, o sin red: el botón vuelve
    console.warn("[juegos] no se pudo cobrar la recompensa diaria", e);
    if (esPermiso(e)) capaReglas((e && (e.code || e.message)) || "", null); else alert("No se pudo cobrar la recompensa diaria. Revisa la conexión e inténtalo otra vez.");
  }
  if (datosMonedas && state.user) {
    /* Pinta ya con lo escrito; el listener de `diario` lo confirma enseguida. */
    try { const di = await fb.leerDiario(u.uid); datosMonedas = Object.assign({}, datosMonedas, { diario: Object.assign({}, datosMonedas.diario, { [u.uid]: di }) }); } catch (e) { /* queda el listener */ }
  }
  pintaMonedas();
  if (monedasVista) monedasVista.refresca();
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-reclama-dia]");
  if (b && !b.disabled) { ev.preventDefault(); reclamaDia(b); }
});

/* Un aviso de monedas, en la misma cola que los logros para que no se
   pisen: la racha del día, una partida del club, un podio. */
function avisaMonedas(icono, titulo, detalle, monto, tipo) {
  toastCola = toastCola.then(() => new Promise(fin => {
    const t = document.createElement("div");
    t.className = "jg-logro-toast jg-mo-toast" + (tipo ? " " + tipo : "");
    t.setAttribute("role", "status");
    t.innerHTML = `<span class="i">${icono}</span><span><small>${monto ? `+${formatoMonedas(monto)} ${MONEDA}` : ""}</small><b>${escapeHtml(titulo)}</b><em>${escapeHtml(detalle)}</em></span>`;
    t.onclick = () => ir("#monedas");
    document.body.appendChild(t);
    suena("entra");
    setTimeout(() => { t.classList.add("sale"); setTimeout(() => { t.remove(); fin(); }, 400); }, tipo === "club" ? 2400 : 4200);
  }));
}

/* Cada partida del club que termina con resultado paga PAGO_CLUB[juego],
   hasta topeClub(juego) al día (la regla de `clubJugadas` comprueba lo
   mismo que `registraJugadaClub`). Se encadenan para que dos resultados
   seguidos no lean el mismo contador. */
let jugadasClubCola = Promise.resolve();
/* Devuelve lo que pagó (0 si hoy ya no paga). `silencio`: el juego lo
   muestra él mismo (PRO HERO, en su pantalla de resultados). */
function marcaJugadaClub(juego, { silencio = false } = {}) {
  const u = state.user;
  if (!u) return Promise.resolve(0);
  const hecho = jugadasClubCola.then(async () => {
    try {
      const reg = registraJugadaClub(await fb.leerJugadasClub(u.uid, juego), diaMonedas(), juego);
      if (!reg) return 0;
      await fb.apuntaJugadaClub(u.uid, juego, reg);
      if (!silencio) avisaMonedas("🕹️", "Partida del club", `${reg.hoy} de ${topeClub(juego)} que pagan hoy en este juego`, PAGO_CLUB[juego], "club");
      return PAGO_CLUB[juego] || 0;
    } catch (e) { console.warn("[juegos] no se pudo apuntar la partida del club", e); return 0; }
  });
  jugadasClubCola = hecho;
  return hecho;
}

/* ---------- logros ----------
   Los de partida se miran en cada repintado (el `hist` es una ventana
   corta: esperar al final perdería lo que pasó al principio) y se
   escriben una sola vez; las reglas no dejan reescribir ni borrar uno.
   Un id que no se pudo escribir se queda en el conjunto igual, para no
   reintentarlo en cada repintado. */
const logrosMios = new Map();   // juego -> Promise<Set(id)>
function misLogros(juego, uid) {
  const k = juego + "/" + uid;
  if (!logrosMios.has(k)) logrosMios.set(k, fb.leerMisLogros(juego, uid).then(d => new Set(Object.keys(d))));
  return logrosMios.get(k);
}
async function revisaLogros(p, est) {
  const u = state.user;
  if (!p || !est || !u || !(p.jugadores || {})[u.uid] || !LOGROS[p.juego]) return;
  const nuevos = detecta(p, est, u.uid);
  if (!nuevos.length) return;
  const ya = await misLogros(p.juego, u.uid);
  for (const id of nuevos) {
    if (ya.has(id)) continue;
    ya.add(id);
    fb.otorgarLogro(p.juego, u.uid, id).then(() => celebra(p.juego, id),
      e => console.warn("[juegos] no se pudo guardar el logro", id, e));
  }
}
let toastCola = Promise.resolve();
function celebra(juego, id) {
  const x = (LOGROS[juego] || []).find(l => l.id === id);
  if (!x) return;
  toastCola = toastCola.then(() => new Promise(fin => {
    const t = document.createElement("div");
    t.className = "jg-logro-toast";
    t.setAttribute("role", "status");
    t.innerHTML = `<span class="i">${x.i}</span><span><small>🏆 ¡Logro desbloqueado! · +${valorLogro(juego, id)} ${MONEDA}</small><b>${escapeHtml(x.n)}</b><em>${escapeHtml(x.d)}</em></span>`;
    t.onclick = () => ir("#logros");
    document.body.appendChild(t);
    suena("entra");
    setTimeout(() => { t.classList.add("sale"); setTimeout(() => { t.remove(); fin(); }, 400); }, 3800);
  }));
}

/* ---------- rutas ----------
   El hash es la ruta: vacío es el vestíbulo, `#ranks` la tabla y
   `#p/<pid>` una partida. Así una partida se comparte pegando la
   barra de direcciones. */
function leerRuta() {
  const h = (location.hash || "").replace(/^#/, "");
  if (/^solo\/(minas|snake|snaketd|filo|tetris|sortem|bbtan|sopa|electro|integral|frontera|sudoku|fanal|atasco|aleteo|dosmil|trigon|typerace|protiles|metrorush|tulones|pokelike|hero|prodefender|eclipse|propac|boxhead|ajedrez|tenis|bt3|mkw)$/.test(h)) return { vista: "solo-" + h.slice(5), pid: "" };
  if (h === "ranks") return { vista: "ranks", pid: "" };
  if (h === "logros") return { vista: "logros", pid: "" };
  if (h === "monedas") return { vista: "monedas", pid: "" };
  const cs = h.match(/^casino(?:\/(avion|pinguino|ruleta|blackjack|poker|plinko))?$/);
  if (cs) return { vista: "casino", pid: "", uid: cs[1] || "" };
  // `#cartas/retos` abre los desafíos de plantilla
  if (h === "cartas" || h === "cartas/retos") return { vista: "cartas", pid: "", uid: h === "cartas" ? "" : h.slice(7) };
  if (h === "mascotas") return { vista: "mascotas", pid: "" };
  if (h === "prokingdoms") return { vista: "prokingdoms", pid: "" };
  if (h === "lienzo") return { vista: "lienzo", pid: "" };
  // `#mercado/futbol`: PRODROP con el filtro de la colección Fútbol (lo abren los desafíos de plantilla)
  const mk = h.match(/^mercado(?:\/(prodrop|futbol|mascotas|rock))?$/);
  if (mk) return { vista: "mercado", pid: "", uid: mk[1] || "" };
  if (h === "admin") return { vista: "admin", pid: "" };
  const pf = h.match(/^perfil\/([-\w]+)$/);
  if (pf) return { vista: "perfil", pid: "", uid: pf[1] };
  const m = h.match(/^p\/([-\w]+)$/);
  if (m) return { vista: "partida", pid: m[1] };
  return { vista: "vestibulo", pid: "" };
}

function ir(hash) {
  if ((location.hash || "") === hash) aplicaRuta();
  else location.hash = hash;
}

function aplicaRuta() {
  if (revisaRutaAnio()) return;
  if (revisaRutaTienda()) return;
  const r = leerRuta();
  cierraMini();
  if (r.vista === state.vista && r.pid === state.pid && (r.uid || "") === (state.perfilUid || "")) return;
  state.vista = r.vista;
  state.pid = r.pid;
  state.perfilUid = r.uid || "";
  state.partida = null;
  state.estado = null;
  /* Un invitado no puede leer partidas: la ruta se queda (para entrar
     directo al iniciar sesión) y `armazon` pinta la puerta. */
  state.cargando = r.vista === "partida" && !state.invitado;
  if (r.vista !== "partida" || state.invitado) { soltarPartida(); }
  else { engancharPartida(r.pid); }
  render();
}

/* ---------- escuchas ---------- */
function engancharVestibulo() {
  if (offSalas || !state.user) return;
  offSalas = fb.watchSalas((lista, err) => {
    if (err) state.fallo = err;
    state.salas = lista || [];
    if (state.vista === "vestibulo") render();
  });
  offMias = fb.watchMias(state.user.uid, (lista, err) => {
    if (err) state.fallo = err;
    state.mias = (lista || []).sort((a, b) => (b.at || 0) - (a.at || 0));
    if (state.vista === "vestibulo") render();
    revisaMias();
  });
  /* Sin reglas publicadas este nodo falla; no es motivo para tapar el
     vestíbulo con el aviso: la lista simplemente sale vacía. */
  fb.leerPopularidad().then(({ n, ranks, solo }) => {
    state.tablas = ranks;
    state.soloTablas = solo || {};
    const cambio = JSON.stringify(n) !== JSON.stringify(state.popular);
    state.popular = n;
    try { localStorage.setItem("jg.popular", JSON.stringify(n)); } catch (e) {}
    if (state.vista === "vestibulo") { if (cambio) vesFirma = ""; render(); }
  }).catch(() => {});
  offEnCurso = fb.watchEnCurso(lista => {
    state.enCurso = lista || [];
    if (state.vista === "vestibulo") render();
  });
}

/* «Tus partidas» se limpia sola: una sala a la que entraste hace más de
   seis horas se mira (solo sus datos de cabecera, `fb.resumenSala`), y
   si ya no existe, se cerró, o lleva seis horas sin una jugada, sale de
   la lista. Si seguía abierta pero dormida, de paso se cierra. Una vez
   por sala y sesión, de una en una. */
const miasRevisadas = new Set();
let revisandoMias = false;
async function revisaMias() {
  if (revisandoMias || !state.user) return;
  revisandoMias = true;
  try {
    for (const m of state.mias.slice()) {
      /* Sin `at` es una entrada a medio escribir (la semilla llega antes
         que la sala): mirarla ahora la daría por muerta y borrarla se
         llevaría la semilla, y con ella la mano de toda la partida. */
      if (!m.at || !m.juego) continue;
      if (miasRevisadas.has(m.id) || fb.ahora() - m.at < INACTIVA_MS) continue;
      miasRevisadas.add(m.id);
      const r = await fb.resumenSala(m.id).catch(() => undefined);
      if (r === undefined) continue;
      const ahora = fb.ahora();
      const muerta = !r || (r.fin ? ahora - ultimaActividad(r) > INACTIVA_MS : salaInactiva(r, ahora));
      if (!muerta) continue;
      if (r && !r.fin) cierraInactiva(m.id);
      if (state.pid !== m.id) await fb.olvidarMia(m.id, state.user.uid).catch(() => {});
    }
  } finally { revisandoMias = false; }
}

function engancharPartida(pid) {
  soltarPartida();
  proximo = 0; anotada = ""; finEnviado = ""; finCerrado = ""; dentroVistos = -1; tocaba = false;
  finVivo = ""; finDesde = 0; finSonado = ""; clearTimeout(finReloj);
  jugadasVistas = -1; ultimoCambio = Date.now(); enCursoToque = 0; ultimoToque = 0;
  chatMsgs = []; chatFirma = "";
  offPartida = fb.watchPartida(pid, (p, err) => {
    state.cargando = false;
    if (err) { state.fallo = err; state.partida = null; render(); return; }
    state.partida = p;
    state.estado = p ? reducir(p) : null;
    /* Una partida que el tablero ya da por acabada no se cierra como
       dormida: la cierra el módulo con su ganador. */
    if (p && salaInactiva(p, fb.ahora()) && !(state.estado && state.estado.fase === "fin")) cierraInactiva(pid);
    vistePerfiles(state.estado);
    if (p && !datosFin(p, state.estado)) finVivo = pid;
    if (p) {
      /* Alguien ha entrado. Suena aquí y no en `unirse` porque quien
         necesita enterarse es justamente el que ya estaba dentro,
         mirando el enlace y esperando. */
      const dentro = Object.keys(p.jugadores || {}).length;
      if (dentroVistos >= 0 && dentro > dentroVistos) suena("entra");
      avisaTurno(meToca(state.estado, state.user && state.user.uid), dentroVistos >= 0);
      dentroVistos = dentro;
      proximo = Math.max(proximo, jugadasDe(p).length);
      cuidaLaSala(p);
      anotar(p);
      /* «Tus juegos»: una vez por sala, y solo si se juega en ella (mirar
         una partida ajena no la vuelve tuya). */
      if (tjPid !== pid && state.user && p.jugadores && p.jugadores[state.user.uid] && JUEGOS[p.juego]) { tjPid = pid; anotaJugadoTJ(p.juego); }
      revisaLogros(p, state.estado);
      const hechas = jugadasDe(p).length;
      if (hechas !== jugadasVistas) { jugadasVistas = hechas; ultimoCambio = Date.now(); }
      anunciaEnCurso(p, state.estado);
    }
    render();
  });
  offChat = fb.watchChat(pid, v => { chatMsgs = v || []; pintaChat(); });
  /* Los botones de votar en un duelo aparecen solo tras un rato sin
     jugadas, y eso no lo dice ninguna escucha: lo dice el reloj. */
  relojVotos = setInterval(() => {
    if (state.vista === "partida" && state.partida && state.estado) pintaQuienes(state.partida, state.estado);
  }, 5000);
}

/* «En juego ahora»: el cartel con el que una partida empezada sale en
   el vestíbulo para que otros entren a mirarla. Lo pone cualquiera de
   sus jugadores — el primero que la ve empezada — y se refresca cada
   cinco minutos mientras dura, porque el vestíbulo descarta los que
   llevan un cuarto de hora sin tocarse (una pestaña que se cerró a
   mitad no puede quitar el suyo). Al terminar lo quita quien lo vea. */
function anunciaEnCurso(p, est) {
  const u = state.user;
  if (!u || !est) return;
  if (datosFin(p, est) || p.fin) {
    if (enCursoToque >= 0) { enCursoToque = -1; fb.quitaEnCurso(state.pid); }
    return;
  }
  if (!(p.jugadores || {})[u.uid] || !est.listos) return;
  /* BT3 también se anuncia en «En juego ahora», para que los amigos entren a mirar un duelo o un torneo: el
     salón solo se lo muestra a quien ve BT3 (bt3Visible, más abajo). El aviso dice juego y nombres; nada más. */
  if (enCursoToque > 0 && Date.now() - enCursoToque < 5 * 60 * 1000) return;
  enCursoToque = Date.now();
  fb.anunciaEnCurso(state.pid, {
    juego: p.juego,
    nombres: (est.jugadores || []).map(j => j.nombre || "").join(" · ").slice(0, 200),
    n: (est.jugadores || []).length
  });
}

/* «Te toca» en el título de la pestaña, y un timbre solo si la pestaña
   no se ve: con ella delante ya suena la jugada del otro, y dos avisos
   por el mismo hecho es ruido. Tampoco suena al entrar en la sala (la
   primera foto), porque eso no es que te haya llegado el turno. */
function avisaTurno(toca, yaVista) {
  document.title = (toca ? "● Tu turno · " : "") + TITULO;
  if (toca && !tocaba && yaVista && document.hidden) suena("turno");
  tocaba = toca;
}

function soltarPartida() {
  document.title = TITULO; tocaba = false; clearTimeout(finReloj);
  if (offPartida) { try { offPartida(); } catch (e) {} offPartida = null; }
  if (offChat) { try { offChat(); } catch (e) {} offChat = null; }
  clearInterval(relojVotos); relojVotos = 0;
  chatMsgs = []; chatFirma = "";
  if (cancelarLimpieza) { try { cancelarLimpieza(); } catch (e) {} cancelarLimpieza = null; }
  ambientar("");
  desmontaJuego();
}

/* Una sala vacía que su anfitrión abandona no debe quedarse en el
   vestíbulo llamando a gente a una partida que no va a empezar. Se
   borra sola al cerrar la pestaña — y solo mientras espera: una
   partida empezada tiene que sobrevivir a una recarga. */
function cuidaLaSala(p) {
  const soyAnfitrion = state.user && p.anfitrion === state.user.uid;
  const espera = !p.origen && p.estado === "esperando" && Object.keys(p.jugadores || {}).length < 2;
  if (soyAnfitrion && espera && !cancelarLimpieza) cancelarLimpieza = fb.limpiarSiSeVa(state.pid);
  else if ((!espera || !soyAnfitrion) && cancelarLimpieza) { cancelarLimpieza(); cancelarLimpieza = null; }
}

/* ---------- acciones del vestíbulo ---------- */
async function crear(juego, extra) {
  const u = state.user;
  if (!u) return;
  if (salaEnObra(juego)) return;                    // «trabajando para usted»: la ficha ya no lo ofrece; esto cierra los demás caminos
  try {
    // Trastienda: a quien ya salió de un nivel la sala le parte en la antesala; a quien no, en el primero.
    if (juego === "trastienda") extra = { ...extra, variante: varianteTrastienda(await avanceTrastienda(u.uid) > 1 ? 0 : 1) };
    const pid = await fb.crearPartida(juego,
      { uid: u.uid, nombre: u.name, foto: fotoBreve(u.photo), color: u.color }, extra);
    if (juego !== "bt3" && juego !== "mkw") anunciaSala(!(JUEGOS[juego] || {}).beta && salaParaDiscord(pid, juego, extra, u));   // BT3 es privado y lo que está a prueba no se cuenta: ni en Discord
    ir("#p/" + pid);
  } catch (e) { avisa(e, juego); }
}

/* Lo que el aviso de Discord cuenta de la sala. Solo desde aquí: la
   revancha también crea una partida, pero es para los mismos que ya
   jugaban y no hace falta llamar a nadie. Las opciones se traducen con
   la misma tabla que pinta los desplegables, así que el mensaje dice
   «Sin piedad» y no «nomercy». */
function salaParaDiscord(pid, juego, extra, u) {
  const j = JUEGOS[juego] || {};
  const todo = Object.assign(porOmision(juego), extra || {});
  const opciones = (OPCIONES[juego] || []).filter(o => o.clave !== "cupo" && (!o.si || o.si(todo))).map(o => {
    const v = todo[o.clave];
    const hit = o.valores.find(x => x.v === v);
    return hit ? [o.etiqueta, hit.t] : null;
  }).filter(Boolean);
  const base = location.origin + location.pathname;
  return {
    pid, juego, nombre: j.nombre, lema: j.lema, color: j.color, icono: ICONO[juego],
    anfitrion: u.name, foto: fotoBreve(u.photo),
    cupo: cupoDe(Object.assign({ juego }, extra)), opciones,
    enlace: base + "#p/" + pid, vestibulo: base
  };
}

async function entrar(pid) {
  const u = state.user;
  if (!u) return;
  // BT3: solo entran los amigos de la lista (la sala privada no ofrece «Unirse», y esto cierra cualquier otro camino)
  const sala = state.partida && state.pid === pid ? state.partida : state.salas.find(s => s.id === pid);
  if (sala && sala.juego === "bt3" && !bt3Visible()) return;
  if (sala && sala.juego === "mkw" && !bt3Visible()) return;   // Mario Kart Wii: la misma lista de amigos
  if (sala && salaEnObra(sala.juego)) return;      // «trabajando para usted»: no se entra
  try {
    await fb.unirse(pid, { uid: u.uid, nombre: u.name, foto: fotoBreve(u.photo), color: u.color });
    ir("#p/" + pid);
    return true;
  } catch (e) { avisa(e); return false; }
}

/* ---------- cuando la base dice que no ---------- */

const CONSOLA_REGLAS =
  "https://console.firebase.google.com/project/mi-pagina-pro/database/mi-pagina-pro-default-rtdb/rules";

/* El archivo de reglas está en el mismo sitio que la página — Pages
   sirve el repositorio entero — así que se puede traer desde aquí. */
const URL_REGLAS = new URL("firebase/database.rules.json", location.href).href;

/* Las reglas de seguridad no viajan con la página: subirla no las
   publica, se pegan a mano en la consola. Así que una copia publicada
   antes de que existiera un juego rechaza justamente las salas de ese
   juego — su nombre no está en la lista blanca de `juego` — y el
   navegador solo dice «permission denied». Contarlo entero es la
   diferencia entre un fallo de dos minutos y uno que parece del juego. */
function esPermiso(e) {
  const t = ((e && (e.code || e.message)) || "") + "";
  return /permission[_ ]denied/i.test(t);
}

function cuerpoReglas(cod, juego) {
  const nombre = juego && JUEGOS[juego] ? JUEGOS[juego].nombre : null;
  return `
    <div class="jg-fin-m">La base de datos ha rechazado la operación${
      nombre ? " al abrir una sala de <b>" + escapeHtml(nombre) + "</b>" : ""
    }: <code>${escapeHtml(String(cod || "PERMISSION_DENIED"))}</code>.</div>
    <div class="jg-fin-m">Las reglas de seguridad <b>no viajan con la página</b>:
      subirla no las publica. La copia que hay puesta en Firebase es anterior a
      <b>Reversi</b> y a las manos privadas de Cartas, así que rechaza las salas
      de ese juego y el nodo <code>misPartidas</code>.</div>
    <div class="jg-fin-m">Se arregla una sola vez: copia el archivo
      <code>firebase/database.rules.json</code> de este repositorio, pégalo en la
      consola de Firebase en <b>Realtime Database → Reglas</b> y pulsa
      <b>Publicar</b>. Está contado en <code>firebase/CONFIGURAR-FIREBASE.md</code>.</div>`;
}

/* Copiar el archivo evita el viaje a GitHub a buscarlo. Si el
   portapapeles se niega — pide un origen seguro — el botón pasa a
   abrirlo en otra pestaña, que es lo mismo con un paso más. */
async function copiaReglas(b) {
  b.disabled = true;
  const antes = b.textContent;
  b.textContent = "Copiando…";
  try {
    const r = await fetch(URL_REGLAS, { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    await navigator.clipboard.writeText(await r.text());
    b.textContent = "Copiado ✓";
    // Una marca, no el texto: el selector de idioma lo traduce en el DOM.
    const marca = String(Date.now());
    b.dataset.copiado = marca;
    setTimeout(() => { if (b.dataset.copiado === marca) { delete b.dataset.copiado; b.textContent = antes; } }, 2500);
  } catch (e) {
    b.textContent = "Ábrelo en otra pestaña ↗";
    b.onclick = () => window.open(URL_REGLAS, "_blank", "noopener");
  }
  b.disabled = false;
}

function capaReglas(cod, juego) {
  const vieja = document.getElementById("jgReglas");
  if (vieja) vieja.remove();
  const capa = document.createElement("div");
  capa.id = "jgReglas";
  capa.className = "jg-fin-capa";
  capa.innerHTML = `<div class="jg-fin jg-fin-empate jg-reglas">
    <button class="jg-fin-x" title="Cerrar">✕</button>
    <div class="jg-fin-cara">🔒</div>
    <div class="jg-fin-t">Faltan reglas por publicar</div>
    ${cuerpoReglas(cod, juego)}
    <div class="jg-fin-btns">
      <button class="btn2" id="jgCopiaReglas">Copiar las reglas</button>
      <a class="btn" href="${CONSOLA_REGLAS}" target="_blank" rel="noopener">Abrir la consola</a>
    </div>
  </div>`;
  capa.querySelector(".jg-fin-x").onclick = () => capa.remove();
  capa.onclick = e => { if (e.target === capa) capa.remove(); };
  capa.querySelector("#jgCopiaReglas").onclick = e => copiaReglas(e.currentTarget);
  document.body.appendChild(capa);
}

/* Un `alert` con «permission denied» dentro no dice quién ha denegado
   qué ni qué hacer con ello, que es exactamente como se leyó la primera
   vez que alguien intentó abrir una sala de Reversi. */
function avisa(e, juego) {
  if (esPermiso(e)) { capaReglas((e && (e.code || e.message)) || "", juego); return; }
  alert(e && e.message ? e.message : String(e));
}

/* ---------- pintado: el armazón ---------- */
function render() {
  if (!state.user && !state.invitado) { if (individual) { individual.destruir(); individual = null; } if (rieles) rieles.pon(false); return; }
  /* Retenido por el antitrampas (castigo.js): no se monta nada debajo de
     la capa. Un juego del club seguía sonando bajo el pantallazo, y al
     recargar en `#solo/<juego>` se volvía a montar entero. Al terminar,
     la capa avisa y esto vuelve a montar lo que diga la ruta. */
  if (castigoActivo()) {
    if (rieles) rieles.pon(false);
    if (vistaPintada !== "castigo") {
      salon.cierra(false);
      desmontaVista();
      desmontaJuego();
      $("pantalla").style.display = "none";
      vistaPintada = "castigo";
    }
    ambientar(null);
    return;
  }
  $("pantalla").style.display = "";
  /* El perfil y el mercado llevan un dato en la ruta (de quién, qué juego). */
  const clave = state.vista === "perfil" || state.vista === "mercado" ? state.vista + ":" + state.perfilUid : state.vista;
  /* La barra de pestañas va abajo en el móvil solo en las pantallas de
     menú; en una partida o un juego del club se va (tienen su «volver»). */
  document.documentElement.dataset.vista = state.vista.startsWith("solo-") ? "solo" : state.vista;
  if (clave !== vistaPintada) {
    /* La ficha cuelga de <body>: fuera del salón no puede quedar flotando. */
    if (state.vista !== "vestibulo") salon.cierra(false);
    desmontaVista();
    armazon();
    vistaPintada = clave;
  }
  /* El casino cambia de juego sin rehacerse (`#casino` ↔ `#casino/avion`). */
  else if (state.vista === "casino" && casinoVista) casinoVista.ir(state.perfilUid);
  if (state.vista === "vestibulo") pintaVestibulo();
  else if (state.vista === "partida" && state.user) pintaPartida();
  celular.pinta();
  portadaLienzo();
  pintaTabs();
  /* Los rieles (repeticiones y chat general) solo en las vistas de menú:
     en una partida, un juego del club o los sobres, la pantalla es del
     juego. El chat general sí va en todas con sesión, como burbuja abajo (la
     pantalla completa de un juego la esconde por CSS). */
  const conRiel = VISTAS_RIEL.has(state.vista) && !(state.invitado && MOTIVO_CUENTA[state.vista]);
  if (rieles) rieles.pon(conRiel, conRiel || !!state.user);
  if (cazas) cazas.revisa();
}
const VISTAS_RIEL = new Set(["vestibulo", "ranks", "logros", "monedas", "perfil"]);
let rieles = null;
let mas = null;
const MOVIL = window.matchMedia("(max-width: 720px)");   // el corte de la barra de abajo en juegos.html
/* Las cacerías de récords (juegos/cazas-vista.js): se crean con la sesión. */
let cazas = null;
function enciendeCazas() {
  if (cazas || !state.user) return;
  cazas = crearCazas({
    fb, usuario: () => state.user ? { uid: state.user.uid, name: state.user.name } : null,
    datos: fn => datosPerfil(fn), perfil: perfilDe, marco: marcoDeUid, colorDe: colorForUid, ir, economia, monedasDe, suena,
    /* Las capas grandes, solo en las vistas de menú y nunca con el castigo. */
    puedeMostrar: () => VISTAS_RIEL.has(state.vista) && !castigoActivo() && !document.hidden,
    avisa: (icono, titulo, detalle, monto) => avisaMonedas(icono, titulo, detalle, monto)
  });
  if (rieles) cazas.monta(rieles.cartel);
}
function apagaCazas() { if (cazas) { cazas.destruir(); cazas = null; } }

/* La mejor partida del día de cada cuenta en los cuatro juegos del riel
   (rieles-datos.js), con su prueba ya verificada para que el salón la
   repita. Se escribe aunque no sea récord —es la de hoy—, solo si mejora
   la que ya había, y de a una por vez (dos resultados seguidos leerían la
   misma «previa»). Si las reglas aún no conocen el nodo, no pasa nada. */
const repPropias = new Map();
let repCola = Promise.resolve();
function apuntaRepeticion(dato, prueba) {
  const u = state.user;
  if (!u || !dato || !repDe(dato.categoria)) return;
  const juego = juegoDeCategoria(dato.categoria);
  const e = entradaRep(dato.categoria, diaMonedas(fb.ahora()), dato, VERIFICADORES[juego] ? VERIFICADORES[juego].PRUEBA : 0, textoPrueba(prueba) || "", u.name);
  if (!e) return;
  const clave = u.uid + ":" + dato.categoria;
  repCola = repCola.then(async () => {
    let previa = repPropias.get(clave);
    if (previa === undefined) previa = await fb.leerRepeticion(dato.categoria, u.uid).catch(() => null);
    repPropias.set(clave, previa || null);
    if (!mejoraRep(e, previa)) return;
    await fb.guardarRepeticion(dato.categoria, u.uid, e);
    repPropias.set(clave, e);
  }).catch(err => console.warn("[juegos] no se pudo guardar la repetición", err));
}

/* Lo que cada vista dejó montado (un juego del club, PRODROP, las tablas…). */
function desmontaVista() {
  if (individual) { individual.destruir(); individual = null; }
  if (ranks) { ranks.destruir(); ranks = null; }
  if (logrosVista) { logrosVista.destruir(); logrosVista = null; }
  if (monedasVista) { monedasVista.destruir(); monedasVista = null; }
  if (casinoVista) { casinoVista.destruir(); casinoVista = null; }
  if (prodropVista) { prodropVista.destruir(); prodropVista = null; }
  if (mascotasVista) { mascotasVista.destruir(); mascotasVista = null; }
  if (proKingdomsVista) { proKingdomsVista.destruir(); proKingdomsVista = null; }
  if (lienzoVista) { lienzoVista.destruir(); lienzoVista = null; }
  if (mercadoVista) { mercadoVista.destruir(); mercadoVista = null; }
  if (adminVista) { adminVista.destruir(); adminVista = null; }
  if (paginaPerfil) { paginaPerfil.destruir(); paginaPerfil = null; }
}

function pintaTabs() {
  $("tabJugar").classList.toggle("on", !["ranks", "logros", "perfil", "monedas", "cartas", "mascotas", "mercado", "casino"].includes(state.vista));
  $("tabMercado").classList.toggle("on", state.vista === "mercado");
  $("tabCartas").classList.toggle("on", state.vista === "cartas");
  $("tabMascotas").classList.toggle("on", state.vista === "mascotas");
  $("tabRanks").classList.toggle("on", state.vista === "ranks");
  $("tabLogros").classList.toggle("on", state.vista === "logros");
  $("tabMonedas").classList.toggle("on", state.vista === "monedas");
  $("tabCasino").classList.toggle("on", state.vista === "casino");
  // En el celular esas cuatro viven en «Más» (mas-movil.js): la pestaña se enciende por ellas.
  $("tabMas").classList.toggle("on", ["logros", "casino", "cartas", "mercado"].includes(state.vista));
  /* Como invitado se ven todas, con candado: tocarlas lleva a la puerta
     que explica qué hay detrás, que es la mejor razón para la cuenta. */
  for (const id of ["tabRanks", "tabLogros", "tabMonedas", "tabCasino", "tabCartas", "tabMascotas", "tabMercado"]) {
    $(id).classList.toggle("bloq", state.invitado);
    if (state.invitado) $(id).title = "Requiere cuenta"; else $(id).removeAttribute("title");
  }
}

/* Lo que pasa con cada resultado verificado de un juego del club, con
   cuenta: cuenta como partida (monedas), va a la mejor del día del salón y
   se celebra el logro que esta marca da y la guardada no daba ya (un logro
   individual sale de la marca). También para la partida de invitado que
   sube al iniciar sesión (`subeDeInvitado`). */
const alResultadoClub = clave => (d, previa, prueba) => {
  /* PRO DEFENDER no paga por partida: paga cada ronda nueva de su récord en
     cada reino (monedasProdefender), una sola vez. Aquí solo se avisa. */
  if (clave === "prodefender") {
    const mas = monedasProdefender(d.categoria, d.puntos) - (previa ? monedasProdefender(d.categoria, previa.puntos) : 0);
    if (mas > 0) avisaMonedas("🛡️", `PRO DEFENDER · ronda ${d.puntos}`, "Una ronda más de tu récord en este reino", mas, "club");
  /* Una Batalla ELO abandonada (se recargó a medias) cuenta en el ELO pero no
     paga la partida: si pagara, empezar y recargar sería cobrar sin jugar. */
  /* FILO tampoco: paga terminar cada nivel y cada medalla, una vez (monedasFilo). */
  } else if (clave === "filo") {
    const mas = monedasFilo(d.categoria, d.tiempo, d.puntos) - (previa ? monedasFilo(d.categoria, Math.max(1, previa.tiempo), previa.puntos) : 0);
    if (mas > 0) avisaMonedas("🗡️", nombreCategoria(d.categoria), d.categoria === "club-filo-sinfin" ? "Llegaste más lejos que nunca" : previa ? "Una medalla mejor en este nivel" : "Nivel terminado", mas, "club");
  } else if (!(prueba && typeof prueba === "object" && prueba.ab)) marcaJugadaClub(clave);
  apuntaRepeticion(d, prueba);
  const antes = new Set(previa ? deMarca(clave, Object.assign({ categoria: d.categoria }, previa)) : []);
  for (const id of deMarca(clave, d)) if (!antes.has(id)) celebra(clave, id);
};

/* Guarda un récord de club y, si sube a su dueño al podio de la
   modalidad, lo anuncia en Discord. La tabla se lee *antes* de escribir
   para saber de qué puesto venía; la de después no hace falta leerla,
   es la misma con la fila nueva. Solo se anuncia si la transacción
   escribió de verdad (otra pestaña pudo guardar una marca mejor) y si
   el puesto mejoró: repetir el segundo lugar con mejor tiempo no es
   noticia. El aviso nunca estorba al guardado. */
async function guardaConPodio(categoria, uid, dato, anunciar = true) {
  /* La Batalla ELO de Tetris se reescribe en cada partida, suba o baje: un
     podio que se pierde y se recupera cada dos partidas no es noticia, no
     paga y no va a la revisión de los administradores. */
  if (esEloClub(categoria)) return fb.guardarSolo(categoria, uid, dato);
  const antes = await fb.leerSolo(categoria).catch(() => null);
  const res = await fb.guardarSolo(categoria, uid, dato);
  if (!antes || !res || !res.committed) return res;
  const filas = conRecord(antes, uid, dato);
  const puesto = puestoSolo(filas, uid), previo = puestoSolo(antes, uid);
  /* Un récord que sube al podio de una tabla del club queda en la cola de
     los administradores (admin.js), que pueden ver su repetición y decidir
     si se queda. Una fila chica; la prueba ya está guardada aparte. */
  if (merecesRevision(categoria, puesto, previo) && dato.partida && !dato.con)   // `con`: Pro BoxHead en sala, no hay repetición que ver
    fb.apuntaRevision(categoria, uid, { p: dato.partida, pts: dato.puntos, t: dato.tiempo, l: puesto, n: dato.nombre })
      .catch(e => console.warn("[juegos] no se pudo apuntar la revisión", e));
  if (puesto >= 1 && puesto <= 3 && (!previo || puesto < previo)) {
    const sitio = antes.slice().sort(ordenSolo)[puesto - 1];
    const u = state.user || {};
    /* Quitarle el puesto a otra persona paga (500, 250 o 100), cada vez;
       llegar a un puesto que nadie tenía no. La regla de `podios` pide que
       el récord que se acaba de guardar sea el que nombra esta partida. */
    if (sitio && sitio.uid && sitio.uid !== uid && dato.partida && /^[-_A-Za-z0-9]{6,80}$/.test(dato.partida)) {
      fb.cobraPodio(uid, dato.partida, { c: categoria, p: puesto, q: sitio.uid }).then(() =>
        avisaMonedas(["", "👑", "🥈", "🥉"][puesto], `¡Le quitaste el puesto ${puesto} a ${sitio.nombre || "alguien"}!`, categoria.startsWith("yemas-zombis-") ? nombreZombis(categoria) : nombreCategoria(categoria), PODIO[puesto], "podio"),
        e => console.warn("[juegos] no se pudo cobrar el podio", e));
    }
    if (anunciar && !enPrueba(categoria.split("-")[1])) {
      const juego = categoria.split("-")[1];
      anunciaPodio({
        categoria, uid, nombre: dato.nombre || u.name, foto: fotoBreve(u.photo),
        puesto, antes: previo, filas,
        desbancado: sitio && sitio.uid !== uid ? sitio.nombre || "" : "",
        enlace: location.origin + location.pathname + "#solo/" + juego
      });
    }
  }
  return res;
}

/* Un récord del club ya verificado (verifica.js): primero su prueba, por
   su partida, y después la fila. La regla de `soloRanks` pide que la
   prueba exista; si las reglas nuevas aún no se publican, escribir la
   prueba falla con PERMISSION_DENIED y la fila se intenta igual (con las
   viejas, no la pide). Solo se escribe si mejora la marca guardada: una
   prueba por cada récord, no por cada partida. Se guarda en su forma
   compacta (`pruebaGuardable`), y en los juegos que guardan una sola
   (`UNA_PRUEBA`: PRO DEFENDER, cuyo récord cambia cada ronda) se borra la
   que sobra: la del récord anterior si la fila nueva quedó, o la recién
   escrita si otra pestaña guardó antes una mejor. Si las reglas aún no
   dejan borrarla, queda como antes. */
async function guardaClub(categoria, uid, dato, prueba) {
  const juego = juegoDeCategoria(categoria);
  if (juego) {
    const previa = await fb.leerSolo(categoria).then(f => f.find(x => x.uid === uid), () => null);
    /* Una racha diaria no pasa de la que cuenta `rachasClub`, que solo sube
       de a uno por día (club-datos.js: rachaClub). Si las reglas aún no la
       conocen, se sigue como antes. */
    if (esRachaClub(categoria)) {
      const sinReglas = e => { if (!/permission/i.test(String(e && (e.code || e.message)))) throw e; return undefined; };
      const prev = await fb.leerRachaClub(uid, categoria).catch(sinReglas);
      if (prev !== undefined) {
        const reg = rachaClub(prev, diaMonedas(), previa ? previa.puntos : 0);
        const escrita = reg ? await fb.apuntaRachaClub(uid, categoria, reg).then(() => true, sinReglas) : true;
        if (escrita) dato = Object.assign({}, dato, { puntos: Math.min(dato.puntos, (reg || prev).n) });
      }
    }
    /* El ELO no guarda la mejor marca sino la última: solo se salta si la
       fila ya va por esa partida o una posterior (otra pestaña la subió). */
    if (esEloClub(categoria) ? previa && previa.tiempo >= dato.tiempo
      : previa && (previa.puntos > dato.puntos || previa.puntos === dato.puntos && previa.tiempo <= dato.tiempo)) return { committed: false };
    await fb.guardarPruebaSolo(categoria, uid, dato.partida, VERIFICADORES[juego].PRUEBA, textoPrueba(pruebaGuardable(juego, prueba)) || "").catch(e => {
      if (!/permission/i.test(String(e && (e.code || e.message)))) throw e;
      /* Se sigue (un reintento de la misma partida ya la tiene escrita y la
         regla no deja reescribirla), pero queda dicho: si la fila también se
         rechaza, el aviso de «faltan publicar las reglas» viene de aquí. */
      console.warn("[club] la prueba no se pudo escribir", categoria, dato.partida, e && (e.code || e.message));
    });
    /* El ELO escribe una fila por partida: se queda solo la prueba de la última. */
    if (VERIFICADORES[juego].UNA_PRUEBA || esEloClub(categoria)) {
      const res = await guardaConPodio(categoria, uid, dato);
      // la fila que quedó (la transacción la trae, se haya escrito o no)
      const fila = res && res.snapshot && typeof res.snapshot.val === "function" ? res.snapshot.val() : null;
      const vigente = fila && fila.partida;
      for (const p of new Set([previa && previa.partida, dato.partida]))
        if (p && vigente && p !== vigente) fb.borraPruebaSolo(categoria, uid, p).catch(e => console.warn("[juegos] no se pudo borrar la prueba que sobra", e));
      return res;
    }
  }
  return guardaConPodio(categoria, uid, dato);
}
/* Una partida que el verificador rechazó: el aviso para los
   administradores y, si es trampa de verdad (castigo.js: `esTrampa`, solo
   lo que se acaba de jugar), el pantallazo y la retención. Un invitado
   nunca llega aquí: no se verifica lo que no se guarda. */
const sospechaClub = s => {
  if (!state.user) return Promise.resolve();
  const uid = state.user.uid;
  if (esTrampa(s)) castiga(s, { uid, escribe: () => fb.ponCastigo(uid) });
  return fb.reportaSospecha(uid, s);
};

/* PRO HERO (hero.js): la cuenta y lo que la página ya hace para el club
   (guardar con prueba, apuntar la partida, celebrar el logro, avisar a los
   administradores), para el juego solo y para la sala. */
ponHero({ fb, usuario: () => state.user, nombreVivo, guardaClub, marcaJugadaClub, celebra, sospecha: sospechaClub,
  datos: datosPerfil, esAdmin: () => state.admin === true, ir });

/* ---------- el medidor de descarga (consumo.js) ----------
   Cuánto bajó de la base este navegador y esta cuenta hoy. Lo raro va a
   `sospechas/<uid>` (una vez por día y tipo); en el tope se corta la
   conexión y la página queda tapada hasta la medianoche de Chile. */
const MOTIVO_CONSUMO = {
  dia: e => `Descarga inusual: ${enMB(e.total)} MB de la base en el día (aviso desde ${enMB(e.limites.aviso)} MB).`,
  rafaga: e => `Ráfaga de descarga: ${enMB(e.rafaga)} MB en ${Math.round(e.limites.ventana / 60000)} min en una pestaña.`,
  tope: e => `Llegó al tope diario de descarga: ${enMB(e.total)} MB (tope ${enMB(e.limites.tope)} MB). Se cortó la conexión.`
};
let marcasConsumo = [], envioConsumo = Promise.resolve(), offConsumo = null;
let apuntadoConsumo = 0, apunteConsumoAt = 0, cortadoConsumo = false;
const medidor = crearMedidor({
  alMarca: (tipo, e) => { marcasConsumo.push({ tipo, e }); vaciaMarcasConsumo(); },
  alTope: e => { cortaPorConsumo(e); }
});
alDescargar(n => medidor.cuenta(n));
/* Las marcas que llegan antes de saber de quién es la sesión esperan. */
function vaciaMarcasConsumo() {
  if (!state.user || !marcasConsumo.length) return envioConsumo;
  const uid = state.user.uid, van = marcasConsumo;
  marcasConsumo = [];
  envioConsumo = Promise.all(van.map(({ tipo, e }) => fb.reportaSospecha(uid, {
    c: "red-descarga", m: MOTIVO_CONSUMO[tipo](e), p: enMB(e.total), t: enMB(e.rafaga), d: tipo
  }).catch(err => console.warn("[consumo]", err))));
  return envioConsumo;
}
function apuntaConsumo(e, forzado) {
  if (!state.user || !e.mios) return Promise.resolve();
  const t = Date.now();
  if (!forzado && (e.mios - apuntadoConsumo < 256 * 1024 || t - apunteConsumoAt < 30000)) return Promise.resolve();
  apuntadoConsumo = e.mios; apunteConsumoAt = t;
  return fb.apuntaConsumo(state.user.uid, e.dia, e.pestaña, e.mios).catch(err => console.warn("[consumo]", err));
}
function tickConsumo() {
  const e = medidor.tick();
  /* Pasó la medianoche con la página cortada: se vuelve a empezar. */
  if (cortadoConsumo && !e.cortado) { location.reload(); return; }
  if (!e.cortado) apuntaConsumo(e, false);
}
async function cortaPorConsumo(e) {
  cortadoConsumo = true;
  /* Primero el aviso y lo bajado, para que lleguen antes de cortar (a lo
     más cuatro segundos: sin red, se corta igual). */
  if (state.user) await Promise.race([Promise.all([vaciaMarcasConsumo(), apuntaConsumo(e, true)]), new Promise(r => setTimeout(r, 4000))]);
  try { fb.desconecta(); } catch (err) { console.warn("[consumo]", err); }
  pintaTopeConsumo(e);
}
/* ---------- la pestaña escondida se duerme ----------
   Escondida, una pestaña sigue recibiendo cada cambio de lo que escucha:
   cada apuesta del casino de cualquiera, cada mensaje, cada sobre. Tras
   OCULTA_MS escondida en una vista donde nada espera a la red, se
   desconecta (`goOffline`), y al volver se reconecta. El SDK vuelve a pedir
   cada escucha con el hash de lo que ya tiene y el servidor reenvía entero
   solo el nodo que cambió, así que esto conviene desde el cierre de la
   economía (juegos/cierre.js), que dejó chicos los nodos que cambian. No en
   una sala, el club, el casino ni el panel: ahí la pestaña escondida
   trabaja (el turno, una partida, un vuelo del avión, un cierre) o un
   `onDisconnect` borraría algo (la sala que espera a su anfitrión). */
const OCULTA_MS = 10 * 60 * 1000;
const VISTAS_DORMIBLES = new Set(["vestibulo", "ranks", "logros", "monedas", "perfil", "cartas", "mercado", "mascotas"]);
let dormida = false, sueno = 0;
function duerme() {
  if (!document.hidden || dormida || cortadoConsumo || cancelarLimpieza || !VISTAS_DORMIBLES.has(state.vista)) return;
  dormida = true;
  try { fb.desconecta(); } catch (e) { console.warn("[juegos] dormir", e); }
}
document.addEventListener("visibilitychange", () => {
  clearTimeout(sueno);
  if (document.hidden) { sueno = setTimeout(duerme, OCULTA_MS); return; }
  if (!dormida || cortadoConsumo) return;
  dormida = false;
  try { fb.reconecta(); } catch (e) { console.warn("[juegos] despertar", e); }
});

/* ---------- la versión mínima ----------
   Una pestaña abierta con un juegos-app.js viejo sigue corriendo ese código
   hasta que se recarga: el sello `?v=` solo vale para las cargas nuevas.
   Cuando un cambio de datos lo exige (el cierre de la economía: el código
   viejo no lo conoce y vería saldos sin la historia archivada, y dejaría
   gastar lo que no hay), un administrador pone `juegosVersion/min` y estas
   pestañas se tapan. Si nadie la mira se recarga sola, una vez por versión
   (`sessionStorage`): Pages puede servir un rato el HTML viejo, y sin el
   tope se recargaría en bucle. */
let offVersion = null;
const SELLO = /^[0-9]{12}$/;
function revisaVersion(min) {
  if (!SELLO.test(VER) || typeof min !== "string" || !SELLO.test(min) || VER >= min) return;
  let ya = "";
  try { ya = sessionStorage.getItem("jg.recargaPor") || ""; } catch (e) { /* nada */ }
  if (document.hidden && ya !== min) {
    try { sessionStorage.setItem("jg.recargaPor", min); } catch (e) { /* nada */ }
    location.reload();
    return;
  }
  if (document.getElementById("jgVersionVieja")) return;
  const capa = document.createElement("div");
  capa.id = "jgVersionVieja";
  capa.className = "jg-fin-capa";
  capa.style.zIndex = "96";
  capa.innerHTML = `<div class="jg-fin jg-fin-empate" role="alertdialog" aria-modal="true">
    <div class="jg-fin-cara">🔄</div>
    <div class="jg-fin-t">Hay una versión nueva de Juegos</div>
    <div class="jg-fin-sub">Esta pestaña tiene una versión vieja y ya no puede mostrar bien tus monedas ni tus cartas.</div>
    <button type="button" class="btn" data-recarga>Recargar la página</button>
  </div>`;
  capa.querySelector("[data-recarga]").onclick = () => location.reload();
  document.body.appendChild(capa);
}
/* El sello de esta pestaña, si es de la página publicada: desde el
   servidor local (otro sello, más nuevo) exigirlo taparía a todo el sitio. */
const VER_PUBLICA = SELLO.test(VER) && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname) ? VER : "";
/* ¿Corre esta pestaña el juegos-app.js que está publicado ahora? Lo pide
   quien va a escribir un cierre de la economía: ese cierre es lo que el
   código de la pestaña aceptó, y queda así para siempre. En diciembre de
   2026 una pestaña abierta desde antes de la tienda de Navidad cerró sin
   conocerla, y las compras y regalos de Navidad de antes de ese cierre
   quedaron escritos sin valer (monedas.js, `perdida`, los rehace). Se lee
   juegos.html sin caché y se compara su sello. Desde el servidor local
   (sin sello publicado) no se comprueba; si no se puede leer, no está al
   día: mejor no cerrar que cerrar con código viejo. */
async function codigoAlDia() {
  if (!VER_PUBLICA) return true;
  try {
    const r = await fetch(`juegos.html?al-dia=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return false;
    const m = /juegos-app\.js\?v=([0-9]{12})/.exec(await r.text());
    return !!m && m[1] <= VER_PUBLICA;
  } catch (e) { return false; }
}

function pintaTopeConsumo(e) {
  if (document.getElementById("jgTopeDatos")) return;
  const capa = document.createElement("div");
  capa.id = "jgTopeDatos";
  capa.className = "jg-fin-capa";
  capa.style.zIndex = "95";
  capa.innerHTML = `<div class="jg-fin jg-fin-empate" role="alertdialog" aria-modal="true">
    <div class="jg-fin-cara">📶</div>
    <div class="jg-fin-t">Llegaste al límite de datos de hoy</div>
    <div class="jg-fin-sub">Hoy esta cuenta bajó ${enMB(e.total)} MB de la base de datos de Juegos, y el máximo es ${enMB(e.limites.tope)} MB por jugador al día.</div>
    <div class="jg-fin-m">El sitio comparte un cupo diario entre todos; el tope es para que nadie lo agote. Se libera a medianoche (hora de Chile). Los juegos que ya estaban abiertos dejan de guardar.</div>
  </div>`;
  document.body.appendChild(capa);
}

function armazon() {
  const h = $("pantalla");
  if (state.vista !== "partida") ponInmersivo(false);
  quitaOfreceGuardar();
  quitaNombreInvitado();
  quitaInstalar();
  /* Como invitado, lo que lee o escribe la base (una partida, la
     clasificación, los sobres…) se cambia por una puerta que lo explica. */
  const motivo = !state.invitado ? null : MOTIVO_CUENTA[state.vista] ||
    /* Y de los juegos de un jugador, PRO HERO y Tenkaichi 3 (`rutaLibre`):
       una ruta escrita a mano también da con la puerta. */
    (state.vista.startsWith("solo-") && !rutaLibre(state.vista.slice(5)) ? MOTIVO_CUENTA.solo : null);
  /* sortEm es solo el juego: el iframe ocupa la ventana, sin la cabecera
     del sitio ni la barra de juegos individuales. */
  document.documentElement.classList.toggle("jg-sortem", state.vista === "solo-sortem");
  /* PRO HERO también ocupa la ventana: es un juego de pantalla completa con su propio menú. */
  document.documentElement.classList.toggle("jg-hero", state.vista === "solo-hero" && !motivo);
  /* BT3 «un jugador» también: la página del juego, en un marco de Juegos para que tenga la sesión (disco privado). */
  document.documentElement.classList.toggle("jg-bt3solo", state.vista === "solo-bt3" && !motivo);
  /* Mario Kart Wii «un jugador» igual: su página con el menú de inicio «JloKart Wii», solo para la lista de amigos. */
  document.documentElement.classList.toggle("jg-mkwsolo", state.vista === "solo-mkw" && !motivo);
  document.documentElement.classList.toggle("jg-prodrop", state.vista === "cartas" && !motivo);
  /* Mascotas también ocupa la ventana entera: su iframe trae su propia barra. */
  document.documentElement.classList.toggle("jg-mascotas", state.vista === "mascotas" && !motivo);
  /* Pro Kingdoms también: su iframe trae su barra, con «← Juegos» y el volumen. */
  document.documentElement.classList.toggle("jg-prokingdoms", state.vista === "prokingdoms" && !motivo);
  h.closest("main").classList.toggle("jg-ancho", !motivo && (state.vista === "partida" || state.vista === "lienzo" || state.vista.startsWith("solo-")));
  if (motivo) { h.innerHTML = puertaHtml(motivo); return; }
  const u = state.user;
  if (state.vista === "solo-hero") {
    /* PRO HERO no es un iframe del club: tiene su propio cartero (hero.js),
       que verifica cada canción y guarda estrellas, top y monedas. */
    h.innerHTML = "";
    individual = crearHero({ volver: () => ir(""), enLinea: () => { ir(""); setTimeout(() => salon.abre && salon.abre("hero"), 50); } });
    individual.montar(h);
    return;
  }
  if (state.vista === "solo-bt3") {
    h.innerHTML = "";
    individual = crearBt3Solo({ volver: () => ir("") });
    individual.montar(h);
    return;
  }
  if (state.vista === "solo-mkw") {
    /* Su Multiplayer → Online abre las salas de Mario Kart (salón), como «En línea» de PRO HERO. */
    h.innerHTML = "";
    individual = crearMkwSolo({ volver: () => ir(""), enLinea: () => { ir(""); setTimeout(() => salon.abre && salon.abre("mkw"), 50); } });
    individual.montar(h);
    return;
  }
  if (state.vista === "solo-frontera") {
    /* La Frontera Batalla no es un iframe del club: es la pantalla de
       Pokémon en modo local, con sus propias rachas. Como invitado juega
       igual, con el usuario `INVITADO`, y no escribe nada fuera. */
    h.innerHTML = "";
    individual = crearFrontera({ usuario: u || invitadoConNombre(), guardar: guardaClub, reportaSospecha: sospechaClub, watch: fb.watchSolo, volver: () => ir(""),
      partida: u ? { leer: () => fb.leerPartidaClub(u.uid, "frontera"), guardar: (d, at) => fb.guardarPartidaClub(u.uid, "frontera", d, at) } : null,
      alResultado: u ? lista => { marcaJugadaClub("frontera");
        for (const { d, previa } of lista || []) {
          const antes = new Set(previa ? deMarca("frontera", Object.assign({ categoria: d.categoria }, previa)) : []);
          for (const id of deMarca("frontera", d)) if (!antes.has(id)) celebra("frontera", id);
        } } : undefined });
    individual.montar(h);
    if (!u) { evento("jg_invitado_abre", { juego: "frontera" }); pideNombreInvitado(); }
    return;
  }
  if (state.vista.startsWith("solo-")) {
    const juego = state.vista.slice(5);
    if (enPrueba(juego)) { const p = pruebaCerrada(); if (p) { h.innerHTML = p; return; } }
    const clave = claveClub(juego);
    /* Sin cuenta (`usuario: null`) el club juega en modo invitado: ni
       clasificación, ni partida a medias en la nube, ni logros. */
    /* Los destacados del invitado (`DE_INVITADO`): sin cuenta, su marca queda
       pendiente y se le ofrece guardarla; con la cuenta recién estrenada en
       esta pestaña, el juego adopta la partida a medias que dejó. */
    const deInv = DE_INVITADO.has(juego);
    if (!u) evento("jg_invitado_abre", { juego });
    individual = crearSolo({ juego, usuario: u, guardar: guardaClub, reportaSospecha: sospechaClub, watch: fb.watchSolo, volver: () => ir(""), nombreDe: nombreVivo,
      alInvitado: !u && deInv ? (d, mejoro) => { evento("jg_invitado_partida", { juego, categoria: d.categoria, mejoro: mejoro ? 1 : 0 }); if (mejoro) ofreceGuardar(juego, d); } : undefined, deInvitado: !!u && deInv && vinoDeInvitado(),
      partida: u ? { leer: () => fb.leerPartidaClub(u.uid, juego), guardar: (d, at) => fb.guardarPartidaClub(u.uid, juego, d, at),
        guardarSi: (d, at, w, base, forzar) => fb.guardarPartidaClubSi(u.uid, juego, d, at, w, base, forzar) } : null,
      /* El fantasma de Metro Rush: la tabla de la categoría y la prueba de su n.º 1, por clave (solo/club.js). */
      rockero: u ? () => rockeroDe(u.uid) : null,   // PRO TENIS: sales con tu rockero de la Batalla de Rock
      fantasma: u ? { leerTabla: cat => fb.leerSolo(cat), leerPrueba: (cat, uid, p) => fb.leerPruebaSolo(cat, uid, p) } : null,
      /* Un logro que el juego detecta en vivo (Metro Rush: «Cazafantasmas»): una vez, como los de sala. */
      logro: u ? id => misLogros(clave, u.uid).then(ya => { if (ya.has(id)) return; ya.add(id);
        fb.otorgarLogro(clave, u.uid, id).then(() => celebra(clave, id), e => console.warn("[juegos] no se pudo guardar el logro", id, e)); }) : null,
      /* Un logro individual sale de la marca: se celebra el que esta
         partida da y la mejor marca guardada no daba ya. */
      /* ¿Administrador? (state.admin se lee una vez por sesión y puede no haber llegado aún.) */
      esAdmin: u ? () => (state.admin === null || state.admin === undefined ? fb.esAdminJuegos(u.uid) : !!state.admin) : null,
      /* Cada partida terminada: lo que lleva la visita, el aviso al invitado
         que no guarda nada y el reto que llegó por enlace. */
      alTerminar: d => {
        const mejoro = anotaVisita(clave, d);
        if (!state.user) evento("jg_invitado_resultado", { juego: clave, categoria: d.categoria, mejoro: mejoro ? 1 : 0 });
        if (retoActivo && superaReto(d, retoActivo)) { avisaRetoGanado(clave, d); return; }
        if (!state.user && !deInv) avisaPerdido(clave, d, mejoro);
      },
      alResultado: u ? alResultadoClub(clave) : undefined });
    individual.montar(h);
    /* La barra de arriba sale del mismo catálogo que el salón, así que un
       juego nuevo del club aparece aquí sin tocar esta línea. */
    const club = SOLOS.filter(x => x.tipo === "club" && (!x.beta || x.ruta === "#solo/" + juego)), este = club.find(x => x.ruta === "#solo/" + juego) || {};
    const corto = { minas: "Buscaminas", snake: "Snake", sopa: "Sopa", sudoku: "Sudoku", frontera: "Frontera", ajedrezclub: "Ajedrez" };
    const barra = document.createElement("div");
    barra.className = "jg-solo-barra";
    barra.innerHTML = `<a class="btn2" href="#">← Juegos</a><div class="jg-solo-titulo"><small>${este.ranking === false ? "DE 1 A 8 EN EL MISMO TECLADO · SIN RANKING" : state.invitado ? `UN JUGADOR · <span data-con-nombre-inv${nombreInvitado() ? "" : " hidden"}><span data-nombre-inv translate="no">${escapeHtml(nombreInvitado())}</span> · </span>MODO INVITADO, NO SE GUARDA` : "UN JUGADOR · RANKING POR MODALIDAD"}</small><strong>${escapeHtml(este.nombre || juego)}</strong></div>` +
      (state.invitado ? '<button class="btn jg-solo-entrar" type="button" data-login>Iniciar sesión</button>' : "") +
      `<nav aria-label="Juegos individuales">${club.map(x => `<a class="btn2${x === este ? " on" : ""}" href="${x.ruta}">${escapeHtml(corto[x.id] || x.nombre)}</a>`).join("")}` +
      `<button class="btn2" type="button" data-reglas-solo>📖 Reglas</button>` +
      (este.ranking === false ? "" : `<button class="btn2" type="button" data-reto-de="${escapeHtml(clave)}" title="Comparte tu mejor marca de hoy">📣 Retar a un amigo</button>`) + `<button class="btn2" type="button" data-pantalla-cel>⛶</button></nav>`;
    pintaPantalla(barra.querySelector("[data-pantalla-cel]"));
    barra.querySelector("[data-pantalla-cel]").onclick = alternaPantalla;
    barra.querySelector("[data-reglas-solo]").onclick = () => abreReglas(clave);
    h.insertBefore(barra, h.firstChild);
    /* En los destacados, el invitado lo lee antes de jugar, no solo al perder. */
    if (state.invitado && deInv) {
      const tira = document.createElement("p");
      tira.className = "jg-inv-tira";
      tira.setAttribute("role", "note");
      tira.innerHTML = '<span><b>Juegas como invitado:</b> tu puntaje y tu partida no se guardan. Inicia sesión cuando quieras, también después de perder, y los guardamos.</span><button class="btn" type="button" data-login data-origen="franja-invitado">Iniciar sesión</button>';
      barra.after(tira);
    }
    const reto = franjaReto(clave);
    if (reto) (h.querySelector(".jg-inv-tira") || barra).after(reto);
    if (state.invitado) pideNombreInvitado();
    return;
  }
  if (state.vista === "perfil") {
    h.innerHTML = "";
    paginaPerfil = crearPaginaPerfil({ uid: state.perfilUid, ctx: ctxPerfil });
    paginaPerfil.montar(h);
    return;
  }
  if (state.vista === "logros") {
    h.innerHTML = "";
    logrosVista = crearLogros({ uid: state.user.uid, watchLogros: fb.watchLogros, perfil: perfilDe, icono: ICONO_TODOS,
      orden: () => ordenPopular([...Object.keys(JUEGOS), ...CLUBES]).filter(k => k !== "bt3" || bt3Visible()).filter(k => !enPrueba(k.replace(/^club-/, ""))),
      ocultos: () => [...(bt3Visible() ? [] : ["bt3", "mkw"]), ...EN_PRUEBA]
        .map(k => ({ "club-tenis": "tenisclub", "club-minas": "minas", "club-snake": "snake", "club-snaketd": "snaketd", "club-filo": "filo", "club-tetris": "tetrisclub", "club-sortem": "sortem", "club-bbtan": "bbtan", "club-sopa": "sopa", "club-electro": "electro", "club-integral": "integral", "club-frontera": "frontera", "club-sudoku": "sudoku", "club-fanal": "fanal", "club-atasco": "atasco", "club-aleteo": "aleteo", "club-dosmil": "dosmil", "club-trigon": "trigon", "club-typerace": "typeraceclub", "club-protiles": "protiles", "club-pokelike": "pokelike", "club-metrorush": "metrorush", "club-tulones": "tulones", "club-hero": "hero", "club-prodefender": "prodefender", "club-eclipse": "eclipse", "club-propac": "propac", "club-boxhead": "boxheadclub", "club-ajedrez": "ajedrezclub" })[k] || k) });
    logrosVista.montar(h);
    return;
  }
  if (state.vista === "cartas") {
    h.innerHTML = "";
    prodropVista = crearProdrop({ usuario: state.user, datos: datosPerfil, perfil: perfilDe, fb, volver: () => ir(""), ir, abrir: state.perfilUid,
      /* `ligero`: solo lo que ya se bajó (la libreta de vecinos lista a
         todos, y abrir la escucha del perfil de cada uno bajaba sus fotos). */
      quien: (u, ligero) => quien(u, ligero ? perfiles.get(u) : perfilDe(u), null, { nombre: nombreEnDatos(u, datosP || {}), foto: fotoEnDatos(u, datosP) }, colorForUid) });
    prodropVista.montar(h);
    return;
  }
  if (state.vista === "mercado") {
    h.innerHTML = "";
    mercadoVista = crearMercado({ usuario: state.user, datos: datosPerfil, fb, ir, marcoDe: marcoDeUid, juego: state.perfilUid,
      /* `ligero`: solo lo que ya se bajó (la libreta de vecinos lista a
         todos, y abrir la escucha del perfil de cada uno bajaba sus fotos). */
      quien: (u, ligero) => quien(u, ligero ? perfiles.get(u) : perfilDe(u), null, { nombre: nombreEnDatos(u, datosP || {}), foto: fotoEnDatos(u, datosP) }, colorForUid) });
    mercadoVista.montar(h);
    return;
  }
  if (state.vista === "mascotas") {
    h.innerHTML = "";
    mascotasVista = crearMascotas({ usuario: state.user, datos: datosPerfil, fb, volver: () => ir(""), ir,
      alGuardar: (k, est) => mascotasPerfil.pon(state.user.uid, k, est),
      /* `ligero`: solo lo que ya se bajó (la libreta de vecinos lista a
         todos, y abrir la escucha del perfil de cada uno bajaba sus fotos). */
      quien: (u, ligero) => quien(u, ligero ? perfiles.get(u) : perfilDe(u), null, { nombre: nombreEnDatos(u, datosP || {}), foto: fotoEnDatos(u, datosP) }, colorForUid) });
    mascotasVista.montar(h);
    return;
  }
  if (state.vista === "prokingdoms") {
    /* Pro Kingdoms: de todos los que tienen cuenta desde el 2026-11-11 (antes,
       solo de los beta testers). Un juego que vuelva a salir a prueba mira
       `state.beta` aquí, en su ruta. */
    h.innerHTML = "";
    const yoPk = state.user.uid;
    datosPerfil(nadaPk); // el saldo para el Pase del Reino (la misma escucha de toda la sesión)
    proKingdomsVista = crearProKingdoms({ usuario: state.user, volver: () => ir(""),
      saldo: () => datosP && datosP.completo ? monedasDe(yoPk, datosP).saldo : null,
      yaTiene: n => !!(datosP && datosP.pkPase && datosP.pkPase[yoPk] && datosP.pkPase[yoPk][n]),
      comprarPase: (n, p) => fb.comprarPase(yoPk, n, p),
      /* Los reportes del juego (🐞): ¿es admin? decide quién descarga y borra. */
      esAdmin: () => (state.admin === null || state.admin === undefined ? fb.esAdminJuegos(yoPk) : Promise.resolve(!!state.admin)) });
    proKingdomsVista.montar(h);
    return;
  }
  if (state.vista === "lienzo") {
    /* El Lienzo (juegos/lienzo/): el r/place del salón. */
    h.innerHTML = "";
    lienzoVista = crearLienzo({ fb, usuario: () => state.user ? { uid: state.user.uid, name: state.user.name } : null,
      esAdmin: () => (state.admin === null || state.admin === undefined ? fb.esAdminJuegos(state.user.uid) : !!state.admin),
      nombre: u => { const p = mezcla({ nombre: (datosP && nombreEnDatos(u, datosP)) || (state.user && u === state.user.uid ? state.user.name : "") }, perfilDe(u)); return (p && p.nombre) || "Jugador"; },
      volver: () => ir(""), suena, silenciado, silenciar: v => { silenciar(v); pintaSonido(); } });
    lienzoVista.montar(h);
    return;
  }
  if (state.vista === "admin") {
    /* El panel de administración (admin.js). Las reglas vuelven a
       comprobar cada escritura; esto solo evita enseñarlo a quien no es. */
    if (!state.user || !state.admin) {
      h.innerHTML = `<section class="jg-adm"><p class="jg-nada">${state.user && state.admin === null ? "Comprobando permisos…" : "Esta página es solo para administradores."}</p></section>`;
      return;
    }
    h.innerHTML = "";
    adminVista = crearAdmin({ uid: state.user.uid, fb, datos: datosPerfil, ahora: fb.ahora, ver: VER_PUBLICA, codigoAlDia,
      nombre: u => (datosP && nombreEnDatos(u, datosP)) || "",
      amigos: { lista: listaAmigosBt3, cambia: cambiaAmigoBt3 } });   // la lista del disco privado (bt3-amigos.js)
    adminVista.montar(h);
    return;
  }
  if (state.vista === "casino") {
    /* El casino (juegos/casino.js): el mismo montaje vale para el menú y
       para cada juego, que se cambian sin rehacer la vista. */
    h.innerHTML = "";
    casinoVista = crearCasino({ uid: state.user.uid, fb, datos: datosPerfil, ahora: fb.ahora,
      nombreDe: u => (perfilDe(u) && perfilDe(u).nombre) || (datosP && nombreEnDatos(u, datosP)) || "Alguien",
      ir: juego => ir(juego ? "#casino/" + juego : "#casino"), salir: () => ir("") });
    casinoVista.montar(h, state.perfilUid);
    return;
  }
  if (state.vista === "monedas") {
    h.innerHTML = "";
    monedasVista = crearMonedas({ uid: state.user.uid, datos: datosPerfil, perfil: perfilDe, colorDe: colorForUid });
    monedasVista.montar(h);
    return;
  }
  if (state.vista === "ranks") {
    h.innerHTML = "";
    ranks = crearRanks({ uid: state.user.uid, watchRanks: fb.watchRanks, watchSolo: fb.watchSolo, watchTodos: fb.watchRanksTodos,
      perfil: perfilDe, colorDe: colorForUid, icono: Object.assign({ prodrop: "🃏" }, ICONO_TODOS), orden: () => ordenPopular(Object.keys(JUEGOS)).filter(salonVe).filter(k => k !== "bt3" || bt3Visible()).filter(k => k !== "mkw" || bt3Visible()),
      datos: datosPerfil, quien: u => quien(u, perfilDe(u), null, { nombre: datosP ? nombreEnDatos(u, datosP) : "", foto: fotoEnDatos(u, datosP) }, colorForUid),
      /* Un administrador borra desde la propia tabla el récord que le
         parece sospechoso, sin pasar por la cola del panel. La regla
         vuelve a mirar que lo sea. */
      esAdmin: () => !!state.admin, vetado: fb.estaVetado, watchVetados: fb.watchVetados,
      borraRecord: (c, u, p) => fb.borraRecord(c, u, p, !!repDe(c)),
      /* Mario Kart Wii: los récords de tiempo por pista (juegos/mkw-records.js), solo si el juego se ve. */
      ...(bt3Visible() ? { watchMkwRecords: fb.watchMkwRecords, pistasMkw, fantasmaMkw } : {}) });
    ranks.montar(h);
    return;
  }
  if (state.vista === "partida") {
    h.innerHTML = `
      <div class="jg-cab">
        <button class="btn2" id="jgVolver" title="Volver al vestíbulo">←<span class="jg-cab-txt"> Vestíbulo</span></button>
        <b id="jgTitulo"></b>
        <span class="grow"></span>
        <span id="jgQuienes" class="jg-quienes"></span>
        <button class="btn2" id="jgReglas" title="Cómo se juega">📖<span class="jg-cab-txt"> Reglas</span></button>
        <button class="btn2 jg-cab-chat" id="jgCabChat" type="button" title="Chat de la sala" aria-label="Chat de la sala">💬</button>
        <button class="btn2 jg-cab-chat${iconoSonido() === "🔇" ? " mudo" : ""}" id="jgCabSon" type="button" title="Sonido y volumen" aria-label="Sonido y volumen">${iconoSonido()}</button>
        <button class="btn2" id="jgAbandonar" style="display:none" title="Abandonar" aria-label="Abandonar">Abandonar</button>
        <button class="btn2 jg-inm-btn" id="jgInm" type="button"></button>
      </div>
      <div class="jg-partida-layout"><div class="jg-partida-juego">
      <div id="jgMirando"></div>
      <div id="jgInvita"></div>
      <div id="jgHost"></div>
      <div id="jgRevancha" aria-live="polite"></div>
      <div id="jgFin"></div>
      </div><section class="jg-chat" id="jgChat" aria-label="Chat de la partida">
        <header><h2>Chat de la sala</h2><small>lo leen jugadores y espectadores</small></header>
        <div class="jg-chat-lista" id="jgChatLista" aria-live="polite" translate="no"></div>
        <button class="jg-chat-abre" id="jgChatAbre" type="button" title="Escribir en el chat (Intro)" aria-label="Escribir en el chat">💬</button>
        <form class="jg-chat-form" id="jgChatForm" autocomplete="off">
          <input class="inp" id="jgChatTxt" maxlength="${fb.CHAT_LARGO}" placeholder="Escribe algo…">
          <button class="btn" id="jgChatBtn">Enviar</button>
        </form>
      </section></div>`;
    $("jgVolver").onclick = salirDeLaPartida;
    $("jgAbandonar").onclick = abandonar;
    /* Las reglas se abren en la versión de esta sala: quien entra a un
       Sin piedad no tiene por qué leer primero las del clásico. */
    $("jgReglas").onclick = () => {
      const p = state.partida;
      if (!p || !tieneReglas(p.juego)) return;
      abreReglas(p.juego, { modo: modoReglas(p.juego, p), nombre: JUEGOS[p.juego].nombre });
    };
    $("jgChatForm").onsubmit = async ev => {
      ev.preventDefault();
      const campo = $("jgChatTxt"), texto = campo.value.trim();
      if (!texto || !state.pid) return;
      campo.value = "";
      const ok = await fb.mandaChat(state.pid, { uid: state.user.uid, nombre: state.user.name }, texto);
      /* Lo que no salió se devuelve al campo: perder una frase escrita
         porque las reglas no están publicadas es peor que no mandarla. */
      if (!ok && !campo.value) { campo.value = texto; avisa(Object.assign(new Error("PERMISSION_DENIED"), { code: "PERMISSION_DENIED" })); }
      /* En pantalla completa se escribe y se vuelve al juego, como en
         cualquier juego con chat: el campo abierto taparía el tablero. */
      else if (ok && enInmersivo()) chatAbierto(false);
    };
    /* Un juego que sabe ponerse él solo a pantalla completa (Yemas pone
       su marco, y así no queda nada de la página alrededor) lo hace; el
       resto usa el modo inmersivo de la sala. */
    $("jgInm").onclick = () => {
      if (document.documentElement.classList.contains("jg-cel-sala")) { alternaPantalla(); return; }
      if (!enInmersivo() && modulo && modulo.pantallaCompleta && modulo.pantallaCompleta()) return;
      ponInmersivo(!enInmersivo());
    };
    $("jgChatAbre").onclick = () => chatAbierto(true);
    /* El 💬 de la barra del celular: en partida abre el chat encima; en la espera, baja hasta él. */
    $("jgCabChat").onclick = () => {
      chatVistos = chatMsgs.length; pintaCabChat();
      if (enInmersivo()) chatAbierto(!$("jgChat").classList.contains("abierto"));
      else { $("jgChat").scrollIntoView({ behavior: "smooth", block: "end" }); $("jgChatTxt").focus({ preventScroll: true }); }
    };
    $("jgCabSon").onclick = () => abreSonido($("jgCabSon"), pintaSonido);
    chatVistos = -1;
    /* El campo se cierra solo al perder el foco vacío; con algo escrito
       se queda, que es texto que alguien quería mandar. */
    $("jgChat").addEventListener("focusout", () => setTimeout(() => {
      const c = $("jgChat");
      if (c && enInmersivo() && !c.contains(document.activeElement) && !$("jgChatTxt").value) chatAbierto(false);
    }, 120));
    pintaInmersivo();
    pidMontado = "";
    chatFirma = "";
    pintaChat();
    return;
  }
  /* El salón, de arriba abajo y pensado primero para el móvil:
       1. el saludo según la hora y las novedades, un banner que pasa solo y
          que ningún modo esconde; debajo, la temporada si la hay;
       2. la barra de modo (Todos · 1 jugador · Multijugador), que se queda
          pegada arriba al hacer scroll;
       3. el aviso del invitado, si lo es;
       4. «Para jugar solo», un carrusel justo a la entrada: antes estaban
          al final del catálogo y nadie los veía;
       5. las salas (abiertas, tuyas, en juego), en su columna;
       6. «Multijugador», con su insignia de grupo y sus filtros;
       7. los últimos tops del club y la tira de drops de PRODROP.
     En pantalla ancha la columna de salas va a la derecha y pegajosa, y
     baja hasta el final del salón: si acababa en «Multijugador», al hacer
     scroll se quedaba pegada encima de los tops y de los drops, porque
     Chrome no la sujeta a su área de la rejilla sino a la rejilla entera.
     En el móvil cae entre el carrusel de un jugador y el catálogo
     multijugador, donde se busca una sala. */
  /* La cinta de la temporada y la tienda de Navidad van en una sola pieza
     (`.jg-nv-junto`): la cinta queda como la franja de arriba de la tienda,
     con el regalo y «Apagar decoración». Eran dos tarjetas seguidas que
     empujaban los juegos casi una pantalla hacia abajo (dic 2026). */
  const navidadJunta = () => {
    const cinta = navidadHtml(), tienda = tiraTiendaNvHtml(Object.assign({}, yoTienda() || {}));
    return cinta && tienda ? `<div class="jg-nv-junto">${cinta}${tienda}</div>` : cinta + tienda;
  };
  const inv = state.invitado;
  const nombre = u ? String(u.name || "").split(" ")[0] : "";
  const nomInv = inv ? nombreInvitado() : "";
  h.innerHTML = `
    <div class="jg-sal${inv ? " jg-sal-inv" : ""}" id="vesSalon" data-modo="${modoVes}">
      <header class="jg-sal-intro">
        <h1><span>${saludoDe(new Date().getHours())}</span>${nombre ? `, <span translate="no">${escapeHtml(nombre)}</span>` : inv ? `<span data-con-nombre-inv${nomInv ? "" : " hidden"}>, <span data-nombre-inv translate="no">${escapeHtml(nomInv)}</span></span>` : ""}. <span class="jg-sal-preg">¿A qué jugamos?</span></h1>
      </header>
      ${novedadesHtml()}
      <div class="jg-sal-temporada">
        ${halloweenHtml()}
        ${tiraTiendaHtml(Object.assign({}, yoTienda() || {}))}
        ${navidadJunta()}
      </div>
      <nav class="jg-modos" aria-label="Qué juegos mostrar">
        <div class="jg-modos-sel" role="group" aria-label="Modo de juego">
          <button type="button" data-modo-ves="todos">Todos <b id="vesNTodos"></b></button>
          <button type="button" data-modo-ves="solo"><span class="jg-modos-ico m-solo" aria-hidden="true">${ICONO_SOLO}</span><span class="mo-l">1 jugador</span><span class="mo-c">Solo</span> <b id="vesNSolo"></b></button>
          <button type="button" data-modo-ves="multi"><span class="jg-modos-ico m-multi" aria-hidden="true">${ICONO_MULTI}</span><span class="mo-l">Multijugador</span><span class="mo-c">Multi</span> <b id="vesNMulti"></b></button>
        </div>
        ${buscadorHtml()}
        ${inv ? '<button class="btn jg-modos-entrar" type="button" data-login><span class="mo-l">Iniciar sesión</span><span class="mo-c">Acceder</span></button>' : ""}
      </nav>
      <div class="jg-sal-avisos">
        ${inv ? `<p class="jg-invitado-aviso" role="note"><span class="jg-invitado-ico" aria-hidden="true">${ICONO_SOLO}</span><span><b>Estás como invitado<span data-con-nombre-inv${nomInv ? "" : " hidden"}> (<span data-nombre-inv translate="no">${escapeHtml(nomInv)}</span>, <button type="button" class="jg-enlace-btn" data-nombre-cambia>cambiar</button>)</span>:</b> tus puntajes no se guardan y lo multijugador necesita cuenta.</span></p>` : ""}
        <div id="vesAviso"></div>
      </div>
      <section class="jg-sal-sec jg-sal-tuyos" id="vesTuyosSec" aria-labelledby="vesTuyosT" hidden>
        <header class="jg-sal-tit">
          <span class="jg-sal-ico m-tuyos" aria-hidden="true">★</span>
          <div><h2 id="vesTuyosT">Tus juegos</h2><p id="vesTuyosP"></p></div>
        </header>
        <ul class="jg-tj-fila" id="vesTuyos"></ul>
      </section>
      <section class="jg-sal-sec jg-sal-solo" aria-labelledby="vesSoloT">
        <header class="jg-sal-tit">
          <span class="jg-sal-ico m-solo" aria-hidden="true">${ICONO_SOLO}</span>
          <div><h2 id="vesSoloT">Para jugar solo</h2><p>Sin sala ni espera: toca ▶ y juegas.${inv ? " Sin cuenta, todos menos PRO HERO." : ""}</p></div>
          <button class="jg-sal-ver" type="button" data-ver-solo>Ver todos</button>
          <button class="jg-desliza" type="button" data-desliza="-1" aria-label="Anteriores">‹</button><button class="jg-desliza" type="button" data-desliza="1" aria-label="Siguientes">›</button>
        </header>
        <div class="jg-carrusel" id="vesSolos"></div>
      </section>
      <aside class="jg-ves-lado" aria-label="${inv ? "Jugar con otros" : "Salas y partidas"}">${inv ? `
        <section class="jg-lado-caja jg-lado-cuenta">
          <header><span class="jg-sal-ico m-multi" aria-hidden="true">${ICONO_MULTI}</span><h2>Juega con otros</h2></header>
          <p>Con tu cuenta de Google:</p>
          <ul><li>Abres salas y entras a las de tus amigos</li><li>Sumas en la clasificación, logros y monedas</li><li>Tus récords del club quedan guardados</li></ul>
          <button class="btn" type="button" data-login>Iniciar sesión</button>
          <p class="jg-recaptcha">${AVISO_RECAPTCHA}</p>
        </section>` : `
        <section class="jg-lado-caja">
          <header><span class="jg-vivo" aria-hidden="true"></span><h2>Salas abiertas</h2><span class="jg-lado-n" id="vesCuenta">0</span></header>
          <div id="vesSalas"></div>
        </section>
        <section class="jg-lado-caja jg-cz jg-cz-ves" id="vesCazas" aria-label="Récords fichados"></section>
        <section class="jg-lado-caja jg-mo-ves">
          <header>${MONEDA}<h2>Top monedas</h2></header>
          <div id="vesMonedas"><p class="jg-nada">Contando monedas…</p></div>
        </section>
        <section class="jg-lado-caja jg-ref-ves">
          <header><span aria-hidden="true">🤝</span><h2>Top referidos</h2></header>
          <div id="vesReferidos"><p class="jg-nada">Contando referidos…</p></div>
        </section>
        <section class="jg-lado-caja">
          <header><h2>Tus partidas</h2></header>
          <div id="vesMias"></div>
        </section>
        <section class="jg-lado-caja">
          <header><span class="jg-ojo" aria-hidden="true">👁</span><h2>En juego ahora</h2><span class="jg-lado-n" id="vesNCurso">0</span></header>
          <div id="vesEnCurso"></div>
        </section>`}
      </aside>
      <section class="jg-sal-sec jg-sal-multi" id="vesCatalogo" aria-labelledby="vesMultiT">
        <header class="jg-sal-tit">
          <span class="jg-sal-ico m-multi" aria-hidden="true">${ICONO_MULTI}</span>
          <div><h2 id="vesMultiT">Multijugador</h2><p>${inv ? "Se juega con cuenta: abres una sala y pasas el enlace." : "Abre una sala y pasa el enlace, o únete a una que espera."}</p></div>
          ${inv ? "" : '<button class="btn jg-sal-rapida" id="vesRapida" type="button" hidden></button>'}
        </header>
        <div class="jg-filtros" role="group" aria-label="Filtrar multijugador">
          <button type="button" data-filtro="todos">Todos</button><button type="button" data-filtro="duelo">Duelos</button><button type="button" data-filtro="grupo">En grupo</button>
        </div>
        <div class="jg-rejilla" id="vesElige"></div>
      </section>
      ${inv ? "" : topsHtml()}
      ${inv ? "" : tiraHtml()}
      ${tiraMascotasHtml(inv)}
      ${inv || !veRock() ? "" : tiraRockHtml()}
    </div>`;
  vesFirma = "";
  for (const b of h.querySelectorAll("[data-filtro]")) {
    b.onclick = () => { filtroVes = b.getAttribute("data-filtro"); aplicaFiltro(); };
  }
  for (const b of h.querySelectorAll("[data-modo-ves]")) b.onclick = () => ponModo(b.dataset.modoVes);
  for (const b of h.querySelectorAll("[data-nombre-cambia]")) b.onclick = () => pideNombreInvitado(true);
  h.querySelector("[data-ver-solo]").onclick = () => ponModo("solo");
  /* Con ratón no hay deslizar: las flechas mueven el carrusel una página. */
  for (const b of h.querySelectorAll("[data-desliza]")) {
    b.onclick = () => { const c = $("vesSolos"); c.scrollBy({ left: Number(b.dataset.desliza) * c.clientWidth * 0.9, behavior: "smooth" }); };
  }
  enganchaBuscador(h);
  enganchaNovedades(h);
  enganchaBanner(h);
  vigilaFueraDeVista("salon", h.querySelectorAll(".jg-sal > :not(.jg-ban)"));
  vigilaDropsMascotas(h);
  vigilaDropsRock(h);
  salon.enganchar($("vesSalon"));
  tjFirma = "";
  $("vesTuyos").addEventListener("click", ev => {
    const b = ev.target.closest("[data-tj-ficha]");
    if (b) salon.abre(b.closest(".jg-tj").dataset.id, b);
  });
  /* Volvió al salón después de jugar: buen momento para ofrecer la app. */
  setTimeout(() => { if (state.vista === "vestibulo") ofreceInstalar(); }, 1500);
}

/* ---------- novedades ----------
   Lo primero del vestíbulo es lo que llegó último, para que quien vuelve
   al salón lo vea sin recorrer el catálogo; justo debajo, la tira de los
   últimos drops de PRODROP. */
const porOmision = k => Object.fromEntries((OPCIONES[k] || []).map(o => [o.clave, o.por != null ? o.por : o.valores[0].v]));

/* Lo que se destaca a mano: no siempre lo nuevo es un juego de sala
   (PRODROP es una tienda, Mascotas una crianza), así que la lista se
   escribe aquí en vez de salir de las fechas `alta` de JUEGOS. El orden
   es el que eligió la dueña del sitio, no el de las fechas: el sello
   «★ Lo último» lo lleva la de `alta` más reciente (`selloNovedad`).
   Cada una tiene un botón grande para jugar: va a su ruta, o a la ficha
   del juego (`ficha`) cuando lo que sigue es elegir sala. */
/* El segundo botón de las novedades de PRODROP: los desafíos de plantilla
   (juegos/prodrop/retos.js), que se abren dentro del abridor. */
const ATAJO_RETOS = { ruta: "#cartas/retos", boton: "🏆 Desafío de plantilla" };
const NOVEDADES = [
  { id: "eclipse", color: "#ffbe45", alta: "2026-12-29", titulo: "PRO HordaBonk",
    gancho: "Ocho héroes contra una horda infinita", datos: [["8", "héroes"], ["3", "islas"], ["150", "enemigos"]],
    lema: "Encadena rayos con Tesla o libera el poder del radio con Curie. ¿Cuántas rondas sobrevivirás?",
    ruta: "#solo/eclipse", juego: "eclipse", boton: "Jugar", reglas: ["eclipse"], modo: "solo" },
  { id: "minigolf", color: "#2fae66", alta: "2026-12-29", titulo: "PRO GOLFITO",
    gancho: "Minigolf en seis mundos, 54 mapas y un solo palo", datos: [["54", "mapas"], ["6", "mundos"], ["1–8", "jugadores"]],
    lema: "Pasa la bola entre las aspas de un molino, dispárala con un cañón pirata, salta un río de lava, aguanta el viento sobre el hielo o rodea un agujero negro. Recoge poderes por la pista (imán, cohete, fantasma…) y gástalos cuando más sirvan. ¿Va ganando tu amigo? Lánzale niebla, una bola gigante o ponle un muro en el camino. Solo contra bots, por turnos con tus amigos o en equipos, con mapas fáciles, normales y expertos.",
    ficha: "minigolf", juego: "minigolf", boton: "Jugar", reglas: ["minigolf"], modo: "multi", jugadores: "1–8 jugadores" },
  { id: "filozonas", color: "#ff7a2f", alta: "2026-12-29", titulo: "FILO: cuatro zonas nuevas",
    gancho: "«Sin fin» cambia entero cada 5.000 metros", datos: [["4", "zonas nuevas"], ["13", "rivales nuevos"], ["🙃", "se corre por el techo"]],
    lema: "Pasados los 5.000 metros la ciudad se termina y empieza otra cosa. Los Canales: colgarse de argollas sobre el agua. La Fundición: planchas que aparecen y desaparecen al compás. La Penumbra: un barrio sin luz donde alumbrar es un arma. Y La Corona, sobre las nubes, donde el techo también es piso. Llegar a cada una regala una vida, y después se puede practicar desde la portada.",
    ruta: "#solo/filo", boton: "Correr", reglas: ["filo"], modo: "solo" },
  { id: "balneario", color: "#2fa8b8", alta: "2026-12-28", titulo: "La Ofrenda",
    gancho: "La gran misión del Balneario de Yemas 2", datos: [["4", "actos"], ["10.000", "monedas la primera vez"], ["🥚", "algo adentro"]],
    lema: "Cada última noche de verano, el pueblo le entregaba un huevo al mar. Hace treinta años alguien se negó. Una voz muy amable los guía por los altavoces: devolver la luz al faro, fabricar un arma con un rayo, atravesar el pueblo con el huevo, enfrentar a la Reina de la Marea. Ella no viene a comérselos. Viene a impedirlo.",
    ficha: "yemas2", juego: "yemas2", boton: "Entrar", reglas: ["yemas2"], modo: "multi", jugadores: "1–4 jugadores" },
  { id: "cantapollo", color: "#e2592b", alta: "2026-12-25", titulo: "¡Canta, Pollo!",
    gancho: "Un interrogatorio donde todo sale mal", datos: [["2–4", "jugadores"], ["14", "formas de pegar"], ["🐟", "merluza incluida"]],
    lema: "Uno robó algo y no quiere hablar. Los demás se lo sacan a preguntas, a merluzazos, con la chancla de la mamá, un piano del quinto piso o la micro que atraviesa la pieza. El pollo miente poniendo cara de palo, llora a mares o se hace el muerto. Todos pasan por la silla y gana quien mejor pregunta y mejor chamulla.",
    ficha: "cantapollo", juego: "cantapollo", boton: "Jugar", reglas: ["cantapollo"], modo: "multi", jugadores: "2–4 jugadores" },
  { id: "yemas2", color: "#e0862a", alta: "2026-12-25", titulo: "Yemas 2",
    gancho: "Zombis en una granja de huevos abandonada", datos: [["1–4", "jugadores"], ["13", "armas"], ["🤫", "una misión secreta"]],
    lema: "Los huevos volvieron, ahora de noche y con cáscara de verdad. En El Nidal cada zombi te da puntos: abre puertas, compra armas en las paredes, prende la luz, toma bebidas que te mejoran y prueba suerte con la caja. Cada ronda llegan más, y más duros. Y si escuchas bien, la granja guarda secretos.",
    ficha: "yemas2", juego: "yemas2", boton: "Entrar", reglas: ["yemas2"], modo: "multi", jugadores: "1–4 jugadores" },
  { id: "anio", color: "#ff4fa3", alta: "2026-12-15", titulo: "Tu 2026 en Paginita",
    gancho: "Cada partida tuya es un cubito", datos: [["🧊", "tu año en 3D"], ["❓", "adivina tu juego"], ["⚔️", "tu rival del año"]],
    lema: "Todas tus partidas caen del cielo hechas cubitos y arman tu año al ritmo de la música: tu juego favorito, tus torres, tu copa, tu rival, tus monedas y tu personalidad. Al final te llevas un afiche para compartir. Hasta el 31 de enero.",
    ruta: "#anio", boton: "Ver mi año", cuenta: true },
  { id: "casino", color: "#e8b65a", alta: "2026-12-22", titulo: "El Casino, de gala",
    gancho: "Seis mesas en 3D y un pingüino de smoking", datos: [["6", "mesas en 3D"], ["🎩", "crupier de la casa"], ["⛶", "pantalla completa"]],
    lema: "Rehicimos el Casino entero: un salón de noche con seis mesas que giran, una ruleta de madera con su bola de verdad, un avión que cruza las nubes, naipes nuevos que se reparten sobre el paño y premios que se celebran como corresponde. Los premios y las apuestas son los de siempre. Si tu equipo va justo, elige gráficos «Simple».",
    ruta: "#casino", boton: "Entrar", cuenta: true },
  { id: "uno", color: "#ff3347", alta: "2026-12-24", titulo: "ONO",
    gancho: "El clásico de soltar cartas, con nombre y mesa nuevos", datos: [["5", "versiones"], ["2–10", "jugadores"], ["🎨", "la mesa cambia de color"]],
    lema: "Una mesa en 3D que se tiñe del color que manda, cartas que vuelan, giran y caen con peso, y tu mano en abanico: arrastra una carta y tírala. Los +4 sacuden la mesa y a quien se quede con una sin avisar lo pillan. Pensado también para el celular, de pie, acostado o a pantalla completa. Tus partidas, logros y monedas siguen igual.",
    ficha: "uno", juego: "uno", boton: "Jugar", reglas: ["uno"], modo: "multi", jugadores: "2–10 jugadores" },
  { id: "trastiendacumbre", color: "#9fb4c4", alta: "2026-12-27", titulo: "Trastienda: La cumbre",
    gancho: "Un nivel nuevo, y nadie te persigue", datos: [["8", "niveles en total"], ["🪶", "ellos cantan"], ["🎧", "mejor con audífonos"]],
    lema: "Las puertas de urgencias dan a un cerro nevado. Arriba hay unos pájaros blancos, altísimos, que cantan y no hacen nada. Cuando viene el viento no se ve ni la mano, y el único lugar tibio es debajo de sus plumas. No los mires a los ojos. Unos pocos no cantan: de esos, aléjate. Es el nivel 7, entre el hospital y el supermercado, que ahora es el 8. Ningún nivel repite el objetivo de otro, y cada uno se abre al salir del anterior.",
    ficha: "trastienda", juego: "trastienda", boton: "Entrar", reglas: ["trastienda"], modo: "multi", jugadores: "1–4 jugadores" },
  { id: "filo", color: "#ff4f8b", alta: "2026-12-23", titulo: "FILO",
    gancho: "Corre, salta y corta bajo la lluvia", datos: [["4", "niveles por tiempo"], ["3", "armas"], ["∞", "modo sin fin"]],
    lema: "Katana, mazo y pistola: cada nivel te enseña una. Después, «Sin fin»: una ciudad que nunca se repite, tres vidas y arma nueva cada tres tramos.",
    ruta: "#solo/filo", boton: "Correr", reglas: ["filo"], modo: "solo" },
  { id: "snaketd", color: "#35b6ff", alta: "2026-12-22", titulo: "Snake Club 3D",
    gancho: "La culebrita ahora salta", datos: [["2", "modos"], ["3", "islas"], ["6", "rarezas"]],
    lema: "El snake de siempre, en islas flotantes en 3D: salta por encima de tu propio cuerpo, pasa por debajo del arco, rebota en trampolines y cruza portales. En Locura, cada cuatro frutas pasa algo raro: gravedad lunar, meteoros, terremotos, una serpiente rival… Con una tabla para cada modo e isla.",
    ruta: "#solo/snaketd", boton: "Jugar", reglas: ["snaketd"], modo: "solo" },
  { id: "mundosvivos", color: "#d8324a", alta: "2026-12-22", titulo: "PRO DEFENDER: los Mundos Vivos",
    gancho: "Un mundo nuevo cada martes", datos: [["5", "mundos que se tocan"], ["🚂", "Expreso de Navidad, abierto"], ["100", "rondas cada uno"]],
    lema: "Mapas que se mueven y que se tocan. El primero ya está abierto: en el Expreso de Navidad un tren cruza el camino (tócalo y pita), caen regalos en paracaídas y te espera un jefe de tres formas. Después, uno cada martes: Ciudad Neón, Reino de Caramelo, las Cuatro Estaciones y El Cartucho Perdido, cada uno con su música, su héroe y su defensa nueva. Basta con haber llegado a la ronda 50 del Prado.",
    ruta: "#solo/prodefender", boton: "Jugar", reglas: ["prodefender"], modo: "solo" },
  { id: "typerace", color: "#1f9d62", alta: "2026-12-22", titulo: "Type Race, de cero",
    gancho: "Teclas con ruedas, de Arica a Magallanes", datos: [["1–10", "corredores"], ["🏆", "copas con podio"], ["15", "paradas del Viaje"]],
    lema: "Rehicimos Type Race entero: escribes y tu tecla con ruedas avanza por Chile. Ves tu puesto en vivo, sabes a quién pasaste y quién te pasó, y las palabras turbo ayudan más a quien va más atrás. Con amigos se corren copas de 3 o 5 etapas, con puntos por puesto y podio. Y si juegas solo está el Viaje: quince paradas contra animales de acá, con estrellas por llegar primero.",
    ficha: "typerace", juego: "typerace", boton: "Jugar", reglas: ["typerace"],
    modo: "multi", jugadores: "1–10 jugadores", cuenta: true },
  { id: "prokingdoms", color: "#2fb6c4", alta: "2026-12-22", titulo: "Pro Kingdoms · Mareas Profundas",
    gancho: "El archipiélago creció", datos: [["7", "islas por poblar"], ["12", "reliquias hundidas"], ["Era VII", "y un jefe nuevo"]],
    lema: "Explora el mar sector por sector con tu Carabela, bucea en barcos hundidos, asalta guaridas de piratas y conquista la Isla Calavera. Cada isla tiene ahora su propio edificio y crece hasta ser una ciudad portuaria. Manda mercantes a puertos lejanos, mejora tu Almirantazgo y desafía al Rey Ahogado.",
    ruta: "#prokingdoms", boton: "Zarpar", modo: "solo", cuenta: true },
  { id: "electro", color: "#ffb020", alta: "2026-12-22", titulo: "Electrodle, renovado",
    gancho: "El diario eléctrico, con mucho más para adivinar", datos: [["83", "componentes"], ["84", "fórmulas"], ["65", "grupos de Conexiones"]],
    lema: "Electrodle se renovó: el doble de componentes, fórmulas y símbolos, una Conexiones distinta cada día con 65 grupos y fichas trampa (¿Volta o Voltio?), y circuitos nuevos que también preguntan la potencia. Tu racha y tus puntos siguen intactos.",
    ruta: "#solo/electro", boton: "Jugar", reglas: ["electro"], modo: "solo" },
  { id: "tetris", color: "#2fd3e8", alta: "2026-12-22", titulo: "Tetris Club, a tu medida",
    gancho: "Acomoda la pantalla como te guste", datos: [["🎛", "mueve cada bloque"], ["↔", "cambia su tamaño"], ["5", "puntos de partida"]],
    lema: "Ahora la pantalla de Tetris Club la armas tú: arrastra el pozo, las piezas que vienen, la guardada, los datos y los rivales, agrándalos o escóndelos. Se guarda en tu computador y se adapta sola a la ventana y a la pantalla completa. Y si no quieres tocar nada, el juego ahora aprovecha mejor tu monitor.",
    ruta: "#solo/tetris", boton: "Jugar", reglas: ["tetrisclub"], modo: "solo" },
  { id: "protiles", color: "#ff5a36", alta: "2026-12-22", titulo: "PRO TILES: 5 niveles nuevos",
    gancho: "Ahora la música eres tú", datos: [["5", "niveles nuevos"], ["2", "dedos: fichas dobles"], ["13", "canciones sin final"]],
    lema: "Afro house sobre el mar, folclor electrónico en el altiplano, phonk en la autopista, un arcade de 8 bits y drum and bass en caída libre. Cada nivel trae su propia música, su instrumento y un escenario que se mueve con la canción, y tú tocas la melodía que le falta. Con fichas dobles y un top para cada uno.",
    ruta: "#solo/protiles", boton: "Jugar", reglas: ["protiles"], modo: "solo" },
  { id: "garabato", color: "#ff4d6d", alta: "2026-12-22", titulo: "Dibuja Pro",
    gancho: "El Teléfono Garabato, hecho de nuevo", datos: [["15", "modalidades"], ["📡", "dibujo en vivo"], ["3–12", "jugadores"]],
    lema: "El Teléfono Garabato ahora es Dibuja Pro. Estrena el modo En vivo: uno dibuja una palabra y los demás la adivinan mientras aparece. Hay retratos, espejo, una sola línea y tres colores al azar; un taller con pluma, crayón, aerosol, neón y figuras; y al final tu cuaderno se comparte como una animación.",
    ficha: "garabato", juego: "garabato", boton: "Jugar", reglas: ["garabato"],
    modo: "multi", jugadores: "3–12 jugadores", cuenta: true },
  { id: "lienzo", color: "#ff4f8b", alta: "2026-12-15", titulo: "Lienzo",
    gancho: "Un lienzo para todo el salón", datos: [["500×500", "píxeles"], ["5", "por minuto"], ["48", "colores"]],
    lema: "Un lienzo gigante que pintamos entre todos, píxel a píxel: cada uno pone 5 por minuto. Dibuja algo tuyo, ponte de acuerdo con otros para un mural o defiende tu rincón. Toca cualquier píxel para ver quién lo pintó, y míralo crecer en vivo desde el salón.",
    ruta: "#lienzo", boton: "Pintar", juego: "lienzo", modo: "multi", jugadores: "Todo el salón", cuenta: true },
  { id: "topo", color: "#7cc552", alta: "2026-12-21", titulo: "El Topo: La Huerta de Abajo",
    gancho: "Diez champis, una huerta y un topo disfrazado", datos: [["4–10", "jugadores"], ["23", "minijuegos"], ["10", "champis distintos"]],
    lema: "El Topo ahora es una caricatura: diez champis de especies distintas cuidan una huerta bajo tierra pintada a mano, y uno de ellos es un topo metido en un disfraz. Veintitrés minijuegos nuevos (revolver la sopa, atrapar luciérnagas, despertar a la lombriz…), gestos para saludar, bailar o acusar, y escenas animadas para el reparto, los ataques y las expulsiones. Con música propia que cambia en las reuniones y los sabotajes, y sonido en cada paso. Descubran quién no es un hongo antes de que se los coma a todos.",
    ficha: "topo", juego: "topo", boton: "Jugar", reglas: ["topo"],
    modo: "multi", jugadores: "4–10 jugadores", cuenta: true },
  { id: "basta", color: "#e8553d", alta: "2026-12-22", titulo: "El nuevo Basta",
    gancho: "Una letra, tus temas y… ¡BASTA!", datos: [["2–12", "jugadores"], ["⭐", "a la mejor respuesta"], ["🏆", "podio y premios"]],
    lema: "El Bachillerato de siempre, renovado: elegir los temas ahora es cosa de segundos, la letra sale de un rodillo y el ¡BASTA! cae como un timbre sobre la mesa. Puedes jugar «Por votos»: cada respuesta vale según los ✓ que le dejen y todos eligen la mejor con una ⭐. Entre rondas ves quién sube y quién baja, y al final hay podio, premios y un rato para reírse, con chat de voz.",
    ficha: "basta", juego: "basta", boton: "Jugar", reglas: ["basta"],
    modo: "multi", jugadores: "2–12 jugadores", cuenta: true },
  { id: "futbol", color: "#1a8a3a", alta: "2026-10-23", titulo: "PRODROP · Fútbol",
    gancho: "Nuevo: el FIFA Pro World 11 del Mundial",
    lema: "Llegan las cartas FW11: el once del Mundial 2026, con Mbappé 97, Bellingham, Rodri y Messi 96, por tiempo limitado. Los clubes más grandes de España (ahora con el Atlético de Madrid y el AC Milan), Inglaterra, Francia, Alemania e Italia, y ahora también Argentina (nuevo), Estados Unidos (nuevo) y Arabia Saudita (nuevo), con Messi, Alexis y Cristiano. Y por tiempo limitado, Mbappé, MVP del Clásico, Harry Kane, Balón de Oro, y Cristiano, Balón de Oro All-Time. Y llegan las Leyendas: Pelé, Maradona, Zidane, R9, Figueroa y más.",
    datos: () => [[String(MOTOR.CARDS.filter(c => c.especial).length), "cartas especiales"], ["Limitadas", "por tiempo"], [String(MOTOR.POR_COL.futbol.length), "cartas en total"]],
    ruta: "#cartas", boton: "Abrir sobres", cuenta: true, atajo: ATAJO_RETOS },
  { id: "boxhead", color: "#e23b2e", alta: "2026-10-19", titulo: "Pro BoxHead",
    gancho: "La horda no espera a nadie", datos: [["1–8", "jugadores"], ["8", "armas"], ["10", "jefes"]],
    lema: "Zombis y diablos de cajas en 3D, vistos desde arriba: cada baja sube el multiplicador y trae armas nuevas, la sangre se queda en el suelo y las granadas lo dejan negro. Practica solo o abre una sala para hasta ocho.",
    ficha: "boxhead", juego: "boxhead", boton: "Jugar", reglas: ["boxhead"],
    modo: "multi", jugadores: "1–8 jugadores", cuenta: true },
  { id: "memazo", color: "#f5b301", alta: "2026-10-18", titulo: "Momazo :v",
    gancho: "Que se rían todos (menos el tomate)", datos: [["2–10", "jugadores"], ["100+", "plantillas reales"], ["🔥", "o 🍅"]],
    lema: "Te tocan plantillas de memes reales, GIFs o dibujos de la casa: ponles texto antes de que se acabe el reloj. Después cada meme sale sin nombre y todos lo califican de 🍅 a 🔥. Gana quien saque más risas.",
    ficha: "memazo", juego: "memazo", boton: "Jugar", reglas: ["memazo"],
    modo: "multi", jugadores: "2–10 jugadores", cuenta: true },
  { id: "hero", color: "#ffb21e", alta: "2026-10-12", titulo: "PRO HERO",
    gancho: "Toca. Brilla. Domina el escenario.", datos: [["333", "canciones"], ["4", "instrumentos"], ["2–8", "en sala"]],
    lema: "Guitarra, bajo, teclado o batería sobre 333 canciones de Clone Hero, con teclado o con tu guitarra. Junta estrellas doradas en Experto para subir en la clasificación, y abre una sala para tocar la misma canción con tus amigos.",
    ruta: "#solo/hero", boton: "Jugar", reglas: ["hero"], modo: "solo", cuenta: true },
  { id: "mascotas", color: "#ff8a3d", alta: "2026-10-10", titulo: "Mascotas",
    gancho: "Tu mascota te está esperando", datos: [["Gratis", "la primera"], ["3D", "gallina o gato"], ["🎁", "regalos legendarios"]],
    lema: "Adopta una gallina o un gato en 3D, dale de comer, báñalo, hazlo dormir y míralo crecer de huevo a adulto. Vístelo con lo que salga de los regalos, enséñale bailes y lúcelo en tu perfil. La primera adopción es gratis.",
    ruta: "#mascotas", boton: "Jugar", juego: "mascotas",
    modo: "solo", cuenta: true },
  { id: "haxball", color: "#5689e5", alta: "2026-10-12", titulo: "HaxBall",
    gancho: "Fútbol a toda velocidad", datos: [["2–8", "jugadores"], ["En vivo", "tiempo real"], ["Bots", "para practicar"]],
    lema: "Fútbol de discos en tiempo real: muévete, choca la pelota y patea con espacio. Rojo contra azul, el primero que llega a los goles pactados gana. Solo, contra bots, o en sala con tu gente.",
    ficha: "haxball", juego: "haxball", boton: "Jugar", reglas: ["haxball"],
    modo: "multi", jugadores: "2–8 jugadores", cuenta: true },
  { id: "tulones", color: "#63b8ee", alta: "2026-10-10", titulo: "TULONES",
    gancho: "La torre más alta gana", datos: [["1–8", "jugadores"], ["En línea", "o mismo teclado"], ["4", "extremidades sueltas"]],
    lema: "Trepa sobre un pudú y sobre tus amigos congelados en calzoncillos. Cada brazo y cada pierna se agarra por separado y todo se bambolea. La torre más alta gana: de 1 a 8 en el mismo teclado, o en línea por turnos, cada uno desde su casa.",
    ruta: "#solo/tulones", boton: "Jugar", reglas: ["tulones"],
    modo: "multi", jugadores: "1–8 jugadores" },
  { id: "trigon", color: "#f6d23c", alta: "2026-10-10", titulo: "TRIGON",
    gancho: "Encaja. Completa. Explota.", datos: [["3", "direcciones"], ["5", "temas"], ["×3", "combos"]],
    lema: "Arrastra piezas hechas de triángulos al tablero hexagonal. Completa una línea —horizontal o en cualquiera de las dos diagonales— y se borra. Encadena líneas para multiplicar el bono.",
    ruta: "#solo/trigon", boton: "Jugar", reglas: ["trigon"], modo: "solo" },
  { id: "prodrop", color: "#9b4dff", alta: "2026-10-02", titulo: "PRODROP",
    gancho: "¿Te saldrá la legendaria?",
    lema: () => (veSerie1() ? "Sobres de cinco cartas, de los profes o de componentes" : "Sobres de cinco cartas") + ", y uno gratis cada 6 horas. Gradúalas, exhíbelas en tu perfil, véndelas en el mercado, cámbialas con otros o junta diez para un re-roll.",
    datos: () => [[String(MOTOR.precioSobre(fb.ahora())), "monedas el sobre"], ["Gratis", "uno cada 6 h"], ["5", "cartas por sobre"]],
    ruta: "#cartas", boton: "Abrir sobres", cuenta: true, atajo: ATAJO_RETOS },
  { id: "fanal", color: "#d9a85b", alta: "2026-10-08", titulo: "FANAL · la otra orilla",
    gancho: "Lleva la última luz", datos: [["25", "jornadas"], ["7", "jefes"], ["∞", "travesía sin fin"]],
    lema: "Llevas la última luz a través de la noche, hacia el Alba… y más allá: la otra orilla, los cascos, la seda y la Hoguera. Cada jornada da una brasa para mejorar el arma o el fanal, y cada tres, evolucionan. Dispara al pulso de la música… y averigua qué estás apagando.",
    ruta: "#solo/fanal", boton: "Jugar", reglas: ["fanal"], modo: "solo" }
];
/* Lo que se muestra: una novedad de BT3 (si vuelve) solo la ven los
   amigos del disco (bt3Visible, bt3-amigos.js). Al invitado y en el
   celular, primero lo que se puede jugar ahí (`ordenaNovedades`). */
let VISIBLES = NOVEDADES;
const filtraNovedades = () => { VISIBLES = ordenaNovedades(NOVEDADES.filter(n => n.id !== "anio" || anioEnTemporada(Date.now())).filter(n => n.id !== "bt3" || bt3Visible()).filter(n => n.id !== "mkw" || bt3Visible()).filter(n => !SOLO_LOCAL || SOLO_LOCAL.has(n.id)).filter(n => !enPrueba(n.id) || state.beta === true), { invitado: state.invitado, celular: enCelular() }); };
/* El sello de cada diapositiva: «★ Lo último» para la más reciente,
   «Nuevo» para lo de las dos últimas semanas y «Destacado» para el resto
   (PRODROP no es nuevo, pero está porque se quiere que se vea). */
function selloNovedad(n, lista) {
  const ultima = lista.reduce((a, b) => (b.alta > a.alta ? b : a), lista[0]);
  if (n === ultima) return "★ Lo último";
  return diasDesde(n.alta, fb.ahora()) <= 14 ? "Nuevo" : "Destacado";
}
/* La escena de cada diapositiva: la foto ancha de su maqueta
   (`portadas-foto.js`). Una novedad sin foto se queda con un fondo del color
   de su juego. */
const escenaDe = (n, ya) => fotoBanner(n.id, ya) ||
  { velo: "#0b0716", html: `<div class="ep-gen" style="background:radial-gradient(circle at 75% 40%,${n.color},#0b0716 70%)"></div>` };

/* El texto del botón grande sobre el color del juego: oscuro sobre los
   colores claros (el amarillo de PRO HERO o de Trigon), blanco sobre el
   resto. Luminancia relativa, la de las pautas de contraste. */
function tintaSobre(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return "#fff";
  const l = [0, 2, 4].map(k => { const c = parseInt(m[1].slice(k, k + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] > 0.36 ? "#1a1206" : "#fff";
}
const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6c0 .5.6.8 1 .5l7.2-4.8a.6.6 0 0 0 0-1L6 2.7c-.4-.3-1 0-1 .5z" fill="currentColor"/></svg>';

/* Dónde se juega un juego del salón, con la forma que espera
   `plataformas`; vacío si la novedad no lleva a un juego (PRODROP). */
const plataformaDe = id => id ? { movil: enMovil(id), pc: enPc(id) } : {};

/* Las novedades son un banner: una diapositiva a la vez, a todo el ancho
   y antes del saludo, que pasa sola a la siguiente (entra por la derecha)
   cada `BAN_MS`. Llevan la misma insignia de modo que las miniaturas. El
   invitado ve las mismas; las que necesitan cuenta (una sala, la tienda)
   lo dicen y ofrecen lo que sí puede hacer: la práctica, si la hay.
   Tras la última va una copia de la primera (`inert`): el paso de la
   última a la primera sigue hacia la derecha y, al terminar, la pista
   salta sin transición a la primera de verdad (`enganchaBanner`). */
function novedadesHtml() {
  filtraNovedades();
  const inv = state.invitado, N = VISIBLES.length;
  const diapo = (n, i, copia) => {
    /* Como invitado se abre todo lo de un jugador menos PRO HERO; lo
       demás (salas, la tienda) pide iniciar sesión. */
    const cuenta = inv && novedadPideCuenta(n);
    const insignia = (n.modo ? `<span class="jg-mn-modo m-${n.modo}">${n.modo === "solo" ? ICONO_SOLO + "1 jugador" : ICONO_MULTI + escapeHtml(n.jugadores)}</span>` : "") +
      /* Las mismas etiquetas que la miniatura, de la misma tabla (`CONTROLES`),
         para el juego al que lleva la novedad. */
      plataformas(plataformaDe(juegoDeNovedad(n)));
    /* El botón grande: lo primero que se ve después del título. Sin
       cuenta, el mismo botón pide iniciar sesión (con su candado). */
    const ico = c => `<span class="jg-ban-jugar-ico" aria-hidden="true">${c}</span>`;
    /* «FANAL · la otra orilla»: el nombre en grande y el resto debajo. */
    const [titulo, apellido] = n.titulo.split(" · ");
    const datos = (typeof n.datos === "function" ? n.datos() : n.datos) || [];
    const accion = cuenta
      ? `<button class="jg-ban-jugar" type="button" data-login>${ico(CANDADO)}<span>Iniciar sesión y jugar</span></button>`
      : n.ficha ? `<button class="jg-ban-jugar" type="button" data-nov-ficha="${n.ficha}">${ico(PLAY)}<span>${escapeHtml(n.boton)}</span></button>`
      : `<a class="jg-ban-jugar" href="${n.ruta}">${ico(PLAY)}<span>${escapeHtml(n.boton)}</span></a>`;
    const escena = escenaDe(n, i === 0 && !copia);
    return `
          <article class="jg-ban-c${cuenta ? " bloq" : ""}" data-ep="${n.id}" style="--c:${n.color};--tinta:${tintaSobre(n.color)};--velo:${escena.velo}" ${copia ? 'aria-hidden="true" inert' : `role="group" aria-roledescription="diapositiva" aria-label="${i + 1} de ${N}: ${escapeHtml(n.titulo)}"`}>
            <div class="jg-ban-escena" aria-hidden="true">${escena.html}</div>
            <div class="jg-ban-cuerpo">
              <div class="jg-ban-meta"><span class="jg-nov-sello">${selloNovedad(n, VISIBLES)}</span>${insignia}</div>
              ${n.gancho ? `<p class="jg-ban-gancho">${escapeHtml(n.gancho)}</p>` : ""}
              <h2 class="jg-ban-logo">${escapeHtml(titulo)}${apellido ? ` <span>${escapeHtml(apellido)}</span>` : ""}</h2>
              <p class="jg-ban-lema">${escapeHtml(typeof n.lema === "function" ? n.lema() : n.lema)}</p>
              ${datos.length ? `<ul class="jg-ban-datos">${datos.map(([v, t]) => `<li><b>${escapeHtml(v)}</b><span>${escapeHtml(t)}</span></li>`).join("")}</ul>` : ""}
              <div class="jg-nov-pie">
                ${accion}
                ${n.reglas ? `<button class="btn2" data-nov-reglas="${n.id}" title="Cómo se juega" aria-label="Reglas de ${escapeHtml(n.titulo)}">📖</button>` : ""}
              </div>
              ${n.atajo && !cuenta ? `<a class="jg-ban-atajo" href="${n.atajo.ruta}">${escapeHtml(n.atajo.boton)}</a>` : ""}
            </div>
          </article>`;
  };
  return `
      <section class="jg-ban" id="vesBanner" aria-roledescription="carrusel" aria-label="Novedades del salón">
        <div class="jg-ban-vista">
          <div class="jg-ban-pista" aria-live="off">${VISIBLES.map((n, i) => diapo(n, i, false)).join("")}${N > 1 ? diapo(VISIBLES[0], 0, true) : ""}</div>
        </div>${N > 1 ? `
        <button class="jg-ban-flecha ant" type="button" data-ban="-1" aria-label="Novedad anterior">‹</button>
        <button class="jg-ban-flecha sig" type="button" data-ban="1" aria-label="Novedad siguiente">›</button>
        <div class="jg-ban-pie">
          <div class="jg-ban-puntos" role="group" aria-label="Elegir novedad">${VISIBLES.map((n, i) => `<button type="button" data-ban-ir="${i}" aria-label="${escapeHtml(n.titulo)}"><i></i></button>`).join("")}</div>
          <button class="jg-ban-pausa" type="button" data-ban-pausa aria-label="Pausar las novedades" title="Pausar">❚❚</button>
        </div>` : ""}
      </section>`;
}
/* La tira de los últimos drops de PRODROP: va al final, después de los
   juegos, porque no es un juego; y no sale al invitado, que no puede
   leer las cartas de nadie. */
const tiraHtml = () => `
      <section class="jg-tira" aria-labelledby="vesTiraT">
        <header><h2 id="vesTiraT">🃏 Últimos drops</h2><small>épicas y legendarias de PRODROP, de la más reciente a la más antigua</small><a href="#cartas">Abrir sobres →</a></header>
        <div id="vesDrops" class="jg-tira-fila"><p class="jg-nada">Buscando cartas…</p></div>
      </section>`;

/* La de Mascotas: los objetos legendarios de los regalos. Al invitado le
   sale la puerta (Mascotas necesita cuenta), no una tira vacía. */
const tiraMascotasHtml = inv => `
      <section class="jg-tira jg-tira-m" aria-labelledby="vesTiraMT">
        <header><h2 id="vesTiraMT">🐣 Últimos drops legendarios · Mascotas</h2><small>los objetos y bailes legendarios de los regalos, del más reciente al más antiguo</small>${inv ? "" : `<a href="#mascotas">Abrir regalos →</a>`}</header>
        ${inv ? `<div class="jg-tira-puerta"><p><b>${escapeHtml(MOTIVO_CUENTA.mascotas.t)}.</b> ${escapeHtml(MOTIVO_CUENTA.mascotas.d)}</p><button class="btn" type="button" data-login>Iniciar sesión</button></div>`
          : `<div id="vesDropsM" class="jg-tira-fila"><p class="jg-nada">Buscando legendarios…</p></div>`}
      </section>`;

/* La de Batalla de Rock: las piezas legendarias de las cajas de PRO HERO. */
const tiraRockHtml = () => `
      <section class="jg-tira jg-tira-r" aria-labelledby="vesTiraRT">
        <header><h2 id="vesTiraRT">🎸 Últimos drops legendarios · Batalla de Rock</h2><small>lo legendario de las cajas de rock, del más reciente al más antiguo</small><a href="#solo/hero">Abrir cajas →</a></header>
        <div id="vesDropsR" class="jg-tira-fila"><p class="jg-nada">Buscando legendarios…</p></div>
      </section>`;

function enganchaNovedades(h) {
  const de = id => VISIBLES.find(n => n.id === id);
  /* «Jugar» en un juego de sala abre su ficha: ahí están las salas que
     esperan, las opciones y la práctica. Abrir una sala de un toque desde
     un banner que pasa solo sería anunciarla en Discord por un roce. */
  for (const b of h.querySelectorAll("[data-nov-ficha]")) b.onclick = () => salon.abre(b.dataset.novFicha, b);
  for (const b of h.querySelectorAll("[data-nov-reglas]")) {
    const n = de(b.getAttribute("data-nov-reglas")), [k, modo] = n.reglas;
    b.onclick = () => abreReglas(k, { modo, nombre: JUEGOS[k] ? JUEGOS[k].nombre : modo ? n.titulo : undefined });
  }
}

/* El banner de novedades pasa solo cada `BAN_MS`. El tiempo se cuenta a
   mano (un tic cada 100 ms que solo suma mientras nadie lo mira de cerca),
   porque se detiene por cinco motivos a la vez: el ratón encima, el foco
   dentro, la pestaña oculta, el botón de pausa y quien pidió menos
   movimiento (que empieza en pausa). El punto activo se llena con lo que
   falta para pasar. Con el dedo se arrastra; un arrastre no es un clic. */
const BAN_MS = 7000;
let banTic = 0, banVista = null;
/* Lo que no se ve no se anima (`.jg-fuera-vista`, la regla en juegos.html):
   las secciones del salón y la cabecera. Una animación que no va por GPU
   (un box-shadow, un nombre de color, un marco) hace que Chrome rehaga las
   capas de la página entera en cada cuadro, esté o no en pantalla. El
   banner tiene su propio `.fuera`. Cada grupo suelta lo que vigilaba antes:
   el salón se rehace entero al volver a él. */
animaPortadas();
let fueraVista = null;
const vigiladosFuera = new Map();
function vigilaFueraDeVista(grupo, els) {
  if (typeof IntersectionObserver !== "function") return;
  if (!fueraVista) fueraVista = new IntersectionObserver(es => {
    for (const e of es) e.target.classList.toggle("jg-fuera-vista", !e.isIntersecting);
  }, { rootMargin: "80px" });
  for (const el of vigiladosFuera.get(grupo) || []) fueraVista.unobserve(el);
  vigiladosFuera.set(grupo, [...els]);
  for (const el of els) fueraVista.observe(el);
}

function enganchaBanner(h) {
  clearInterval(banTic);
  if (banVista) { banVista.disconnect(); banVista = null; }
  const raiz = h.querySelector("#vesBanner"), N = VISIBLES.length;
  if (!raiz || N < 2) return;
  const pista = raiz.querySelector(".jg-ban-pista"), vista = raiz.querySelector(".jg-ban-vista");
  const puntos = [...raiz.querySelectorAll("[data-ban-ir]")], pausa = raiz.querySelector("[data-ban-pausa]");
  /* Todas las diapositivas, la copia del final incluida: solo la que se ve
     lleva `.on`, que es la que anima su escena y hace entrar su texto. */
  const diapos = [...raiz.querySelectorAll(".jg-ban-c")];
  const quieto = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  let i = 0, t = 0, encima = false, foco = false, pausado = quieto, arrastre = null;
  const pon = (k, anima, dx = 0) => {
    pista.classList.toggle("sin-trans", !anima || quieto);
    pista.style.transform = `translateX(calc(${-k * 100}% + ${dx}px))`;
  };
  /* El tic solo mueve la barra del punto activo (`llena`); el resto se
     repinta al cambiar de diapositiva o de pausa, y solo si cambió: antes
     cada tic reescribía el texto y las etiquetas del botón de pausa diez
     veces por segundo, y el traductor de i18n.js revisaba cada cambio. */
  let lleno = null, pausaPintada = null;
  let aLaVista = true;
  /* Solo se pintan la que se ve y sus vecinas (`.cerca`, las que asoman al
     pasar o al arrastrar); en un salto con los puntos, también las del
     medio hasta que termina la transición (`desde`, de dónde salió). */
  let desde = 0;
  const llena = () => { if (lleno && aLaVista) lleno.style.transform = `scaleX(${Math.min(1, t / BAN_MS)})`; };
  const pinta = () => {
    const j = i % N;
    if (quieto) desde = i;
    const a = Math.min(i, desde) - 1, b = Math.max(i, desde) + 1;
    diapos.forEach((d, k) => { d.classList.toggle("on", k === i); d.classList.toggle("cerca", k !== i && k >= a && k <= b); });
    puntos.forEach((b, k) => {
      b.classList.toggle("on", k === j);
      if (b.getAttribute("aria-current") !== String(k === j)) b.setAttribute("aria-current", String(k === j));
    });
    lleno = raiz.querySelector(".jg-ban-puntos .on i");
    luzDeBase(diapos[i].style.getPropertyValue("--c"));
    for (const b of puntos) if (b.firstChild !== lleno) b.firstChild.style.transform = "";
    llena();
    raiz.classList.toggle("pausa", pausado);
    repasaVideos();
    if (pausaPintada === pausado) return;
    pausaPintada = pausado;
    pausa.textContent = pausado ? "▶" : "❚❚";
    pausa.setAttribute("aria-label", pausado ? "Reanudar las novedades" : "Pausar las novedades");
    pausa.title = pausado ? "Reanudar" : "Pausar";
  };
  const ve = k => {
    t = 0;
    desde = i;
    for (const d of diapos) d.classList.remove("ya");
    /* Parada en la copia (a medio pasar): se cuenta desde la primera. */
    if (i >= N) { k -= N; i = desde = 0; pon(0, false); void pista.offsetWidth; }
    /* De la primera hacia atrás: se salta a la copia y se anima desde ahí. */
    if (k < 0) { desde = N; pon(N, false); void pista.offsetWidth; k = N - 1; }
    i = Math.min(k, N);
    pon(i, true);
    if (quieto && i >= N) { i = 0; pon(0, false); }   // sin transición no llega `transitionend`
    pinta();
  };
  /* Al llegar a la copia de la primera, se vuelve a la de verdad sin que
     se note: son idénticas. */
  pista.addEventListener("transitionend", e => {
    /* La primera ya se vio entrar (era la copia): no repite la entrada. */
    if (e.target !== pista) return;
    desde = i >= N ? 0 : i;
    if (i >= N) { i = 0; pon(0, false); diapos[0].classList.add("ya"); }
    pinta();
  });
  raiz.querySelectorAll("[data-ban]").forEach(b => b.onclick = () => ve(i + Number(b.dataset.ban)));
  puntos.forEach(b => b.onclick = () => ve(Number(b.dataset.banIr)));
  pausa.onclick = () => { pausado = !pausado; pinta(); };
  raiz.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") encima = true; });
  raiz.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") encima = false; });
  raiz.addEventListener("focusin", () => { foco = true; });
  raiz.addEventListener("focusout", e => { if (!raiz.contains(e.relatedTarget)) foco = false; });
  raiz.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); ve(i + (e.key === "ArrowRight" ? 1 : -1)); }
  });
  vista.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse") return;
    arrastre = { x: e.clientX, y: e.clientY, dx: 0, movio: false };
  });
  vista.addEventListener("pointermove", e => {
    if (!arrastre) return;
    arrastre.dx = e.clientX - arrastre.x;
    if (!arrastre.movio && Math.abs(arrastre.dx) > 8 && Math.abs(arrastre.dx) > Math.abs(e.clientY - arrastre.y)) arrastre.movio = true;
    if (arrastre.movio) { t = 0; pon(i, false, arrastre.dx); }
  });
  const suelta = () => {
    if (!arrastre) return;
    const a = arrastre; arrastre = null;
    if (!a.movio) return;
    const ancho = vista.clientWidth || 1;
    if (Math.abs(a.dx) > Math.min(60, ancho * 0.18)) ve(i + (a.dx < 0 ? 1 : -1)); else pon(i, true);
    vista.dataset.arrastro = "1";
    setTimeout(() => { delete vista.dataset.arrastro; }, 0);
  };
  vista.addEventListener("pointerup", suelta);
  vista.addEventListener("pointercancel", suelta);
  vista.addEventListener("click", e => { if (vista.dataset.arrastro) { e.preventDefault(); e.stopPropagation(); } }, true);
  pon(0, false);
  pinta();
  banTic = setInterval(() => {
    if (!document.body.contains(raiz)) { clearInterval(banTic); if (banVista) { banVista.disconnect(); banVista = null; } return; }
    /* Fuera de la vista tampoco cuenta: cambiar de diapositiva ahí era trabajo (la transición, la
       escena nueva) que nadie veía, y al volver arriba sigue la que se dejó. */
    if (pausado || encima || foco || arrastre || document.hidden || !aLaVista || salon.abiertaPara()) return;
    t += 100;
    if (t >= BAN_MS) ve(i + 1); else llena();
  }, 100);
  /* Fuera de la vista (al bajar al catálogo), la escena deja de animar:
     nadie la ve y era lo que más trabajo le daba al navegador en el salón. */
  if (typeof IntersectionObserver === "function") {
    banVista = new IntersectionObserver(([e]) => {
      aLaVista = e.isIntersecting;
      raiz.classList.toggle("fuera", !aLaVista);
      llena();
    });
    banVista.observe(raiz);
  }
}

/* ---------- últimos tops ----------
   Quién subió hace poco al podio de una tabla del club quitándole el
   puesto a otra persona (`ultimosPodios`, de `podios`, que es lo único con
   fecha). Una lista corta: es noticia, no una clasificación. */
const NOMBRE_PUESTO = ["", "1.º", "2.º", "3.º"], MEDALLA = ["", "🥇", "🥈", "🥉"];
const topsHtml = () => `
      <section class="jg-tops" aria-labelledby="vesTopsT">
        <header><h2 id="vesTopsT">🏆 Últimos tops</h2><small>quién se subió al podio del club, del más reciente al más antiguo</small><a href="#ranks">Clasificación →</a></header>
        <ol id="vesTops" class="jg-tops-lista"><li class="jg-nada">Buscando récords…</li></ol>
      </section>`;
function topsLista(d) {
  const l = ultimosPodios(d, 8);
  if (!l.length) return `<li class="jg-nada">Nadie le ha quitado todavía un puesto del podio a nadie. ¿Serás el primero? <a href="#ranks">Mira las tablas →</a></li>`;
  const nom = (uid, c) => {
    const f = d.solo && d.solo[c] && d.solo[c][uid];
    return quien(uid, perfilDe(uid), null, { nombre: (f && f.nombre) || nombreEnDatos(uid, d), foto: fotoEnDatos(uid, d) }, colorForUid);
  };
  return l.map(x => {
    const q = nom(x.uid, x.c), o = nom(x.q, x.c);
    const tabla = x.c.startsWith("yemas-zombis-") ? nombreZombis(x.c) : nombreCategoria(x.c);
    const marca = x.fila ? valorMarca(x.c, x.fila) : "";
    return `<li class="jg-top p${x.p}">
          <span class="jg-top-med" aria-label="Puesto ${x.p}">${MEDALLA[x.p]}</span>
          <span class="jg-top-quien" data-perfil="${escapeHtml(x.uid)}" data-nombre="${escapeHtml(q.nombre)}">${avatarMarco(q.foto, q.nombre, q.color, marcoDeUid(x.uid), 30, x.uid)}</span>
          <span class="jg-top-txt"><b translate="no" data-perfil="${escapeHtml(x.uid)}">${nombreHtml(x.uid, escapeHtml(q.nombre))}</b> le quitó el ${NOMBRE_PUESTO[x.p]} puesto a <b translate="no" data-perfil="${escapeHtml(x.q)}">${nombreHtml(x.q, escapeHtml(o.nombre))}</b>
            <small>${escapeHtml(tabla)}${marca ? ` · ${escapeHtml(marca)}` : ""} · ${haceCuanto(x.at)}</small></span>
        </li>`;
  }).join("");
}

/* Los filtros de los multijugador (todos, duelos, en grupo) solo
   esconden tarjetas: no se repinta nada. */
let filtroVes = "todos";
function aplicaFiltro() {
  for (const b of document.querySelectorAll("[data-filtro]"))
    b.setAttribute("aria-pressed", String(b.getAttribute("data-filtro") === filtroVes));
  for (const c of document.querySelectorAll("#vesElige .jg-mn"))
    c.hidden = filtroVes !== "todos" && c.dataset.grupo !== filtroVes;
}

/* El modo del salón (todos, un jugador, multijugador) es la forma más
   directa de decir «hoy quiero jugar solo»; se recuerda entre visitas. */
const MODO_VES = "jg.modoSalon";
let modoVes = modoSalon((() => { try { return localStorage.getItem(MODO_VES); } catch (e) { return null; } })());
function aplicaModo() {
  const raiz = $("vesSalon");
  if (raiz) raiz.dataset.modo = modoVes;
  for (const b of document.querySelectorAll("[data-modo-ves]"))
    b.setAttribute("aria-pressed", String(b.dataset.modoVes === modoVes));
}
function ponModo(m) {
  modoVes = modoSalon(m);
  try { localStorage.setItem(MODO_VES, modoVes); } catch (e) { /* sin almacenamiento */ }
  aplicaModo();
  /* Si la barra ya iba pegada arriba, el contenido nuevo empieza bajo
     ella y no a media página de lo que había antes. */
  const barra = document.querySelector(".jg-modos");
  if (barra && barra.getBoundingClientRect().top <= 1) {
    const sec = document.querySelector(modoVes === "multi" ? ".jg-sal-multi" : ".jg-sal-solo");
    if (sec) window.scrollTo({ top: window.scrollY + sec.getBoundingClientRect().top - barra.offsetHeight - 8 });
  }
}

/* ---------- el buscador del salón ----------
   Va en la barra de modo, que se queda pegada arriba: así está a mano
   también al fondo del catálogo. No busca el nombre al pie de la letra:
   `buscador.js` puntúa cada juego por su nombre, sus apodos, su género,
   dónde se juega y su lema, y desempata por lo que más se juega. Elegir
   un resultado abre su ficha, igual que tocar su tarjeta (nunca juega ni
   abre una sala de un toque). En el celular es una lupa que se despliega
   sobre la barra; en el PC, un campo con atajo «/». */
const LUPA = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m10.6 10.6 3.4 3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
/* Lo que no es un juego del catálogo pero se busca como uno: llevan a su
   pantalla. */
const SITIOS_BUSCA = [
  { id: "mascotas", modo: "sitio", nombre: "Mascotas", genero: "Crianza 3D", icono: "🐣", color: "#ff8a3d", ruta: "#mascotas", sitio: "mascotas",
    lema: "Adopta una gallina o un gato en 3D, dale de comer y míralo crecer. Ropa, muebles y bailes de los regalos." },
  { id: "prodrop", modo: "sitio", nombre: "PRODROP", genero: "Cartas coleccionables", icono: "🃏", color: "#9b4dff", ruta: "#cartas", sitio: "prodrop sobres",
    lema: "Abre sobres de cartas, gradúalas, exhíbelas en tu perfil y véndelas en el mercado." }
];
let indiceVes = [], busRes = [], busActivo = -1;
const buscadorHtml = () => `
        <div class="jg-bus" role="search">
          <button class="jg-bus-abre" type="button" aria-label="Buscar un juego" title="Buscar un juego">${LUPA}</button>
          <label class="jg-bus-campo">${LUPA}<input id="vesBusca" type="search" placeholder="Busca: piano, cartas, zombis…" autocomplete="off" spellcheck="false" enterkeyhint="search"
            role="combobox" aria-label="Buscar un juego" aria-autocomplete="list" aria-expanded="false" aria-controls="vesBuscaLista"><kbd aria-hidden="true">/</kbd></label>
          <button class="jg-bus-x" type="button" aria-label="Cerrar la búsqueda">✕</button>
          <ul class="jg-bus-lista" id="vesBuscaLista" role="listbox" aria-label="Juegos encontrados" hidden></ul>
        </div>`;
/* Cuánto se juega cada entrada, en la escala de `state.popular`: la
   práctica contra bots cuenta la mitad que su juego. */
const popularDe = e => e.modo === "multi" ? state.popular[e.id] || 0
  : e.popular ? state.popular[e.popular] || 0 : e.juego ? (state.popular[e.juego] || 0) / 2 : 0;
const MODO_BUS = { solo: "1 jugador", bots: "Contra bots", sitio: "" };
function pintaBusqueda() {
  const campo = $("vesBusca"), lista = $("vesBuscaLista");
  if (!campo || !lista) return;
  const q = campo.value.trim();
  busRes = q ? buscaJuegos(indiceVes, q, { popular: popularDe, nuevo: e => nuevosVes.has(e.id), max: 10 }) : [];
  busActivo = busRes.length ? 0 : -1;
  if (!q) { lista.hidden = true; lista.innerHTML = ""; }
  else {
    lista.hidden = false;
    lista.innerHTML = busRes.length ? busRes.map((r, k) => {
      const e = r.e, bloq = bloqueado(e, state.invitado);
      const modo = e.modo === "multi" ? `${ICONO_MULTI}${escapeHtml(e.cupo)}` : MODO_BUS[e.modo] ? `${ICONO_SOLO}${MODO_BUS[e.modo]}` : "";
      const ico = e.modo === "multi" ? ICONO[e.id] : e.modo === "bots" ? ICONO[e.juego] : e.icono;
      return `<li class="jg-bus-r${bloq ? " bloq" : ""}" id="vesBus${k}" role="option" aria-selected="${k === busActivo}" data-bus="${k}" style="--c:${escapeHtml(e.color || "#8860ed")}">
            <span class="jg-bus-ico" aria-hidden="true">${escapeHtml(ico || "●")}</span>
            <span class="jg-bus-txt"><b>${escapeHtml(e.nombre)}</b><small>${modo ? `<span class="jg-bus-modo m-${e.modo}">${modo}</span>` : ""}${escapeHtml(e.genero || "")}${r.motivo ? ` · «${escapeHtml(r.motivo)}»` : ""}</small></span>
            ${bloq ? `<span class="jg-bus-candado" title="Requiere cuenta">${CANDADO}</span>` : ""}
          </li>`;
    }).join("")
      : `<li class="jg-bus-nada" role="presentation">Nada se parece a «<span translate="no">${escapeHtml(q)}</span>». Prueba con un género (cartas, puzle, ritmo), «celular» o «con amigos».</li>`;
  }
  marcaBusqueda();
}
function marcaBusqueda() {
  const campo = $("vesBusca"), lista = $("vesBuscaLista");
  if (!campo || !lista) return;
  const abierta = !lista.hidden;
  campo.setAttribute("aria-expanded", String(abierta));
  for (const li of lista.querySelectorAll("[data-bus]")) li.setAttribute("aria-selected", String(Number(li.dataset.bus) === busActivo));
  if (abierta && busActivo >= 0) {
    campo.setAttribute("aria-activedescendant", "vesBus" + busActivo);
    const li = $("vesBus" + busActivo);
    if (li) li.scrollIntoView({ block: "nearest" });
  } else campo.removeAttribute("aria-activedescendant");
}
const cierraListaBus = () => { const l = $("vesBuscaLista"); if (l) { l.hidden = true; marcaBusqueda(); } };
function eligeBusqueda(k) {
  const r = busRes[k];
  if (!r) return;
  evento("jg_busca_elige", { juego: r.e.id, puesto: k + 1 });
  cierraListaBus();
  if (r.e.modo === "sitio") { ir(r.e.ruta); return; }
  salon.abre(r.e.id, $("vesBusca"));
}
function enganchaBuscador(h) {
  const caja = h.querySelector(".jg-bus"), campo = $("vesBusca"), lista = $("vesBuscaLista"), barra = h.querySelector(".jg-modos");
  if (!caja || !campo) return;
  /* En el celular la lupa despliega el campo sobre la barra (el selector
     de modo se esconde mientras tanto); ✕ o soltarlo vacío lo pliega. */
  const pliega = () => { campo.value = ""; pintaBusqueda(); barra.classList.remove("buscando"); };
  /* La barra sube hasta quedar pegada arriba, para que la lista tenga
     sitio debajo y no quede tras la barra de pestañas del celular. */
  const subeBarra = () => {
    const y = barra.getBoundingClientRect().top;
    if (y > 1 && matchMedia("(max-width: 720px)").matches) window.scrollTo({ top: window.scrollY + y });
  };
  caja.querySelector(".jg-bus-abre").onclick = () => { barra.classList.add("buscando"); subeBarra(); campo.focus({ preventScroll: true }); };
  caja.querySelector(".jg-bus-x").onclick = () => { pliega(); caja.querySelector(".jg-bus-abre").focus(); };
  campo.addEventListener("input", pintaBusqueda);
  campo.addEventListener("focus", () => { subeBarra(); if (campo.value.trim()) pintaBusqueda(); });
  campo.addEventListener("keydown", ev => {
    const n = busRes.length;
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      if (lista.hidden) { pintaBusqueda(); return; }
      if (n) { busActivo = (busActivo + (ev.key === "ArrowDown" ? 1 : -1) + n) % n; marcaBusqueda(); }
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      if (!lista.hidden && busActivo >= 0) eligeBusqueda(busActivo);
    } else if (ev.key === "Escape") {
      /* Primero cierra la lista; con la lista cerrada, borra y sale. */
      ev.preventDefault(); ev.stopPropagation();
      if (!lista.hidden) cierraListaBus(); else { pliega(); campo.blur(); }
    }
  });
  /* El toque sobre un resultado no le quita el foco al campo antes de
     tiempo (si no, `focusout` cerraba la lista y el clic caía en nada). */
  lista.addEventListener("pointerdown", ev => ev.preventDefault());
  lista.addEventListener("click", ev => {
    const li = ev.target.closest("[data-bus]");
    if (li) eligeBusqueda(Number(li.dataset.bus));
  });
  lista.addEventListener("pointermove", ev => {
    const li = ev.target.closest("[data-bus]");
    if (li && Number(li.dataset.bus) !== busActivo) { busActivo = Number(li.dataset.bus); marcaBusqueda(); }
  });
  caja.addEventListener("focusout", ev => {
    if (caja.contains(ev.relatedTarget)) return;
    cierraListaBus();
    if (!campo.value.trim()) barra.classList.remove("buscando");
  });
}
/* «/» lleva al buscador desde cualquier parte del salón, como en tantos
   sitios; no mientras se escribe en otro campo. */
document.addEventListener("keydown", ev => {
  if (ev.key !== "/" || ev.ctrlKey || ev.metaKey || ev.altKey || state.vista !== "vestibulo") return;
  const t = ev.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  const campo = $("vesBusca");
  if (!campo) return;
  ev.preventDefault();
  campo.closest(".jg-modos").classList.add("buscando");
  campo.focus();
});

/* ---------- el catálogo del salón ----------
   Las entradas (`salon-datos.js`) se rehacen en cada pintado: el orden
   por popularidad y las salas que esperan cambian solos. La miniatura y
   la ficha las pinta `salon.js`. */
let entradasVes = { solos: [], multi: [] }, nuevosVes = new Set();
const entradaVes = id => entradasVes.solos.find(e => e.id === id) || entradasVes.multi.find(e => e.id === id) || null;

/* Las salas a las que uno puede entrar: no las propias ni las de
   revancha, y no las dormidas (llevan seis horas sin nadie). */
function salasAbiertas() {
  if (!state.user) return [];
  const mias = new Set(state.mias.map(x => x.id)), ahora = fb.ahora();
  return state.salas.filter(s => s.anfitrion !== state.user.uid && !mias.has(s.id) && !s.origen && !salaInactiva(s, ahora) && salonVe(s.juego) && (s.juego !== "bt3" || bt3Visible()) && (s.juego !== "mkw" || bt3Visible()) && !salaEnObra(s.juego));
}

/* El podio de un juego, en su ficha: es la razón para abrir una sala de
   ese juego y no de otro. Sale de las filas que ya trajo la lectura de
   popularidad, así que no cuesta otra consulta: `ranks/<juego>` para los
   multijugador y, para los del club, su tabla de `soloRanks` con más gente
   (`podioSolo`). Debajo, tu marca: tu puesto y tu número, o la invitación a
   entrar en la tabla. Un podio de verdad (2.º · 1.º · 3.º, en escalones),
   porque una lista de tres renglones se leía como una nota al pie. */
const prefijoSolo = id => SOLO_PREFIJO[id] || SOLO_PREFIJO[String(id).replace(/club$/, "")] || "";
function podioHtml(e) {
  if (!state.user || !e || e.modo === "bots" || e.ranking === false || e.tipo === "sitio") return "";
  const yo = state.user.uid, fuera = uid => fb.estaVetado(uid);
  let top = [], total = 0, titulo = "Salón de la fama", valor, mio = null, enlace = "";
  if (e.modo === "multi") {
    const orden = ordenaRanks(Object.entries(state.tablas[e.id] || {}).filter(([uid]) => !fuera(uid)).map(([uid, f]) => Object.assign({ uid }, f)));
    top = orden.slice(0, 3); total = orden.length;
    valor = f => `${(f.puntos || 0).toLocaleString("es-CL")} pts`;
    const m = miFilaMulti(orden, yo);
    if (m) mio = { pos: m.pos, total: m.total, marca: valor(m.fila), extra: `${m.fila.ganadas || 0} ${m.fila.ganadas === 1 ? "ganada" : "ganadas"} de ${m.fila.jugadas || 0}${m.fila.mejorRacha > 1 ? ` · racha de ${m.fila.mejorRacha}` : ""}` };
    enlace = `<a class="jg-fp-ver" href="#ranks" data-rk="${escapeHtml(e.id)}">Ver la tabla →</a>`;
  } else {
    const pre = prefijoSolo(e.id);
    if (!pre) return "";
    const p = podioSolo(state.soloTablas, pre, yo, fuera);
    if (p) {
      top = p.top; total = p.total;
      valor = f => valorMarca(p.cat, f);
      const modo = nombreCategoria(p.cat).split(" · ").slice(1).join(" · ");
      if (modo) titulo += ` · ${modo}`;
    }
    const m = miMarcaSolo(state.soloTablas, pre, yo, fuera);
    if (m) mio = { pos: m.pos, total: m.total, marca: valorMarca(m.cat, m.fila), extra: (p && m.cat === p.cat) ? "" : nombreCategoria(m.cat).split(" · ").slice(1).join(" · ") };
  }
  const nombre = f => mezcla(f, perfilDe(f.uid)).nombre || f.nombre || "Jugador";
  const cara = (f, t) => { const q = mezcla(f, perfilDe(f.uid)); return avatarMarco(q.foto, q.nombre || f.nombre, q.color || colorForUid(f.uid), marcoDeUid(f.uid), t); };
  /* Los escalones van 2.º · 1.º · 3.º; con menos de tres, el hueco queda
     como un escalón vacío («libre»), que también invita. */
  const escalon = i => {
    const f = top[i];
    if (!f) return `<li class="p${i + 1} libre"><span class="jg-fp-cara"><i>?</i></span><span class="jg-fp-n">Libre</span><span class="jg-fp-pie"><b>${i + 1}</b></span></li>`;
    return `<li class="p${i + 1}${f.uid === yo ? " yo" : ""}"><span class="jg-fp-cara">${cara(f, i === 0 ? 46 : 38)}${i === 0 ? '<span class="jg-fp-corona" aria-hidden="true">👑</span>' : ""}</span>` +
      `<span class="jg-fp-n" translate="no">${escapeHtml(nombre(f))}</span><span class="jg-fp-v">${escapeHtml(valor(f))}</span><span class="jg-fp-pie"><b>${i + 1}</b></span></li>`;
  };
  const podio = top.length
    ? `<ol class="jg-fp-podio" aria-label="Los tres primeros">${[1, 0, 2].map(escalon).join("")}</ol>`
    : `<p class="jg-fp-vacio">Nadie ha entrado aún en esta tabla: el primer puesto está libre.</p>`;
  const tu = mio
    ? `<div class="jg-fp-tu${mio.pos <= 3 ? " podio" : ""}"><span class="jg-fp-tu-pos">#${mio.pos}</span><span class="jg-fp-tu-t"><b>Tu mejor marca: ${escapeHtml(mio.marca)}</b><small>${mio.pos <= 3 ? "Estás en el podio. Defiéndelo." : `Vas #${mio.pos} de ${mio.total}.`}${mio.extra ? ` · ${escapeHtml(mio.extra)}` : ""}</small></span></div>`
    : `<div class="jg-fp-tu nada"><span class="jg-fp-tu-pos">–</span><span class="jg-fp-tu-t"><b>Aún no tienes marca aquí</b><small>${e.modo === "multi" ? "Juega una sala y entras en la tabla." : "Juega una partida y entras en la tabla."}</small></span></div>`;
  return `<section class="jg-fp" aria-label="${escapeHtml(titulo)}"><header><span>🏆 ${escapeHtml(titulo)}</span>${enlace}</header>${podio}${tu}</section>`;
}

const salon = crearSalon({
  arteSala: k => arteSala(k),
  entrada: entradaVes,
  invitado: () => state.invitado,
  esNuevo: id => nuevosVes.has(id),
  opciones: k => OPCIONES[k] || [],
  rapidas: k => RAPIDAS[k] || [],
  salasDe: k => salasAbiertas().filter(s => s.juego === k).sort((x, y) => (x.at || 0) - (y.at || 0))
    .map(s => Object.assign({}, s, { nombre: nombreVivo(s.anfitrion, s.nombre) })),
  podioDe: podioHtml,
  /* Todas las entradas del salón, ya por popularidad: de ahí salen los «parecidos» de la ficha. */
  todas: () => [...entradasVes.solos, ...entradasVes.multi],
  /* Desde la ficha, el manual abre en la versión elegida en sus opciones:
     es la que se va a jugar. */
  reglas: (e, ops) => e.modo === "multi" ? abreReglas(e.id, { modo: modoReglas(e.id, ops), nombre: e.nombre }) : abreReglas(e.reglas),
  equipos: ops => { if (state.user) abreEquipos({ uid: state.user.uid, formato: ops.formato }); },
  login: id => entrarConGoogle(id),
  crearSala: (k, ops) => crear(k, Object.assign(porOmision(k), ops)),
  enObra: k => salaEnObra(k),
  entrarSala: pid => entrar(pid),
  esFavorito: id => esFavorito(tusJuegos, id),
  alternaFavorito: id => {
    const si = !esFavorito(tusJuegos, id);
    cambiaTusJuegos(v => alternaFavorito(v, id, fb.ahora(), si));
    evento("jg_favorito", { juego: id, si: si ? 1 : 0 });
  }
});

/* ---------- «Tus juegos» (juegos/tus-juegos.js) ----------
   La fila de arriba del salón: los favoritos ⭐ y lo último jugado. Con
   cuenta, en `users/<uid>/tusJuegos` (en vivo: otro aparato marca una
   estrella y aquí aparece); como invitado, en este aparato. Lo jugado como
   invitado pasa a la cuenta al iniciar sesión y se borra del aparato, para
   que quien use el mismo computador después no lo vea. */
const tjDelAparato = () => { try { return limpiaTusJuegos(JSON.parse(localStorage.getItem(GUARDA_TUS_JUEGOS) || "{}")); } catch (e) { return limpiaTusJuegos({}); } };
let tusJuegos = tjDelAparato(), offTusJuegos = null, tjUid = "", tjPid = "", tjFirma = "";
function cambiaTusJuegos(f) {
  tusJuegos = f(tusJuegos);
  if (state.user && tjUid === state.user.uid) fb.cambiaTusJuegos(tjUid, v => f(limpiaTusJuegos(v))).catch(e => console.warn("[juegos] tus juegos", e));
  else { try { localStorage.setItem(GUARDA_TUS_JUEGOS, JSON.stringify(tusJuegos)); } catch (e) { /* sin almacenamiento: dura la visita */ } }
  pintaTusJuegos();
}
function anotaJugadoTJ(id) { if (id) cambiaTusJuegos(v => anotaJugado(v, id, fb.ahora())); }
function anotaRutaTJ(ruta) { anotaJugadoTJ(idDeRuta(ruta, SOLOS)); }
function enganchaTusJuegos(uid) {
  sueltaTusJuegos();
  tjUid = uid;
  const local = tjDelAparato();
  if (Object.keys(local.fav).length || Object.keys(local.rec).length) {
    tusJuegos = local;
    fb.cambiaTusJuegos(uid, v => juntaTusJuegos(v, local))
      .then(() => { try { localStorage.removeItem(GUARDA_TUS_JUEGOS); } catch (e) { /* nada */ } })
      .catch(e => console.warn("[juegos] tus juegos", e));
  } else tusJuegos = limpiaTusJuegos({});
  offTusJuegos = fb.watchTusJuegos(uid, v => {
    if (tjUid !== uid) return;
    tusJuegos = limpiaTusJuegos(v);
    pintaTusJuegos();
    salon.pintaFav();
  });
}
function sueltaTusJuegos() {
  if (offTusJuegos) { try { offTusJuegos(); } catch (e) { /* ya estaba */ } }
  offTusJuegos = null; tjUid = ""; tjPid = "";
  tusJuegos = tjDelAparato();
  pintaTusJuegos();
  salon.pintaFav();
}
function pintaTusJuegos() {
  const sec = $("vesTuyosSec"), ul = $("vesTuyos");
  if (!sec || !ul || !entradasVes) return;
  const fila = filaTusJuegos(tusJuegos, [...entradasVes.solos, ...entradasVes.multi]);
  const inv = state.invitado;
  const lista = fila.map(x => ({ id: x.e.id, fav: x.fav, cuando: x.fav ? "" : haceCuanto(x.at) }));
  const firma = JSON.stringify([inv, lista]);
  if (firma === tjFirma) return;
  tjFirma = firma;
  sec.hidden = !fila.length;
  const favs = fila.filter(x => x.fav).length;
  $("vesTuyosP").textContent = favs
    ? "Tus favoritos y lo último que jugaste."
    : "Lo último que jugaste. Toca ☆ Favorito en la ficha de un juego para dejarlo siempre aquí.";
  ul.innerHTML = fila.map((x, i) => salon.mini(x.e, { invitado: inv, fav: x.fav, cuando: lista[i].cuando })).join("");
  portadaLienzo();
}

/* ---------- pintado: el vestíbulo ---------- */
let vesFirma = "";
function pintaVestibulo() {
  $("vesAviso").innerHTML = state.fallo ? avisoReglas(state.fallo) : "";
  const inv = state.invitado;
  if (!inv) pintaMonedas();
  /* Una sala que lleva seis horas esperando sin que nadie entre se
     cierra, y mientras tanto no se ofrece. */
  const ahoraV = fb.ahora();
  if (!inv) for (const s of state.salas) if (salaInactiva(s, ahoraV)) cierraInactiva(s.id);
  const abiertas = salasAbiertas();

  /* El catálogo: los multijugador por popularidad (la de la última visita
     mientras llega la de hoy), los del club también, y las prácticas
     contra bots al final, que son la versión pequeña de un multijugador. */
  const orden = ordenPopular(Object.keys(JUEGOS)).filter(salonVe).filter(k => k !== "bt3" || bt3Visible()).filter(k => k !== "mkw" || bt3Visible());   // BT3 y MKW: solo los amigos
  const celular = enCelular();
  entradasVes = entradasSalon(JUEGOS, orden, { beta: state.beta === true });   // lo que está a prueba, solo a los beta testers
  /* En el celular, lo que se juega con el dedo primero (`ordenaEntradas`). */
  entradasVes.multi = ordenaEntradas(entradasVes.multi, { invitado: inv, celular });
  if (!bt3Visible()) entradasVes.solos = entradasVes.solos.filter(e => e.juego !== "bt3" && e.juego !== "mkw");
  if (SOLO_LOCAL) { entradasVes.solos = entradasVes.solos.filter(e => SOLO_LOCAL.has(e.juego)); entradasVes.multi = entradasVes.multi.filter(e => SOLO_LOCAL.has(e.juego || e.id)); }
  const posClub = Object.fromEntries(ordenPopular(SOLOS.filter(x => x.popular).map(x => x.popular)).map((k, i) => [k, i]));
  const rango = new Map(entradasVes.solos.map((e, i) => [e.id, e.popular ? posClub[e.popular] : 100 + i]));
  /* Al invitado, primero los cuatro destacados (los que se juegan sin cuenta y se guardan al entrar). */
  const destacado = id => inv && DESTACADOS_INVITADO.includes(id) ? DESTACADOS_INVITADO.indexOf(id) - 1000 : 0;
  entradasVes.solos.sort((x, y) => destacado(x.id) - destacado(y.id) || rango.get(x.id) - rango.get(y.id));
  /* …y lo que se juega aquí antes que lo que pide cuenta o solo va en el PC. */
  entradasVes.solos = ordenaEntradas(entradasVes.solos, { invitado: inv, celular });
  nuevosVes = nuevos([...entradasVes.solos, ...entradasVes.multi], ahoraV);
  indiceVes = indiceBusqueda([...entradasVes.solos, ...entradasVes.multi, ...SITIOS_BUSCA]);
  const porJuego = {};
  for (const s of abiertas) porJuego[s.juego] = (porJuego[s.juego] || 0) + 1;
  /* «Más jugado» solo con datos de popularidad de verdad: sin ellos el
     primero es el primero de la tabla y la etiqueta mentiría. */
  const top = Object.keys(state.popular).length ? orden[0] : "";
  const anchas = anchasSalon(entradasVes.solos, entradasVes.multi);
  const marcas = e => ({ invitado: inv, nuevo: nuevosVes.has(e.id), top: e.id === top, salas: porJuego[e.id] || 0, ancha: anchas.has(e.id) });
  const firma = JSON.stringify([inv, [...nuevosVes], top, porJuego, entradasVes.solos.map(e => e.id), entradasVes.multi.map(e => e.id)]);
  if (firma !== vesFirma || !$("vesElige").firstElementChild) {
    vesFirma = firma;
    /* Repintar quita el foco de la tarjeta que lo tenía (alguien abrió
       una sala justo mientras uno recorría el catálogo con el teclado). */
    const foco = document.activeElement && document.activeElement.closest ? document.activeElement.closest("#vesSalon .jg-mn") : null;
    $("vesSolos").innerHTML = entradasVes.solos.map(e => salon.tarjeta(e, marcas(e))).join("");
    $("vesElige").innerHTML = entradasVes.multi.map(e => salon.tarjeta(e, marcas(e))).join("");
    if (foco) { const b = document.querySelector(`#vesSalon .jg-mn[data-id="${foco.dataset.id}"] .jg-mn-abre`); if (b) b.focus({ preventScroll: true }); }
  }
  pintaTusJuegos();
  $("vesNSolo").textContent = entradasVes.solos.length;
  $("vesNMulti").textContent = entradasVes.multi.length;
  $("vesNTodos").textContent = entradasVes.solos.length + entradasVes.multi.length;
  aplicaFiltro();
  aplicaModo();
  salon.refresca();
  if (inv) return;

  const mias = new Set(state.mias.map(x => x.id));
  $("vesCuenta").textContent = abiertas.length;
  /* El botón del catálogo multijugador hace lo más probable: entrar en la
     sala que lleva más rato esperando. Sin ninguna, no hay atajo. */
  const rapida = $("vesRapida");
  const primera = abiertas.slice().sort((x, y) => (x.at || 0) - (y.at || 0))[0];
  rapida.hidden = !primera;
  if (primera) {
    rapida.innerHTML = `Unirme a <span translate="no">${escapeHtml(nombreVivo(primera.anfitrion, primera.nombre) || "alguien")}</span> <small>${escapeHtml((JUEGOS[primera.juego] || {}).nombre || primera.juego)}</small>`;
    rapida.onclick = () => entrar(primera.id);
  }

  $("vesSalas").innerHTML = abiertas.length ? abiertas.map(s => {
    const j = JUEGOS[s.juego] || {}, n = Object.keys(s.jugadores || {}).length, cupo = cupoDe(s);
    return `
    <div class="jg-sala" style="--c:${j.color || "#888"}">
      <span class="jg-sala-ico" aria-hidden="true">${escapeHtml(ICONO[s.juego] || "●")}</span>
      <div class="jg-sala-txt">
        <b>${escapeHtml(j.nombre || s.juego)}</b>
        <span translate="no">${nombreHtml(s.anfitrion, escapeHtml(nombreVivo(s.anfitrion, s.nombre) || "Alguien"))} · ${escapeHtml(timeAgo(s.at))}</span>
        <span class="jg-sala-cupo" title="${n} de ${cupo} dentro"><i style="width:${Math.round(100 * n / cupo)}%"></i></span>
      </div>
      <div class="jg-sala-der"><small>${n}/${cupo}</small>
        <button class="btn" data-entrar="${escapeHtml(s.id)}">Entrar</button></div>
    </div>`;
  }).join("")
    : `<div class="vacio">No hay ninguna sala abierta ahora mismo.<br>Abre tú una y pasa el enlace.</div>`;
  for (const b of $("vesSalas").querySelectorAll("[data-entrar]")) {
    b.onclick = () => entrar(b.getAttribute("data-entrar"));
  }

  $("vesMias").innerHTML = state.mias.length ? state.mias.map(m => `
    <div class="jg-sala jg-sala-mia" style="--c:${(JUEGOS[m.juego] || {}).color || "#888"}">
      <span class="jg-sala-ico" aria-hidden="true">${escapeHtml(ICONO[m.juego] || "●")}</span>
      <div class="jg-sala-txt">
        <b>${escapeHtml((JUEGOS[m.juego] || {}).nombre || m.juego)}</b>
        <span>${escapeHtml(timeAgo(m.at))}</span>
      </div>
      <div class="jg-sala-der">
        <button class="btn2" data-abrir="${escapeHtml(m.id)}">Abrir</button>
        <button class="mini del" data-olvidar="${escapeHtml(m.id)}" title="Quitarla de tu lista">✕</button></div>
    </div>`).join("")
    : `<div class="vacio">Todavía no has jugado ninguna partida.</div>`;
  for (const b of $("vesMias").querySelectorAll("[data-abrir]")) {
    b.onclick = () => ir("#p/" + b.getAttribute("data-abrir"));
  }
  for (const b of $("vesMias").querySelectorAll("[data-olvidar]")) {
    b.onclick = () => fb.olvidarMia(b.getAttribute("data-olvidar"), state.user.uid).catch(avisa);
  }

  /* Las partidas que se pueden mirar. Las mías ya están arriba, y un
     anuncio viejo es de una partida que alguien dejó a medias sin
     cerrar la pestaña: la base no lo sabe, así que se filtra aquí. */
  const fresco = fb.ahora() - fb.EN_CURSO_FRESCO;
  const vivas = state.enCurso.filter(x => !mias.has(x.id) && (x.at || 0) > fresco && salonVe(x.juego) && (x.juego !== "bt3" || bt3Visible()) && (x.juego !== "mkw" || bt3Visible()) && !salaEnObra(x.juego));
  $("vesNCurso").textContent = vivas.length;
  $("vesEnCurso").innerHTML = vivas.length ? vivas.map(x => {
    const j = JUEGOS[x.juego] || {};
    return `
    <div class="jg-sala" style="--c:${j.color || "#888"}">
      <span class="jg-sala-ico" aria-hidden="true">${escapeHtml(ICONO[x.juego] || "●")}</span>
      <div class="jg-sala-txt">
        <b>${escapeHtml(j.nombre || x.juego)}</b>
        <span>${escapeHtml(x.nombres || "")}</span>
      </div>
      <div class="jg-sala-der"><small>${x.n || ""}</small>
        <button class="btn2" data-mirar="${escapeHtml(x.id)}">Mirar</button></div>
    </div>`;
  }).join("")
    : `<div class="vacio">No hay partidas en juego ahora mismo.</div>`;
  for (const b of $("vesEnCurso").querySelectorAll("[data-mirar]")) {
    b.onclick = () => ir("#p/" + b.getAttribute("data-mirar"));
  }
  /* En el móvil una caja vacía se pliega a su cabecera: tres avisos de
     «no hay nada» apilados empujaban el catálogo una pantalla abajo. */
  for (const [id, n] of [["vesSalas", abiertas.length], ["vesMias", state.mias.length], ["vesEnCurso", vivas.length]])
    $(id).closest(".jg-lado-caja").classList.toggle("vacia", !n);
  portadaLienzo();
}

/* «Tus juegos» muestra el lienzo de verdad, en vivo (juegos/lienzo/mini.js),
   encima de su foto; la tarjeta del catálogo lleva la foto, como todas. Cada
   repintado trae un canvas nuevo; los que ya no están se apagan. */
const minisLienzo = new Map();
function portadaLienzo() {
  for (const [c, m] of minisLienzo) if (!c.isConnected || state.vista !== "vestibulo") { m.apaga(); minisLienzo.delete(c); }
  if (!state.user || state.vista !== "vestibulo") return;
  for (const arte of document.querySelectorAll('.jg-tj[data-id="lienzo"] .jg-mn-arte')) {
    if (arte.querySelector("canvas.jg-lz-vivo")) continue;
    const c = document.createElement("canvas");
    c.className = "jg-lz-vivo";
    c.setAttribute("aria-hidden", "true");
    const foto = arte.querySelector("img");
    if (foto) foto.after(c); else arte.prepend(c);
    const m = crearMini(fb, c);
    m.enciende();
    minisLienzo.set(c, m);
  }
}

function avisoReglas(err) {
  const cod = (err && (err.code || err.message)) || "";
  return `<div class="aviso">
    <b>No se puede leer la base de datos.</b>
    ${cuerpoReglas(cod, null)}
    <div style="margin-top:8px">
      <a href="${escapeHtml(URL_REGLAS)}" target="_blank" rel="noopener">ver el archivo de reglas</a> ·
      <a href="${CONSOLA_REGLAS}" target="_blank" rel="noopener">abrir la consola de Firebase</a>
    </div>
  </div>`;
}

/* ---------- pintado: la partida ---------- */
let bt3Revisando = false, bt3Revisada = false;   // (la pregunta de acceso a BT3 de una sala privada: una vez)
function pintaPartida() {
  const p = state.partida, est = state.estado;
  if (!p) {
    ambientar("");
    $("jgTitulo").textContent = state.cargando ? "Abriendo…" : "Esa partida ya no existe";
    $("jgInvita").innerHTML = state.fallo ? avisoReglas(state.fallo)
      : state.cargando ? "" : `<div class="vacio">La sala se cerró o el enlace no es correcto.</div>`;
    desmontaJuego();
    $("jgFin").innerHTML = "";
    return;
  }

  /* BT3 es privado (bt3-amigos.js): a quien no está en la lista de amigos no se le muestra nada de la sala —ni
     el juego, ni quiénes están, ni el chat, ni «Unirse»—, aunque tenga el enlace. Mientras el Worker no contesta
     (`/soy`, una vez por sesión) dice que se está comprobando, y al llegar la respuesta la sala se repinta. */
  const privada = (p.juego === "bt3" || p.juego === "mkw") && !bt3Visible();
  $("jgChat").hidden = privada;
  if (privada) {
    ambientar(""); desmontaJuego();
    $("jgTitulo").textContent = "Sala privada"; $("jgTitulo").style.color = "";
    $("jgQuienes").innerHTML = ""; $("jgAbandonar").style.display = "none";
    for (const id of ["jgMirando", "jgHost", "jgRevancha", "jgFin"]) $(id).innerHTML = "";
    $("jgInvita").innerHTML = `<div class="jg-invita"><b>${bt3Revisando ? "Comprobando el acceso…" : "Esta sala es privada."}</b></div>`;
    if (!bt3Revisando && !bt3Revisada) {
      bt3Revisando = true;
      revisaBt3().then(() => { bt3Revisando = false; bt3Revisada = true; if (state.vista === "partida") pintaPartida(); });
      $("jgInvita").innerHTML = '<div class="jg-invita"><b>Comprobando el acceso…</b></div>';
    }
    return;
  }
  /* Una sala de un juego «trabajando para usted» (SALAS_EN_OBRA), abierta
     por un enlace o desde «mis salas»: solo el cartel, sin el juego (está
     roto) y con la salida para jugar solo si la hay. */
  const obra = salaEnObra(p.juego);
  if (obra) {
    ambientar(""); desmontaJuego();
    $("jgTitulo").textContent = (JUEGOS[p.juego] || {}).nombre || "Sala"; $("jgTitulo").style.color = "";
    for (const id of ["jgMirando", "jgHost", "jgRevancha", "jgFin"]) $(id).innerHTML = "";
    $("jgInvita").innerHTML = `<div class="jg-invita jg-obra"><b>🚧 Trabajando para usted</b>
      <span>Las salas de ${escapeHtml((JUEGOS[p.juego] || {}).nombre || "este juego")} están en arreglo: por ahora no se juegan en línea.</span>
      ${obra.solo ? `<a class="btn" href="${escapeHtml(obra.solo)}">▶ Jugar solo mientras tanto</a>` : ""}</div>`;
    return;
  }

  const j = JUEGOS[p.juego] || { nombre: p.juego, color: "#888" };
  $("jgTitulo").textContent = j.nombre;
  $("jgTitulo").style.color = j.color;
  pintaQuienes(p, est);

  const enJuego = !datosFin(p, est) && (p.jugadores || {})[state.user.uid];
  $("jgAbandonar").style.display = enJuego && est.listos ? "" : "none";

  /* Un enlace permite ver la invitación; entrar requiere aceptarla. Y
     si ya no se puede entrar —la partida empezó—, se puede **mirar**: el
     módulo del juego se monta igual que para un jugador, porque todo lo
     que pinta sale del registro, que es público. Lo que no puede es
     escribir: `jugar()` se niega a quien no está en la ficha, así que
     ninguna pantalla tiene que saber que existe el modo espectador. */
  if (!p.jugadores?.[state.user.uid]) {
    $("jgRevancha").innerHTML = "";
    const admite = p.estado === "esperando" && !p.fin && est.jugadores.length < cupoDe(p);
    if (admite) {
      $("jgMirando").innerHTML = "";
      ambientar(""); desmontaJuego(); $("jgFin").innerHTML = "";
      $("jgInvita").innerHTML = '<div class="jg-invita"><b>Te han invitado a jugar</b>' +
        '<p>Únete para comenzar la partida con quienes están dentro.</p>' +
        '<button class="btn" id="jgUnirse">Unirse a la partida</button></div>';
      const unir = $("jgUnirse");
      unir.onclick = async () => { unir.disabled = true; await entrar(state.pid); if (unir.isConnected) unir.disabled = false; };
    } else {
      const acabada = !!datosFin(p, est);
      /* El Presidente no se acaba: quien mira puede sentarse, y la mesa
         le hace sitio al empezar la ronda siguiente. */
      const sentarse = p.juego === "presidente" && p.estado === "jugando" && !acabada;
      $("jgMirando").innerHTML = `<div class="jg-mirando"><span aria-hidden="true">👁</span>
        <b>Estás mirando esta partida.</b>
        <span>${acabada ? "Ya terminó: esto es cómo quedó." : sentarse ? "Puedes sentarte: entras al empezar la ronda siguiente." : est.listos ? "Lo ves en directo; puedes escribir en el chat, pero no jugar." : "Todavía no ha empezado."}</span>
        ${sentarse ? '<button class="btn" id="jgSentarse">Sentarte a la mesa</button>' : ""}</div>`;
      const sen = $("jgSentarse");
      if (sen) sen.onclick = async () => { sen.disabled = true; await entrar(state.pid); if (sen.isConnected) sen.disabled = false; };
      $("jgInvita").innerHTML = "";
      if (est.listos) {
        ambientar(acabada ? "" : p.juego);
        montaJuego(p);
        if (modulo) modulo.actualizar(p, est);
        pintaFin(p, est);
      } else { ambientar(""); desmontaJuego(); $("jgFin").innerHTML = ""; }
    }
    pintaChat();
    return;
  }
  $("jgMirando").innerHTML = "";

  /* Mientras falte gente, el enlace es lo único que hay que hacer. */
  $("jgInvita").innerHTML = est.listos ? "" : panelEspera(p, est);
  if (!est.listos && $("jgCopiar")) {   // (M22: a quien echaron de Mario Kart no se le arma la caja: panelEspera da "")
    $("jgCopiar").onclick = async () => {
      const campo = $("jgUrl");
      campo.select();
      try { await navigator.clipboard.writeText(enlace()); $("jgCopiar").textContent = "Copiado"; }
      catch (e) { $("jgCopiar").textContent = "Copia a mano ↑"; }
    };
    const emp = $("jgEmpezar");
    if (emp) emp.onclick = () => {
      emp.disabled = true;
      fb.setEstado(state.pid, "jugando").catch(e => { emp.disabled = false; avisa(e); });
    };
  }

  ambientar(est.listos && !datosFin(p, est) ? p.juego : "");
  /* El último tramo acelera la música hasta un 12 %: el «hurry up» de
     las recreativas. Antes del 70 % no se toca, para que el tema suene
     a su tempo casi toda la partida y el cambio se note cuando llega. */
  ajustarMusica({ tempo: 1 + 0.12 * Math.max(0, (progreso(est, p.juego) - 0.7) / 0.3) });
  entraSolo(p, est);
  montaJuego(p);
  if (modulo) modulo.actualizar(p, est);
  pintaRevancha(p, est);
  pintaFin(p, est);
  /* El anfitrión partió de nuevo: en un juego que sigue solo, se va con él sin preguntar. Una vez por sala. */
  if (p.revancha && modulo?.sigue?.() && seguida !== state.pid && !pidiendoRevancha) { seguida = state.pid; revancha(p, est); }
}
let seguida = "";

/* En el celular la partida entra sola a la pantalla completa de la sala, sin
   pedir la del navegador (que necesita un gesto y en el iPhone no existe).
   Una vez por sala: quien sale con ✕ se queda afuera. */
const celular = crearCelular(() => {
  const p = state.vista === "partida" ? state.partida : null;
  return { vista: state.vista.startsWith("solo-") ? "solo" : state.vista, juego: p ? p.juego : state.vista.startsWith("solo-") ? state.vista.slice(5) : "",
    jugando: !!(p && state.estado && state.estado.listos && !datosFin(p, state.estado)), nombre: p && JUEGOS[p.juego] ? JUEGOS[p.juego].nombre : "" };
});
let inmSola = "";
function entraSolo(p, est) {
  celular.pinta();
  if (!est.listos || datosFin(p, est) || inmSola === state.pid || CEL_PROPIO.has(p.juego) || !esTelefono()) return;
  inmSola = state.pid;
  ponInmersivo(true, true);
}

/* Una sala de dos se cierra sola al llenarse, así que ahí no hay nada
   que decidir. Una de más de dos no se llena nunca — cuatro dentro de
   seis se quedan esperando a dos que no van a venir — así que alguien
   tiene que decir «ya está», y ese alguien es quien la abrió, que es
   quien puso las condiciones. */
function panelEspera(p, est) {
  const cupo = est.cupo || 2;
  // (Mario Kart, M22: los echados y los que se fueron ya no cuentan, y al echado no se le ofrece invitar)
  if (p.juego === "mkw" && est.fuera && est.fuera[state.user.uid]) return "";
  const dentro = p.juego === "mkw" ? (est.jugadores || []).filter(j => !(est.fuera && est.fuera[j.uid])).length : (est.jugadores || []).length;
  const min = minimoDe(p);
  const anfitrion = p.anfitrion === state.user.uid;
  const varios = cupo > min || ((p.juego === "pool" || p.juego === "tapitas") && cupo > 2);
  return `
    <div class="jg-invita">
      <b>${varios ? `${dentro} de ${cupo} dentro.` : "Falta el otro jugador."}</b>
      <p>Pásale este enlace a quien quieras: en cuanto entre,
         ${p.juego === "haxball" ? "aparece en el vestíbulo de equipos" : (p.juego === "bt3" || p.juego === "mkw") ? "aparece en el vestíbulo de la sala" : varios ? "aparece en la partida" : "la partida empieza sola"}.</p>
      <div class="jg-enlace">
        <input class="inp" id="jgUrl" readonly value="${escapeHtml(enlace())}">
        <button class="btn2" id="jgCopiar">Copiar</button>
      </div>
      ${p.juego === "haxball" ? `<div class="jg-nota">Elijan equipo abajo: quien abrió la sala empieza el partido.</div>`
        : p.juego === "mkw" ? `<div class="jg-nota">El anfitrión abre las carreras abajo cuando estén todos (la CPU completa los lugares libres); quien llegue con la copa andando se suma en la carrera siguiente.</div>`
        : p.juego === "bt3" ? `<div class="jg-nota">${varios ? "Cuando estén todos, el organizador empieza el torneo abajo." : "Elijan abajo quién es el anfitrión: él empieza la pelea."}</div>`
        : p.juego === "pool" || p.juego === "tapitas" && varios ? `<div class="jg-nota">Dos contra dos: empieza sola cuando entren los cuatro. Quien abrió la sala juega con el compañero que eligió.</div>`
        : !varios ? ""
        : anfitrion && dentro >= min
          ? `<button class="btn jg-empezar" id="jgEmpezar">Empezar con ${dentro}</button>`
        : anfitrion
          ? `<div class="jg-nota">Hacen falta ${min} para poder empezar.</div>`
          : `<div class="jg-nota">Empieza cuando lo diga quien abrió la sala.</div>`}
    </div>`;
}

const enlace = () => location.origin + location.pathname + "#p/" + state.pid;

function montaJuego(p) {
  /* Quien mira y se sienta (el Presidente deja entrar con la partida en
     marcha) necesita la pantalla de jugador, no la de mirón. */
  if (pidMontado === state.pid && modulo && mirandoMontado === !soyJugador()) return;
  if (salto && salto === state.pid && modulo?.pasa && soyJugador()) {   // la revancha de un juego que sigue en el mismo marco
    salto = ""; modulo.pasa(state.pid); pidMontado = state.pid; mirandoMontado = false;
    return;
  }
  salto = "";
  desmontaJuego();
  const fab = FABRICAS[p.juego];
  if (!fab) { $("jgHost").innerHTML = `<div class="vacio">Ese juego no existe en esta versión.</div>`; return; }
  /* `secreto` solo lo usan cartas, Flip 7 y el cacho, pero se pasa a
     todos: el contrato de un juego es un objeto, y ramificarlo por juego
     lo convierte en cuatro. */
  modulo = fab({
    uid: state.user.uid, pid: state.pid, jugar, terminar, ahora: fb.ahora,
    /* Salir de la sala, lo mismo que «← Vestíbulo» de la cabecera: para
       un juego cuyo marco tapa la página (BT3 a pantalla completa) y que
       ofrece su propio botón de salida. */
    salir: salirDeLaPartida,
    /* Partir de nuevo con los mismos, desde dentro del juego, y empezar una sala que espera (Trastienda). */
    otra: cambios => revancha(state.partida, state.estado, cambios),
    empezar: () => fb.setEstado(state.pid, "jugando"),
    /* El modo inmersivo de la sala (la pantalla completa del sitio, con el chat flotante): Mario Kart lo pone solo al
       empezar la copa y lo saca al volver al vestíbulo. */
    inmersivo: si => ponInmersivo(si),
    /* Escribir en el chat de la sala a nombre de quien está: para que una
       decisión a mano quede a la vista de todos (BT3: «Dar la victoria»). */
    chat: texto => fb.mandaChat(state.pid, { uid: state.user.uid, nombre: state.user.name }, texto).catch(() => false),
    /* Quien mira monta el mismo módulo, que con esto sabe que no debe
       pintar una mano «suya» ni ofrecer botones que no van a escribir. */
    mirando: !soyJugador(),
    /* Un espectador no tiene mano propia, y leer `misPartidas` de una
       partida en la que no está solo devolvería vacío tras un viaje. */
    /* La foto de un jugador con el marco de su perfil, para que las mesas
       la pinten igual que la cabecera. Sin `data-perfil`: dentro de un
       juego un clic en un asiento puede ser una jugada. */
    avatar: (j, tam, color) => avatarMarco(fotoSana(j.foto, true), j.nombre, color || colorSano(j.color) || colorForUid(j.uid || ""), j.marco || marcoDeUid(j.uid), tam),
    tacoDe: tacoDeUid,
    tacos: state.user ? tacosPool : null,
    secreto: () => soyJugador()
      ? fb.leerSecreto(state.pid, state.user.uid) : Promise.resolve(null),
    /* La pantalla avisa cuando acaba de contar una jugada: el cartel del
       final espera a que la cadena que ganó la partida se haya visto. */
    listo: () => { if (state.partida && state.estado) { pintaRevancha(state.partida, state.estado); pintaFin(state.partida, state.estado); } },
    /* Un juego cuyo reductor depende de algo que llega tarde (el
       simulador de Pokémon, que se baja aparte) pide aquí que se vuelva
       a reducir la partida en cuanto lo tiene. */
    rehaz: () => { if (state.partida) { state.estado = reducir(state.partida); vistePerfiles(state.estado); render(); } }
  });
  modulo.montar($("jgHost"));
  pidMontado = state.pid;
  mirandoMontado = !soyJugador();
  if (enInmersivo()) reajusta();
}

/* La sala a la que se está pasando sin desmontar el juego (Trastienda: «Volver
   a jugar» conserva el marco, y con él la pantalla completa y lo cargado). Vale
   desde que se entra en ella hasta que su pantalla la toma, en `montaJuego`. */
let salto = "";
function desmontaJuego() {
  if (salto && salto === state.pid && modulo) return;
  if (modulo) { try { modulo.destruir(); } catch (e) {} modulo = null; }
  pidMontado = "";
  const h = $("jgHost");
  if (h) h.innerHTML = "";
}

/* ---------- el cartel de fin ----------
   Va en una capa fija por encima de todo y no en un bloque debajo del
   tablero, que es donde estaba: un tablero de cuadritos grande mide
   más que la pantalla, así que el cartel salía bajo el pliegue y la
   partida parecía acabar sin decir nada. Dos decisiones más:

   - **Se dibuja en cuanto el reductor sabe que hay ganador**, sin
     esperar a que `fin` esté escrito en la base. Escribirlo es una ida
     y vuelta a la red que puede fallar (o quedarse a medias si las
     reglas no están publicadas), y quien acaba de ganar no tiene por
     qué mirar una pantalla muerta mientras tanto.
   - **Se puede cerrar** con la ✕, y queda cerrado para esa partida:
     mirar el tablero final es la mitad de la gracia, y un cartel que
     vuelve a salir en cada repintado tapa justo eso. */
function datosFin(p, est) {
  if (p.fin) return { ganador: p.fin.ganador || "", motivo: p.fin.motivo || "" };
  if (est && est.fase === "fin") return { ganador: est.ganador || "", motivo: est.motivo || "" };
  return null;
}

const CARA = { gano: "🏆", perdi: "😫", empate: "🤝", mirando: "🏁" };
const FANFARRIA = { gano: "victoria", perdi: "derrota", empate: "empate", mirando: "victoria" };

/* Cuánto se deja ver la última jugada antes de tapar el tablero, por
   juego: lo que dura su animación y un respiro para leer el marcador.
   En cartas es el choque entero (`CHOQUE`, 2,6 s): la ronda que gana
   el trío se enseña igual que las demás. Worms no pone fanfarria — el
   marco tiene su propio audio y su propio final. */
const PAUSA_FIN = { tenis: 3500, minigolf: 1200, trastienda: 2500, cuadritos: 1400, reversi: 1500, orbita: 1300, cartas: 2800, escondite: 1700, worms: 2500, cadena: 800, flip7: 1000, cacho: 900, uno: 1800, catan: 1300, presidente: 1200, spicy: 1200, tetris: 1500, yemas: 1500, yemas2: 4500, clue: 1800, cantapollo: 900, ajedrez: 1300, pokemon: 1500, boxhead: 1500, haxball: 1500, pinta: 2200, bt3: 1200, mkw: 1200, gato: 1200, tulones: 1800, hero: 1500, memazo: 1200, pool: 1600, typerace: 7000, topo: 1500, basta: 900, garabato: 900, tapitas: 700 };

function pintaFin(p, est) {
  const caja = $("jgFin");
  if (!caja) return;   // la sala no está montada (la tapa el castigo)
  const f = datosFin(p, est);
  const vacia = () => { if (caja.innerHTML) { caja.innerHTML = ""; caja.dataset.firma = ""; } };
  if (!f || finCerrado === state.pid) { vacia(); return; }
  /* La pantalla sigue contando la jugada: la pausa empieza cuando acabe
     (llamará a `listo`), no ahora. */
  if (modulo && modulo.ocupado && modulo.ocupado()) { finDesde = 0; vacia(); return; }
  const vivo = finVivo === state.pid;
  if (vivo && f.motivo !== "abandono" && f.motivo !== "inactiva") {
    /* Con la pestaña detrás no se ha visto nada: la pantalla se salta
       la animación y el reloj corre igual, así que al volver el cartel
       ya tapaba la jugada que decidió la partida — casi siempre la del
       que pierde, que es quien espera mirando otra cosa. La pausa se
       cuenta desde que la pestaña vuelve (`visibilitychange`). */
    if (document.hidden) { finDesde = 0; clearTimeout(finReloj); vacia(); return; }
    if (!finDesde) finDesde = Date.now();
    const falta = (PAUSA_FIN[p.juego] ?? 1200) - (Date.now() - finDesde);
    if (falta > 0) {
      const pid = state.pid;
      clearTimeout(finReloj);
      finReloj = setTimeout(() => {
        if (state.pid === pid && state.vista === "partida" && state.partida && state.estado) pintaFin(state.partida, state.estado);
      }, falta);
      vacia();
      return;
    }
  }
  const yo = state.user.uid, g = f.ganador;
  const juega = !!(p.jugadores || {})[yo] && (p.juego !== "haxball" || !!(est.equipos || {})[yo]);
  const clase = !g ? "empate" : ganoEn(p, g, yo) ? "gano" : juega ? "perdi" : "mirando";
  const titulo = f.motivo === "inactiva" ? "Sala cerrada" : f.motivo === "adentro" ? "Nadie salió" : f.motivo === "cocinados" ? "Los cocinaron"
    : clase === "gano" ? "¡Has ganado!"
    : clase === "perdi" ? "Has perdido"
    : clase === "empate" ? "Empate"
    : "Ganó " + nombreDe(est, g);
  const sub = clase === "perdi" ? "Ganó " + nombreDe(est, g) : "";
  const marca = marcadorFin(est);
  const porVoto = (est.expulsados || []).filter(x => !x.echado);   // (§87: los que echó el anfitrión no van «por votación»)
  const echados = porVoto.map(x => nombreDe(est, x.uid)).join(", ");
  const expulsion = echados ? `Expulsad${porVoto.length > 1 ? "os" : "o"} por votación: ${echados}.` : "";
  const firma = clase + titulo + sub + f.motivo + marca + expulsion + (p.revancha || "");
  if (caja.dataset.firma === firma) return;      // no repintar: reinicia la animación
  caja.dataset.firma = firma;
  if (vivo && finSonado !== state.pid && f.motivo !== "inactiva") {
    finSonado = state.pid;
    if (p.juego !== "worms") suena(FANFARRIA[clase]);
  }
  caja.innerHTML = `
    <div class="jg-fin-capa">
      <div class="jg-fin jg-fin-${clase}" role="dialog" aria-modal="true" aria-label="Resultado de la partida" tabindex="-1">
        <button class="jg-fin-x" id="jgFinX" title="Ver el tablero">✕</button>
        <div class="jg-fin-cara">${CARA[clase]}</div>
        <div class="jg-fin-t">${escapeHtml(titulo)}</div>
        ${sub ? `<div class="jg-fin-sub">${escapeHtml(sub)}</div>` : ""}
        <div class="jg-fin-m">${escapeHtml(p.juego === "tenis" && f.motivo === "meta" ? "Ganó los juegos que pedía el partido." : razon(f.motivo))}</div>
        ${expulsion ? `<div class="jg-fin-m jg-fin-exp">${escapeHtml(expulsion)}</div>` : ""}
        ${marca}
        <div class="jg-fin-btns">
          ${juega ? `<button class="btn" id="jgOtra">${p.revancha ? "Aceptar revancha" : "Pedir revancha"}</button>` : ""}
          <button class="btn2" id="jgAlVestibulo">Vestíbulo</button>
        </div>
      </div>
    </div>`;
  if (modulo && modulo.vistaFin) modulo.vistaFin(caja);
  const cerrar = () => { finCerrado = state.pid; caja.innerHTML = ""; caja.dataset.firma = ""; $("jgRevanchaBtn")?.focus(); };
  $("jgFinX").onclick = cerrar;
  const dialogo = caja.querySelector('[role="dialog"]');
  dialogo.focus();
  dialogo.onkeydown = e => {
    if (e.key === "Escape") { e.preventDefault(); cerrar(); }
    if (e.key !== "Tab") return;
    const botones = [...dialogo.querySelectorAll("button:not(:disabled)")];
    const primero = botones[0], ultimo = botones[botones.length - 1];
    if (e.shiftKey && (document.activeElement === primero || document.activeElement === dialogo)) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  };
  if ($("jgOtra")) $("jgOtra").onclick = () => revancha(p, est);
  $("jgAlVestibulo").onclick = () => ir("#");
}

/* Un tick después, para que la pantalla del juego — que escucha el
   mismo evento — haya arrancado ya la animación que se perdió y
   `ocupado()` lo diga. */
document.addEventListener("visibilitychange", () => setTimeout(() => {
  if (!document.hidden && state.vista === "partida" && state.partida && state.estado) pintaFin(state.partida, state.estado);
}, 0));

/* El marcador final, cuando el juego cuenta algo: en cuadritos son las
   cajas y en reversi las fichas, y en los dos la pregunta inmediata al
   acabar es «por cuánto». Los que no cuentan nada — el escondite, las
   cartas — no ponen nada. */
function marcadorFin(est) {
  const cuenta = est && (est.puntos || est.cuenta);
  if (!cuenta || !est.jugadores || !est.jugadores.length) return "";
  const filas = est.jugadores.map(x => ({ x, n: cuenta[x.uid] || 0 }));
  if (!filas.some(r => r.n)) return "";
  filas.sort((a, b) => est.menosGana ? a.n - b.n : b.n - a.n);
  return `<div class="jg-fin-marca">` + filas.map(r => `
    <span class="jg-m" style="--c:${escapeHtml(r.x.color || "#888")}">
      <b>${r.n}</b><span>${escapeHtml(r.x.uid === state.user.uid ? "tú" : (r.x.nombre || "?"))}</span>
    </span>`).join("") + `</div>`;
}

const RAZONES = {
  estrellas: "Capturó más energía en las 36 estrellas.",
  encontrado: "Encontró al personaje escondido.",
  abandono: "La partida acabó por abandono.",
  goles: "Llegó primero a los goles que pedía el partido.",
  ausente: "El rival dejó pasar tres turnos seguidos.",
  reloj: "Se acabó el tiempo: ganó el que llevaba más goles.",
  oro: "Gol de oro en el alargue.",
  inactiva: "Se cerró sola: pasaron seis horas sin una jugada. No cuenta para la clasificación.",
  meta: "Llegó primero a la meta de bajas.",
  equipo: "Su equipo llegó primero a la meta de bajas.",
  bandera: "Su equipo capturó las banderas que pedía la meta.",
  trio: "Reunió tres cartas del mismo elemento en tres colores distintos.",
  puntos: "Cerró más cajas que nadie.",
  fichas: "Acabó con más fichas sobre el tablero.",
  empate: "Nadie sacó ventaja.",
  golpes: "Terminó el recorrido con menos golpes.",
  golfestrellas: "Empataron en golpes y lo decidieron las estrellas recogidas.",
  canto: "Sumó más puntos que nadie entre preguntar, pegar y mentir.",
  risas: "Sus memes sumaron más puntos que los de nadie.",
  tecleo: "Cruzó la meta antes que nadie.",
  cronometro: "Cuando se cortó la carrera, era quien iba más lejos.",
  copa: "Sumó más puntos que nadie en la copa.",
  victoria: "Su cuadrilla fue la última en pie.",
  apagon: "Apagón total: no quedó ninguna cuadrilla en pie.",
  reaccion: "Su reacción en cadena se tragó a todos los demás.",
  flip7: "Pasó de 200 puntos con más que nadie.",
  cacho: "Fue el último en conservar dados en el vaso.",
  tope: "Se acabaron las rondas: ganó quien tenía más dados.",
  uno: "Se quedó sin cartas antes que nadie.",
  piedad: "Fue el último en pie: los demás llegaron a 25 cartas.",
  catan: "Llegó a los puntos de victoria antes que nadie.",
  agotado: "Se agotaron las llaves de los dados: ganó quien tenía más puntos.",
  cierre: "La mesa votó acabar: ganó quien llevaba más puntos.",
  ocho: "Metió la 8 en la tronera que había cantado.",
  "ocho-pronto": "La 8 cayó antes de despejar su grupo.",
  "ocho-mal": "La 8 cayó en una tronera distinta de la cantada.",
  "ocho-falta": "La 8 cayó con falta.",
  mate: "Jaque mate.",
  ahogado: "Rey ahogado: sin jugadas y sin estar en jaque.",
  material: "No quedaba material para dar mate.",
  repeticion: "La misma posición se repitió tres veces.",
  cincuenta: "Cincuenta jugadas sin capturas ni movimientos de peón.",
  acuerdo: "Tablas de mutuo acuerdo.",
  rendicion: "El rival se rindió.",
  tiempo: "Al rival se le acabó el tiempo.",
  tiempomaterial: "Se acabó un reloj, pero el otro no tenía con qué dar mate: tablas.",
  tareas: "Se completaron todas las tareas de la huerta.",
  limpio: "Expulsaron a todos los topos.",
  mayoria: "Los topos igualaron a los champis que quedaban.",
  generador: "Nadie bombeó luz a tiempo y el frasco se apagó.",
  todosafuera: "Salieron todos por la puerta verde.",
  salida: "Encontraron la puerta verde. No todos llegaron.",
  adentro: "Nadie encontró la salida.",
  cocinados: "La horda pudo con todos antes de la ronda 10.",
  aguante: "Aguantaron hasta la ronda 10 o más.",
  amanecio: "Cumplieron la misión: amaneció en El Nidal.",
  marea: "Entregaron la ofrenda y la marea bajó.",
  eterna: "La partida duró demasiado y se cortó en tablas."
};
const razon = m => RAZONES[m] || "";
const nombreDe = (est, uid) => {
  if (String(uid).startsWith("cpu:")) return "la CPU " + String(uid).slice(4);   // (un lugar del torneo de BT3)
  if (String(uid).startsWith("eq:")) {
    const e = String(uid).slice(3);
    return "el equipo " + ((est.nombresEq || {})[e] || (e === "rojo" ? "Rojo" : "Azul"));
  }
  const x = (est.jugadores || []).find(y => y.uid === uid);
  return x ? (x.nombre || "el otro") : "el otro";
};

/* ---------- salir ---------- */
async function salirDeLaPartida() {
  const p = state.partida;
  /* Si la sala es mía y sigue vacía, se va conmigo: nadie tiene por
     qué encontrarse un vestíbulo lleno de salas que no arrancan. */
  if (p && !p.origen && p.anfitrion === state.user.uid && p.estado === "esperando"
      && Object.keys(p.jugadores || {}).length < 2) {
    const pid = state.pid;
    try { await fb.borrarPartida(pid); await fb.olvidarMia(pid, state.user.uid); } catch (e) {}
  }
  ir("#");
}

async function abandonar() {
  if (!confirm("¿Abandonar la partida? Cuenta como derrota.")) return;
  try { await jugar({ t: "abandona", uid: state.user.uid }); } catch (e) { avisa(e); }
}

/* ---------- quién juega, y la votación para echar a alguien ----------
   Los votos son jugadas como las demás (`{t:"voto", uid, contra}`), así
   que el reductor los ve en el mismo orden en los dos navegadores y la
   expulsión ocurre exactamente en la misma jugada para todos: no hay un
   «ya lo han echado» que un cliente vea y el otro no.

   El botón no sale siempre. En un duelo votar contra el otro es ganar,
   así que solo se ofrece a quien **no** tiene el turno y lleva un rato
   (`VOTO_DUELO_MS`) esperando sin que se mueva nada: es el remedio para
   la pestaña dormida, no un botón de «gano yo». Con tres o más la
   mayoría de los demás ya es freno suficiente y se ofrece desde que la
   partida empieza. */
const VOTO_DUELO_MS = 90 * 1000;

function fueraDe(est) {
  const f = new Set();
  for (const o of [est.fuera, est.caidos]) if (o) for (const u in o) if (o[u]) f.add(u);
  for (const x of est.expulsados || []) f.add(x.uid);
  return f;
}

function pintaQuienes(p, est) {
  const caja = $("jgQuienes");
  if (!caja) return;
  if (p.juego === "bt3" && !bt3Visible()) { caja.innerHTML = ""; return; }   // (sala privada: ni quiénes están)
  if (p.juego === "mkw" && !bt3Visible()) { caja.innerHTML = ""; return; }
  const yo = state.user.uid;
  const juego = !!(p.jugadores || {})[yo];
  const fuera = fueraDe(est);
  const activos = (est.jugadores || []).filter(x => !fuera.has(x.uid));
  const hace = mayoriaExpulsion(activos.length);
  const abierta = juego && est.listos && !datosFin(p, est) && !fuera.has(yo) && activos.length >= 2;
  const duelo = activos.length <= 2;
  // Mario Kart Wii (§87 del port): la sala está abierta siempre (vestíbulo y copa, sin `listos`) y se vota con 3 o más
  // pilotos; con 2, votar sería echar solo, y eso lo hace el anfitrión (su botón «Echar» del vestíbulo)
  const enMkw = p.juego === "mkw";
  const puedoVotar = enMkw ? juego && !datosFin(p, est) && !fuera.has(yo) && activos.length >= 3
    : abierta && (!duelo || (!meToca(est, yo) && Date.now() - ultimoCambio >= VOTO_DUELO_MS));
  const votos = est.votos || {};
  const firma = JSON.stringify([est.jugadores.map(x => [x.uid, x.nombre, x.color, x.foto, marcoDeUid(x.uid)]), [...fuera], votos, puedoVotar, hace]);
  if (caja.dataset.firma === firma) return;
  caja.dataset.firma = firma;
  caja.innerHTML = (est.jugadores || []).map(x => {
    const contra = votos[x.uid] || [];
    const mio = contra.includes(yo);
    const out = fuera.has(x.uid);
    const boton = !out && x.uid !== yo && (mio || puedoVotar)
      ? `<button class="jg-voto${mio ? " on" : ""}" data-voto="${escapeHtml(x.uid)}" title="${mio ? "Retirar tu voto" : "Votar para expulsar a " + escapeHtml(x.nombre || "Alguien")}">${mio ? "↺" : "⏏"}</button>` : "";
    return `
    <span class="jg-quien-chip${out ? " fuera" : ""}" style="--c:${escapeHtml(x.color || "#888")}">
      ${avatarMarco(x.foto, x.nombre, x.color, marcoDeUid(x.uid), 20, x.uid)}
      <span translate="no">${nombreHtml(x.uid, escapeHtml(x.nombre || "Alguien"))}</span>${x.uid === yo ? `<span class="jg-quien-tu"> (tú)</span>` : ""}
      ${contra.length && !out ? `<small class="jg-voto-n" title="Votos para expulsar">⏏ ${contra.length}/${hace}</small>` : ""}
      ${boton}
    </span>`;
  }).join("");
  for (const b of caja.querySelectorAll("[data-voto]")) b.onclick = () => vota(b.getAttribute("data-voto"));
}

async function vota(contra) {
  const est = state.estado;
  if (!est) return;
  const yo = state.user.uid;
  const ya = ((est.votos || {})[contra] || []).includes(yo);
  const nombre = nombreDe(est, contra);
  const activos = (est.jugadores || []).filter(x => !fueraDe(est).has(x.uid)).length;
  const hace = mayoriaExpulsion(activos);
  const aviso = ya ? `¿Retirar tu voto contra ${nombre}?`
    : hace <= 1 ? `¿Expulsar a ${nombre}? Sale de la partida al momento, como si hubiera abandonado.`
    : `¿Votar para expulsar a ${nombre}? Hacen falta ${hace} votos de los demás; cuando se alcancen, sale como si hubiera abandonado.`;
  if (!confirm(aviso)) return;
  try { await jugar(ya ? { t: "voto", uid: yo, contra, no: true } : { t: "voto", uid: yo, contra }); }
  catch (e) { avisa(e); }
}

/* ---------- el chat ----------
   Va aparte de `partidas/` (`chat/<pid>`) para que escribir no sea una
   jugada: el registro de jugadas es el estado, y un «hola» no puede
   cambiar de quién es el turno. Lo escriben también los espectadores. */
/* Los mensajes sin ver, en el 💬 de la barra del celular. Al entrar, los que ya estaban no cuentan. */
let chatVistos = -1;
function pintaCabChat() {
  const b = $("jgCabChat");
  if (!b) return;
  const c = $("jgChat");
  if (chatVistos < 0 && chatMsgs.length || chatVistos > chatMsgs.length || (c && c.classList.contains("abierto"))) chatVistos = chatMsgs.length;
  b.dataset.n = String(Math.min(99, chatMsgs.length - Math.max(0, chatVistos)));
}
function pintaChat() {
  pintaCabChat();
  const lista = $("jgChatLista");
  if (!lista) return;
  /* Los nombres entran en la firma: un apodo que llega después repinta. */
  const firma = chatMsgs.map(m => m.id + ":" + nombreVivo(m.uid, m.nombre)).join(",");
  if (lista.dataset.firma === firma && chatFirma === firma) return;
  lista.dataset.firma = firma;
  chatFirma = firma;
  const yo = state.user && state.user.uid;
  const jugadores = (state.partida && state.partida.jugadores) || {};
  const ahora = fb.ahora();
  lista.innerHTML = chatMsgs.length ? chatMsgs.map(m => `
    <div class="jg-chat-msg${m.uid === yo ? " mio" : ""}" style="--c:${escapeHtml(colorForUid(m.uid || ""))};--edad:${Math.max(0, Math.round((ahora - (Number(m.at) || ahora)) / 100) / 10)}s">
      <b translate="no" data-perfil="${escapeHtml(m.uid || "")}" data-nombre="${escapeHtml(nombreVivo(m.uid, m.nombre))}">${nombreHtml(m.uid, escapeHtml(nombreVivo(m.uid, m.nombre) || "Alguien"))}${jugadores[m.uid] ? "" : ' <small>mirando</small>'}</b>
      <span>${escapeHtml(m.t || "")}</span>
    </div>`).join("")
    : `<div class="vacio">Nadie ha escrito todavía.</div>`;
  lista.scrollTop = lista.scrollHeight;
}

/* ---------- el modo inmersivo ----------
   La sala a pantalla completa: sin cabecera del sitio ni pestañas, una
   barra fina arriba y el chat encima del juego, sin fondo, con los
   mensajes que se apagan solos a los diez segundos. Es una clase en
   <html> (`jg-inm`) más la API de pantalla completa cuando existe; en
   el iPhone no existe para una página, y la clase sola ya deja el juego
   en los `100dvh` enteros. `viewport-fit=cover` se pide sólo aquí: en
   la página normal, con el móvil apaisado, el contenido se metería
   debajo de la muesca. */
let inmPantalla = false;
const enInmersivo = () => document.documentElement.classList.contains("jg-inm");
/* El ajuste a la pantalla (juegos/ajuste-pantalla.js): en pantalla completa
   achica el ancho del juego hasta que quepa en el alto. Se rehace cuando
   el #jgHost cambia (la vista de la sala se repinta entera). */
let ajuste = null, ajusteHost = null;
function reajusta() {
  const host = $("jgHost"), pan = $("pantalla");
  if (ajuste && ajusteHost !== host) { ajuste.destruir(); ajuste = null; }
  if (!host || !pan) return;
  if (!ajuste) {
    ajusteHost = host;
    ajuste = crearAjuste({ host, pantalla: pan, activo: () => enInmersivo() && state.vista === "partida", juego: () => (state.partida && state.partida.juego) || "" });
  }
  ajuste.reinicia();
}
const pantallaDelNavegador = () => document.fullscreenElement || document.webkitFullscreenElement || null;
function ponInmersivo(si, sinApi) {
  const raiz = document.documentElement;
  if (!!si === enInmersivo()) return;
  raiz.classList.toggle("jg-inm", !!si);
  const meta = document.querySelector("meta[name=viewport]");
  if (meta) meta.content = "width=device-width, initial-scale=1" + (si ? ", viewport-fit=cover" : "");
  if (si) {
    const pide = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
    if (pide && !sinApi && !pantallaDelNavegador()) {
      try {
        const r = pide.call(raiz, { navigationUI: "hide" });
        if (r && r.then) r.then(() => { inmPantalla = true; }, () => {});
        else inmPantalla = true;
      } catch (e) {}
    }
  } else {
    chatAbierto(false);
    const sal = document.exitFullscreen || document.webkitExitFullscreen;
    if (pantallaDelNavegador() && sal) { try { const r = sal.call(document); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
    inmPantalla = false;
  }
  pintaInmersivo();
  refrescaChat();
  /* Los juegos que miden su mesa (Flip 7, ONO, Catan) lo hacen al
     cambiar el tamaño de la ventana. */
  window.dispatchEvent(new Event("resize"));
  reajusta();
}
function pintaInmersivo() {
  const b = $("jgInm");
  if (!b) return;
  if (document.documentElement.classList.contains("jg-cel-sala")) { pintaPantalla(b); return; }
  const si = enInmersivo();
  b.innerHTML = si ? `<span aria-hidden="true">✕</span><span class="jg-cab-txt"> Salir</span>`
    : `<span aria-hidden="true">⛶</span><span class="jg-cab-txt"> Pantalla completa</span>`;
  b.title = si ? "Salir de la pantalla completa (Esc)" : "Jugar a pantalla completa";
  b.setAttribute("aria-pressed", String(si));
}
/* La edad de cada mensaje se calcula al pintar, y la animación que lo
   apaga arranca con un retraso negativo de esa edad: por eso hay que
   repintar al entrar o al cerrar el campo, o un mensaje de hace un
   minuto volvería a encenderse. */
function refrescaChat() {
  const l = $("jgChatLista");
  if (l) l.dataset.firma = "";
  chatFirma = "";
  pintaChat();
}
function chatAbierto(si) {
  const c = $("jgChat");
  if (!c || c.classList.contains("abierto") === !!si) return;
  c.classList.toggle("abierto", !!si);
  refrescaChat();
  if (si) $("jgChatTxt").focus();
  else if (c.contains(document.activeElement)) document.activeElement.blur();
}
function wireInmersivo() {
  const cambia = () => {
    if (pantallaDelNavegador()) return;
    /* Salió de la pantalla completa con Esc o el gesto del sistema: la
       clase se va con ella, o quedaría una página a medias. */
    if (inmPantalla && enInmersivo() && !document.documentElement.classList.contains("jg-cel-sala")) ponInmersivo(false);
  };
  document.addEventListener("fullscreenchange", cambia);
  document.addEventListener("webkitfullscreenchange", cambia);
  document.addEventListener("keydown", e => {
    if (!enInmersivo() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector(".jg-reglas-capa,.jg-modal-capa")) return;
    const c = $("jgChat"), abierto = c && c.classList.contains("abierto");
    if (e.key === "Escape") {
      if (abierto) { $("jgChatTxt").value = ""; chatAbierto(false); e.preventDefault(); }
      else if (!pantallaDelNavegador()) ponInmersivo(false);
      return;
    }
    /* Intro abre el chat sólo si nada tiene el foco: el escondite usa
       Intro sobre su lienzo, y un botón enfocado es un botón. */
    const libre = !document.activeElement || document.activeElement === document.body;
    if (e.key === "Enter" && !abierto && libre && c) { e.preventDefault(); chatAbierto(true); }
  });
}

/* ---------- arranque ---------- */
/* El botón dice lo que hay, no lo que haría al pulsarlo: un altavoz
   tachado sobre un juego mudo se lee como «pulsa para callarlo». */
function pintaSonido() {
  const b = $("btnSonido");
  if (!b) return;
  const on = !silenciado();
  b.textContent = on ? "\uD83D\uDD0A" : "\uD83D\uDD07";
  b.title = on ? "Sonido activado \u2014 pulsa para silenciar" : "Silenciado \u2014 pulsa para o\u00edr";
  b.setAttribute("aria-pressed", on ? "true" : "false");
}

/* El tema claro u oscuro. El guion del <head> ya lo puso antes de pintar;
   aquí sólo se pinta el botón y se cambia. Mientras nadie haya elegido,
   sigue al sistema también en caliente (si el sistema pasa a oscuro al
   anochecer, la página lo sigue); una vez pulsado el botón, manda lo
   elegido. Como el sonido, el botón dice lo que hay: ☾ es oscuro. */
const TEMA = "jg.tema";
const temaGuardado = () => { try { return localStorage.getItem(TEMA); } catch (e) { return null; } };
const esOscuro = () => document.documentElement.dataset.tema === "oscuro";
function ponTema(oscuro) {
  if (oscuro) document.documentElement.dataset.tema = "oscuro";
  else delete document.documentElement.dataset.tema;
  const b = $("btnTema");
  if (!b) return;
  b.textContent = oscuro ? "☾" : "☀";
  b.title = oscuro ? "Modo oscuro — pulsa para el claro" : "Modo claro — pulsa para el oscuro";
  b.setAttribute("aria-pressed", oscuro ? "true" : "false");
}
function wireTema() {
  ponTema(esOscuro());
  $("btnTema").onclick = () => {
    const oscuro = !esOscuro();
    try { localStorage.setItem(TEMA, oscuro ? "oscuro" : "claro"); } catch (e) { /* sin almacenamiento: vale para esta visita */ }
    ponTema(oscuro);
    suena("clic");
  };
  const mq = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
  if (mq && mq.addEventListener) mq.addEventListener("change", e => { if (!temaGuardado()) ponTema(e.matches); });
}

function wire() {
  wireTema();
  montaHalloween();
  montaPaisaje();
  montaNavidad();   // después: el ícono de la pestaña lo deja Halloween en el de siempre fuera de su temporada
  wireInmersivo();
  /* El brillo del «+» de referidos y el titilar de la racha, quietos con la cabecera fuera de pantalla. */
  const cab = document.querySelector(".head");
  if (cab) vigilaFueraDeVista("cabecera", [cab]);
  /* Iniciar sesión está a la vista en todas partes mientras se es
     invitado: la cabecera, la barra de modo del salón, la barra de un
     juego del club, la puerta de cada pantalla con cuenta. Todos son
     `[data-login]` y los atiende este escuchador. */
  $("btnEntrar").onclick = () => entrarConGoogle();
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-login]");
    if (b) { ev.preventDefault(); entrarConGoogle(b.getAttribute("data-login") || "", b.getAttribute("data-origen") || ""); }
    /* El podio de una ficha lleva a la clasificación de ese juego. */
    const rk = ev.target.closest && ev.target.closest("a[data-rk]");
    if (rk) try { localStorage.setItem("jg.rankJuego", rk.getAttribute("data-rk")); } catch (e) { /* sin almacenamiento */ }
  });
  $("btnLogout").onclick = () => logout();
  $("btnPerfil").onclick = () => { if (state.user) ir("#perfil/" + state.user.uid); };
  $("btnAdmin").onclick = () => ir("#admin");
  document.addEventListener("click", alTocarPerfil);
  pintaSonido();
  montaReproductor($("btnMusica"));
  document.addEventListener("pointerdown", activarAudio, { passive: true });
  document.addEventListener("keydown", activarAudio);
  $("btnSonido").onclick = () => { silenciar(!silenciado()); pintaSonido(); suena("clic"); };
  $("tabJugar").onclick = () => ir(state.pid ? "#p/" + state.pid : "#");
  $("tabRanks").onclick = () => ir("#ranks");
  $("tabLogros").onclick = () => ir("#logros");
  $("tabMonedas").onclick = () => ir("#monedas");
  $("tabCasino").onclick = () => ir("#casino");
  $("tabCartas").onclick = () => ir("#cartas");
  $("tabMascotas").onclick = () => ir("#mascotas");
  $("tabMercado").onclick = () => ir("#mercado");
  $("userMonedas").onclick = () => ir("#monedas");
  montaReferidos();
  window.addEventListener("hashchange", aplicaRuta);
  /* «Tus juegos»: lo que se abre por su ruta (`#solo/…`) y las prácticas
     con página propia, que se abren con un enlace y no cambian el hash. */
  window.addEventListener("hashchange", () => anotaRutaTJ(location.hash));
  anotaRutaTJ(location.hash);
  document.addEventListener("click", ev => {
    const a = ev.target.closest && ev.target.closest("a[href]");
    const h = a && a.getAttribute("href");
    if (h && !h.startsWith("#")) anotaRutaTJ(h);
  }, true);
}

(function boot() {
  wire();
  pintaTintas();   // las clases de la vista previa del editor viven en esa hoja
  tickConsumo();
  setInterval(tickConsumo, 2000);
  /* El castigo del antitrampas se mira antes que la sesión: el registro
     local basta para tapar Juegos desde el primer momento al recargar. */
  configuraCastigo({ ahora: fb.ahora, entrar: () => entrarConGoogle(),
    alCambiar: () => { vistaPintada = ""; render(); } });
  revisaCastigo();
  rieles = crearRieles({
    fb, usuario: () => state.user ? { uid: state.user.uid, name: state.user.name } : null,
    perfil: perfilDe, marco: marcoDeUid, colorDe: colorForUid, dia: () => diaMonedas(fb.ahora()), popular: () => state.popular,
    /* Los super chats: el saldo para ofrecerlos y si la economía cobró el
       de un mensaje (null mientras su cobro no llegó a los datos). */
    saldo: () => {
      if (!state.user || !datosP || !datosP.completo) return null;
      const m = monedasDe(state.user.uid, datosP);
      return { saldo: m.saldo, parada: !!m.parada };
    },
    superPagado: (uid, k) => {
      if (!datosP || !datosP.completo || !((datosP.superChat || {})[uid] || {})[k]) return null;
      const e = economia(datosP).usuarios[uid];
      return !!(e && e.superChats[k]);
    },
    alDatos: fn => datosPerfil(fn),
    avisosCaza: () => cazas ? cazas.avisos() : [],
    alSinLeer: n => { if (mas) mas.sinLeer(n); },
    alBurbuja: () => { if (!mas || !MOVIL.matches) return false; mas.abre(true); return true; }
  });
  const informes = createReportWidget({
    app: "juegos", ver: VER, urlInformes: "informes.html",
    getUser: () => state.user,
    enviar: async (r, u) => {
      const rep = await import("./fb-reports.js");
      return rep.sendFeedback(r, { uid: u.uid, userName: u.name });
    }
  });
  /* El celular junta el chat y el ⚑ en «Más» (y en la burbuja, fuera de
     las vistas de menú), para que nada flote sobre las tarjetas. */
  mas = crearMas({
    secciones: ["tabLogros", "tabCasino", "tabCartas", "tabMercado"],
    abreChat: () => rieles && rieles.abre(true),
    abreInforme: tipo => informes.abrir(tipo),
    urlInformes: "informes.html"
  });
  /* BT3 aparece solo para los amigos de la lista del disco privado: se pregunta al cambiar la sesión, y el
     salón se repinta cuando llega la respuesta (bt3-amigos.js). */
  alCambiarBt3(() => { vesFirma = ""; bt3Revisada = false; if (state.vista === "vestibulo") render(); else if (state.vista === "partida") pintaPartida(); });
  // Duelo o Torneo elegido en la página del juego («un jugador»): se abre la sala aquí, con ese formato.
  alPedirSalaBt3(cupo => { if (bt3Visible()) crear("bt3", Object.assign(porOmision("bt3"), { cupo })); });
  recogeLoginRedirigido();
  recogeReto();
  if (enApp()) evento("jg_app_abre", { ios: esIos() ? 1 : 0 });
  watchAuth(user => {
    revisaBt3();
    if (!user) {
      /* Sin sesión (o al salir) no hay muro: el salón en modo invitado,
         en la misma ruta en que se estaba. */
      if (individual) { individual.destruir(); individual = null; }
      state.user = null;
      apagaCazas();
      state.base = null;
      state.invitado = true;
      state.salas = []; state.mias = []; state.enCurso = []; state.tablas = {}; state.soloTablas = {};
      soltarPartida();
      for (const f of [offSalas, offMias, offReloj, offEnCurso, offCastigo, offSuspension, offSerie1, offBeta]) { if (f) { try { f(); } catch (e) {} } }
      offSalas = offMias = offReloj = offEnCurso = offCastigo = offSuspension = offSerie1 = offBeta = null;
      state.beta = false;
      fijaSerie1({}, "");
      fijaVeRock(false);
      state.admin = false;
      revisaCastigo({ uid: null, cuenta: 0, suspension: null });
      sueltaTusJuegos();
      if (offConsumo) { try { offConsumo(); } catch (e) {} offConsumo = null; }
      medidor.ponCuenta(null); apuntadoConsumo = 0;
      if (offMonedas) { offMonedas(); offMonedas = null; datosMonedas = null; }
      if (referidosUi) referidosUi.cierra();
      limpiaInvitado();
      try { sessionStorage.removeItem("jg.nombre"); } catch (e) { /* nada */ }
      mostrar(); pintaUsuario();
      const r = leerRuta();
      state.vista = r.vista; state.pid = r.pid; state.perfilUid = r.uid || "";
      state.cargando = false;
      vistaPintada = "";
      render();
      /* Una ficha abierta (se salió de la cuenta con ella delante) se
         repinta en su versión de invitado. */
      if (salon.abiertaPara()) salon.abre(salon.abiertaPara());
      sesionResuelta = true;
      if (!revisaRutaAnio() && !revisaRutaTienda()) { abreBienvenida(); quizaAbreEstrenos(); }
      return;
    }
    /* Con cuenta la bienvenida ya no hace falta, en este aparato tampoco
       después de salir; y lo que se jugó como invitado en esta pestaña
       pasa a la cuenta. */
    marcaBienvenida();
    cierraBienvenida();
    quitaOfreceGuardar();
    quitaNombreInvitado();
    state.invitado = false;
    state.base = {
      uid: user.uid,
      name: user.displayName || "Usuario",
      photo: user.photoURL || "",
      color: colorForUid(user.uid)
    };
    state.user = Object.assign({}, state.base);
    /* Trastienda escribe este nombre en el letrero de la fiesta (se abre en esta misma pestaña). No sale del navegador. */
    try { sessionStorage.setItem("jg.nombre", state.base.name); } catch (e) { /* sin nombre, el letrero dice «a ti» */ }
    /* El castigo de esta cuenta, en vivo (otra pestaña u otro aparato
       puede ponerlo), y medido con el reloj del servidor: cuando llega la
       corrección se vuelve a mirar, así adelantar el reloj no lo acorta. */
    if (offCastigo) { try { offCastigo(); } catch (e) {} }
    revisaCastigo({ uid: user.uid, cuenta: 0 });
    offCastigo = fb.watchCastigo(user.uid, v => revisaCastigo({ cuenta: hastaDeCuenta(v) }));
    enganchaTusJuegos(user.uid);
    /* La suspensión que puso un administrador (admin.js): la misma capa
       de «WASTED», con el tiempo que él eligió. Un nodo chico, casi
       siempre vacío. */
    if (offSuspension) { try { offSuspension(); } catch (e) {} }
    revisaCastigo({ suspension: null });
    offSuspension = fb.watchSuspension(user.uid, v => revisaCastigo({ suspension: v }));
    if (!offVersion) offVersion = fb.watchVersionMinima(revisaVersion);
    /* Quién ve la Serie 01 de PRODROP (la lista del panel de admin). */
    if (offSerie1) { try { offSerie1(); } catch (e) {} }
    fijaSerie1({}, user.uid);
    offSerie1 = fb.watchSerie1(l => { if (state.user && state.user.uid === user.uid) alCambiarSerie1(l, user.uid); });
    /* ¿Es beta tester? Su propia entrada de `betaTesters`, en vivo: un
       admin puede ponerlo o quitarlo con la pestaña abierta. */
    if (offBeta) { try { offBeta(); } catch (e) {} }
    state.beta = null;
    offBeta = fb.watchBeta(user.uid, v => {
      if (!state.user || state.user.uid !== user.uid || state.beta === v) return;
      state.beta = v;
      vesFirma = "";
      if (state.vista === "vestibulo") render(); else revisaPrueba();
    });
    /* ¿Es administrador? Una lectura por sesión. */
    state.admin = null;
    fb.esAdminJuegos(user.uid).then(a => {
      if (!state.user || state.user.uid !== user.uid) return;
      state.admin = a; mostrar(); revisaPrueba();
      cierraSiToca();
      /* Batalla de Rock, si está a prueba (ROCK_SOLO_ADMIN): sus piezas solo las ve un admin (mercado incluido). */
      if (fijaVeRock(a) && datosP) { datosP = conDerivados(Object.assign({}, datosP)); for (const f of [...oyentesP]) f(datosP); }
      if (state.vista === "admin") { vistaPintada = ""; render(); }
      if (a && ranks && ranks.refresca) ranks.refresca();
    });
    /* Lo que la cuenta bajó hoy en sus otros aparatos y pestañas: el tope
       es por jugador, no por navegador. */
    if (offConsumo) { try { offConsumo(); } catch (e) {} }
    apuntadoConsumo = 0;
    offConsumo = fb.watchConsumo(user.uid, v => { medidor.ponCuenta(v); tickConsumo(); });
    vaciaMarcasConsumo();
    perfilDe(user.uid);          // abre la escucha; al llegar repinta
    aplicaPropio();
    if (!offMonedas) offMonedas = datosPerfil(d => { datosMonedas = d; pintaMonedas(); });
    enciendeCazas();
    mostrar();
    if (!offReloj) offReloj = fb.seguirReloj(() => revisaCastigo());
    engancharVestibulo();
    vistaPintada = "";
    const r = leerRuta();
    state.vista = r.vista; state.pid = r.pid; state.perfilUid = r.uid || "";
    state.cargando = r.vista === "partida";
    if (r.vista === "partida") engancharPartida(r.pid);
    render();
    /* Se inició sesión desde una ficha bloqueada: se reabre ya con la
       cuenta, con «Abrir sala» a un toque. Si la ficha seguía abierta
       por otro motivo, se repinta con lo que ahora se puede hacer. */
    const reabrir = (state.vista === "vestibulo" && (trasLogin || salon.abiertaPara())) || "";
    trasLogin = "";
    if (reabrir) salon.abre(reabrir);
    subeDeInvitado(state.user);
    /* La tienda de Halloween: pedida por el enlace (`#tienda`) o, al
       entrar al salón, sola una vez al día. */
    sesionResuelta = true;
    if (!revisaRutaAnio() && !revisaRutaTienda() && !reabrir) { quizaAbreTienda(); quizaAbreEstrenos(); }
  });
})();


/* Las siete esferas del dragón de la portada de BT3, cada una con sus estrellas (de 1 a 7, dibujadas en SVG
   como en la serie). Giran en órbita alrededor del orbe de ki (CSS: `.jg-art-bt3 u`); `--k` es su lugar. */
const ESTRELLA_BT3 = (x, y, r) => `<polygon points="${Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
  return (x + q * Math.cos(a)).toFixed(2) + "," + (y + q * Math.sin(a)).toFixed(2);
}).join(" ")}"/>`;
const ESFERAS_BT3 = [
  [[10, 10, 4.8]],
  [[6.8, 10, 3.3], [13.2, 10, 3.3]],
  [[10, 6.6, 3], [6.8, 12.4, 3], [13.2, 12.4, 3]],
  [[7, 7, 2.8], [13, 7, 2.8], [7, 13, 2.8], [13, 13, 2.8]],
  [[6.4, 6.4, 2.5], [13.6, 6.4, 2.5], [10, 10, 2.5], [6.4, 13.6, 2.5], [13.6, 13.6, 2.5]],
  [[7.3, 5.4, 2.3], [12.7, 5.4, 2.3], [7.3, 10, 2.3], [12.7, 10, 2.3], [7.3, 14.6, 2.3], [12.7, 14.6, 2.3]],
  [[10, 10, 2.2], ...Array.from({ length: 6 }, (_, i) => [10 + 4.7 * Math.cos(i * Math.PI / 3), 10 + 4.7 * Math.sin(i * Math.PI / 3), 2.1])]
].map((ps, k) => `<i style="--k:${k}"><svg viewBox="0 0 20 20" aria-hidden="true">${ps.map(([x, y, r]) => ESTRELLA_BT3(x, y, r)).join("")}</svg></i>`).join("");

/* Las dos salas ocultas no tienen foto 3D: su portada sigue siendo CSS. */
function arteSala(k) {
  /* Mario Kart Wii: una bandera a cuadros que flamea y el nombre en letras nuestras (nada del arte del juego). */
  if (k === "mkw") return `<div class="jg-art-mkw"><s></s><em><small>Retro Rewind</small><strong>Mario Kart Wii</strong></em></div>`;
  if (k === "bt3") return `<div class="jg-art-bt3"><s></s><b>Z</b><u>${ESFERAS_BT3}</u><em><small>Budokai</small><strong>TENKAICHI 3</strong></em></div>`;
  return "";
}

let pidiendoRevancha = false;
async function revancha(p, est, cambios) {   // devuelve si se llegó a la sala nueva
  if (pidiendoRevancha || !p) return false;
  pidiendoRevancha = true;
  const pid = state.pid, u = state.user;
  for (const b of document.querySelectorAll("#jgOtra, #jgRevanchaBtn")) { b.disabled = true; b.textContent = "Preparando revancha…"; }
  try {
    const fin = datosFin(p, est);
    if (!p.fin) await fb.terminar(pid, fin.ganador, fin.motivo);
    /* Minigolf: la revancha trae otros hoyos, los que menos repiten los de recién. */
    if (p.juego === "minigolf" && globalThis.MinigolfMotor) cambios = { semilla: globalThis.MinigolfMotor.semillaFresca(p, [est.pista], () => crypto.getRandomValues(new Uint32Array(1))[0]), ...(cambios || {}) };
    const destino = p.revancha || await fb.pedirRevancha(pid, {
      uid: u.uid, nombre: u.name, foto: fotoBreve(u.photo), color: u.color
    }, cambios);
    if (state.pid !== pid) return false;
    if (modulo?.sigue?.()) salto = destino;
    const llego = await entrar(destino);
    if (!llego && salto === destino) salto = "";
    return !!llego;
  } catch (e) { avisa(e, p.juego); return false; }
  finally {
    pidiendoRevancha = false;
    if (state.pid === pid && state.partida && $("jgFin")) {
      $("jgFin").dataset.firma = "";
      pintaRevancha(state.partida, state.estado); pintaFin(state.partida, state.estado);
    }
  }
}
function pintaRevancha(p, est) {
  const el = $("jgRevancha");
  if (!el) return;
  if (!datosFin(p, est) || modulo?.ocupado?.() || !p.jugadores?.[state.user.uid]) { el.innerHTML = ""; return; }
  el.innerHTML = '<div class="jg-revancha"><div><b>' +
    (p.revancha ? "Hay una revancha esperándote" : "¿Nos damos otra oportunidad?") + '</b><p>' +
    (p.revancha ? "Únete a la nueva sala con los mismos participantes." : "Invita a los participantes a repetir este juego.") +
    '</p></div><button class="btn" id="jgRevanchaBtn" ' + (pidiendoRevancha ? "disabled" : "") + '>' +
    (p.revancha ? "Aceptar revancha" : "Pedir revancha") + '</button></div>';
  $("jgRevanchaBtn").onclick = () => revancha(p, est);
}
