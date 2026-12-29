import { consejos } from './costas.mjs';
import { grabadora, maxSimbolos, maxTiempoClub, maxBajasClub } from './repeticion.mjs';
import { ronda } from './progresion.mjs';
let registro;
import { evasiones } from './motor.mjs';
import { rareza } from './botin.mjs';
import { baldosa, extension, orientar, trazar, muestra, isla } from './mundo.mjs';
import { armas, evolucion } from './arsenal.mjs';
import { radar } from './radar.mjs';
import { inventario, mostrarEleccion } from './inventario.mjs';
import { copiaIcono } from './iconos.mjs';
import {
  heroes,
  guardianes,
  objetivos,
  mapas,
  categoria,
  crear,
  paso,
  mejoras,
  fusiones,
  activa,
} from './motor.mjs';
import { sprites, listo, paisaje, pintar } from './arte.mjs';
import {
  iniciar,
  musica,
  detener,
  reactivar,
  recuperarSalida,
  probar,
  sonido,
  mezclar,
} from './sonido.mjs';
const $ = (s) => document.querySelector(s);
const mundo = $('#mundo'),
  menu = $('#menu'),
  hud = $('#hud'),
  modal = $('#modal'),
  boton = $('#activar');
const tactil = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
const cuenta = new URLSearchParams(location.search).get('cuenta') || 'local';
const teclas = new Set();
let h = 0,
  m = 0,
  j,
  modo = 'menu',
  prueba,
  ultimo = 0,
  resto = 0,
  especial = 0,
  stick,
  rumbo = 0,
  fondo;
const tiempo = (t) => Math.floor(t / 1800) + ':' + String(Math.floor(t / 30) % 60).padStart(2, '0');
function dimension() {
  const w = innerWidth,
    y = innerHeight;
  const escala =
    modo === 'menu' ? Math.max(1, y / 860) : Math.max(0.8, Math.min(w, y) / 300, Math.max(w, y) / 760);
  mundo.width = Math.round(w / escala);
  mundo.height = Math.round(y / escala);
  if (modo === 'menu') {
    const rect = $('#escena').getBoundingClientRect();
    fondo = paisaje(m, Math.round(rect.width / escala), Math.round(rect.height / escala));
    mundo.getContext('2d').drawImage(fondo, 0, 0);
  } else pintar(mundo, j, false);
}
addEventListener('resize', dimension);
function seleccionar(i) {
  h = i;
  const icono = boton.querySelector('canvas').getContext('2d');
  const runas = [
    [60, 120, 240, 480, 1022, 508, 56, 112, 96, 192, 128],
    [0, 248, 260, 514, 594, 546, 594, 514, 260, 248, 0],
    [0, 126, 126, 66, 66, 66, 78, 462, 462, 448, 0],
    [0, 7, 15, 30, 60, 120, 240, 480, 960, 896, 0],
    [0, 910, 910, 396, 136, 32, 0, 112, 248, 248, 0],
    [32, 112, 112, 112, 112, 112, 112, 1022, 32, 32, 112],
    [248, 508, 910, 682, 910, 508, 112, 32, 48, 24, 248],
    [32, 112, 248, 476, 910, 32, 32, 32, 112, 112, 168],
  ];
  icono.clearRect(0, 0, 11, 11);
  icono.fillStyle = '#26183c';
  runas[i].forEach((n, y) => {
    for (let x = 0; x < 11; x++) if (n & (1 << x)) icono.fillRect(10 - x, y, 1, 1);
  });
  const [n, color, arma, detalle, poder, desc, hp] = heroes[i];
  document.documentElement.style.setProperty('--acento', color);
  $('#nombre').textContent = n;
  $('#vida').textContent = hp + ' PV';
  $('#arma').textContent = arma;
  $('#detalle').textContent = detalle;
  $('#magia').textContent = 'Especial · ' + poder;
  $('#descripcion').textContent = desc;
  $('#rodar').setAttribute('aria-label', evasiones[i].join(' · '));
  $('#ayuda').textContent =
    (tactil ? 'Arrastra · ' : 'WASD · Shift · ') +
    evasiones[i][0] +
    ' · ' +
    (tactil ? 'Toca Poder' : 'Espacio poder · Tab mapa');

  const g = $('#figura canvas').getContext('2d');
  g.clearRect(0, 0, 256, 256);
  g.drawImage(sprites[i], 0, 0);
  [...$('#elenco').children].forEach((el, k) => {
    el.classList.toggle('activo', i === k);
    el.setAttribute('aria-pressed', i === k);
  });
}
heroes.forEach(([nombre], i) => {
  const b = document.createElement('button');
  b.title = nombre;
  b.setAttribute('aria-label', nombre);
  b.append(sprites[i]);
  b.onclick = () => seleccionar(i);
  $('#elenco').append(b);
});
const invitado = cuenta === 'invitado';
const sesion = {};
function leer(clave, base) {
  if (invitado) return sesion[clave] ?? base;
  try {
    return JSON.parse(localStorage.getItem(Club.storageKey(clave))) ?? base;
  } catch {
    return base;
  }
}
function guardar(clave, dato) {
  if (invitado) {
    sesion[clave] = dato;
    return;
  }
  try {
    localStorage.setItem(Club.storageKey(clave), JSON.stringify(dato));
  } catch {}
}
const mezcla = ['Música', 'Efectos'].map((nombre, i) => {
  const clave = 'hordabonk.audio.' + i;
  const label = document.createElement('label');
  label.className = 'mezcla';
  const input = document.createElement('input');
  input.type = 'range';
  input.value = leer(clave, i ? 82 : 75);
  mezclar(i, Number(input.value) / 100);
  input.oninput = () => {
    mezclar(i, Number(input.value) / 100);
    guardar(clave, input.value);
  };
  input.onchange = () => {
    probar(i);
  };
  label.append(nombre, input);
  return label;
});
function medallas() {
  const trofeos = leer('eclipse.victorias', {});
  [...$('#elenco').children].forEach((el, i) => {
    el.classList.toggle('victoria', !!trofeos[m + '-' + i]);
    el.title = heroes[i][0] + (trofeos[m + '-' + i] ? ' · Victoria' : '');
  });
}
function mapa(i) {
  m = (i + 3) % 3;
  Club.category(categoria(m));
  const actual = m;
  const preparar = () => {
    if (m === actual) isla(actual);
  };
  if (window.requestIdleCallback) window.requestIdleCallback(preparar);
  else setTimeout(preparar, 100);
  medallas();
  $('#region').textContent = mapas[m][0];
  $('#clima').textContent = ['Media luna · Portales', 'Delta · Corrientes', 'Espiral · Erupciones'][m];
  $('#zona').textContent = 'Mapa 0' + (m + 1) + ' / 03';
  dimension();
}
$('#antes').onclick = () => mapa(m - 1);
$('#despues').onclick = () => mapa(m + 1);
$('#ayuda').textContent = tactil
  ? 'Arrastra para moverte · Toca para esquivar'
  : 'WASD · Shift rodar · Espacio poder · Tab mapa · P pausa';
function soltar() {
  teclas.clear();
  rumbo = especial = 0;
  stick = null;
  $('#palanca').hidden = true;
}
function cuadro(titulo, texto, acciones) {
  soltar();
  const tabla = $('.club-ranking');
  if (tabla) document.body.append(tabla);
  modal.className = '';
  modal.replaceChildren();
  const tituloEl = document.createElement('h2');
  tituloEl.textContent = titulo;
  modal.append(tituloEl);
  const p = document.createElement('p');
  p.textContent = texto;
  modal.append(p);
  acciones.forEach(([nombre, fn, desc], i) => {
    const b = document.createElement('button');
    b.textContent = nombre;
    if (!i && !desc) b.className = 'primario';
    if (desc) {
      const d = document.createElement('p');
      d.textContent = desc;
      b.append(d);
    }
    b.onclick = () => {
      modal.close();
      fn();
    };
    modal.append(b);
  });
  modal.showModal();
}
function jugar() {
  iniciar(m);
  soltar();
  modo = 'juego';
  resto = 0;
  ultimo = performance.now();
  const s = crypto.getRandomValues(new Uint32Array(1))[0];
  j = crear(h, m, s, cuenta);
  registro = grabadora();
  prueba = { v: j.version, u: cuenta, h, m, s, a: '' };
  document.body.classList.add('jugando');
  menu.hidden = true;
  hud.hidden = false;
  Club.inmersivo(true, { apaisado: true });
  dimension();
  actualizar();
}
$('#jugar').onclick = jugar;
function volver() {
  detener(true);
  modo = 'menu';
  medallas();
  menu.hidden = false;
  hud.hidden = true;
  document.body.classList.remove('jugando');
  Club.inmersivo(false);
  dimension();
}
function reanudar() {
  reactivar();
  modo = 'juego';
  soltar();
  ultimo = performance.now();
  resto = 0;
}
let autonivel = leer('horda.autonivel', false);
$('#rapido').checked = autonivel;
function ajustarAuto(valor) {
  autonivel = valor;
  $('#rapido').checked = valor;
  guardar('horda.autonivel', valor);
}
$('#rapido').onchange = () => ajustarAuto($('#rapido').checked);
function pausa() {
  if (modo !== 'juego' && modo !== 'mochila') return;
  detener(true);
  modo = 'pausa';
  cuadro(
    'Pausa',
    mapas[m][0] +
      ' · Ronda ' +
      ronda(j.t) +
      ' · ' +
      j.bajas +
      ' bajas · Nv. ' +
      j.nivel +
      ' · ' +
      heroes[h][0] +
      '. ' +
      heroes[h][5] +
      ' ' +
      evasiones[h].join(' · ') +
      ' ' +
      (fusiones
        .filter((f) => activa(j, f))
        .map((f) => f[2])
        .join(' · ') || 'Combina dos mejoras compatibles de nivel 2 para fusionarlas.'),
    [
      ['Continuar', reanudar],
      [
        'Mochila',
        () => {
          modo = 'mochila';
          inventario(modal, j, () => {
            modal.close();
            pausa();
          });
        },
      ],
      ['Salir sin guardar', volver],
    ],
  );
  const auto = document.createElement('label');
  auto.className = 'autonivel';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = autonivel;
  input.onchange = () => {
    ajustarAuto(input.checked);
  };
  auto.append(input, 'Mejoras automáticas · Prioriza fusiones y armas');
  modal.append(auto, ...mezcla);
}
$('#pausa').onclick = pausa;
function ampliar() {
  if (modo === 'radar') {
    modal.close();
    reanudar();
    return;
  }
  if (modo !== 'juego') return;
  detener(true);
  modo = 'radar';
  cuadro(
    mapas[m][0],
    [
      'Campanas · Aturde y disipa balas.',
      'Lotos · Curación y raíces.',
      'Cráteres · Sella para ganar escudo.',
    ][m] + ' Puentes dorados. Toca para trazar la ruta.',
    [['Continuar', reanudar]],
  );
  modal.className = 'cartografia';
  const plano = document.createElement('canvas');
  plano.width = plano.height = 480;
  const descripcion = modal.querySelector('p');
  const titulo = modal.querySelector('h2');
  function describir() {
    const zona = j.regiones.find((z) => z.id === j.destino?.region);
    const total = j.regiones.filter((z) => z.lista).length;
    titulo.textContent = (zona?.nombre || mapas[m][0]) + ' · ' + total + '/4';
    descripcion.textContent = j.destino?.pasoEspecial
      ? consejos[m]
      : zona
        ? (zona.lista ? 'Reto superado' : zona.objetivo + ' · +1 ' + mejoras[zona.mejora][0]) +
          ' · Toca de nuevo para borrar la ruta.'
        : j.renovacion
          ? 'Nuevos retos en ' + Math.ceil((j.renovacion - j.t) / 30) + ' s. Toca para trazar una ruta.'
          : [
              'Esquiva en los portales azules.',
              'Los puentes dan impulso y raíces.',
              'Los atajos naranjas estallan.',
            ][m] + ' Toca un emblema para ver su reto.';
  }
  describir();
  radar(plano, j, true);
  plano.setAttribute('aria-label', 'Toca para marcar una ruta. Repite sobre el destino para borrarla.');
  plano.onclick = (e) => {
    const rect = plano.getBoundingClientRect();
    const destino = {
      x: extension * ((2 * (e.clientX - rect.left)) / rect.width - 1),
      y: extension * ((2 * (e.clientY - rect.top)) / rect.height - 1),
    };
    const cerca = plano.marcadores?.find((p) =>
      p.ancho
        ? Math.abs(p.u - destino.x) < p.ancho && Math.abs(p.v - destino.y) < 140
        : Math.hypot(p.u - destino.x, p.v - destino.y) <
          (p.origen.objetivo ? 245 : p.pasoEspecial ? 182 : 122),
    );
    const guia = trazar(j.m, cerca?.origen || destino);
    guia.pasoEspecial = !!cerca?.pasoEspecial;
    guia.region = cerca?.origen.objetivo ? cerca.origen.id : undefined;
    j.destino = j.destino && Math.hypot(j.destino.x - guia.x, j.destino.y - guia.y) < 100 ? null : guia;
    describir();
    radar(plano, j, true);
  };
  const guia = document.createElement('div');
  j.filtroMapa ??= 'destacados';
  for (const [id, nombre] of Object.entries({
    destacados: 'Retos',
    cofre: 'Cofres',
    arca: 'Arca',

    altar: 'Altar',
    forja: 'Forja',
    desafio: 'Duelo',
  })) {
    const ficha = document.createElement('button');
    ficha.type = 'button';
    ficha.setAttribute('aria-pressed', String(j.filtroMapa === id));
    ficha.append(copiaIcono(id === 'destacados' ? 'jefe' : id), nombre);
    ficha.onclick = () => {
      j.filtroMapa = id;
      for (const el of guia.children) el.setAttribute('aria-pressed', String(el === ficha));
      radar(plano, j, true);
    };
    guia.append(ficha);
  }
  radar(plano, j, true);
  modal.insertBefore(plano, modal.lastChild);
  modal.insertBefore(guia, modal.lastChild);
}
$('#radar').onclick = ampliar;

$('#atlas').onclick = () => {
  const tabla = modal.querySelector('.club-ranking');
  if (tabla) document.body.append(tabla);
  inventario(modal, null, () => modal.close());
};
const oroTexto = document.createElement('span');
$('#dinero').append(copiaIcono('doblon'), oroTexto);

modal.oncancel = (e) => {
  if (modo === 'radar') {
    e.preventDefault();
    ampliar();
  } else if (modo === 'mochila') {
    e.preventDefault();
    modal.close();
    pausa();
  } else if (modo === 'mejora') {
    e.preventDefault();
    if (j.oferta) elegir(4);
    else if (j.reto) elegir(2);
  } else if (modo === 'pausa') reanudar();
  else if (modo === 'fin') volver();
};
addEventListener('blur', () => {
  soltar();
  pausa();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    detener(true);
    pausa();
  }
});
function marcas() {
  const filas = leer(categoria(m), []);
  return Array.isArray(filas)
    ? filas.filter((f) => f && heroes[f.h] && Number.isInteger(f.n) && Number.isInteger(f.t))
    : [];
}
$('#ranking').onclick = () => {
  cuadro(
    'Bajas · ' + mapas[m][0],
    (invitado ? 'Esta visita' : 'En este dispositivo') +
      ' · ' +
      Object.keys(leer('eclipse.victorias', {})).length +
      '/24 medallas. Supera 5 minutos con cada héroe en cada mapa.',
    [['Volver', () => {}]],
  );
  const lista = document.createElement('ol');
  for (const f of marcas()) {
    const li = document.createElement('li');
    li.textContent = heroes[f.h][0] + ' · ' + f.n + ' · ' + tiempo(f.t);
    lista.append(li);
  }
  if (!lista.children.length) lista.textContent = 'Sin partidas';
  modal.insertBefore(lista, modal.lastChild);
  const tabla = $('.club-ranking');
  if (parent !== window && tabla) modal.insertBefore(tabla, modal.lastChild);
};
function final() {
  modo = 'fin';
  const medalla = j.t >= 9000;
  prueba.a = registro.terminar();
  const enviable =
    prueba.a.length <= maxSimbolos && j.bajas <= maxBajasClub && (j.t * 1000) / 30 <= maxTiempoClub;
  if (medalla) guardar('eclipse.victorias', { ...leer('eclipse.victorias', {}), [m + '-' + h]: true });
  const filas = marcas();
  const record = j.bajas > (filas[0]?.n || 0);
  if (j.bajas) {
    filas.push({ h, t: j.t, n: j.bajas });
    filas.sort((a, b) => b.n - a.n || a.t - b.t);
    guardar(categoria(m), filas.slice(0, 10));
    if (enviable && parent !== window && cuenta !== 'invitado')
      Club.result(
        { categoria: categoria(m), puntos: j.bajas, tiempo: Math.round((j.t * 1000) / 30) },
        prueba,
      );
  }
  detener();
  sonido(medalla ? 'victoria' : 'fin');
  cuadro(
    medalla ? 'Medalla de supervivencia' : 'Fin de la partida',
    (record ? '¡Récord personal! ' : '') +
      j.bajas +
      ' bajas en ' +
      tiempo(j.t) +
      ' · Nivel ' +
      j.nivel +
      (enviable ? '' : ' · Récord solo local por el límite de la tabla.'),
    [
      ['Reintentar', jugar],
      ['Cambiar de héroe', volver],
    ],
  );
}
function entrada(n) {
  registro.agregar(n);
  paso(j, n);
}
function elegir(n) {
  recuperarSalida();
  const antesEquipo = j.equipo.length;
  const antes = j.armas.map((_, i) => evolucion(j, i));
  entrada(n);
  const mejora = j.armas.findIndex((_, i) => evolucion(j, i) && !antes[i]);
  if (mejora >= 0) {
    sonido('evolucion');
    j.anuncio = '¡' + armas[mejora][2] + '!';
    j.hasta = j.t + 70;
  }

  if (j.opciones) {
    sonido('dado');
    mostrarEleccion(modal, j, elegir, tactil);
    return;
  }
  modal.close();
  if (j.equipo.length > antesEquipo && rareza(j.equipo[antesEquipo]) === 4) sonido('legendaria');
  else if (n !== 4 && mejora < 0) sonido('elegir');
  actualizar();
  reanudar();
}
function avanzar() {
  const eje = (a, b) => Number(teclas.has(a) || teclas.has(b));
  const x = eje('KeyD', 'ArrowRight') - eje('KeyA', 'ArrowLeft'),
    y = eje('KeyS', 'ArrowDown') - eje('KeyW', 'ArrowUp');
  const oroPrevio = j.oro;
  const prev = j.bajas,
    carga = j.carga,
    xp = j.xp;
  const dir = rumbo || (x || y ? direccion(x, y) : 0);
  const xPrevio = j.x,
    yPrevio = j.y;
  entrada(dir | especial);
  orientar(j, dir, xPrevio, yPrevio);
  especial = 0;
  if (j.conquista === j.t) sonido(j.renovacion ? 'legendaria' : 'evolucion');
  if (j.activacion === j.t) sonido(['campana', 'loto', 'crater'][m]);
  if (j.losaHasta === j.t + 126) sonido('alarma');
  if (j.perfecta === j.t) sonido('perfecta', h);
  else if (j.rodar === 9) sonido('rodar', h);
  if (j.premioRacha === j.t + 120) sonido('racha');
  if (j.t % 18000 === 16200) sonido('asedio');
  if (j.llegadaLegendaria === j.t) sonido('amenaza');
  let ataque,
    aviso,
    jefe = false,
    amenaza = false,
    proximo = Infinity;
  if (j.herida === j.t) sonido(j.bloqueado ? 'bloqueo' : 'herida');
  for (const e of j.enemigos) {
    if (e.horda) continue;
    if ((e.mini || e.tipo === 3) && Math.floor(e.id) === j.t) sonido(e.mini ? 'mini' : 'guardian');
    if (e.tipo === 3) jefe = true;
    if (e.mini || e.rango === 4) amenaza = true;
    if (e.carrera === j.t + (e.especie >= 10 ? 25 : 24)) {
      const dx = j.x - e.x,
        dy = j.y - e.y;
      const frente = dx * Math.cos(e.angulo) + dy * Math.sin(e.angulo);
      const lado = Math.abs(dx * Math.sin(e.angulo) - dy * Math.cos(e.angulo));
      if (frente >= 0 && frente < 165 && lado < 26 && frente < proximo) {
        proximo = frente;
        aviso = e;
      }
    }
    if (e.ultimoAtaque === j.t && (!ataque || e.rango > ataque.rango)) ataque = e;
  }
  musica(j, jefe, amenaza);
  if (aviso || j.zonas.some((z) => z.tipo === 'corte' && z.inicio === j.t))
    sonido('alarma', 0, aviso ? (aviso.x - j.x) / 265 : 0);
  else if (ataque) sonido('enemigo', 0, (ataque.x - j.x) / 250, (ataque.tamano || 35) / 35);
  if (j.ultimoPoder === j.t) sonido('poder', h);
  else if (j.ultimoGolpe === j.t) sonido('ataque', h);
  if (j.carga >= 100 && carga < 100) sonido('listo');
  else if (j.oro >= oroPrevio + 6) sonido('oro');
  else if (j.bajas !== prev) sonido('baja', 0, 0, (j.ultimaTalla || 35) / 35);
  else if (j.xp > xp) sonido('cristal', j.xp);
  actualizar();
  if (j.fin) final();
  else if (j.opciones) {
    if (autonivel && !j.reto && !j.grabando && !j.oferta && !j.forja) {
      const valor = (k) => {
        const f = fusiones.find(([x, y]) => x === k || y === k);
        const otro = f[0] === k ? f[1] : f[0];
        return (
          (j.mod[otro] >= 2 && j.mod[k] < 2 ? 100 : 0) +
          (armas.some((a, i) => a[5] === k && j.armas[i] && j.mod[k] < 2) ? 80 : 0) +
          ([0, 1, 11, 14, 15].includes(k) ? 5 : 0) +
          (k === 12 ? (j.racha >= 150 ? 6 : -4) : 0) -
          j.mod[k]
        );
      };
      const mejor = j.opciones.reduce((a, b) => (valor(a) >= valor(b) ? a : b));
      const previas = armas.map((_, i) => evolucion(j, i));
      entrada(j.opciones.indexOf(mejor));
      const evo = armas.findIndex((_, i) => !previas[i] && evolucion(j, i));
      const fusion = fusiones.find(
        (f) => (f[0] === mejor || f[1] === mejor) && j.mod[mejor] === 2 && activa(j, f),
      );
      j.anuncio =
        evo >= 0
          ? '¡' + armas[evo][2] + '!'
          : fusion
            ? '¡' + fusion[2] + '!'
            : mejoras[mejor][0] + ' · Nv ' + j.mod[mejor];
      j.hasta = j.t + (evo >= 0 || fusion ? 73 : 43);
      sonido(evo >= 0 || fusion ? 'evolucion' : 'nivel');
      actualizar();
      return;
    }
    detener();
    modo = 'mejora';
    sonido(j.forja ? 'forja' : j.oferta ? 'cofre' : j.reto ? 'guardian' : 'nivel');
    soltar();
    mostrarEleccion(modal, j, elegir, tactil);
  }
}
function actualizar() {
  if (j.destino) {
    const d = Math.hypot(j.destino.x - j.x, j.destino.y - j.y);
    if (j.destino.hasta) {
      if (j.t > j.destino.hasta || (d < 10 && baldosa(j.x, j.y, m) === 1)) j.destino = null;
    } else if (d < 25) j.destino = null;
  }
  if (j.t % 6 === 0) {
    const zona = j.regiones[muestra(j.x, j.y, m).region - 1];
    if (zona && zona !== j.vista) {
      j.vista = zona;
      j.rotuloHasta = j.t + 80;
    }
  }
  if (j.portalHasta === j.t + 120 && (j.destino?.pasoEspecial || j.destino?.hasta)) j.destino = null;
  if (j.t % 6 === 0) radar($('#radar canvas'), j);
  oroTexto.textContent =
    j.oro + ' oro' + (j.descanso > j.t ? ' · ' + Math.ceil((j.descanso - j.t) / 30) + ' s' : '');
  $('#reloj').textContent = tiempo(j.t) + ' · R' + ronda(j.t) + (j.t % 18000 >= 16200 ? ' · Asedio' : '');
  $('#rodar').classList.toggle('listo', !j.recarga);
  $('#rodar span').textContent = j.recarga
    ? (Math.ceil(j.recarga / 3) / 10).toFixed(1) + ' s'
    : tactil
      ? evasiones[h][0]
      : 'Shift';
  const detalle = $('#info');
  detalle.classList.toggle('largo', j.bajas >= 100000 || j.nivel >= 1000);
  detalle.textContent =
    j.bajas.toLocaleString('es-CL') + (j.bajas >= 100000 ? ' · Nv ' : ' bajas · Nv ') + j.nivel;
  $('#barra').max = j.meta;
  $('#barra').value = j.xp;
  boton.classList.toggle('listo', j.carga >= 100);
  boton.querySelector('span').textContent =
    j.carga >= 100 ? (tactil ? 'Poder' : 'Espacio') : Math.floor(j.carga) + '%';
  const z = j.enclave;
  $('#aviso').textContent = z
    ? z.objetivo + ' · ' + Math.floor((100 * z.progreso) / z.meta) + '%'
    : j.monolito
      ? 'Defiende la forja · ' + Math.floor((j.monolito.progreso * 100) / 90) + '%'
      : j.t - j.perfecta < 36
        ? '¡Perfecta! · Doble cadencia'
        : j.hasta > j.t
          ? j.anuncio
          : j.rotuloHasta > j.t
            ? j.vista.nombre + ' · ' + (j.vista.lista ? 'Listo' : '+1 ' + mejoras[j.vista.mejora][0])
            : j.t > 212 && j.t < 322 && !j.destino
              ? (tactil ? 'Toca el mapa' : 'Tab') + ' · 4 retos con mejoras'
              : j.premioRacha > j.t
                ? '×' +
                  j.umbral +
                  ' · Esquiva para atraer gemas · ' +
                  Math.ceil((j.premioRacha - j.t) / 30) +
                  ' s'
                : j.t - j.impulso < 36
                  ? '¡Imán! · +15 de poder'
                  : j.formacion && j.t % 600 < 48
                    ? 'Oleada · ' + j.formacion
                    : j.destino?.hasta > j.t + 290
                      ? 'Sigue los puntos para cruzar'
                      : j.t - j.ultimoPoder < 30
                        ? heroes[h][4]
                        : tactil && j.t < 65
                          ? 'Arrastra · ' + evasiones[h][0] + ' para esquivar'
                          : j.t < 135 && !j.equipo.length
                            ? 'Acércate al cofre gratis'
                            : j.t % 1800 >= 1300 && j.t % 1800 < 1390
                              ? guardianes[m]
                              : j.racha >= 10
                                ? 'Racha x' + j.racha
                                : '';
}
const direccion = (x, y) => 1 + ((Math.round((Math.atan2(y, x) * 8) / Math.PI) + 16) % 16);
addEventListener('keydown', (e) => {
  if (e.code === 'Tab' && (modo === 'radar' || modo === 'juego')) {
    e.preventDefault();
    if (!e.repeat) ampliar();
    return;
  }
  if (modo === 'pausa' && e.code === 'KeyP' && !e.repeat) {
    modal.close();
    reanudar();
    return;
  }
  if (modo === 'mejora' && !e.repeat && /^Digit[123]$/.test(e.code)) {
    modal.querySelectorAll('.carta')[Number(e.code.slice(-1)) - 1]?.click();
    return;
  }
  if (modo !== 'juego') return;
  if (['Escape', 'KeyP', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
    e.preventDefault();
  if (e.repeat) {
    if (e.code.startsWith('Arrow') || /^Key[WASD]$/.test(e.code)) teclas.add(e.code);
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') pausa();
  else if (e.code === 'Space') especial |= 32;
  else if (e.code.startsWith('Shift')) especial |= 64;
  else teclas.add(e.code);
});
addEventListener('keyup', (e) => teclas.delete(e.code));
for (const [b, bit] of [
  [boton, 32],
  [$('#rodar'), 64],
]) {
  b.onpointerdown = (e) => {
    if (e.button === 0 && modo === 'juego') especial |= bit;
  };
  b.onclick = (e) => {
    if (!e.detail && modo === 'juego') especial |= bit;
  };
}
hud.oncontextmenu = (e) => {
  e.preventDefault();
  if (!tactil && modo === 'juego') especial |= 64;
};
hud.onpointerdown = (e) => {
  if (e.button !== 0 || stick || e.target.closest('button') || modo !== 'juego') return;
  hud.setPointerCapture(e.pointerId);
  stick = { id: e.pointerId, x: e.clientX, y: e.clientY };
  const p = $('#palanca');
  p.hidden = false;
  p.style.left = stick.x - 48 + 'px';
  p.style.top = stick.y - 48 + 'px';
  p.firstChild.style.transform = '';
};
hud.onpointermove = (e) => {
  if (e.pointerId !== stick?.id) return;
  const x = e.clientX - stick.x,
    y = e.clientY - stick.y,
    s = Math.hypot(x, y),
    k = Math.min(1, 36 / s);
  rumbo = s < 6 ? 0 : direccion(x, y);
  $('#palanca i').style.transform = 'translate(' + x * k + 'px,' + y * k + 'px)';
};
hud.onlostpointercapture = (e) => {
  if (e.pointerId === stick?.id) {
    stick = null;
    rumbo = 0;
    $('#palanca').hidden = true;
  }
};
let ultimoFondo = 0;
const reducir = matchMedia('(prefers-reduced-motion:reduce)').matches;
function ciclo(ahora) {
  if (modo === 'juego') {
    resto += Math.max(0, Math.min(150, ahora - ultimo));
    const anterior = j.t;

    while (resto >= 1000 / 30 && modo === 'juego') {
      resto -= 1000 / 30;
      avanzar();
    }
    if (j.t !== anterior) pintar(mundo, j, rumbo || teclas.size);
  }
  if (modo === 'menu' && fondo && !modal.open && !reducir && ahora - ultimoFondo > 50) {
    ultimoFondo = ahora;
    const g = mundo.getContext('2d');
    g.drawImage(fondo, 0, 0);
    const w = fondo.width,
      h = fondo.height;
    for (let i = 0; i < 42; i++) {
      const f = (i * 0.338 + ahora * (0.00007 + 0.000018 * (i % 4))) % 1;
      const x = w * ((i * 0.618 + 0.05 * Math.sin(i + f * 7) + 1) % 1);
      const y = h * (m === 2 ? 1 - f : f);
      g.fillStyle = ['#ffadce', '#96ffde', '#ffb23b'][m];
      g.globalAlpha = 0.68 * Math.sin(f * 3.1416);
      g.fillRect(Math.round(x), Math.round(y), 2 + (i % 3), 2);
    }
    g.globalAlpha = 1;
  }
  ultimo = ahora;
  requestAnimationFrame(ciclo);
}
seleccionar(0);
listo
  .then(() => {
    seleccionar(h);
    dimension();
    $('#jugar').disabled = false;
  })
  .catch(() => {
    $('#ayuda').textContent = 'No se pudo cargar el arte. Recarga la página.';
  });
mapa(0);
requestAnimationFrame(ciclo);
