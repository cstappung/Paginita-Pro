// Anatomía y pivotes (en una cuadrícula 64×64) en orden de bestiario.
// Los dos números marcan el eje de la pieza principal y la altura de
// articulación. Se incluyen por separado los guardianes y los minijefes.
const anatomias = [
  [
    'cola 24 41',
    'campana 32 40',
    'cetro 43 30',
    'astas 35 23',
    'maza 22 35',
    'alas 23 25',
    'escudo 43 34',
    'boca 29 33',
    'manto 31 38',
    'flor 29 31',
    'patas 34 44',
    'orejas 29 28',
    'alas 27 27',
    'maza 22 34',
    'alas 26 26',
    'boca 35 37',
    'llama 26 38',
    'llama 31 41',
    'manto 29 38',
    'cetro 45 33',
    'manto 36 41',
    'pinzas 32 34',
    'papel 29 32',
    'maza 24 35',
    'alas 21 31',
    'serpiente 33 36',
    'patas 32 43',
    'campana 31 36',
    'llama 34 35',
    'patas 32 42',
    'maza 22 37',
    'manto 32 33',
    'llama 34 36',
    'alas 24 31',
    'orejas 31 29',
    'cetro 46 31',
    'patas 35 43',
    'punta 25 30',
    'aleta 26 35',
    'alas 26 30',
    'astas 33 25',
    'maza 17 34',
    'pinzas 30 34',
    'boca 31 32',
    'aleta 28 36',
    'campana 32 30',
    'manto 34 33',
    'flor 32 27',
    'aleta 29 36',
    'cetro 44 28',
    'cetro 47 32',
    'pinzas 34 35',
    'cola 31 39',
  ],
  [
    'maza 21 38',
    'patas 27 39',
    'flor 32 29',
    'pinzas 32 33',
    'pinzas 35 32',
    'alas 26 34',
    'patas 31 43',
    'cetro 46 32',
    'orejas 32 33',
    'serpiente 33 42',
    'cola 27 41',
    'patas 33 43',
    'patas 30 44',
    'aleta 31 31',
    'patas 30 41',
    'patas 28 40',
    'alas 27 28',
    'boca 32 26',
    'pinzas 32 34',
    'cola 26 36',
    'aleta 33 33',
    'orejas 30 32',
    'pinzas 32 33',
    'patas 32 39',
    'flor 32 27',
    'patas 33 40',
    'alas 25 32',
    'alas 27 31',
    'orejas 32 28',
    'aleta 22 34',
    'boca 24 34',
    'patas 30 43',
    'maza 19 39',
    'alas 28 30',
    'boca 45 32',
    'orejas 31 26',
    'cola 23 34',
    'boca 39 25',
    'pinzas 31 38',
    'alas 23 32',
    'boca 35 26',
    'pinzas 34 36',
    'aleta 33 35',
    'aleta 32 33',
    'pinzas 32 34',
    'flor 33 29',
    'campana 32 36',
    'patas 34 41',
    'boca 33 37',
    'boca 41 27',
    'alas 24 26',
    'pinzas 32 31',
    'alas 26 30',
  ],
  [
    'pinzas 32 31',
    'patas 32 40',
    'alas 25 27',
    'alas 25 34',
    'astas 30 23',
    'alas 26 30',
    'patas 34 41',
    'manto 33 32',
    'llama 36 28',
    'pinzas 34 39',
    'patas 30 42',
    'pinzas 32 34',
    'escudo 44 36',
    'escudo 45 34',
    'aleta 28 29',
    'boca 31 40',
    'maza 18 36',
    'pinzas 30 33',
    'maza 17 33',
    'aleta 34 30',
    'llama 30 39',
    'maza 18 38',
    'serpiente 29 35',
    'patas 33 42',
    'escudo 43 33',
    'llama 32 30',
    'patas 33 42',
    'rueda 33 31',
    'patas 32 42',
    'pinzas 32 36',
    'maza 21 32',
    'alas 24 27',
    'serpiente 34 37',
    'alas 24 31',
    'pinzas 31 35',
    'llama 31 31',
    'pinzas 30 38',
    'llama 35 25',
    'patas 32 39',
    'alas 26 30',
    'punta 38 33',
    'patas 31 43',
    'pinzas 33 38',
    'campana 36 32',
    'maza 20 35',
    'rueda 35 33',
    'patas 32 43',
    'boca 37 34',
    'punta 36 31',
    'cetro 46 31',
    'cetro 44 36',
    'manto 33 34',
    'astas 33 21',
  ],
];
const { sin, cos, PI, abs, max } = Math;
export function preparar({ cortar, pintar }, id, m) {
  const [tipo, u, v] = anatomias[m][id].split(' '),
    x = +u,
    y = +v;
  const bipedos = ['maza', 'escudo', 'cetro', 'patas', 'cola', 'astas', 'pinzas'];
  const pies = bipedos.includes(tipo);
  const centro = tipo === 'patas' ? x : 32,
    suelo = tipo === 'patas' || tipo === 'cola' ? y : 46;
  switch (tipo) {
    case 'alas':
    case 'pinzas':
    case 'flor':
      for (const l of [-1, 1]) {
        const borde = 32 + l * 32,
          raiz = 32 + l * (tipo === 'alas' ? 32 - x : tipo === 'flor' ? 6 : 11);
        cortar(l === 1 ? 'b' : 'a', raiz, y, [
          borde,
          0,
          raiz + l * 5,
          0,
          raiz,
          y - 4,
          raiz,
          y + 6,
          borde,
          y + (tipo === 'alas' ? 12 : 18),
        ]);
      }
      break;
    case 'orejas':
    case 'astas':
    case 'llama':
      for (const l of [-1, 1]) {
        const borde = 32 + l * 32;
        cortar(l === 1 ? 'b' : 'a', x + 9 * l, y - 4, [borde, 0, x, 0, x, y - 5, borde, y + 2]);
      }
      break;
    case 'boca':
      cortar('a', x, y, [0, y + 5, x, y - 2, 64, y - 4, 64, 64, 0, 64]);
      break;
    case 'campana':
    case 'manto':
    case 'serpiente':
      for (const l of [-1, 1]) {
        const borde = 32 + l * 32;
        cortar(l === 1 ? 'b' : 'a', x + 6 * l, y, [borde, y - 4, x, y, x, 64, borde, 64]);
      }
      break;
    case 'aleta':
    case 'cola':
    case 'maza':
      cortar('a', x, y - 5, [0, 0, x - 7, 0, x - 2, y - 12, x + 2, y + 2, x - 4, y + 11, 0, y + 15]);
      break;
    case 'escudo':
    case 'cetro':
    case 'punta':
      cortar('a', x, y, [x + 1, 0, 64, 0, 64, 61, x + 3, 61, x - 3, y + 4, x - 1, y - 8]);
      break;
    case 'rueda':
      cortar('a', x, y, [x - 11, y - 10, x + 10, y - 11, x + 10, y + 11, x - 11, y + 10]);
      break;
    case 'papel':
      cortar('a', x, y, [0, 0, 64, 0, 64, 23, x, y, 0, 26]);
      break;
    case 'patas':
      cortar('a', x - 9, y - 8, [0, 0, x - 11, 0, x - 8, y - 11, x - 15, y - 6, 0, y - 8]);
      break;
    default:
      throw Error(tipo);
  }
  if (pies)
    for (const l of [-1, 1]) {
      const extremo = centro + l * 34;
      cortar(l === 1 ? 'pieB' : 'pieA', centro + l * 9, suelo, [
        centro,
        suelo - 2,
        extremo,
        suelo,
        extremo,
        64,
        centro,
        64,
      ]);
    }
  const amplitud = 0.81 + ((id * 7 + 3 * m) % 9) * 0.048;
  return (g, k, accion) => {
    const t = (k * PI) / 4;
    const s = sin(t) * amplitud,
      c = cos(t);
    const anticipo = accion ? [0.2, 0.6, 1, 0.5, 0, 0, 0, 0][k] : 0;
    const golpe = accion ? [0, 0, 0, 0.32, 1, 0.72, 0.31, 0.1][k] : 0;
    const impulso = golpe - anticipo * 0.54;
    g.save();
    g.translate(32 + impulso * 3, 32 + (anticipo * 2 - golpe));
    g.rotate(0.13 * impulso);
    g.translate(-32, -32);
    if (pies)
      for (const l of [-1, 1]) {
        const z = l * s;
        pintar(
          g,
          l === 1 ? 'pieB' : 'pieA',
          0.37 * z + 0.2 * l * impulso,
          -z * 1.6,
          -max(0, c * l) * 4 - 1,
          1.03,
          1,
        );
      }
    pintar(g, 'cuerpo');
    switch (tipo) {
      case 'alas':
        for (const l of [-1, 1])
          pintar(
            g,
            l === 1 ? 'b' : 'a',
            l * (0.52 * s - 0.45 * anticipo + 0.49 * golpe),
            -l * 1.7,
            2 * c,
            0.86 + 0.15 * c,
            1,
          );
        break;
      case 'flor':
      case 'pinzas':
        for (const l of [-1, 1])
          pintar(
            g,
            l === 1 ? 'b' : 'a',
            l * (0.23 * s + 0.54 * impulso),
            l * (golpe * 2 - 1.6),
            -1.6 * c - 3 * anticipo,
          );
        break;
      case 'astas':
      case 'orejas':
      case 'llama':
        for (const l of [-1, 1])
          pintar(
            g,
            l === 1 ? 'b' : 'a',
            l * (0.15 * s + 0.28 * impulso) + 0.058 * c,
            0,
            2,
            1,
            1 + 0.1 * c + 0.15 * anticipo,
          );
        break;
      case 'boca':
        g.fillStyle = '#3e1534';
        g.fillRect(x - 6, y - 3, 12, 6 + 4 * golpe);
        pintar(g, 'a', 0.08 * s + 0.19 * golpe, 0, 1.35 * s + 4 * golpe - 1.4 * anticipo);
        break;
      case 'campana':
      case 'manto':
      case 'serpiente':
        for (const l of [-1, 1])
          pintar(
            g,
            l === 1 ? 'b' : 'a',
            0.19 * s + 0.07 * l * c + 0.16 * impulso,
            2 * s - l,
            -1.5,
            1,
            1 + 0.1 * l * c,
          );
        break;
      case 'cola':
      case 'aleta':
      case 'patas':
        pintar(g, 'a', s * (tipo === 'patas' ? 0.15 : 0.32) - 0.29 * impulso, 1.3, -c);
        break;
      case 'maza':
        pintar(g, 'a', 0.21 * s + 0.75 * impulso, 1 + 2 * c, -anticipo * 3);
        break;
      case 'escudo':
        pintar(g, 'a', -0.12 * s + 0.15 * impulso, 3 * golpe - 1, -2 * c - 4 * anticipo);
        break;
      case 'cetro':
        pintar(g, 'a', 0.15 * s + 0.46 * impulso, -1, -2 * c - 3 * anticipo);
        break;
      case 'punta':
        pintar(g, 'a', 0.09 * s - 0.16 * impulso, 2 * c - 4 * golpe, -1.5 * s);
        break;
      case 'rueda':
        pintar(g, 'a', t * 0.75 + golpe);
        break;
      case 'papel':
        pintar(g, 'a', 0.2 * s - 0.32 * impulso, c, 1.5);
        break;
    }
    g.restore();
  };
}
