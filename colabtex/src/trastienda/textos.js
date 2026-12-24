/* Lo que dejó escrito Nora, que entró antes. Las notas son el manual. */
export const NOTAS = [
  ["Se sale por la puerta verde, pero está trabada. Baja los tres tableros. Sigue los tubos del cielo: cada uno llega a un tablero.", "A dos les falta el fusible. Hay en los archivadores.", "— Nora"],
  ["Si encontraste esto, respira. Yo también entré por una puerta que ya no está.", "No corras sin motivo. La alfombra guarda los pasos, y hay alguien que los junta.", "Si te sigue, cruza una puerta y ciérrala. Tiene que parar a abrirla."],
  ["Hoy hice una prueba. Caminé veinte pasos y paré en seco.", "Conté veintiuno."],
  ["No ve bien, pero la linterna se lo regala todo. A oscuras y en cuclillas me pasó a dos metros.", "Si ya te vio, dale la luz en la cara. Lo frena un momento y se come media pila. No funciona dos veces seguidas."],
  ["Los casilleros sirven si no te vio entrar. Se queda afuera, escuchando. Aguanta la respiración.", "Llega con aire, o no aguantas nada. Y no repitas casillero. Se acuerda."],
  ["Bajé el primero y se apagó todo ese lado. Llegó antes de un minuto.", "Después tiré una lata al otro lado y fue a mirar la lata. Desde entonces las junto todas."],
  ["Lo vi quieto contra el muro y tardé en entender que no era el muro. Es un pedazo de este lugar que aprendió a caminar.", "Me faltan dos palancas. Si la puerta sigue cerrada, no llegué. Bájalas por mí.", "— N."],
];
// La orden con la que entraste: va siempre entre tus hojas.
export const ORDEN = 50, DE_ORDEN = ["Para: Ariel Vidal, mantención.", "Nora bajó anoche a la trastienda por unas luces que parpadean. No volvió. Su linterna tampoco.", "Encuéntrala y tráela de vuelta."];
export const texto = n => (n > 99 ? PLANO : n === ORDEN ? DE_ORDEN : NOTAS[n]);
// Por qué te atrapó. Las claves son las del suceso «atrapa».
export const PORQUE = {
  casillero: "Te vio entrar al casillero.", respira: "Te oyó respirar.", abre: "Ya conocía ese casillero.",
  alcanza: "Corriendo derecho te alcanza. Cierra puertas o dale la luz en la cara.", roza: "Se topó contigo. Si lo oyes cerca, aléjate.",
};
// Lo que susurra tu compañero. Cada una tiene su voz en audio/voces.mp3 (audio/fuente/voces.py): si cambias una, vuelve a grabarla.
export const FRASES = {
  hola0: "Espérame. Voy contigo.", oye0: "Para. ¿Oíste eso?", oye1: "Shh. Escucha.", oye2: "Hay alguien más aquí.", detras0: "Está detrás de ti.", detras1: "No te des vuelta. Camina.", ahi0: "Ahí. No te muevas.", corre0: "¡Corre!",
  archivador0: "Aquí hay un archivador.", archivador1: "Yo reviso este.", fusible0: "Encontré un fusible.", pila0: "Toma, una pila.", lata0: "Toma, una lata.", gracias0: "Gracias.", gracias1: "Pensé que no venías.", saca0: "Te tengo. Vamos.", saca1: "Ya estás. No hagas ruido.",
  tablero0: "Un tablero. Bájalo tú, yo vigilo.", corte0: "Se cortó la luz. Vámonos de aquí.", salida0: "La luz verde. Es la salida.", espera0: "Te espero aquí.", sigue0: "Voy contigo.", sefue0: "Creo que se fue.",
};
export const LLAMADAS = ["¿Aló? No bajes el último sin saber hacia dónde vas a correr.", "Cuelga rápido. Él también oye el teléfono.", "Ya no busco la salida. Encontré una escalera que baja."];
export const PLANO = ["Un plano hecho a mano: el camino desde donde estaba esta hoja hasta un tablero. Los cuadros con una raya son casilleros."];
export const COMO = {
  teclado: [["W A S D", "Caminar"], ["Ratón", "Mirar"], ["Shift", "Correr"], ["C", "Agacharse"], ["E o clic", "Usar"], ["F", "Linterna"], ["G", "Lanzar una lata, para que vaya a mirar allá"], ["Q", "Marcar el muro con cinta"], ["Espacio", "Contener la respiración, dentro de un casillero"], ["T", "Pedirle a tu compañero que te espere o te siga"], ["Tab", "Leer tus notas"], ["Esc", "Pausa"]],
  dedos: [["Izquierda", "Arrastra para caminar; lejos hacia arriba, corres"], ["Derecha", "Arrastra para mirar"], ["Botones", "Usar, linterna, agacharse, contener la respiración, lanzar una lata, cinta y pedirle a tu compañero que espere"]],
  mando: [["Palancas", "Caminar y mirar"], ["A", "Usar"], ["B", "Agacharse"], ["Y", "Linterna"], ["RT", "Correr"], ["LT", "Contener la respiración"], ["RB", "Cinta"], ["X", "Lanzar una lata"], ["LB", "Que tu compañero espere o te siga"]],
};
