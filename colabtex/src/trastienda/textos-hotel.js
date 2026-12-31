/* Lo escrito del hotel (nivel 4): las pistas, los rasgos y lo que se lee al investigar.
   Un rasgo: [0 pelo, 1 bigote, 2 lentes, 3 cuello, 4 clavel], cada uno 0 o 1 (motor/hotel.js). */
export const RASGO = [["pelo oscuro", "pelo cano"], ["sin bigote", "con bigote"], ["sin lentes", "con lentes"], ["corbata", "humita"], ["clavel blanco", "clavel rojo"]];
// Lo que dice cada pista. Por fuente (0 el libro, 1 y 2 sus maletas, 3 su ropero, 4 él mismo), rasgo y valor.
export const DICE = [
  [["Reclamo: el huésped de esa pieza dejó pelos negros en el lavamanos.", "Reclamo: el huésped de esa pieza dejó canas en mi almohada."],
    ["Pide navaja y espuma todas las mañanas. No se deja ni la sombra.", "Reclamo: mojó el bigote en la sopera, y la sopera era de todos."],
    ["Lee el menú sin ayuda, de lejos, y se burla de los que no pueden.", "Dejó la marca de sus lentes en la mesa del desayuno. Pide un paño para limpiarlos."],
    ["Reclamo: metió la corbata en mi sopa.", "Llegó con humita, como si viniera a una fiesta."],
    ["Pidió un clavel blanco para el ojal. Uno nuevo cada día.", "Pidió un clavel rojo para el ojal. Uno nuevo cada día."]],
  [["Una peineta llena de pelos negros.", "Una peineta llena de canas."],
    ["Una navaja gastada y tres jabones de afeitar. Se rasuraba todo.", "Cera para el bigote, casi vacía."],
    ["Una carta escrita con letra minúscula. La leía sin lentes.", "Un estuche de lentes, vacío. Los llevaba puestos."],
    ["Tres corbatas enrolladas. Ninguna humita.", "Tres humitas planchadas. Ninguna corbata."],
    ["Una boleta de la florería: un clavel blanco al día.", "Una boleta de la florería: un clavel rojo al día."]],
  [["Un frasco de tintura negra, sin abrir. No le hacía falta.", "Una foto cortada por la mitad. Atrás dice: «con mis canas y todo»."],
    ["Una foto de él recién afeitado. Atrás dice: «nunca me quedó el bigote».", "Un peine chiquito, de los que son para el bigote."],
    ["Un diario leído a la luz de una vela. Al margen: «veo mejor que todos».", "Un pañito para limpiar lentes, con sus iniciales arrancadas."],
    ["Un alfiler de corbata, doblado.", "Una humita de repuesto, con el elástico vencido."],
    ["Un clavel seco dentro de un libro. Fue blanco.", "Un clavel seco dentro de un libro. Fue rojo."]],
  [["Rayado por dentro: «Entré con el pelo negro. No sé cuánto llevo aquí».", "Rayado por dentro: «Ya tenía canas cuando llegué. Que nadie diga que fue el susto»."],
    ["Rayado por dentro: «Nunca me creció el bigote. Que no me pinten uno».", "Rayado por dentro: «Me dejaron el bigote. Fue lo único que me dejaron»."],
    ["Rayado por dentro: «Veía perfecto. Por eso me cosieron los ojos».", "Rayado por dentro: «Me quitaron los lentes y me dieron dos botones»."],
    ["Rayado por dentro: «Me apretaron la corbata hasta que dije que sí».", "Rayado por dentro: «Llegué con humita. Me dijeron que ya venía de uniforme»."],
    ["Rayado por dentro: «El clavel era blanco. Me lo pusieron ellos».", "Rayado por dentro: «El clavel era rojo. Me lo pusieron ellos»."]],
  [["", ""], ["", ""], ["", ""], ["Debajo del uniforme todavía lleva su corbata.", "Debajo del uniforme todavía lleva su humita."], ["En el ojal lleva un clavel blanco, seco.", "En el ojal lleva un clavel rojo, seco."]],
];
export const FUENTE = ["El libro de registro", "La primera maleta", "La segunda maleta", "El ropero de su pieza", "Él mismo"];
// Dónde buscar lo que falta, cuando ya se sabe. `n`: el número de la pieza; `en`: si está adentro o en el pasillo.
export const donde = (k, n, en) => (k === 0 ? "Está en el mostrador de recepción." : k === 4 ? "Algo suyo le queda puesto. Acércate con luz, sin quitarle los ojos de encima, y míralo bien." : k === 3 ? `Su pieza era la ${n}. Métete en el ropero.` : `Una maleta con un botón negro cosido, ${en ? "en la pieza" : "en el pasillo, cerca de la"} ${n}.`);
export const TODAVIA = [null, "Todavía no sabes dónde está. El ropero de su pieza debería decirlo.", "Todavía no sabes dónde está. La primera maleta debería decirlo.", "Todavía no sabes cuál era su pieza. El libro debería decirlo.", null];
export const LIBRETA = {
  titulo: "¿Quién era el Botones?", ayuda: "Tacha a los que no calzan. Con cuatro pistas queda uno solo.", pistas: "Pistas", plano: "Plano del hotel", ver: "Marcar o desmarcar a", tachado: "tachado", ofendio: "No era él", llevas: "Lo llevas tú", lleva: "Lo lleva",
  notas: "Hojas de Nora", cerrar: "Cerrar la libreta", recepcion: "recepción", ascensor: "ascensor", tu: "tú", falta: "Sin encontrar", pieza: "cerca de la",
  leyenda: "Los números rojos son los retratos. Los negros, las piezas.",
};
export const PISTAS = {
  libro: "Lee el libro de registro. Está en el mostrador, delante de ti.", ropero: n => `El Botones fue un huésped. Busca el ropero de la pieza ${n}: era la suya.`,
  maleta: (n, en) => `Busca su maleta ${en ? "en la pieza" : "en el pasillo, cerca de la"} ${n}. Tiene un botón negro cosido.`, el: "Te falta mirarlo a él, de cerca y con luz. El timbre del mostrador lo llama.",
  sabes: "Ya puedes saber quién era. Descuelga su retrato.", lleva: n => `Llevas el retrato de ${n}. Muéstraselo al Botones, de frente. El timbre del mostrador lo llama.`, libre: "Se acordó de quién era. Síguelo hasta el ascensor.",
};
export const AVISOS = {
  pista: ["Ocho huéspedes nunca se fueron. Uno de ellos es el Botones.", "Una maleta suya.", "Otra maleta suya.", "Este era su ropero.", "Lo miraste bien."], anota: "Quedó en tu libreta", anotaTecla: ["Tab", "el botón de notas"], otro: "encontró una pista. Mira tu libreta.",
  descuelga: "Descolgaste a", cambia: "Volviste a colgar a", otroDescuelga: "descolgó a", si: "«Ese era yo». Hace una reverencia. Síguelo.", no: n => `No era ${n}. Se ofendió: ¡no lo pierdas de vista!`, otroNo: (q, n) => `${q} le mostró a ${n}. No era.`,
  timbre: "Sonó el timbre. Viene en camino.", reloj: "Un reloj parado echó a andar solo. Cuando dé la hora se cortará la luz.", reloj2: "Otro reloj echó a andar. Los cortes serán más largos.", lleva: "Con un retrato en las manos vuelve más rápido.",
};
