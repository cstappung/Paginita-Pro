/* Lo que va escrito en los niveles 6 (el hospital) y 8 (el supermercado).
   Aquí no hay «tres cosas»: `hechos` y `de` dicen cuánto llevas y de cuánto,
   `pista` la frase de lo que falta, `resumen` las filas del final y `barra` lo
   que se muestra en la rayita del aliento. textos.js los suma a los suyos. */
export const NOTAS6 = [
  ["Nos subieron a dos camillas y la tuya dobló para el otro lado.", "Va a sonar una alarma. Cuando suene, corre, y sigue las flechas verdes hasta urgencias.", "— Nora"],
  ["El camillero es muy alto y muy correcto. Empuja una camilla con las correas abiertas, y la camilla va vacía.", "Leí la etiqueta. Tiene tu nombre."],
  ["Las puertas cortafuego se cierran desde este lado. Mantén la mano en la barra hasta que baje entera.", "La rompe igual. Pero son ocho segundos, y ocho segundos son un pasillo completo."],
  ["Los letreros derechos dicen la verdad. El que está chueco, no.", "Le hice caso a uno. Terminaba en una pieza con una cama hecha."],
  ["Bota lo que puedas a tu espalda: percheros, estantes, biombos.", "Las ruedas se traban. Se detiene, lo aparta con mucho cuidado, y recién ahí sigue."],
  ["Me escondí a descansar y oí las ruedas. No se apura: sabe que la que se cansa soy yo.", "No gastes todo el aire de una vez. Corre, camina, corre."],
  ["Ya veo la luz de urgencias. En el último pasillo se apura. No mires para atrás.", "Por el vidrio no se ve la calle. Se ve blanco. Te espero afuera.", "— N."],
];
export const NOTAS8 = [
  ["Las puertas no se abren mientras ella ande suelta. Al fondo hay cuatro cámaras de frío. Que entre en una, y baja la palanca de afuera.", "No tiene ojos. Sigue tus pisadas, una por una, por donde mismo caminaste.", "— Nora"],
  ["Crucé la cámara de lado a lado y esperé junto a la palanca. La luz de arriba se puso roja cuando entró. Ahí la bajé.", "Si la bajas antes, encierras el aire. Y ella aprende."],
  ["Encerrarla no basta: rompe la cortina. Mantén abajo la palanca hasta que deje de golpear.", "Entre dos, el frío llega antes."],
  ["En el piso mojado pierde el rastro. Las suelas salen limpias y por unos pasos no dejo nada.", "Sirve para escapar. Para cazarla, no."],
  ["Va a mi ritmo, detrás de mí, con la cara pegada al piso. Si no la miro, parece un perro.", "A menos de cinco pasos ya no necesita el piso. Me huele, y corre. Pero se cansa pronto."],
  ["En los congeladores queda carne. Le tiré un pedazo y se quedó comiendo.", "También come dentro de la cámara."],
  ["La primera era chica. No entendí por qué me dio pena hasta que oí a la madre.", "La cámara que usaste ya no sirve. Busca otra.", "— Nora"],
];
export const PORQUE_FONDO = {
  camilla: "Te alcanzó con la camilla. Bota cosas a tu espalda y guarda aire para las rectas.", sinaire: "Te quedaste sin aire. Corre, camina, corre.", ciego: "Ese pasillo no tenía salida. El letrero chueco miente.",
  bestia: "Te olió de cerca. No la dejes a menos de cinco pasos, y si corre, dobla: se cansa pronto.", quieto: "Te quedaste quieto al final de tus propias pisadas. Sigue caminando.", adentro: "Te encerraste con ella.",
};
const puertas = n => (n === 1 ? "Queda una puerta cortafuego" : `Quedan ${n} puertas cortafuego`);
export const NIVEL6 = {
  nombre: "El hospital", lema: "Afuera no era de día: era la luz de una ambulancia. Alguien muy correcto te trae una camilla. No te subas.", carga: ["Encerando los pasillos", "Encendiendo los tubos", "Tendiendo las camas"],
  cosa: ["puerta cortafuego", "puertas cortafuego"], de: 3, usa: { tumba: "Botarlo", cortafuego: "Mantén para cerrar la puerta", destraba: "Mantén para volver a abrir" },
  pistas: { inicio: "Toma el papel del piso. Falta poco para la alarma.", corre: "¡Corre! Sigue las flechas verdes.", sigue: "Sigue las flechas verdes.", todo: "Es el último tramo: urgencias está adelante." },
  avisos: { alarma: "¡Corre! Sigue las flechas verdes.", cierra: "Cerrada. Lo va a demorar unos segundos.", rompe: "Rompió la puerta.", choca: "Chocó. Lo está apartando.", primera: "Desde este lado puedes cerrar la puerta. Mantén la barra.", bota: "Los percheros, estantes y biombos se pueden botar.", cansado: "Te queda poco aire. Camina un poco.", chueco: "Un letrero chueco. No le creas.", vuelve: "Despertaste en la última puerta. Él vuelve a empezar desde más atrás.", tumba: "botó algo", cierran: "cerró la puerta" },
  aguanta: ["Aire", "Sin aire", "", ""], entrada: "Hay un papel en el piso.",
  sale: "Las puertas de urgencias se cierran detrás de ti y nadie las golpea. Afuera no hay calle: hay un cerro nevado, de día. Las huellas de Nora suben, y al lado de las suyas hay otras, muy grandes.", queda: "Las correas hacen clic, una por una. La camilla ya no va vacía, y nadie la empuja con apuro.",
  hechos: est => est.hos.hito,
  pista(est) { const P = this.pistas, h = est.hos.hito; return !est.hos.alarma ? P.inicio : h === 3 ? P.todo : h || est.hos.avance > 0.12 ? `${P.sigue} ${puertas(3 - h)}.` : P.corre; },
  avance: est => [est.hos.hito, est.hos.alarma ? 1 : 0, Math.floor(est.hos.avance * 12)].join(),
  resumen: est => [["Camino recorrido", (est.fin === "sale" ? 100 : Math.min(99, Math.round(est.hos.avance * 100))) + " %"], ["Cosas que botaron".replace("botaron", est.varios ? "botaron" : "botaste"), String(est.hos.tum.reduce((a, b) => a + (b ? 1 : 0), 0))]],
  barra: (est, j) => (est.hos.alarma && (j.aire < 0.97 || j.ahogo > 0) ? { v: j.aire, t: j.ahogo > 0 ? "Sin aire: camina" : "Aire" } : null),
};
export const NIVEL8 = {
  nombre: "El supermercado", lema: "Abierto las veinticuatro horas. Algo sin ojos sigue tus pisadas. Esta vez no se trata de escapar: hay que atraparlo.", carga: ["Ordenando las góndolas", "Encendiendo los tubos", "Trapeando el piso"],
  cosa: ["atrapada", "atrapadas"], de: 2, usa: { cortina: "Bajar la palanca", frio: "Mantén para congelarla", nevera: "Mantén para abrir el congelador", cerradas: "Las puertas no se abren", lata: "Tomar la carne" },
  pistas: { inicio: "Haz que siga tus pisadas: cruza una cámara de frío y espera junto a la palanca.", frio: "Está adentro. Mantén la palanca hasta que deje de golpear.", ajena: "Está encerrada. Corran a la palanca de esa cámara.", madre: "Falta la madre. Llévala a otra cámara.", viene: "Falta la madre. Es más rápida y desconfía más.", todo: "Se acabó. Las puertas se están abriendo." },
  avisos: { encierra: "¡Cayó! Mantén la palanca hasta que deje de golpear.", vacia: "No había nadie adentro. Ahora va a desconfiar.", revienta: "Rompió la cortina. ¡Corre! Esa cámara queda mala un rato.", hiela: "Se quedó quieta. Pero algo más grande acaba de oírla.", hielo2: "Se quedó quieta. Las puertas se están abriendo.", madre: "Esa era la cría. Llegó la madre.", husmea: "Encontró tus pisadas.", duda: "Se detuvo en la entrada. Quédate cerca de la palanca.", lava: "Suelas mojadas: por unos pasos no dejas rastro.", pierde: "Perdió el rastro.", come: "Está comiendo.", ve: "¡Te olió! ¡Corre!", arregla: "La cámara rota volvió a funcionar.", cerradas: "No se abren mientras ande suelta.", carne: "Un pedazo de carne.", nada: "Solo hielo.", llena: "No puedes cargar más carne.", roja: "La luz de la palanca se puso roja: está adentro.",
    lata: ["Un pedazo de carne", "irá a comérselo"], llenas: "No puedes cargar más carne.", sin: "No tienes carne.", embobado: "Olió la carne. Mientras come, no te sigue.", bajan: "bajó una palanca", abren: "abrió un congelador" },
  aguanta: ["Frío", "", "", ""], entrada: "Hay un papel en el piso. Lo que pises, queda marcado.",
  sale: "Las puertas automáticas se abren solas. Amanece en el estacionamiento, y esta vez es de verdad. Nora está sentada dentro de un carrito, con dos cafés. «Uno es tuyo», dice. Te saca una pluma blanca del hombro y la guarda sin decir nada.", queda: "Por el altoparlante llaman a un cliente perdido. Es tu nombre. Lo repiten hasta que cierran, y no cierran nunca.",
  hechos: est => est.sup.presas,
  pista(est) { const P = this.pistas, o = est.sup, q = est.inq; if (o.gana) return P.todo; if (q.est === "encerrada") return est.varios ? P.ajena : P.frio; return o.presas ? (o.madre ? P.madre : P.viene) : P.inicio; },
  avance: est => [est.sup.presas, est.sup.madre, est.sup.cam.map(c => c.st).join("")].join(),
  resumen: est => [["Atrapadas", `${est.sup.presas} de 2`]],
  barra(est) { const o = est.sup, q = est.inq; if (q.est !== "encerrada" || !o.cam[q.cam]) return null; return { v: o.cam[q.cam].frio, t: "Frío" }; },
};
export const REGLAS6 = [
  "Suena la alarma y el Camillero sale a buscarte con una camilla. No hay dónde esconderse: corre hasta urgencias siguiendo las flechas verdes. Los letreros derechos dicen la verdad; los chuecos llevan a piezas sin salida. Dosifica el aire: si se te acaba, caminas.",
  "Bota percheros, estantes y biombos a tu espalda para que choque. Hay tres puertas cortafuego: ciérralas desde el otro lado y lo demoras unos segundos. Si te alcanza, despiertas en la última puerta que cruzaste.",
];
export const REGLAS8 = [
  "Las puertas no se abren mientras la Rastrera ande suelta. No ve: sigue tus pisadas una por una. Hazla pasar por una cámara de frío, sal por el otro lado y baja la palanca de afuera cuando su luz se ponga roja. Después mantén la palanca hasta que deje de golpear.",
  "Si te acercas a menos de cinco pasos te huele y corre, aunque se cansa pronto. El piso mojado corta tu rastro. En los congeladores hay carne: lánzala y se queda comiendo, también dentro de una cámara. Y cuando caiga la primera, falta la madre.",
];
export const CAMBIA6 = [["Usar", "Usar, botar cosas, cerrar puertas"]];
export const CAMBIA8 = [["una lata, para que vaya a mirar allá", "un pedazo de carne, para que se quede comiendo"], ["Lanzar una lata", "Lanzar carne"], ["lanzar una lata", "lanzar carne"]];
// En estos niveles no hay dónde esconderse ni qué aguantar; en el hospital y en la cumbre tampoco qué lanzar.
export const SOBRA = { 6: /respiración|Lanzar/, 7: /respiración|Lanzar/, 8: /^Contener/ };
export const quita = (t, nv) => t.replace("contener la respiración, ", "").replace(nv === 6 || nv === 7 ? "lanzar una lata, " : "\0", "");
