/* ¡Canta, Pollo! — los casos.

   Cada caso tiene tres categorías (qué se robó, dónde lo escondió, quién lo
   ayudó), cada una con seis fichas y cinco preguntas. `si` dice a qué
   preguntas se responde SÍ con esa ficha, en orden: "10110" es sí, no, sí,
   sí, no. La pantalla marca las fichas del SÍ al elegir una pregunta, así que
   el chiste puede ser discutible pero la regla no.

   Lo que las pruebas exigen: dentro de una categoría no hay dos fichas con el
   mismo `si`, y cada pregunta parte el grupo (entre dos y cuatro SÍ). */
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === "object" && module.exports) module.exports = M;
  else raiz.CantaPolloCasos = M;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const f = (i, n, si) => ({ i, n, si });
  return [
    {
      id: "fondas", n: "La tragedia de las fondas", i: "🇨🇱",
      cuento: "Eran las cuatro de la tarde del 18. Sonaba la cumbia, sobraba el anticucho… y de repente faltó algo.",
      cat: [
        {
          fichas: [
            f("🥟", "La empanada gigante del alcalde", "10111"),
            f("🍑", "La piscina de mote con huesillo", "10010"),
            f("🐴", "El caballo del huaso Quintanilla", "01011"),
            f("🔊", "El parlante de la cumbia", "01110"),
            f("🪁", "El volantín de seis metros", "01000"),
            f("👖", "Los pantalones del alcalde", "00101")
          ],
          preguntas: ["¿Eso se come o se toma?", "¿Mete más bulla que tu tía en el karaoke?", "¿Es del alcalde?", "¿Hay que llevárselo entre dos?", "¿Te deja la ropa hedionda?"]
        },
        {
          fichas: [
            f("🚽", "En el baño químico", "11000"),
            f("🎪", "Debajo del escenario", "00010"),
            f("🍢", "En la parrilla de los anticuchos", "01110"),
            f("🚗", "En el auto de la suegra", "11001"),
            f("🎋", "Arriba del palo ensebado", "00110"),
            f("👶", "En el coche de una guagua", "10101")
          ],
          preguntas: ["¿Hay que taparse la nariz para entrar?", "¿Hace un calor de los mil demonios ahí?", "¿Está a la vista de todo el mundo?", "¿Te podís sacar la mugre si te acercas?", "¿Tiene ruedas?"]
        },
        {
          fichas: [
            f("😎", "El primo Byron", "00110"),
            f("🍭", "La señora de los algodones", "10011"),
            f("🐒", "El organillero y su mono", "11000"),
            f("🐕", "El quiltro del sector", "01010"),
            f("🎤", "El cantante de la sonora", "11101"),
            f("🦺", "El que cuida los autos", "10101")
          ],
          preguntas: ["¿Ese te cobra por todo?", "¿Canta, toca o aúlla?", "¿Te debe plata?", "¿Es como de la familia?", "¿Andaba de uniforme?"]
        }
      ]
    },
    {
      id: "asado", n: "El asado del compadre Lucho", i: "🔥",
      cuento: "El carbón estaba listo, la gente con hambre y el compadre Lucho con delantal. Y justo ahí se perdió lo más importante.",
      cat: [
        {
          fichas: [
            f("🥩", "El lomo vetado de tres kilos", "11010"),
            f("🌭", "Las cuarenta longanizas", "10100"),
            f("🥑", "Las paltas, a precio de oro", "01001"),
            f("🪑", "La única silla que no cojea", "00011"),
            f("⚫", "El último saco de carbón", "10110"),
            f("🐈", "El gato de la casa", "01101")
          ],
          preguntas: ["¿Iba directo a la parrilla?", "¿Vale más que tu auto?", "¿Te deja las manos hediondas?", "¿Aguanta a tu tío sentado encima?", "¿Es verde o tiene pelos?"]
        },
        {
          fichas: [
            f("🧊", "En el congelador, bajo el pan", "10110"),
            f("🕳️", "Enterrado en el jardín", "11001"),
            f("🧺", "En el canasto de la ropa sucia", "01101"),
            f("🐶", "En la casa del perro", "01010"),
            f("🏊", "En el fondo de la piscina", "10011"),
            f("🎒", "En la mochila del cuñado", "00111")
          ],
          preguntas: ["¿Está helado o mojado?", "¿Hay bichos viviendo ahí?", "¿Queda adentro de la casa?", "¿Lo va a pillar alguien hoy día?", "¿Hay que meter la mano hasta el codo?"]
        },
        {
          fichas: [
            f("👴", "El tata del audífono malo", "01011"),
            f("🙄", "El cuñado que opina de todo", "10111"),
            f("👀", "La vecina sapa", "10000"),
            f("👦", "El cabro chico del 2B", "01101"),
            f("👨‍🍳", "El maestro parrillero", "00101"),
            f("🦜", "El loro de la abuela", "11010")
          ],
          preguntas: ["¿Habla hasta por los codos?", "¿Le falta algún diente?", "¿Estaba pegado al fuego?", "¿Vive en esa casa?", "¿Se toma todo lo que pilla?"]
        }
      ]
    },
    {
      id: "final", n: "La final del barrio", i: "⚽",
      cuento: "Minuto noventa, empate a cero, el estadio entero (treinta personas) de pie. Y alguien se robó el fútbol.",
      cat: [
        {
          fichas: [
            f("🏆", "La copa, que era un florero", "11001"),
            f("⚽", "La única pelota buena", "10110"),
            f("🧦", "Los calcetines de la suerte", "10100"),
            f("🥁", "El bombo de la barra", "01000"),
            f("🥅", "El arco norte completo", "01011"),
            f("🦁", "La mascota del rival", "01101")
          ],
          preguntas: ["¿Cabe en una mochila?", "¿Suena fuerte si se te cae?", "¿Está pasado a patas?", "¿Sin eso no se puede jugar?", "¿Es más falso que billete de tres lucas?"]
        },
        {
          fichas: [
            f("🚿", "En el camarín de visita", "00110"),
            f("🌭", "En el carro de los completos", "11001"),
            f("🚌", "En la micro del equipo", "01110"),
            f("🌳", "En el árbol de atrás del arco", "01001"),
            f("🧊", "En el cooler del utilero", "10011"),
            f("📦", "En la sede de la junta de vecinos", "10100")
          ],
          preguntas: ["¿Hay algo para picar ahí?", "¿Ese lugar se mueve?", "¿Lo cierran con llave?", "¿Está hediondo a chala?", "¿Se ve desde la cancha?"]
        },
        {
          fichas: [
            f("🧤", "El arquero manos de mantequilla", "01011"),
            f("🟨", "El árbitro vendido", "10110"),
            f("👩", "La mamá del nueve", "11001"),
            f("📣", "El jefe de la barra", "01100"),
            f("🧃", "El utilero", "00111"),
            f("👻", "El defensa que nunca llegó", "10000")
          ],
          preguntas: ["¿Corre diez metros sin morirse?", "¿Grita puras groserías?", "¿Recibió plata por debajo?", "¿Estaba adentro de la cancha?", "¿Le ha pegado a un árbitro?"]
        }
      ]
    },
    {
      id: "boda", n: "El matrimonio de la prima Yesenia", i: "💒",
      cuento: "La novia iba entrando, la tía Norma ya lloraba y el cura miraba la hora. Entonces alguien gritó: «¡Falta algo!».",
      cat: [
        {
          fichas: [
            f("🎂", "La torta de siete pisos", "01101"),
            f("🤵", "El novio", "10100"),
            f("👰", "El velo de ocho metros", "00111"),
            f("🎧", "El DJ, con luces y todo", "10001"),
            f("🐚", "Las machas a la parmesana", "11010"),
            f("💍", "Los anillos", "01010")
          ],
          preguntas: ["¿Respira?", "¿Alguien se lo puede tragar?", "¿Estaba blanco entero?", "¿Cabe en un bolsillo?", "¿La novia lloró cuando supo?"]
        },
        {
          fichas: [
            f("🙏", "En el confesionario", "11001"),
            f("🚗", "En el maletero de los novios", "10000"),
            f("👗", "Debajo del vestido de la tía Norma", "10111"),
            f("💐", "En el arreglo floral", "00011"),
            f("🍽️", "Bajo la mesa del pellejo", "10110"),
            f("🚻", "En el baño de damas", "01100")
          ],
          preguntas: ["¿Está oscuro como boca de lobo?", "¿Hay que hacer fila para entrar?", "¿Te pegan si te pillan ahí?", "¿Huele rico?", "¿Está adentro de la iglesia?"]
        },
        {
          fichas: [
            f("👵", "La abuela del andador", "01010"),
            f("💔", "La ex del novio", "01100"),
            f("📸", "El fotógrafo", "10011"),
            f("🕺", "El tío que baila solo", "10100"),
            f("👧", "La niña de las flores", "00111"),
            f("⛪", "El cura", "11001")
          ],
          preguntas: ["¿Se tomó hasta el agua del florero?", "¿Quería que se cancelara todo?", "¿Sale en todas las fotos?", "¿Arranca rápido?", "¿Le pagaron por ir?"]
        }
      ]
    },
    {
      id: "paseo", n: "El paseo de curso a la playa", i: "🏖️",
      cuento: "Cuarenta niños, dos apoderadas y un bus sin aire. Contaron todo tres veces, y las tres veces faltaba lo mismo.",
      cat: [
        {
          fichas: [
            f("🍉", "La sandía del curso", "00110"),
            f("🩴", "Las chalas de la profe", "10010"),
            f("🦭", "Un lobo marino", "11001"),
            f("⛱️", "Todos los quitasoles", "00011"),
            f("🚌", "El bus, con el chofer durmiendo", "11101"),
            f("🥚", "Cuarenta huevos duros", "01100")
          ],
          preguntas: ["¿Tiene algo vivo adentro?", "¿Está pasado a huevo o a pescado?", "¿Si lo empujas, rueda?", "¿Era de la profe?", "¿Hay que cargarlo entre varios?"]
        },
        {
          fichas: [
            f("🏖️", "Enterrado en la arena", "10110"),
            f("🚣", "En un bote de la caleta", "01100"),
            f("🍤", "En la cocina de una picada", "01111"),
            f("👜", "En el bolso de la apoderada", "10000"),
            f("🪨", "En la cueva de las rocas", "10101"),
            f("🎰", "En el casino", "01011")
          ],
          preguntas: ["¿Quedó lleno de arena?", "¿Te cobran por estar ahí?", "¿Está lleno de gaviotas?", "¿Hay un caballero sin polera?", "¿Tiene techo?"]
        },
        {
          fichas: [
            f("👩‍🏫", "La profe jefe", "10101"),
            f("🚐", "El chofer", "01100"),
            f("🛟", "El salvavidas que no sabe nadar", "11010"),
            f("🤢", "El compañero que vomitó en el bus", "01010"),
            f("🍦", "El heladero", "10011"),
            f("📱", "La apoderada intensa", "00101")
          ],
          preguntas: ["¿Anda tocando pito o corneta?", "¿Se quedó dormido en la tarde?", "¿Te ha retado alguna vez?", "¿Está rojo como jaiba?", "¿Está en el grupo del curso?"]
        }
      ]
    },
    {
      id: "velorio", n: "El velorio de don Tito", i: "⚰️",
      cuento: "Don Tito descansaba en paz. Los deudos no: iban por la tercera bandeja de canapés. Y entre rezo y rezo, alguien se echó algo al bolsillo.",
      cat: [
        {
          fichas: [
            f("🦷", "La placa dental del finado", "01111"),
            f("🥪", "La bandeja de los canapés", "10001"),
            f("🎺", "La trompeta del mariachi", "00010"),
            f("🥃", "La petaca del finado", "11101"),
            f("💐", "La corona de flores del club", "00001"),
            f("📜", "El testamento", "01100")
          ],
          preguntas: ["¿Eso se come o se toma?", "¿Era del finado?", "¿Te cabe en un bolsillo?", "¿Mete bulla?", "¿Te deja pasado a algo?"]
        },
        {
          fichas: [
            f("⚰️", "Dentro del cajón, con don Tito", "10010"),
            f("🚙", "En la carroza", "00011"),
            f("🍲", "En la olla de la cazuela", "01100"),
            f("👜", "En la cartera de la tía Nena", "00110"),
            f("🪦", "Detrás de la lápida de otro", "00001"),
            f("🕯️", "Debajo de los cirios", "11000")
          ],
          preguntas: ["¿Está al ladito del finado?", "¿Te podís quemar sacándolo?", "¿Hay comida ahí adentro?", "¿Da cosa meter la mano?", "¿Está afuera, al aire libre?"]
        },
        {
          fichas: [
            f("👵", "La viuda", "11100"),
            f("👻", "Don Tito en persona", "01000"),
            f("🤵", "El caballero de la funeraria", "11001"),
            f("😭", "La llorona contratada", "10110"),
            f("🍗", "El colado que no conocía a nadie", "10010"),
            f("🗿", "El San Expedito del altar", "00101")
          ],
          preguntas: ["¿Está vivo, por lo menos?", "¿Andaba de negro?", "¿Lloró más de la cuenta?", "¿Vino por los canapés?", "¿Don Tito le quedó debiendo?"]
        }
      ]
    },
    {
      id: "cumple", n: "El cumpleaños del Benjita", i: "🎈",
      cuento: "Treinta niños, dos kilos de azúcar y un payaso con caña. Cuando fueron a cantar el cumpleaños feliz, faltaba lo principal.",
      cat: [
        {
          fichas: [
            f("🎂", "La torta de milhojas", "10111"),
            f("🏰", "El castillo inflable", "01010"),
            f("🪅", "La piñata", "00110"),
            f("🔴", "La nariz del payaso", "00101"),
            f("🍬", "Las bolsitas de dulces", "10001"),
            f("🎈", "El globo con forma de siete", "01000")
          ],
          preguntas: ["¿Eso se come?", "¿Está lleno de aire?", "¿Hizo llorar a algún niño?", "¿Se nota si vas saliendo con eso?", "¿Queda todo pegote?"]
        },
        {
          fichas: [
            f("🛝", "Adentro del resbalín", "10101"),
            f("🧊", "En el cooler de las bebidas", "01010"),
            f("🛏️", "Debajo de la cama del Benjita", "10010"),
            f("🧺", "En el canasto de la ropa sucia", "01000"),
            f("🌳", "Arriba del ciruelo", "00001"),
            f("⚽", "En la piscina de pelotas", "11100")
          ],
          preguntas: ["¿Hay que entrar gateando?", "¿Está mojado o chicloso?", "¿Hay niños gritando ahí?", "¿Te puede pillar la mamá del Benjita?", "¿Está más alto que un adulto?"]
        },
        {
          fichas: [
            f("🤡", "El payaso Chispita", "01110"),
            f("👦", "El mismísimo Benjita", "11101"),
            f("🥦", "La mamá que prohíbe el azúcar", "00001"),
            f("🐶", "El salchicha con corbata", "11001"),
            f("🎤", "El animador de los concursos", "00010"),
            f("👧", "La prima que acusa a todos", "10100")
          ],
          preguntas: ["¿Es menor de edad?", "¿Andaba disfrazado?", "¿Terminó llorando?", "¿Le estaban pagando?", "¿Comió torta como si no hubiera mañana?"]
        }
      ]
    },
    {
      id: "oficina", n: "La convivencia de la oficina", i: "🏢",
      cuento: "Era viernes, había convivencia y el jefe iba en el tercer discurso. Cuando por fin prendieron la luz, faltaba algo.",
      cat: [
        {
          fichas: [
            f("☕", "La cafetera", "10001"),
            f("🥡", "El táper de la Jacqueline", "00110"),
            f("🪑", "La silla con masaje del jefe", "01001"),
            f("🖨️", "La impresora que nunca imprime", "10100"),
            f("🧻", "El último rollo de confort", "00001"),
            f("🏆", "El diploma al empleado del mes", "01010")
          ],
          preguntas: ["¿Se enchufa?", "¿Es del jefe?", "¿Ya estaba malo o vencido?", "¿Tiene un nombre escrito?", "¿Sin eso no se puede trabajar?"]
        },
        {
          fichas: [
            f("🚻", "En el baño de gerencia", "11000"),
            f("🗄️", "En el archivador de 1994", "10001"),
            f("🕳️", "En el cielo falso", "00011"),
            f("🧀", "Al fondo del refrigerador", "01100"),
            f("🪴", "En el macetero de plástico", "00100"),
            f("🛗", "Arriba del ascensor", "00111")
          ],
          preguntas: ["¿Está con llave?", "¿Hay olor a muerto?", "¿Pasa gente a cada rato?", "¿Hay que encaramarse?", "¿Suena raro si lo tocas?"]
        },
        {
          fichas: [
            f("🤓", "El de informática", "10101"),
            f("💄", "La Gladys, la del catálogo", "01010"),
            f("👔", "El jefe", "01100"),
            f("🧹", "El auxiliar que lo sabe todo", "10011"),
            f("🐣", "El alumno en práctica", "10000"),
            f("📢", "La del sindicato", "01001")
          ],
          preguntas: ["¿Trabaja de verdad?", "¿Manda correos EN MAYÚSCULAS?", "¿Llega siempre tarde?", "¿Vende cosas en la pega?", "¿Le tiene mala al jefe?"]
        }
      ]
    }
  ];
});
