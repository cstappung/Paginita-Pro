import { crearOcaso, duracionOcaso } from './ocaso.mjs';
import { gloria, legendarias, finRuleta, duracionGloria } from './gloria.mjs';
import { epilogos, prologos } from './cronicas.mjs';
import { ajustarLienzo, plano } from './resolucion.mjs';
import { ilustrar, panoramica, contrincante, astrolabio } from './laminas.mjs';
import { icono } from './iconos.mjs';
import { rareza, rarezas, reliquias, tonos } from './botin.mjs';
import { heroes, mapas, guardianes } from './motor.mjs';
import { retratoHeroe as heroe } from './arte.mjs';
import { partituraEscena, detener, sonido } from './sonido.mjs';

const tramo = (t, inicio, duracion) => Math.min(1, Math.max(0, (t - inicio) / duracion));
const abrir = (t) => 1 - (1 - t) ** 3;
function destello(g, x, y, r, color) {
  const luz = g.createRadialGradient(x, y, 0, x, y, r);
  luz.addColorStop(0, color);
  luz.addColorStop(1, color + '00');
  g.fillStyle = luz;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function tesoro(g, t, color) {
  const salto = abrir(tramo(t, 0, 0.26));
  const tapa = abrir(tramo(t, 0.46, 0.25));
  const vuelo = tramo(t, 0.46, 0.92);

  g.save();
  g.translate(
    180 + (t > 0.28 && t < 0.46 ? Math.round(2 * Math.sin(105 * t)) : 0),
    Math.round(107 - 88 * (1 - salto)),
  );
  if (tapa) {
    g.save();
    g.globalAlpha = tapa * 0.35;
    g.rotate(t * 0.3);
    for (let i = 0; i < 18; i++) {
      g.rotate(Math.PI / 9);
      g.fillStyle = i % 2 ? color : '#ffcc51';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-6, -90 * tapa);
      g.lineTo(7, -90 * tapa);
      g.fill();
    }
    g.restore();
    destello(g, 0, -12, 84, color);
    for (let i = 0; i < 22; i++) {
      const x = Math.round((i % 2 ? 1 : -1) * (45 + i * 5) * vuelo);
      const y = Math.round((150 * vuelo - 110 - 33 * (i % 5)) * vuelo);
      const ancho = 1 + Math.round(3 * Math.abs(Math.cos(vuelo * 15 + i)));
      g.fillStyle = '#874314';
      g.fillRect(x - ancho - 1, y - 5, ancho * 2 + 2, 11);
      g.fillStyle = '#ffc434';
      g.fillRect(x - ancho, y - 5, ancho * 2, 9);
      g.fillStyle = '#fff7bb';
      g.fillRect(x - ancho, y - 4, ancho, 4);
    }
  }
  // Las bisagras giran detrás de la caja. El broche sale despedido.
  const bloque = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const oro = '#ffa52b',
    luz = '#fff096',
    sombra = '#561e37',
    marco = '#210f2a';
  g.save();
  g.translate(0, Math.round(-17 * tapa));
  g.scale(1, 1 - 0.65 * Math.sin(Math.PI * tapa));
  bloque(-33, -17, 66, 20, marco);
  bloque(-28, -21, 56, 6, marco);
  bloque(-30, -15, 60, 16, oro);
  bloque(-26, -18, 52, 5, luz);
  bloque(-21, -15, 42, 14, tapa > 0.4 ? sombra : '#c54026');
  bloque(-21, -14, 42, 3, tapa > 0.4 ? marco : '#f9823b');
  for (const x of [-28, 23]) bloque(x, -15, 4, 12, luz);
  g.restore();
  bloque(-33, 0, 66, 28, marco);
  bloque(-30, 1, 60, 24, sombra);
  bloque(-28, 6, 56, 14, '#b83528');
  bloque(-27, 7, 54, 4, '#f0692b');
  for (const x of [-30, 21]) {
    bloque(x, 3, 9, 21, oro);
    bloque(x, 4, 3, 18, luz);
    bloque(x + 3, 16, 3, 3, sombra);
  }
  bloque(-34, -3, 68, 7, marco);
  bloque(-32, -2, 64, 4, oro);
  bloque(-31, -3, 62, 2, luz);
  bloque(-28, 21, 56, 2, oro);
  // Remaches, veta y esmalte del cierre, trazados a resolución de pantalla.
  for (const lado of [-1, 1]) {
    for (const y of [5, 18]) {
      bloque(25 * lado - 1, y, 2.5, 2.5, '#843638');
      bloque(25 * lado - 1, y, 1.5, 1.5, luz);
    }
    for (let k = 0; k < 4; k++) {
      bloque(lado < 0 ? -20 : 8, 7 + 3.5 * k, 12, 0.5, '#8f242b');
      bloque(lado < 0 ? -20 : 8, 7.5 + 3.5 * k, 12, 0.35, '#ff9755');
    }
    g.save();
    g.translate(14 * lado, 13);
    g.rotate(Math.PI / 4);
    bloque(-3, -3, 6, 6, sombra);
    bloque(-2.5, -2.5, 5, 5, oro);
    bloque(-1.6, -1.6, 3.2, 3.2, color);
    bloque(-1, -1, 1.3, 1.3, luz);
    g.restore();
  }
  if (vuelo < 0.46) {
    g.save();
    g.translate(vuelo * 23, -90 * vuelo);
    g.rotate(vuelo * 6);
    bloque(-9, -8, 18, 19, marco);
    bloque(-7, -6, 14, 15, oro);
    bloque(-7, -6, 14, 3, luz);
    bloque(-3, -2, 6, 6, marco);
    bloque(-1, 3, 2, 4, marco);
    g.restore();
  }
  g.restore();
}
// Tres carretes. Las casillas intermedias son visuales y nunca llaman al
// generador del botín. Las tres paradas son la oferta que conserva el cofre.
function ruleta(g, t, cartas, sonados, breve) {
  const arranque = abrir(tramo(t, 0.47, 0.29));
  if (!arranque) return;
  const lista = reliquias;
  for (let i = 0; i < 3; i++) {
    const id = cartas[i],
      x = 180 + (i - 1) * 64;
    const avance = tramo(t, 0.53, 1.02 + i * 0.23);
    const casillas = 12 + i * 2;
    const giro = casillas * (1 - avance) ** 2 * (1 + 1.2 * avance);
    const k = Math.floor(giro);
    if (!breve && i === 1 && sonados.tick !== k) sonido('trinquete', k);
    if (i === 1) sonados.tick = k;
    const color = tonos[rareza(id)];
    if (avance === 1 && !sonados[i]) {
      sonados[i] = true;
      if (!breve) sonido('parada' + i, i, (i - 1) * 0.53);
    }
    g.save();
    g.translate(x, Math.round(52 + 35 * (1 - arranque)));
    g.scale(arranque, arranque);
    const sello = tramo(t, 1.55 + 0.23 * i, 0.37);
    if (avance === 1) {
      destello(g, 0, 0, 61, color);
      explosion(g, 0, 0, sello, color, 42);
      const golpe = 1 + 0.13 * Math.sin(Math.PI * sello);
      g.scale(golpe, golpe);
    }
    g.fillStyle = '#21112e';
    g.fillRect(-30, -28, 60, 56);
    g.fillStyle = avance === 1 ? color : '#ce8649';
    g.fillRect(-28, -26, 56, 52);
    g.fillStyle = '#14132c';
    g.fillRect(-26, -24, 52, 48);
    g.beginPath();
    g.rect(-26, -24, 52, 48);
    g.clip();
    for (let n = k; n <= k + 1; n++) {
      const f = n === 0 ? id : (id + 17 * n + i * 3) % lista.length;
      const y = Math.round((giro - n) * 48);
      g.drawImage(icono(lista[f][2]), -20, y - 20, 40, 40);
    }
    g.restore();
  }
}
function explosion(g, x, y, u, color, radio) {
  if (u <= 0 || u >= 1) return;
  g.save();
  g.translate(x, y);
  g.globalAlpha = 1 - u;
  g.strokeStyle = color;
  g.lineWidth = 2 + 4 * (1 - u);
  g.beginPath();
  g.arc(0, 0, abrir(u) * radio, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 54; i++) {
    const a = i * 2.4,
      r = (0.3 + (i % 11) * 0.09) * radio * abrir(u);
    g.fillStyle = i % 2 ? color : '#fff9d5';
    g.fillRect(
      Math.round(Math.cos(a) * r),
      Math.round(Math.sin(a) * r + u * u * 14),
      (i % 4) + 1,
      2 + (i % 2),
    );
  }
  g.restore();
}
function renacer(g, j, t) {
  const color = '#ffdb68',
    sube = abrir(tramo(t, 0, 0.52)),
    pulso = tramo(t, 0.82, 0.92);
  const y = 90 + (1 - sube) * 65;
  destello(g, 180, y, 135, color);
  g.save();
  g.translate(180, y);
  for (let k = 0; k < 32; k++) {
    g.rotate(Math.PI / 16);
    g.fillStyle = k % 2 ? '#fff1aa58' : '#75ffef67';
    g.fillRect(-1, -120 * (0.8 + 0.2 * Math.cos(t * 6 + k)), 2 + (k % 4), 62);
  }
  g.restore();
  for (let lado of [-1, 1]) {
    g.save();
    g.translate(180, y);
    g.scale(lado, 1);
    for (let i = 0; i < 7; i++) {
      const arco = (sube * 0.85 + 0.16) * Math.cos(i * 0.15 + t * 0.18);
      g.fillStyle = i % 2 ? '#fff4bc' : '#ffb735';
      g.beginPath();
      g.moveTo(15, 14);
      g.lineTo(128 - i * 10, 43 - 99 * arco + i * 4);
      g.lineTo(84 - i * 8, 48 - 70 * arco + i * 3);
      g.lineTo(17, 26);
      g.fill();
    }
    g.restore();
  }
  const lado = 108 * sube * (1 - pulso);
  g.drawImage(icono('era110'), 180 - lado / 2, y - lado / 2, lado, lado);
  if (pulso > 0) {
    const tam = 126 * abrir(pulso);
    heroe(g, j.h, 3, Math.min(7, Math.floor(pulso * 8)), 180, 87, tam);
    explosion(g, 180, 88, pulso, color, 185);
  }
}
function prologo(g, j, t, color, margen) {
  const u = abrir(tramo(t, 0, 0.65)),
    final = tramo(t, 2.5, 0.51);
  g.save();
  g.translate(180, 76);
  destello(g, 0, 0, 104, color);
  astrolabio(g, 70 + 8 * final, t, color);
  // La firma del viajero rompe los doce sellos del reloj.
  for (let lado of [-1, 1]) {
    g.save();
    g.scale(lado, 1);
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.fillStyle = '#fff6d1';
    for (let i = 0; i < 3; i++) {
      const a = t * 3 + i * 2.094,
        x = 75 + i * 30,
        y = Math.sin(a) * 23;
      g.beginPath();
      switch (j.h) {
        case 0:
          g.moveTo(47, y);
          for (let n = 1; n <= 10; n++)
            g.lineTo(47 + n * 12, y + Math.sin(n * 47 + Math.floor(t * 14) + i) * 14);
          break;
        case 1:
          g.ellipse(0, 0, (98 + 18 * i) * u, 25 + i * 6, Math.sin(t) * 0.4, 0, 6.284);
          g.fillRect(x * Math.cos(a), Math.sin(a) * 35, 4, 4);
          break;
        case 2:
          g.moveTo(35, y);
          g.lineTo(175, y - 15);
          g.ellipse(x, y, 6, 4, -0.4, 0, 6.284);
          g.moveTo(x + 5, y);
          g.lineTo(x + 5, y - 21);
          break;
        case 3:
          g.arc(0, 0, 88 + i * 19, a, a + 1.36);
          g.lineWidth = 5;
          break;
        case 4:
          g.moveTo(x - 9, y);
          g.lineTo(x, y - 21);
          g.lineTo(x + 10, y);
          g.lineTo(x, y + 17);
          g.closePath();
          g.fillRect(x - 2, y - 9, 4, 15);
          break;
        case 5:
          g.moveTo(x, -64);
          g.lineTo(x, 55);
          g.moveTo(x - 12, y);
          g.lineTo(x + 12, y);
          g.fillRect(x - 2, y - 2, 5, 5);
          break;
        case 6:
          g.moveTo(22, 36);
          for (let n = 0; n < 44; n++) g.lineTo(22 + 3 * n, 36 - n + Math.sin(n * 0.2 + a) * 14);
          break;
        case 7:
          g.arc(x, y, 20, 0.4, 4.9);
          g.arc(x + 6, y - 4, 14, 4.9, 0.4, true);
          break;
      }
      g.stroke();
    }
    g.restore();
  }
  const tam = 134 + 25 * (1 - u);
  ilustrar(g, j.h, 0, -2, tam * 0.94);
  explosion(g, 0, 0, final, color, 218);
  g.restore();
  const y = 137 + Math.min(margen * 0.28, 35);
  g.fillStyle = '#0c0824eb';
  g.fillRect(0, y, 360, 66);
  g.fillStyle = color;
  g.fillRect(40, y, 280, 1);
  g.textAlign = 'center';
  g.font = '16px Negra';
  g.fillText(heroes[j.h][0], 180, y + 20);
  g.font = '12px Negra';
  g.fillStyle = '#fff4da';
  prologos[j.h].forEach((linea, i) => g.fillText(linea, 180, y + 38 + i * 16, 346));
}
// La misma firma que rompe el reloj durante el prólogo alcanza al guardián.
function golpeDeEntrada(g, h, u, color) {
  const avance = abrir(Math.min(1, u * 1.85)),
    largo = 172 * avance;
  const blanco = '#fff8d7';
  g.save();
  g.translate(104, 101);
  g.rotate(-0.184);
  g.globalAlpha = 1 - u ** 2;
  g.lineJoin = 'round';
  destello(g, largo, 0, 48, color);
  function trazo(ancho) {
    g.strokeStyle = color;
    g.lineWidth = ancho + 4;
    g.stroke();
    g.strokeStyle = blanco;
    g.lineWidth = ancho;
    g.stroke();
  }
  if (h === 0) {
    // Arcos fracturados con ramificaciones que cambian a cada descarga.
    for (let k = -1; k <= 1; k++) {
      g.beginPath();
      g.moveTo(0, 0);
      for (let n = 1; n <= 14; n++) {
        const dy = Math.sin(n * 32.5 + Math.floor(u * 9) * 13 + k * 3);
        g.lineTo((n * largo) / 14, (dy * 13 + k * 20) * Math.sin((n * Math.PI) / 14));
      }
      trazo(k ? 1 : 3);
    }
  } else if (h === 1) {
    g.translate(largo, 0);
    const r = 6 + Math.sin(Math.PI * u) * 27;
    g.fillStyle = '#0b071b';
    g.beginPath();
    g.arc(0, 0, r, 0, 2 * Math.PI);
    g.fill();
    trazo(2);
    for (let k = -1; k <= 1; k++) {
      g.beginPath();
      g.ellipse(0, 0, 2 * r, r * 0.3, u * 0.9 + k * 0.42, 0, Math.PI);
      trazo(1);
    }
  } else if (h === 2) {
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      for (let x = 0; x < largo; x += 3) g.lineTo(x, k * 6 + Math.sin(x / 22 - u * 6) * 11);
      g.strokeStyle = color;
      g.lineWidth = 1;
      g.stroke();
    }
    g.fillStyle = blanco;
    for (let x = largo; x > 0; x -= 38) {
      const y = Math.sin(x / 22 - u * 6) * 11;
      g.beginPath();
      g.ellipse(x, y, 7, 4, -0.6, 0, 6.284);
      g.fill();
      g.fillRect(x + 4, y - 21, 2, 21);
    }
  } else if (h === 3) {
    for (const k of [-1, 1]) {
      g.globalAlpha = (1 - u) * 0.75;
      heroe(g, h, 2, Math.floor(u * 8), largo - 16, k * 34, 69);
    }
    g.globalAlpha = 1 - u * u;
    g.fillStyle = '#cd373a';
    g.fillRect(0, -5, largo, 10);
    g.fillStyle = '#ffdc61';
    for (let x = largo - 7; x > 0; x -= 31) g.fillRect(x, -7, 7, 14);
    g.fillStyle = blanco;
    g.fillRect(0, -4, largo, 2);
  } else if (h === 4) {
    g.translate(largo, 0);
    for (let k = 0; k < 3; k++) {
      g.rotate(2.094);
      g.beginPath();
      g.ellipse(0, 0, 48, 15, 0, 0, 6.284);
      trazo(1);
      const x = 48 * Math.cos(u * 10),
        y = 15 * Math.sin(u * 10);
      g.fillStyle = blanco;
      g.fillRect(x - 3, y - 3, 7, 7);
    }
    g.fillStyle = '#1b182c';
    g.beginPath();
    g.arc(0, 0, 14, 0, 6.284);
    g.fill();
    g.fillStyle = '#b1ff5f';
    for (let k = 0; k < 3; k++) {
      g.rotate(2.094);
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 11, 0, 1.047);
      g.fill();
    }
  } else if (h === 5) {
    for (let i = 0; i < 3; i++) {
      const x = 82 + i * 46,
        y = -134 + 172 * abrir(tramo(u, i * 0.073, 0.46));
      g.beginPath();
      g.moveTo(x, y - 115);
      g.lineTo(x, y);
      g.moveTo(x - 14, y - 53);
      g.lineTo(x + 14, y - 53);
      trazo(4);
    }
  } else if (h === 6) {
    for (const lado of [-1, 1]) {
      g.beginPath();
      let y = 0;
      for (let x = 0; x <= largo; x += 2) {
        y = lado * Math.sin(x / 19 - u * 6) * 17;
        g.lineTo(x, y);
      }
      trazo(2);
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(largo, y, 12, 7, 0, 0, 6.284);
      g.fill();
      g.fillStyle = blanco;
      g.fillRect(largo + 4, y - 4, 3, 3);
      g.fillRect(largo + 5, y + 5, 2, 6);
    }
  } else {
    for (let i = -1; i <= 1; i++) {
      g.save();
      g.rotate(i * 0.18);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(largo, 0);
      g.moveTo(largo - 12, -7);
      g.lineTo(largo, 0);
      g.lineTo(largo - 12, 7);
      trazo(2);
      g.restore();
    }
  }
  g.restore();
}
function duelo(g, j, t, color) {
  const entra = abrir(tramo(t, 0.04, 0.75)),
    choque = tramo(t, 1.06, 0.57);
  const regreso = abrir(tramo(t, 1.32, 0.66));
  const x = 84 * entra + 96 * regreso;
  const y = 92 - 21 * Math.sin(Math.PI * entra);
  g.save();
  g.globalAlpha = 1 - choque;
  const jefe = 322 - 54 * entra + 65 * choque;
  destello(g, jefe, 78, 96, '#ff3e5c');
  g.translate(jefe, 80);
  contrincante(g, j.m);
  g.restore();
  destello(g, x, y, 96, color);
  const pose = entra < 1 ? 1 : regreso < 1 ? 3 : 0;
  const celda = pose === 3 ? Math.floor(7 * tramo(t, 0.77, 0.69)) : Math.floor(t * 13) % 8;
  heroe(g, j.h, pose, celda, x, y, 105 + 26 * regreso);
  const corte = tramo(t, 0.81, 0.75);
  if (corte > 0 && corte < 1) golpeDeEntrada(g, j.h, corte, color);
  explosion(g, 258, 76, choque, color, 135);
}
export function secuencia(j, tipo, continuar) {
  const cofre = tipo === 'cofre',
    fin = tipo === 'fin';
  const especiales = cofre || tipo === 'hallazgo' ? legendarias(j) : [];
  const revelar = especiales.length > 0;
  const cartas = cofre ? j.opciones : [];
  const rango = Math.max(0, ...cartas.map(rareza));
  const revive = tipo === 'lira';
  const color = cofre ? tonos[rango] : fin ? '#ff897b' : revive ? '#ffda68' : heroes[j.h][1];
  const titulo = cofre
    ? 'Tesoro del cofre'
    : fin
      ? j.bajas === 1
        ? '1 baja'
        : j.bajas.toLocaleString('es-CL') + ' bajas'
      : revive
        ? 'Lira de Eurídice'
        : mapas[j.m][0];
  const detalle = cofre
    ? 'Elige tu recompensa'
    : fin
      ? 'Cae ' + heroes[j.h][0]
      : revive
        ? 'Vida completa · 3 s de protección'
        : heroes[j.h][0] + ' · ' + mapas[j.m][1];
  const mundo = document.querySelector('#mundo');
  const sonados = {};
  const dialogo = document.createElement('dialog');
  dialogo.id = 'cine';
  dialogo.setAttribute('aria-label', titulo + ' · ' + detalle);
  const pantalla = document.createElement('canvas');
  let alto;
  function encuadrar() {
    alto = innerHeight > innerWidth ? Math.min(488, Math.floor((360 * innerHeight) / innerWidth)) : 202;
    const proporcion = 360 / alto;
    dialogo.style.setProperty('--proporcion', proporcion);
    const w = Math.min(innerWidth, innerHeight * proporcion);
    ajustarLienzo(pantalla, w, w / proporcion);
    plano(pantalla, 360, alto);
  }
  encuadrar();
  addEventListener('resize', encuadrar);
  const g = pantalla.getContext('2d');
  g.imageSmoothingEnabled = true;
  const saltar = document.createElement('button');
  saltar.id = 'saltar';
  saltar.textContent = 'Saltar ›';
  dialogo.append(pantalla, saltar);
  document.body.append(dialogo);
  const breve = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intro = tipo === 'inicio';
  const ocaso = fin ? crearOcaso(j, mundo, breve) : null;
  const momento = cofre && !breve ? finRuleta : 0;
  const duracion = fin
    ? breve
      ? 3.1
      : duracionOcaso
    : revelar
      ? momento + (breve ? 1.52 : duracionGloria + 0.22 * (especiales.length - 1))
      : tipo === 'reintento'
        ? 0.94
        : intro
          ? 5.51
          : breve
            ? 0.72
            : cofre
              ? 2.58
              : 2.14;
  if (fin) dialogo.setAttribute('aria-label', detalle + '. ' + epilogos[j.h].join(' '));
  if (revelar)
    dialogo.setAttribute(
      'aria-label',
      'Botín legendario. ' + especiales.map((id) => reliquias[id][0]).join(', '),
    );
  if (intro)
    dialogo.setAttribute('aria-label', heroes[j.h][0] + '. ' + prologos[j.h].join(' ') + ' ' + titulo);
  let raf, limite,
    marca = false;
  function terminar() {
    if (!dialogo.open) return;
    clearTimeout(limite);
    cancelAnimationFrame(raf);
    removeEventListener('resize', encuadrar);
    dialogo.close();
    dialogo.remove();
    detener(true);
    continuar();
  }
  saltar.onclick = terminar;
  dialogo.oncancel = (e) => {
    e.preventDefault();
    terminar();
  };
  dialogo.onkeydown = (e) => {
    if (['Space', 'Enter'].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) terminar();
    }
  };
  dialogo.showModal();
  // Si el navegador deja de enviar fotogramas, se conserva la oferta
  // original y se continúa una sola vez, incluso si ya pulsaron Saltar.
  limite = setTimeout(terminar, duracion * 1000 + 450);
  partituraEscena(revelar && breve ? 'hallazgo' : tipo, j.m, rango, j.h, breve);
  if (intro) sonido('poder', j.h);
  const inicio = performance.now();
  function dibujar(ahora) {
    // El timestamp de RAF marca el comienzo del cuadro, que puede ser
    // anterior a la apertura del diálogo dentro del mismo evento.
    if (!dialogo.open) return;
    const tiempo = Math.max(0, (ahora - inicio) / 1000);
    if (tiempo >= duracion) return terminar();
    const prefacio = intro && tiempo < 3;
    const t =
      tipo === 'reintento'
        ? breve
          ? 2.12
          : 1 + tiempo * 1.55
        : breve
          ? cofre
            ? 2.45
            : prefacio
              ? 1.25
              : 2.12
          : intro && !prefacio
            ? tiempo - 3
            : tiempo;
    const paso = tiempo / duracion;
    const margen = (alto - 202) / 2;
    g.imageSmoothingEnabled = true;
    if (fin || (revelar && tiempo >= momento)) {
      if (fin) ocaso(g, tiempo, alto);
      else gloria(g, especiales, tiempo - momento, breve, alto);
      raf = requestAnimationFrame(dibujar);
      return;
    }
    panoramica(g, j.m, 360, alto, breve ? 0 : paso);
    if (revive) {
      const escala = Math.max(360 / mundo.width, alto / mundo.height) * (1 + 0.7 * abrir(tramo(t, 0, 0.84)));
      const w = mundo.width * escala,
        h = mundo.height * escala;
      g.drawImage(mundo, (360 - w) / 2, (alto - h) / 2, w, h);
    }
    g.fillStyle = '#10092195';
    g.fillRect(0, 0, 360, alto);
    g.fillStyle = color;
    for (let i = 0; i < Math.ceil(alto * 0.42); i++) {
      const x = Math.floor((i * 53 + 400 - t * ((i % 4) + 1) * 11) % 360);
      const y = Math.floor((i * 87 + alto * 2 - t * 12) % alto);
      g.fillRect(x, y, 1 + (i % 3), 1 + (i % 2));
    }
    if (prefacio) {
      g.save();
      g.translate(0, margen);
      prologo(g, j, t, color, margen);
      g.restore();
      raf = requestAnimationFrame(dibujar);
      return;
    }
    if (!marca && t >= (cofre ? 0.46 : revive ? 0.82 : 1.06)) {
      marca = true;
      sonido(cofre ? 'cofre' : revive ? 'legendaria' : 'choque');
    }
    g.save();
    g.translate(0, margen);
    if (cofre) {
      tesoro(g, t, color);
      ruleta(g, t, cartas, sonados, breve);
    } else if (revive) renacer(g, j, t);
    else duelo(g, j, t, color);
    g.restore();
    const borde = breve ? 9 : Math.round(9 + 92 * (1 - abrir(tramo(t, 0, 0.25))));
    g.fillStyle = '#0d0921';
    g.fillRect(0, 0, 360, borde);
    g.fillRect(0, alto - borde, 360, borde);
    g.save();
    g.translate(0, margen + Math.min(35, margen * 0.3));
    g.globalAlpha = abrir(tramo(t, 0.15, 0.35));
    g.fillStyle = '#10091ee8';
    g.fillRect(0, 145, 360, 49);
    g.fillStyle = color;
    g.fillRect(70, 145, 220, 1);
    g.textAlign = 'center';
    g.font = '18px Negra';
    g.fillStyle = '#fff2c8';
    const rotulo = cofre && t > 2 && cartas.length ? 'Tesoro ' + rarezas[rango] : titulo;
    g.fillText(rotulo, 180, 167, 346);
    g.font = '11px Negra';
    g.fillStyle = color;
    g.fillText(
      cofre && t < 2
        ? 'Abriendo…'
        : !cofre && !revive && t < 1.1
          ? heroes[j.h][0] + ' vs. ' + guardianes[j.m]
          : detalle,
      180,
      184,
      344,
    );
    g.restore();
    g.globalAlpha = 1;
    raf = requestAnimationFrame(dibujar);
  }
  dibujar(inicio);
}
