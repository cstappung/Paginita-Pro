import { abrirAtlas } from './atlas.mjs';
import { apuntar } from './punteria.mjs';
import { cargarVista, ilustrar, astrolabio } from './laminas.mjs';
import { mostrarMaquina, mostrarPortatil } from './rodillos.mjs';
import { ventanaEvasion } from './horda.mjs';
import { consejos } from './costas.mjs';
import { grabadora, maxSimbolos, maxTiempoClub, maxBajasClub } from './repeticion.mjs';
import { legendarias } from './gloria.mjs';
import { secuencia } from './escenas.mjs';
import { detalleRivales } from './originales.mjs';
import { cargarRivales, uhd } from './fotogramas.mjs';
import { calendario, cambioRonda, ronda, intervaloNivel } from './progresion.mjs';
let registro;
import { doblon } from './recompensas.mjs';
import { autoapuntar, evasiones } from './motor.mjs';
import { rareza, disponible } from './botin.mjs';
import { camara, zoomCamara, ajustarLienzo, plano as planoDeDibujo } from "./resolucion.mjs";
import { baldosa, extension, orientar, trazar, muestra, isla } from './mundo.mjs';
import { armas, evolucion, refuerzoAutomatico } from './arsenal.mjs';
import { radar } from './radar.mjs';
import { inventario, mostrarEleccion } from './inventario.mjs';
import { copiaIcono, icono, emblemaSecundaria } from './iconos.mjs';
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
import { retratoHeroe, sprites, listo, progreso, paisaje, pintar } from './arte.mjs';
import {
  iniciar,
  menuMusical,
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
// Un portátil con pantalla táctil también tiene maxTouchPoints. iPadOS
// puede identificarse como un Mac al solicitar la versión de escritorio.
const movil =
  tactil &&
  (navigator.userAgentData?.mobile ||
    /Android|Mobi|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const pleno = $('#pleno');
function reflejarPantalla() {
  const activa = Club.pleno();
  pleno.setAttribute('aria-pressed', String(activa));
  pleno.title = activa ? 'Salir de pantalla completa' : 'Pantalla completa';
  pleno.setAttribute('aria-label', pleno.title);
  pleno
    .querySelector('path')
    .setAttribute(
      'd',
      activa ? 'M8 2V8H2M18 8H12V2M12 18V12H18M2 12H8V18' : 'M2 8V2H8M12 2H18V8M18 12V18H12M8 18H2V12',
    );
  const desplegado = $('.vj-pop');
  if (desplegado) desplegado.hidden = true;
}
pleno.onclick = () => {
  Club.pleno(!Club.pleno());
  reflejarPantalla();
  pleno.blur();
};
new MutationObserver(reflejarPantalla).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['class'],
});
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
  dedoMira,
  objetivo,
  apunte = 0,
  rumbo = 0,
  fondo;
const tiempo = (t) => Math.floor(t / 1800) + ':' + String(Math.floor(t / 30) % 60).padStart(2, '0');
let vista, cuadrosLentos = 0, ahorro = false;
// Solo el campo de batalla reduce su resolución ante retrasos sostenidos.
// Las cartas, el HUD y las cinemáticas conservan su resolución original.
function adaptarCarga(intervalo) {
  if (uhd()) return;
  if (!ahorro) {
    cuadrosLentos = j.enemigos.length > 600 && intervalo > 38 ? cuadrosLentos + 1 : Math.max(0, cuadrosLentos - 1);
    if (cuadrosLentos < 12) return;
    ahorro = true;
  } else if (j.enemigos.length < 320) {
    ahorro = false;
    cuadrosLentos = 0;
  } else return;
  ajustarLienzo(mundo, innerWidth, innerHeight, ahorro ? 1280 * 720 : undefined);
}
function dimension() {
  const w = Math.max(1, innerWidth), y = Math.max(1, innerHeight);
  const interfaz = Math.max(1, Math.min(2.5, w / 1680, y / 940));
  document.documentElement.style.setProperty('--interfaz', interfaz);
  cuadrosLentos = 0;
  ahorro = false;
  ajustarLienzo(mundo, w, y);
  if (uhd() && modo !== 'menu') detalleRivales(m);
  if (modo === 'menu') {
    const rect = $('#escena').getBoundingClientRect();
    const ancho = Math.max(1, Math.round(rect.width * mundo.width / w));
    const alto = Math.max(1, Math.round(rect.height * mundo.height / y));
    fondo = paisaje(m, ancho, alto);
    const g=mundo.getContext('2d');
    g.resetTransform();
    g.clearRect(0, 0, mundo.width, mundo.height);
    g.drawImage(fondo, 0, 0);
  } else {
    fondo = null;
    vista = camara(w, y);
    pintar(mundo, j, false, vista, apunte);
  }
}
addEventListener('resize', dimension);
function seleccionar(i) {
  // Devuelve el retrato a la ficha anterior antes de animar la siguiente.
  const anterior = sprites[h];
  const ctx = planoDeDibujo(anterior, anterior.width, anterior.height);
  ctx.imageSmoothingEnabled = true;
  ctx.clearRect(0, 0, anterior.width, anterior.height);
  ilustrar(ctx, h, anterior.width / 2, anterior.height / 2, anterior.width);
  h = i;
  const retrato = $('#rostro').getContext('2d');
  retrato.clearRect(0, 0, 192, 192);
  ilustrar(retrato, h, 96, 128, 248);
  const insignia = boton.querySelector('canvas');
  const pincel = insignia.getContext('2d');
  pincel.clearRect(0, 0, insignia.width, insignia.height);
  pincel.drawImage(icono('poder' + i), 0, 0, insignia.width, insignia.height);
  const [n, color, arma, detalle, poder, desc, hp] = heroes[i];
  document.documentElement.style.setProperty('--acento', color);
  $('#nombre').textContent = n;
  $('#vida').textContent = hp + ' PV';
  $('#arma').textContent = arma;
  $('#detalle').textContent = detalle;
  $('#magia').textContent = 'Especial · ' + poder;
  $('#descripcion').textContent = desc;
  emblemaSecundaria($('#rodar canvas'), i, color);
  $('#rodar').title = evasiones[i].join(' · ');
  $('#rodar').setAttribute('aria-label', evasiones[i].join(' · '));
  actualizarAyuda();

  const g = planoDeDibujo($('#figura canvas'), 256, 256);
  g.imageSmoothingEnabled = true;
  g.clearRect(0, 0, 256, 256);
  ilustrar(g, h, 128, 128, 249);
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
  const jugar = $('#jugar');
  jugar.disabled = true;
  $('#atlas').disabled = true;
  let pendiente = true;
  function estado() {
    if (!pendiente || actual !== m) return;
    jugar.textContent = 'Carga ' + Math.floor(progreso() * 0.9) + '%';
    requestAnimationFrame(estado);
  }
  Promise.all([listo, cargarVista(m), cargarRivales(m), uhd() && detalleRivales(m)])
    .then(() => {
      pendiente = false;
      if (actual !== m) return;
      jugar.disabled = false;
      $('#atlas').disabled = false;
      jugar.textContent = 'Jugar >';
      seleccionar(h);
      $('#dinero').replaceChildren(doblon(), oroTexto);
      dimension();
    })
    .catch(() => {
      pendiente = false;
      if (actual === m) $('#ayuda').textContent = 'No se pudo cargar el arte. Recarga la página.';
    });
  const actual = m;
  estado();
  const preparar = () => {
    if (m === actual) isla(actual);
  };
  if (window.requestIdleCallback) window.requestIdleCallback(preparar);
  else setTimeout(preparar, 100);
  medallas();
  $('#region').textContent = mapas[m][0];
  $('#clima').textContent = ['Media luna · Portales', 'Delta · Corrientes', 'Espiral · Erupciones'][m];
  $('#zona').textContent = 'Mapa 0' + (m + 1) + ' / 03';
}
$('#antes').onclick = () => mapa(m - 1);
$('#despues').onclick = () => mapa(m + 1);
const palanca = $('#palanca');
function centrarPalanca() {
  stick = null;
  rumbo = 0;
  palanca.classList.remove('activa');
  palanca.firstChild.style.transform = '';
}
let toqueMenu;
function soltar() {
  toqueMenu = null;
  teclas.clear();
  especial = 0;
  dedoMira = null;
  if (miraAuto) objetivo = null;
  centrarPalanca();
}
function cuadro(titulo, texto, acciones) {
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
// Safari puede dejar el contexto suspendido hasta el primer toque.
function activarPortada() {
  if (modo === 'menu') menuMusical();
}
for (const evento of ['pointerdown', 'click', 'keydown', 'touchend'])
  addEventListener(evento, activarPortada, { capture: true, passive: true });
addEventListener('pageshow', activarPortada);
addEventListener('pagehide', () => detener(true));
function jugar(reintento = false) {
  soltar();
  modo = 'cine';
  resto = 0;
  ultimo = performance.now();
  const s = crypto.getRandomValues(new Uint32Array(1))[0];
  objetivo = null;
  apunte = 0;
  palanca.hidden = !tactil;
  j = crear(h, m, s, cuenta);
  registro = grabadora();
  prueba = { v: j.version, u: cuenta, h, m, s, a: '' };
  document.body.classList.add('jugando');
  menu.hidden = true;
  hud.hidden = false;
  Club.inmersivo(true, { apaisado: true });
  dimension();
  actualizar();
  secuencia(j, reintento ? 'reintento' : 'inicio', () => {
    iniciar(m);
    reanudar();
  });
}
$('#jugar').onclick = () => jugar();
function volver() {
  soltar();
  detener(true);
  modo = 'menu';
  activarPortada();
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
  // La dirección y la mira siguen al jugador durante la pausa. Las acciones
  // de un solo uso y el tiempo pasado en el menú no se acumulan.
  especial = 0;
  ultimo = performance.now();
  resto %= 1000 / 30;
  if (document.hidden) pausa();
}
const casillaMira = $('#autoapuntado');
let miraAuto = movil && leer('horda.autoapuntado', true);
function actualizarAyuda() {
  $('#ayuda').textContent = miraAuto
    ? 'Usa la palanca · Toca o arrastra para apuntar'
    : tactil
      ? 'Muévete con la palanca · Toca o arrastra para apuntar'
      : 'WASD · Ratón para apuntar · Shift ' + evasiones[h][0] + ' · Espacio poder';
}
function ajustarMira(valor) {
  miraAuto = valor;
  casillaMira.checked = valor;
  if (dedoMira == null) objetivo = null;
  guardar('horda.autoapuntado', valor);
  actualizarAyuda();
}
if (movil) {
  $('#opcionMira').hidden = false;
  casillaMira.checked = miraAuto;
  casillaMira.onchange = () => ajustarMira(casillaMira.checked);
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
      ronda(j.t, j.version) +
      ' · ' +
      j.bajas +
      (j.bajas === 1 ? ' baja · Nv. ' : ' bajas · Nv. ') +
      j.nivel +
      ' · ' +
      heroes[h][0] +
      '. ' +
      Math.ceil(j.vida) +
      '/' +
      j.max +
      ' PV · ' +
      j.escudo +
      ' escudo. ' +
      (j.resurreccion ? 'Resurrección usada. ' : '') +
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
  function opcion(texto, valor, cambiar) {
    const fila = document.createElement('label');
    fila.className = 'autonivel';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = valor;
    input.onchange = () => cambiar(input.checked);
    fila.append(input, texto);
    modal.append(fila);
  }
  if (movil) opcion('Autoapuntado · Rival más cercano', miraAuto, ajustarMira);
  opcion('Mejoras automáticas · Prioriza fusiones y armas', autonivel, ajustarAuto);
  modal.append(...mezcla);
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
  plano.width = plano.height = uhd() ? 1920 : 960;
  const descripcion = modal.querySelector('p');
  const titulo = modal.querySelector('h2');
  const proximo = document.createElement('button');
  proximo.type = 'button';
  proximo.textContent = 'Más cercano';
  proximo.className = 'cercano';
  proximo.setAttribute('aria-label', 'Marcar el más cercano del filtro');
  proximo.onclick = () => {
    const objetivos =
      j.filtroMapa === 'destacados'
        ? j.regiones.filter((z) => !z.lista)
        : j.lugares.filter((p) => p.tipo === j.filtroMapa && (p.tipo !== 'mercader' || disponible(j, p)));
    const distancia = (p) => Math.hypot(p.x - j.x, p.y - j.y);
    const punto = objetivos.sort((a, b) => distancia(a) - distancia(b))[0];
    if (!punto) {
      descripcion.textContent = 'No quedan destinos de este tipo en esta ronda.';
      return;
    }
    marcar(punto, false, false);
    descripcion.textContent = 'Ruta marcada · ' + Math.round(distancia(punto)) + ' pasos en línea recta.';
  };
  function describir() {
    const zona = j.regiones.find((z) => z.id === j.destino?.region);
    const total = j.regiones.filter((z) => z.lista).length;
    titulo.textContent = (zona?.nombre || mapas[m][0]) + ' · ' + total + '/4';
    if (j.filtroMapa === 'idolo') {
      descripcion.textContent = 'Reliquia gratis con un extra o 35 de oro a cambio de subir el Riesgo.';
      return;
    }
    if (j.filtroMapa === 'mercader' || j.filtroMapa === 'maquina') {
      descripcion.textContent =
        j.filtroMapa === 'mercader'
          ? 'Reliquias exclusivas · Rotación en ' +
            cambioRonda(j) +
            ' s. Toca un puesto.'
          : 'Tragaperras · 7 de oro por giro. Toca una máquina para marcarla.';
      return;
    }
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
    const radio = (32 * extension) / rect.width;
    let cerca,
      mejor = Infinity;
    for (const p of plano.marcadores || []) {
      const dx = p.u - destino.x,
        dy = p.v - destino.y;
      const d = Math.hypot(dx, dy);
      if (d >= mejor) continue;
      if (
        d < Math.max(radio, p.origen.objetivo ? 245 : p.pasoEspecial ? 182 : 122) ||
        (p.ancho && Math.abs(dx) < p.ancho && Math.abs(dy) < 140)
      ) {
        mejor = d;
        cerca = p;
      }
    }
    marcar(cerca?.origen || destino, !!cerca?.pasoEspecial, true);
  };
  function marcar(destino, especial, alternar) {
    const guia = trazar(j.m, destino);
    guia.pasoEspecial = especial;
    guia.region = destino.objetivo ? destino.id : undefined;
    j.destino =
      alternar && j.destino && Math.hypot(j.destino.x - guia.x, j.destino.y - guia.y) < 100 ? null : guia;
    describir();
    radar(plano, j, true);
  }
  const guia = document.createElement('div');
  j.filtroMapa ??= 'destacados';
  for (const [id, nombre] of Object.entries({
    destacados: 'Retos',
    cofre: 'Cofres',
    arca: 'Arca',
    maquina: '777',
    mercader: 'Tienda',

    altar: 'Altar',
    forja: 'Forja',
    desafio: 'Duelo',
    idolo: 'Ídolo',
  })) {
    const ficha = document.createElement('button');
    ficha.type = 'button';
    ficha.setAttribute('aria-pressed', String(j.filtroMapa === id));
    ficha.append(copiaIcono(id === 'destacados' ? 'jefe' : id === 'mercader' ? 'mercader' + m : id), nombre);
    ficha.onclick = () => {
      j.filtroMapa = id;
      describir();
      for (const el of guia.children) el.setAttribute('aria-pressed', String(el === ficha));
      radar(plano, j, true);
    };
    guia.append(ficha);
  }
  radar(plano, j, true);
  modal.insertBefore(plano, modal.lastChild);
  modal.insertBefore(guia, modal.lastChild);
  const acciones = document.createElement('footer');
  acciones.append(proximo, modal.lastChild);
  modal.append(acciones);
}
$('#radar').onclick = ampliar;

$('#atlas').onclick = () => {
  const tabla = modal.querySelector('.club-ranking');
  if (tabla) document.body.append(tabla);
  abrirAtlas(modal, m, leer, guardar);
};
const oroTexto = document.createElement('span');
$('#dinero').append(doblon(), oroTexto);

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
    if (j.maquina) modal.querySelector('.retirar').click();
    else if (j.tienda || j.forja?.replicando) elegir(0);
    else if (j.oferta) elegir(4);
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
    soltar();
    detener(true);
    pausa();
  } else activarPortada();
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
const consejosDeCombate = {
  salva: ['Salva de flanco', 'Busca el hueco verde o atraviesa la fila con tu evasión.'],
  sello: ['Sello del tiempo', 'Cruza el aro violeta siguiendo las luces verdes o esquiva su cierre.'],
  cerco: ['Cerco', 'Sal del círculo rojo antes de que se cierre.'],
  corte: ['Corte', 'Cruza la franja roja de lado antes de que las líneas se junten.'],
  volcan: ['Erupción', 'Esquiva sobre el cráter para sellarlo y ganar escudo.'],
  explosion: ['Explosión', 'Abandona el círculo rojo cuando el anillo interior se encoja.'],
  carga: ['Embestida', 'Sal de la trayectoria marcada con flechas.'],
  contacto: ['Contacto', 'Cruza el frente con tu evasión antes de que te rodeen.'],
  proyectil: ['Proyectil', 'Esquiva cuando la señal se vuelva dorada para duplicar tu cadencia.'],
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
  soltar();
  modo = 'cine';
  secuencia(j, 'fin', () => {
    modo = 'fin';
    const causa = consejosDeCombate[j.causa];
    cuadro(
      'Ha caído ' + heroes[h][0],
      (medalla ? 'Medalla de supervivencia · ' : '') +
        (record ? 'Récord personal · ' : '') +
        j.bajas +
        (j.bajas === 1 ? ' baja en ' : ' bajas en ') +
        tiempo(j.t) +
        ' · Nivel ' +
        j.nivel +
        ' · ' +
        (j.perfectas || 0) +
        (j.perfectas === 1 ? ' esquiva perfecta' : ' esquivas perfectas') +
        (enviable ? '' : ' · Récord solo local por el límite de la tabla.'),
      [
        ['Reintentar', () => jugar(true)],
        ['Cambiar de héroe', volver],
      ],
    );
    modal.className = 'derrota';
    if (causa) {
      const ayuda = document.createElement('p');
      ayuda.className = 'leccion';
      const titulo = document.createElement('strong');
      titulo.textContent = causa[0] + ' · −' + j.recibido + ' PV';
      ayuda.append(titulo, causa[1]);
      modal.insertBefore(ayuda, modal.querySelector('button'));
    }
  });
}
function entrada(n) {
  const t = j.t;
  paso(j, n, apunte);
  registro.agregar(n, t !== j.t && j.disparo === j.t ? apunte : 0);
}
// Las tiendas celebran la compra. Los cofres solo revelan una vez cada oferta.
const reveladas = new WeakMap();
function mostrarOferta() {
  modo = 'mejora';
  mostrarEleccion(modal, j, elegir, tactil);
}
function presentarOferta() {
  if (j.tienda) return mostrarOferta();
  const puesto = j.oferta;
  const ids = legendarias(j).join(',');
  if (!ids || reveladas.get(puesto) === ids) {
    mostrarOferta();
    return;
  }
  reveladas.set(puesto, ids);
  if (modal.open) modal.close();
  modo = 'cine';
  secuencia(j, 'hallazgo', mostrarOferta);
}
function elegir(n) {
  recuperarSalida();
  const vendedor = j.tienda;
  const antesEquipo = j.equipo.length;
  const dejar = j.oferta && n === 4;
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
    presentarOferta();
    return;
  }
  modal.close();
  if (j.equipo.length > antesEquipo && rareza(j.equipo.at(-1)) === 4) {
    if (vendedor) {
      actualizar();
      modo = 'cine';
      secuencia({ ...j, tienda: vendedor, opciones: [j.equipo.at(-1)] }, 'hallazgo', reanudar);
      return;
    }
    sonido('legendaria');
  } else if (!dejar && mejora < 0) sonido('elegir');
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
  if (objetivo) {
    const zoom = zoomCamara(j.t + 1, reducir.matches);
    apunte = apuntar(objetivo.x * vista.width * zoom, objetivo.y * vista.height * zoom) || apunte;
  } else if (miraAuto) {
    // Como en manual, el último rumbo se mantiene hasta adquirir otro blanco.
    apunte = autoapuntar(j) || apunte;
  }
  entrada(dir | especial);
  // Un toque breve también dirige un disparo aunque el arma esté recargando.
  if (miraAuto && dedoMira == null && j.disparo === j.t) objetivo = null;
  orientar(j, dir, xPrevio, yPrevio);
  const recorrido = Math.hypot(j.x - xPrevio, j.y - yPrevio);
  j.caminando = !!dir && recorrido > 0.2;
  if (j.caminando) j.zancada = ((j.zancada || 0) + Math.min(recorrido, 5)) % 36;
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
  if (j.flanco?.inicio === j.t) sonido('alarma', 0, -Math.cos(j.flanco.a));
  if (j.selloTiempo?.inicio === j.t) sonido('sello');
  if (j.herida === j.t) sonido(j.bloqueado ? 'bloqueo' : 'herida');
  else if (j.mira?.inicio === j.t) sonido('alarma');
  else if (j.criticoFuerte === j.t) sonido('impacto', h, (j.blancoCritico.x - j.x) / 230);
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
  if (j.resurreccion === j.t && !j.euridice) {
    sonido('legendaria');
    j.anuncio = '¡Has revivido! · Última vida';
    j.hasta = j.t + 66;
  }
  if (j.euridice === j.t) {
    modo = 'cine';
    secuencia(j, 'lira', reanudar);
  } else if (j.fin) final();
  else if (j.opciones) {
    const arma = autonivel && j.forja && j.forja.grado === undefined ? refuerzoAutomatico(j) : null;
    if (arma !== null) {
      const antes = evolucion(j, arma);
      entrada(j.opciones.indexOf(arma));
      const evoluciona = !antes && evolucion(j, arma);
      j.anuncio = armas[arma][evolucion(j, arma) ? 2 : 0] + ' · Nv ' + j.armas[arma];
      j.hasta = j.t + 60;
      sonido(evoluciona ? 'evolucion' : 'forja');
      actualizar();
      return;
    }
    if (j.maquina) {
      detener();
      modo = 'mejora';
      sonido('tienda');
      mostrarMaquina(modal, j, entrada, () => elegir(0), reducir);
      return;
    }
    if (autonivel && !j.tienda && !j.reto && !j.grabando && !j.oferta && !j.forja) {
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
    if (j.oferta && j.oferta.tipo !== 'altar') {
      modo = 'cine';
      secuencia(j, 'cofre', mostrarOferta);
    } else {
      sonido(j.tienda ? 'tienda' : j.forja ? 'forja' : j.oferta ? 'cofre' : j.reto ? 'guardian' : 'nivel');
      presentarOferta();
    }
  }
}
// Una única demostración en combate, hasta aprender la esquiva perfecta.
// El reloj visual se ralentiza, pero el motor, los controles y la repetición
// siguen leyendo exactamente una entrada por paso.
let aprendida = false;
function actualizar() {
  mostrarPortatil($('#portatil'), j, reducir);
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
  const oro = j.oro >= 1000000 ? Math.floor(j.oro / 1000) + 'k' : j.oro;
  const enfriando = j.descanso > j.t;
  oroTexto.textContent = oro + (enfriando ? ' · ' + Math.ceil((j.descanso - j.t) / 30) + 's' : ' oro');
  const asedio = j.t % 18000 >= 16200;
  $('#reloj').textContent = tiempo(j.t) + ' · R' + ronda(j.t, j.version) + (asedio ? ' ⚔' : '');
  $('#reloj').classList.toggle('asedio', asedio);
  j.ventana = ventanaEvasion(j);
  const alerta = j.ventana > 0;
  if (j.perfectas) aprendida = true;
  if (!aprendida && j.ventana === 2 && !j.leccionHasta && j.t < 1800 && !j.opciones) {
    j.leccionHasta = j.t + 4;
    sonido('reflejo');
  }
  j.leccion = j.ventana === 2 && j.t < j.leccionHasta ? (tactil ? '¡' + evasiones[h][0] + '!' : '¡Shift!') : '';
  boton.classList.toggle('leccion', !!j.leccion);
  $('#rodar').classList.toggle('aviso', alerta);
  $('#rodar').classList.toggle('exacta', j.ventana === 2);
  $('#rodar').classList.toggle('listo', j.recarga <= 1);
  $('#rodar span').textContent =
    j.leccion ? '¡YA!' : j.recarga > 1 ? (Math.ceil(j.recarga / 3) / 10).toFixed(1) + ' s' : tactil ? evasiones[h][0] : 'Shift';
  const espera = j.xp >= j.meta ? Math.ceil((intervaloNivel(j) + (j.ultimaEleccion ?? 0) - j.t) / 30) : 0;
  const detalle = $('#info');
  detalle.classList.toggle('largo', j.bajas >= 100000 || j.nivel >= 1000);
  detalle.textContent =
    j.bajas.toLocaleString('es-CL') +
    (espera > 0 || j.bajas >= 10000 || j.nivel >= 100
      ? ' · Nv '
      : j.bajas === 1
        ? ' baja · Nv '
        : ' bajas · Nv ') +
    j.nivel;
  $('#siguiente').textContent = espera > 0 ? '↑ ' + espera + 's' : '';
  $('#salud').value = Math.max(0, j.vida) / j.max;
  $('#salud').classList.toggle('critica', j.vida <= j.max * 0.3);
  $('#puntos').textContent = Math.max(0, Math.ceil(j.vida)) + ' / ' + j.max;
  $('#barra').max = j.meta;
  $('#barra').value = j.xp;
  boton.classList.toggle('listo', j.carga >= 100);
  boton.classList.toggle('protege', j.carga >= 100 && !(j.proximaProteccion > j.t + 1));
  boton.querySelector('span').textContent =
    j.carga >= 100 ? (tactil ? 'Poder' : 'Espacio') : Math.floor(j.carga) + '%';
  if (j.mira && j.mira.fin > j.t) {
    $('#aviso').textContent = '¡Sal del círculo! · ' + ((j.mira.fin - j.t) / 30).toFixed(1) + ' s';
    return;
  }
  if (j.flanco) {
    $('#aviso').textContent = 'Salva · Busca el hueco verde';
    return;
  }
  if (j.selloTiempo) {
    $('#aviso').textContent = 'Sal del sello violeta · ' + ((j.selloTiempo.fin - j.t) / 30).toFixed(1) + 's';
    return;
  }
  if (j.maldicion > j.t) {
    $('#aviso').textContent =
      'Cura reducida · Esquiva perfecta para limpiar · ' + Math.ceil((j.maldicion - j.t) / 30) + 's';
    return;
  }
  // Los consejos se aplazan si un corte, una mina o un disparo amenaza
  // el centro. La guía vuelve en la siguiente ventana segura.
  const {duracion,mini,jefe}=calendario(j.version);
  const fase = j.t%duracion;
  const proximo = fase<mini ? mini : jefe;
  if (fase < proximo && proximo - fase <= 60) {
    $('#aviso').textContent=(proximo===mini?'Minijefe':'Guardián')+' en '+Math.ceil((proximo-fase)/30)+' s';
    return;
  }
  const consejo =
    !j.enclave &&
    !j.monolito &&
    !(j.t - j.perfecta < 36) &&
    !(j.hasta > j.t) &&
    !(j.rotuloHasta > j.t) &&
    !alerta &&
    j.t > 212 &&
    j.t < 630 &&
    !j.destino &&
    !(j.premioRacha > j.t) &&
    (j.guiaVista || 0) < 47 &&
    !(j.t - j.herida < 42) &&
    !j.zonas.some(
      (z) =>
        z.inicio <= j.t &&
        z.fin >= j.t &&
        (z.tipo === 'corte' ||
          (z.tipo === 'riesgo' && (z.x - j.x) ** 2 + (z.y - j.y) ** 2 < (z.r + 52) ** 2)),
    ) &&
    !j.tiros.some((p) => p.tipo === 'mal' && (p.x - j.x) ** 2 + (p.y - j.y) ** 2 < 88 ** 2);
  if (consejo) j.guiaVista = (j.guiaVista || 0) + 1;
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
            : consejo
              ? (tactil ? 'Toca el mapa' : 'Tab') + ' · 4 retos con mejoras'
              : j.premioRacha > j.t
                ? '×' +
                  j.umbral +
                  ' · ' + evasiones[h][0] + ' para atraer XP · ' +
                  Math.ceil((j.premioRacha - j.t) / 30) +
                  's'
                : j.t - j.impulso < 36
                  ? '¡Imán! · +15 de poder'
                  : j.formacion && j.t % 600 < 48
                    ? 'Oleada · ' + j.formacion
                    : j.destino?.hasta > j.t + 290
                      ? 'Sigue los puntos para cruzar'
                      : j.t - j.ultimoPoder < 30
                        ? heroes[h][4]
                        : !miraAuto && !apunte && j.t < 210
                          ? tactil ? 'Toca o arrastra para disparar' : 'Apunta con el ratón'
                          : j.t < 135 && !j.equipo.length
                            ? 'Acércate al cofre gratis'
                            : fase >= jefe && fase < jefe + 40
                              ? guardianes[m]
                              : '';
}
const direccion = (x, y) => 1 + ((Math.round((Math.atan2(y, x) * 8) / Math.PI) + 16) % 16);
addEventListener('keydown', (e) => {
  if (e.defaultPrevented) return;
  // Registrar cambios de rumbo incluso si el diálogo tiene el foco. No
  // depender de la repetición del teclado para recuperar una diagonal.
  if (/^Key[WASD]$/.test(e.code) || e.code.startsWith('Arrow')) {
    if (modo === 'juego') e.preventDefault();
    if (modo !== 'menu' && modo !== 'fin' && !j?.fin) teclas.add(e.code);
    return;
  }
  if (e.code === 'Tab' && modo === 'juego') {
    e.preventDefault();
    if (!e.repeat) ampliar();
    return;
  }
  if (modo === 'pausa' && e.code === 'KeyP' && !e.repeat) {
    modal.close();
    reanudar();
    return;
  }
  if (modo === 'mejora' && j.maquina && ['Space', 'Enter', 'Digit1'].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat)
      modal.querySelector(document.activeElement?.matches('.retirar') ? '.retirar' : '.tirar').click();
    return;
  }
  if (modo === 'mejora' && !e.repeat && /^Digit[123]$/.test(e.code)) {
    modal.querySelectorAll('.carta')[Number(e.code.slice(-1)) - 1]?.click();
    return;
  }
  if (modo !== 'juego') return;
  if (['Escape', 'KeyP', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape' || e.code === 'KeyP') pausa();
  else if (e.code === 'Space') especial |= 32;
  else if (e.code.startsWith('Shift')) especial |= 64;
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
function seguir(e) {
  objetivo = {
    x: e.clientX / innerWidth - 0.5,
    y: e.clientY / innerHeight - 0.5,
    turno: objetivo?.turno ?? j.turnos,
  };
}
function moverPalanca(e) {
  const x = e.clientX - stick.x, y = e.clientY - stick.y;
  const s = Math.hypot(x, y), k = Math.min(1, 31 / (s || 1));
  rumbo = s < 8 ? 0 : direccion(x, y);
  palanca.firstChild.style.transform = 'translate(' + x * k + 'px,' + y * k + 'px)';
}
hud.onpointerdown = (e) => {
  if (e.button !== 0 || e.target.closest('button') || modo !== 'juego') return;
  if (e.pointerType === 'mouse') {
    if (dedoMira == null) seguir(e);
    return;
  }
  if (e.pointerType === 'touch' && !stick) {
    palanca.hidden = false;
    const rect = palanca.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    if (Math.hypot(e.clientX - x, e.clientY - y) <= rect.width / 2 + 18) {
      hud.setPointerCapture(e.pointerId);
      stick = { id: e.pointerId, x, y };
      palanca.classList.add('activa');
      moverPalanca(e);
      return;
    }
  }
  if (dedoMira != null) return;
  hud.setPointerCapture(e.pointerId);
  dedoMira = e.pointerId;
  objetivo = null;
  seguir(e);
};
// Sólo los dedos que ya controlaban al héroe pueden cambiar el rumbo o la
// mira sobre un diálogo. Elegir una carta con otro dedo no altera el disparo.
addEventListener('pointermove', (e) => {
  if (e.pointerId === stick?.id) moverPalanca(e);
  else if (e.pointerId === dedoMira) seguir(e);
}, true);
hud.onpointermove = (e) => {
  if (modo === 'juego' && !miraAuto && e.pointerType === 'mouse' && dedoMira == null && !e.target.closest('button'))
    seguir(e);
};
function liberar(e) {
  if (e.pointerId === stick?.id) centrarPalanca();
  if (e.pointerId === dedoMira) {
    dedoMira = null;
    if (miraAuto && (e.type !== 'pointerup' || j.turnos !== objetivo?.turno)) objetivo = null;
  }
}
for (const evento of ['pointerup', 'pointercancel', 'lostpointercapture'])
  addEventListener(evento, liberar, true);
// Con el joystick pulsado algunos navegadores sólo generan click para el
// primer dedo. Completar el toque secundario al soltar sobre el mismo botón.
addEventListener('touchstart', (e) => {
  if (e.touches.length < 2 || (!stick && dedoMira == null)) return;
  const boton = e.target.closest('#pausa, #radar, #modal button, #modal .autonivel, #saltar');
  if (!boton || boton.disabled) return;
  const { identifier, clientX, clientY } = e.changedTouches[0];
  toqueMenu = { boton, identifier, clientX, clientY };
}, { passive: true });
function terminarToque(e) {
  if (!toqueMenu) return;
  const { boton, identifier, clientX, clientY } = toqueMenu;
  const dedo = Array.from(e.changedTouches).find(t => t.identifier === identifier);
  if (!dedo) return;
  toqueMenu = null;
  if (e.type === 'touchcancel' || !boton.isConnected) return;
  if (e.cancelable) e.preventDefault();
  if (Math.hypot(dedo.clientX - clientX, dedo.clientY - clientY) > 12) return;
  if (boton.contains(document.elementFromPoint(dedo.clientX, dedo.clientY))) boton.click();
}
addEventListener('touchend', terminarToque, { passive: false });
addEventListener('touchcancel', terminarToque);
let ultimoFondo = 0;
const reducir = matchMedia('(prefers-reduced-motion:reduce)').matches;
function presentar(ahora) {
  const fase = Math.floor(ahora / 100) % 56;
  const accion = fase < 8 ? 2 : fase >= 32 && fase < 40 ? 3 : 0;
  const g = planoDeDibujo(sprites[h], 256, 256);
  g.imageSmoothingEnabled = true;
  g.clearRect(0, 0, 256, 256);
  retratoHeroe(g, h, accion, fase % 8, 128, 128, 290);
}
function ciclo(ahora) {
  if (modo === 'juego') {
    const ritmo = j.leccion ? 0.24 : 1;
    resto += ritmo * Math.max(0, Math.min(150, ahora - ultimo));
    if (j.leccion && especial) resto = Math.max(resto, 1000 / 30);
    const anterior = j.t;

    while (resto >= 1000 / 30 && modo === 'juego') {
      resto -= 1000 / 30;
      avanzar();
      if (j.leccion) {
        // Aun en una pantalla lenta, mostrar la primera señal antes de simular el impacto.
        resto = Math.min(resto, 1000 / 60);
        break;
      }
    }
    if (j.t !== anterior) {
      adaptarCarga(ahora - ultimo);
      pintar(mundo, j, j.caminando, vista, apunte);
    }
  }
  if (modo === 'menu' && fondo && !modal.open && !reducir && ahora - ultimoFondo > 50) {
    presentar(ahora);
    ultimoFondo = ahora;
    const g = mundo.getContext('2d');
    g.drawImage(fondo, 0, 0);
    const colorHeroe = heroes[h][1];
    const w = fondo.width,
      alto = fondo.height;
    const unidad = mundo.width / Math.max(1,innerWidth);
    g.save();
    g.translate(w / 2, alto * 0.765);
    g.scale(1, 0.165);
    g.globalAlpha = 0.82;
    astrolabio(g, Math.min(w * 0.29, alto * 0.34), ahora / 1000, colorHeroe);
    g.restore();
    for (let i = 0; i < 42; i++) {
      const f = (i * 0.338 + ahora * (0.00007 + 0.000018 * (i % 4))) % 1;
      const x = w * ((i * 0.618 + 0.05 * Math.sin(i + f * 7) + 1) % 1);
      const y = alto * (m === 2 ? 1 - f : f);
      g.fillStyle = ['#ffadce', '#96ffde', '#ffb23b'][m];
      g.globalAlpha = 0.68 * Math.sin(f * 3.1416);
      g.fillRect(Math.round(x), Math.round(y), (2 + (i % 3))*unidad, 2*unidad);
    }
    g.globalAlpha = 1;
  }
  ultimo = ahora;
  requestAnimationFrame(ciclo);
}
seleccionar(0);
mapa(0);
activarPortada();
requestAnimationFrame(ciclo);
