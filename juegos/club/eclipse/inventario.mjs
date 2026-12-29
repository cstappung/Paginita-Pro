import { mercaderes, inicioExclusivos } from './mercado.mjs';
import { precioPuesto, usaLlave, ecoDe, usosForja, costesForja } from './botin.mjs';
import { cambioRonda, ronda, beneficio, tasaCritica, dificultad } from './progresion.mjs';
import { rangos, niveles, esMini } from './rangos.mjs';
import { animar } from './coreografia.mjs';
import { rareza, probabilidad, tonos } from './botin.mjs';
import { linajes } from './reliquias.mjs';
import { origenes, relato } from './cronicas.mjs';
import { runa, totalRunas, efectos, disparadores } from './runas.mjs';
import { especies, tacticas, marcas } from './bestiario.mjs';
import { retrato, emblema } from './arte.mjs';
import { sellos } from './botin.mjs';
import { mapas } from './motor.mjs';
import { armas, evolucion } from './arsenal.mjs';
import { familias, rarezas, reliquias, precio, sacrificio } from './botin.mjs';
import { colores, copiaIcono } from './iconos.mjs';
import { mejoras, fusiones, activa } from './motor.mjs';
function nodo(tipo, clase, texto) {
  const el = document.createElement(tipo);
  el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}
const nombres = {
  idolo: 'Ídolo del destino',
  regalo: 'Cofre de bienvenida',
  cofre: 'Cofre del camino',
  arca: 'Arca ancestral',
  jefe: 'Tesoro del guardián',
  mini: 'Botín del minijefe',
  altar: 'Altar de sangre',
};
function carta(icono, color, nombre, tipo, detalle, pie) {
  const b = nodo('button', 'carta');
  b.style.setProperty('--tono', color);
  const marco = nodo('div', 'marco');
  marco.append(copiaIcono(icono));
  const cuerpo = nodo('div', 'cuerpo');
  cuerpo.append(nodo('small', '', tipo), nodo('strong', '', nombre), nodo('p', '', detalle.replace(/(\d) (s|PV)\b/g, '$1\u00a0$2')));
  if (pie) cuerpo.append(nodo('span', 'vinculo', pie));
  b.append(marco, cuerpo);
  return b;
}
function glifo(id) {
  const [, , base] = runa(id);
  const signo = Math.floor(id / efectos.length);
  const c = copiaIcono(base);
  const g = c.getContext('2d');
  g.scale(c.width / 26, c.height / 26);
  const tono = sellos[signo][2];
  const cx = 19,
    cy = 19;
  g.fillStyle = '#150f2b';
  g.fillRect(13, 13, 13, 13);
  g.fillStyle = tono;
  g.fillRect(14, 14, 11, 11);
  g.fillStyle = '#261c3f';
  g.fillRect(15, 15, 9, 9);
  g.fillStyle = tono;
  const letras = [
    '1000110001111111000110001',
    '0010001010111110101000100',
    '1000110001010100101000100',
    '0010001110101010111000100',
    '0010000100111110101010001',
    '1010111111001000010000100',
    '1111100000011100000000100',
    '1111101010001000101011111',
    '1001001001001000100110010',
    '1000110101111110111000100',
    '0010001110111110010000100',
    '0011101100100000110000111',
  ];
  for (let i = 0; i < 25; i++)
    if (letras[signo][i] === '1')
      g.fillRect(cx - 3 + (i % 5) * 1.5, cy - 3 + Math.floor(i / 5) * 1.5, 1.5, 1.5);
  return c;
}
function cartaRuna(id) {
  const [nombre, desc] = runa(id);
  const b = carta('ojo', sellos[Math.floor(id / efectos.length)][2], nombre, 'Runa', desc);
  b.querySelector('canvas').replaceWith(glifo(id));
  return b;
}
function cartaReliquia(j, i, pos) {
  const [nombre, desc, clave] = reliquias[i];
  const grupo = Math.floor(i / 3),
    n = j.piezas[grupo];
  const [familia, color, par, trio] = familias[grupo];
  const copia = !!j.efectosDe[clave];
  const b = carta(
    clave,
    color,
    nombre,
    rarezas[rareza(i)] + ' · ' + familia,
    copia ? mejoras[ecoDe(i)][1] : desc,
    copia ? 'Copia · +1 ' + mejoras[ecoDe(i)][0] : n === 0 ? 'Con 2 piezas · ' + par : n === 1 ? 'Activa 2/3 · ' + par : 'Activa 3/3 · ' + trio,
  );
  if (rareza(i) === 4) b.classList.add('legendaria');
  b.querySelector('small').style.color = tonos[rareza(i)];
  if (!copia && reliquias[i][3]) b.querySelector('.cuerpo p').append(nodo('span', 'coste', ' ' + reliquias[i][3]));
  const sello = sellos[(j.oferta || j.tienda).sellos[pos]];
  if (!sello) return b;
  const texto = nodo('span', 'sello', sello[0] + ' · ' + sello[1]);
  texto.style.color = sello[2];
  b.querySelector('.cuerpo').append(texto);
  if (n) b.classList.add('combo');
  return b;
}
function cartaNivel(j, k) {
  const f = fusiones.find(([a, b]) => a === k || b === k);
  const otro = f[0] === k ? f[1] : f[0];
  const lista = j.mod[k] === 1 && j.mod[otro] >= 2;
  const pie = activa(j, f)
    ? f[2] + ' activa'
    : lista
      ? '¡' + f[2] + '! ' + f[3]
      : f[2] + ' · ' + mejoras[otro][0] + ' ' + Math.min(j.mod[otro], 2) + '/2';
  const b = carta(
    k,
    colores[k],
    mejoras[k][0],
    'Nivel ' + (j.mod[k] + 1),
    beneficio(j, k, mejoras[k][1]),
    pie,
  );
  const arma = armas.findIndex((x, i) => x[5] === k && j.armas[i] && j.mod[k] < 2);
  if (arma !== -1) {
    const texto =
      j.armas[arma] >= 3 && j.mod[k] === 1
        ? 'Evoluciona a ' + armas[arma][2]
        : 'Mejora para ' + armas[arma][2];
    b.querySelector('.cuerpo').append(nodo('span', 'sello', texto));
  }
  if (lista) b.classList.add('combo');
  return b;
}
function cartaForja(j, k) {
  const [nombre, desc, evo, habilidad, icono, mod] = armas[k];
  const nivel = j.armas[k] + 1;
  const lista = nivel >= 3 && j.mod[mod] >= 2;
  return carta(
    icono,
    '#78eeff',
    lista ? evo : nombre,
    'Arma · Nivel ' + nivel,
    nivel > 3 ? 'Daño ×' + (nivel / 3).toFixed(2) + ' respecto al nivel 3.' : lista ? habilidad : desc,
    lista ? (nivel > 3 ? 'Evolución activa' : 'Evolución') : evo + ' · Arma 3 + ' + mejoras[mod][0] + ' 2',
  );
}
function extraBotin(extra) {
  if (!extra) return '';
  if (extra.arma !== undefined) return '+1 ' + armas[extra.arma][0];
  if (extra.atributo !== undefined) return '+1 ' + mejoras[extra.atributo][0];
  return extra.llave ? 'Llave gratis' : 'Imán 4 s';
}
function ranura(j, i, texto) {
  const id = j.equipo[i];
  const b = nodo('button', 'ranura');
  b.style.setProperty('--tono', tonos[rareza(id)]);
  const ficha = nodo('span', '');
  ficha.append(nodo('b', '', reliquias[id][0]), nodo('small', '', texto));
  b.append(copiaIcono(reliquias[id][2]), ficha);
  return b;
}
function mostrarForja(modal,j,elegir) {
  const p = j.forja, g = p.grado;
  const lista = nodo('section', 'ranuras');
  for (const [i,id] of j.opciones.entries()) {
    if (!i) continue;
    const b = ranura(j, j.equipo.indexOf(id), 'Copia · +1 ' + mejoras[ecoDe(id)][0]);
    b.disabled = j.oro < costesForja[g];
    b.onclick = () => elegir(i);
    lista.append(b);
  }
  const salir = nodo('button', 'descartar', p.usos ? 'Salir' : 'Volver al arsenal');
  salir.onclick = () => elegir(0);
  modal.replaceChildren(nodo('h2', '', 'Duplicar · ' + rarezas[g]),
    nodo('p', '', costesForja[g] + ' oro por uso · Tienes ' + j.oro + ' · Usos ' + (usosForja[g]-p.usos)),
    nodo('p', '', 'Elige una pieza. Se sacrifica otra al azar de esta lista y conservas su sello. La copia da el atributo indicado.'),
    lista, salir);
  modal.scrollTop = 0;
}
function mostrarTienda(modal, j, elegir, tactil) {
  modal.className = 'seleccion tienda';
  const [nombre, historia] = mercaderes[j.m];
  const cab = nodo('h2', '', nombre);
  cab.prepend(copiaIcono('mercader' + j.m));
  const opciones = nodo('section', 'opciones');
  j.opciones.slice(1).forEach((id, i) => {
    const b = cartaReliquia(j, id, i);
    const coste = precioPuesto(id);
    b.querySelector('.cuerpo').prepend(nodo('strong', 'precio', coste + ' oro'));
    b.disabled = j.oro < coste;
    if (!tactil) b.append(nodo('span', 'tecla', String(i + 1)));
    b.onclick = () => elegir(i+1);
    opciones.append(b);
  });
  const dejar = nodo('button', 'salirPuesto', 'Salir');
  cab.append(dejar);
  dejar.onclick = () => elegir(0);
  modal.replaceChildren(
    cab,
    nodo('p', 'dialogo', historia),
    nodo('p', 'saldo', j.oro + ' oro · 1 compra · Cambio en ' + cambioRonda(j) + ' s'),
    opciones,
  );
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
export function mostrarEleccion(modal, j, elegir, tactil) {
  if (j.tienda) return mostrarTienda(modal, j, elegir, tactil);
  if (j.forja?.replicando) return mostrarForja(modal, j, elegir);
  const p = j.oferta;
  const coste = p ? precio(j, p.tipo) : 0;
  let vetando = false;
  const titulo = j.grabando
    ? 'Grabado de runas'
    : j.reto
      ? 'Puerta del desafío'
      : j.forja
        ? 'Forja conquistada'
        : p
          ? p.expedicion
              ? 'Tesoro de expedición'
              : p.espectral ? 'Cofre del tiempo' : nombres[p.tipo]
          : 'Nivel ' + j.nivel;
  const precioTexto = j.grabando
    ? j.runas.length === 4
      ? 'Sustituye a ' + runa(j.runas[0].id)[0]
      : 'Elige una runa · ' + j.runas.length + '/4'
    : j.reto
      ? 'Rompe sus escudos con una secundaria. Cada guardián deja un cofre.'
      : j.forja
        ? 'Elige un arma · ' + j.armas.filter(Boolean).length + '/3 equipadas'
        : !p
          ? 'Elige una mejora'
          : p.tipo === 'altar'
            ? 'Entrega ' + sacrificio(j) + ' PV · Tienes ' + j.vida + ' PV'
            : coste
              ? coste + ' oro · Saldo ' + j.oro
              : usaLlave(j,p.tipo) ? 'Usar llave · Tienes ' + j.llaves : 'Gratis · Elige una reliquia';
  modal.className = p ? 'seleccion botin' : 'seleccion';
  const opciones = nodo('section', 'opciones');
  for (const [i, k] of j.opciones.entries()) {
    const b = j.grabando
      ? cartaRuna(k)
      : j.reto
        ? k
          ? carta(
              k === 2 ? 'desafio' : 'jefe',
              k === 2 ? '#ff8169' : '#ffc36f',
              k === 2 ? 'Duelo doble' : 'Duelo',
              k === 2 ? 'Dos guardianes' : 'Un guardián',
              k === 2 ? 'Invoca a los dos a la vez.' : 'Invoca al guardián del mapa.',
              k === 2 ? 'Dos cofres' : 'Un cofre',
            )
          : carta(
              'botas',
              '#b7eeff',
              'Pasar',
              'Seguir explorando',
              'Podrás regresar cuando tengas mejor equipo.',
            )
        : j.forja
          ? cartaForja(j, k)
          : !p
            ? cartaNivel(j, k)
            : cartaReliquia(j, k, i);
    if (!tactil) b.append(nodo('span', 'tecla', String(i + 1)));
    if (j.forja?.atributos) b.querySelector('.cuerpo').append(nodo('span', 'sello', 'Yunque · +1 ' + mejoras[j.forja.atributos[i]][0]));
    b.onclick = () => elegir(p && vetando ? 5+i : i);
    opciones.append(b);
  }
  modal.replaceChildren(
    nodo('h2', '', titulo),
    nodo('p', '', precioTexto + (p ? ' · ' + j.equipo.length + (j.equipo.length === 1 ? ' reliquia' : ' reliquias') : '')),
    opciones,
  );
  if (p?.extra) modal.querySelector('p').append(nodo('span', 'extraBotin', ' · ' + extraBotin(p.extra)));
  if (j.forja?.mejoras) {
    const mejorar = nodo('button','descartar','Elegir atributo');
    mejorar.onclick = () => {
      modal.querySelector('h2').textContent = 'Bendición de la forja';
      modal.querySelector('p').textContent = 'Elige una mejora en lugar de un arma';
      opciones.replaceChildren(...j.forja.mejoras.map((id,i) => {
        const b = cartaNivel(j,id);
        b.onclick = () => elegir(i+4);
        return b;
      }));
      modal.querySelectorAll('.descartar').forEach(el=>el.remove());
      const volver = nodo('button','descartar','Volver al arsenal');
      volver.onclick = () => mostrarEleccion(modal,j,elegir,tactil);
      modal.append(volver);
    };
    modal.append(mejorar);
  }
  if (j.forja?.grado !== undefined) {
    const grado = j.forja.grado;
    const duplicar = nodo('button','descartar','Duplicar · ' + rarezas[grado] + ' · ' + costesForja[grado] + ' oro');
    duplicar.onclick = () => elegir(3);
    modal.append(duplicar);
  }
  if (j.grabando) {
    const pasar = nodo('button', 'descartar', 'Conservar equipo · +12 oro');
    pasar.onclick = () => elegir(3);
    modal.append(pasar);
  }
  if (p) {
    const pie = nodo('div', 'acciones');
    const dado = nodo('button', 'dado', 'Cambiar · ' + j.dados);
    dado.prepend(copiaIcono('dado'));
    dado.disabled = !j.dados;
    dado.onclick = () => elegir(3);
    const dejar = nodo('button', '', 'Dejar');
    dejar.onclick = () => elegir(4);
    pie.append(dado);
    if (j.vetos?.length < 2) {
      const vetar = nodo('button', '', 'Vetar · ' + (2-j.vetos.length));
      vetar.onclick = () => {
        vetando = !vetando;
        vetar.textContent = vetando ? 'Cancelar' : 'Vetar · ' + (2-j.vetos.length);
        modal.querySelector('h2').textContent = vetando ? 'Retira una pieza de esta partida' : titulo;
        opciones.classList.toggle('vetando',vetando);
      };
      pie.append(vetar);
    }
    if (p.tipo === 'idolo') {
      const oro = nodo('button', '', 'Solo oro · +35 oro y +1 Riesgo');
      oro.onclick = () => elegir(8);
      pie.append(oro);
    }
    pie.append(dejar);
    modal.append(pie);
  }
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  opciones.scrollTop = 0;
}
export function inventario(modal, j, volver) {
  modal.className = 'coleccion';
  const cab = nodo('div', 'cab');
  const salir = nodo('button', '', 'Volver');
  salir.onclick = volver;
  cab.append(nodo('h2', '', j ? 'Mochila' : 'Atlas de HordaBonk'), salir);
  modal.replaceChildren(cab);
  if (!j) {
    const tabs = nodo('nav', 'filtros');
    for (const [key, label] of [
      ['todos', 'Equipo'],
      ['oro', 'Legendarias'],
      ['runas', 'Runas'],
      ['fauna', 'Bestiario'],
    ]) {
      const b = nodo('button', '', label);
      b.setAttribute('aria-pressed', String(key === 'todos'));
      b.onclick = () => {
        if (key === 'fauna' && !modal.querySelector('.fauna')) poblarBestiario();
        if (key === 'runas' && !modal.querySelector('.runas')) poblarRunas();
        modal.dataset.tab = key;
        for (const el of tabs.children) el.setAttribute('aria-pressed', String(el === b));
        modal.scrollTop = 0;
      };
      tabs.append(b);
    }
    modal.append(tabs);
  }
  modal.dataset.tab = 'todos';
  if (!j) modal.append(nodo('p', 'leyenda', relato));
  else
    modal.append(
      nodo(
        'p',
        'guia',
        j.oro +
          ' de oro · ' +
          j.dados +
          (j.dados === 1 ? ' dado' : ' dados') +
          ' · ' +
          j.equipo.length +
          ' reliquias · ' + (j.llaves || 0) + ' llaves',
      ),
    );
  const guia = nodo('details', 'manual');
  guia.append(nodo('summary', '', 'Cómo sobrevivir'));
  for (const [icono, titulo, ...pistas] of [
    [
      'era108',
      'Secundaria y contraataque',
      'Activa tu secundaria con Shift, clic derecho o su botón. Solo Rayo, Carga y Giro te impulsan. Las flechas ámbar avisan del peligro. Cuando se vuelvan doradas, esquiva para duplicar tu cadencia durante 1,5 s.',
      'Tu secundaria rompe escudos al contacto. La recarga mínima es de 1 s. El escudo azul indica que tu poder también te protegerá. Tras cada protección espera 0,5 s más 0,1 s por ronda superada, hasta 1,5 s. Puedes seguir usando el poder para atacar.',
      'Si avanzas en línea recta, la horda puede anticipar tu ruta. Frena o gira cuando aparezca el círculo delante de ti. Desde el segundo 20, permanecer 4 s en la misma zona activa un cerco rojo. Sigue la flecha verde para salir y esquiva las balas. Cada golpe será más fuerte.',
      'Con 25, 75 y 150 bajas seguidas, y cada 150 más, esquiva mientras veas el aro dorado para atraer cristales y recuperar 15 de poder.',
    ],
    [
      'arca',
      'Cofres y reliquias',
      'Rompe cajas al pasar por encima. Acércate a los cofres para gastar el oro de tus bajas. Las llaves de las cajas abren un cofre o arca gratis. Un dado cambia la oferta. Puedes vetar dos objetos por partida. La mochila no tiene límite. Cada copia suma un atributo sin repetir la activación inicial.',
      'Común · Raro · Épico · Mítico · Legendario. Los ocho héroes pueden conseguir 159 reliquias de cofre y 6 exclusivas de tienda. Las primeras doce activan un sello distinto cada una.',
      'Por carta sin garantía ni bonos, 60 % común, 22 % rara, 10 % épica, 5 % mítica y 3 % legendaria. Cada 30 s los mercaderes renuevan tres cartas y priorizan una exclusiva de la rareza sorteada. Puedes comprar una vez por puesto y ronda. Busca objetos exclusivos y piezas para completar tu colección.',
      'Busca 777 en el mapa. Cada giro cuesta 7 de oro y cada máquina acepta cinco. Una pareja paga 4, un trío 35 y el 777 paga 77. Los tríos dan daño extra durante 7 s. Suerte mejora la probabilidad de 777.',
      'Cada ronda dura 30 s. El minijefe llega a los 10 s y el guardián a los 22 s. Los cofres de pago garantizan una opción rara o mejor y las arcas una épica. Los altares cuestan vida. Las puertas de duelo invocan uno o dos guardianes. Cada guardián deja un cofre gratis con una opción mítica o mejor.',
      'Solo puedes revivir una vez por partida, incluso si combinas objetos, Renacer y Umbría.',
    ],
    [
      'forja',
      'Mejoras y fusiones',
      'La flecha ↑ indica cuántos segundos faltan para tu próxima mejora. Combina dos mejoras compatibles de nivel 2 para activar su fusión.',
      'Defiende la forja 3 s para elegir un atributo o mejorar tu arsenal. También puedes duplicar una reliquia a cambio de oro y otra pieza aleatoria de su rareza. Las copias añaden atributos, sin repetir el efecto original ni completar conjuntos. Recibes una runa a los 30 s y otra cada 45 s.',
    ],
    [
      'ojo',
      'Rutas y desafíos',
      'Abre el mapa y toca un emblema para ver el reto, la mejora y la ruta. Completa los cuatro para ganar un cofre de expedición con opción legendaria. Los retos vuelven tras 90 s.',
      'En el Santuario, esquiva sobre un portal azul para saltar al otro cabo. En el Jardín, cruza las pasarelas para acelerar y enraizar a tus perseguidores. En el Mar de ceniza, atrae a la horda a los respiraderos y sal antes de la explosión.',
    ],
    [
      'jefe',
      'Sellos y salvas',
      'Desde la ronda 9, sigue las luces verdes y cruza el aro violeta en 3 s para ganar 12 de escudo. Si te hiere, frena las curas de bajas y gemas, el cáliz y el elixir durante 4 s. Una esquiva perfecta elimina la maldición.',
      'Desde la ronda 2, busca el pasillo verde para evitar las salvas o esquiva a través de la fila. Desde la ronda 13 las salvas llegan cada 20 s. A partir de la ronda 21 llega un segundo frente desde otro ángulo.',
    ],
  ]) {
    const capitulo = nodo('details', '');
    const nombre = nodo('summary', '', titulo);
    nombre.prepend(copiaIcono(icono));
    capitulo.append(nombre, ...pistas.map((p) => nodo('p', '', p)));
    guia.append(capitulo);
  }
  guia.addEventListener(
    'toggle',
    (e) => {
      const seccion = e.target;
      if (!seccion.open || !seccion.getClientRects().length) return;
      const alto = cab.getBoundingClientRect().bottom;
      const y = seccion.getBoundingClientRect().top;
      if (y < alto || seccion.getBoundingClientRect().bottom > modal.getBoundingClientRect().bottom)
        modal.scrollTop += y - alto - 4;
    },
    true,
  );
  modal.append(guia);
  const bloque = (nombre, color) => {
    const seccion = nodo('section', 'grupo');
    seccion.style.setProperty('--tono', color);
    seccion.append(nodo('h3', '', nombre));
    modal.append(seccion);
    return seccion;
  };
  const fila = (seccion, icono, nombre, desc, posee) => {
    const fila = nodo('div', 'pieza' + (posee ? ' equipada' : ''));
    const txt = nodo('div', '');
    txt.append(nodo('b', '', nombre), nodo('p', '', desc));
    fila.append(copiaIcono(icono), txt);
    seccion.append(fila);
    return fila;
  };
  function poblarBestiario() {
    const panel = nodo('div', 'fauna selectorFauna');
    const desplegable = (nombre, opciones) => {
      const s = nodo('select', '');
      s.setAttribute('aria-label', nombre);
      for (const [indice, label] of opciones.entries()) s.add(new Option(label, indice - 1));
      panel.append(s);
      return s;
    };
    const isla = desplegable('Isla', ['Todas las islas', ...mapas.map((m) => m[0])]);
    const rareza = desplegable('Rareza del rival', ['Todos los rangos', ...rarezas, 'Jefes']);
    const total = nodo('span', '', '');
    total.setAttribute('aria-live', 'polite');
    panel.append(total);
    modal.append(panel);
    const filas = [],
      grupos = [];
    const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visibles = new Set();
    const vigilar = new IntersectionObserver(
      (entradas) => {
        for (const { target, isIntersecting } of entradas) {
          if (isIntersecting) visibles.add(target);
          else visibles.delete(target);
        }
      },
      { root: modal },
    );
    function filtrar() {
      let n = 0;
      grupos.forEach((grupo, m) => {
        grupo.hidden = isla.value >= 0 && +isla.value !== m;
      });
      for (const [fila, m, r] of filas) {
        fila.hidden = +rareza.value >= 0 && +rareza.value !== r;
        if (!fila.hidden && !grupos[m].hidden) n++;
      }
      total.textContent = n + ' fichas';
      modal.scrollTop = 0;
    }
    isla.onchange = rareza.onchange = filtrar;
    for (const [m, nombres] of especies.entries()) {
      const grupo = bloque(mapas[m][0] + ' · 50 rivales + 3 jefes', ['#ff91da', '#79f6bd', '#ffad73'][m]);
      grupos.push(grupo);
      const insignia = document.createElement('canvas');
      insignia.width = insignia.height = 128;
      insignia.getContext('2d').drawImage(emblema(m), 0, 0);
      grupo.firstChild.prepend(insignia);
      grupo.classList.add('fauna');
      const grado = (k) => (rangos[m][k] === -1 ? 5 : rangos[m][k]);
      const orden = nombres.map((_, k) => k).sort((a, b) => grado(a) - grado(b));
      for (const k of orden) {
        const r = rangos[m][k],
          tono = tonos[r] ?? '#ff9a82';
        const el = fila(grupo, 'ojo', nombres[k], tacticas[m][k]);
        filas.push([el, m, grado(k)]);
        el.style.setProperty('--categoria', tono);
        const badge = nodo('small', 'grado', r < 0 ? (esMini(k) ? 'Minijefe' : 'Guardián') : rarezas[r]);
        el.lastChild.prepend(badge);
        if (r > 0) badge.textContent += ' · ' + niveles[r].vida + ' PV base';
        if (r === 4) badge.textContent += ' · +1 dado';
        const lienzo = el.querySelector('canvas');
        lienzo.width = lienzo.height = 192;
        const ctx = lienzo.getContext('2d');
        ctx.scale(2, 2);
        const actor = { especie: k, id: 0, rango: r };
        lienzo.repintar = (t) => {
          ctx.clearRect(0, 0, 96, 96);
          ctx.save();
          ctx.translate(48, 57);
          animar(ctx, retrato(m, k), m, actor, t, 72);
          ctx.restore();
        };
        lienzo.repintar(17);
        if (!reducir) vigilar.observe(lienzo);
      }
    }
    filtrar();
    if (!reducir) {
      let ultimo = 0;
      function fotograma(ahora) {
        if (!modal.open || !panel.isConnected) {
          vigilar.disconnect();
          return;
        }
        if (modal.dataset.tab === 'fauna' && ahora - ultimo > 65) {
          ultimo = ahora;
          for (const c of visibles) c.repintar(Math.floor(ahora * 0.03));
        }
        requestAnimationFrame(fotograma);
      }
      requestAnimationFrame(fotograma);
    }
    const grupo = bloque('Marcas de élite', '#ffe798');
    grupo.classList.add('fauna');
    for (const [nombre, tono, desc] of marcas) {
      const texto = nodo('p', '', nombre + ' · ' + desc);
      texto.style.color = tono;
      grupo.append(texto);
    }
  }
  function poblarRunas() {
    for (let i = 0; i < totalRunas; i++) {
      const id = Math.floor(i / efectos.length);
      if (i % efectos.length === 0) bloque(disparadores[id][1], sellos[id][2]).classList.add('runas');
      const [nombre, desc] = runa(i);
      fila(modal.lastChild, 'ojo', nombre, desc).querySelector('canvas').replaceWith(glifo(i));
    }
  }
  if (j) {
    const stats = bloque('Ronda ' + ronda(j.t,j.version) + ' · Ciclo ' + (1 + Math.floor(j.t / 18000)), '#76f8e8');
    const d = dificultad(j.t, j.mod[12], true, j.version);
    stats.append(
      nodo(
        'p',
        'guia',
        'Enemigos · Vida ×' +
          ((1 + 3 * d.ritmo) * d.resistencia).toFixed(2) +
          ' · Daño ×' +
          d.golpe.toFixed(2) +
          ' · Presión ×' +
          d.densidad.toFixed(2) +
          '. Cada ronda aumenta la vida, el daño y el número de rivales. Riesgo también mejora su velocidad y la experiencia que recibes.',
      ),
    );
    const b = j.mod,
      a = j.efectosDe;
    stats.append(
      nodo(
        'p',
        '',
        'Daño base +' +
          (30 * b[0] + (a.s1 ? 8 : 0)) +
          '% · Radio +' +
          (18 * Math.min(b[11], 12) + (a.s2 ? 12 : 0) + (a.era103 ? 90 : 0)) +
          '% · Crítico ' +
          tasaCritica(j) +
          '% · Legendaria por carta ' +
          Math.min(100, Math.round(probabilidad(j) * 100)) +
          '% · Oleadas +' +
          b[12] * 20 +
          '% · Multitiro +' +
          b[14] +
          ' · Centinelas ' +
          b[15],
      ),
    );
    if (j.runas.length) {
      const activas = bloque('Runas · ' + j.runas.length + '/4', '#ac8af9');
      for (const { id } of j.runas) {
        const [nombre, desc] = runa(id);
        fila(activas, 'ojo', nombre, desc).querySelector('canvas').replaceWith(glifo(id));
      }
    }
  }
  if (!j || j.armas.some(Boolean)) {
    const forja = bloque('Armas de la forja', '#78eeff');
    forja.append(
      nodo(
        'p',
        '',
        'Defiende el círculo turquesa durante 3 s. Equipa hasta tres armas. Al nivel 3 evolucionan con la mejora indicada al nivel 2. A partir del nivel 4, cada refuerzo suma un tercio del daño de nivel 3.',
      ),
    );
    armas.forEach(([nombre, desc, evo, habilidad, icono, mod], i) => {
      if (j && !j.armas[i]) return;
      fila(
        forja,
        icono,
        nombre + (j ? ' · Nv ' + j.armas[i] : ''),
        desc + ' ' + evo + ' (' + mejoras[mod][0] + ' 2) · ' + habilidad,
        j && evolucion(j, i),
      );
    });
  }
  for (const [g, [nombre, color, par, trio]] of familias.entries()) {
    const n = j?.piezas[g] || 0;
    if (j && !n) continue;
    const seccion = bloque(nombre + (j ? ' · ' + n + '/3' : ''), color);
    seccion.classList.add('familia');
    if (!j) seccion.append(nodo('p', 'leyenda', origenes[g] ?? linajes[g - 16][1]));
    reliquias.slice(g * 3, g * 3 + 3).forEach(([titulo, detalle, clave], i) => {
      const posee = j?.efectosDe[clave];
      if (g * 3 + i >= inicioExclusivos)
        detalle = 'Solo en tienda · ' + precioPuesto(g * 3 + i) + ' oro. ' + detalle;
      const contador = clave === 'era70' ? j?.laurel : clave === 'era80' ? j?.cubiertos : null;
      if (contador) detalle += ' · ' + contador.avance + '/' + contador.meta;
      if (posee && j.resurreccion && (clave === 'era110' || clave === 'era29'))
        detalle = 'Resurrección usada.';
      const marcas = posee ? j.equipo.flatMap((id,k) => id === g*3+i ? [sellos[j.sellos[k]]] : []) : [];
      if (marcas.length>1) detalle += ' · ×' + marcas.length + ' · +' + (marcas.length-1) + ' ' + mejoras[ecoDe(g*3+i)][0];
      const pieza = fila(
        seccion,
        clave,
        titulo + ' · ' + rarezas[rareza(3 * g + i)] + (posee ? ' · Equipada' : ''),
        detalle + marcas.filter(Boolean).map(s => ' ' + s[0] + ' · ' + s[1]).join(''),
        posee,
      );
      const id = g * 3 + i;
      pieza.querySelector('b').style.color = tonos[rareza(id)];
      if (rareza(id) === 4) pieza.classList.add('legendaria');
      if (reliquias[id][3]) pieza.querySelector('p').append(nodo('span', 'coste', ' ' + reliquias[id][3]));
    });
    if (!seccion.querySelector('.legendaria')) seccion.classList.add('sinoro');
    seccion.append(
      nodo('p', n >= 2 ? 'encendido' : '', '2 · ' + par),
      nodo('p', n === 3 ? 'encendido' : '', '3 · ' + trio),
    );
  }
  modal.append(
    nodo(
      'p',
      'guia',
      'Las 16 mejoras pueden repetirse sin límite. Elige dos de la misma pareja hasta nivel 2 para fusionarlas. Cada 100% de crítico suma otro grado de daño. Los emisores que exceden el espacio visible suman su potencia a los demás.',
    ),
  );
  for (const f of fusiones) {
    const [a, b, nombre, poder] = f;
    if (j && !j.mod[a] && !j.mod[b]) continue;
    const seccion = bloque(nombre, colores[a]);
    for (const k of [a, b])
      fila(
        seccion,
        k,
        mejoras[k][0] + (j ? ' · Nv ' + j.mod[k] : ''),
        j ? beneficio(j, k, mejoras[k][1]) : mejoras[k][1],
        j?.mod[k],
      );
    seccion.append(nodo('p', j && activa(j, f) ? 'encendido' : '', poder));
  }
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
