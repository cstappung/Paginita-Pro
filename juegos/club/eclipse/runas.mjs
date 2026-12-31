// Cada combinación tiene un identificador, una condición de activación y un efecto.
export const disparadores = [
  ['del vado', 'Al usar la secundaria', 'esquiva'],
  ['de Alejandría', 'Al usar el poder', 'ultimoPoder'],
  ['del cazador', 'Cada 12 bajas', 'bajas', 12],
  ['de Tomoe', 'Cada 8 críticos', 'criticos', 8],
  ['de Curie', 'Cada 10 cristales', 'gemasTotales', 10],
  ['de Orleans', 'Al recibir daño', 'herida'],
  ['de Viena', 'Cada 9 ataques', 'turnos', 9],
  ['de Einstein', 'Cada 6 segundos', 't', 180],
  ['de Wukong', 'Cada 4 s en movimiento', 'pasosBotin', 120],
  ['del dragón', 'Al derrotar a un guardián', 'jefes', 1],
  ['del templo', 'Al subir de nivel', 'nivel', 1],
  ['del último loto', 'Con poca vida, cada 5 s', 't', 150],
];
export const efectos = [
  ['Cometa', 'Detona sobre un blanco', 10],
  ['Bastión', 'Obtén 7 de escudo', 'cota'],
  ['Oráculo', 'Carga 9% de poder', 'ojo'],
  ['Vendaval', 'Empuja al grupo', 'pluma'],
  ['Loto', 'Cura 5 PV', 'elixir'],
  ['Ventisca', 'Congela a tres enemigos', 'copo'],
  ['Enjambre', 'Invoca tres espíritus', 'linterna'],
  ['Roseta', 'Dispara doce agujas', 'prisma'],
  ['Peste', 'Envenena hasta seis blancos', 'vial'],
  ['Velo', 'Borra proyectiles cercanos', 'onix'],
  ['Cosecha', 'Atrae cristales durante 2 s', 'cuarzo'],
  ['Tesoro', 'Recibe 4 de oro', 'doblon'],
  ['Descarga', 'Encadena cuatro rayos', 'eco'],
];
export const totalRunas = efectos.length * disparadores.length;
export function runa(i) {
  const [nombre, desc, icono] = efectos[i % efectos.length];
  const [apellido, cuando] = disparadores[Math.floor(i / efectos.length)];
  return [nombre + ' ' + apellido, cuando + ' · ' + desc, icono];
}
export function ofrecerRunas(j) {
  j.grabando = true;
  const bolsa = Array.from({ length: totalRunas }, (_, i) => i).filter(
    (i) => !j.runas.some((p) => p.id === i),
  );
  j.opciones = Array.from(
    { length: 3 },
    () => bolsa.splice(Math.floor(bolsa.length * j.suerte()), 1)[0],
  );
  j.proximaRuna += 1350;
}
function cuenta(j, id) {
  const [, , clave, n] = disparadores[Math.floor(id / efectos.length)];
  return Math.floor((j[clave] || 0) / (n || 1));
}
export function grabarRuna(j, entrada) {
  if (entrada !== 3) {
    const id = j.opciones[entrada];
    if (id === undefined) throw Error('Runa inválida');
    if (j.runas.length === 4) j.runas.shift();
    j.runas.push({ id, contador: cuenta(j, id) });
  } else j.oro += 12;
  j.grabando = false;
  j.opciones = null;
}
export function activarRunas(
  j,
  { orden, area, herir, tiro, espiritu, fx, mover, angulo, punto, distancia },
) {
  for (const p of [...j.runas, ...j.bonos]) {
    const c = cuenta(j, p.id);
    if (p.contador === null) p.contador = c;
    if (c <= p.contador) continue;
    p.contador = c;
    const gatillo = Math.floor(p.id / efectos.length);
    if (gatillo === 11 && j.vida > j.max / 2) continue;
    const n = gatillo === 9 ? 4 : gatillo === 0 ? 0.75 : 1;
    const blancos = orden(j);
    switch (p.id % efectos.length) {
      case 0:
        if (blancos.length) area(blancos[0], 56, 55 * n, 'fuego');
        break;
      case 1:
        j.escudo = Math.min(60, j.escudo + 7);
        break;
      case 2:
        j.carga = Math.min(100, j.carga + 9);
        break;
      case 3:
        area(j, 100, 16 * n);
        for (const e of blancos)
          if (e.tipo !== 3 && distancia(e, j) < 10000) mover(j, e, punto(e, angulo(j, e), 42));
        break;
      case 4:
        j.vida = Math.min(j.max, j.vida + 5);
        break;
      case 5:
        for (const e of blancos.slice(0, 3)) e.hielo = j.t + 36;
        break;
      case 6:
        for (let i = 0; i < 3; i++) espiritu(punto(j, i * 2.094, 34));
        break;
      case 7:
        for (let i = 0; i < 12; i++) tiro('aguja', j, i * 0.5236, 7, 29, 18 * n, 10, 2);
        break;
      case 8:
        for (const e of blancos.slice(0, 6)) e.veneno = j.t + 105;
        break;
      case 9:
        for (const b of j.tiros) if (b.tipo === 'mal' && distancia(b, j) < 140 ** 2) b.d = 0;
        fx('pulso', j, 140, 14);
        break;
      case 10:
        j.iman = Math.max(j.iman || 0, j.t + 60);
        break;
      case 11:
        j.oro += 4;
        break;
      case 12:
        for (const [i, e] of blancos.slice(0, 4).entries()) {
          fx('rayo', blancos[i - 1] || j, 0, 9, e);
          herir(e, 22 * n);
        }
        break;
    }
  }
}
