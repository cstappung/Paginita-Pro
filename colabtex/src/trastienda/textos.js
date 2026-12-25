/* Lo que dejó escrito Nora, que entró antes. Las notas son el manual. */
// Siete por nivel: la hoja n es la n % 10 del nivel (n / 10 | 0) + 1.
export const NOTAS = [[
  ["Se sale por la puerta verde, pero está trabada. Baja los tres tableros. Sigue los tubos del cielo: cada uno llega a un tablero.", "A dos les falta el fusible. Hay en los archivadores.", "— Nora"],
  ["Si encontraste esto, respira. Yo también entré por una puerta que ya no está.", "No corras sin motivo. La alfombra guarda los pasos, y hay alguien que los junta.", "Si te sigue, cruza una puerta y ciérrala. Tiene que parar a abrirla."],
  ["Hoy hice una prueba. Caminé veinte pasos y paré en seco.", "Conté veintiuno."],
  ["No ve bien, pero la linterna se lo regala todo. A oscuras y en cuclillas me pasó a dos metros.", "Si ya te vio, dale la luz en la cara. Lo frena un momento y se come media pila. No funciona dos veces seguidas."],
  ["Los casilleros sirven si no te vio entrar. Se queda afuera, escuchando. Aguanta la respiración.", "Llega con aire y aguantas más. Y no repitas casillero. Se acuerda."],
  ["Bajé el primero y se apagó todo ese lado. Llegó antes de un minuto.", "Después tiré una lata al otro lado y fue a mirar la lata. Desde entonces las junto todas."],
  ["Lo vi quieto contra el muro y tardé en entender que no era el muro. Es un pedazo de este lugar que aprendió a caminar.", "Me faltan dos palancas. Si la puerta sigue cerrada, no llegué. Bájalas por mí.", "— N."],
], [
  ["Aquí abajo la compuerta no se suelta mientras quede presión. Cierra las tres llaves de vapor. Sigue los caños del techo: cada uno llega a una.", "A dos les falta el volante. Hay en las cajas de herramientas rojas.", "— Nora"],
  ["Alguien sigue de turno. Tiene una lámpara enjaulada donde va la cabeza.", "Junta linternas. Las lleva colgando y se golpean entre ellas. Las oigo antes de verlo."],
  ["Si su lámpara se apaga, no es que se haya ido.", "Es que vio la tuya. Apágala, sal del camino y cuenta hasta veinte."],
  ["El vapor lo deja tan ciego como a mí. Me quedé detrás de una nube y pasó de largo, a un brazo.", "Sopla un rato y descansa otro. No te quedes ahí cuando pare."],
  ["En el casillero cierra los ojos. Con su luz brillan, como los de un gato.", "Yo los cerré y me quedé oyendo las linternas hasta que dejaron de sonar. Fue lo más largo de mi vida."],
  ["Cerré la primera llave y se callaron las nubes de ese lado. Ahí ya no hay dónde taparse.", "Prendí una bengala y la tiré lejos. Se quedó mirándola hasta que se apagó, como un niño."],
  ["Camina despacio, como quien cuida algo. Creo que también bajó a buscar a alguien.", "Me queda poca pila. Detrás de la compuerta se oye agua. Sigo bajando.", "— N."],
], [
  ["La puerta del fondo tiene un flotador: se abre cuando sube el agua. Enciende las tres bombas. Sigue los caños del techo.", "A dos les falta la llave. Están en el fondo de las piscinas, dentro de los desagües. Hay que meter la cabeza.", "— Nora"],
  ["Aquí no hay nadie. Miré hacia atrás todo el rato y no hay nadie.", "Después miré el agua."],
  ["Vive del otro lado. Solo está en el reflejo, de pie, cabeza abajo.", "Tiene gorro y antiparras. Ojalá fuera eso lo peor."],
  ["No ve ni oye. Siente las olas. Cuando no me muevo, no sabe dónde estoy.", "Se paró debajo de mí, sus plantas contra las mías. Estaban tibias. No me moví y se fue."],
  ["Las sillas altas de los salvavidas sirven, si no te sintió subir.", "Si te sintió, las remece. Agárrate y no te sueltes. Se cansa."],
  ["Con una boya lanzada lejos se va derecho a ella.", "Por el borde seco no hay olas. Pero con dos bombas el agua lo tapa, y ya no queda nada seco."],
  ["Escribo sentada en la última silla. El agua sube y la puerta ya se mueve.", "Si lees esto, no me busques más abajo. Esta vez la escalera sube.", "— Nora"],
]];
export const TOTAL = NOTAS.flat().length;
// La orden con la que entraste: va siempre entre tus hojas.
export const ORDEN = 50, DE_ORDEN = ["Para: Ariel Vidal, mantención.", "Nora bajó anoche a la trastienda por unas luces que parpadean. No volvió. Su linterna tampoco.", "Encuéntrala y tráela de vuelta."];
export const texto = n => (n > 99 ? PLANO : n === ORDEN ? DE_ORDEN : NOTAS[n / 10 | 0][n % 10]);
// Por qué te atrapó. Las claves son las del suceso «atrapa».
export const PORQUE = {
  casillero: "Te vio entrar al casillero.", respira: "Te oyó respirar.", abre: "Ya conocía ese casillero.",
  alcanza: "Corriendo derecho te alcanza. Cierra puertas o dale la luz en la cara.", roza: "Se topó contigo. Si lo oyes cerca, aléjate.",
  brilla: "Vio brillar tus ojos por las rendijas.", movio: "Te moviste, y sintió la ola.", suelta: "Te soltaste de la silla.",
  // las mismas, dichas para quien está en los túneles (2) o en las piscinas (3)
  alcanza2: "Con la linterna encendida no lo pierdes. Apágala y dobla una esquina.", roza2: "Se topó contigo a oscuras. Si su lámpara se apaga, sal del camino.",
  casillero3: "Te alcanzó antes de que terminaras de subir.", alcanza3: "En el agua siempre es más rápido. Quédate inmóvil antes de que llegue.",
};
export const porque = (q, nv) => PORQUE[q + nv] || PORQUE[q] || "";
// Lo que susurra tu compañero. Cada una tiene su voz en audio/voces.mp3 (audio/fuente/voces.py): si cambias una, vuelve a grabarla.
export const FRASES = {
  hola0: "Espérame. Voy contigo.", oye0: "Para. ¿Oíste eso?", oye1: "Shh. Escucha.", oye2: "Hay alguien más aquí.", detras0: "Está detrás de ti.", detras1: "No te des vuelta. Camina.", ahi0: "Ahí. No te muevas.", corre0: "¡Corre!",
  archivador0: "Aquí hay un archivador.", archivador1: "Yo reviso este.", fusible0: "Encontré un fusible.", pila0: "Toma, una pila.", lata0: "Toma, una lata.", gracias0: "Gracias.", gracias1: "Pensé que no venías.", saca0: "Te tengo. Vamos.", saca1: "Ya estás. No hagas ruido.",
  tablero0: "Un tablero. Bájalo tú, yo vigilo.", corte0: "Se cortó la luz. Vámonos de aquí.", salida0: "La luz verde. Es la salida.", espera0: "Te espero aquí.", sigue0: "Voy contigo.", sefue0: "Creo que se fue.",
  // los túneles
  oyeT0: "Viene una luz.", oyeT1: "Escucha. Son sus linternas.", apagaT0: "Se apagó su luz. Apaga la tuya.", apagaT1: "Ya nos vio. A oscuras, camina.", archivadorT0: "Una caja de herramientas.", archivadorT1: "Yo reviso esta.", fusibleT0: "Encontré un volante.", lataT0: "Toma, una bengala.", tableroT0: "Una llave de vapor. Ciérrala tú, yo vigilo.", corteT0: "Ya no sale vapor de este lado. Cuidado.", salidaT0: "Una luz verde. Es la compuerta.",
  // las piscinas
  oyeP0: "El agua se movió sola.", oyeP1: "Mira el reflejo.", debajoP0: "No te muevas. Está debajo.", debajoP1: "Shh. Que no se mueva el agua.", correP0: "¡Corre! ¡Sal del agua!", archivadorP0: "Hay algo en ese desagüe.", archivadorP1: "Yo me meto en este.", fusibleP0: "Encontré una llave.", lataP0: "Toma, una boya.", tableroP0: "Una bomba. Enciéndela tú, yo vigilo.", corteP0: "Está subiendo el agua.",
};
export const LLAMADAS = ["¿Aló? No bajes el último sin saber hacia dónde vas a correr.", "Cuelga rápido. Él también oye el teléfono.", "Ya no busco la salida. Encontré una escalera que baja.",
  "¿Aló? Si se apaga su lámpara, apaga la tuya. Ya.", "No te mira a ti. Mira lo que llevas en la mano.", "Desde aquí se oye agua. Mucha agua."]; // tres por nivel; en las piscinas no hay teléfono;
export const PLANO = ["Un plano hecho a mano: el camino desde donde estaba esta hoja hasta un tablero. Los cuadros con una raya son casilleros."];
/* Lo que cambia de un nivel a otro: cómo se llama cada cosa y qué se avisa.
   `cosa`: lo que hay que activar tres veces. `falta`: lo que les sacaron. `tira`: lo que se lanza. */
export const NIVELES = [{
  nombre: "La antesala", lema: "Una sala de espera con tres puertas. Detrás de cada una se baja un poco más.", carga: ["Abriendo la antesala", "Encendiendo los tubos", "Ordenando las sillas"],
  cosa: ["puerta", "puertas"], usa: { lata: "Tomar la lata" }, aguanta: ["", "", "", ""],
  entrada: "Camina hacia la puerta del nivel que quieras jugar.",
  pistas: { abre: "Elige una puerta y mantenla para abrirla.", espera: "elige el nivel. Acompaña a quien abre hasta la puerta.", ajeno: "Solo abre", abierta: "abrió", falta: "Está cerrada. Primero hay que salir de" },
  avisos: { lata: ["Una lata", "aquí no hay a quién distraer"], llenas: "No puedes cargar más latas.", sin: "No tienes latas." },
}, {
  nombre: "Las oficinas", lema: "Nora no volvió del turno de noche y te mandaron a buscarla. Para salir tienes que apagar la luz.", carga: ["Dibujando los pasillos", "Encendiendo los tubos", "Colgando el papel mural"],
  cosa: ["tablero", "tableros"], falta1: "Falta uno", hizo: "Bajaste", tira: "lata",
  pistas: { todo: "La puerta se soltó. Busca su letrero verde.", llevas: "Llevas un fusible. Ponlo en el tablero que no tiene.", falta: "Falta un fusible. Busca en los archivadores cerrados.", inicio: "Baja los tres tableros. Sigue los tubos del cielo.", sigue: "Sigue los tubos del cielo." },
  usa: {}, trabada: "Trabada",
  avisos: { corte1: "Un tablero menos. Algo lo escuchó: aléjate.", corte2: "Falta uno. Aléjate de aquí.", corte3: "La puerta se soltó. Busca la luz verde.", otro: "bajó un tablero", falta: "Le sacaron el fusible. Busca uno en los archivadores cerrados.", puesto: "Fusible puesto. Ahora la palanca.", hallo: "¡Un fusible! Sirve para un tablero.", hallaron: "encontró un fusible", puso: "puso un fusible", lata: ["Una lata", "irá a mirar el ruido"], hay: "Una lata vacía.", nada: "Solo papeles.", llenas: "No puedes cargar más latas.", sin: "No tienes latas.", paso: "una lata", ocupado: "Ya hay alguien adentro.", repite: "Ya usaste este casillero. Él también se acuerda.", desiste: "No te oyó. Se va: espera a que sus pasos se apaguen.", preso: "está encerrado en un casillero. Sigue los golpes." },
  aguanta: ["Conteniendo la respiración", "Sin aire", "Espacio para no respirar", "Mantén el botón del viento para no respirar"], sale: "En el primer peldaño está la linterna de Nora, todavía encendida. Siguió bajando.", queda: "Ya no se distingue dónde terminas tú y dónde empieza el muro.",
}, {
  nombre: "Los túneles", lema: "Nora siguió bajando. Aquí alguien busca luces en lo oscuro, y tú llevas una.", carga: ["Abriendo los túneles", "Encendiendo las pocas lámparas", "Soltando el vapor"],
  cosa: ["llave de vapor", "llaves de vapor"], falta1: "Falta una", hizo: "Cerraste", tira: "bengala",
  pistas: { todo: "La compuerta se soltó. Busca su letrero verde.", llevas: "Llevas un volante. Ponlo en la llave de vapor que no tiene.", falta: "Falta un volante. Busca en las cajas de herramientas rojas.", inicio: "Cierra las tres llaves de vapor. Sigue los caños del techo.", sigue: "Sigue los caños del techo." },
  usa: { tablero: "Mantén para cerrar la llave de vapor", fusible: "Mantén para poner el volante", sinFusible: "Falta el volante", registra: "Mantén para abrir la caja", lata: "Tomar la bengala" }, trabada: "Trabada",
  avisos: { corte1: "Se calló el vapor de este lado. Él lo notó: aléjate.", corte2: "Falta una. Aléjate de aquí.", corte3: "La compuerta se soltó. Busca la luz verde.", otro: "cerró una llave de vapor", falta: "No tiene volante. Busca uno en las cajas de herramientas rojas.", puesto: "Volante puesto. Ahora gíralo.", hallo: "¡Un volante! Sirve para una llave de vapor.", hallaron: "encontró un volante", puso: "puso un volante", lata: ["Una bengala", "se quedará mirándola"], hay: "Una bengala.", nada: "Solo tuercas.", llenas: "No puedes cargar más bengalas.", sin: "No tienes bengalas.", paso: "una bengala", ocupado: "Ya hay alguien adentro.", repite: "Ya usaste este casillero. Él también se acuerda.", desiste: "No te vio. Se va: espera a que sus linternas dejen de sonar.", preso: "está encerrado en un casillero. Sigue los golpes.", apaga: "Su lámpara se apagó: vio tu luz. Apágala y muévete.", viene: "Su lámpara se apagó. Viene a oscuras.", embobado: "Encontró la bengala. Mientras arda, no te mira.", adentro: "Cuando se acerque, cierra los ojos: con su luz brillan." },
  aguanta: ["Con los ojos cerrados", "Te arden los ojos", "Espacio para cerrar los ojos", "Mantén el botón del ojo para cerrarlos"], entrada: "Hay un papel en el piso. Tu linterna se ve desde muy lejos.", sale: "Detrás de la compuerta están las botas de Nora, una junto a la otra, y una escalera mojada. Siguió bajando.", queda: "Ahora cuelga una linterna más de su cinturón. Todavía enciende.",
}, {
  nombre: "Las piscinas", lema: "Agua tibia, azulejos y nadie. Mira bien el reflejo antes de meterte.", carga: ["Llenando las piscinas", "Encendiendo los tubos", "Esperando a que el agua se calme"],
  cosa: ["bomba", "bombas"], falta1: "Falta una", hizo: "Encendiste", tira: "boya",
  pistas: { todo: "El agua abrió la puerta. Busca su letrero verde.", llevas: "Llevas una llave. Ponla en la bomba que no tiene.", falta: "Falta una llave. Búscala buceando en los desagües del fondo.", inicio: "Enciende las tres bombas. Sigue los caños del techo.", sigue: "Sigue los caños del techo." },
  usa: { tablero: "Mantén para encender la bomba", fusible: "Mantén para poner la llave", sinFusible: "Falta la llave", registra: "Mantén para bucear al desagüe", lata: "Tomar la boya", casillero: "Subirte a la silla", sale: "Bajar", rescate: "Mantén para bajar a tu compañero", toca: "Golpear la silla" }, trabada: "Falta agua en el flotador",
  avisos: { corte1: "El agua está subiendo. Él sintió la bomba: aléjate.", corte2: "El agua va a tapar los bordes. Pronto no habrá dónde pisar en seco.", corte3: "El agua abrió la puerta. Busca la luz verde.", otro: "encendió una bomba", falta: "No tiene llave. Busca una buceando en los desagües del fondo.", puesto: "Llave puesta. Ahora la palanca.", hallo: "¡Una llave! Sirve para una bomba.", hallaron: "encontró una llave", puso: "puso una llave", lata: ["Una boya", "irá a donde caiga"], hay: "Una boya.", nada: "Solo pelos y una curita.", llenas: "No puedes cargar más boyas.", sin: "No tienes boyas.", paso: "una boya", ocupado: "Ya hay alguien arriba.", repite: "Ya usaste esta silla. Él también se acuerda.", desiste: "Se aburrió. Se va: espera a que el agua se calme.", preso: "quedó arriba de una silla y no puede bajar. Sigue los golpes.", debajo: "Está debajo de ti. No te muevas.", sacude: "¡Agárrate!", siente: "Algo sintió tus olas. Deja de moverte." },
  aguanta: ["Agarrándote", "Sin fuerzas", "Espacio para agarrarte", "Mantén el botón de la mano para agarrarte"], entrada: "Hay un papel en el piso. Camina sin hacer olas.", sale: "Arriba está amaneciendo. En la escalera hay huellas mojadas, frescas, que suben delante de ti.", queda: "El agua vuelve a quedar quieta. En el reflejo hay alguien más, con tu ropa.",
}];
// Qué dice la hoja de instrucciones en cada nivel
export const REGLAS = [[
  "Camina hacia una puerta y mantén el botón de usar para abrirla. Al salir de un nivel se abre el siguiente. En una sala abre el anfitrión y vale lo que haya pasado esa persona: el resto entra igual, aunque sea su primera vez.",
], [
  "Baja las palancas de los tres tableros y vuelve a la puerta verde. Los tubos de acero del cielo unen la puerta con cada tablero. A dos les falta el fusible: búscalos en los archivadores cerrados. Algo camina cuando tú caminas: detente a escuchar.",
  "Si te persigue, cruza una puerta y ciérrala: se detiene a abrirla. Si corres hasta agotarte, jadeas y te oye. Una lata lanzada lejos lo distrae, y la linterna en la cara lo frena una vez.",
], [
  "Cierra las tres llaves de vapor y vuelve a la compuerta verde. A dos les falta el volante: está en las cajas de herramientas rojas. El Farolero casi no oye, pero ve una linterna desde muy lejos. Si su lámpara se apaga es que vio la tuya: apágala y sal del camino.",
  "Las nubes de vapor te tapan, y cerrar una llave apaga las de su lado. Una bengala lanzada lejos lo deja mirándola. Dentro de un casillero, cierra los ojos cuando se acerque.",
], [
  "Enciende las tres bombas y vuelve a la puerta verde. Con cada una sube el agua. A dos les falta la llave: hay que bucear por ella en los desagües del fondo. El Bañista solo se ve en el reflejo, y siente las olas que haces al caminar por el agua.",
  "Quédate inmóvil y no te encuentra, aunque se pare justo debajo de ti. En cuclillas haces menos olas, y en el borde seco ninguna. Una boya lanzada lejos se lo lleva. Las sillas altas son refugio: si las remece, agárrate.",
]];
export const COMO = {
  teclado: [["W A S D", "Caminar"], ["Ratón", "Mirar"], ["Shift", "Correr"], ["C", "Agacharse"], ["E o clic", "Usar"], ["F", "Linterna"], ["G", "Lanzar una lata, para que vaya a mirar allá"], ["Q", "Marcar el muro con cinta"], ["Espacio", "Contener la respiración, dentro de un casillero"], ["T", "Pedirle a tu compañero que te espere o te siga"], ["Tab", "Leer tus notas"], ["Esc", "Pausa"]],
  dedos: [["Izquierda", "Arrastra para caminar; lejos hacia arriba, corres"], ["Derecha", "Arrastra para mirar"], ["Botones", "Usar, linterna, agacharse, contener la respiración, lanzar una lata, cinta y pedirle a tu compañero que espere"]],
  mando: [["Palancas", "Caminar y mirar"], ["A", "Usar"], ["B", "Agacharse"], ["Y", "Linterna"], ["RT", "Correr"], ["LT", "Contener la respiración"], ["RB", "Cinta"], ["X", "Lanzar una lata"], ["LB", "Que tu compañero espere o te siga"]],
};
// Las mismas teclas, con el nombre que toman en cada nivel
const CAMBIA = [[], [], [["una lata, para que vaya a mirar allá", "una bengala, para que se quede mirándola"], ["Lanzar una lata", "Lanzar una bengala"], ["lanzar una lata", "lanzar una bengala"], ["Contener la respiración", "Cerrar los ojos"], ["contener la respiración", "cerrar los ojos"]], [["una lata, para que vaya a mirar allá", "una boya, para que se vaya hacia ella"], ["Lanzar una lata", "Lanzar una boya"], ["lanzar una lata", "lanzar una boya"], ["Contener la respiración, dentro de un casillero", "Agarrarte, arriba de una silla"], ["Contener la respiración", "Agarrarte"], ["contener la respiración", "agarrarte"]]];
export const como = (tipo, nv) => COMO[tipo].map(([a, b]) => [a, CAMBIA[nv || 1].reduce((t, [x, y]) => t.replace(x, y), b)]);
