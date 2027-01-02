// DATOS del juego: héroes, armas, objetos y fusiones.
// POR QUÉ APARTE: para cambiar números o agregar contenido sin tocar la lógica.
'use strict';

// Cada héroe: color, vida, velocidad, su arma propia, su especial y 3 habilidades.
// Cada habilidad es [nombre, texto, qué estadística sube, cuánto por nivel].
const HEROES = [
  { nombre: 'Tesla', color: '#49eaff', vida: 100, vel: 108, arma: 'rayo', especial: 'Tríada',
    hab: [['Corriente alterna', '+12% de daño', 'daño', 0.12], ['Repulsor', '+30% de empuje', 'empuje', 0.3], ['Genio', '+12% de experiencia', 'xp', 0.12]] },
  { nombre: 'Einstein', color: '#cb97ff', vida: 110, vel: 98, arma: 'gravedad', especial: 'Singularidad',
    hab: [['Relatividad', '+12% de tamaño de áreas', 'area', 0.12], ['E=mc²', '+12% de daño', 'daño', 0.12], ['Curiosidad', '+12% de experiencia', 'xp', 0.12]] },
  { nombre: 'Mozart', color: '#ff88bf', vida: 90, vel: 112, arma: 'arpegio', especial: 'Réquiem',
    hab: [['Allegro', '+10% de cadencia', 'cadencia', 0.1], ['Fortissimo', '+12% de golpe crítico', 'critico', 0.12], ['Virtuoso', '+12% de daño', 'daño', 0.12]] },
  { nombre: 'Sun Wukong', color: '#ffc54e', vida: 130, vel: 118, arma: 'baston', especial: 'Espejismo',
    hab: [['Nube veloz', '+10% de velocidad', 'vel', 0.1], ['Bastón gigante', '+12% de tamaño de áreas', 'area', 0.12], ['Durazno inmortal', '+1 de vida por segundo', 'regen', 1]] },
  { nombre: 'Marie Curie', color: '#c7fa63', vida: 100, vel: 108, arma: 'radio', especial: 'Fisión',
    hab: [['Vida media', '+12% de tamaño de áreas', 'area', 0.12], ['Polonio', '+12% de daño', 'daño', 0.12], ['Rayos X', '+35% de alcance de gemas', 'iman', 0.35]] },
  { nombre: 'Juana de Arco', color: '#ff8262', vida: 150, vel: 94, arma: 'lanza', especial: 'Oriflama',
    hab: [['Fe', '+1 de vida por segundo', 'regen', 1], ['Estandarte', '+30% de empuje', 'empuje', 0.3], ['Cruzada', '+12% de daño', 'daño', 0.12]] },
  { nombre: 'Cleopatra', color: '#4af3b2', vida: 100, vel: 104, arma: 'aspides', especial: 'Juicio del Nilo',
    hab: [['Veneno real', '+12% de daño', 'daño', 0.12], ['Tesoro', '+35% de alcance de gemas', 'iman', 0.35], ['Faraona', '+12% de experiencia', 'xp', 0.12]] },
  { nombre: 'Tomoe Gozen', color: '#92abff', vida: 90, vel: 122, arma: 'arco', especial: 'Luna partida',
    hab: [['Ojo de halcón', '+12% de golpe crítico', 'critico', 0.12], ['Paso de luna', '+10% de velocidad', 'vel', 0.1], ['Disciplina', '+10% de cadencia', 'cadencia', 0.1]] },
];

// Nombre y explicación de cada arma. "propia" = solo la tiene su héroe.
const ARMAS = {
  rayo:     { n: 'Rayo en cadena', t: 'Sale hacia donde miras y salta entre enemigos.', propia: true },
  gravedad: { n: 'Gravedad', t: 'Pozos que atraen y aplastan.', propia: true },
  arpegio:  { n: 'Arpegio', t: 'Notas en abanico; cada 4, también hacia atrás.', propia: true },
  baston:   { n: 'Bastón solar', t: 'Barre un arco hacia el enemigo más cercano.', propia: true },
  radio:    { n: 'Radio', t: 'Dejas charcos radiactivos al caminar.', propia: true },
  lanza:    { n: 'Lanza de luz', t: 'Una lanza larga que atraviesa.', propia: true },
  aspides:  { n: 'Áspides', t: 'Serpientes que persiguen y envenenan.', propia: true },
  arco:     { n: 'Arco lunar', t: 'Flechas que atraviesan; pegan más de lejos.', propia: true },
  bobinas:  { n: 'Bobinas', t: 'Giran a tu alrededor y golpean.' },
  campo:    { n: 'Campo eléctrico', t: 'Daña todo lo que tengas cerca.' },
  chispas:  { n: 'Chispas', t: 'Buscan solas a los enemigos.' },
  tormenta: { n: 'Tormenta', t: 'Rayos del cielo sobre enemigos al azar.' },
  disco:    { n: 'Disco de cobre', t: 'Va y vuelve atravesando a todos.' },
  minas:    { n: 'Minas', t: 'Quedan en el suelo y explotan al pisarlas.' },
  torre:    { n: 'TORRE WARDENCLYFFE', t: 'Fusión de Bobinas y Campo.', fusion: ['bobinas', 'campo'] },
  enjambre: { n: 'OJO DE LA TORMENTA', t: 'Fusión de Chispas y Tormenta.', fusion: ['chispas', 'tormenta'] },
  volcan:   { n: 'DISCO VOLCÁNICO', t: 'Fusión de Disco y Minas.', fusion: ['disco', 'minas'] },
};

// Objetos: [nombre, texto, nivel máximo, estadística, cuánto por nivel].
const OBJETOS = {
  iman:    ['Imán', '+35% de alcance para recoger gemas', 3, 'iman', 0.35],
  botas:   ['Botas aislantes', '+10% de velocidad', 3, 'vel', 0.1],
  corazon: ['Corazón de hierro', '+25 de vida máxima', 3, 'vida', 25],
  dinamo:  ['Dínamo', '+12% de cadencia', 3, 'cadencia', 0.12],
  lente:   ['Lente', '+10% de golpe crítico (doble daño)', 3, 'critico', 0.1],
  bateria: ['Batería', '+15% de tamaño de áreas', 3, 'area', 0.15],
};

// Los 3 mundos: filas de la hoja de enemigos (débil, rápido, medio, corredor, tanque) y 3 jefes.
const MUNDOS = [
  { n: 'Santuario lunar', filas: [17, 11, 15, 10, 43], jefes: [4, 3, 51] },
  { n: 'Jardín de jade',  filas: [28, 25, 17, 11, 22], jefes: [3, 49, 52] },
  { n: 'Mar de ceniza',   filas: [35, 25, 15, 10, 13], jefes: [3, 48, 50] },
];

// Orden de los dibujos en arte/iconos.webp (el mismo de recortar-arte.py).
const ICONOS = ['rayo', 'gravedad', 'arpegio', 'baston', 'radio', 'lanza', 'aspides', 'arco',
  'bobinas', 'campo', 'chispas', 'tormenta', 'disco', 'minas', 'torre', 'enjambre', 'volcan',
  'iman', 'botas', 'corazon', 'dinamo', 'lente', 'bateria', 'extra'];

// Oleadas especiales: [segundo, tipo, cuántos enemigos].
const EVENTOS = [[75, 'estampida', 18], [200, 'cerco', 36], [260, 'estampida', 30], [360, 'cerco', 48], [405, 'estampida', 40], [500, 'cerco', 60]];
