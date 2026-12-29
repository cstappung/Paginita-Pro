import { familias, rareza, rarezas, reliquias, tonos, precioPuesto, sellos } from './botin.mjs';
import { inicioExclusivos } from './mercado.mjs';
import { origenes, relato } from './cronicas.mjs';
import { linajes } from './reliquias.mjs';
import { mapas, mejoras, fusiones } from './motor.mjs';
import { armas } from './arsenal.mjs';
import { capitulos, glifo } from './inventario.mjs';
import { disparadores, efectos, runa, totalRunas } from './runas.mjs';
import { especies, tacticas, marcas } from './bestiario.mjs';
import { rangos, niveles, esMini } from './rangos.mjs';
import { colores, copiaIcono, icono } from './iconos.mjs';
import { retrato } from './arte.mjs';
import { animar } from './coreografia.mjs';
import { ilustracionRival } from './originales.mjs';
import { astrolabio, panoramica } from './laminas.mjs';

const normal = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
const claveFavoritos = 'horda.atlas.favoritos';
const oro = '#ffd574';
const secciones = [
  ['Reliquias', 'arca'],
  ['Arsenal', 'era5'],
  ['Runas', 'prisma'],
  ['Bestiario', 'fauna'],
  ['Guía', 'era26'],
];
const zonas = mapas.map((m) => m[0]);
const armasTipos = ['Armas', 'Mejoras'];
const jefes = ['Minijefe', 'Guardián'];
const filtros = [
  [
    ['Rareza', rarezas],
    ['Origen', ['Cofres', 'Solo en tienda']],
  ],
  [['Tipo', armasTipos]],
  [
    ['Activación', disparadores.map((d) => d[1])],
    ['Efecto', efectos.map((e) => e[0])],
  ],
  [
    ['Rango', [...rarezas, ...jefes]],
    ['Isla', zonas],
  ],
  [],
];

function catalogo() {
  const piezas = reliquias.map(([nombre, texto, arte, coste], i) => {
    const familia = Math.floor(i / 3);
    const grado = rareza(i);
    const tienda = i >= inicioExclusivos;
    return {
      nombre,
      arte,
      tono: tonos[grado],
      tipo: rarezas[grado],
      texto,
      coste,
      familia,
      filtros: [grado, Number(tienda)],
      extra: [familias[familia][0], ...familias[familia].slice(2)].join(' '),
      origen: tienda ? 'Solo en tienda · ' + precioPuesto(i) + ' de oro' : 'Botín de cofre',
    };
  });
  const equipo = armas.map(([nombre, texto, evo, poder, arte, k]) => ({
    nombre,
    texto,
    arte,
    tono: '#68eaff',
    tipo: 'Arma',
    origen: 'Forja',
    filtros: [0],
    extra: evo,
    secciones: [[evo, poder]],
    enlace: armas.length + k,
    requisito: 'Arma de nivel 3 y ' + mejoras[k][0] + ' de nivel 2.',
  }));
  mejoras.forEach(([nombre, texto], k) => {
    const [a, b, fusion, poder] = fusiones.find(([a, b]) => a === k || b === k);
    const par = a === k ? b : a;
    equipo.push({
      nombre,
      texto,
      arte: k,
      tono: colores[k],
      tipo: 'Mejora',
      origen: 'Al subir de nivel',
      filtros: [1],
      extra: fusion,
      secciones: [[fusion, poder]],
      enlace: armas.length + par,
      requisito: 'Combina ' + nombre + ' y ' + mejoras[par][0] + ' al nivel 2.',
    });
  });
  const runas = Array.from({ length: totalRunas }, (_, i) => {
    const signo = Math.floor(i / efectos.length),
      efecto = i % efectos.length;
    return {
      nombre: runa(i)[0],
      runa: i,
      tono: sellos[signo][2],
      tipo: 'Runa',
      origen: 'Grabado',
      texto: efectos[efecto][1] + '.',
      filtros: [signo, efecto],
      secciones: [
        ['Activación', disparadores[signo][1]],
        [
          'Equipamiento',
          'Puedes llevar cuatro runas. El primer grabado llega a los 30 s y los siguientes, cada 45 s.',
        ],
      ],
    };
  });
  const fauna = especies.flatMap((lista, m) =>
    lista.map((nombre, k) => {
      const r = rangos[m][k],
        nivel = niveles[r];
      const grado = r < 0 ? 5 + Number(!esMini(k)) : r;
      const datos =
        r < 0
          ? esMini(k)
            ? 'Aparece a los 10 s de la ronda.'
            : 'Aparece a los 22 s de la ronda.'
          : [
              r > 0 && nivel.vida + ' PV base',
              nivel.xp + ' EXP',
              nivel.oro && nivel.oro + ' de oro',
              r === 4 && '+1 dado',
            ]
              .filter(Boolean)
              .join(' · ');
      return {
        nombre,
        m,
        k,
        tono: tonos[r] || '#ff9173',
        tipo: rarezas[r] || jefes[grado - 5],
        origen: zonas[m],
        filtros: [grado, m],
        texto: tacticas[m][k],
        secciones: [
          [r < 0 ? 'Encuentro' : 'Rango base', datos],
          ['Terreno', mapas[m][1]],
        ],
      };
    }),
  );
  const guia = [
    ['era26', 'El reloj del Santuario', relato],
    ...capitulos,
    ['trofeo', 'Marcas de élite', ...marcas.map(([nombre, , desc]) => nombre + ' · ' + desc)],
  ].map(([arte, nombre, ...parrafos]) => ({ arte, nombre, parrafos, tipo: 'Guía', tono: oro }));
  return [piezas, equipo, runas, fauna, guia].map((lista, tab) =>
    lista.map((item, i) => {
      const terminos = [
        item.nombre,
        item.tipo,
        item.origen,
        item.texto,
        item.extra,
        item.coste,
        item.requisito,
        item.secciones?.flat().join(' '),
        item.parrafos?.join(' '),
      ].join(' ');
      return { ...item, id: tab + '-' + i, i, busqueda: normal(terminos) };
    }),
  );
}

function el(tag, clase, texto) {
  const n = document.createElement(tag);
  n.className = clase;
  if (texto) n.textContent = texto;
  return n;
}
function boton(clase, etiqueta, fn) {
  const b = el('button', clase);
  b.type = 'button';
  b.title = etiqueta;
  b.setAttribute('aria-label', etiqueta);
  b.onclick = fn;
  return b;
}
const trazos = {
  estrella: 'M8 1L10 6H15L11 9L12 15L8 12L4 15L5 9L1 6H6Z',
  buscar: 'M6.5 1.5a5 5 0 1 0 0 10a5 5 0 1 0 0-10M10 10L15 15',
  cerrar: 'M3 3L13 13M3 13L13 3',
  atras: 'M11 2L5 8L11 14',
  siguiente: 'M5 2L11 8L5 14',
};
function signo(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'),
    p = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', trazos[id]);
  svg.append(p);
  return svg;
}
function imagen(item, grande = false) {
  if (item.runa != null) return glifo(item.runa);
  if (item.m == null && !grande) return copiaIcono(item.arte);
  const original = item.m == null ? icono(item.arte) : retrato(item.m, item.k);
  const c = el('canvas', '');
  c.setAttribute('aria-hidden', 'true');
  c.width = c.height = original.width;
  c.getContext('2d').drawImage(original, 0, 0);
  return c;
}
function vitrina(item) {
  const escena = el('div', 'vitrina');
  const aro = el('canvas', 'grabado');
  aro.width = aro.height = 640;
  const ctx = aro.getContext('2d');
  ctx.translate(320, 320);
  ctx.globalAlpha = 0.64;
  astrolabio(ctx, 306, 0, item.tono);
  const figura = imagen(item, true);
  figura.className = 'muestraAtlas';
  escena.append(aro, figura);
  if (item.m != null) {
    const { m, k } = item,
      actor = { especie: k, id: 0, rango: rangos[m][k] };
    const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let previo = -100;
    const g = figura.getContext('2d');
    function cuadro(t) {
      if (!figura.isConnected) return;
      if (t - previo >= 64) {
        previo = t;
        g.resetTransform();
        g.clearRect(0, 0, 384, 384);
        g.translate(192, 206);
        g.scale(4, 4);
        animar(g, retrato(m, k), m, actor, reducir ? 17 : Math.floor(t * 0.03), 76);
      }
      if (!reducir) requestAnimationFrame(cuadro);
    }
    ilustracionRival(m, k)
      .then((ilustracion) => {
        actor.ilustracion = ilustracion;
        if (!figura.isConnected) return;
        figura.width = figura.height = 384;
        requestAnimationFrame(cuadro);
      })
      .catch(() => {}); // El retrato estático ya está disponible sin la hoja animada.
  }
  return escena;
}

export function abrirAtlas(modal, isla, leer, guardar) {
  const listas = catalogo();
  const ids = leer(claveFavoritos, []);
  const favoritos = new Set(Array.isArray(ids) ? ids : []);
  const vertical = matchMedia('(max-width: 700px) and (orientation:portrait), (max-width:550px)');
  let tab = 0,
    resultados = [],
    actual = listas[0].find((x) => x.filtros[0] === 4),
    pagina = 0;
  let columnas = 1,
    capacidad = 1,
    soloFavoritos = false;
  const vistas = new Map();
  const vida = new AbortController();
  const cab = el('div', 'cabAtlas'),
    marca = el('h2', 'tituloAtlas', 'Atlas');
  marca.prepend(copiaIcono('era26'));
  const tabs = el('nav', 'tabsAtlas');
  tabs.setAttribute('aria-label', 'Secciones del Atlas');
  secciones.forEach(([nombre, arte], i) => {
    const b = boton('', nombre, () => cambiar(i));
    b.append(arte === 'fauna' ? imagen({ m: 0, k: 0 }) : copiaIcono(arte), nombre);
    tabs.append(b);
  });
  const cerrar = boton('cerrarAtlas', 'Cerrar Atlas', () => modal.close());
  cerrar.append(signo('cerrar'));
  cab.append(marca, tabs, cerrar);

  const paisaje = el('canvas', 'fondoAtlas');
  paisaje.width = 1536;
  paisaje.height = 1024;
  panoramica(paisaje.getContext('2d'), isla, 1536, 1024);
  const indice = el('div', 'indiceAtlas'),
    barra = el('div', 'barraAtlas');
  const lupa = el('label', 'buscaAtlas'),
    buscar = el('input', '');
  buscar.type = 'search';
  buscar.autocomplete = 'off';
  buscar.oninput = () => filtrar();
  lupa.append(signo('buscar'), buscar);
  const selectores = el('div', 'filtrosAtlas');
  const guardados = boton('favoritosAtlas', 'Solo favoritos', () => {
    soloFavoritos = !soloFavoritos;
    filtrar();
  });
  guardados.append(signo('estrella'));
  barra.append(lupa, selectores, guardados);
  const rejilla = el('div', 'rejillaAtlas'),
    pie = el('div', 'pieAtlas'),
    cuenta = el('span', 'cuentaAtlas');
  cuenta.setAttribute('aria-live', 'polite');
  const anterior = boton('', 'Página anterior', () => paginar(-1));
  const siguiente = boton('', 'Página siguiente', () => paginar(1));
  const numero = el('select', 'paginaAtlas');
  numero.setAttribute('aria-label', 'Página');
  numero.onchange = () => paginar(Number(numero.value) - pagina);
  anterior.append(signo('atras'));
  siguiente.append(signo('siguiente'));
  pie.append(cuenta, anterior, numero, siguiente);
  indice.append(barra, rejilla, pie);
  const ficha = el('article', 'detalleAtlas');
  ficha.setAttribute('aria-live', 'polite');
  modal.className = 'atlas';
  modal.setAttribute('aria-label', 'Atlas de HordaBonk');
  modal.replaceChildren(paisaje, cab, indice, ficha);
  modal.showModal();

  function cambiar(i) {
    if (modal.dataset.seccion != null)
      vistas.set(tab, {
        actual,
        q: buscar.value,
        valores: Array.from(selectores.children, (s) => s.value),
        soloFavoritos,
      });
    tab = i;
    const previa = vistas.get(i);
    buscar.value = previa?.q || '';
    buscar.setAttribute('aria-label', 'Buscar en ' + secciones[i][0].toLowerCase());
    soloFavoritos = previa?.soloFavoritos || false;
    modal.dataset.seccion = i;
    delete modal.dataset.detalle;
    Array.from(tabs.children, (b, k) => b.setAttribute('aria-pressed', String(k === i)));
    selectores.replaceChildren();
    filtros[i].forEach(([nombre, opciones], k) => {
      const s = el('select', '');
      s.setAttribute('aria-label', nombre);
      s.add(new Option(nombre, ''));
      opciones.forEach((op, v) => s.add(new Option(op, v)));
      s.value = previa?.valores[k] || '';
      s.onchange = () => filtrar();
      selectores.append(s);
    });
    filtrar(previa?.actual ?? actual);
  }

  function limpiar(item) {
    buscar.value = '';
    for (const s of selectores.children) s.value = '';
    soloFavoritos = false;
    filtrar(item);
  }
  function filtrar(preferido) {
    const palabras = normal(buscar.value).split(/\s+/);
    guardados.setAttribute('aria-pressed', String(soloFavoritos));
    const criterios = Array.from(selectores.children, (s) => s.value);
    resultados = listas[tab].filter(
      (x) =>
        (!soloFavoritos || favoritos.has(x.id)) &&
        criterios.every((v, i) => v === '' || +v === x.filtros[i]) &&
        palabras.every((p) => x.busqueda.includes(p)),
    );
    actual = resultados.includes(preferido) ? preferido : resultados[0];
    if (!actual) delete modal.dataset.detalle;
    distribuir(true);
  }

  function distribuir(forzar = false) {
    const { width, height } = rejilla.getBoundingClientRect();
    if (!width || !height) return;
    const em = parseFloat(getComputedStyle(modal).fontSize);
    buscar.placeholder = buscar.clientWidth > em * 13 ? buscar.getAttribute('aria-label') : 'Buscar';
    const estrecho = !vertical.matches && width < 510;
    const cols =
      tab === 4
        ? 1
        : Math.max(
            2,
            Math.min(7, Math.round(width / (em * (vertical.matches ? 6.25 : estrecho ? 7.05 : 8.55)))),
          );
    const filas = Math.max(
      1,
      Math.min(
        8,
        Math.round(height / (em * (tab === 4 ? 4.4 : height < 200 ? 6.7 : vertical.matches ? 7.7 : 8.35))),
      ),
    );
    if (!forzar && cols === columnas && cols * filas === capacidad) return;
    columnas = cols;
    capacidad = cols * filas;
    rejilla.style.setProperty('--columnas', cols);
    rejilla.style.setProperty('--filas', filas);
    pagina = Math.max(0, Math.floor(resultados.indexOf(actual) / capacidad));
    dibujar();
  }
  function paginar(delta) {
    const inicio = (pagina + delta) * capacidad;
    if (resultados[inicio]) seleccionar(resultados[inicio], false);
  }
  function seleccionar(item, abrir = true) {
    if (!item) return;
    if (abrir && vertical.matches) modal.dataset.detalle = '1';
    if (!resultados.includes(item)) limpiar(item);
    else {
      actual = item;
      const nueva = Math.floor(resultados.indexOf(item) / capacidad);
      if (nueva !== pagina) {
        pagina = nueva;
        dibujar();
      } else detalle();
    }
    if (modal.dataset.detalle) ficha.querySelector('.regresarAtlas')?.focus({ preventScroll: true });
  }
  function regresar() {
    delete modal.dataset.detalle;
    if (vertical.matches) ficha.replaceChildren();
    rejilla.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
  }
  function dibujar() {
    const inicio = pagina * capacidad;
    const paginas = Math.ceil(resultados.length / capacidad);
    cuenta.textContent = resultados.length + ' / ' + listas[tab].length + ' · ' + secciones[tab][0];
    numero.hidden = !paginas;
    if (numero.length !== paginas) {
      numero.replaceChildren();
      for (let i = 0; i < paginas; i++) numero.add(new Option(i + 1 + ' / ' + paginas, i));
    }
    numero.value = String(pagina);
    numero.disabled = paginas <= 1;
    anterior.disabled = !pagina;
    siguiente.disabled = pagina + 1 >= paginas;
    rejilla.replaceChildren();
    for (const item of resultados.slice(inicio, inicio + capacidad)) {
      const b = boton('celdaAtlas', item.nombre + ' · ' + item.tipo, () => seleccionar(item));
      b.style.setProperty('--tinta', item.tono);
      b.append(imagen(item), el('span', '', item.nombre));
      if (favoritos.has(item.id)) b.append(signo('estrella'));
      rejilla.append(b);
    }
    if (!actual) {
      const vacio = el('div', 'vacioAtlas');
      const reset = boton('', 'Limpiar filtros', () => limpiar());
      reset.textContent = 'Limpiar filtros';
      vacio.append(
        copiaIcono('ojo'),
        el('b', '', soloFavoritos ? 'No hay favoritos en esta selección' : 'Sin resultados'),
        reset,
      );
      rejilla.append(vacio);
    }
    detalle();
  }
  function detalle() {
    ficha.replaceChildren();
    ficha.scrollTop = 0;
    if (!actual) {
      ficha.style.removeProperty('--tinta');
      ficha.append(el('div', 'vacioAtlas', 'Prueba otra búsqueda o cambia los filtros.'));
      return;
    }
    const item = actual,
      pos = resultados.indexOf(item);
    Array.from(rejilla.children, (b, i) => {
      const elegido = resultados[pagina * capacidad + i] === item;
      b.setAttribute('aria-pressed', String(elegido));
      b.tabIndex = elegido ? 0 : -1;
    });
    if (vertical.matches && !modal.dataset.detalle) return;
    ficha.style.setProperty('--tinta', item.tono);
    const cabeza = el('div', 'objetoAtlas');
    const volver = boton('regresarAtlas', 'Volver a la lista', regresar);
    volver.append(signo('atras'), 'Lista');
    const fav = boton(
      'guardarAtlas',
      favoritos.has(item.id) ? 'Quitar de favoritos' : 'Guardar en favoritos',
      () => {
        if (favoritos.has(item.id)) favoritos.delete(item.id);
        else favoritos.add(item.id);
        guardar(claveFavoritos, [...favoritos]);
        if (soloFavoritos) filtrar(resultados[pos + 1] || resultados[pos - 1]);
        else dibujar();
        ficha.querySelector('.guardarAtlas')?.focus({ preventScroll: true });
      },
    );
    fav.setAttribute('aria-pressed', String(favoritos.has(item.id)));
    fav.append(signo('estrella'));
    function avanzar(delta) {
      seleccionar(resultados[pos + delta]);
      const destino = ficha.querySelector(delta < 0 ? '.prevAtlas' : '.nextAtlas');
      (destino.disabled ? ficha.querySelector('.guardarAtlas') : destino).focus({ preventScroll: true });
    }
    const prev = boton('prevAtlas', 'Ficha anterior', () => avanzar(-1));
    const next = boton('nextAtlas', 'Ficha siguiente', () => avanzar(1));
    prev.disabled = pos === 0;
    next.disabled = pos === resultados.length - 1;
    prev.append(signo('atras'));
    next.append(signo('siguiente'));
    const titulo = el('div', 'nombreAtlas');
    titulo.append(
      el('small', '', item.tipo + (item.origen ? ' · ' + item.origen : '')),
      el('h3', '', item.nombre),
    );
    cabeza.append(vitrina(item), volver, fav, prev, next, titulo);
    ficha.append(cabeza);
    const cuerpo = el('div', 'datosAtlas');
    ficha.append(cuerpo);
    if (item.texto) cuerpo.append(el('p', 'efectoAtlas', item.texto));
    if (item.coste) cuerpo.append(el('p', 'coste', item.coste));
    if (item.familia != null) {
      const f = item.familia;
      const [nombre, , dos, tres] = familias[f];
      const fila = el('div', 'conjuntoAtlas');
      fila.append(el('h4', '', 'Conjunto · ' + nombre));
      for (const x of listas[0].slice(f * 3, f * 3 + 3)) {
        const b = boton('', x.nombre, () => seleccionar(x));
        b.setAttribute('aria-pressed', String(x === item));
        b.append(imagen(x));
        fila.append(b);
      }
      cuerpo.append(fila);
      for (const [n, bonus] of [
        [2, dos],
        [3, tres],
      ]) {
        const p = el('p', 'bonusAtlas');
        p.append(el('b', '', n + ' pzas.'), bonus);
        cuerpo.append(p);
      }
      cuerpo.append(el('p', 'relatoAtlas', origenes[f] ?? linajes[f - origenes.length][1]));
    }
    for (const [titulo, texto] of item.secciones || [])
      cuerpo.append(el('h4', '', titulo), el('p', '', texto));
    if (item.enlace != null) {
      const par = listas[1][item.enlace];
      const b = boton('enlaceAtlas', par.nombre, () => seleccionar(par));
      b.append(imagen(par), par.nombre, signo('siguiente'));
      cuerpo.append(el('p', '', item.requisito), b);
    }
    for (const p of item.parrafos || []) cuerpo.append(el('p', '', p));
  }
  cambiar(0);
  const observador = new ResizeObserver(() => distribuir());
  observador.observe(rejilla);
  modal.addEventListener(
    'keydown',
    (e) => {
      if (e.target.matches('input,select')) return;
      const paso = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: columnas, ArrowUp: -columnas };
      if (e.key === 'PageUp' || e.key === 'PageDown') {
        e.preventDefault();
        paginar(e.key === 'PageUp' ? -1 : 1);
        if (!modal.dataset.detalle)
          rejilla.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
      } else if (rejilla.contains(e.target) && paso[e.key]) {
        e.preventDefault();
        seleccionar(resultados[resultados.indexOf(actual) + paso[e.key]], false);
        rejilla.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
      }
    },
    { signal: vida.signal },
  );
  modal.addEventListener(
    'cancel',
    (e) => {
      if (modal.dataset.detalle) {
        e.preventDefault();
        regresar();
      }
    },
    { signal: vida.signal },
  );
  vertical.addEventListener(
    'change',
    () => {
      regresar();
      distribuir(true);
    },
    { signal: vida.signal },
  );
  modal.addEventListener(
    'close',
    () => {
      observador.disconnect();
      vida.abort();
      if (modal.open || !modal.classList.contains('atlas')) return;
      modal.removeAttribute('aria-label');
      delete modal.dataset.detalle;
      delete modal.dataset.seccion;
      modal.replaceChildren();
      modal.className = '';
    },
    { once: true },
  );
}
