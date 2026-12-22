/* Type Race — el motor, compartido.
   Lo usan tres sitios: el modo de un jugador (juegos/club/typerace, sin
   compilar), la sala multijugador de Juegos (esbuild lo mete en el paquete)
   y las pruebas de Node. Por eso es UMD y no toca el DOM.

   Cuatro partes:
   - **El texto.** `palabras(aj, semilla, n)` da las n primeras palabras de
     un texto sin fin. Es determinista y su prefijo es estable: pedir 300
     empieza igual que pedir 50, así que el modo libre puede ir alargando el
     texto sin que nadie vea cambiar lo que ya tenía delante.
     `textoCarrera(aj, semilla, k, n)` es lo que se corre en la etapa `k` de
     una sala: todos lo sacan igual de la semilla de la sala.
   - **El tecleo.** `crear(palabras, libre, {estricto, turbos, semilla})` y
     luego `entrada`, sobre lo que hay en el campo de texto. Se trabaja con
     el valor del campo y no con teclas sueltas a propósito: las tildes con
     tecla muerta, los teclados del celular y los IME llegan como «el campo
     ahora dice esto», nunca como una tecla limpia.
   - **Los puestos.** `puestos` ordena la carrera en vivo y `fuerzaTurbo`
     dice cuántas palabras ahorra un turbo según el lugar en que se va.
   - **Un jugador.** Los rivales, el fantasma y las paradas del Viaje.

   El tiempo lo pone siempre quien llama (`ahora`), como en el Tetris. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./postales.js"));
  else raiz.TypeRaceMotor = fabrica(raiz.TypeRacePostales);
})(typeof globalThis !== "undefined" ? globalThis : this, function (CAMINO) {
  "use strict";

  /* ---------- el banco ---------- */
  const PALABRAS = {
    /* El banco español se puede ampliar cuando se quiera (no clasifica). El
       inglés NO se toca: las pruebas guardadas de la clasificación se rehacen
       con él y cambiar una palabra las invalidaría todas. */
    es: ("de la que el en y a los se del las un por con no una su para al lo como más pero sus le ya este sí porque esta entre cuando muy sin sobre también me hasta hay donde quien desde todo nos durante todos uno contra otros ese eso ante ellos esto antes algunos qué unos otro otras otra él tanto esa estos mucho nada muchos cual poco ella estar algo nosotros mi tú te tu mío tuyo nuestro " +
      "casa tiempo año día vez hombre mujer vida mundo parte país gente niño ciudad agua forma lugar trabajo noche hora caso punto mano momento palabra ejemplo historia fuerza cuenta camino cabeza puerta calle tierra libro mesa árbol perro gato pájaro río mar montaña cielo sol luna estrella fuego viento lluvia nieve flor fruta pan leche café azúcar sal música canción juego equipo escuela clase pregunta respuesta idea problema razón verdad mentira amigo familia padre madre hermano hija hijo abuelo " +
      "ventana jardín cocina zapato camisa sombrero mochila cuaderno lápiz pintura teclado pantalla película foto carta mensaje teléfono reloj llave moneda regalo fiesta torta helado empanada palta tomate limón naranja sandía chocolate galleta sopa queso arroz cuchara plato vaso botella silla cama almohada manta lámpara espejo escalera techo pared piso patio balcón vecino barrio plaza parque puente semáforo esquina vereda bicicleta autobús tren avión barco volante rueda motor carretera curva meta carrera turbo " +
      "bosque lago playa arena ola isla volcán desierto valle cerro nube trueno sombra invierno verano otoño primavera pingüino cóndor zorro puma guanaco ballena delfín tortuga conejo caballo oveja gallina abeja mariposa araña " +
      "hacer poder decir ir ver dar saber querer llegar pasar deber poner parecer quedar creer hablar llevar dejar seguir encontrar llamar venir pensar salir volver tomar conocer vivir sentir tratar mirar contar empezar esperar buscar existir entrar trabajar escribir perder producir ocurrir entender pedir recibir recordar terminar permitir aparecer conseguir comenzar servir sacar necesitar mantener resultar leer caer cambiar presentar crear abrir considerar oír acabar convertir ganar formar traer partir aceptar realizar suponer comprender lograr explicar " +
      "correr saltar bailar cantar reír soñar dormir cocinar viajar jugar dibujar pintar aprender enseñar ayudar compartir celebrar descansar nadar volar subir bajar girar frenar acelerar adelantar " +
      "grande nuevo bueno malo pequeño largo corto alto bajo joven viejo mejor peor mismo propio último primero segundo cierto rápido lento fácil difícil claro oscuro feliz triste fuerte débil caliente frío dulce amargo limpio sucio rico lleno vacío abierto cerrado verde azul rojo amarillo blanco negro morado celeste redondo suave brillante tranquilo valiente curioso divertido enorme siempre nunca ahora luego hoy mañana ayer aquí allí cerca lejos bien mal tarde temprano después además así quizás todavía").split(" "),
    en: ("the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us " +
      "house water world life hand part child eye woman place week case point number group problem fact city story game music book road river tree door table window garden letter friend family mother father brother sister morning evening night summer winter spring money school answer question paper light sound voice color animal bird horse ocean mountain island forest field flower apple bread sugar coffee cloud storm fire wind rain snow star moon planet engine train market " +
      "find tell ask seem feel try leave call keep let begin help talk turn start show hear play run move live believe hold bring happen write provide sit stand lose pay meet include continue set learn change lead understand watch follow stop create speak read spend grow open walk win offer remember love consider appear buy wait serve die send expect build stay fall cut reach kill remain suggest raise pass sell require report decide pull " +
      "great little own old right big high different small large next early young important few public bad same able last long late hard major better best free strong clear sure whole real easy simple quick slow happy bright dark warm cold quiet loud green blue red yellow white black never always often sometimes here there today tomorrow yesterday again still already soon very really almost together inside outside").split(" ")
  };

  /* Refranes y dichos de siempre: son de todos, no de un autor. */
  const FRASES = {
    es: [
      "Más vale tarde que nunca.",
      "No por mucho madrugar amanece más temprano.",
      "Camarón que se duerme se lo lleva la corriente.",
      "A caballo regalado no se le miran los dientes.",
      "Dime con quién andas y te diré quién eres.",
      "En boca cerrada no entran moscas.",
      "Al mal tiempo, buena cara.",
      "Ojos que no ven, corazón que no siente.",
      "Más vale pájaro en mano que cien volando.",
      "El que mucho abarca poco aprieta.",
      "Perro que ladra no muerde.",
      "No hay mal que por bien no venga.",
      "Cría cuervos y te sacarán los ojos.",
      "A quien madruga, Dios lo ayuda.",
      "El que busca, encuentra.",
      "Poco a poco se anda lejos.",
      "Quien siembra vientos recoge tempestades.",
      "Donde fueres, haz lo que vieres.",
      "Cuando el río suena, piedras trae.",
      "Agua que no has de beber, déjala correr.",
      "La práctica hace al maestro.",
      "No dejes para mañana lo que puedas hacer hoy.",
      "Hablando del rey de Roma, por la puerta se asoma.",
      "Del dicho al hecho hay mucho trecho.",
      "Zapatero, a tus zapatos.",
      "Más sabe el diablo por viejo que por diablo.",
      "El tiempo es oro.",
      "Barriga llena, corazón contento.",
      "Mucho ruido y pocas nueces.",
      "A buen entendedor, pocas palabras bastan.",
      "Cada loco con su tema.",
      "El hábito no hace al monje.",
      "Lo que no mata, engorda.",
      "Querer es poder.",
      "Las apariencias engañan.",
      "Ojo por ojo, diente por diente.",
      "Quien ríe último ríe mejor.",
      "Una golondrina no hace verano."
    ],
    en: [
      "Better late than never.",
      "The early bird catches the worm.",
      "Actions speak louder than words.",
      "Don't count your chickens before they hatch.",
      "Every cloud has a silver lining.",
      "A picture is worth a thousand words.",
      "When in Rome, do as the Romans do.",
      "Practice makes perfect.",
      "Rome wasn't built in a day.",
      "Where there's a will, there's a way.",
      "Don't judge a book by its cover.",
      "Two heads are better than one.",
      "The pen is mightier than the sword.",
      "An apple a day keeps the doctor away.",
      "Birds of a feather flock together.",
      "Look before you leap.",
      "Honesty is the best policy.",
      "A watched pot never boils.",
      "You can't have your cake and eat it too.",
      "Too many cooks spoil the broth.",
      "Necessity is the mother of invention.",
      "Slow and steady wins the race.",
      "Fortune favors the bold.",
      "Time flies when you're having fun.",
      "Beggars can't be choosers.",
      "Don't put all your eggs in one basket.",
      "Curiosity killed the cat.",
      "Knowledge is power.",
      "Laughter is the best medicine.",
      "Every dog has its day.",
      "Still waters run deep.",
      "Strike while the iron is hot.",
      "It takes two to tango.",
      "Absence makes the heart grow fonder.",
      "No news is good news.",
      "Easy come, easy go."
    ]
  };

  /* Cuentos cortos escritos para este juego. */
  const CUENTOS = {
    es: [
      "El faro de la isla llevaba años apagado. Una noche de tormenta, la niña que vivía en la casa de al lado subió los ciento veinte escalones con una linterna de bolsillo. No alumbraba casi nada, pero desde el mar un pescador perdido vio el puntito de luz y supo hacia dónde remar. Desde entonces, en el pueblo nadie dice que una luz pequeña no sirve para nada.",
      "Mi abuelo guardaba los botones sueltos en un frasco de mermelada. Decía que cada botón era una historia: el azul era del abrigo con que conoció a mi abuela, el dorado de un uniforme que nunca quiso usar, el rojo de una muñeca que perdió mi madre. Cuando el frasco pasó a mis manos, entendí que no estaba heredando botones, sino recuerdos con agujeritos.",
      "El robot de la cafetería aprendió a dibujar corazones en la espuma del café. Nadie se lo había enseñado; simplemente observó durante meses a la camarera que trabajaba los domingos. El día que ella se jubiló, el robot dibujó un corazón en cada taza y, por primera vez, nadie se quejó de que el café llegara tarde.",
      "En la biblioteca del barrio había un libro que nadie pedía prestado. Tenía las tapas gastadas y el título borrado. Un martes, un chico lo abrió por aburrimiento y encontró, entre las páginas, cartas de lectores de otras épocas que le contaban qué les había parecido. Él escribió la suya, la dejó en la última página y devolvió el libro a su estante.",
      "La tortuga del parque decidió cruzar el estanque por el puente, como las personas. Tardó toda la tarde. Los patos se burlaban, los niños apostaban y un señor mayor le llevó una hoja de lechuga para darle ánimo. Cuando por fin llegó al otro lado, se dio media vuelta y empezó a cruzar de nuevo, porque lo importante nunca había sido llegar.",
      "Cada mañana, la cartera del pueblo dejaba una carta sin remitente en el buzón de la casa amarilla. La anciana que vivía allí las leía en voz alta en el portal, y los vecinos se fueron acercando a escucharlas. Nunca supieron quién las escribía. Cuando las cartas dejaron de llegar, fueron ellos los que empezaron a escribirle a la anciana."
    ],
    en: [
      "The old lighthouse on the island had been dark for years. One stormy night, the girl who lived next door climbed the hundred and twenty steps with a pocket flashlight. It barely lit anything, but a lost fisherman out at sea saw the tiny spark and knew which way to row. Since then, nobody in town says that a small light is useless.",
      "My grandfather kept loose buttons in an old jam jar. He said every button was a story: the blue one came from the coat he wore when he met my grandmother, the golden one from a uniform he never wanted, the red one from a doll my mother lost. When the jar came to me, I understood I was not inheriting buttons, but memories with little holes.",
      "The robot at the corner cafe learned to draw hearts in the milk foam. Nobody taught it; it simply watched the waitress who worked on Sundays for months. On the day she retired, the robot drew a heart on every single cup, and for the first time, nobody complained that their coffee was late.",
      "There was a book in the neighborhood library that nobody ever borrowed. Its covers were worn and its title had faded away. One Tuesday, a bored boy opened it and found, between the pages, letters from readers of other times telling him what they had thought of it. He wrote his own, tucked it into the last page and put the book back on its shelf.",
      "The turtle in the park decided to cross the pond by the bridge, just like people do. It took the whole afternoon. The ducks laughed, the children placed bets, and an old man brought a lettuce leaf to cheer it on. When it finally reached the other side, it turned around and started crossing again, because the point had never been to arrive.",
      "Every morning, the town mail carrier left an unsigned letter in the mailbox of the yellow house. The old woman who lived there read them aloud on her porch, and the neighbors slowly gathered to listen. They never learned who wrote them. When the letters stopped coming, it was the neighbors who began writing to her."
    ]
  };

  /* ---------- los ajustes ---------- */
  const LARGOS = [10, 25, 50, 100, 200, 0];         // 0 = libre: no se acaba, manda el reloj
  const TIEMPOS = [15, 30, 60, 120, 180];
  const TEXTOS = { palabras: "Palabras al azar", postales: "Postales de Chile", frases: "Frases y refranes", cuentos: "Cuentos" };
  const FINALES = { margen: "Llega el primero y quedan 30 segundos", todos: "Hasta que todos lleguen", primero: "Llega el primero y se acaba", tiempo: "Con límite de tiempo" };
  const IDIOMAS = { es: "Español", en: "English" };
  const ETAPAS = [1, 3, 5];

  /* Lo que llega (de la sala o del formulario) recortado a lo que existe.
     El libre siempre va con reloj: un texto sin fin necesita algo que lo
     corte. */
  function ajustes(o) {
    o = o || {};
    const idioma = o.idioma === "en" ? "en" : "es";
    const texto = TEXTOS[o.texto] ? o.texto : "palabras";
    const n = Math.floor(Number(o.largo));
    const largo = LARGOS.includes(n) ? n : 50;
    let final = FINALES[o.final] ? o.final : "margen";
    if (largo === 0) final = "tiempo";
    const t = Math.floor(Number(o.tiempo));
    const tiempo = TIEMPOS.includes(t) ? t : 60;
    const acentos = idioma === "es" ? Number(o.acentos) !== 0 : true;
    const e = Math.floor(Number(o.etapas));
    const etapas = ETAPAS.includes(e) ? e : 1;
    const turbos = o.turbos == null ? true : Number(o.turbos) !== 0;
    return { idioma, texto, largo, final, tiempo, acentos, etapas, turbos };
  }

  /* ---------- el texto ---------- */
  function mulberry32(a) {
    a >>>= 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* Sin tildes ni diéresis; la ñ se queda, que es una letra y no un
     acento. */
  const LLANAS = { á: "a", é: "e", í: "i", ó: "o", ú: "u", ü: "u", Á: "A", É: "E", Í: "I", Ó: "O", Ú: "U", Ü: "U" };
  const sinAcentos = s => String(s).replace(/[áéíóúüÁÉÍÓÚÜ]/g, c => LLANAS[c]);

  /* Las n primeras palabras de la carrera. En «palabras» cada una sale al
     azar del banco (sin repetir la anterior); en frases y cuentos se
     barajan las piezas y se van encadenando, y al acabarse el mazo se
     vuelve a barajar. Las dos maneras consumen el azar en orden, así que
     pedir más nunca cambia las primeras. */
  function palabras(aj, semilla, n) {
    aj = ajustes(aj);
    const r = mulberry32((Number(semilla) >>> 0) ^ 0x7e3a11);
    const fuera = [];
    if (aj.texto === "palabras") {
      const banco = PALABRAS[aj.idioma];
      let ant = "";
      while (fuera.length < n) {
        let w = banco[Math.floor(r() * banco.length)];
        if (w === ant) w = banco[(banco.indexOf(w) + 1) % banco.length];
        fuera.push(w); ant = w;
      }
    } else {
      const piezas = aj.texto === "postales" ? CAMINO.POSTALES.map(p => p[aj.idioma]) : (aj.texto === "frases" ? FRASES : CUENTOS)[aj.idioma];
      let mazo = [], ant = -1;
      while (fuera.length < n) {
        if (!mazo.length) {
          mazo = piezas.map((_, i) => i);
          for (let i = mazo.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mazo[i], mazo[j]] = [mazo[j], mazo[i]]; }
          if (mazo[0] === ant && mazo.length > 1) mazo.push(mazo.shift());
        }
        ant = mazo.shift();
        for (const w of piezas[ant].split(/\s+/)) { if (w) fuera.push(w); if (fuera.length >= n) break; }
      }
    }
    return aj.acentos ? fuera : fuera.map(sinAcentos);
  }
  /* Cuántas palabras pide la pantalla de entrada: el largo elegido, o un
     buen trozo en el libre (que se alarga con `palabras` cuando hace
     falta). */
  const inicial = aj => { aj = ajustes(aj); return aj.largo || 120; };

  /* ---------- la carrera: por dónde se corre y qué texto ---------- */
  const ZONAS = CAMINO.ZONAS.map(z => z.id);
  const TRIOS = [["norte", "centro", "austral"], ["costa", "sur", "austral"], ["norte", "costa", "sur"]];
  /* Las zonas de Chile que cruza la etapa `k`. Una carrera única va de punta
     a punta; en una copa cada etapa es una zona, siempre hacia el sur. */
  function rutaDe(aj, semilla, k) {
    aj = ajustes(aj); k = Math.max(0, Math.floor(k) || 0);
    if (aj.etapas === 1) return aj.texto === "postales" ? [ZONAS[(Number(semilla) >>> 0) % 5]] : ZONAS.slice();
    if (aj.etapas === 3) return [TRIOS[(Number(semilla) >>> 0) % 3][k % 3]];
    return [ZONAS[k % 5]];
  }
  const semillaEtapa = (semilla, k) => k ? (Math.imul((Number(semilla) >>> 0) ^ Math.imul(k, 0x9E3779B1), 0x85EBCA6B) >>> 0) : (Number(semilla) >>> 0);
  const cierra = w => /[.!?]["»”]?$/.test(w);
  /* El texto de la etapa `k`, igual para toda la sala. Las palabras sueltas
     salen exactas; frases, cuentos y postales no se cortan a la mitad:
     acaban en el punto más cercano al largo pedido. En una copa no se repite
     la pieza de la etapa anterior, y las postales son de la zona que se
     cruza. `n` solo hace falta en el libre (el texto se alarga). */
  function textoCarrera(aj, semilla, k, n) {
    aj = ajustes(aj); k = k || 0;
    n = n || inicial(aj);
    if (aj.texto === "palabras") return palabras(aj, semillaEtapa(semilla, k), n);
    let fuera = [];
    if (aj.texto === "postales") {
      const zona = rutaDe(aj, semilla, k)[0], suyas = CAMINO.POSTALES.filter(p => p.zona === zona);
      const de = (semillaEtapa(semilla, k) >>> 3) % suyas.length;
      for (let i = 0; fuera.length < n + 40; i++) fuera.push(...suyas[(de + i) % suyas.length][aj.idioma].split(/\s+/));
    } else {
      const piezas = (aj.texto === "frases" ? FRASES : CUENTOS)[aj.idioma], r = mulberry32((Number(semilla) >>> 0) ^ 0x51ab3d);
      const mazo = piezas.map((_, i) => i);
      for (let i = mazo.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mazo[i], mazo[j]] = [mazo[j], mazo[i]]; }
      const de = k * Math.min(mazo.length - 1, Math.ceil(n / (aj.texto === "frases" ? 5 : 45) + 1));   // nunca una vuelta entera: repetiría la etapa anterior
      for (let i = 0; fuera.length < n + 80; i++) fuera.push(...piezas[mazo[(de + i) % mazo.length]].split(/\s+/));
    }
    if (!aj.acentos) fuera = fuera.map(sinAcentos);
    if (!aj.largo) return fuera.slice(0, n);
    /* El punto más cercano al largo pedido, sin quedarse a menos de la mitad. */
    let mejor = n;
    for (let i = Math.ceil(n / 2), d = 1e9; i <= fuera.length; i++) if (cierra(fuera[i - 1]) && Math.abs(i - n) < d) { d = Math.abs(i - n); mejor = i; }
    return fuera.slice(0, mejor);
  }

  /* ---------- los turbos ----------
     Algunas palabras del texto son de turbo: quien escribe una sin ningún
     error se ahorra palabras del FINAL de su texto. Nunca se salta la que
     viene: quien teclea ya la está leyendo, y quitársela lo hacía fallar.
     Las marcas salen de la semilla y su prefijo es estable, así que en el
     libre no cambian al alargar el texto. */
  function marcasTurbo(pal, semilla, libre) {
    const r = mulberry32((Number(semilla) >>> 0) ^ 0x70b0), m = {};
    let i = 3 + Math.floor(r() * 3);
    const tope = libre ? pal.length - 3 : pal.length - 4;
    while (i < tope) {
      let k = i;
      for (let q = 0; q < 3; q++) if (pal[i + q].length >= 5) { k = i + q; break; }
      if (k < tope) m[k] = 1;
      i += 6 + Math.floor(r() * 4);
    }
    return m;
  }
  /* Cuántas palabras ahorra un turbo: una a quien va primero, dos a quien va
     al medio, tres al último. Es lo que mantiene viva una carrera entre
     personas que no teclean igual de rápido. */
  function fuerzaTurbo(puesto, n) {
    if (!(n > 1) || puesto <= 1) return 1;
    return puesto >= n && n > 2 ? 3 : 2;
  }

  /* ---------- el tecleo ----------
     `estricto`: una palabra mal cerrada no se pasa, se escribe de nuevo desde
     el principio (así se corre ahora en todas partes). Sin `estricto` una
     palabra mala se deja atrás: solo queda para rehacer las pruebas de la
     clasificación que se guardaron con esa regla. */
  const DEMAS = 8;                                   // letras de más que admite una palabra
  function crear(lista, libre, op) {
    op = op || {};
    const s = {
      pal: lista.slice(), libre: !!libre, estricto: !!op.estricto, semilla: Number(op.semilla) >>> 0,
      i: 0, esc: "",            // la palabra en curso y lo que dice el campo
      hechas: [],              // lo escrito de cada palabra ya cerrada
      buenas: 0,               // pulsaciones que eran la letra correcta
      malas: 0,                // pulsaciones que no
      limpia: true,            // la palabra en curso no lleva errores
      racha: 0, rachaMax: 0,   // palabras seguidas sin errores
      marcas: null, turbos: 0, pend: 0,   // las de turbo, los ganados y los que faltan por aplicar
      ahorro: 0, bono: 0,      // palabras del final que ya no hay que escribir, y sus caracteres
      fallos: {},              // qué letra tocaba cada vez que se falló
      t0: 0, tFin: 0, fin: false
    };
    if (op.turbos) s.marcas = marcasTurbo(s.pal, s.semilla, s.libre);
    return s;
  }
  const objetivo = s => s.pal[s.i] || "";
  /* Dónde está la meta: el texto menos lo que ahorraron los turbos. */
  const hasta = s => s.pal.length - s.ahorro;
  /* El libre se alarga sin tocar lo que ya había. */
  function alarga(s, lista) {
    s.pal = lista.slice();
    if (s.marcas) s.marcas = marcasTurbo(s.pal, s.semilla, true);
  }
  /* El turbo: `n` palabras menos por escribir (siempre quedan dos después de
     la que toca), o su equivalente en distancia si el texto no se acaba.
     Devuelve cuántas fueron. */
  function impulsa(s, n) {
    if (s.fin) return 0;
    s.turbos++;
    if (s.libre) { s.bono += n * 6; return n; }
    n = Math.max(0, Math.min(n, hasta(s) - s.i - 2));
    for (let k = 0; k < n; k++) { s.ahorro++; s.bono += s.pal[s.pal.length - s.ahorro].length + 1; }
    return n;
  }
  function falla(s, letra) {
    s.malas++; s.racha = 0; s.limpia = false;
    if (letra) { const l = letra.toLowerCase(); s.fallos[l] = (s.fallos[l] || 0) + 1; }
  }

  /* El campo ahora dice `valor` (sin espacios: el espacio es `espacio`).
     Solo se cuentan las letras nuevas al final, una por una, contra la
     letra que tocaba en esa posición; borrar no se cuenta. */
  function escribe(s, valor, ahora) {
    if (s.fin) return null;
    valor = String(valor).replace(/\s+/g, "");
    const ant = s.esc, obj = objetivo(s);
    if (s.estricto && valor.length > obj.length + DEMAS) valor = valor.slice(0, obj.length + DEMAS);
    let ev = null;
    if (valor.length > ant.length && valor.startsWith(ant)) {
      if (!s.t0) s.t0 = ahora;
      for (let k = ant.length; k < valor.length; k++) {
        if (valor[k] === obj[k]) { s.buenas++; ev = ev || "ok"; } else { falla(s, obj[k]); ev = "mal"; }
      }
    } else if (valor.length > ant.length) {
      if (!s.t0) s.t0 = ahora;
      falla(s); ev = "mal";
    }
    s.esc = valor;
    /* La última palabra se cierra sola al quedar bien: no hay espacio
       después del final. */
    if (!s.libre && s.i === hasta(s) - 1 && valor === obj) { cierraPalabra(s, ahora); return "fin"; }
    return ev;
  }
  function cierraPalabra(s, ahora) {
    const bien = s.esc === objetivo(s);
    if (bien && s.limpia) {
      s.racha++; s.rachaMax = Math.max(s.rachaMax, s.racha);
      if (s.marcas && s.marcas[s.i]) s.pend++;
    }
    s.hechas.push(s.esc);
    s.i++; s.esc = ""; s.limpia = true;
    if (!s.libre && s.i >= hasta(s)) { s.fin = true; s.tFin = ahora; }
  }
  /* El espacio cierra la palabra. Si quedó mal, en `estricto` hay que
     escribirla de nuevo («repite»); sin él, se deja atrás. Con el campo
     vacío no hace nada. */
  function espacio(s, ahora) {
    if (s.fin || !s.esc) return null;
    if (!s.t0) s.t0 = ahora;
    const bien = s.esc === objetivo(s);
    if (!bien && s.estricto) { falla(s); s.esc = ""; return "repite"; }
    if (bien) s.buenas++; else falla(s);
    cierraPalabra(s, ahora);
    return s.fin ? "fin" : bien ? "palabra" : "mal";
  }
  /* Borrar con el campo vacío vuelve a la palabra anterior, pero solo si
     quedó mal (en `estricto` nunca pasa). Devuelve lo que tiene que decir el
     campo. */
  function retrocede(s) {
    if (s.fin || s.esc || !s.i) return null;
    const prev = s.hechas[s.hechas.length - 1];
    if (prev === s.pal[s.i - 1]) return null;
    s.hechas.pop(); s.i--; s.esc = prev; s.limpia = false;
    return prev;
  }

  /* Las cuentas. Las ppm (palabras por minuto) son las de siempre: cinco
     caracteres por palabra, contando solo las palabras bien escritas y
     el espacio que las separa; las «brutas» cuentan todo lo tecleado.
     `d` es la distancia: los caracteres recorridos más los que regalaron los
     turbos. Es lo que mueve el auto y ordena los puestos; las ppm no
     cuentan los turbos. */
  function cuentas(s, ahora) {
    let c = 0, todo = 0, ok = 0;
    s.hechas.forEach((w, k) => {
      todo += w.length + 1;
      if (w === s.pal[k]) { c += w.length + 1; ok++; }
    });
    todo += s.esc.length;
    if (s.fin && !s.libre && s.hechas.length && s.hechas[s.hechas.length - 1] === s.pal[s.hechas.length - 1]) c--;   // la última no lleva espacio
    if (!s.fin && s.esc && s.pal[s.i] && s.pal[s.i].startsWith(s.esc)) c += s.esc.length;
    const fin = s.fin ? s.tFin : ahora;
    const ms = s.t0 ? Math.max(1, fin - s.t0) : 0;
    const min = ms / 60000;
    const ppm = min > 0.0005 ? Math.min(400, (c / 5) / min) : 0;
    const brutas = min > 0.0005 ? Math.min(500, (todo / 5) / min) : 0;
    const pulsos = s.buenas + s.malas;
    const d = totalHecho(s), T = totalTexto(s);
    return {
      ppm: Math.round(ppm), brutas: Math.round(brutas),
      prec: pulsos ? Math.round(100 * s.buenas / pulsos) : 100,
      c: Math.max(0, c), e: s.malas, p: ok, ms, d: Math.min(s.libre ? 1e9 : T, d), total: T,
      racha: s.racha, rachaMax: s.rachaMax, turbos: s.turbos,
      avance: s.libre ? 0 : s.fin && s.i >= hasta(s) ? 1 : Math.min(1, d / Math.max(1, T))
    };
  }
  /* El avance para la pista: caracteres recorridos sobre los del texto. Una
     letra mal puesta no avanza. */
  const totalTexto = s => s.pal.reduce((a, w) => a + w.length + 1, -1);
  function totalHecho(s) {
    let n = 0, b = 0;
    for (let k = 0; k < s.hechas.length; k++) n += s.pal[k].length + 1;
    const o = objetivo(s);
    while (b < s.esc.length && s.esc[b] === o[b]) b++;
    return n + b + s.bono;
  }

  /* ---------- los puestos ----------
     El orden de la carrera en vivo. `lista`: [{id, d, ms}] con `ms` > 0 en
     quien ya llegó. Los que llegaron van primero, por tiempo; el resto, por
     distancia. A igual distancia manda el orden que traían (`antes`): sin
     eso, dos que van a la par cambiaban de lugar en cada lectura. */
  function puestos(lista, antes) {
    const pos = {};
    (antes || []).forEach((id, i) => { pos[id] = i; });
    const P = id => pos[id] == null ? 99 : pos[id];
    return lista.map((x, i) => ({ x, i })).sort((A, B) => {
      const a = A.x, b = B.x;
      if (!!a.ms !== !!b.ms) return a.ms ? -1 : 1;
      if (a.ms) return a.ms - b.ms || P(a.id) - P(b.id) || A.i - B.i;
      return (b.d || 0) - (a.d || 0) || P(a.id) - P(b.id) || A.i - B.i;
    }).map(q => q.x.id);
  }

  /* Lo que diga el campo, al motor. Un espacio en el medio (pegar, teclear
     muy rápido en el celular) se reparte: lo de antes cierra la palabra y
     lo de después empieza la siguiente. Es lo que hace la caja de tecleo
     (vista.js) y lo que repite el verificador de la clasificación. */
  function entrada(s, texto, ahora) {
    const trozos = String(texto).split(" ");
    let ev = null;
    for (let k = 0; k < trozos.length; k++) {
      if (k > 0) { const e = espacio(s, ahora); if (e) ev = ev === "repite" ? ev : e; if (s.fin) { ev = "fin"; break; } }
      const e = escribe(s, trozos[k], ahora);
      if (e) ev = e === "fin" || ev === "fin" ? "fin" : ev === "repite" ? ev : e === "mal" || ev === "mal" ? "mal" : ev === "palabra" ? ev : e;
      if (s.fin) break;
    }
    return ev;
  }

  /* ---------- la clasificación (Solo Club) ----------
     Solo cuentan las palabras al azar en inglés, sin turbos y con un largo
     fijo. Hay una tabla por largo, `club-typerace-en-<largo>`,
     y ganan las ppm (palabras por minuto) con el menor tiempo de desempate.
     El resto de las combinaciones se practican, pero no clasifican. */
  const CLASIF_LARGOS = [10, 25, 50, 100, 200];
  const categoria = aj => {
    aj = ajustes(aj);
    return aj.idioma === "en" && aj.texto === "palabras" && CLASIF_LARGOS.includes(aj.largo) ? "club-typerace-en-" + aj.largo : null;
  };
  /* El texto de una carrera que clasifica sale de la semilla y de la cuenta
     juntas (FNV-1a), así que una prueba copiada de otra persona reparte
     otras palabras y no se puede rehacer. */
  function semillaDe(semilla, uid) {
    let h = 0x811c9dc5;
    for (let i = 0; i < 4; i++) h = Math.imul(h ^ (((Number(semilla) >>> 0) >>> (8 * i)) & 255), 16777619) >>> 0;
    for (const c of String(uid)) h = Math.imul(h ^ (c.charCodeAt(0) & 255) ^ (c.charCodeAt(0) >>> 8), 16777619) >>> 0;
    return h >>> 0;
  }
  const textoClasif = (semilla, uid, largo) =>
    palabras({ idioma: "en", texto: "palabras", largo, final: "todos" }, semillaDe(semilla, uid), largo);
  /* Rehace la carrera desde su registro: cada entrada es [0, lo que decía el
     campo, ms desde la anterior] o [1, "", ms] (borrar con el campo vacío
     para volver a una palabra mal escrita). `estricto` = las carreras de la
     prueba v2, en que una palabra mala se repite. Devuelve {s, c} (el estado y
     las cuentas, c = null si no llegó a la meta) o {error}. */
  function rehace(semilla, uid, largo, ev, estricto) {
    if (!CLASIF_LARGOS.includes(largo)) return { error: "Ese largo no tiene clasificación." };
    const s = crear(textoClasif(semilla, uid, largo), false, { estricto: !!estricto });
    let t = 1000;
    for (const e of ev) {
      if (s.fin) return { error: "Sobran pulsaciones: la carrera ya había terminado." };
      t += e[2];
      if (e[0] === 0) entrada(s, e[1], t);
      else if (s.esc !== "" || retrocede(s) == null) return { error: "Hay un «borrar» que no corresponde." };
    }
    return { s, c: s.fin ? cuentas(s, s.tFin) : null };
  }

  /* ---------- un jugador: rivales, fantasma y Viaje ---------- */
  /* La distancia (en caracteres) de un rival que corre a `ppm` tras `t` ms:
     reacciona un poco tarde y respira (acelera y afloja), pero nunca
     retrocede y su promedio es el que dice. */
  function dRival(r, t) {
    const x = t - (r.sale || 0);
    if (x <= 0) return 0;
    const w = r.onda || 0.0011;
    return Math.max(0, r.ppm * 5 / 60000 * (x + 0.45 / w * (Math.sin(w * x + (r.fase || 0)) - Math.sin(r.fase || 0))));
  }
  /* Cuándo llega a `total` (búsqueda por mitades: dRival es creciente). */
  function llegaRival(r, total) {
    let a = 0, b = 36e5;
    for (let k = 0; k < 42; k++) { const m = (a + b) / 2; if (dRival(r, m) >= total) b = m; else a = m; }
    return Math.round(b);
  }
  /* El fantasma: tu mejor carrera, como [[ms, distancia], …] creciente. */
  function dFantasma(h, t) {
    if (!h || !h.length) return 0;
    let a = [0, 0];
    for (const q of h) { if (q[0] >= t) return a[1] + (q[1] - a[1]) * (t - a[0]) / Math.max(1, q[0] - a[0]); a = q; }
    return a[1];
  }
  function rivales(ppms, semilla) {
    const r = mulberry32((Number(semilla) >>> 0) ^ 0xf4a7), L = CAMINO.RIVALES.slice();
    return ppms.map(p => Object.assign({}, L.splice(Math.floor(r() * L.length), 1)[0],
      { ppm: Math.max(8, Math.round(p)), sale: Math.round(250 + r() * 500), fase: r() * 6.28, onda: 0.0007 + r() * 0.0007 }));
  }
  const NIVELES = {
    paseo: { n: "Paseo", ico: "🚲", de: 20, a: 40 },
    ruta: { n: "Ruta", ico: "🚗", de: 38, a: 70 },
    carrera: { n: "Carrera", ico: "🏁", de: 66, a: 115 }
  };
  /* Los tres rivales de la parada `i` del Viaje, del más rápido al más lento. */
  function rivalesViaje(i, nivel) {
    const N = NIVELES[nivel] || NIVELES.ruta, top = N.de + (N.a - N.de) * i / (CAMINO.POSTALES.length - 1);
    return rivales([top, top * 0.84, top * 0.68], 1000 + i);
  }
  const estrellasPuesto = p => p >= 1 && p <= 3 ? 4 - p : 0;
  /* El avance del Viaje: {v, e: {paseo: "300…", ruta, carrera}}, una cifra
     (0 a 3 estrellas) por parada. `leeViaje` acepta lo que haya guardado y
     deja siempre algo sano; `mezclaViaje` se queda con lo mejor de cada lado,
     que es como se juntan este navegador y la cuenta. Una parada se abre con
     una estrella en la anterior, en el nivel que sea. */
  const PARADAS = CAMINO.POSTALES.length;
  function leeViaje(o) {
    const e = {}, de = (o && o.e) || {};
    for (const n in NIVELES) e[n] = String(typeof de[n] === "string" ? de[n] : "").replace(/[^0-3]/g, "0").padEnd(PARADAS, "0").slice(0, PARADAS);
    return { v: 1, e };
  }
  function mezclaViaje(a, b) {
    a = leeViaje(a); b = leeViaje(b);
    for (const n in NIVELES) a.e[n] = [...a.e[n]].map((c, i) => String(Math.max(+c, +b.e[n][i]))).join("");
    return a;
  }
  function anotaViaje(v, nivel, i, estrellas) {
    const o = leeViaje(null), k = NIVELES[nivel] ? nivel : "ruta";
    o.e[k] = "0".repeat(i) + Math.max(0, Math.min(3, estrellas)) + "0".repeat(PARADAS - i - 1);
    return mezclaViaje(v, o);
  }
  const mejorEn = (v, i) => Math.max(...Object.keys(NIVELES).map(n => +v.e[n][i]));
  const abierta = (v, i) => i === 0 || mejorEn(v, i - 1) > 0;
  const sumaViaje = (v, nivel) => [...v.e[nivel]].reduce((a, c) => a + +c, 0);

  return {
    PALABRAS, FRASES, CUENTOS, LARGOS, TIEMPOS, TEXTOS, FINALES, IDIOMAS, ETAPAS, CAMINO, NIVELES,
    ajustes, palabras, inicial, sinAcentos, mulberry32,
    rutaDe, textoCarrera, marcasTurbo, fuerzaTurbo, puestos,
    crear, escribe, espacio, retrocede, cuentas, objetivo, hasta, alarga, impulsa,
    entrada, CLASIF_LARGOS, categoria, semillaDe, textoClasif, rehace,
    rivales, rivalesViaje, dRival, llegaRival, dFantasma, estrellasPuesto,
    PARADAS, leeViaje, mezclaViaje, anotaViaje, abierta, sumaViaje
  };
});
