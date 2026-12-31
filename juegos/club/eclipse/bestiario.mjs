import { niveles } from './rangos.mjs';
import { legiones } from './legiones.mjs';
// Los índices 0–2 y 3 conservan los habitantes iniciales y el guardián.
// Los seis especialistas de cada isla comparten su silueta funcional.
export const especies = [
  [
    'Zorro lunar',
    'Farol errante',
    'Mago del velo',
    'Ciervo del ocaso',
    'Oni del umbral',
    'Cuervo tengu',
    'Samurái espectral',
    'Tambor viviente',
    'Parasol tuerto',
    'Dalia embrujada',
  ],
  [
    'Duende de bambú',
    'Rana dardo',
    'Orquídea voraz',
    'Coloso de jade',
    'Mantis esmeralda',
    'Avispa celeste',
    'Armadillo de jade',
    'Sauce anciano',
    'Hongo de niebla',
    'Cobra dorada',
  ],
  [
    'Gólem de basalto',
    'Salamandra',
    'Diablo alado',
    'Dragón de magma',
    'Toro de escoria',
    'Murciélago ígneo',
    'Tortuga volcánica',
    'Rey de la brasa',
    'Bomba viviente',
    'Escorpión solar',
  ],
];
export const tacticas = [
  [
    'Intenta adelantarse a tu carrera. Gira para despistarlo.',
    'Carga en línea recta. Vuela sobre el río.',
    'Dispara desde el aire.',
    'Guardián · Lluvia circular y corte a través del mapa.',
    'Golpea el suelo al terminar la carga.',
    'Vuela en círculos y dispara al pasar.',
    'Protege a un aliado con un escudo. Rueda para romperlo.',
    'Acelera a los aliados cercanos.',
    'Vuela y al caer deja una trampa circular.',
    'Dispara pétalos en espiral.',
  ],
  [
    'Se parapeta y genera una barrera. Rueda para romperla.',
    'Carga y escupe veneno.',
    'Marca tu posición con esporas.',
    'Guardián · Aspas giratorias y raíces en línea.',
    'Al cargar deja dos tajos que salen a los lados.',
    'Flanquea por el aire y dispara dos aguijones.',
    'Regenera su coraza. Rueda para romperla.',
    'Cura al grupo un 8% cada 3 s.',
    'Al caer lanza cuatro esporas en cruz.',
    'Escupe tres dardos en abanico.',
  ],
  [
    'Se detiene para golpear el suelo. Sal del círculo antes del impacto.',
    'Deja fuego al cargar.',
    'Vuela y dispara en abanico.',
    'Guardián · Vuela y rodea al héroe con cráteres.',
    'La embestida abre una línea de grietas.',
    'Carga desde el aire y roba vida si te alcanza.',
    'Bloquea disparos y lanza una descarga circular.',
    'Invoca refuerzos. Rueda contra él para interrumpirlo.',
    'Estalla al caer y deja una segunda explosión.',
    'Marca tres impactos consecutivos.',
  ],
];
export const marcas = [
  ['Veloz', '#64eaff', 'Se mueve un 35% más rápido.'],
  ['Coraza', '#acbdff', 'Empieza con 4 capas de escudo adicionales.'],
  ['Vital', '#8df684', 'Recupera un 6% de vida cada 3 s.'],
  ['Volátil', '#ff7454', 'Crea una explosión retardada al morir.'],
  ['Tormenta', '#ffda5a', 'Dispara seis rayos radiales.'],
  ['Furia', '#f183e6', 'Acelera al perder la mitad de su vida.'],
  ['Custodia', '#5ef6bf', 'Otorga un escudo a un aliado.'],
  ['Rastro', '#df99ff', 'Deja trampas en su camino.'],
  ['Artillería', '#ffa760', 'Bombardea tu posición a distancia.'],
];
export function especialista(j, e, { tiro, zona, fx, aparece, punto, angulo, distancia }) {
  const t = j.t,
    edad = t - Math.floor(e.id),
    m = j.m,
    a = angulo(e, j);
  if (edad <= 0 || distancia(e, j) > 245 ** 2) return;
  const disparo = (a, v = 2.3) => tiro('mal', e, a, v, 105, niveles[e.rango]?.bala ?? 10, 7);
  const corona = (n) => {
    for (let k = 0; k < n; k++) disparo(a + (2 * Math.PI * k) / n, 1.9);
  };
  const aliados = () =>
    j.enemigos.filter((q) => q !== e && q.hp > 0 && q.tipo !== 3 && distancia(q, e) < 85 ** 2);
  function proteger() {
    const q = aliados().find((q) => !q.barrera);
    if (q) {
      q.barrera = 1;
      fx('rayo', e, 0, 9, q);
    }
  }
  if (e.marca === 2 && edad % 90 === 0) e.hp = Math.min(e.max, e.hp + Math.ceil(e.max * 0.06));
  if (e.marca === 4 && edad % 120 === 0) corona(6);
  if (e.marca === 5 && !e.furia && e.hp < e.max / 2) {
    e.furia = true;
    e.v *= 1.6;
  }
  if (e.marca === 6 && edad % 90 === 0) proteger();
  if (e.marca === 7 && edad % 54 === 0) zona('riesgo', e, 20, 32);
  if (e.marca === 8 && edad % 105 === 0) zona('riesgo', j, 28, 36);
  switch (e.especie) {
    case 4:
      if (e.carrera && t === e.carrera + 19) {
        if (!m) zona('riesgo', e, 38, 29);
        if (m === 1)
          for (const lado of [-1, 1]) zona('riesgo', punto(e, e.angulo + (lado * Math.PI) / 2, 26), 24, 20);
        if (m === 2)
          for (let k = 0; k < 4; k++) zona('riesgo', punto(e, e.angulo + Math.PI, k * 32), 18, 20 + 5 * k);
      }
      break;
    case 5:
      if (m !== 2 && edad % 65 === 0) {
        disparo(a, 2.7);
        if (m === 1) disparo(a + 0.23);
      }
      break;
    case 6:
      if (edad % 90 === 0) {
        if (!m) proteger();
        if (m === 1) e.barrera = Math.min(3, e.barrera + 1);
        if (m === 2) corona(5);
      }
      break;
    case 7:
      if (edad % 90 === 0) {
        if (m === 2 && (j.version >= 6 || j.enemigos.length < 140)) aparece(0, a + Math.PI, 135);
        for (const q of aliados().slice(0, 5)) {
          if (!m) q.prisa = t + 50;
          if (m === 1) q.hp = Math.min(q.max, q.hp + Math.ceil(q.max * 0.08));
          fx('cobra', e, 0, 10, q);
        }
      }
      break;
    case 9:
      if (edad % 87 === 0) {
        if (!m) for (let i = 0; i < 7; i++) disparo(edad * 0.03 + (i * 2 * Math.PI) / 7, 1.65);
        if (m === 1) for (const delta of [-0.25, 0, 0.25]) disparo(a + delta);
        if (m === 2) for (let i = -1; i <= 1; i++) zona('riesgo', punto(j, a, i * 35), 20, 35 + i * 6);
      }
  }
}

for (const [m, grupo] of legiones.entries()) {
  for (const [nombre, tactica] of grupo) {
    especies[m].push(nombre);
    tacticas[m].push(tactica);
  }
}

tacticas[0][25] = 'Dos colmillos curvos encierran sus rayos. Herido, anticipa tu ruta y la bombardea.';
tacticas[1][24] = 'Tres semillas giratorias se dividen en nueve. Al perder media vida regenera su escudo.';
tacticas[2][24] = 'Alterna escudo y cortes en cruz. Herido, acelera y sus espadas regresan.';
