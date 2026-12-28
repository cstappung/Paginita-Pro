// Todo lo que se puede usar en El Nidal con la tecla E: comprar, abrir,
// reparar, encender, revivir, leer y los pasos de la misión secreta.
// Lo que es de todos se le pide al director (`pa.pide`) y se paga solo
// cuando contesta que sí; lo que es de uno se resuelve aquí mismo.
import { ARSENAL, LANZABLES, datos } from 'yemas2/arsenal';
import * as MP from './mapa.js';
import * as MQ from './mapas/balneario-mision.js';

// Las del balneario: cuentan qué pasó y, de reojo, cómo despertar a la Centella.
export const NOTAS_MAR = [
  ['Diario mural del terminal', 'SE SUSPENDEN TODOS LOS BUSES. La asamblea votó: este verano no habrá ofrenda.\n\nEl capitán mandó sacar las tres lentes del faro, para que el mar no encuentre el pueblo. Una quedó en la caja fuerte del hotel, otra en el fondo de la piscina y la última en la pieza de los espejos.\n\nNo prendan el faro. No toquen la sirena. No le contesten a los altavoces.'],
  ['Libro de huéspedes, Hotel Miramar', 'Pieza 2: don Anselmo, arponero. Se ahogó la primera noche. Lo vimos todos.\n\nIgual sigue hablando por los altavoces. Da los buenos días. Pregunta por los niños, uno por uno.\n\nCambié la clave de la caja fuerte. La dejé pintada por el pueblo con un alga que brilla, un dibujo y un número, por si algún día hay que irse. En las ruedas de la caja están los mismos dibujos, en orden.\n\nQuedan tres botellas suyas dando vueltas. No las quiebren.'],
  ['Hoja pegada en una maquinita', 'Récord de la noche: 44 cangrejos sin parar.\n\nMi papá ya no entra a la casa. Se queda parado afuera, chorreando, mirando el mar. Si me acerco al muelle, me tapa el paso.\n\nSi te muerden de a varios, corre a las sillas voladoras y tira la palanca. Lo que quede adentro del ruedo, sale volando.'],
  ['Bitácora del farero', 'La última noche de cada verano le entregábamos un huevo al mar, y el mar daba pesca. Nunca preguntamos para qué los quería. La primera creció allá abajo: le dicen la Reina.\n\nEste año el capitán dijo que no. Escondió el último bajo una lona, y a ella le clavó el arpón en la frente. No para matarla. Para que no se pudiera ir: mientras ella esté ahí, lo otro no pasa.\n\nLas boyas del muelle tocan solas la canción de la entrega, cada vez más larga. No la repitan.'],
  ['Plano manchado de grasa, astillero', 'CENTELLA. Arpón de ballena, botella de Leyden, dínamo de bicicleta.\n\nHay que calzar el arpón en el pararrayos de la playa y cuidarlo hasta que caiga el rayo. Si una toma chispea, dispárale o se escapa la corriente. Después, traerlo a este banco con las otras dos piezas.\n\nEs lo único con fuerza para despertar la sirena del faro. La desarmé y repartí las piezas, para que nadie pueda.\n\nSi la estás armando igual, es que ya te habló a ti también.'],
];

export const NOTAS_TEXTO = [
  ['Libro de turnos, recepción', 'Tercera noche sin luz. Los del galpón dicen que los huevos que retiramos del frío se están moviendo.\n\nLes dije que apilaran cajas contra las ventanas y que no abrieran a nadie. La palanca general está al fondo de la sala de máquinas, por si alguien se atreve.'],
  ['Papel clavado en la paja', 'Si estás leyendo esto, escuché cantar a las gallinitas de loza. Son tres. Mi abuela las repartió por la planta para que se hicieran compañía.\n\nCuando las tres están despiertas, cantan juntas.'],
  ['Ficha de la cámara de frío', 'Lote 0. No eclosiona, no se pudre, no se rompe.\n\nEl doctor pidió subir los tres calentadores al máximo: dice que el huevo madre necesita calor antes que nada. Sin los tres encendidos, el portón del silo no cede.'],
  ['Hoja de mantención', 'La Alborada no es un arma, es un despertador. Una bocina que grite, un diapasón que dé la nota y un sol chiquito que forjé en la caldera.\n\nLa bocina quedó colgada en recepción. Habrá que bajarla de alguna forma poco elegante. El banco de armado está en la otra punta de la sala, lejos del calor.'],
  ['Cuaderno del laboratorio', 'Los tres frascos suenan distinto. De menor a mayor abren la vitrina del diapasón.\n\nY dejé los relojes parados a propósito: cuatro relojes, cuatro diales, el mismo orden. La gran incubadora solo escucha a quien trae la Alborada.'],
  ['Escrito con carbón, en el silo', 'Los nidos tienen hambre. Se llenan con lo que cae cerca de ellos. Tres nidos llenos dan tres huevos de oro, y los tres van a la gran incubadora.\n\nLo que nazca ahí no se va a ir solo. Cuando caiga, apúntale con la Alborada al gallo de la veleta. Que cante. Que amanezca.'],
];

const cerca = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const tomar = 'Tomar', listo = null;

export class Uso {
  constructor(pa) {
    this.pa = pa; this.t = 0; this.que = null; this.espera = 0; this.tablas = 0; this.segundos = 0; this.l = [];
    const mar = MP.ID === 'balneario', yo = pa.yo, E = () => pa.E, mas = (x, y, z, r, ver, extra) => this.l.push({ x, y, z, r, ver, ...extra });
    MP.PUERTAS.forEach((p) => { if (p.id === 'silo') { mas(p.x, 1.2, p.z, 2.6, () => (E().ab.has('silo') ? null : { v: 'Portón sellado', q: E().luz ? `calentadores encendidos: ${E().cl.filter(Boolean).length} de 3` : 'necesita luz y los tres calentadores', no: true })); return; }
      mas(p.x, (p.y || 0) + 1.2, p.z, 2.5, () => (E().ab.has(p.id) ? null : { v: 'Abrir', q: this.haciaDonde(p), c: p.costo, f: () => pa.pide('puerta:' + p.id, p.costo, () => pa.suena('comprar')) })); });
    MP.VENTANAS.forEach((v, i) => mas(v.ix, v.b + 1.1, v.iz, 1.7, () => (E().tb[i] >= 6 ? null : { v: 'Reponer tablas', q: `${E().tb[i]} de 6`, dura: .62, sigue: true, f: () => pa.pide('tabla:' + i, 0, () => { if (this.tablas++ < 12) pa.gana(10); pa.suena('martillo'); }) }), { mira: { x: v.x, z: v.z } }));
    MP.PARED.forEach((w) => mas(w.x, w.y || 1.4, w.z, 2, () => this.pared(w)));
    MP.MAQUINAS.forEach((m) => mas(m.x, (m.y || 0) + 1.2, m.z, 2.1, () => this.bebida(m.id)));
    MP.CAJAS.forEach((c, i) => mas(c.x, (c.y || 0) + .8, c.z, 2.3, () => this.caja(i)));
    mas(MP.PRENSA.x, 1.2, MP.PRENSA.z, 2.7, () => this.prensa());
    mas(MP.LUZ.x, 1.3, MP.LUZ.z, 2, () => (E().luz ? null : { v: 'Subir la palanca', q: 'enciende la planta', f: () => pa.pide('luz') }));
    MP.TRAMPAS.forEach((t, i) => mas(t.palanca.x, 1.3, t.palanca.z, 1.6, () => (!E().luz ? { v: t.tipo === 'sillas' ? 'Sillas voladoras' : 'Cerco eléctrico', q: 'sin luz', no: true } : E().tr[i] > 0 ? null : E().tr[i] < 0 ? { v: 'Enfriándose', q: `${Math.ceil(-E().tr[i])} s`, no: true } : { v: t.tipo === 'sillas' ? 'Echar a andar las sillas voladoras' : 'Activar el cerco eléctrico', c: MP.COSTO_TRAMPA, f: () => pa.pide('trampa:' + i, MP.COSTO_TRAMPA, () => pa.suena('palanca')) })));
    MP.CALENTADORES.forEach((c, i) => mas(c.x, 1.1, c.z, 2, () => (E().cl[i] ? null : E().luz ? { v: 'Encender el calentador', dura: 1, f: () => pa.pide('calor:' + i) } : { v: 'Calentador', q: 'sin luz', no: true })));
    if (mar) this.balneario(mas);
    const pz = MP.PIEZAS;
    if (pz) {
    mas(pz.bocina.x, .3, pz.bocina.z, 2.3, () => (E().pz.bocina === 1 ? { v: tomar, q: 'la bocina', f: () => pa.pide('pieza:bocina', 0, () => pa.pieza('la bocina')) } : null));
    mas(pz.diapason.x, pz.diapason.y, pz.diapason.z, 1.9, () => (E().pz.diapason === 1 ? { v: tomar, q: 'el diapasón', f: () => pa.pide('pieza:diapason', 0, () => pa.pieza('el diapasón')) } : null));
    mas(pz.sol.x, pz.sol.y, pz.sol.z, 2.4, () => { const s = E().pz.sol; if (s === 0) return E().luz ? { v: 'Forjar', q: 'un sol en la caldera', dura: 1.2, f: () => pa.pide('forja') } : { v: 'Caldera', q: 'sin luz', no: true }; if (s === 1) return { v: 'Forjando', q: 'aguanta un poco', no: true }; return s === 2 ? { v: tomar, q: 'el sol', f: () => pa.pide('pieza:sol', 0, () => pa.pieza('el sol')) } : null; });
    mas(MP.MESA.x, 1.1, MP.MESA.z, 2.2, () => { const e = E(); if (e.mesa) return yo.armas.some((a) => a.id === 'alborada') ? null : { v: tomar, q: ARSENAL.alborada.nombre, f: () => { yo.recibe('alborada', false); pa.suena('tomar'); } }; const n = (e.pz.bocina === 2) + (e.pz.diapason === 2) + (e.pz.sol === 3); return n === 3 ? { v: 'Armar', q: 'la Alborada', dura: 2, f: () => pa.pide('mesa') } : { v: 'Banco de armado', q: `${n} de 3 piezas`, no: true }; });
    }
    MP.DIALES.forEach((d, i) => mas(d.x, 1.2, d.z, 1.7, () => (E().paso >= 5 ? null : E().luz ? { v: 'Girar el dial', q: `marca las ${E().di[i] || 12}`, f: () => pa.pide('dial:' + i, 0, () => pa.suena('dial')) } : null)));
    MP.NIDOS.forEach((n, i) => mas(n.x, .7, n.z, 2.1, () => (E().go[i] === 1 ? { v: tomar, q: 'el huevo de oro', f: () => pa.pide('oro:' + i, 0, () => pa.pieza('un huevo de oro')) } : null)));
    const g = MP.GRANINCUBADORA; if (g) mas(g.x, 1.5, g.z, g.r + 2.2, () => (E().paso === 6 ? { v: 'Poner los huevos de oro', q: 'prepárate', dura: 2.5, f: () => pa.pide('incubar') } : null), { ancho: true });
    MP.GALLINITAS.forEach((h, i) => mas(h.x, h.y, h.z, 2.4, () => (E().ga[i] ? null : { mudo: true, f: () => pa.pide('gallinita:' + i, 0, () => pa.suena('gallinita')) })));
    MP.FRASCOS.forEach((f, i) => mas(f.x, f.y, f.z, 1.9, () => ({ mudo: true, f: () => pa.pide('frasco:' + i, 0, () => pa.frasco(i)) })));
    MP.NOTAS.forEach((n, i) => mas(n.x, n.y, n.z, 1.7, () => ({ v: 'Leer', q: 'la nota', f: () => pa.leeNota(i) })));
  }
  // Lo que solo hay en el balneario. Nada de esto es secreto: la pantalla dice qué falta y dónde.
  balneario(mas) {
    const pa = this.pa, yo = pa.yo, E = () => pa.E; this.secreto(mas); this.marea(mas);
    MP.LENTES.forEach((l, i) => mas(l.x, l.y + .3, l.z, i === 1 ? 3 : 2.2, () => (E().le[i] || !this.lista(i) ? null : { v: tomar, q: 'la lente del faro', f: () => pa.pide('lente:' + i, 0, () => pa.pieza('una lente del faro')) })));
    const F = MP.FARO; mas(F.x, 1.3, F.z, 2.4, () => { const e = E(), n = e.le.filter(Boolean).length; if (e.paso === 8 && e.mq?.f) return null; if (e.paso === 8) return e.mi.m ? { v: 'Tocar la sirena', q: 'después no hay vuelta atrás', dura: 2.2, f: () => pa.pide('sirena') } : { v: 'La sirena', q: 'está muerta: le falta un rayo', no: true }; if (e.fa.f) return null; if (n < e.le.length) return { v: 'El faro', q: `lleva ${n} de ${e.le.length} lentes`, no: true }; return e.luz ? { v: 'Encender el faro', q: 'prepárate: van a venir todos', dura: 1.6, f: () => pa.pide('faro') } : { v: 'El faro', q: 'sin luz', no: true }; });
    MP.CANONES.forEach((c) => mas(c.x, 1.1, c.z, 2.5, () => { const h = c.hacia; if (!E().luz) return { v: 'Hombre bala', q: 'sin luz', no: true }; if (pa.canonFrio > 0) return { v: 'Hombre bala', q: `se enfría: ${Math.ceil(pa.canonFrio)} s`, no: true }; return { v: 'Volar', q: 'hasta ' + h, c: MP.MAPAS.balneario.COSTO_CANON, dura: .5, f: () => pa.paga(MP.MAPAS.balneario.COSTO_CANON, () => pa.dispara(c)) }; }));
    const g = MP.GARRA; mas(g.x, 1.2, g.z, 2.2, () => (!E().luz ? { v: 'La Garra', q: 'sin luz', no: true } : E().gr === pa.ronda ? { v: 'La Garra', q: 'vuelve la próxima ronda', no: true } : { v: 'Jugar a la Garra', q: 'suelta una mejora', c: g.costo, f: () => pa.pide('garra', g.costo, () => { pa.garraT = 1; pa.suena('caja'); }) }));
    const h = MP.CHALECO; mas(h.x, h.y + 1.2, h.z, 2.1, () => (yo.chaleco >= 100 ? { v: 'Chaleco salvavidas', q: 'ya llevas uno entero', no: true } : { v: 'Ponerte', q: 'un chaleco salvavidas: aguanta 100 de daño', c: h.costo, f: () => pa.paga(h.costo, () => { yo.chaleco = 100; pa.suena('tomar'); }) }));
    const m = MP.MUNICION; mas(m.x, 1.1, m.z, 2.2, () => (yo.armas.every((a) => a.id === 'sarten' || a.res >= datos(a.id, a.pap).reserva) && yo.duros >= LANZABLES.duro.lleva ? { v: 'Munición', q: 'llevas todo lleno', no: true } : { v: 'Llenar', q: 'la munición de todas tus armas', c: m.costo, f: () => pa.paga(m.costo, () => { yo.llena(); pa.suena('comprar'); }) }));
  }
  // La misión de la Centella: no sale en la pantalla, la cuentan las notas y las botellas.
  secreto(mas) {
    const pa = this.pa, yo = pa.yo, E = () => pa.E.mi, Q = MP.PARARRAYOS, B = MP.BANCO, A = MP.ARPON;
    MP.CAMPANAS.forEach((c, i) => mas(c.x, 1.6, c.z, 1.9, () => ({ v: 'Tocar', q: 'la campana ' + c.nombre, f: () => pa.pide('campana:' + i) })));
    mas(A.x, 1.2, A.z, 2.1, () => (E().a === 1 && !pa.E.mq?.te.length ? { v: tomar, q: 'el arpón viejo', f: () => pa.pide('arpon', 0, () => pa.pieza('un arpón de ballena')) } : null));
    mas(Q.x, Q.y + 1.3, Q.z, 2.4, () => { const m = E(); if (m.a === 2) return { v: 'Calzar el arpón', q: 'en el pararrayos', dura: 1.4, f: () => pa.pide('clava') }; if (m.a === 3) return { v: 'Cuida el pararrayos', q: `faltan ${Math.ceil(m.t)} s`, no: true }; return m.a === 4 ? { v: tomar, q: 'el arpón encendido', f: () => pa.pide('arpon', 0, () => pa.pieza('un arpón con el rayo adentro')) } : null; });
    mas(B.x, 1.2, B.z, 2.3, () => { const m = E(); if (m.m) return yo.armas.some((a) => a.id === 'centella') ? null : { v: tomar, q: ARSENAL.centella.nombre, f: () => { yo.recibe('centella', false); pa.suena('tomar'); } }; const n = pa.E.mq?.pz.filter(Boolean).length ?? 2; if (m.a === 5 && n < 2) return { v: 'Banco de armado', q: `el arpón está listo; faltan piezas: ${n} de 2`, no: true }; return m.a === 5 ? { v: 'Armar', q: 'la Centella', dura: 2, f: () => pa.pide('banco') } : { v: 'Banco de armado', q: n ? `piezas: ${n} de 2, y falta el arpón` : 'falta algo con qué trabajar', no: true }; });
  }
  // «La Ofrenda»: las ruedas de la caja fuerte, las piezas del banco, los focos y la entrega.
  lista(i) { const m = this.pa.E.mq; return !m || (i === 0 ? !!m.cf.o : i === 1 ? m.al >= MQ.ALMAS_PILETA : m.es.f === 2); }
  marea(mas) {
    const pa = this.pa, yo = pa.yo, M = () => pa.E.mq, C = MQ.CAJA_FUERTE;
    // Las tres ruedas están pegadas: se gira la que se está mirando.
    mas(C.x, C.y + .3, C.z, 2, () => { const c = M().cf; if (c.o) return null; const t = (C.z + .3 - yo.p.z) / -Math.cos(yo.yaw), x = yo.p.x - Math.sin(yo.yaw) * t - C.x, i = x < -.09 ? 0 : x > .09 ? 2 : 1; return { v: 'Girar', q: `la rueda del ${MQ.SIGNOS[i]}: marca ${c.d[i]}`, f: () => pa.pide('perilla:' + i, 0, () => { pa.marea?.caja.tic(i); pa.suena('mq-perilla'); }) }; });
    MQ.PARTES.forEach((l, i) => l.forEach((p, k) => mas(p.x, (p.y || 0) + .9, p.z, 2, () => (M().ps[i] === k && !M().pz[i] ? { v: tomar, q: i ? 'una botella de Leyden' : 'el dínamo de una bicicleta', f: () => pa.pide('parte:' + i) } : null))));
    MQ.FOCOS.forEach((F, i) => mas(F.x, 1.3, F.z, 2.3, () => { const m = M(), v = m.re.fo[i]; if (m.f !== 3 || m.re.fa !== 2) return m.f < 3 ? { v: 'Foco de la cabina', q: 'todavía no hay qué alumbrar', no: true } : null; return v > 0 ? null : v < 0 ? { v: 'Foco', q: `se enfría: ${Math.ceil(-v)} s`, no: true } : { v: 'Encender', q: F.sirve.includes(m.re.l) ? 'el foco' : 'el foco, aunque desde aquí no la alcanza', f: () => pa.pide('foco:' + i) }; }));
    const p = MQ.enRuta(MQ.LARGO); mas(p.x, 1.2, p.z, 3.6, () => (M().f === 3 && M().re.fa === 4 && M().cz.s >= MQ.LARGO - .1 ? { v: 'Entregar', q: 'el huevo', dura: 2, f: () => pa.pide('entrega') } : null), { ancho: true });
  }
  haciaDonde(p) { const aqui = MP.zonaDe(this.pa.yo.p.x, this.pa.yo.p.z), otra = p.une.find((z) => z !== aqui) || p.une[1]; const n = MP.ZONAS[otra]?.nombre || ''; return n ? 'hacia ' + n : 'el paso'; }
  pared(w) {
    const yo = this.pa.yo, pa = this.pa;
    if (w.id === 'duro') return yo.duros >= LANZABLES.duro.lleva ? { v: 'Huevos duros', q: 'ya llevas todos', no: true } : { v: 'Comprar', q: 'huevos duros', c: w.costo, f: () => pa.paga(w.costo, () => { yo.duros = LANZABLES.duro.lleva; pa.suena('comprar'); }) };
    const a = yo.armas.find((x) => x.id === w.id);
    if (!a) return { v: 'Comprar', q: ARSENAL[w.id].nombre, c: w.costo, f: () => pa.paga(w.costo, () => { yo.recibe(w.id, false); pa.suena('comprar'); }) };
    const d = datos(a.id, a.pap), c = a.pap ? 4500 : Math.round(w.costo / 20) * 10;
    return a.res >= d.reserva ? { v: ARSENAL[w.id].nombre, q: 'munición completa', no: true } : { v: 'Munición', q: d.nombre, c, f: () => pa.paga(c, () => { a.res = d.reserva; pa.suena('comprar'); }) };
  }
  bebida(id) {
    const pa = this.pa, yo = pa.yo, b = MP.BEBIDAS[id]; if (yo.bebidas.has(id)) return null;
    if (!b.sinLuz && !pa.E.luz) return { v: b.nombre, q: 'sin luz', no: true };
    if (yo.bebidas.size >= MP.MAXBEBIDAS) return { v: b.nombre, q: `ya tomaste ${['', '', '', '', 'cuatro', 'cinco', 'seis'][MP.MAXBEBIDAS]} bebidas`, no: true };
    const solo = pa.solo(); if (id === 'segundo' && solo && this.segundos >= 3) return { v: b.nombre, q: 'agotado', no: true };
    const c = solo && b.solo ? b.solo : b.costo;
    return { v: 'Beber', q: `${b.nombre}: ${b.corto}`, c, f: () => pa.paga(c, () => { if (id === 'segundo') this.segundos++; yo.bebe(id, b.color); pa.suena('comprar'); }) };
  }
  caja(i) {
    const pa = this.pa, cj = pa.E.cj; if (cj.s !== i) return null; const yo = pa.yo;
    if (cj.f === 0) { const c = pa.E.fx.venta > 0 ? 10 : MP.COSTO_CAJA; return { v: 'Abrir la caja sorpresa', c, f: () => pa.pide('caja:' + yo.armas.map((a) => a.id).join(','), c, () => pa.suena('caja')) }; }
    if (cj.f === 2 && cj.u === pa.uid && cj.a !== 'pluma') return { v: tomar, q: ARSENAL[cj.a]?.nombre || (cj.a === 'gallina' ? 'gallinas de cuerda' : ''), f: () => pa.pide('toma', 0, (r) => this.recibe(r.toma)) };
    return listo;
  }
  recibe(id) { const yo = this.pa.yo; if (id === 'gallina') yo.gallinas = LANZABLES.gallina.lleva; else if (id === 'duro') yo.duros = LANZABLES.duro.lleva; else yo.recibe(id, false); this.pa.suena('tomar'); }
  prensa() {
    const pa = this.pa, e = pa.E, yo = pa.yo, pr = e.pr, mar = MP.ID === 'balneario'; if (!mar && !e.ab.has('silo')) return null;
    if (pr.f === 2) return pr.u === pa.uid ? { v: tomar, q: datos(pr.a, pr.n || 1).nombre, f: () => pa.pide('saca', 0, (r) => { yo.recibe(r.saca, r.n || 1); pa.suena('tomar'); }) } : null;
    if (pr.f === 1) return { v: 'Prensando', q: 'un momento', no: true };
    const a = yo.arma, n = (+a?.pap || 0) + 1; if (!a || n > MP.NIVELES || !ARSENAL[a.id].mejorada) return { v: 'La Prensa', q: a?.pap ? (mar ? 'esta arma ya no da más' : 'esta arma ya pasó por aquí') : 'esta arma no se puede prensar', no: true };
    const c = mar ? MP.MAPAS.balneario.PRECIOS_PRENSA[n - 1] : MP.COSTO_PRENSA;
    return { v: 'Prensar', q: datos(a.id, a.pap).nombre + (mar ? `, nivel ${n} de ${MP.NIVELES}` : ''), c, f: () => pa.pide(`prensa:${a.id}:${n}`, c, () => { yo.quita(); pa.suena('prensa'); }) };
  }
  /** Elige lo que se tiene delante. Devuelve lo que muestra la pantalla o null. */
  paso(dt, control) {
    const pa = this.pa, yo = pa.yo, usa = control.pulso('usa'); this.espera = Math.max(0, this.espera - dt); // el apretón se gasta siempre: si no, el que se dio lejos compraba al pasar junto a algo
    if (yo.est !== 'pie' || pa.congelado) { this.t = 0; this.que = null; return null; }
    const fx = -Math.sin(yo.yaw), fz = -Math.cos(yo.yaw), alto = yo.p.y + 1.3; let mejor = null, m = Infinity, ver = null;
    for (const c of pa.companeros()) { if (c.est !== 'caido') continue; const l = cerca(c, yo.p); if (l > 2 || Math.abs(c.y - yo.p.y) > 1.5) continue; if (l - 5 < m) { m = l - 5; mejor = c.uid; ver = { v: 'Revivir', q: c.nombre, persona: true, dura: yo.bebidas.has('segundo') ? 2 : 4, revive: c.uid, f: () => pa.revive(c.uid) }; } }
    for (const o of this.l) {
      const dx = (o.mira || o).x - yo.p.x, dz = (o.mira || o).z - yo.p.z, l = cerca(o, yo.p); if (l > o.r || Math.abs(o.y - alto) > 1.9) continue;
      const h = Math.hypot(dx, dz) || 1, c = (dx * fx + dz * fz) / h; if (!o.ancho && h > .55 && c < .45) continue;
      const v = o.ver(); if (!v) continue; const n = l - c * 1.6 + (v.no ? .6 : 0) + (v.mudo ? .4 : 0); if (n < m) { m = n; mejor = o; ver = v; }
    }
    if (mejor !== this.que) { this.que = mejor; this.t = 0; }
    pa.reviviendo = null; if (!ver) return null;
    if (!ver.no && ver.f) {
      if (ver.dura) { if (control.on.usa) { this.t += dt; if (ver.revive) pa.reviviendo = ver.revive; if (this.t >= ver.dura) { this.t = 0; if (this.espera <= 0) { ver.f(); this.espera = .15; } } } else this.t = 0; }
      else if (this.espera <= 0 && usa) { this.espera = .3; if (ver.c && yo.puntos < ver.c) pa.suena('nopuedo'); else ver.f(); }
    }
    return ver.mudo ? null : { ...ver, p: ver.dura ? this.t / ver.dura : 0, falta: !!ver.c && yo.puntos < ver.c };
  }
}
