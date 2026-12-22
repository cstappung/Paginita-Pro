/* Type Race — el camino: las cinco zonas de Chile por las que se corre,
   quince postales (textos cortos escritos para este juego, tres por zona,
   de norte a sur) y los rivales de un jugador, que son animales de acá.

   Es UMD y no toca el DOM: lo usan el motor, la pista, el modo de un
   jugador, la sala y las pruebas. Las postales son también las quince
   paradas del Viaje: el orden de la lista es el del camino. */
(function (raiz, fabrica) {
  const P = fabrica();
  if (typeof module === "object" && module.exports) module.exports = P;
  else raiz.TypeRacePostales = P;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const ZONAS = [
    { id: "norte", n: "Norte Grande", corto: "Norte" },
    { id: "costa", n: "La costa", corto: "Costa" },
    { id: "centro", n: "Valle central", corto: "Centro" },
    { id: "sur", n: "El sur", corto: "Sur" },
    { id: "austral", n: "Patagonia", corto: "Patagonia" }
  ];

  const POSTALES = [
    { id: "arica", zona: "norte", n: "Arica",
      es: "El viaje parte en Arica, la ciudad de la eterna primavera. El morro mira al mar desde hace siglos y, en el valle de Azapa, las aceitunas crecen donde parece que no debería crecer nada. Afirma bien el volante: por delante quedan más de cuatro mil kilómetros de camino.",
      en: "The trip begins in Arica, the city of eternal spring. A huge rock has watched the sea for centuries, and in the Azapa valley olives grow where it seems nothing should grow at all. Hold the wheel tight: there are more than four thousand kilometers of road ahead." },
    { id: "atacama", zona: "norte", n: "San Pedro de Atacama",
      es: "En el desierto de Atacama llueve tan poco que las nubes parecen un rumor. Por eso los telescopios se instalaron aquí: de noche el cielo queda tan limpio que la Vía Láctea se ve como una calle bien iluminada. De día, en cambio, solo se oyen el viento y tus ruedas.",
      en: "It rains so little in the Atacama desert that clouds sound like a rumor. That is why the telescopes settled here: at night the sky is so clean that the Milky Way looks like a well lit street. By day, all you can hear is the wind and your own wheels." },
    { id: "florido", zona: "norte", n: "Desierto florido",
      es: "Algunos años, cuando cae un poco de lluvia, el desierto despierta. Miles de semillas que dormían bajo la arena se abren al mismo tiempo y el suelo se llena de flores moradas, blancas y amarillas. Dura apenas unas semanas, así que baja la ventana y mira bien.",
      en: "Some years, when a little rain falls, the desert wakes up. Thousands of seeds that slept under the sand open at the same time and the ground fills with purple, white and yellow flowers. It lasts only a few weeks, so roll down the window and look closely." },
    { id: "serena", zona: "costa", n: "La Serena",
      es: "La Serena tiene un faro blanco, una playa que no se termina nunca y papayas de olor dulce. Hacia adentro, el valle del Elqui guarda parrones verdes entre cerros secos. Si te detienes a comprar un jugo, no te demores: los demás corredores no van a esperarte.",
      en: "La Serena has a white lighthouse, a beach that never seems to end and papayas with a sweet smell. Inland, the Elqui valley hides green vineyards between dry hills. If you stop to buy some juice, be quick: the other racers are not going to wait for you." },
    { id: "valparaiso", zona: "costa", n: "Valparaíso",
      es: "En Valparaíso las casas de colores treparon los cerros como pudieron. Para subir hay escaleras eternas, ascensores que crujen y perros que conocen todos los atajos. Desde arriba el puerto parece de juguete, y los barcos, piezas que alguien olvidó guardar.",
      en: "In Valparaiso the colorful houses climbed the hills as best they could. To go up there are endless stairs, elevators that creak and dogs that know every shortcut. From above, the port looks like a toy, and the ships are pieces somebody forgot to put away." },
    { id: "pichilemu", zona: "costa", n: "Pichilemu",
      es: "En Pichilemu las olas llegan ordenadas, una detrás de otra, como si hicieran fila. Los surfistas madrugan con traje grueso, porque el agua es fría todo el año. Nadie se queja: cuando sale el sol y la ola se abre entera, el frío se olvida de inmediato.",
      en: "In Pichilemu the waves arrive in order, one after another, as if they were standing in line. Surfers get up early and wear thick suits, because the water is cold all year long. Nobody complains: when the sun rises and the wave opens up, the cold is forgotten at once." },
    { id: "santiago", zona: "centro", n: "Santiago",
      es: "Después de la lluvia, la cordillera aparece sobre Santiago blanca y enorme, y media ciudad saca la misma foto. Abajo sigue todo igual: el metro lleno, los vendedores en las esquinas y el olor a sopaipillas que vuelve imposible llegar a la hora.",
      en: "After the rain, the mountains appear above Santiago, white and enormous, and half the city takes the same picture. Down below everything goes on: the crowded subway, the vendors on the corners and the smell of fried pumpkin bread that makes it impossible to be on time." },
    { id: "colchagua", zona: "centro", n: "Colchagua",
      es: "En Colchagua las viñas corren en filas rectas hasta el pie de los cerros. En otoño las hojas se ponen rojas y los tractores van y vienen cargados de uva. El camino es angosto y tranquilo, perfecto para adelantar a alguien que se quedó mirando el paisaje.",
      en: "In Colchagua the vineyards run in straight lines to the foot of the hills. In autumn the leaves turn red and tractors come and go loaded with grapes. The road is narrow and quiet, perfect for passing someone who got distracted by the landscape." },
    { id: "chillan", zona: "centro", n: "Chillán",
      es: "El mercado de Chillán huele a longaniza, a mimbre y a greda recién cocida. En un puesto venden chanchitos de tres patas que, según dicen, traen suerte a quien los recibe de regalo. Llévate uno en el asiento de atrás: toda ayuda sirve en esta carrera.",
      en: "The market in Chillan smells of sausages, wicker and freshly baked clay. One stand sells little pigs with three legs that, people say, bring good luck to anyone who gets one as a gift. Take one in the back seat: every bit of help counts in this race." },
    { id: "conguillio", zona: "sur", n: "Conguillío",
      es: "Las araucarias de Conguillío pueden vivir más de mil años. Tienen forma de paraguas abierto y dan piñones que se comen cocidos, todavía calientes. Al pasar entre ellas uno habla más bajo sin darse cuenta, como cuando se entra a una casa donde alguien duerme.",
      en: "The monkey puzzle trees of Conguillio can live for more than a thousand years. They look like open umbrellas and give large seeds that people boil and eat while still warm. Passing between them you speak softly without noticing, as if someone were asleep in the next room." },
    { id: "villarrica", zona: "sur", n: "Villarrica",
      es: "El volcán Villarrica duerme con un ojo abierto. Algunas noches la nieve de la cumbre se tiñe de rojo y desde la orilla del lago la gente lo mira como quien vigila una olla. Por la mañana vuelve a ser una postal: un cono blanco, un bote y mucho silencio.",
      en: "The Villarrica volcano sleeps with one eye open. Some nights the snow at the top turns red, and from the shore of the lake people watch it the way you watch a pot on the stove. In the morning it is a postcard again: a white cone, a boat and plenty of silence." },
    { id: "chiloe", zona: "sur", n: "Chiloé",
      es: "En Chiloé algunas casas tienen patas y esperan la marea paradas sobre el agua. Cuando una familia se cambia de lugar, los vecinos se juntan y mueven la casa entera con bueyes. Después todos comen, conversan junto al fuego y afuera, por supuesto, llueve.",
      en: "In Chiloe some houses have legs and wait for the tide standing over the water. When a family moves to a new place, the neighbors get together and pull the whole house with oxen. Afterwards everyone eats, talks by the fire and outside, of course, it rains." },
    { id: "carretera", zona: "austral", n: "Carretera Austral",
      es: "La Carretera Austral tiene curvas, ripio y puentes de madera. A un lado hay bosques donde siempre gotea algo; al otro, hielos que cuelgan de la montaña. No sirve de mucho apurarse, dicen por acá, pero tú vienes compitiendo, así que no hagas caso.",
      en: "The Southern Highway is made of curves, gravel and wooden bridges. On one side there are forests where something is always dripping; on the other, ice that hangs from the mountains. There is no point in hurrying, people say, but you are racing, so pay no attention." },
    { id: "paine", zona: "austral", n: "Torres del Paine",
      es: "Las Torres del Paine se encienden al amanecer: durante unos minutos la piedra gris se vuelve naranja y después, como si nada, el día sigue. Los guanacos ni se dan vuelta a mirar. Lo han visto muchas veces y, además, tienen el pasto más rico justo al frente.",
      en: "The towers of Paine light up at dawn: for a few minutes the gray stone turns orange and then, as if nothing had happened, the day goes on. The guanacos do not even turn their heads. They have seen it many times and the best grass is right in front of them." },
    { id: "magallanes", zona: "austral", n: "Estrecho de Magallanes",
      es: "En Punta Arenas el viento sopla tan fuerte que a veces ponen cuerdas en las calles para que la gente se afirme. Aquí termina el camino, frente al estrecho de Magallanes. Unos pingüinos te miran llegar, muy serios, como jueces de una carrera que ellos ya ganaron.",
      en: "In Punta Arenas the wind blows so hard that sometimes ropes are placed along the streets so people can hold on. The road ends here, by the Strait of Magellan. A few penguins watch you arrive, very serious, like judges of a race they have already won." }
  ];

  /* Los rivales de un jugador. `tipo` es la tecla que manejan (pista.js). */
  const RIVALES = [
    { id: "pinguino", n: "Pingüino", cara: "🐧", color: "#6ea8ff", tipo: 2 },
    { id: "loro", n: "Loro", cara: "🦜", color: "#5ecb6b", tipo: 5 },
    { id: "zorro", n: "Zorro", cara: "🦊", color: "#ff8a4c", tipo: 1 },
    { id: "guanaco", n: "Guanaco", cara: "🦙", color: "#d9a066", tipo: 3 },
    { id: "lobo", n: "Lobo marino", cara: "🦭", color: "#8fa3b5", tipo: 6 },
    { id: "flamenco", n: "Flamenco", cara: "🦩", color: "#ff8fb8", tipo: 4 },
    { id: "puma", n: "Puma", cara: "🐆", color: "#f2c14e", tipo: 7 },
    { id: "condor", n: "Cóndor", cara: "🦅", color: "#b18cff", tipo: 8 }
  ];

  return { ZONAS, POSTALES, RIVALES };
});
