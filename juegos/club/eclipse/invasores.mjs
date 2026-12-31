// El ataque se resuelve tras el aviso animado. Los tiempos se miden a 30 Hz.
// Cada fila define nombre, respuesta táctica, periodo, vuelo y acción.
export const invasores = [
  [
    [
      'Mochi del alba',
      'Se aplasta, rebota y deja un sello en el punto de aterrizaje.',
      74,
      0,
      (c) => {
        c.paso(0, 24);
        c.mina(19, 23);
      },
    ],
    [
      'Tetera de Arita',
      'Sopla dos nubes de vapor que se curvan hacia fuera.',
      83,
      0,
      (c) => {
        c.curva(-0.08, -0.021);
        c.curva(0.08, 0.021);
      },
    ],
    [
      'Sandalia inquieta',
      'Avanza a saltos en zigzag. Al tercer paso gira hacia ti.',
      37,
      0,
      (c) => c.paso([0, -1.1, 1.1][c.turno % 3], [33, 20, 20][c.turno % 3]),
    ],
    [
      'Pincel de tinta',
      'Pinta un trazo que estalla de derecha a izquierda.',
      98,
      1,
      (c) => {
        for (let k = -1; k <= 1; k++) c.mina(15, 35 - 8 * k, 0.85, k * 26);
      },
    ],
    [
      'Globo índigo',
      'Se hincha, se blinda y devuelve una espina por detrás.',
      92,
      1,
      (c) => {
        c.coraza(1);
        c.retorno(0, 2.7, 35);
      },
    ],
    [
      'Origami de seda',
      'Se pliega y cruza dos veces el mismo flanco con cuchillas de regreso.',
      93,
      1,
      (c) => {
        c.paso(c.par ? 0.9 : -0.9, 31);
        for (const s of [-1, 1]) c.retorno(0.27 * s, 3, 32);
      },
    ],
    [
      'Yelmo del exilio',
      'Se cubre al avanzar y corta hacia el lado desprotegido.',
      113,
      1,
      (c) => {
        c.coraza(2);
        c.paso(0, 21);
        c.corte(c.par ? 0.52 : -0.52, 16);
      },
    ],
    [
      'Gato de la fortuna',
      'Dispara una moneda que se divide en tres. Al caer deja oro extra.',
      108,
      0,
      (c) => c.divide(0, 3, 35, 0.43),
    ],
    [
      'Comadreja de la hoz',
      'Siega con una media luna y salta al lado contrario.',
      81,
      0,
      (c) => {
        const s = c.par ? 1 : -1;
        c.curva(-s * 0.85, s * 0.04, 3.3);
        c.paso(s * 1.57, 34);
      },
    ],
    [
      'Komainu de musgo',
      'Se petrifica y blinda a su manada. Ataca tras su segundo rugido.',
      79,
      0,
      (c) => {
        if (c.par) c.carga();
        else {
          c.ancla(33);
          c.cubre(2);
          c.coraza(2);
        }
      },
    ],
    [
      'Ojo de los presagios',
      'Marca el lugar que ocuparás y repite el impacto donde estabas.',
      114,
      1,
      (c) => {
        c.predice(57, 26, 29);
        c.predice(0, 28, 47);
        c.flecha(-15);
      },
    ],
    [
      'Torii de las ánimas',
      'Abre un pasillo de fuego y lo cierra con un corte transversal.',
      131,
      0,
      (c) => {
        c.ancla(55);
        c.corte(0, -39, false, 31);
        c.corte(0, 39, false, 31);
        c.corte(1.57, 0, false, 53);
      },
    ],
    [
      'Flautista del Yomi',
      'Acelera a sus aliados y lanza tres notas que serpentean.',
      121,
      0,
      (c) => {
        c.prisa(52);
        for (let k = -1; k < 2; k++) c.onda(k * 0.36, 0.055);
      },
    ],
    [
      'Bailarina de sakura',
      'Los pétalos giran en sentidos alternos. Escapa por la abertura.',
      109,
      1,
      (c) => {
        for (let k = 1; k < 8; k++) c.curva(k * 0.785, c.par ? 0.021 : -0.021, 2);
        c.paso(c.par ? 1.3 : -1.3, 35);
      },
    ],
    [
      'Koi del emperador',
      'Bucea hacia tu flanco y deja una estela de tres remolinos que atraen.',
      118,
      1,
      (c) => {
        for (let i = 0; i < 3; i++) c.vortice(i * 0.45, 27, 32 + i * 9, 1);
        c.paso(c.par ? 0.65 : -0.65, 62);
      },
    ],
    [
      'Shōgun azabache',
      'Forma una guardia de lanzas. En el siguiente compás carga entre ellas.',
      83,
      0,
      (c) => {
        if (c.par) {
          c.carga();
          c.abanico(2, 1.2, 3);
        } else {
          c.coraza(3);
          c.cubre(3);
          c.corte(0, -29);
          c.corte(0, 29);
        }
      },
    ],
    [
      'Emperatriz de la luna',
      'Invoca liebres y lanza dos lunas crecientes que vuelven a cruzarse.',
      137,
      0,
      (c) => {
        c.invocaEspecie(11, c.par ? 1 : -1);
        for (const s of [-1, 1]) {
          c.curva(s * 0.92, -s * 0.036, 3.1);
          c.retorno(s * 0.14, 2.6, 49);
        }
        c.cura(0.08);
      },
    ],
    [
      'Raijin de las nueve nubes',
      'Tres truenos siguen tu rumbo. Al tercer tambor abre una tormenta radial.',
      89,
      1,
      (c) => {
        for (let k = 0; k < 3; k++) c.predice(36 * k, 23, 26 + 11 * k);
        if (c.turno % 3 === 0) {
          c.anillo(12, 2.2);
          c.corte(1.57, 0, false, 58);
        } else c.divide(c.par ? 0.4 : -0.4, 5, 32, 0.48);
      },
    ],
    [
      'Kitsune de los nueve soles',
      'Nueve llamas giran hacia ti. Rompe la escolta antes de que se regenere.',
      122,
      0,
      (c) => {
        if (c.par) {
          c.invocaEspecie(0, -0.85);
          c.invocaEspecie(0, 0.85);
          c.sanar(0.09);
          c.cerco(6, 65, 42, 0.3);
        } else {
          for (let k = 0; k < 9; k++) c.curva(0.698 * k, 0.023, 2.4);
          c.vortice(1, 49, 53, 1);
        }
      },
    ],
  ],
  [
    [
      'Mora con colmillos',
      'Escupe una semilla que se abre en dos a corta distancia.',
      85,
      0,
      (c) => c.divide(0, 2, 19, 0.92),
    ],
    [
      'Coco corredor',
      'Corre de lado dos veces antes de frenar en seco bajo su cáscara.',
      47,
      0,
      (c) => {
        if (c.turno % 3) c.paso(c.par ? 0.59 : -0.59, 31);
        else {
          c.ancla(23);
          c.coraza(1);
        }
      },
    ],
    [
      'Geco de pitaya',
      'Suelta la cola como señuelo explosivo y retrocede en diagonal.',
      72,
      0,
      (c) => {
        c.mina(26, 43);
        c.paso(c.par ? 2.38 : -2.38, 36);
      },
    ],
    [
      'Campánula dentada',
      'Echa raíces y aspira a quienes se acercan a su boca.',
      102,
      0,
      (c) => {
        c.ancla(40);
        c.vortice(0, 33, 40, 1);
      },
    ],
    [
      'Pinza de copra',
      'Cierra la pinza en dos tiempos desde un solo costado.',
      87,
      0,
      (c) => {
        const s = c.par ? 1 : -1;
        c.mina(17, 27, 1, s * 29);
        c.mina(19, 43, 1, s * 6);
      },
    ],
    [
      'Libélula de cobre',
      'Esquiva a un lado y dispara en dirección a tu carrera.',
      68,
      1,
      (c) => {
        c.paso(c.par ? 1.57 : -1.57, 52);
        c.flecha(42);
      },
    ],
    [
      'Jarra carnívora',
      'Rocía ácido en una parábola y se cura al siguiente sorbo.',
      83,
      0,
      (c) => {
        if (c.par) c.sanar(0.14);
        else for (const s of [-1, 0, 1]) c.curva(0.5 + s * 0.23, -0.019);
      },
    ],
    [
      'Topo de sílex',
      'Avanza bajo una coraza y levanta tierra a ambos lados al salir.',
      105,
      0,
      (c) => {
        c.coraza(2);
        c.paso(0, 48);
        for (const s of [-1, 1]) c.mina(22, 27, 0, s * 22);
      },
    ],
    [
      'Pico de granate',
      'Picotea tres veces sobre el mismo punto y se aparta.',
      112,
      1,
      (c) => {
        for (let k = 0; k < 3; k++) c.predice(0, 15 + k * 4, 23 + k * 15);
        c.paso(2, 26);
      },
    ],
    [
      'Mantarraya estelar',
      'Sus dos aguijones oscilan en espejo. Cruza por el centro.',
      90,
      1,
      (c) => {
        c.onda(0.42, 0.084);
        c.onda(-0.42, -0.084);
        c.paso(3.14, 17);
      },
    ],
    [
      'Púgil del pantano',
      'Salta a media distancia y golpea con ambos puños antes del gancho.',
      109,
      0,
      (c) => {
        c.paso(0, 38);
        c.mina(24, 27, 1, -23);
        c.mina(24, 27, 1, 23);
        c.corte(0.93, 0, false, 46);
      },
    ],
    [
      'Cápsula del mediodía',
      'Dos semillas se abren a distinta altura en abanicos de espinas.',
      121,
      1,
      (c) => {
        c.divide(-0.32, 4, 24, 0.38);
        c.divide(0.32, 4, 41, 0.38);
      },
    ],
    [
      'Tótem de Quetzal',
      'Mantiene un aura de curación y aleja al héroe con ráfagas de viento.',
      105,
      0,
      (c) => {
        c.ancla(61);
        c.cura(0.14);
        c.vortice(0, 64, 39, -1);
        c.anillo(4, 1.3);
      },
    ],
    [
      'Pangolín zafiro',
      'Se enrosca antes de rodar y barre la retaguardia con escamas curvas.',
      123,
      0,
      (c) => {
        c.coraza(2);
        c.carga();
        for (let k = 0; k < 4; k++) c.curva(2.45 + k * 0.46, 0.039, 2.3);
      },
    ],
    [
      'Colmena de ámbar',
      'Suelta avispas protegidas y un enjambre que corrige el rumbo al volar.',
      139,
      1,
      (c) => {
        c.invocaEspecie(5, 1.3);
        c.cubre(2);
        for (let k = -1; k <= 1; k++) c.busca(k * 0.95, 37);
      },
    ],
    [
      'Basilisco de las bromelias',
      'Abre su gola y escupe veneno que converge sobre tu ruta de escape.',
      103,
      0,
      (c) => {
        for (let k = -2; k <= 2; k++) c.busca(0.53 * k, 26);
        c.predice(39, 24);
        c.paso(2.85, 22);
      },
    ],
    [
      'Sibila del loto',
      'Su flor atrae hacia el centro de una corona. Después cura a sus guardianes.',
      125,
      1,
      (c) => {
        c.cerco(6, 49, 52, c.turno);
        c.vortice(1, 37, 35, 1);
        c.cura(0.17);
        c.cubre(1);
      },
    ],
    [
      'Bastión del río',
      'Fortifica el templo, libera caimanes y lanza dos oleadas desde el caparazón.',
      133,
      0,
      (c) => {
        c.coraza(3);
        c.invocaEspecie(30, c.par ? -0.85 : 0.85);
        c.anillo(8, 1.25);
        c.anillo(8, 2.45, 0.393);
        c.vortice(0, 52, 39, -1);
      },
    ],
    [
      'Serpiente del sol verde',
      'Muda al alternar dos espirales de plumas con una embestida entre rayos.',
      103,
      1,
      (c) => {
        if (c.par) {
          c.carga();
          c.corte(0.7);
          c.corte(-0.7);
          c.cerco(5, 52, 56);
        } else {
          for (let k = 0; k < 6; k++) {
            c.curva(k * 1.047, 0.026, 2.1);
            c.curva(k * 1.047, -0.026, 2.1);
          }
          c.sanar(0.06);
        }
      },
    ],
  ],
  [
    [
      'Ascua de hulla',
      'Se apaga para endurecerse y estalla después de un breve retraso.',
      92,
      0,
      (c) => {
        c.ancla(30);
        c.coraza(1);
        c.mina(31, 32);
      },
    ],
    [
      'Fuego de grisú',
      'Una llama zigzaguea mientras su dueño se aleja.',
      67,
      1,
      (c) => {
        c.onda(0, 0.095);
        c.paso(2.7, 19);
      },
    ],
    [
      'Tenazas de fragua',
      'Intenta atraparte entre dos hileras de brasas que se cierran.',
      110,
      0,
      (c) => {
        for (const s of [-1, 1]) {
          c.mina(13, 27, 0.68, s * 29);
          c.mina(14, 41, 1, s * 10);
        }
      },
    ],
    [
      'Crisol agrietado',
      'Derrama tres gotas cada vez más grandes al caminar.',
      84,
      0,
      (c) => {
        for (let k = 0; k < 3; k++) c.mina(13 + 5 * k, 24 + 8 * k, k * 0.28);
      },
    ],
    [
      'Abrojo de hierro',
      'Se clava en el suelo y dispara púas en cinco direcciones antes de saltar.',
      78,
      0,
      (c) => {
        if (c.par) c.paso(0, 47);
        else {
          c.ancla(26);
          c.anillo(5, 2.4, 0.63);
        }
      },
    ],
    [
      'Murciélago fuelle',
      'Bate las alas para empujarte hacia las brasas de su ráfaga.',
      101,
      1,
      (c) => {
        c.vortice(0.55, 42, 31, -1);
        c.abanico(3, 0.64, 1.55);
      },
    ],
    [
      'Barrena de escoria',
      'Perfora en línea recta. Al volver deja el túnel ardiendo.',
      81,
      0,
      (c) => {
        if (c.par) {
          c.linea(3, 24, 15);
          c.paso(3.14, 35);
        } else {
          c.coraza(1);
          c.paso(0, 67);
        }
      },
    ],
    [
      'Puercoespín de arrabio',
      'Lanza espinas largas que vuelven a recogerse en dos tiempos.',
      106,
      0,
      (c) => {
        for (let k = 0; k < 6; k++) c.retorno(k * 1.047, 2.5, 24 + 9 * (k % 2));
      },
    ],
    [
      'Boca del horno',
      'Cierra su puerta para blindarse. Al abrirla expulsa un cono de fuego.',
      76,
      0,
      (c) => {
        if (c.par) c.abanico(5, 0.23, 2.8);
        else {
          c.ancla(36);
          c.coraza(3);
        }
      },
    ],
    [
      'Medusa de cadenas',
      'Dos latigazos ondulan a su espalda y un tercero busca tu posición.',
      95,
      1,
      (c) => {
        c.onda(2.4, 0.14);
        c.onda(-2.4, -0.14);
        c.busca(0.5, 29);
      },
    ],
    [
      'Segador de la escoria',
      'Arroja dos hoces que regresan tras el tajo central.',
      115,
      0,
      (c) => {
        c.retorno(0.44, 3, 38);
        c.retorno(-0.44, 3, 38);
        c.corte(0, 0, false, 45);
      },
    ],
    [
      'Turbina del averno',
      'Impulsa la horda y arroja un vórtice de chispas desde el aire.',
      104,
      1,
      (c) => {
        c.prisa(64);
        c.vortice(0.6, 48, 39, -1);
        for (let k = 0; k < 5; k++) c.curva(k * 1.257, 0.046, 3);
      },
    ],
    [
      'Gárgola de amatista',
      'Se convierte en estatua y sus dos cristales revientan a tus costados.',
      132,
      1,
      (c) => {
        c.ancla(50);
        c.coraza(3);
        for (const s of [-1, 1]) c.divide(s * 0.67, 5, 31, 0.55);
      },
    ],
    [
      'Cofre del usurero',
      'Abre las fauces, atrae al héroe y muerde. Derrama oro al caer.',
      118,
      0,
      (c) => {
        c.ancla(45);
        c.vortice(0, 43, 41, 1);
        c.mina(23, 58, 0.47);
      },
    ],
    [
      'Culebrina de hueso',
      'Fija las ruedas y encadena metralla con dos impactos de largo alcance.',
      122,
      0,
      (c) => {
        c.ancla(47);
        c.divide(0, 7, 26, 0.32);
        c.predice(33, 25, 36);
        c.predice(70, 31, 54);
      },
    ],
    [
      'Alquimista del azufre',
      'Alterna un elixir protector con frascos que estallan en cadena.',
      99,
      1,
      (c) => {
        if (c.par) {
          c.cura(0.21);
          c.cubre(3);
          c.anillo(5, 2.1);
        } else {
          for (let k = -1; k <= 1; k++) c.divide(k * 0.38, 3, 32 + 11 * k, 0.65);
        }
      },
    ],
    [
      'General del yunque',
      'Un mazazo abre tres fallas. Después carga con la guardia alta.',
      94,
      0,
      (c) => {
        if (c.par) {
          c.coraza(4);
          c.carga();
          c.linea(4, 27, 19);
        } else {
          c.vortice(1, 37, 29, -1);
          for (let k = -1; k <= 1; k++) c.corte(k * 1.047, 0, false, 48);
        }
      },
    ],
    [
      'Galeón de las ánimas',
      'Navega de costado. Las dos andanadas convergen y sus anclas tiran de ti.',
      126,
      1,
      (c) => {
        c.paso(c.par ? 1.57 : -1.57, 56);
        for (const s of [-1, 1]) {
          c.divide(s * 0.48, 5, 30, 0.4);
          c.corte(0, s * 42, false, 45);
        }
        c.vortice(1, 41, 54, 1);
      },
    ],
    [
      'Titán del sol cautivo',
      'Enciende una estrella que atrae al héroe. La siguiente fase lanza fragmentos y un eclipse.',
      117,
      0,
      (c) => {
        if (c.par) {
          for (let k = 0; k < 8; k++) c.busca(k * 0.785, 36);
          c.cerco(8, 63, 38);
          c.predice(0, 32, 57);
        } else {
          c.coraza(3);
          c.vortice(1, 56, 49, 1);
          c.anillo(10, 1.8, 0.31);
          c.corte(1.57, 0, false, 61);
        }
      },
    ],
  ],
];
