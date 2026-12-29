import { calendario } from './progresion.mjs';
import { inicioExclusivos, escaparate, rondaTienda, anteriores, precios, suministros } from './mercado.mjs';
import { girando } from './fortuna.mjs';
import { linajes, piezasNuevas, clave as codigo, preparar } from './reliquias.mjs';
import { portales } from './costas.mjs';
import { runa } from './runas.mjs';
import { baldosa, tierra } from './mundo.mjs';
import { armas, conquista } from './arsenal.mjs';
// El botín usa su propia secuencia. Cambiar la frecuencia de un ataque no
// desplaza todos los cofres del mapa. Solo las elecciones consumen la oferta.
export const familias = [
  [
    'Brasas',
    '#ff9161',
    'Cada 12 bajas, una explosión a tu alrededor.',
    'La explosión también repite en el enemigo más cercano.',
  ],
  [
    'Escarcha',
    '#79e4ff',
    'Cada 6 s congelas a los enemigos cercanos.',
    'Los congelados reciben el doble de daño.',
  ],
  [
    'Jade',
    '#98ed78',
    'El veneno se propaga hasta el doble de distancia.',
    'El veneno golpea tres veces más seguido.',
  ],
  ['Tempestad', '#be9cff', 'Los críticos cargan tu especial.', 'Cada especial dispara 12 rayos radiales.'],
  ['Alba', '#ffd85d', 'Recoges todos los cristales cada 15 s.', 'El imán también te da 20 de escudo.'],
  [
    'Umbría',
    '#ff8db6',
    'Al recibir un golpe, desaparecen las balas próximas.',
    'Una vez por partida, evita la muerte y recupera toda la vida.',
  ],
  ['Acero', '#bacbea', 'Cada secundaria te otorga 4 de escudo.', 'Tus secundarias infligen daño triple.'],
  [
    'Marea',
    '#77edda',
    'Recupera 2 PV por segundo en los puentes.',
    'Las secundarias vuelven a estar listas al entrar en un puente.',
  ],
  ['Caza', '#ffad77', '+50% de daño contra guardianes.', 'Cada guardián derrotado aumenta tu daño un 12%.'],
  [
    'Prisma',
    '#fba3ff',
    'Las gemas grandes otorgan el doble de experiencia.',
    'Al subir de nivel lanzas un círculo de hielo.',
  ],
  ['Relojería', '#fbce79', 'Recupera la secundaria un 25% antes.', 'Cada secundaria carga un 18% de poder.'],
  ['Vacío', '#c6abff', 'El especial atrae todas las gemas.', 'Al usar tu poder estalla un agujero negro.'],
  ['Pacto', '#ffae66', 'Cada 30 bajas ganas un dado (máx. 5).', 'Cada dado guardado aporta un 8% de daño.'],
  [
    'Vitalidad',
    '#fb6899',
    'Cada vez que te curas, causas una onda de daño.',
    'La onda alcanza más lejos y escala con tu vida máxima.',
  ],
  [
    'Mensajeros',
    '#b9f6ff',
    'Los proyectiles perforan un cuerpo más.',
    'Cada baja libera un espíritu perseguidor.',
  ],
  ['Alquimia', '#92eec8', 'El veneno también ralentiza.', 'Los enemigos envenenados estallan al morir.'],
];
export const rarezas = ['Común', 'Raro', 'Épico', 'Mítico', 'Legendario'];
export const tonos = ['#dbdef4', '#6bc5ff', '#db96ff', '#ff7d93', '#ffd65d'];
export function rareza(id) {
  if (id >= 48) return piezasNuevas[id - 48][1];
  return id % 3 === 0 ? 0 : id % 3 === 1 ? (id % 2 === 1 ? 1 : 2) : [4, 3, 3, 4][Math.floor(id / 3) % 4];
}
export const probabilidad = (j) => Math.min(1, 0.03 + j.mod[13] * 0.01 + (j.efectosDe.era107 ? 0.1 : 0));

// En orden de familia, de común a legendaria. Las claves son estables en la repetición.
export const reliquias = [
  ['Ascua del mono', '+35% de daño contra enemigos con la vida llena.', 'ascua'],
  ['Pólvora del cráter', 'Cada sexta baja estalla y daña al grupo.', 'polvora'],
  ['Fénix del horno', 'Invoca un abanico de fuego cada 2 s.', 'fenix'],
  ['Copo de Tomoe', 'Tus golpes frenan al enemigo un 30% durante 1 s.', 'copo'],
  ['Espejo del vado', 'Al recibir daño devuelves una ráfaga de hielo.', 'espejo'],
  ['Corona del ciervo', 'Cada 4 s congela a los seis enemigos más próximos.', 'corona'],
  ['Espina del Nilo', 'Cada tercer impacto envenena a la presa.', 'espina'],
  ['Elixir de la cobra', 'Recuperas 3 de vida cada 5 s.', 'elixir'],
  ['Mandrágora de jade', 'Deja nubes de veneno al caminar.', 'raiz'],
  ['Pluma de arco', 'Cada 5 s de movimiento ganas 1 s de invulnerabilidad.', 'pluma'],
  ['Diapasón de Tesla', 'Cada quinto ataque se repite de inmediato.', 'eco'],
  ['Ojo de la tormenta', 'Un relámpago une hasta cinco enemigos cada 2 s.', 'ojo'],
  ['Doblón del Alba', 'Las cajas dan el doble de oro. +25 de oro ahora.', 'doblon'],
  ['Astrolabio real', 'Cada nivel te da 10 de escudo.', 'astro'],
  ['Sol de Alejandría', '+1% de daño por cada 3 de oro, hasta +75%.', 'sol'],
  ['Colmillo del velo', '+50% de daño si tienes menos de media vida.', 'colmillo'],
  ['Máscara de Juana', 'Sacrifica 15 de vida al equiparla. +40% de daño.', 'mascara'],
  ['Guadaña sin luna', 'Ejecuta a los enemigos por debajo del 25% de vida.', 'hoz'],
  ['Cota de Orleans', 'Recibes 3 puntos menos de daño por golpe.', 'cota'],
  ['Espuelas de lava', 'Tu secundaria deja una estela de fuego.', 'espuelas'],
  ['Yunque de Juana', 'Duplica el daño de la secundaria. Cada mejora de arma añade un atributo.', 'yunque'],
  ['Botas del vado', 'Corre el doble de rápido en puentes.', 'botas'],
  ['Concha del delta', 'Mientras corres reduces el daño un 20%.', 'concha'],
  ['Perla de Tomoe', 'Cada 10 s, cura 10 y lanza una onda.', 'perla'],
  ['Flecha del monte', '+30% de daño a más de 85 pasos.', 'flecha'],
  ['Garra del rey', '+40% de daño a menos de 45 pasos.', 'garra'],
  ['Trofeo de Wukong', 'Cada guardián entrega 20 PV máximos más.', 'trofeo'],
  ['Cristal de radio', 'Cada 4 cristales recogidos, uno extra de experiencia.', 'cuarzo'],
  ['Lupa de Curie', 'Cada gema atraída alcanza el doble de velocidad.', 'lupa'],
  ['Prisma de tres eras', 'Cada 15 gemas lanza un anillo de agujas.', 'prisma'],
  ['Rueda de Viena', 'Los dados también te curan 12 PV al usarlos.', 'rueda'],
  ['Péndulo de Mozart', 'Cada 7 s detiene a los enemigos durante 1 s.', 'pendulo'],
  ['Compás detenido', 'Cada 20 bajas reduce 1 s la espera de tu secundaria.', 'reloj'],
  ['Ónix del pliegue', 'Los críticos ralentizan al objetivo durante 2 s.', 'onix'],
  ['Portal de Einstein', 'La secundaria absorbe las balas cercanas.', 'portal'],
  ['Sol del vacío', 'El poder da 2 s de invulnerabilidad extra.', 'eclipse'],
  ['Sandalias de cobre', 'Cada 6 s en movimiento ganas 5 de oro.', 'sandalias'],
  ['Pacto de Tesla', 'Gasta 1 de oro por segundo para causar un 30% más de daño.', 'contrato'],
  ['Tambor del trueno', 'Atrae élites cada 5 s. Cada una deja 4 de oro extra.', 'tambor'],
  ['Amuleto del loto', '+30 de vida máxima y cura 30 al equiparlo.', 'vital'],
  [
    'Balanza de Curie',
    'Cada 10 PV máximos aportan un 2% de daño. Pasados 300 PV, el bono crece más despacio.',
    'balanza',
  ],
  ['Cáliz del jardín', 'Cada 8 s recuperas el 10% de tu vida máxima.', 'caliz'],
  ['Carcaj del réquiem', 'Cada 3 ataques lanzas 5 agujas al frente.', 'carcaj'],
  ['Cometa de Viena', 'Al usar la secundaria lanzas dos espíritus perseguidores.', 'papel'],
  ['Linterna de almas', 'Cada 5 bajas nace un espíritu perseguidor.', 'linterna'],
  ['Aguijón del ayer', 'Los críticos aplican veneno durante 3 s.', 'aguijon'],
  ['Vial de dos eras', 'Cada 4 s envenenas a los enemigos más cercanos.', 'vial'],
  ['Catalizador doble', '+60% de daño contra enemigos envenenados.', 'catalizador'],
];
export const bonos = (i) => [(i * 17 + 2) % 156, (i * 17 + 57) % 156];
for (const [i, [nombre]] of linajes.entries()) {
  const [par, trio] = bonos(i);
  familias.push([
    nombre,
    ['#84e8fa', '#fcce73', '#f692b9', '#d6a6ff', '#a0eb88'][i % 5],
    runa(par)[1],
    runa(trio)[1],
  ]);
}
for (const [id, [nombre, , desc, coste]] of piezasNuevas.entries())
  reliquias.push([nombre, desc, codigo(id), coste]);
// Un sello por pieza. No se repiten en la mochila.
export const sellos = [
  ['Azogue', 'Devuelve balas al usar la secundaria', '#85e7ff'],
  ['Filo', '+8% daño', '#ff8f7a'],
  ['Cúpula', '+12% radio de área', '#ffdc88'],
  ['Cadencia', '+10% velocidad de ataque', '#83efad'],
  ['Diana', '+6% crítico', '#f78cd9'],
  ['Ímpetu', 'Tu secundaria recarga un 8% de poder', '#e4a1fd'],
  ['Bastión', '+4 escudo cada 12 bajas, cada 0,8 s como máximo', '#a8bcff'],
  ['Eco', 'Un espíritu cada 4 ataques', '#86f7ea'],
  ['Hielo', 'Cada 8º golpe congela 1 s', '#a1ebff'],
  ['Gong', 'Tu secundaria aturde en 50 pasos', '#ffd581'],
  ['Saqueo', '+2 de oro por caja', '#ffb759'],
  ['Viento', '−0,3 s entre secundarias', '#a4ffbc'],
];
function grabar(j, p) {
  const libres = sellos.map((_, i) => i).filter((i) => !j.sellos.includes(i));
  // Solo una carta se equipa. Al quedar uno o dos sellos, varias
  // candidatas pueden ofrecer el mismo sin repetirlo en la mochila.
  const reserva = libres.slice();
  p.sellos = p.cartas.map(() => {
    if (!reserva.length) return null;
    if (!libres.length) libres.push(...reserva);
    return libres.splice(Math.floor(j.suerte() * libres.length), 1)[0];
  });
}
// Solo para reproducir partidas grabadas antes de v9.
export const capacidadClasica = 8;
export const favores = [
  ['Desafío', 'Invoca 15 s de refuerzos de élite. Más peligro, más bajas.', 'desafio', '#ff756d'],
  ['Bastión', 'Recupera 30 PV y gana 40 de escudo.', 'bastion', '#74eaff'],
  ['Sobrecarga', 'Recarga tu poder y duplica tu frecuencia de ataque durante 15 s.', 'sobrecarga', '#ffc563'],
];
export const sucesos = [
  ['Fiebre de oro', 'Cada baja entrega oro'],
  ['Emboscada', 'Una corona de velocistas'],
  ['Cacería', 'Aparecen tiradores de élite'],
  ['Lluvia de cajas', 'Busca los suministros cercanos'],
];
export function iniciarBotin(semilla) {
  let s = semilla ^ 0x51ed909;
  const azar = () => (s = (Math.imul(22695477, s) + 1) >>> 0) / 4294967296;
  const rumbo = azar() * Math.PI * 2;
  return {
    suerte: azar,
    oro: 0,
    dados: 2,
    compras: 0,
    pasosBotin: 0,
    gemasTotales: 0,
    jefes: 0,
    impactos: 0,
    equipo: [],
    sellos: [],
    bonos: [],
    efectosDe: {},
    piezas: Array(familias.length).fill(0),
    sucesos: [],
    lugares: [
      {
        tipo: 'forja',
        x: Math.round(Math.cos(rumbo + 2.51) * 93),
        y: Math.round(Math.sin(rumbo + 2.51) * 93),
      },
      { tipo: 'regalo', x: Math.round(Math.cos(rumbo) * 76), y: Math.round(Math.sin(rumbo) * 76) },
    ],
    inicio: s,
    rumboInicial: rumbo,
  };
}
export const usaLlave = (j, tipo) => j.llaves > 0 && (tipo === 'cofre' || tipo === 'arca');
export const precio = (j, tipo) =>
  usaLlave(j, tipo)
    ? 0
    : Math.ceil(
        (j.version >= 9
          ? tipo === 'cofre'
            ? Math.min(24, 8 + 2 * j.compras)
            : tipo === 'arca'
              ? Math.min(38, 16 + 3 * j.compras)
              : 0
          : tipo === 'cofre'
            ? 12 + 15 * j.compras
            : tipo === 'arca'
              ? 26 + 20 * j.compras
              : 0) *
          (j.efectosDe.era43 ? 1.6 : 1) *
          (j.efectosDe.era44 ? 0.5 : 1),
      );
export const sacrificio = (j) => Math.ceil(j.max * 0.18);
export const disponible = (j, p) =>
  p.tipo === 'mercader'
    ? p.venta !== rondaTienda(j)
    : p.tipo === 'maquina'
      ? !girando(j)
      : p.tipo === 'caja' ||
        p.tipo === 'desafio' ||
        p.tipo === 'forja' ||
        (!(j.descanso > j.t) && (p.tipo === 'altar' ? j.vida > sacrificio(j) : j.oro >= precio(j, p.tipo)));
export function mensaje(j, texto, duracion = 54) {
  j.anuncio = texto;
  j.hasta = j.t + duracion;
}
// Solo se renueva el equipo recogido al cambiar de ciclo. Las ofertas descartadas se conservan.
function descubrir(j) {
  const ciclo = Math.floor(j.t / 2700);
  if (j.cicloBotin === ciclo) return;
  if (j.cicloBotin === undefined) {
    for (const p of j.lugares) Object.assign(p, tierra(p, j.terreno ?? j.m));
  }
  j.cicloBotin = ciclo;
  const borde = j.regiones ? 12 : 7;
  for (let x = -borde; x <= borde; x++)
    for (let y = -borde; y <= borde; y++) {
      let s = j.inicio ^ Math.imul(x, 73856093) ^ Math.imul(y, 19349663);
      const azar = () => {
        s = Math.imul(s ^ (s >>> 16), 0x7feb352d);
        s = Math.imul(s ^ (s >>> 15), 0x846ca68b);
        return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
      };
      const agregar = (k, tipo, a, b) => {
        const clave = x + ',' + y + ',' + k;
        a = Math.round(a);
        b = Math.round(b);
        if (
          baldosa(a, b, j.terreno ?? j.m) !== 1 ||
          (j.version >= 7 && !j.m && portales.some((p) => (p.x - a) ** 2 + (p.y - b) ** 2 < 88 ** 2)) ||
          j.regiones?.some((p) => (a - p.x) ** 2 + (b - p.y) ** 2 < 164 ** 2) ||
          j.hitos?.some((p) => (a - p.x) ** 2 + (b - p.y) ** 2 < 42 ** 2)
        )
          return;
        if (!j.lugares.some((p) => p.clave === clave))
          j.lugares.push({
            tipo,
            clave,
            x: a,
            y: b,
          });
      };
      const n = azar();
      if (x || y)
        agregar(
          0,
          n < 0.21
            ? 'forja'
            : n < 0.32
              ? 'desafio'
              : n < 0.44
                ? 'altar'
                : n < 0.54
                  ? 'arca'
                  : j.version >= 8 && n > 0.955
                    ? 'maquina'
                    : j.version >= 8 && n > 0.92
                      ? 'mercader'
                      : j.version >= 9 && n > 0.875
                        ? 'idolo'
                        : 'cofre',
          x * 190 + azar() * 143 - 71,
          y * 190 + azar() * 151 - 75,
        );
      const lado = azar() < 0.5 ? 1 : -1;
      if (!x && !y) agregar(1, 'caja', -Math.sin(j.rumboInicial) * 82, Math.cos(j.rumboInicial) * 82);
      else agregar(1, 'caja', x * 190 + lado * (28 + azar() * 65), y * 190 + azar() * 134 - 67);
    }
  // Dos destinos tempranos sin borrar cofres al reponer el mapa.
  if (j.version >= 8 && ciclo === 0) {
    for (const tipo of ['maquina', 'mercader']) {
      let cerca;
      for (const p of j.lugares) {
        if (p.tipo !== 'cofre' && p.tipo !== tipo) continue;
        if (!cerca || p.x ** 2 + p.y ** 2 < cerca.x ** 2 + cerca.y ** 2) cerca = p;
      }
      if (cerca) cerca.tipo = tipo;
    }
  }
  for (const tipo of ['arca', 'desafio']) {
    for (const lado of [-1, 1]) {
      if (j.lugares.some((p) => p.tipo === tipo && p.x * lado > 0)) continue;
      const p = j.lugares.find((p) => p.tipo === 'cofre' && p.x * lado > 320);
      if (p) p.tipo = tipo;
    }
  }
}
export function quitar(j, p) {
  j.lugares.splice(j.lugares.indexOf(p), 1);
}
const revive = (id) => id === 77 || id === 158;
function admite(j, id) {
  if (id >= inicioExclusivos || (j.version < 9 && j.equipo.includes(id)) || j.vetos?.includes(id))
    return false;
  if (j.version < 8) return id < 156;
  return !revive(id) || !(j.vidaAdquirida || j.resurreccion || j.efectosDe.era29 || j.efectosDe.era110);
}
function gradoCarta(j, n, minimo) {
  const legendaria = probabilidad(j);
  const suerte = j.mod[13] * 0.01;
  // v12 reparte 60/22/10/5/3. Suerte y Delfos quitan primero de común.
  const actual = j.version >= 12;
  const bono = 2 * suerte + (actual && j.efectosDe.era107 ? 0.1 : 0);
  const grado = n < legendaria ? 4
    : n < legendaria + (actual ? 0.05 : 0.07) + suerte ? 3
    : n < (actual ? 0.18 : 0.26) + bono ? 2
    : n < (actual ? 0.4 : 0.55) + bono ? 1 : 0;
  return Math.max(minimo, grado);
}
const garantias = {
  cofre: [1, 0, 0], arca: [2, 1, 0], altar: [1, 0, 0],
  mini: [2, 0, 0], jefe: [3, 0, 0],
};
function sortear(j, p, anteriores = []) {
  const fuente = p.tipo;
  const bolsa = reliquias.map((_, i) => i).filter((i) => admite(j, i));
  const nuevas = bolsa.filter((i) => !anteriores.includes(i));
  const opciones = [];
  for (let k = 0; k < 3 && bolsa.length; k++) {
    const base = nuevas.length ? nuevas : bolsa;
    const n = j.suerte();
    const minimo = j.version >= 12
      ? (p.expedicion && k === 0 ? 4 : garantias[fuente]?.[k] ?? 0)
      : j.version >= 9 && fuente === 'arca'
        ? [2, 1, 1][k]
        : j.version >= 9 && fuente === 'cofre'
          ? [j.compras >= 4 ? 2 : 1, 1, 0][k]
          : k === 0
            ? fuente === 'jefe'
              ? 4
              : fuente === 'mini'
                ? 2
                : ['arca', 'altar'].includes(fuente)
                  ? 1
                  : 0
            : 0;
    const calidad = gradoCarta(j, n, minimo);
    let candidatas = base.filter((i) => rareza(i) === calidad);
    if (!candidatas.length) candidatas = base.filter((i) => rareza(i) >= minimo);
    if (!candidatas.length) candidatas = base;
    // Una posición favorece las familias que empezaste a completar.
    if (k === 2) {
      const afinidad = (j.version >= 12 ? candidatas : base).filter((i) => rareza(i) >= minimo && j.piezas[Math.floor(i / 3)] > 0);
      if (afinidad.length && j.suerte() < 0.67) candidatas = afinidad;
    }
    if (j.version >= 9) {
      const sinEquipar = candidatas.filter((i) => !j.efectosDe[reliquias[i][2]]);
      if (sinEquipar.length) candidatas = sinEquipar;
    }
    const elegido = candidatas[Math.floor(j.suerte() * candidatas.length)];
    opciones.push(elegido);
    bolsa.splice(bolsa.indexOf(elegido), 1);
    if (nuevas.includes(elegido)) nuevas.splice(nuevas.indexOf(elegido), 1);
  }
  return opciones;
}
export function ofrece(j, p) {
  // Se puede haber gastado Renacer tras dejar este cofre pendiente.
  // Conserva las otras opciones y el sello al sustituir una vida ya usada.
  if (j.version >= 8 && j.resurreccion && p.cartas?.some(revive)) {
    const alternativas = reliquias
      .map((_, i) => i)
      .filter((i) => admite(j, i) && rareza(i) === 4 && !p.cartas.includes(i));
    p.cartas = p.cartas.map((i) => (revive(i) ? alternativas.shift() : i));
  }
  if (j.version >= 9) {
    if (p.cartas?.some((id) => !admite(j, id))) {
      delete p.cartas;
      delete p.sellos;
    }
    // Los extras acompañan a la reliquia y persisten al volver o usar un dado.
    if (p.extra === undefined) {
      const r = j.suerte();
      p.extra =
        p.tipo === 'idolo'
          ? r < 0.8
            ? { atributo: atributo(j) }
            : { iman: true }
          : r < 0.1
            ? { arma: armaDisponible(j) }
            : r < 0.2
              ? { atributo: atributo(j) }
              : r < 0.25
                ? { llave: true }
                : r < 0.3
                  ? { iman: true }
                  : null;
    }
    if (p.extra?.arma !== undefined && !j.armas[p.extra.arma] && j.armas.filter(Boolean).length >= 3)
      p.extra.arma = j.armas.findIndex(Boolean);
  }
  j.oferta = p;
  j.opciones =
    j.version < 9 && j.equipo.length === capacidadClasica ? [0, 1, 2] : (p.cartas ??= sortear(j, p));
  if ((j.version >= 9 || j.equipo.length < capacidadClasica) && !p.sellos) grabar(j, p);
}
export function equipar(j, id, sello = null) {
  if (j.version >= 8 && revive(id) && !admite(j, id)) throw Error('Resurrección ya adquirida');
  const max = j.max;
  if (j.version >= 9 && revive(id)) j.vidaAdquirida = true;
  j.sellos.push(sello);
  if (sello !== null) j.efectosDe['s' + sello] = true;
  const clave = reliquias[id][2],
    familia = Math.floor(id / 3);
  j.equipo.push(id);
  if (j.version >= 9 && j.efectosDe[clave]) {
    // Las copias refuerzan el atributo de su familia, sin renovar efectos
    // de un solo uso ni simular una segunda pieza distinta del conjunto.
    j.mod[ecoDe(id)]++;
    mensaje(j, reliquias[id][0] + ' · Copia +1');
    return;
  }
  j.efectosDe[clave] = true;
  j.piezas[familia]++;
  if (id >= 48) {
    preparar(j, id - 48);
    if (j.piezas[familia] > 1)
      j.bonos.push({ id: bonos(familia - 16)[j.piezas[familia] - 2], contador: null });
  }
  if (clave === 'vital') {
    j.max += 30;
    j.vida += 30;
  }
  if (clave === 'mascara') j.vida = Math.max(1, j.vida - 15);
  if (clave === 'doblon') j.oro += 25;
  if (j.version >= 9) j.aportes[id] = j.max - max;
  mensaje(
    j,
    reliquias[id][0] +
      (j.piezas[familia] > 1 ? ' · ' + familias[familia][0] + ' ' + j.piezas[familia] + '/3' : ''),
  );
}
export function elegirBotin(j, n) {
  const p = j.oferta;
  const llena = j.version < 9 && j.equipo.length === capacidadClasica;
  if (j.version >= 9 && n === 8 && p.tipo === 'idolo') {
    j.oro += 35;
    j.mod[12]++;
    if (j.lugares.includes(p)) quitar(j, p);
    j.oferta = j.opciones = null;
    mensaje(j, 'Codicia · +35 oro · +1 Riesgo');
    return;
  }
  if (j.version >= 9 && n >= 5 && n <= 7) {
    const pos = n - 5;
    if (j.vetos.length >= 2) throw Error('Sin vetos');
    j.vetos.push(j.opciones[pos]);
    j.opciones[pos] = sortear(j, p, j.opciones)[pos];
    return;
  }
  if (n === 3 && j.dados > 0 && llena && j.efectosDe.rueda) {
    j.dados--;
    j.vida = Math.min(j.max, j.vida + 12 + (j.efectosDe.era106 ? 50 : 0));
    return;
  }
  if (n === 3 && j.dados > 0 && !llena) {
    j.dados--;
    if (j.efectosDe.rueda) j.vida = Math.min(j.max, j.vida + 12);
    if (j.efectosDe.era106) j.vida = Math.min(j.max, j.vida + 50);
    j.opciones = p.cartas = sortear(j, p, j.opciones);
    grabar(j, p);
    return;
  }
  if (n === 4) {
    p.omitido = true;
    // Volver a acercarse no debe dar tres opciones distintas gratis.
    if (!j.lugares.includes(p)) j.lugares.push(p);
  } else {
    if (j.opciones[n] === undefined || !disponible(j, p)) throw Error('Botín inválido');
    if (p.tipo === 'altar') j.vida -= sacrificio(j);
    const coste = precio(j, p.tipo);
    if (usaLlave(j, p.tipo)) j.llaves--;
    j.oro -= coste;
    if (coste) {
      j.compras++;
      if (j.efectosDe.era44) j.vida = Math.min(j.max, j.vida + 25);
      if (j.efectosDe.era115) {
        j.escudo = Math.min(60, j.escudo + 15);
        j.iman = Math.max(j.iman || 0, j.t + 120);
      }
      if (j.efectosDe.era72) j.oro += 4;
    }
    if (llena) {
      j.descanso = j.t + 18 * 30;
      if (n === 0) j.desafio = j.t + 15 * 30;
      if (n === 1) {
        j.vida = Math.min(j.max, j.vida + 30);
        j.escudo = Math.min(60, j.escudo + 40);
      }
      if (n === 2) {
        j.carga = 100;
        j.sobrecarga = j.t + 15 * 30;
      }
      mensaje(j, favores[n][0]);
    } else {
      equipar(j, j.opciones[n], p.sellos[n]);
      if (p.extra?.arma !== undefined) reforzar(j, p.extra.arma);
      if (p.extra?.atributo !== undefined) j.mod[p.extra.atributo]++;
      if (p.extra?.llave) j.llaves++;
      if (p.extra?.iman) j.iman = j.t + 120;
    }
    if (j.lugares.includes(p)) quitar(j, p);
    for (const otro of j.lugares) {
      delete otro.cartas;
      delete otro.sellos;
    }
  }
  j.siguienteCofre = j.t + 100;
  j.opciones = null;
  j.oferta = null;
}
export const precioPuesto = (id, version = 9) =>
  id < 0 ? suministros[-1 - id][3] : (version >= 9 ? precios : anteriores)[rareza(id)];
export function comprar(j, n) {
  const p = j.tienda;
  if (n === 0) p.omitido = true;
  else {
    const id = j.opciones[n];
    if (id === undefined || !disponible(j, p) || j.oro < precioPuesto(id, j.version))
      throw Error('Compra inválida');
    j.oro -= precioPuesto(id, j.version);
    p.venta = rondaTienda(j);
    if (id >= 0) {
      equipar(j, id, p.sellos[n - 1]);
      // Una compra puede ocupar un sello de un cofre pendiente.
      // Conserva las cartas y regenera solo la inscripción al volver.
      for (const otro of j.lugares)
        if (otro.cartas && otro.sellos?.includes(p.sellos[n - 1])) delete otro.sellos;
    } else {
      if (id === -1) j.vida = Math.min(j.max, j.vida + Math.ceil(j.max / 4));
      if (id === -2) j.escudo = Math.min(60, j.escudo + 35);
      if (id === -3) {
        j.carga = 100;
        j.recarga = 0;
      }
      mensaje(j, suministros[-1 - id][0]);
    }
  }
  j.tienda = j.opciones = null;
}
export const radioForja = 62;
export function explorar(j, fx) {
  descubrir(j);
  j.monolito = null;
  for (const p of j.lugares) {
    if (p.tipo !== 'forja' || (j.x - p.x) ** 2 + (j.y - p.y) ** 2 > radioForja ** 2) continue;
    j.monolito = p;
    p.progreso = (p.progreso || 0) + 1;
    // Tres pulsos por conquista. Salir y volver no vuelve a activar el primero.
    if (p.progreso % 30 === 1) {
      const alcanza = (e) => (e.x - p.x) ** 2 + (e.y - p.y) ** 2 <= (radioForja + 16) ** 2;
      for (const e of j.enemigos) {
        if (e.tipo !== 3 && !e.mini && alcanza(e)) e.hielo = Math.max(e.hielo || 0, j.t + 16);
      }
      j.tiros = j.tiros.filter((q) => q.tipo !== 'mal' || !alcanza(q));
      fx('helada', p, radioForja + 16, 13);
    }
    if (p.progreso >= 90) {
      quitar(j, p);
      j.monolito = null;
      conquista(j, p);
      if (j.version >= 9) {
        const opciones = [...atributos];
        p.mejoras = Array.from(
          { length: 3 },
          () => opciones.splice(Math.floor(j.suerte() * opciones.length), 1)[0],
        );
        if (j.efectosDe.yunque) p.atributos = j.opciones.map(() => atributo(j));
        const grados = [0, 1, 2, 3, 4].filter((g) => duplicables(j, g).length >= 2);
        if (grados.length) p.grado = grados[Math.floor(j.suerte() * grados.length)];
      }
      if (j.efectosDe.era69) j.vida = Math.min(j.max, j.vida + 12);
      if (j.efectosDe.era88) {
        j.oro += 18;
        j.dados = Math.min(5, j.dados + 1);
      }
      fx('poder', p, 64, 14);
      if (!j.forja) mensaje(j, 'Arsenal completo · +50 oro');
      return;
    }
    break;
  }
  for (const p of j.lugares) {
    const d = (j.x - p.x) ** 2 + (j.y - p.y) ** 2;
    if (p.tipo === 'forja') continue;
    if (d > 40 ** 2) p.omitido = false;
    if (d > 20 ** 2 || p.omitido) continue;
    if (p.tipo === 'maquina') {
      if (girando(j)) continue;
      j.maquina = p;
      j.opciones = [0, 1];
      return;
    }
    if (p.tipo === 'mercader') {
      if (!disponible(j, p)) continue;
      j.tienda = p;
      const ids =
        j.version >= 9
          ? vitrina(j, p)
          : j.equipo.length < capacidadClasica
            ? escaparate(j, p, reliquias.length)
            : [];
      // Marcas estables sin consumir la secuencia aleatoria de los cofres.
      const libres = sellos.map((_, i) => i).filter((k) => !j.sellos.includes(k));
      const desde = (Math.abs(p.x + p.y) + rondaTienda(j)) % (libres.length || 1);
      p.sellos = ids.map((_, i) => (libres.length ? libres[(desde + i) % libres.length] : null));
      while (ids.length < 3) ids.push(-1 - ids.length);
      j.opciones = [null, ...ids];
      return;
    }
    if (p.tipo === 'desafio') {
      j.reto = p;
      j.opciones = [1, 2, 0];
      return;
    }
    if (p.tipo === 'caja') {
      quitar(j, p);
      const oro = (4 + (j.efectosDe.s10 ? 2 : 0) + Math.floor(j.suerte() * 7)) * (j.efectosDe.doblon ? 2 : 1);
      const ganado = oro * (j.efectosDe.era43 ? 3 : 1) + (j.efectosDe.era95 ? 15 : 0);
      j.oro += ganado;
      if (j.efectosDe.era18) j.vida = Math.min(j.max, j.vida + 6);
      if (j.efectosDe.era95) {
        j.canon = true;
      }
      const n = j.suerte();
      let extra = '';
      if (n < 0.2 && j.dados < 5) {
        j.dados++;
        extra = ' · +1 dado';
      } else if (n < 0.48) {
        j.vida = Math.min(j.max, j.vida + 14);
        extra = ' · Cura';
      } else if (n < 0.65) {
        j.iman = j.t + 60;
        extra = ' · Imán';
      } else if (n < 0.85) {
        j.carga = Math.min(100, j.carga + 25);
        extra = ' · +25% poder';
      } else if (j.version >= 9) {
        j.llaves++;
        extra = ' · +1 llave';
      }
      mensaje(j, '+' + ganado + ' oro' + extra);
      fx('astillas', p, 16, 13);
      return;
    }
    if (j.siguienteCofre > j.t || j.descanso > j.t) continue;
    if (!disponible(j, p)) {
      if (j.t >= (j.proximoAviso || 0)) {
        mensaje(
          j,
          p.tipo === 'altar' ? 'Falta vida' : 'Faltan ' + (precio(j, p.tipo) - j.oro) + ' de oro',
          30,
        );
        j.proximoAviso = j.t + 45;
      }
      continue;
    }
    ofrece(j, p);
    return;
  }
}
export function evento(j, aparece, tropa = 0) {
  if (j.version >= 9 && j.t >= j.proximoRegalo) {
    if (!j.lugares.some((p) => p.espectral)) {
      const a = j.suerte() * 6.283;
      j.lugares.push({
        tipo: 'regalo',
        espectral: true,
        ...tierra({ x: j.x + Math.cos(a) * 74, y: j.y + Math.sin(a) * 74 }, j.terreno),
      });
      mensaje(j, 'Cofre del tiempo · Gratis');
    }
    j.proximoRegalo = j.t + Math.min(3600, 1800 + j.compras * 75);
  }
  if (j.monolito && j.t % 14 === 0) aparece(1, j.suerte() * 6.283, 118);
  if (j.t < j.desafio && j.t % 12 === 0 && (j.version >= 6 || j.enemigos.length - tropa < 195)) {
    for (let k = 0; k < 4; k++) {
      aparece(k === 3 ? 2 : 1, j.suerte() * 6.283, 148);
      const e = j.enemigos.at(-1);
      e.hp *= 2;
      e.max = e.hp;
      e.elite = true;
    }
  }
  let angulo = 0;
  if (j.version >= 8) {
    const { duracion } = calendario(j.version);
    const ronda = Math.floor(j.t / duracion);
    if (j.rondaEvento !== ronda) {
      j.rondaEvento = ronda;
      const s = Math.imul(j.inicio ^ Math.imul(ronda + 1, 0x9e3779b9), 0x7feb352d) >>> 0;
      j.proximoEvento =
        duracion * ronda +
        (j.version >= 9
          ? 390 + Math.floor((s / 4294967296) * 180)
          : 435 + Math.floor((s / 4294967296) * 540));
    }
    if (j.t !== j.proximoEvento) return;
    angulo = j.suerte() * 6.283;
  } else if (j.t % 1800 !== 600) return;
  if (!j.sucesos.length) {
    j.sucesos = [0, 1, 2, 3];
    if (j.version >= 8 && j.ultimoEvento !== undefined) {
      j.sucesos.push(j.sucesos.splice(j.ultimoEvento, 1)[0]);
    }
  }
  const disponibles = j.sucesos.length === 4 && j.ultimoEvento !== undefined ? 3 : j.sucesos.length;
  // El primer evento recompensa explorar. La emboscada y la cacería
  // siguen en la bolsa y llegarán en las rondas siguientes.
  const indice =
    j.version >= 10 && j.t < calendario(j.version).duracion
      ? j.suerte() < 0.5
        ? 0
        : 3
      : Math.floor(j.suerte() * disponibles);
  const id = j.sucesos.splice(indice, 1)[0];
  if (j.version >= 8) j.ultimoEvento = id;
  mensaje(j, sucesos[id][0] + ' · ' + sucesos[id][1], 100);
  if (id === 0) j.fiebre = j.t + 360;
  if (id === 1) for (let i = 0; i < 22; i++) aparece(1, angulo + (i * 6.283) / 22, 155);
  const caceria = { restantes: 6 };
  if (id === 2)
    for (let i = 0; i < 6; i++) {
      aparece(2, angulo + (i * 6.283) / 6, 140);
      const e = j.enemigos.at(-1);
      e.hp *= 2;
      e.max = e.hp;
      e.elite = true;
      if (j.version >= 9) e.caceria = caceria;
    }
  if (id === 3)
    for (let i = 0; i < 7; i++) {
      const a = angulo + (i * 6.283) / 7;
      j.lugares.push({
        tipo: 'caja',
        ...tierra({ x: j.x + 95 * Math.cos(a), y: j.y + 95 * Math.sin(a) }, j.terreno ?? j.m),
      });
    }
}

// La tienda usa su propia semilla. Mirar el escaparate no altera el próximo cofre.
function vitrina(j, p) {
  const oferta = j.version >= 12 ? [] : escaparate(j, p, reliquias.length).slice(0, 1);
  let s =
    j.inicio ^
    Math.imul(p.x, 73856093) ^
    Math.imul(p.y, 19349663) ^
    Math.imul(rondaTienda(j) + 1, 0x9e3779b9);
  const tomar = (minimo, afin, exclusiva = false) => {
    let libres = reliquias
      .map((_, i) => i)
      .filter((i) => admite(j, i) && !oferta.includes(i) && rareza(i) >= minimo);
    if (j.version >= 12) {
      s = (Math.imul(s, 22695477) + 1) >>> 0;
      const grado = gradoCarta(j, s / 4294967296, minimo);
      // Primero se tira la calidad. Rotar seis exclusivas a partes iguales
      // hacía que una de cada seis tiendas mostrara la Corona legendaria.
      if (exclusiva) {
        const especiales = reliquias.map((_, i) => i).filter((i) =>
          i >= inicioExclusivos && rareza(i) === grado && !j.equipo.includes(i));
        if (especiales.length) libres = especiales;
      }
      const delGrado = libres.filter((i) => rareza(i) === grado);
      if (delGrado.length) libres = delGrado;
    }
    const familia = afin ? libres.filter((i) => j.piezas[Math.floor(i / 3)]) : [];
    let bolsa = familia.length ? familia : libres;
    const nuevas = bolsa.filter((id) => !j.efectosDe[reliquias[id][2]]);
    if (nuevas.length) bolsa = nuevas;
    s = (Math.imul(s, 22695477) + 1) >>> 0;
    oferta.push(bolsa[Math.floor((s / 4294967296) * bolsa.length)]);
  };
  if (j.version >= 12) {
    tomar(0, false, true);
    tomar(0, true);
    tomar(1, false);
    return oferta;
  }
  if (!oferta.length) tomar(1, false);
  tomar(1, true);
  tomar(2, false);
  return oferta;
}

const atributos = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15];
function atributo(j) {
  return atributos[Math.floor(j.suerte() * atributos.length)];
}
function armaDisponible(j) {
  const ids = armas.map((_, i) => i).filter((i) => j.armas[i] || j.armas.filter(Boolean).length < 3);
  return ids[Math.floor(j.suerte() * ids.length)];
}
function reforzar(j, id, atributoExtra) {
  j.armas[id]++;
  if (j.version >= 9 && j.efectosDe.yunque) j.mod[atributoExtra ?? atributo(j)]++;
}

export const ecoDe = (id) => [0, 1, 11, 8, 13, 7, 3, 2, 14, 6, 10, 9, 5, 15][Math.floor(id / 3) % 14];
function retirar(j, slot) {
  const [id] = j.equipo.splice(slot, 1);
  const [sello] = j.sellos.splice(slot, 1);
  if (sello != null) delete j.efectosDe['s' + sello];
  if (j.equipo.includes(id)) {
    j.mod[ecoDe(id)]--;
    return;
  }
  delete j.efectosDe[reliquias[id][2]];
  const familia = Math.floor(id / 3);
  const cantidad = j.piezas[familia]--;
  if (familia >= 16 && cantidad > 1) {
    const perdida = bonos(familia - 16)[cantidad - 2];
    const i = j.bonos.findIndex((b) => b.id === perdida);
    if (i >= 0) j.bonos.splice(i, 1);
  }
  j.max = Math.max(1, j.max - (j.aportes[id] || 0));
  j.vida = Math.min(j.vida, j.max);
  delete j.aportes[id];
  if (id === 160) j.giroGratis = false;
  preparar(j, -1);
}

export const usosForja = [3, 2, 2, 1, 1];
export const costesForja = [5, 8, 12, 17, 23];
function duplicables(j, grado) {
  return [...new Set(j.equipo.filter((id) => rareza(id) === grado && !revive(id)))];
}
export function elegirForja(j, n) {
  const p = j.forja;
  if (j.version >= 9 && !p.replicando && n >= 4 && n <= 6 && p.mejoras) {
    j.mod[p.mejoras[n - 4]]++;
    j.opciones = j.forja = null;
    return;
  }
  if (j.version >= 9 && p.grado !== undefined) {
    const g = p.grado;
    if (!p.replicando && n === 3) {
      p.armas = j.opciones;
      p.replicando = true;
      p.usos = 0;
      j.opciones = [null, ...duplicables(j, g)];
      return;
    }
    if (p.replicando) {
      if (n === 0) {
        if (p.usos) j.forja = j.opciones = null;
        else {
          j.opciones = p.armas;
          p.replicando = false;
        }
        return;
      }
      const id = j.opciones[n];
      const candidatas = j.equipo
        .map((_, i) => i)
        .filter((i) => {
          const otro = j.equipo[i];
          return otro !== id && !revive(otro) && rareza(otro) === g;
        });
      if (id == null || !candidatas.length || j.oro < costesForja[g]) throw Error('Duplicación inválida');
      const slot = candidatas[Math.floor(j.suerte() * candidatas.length)];
      const sello = j.sellos[slot],
        perdido = j.equipo[slot];
      j.oro -= costesForja[g];
      retirar(j, slot);
      equipar(j, id, sello);
      mensaje(j, reliquias[perdido][0] + ' → ' + reliquias[id][0]);
      const ids = duplicables(j, g);
      if (++p.usos < usosForja[g] && ids.length > 1 && j.oro >= costesForja[g]) {
        j.opciones = [null, ...ids];
        return;
      }
      j.efectos.push({ tipo: 'poder', x: p.x, y: p.y, r: 46, d: 12, fin: j.t + 12, q: { x: p.x, y: p.y } });
      j.forja = j.opciones = null;
      return;
    }
  }
  const i = j.opciones[n];
  if (i === undefined) throw Error('Arma inválida');
  reforzar(j, i, p.atributos?.[n]);
  j.opciones = j.forja = null;
}
