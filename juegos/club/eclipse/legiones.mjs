import { invasores } from './invasores.mjs';
import { niveles } from './rangos.mjs';
// Un guion por criatura. Cada entrada fija su cadencia, su forma de
// desplazamiento y la secuencia de avisos que el jugador debe reconocer.
export const legiones = [
  [
    [
      'Lobo de nieve',
      'Embiste cubierto por una barrera.',
      94,
      0,
      (c) => {
        c.coraza(1);
        c.carga();
      },
    ],
    [
      'Liebre de jade',
      'Salta hacia un flanco y deja una trampa.',
      67,
      0,
      (c) => {
        c.mina();
        c.paso(1.2, 43);
      },
    ],
    ['Grulla de papel', 'Traza un corte en diagonal desde el aire.', 118, 1, (c) => c.corte(0.79)],
    [
      'Espadachín azul',
      'Dos cortes paralelos dejan un pasillo.',
      122,
      0,
      (c) => {
        c.corte(0, -24);
        c.corte(0, 24);
      },
    ],
    [
      'Polilla imperial',
      'Vuela hacia atrás mientras lanza polen.',
      82,
      1,
      (c) => {
        c.paso(3.14, 39);
        c.abanico(4, 0.4, 1.3);
      },
    ],
    [
      'Daruma',
      'Se protege y rueda hacia ti en el siguiente pulso.',
      79,
      0,
      (c) => (c.par ? c.coraza(3) : c.carga()),
    ],
    [
      'Nekomata',
      'Invoca zorros a ambos lados.',
      162,
      1,
      (c) => {
        c.invoca(0, -1.57);
        c.invoca(0, 1.57);
      },
    ],
    [
      'Alma sin nombre',
      'Vuela hacia ti y deja una explosión a mitad de camino.',
      69,
      1,
      (c) => {
        c.mina(26, 28, 0.5);
        c.paso(0, 31);
      },
    ],
    [
      'Sacerdotisa del velo',
      'Cura desde el aire y protege al aliado más débil.',
      133,
      1,
      (c) => {
        c.cura(0.1);
        c.cubre(1);
      },
    ],
    ['Arquero de hueso', 'Dispara al punto al que te diriges.', 79, 0, (c) => c.flecha(36)],
    [
      'Monje ciego',
      'Intercambia anillos de balas lentas y rápidas.',
      117,
      0,
      (c) => (c.par ? c.anillo(7, 1.2) : c.anillo(4, 3)),
    ],
    ['Araña de seda', 'Cierra un triángulo de trampas.', 111, 0, (c) => c.cerco(3, 32)],
    [
      'Muñeca votiva',
      'Absorbe golpes mientras protege a dos aliados.',
      110,
      0,
      (c) => {
        c.cubre(2);
        c.coraza(1);
      },
    ],
    [
      'Sombra de Iga',
      'Lanza una estrella y se desplaza lateralmente.',
      56,
      0,
      (c) => {
        c.abanico(1, 0, 3.3);
        c.paso(c.par ? 1.57 : -1.57, 45);
      },
    ],
    [
      'Búho de plata',
      'Alterna cortes horizontales y verticales.',
      96,
      1,
      (c) => c.corte(c.par ? 0 : 1.57, 0, true),
    ],
    [
      'Ryu de cristal',
      'Barre un arco de hielo desde el aire.',
      38,
      1,
      (c) => c.abanico(2, 0.22, 2.5, Math.sin(c.turno) * 0.7),
    ],
    [
      'Kappa del vado',
      'Salta de frente y abre una onda al aterrizar.',
      86,
      0,
      (c) => {
        c.paso(0, 44);
        c.mina(40, 30);
      },
    ],
    [
      'Campana errante',
      'Toca a rebato y acelera a sus aliados.',
      130,
      0,
      (c) => {
        c.prisa(65);
        c.anillo(5, 1);
      },
    ],
    [
      'Rata de humo',
      'Se acerca en zigzag y deja trampas muy pequeñas.',
      42,
      0,
      (c) => {
        c.paso(c.par ? 0.8 : -0.8, 19);
        c.mina(12, 33);
      },
    ],
    [
      'Tanuki',
      'Llama a un mago y se retira.',
      143,
      0,
      (c) => {
        c.invoca(2, 0);
        c.paso(Math.PI, 44);
      },
    ],
    [
      'Ronin del ocaso',
      'Anuncia un corte y carga a través de él.',
      132,
      0,
      (c) => {
        c.corte(0);
        c.carga();
      },
    ],
    ['Máscara de toro', 'Tres golpes de suelo avanzan hacia el héroe.', 109, 0, (c) => c.linea(3, 32, 22)],
    [
      'Fuego fatuo',
      'Minijefe · Rueda entre dos círculos de fuego que se cierran.',
      104,
      1,
      (c) => {
        c.cerco(8, 78);
        c.cerco(5, 38, 53);
        c.mina(20, 77, 1);
      },
    ],
    [
      'Reina de los cuervos',
      'Minijefa · Invoca una escolta. Esquiva las tijeras de viento.',
      125,
      1,
      (c) => {
        c.invoca(1, 2);
        c.invoca(1, -2);
        c.corte(0.7);
        c.corte(-0.7, 0, false, 53);
      },
    ],
  ],
  [
    [
      'Macaco',
      'Lanza dos frutos y retrocede a saltos.',
      93,
      0,
      (c) => {
        c.abanico(2, 0.2, 1.8);
        c.paso(2.7, 25);
      },
    ],
    [
      'Tigre de jade',
      'Ruge antes de lanzarse con la manada.',
      132,
      0,
      (c) => {
        c.prisa(45);
        c.carga();
      },
    ],
    [
      'Pantera solar',
      'Alterna rodeo lateral y embestida.',
      64,
      0,
      (c) => (c.par ? c.carga() : c.paso(1.5, 50)),
    ],
    [
      'Guacamayo',
      'Escupe un arco de semillas por cada lado.',
      109,
      1,
      (c) => {
        c.abanico(3, 0.22, 2, 0.7);
        c.abanico(3, 0.22, 2, -0.7);
      },
    ],
    [
      'Escarabajo de obsidiana',
      'Alterna coraza y estallido de espinas.',
      84,
      0,
      (c) => (c.par ? c.anillo(8, 2) : c.coraza(4)),
    ],
    ['Gorgojo jirafa', 'Golpea desde lejos, justo delante de tu carrera.', 105, 0, (c) => c.predice(43, 31)],
    [
      'Mariposa del delta',
      'Cura mientras se aleja volando.',
      72,
      1,
      (c) => {
        c.cura(0.05);
        c.paso(2.6, 24);
      },
    ],
    [
      'Venus de jade',
      'Enmarca tu posición con dos mordiscos.',
      113,
      0,
      (c) => {
        c.mina(23, 27, 1, -21);
        c.mina(23, 36, 1, 21);
      },
    ],
    [
      'Tarántula de amatista',
      'Teje un cerco cuadrado y escupe al centro.',
      144,
      0,
      (c) => {
        c.cerco(4, 38);
        c.abanico(1, 0, 1.65);
      },
    ],
    [
      'Camaleón',
      'Se blinda al cambiar de flanco.',
      82,
      0,
      (c) => {
        c.paso(c.par ? 1.3 : -1.3, 57);
        c.coraza(2);
      },
    ],
    [
      'Loro de azufre',
      'Repite un dardo cuyo ángulo cambia cada tres tiros.',
      41,
      1,
      (c) => c.abanico(1, 0, 2.4, ((c.turno % 3) - 1) * 0.32),
    ],
    ['Caracol de loto', 'Se arrastra dejando un reguero de esporas.', 56, 0, (c) => c.mina(29, 61)],
    [
      'Trol de musgo',
      'Regenera su coraza y se cura a sí mismo.',
      143,
      0,
      (c) => {
        c.sanar(0.19);
        c.coraza(2);
      },
    ],
    [
      'Hormiga roja',
      'Llama a un refuerzo y acelera a la colonia.',
      184,
      0,
      (c) => {
        c.invoca(0, 0.5);
        c.prisa(90);
      },
    ],
    [
      'Girasol carnívoro',
      'Rota una espiral de tres semillas.',
      42,
      0,
      (c) => c.anillo(3, 1.8, c.turno * 0.42),
    ],
    [
      'Rana arborícola',
      'Salta hacia tu posición y escupe una V.',
      107,
      0,
      (c) => {
        c.paso(0, 26);
        c.abanico(2, 0.65, 2.5);
      },
    ],
    [
      'Guiverno del dosel',
      'Picado seguido de dos descargas laterales.',
      139,
      1,
      (c) => {
        c.carga();
        c.abanico(2, 1.45, 1.8);
      },
    ],
    [
      'Abeja real',
      'Invoca dos ranas dardo y les otorga escudo.',
      185,
      1,
      (c) => {
        c.invoca(1, 0.45);
        c.invoca(1, -0.45);
        c.cubre(3);
      },
    ],
    [
      'Baba esmeralda',
      'Se cura al expandir un charco venenoso.',
      95,
      0,
      (c) => {
        c.mina(35, 45);
        c.sanar(0.25);
      },
    ],
    [
      'Erizo del río',
      'Lanza espinas y se protege al quedar expuesto.',
      124,
      0,
      (c) => {
        c.anillo(9, 1.4);
        c.coraza(1);
      },
    ],
    [
      'Caimán',
      'Muerde dos veces sobre la ruta de escape.',
      114,
      0,
      (c) => {
        c.predice(15, 24);
        c.predice(61, 19, 52);
      },
    ],
    [
      'Rinoceronte',
      'Abre una zanja recta y la recorre al embestir.',
      153,
      0,
      (c) => {
        c.linea(4, 36, 16);
        c.carga();
      },
    ],
    [
      'Chamán del mangle',
      'Minijefe · Rompe la guardia antes de que sane a su clan.',
      130,
      0,
      (c) => {
        if (c.par) c.cura(0.3);
        else {
          c.coraza(5);
          c.invoca(2, 1.3);
          c.cerco(6, 68);
        }
      },
    ],
    [
      'Pavo real imperial',
      'Minijefe · Ráfagas alternas con huecos que giran.',
      63,
      1,
      (c) => {
        c.anillo(9, 1.7, c.turno * 0.31);
        c.abanico(3, 0.32, 2.4, c.par ? 0.8 : -0.8);
      },
    ],
  ],
  [
    [
      'Sabueso de hollín',
      'Corre de frente y enciende sus huellas.',
      99,
      0,
      (c) => {
        c.carga();
        c.mina(32, 44);
      },
    ],
    [
      'Cangrejo candente',
      'Camina de lado y ataca desde ambas pinzas.',
      73,
      0,
      (c) => {
        c.paso(1.57, 32);
        c.abanico(2, 0.51, 2);
      },
    ],
    [
      'Guardia del osario',
      'Invoca un gólem tras una muralla de escudos.',
      191,
      0,
      (c) => {
        c.invoca(0, 0);
        c.coraza(4);
      },
    ],
    [
      'Cíclope',
      'Apunta un rayo largo y deja un cráter al centro.',
      134,
      0,
      (c) => {
        c.corte(0);
        c.mina(30, 53, 1);
      },
    ],
    [
      'Halcón de magma',
      'Picado con una lluvia de tres brasas.',
      147,
      1,
      (c) => {
        c.carga();
        c.linea(3, 42, 15);
      },
    ],
    [
      'Gota de lava',
      'Expande ondas concéntricas desde el suelo.',
      108,
      0,
      (c) => {
        c.mina(22, 25);
        c.mina(48, 53);
      },
    ],
    [
      'Diablo invocador',
      'Convoca un diablo alado con una ráfaga de fuego.',
      152,
      0,
      (c) => {
        c.invoca(2, 2.6);
        c.abanico(4, 0.24, 2);
      },
    ],
    ['Viuda negra', 'Coloca un cerco giratorio de cinco minas.', 132, 0, (c) => c.cerco(5, 54, 37, c.turno)],
    [
      'Arquero del abismo',
      'Dos flechas veloces apuntan por delante y detrás de ti.',
      98,
      0,
      (c) => {
        c.flecha(29);
        c.flecha(-29);
      },
    ],
    [
      'Urraca de ceniza',
      'Dispara en vuelo y protege a un aliado.',
      89,
      1,
      (c) => {
        c.cubre(1);
        c.flecha(18);
      },
    ],
    [
      'Elemental de fuego',
      'Invierte una espiral de cuatro chispas cada pulso.',
      55,
      0,
      (c) => c.anillo(4, 2, c.par ? 0.39 : -0.39),
    ],
    [
      'Ogro de cadenas',
      'Un golpe pesado precede a dos barridos laterales.',
      153,
      0,
      (c) => {
        c.mina(36, 31, 1);
        c.corte(0, 45, false, 59);
        c.corte(0, -45, false, 59);
      },
    ],
    [
      'Gusano de piedra',
      'Avanza a tirones y crea fisuras bajo tu marcha.',
      92,
      0,
      (c) => {
        c.paso(0, 37);
        c.predice(25, 26);
      },
    ],
    [
      'Escarabajo de escoria',
      'Acumula escudo y dispara al retroceder.',
      112,
      0,
      (c) => {
        c.coraza(2);
        c.paso(3.14, 26);
        c.flecha(0);
      },
    ],
    [
      'Caballero carmesí',
      'Alterna una barrera alta con un ataque en cruz.',
      99,
      0,
      (c) => {
        if (c.par) c.coraza(6);
        else {
          c.corte(0);
          c.corte(1.57);
        }
      },
    ],
    [
      'Calavera ardiente',
      'Flota y lanza una espiral de tres cráteres.',
      124,
      1,
      (c) => c.cerco(3, 64, 39, c.turno * 0.75),
    ],
    [
      'Rata del horno',
      'Roba terreno con dos saltos cortos y uno largo.',
      38,
      0,
      (c) => c.paso(c.turno % 3 === 0 ? 0 : 0.94, c.turno % 3 === 0 ? 38 : 16),
    ],
    [
      'Rueda del suplicio',
      'Embiste mientras suelta chispas radiales.',
      117,
      0,
      (c) => {
        c.anillo(7, 1.55);
        c.carga();
      },
    ],
    [
      'Corcel de ceniza',
      'Da velocidad al grupo y traza una línea de fuego.',
      127,
      0,
      (c) => {
        c.prisa(80);
        c.linea(4, 31, 17);
      },
    ],
    [
      'Autómata de vapor',
      'Alterna descargas de dos y seis perdigones.',
      86,
      0,
      (c) => c.abanico(c.par ? 2 : 6, 0.26, c.par ? 3.3 : 1.65),
    ],
    [
      'Herrero del cráter',
      'Blinda al grupo y golpea con el martillo.',
      135,
      0,
      (c) => {
        c.cubre(4);
        c.mina(44, 30);
      },
    ],
    [
      'Arpía',
      'Vuela, cambia de lado y provoca un corte oblicuo.',
      126,
      1,
      (c) => {
        c.paso(-1.3, 64);
        c.corte(-0.7);
      },
    ],
    [
      'Víbora de obsidiana',
      'Minijefa · Evita sus colmillos y contraataca al terminar la carga.',
      123,
      0,
      (c) => {
        c.abanico(6, 0.32, 2.4);
        c.carga();
        c.cerco(4, 50, 57);
      },
    ],
    [
      'Fénix del abismo',
      'Minijefe · Alterna una corona de fuego y una curación con escolta.',
      151,
      1,
      (c) => {
        if (c.par) {
          c.sanar(0.09);
          c.invoca(1, 0.3);
          c.invoca(1, -0.3);
        } else {
          c.anillo(13, 2);
          c.cerco(7, 67, 55);
        }
      },
    ],
  ],
];
for (let m = 0; m < 3; m++) legiones[m].push(...invasores[m]);

export function guion(j, e, { tiro, zona, fx, aparece, punto, angulo, distancia, mover }) {
  const ficha = legiones[j.m][e.especie - 10];
  const edad = j.t - Math.floor(e.id),
    periodo = ficha[2];
  if (edad <= 0 || edad % periodo || distancia(e, j) > 240 ** 2) return;
  const turno = edad / periodo,
    a = angulo(e, j),
    t = j.t;
  const aliados = () =>
    j.enemigos
      .filter((q) => q.hp > 0 && q !== e && !q.mini && q.tipo !== 3 && distancia(e, q) < 100 ** 2)
      .sort((p, q) => p.hp - q.hp);
  const dano = niveles[e.rango]?.bala ?? 11;
  const proyectil = (a, v) => tiro('mal', e, a, v, 95, dano, 7);
  function especial(delta, v, forma, datos) {
    const disparo = proyectil(a + delta, v);
    if (disparo) Object.assign(disparo, { forma, origen: a + delta }, datos);
  }
  e.ultimoAtaque = t;
  const inicioZona = j.zonas.length;
  // Conservar el patrón completo de un mismo atacante. Si otras dos
  // cuchillas ya cruzan la pantalla, la tropa refuerza la más reciente
  // sin cambiar los corredores seguros ni adelantar un impacto anunciado.
  let coordinado;
  function reforzar() {
    if (j.version < 8 || e.mini) return false;
    if (coordinado !== undefined) return coordinado;
    let ultimo;
    for (let i = inicioZona - 1; i >= 0; i--) {
      const z = j.zonas[i];
      if (z.tipo !== 'corte' || z.fin <= t || z.inicio > t || distancia(z, j) > 250 ** 2) continue;
      if (!ultimo) ultimo = z;
      else {
        ultimo.refuerzos = Math.min(3, (ultimo.refuerzos || 0) + 1);
        return (coordinado = true);
      }
    }
    return (coordinado = false);
  }
  const prever = (d) => punto(j, ((j.rumbo - 1) * Math.PI) / 8, d);
  ficha[4]({
    turno,
    par: turno % 2 === 0,
    ancla: (d) => {
      e.plantado = t + d;
    },
    curva: (delta, giro, v = 2.4) => especial(delta, v, 'curva', { giro }),
    retorno: (delta, v, cambio) => especial(delta, v, 'retorno', { cambio }),
    onda: (delta, giro) => especial(delta, 2.65, 'onda', { giro }),
    busca: (delta, cambio) => especial(delta, 2.1, 'busca', { cambio }),
    divide: (delta, n, cambio, apertura) =>
      especial(delta, 2.5, 'divide', { fragmentos: n, cambio, apertura }),
    invocaEspecie: (id, delta) => {
      if (j.version >= 6 || j.enemigos.length < 155) aparece(id === 5 ? 1 : 0, a + Math.PI + delta, 135, id);
    },
    vortice: (f, r, d, fuerza) =>
      j.zonas.push({
        tipo: 'riesgo',
        ...punto(e, a, Math.sqrt(distancia(e, j)) * f),
        r,
        inicio: t,
        fin: t + d,
        fuerza,
      }),
    coraza: (n) => {
      e.barrera = Math.min(7, e.barrera + n);
    },
    carga: () => {
      if (!e.carrera) {
        e.carrera = t + 25;
        e.angulo = a;
      }
    },
    paso: (delta, d) => mover(j, e, punto(e, a + delta, d)),
    sanar: (q) => {
      e.hp = Math.min(e.max, e.hp + Math.ceil(e.max * q));
      fx('cristal', e, 22, 9);
    },
    cura: (q) => {
      for (const p of aliados().slice(0, 4)) {
        p.hp = Math.min(p.max, p.hp + Math.ceil(p.max * q));
        fx('cobra', e, 0, 12, p);
      }
    },
    cubre: (n) => {
      for (const p of aliados().slice(0, n)) {
        p.barrera = 2;
        fx('rayo', e, 0, 12, p);
      }
    },
    prisa: (d) => {
      for (const p of aliados().slice(0, 6)) {
        p.prisa = t + d;
        fx('cobra', e, 0, 10, p);
      }
    },
    invoca: (tipo, d) => {
      if (j.version >= 6 || j.enemigos.length < 155) aparece(tipo, a + Math.PI + d, 146);
    },
    flecha: (d) => proyectil(angulo(e, prever(d)), 3.1),
    abanico: (n, delta, v, offset = 0) => {
      for (let i = 0; i < n; i++) proyectil(a + offset + (i - (n - 1) / 2) * delta, v);
    },
    anillo: (n, v, offset = 0) => {
      for (let i = 0; i < n; i++) proyectil(a + offset + (i * Math.PI * 2) / n, v);
    },
    predice: (d, r, fin = 32) => zona('riesgo', prever(d), r, fin),
    corte: (delta, lado = 0, fijo = false, fin = 34) =>
      !reforzar() &&
      j.zonas.push({
        tipo: 'corte',
        ...punto(j, a + Math.PI / 2, lado),
        a: delta + (fijo ? 0 : a),
        inicio: t,
        fin: t + fin,
      }),
    mina: (r = 21, d = 29, f = 0, lado = 0) =>
      zona('riesgo', punto(punto(e, a, Math.sqrt(distancia(e, j)) * f), a + 1.571, lado), r, d),
    linea: (n, paso, r) => {
      for (let i = 0; i < n; i++) zona('riesgo', punto(e, a, (i + 1) * paso), r, 26 + 5 * i);
    },
    cerco: (n, radio, fin = 36, delta = 0) => {
      for (let i = 0; i < n; i++) zona('riesgo', punto(j, a + delta + (i * 6.283) / n, radio), 19, fin);
    },
  });
  if (e.rango === 4 && e.especie < 32) {
    // Segunda fase de los tres legendarios originales.
    if (j.m === 0) {
      especial(-0.6, 2.4, 'curva', { giro: 0.024 });
      especial(0.6, 2.4, 'curva', { giro: -0.024 });
      if (e.hp < e.max / 2) zona('riesgo', prever(47), 32, 38);
    } else if (j.m === 1) {
      for (let k = 0; k < 3; k++)
        especial(k * 2.094 + turno * 0.42, 2.1, 'divide', { fragmentos: 3, cambio: 31, apertura: 0.51 });
      if (e.hp < e.max / 2) e.barrera = Math.max(e.barrera, 2);
    } else if (e.hp < e.max / 2) {
      for (let k = 0; k < 6; k++) especial(k * 1.047, 2.9, 'retorno', { cambio: 36 });
      e.prisa = t + 60;
    } else if (turno % 2) e.barrera = Math.max(2, e.barrera);
  }
  if (e.rango > 0) for (let i = inicioZona; i < j.zonas.length; i++) j.zonas[i].extra = e.rango * 2;
  if (e.mini) e.expuesto = t + 42;
}
