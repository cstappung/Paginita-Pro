import { rival } from './fotogramas.mjs';
import { legiones } from './legiones.mjs';
import { tonos } from './botin.mjs';

// Movimiento, efecto asociado a la silueta y duración de un paso en fotogramas.
// El reloj de preparación del ataque lo comparte con el motor, sin consumir azar.
const secuencias = [
  [
    'trote nieve 13',
    'flotar llama 32',
    'levitar orbe 41',
    'trote luna 31',
    'pisar maza 18',
    'aletear plumas 11',
    'guardia sable 27',
    'pulso ondas 20',
    'flotar gotas 23',
    'abrir petalos 32',
    'trote placas 19',
    'brinco luna 21',
    'planear papel 24',
    'guardia doble 33',
    'aletear polen 13',
    'rodar sello 25',
    'brinco espiritus 17',
    'levitar llama 21',
    'flotar baston 36',
    'guardia arco 23',
    'pulso cuentas 31',
    'reptar seda 19',
    'pasos sello 23',
    'trote shuriken 11',
    'aletear luna 25',
    'serpentear cristales 30',
    'brinco gotas 19',
    'pulso ondas 37',
    'trote humo 10',
    'pasos hoja 28',
    'guardia sable 17',
    'flotar cuernos 19',
    'levitar espiritus 15',
    'aletear plumas 29',
    'brinco sello 25',
    'pasos vapor 18',
    'trote polvo 9',
    'pincel tinta 24',
    'inflar puas 37',
    'planear papel 15',
    'flotar cuernos 36',
    'saludo moneda 26',
    'trote hoz 12',
    'estatua placas 41',
    'levitar ojo 44',
    'pisar faroles 33',
    'pasos notas 34',
    'danza petalos 43',
    'serpentear gotas 19',
    'guardia lanza 26',
    'danza luna 42',
    'flotar trueno 29',
    'trote soles 24',
  ],
  [
    'pasos brote 16',
    'brinco burbuja 19',
    'abrir polen 36',
    'pisar cristales 38',
    'guardia hoz 17',
    'aletear aguja 8',
    'rodar placas 33',
    'estatua hoja 45',
    'inflar nube 29',
    'serpentear colmillos 26',
    'brinco hoja 14',
    'trote zarpas 16',
    'trote sol 12',
    'aletear plumas 16',
    'guardia placas 32',
    'pasos antenas 18',
    'aletear polen 21',
    'abrir colmillos 31',
    'reptar seda 14',
    'serpentear ojo 35',
    'planear plumas 21',
    'reptar burbuja 41',
    'pisar brote 29',
    'trote antenas 8',
    'abrir semillas 37',
    'brinco gotas 13',
    'planear cuernos 31',
    'aletear enjambre 19',
    'brinco burbuja 32',
    'rodar puas 22',
    'reptar colmillos 26',
    'pisar cuernos 18',
    'danza baston 31',
    'abrir plumas 43',
    'brinco colmillos 16',
    'trote brote 11',
    'reptar lengua 13',
    'abrir ondas 26',
    'pasos pinza 19',
    'aletear gotas 7',
    'inflar acido 31',
    'reptar polvo 16',
    'picado pico 15',
    'planear aguja 36',
    'brinco puno 25',
    'flotar semillas 28',
    'estatua viento 33',
    'rodar escamas 29',
    'levitar enjambre 22',
    'abrir acido 39',
    'danza loto 35',
    'pisar cascada 46',
    'serpentear plumas 31',
  ],
  [
    'pisar brasa 25',
    'reptar llama 13',
    'aletear humo 21',
    'planear soles 43',
    'trote cuernos 20',
    'aletear colmillos 10',
    'guardia lava 37',
    'estatua corona 39',
    'inflar mecha 23',
    'reptar aguja 17',
    'trote humo 15',
    'pasos pinza 23',
    'pisar escudo 21',
    'guardia ojo 29',
    'picado llama 20',
    'brinco lava 28',
    'levitar portal 31',
    'reptar seda 24',
    'guardia arco 30',
    'aletear moneda 18',
    'pulso llama 16',
    'pisar cadena 34',
    'serpentear polvo 24',
    'pasos placas 25',
    'guardia doble 23',
    'flotar brasa 24',
    'trote brasa 9',
    'rodar llama 12',
    'trote lava 19',
    'pisar vapor 22',
    'guardia maza 35',
    'planear hoz 25',
    'serpentear colmillos 17',
    'aletear soles 33',
    'pasos brasa 14',
    'flotar humo 17',
    'pasos pinza 13',
    'pisar lava 19',
    'rodar puas 16',
    'aletear viento 15',
    'reptar taladro 12',
    'trote puas 18',
    'guardia puerta 38',
    'flotar cadena 26',
    'danza hoz 21',
    'levitar turbina 17',
    'estatua cristales 38',
    'abrir lengua 28',
    'retroceso canon 27',
    'flotar pocion 33',
    'pisar maza 25',
    'navegar velas 40',
    'estatua sol 39',
  ],
];
export const bailes = secuencias.map((lista, m) =>
  lista.map((s, id) => {
    const [paso, efecto, n] = s.split(' ');
    const periodo = id >= 10 ? legiones[m][id - 10][2] : [135, 105, 90, 90, 105, 65, 90, 90, 70, 87][id];
    return { paso, efecto, ritmo: Number(n), periodo };
  }),
);
const tau = Math.PI * 2;
const { sin, cos, round, abs, max, min } = Math;
const luna = '#fff9d8',
  negro = '#160c29',
  oro = '#ffcf55';
const paletas = ['#ffa2d5', '#6dffb6', '#ff833f'];
// Todas las coordenadas de los accesorios están expresadas en una celda de 40 px.
export function animar(g, imagen, m, e, t, z) {
  const id = e.especie ?? e.tipo;
  const { paso, efecto, ritmo, periodo } = bailes[m][id];
  const edad = max(0, (e.hielo > t ? (e.congelado ?? 0) : t) - Math.floor(e.id));
  const tiempo = e.hielo > t ? (e.congelado ?? 0) : t;
  const ciclo = id === 3 ? [51, 33, 24][m] : periodo;
  const fase = (id === 3 ? tiempo : id === 2 ? tiempo + Math.floor(e.id) : edad) % ciclo;
  const resta = e.carrera ? e.carrera - tiempo : ciclo - fase;
  const tras = e.carrera
    ? tiempo - e.carrera
    : e.ultimoAtaque !== undefined && tiempo - e.ultimoAtaque < 9
      ? tiempo - e.ultimoAtaque
      : fase;
  const pulso =
    tras >= 0 && edad >= fase && (edad > fase || id === 3 || id === 2 || e.carrera)
      ? max(0, 1 - tras / 9)
      : 0;
  const carga = resta > 0 ? max(0, 1 - resta / (e.carrera ? 24 : 13)) : 0;
  const a = tau * (edad / ritmo + (e.id % 1)),
    s = sin(a),
    c = cos(a);
  const rango = e.rango ?? -1;
  const color = paletas[m],
    tono = tonos[rango] || oro;
  let x = 0,
    y = 0,
    angulo = 0;
  switch (paso) {
    case 'trote':
      y = -3 * abs(s);
      angulo = 0.09 * c;
      break;
    case 'flotar':
      y = 3 * s - 3;
      x = 1.6 * c;
      break;
    case 'levitar':
      y = 2 * cos(2 * a) - 4;
      angulo = 0.12 * s;
      break;
    case 'pisar':
      y = -2 * max(0, s);
      angulo = 0.08 * c;
      break;
    case 'aletear':
      y = -3 + 2.2 * s;
      angulo = 0.12 * c;
      break;
    case 'guardia':
      x = 4 * pulso - 2 * carga;
      angulo = -0.08 * c + 0.24 * pulso;
      break;
    case 'pulso':
      y = -2 * abs(c);
      x = 2 * s;
      break;
    case 'abrir':
      angulo = 0.12 * s;
      y = -4 * carga;
      break;
    case 'brinco':
      y = -7 * max(0, s);
      angulo = -0.15 * c * max(0, s);
      break;
    case 'planear':
      y = 2 * s - 4;
      angulo = 0.2 * c;
      x = 2 * c;
      break;
    case 'rodar':
      angulo = e.carrera && e.carrera <= t ? a : 0.21 * s;
      y = -abs(2 * c);
      break;
    case 'serpentear':
      angulo = 0.19 * s;
      x = 2 * c;
      y = 1.5 * sin(2 * a);
      break;
    case 'pasos':
      angulo = 0.13 * s;
      y = -1.8 * abs(c);
      break;
    case 'reptar':
      x = 2 * s;
      angulo = 0.07 * sin(2 * a);
      break;
    case 'estatua':
      y = -2 * carga + pulso * 2;
      break;
    case 'danza':
      x = 3 * c;
      angulo = 0.15 * s;
      y = -3 * abs(s);
      break;
    case 'pincel':
      x = 4 * s;
      y = -4 + c * 3;
      angulo = 0.31 * c;
      break;
    case 'inflar':
      y = -2 * s - 4 * carga;
      break;
    case 'saludo':
      angulo = -0.14 * max(s, 0);
      y = -2 * max(s, 0);
      break;
    case 'picado':
      angulo = 0.38 * max(s, 0);
      y = 4 * s - 5;
      break;
    case 'retroceso':
      x = -6 * pulso;
      angulo = -0.18 * pulso;
      break;
    case 'navegar':
      y = 2 * c - 5;
      angulo = 0.09 * s;
      break;
  }
  g.scale(z / 40, z / 40);
  const pixel = (x, y, w, h, t) => {
    g.fillStyle = t;
    g.fillRect(round(x), round(y), w, h);
  };
  const linea = (x, y, X, Y, t, n = 1) => {
    const d = max(1, round(max(abs(X - x), abs(Y - y))));
    for (let i = 0; i <= d; i++) pixel(x + ((X - x) * i) / d, y + ((Y - y) * i) / d, n, n, t);
  };
  const brillo = (x, y, t = oro) => {
    pixel(x - 2, y, 5, 1, t);
    pixel(x, y - 2, 1, 5, t);
    pixel(x, y, 1, 1, luna);
  };
  const circulo = (x, y, r, t, grosor = 1, inicio = 0, fin = tau) => {
    g.beginPath();
    g.arc(x, y, r, inicio, fin);
    g.lineWidth = grosor;
    g.strokeStyle = t;
    g.stroke();
  };
  const altura = round(y) - 5;
  if (rango >= 2) {
    for (let i = 0; i < rango; i++) {
      const b = edad * 0.09 + (i * tau) / rango;
      pixel(18 * cos(b), 7 + 4 * sin(b), 2, 2, tono);
    }
    if (rango >= 3) {
      circulo(0, altura, 19, tono + '94', 1, a * 0.23, a * 0.23 + 2);
      circulo(0, altura, 19, tono + '94', 1, a * 0.23 + Math.PI, a * 0.23 + Math.PI + 2);
    }
    if (rango === 4)
      for (let k = 0; k < 8; k++) {
        const b = (k * tau) / 8 + edad * 0.018;
        linea(17 * cos(b), altura + 17 * sin(b), 22 * cos(b), altura + 22 * sin(b), oro, 1);
      }
  }
  g.translate(round(x), altura);
  if (angulo) g.rotate(angulo);
  if (carga > 0) {
    const radio = 20 - 8 * carga;
    for (let k = 0; k < 4; k++) {
      const b = k * 1.571 + edad * 0.14;
      pixel(radio * cos(b) - 1, radio * sin(b) - 1, 3, 3, '#ff5360');
    }
  }
  // Plumas y humo nacen detrás del cuerpo. Las armas pasan delante al atacar.
  if (paso === 'aletear' || paso === 'planear') {
    for (const lado of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        linea(-5, 0, -15 - i * 2, lado * (7 + i * 3 + s * 6), i === 1 ? luna : color, 1);
    }
  }
  if (efecto === 'soles' || efecto === 'petalos' || efecto === 'plumas' || efecto === 'cristales') {
    const n = efecto === 'soles' ? 9 : 5;
    for (let i = 0; i < n; i++) {
      const b = (i * tau) / n + edad * 0.05;
      const d = 17 + carga * 3 + sin(a + i) * 2;
      const col =
        efecto === 'soles'
          ? oro
          : efecto === 'petalos'
            ? '#ff9dc7'
            : efecto === 'cristales'
              ? '#9cfbff'
              : color;
      linea((d - 5) * cos(b), (d - 5) * sin(b), d * cos(b), d * sin(b), col, 2);
      pixel(d * cos(b), d * sin(b), 2, 2, luna);
    }
  }
  const celda =
    e.flash > tiempo
      ? 11
      : carga > 0
        ? 8 + Math.min(3, Math.floor(carga * 4))
        : pulso > 0
          ? 12 + Math.min(3, Math.floor((1 - pulso) * 4))
          : Math.floor((edad / ritmo + (e.id % 1)) * 8) % 8;
  if (e.ilustracion) e.ilustracion(g, celda);
  else if (!rival(g, m, id, e.fotograma ?? celda)) g.drawImage(imagen, -20, -20, 40, 40);
  const golpe = sin((1 - pulso) * Math.PI);
  const giro = edad * 0.12;
  const destello = 5 + 9 * pulso;
  switch (efecto) {
    case 'luna':
    case 'hoz':
    case 'sable':
    case 'doble':
    case 'zarpas': {
      const doble = efecto === 'doble' || efecto === 'zarpas' || (m === 2 && id === 44);
      for (const lado of doble ? [-1, 1] : [1]) {
        const inicio = lado * (0.25 * s + 1.6 * golpe);
        const radio = efecto === 'luna' ? 8 : efecto === 'hoz' ? 11 : 16;
        const centro = efecto === 'luna' ? 10 : 1;
        circulo(centro, -3, radio, efecto === 'luna' ? oro : color, 2, inicio - 1.25, inicio + 0.3);
        brillo(centro + radio * cos(inicio - 1.25), -3 + radio * sin(inicio - 1.25), luna);
      }
      break;
    }
    case 'sol':
    case 'orbe':
    case 'portal':
    case 'moneda':
    case 'pocion':
    case 'semillas': {
      const n = efecto === 'pocion' || efecto === 'semillas' ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const b = giro + (i * tau) / n;
        const u = n > 1 ? 18 * cos(b) : 12,
          v = n > 1 ? 15 * sin(b) : -11 + 3 * s;
        const col = efecto === 'pocion' ? '#c0ff33' : efecto === 'portal' ? '#c258fd' : oro;
        const r = efecto === 'sol' ? 6 + sin(a) + carga * 3 : 3;
        circulo(u, v, r, negro, 3);
        circulo(u, v, r, col, 2);
        if (efecto === 'sol') circulo(u, v, 3, luna, 5);
        else pixel(u - 1, v - 1, 2, 2, luna);
      }
      break;
    }
    case 'trueno':
    case 'cadena':
    case 'seda':
    case 'tinta':
    case 'cascada':
    case 'velas': {
      const n = efecto === 'cascada' || efecto === 'velas' ? 3 : 2;
      const col =
        efecto === 'tinta'
          ? '#ea477b'
          : efecto === 'cadena'
            ? '#caa29c'
            : efecto === 'seda'
              ? luna
              : '#63e6ff';
      for (let k = 0; k < n; k++) {
        const x = efecto === 'velas' ? -17 : n === 2 ? k * 31 - 16 : k * 7 - 7;
        for (let i = 0; i < 6; i++) {
          const v = efecto === 'velas' ? k * 3 + 10 : efecto === 'cascada' ? i * 3 : i * 4 - 7;
          const u = x + sin(a + i * 0.9) * (efecto === 'trueno' ? 4 : 2) - (efecto === 'velas' ? i * 2 : 0);
          pixel(u, v + ((edad + i) % 3), 2, efecto === 'cadena' ? 2 : 3, col);
        }
      }
      break;
    }
    case 'puno':
    case 'maza':
    case 'baston':
    case 'lanza':
    case 'arco':
    case 'canon':
    case 'taladro':
    case 'pico':
    case 'lengua':
    case 'aguja': {
      const alto = ['maza', 'lanza', 'baston'].includes(efecto);
      const u = alto ? 11 + sin(a * 0.5) * 3 : 14 + golpe * 7;
      const v = alto ? -17 + golpe * 13 : efecto === 'canon' ? -7 : 3 * s;
      const col = efecto === 'lengua' ? '#ff729c' : efecto === 'baston' ? color : oro;
      if (alto) linea(8, 10, u, v, oro, 2);
      if (efecto === 'lengua' || efecto === 'taladro' || efecto === 'aguja')
        linea(9, 2, u + 4 * s, v, col, 2);
      if (efecto === 'maza' || efecto === 'puno') {
        pixel(u - 3, v - 2, 8, 6, negro);
        pixel(u - 2, v - 1, 6, 4, col);
      }
      if (efecto === 'arco') circulo(8, v, 9, oro, 1, -1.2, 1.2);
      if (efecto === 'canon' && pulso > 0) circulo(u + 3, v, destello * 0.5, '#ff7623', 3);
      brillo(u, v, col);
      break;
    }
    case 'puerta':
    case 'placas':
    case 'escudo':
    case 'sello':
    case 'papel':
    case 'escamas':
    case 'hoja': {
      const k = efecto === 'puerta' ? 0 : 13;
      const d = 4 + carga * 5;
      for (const lado of [-1, 1]) {
        pixel(k + lado * d, -4 + s * 3, 2, 7, tono);
        pixel(k + lado * d - 1, -3 + s * 3, 3, 2, luna);
      }
      break;
    }
    case 'corona':
    case 'puas':
    case 'cuernos':
    case 'antenas':
    case 'pinza':
    case 'colmillos': {
      const n = efecto === 'puas' ? 7 : efecto === 'corona' ? 5 : 2;
      for (let k = 0; k < n; k++) {
        const b = -2.37 + (1.6 * k) / (n - 1) + (efecto === 'pinza' ? 1.57 : 0);
        const d = 17 + 2 * s + golpe * 4;
        linea(13 * cos(b), 13 * sin(b), d * cos(b), d * sin(b), tono, 2);
        pixel(d * cos(b), d * sin(b), 2, 2, luna);
      }
      break;
    }
    case 'notas':
    case 'cuentas':
    case 'faroles':
    case 'enjambre':
    case 'espiritus':
    case 'shuriken':
    case 'loto':
    case 'turbina': {
      const n = efecto === 'enjambre' ? 5 : efecto === 'faroles' ? 2 : 3;
      for (let k = 0; k < n; k++) {
        const b = giro + (k * tau) / n;
        const u = efecto === 'faroles' ? k * 30 - 15 : 18 * cos(b),
          v = efecto === 'faroles' ? 7 + s * 3 : 16 * sin(b);
        if (efecto === 'notas') {
          pixel(u, v, 3, 2, luna);
          pixel(u + 2, v - 5, 1, 6, luna);
        } else if (efecto === 'enjambre') {
          pixel(u - 2, v, 5, 3, negro);
          pixel(u, v, 2, 3, oro);
          pixel(u - 1, v - 2, 4, 1, luna);
        } else if (efecto === 'turbina' || efecto === 'shuriken') linea(u * 0.58, v * 0.58, u, v, tono, 2);
        else brillo(u, v, efecto === 'faroles' ? oro : color);
      }
      break;
    }
    case 'ojo':
      pixel(8 + 4 * c, -3, 5, 3, '#ff325f');
      pixel(9 + 4 * c, -4, 1, 4, luna);
      break;
    case 'ondas':
    case 'viento':
    case 'burbuja': {
      const d = (edad % 20) / 20;
      circulo(0, 0, 10 + d * 10, efecto === 'burbuja' ? '#88ecff' : color, 1, -1 + d, 1 + d);
      break;
    }
    default: {
      const col = {
        vapor: luna,
        polen: oro,
        llama: '#ff742d',
        nieve: '#92deff',
        nube: '#d894ff',
        humo: '#ccb0cd',
        brasa: '#ff7352',
        lava: '#ff5721',
        gotas: '#7fe8ff',
        mecha: '#fff489',
        acido: '#dfff46',
        polvo: '#d6ae74',
        brote: '#77eb82',
      }[efecto];
      if (!col) break;
      for (let k = 0; k < 3; k++) {
        const b = (edad * 1.3 + k * 9) % 25;
        pixel(-11 - b * 0.34 + sin(a + k) * 3, 7 - b, 2, k === 1 ? 3 : 2, col);
      }
    }
  }
  if (pulso > 0.12) brillo(14 + 4 * pulso, 0, luna);
}
