import { alcance, anguloMira, radioMira, enLinea, apuntar } from './punteria.mjs';
import { jugarFortuna, elegirGiro } from './fortuna.mjs';
import {
  calendario,
  dificultad,
  metaNivel,
  intervaloNivel,
  costeNivel,
  tasaCritica,
  multiplicadorCritico,
  emisores,
  fuerzaEmisor,
} from './progresion.mjs';
import { cruzar } from './travesia.mjs';
import { expediciones, avanzar } from './regiones.mjs';
import { Rejilla, interceptar, flanco, oleada, alLimite, trayectoria, esquirla, abanico } from './horda.mjs';
import { cuerpo, rangos, niveles, esMini, siguienteEspecie, rotarPatrulla } from './rangos.mjs';
import { legiones, guion } from './legiones.mjs';
export const evasiones = [
  ['Rayo', 'Impulso corto que electrifica el punto de salida.'],
  ['Pliegue', 'Abre un pozo delante de ti y borra las balas cercanas.'],
  ['Vals', 'Tres pulsos musicales a tu alrededor mientras te mueves.'],
  ['Nube', 'Dirige la nube en un vuelo breve sobre obstáculos terrestres.'],
  ['Isótopo', 'Siembra tres focos de radiación mientras caminas.'],
  ['Carga', 'Gana 8 de escudo. Desde la ronda 2, acierta o esquiva perfectamente para ganarlo.'],
  ['Áspid', 'Crea una nube venenosa que ralentiza a la horda.'],
  ['Giro', 'Rueda disparando tres flechas hacia atrás.'],
];
import { potencia, tecnicas, crecimiento } from './reliquias.mjs';
import { ofrecerRunas, grabarRuna, activarRunas } from './runas.mjs';
import { especialista, marcas } from './bestiario.mjs';
import {
  accesible,
  entradaExterior,
  salidaSello,
  relieve,
  baldosa,
  chocar,
  mover,
  navegar,
  rumboEnemigo,
  volador,
  tierra,
} from './mundo.mjs';
import { disparar } from './arsenal.mjs';
import {
  elegirForja,
  comprar,
  iniciarBotin,
  explorar,
  elegirBotin,
  evento,
  quitar,
  mensaje,
} from './botin.mjs';
// Paso fijo de 30 Hz. La partida y su auditoría consumen las mismas entradas.
export const mapas = [
  ['Santuario lunar', 'Esquiva junto a campanas', 'luna'],
  ['Jardín de jade', 'Busca los lotos curativos', 'jade'],
  ['Mar de ceniza', 'Esquiva sobre las grietas', 'ceniza'],
];
export const guardianes = ['Ciervo del ocaso', 'Coloso de jade', 'Dragón de magma'];
export const objetivos = [
  'Usa tu secundaria junto a una campana para aturdir a los zorros y borrar proyectiles. Los faroles y magos vuelan sobre el río.',
  'Los lotos te curan y atrapan enemigos. Las orquídeas lanzan esporas. Cruza por los puentes para escapar del coloso.',
  'Los cráteres entran en erupción. Usa tu secundaria sobre uno para sellarlo, ganar escudo y quemar enemigos. El dragón y los diablos vuelan.',
];
export const categoria = (m) => 'club-eclipse-' + mapas[m][2];
export const mejoras = [
  ['Furia', '+30% de daño'],
  ['Compás', 'Ataca un 16% más rápido'],
  ['Órbita', 'Una cuchilla gira a tu alrededor'],
  ['Brisa', '+12% de velocidad'],
  ['Corazón', '+25 vida máxima y cura 40'],
  ['Imán', 'Recoge cristales desde más lejos'],
  ['Nova', 'Explosión periódica de luz'],
  ['Ritual', 'Recarga tu poder un 20% más rápido'],
  ['Fortuna', '+10% de golpes críticos'],
  ['Vampiro', 'Cura al encadenar bajas'],
  ['Cometa', 'Lanza un meteorito adicional'],
  ['Gigante', '+18% al radio de los ataques de área'],
  ['Riesgo', 'Más enemigos, +12% vida y +8% daño rival. +10% de experiencia.'],
  ['Suerte', '+1 punto de probabilidad mítica y +1 legendaria'],
  ['Multitiro', '+1 proyectil en cada ataque principal'],
  ['Centinelas', '+1 torreta orbital con puntería independiente'],
];
export const distancia = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const angulo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const punto = (p, a, r) => ({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r });
// Dos niveles de cada componente despiertan una combinación sin ocupar otra carta.
export const fusiones = [
  [2, 5, 'Satélites', 'Las cuchillas duplican su radio de impacto.'],
  [6, 7, 'Supernova', 'Cada nova borra los proyectiles cercanos.'],
  [8, 0, 'Cataclismo', 'Los críticos hacen daño triple.'],
  [10, 11, 'Lluvia astral', 'Los cometas caen el doble de veces.'],
  [3, 1, 'Vendaval', 'Moverte recarga el ataque más rápido.'],
  [4, 9, 'Renacer', 'Revive una vez con la mitad de tu vida.'],
  [12, 13, 'Fiebre del oro', 'Cada 10 bajas ganas 3 de oro y recuperas 5 de poder.'],
  [14, 15, 'Fuego cruzado', 'Cada centinela dispara una ráfaga de tres rayos.'],
];
export const centinela = (j, i) => punto(j, j.t * 0.048 + (i * 2 * Math.PI) / emisores(j, 15), 52);
export const activa = (j, f) => j.mod[f[0]] >= 2 && j.mod[f[1]] >= 2;
export const turnoFinal = 30 * 300;
export const heroes = [
  [
    'Tesla',
    '#49eaff',
    'Rayo en cadena',
    'Muévete para cargar tus rayos.',
    'Tríada',
    'Tres bobinas electrifican el suelo.',
    90,
    2.45,
    19,
  ],
  [
    'Einstein',
    '#cb97ff',
    'Gravedad',
    'Los pozos atraen y frenan a la horda.',
    'Singularidad',
    'Un agujero negro atrae y estalla.',
    100,
    2.15,
    32,
  ],
  [
    'Mozart',
    '#ff88bf',
    'Arpegio',
    'Eco hacia atrás cada 4 acordes.',
    'Réquiem',
    'Ocho ondas de sonido al compás.',
    85,
    2.55,
    21,
  ],
  [
    'Sun Wukong',
    '#ffc54e',
    'Bastón solar',
    'Las rachas alargan tus barridos.',
    'Espejismo',
    'Tres clones imitan tus giros.',
    125,
    2.7,
    20,
  ],
  [
    'Marie Curie',
    '#c7fa63',
    'Radio',
    'Tus cristales irradian el suelo.',
    'Fisión',
    'Detona a los irradiados en un anillo.',
    95,
    2.5,
    22,
  ],
  [
    'Juana de Arco',
    '#ff8262',
    'Lanza de luz',
    'Recargas escudo al luchar de cerca.',
    'Oriflama',
    'Cruz de fuego y escudo sagrado.',
    145,
    2.05,
    22,
  ],
  [
    'Cleopatra',
    '#4af3b2',
    'Áspides',
    'La presa muerta propaga el veneno.',
    'Juicio del Nilo',
    'Envenena a la horda y hazla estallar.',
    100,
    2.3,
    18,
  ],
  [
    'Tomoe Gozen',
    '#92abff',
    'Arco lunar',
    'Más daño de lejos. El giro ralentiza.',
    'Luna partida',
    'Lanza 8 lunas que vuelven a ti.',
    85,
    2.75,
    15,
  ],
];
export function crear(h, m, semilla, u, version = 13) {
  let s = semilla;
  for (const c of u) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  const azar = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  return {
    h,
    m,
    azar,
    version,
    regiones: version >= 6 ? expediciones(m, version) : undefined,
    terreno: version >= 7 ? m : version === 6 ? m + 6 : m + 3,
    ...iniciarBotin(s),
    ...(version >= 9 ? { llaves: 0, vetos: [], aportes: {}, proximoRegalo: 1800 } : {}),
    t: 0,
    x: 0,
    y: 0,
    vida: heroes[h][6],
    max: heroes[h][6],
    nivel: 1,
    criticos: 0,
    runas: [],
    proximaRuna: 900,
    armas: Array(6).fill(0),
    rodar: 0,
    recarga: 0,
    rumbo: 1,
    objetos: [],
    xp: 0,
    meta: version >= 8 ? costeNivel(1) : 4,
    bajas: 0,
    racha: 0,
    ultima: -100,
    ataque: 0,
    turnos: 0,
    carga: 100,
    inv: 0,
    escudo: 0,
    pasos: 0,
    fin: false,
    opciones: null,
    mod: Array(mejoras.length).fill(0),
    enemigos: [],
    zonas: [],
    gemas: [],
    tiros: [],
    efectos: [],
  };
}
export const orbita = (j, i) => punto(j, j.t * 0.145 + (i * 6.283) / emisores(j, 2), 43);
function masCercano(j, p, omitidos, r = alcance) {
  const lista = j.enemigos;
  if (j.version >= 8 && lista.length > 500 && j.rejilla) return j.rejilla.primero(p, r, omitidos);
  let blanco,
    mejor = r * r;
  for (const e of lista) {
    if (e.hp <= 0) continue;
    const d = distancia(p, e);
    if (d < mejor && !omitidos?.has(e)) {
      mejor = d;
      blanco = e;
    }
  }
  return blanco;
}

// La asistencia produce la misma entrada que un dedo. El motor y el
// verificador reciben el ángulo y la distancia ya cuantizados.
export function autoapuntar(j) {
  const e = masCercano(j, j);
  if (!e) return 0;
  const x = e.x - j.x, y = e.y - j.y;
  // Un rival en contacto puede estar dentro de la zona muerta de la mira manual.
  return apuntar(x, y, true);
}

export function paso(j, entrada, apunte = 0) {
  if (j.fin) return;
  const { h, m, mod: b, azar, efectosDe: item, piezas } = j;
  if (j.tienda) return comprar(j, entrada);
  if (j.maquina) return elegirGiro(j, entrada);
  if (j.grabando) return grabarRuna(j, entrada);
  if (j.reto) {
    if (j.opciones[entrada] === undefined) throw Error('Duelo inválido');
    j.invocar = j.opciones[entrada];
    if (j.invocar) quitar(j, j.reto);
    else j.reto.omitido = true;
    j.reto = j.opciones = null;
    return;
  }
  if (j.forja) return elegirForja(j, entrada);
  if (j.oferta) return elegirBotin(j, entrada);
  if (j.opciones) {
    j.ultimaEleccion = j.t;
    const i = j.opciones[entrada];
    if (i === undefined) throw Error('Mejora inválida');
    b[i]++;
    if (piezas[9] === 3) j.roseta = true;
    if (item.astro) j.escudo = Math.min(60, j.escudo + 10);
    if (i === 4) {
      j.max += 25;
      j.vida = Math.min(j.max, j.vida + 40);
    }
    j.opciones = null;
    return;
  }
  const antes = j.regiones && {
    x: j.x,
    y: j.y,
    bajas: j.bajas,
    criticos: j.criticos,
    gemas: j.gemasTotales,
  };
  const t = ++j.t,
    vidaInicial = j.vida,
    nuevo = j.version >= 2,
    ciclo = nuevo ? Math.floor(t / 18000) : 0,
    reloj = t % 18000,
    asedio = nuevo && reloj >= 16200,
    infinito = j.version >= 5,
    escala = infinito ? dificultad(t, j.version >= 6 ? b[12] : 0, j.version >= 6, j.version) : null,
    densidad = escala?.densidad ?? 1,
    libre = j.version >= 6,
    f = infinito
      ? escala.ritmo
      : nuevo
        ? Math.min(1, (ciclo ? 0.35 : 0) + reloj / 15000)
        : Math.min(1, t / turnoFinal),
    minutos = nuevo ? Math.min(7, t / 1800) : t / 1800,
    peligro = infinito ? escala.resistencia : 1 + 1.1 * f + Math.log2(1 + ciclo) * 0.65 + (asedio ? 0.65 : 0),
    lista = j.enemigos;
  const { duracion, mini: pasoMini, jefe: pasoJefe } = calendario(j.version);
  const tramoRonda = t % duracion;
  const primera = j.version >= 10 && t < duracion;
  const masivo = j.version >= 4;
  const radioExtra = infinito ? Math.min(12, b[11]) : b[11];
  const cadencia = infinito ? Math.min(10, b[1]) : b[1];
  const velocidad = infinito ? Math.min(5, b[3]) : b[3];
  const ritual = infinito ? Math.min(10, b[7]) : b[7];
  let tropa = 0;
  if (masivo) {
    if (lista.length >= 80) {
      (j.rejilla ??= new Rejilla()).iniciar(lista);
    } else j.rejilla = null;
    if (!libre && t >= 1800) for (const e of lista) if (e.horda) tropa++;
  }
  const fx = (tipo, p, r = 0, d = 10, q = p) =>
    (j.efectos.length < 4096 || tipo === 'poder' || tipo === 'dolor') &&
    j.efectos.push({ tipo, x: p.x, y: p.y, r, d, fin: t + d, q: { x: q.x, y: q.y } });
  j.efectos = j.efectos.filter((e) => e.fin > t);
  const dir = entrada & 31;
  // La ventana de la secundaria sigue activando las reliquias y los portales.
  // Solo Rayo, Carga y Giro bloquean el rumbo durante la maniobra.
  const impulso = j.version < 12 || h === 0 || h === 5 || h === 7;
  if (nuevo) {
    relieve(j);
    if (item.sandalias && dir && j.pasosBotin % 180 === 179) j.oro += 5;
    if (item.contrato && t % 30 === 1 && j.oro > 0) {
      j.oro--;
      j.pagado = t + 30;
    }
    if (!(j.maldicion > t) && item.caliz && t % 240 === 0)
      j.vida = Math.min(j.max, j.vida + Math.ceil(j.max * 0.1));
    if (dir) j.rumbo = dir;
    if (j.recarga > 0) j.recarga--;
    if (j.rodar > 0) j.rodar--;
    if (entrada & 64 && j.recarga === 0) {
      if (masivo && j.inv <= 0 && alLimite(j)) {
        j.perfecta = t;
        if (item.era111) j.carga = Math.min(100, j.carga + 7);
        j.perfectas = (j.perfectas || 0) + 1;
        if (j.maldicion > t) j.maldicion = t;
        if (item.era108) {
          j.oro += 8;
          j.iman = Math.max(j.iman || 0, t + 30);
        }
        j.sobrecarga = Math.max(j.sobrecarga || 0, t + 45);
        fx('perfecta', j, 42, 12);
      }
      if (piezas[6] >= 2) j.escudo = Math.min(60, j.escudo + 4);
      if (piezas[10] === 3) j.carga = Math.min(100, j.carga + 18);
      if (item.portal) j.tiros = j.tiros.filter((p) => p.tipo !== 'mal' || distancia(j, p) > 105 ** 2);
      j.recarga = Math.round(
        ((piezas[10] >= 2 ? 39 : 52) - (item.s11 ? 9 : 0) - (item.espera || 0)) * (item.era59 ? 0.5 : 1),
      );
      if (item.s5) j.carga = Math.min(100, j.carga + 8);
      if (item.s9) {
        fx('pulso', j, 50, 11);
        for (const e of lista) if (e.tipo !== 3 && distancia(e, j) <= 50 ** 2) e.hielo = t + 30;
      }
      j.minEsquiva = t + (j.version >= 12 ? 30 : h === 3 ? 26 : 18);
      j.recarga = Math.max(j.recarga, j.minEsquiva - t);
      j.rodar = 9;
      j.salida = { x: j.x, y: j.y };
      if (h === 5) {
        j.cargaConEscudo = j.version < 11 || primera || j.perfecta === t;
        if (j.cargaConEscudo) j.escudo = Math.min(60, j.escudo + 8);
      }
      if (h === 3) {
        j.nube = t + (j.version >= 12 ? 15 : 21);
        if (j.version < 12) j.inv = Math.max(j.inv, 21);
      }
      const proteccion = j.version < 12 ? 13 : j.perfecta === t ? 10 : impulso || h === 3 ? 8 : 5;
      j.inv = Math.max(j.inv, proteccion);
      if (masivo && j.premioRacha > t) {
        j.premioRacha = 0;
        j.impulso = t;
        j.iman = Math.max(j.iman || 0, t + 48);
        j.carga = Math.min(100, j.carga + 15);
        fx('pulso', j, 78, 13);
      }
      j.direccion = ((j.rumbo - 1) * Math.PI) / 8;
      j.esquiva = t;
    }
    if (j.rodar) {
      if (impulso) fx('estela', j, j.rodar, 9);
      if (item.espuelas && j.rodar % 3 === 0)
        j.zonas.push({ tipo: 'llamas', x: j.x, y: j.y, r: 21, inicio: t, fin: t + 50 });
      if (impulso) {
        const factor = j.version < 12 ? [1.22, 1, 0.9, 1.27, 1, 1.16, 1.04, 1][h] : h === 0 ? 0.68 : h === 5 ? 0.61 : 0.54;
        mover(j, j, punto(j, j.direccion, factor * (5 + j.rodar * 0.74)));
      }
    }
  }
  if (dir) {
    if (dir !== 5 && dir !== 13) j.izquierda = dir > 5 && dir < 13;
    if (t % 3 === 0) fx('huella', j, 2, 10);
    if (!j.rodar || !impulso)
      mover(
        j,
        j,
        punto(
          j,
          ((dir - 1) * Math.PI) / 8,
          heroes[h][7] *
            (j.version >= 12 && j.nube > t ? 1.4 : 1) *
            (item.marcha || 1) *
            (item.era114 && j.perfecta + 90 > t ? 1.35 : 1) *
            (item.era57 && j.carga >= 100 ? 1.2 : 1) *
            (1 + velocidad * 0.12) *
            (j.corriente > t ? 1.55 : 1) *
            (nuevo && item.botas && baldosa(j.x, j.y, j.terreno) === 2 ? 2 : 1),
        ),
      );
    j.pasosBotin++;
    if (item.pluma && j.pasosBotin % 150 === 0) j.inv = Math.max(j.inv, 31);
    if (item.raiz && j.pasosBotin % 25 === 0)
      j.zonas.push({ tipo: 'nube', x: j.x, y: j.y, r: 38, inicio: t, fin: t + 95 });
    j.pasos = Math.min(36, j.pasos + 1);
  }
  if (nuevo && !(impulso && j.rodar) && !(j.nube > t)) chocar(j);
  if (j.version >= 7) cruzar(j, fx, mensaje);
  if (nuevo) navegar(j);
  if (j.version >= 12) interceptar(j, antes);
  if (j.version >= 8) {
    // Los sellos reaparecen al final de los avances. Los tres segundos
    // disponibles permiten recorrer la ruta incluso con una reliquia pesada.
    if (t >= 7200 && t % 600 === 245) {
      const ruta = salidaSello(j);
      if (ruta) j.selloTiempo = { x: j.x, y: j.y, r: 104, ruta, inicio: t, fin: t + 90 };
    }
    // Cada isla bombardea una posición sostenida. Salir del círculo
    // cancela el aviso y reinicia la potencia. No depende de pulsar teclas.
    if (!j.ancla || distancia(j, j.ancla) >= 44 ** 2) {
      j.ancla = { x: j.x, y: j.y, siguiente: primera ? Math.max(600, t + 120) : t + 120, fuerza: 0 };
      if (j.mira) j.mira.fin = t - 1;
      j.mira = null;
    }
    if (t === j.ancla.siguiente) {
      const a = j.ancla;
      j.mira = { tipo: 'riesgo', x: a.x, y: a.y, r: 44, inicio: t, fin: t + 42, cerco: ++a.fuerza };
      j.zonas.push(j.mira);
      a.siguiente = t + (primera ? 120 : Math.max(55, 85 - 5 * a.fuerza));
    }
  }
  if (piezas[7] >= 2 && baldosa(j.x, j.y, j.terreno) === 2) {
    if (t % 30 === 0) j.vida = Math.min(j.max, j.vida + 2);
    if (piezas[7] === 3 && !j.enRio) j.recarga = 0;
    j.enRio = true;
  } else j.enRio = false;
  if (nuevo && j.minEsquiva > t) j.recarga = Math.max(j.recarga, j.minEsquiva - t);
  j.inv--;
  if (t - j.ultima > 66) j.racha = 0;
  j.carga = Math.min(100, j.carga + ((1 + 0.2 * ritual) * (item.potencia || 1)) / 5);
  const cerca = (p, r, impacto = false) => {
    if (j.rejilla && r <= 180) return j.rejilla.buscar(p, r, impacto);
    return lista.filter(
      (e) => e.hp > 0 && distancia(p, e) < (impacto ? Math.max(3, r + (e.radio ?? 7) - 7) ** 2 : r * r),
    );
  };
  const primero = (p, omitidos, r) => masCercano(j, p, omitidos, r);
  const orden = (p) => cerca(p, 230).sort((a, b) => distancia(a, p) - distancia(b, p));
  const exceso = infinito
    ? 1 +
      (b[1] - cadencia) * 0.16 +
      (b[11] - radioExtra) * 0.18 +
      (dir ? (b[3] - velocidad) * 0.12 : 0) +
      (j.carga >= 100 ? (b[7] - ritual) * 0.2 : 0) +
      Math.max(0, b[13] + (item.era107 ? 10 : 0) - 97) * 0.01
    : 1;
  // Se resuelven las explosiones al terminar el paso, sin recursión.
  const explosiones = [];
  const herir = (e, n) => {
    if (e.hp <= 0) return;
    if (e.barrera > 0) {
      if (j.rodar && distancia(e, j) <= 24 ** 2) {
        e.barrera = 0;
        fx('cristal', e, 20, 8);
      } else {
        e.barrera = Math.max(0, e.barrera - (item.era30 ? 2 : 1));
        fx('escudo', e, 10, 5);
        return;
      }
    }
    const factor = infinito
      ? multiplicadorCritico(tasaCritica(j), azar(), activa(j, fusiones[2]))
      : azar() < 0.07 + (item.era49 ? 0.35 : 0) + b[8] * 0.1 + (item.s4 ? 0.06 : 0)
        ? activa(j, fusiones[2])
          ? 3
          : 2
        : 1;
    const crit = factor > 1;
    if (crit) j.criticos++;
    if (j.fiebreDoble > t) n *= 2;
    else if (j.fiebreHasta > t) n *= 1.5;
    if (e.expuesto > t) n *= 1.75;
    j.impactos++;
    if (item.potencia) {
      n *= potencia(j, e, crit, distancia(j, e), dir);
      if (crit && item.era22 && j.criticos % 6 === 0) j.destello = true;
      if (
        !(j.maldicion > t) &&
        crit &&
        item.era63 &&
        j.criticos % 7 === 0 &&
        (j.version < 8 || t >= (j.proximaPerla || 0))
      ) {
        j.vida = Math.min(j.max, j.vida + 1);
        j.proximaPerla = t + 6;
      }
      if (item.era39 && j.impactos % 12 === 0) e.hielo = t + 60;
      if (item.era61) e.veneno = t + 120;
    }
    if (item.s8 && j.impactos % 8 === 0) e.hielo = t + 30;
    if (item.balanza) {
      const decenas = Math.floor(j.max / 10);
      const peso = j.version >= 8 && decenas > 30 ? 30 + Math.sqrt(decenas - 30) : decenas;
      n *= 1 + peso * 0.02;
    }
    if (j.pagado > t) n *= 1.3;
    if (piezas[12] === 3) n *= 1 + j.dados * 0.08;
    if (item.catalizador && e.veneno > t) n *= 1.6;
    if (item.aguijon && crit) e.veneno = t + 90;
    if (item.flecha && distancia(e, j) > 85 ** 2) n *= 1.3;
    if (item.garra && distancia(e, j) < 45 ** 2) n *= 1.4;
    if (item.onix && crit) e.lento = t + 60;
    if (piezas[8] >= 2 && e.tipo === 3) n *= 1.5;
    if (piezas[8] === 3) n *= 1 + j.jefes * 0.12;
    if (item.ascua && e.hp === e.max) n *= 1.35;
    if (item.colmillo && j.vida < j.max / 2) n *= 1.5;
    if (item.mascara) n *= 1.4;
    if (item.sol) n *= 1 + Math.min(75, Math.floor(j.oro / 3)) / 100;
    if (item.copo) e.lento = t + 30;
    if (item.espina && j.impactos % 3 === 0) e.veneno = t + 63;
    if (piezas[1] === 3 && e.hielo > t) n *= 2;
    if (piezas[3] >= 2 && crit) j.carga = Math.min(100, j.carga + 0.8);
    const dano = Math.ceil(n * (1 + 0.3 * b[0] + (item.s1 ? 0.08 : 0)) * factor * exceso);
    const jefe = nuevo && e.tipo === 3;
    if (jefe && e.descarga > t) return;
    e.hp -= jefe ? Math.max(1, Math.ceil(dano * 0.78)) : dano;
    if (jefe && !e.furia && e.hp <= e.max * 0.5) {
      e.hp = Math.floor(e.max * 0.48);
      e.descarga = t + 24;
      e.hielo = 0;
    }
    if (item.hoz && e.hp <= e.max * (jefe ? 0.1 : 0.25)) e.hp = 0;
    e.flash = t + 2;
    if (crit && !(j.criticoFuerte > t - 8)) {
      j.criticoFuerte = t;
      j.blancoCritico = { x: e.x, y: e.y };
    }
    fx(crit ? 'crit' : 'golpe', e, dano, crit ? 18 : 8);
    if (e.hp <= 0) {
      j.bajas++;
      j.ultimaTalla = e.tamano;
      if (e.rango > 0) {
        j.oro += niveles[e.rango].oro;
        if ((e.especie === 41 && m === 0) || (e.especie === 47 && m === 2)) j.oro += 6;
        if (e.rango === 4) {
          j.dados = Math.min(5, j.dados + 1);
          fx('poder', e, 47, 16);
        }
      }
      if (item.era27 && j.bajas % 15 === 0) j.oro += 5;
      if (item.era80 && (j.version >= 8 ? crecimiento(j, 'cubiertos', 25) : j.bajas % 25 === 0)) {
        j.max += 5;
        if (!(j.maldicion > t)) j.vida = Math.min(j.max, j.vida + 18);
      }
      if (item.era85 && e.elite) for (let i = 0; i < 6; i++) espiritu(punto(e, i * 1.047, 24));
      if (item.era107 && j.bajas % 45 === 0) j.dados = Math.min(5, j.dados + 1);
      if (e.tipo === 3 || e.mini) {
        if (item.era51) j.vida = Math.min(j.max, j.vida + 20);
        if (item.era56) {
          j.escudo = Math.min(60, j.escudo + 30);
          j.dados = Math.min(5, j.dados + 2);
        }
      }
      if (activa(j, fusiones[6]) && j.bajas % 10 === 0) {
        j.oro += 3;
        j.carga = Math.min(100, j.carga + 5);
      }
      if (j.version >= 2) {
        if (item.s6 && j.bajas % 12 === 0 && (j.version < 8 || t >= (j.proximoBastion || 0))) {
          j.escudo = Math.min(60, j.escudo + 4);
          j.proximoBastion = t + 24;
        }
        if (e.especie === 8 && m === 1) for (let i = 0; i < 4; i++) tiro('mal', e, i * 1.571, 1.9, 90, 11, 8);
        if ((e.especie === 8 && m !== 1) || e.marca === 3) zona('riesgo', e, e.especie === 8 ? 43 : 30, 32);
        if (e.especie === 8 && m === 2) zona('riesgo', e, 58, 56);
        if (e.caceria && --e.caceria.restantes === 0) {
          j.lugares.push({ tipo: 'mini', ...tierra(e, j.terreno) });
          mensaje(j, 'Cacería completada · Cofre épico');
        }
        if (e.mini) {
          j.oro += 15;
          j.dados = Math.min(5, j.dados + 1);
          j.lugares.push({ tipo: 'mini', ...tierra(e, j.terreno) });
        }
        if (e.tipo === 3) {
          j.jefes++;
          if (item.trofeo) j.max += 20;
          j.oro += 25;
          j.lugares.push({ tipo: 'jefe', ...tierra(e, j.terreno) });
        } else if (j.bajas % 5 === 0 || j.fiebre > t) j.oro++;
        if (item.tambor && e.elite) j.oro += 4;
        if (piezas[12] >= 2 && j.bajas % 30 === 0) j.dados = Math.min(5, j.dados + 1);
        if (piezas[15] === 3 && e.veneno > t) explosiones.push(e);
        if (piezas[14] === 3 || (item.linterna && j.bajas % 5 === 0)) espiritu(e);
        if (item.reloj && j.bajas % 20 === 0) j.recarga = Math.max(0, j.recarga - 30);
        if (item.polvora && j.bajas % 6 === 0) explosiones.push(e);
        if (piezas[0] >= 2 && j.bajas % 12 === 0) {
          explosiones.push(j);
          if (piezas[0] === 3) {
            const blanco = primero(j);
            if (blanco) explosiones.push(blanco);
          }
        }
      }
      j.racha++;
      if (masivo && (j.racha === 25 || j.racha === 75 || j.racha % 150 === 0) && !(j.premioRacha > t)) {
        j.premioRacha = t + 120;
        j.umbral = j.racha;
        j.recarga = Math.max(0, (j.minEsquiva || 0) - t);
      }
      j.ultima = t;
      fx('polvo', e, e.tipo, 14);
      if (e.veneno > t)
        for (const a of cerca(e, piezas[2] >= 2 ? 84 : 42).slice(0, 3)) a.veneno = Math.max(a.veneno, t + 36);
      if (
        e.tipo === 3 ||
        (!(j.maldicion > t) &&
          j.bajas % Math.max(3, 12 - b[9] * 2) === 0 &&
          b[9] &&
          (!nuevo || t >= (j.proximaCura || 0)))
      ) {
        j.vida = Math.min(j.max, j.vida + (e.tipo === 3 ? 30 : 3 + (infinito ? Math.max(0, b[9] - 5) : 0)));
        j.proximaCura = t + 12;
      }
      j.gemas.push({
        x: e.x,
        y: e.y,
        n: e.tipo === 3 ? 15 : e.rango > 0 ? niveles[e.rango].xp : e.tipo === 2 ? 3 : 1,
      });
      if (e.tipo === 3) j.iman = t + 90;
    }
  };
  const sufrir = (n, causa = 'contacto') => {
    const cerco = causa === 'cerco' || causa === 'sello';
    // El breve respiro tras un roce no anula el cerco. Se conservan
    // la inmunidad de los poderes, las reliquias, el renacer y la evasión.
    if (
      j.inv > 0 &&
      !(
        cerco &&
        j.inv + t === j.finRespiro &&
        !j.rodar &&
        !(j.nube > t) &&
        !(j.esquiva + 13 > t) &&
        !((j.finProteccion ?? j.proximaProteccion - 15) > t)
      )
    )
      return;
    // Da margen para aprender la primera evasión, sin debilitar el cerco.
    if (j.version >= 8 && !cerco && t < 900) n *= 0.32 + (0.68 * t) / 900;
    if (j.version >= 8 && causa === 'contacto' && dir && t < 1200)
      n *= 1 - 0.2 * Math.min(1, t / 450, (1200 - t) / 300);
    if (nuevo)
      n = Math.max(
        1,
        Math.round(
          n *
            (item.entrada || 1) *
            (infinito ? escala.golpe : 1 + minutos * 0.12) *
            (item.concha && dir ? 0.8 : 1),
        ) - (item.cota ? 3 : 0),
      );
    j.herida = t;
    j.causa = causa;
    j.bloqueado = j.escudo >= n;
    j.recibido = j.bloqueado ? n : n - j.escudo;
    j.vidaAntes = j.vida;
    if (item.era109 && !j.bloqueado)
      for (let k = 0; k < 6; k++) tiro('hielo', j, (k * Math.PI) / 3, 6, 34, 54, 11, 5);
    if (item.era64) for (let i = 0; i < 10; i++) tiro('nota', j, i * 0.628, 6, 35, 26, 10, 3);
    if (item.era97) for (const e of cerca(j, 104)) e.hielo = t + 60;
    j.vida -= Math.max(0, n - j.escudo);
    j.escudo = Math.max(0, j.escudo - n);
    j.inv = j.version >= 8 && t < 450 && !cerco ? 21 : nuevo ? 15 : 22;
    j.finRespiro = t + j.inv;
    if (item.espejo) for (let i = 0; i < 10; i++) tiro('hielo', j, i * 0.628, 6, 28, 42, 13);
    if (piezas[5] >= 2) for (const p of j.tiros) if (p.tipo === 'mal' && distancia(j, p) < 130 ** 2) p.d = 0;
    if (j.version < 8) fx('dolor', j, 0, 12);
  };
  const area = (p, r, n, tipo = 'pulso') => {
    if (p.tipo !== 'pozo' && p.tipo !== 'mina')
      r *= 1 + radioExtra * 0.18 + (item.s2 ? 0.12 : 0) + (item.era103 ? 0.9 : 0);
    fx(tipo, p, r, 13);
    for (const e of cerca(p, r)) herir(e, n);
  };
  const zona = (tipo, p, r, d) => j.zonas.push({ tipo, x: p.x, y: p.y, r, inicio: t, fin: t + d });
  const tiro = (tipo, p, a, v, d, n, r, lim = 100) => {
    const disparo = {
      ...punto(p, a, 0),
      tipo,
      a,
      v,
      d,
      n,
      r,
      lim:
        lim +
        (tipo === 'aguja' && item.era66 ? 2 : 0) +
        (tipo !== 'mal' && tipo !== 'anima' && piezas[14] >= 2 ? 1 : 0),
      tocados: [],
    };
    j.tiros.push(disparo);
    return disparo;
  };
  if (j.version >= 8) flanco(j, tiro);
  const sello = j.selloTiempo;
  if (sello && (distancia(j, sello) >= sello.r ** 2 || t === sello.fin)) {
    j.selloTiempo = null;
    if (distancia(j, sello) >= sello.r ** 2) {
      j.escudo = Math.min(60, j.escudo + 12);
      mensaje(j, 'Sello roto · +12 escudo', 46);
      fx('perfecta', j, 46, 12);
    } else {
      sufrir(12 + Math.ceil(j.max * 0.18), 'sello');
      if (j.causa === 'sello' && j.herida === t && !j.bloqueado) j.maldicion = t + 120;
    }
  }
  function espiritu(origen) {
    if (j.tiros.length < 100) tiro('anima', origen, t * 0.8, 5, 44, 17, 9, 1);
  }
  if (nuevo) {
    if (j.rodar === 9) {
      if (h === 0) zona('bobina', j.salida, 78, 28);
      if (h === 1) {
        zona('pozo', j.version >= 12 ? punto(j.salida, j.direccion, 46) : j.salida, 53, 24);
        if (j.version >= 12) j.tiros = j.tiros.filter((p) => p.tipo !== 'mal' || distancia(j, p) > 48 ** 2);
      }
      if (h === 6) {
        zona('nube', j.salida, 69, 90);
        if (j.version >= 12) j.zonas.at(-1).aspid = true;
      }
      if (h === 7) for (const e of cerca(j, 64)) e.lento = t + 45;
      if (h === 7)
        for (let k = -1; k <= 1; k++) tiro('aguja', j, j.direccion + Math.PI + k * 0.35, 8, 33, 22, 10, 3);
    }
    if (j.rodar && j.rodar % 3 === 0) {
      if (h === 2) area(j, 36, 12, 'musica');
      if (h === 4) zona('radio', j, 32, 47);
    }
    if (item.papel && j.rodar === 9) {
      espiritu(j);
      espiritu(punto(j, j.direccion + 1.57, 18));
    }
    if (item.vial && t % 120 === 0) for (const e of orden(j).slice(0, 7)) e.veneno = t + 90;
    if (j.rodar)
      for (const e of cerca(j, 24))
        if (e.tocado !== j.esquiva) {
          e.tocado = j.esquiva;
          // Una sola recompensa por carga, aunque alcance a toda una fila.
          if (j.version >= 11 && h === 5 && !j.cargaConEscudo) {
            j.cargaConEscudo = true;
            j.escudo = Math.min(60, j.escudo + 8);
          }
          if (e.especie === 7) {
            e.hielo = t + 46;
            e.id = t + azar();
          }
          herir(e, (26 + j.nivel * 2) * (piezas[6] === 3 ? 3 : item.yunque ? 2 : 1));
          if (e.tipo !== 3) mover(j, e, punto(e, angulo(j, e), 20));
        }
    for (const p of j.hitos) {
      const d = distancia(p, j);
      if (t < p.listo) continue;
      if (m === 2 && d < 210 ** 2 && (t + p.fase) % 144 === 95) zona('riesgo', p, 54, 49);
      if (d > 29 ** 2 || (m !== 1 && !j.rodar)) continue;
      p.listo = t + [300, 450, 270][m];
      j.activacion = t;
      if (m === 0) {
        for (const e of cerca(p, 157)) e.hielo = t + 72;
        j.tiros = j.tiros.filter((q) => q.tipo !== 'mal' || distancia(q, p) > 175 ** 2);
        area(p, 157, 34, 'musica');
        mensaje(j, 'Campanada · Tiempo detenido');
      } else if (m === 1) {
        j.vida = Math.min(j.max, j.vida + 25);
        zona('raices', p, 94, 150);
        mensaje(j, 'Loto · +25 PV y raíces');
      } else {
        j.zonas = j.zonas.filter((z) => z.tipo !== 'riesgo' || distancia(z, p) > 5 ** 2);
        area(p, 127, 95, 'fuego');
        j.escudo = Math.min(60, j.escudo + 25);
        mensaje(j, 'Cráter sellado · +25 de escudo');
      }
    }
    if (!primera && t > 150 && t % 135 === 80) {
      const ang = azar() * Math.PI * 2;
      const total = Math.min(5, 1 + Math.floor(minutos));
      for (let i = 0; i < total; i++) {
        // El segundo abanico se anuncia cuando termina el primero. Quedan
        // corredores de 60° o 90° y cada aviso conserva sus 34 pasos.
        const doble = masivo && total > 3;
        const primero = Math.ceil(total / 2);
        const respuesta = doble && i >= primero;
        const inicio = respuesta ? t + 34 : t;
        const a =
          ang +
          (!doble
            ? i * 1.25
            : respuesta
              ? Math.PI / (2 * primero) + ((i - primero) * Math.PI) / (total - primero)
              : (i * Math.PI) / primero);
        const pos = punto(j, a, doble ? 0 : i * 42);
        j.zonas.push({ tipo: 'corte', ...pos, a, inicio, fin: inicio + 34 });
      }
    }
  }
  const aparece = (tipo, a, r, especie = tipo, horda = false) => {
    const rol = especie - 4;
    const mini = esMini(especie);
    const rango = j.version >= 3 ? rangos[m][especie] : -1;
    const grado = niveles[rango];
    const ficha = especie >= 10 ? legiones[m][especie - 10] : null;
    const elite =
      !horda && !mini && nuevo && tipo !== 3 && minutos > 1 && azar() < Math.min(0.22, (minutos - 1) * 0.04);
    const marca = elite ? Math.floor(azar() * marcas.length) : -1;
    const hp = nuevo
      ? Math.ceil(
          (mini
            ? 290
            : grado?.vida ||
              (ficha ? (ficha[3] ? 25 : 36) : [16, 12, 40, 1020, 32, 17, 44, 39, 13, 29][especie])) *
            (1 + f * 3) *
            peligro *
            (elite ? 2.5 : 1),
        )
      : [12, 8, 32, 280][tipo] * (1 + f * 3);
    const vuela = ficha
      ? !!ficha[3]
      : nuevo && (rol < 0 ? volador(m, tipo) : especie === 5 || (m === 0 && especie === 8));
    const talla = masivo ? cuerpo(m, especie, elite) : null;
    let origen = punto(j, a, r);
    if (j.version >= 8) {
      origen = entradaExterior(j, a, talla.tamano, vuela, r % 34, j.version >= 9 && (tipo === 3 || mini));
      if (!origen) return;
    } else if (nuevo && !vuela) {
      for (let k = 1; k <= 12 && !accesible(j, origen); k++) origen = punto(j, a + k * 0.524, r);
      if (j.version >= 7 && !accesible(j, origen)) {
        // Al final de un espigón puede no haber tierra en el anillo exterior.
        // Se conserva la distancia mientras sea posible y después se acerca el anillo.
        for (let d = r - 32; d >= 80 && !accesible(j, origen); d -= 32)
          for (let k = 0; k < 12 && !accesible(j, origen); k++) origen = punto(j, a + k * 0.524, d);
      }
      origen = tierra(origen, j.terreno);
    }
    const mando = j.version >= 12 && (tipo === 3 || mini);
    const salud = mando
      ? Math.ceil(hp * (mini ? 1.85 : 1.6) * (1 + Math.floor(t / duracion) * 0.09))
      : horda ? Math.ceil(hp * 0.32) : hp;
    const e = {
      x: origen.x,
      y: origen.y,
      horda,
      tamano: talla?.tamano,
      radio: talla?.radio,
      vuela,
      tipo,
      elite,
      mini,
      rango,
      especie,
      marca,
      barrera:
        nuevo && tipo === 3
          ? Math.min(12, 3 + Math.floor(minutos))
          : (elite ? 2 : 0) + (marca === 1 ? 4 : 0) + (especie === 6 ? 3 : 0),
      variante:
        especie === 4 || (especie === 5 && m === 2) || (rol < 0 && !horda && nuevo && azar() < 0.45) ? 1 : 0,
      hp: salud,
      max: salud,
      v: horda
        ? (tipo === 1 ? 1.38 : 0.94) + azar() * 0.34
        : nuevo
          ? (ficha
              ? mini
                ? 0.93
                : ficha[3]
                  ? 1.3
                  : 1.04
              : [1.02, 1.7, 0.94, 1.22, 1.2, 1.57, 0.81, 0.96, 1.36, 0.95][especie]) *
            (marca === 0 ? 1.35 : 1) *
            (1 + f * 0.95 + Math.min(1, minutos * 0.06))
          : [0.77, 1.45, 0.65, 0.84][tipo] * (1 + 1.12 * f),
      veneno: 0,
      id: t + azar(),
    };
    if (j.version >= 6) e.v *= escala.velocidad;
    if (mando) {
      e.v *= mini ? 1.35 : 1.2;
      e.barrera += mini ? 2 : 3;
    }
    if (j.version >= 8) e.aproxima = true;
    lista.push(e);
    j.rejilla?.mover(e);
  };
  function patrulla(a, radio) {
    const id = rotarPatrulla(j);
    const tipo = id <= 2 ? id : id === 8 || legiones[m][id - 10][3] ? 1 : 0;
    aparece(tipo, a, radio, id);
  }
  if (t === 1)
    for (let i = 0; i < (primera ? 8 : j.version >= 8 ? 18 : nuevo ? 13 : 14); i++)
      if (j.version >= 3 && (i === 0 || i === 6)) {
        const id = 34 + (((j.inicio >>> 0) + i / 3) % 5);
        aparece(legiones[m][id - 10][3] ? 2 : 0, i * 2.4, 149, id);
      } else if (nuevo && (i === 2 || i === 9)) aparece(1, i * 2.4, 152, i === 2 ? 4 : 5);
      else if (j.version >= 8) patrulla(i * 2.4, 145 + azar() * 37);
      else aparece(nuevo && i % 6 === 1 ? 1 : 0, i * 2.4, (nuevo ? 83 : 65) + azar() * 96);
  if (nuevo && tramoRonda === pasoMini) {
    const id = 32 + (Math.floor(t / duracion) % 2);
    aparece(2, azar() * 6.283, 152, id);
    mensaje(j, 'Minijefe · ' + legiones[m][id - 10][0], 75);
  }
  if (j.invocar) {
    const ang = azar() * 6.283;
    for (let i = 0; i < j.invocar; i++) aparece(3, ang + i * Math.PI, 175);
    mensaje(j, j.invocar === 2 ? 'Duelo doble' : 'Duelo del guardián');
    j.invocar = 0;
  }
  if (item.tambor && t % 150 === 0) {
    aparece(2, azar() * 6.283, 170);
    lista.at(-1).elite = true;
  }
  // Acumulador fraccionario para que la densidad crezca también entre oleadas.
  if (nuevo)
    j.presion =
      (j.presion || 0) +
      Math.min(
        3,
        densidad *
          (j.version >= 8 ? (t < 150 ? 0.85 : 1) : t < 240 ? 0.68 : 1) *
          (1 + (infinito ? Math.min(10, b[12]) : b[12]) * 0.2),
      ) /
        Math.max(3, 9 - 8 * f);
  if (nuevo ? j.presion >= 1 : t % Math.max(3, Math.floor(14 - 13 * f)) === 0) {
    if (nuevo) {
      j.presion--;
      j.paridad = !j.paridad;
    }
    if (
      nuevo &&
      t > (j.version >= 10 ? 450 : j.version >= 8 ? 150 : 225) &&
      (libre || lista.length - tropa < 155) &&
      (libre
        ? azar() < 0.18 + 0.06 * f
        : azar() < 0.48 &&
          lista.filter((e) => e.especie >= 4).length <
            (j.version >= 3 ? Math.min(22, 5 + Math.floor(t / 138)) : Math.min(16, 2 + Math.floor(t / 180))))
    ) {
      if (j.version < 3 && !j.rotacion?.length) {
        j.rotacion = Array.from({ length: 28 }, (_, i) => 4 + i);
        for (let i = 27; i > 0; i--) {
          const k = Math.floor(azar() * (i + 1));
          [j.rotacion[i], j.rotacion[k]] = [j.rotacion[k], j.rotacion[i]];
        }
      }
      const id = j.version >= 3 ? siguienteEspecie(j) : j.rotacion.pop();
      if (rangos[m][id] === 4 && j.version >= 3) {
        mensaje(j, 'Legendario · ' + legiones[m][id - 10][0], 73);
        j.llegadaLegendaria = t;
      }
      aparece(
        id < 10 ? [1, 1, 0, 2, 0, 2][id - 4] : legiones[m][id - 10][3] ? 2 : 0,
        azar() * 6.283,
        177,
        id,
      );
    }
    if (libre || lista.length - tropa < 155)
      for (let k = 0; k < 1 + Math.floor(f * 3) + (nuevo && j.paridad ? 1 : 0); k++)
        if (j.version >= 8) patrulla(azar() * 6.283, 175 + azar() * 35);
        else
          aparece(
            t > 600 && azar() < 0.14 ? 2 : t > 240 && azar() < 0.32 ? 1 : 0,
            azar() * 6.283,
            175 + azar() * 35,
          );
  }
  if (t % 30 === 0 && (libre || lista.length - tropa < 145))
    for (let k = 0; k < Math.min(2 + Math.floor(f * 6), Math.floor(j.racha / (t < 1800 ? 25 : 15))); k++)
      aparece(1, azar() * 6.283, 162);
  if (j.version >= 2) evento(j, aparece, tropa);
  if (nuevo && !primera && t % 300 === 180) {
    const a = azar() * Math.PI * 2;
    // Cada ronda suma un perseguidor a la misma formación. El ángulo
    // se reparte entre todos para dejar siempre una salida lateral.
    const extremos = (t === 180 ? 1.5 : 3) + (j.version >= 8 ? Math.floor(t / duracion) / 2 : 0);
    for (let k = -extremos; k <= extremos; k++)
      aparece(1, a + k * (j.version >= 8 ? 0.85 / extremos : 0.23), 157);
  }
  if (asedio && reloj % 180 === 0) {
    if (reloj === 16200) mensaje(j, 'Asedio · Resiste un minuto', 90);
    for (let i = 0; i < 6 && (libre || lista.length - tropa < 165); i++)
      aparece(1, t * 0.03 + i * 1.047, 172, 4);
  }
  if (masivo) oleada(j, aparece, tropa, densidad);
  if (nuevo && reloj === 0) {
    j.vida = Math.min(j.max, j.vida + Math.ceil(j.max * 0.4));
    j.iman = t + 100;
    j.inv = 90;
    for (const e of lista) if (e.tipo !== 3) e.hielo = t + 90;
    j.lugares.push({ tipo: 'jefe', ...tierra(punto(j, 0, 40), j.terreno) });
    mensaje(j, 'Ciclo ' + (ciclo + 1) + ' · Recuperas vida y un tesoro', 90);
  }
  if (tramoRonda === pasoJefe) {
    aparece(3, azar() * 6.283, 140);
    if (j.version >= 9) mensaje(j, 'Guardián · ' + guardianes[m], 75);
  }
  if ((!primera || t >= 450) && t % 210 === 150) {
    const a = azar() * 6.283;
    for (let i = 0; i < (primera ? [1, 1, 1] : j.version >= 8 && t < 450 ? [2, 3, 3] : [3, 5, 6])[m]; i++)
      zona(
        'riesgo',
        m === 1 ? punto(j, i * 1.571, i === 4 ? 0 : 55) : punto(j, a + i * 2.4, i * (m === 2 ? 14 : 36)),
        [29, 21, 24][m],
        42 + (m === 2 ? i * 6 : 0),
      );
  }
  if (entrada & 32 && j.carga >= 100) {
    j.carga = 0;
    j.ultimoPoder = t;
    if (piezas[3] === 3) for (let i = 0; i < 12; i++) tiro('chispa', j, i * 0.5236, 8, 26, 48, 12);
    if (!nuevo || t >= (j.proximaProteccion || 0)) {
      j.inv = Math.max(j.inv, item.eclipse ? 88 : 28);
      // La ofensiva se puede encadenar. Para encadenar inmunidad hay que
      // alternar el poder con evasiones, incluso al recuperar carga sin pausa.
      j.finProteccion = t + j.inv;
      j.proximaProteccion =
        j.finProteccion + 15 + (j.version >= 8 ? 3 * Math.min(10, Math.floor(t / duracion)) : 0);
    }
    if (piezas[11] >= 2) j.iman = t + 75;
    if (piezas[11] === 3) zona('negro', j, 145, 54);
    fx('poder', j, 95, 18);
    if (h === 0) for (let i = 0; i < 3; i++) zona('bobina', punto(j, i * 2.094 - 1.57, 62), 105, 135);
    if (h === 1) zona('negro', j, 165, 90);
    if (h === 2) zona('musica', j, 140, 120);
    if (h === 3) j.clones = t + 180;
    if (h === 4) {
      for (const e of cerca(j, 215)) if (e.dosis > 0) area(e, 44, e.dosis * 8, 'cristal');
    }
    if (h === 4) for (let i = 0; i < 16; i++) zona('fision', punto(j, i * 0.393, 65), 65, 12 + 4 * i);
    if (h === 5) {
      zona('cruz', j, 175, 120);
      j.escudo = j.version >= 8 ? Math.max(j.escudo, 50) : 50;
    }
    let rayos = 0;
    if (h === 6)
      for (const e of cerca(j, 180)) {
        herir(e, e.veneno > t ? 100 : 28);
        e.veneno = t + 150;
        if (rayos++ < 18) fx('cobra', j, 0, 15, e);
      }
    if (h === 7) for (let i = 0; i < 8; i++) tiro('luna', j, i * 0.7854, 6, 54, 60, 19);
  }
  const manual = j.version >= 13;
  // Los meteoritos siguen siendo autónomos incluso mientras se reorienta el arma.
  const multiblanco = (!manual && h >= 6) || (b[10] && t % 21 === 0);
  const objetivoUnico = !manual && !multiblanco && j.ataque <= 2 ? primero(j) : null;
  const objetivos = objetivoUnico
    ? [objetivoUnico]
    : multiblanco && (j.ataque <= 2 || (b[10] && t % 21 === 0))
      ? orden(j)
      : [];
  if (dir && t % 3 === 0 && activa(j, fusiones[4])) j.ataque--;
  if (j.sobrecarga > t) j.ataque--;
  if (--j.ataque <= 0 && (manual ? apunte : objetivos.length)) {
    const a = manual ? anguloMira(apunte) : angulo(j, objetivos[0]);
    const p = manual ? punto(j, a, radioMira(apunte)) : objetivos[0];
    j.ataque = Math.round(heroes[h][8] / (item.cadencia || 1) / (1 + cadencia * 0.16 + (item.s3 ? 0.1 : 0)));
    j.turnos++;
    j.disparo = t;
    if (item.s7 && j.turnos % 4 === 0) espiritu(j);
    for (let i = 0; i < emisores(j, 14); i++) {
      const abanico = (i % 2 ? 1 : -1) * (1 + Math.floor(i / 2)) * 0.13;
      tiro('chispa', j, a + abanico, 8, 31, 14 * fuerzaEmisor(j, 14), 9, 2);
    }
    if (item.carcaj && j.turnos % 3 === 0)
      for (let i = -2; i <= 2; i++) tiro('aguja', j, a + i * 0.25, 8, 30, 16, 8, 2);
    if (item.eco && j.turnos % 5 === 0) j.ataque = 1;
    j.ultimoGolpe = t;
    j.anguloGolpe = a;
    if (h === 0) {
      let origen = j;
      const cadena = new Set();
      const inicial = manual ? enLinea(j, a, cerca(j, alcance), 7, 1)[0] : objetivoUnico;
      if (manual && !inicial) fx('rayo', j, 0, 5, punto(j, a, alcance));
      for (let i = 0; i < 4; i++) {
        const e = i === 0 && (manual || inicial) ? inicial : primero(origen, cadena, i === 0 ? 230 : 110);
        if (!e) break;
        cadena.add(e);
        fx('rayo', origen, 0, 8, e);
        herir(e, 15 + j.pasos * 0.36);
        origen = e;
      }
      j.pasos = 0;
    }
    if (h === 1)
      zona('pozo', p, 76 * (1 + 0.18 * radioExtra + (item.s2 ? 0.12 : 0) + (item.era103 ? 0.9 : 0)), 31);
    if (h === 2) {
      for (let i = -2; i <= 2; i++) {
        tiro('nota', j, a + i * 0.31, 6, 34, j.turnos % 4 ? (nuevo ? 22 : 18) : 36, 12, 3);
        if (nuevo && j.turnos % 4 === 0) tiro('nota', j, a + Math.PI + i * 0.33, 6, 31, 24, 12, 3);
      }
    }
    if (h === 3) {
      area(manual ? punto(j, a, 36) : j, 53 + Math.min(35, j.racha * 2), 26, 'giro');
      if (j.clones > t) for (let i = 0; i < 3; i++) area(punto(j, i * 2.094 + t * 0.04, 65), 58, 28, 'giro');
    }
    if (h === 4)
      zona('mina', p, 72 * (1 + 0.18 * radioExtra + (item.s2 ? 0.12 : 0) + (item.era103 ? 0.9 : 0)), 13);
    if (h === 5) tiro('lanza', j, a, 10, 20, 32, 19);
    if (h === 6) {
      const presas = manual ? enLinea(j, a, cerca(j, alcance), 16, 2) : objetivos.slice(0, 2);
      if (!presas.length) fx('cobra', j, 0, 8, punto(j, a, alcance));
      for (const e of presas) {
        fx('cobra', j, 0, 14, e);
        e.veneno = t + 90;
        herir(e, 13);
      }
    }
    if (h === 7 && manual) {
      const cantidad = 2 + Math.floor(j.nivel / 12);
      for (let k = 0; k < cantidad; k++) {
        const delta = (k - (cantidad - 1) / 2) * Math.min(0.09, 1.3 / cantidad);
        tiro('flecha', j, a + delta, 12, 20, 20, 12).arco = { x: j.x, y: j.y };
      }
    } else if (h === 7)
      for (const objetivo of objetivos.slice(0, 2 + Math.floor(j.nivel / 12))) {
        tiro(
          'flecha',
          j,
          angulo(j, objetivo),
          12,
          20,
          (nuevo ? 20 : 15) + Math.sqrt(distancia(j, objetivo)) * 0.18,
          12,
        );
      }
  }
  if (h === 5 && t % 30 === 0 && (j.version < 8 || j.escudo < 50) && cerca(j, 65).length)
    j.escudo = Math.min(50, j.escudo + 5);
  if (b[6] && t % 75 === 0) {
    area(j, 70 + 10 * b[6], 15 * b[6]);
    if (activa(j, fusiones[1]))
      j.tiros = j.tiros.filter((p) => p.tipo !== 'mal' || distancia(j, p) > 140 ** 2);
  }
  if (b[10] && t % (activa(j, fusiones[3]) ? 21 : 42) === 0)
    for (const e of objetivos.slice(0, emisores(j, 10))) area(e, 36, 27 * fuerzaEmisor(j, 10), 'fuego');
  for (let i = 0; i < emisores(j, 2); i++)
    if (t % 3 === 0)
      for (const e of cerca(orbita(j, i), activa(j, fusiones[0]) ? 32 : 16))
        herir(e, 18 * fuerzaEmisor(j, 2));
  if (item.pendulo && t % 210 === 0) for (const e of lista) e.hielo = t + 30;
  if (j.roseta || j.prismas) {
    for (let k = 0; k < 12; k++) tiro(j.roseta ? 'hielo' : 'aguja', j, k * 0.5236, 7, 32, 22, 9);
    j.roseta = false;
    j.prismas = false;
  }
  if (item.perla && t % 300 === 0) {
    j.vida = Math.min(j.max, j.vida + 10);
    area(j, 115, 52);
  }
  if (!(j.maldicion > t) && item.elixir && t % 150 === 0) j.vida = Math.min(j.max, j.vida + 3);
  if (item.fenix && t % 60 === 0) {
    const objetivo = primero(j);
    if (objetivo)
      for (let i = -3; i <= 3; i++) tiro('llama', j, angulo(j, objetivo) + i * 0.22, 6, 32, 30, 10);
  }
  if (item.ojo && t % 60 === 0) {
    let inicio = j;
    for (const e of orden(j).slice(0, 5)) {
      fx('rayo', inicio, 0, 10, e);
      herir(e, 44);
      inicio = e;
    }
  }
  if (item.corona && t % 120 === 0) for (const e of orden(j).slice(0, 6)) e.hielo = t + 52;
  if (piezas[1] >= 2 && t % 180 === 0) {
    fx('helada', j, 113, 15);
    for (const e of cerca(j, 113)) e.hielo = t + 45;
  }
  if (piezas[4] >= 2 && t % 450 === 0) {
    j.iman = t + 80;
    if (piezas[4] === 3) j.escudo = Math.min(60, j.escudo + 20);
  }
  if (b[15] && t % 24 === 0) {
    const rafaga = activa(j, fusiones[7]) ? 1 : 0;
    for (let i = 0; i < emisores(j, 15); i++) {
      const origen = centinela(j, i);
      const blanco = primero(origen);
      if (blanco)
        for (let k = -rafaga; k <= rafaga; k++)
          tiro('laser', origen, angulo(origen, blanco) + k * 0.18, 9, 28, 13 * fuerzaEmisor(j, 15), 9, 1);
    }
  }
  if (j.fortuna || item.era112) jugarFortuna(j, area);
  if (item.potencia)
    tecnicas(j, dir, {
      orden,
      cerca,
      herir,
      tiro,
      espiritu,
      area,
      zona,
      fx,
      mover,
      angulo,
      punto,
      distancia,
    });
  if (j.runas.length || j.bonos.length)
    activarRunas(j, { orden, area, herir, tiro, espiritu, fx, mover, angulo, punto, distancia });
  if (nuevo) disparar(j, { orden, tiro, area, cerca, herir, angulo, punto, fx, mover });
  for (const z of j.zonas) {
    const edad = t - z.inicio;
    switch (z.tipo) {
      case 'corte': {
        const dx = j.x - z.x,
          dy = j.y - z.y;
        if (
          t === z.fin &&
          Math.abs(-dx * Math.sin(z.a) + dy * Math.cos(z.a)) < 14 &&
          Math.abs(dx * Math.cos(z.a) + dy * Math.sin(z.a)) < 205
        )
          sufrir(26 + (z.extra || 0) + (z.refuerzos || 0) * 2, 'corte');
        break;
      }
      case 'raices':
        if (edad % 8 === 0)
          for (const e of cerca(z, z.r)) {
            e.hielo = t + 10;
            herir(e, 10);
          }
        break;
      case 'riesgo':
        if (
          z.fuerza &&
          !j.rodar &&
          !(j.nube > t) &&
          t < z.fin &&
          edad > 7 &&
          distancia(j, z) < (z.r + 18) ** 2 &&
          distancia(j, z) > 4
        ) {
          mover(j, j, punto(j, angulo(j, z), 1.14 * z.fuerza));
        }
        if (t === z.fin) {
          if (z.volcan) {
            fx('fuego', z, z.r, 18);
            for (const e of cerca(z, z.r)) if (!e.vuela) herir(e, 140 + 8 * j.nivel);
            j.activacion = t;
          }
          fx('peligro', z, z.r, 12);
          if (distancia(j, z) < z.r ** 2) {
            if (z.cerco) sufrir(Math.ceil(j.max * (0.12 + 0.08 * z.cerco)) + 8, 'cerco');
            else sufrir(18 + (z.extra || 0), z.volcan ? 'volcan' : 'explosion');
          }
        }
        break;
      case 'negro':
      case 'pozo':
        for (const e of cerca(z, z.r)) {
          if (distancia(e, z) > 9)
            mover(j, e, punto(e, angulo(e, z), e.tipo === 3 ? 0.38 : z.tipo === 'pozo' ? 1.6 : 4));
          if (edad % 10 === 0) herir(e, 10);
        }
        if (t === z.fin) area(z, z.r, z.tipo === 'pozo' ? 18 : 125);
        break;
      case 'fision':
      case 'mina':
        if (t === z.fin || (z.tipo === 'mina' && edad > 7 && distancia(j, z) > 42 ** 2)) {
          area(z, z.r, 25, 'cristal');
          zona('radio', z, z.r * 0.76, 93);
          z.fin = t;
        }
        break;
      case 'llamas':
        if (edad % 8 === 0) area(z, 21, 9, 'fuego');
        break;
      case 'nube':
        if (edad % 10 === 0) for (const e of cerca(z, z.r)) {
          e.veneno = t + 60;
          if (z.aspid) e.lento = Math.max(e.lento || 0, t + 22);
        }
        break;
      case 'radio':
        if (edad % 12 === 0)
          for (const e of cerca(z, z.r)) {
            e.dosis = Math.min(8, (e.dosis || 0) + 1);
            herir(e, 3 + e.dosis);
          }
        break;
      case 'bobina':
        if (edad % 10 === 0)
          for (const e of orden(z)
            .filter((e) => distancia(z, e) < z.r * z.r)
            .slice(0, 3)) {
            fx('rayo', z, 0, 7, e);
            herir(e, 22);
          }
        break;
      case 'musica':
        if (edad % 15 === 0 && edad < 120) area(j, z.r, 25, 'musica');
        break;
      case 'cruz':
        if (edad % 9 === 0)
          for (const e of cerca(z, z.r))
            if (Math.min(Math.abs(z.x - e.x), Math.abs(z.y - e.y)) < 28) herir(e, 35);
    }
  }
  j.zonas = j.zonas.filter((z) => z.fin > t);
  for (const e of lista) {
    if (e.hp <= 0) continue;
    if (e.ardor > t && t % 10 === 0) herir(e, 9);
    if (e.veneno > t && t % (piezas[2] === 3 ? 3 : 9) === 0) herir(e, 7);
    if (e.hp <= 0) continue;
    if (nuevo && e.tipo === 3 && e.hp < e.max * 0.5 && !e.furia) {
      e.furia = true;
      e.v *= 1.3;
      e.barrera = 3;
      if (m === 0)
        for (const ang of [0, Math.PI / 2])
          j.zonas.push({ tipo: 'corte', x: j.x, y: j.y, a: ang, inicio: t, fin: t + 37 });
      if (m === 1) aparece(2, angulo(j, e) + Math.PI, 126, 7);
      if (m === 2) for (let k = -2; k <= 2; k++) zona('riesgo', punto(j, 1.57, 34 * k), 21, 39 + 6 * k);
      for (let k = 0; k < 6; k++) zona('riesgo', punto(j, k * 1.047, 68), 21, 35 + k * 3);
      mensaje(j, '¡Furia! ' + guardianes[m]);
    }
    if (piezas[15] >= 2 && e.veneno > t) e.lento = t + 2;
    // Atraviesan el margen de aparición deprisa, pero no ganan
    // velocidad otra vez cuando el héroe se aleja.
    const destacado = j.version >= 9 && (e.tipo === 3 || e.mini);
    if (e.aproxima && distancia(e, j) < (destacado ? 165 : 195) ** 2) e.aproxima = false;
    // Recuperan distancia al quedar atrás, pero frenan antes del contacto.
    const persigue = j.version >= 12 && destacado && !e.aproxima;
    const persecucion = persigue ? Math.max(0, Math.min(1, (Math.sqrt(distancia(e, j)) - 80) / 80)) : 0;
    const entradaRapida = e.aproxima ? (destacado ? 3.5 : 2.35) : 1 + 1.8 * persecucion;
    if (e.horda && t % 600 >= 480) {
      e.hp = 0;
      continue;
    }
    if (j.version >= 12 && destacado && e.hielo > t) {
      // La congelación ralentiza a los mandos sin inmovilizarlos indefinidamente.
      e.lento = Math.max(e.lento || 0, e.hielo);
      e.hielo = 0;
    }
    if (e.hielo > t) continue;
    // El primer contacto enseña a moverse antes de superponer habilidades.
    const tecnicasActivas = !primera || t >= 450 || e.mini || e.tipo === 3;
    if (tecnicasActivas && !e.horda && e.especie >= 10)
      guion(j, e, { tiro, zona, fx, aparece, punto, angulo, distancia, mover });
    if (tecnicasActivas && ((e.especie >= 4 && e.especie < 10) || e.marca >= 0))
      especialista(j, e, { tiro, zona, fx, aparece, punto, angulo, distancia });
    const d = distancia(e, j);
    if (e.horda) {
      const fase = t % 600;

      // Escalonar la búsqueda de caminos sin omitir la colisión con el terreno.
      if (e.guia === undefined || (t + Math.floor(e.id * 113)) % 5 === 0)
        e.guia = rumboEnemigo(j, e, angulo(e, j));
      const grupo = j.rejilla?.celdas.get(e.celda);
      const ocupacion = grupo?.length || 0;
      const huida = fase >= 360;
      let dir = huida ? angulo(e, j) + Math.PI : e.guia;
      if (!huida && ocupacion > 4) {
        const otro = grupo[(e.indice + 1 + (t % 3)) % ocupacion];
        const dx = e.x - otro.x,
          dy = e.y - otro.y;
        if (dx * dx + dy * dy < 196) dir = Math.atan2(Math.sin(dir) + dy * 0.22, Math.cos(dir) + dx * 0.22);
      }
      // La infantería ligera emplea la misma navegación que la horda.
      // Los alados zigzaguean y los corredores aceleran en el último tramo.
      if (e.especie >= 10 && e.vuela && !huida) dir += 0.45 * Math.sin(t * 0.17 + e.id);
      const carrera = e.especie >= 10 && !e.vuela && d < 90 ** 2 ? 1.26 : 1;
      const v = huida
        ? 3.6
        : carrera * entradaRapida * e.v * (e.lento > t ? 0.7 : 1) * Math.min(1, 7 / Math.max(1, ocupacion));
      // La tropa no carga. Si avanza menos de tres unidades basta el
      // mismo barrido horizontal y vertical de mover, sin crear otro punto.
      if (libre && v <= 3) {
        const x = e.x + Math.cos(dir) * v,
          y = e.y + Math.sin(dir) * v;
        if (e.vuela || baldosa(x, e.y, j.terreno)) e.x = x;
        if (e.vuela || baldosa(e.x, y, j.terreno)) e.y = y;
        j.rejilla?.mover(e);
      } else mover(j, e, punto(e, dir, v));
      if (!huida && d < (e.radio + 5) ** 2) sufrir(8);
      continue;
    }
    const a = angulo(e, j);
    let rumbo = rumboEnemigo(j, e, a);
    if (nuevo && e.especie === 0) {
      const fase = (t + Math.floor(e.id * 37)) % 135;
      if (!m && dir && d < 101 ** 2 && d > 27 ** 2) {
        const meta = punto(j, ((dir - 1) * Math.PI) / 8, 26);
        if (baldosa(meta.x, meta.y, j.terreno) && baldosa((j.x + e.x) / 2, (j.y + e.y) / 2, j.terreno))
          rumbo = angulo(e, meta);
      }
      if (m === 1 && fase === 0 && d < 84 ** 2) {
        e.barrera = 1;
        e.plantado = t + 19;
      }
      if (m === 2 && fase === 0 && d < 62 ** 2) {
        zona('riesgo', e, 40, 27);
        e.plantado = t + 27;
      }
      if (e.plantado > t) continue;
    }
    if (e.especie >= 34 && e.plantado > t) continue;
    if (e.especie === 5 && !m && d < 92 ** 2) rumbo = a + Math.PI / 2;
    if (e.especie === 5 && m === 2 && d < 12 ** 2 && j.inv <= 0) e.hp = Math.min(e.max, e.hp + 15);
    if (
      nuevo &&
      (e.tipo === 3 || (tecnicasActivas && t > 105 && e.tipo === 1 && e.variante)) &&
      !e.carrera &&
      d < 160 ** 2 &&
      t >= (e.descanso || 0)
    ) {
      e.carrera = t + 24;
      e.angulo = a;
      e.descanso = t + 105;
    }
    if (e.carrera) {
      if (t < e.carrera) continue;
      mover(j, e, punto(e, e.angulo, 7));
      if (t - e.carrera > 19) e.carrera = 0;
    } else if (!nuevo && d > 285 ** 2) Object.assign(e, punto(j, a, 210));
    else if (e.tipo !== 2 || d > 105 ** 2)
      mover(
        j,
        e,
        punto(
          e,
          (nuevo ? rumbo : a) + (e.tipo === 1 ? (nuevo ? 0.27 : 0.52) * Math.sin(t * 0.15 + e.id) : 0),
          entradaRapida * (e.lento > t ? e.v * 0.7 : e.prisa > t ? e.v * 1.45 : e.v),
        ),
      );
    if (
      (!primera || t >= pasoMini) &&
      !(e.especie >= 4) &&
      e.tipo === 2 &&
      (t + Math.floor(e.id)) % 90 === 0
    ) {
      if (nuevo && m === 1) zona('riesgo', j, 26, 39);
      else if (nuevo && m === 2) for (const q of [-0.21, 0, 0.21]) tiro('mal', e, a + q, 2.25, 91, 11, 7);
      else tiro('mal', e, a, 2.5, 112, 12, 8);
    }
    if (nuevo && e.tipo === 3) {
      if (e.furia && t % 171 === 0) {
        if (!m)
          for (const ang of [a - 0.72, a + 0.72])
            j.zonas.push({ tipo: 'corte', x: j.x, y: j.y, a: ang, inicio: t, fin: t + 42 });
        if (m === 1) {
          e.barrera = 3;
          aparece(2, a, 158, 7);
        }
        if (m === 2)
          for (let k = 0; k < 6; k++) zona('riesgo', punto(j, a + 1.571, (k - 2.5) * 43), 24, 30 + 5 * k);
      }
      if (m === 1 && t % 115 === 0)
        for (let i = 0; i < 5; i++) zona('riesgo', punto(e, a, i * 32), 20, 29 + i * 5);
      if (m === 2 && t % 100 === 0)
        for (let i = 0; i < 4; i++) zona('riesgo', punto(j, i * 1.571, 32), 23, 39 + i * 6);
      if (m === 0 && t % 121 === 0)
        j.zonas.push({ tipo: 'corte', x: j.x, y: j.y, a, inicio: t, fin: t + 34 });
    }
    if (e.tipo === 3 && t % (j.version >= 12 ? [42, 29, 22] : [51, 33, 24])[m] === 0) {
      // Luna dispara en círculo, Jade rota sus aspas y Ceniza apunta en abanico.
      const n = [10, 6, 5][m];
      for (let i = 0; i < n; i++)
        tiro(
          'mal',
          e,
          m === 2 ? a + (i - 2) * 0.24 : (m === 1 ? t * 0.022 : a) + (i * 6.283) / n,
          (j.version >= 12 ? [2.48, 2.6, 2.97] : [1.86, 2, 2.3])[m],
          115,
          j.version >= 12 ? 20 : 15,
          8,
        );
    }
    if (nuevo && m === 2 && e.especie === 1 && e.carrera && t >= e.carrera && t % 6 === 0)
      zona('riesgo', e, 13, 26);
    if (tecnicasActivas && nuevo && m === 1 && e.especie === 1 && t % 121 === 0 && d < 125 ** 2)
      zona('riesgo', j, 14, 31);
    if (d < (e.radio ? e.radio + 5 : e.tipo === 3 ? 19 : 12) ** 2)
      sufrir(
        e.tipo === 3
          ? nuevo
            ? 32
            : 26
          : (niveles[e.rango]?.contacto ?? (nuevo ? 16 : 13)) + (e.carrera ? 5 : 0),
        e.carrera ? 'carga' : 'contacto',
      );
  }
  for (const p of j.tiros) {
    if (p.d <= 0) continue;
    p.d--;
    if (p.tipo === 'mal' && p.forma) {
      const edad = 95 - p.d;
      p.a = trayectoria(p, j, edad);
      if (p.forma === 'divide' && edad === p.cambio) {
        for (let k = 0; k < p.fragmentos; k++) tiro('mal', p, abanico(p, k), esquirla.v, 52, p.n, esquirla.r);
        p.d = 0;
        fx('peligro', p, 13, 7);
        continue;
      }
    }
    if (p.tipo === 'anima') {
      if (!p.blanco || p.blanco.hp <= 0) p.blanco = primero(p);
      if (p.blanco) p.a = angulo(p, p.blanco);
    }
    if (p.tipo === 'luna' && p.d < 27) {
      p.a = angulo(p, j);
      p.v = 7;
      if (p.d === 26) p.tocados = [];
    }
    Object.assign(p, punto(p, p.a, p.v));
    if (p.tipo === 'mal') {
      if (item.s0 && j.rodar && distancia(j, p) <= 30 ** 2) {
        p.tipo = 'laser';
        p.a += Math.PI;
        p.d = 38;
        p.n *= 3;
        p.v = 7;
        p.lim = 2;
        continue;
      }
      if (distancia(j, p) < p.r * p.r) {
        sufrir(p.n, p.salva ? 'salva' : 'proyectil');
        p.d = 0;
      }
    } else
      for (const e of cerca(
        p,
        p.r * (1 + radioExtra * 0.18 + (item.s2 ? 0.12 : 0) + (item.era103 ? 0.9 : 0)),
        masivo,
      )) {
        if (p.tocados.includes(e)) continue;
        if (p.tipo === 'llama' && item.era38) e.ardor = t + 60;
        if (p.tipo === 'toxico') e.veneno = t + 60;
        if (p.tipo === 'hielo') e.hielo = t + 30;
        // El arco premia la distancia recorrida hasta el impacto real.
        herir(e, p.arco ? p.n + Math.sqrt(distancia(p.arco, e)) * 0.18 : p.n);
        p.tocados.push(e);
        if (!--p.lim) {
          p.d = 0;
          break;
        }
      }
  }
  if (j.vida > vidaInicial && piezas[13] >= 2)
    area(j, piezas[13] === 3 ? 120 : 75, piezas[13] === 3 ? j.max * 0.55 : 35, 'pulso');
  for (const p of explosiones) area(p, p === j ? 85 : 48, 25, 'fuego');
  j.tiros = j.tiros.filter((p) => p.d > 0);
  j.enemigos = lista.filter(
    (e) =>
      e.hp > 0 &&
      (!nuevo || e.tipo === 3 || e.mini || e.caceria || distancia(e, j) < (j.version >= 8 ? 1050 : 640) ** 2),
  );
  j.gemas = j.gemas.filter((g) => {
    const d = distancia(g, j);
    if (d < 11 ** 2) {
      j.gemasTotales++;
      if (item.era21 && j.gemasTotales % 6 === 0) j.xp++;
      if (item.era25) {
        j.mediaXP = (j.mediaXP || 0) + g.n;
        j.xp += Math.floor(j.mediaXP / 2);
        j.mediaXP %= 2;
      }
      if (item.era48 && j.gemasTotales % 8 === 0) j.cuervo = true;
      if (item.era70 && (j.version >= 8 ? crecimiento(j, 'laurel', 20) : j.gemasTotales % 20 === 0)) {
        j.max += 4;
        if (!(j.maldicion > t)) j.vida += 4;
      }
      if (item.prisma && j.gemasTotales % 15 === 0) j.prismas = true;
      if (infinito && b[5] > 14) {
        j.xpIman = (j.xpIman || 0) + g.n * (b[5] - 14);
        j.xp += Math.floor(j.xpIman / 20);
        j.xpIman %= 20;
      }
      if (b[12]) {
        j.bonoXP = (j.bonoXP || 0) + g.n * b[12];
        j.xp += Math.floor(j.bonoXP / 10);
        j.bonoXP %= 10;
      }
      j.xp += g.n * (piezas[9] >= 2 && g.n > 1 ? 2 : 1) + (item.cuarzo && j.gemasTotales % 4 === 0 ? 1 : 0);
      return false;
    }
    if (
      j.iman > t ||
      d < ((h === 4 || h === 7 ? 72 : 40) + 22 * b[5] + (item.era87 ? 32 : 0)) ** 2 * (item.era23 ? 4 : 1)
    )
      Object.assign(g, punto(g, angulo(g, j), item.lupa ? 14 : 7));
    return d < 390 ** 2;
  });
  if (j.regiones && j.vida > 0) {
    avanzar(j, antes, fx);
    if (j.conquista === t)
      mensaje(
        j,
        '+1 ' + mejoras[j.premio][0] + (j.renovacion ? ' · Tesoro de expedición' : ' · Reto superado'),
        95,
      );
  }
  // Desde v8 la resurrección es una carga compartida entre todas las fuentes.
  const puedeRevivir = j.version < 8 || !j.resurreccion;
  if (j.vida <= 0 && puedeRevivir && item.era110) {
    j.resurreccion = t;
    j.euridice = t;
    j.vida = j.max;
    j.inv = 90;
    j.tiros = j.tiros.filter((p) => p.tipo !== 'mal');
    for (const e of j.enemigos) e.hielo = Math.max(e.hielo || 0, t + 90);
    fx('poder', j, 180, 26);
    return;
  }
  if (j.vida <= 0 && puedeRevivir && item.era29 && !j.anj) {
    j.anj = true;
    j.resurreccion = t;
    j.vida = Math.ceil(j.max * 0.8);
    j.carga = 100;
    j.inv = 90;
    fx('poder', j, 144, 21);
  }
  if (j.vida <= 0 && puedeRevivir && !j.revivio && activa(j, fusiones[5])) {
    j.revivio = true;
    j.resurreccion = t;
    j.vida = Math.ceil(j.max / 2);
    j.inv = 75;
    fx('poder', j, 140, 25);
  }
  if (j.vida <= 0 && puedeRevivir && !j.sombra && piezas[5] === 3) {
    j.sombra = true;
    j.resurreccion = t;
    j.vida = j.max;
    j.inv = 90;
    fx('poder', j, 140, 25);
  }
  if (j.vida <= 0 || (!nuevo && t === turnoFinal)) j.fin = true;
  else if (
    j.xp >= j.meta &&
    (!nuevo || j.t - (j.ultimaEleccion ?? (j.version >= 8 ? 0 : -150)) >= intervaloNivel(j))
  ) {
    j.xp -= j.meta;
    j.nivel++;
    if (item.era24 && j.nivel % 5 === 0) j.dados = Math.min(5, j.dados + 1);
    if (item.era26) j.carga = 100;
    j.vida = Math.min(
      j.max,
      j.vida + (j.version >= 8 && j.nivel <= 8 ? 7 : 0) + (item.era26 ? 20 : 0) + (item.era45 ? 7 : 0),
    );
    j.escudo = Math.min(60, j.escudo + (item.era73 ? 50 : 0) + (item.era96 ? 5 : 0));
    j.meta =
      j.version >= 8
        ? costeNivel(j.nivel)
        : infinito
          ? metaNivel(j.nivel)
          : 3 + j.nivel * 3 + Math.floor(Math.max(0, j.nivel - 7) ** 2 * 0.49);
    const bolsa = mejoras
      .map((_, i) => i)
      .filter(
        (i) => infinito || ((nuevo || i < 12) && b[i] < [9, 7, 5, 4, 6, 4, 5, 5, 6, 4, 5, 5, 4, 5, 4, 3][i]),
      );
    if (bolsa.length >= (nuevo ? 1 : 3))
      j.opciones = Array.from(
        { length: Math.min(3, bolsa.length) },
        () => bolsa.splice(Math.floor(azar() * bolsa.length), 1)[0],
      );
  }
  if (nuevo && !j.fin && !j.opciones) {
    if (t >= j.proximaRuna + 1350) j.proximaRuna = t + 1350;
    if (t >= j.proximaRuna) ofrecerRunas(j);
    else explorar(j, fx);
  }
}
