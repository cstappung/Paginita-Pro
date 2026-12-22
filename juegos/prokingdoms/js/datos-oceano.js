// Tablas de «Mareas Profundas» (pk-101): lo que hay más allá de fundar una colonia en el Archipiélago de Bruma.
//  - La carta náutica (sectores que descubre la Carabela) y los lugares del mar: pecios, guaridas, el remolino…
//  - Dos islas más (Calavera y las Ruinas) y un edificio propio en cada isla.
//  - El rango de las colonias, las rutas mercantes, el buceo con sus reliquias, los encuentros y el Almirantazgo.
// Solo las carga el navegador (como datos-mar.js): el servidor nunca ve el mapa del mar. La lógica está en oceano.js.
(function () {
  'use strict';
  const PK = window.PK, U = PK.U, D = PK.D;

  // ---------- Dos islas más ----------
  // Van aparte de D.ISLAS_ORDEN a propósito: world.js las pone después de las cinco de siempre y con su propio azar,
  // para que las islas y los recursos de las partidas que ya existen no se muevan (S.colonias guarda el índice).
  Object.assign(D.ISLAS, {
    calavera: { name: 'Isla Calavera', rasgo: 'oro y pecios, en manos de piratas', icon: 'gold', guarida: 'calavera' },
    ruinas: { name: 'Isla de las Ruinas', rasgo: 'coral, oro y piedras antiguas', icon: 'obsidiana', carta: true },
  });
  D.ISLAS_LEJOS = ['calavera', 'ruinas'];

  // ---------- Un edificio propio por isla ----------
  // `isla`: solo se levanta en esa isla (G.placeWhy). Los que dan algo son «granjas» (`farmRes`) como las Salinas: un
  // colono, sin insumos, y una barcaza trae a casa lo que juntan. `farmRate`: unidades por segundo (cada una rinde lo
  // mismo en oro, unos 900 por hora, para que ninguna isla sea la única que conviene).
  const isla = (k, o) => Object.assign({ w: 2, h: 2, max: () => 1, mar: true, isla: k, upT: 0.8 }, o);
  Object.assign(D.BUILD, {
    roneria: isla('palmas', { name: 'Ronería', cost: { wood: 300, fibra: 120, stone: 60 }, time: 60, era: 2, farmRes: 'ron', farmRate: 0.05, desc: 'Destila savia de palma. El ron lo piden las colonias y los puertos lejanos. Solo en la Isla de las Palmeras.' }),
    criadero: isla('coral', { name: 'Criadero de perlas', cost: { wood: 260, stone: 200, lona: 40 }, time: 80, era: 3, farmRes: 'perla', farmRate: 0.008, agua: true, desc: 'Ostras en jaulas bajo el agua. Las perlas pagan las mejoras del Almirantazgo. Solo en la Isla de Coral, pegado al agua.' }),
    fragua: isla('volcan', { name: 'Fragua volcánica', cost: { stone: 420, salitre: 120, gold: 200 }, time: 90, era: 4, farmRes: 'obsidiana', farmRate: 0.02, desc: 'Enfría la lava en vidrio negro. La obsidiana arma cañones y sube edificios en la Era VII. Solo en la Isla Volcánica.' }),
    rescate: isla('naufragios', { name: 'Campana de rescate', cost: { wood: 260, tablazon: 40, lona: 30 }, time: 80, era: 3, farmRes: 'gold', farmRate: 0.2, agua: true, desc: 'Saca oro del fondo sin agotarlo. Solo en la Isla de los Naufragios, pegada al agua.' }),
    especiero: isla('especias', { name: 'Jardín de especias', w: 3, h: 3, walkable: true, flat: true, cost: { wood: 400, fibra: 200, salitre: 100 }, time: 90, era: 4, farmRes: 'especias', farmRate: 0.02, desc: 'Canela, clavo y nuez moscada en canteros: especias que no se acaban. Solo en la Isla de las Especias.' }),
    cofradia: isla('calavera', { name: 'Cofradía de corsarios', cost: { tablazon: 120, gold: 1500, ron: 80 }, time: 180, era: 4, desc: 'Los piratas de ayer cuidan tus barcos: menos riesgo en las rutas mercantes y más paga. Solo en la Isla Calavera.' }),
    cartografo: isla('ruinas', { name: 'Casa del Cartógrafo', cost: { stone: 1200, lona: 120, perla: 10 }, time: 180, era: 5, desc: 'Copia los mapas grabados en las ruinas: la Carabela viaja más rápido y encuentra más. Solo en la Isla de las Ruinas.' }),
  });
  const granja = L => ({ farm: 0.12 * (L - 1) });
  Object.assign(D.BSTATS, {
    roneria: granja, criadero: granja, fragua: granja, rescate: granja, especiero: granja,
    cofradia: L => ({ corso: Math.min(0.6, 0.2 + 0.03 * (L - 1)), paga: 0.05 + 0.02 * (L - 1) }),
    cartografo: L => ({ velamen: Math.min(0.4, 0.15 + 0.02 * (L - 1)), hallazgo: 0.2 + 0.05 * (L - 1) }),
  });
  const pct = v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';
  D.STAT_LABELS.corso = ['Riesgo en las rutas', v => '−' + Math.round(v * 100) + '%'];
  D.STAT_LABELS.paga = ['Paga de las rutas', pct];
  D.STAT_LABELS.velamen = ['Viaje de la Carabela', v => '−' + Math.round(v * 100) + '%'];
  D.STAT_LABELS.hallazgo = ['Hallazgos', pct];
  D.ISLA_B = { palmas: 'roneria', coral: 'criadero', volcan: 'fragua', naufragios: 'rescate', especias: 'especiero', calavera: 'cofradia', ruinas: 'cartografo' };
  for (const k in D.ISLA_B) { const b = D.BUILD[D.ISLA_B[k]]; b.sight = b.w >= 3 ? 5 : 4; }
  D.MAR.construir.push(...Object.values(D.ISLA_B));

  // ---------- La carta náutica ----------
  // El mapa (256 × 256) son 16 sectores de 64. La Carabela explora uno por viaje: despeja la niebla y encuentra algo.
  D.CARTA = { n: 4, lado: 64, era: 2, carabela: { wood: 220, lona: 25, gold: 100 }, base: 5 * 60, porCasilla: 5, patrulla: 0.6 };
  D.cartaViaje = d => Math.round(D.CARTA.base + d * D.CARTA.porCasilla); // segundos, ida y vuelta
  D.cartaHallazgo = era => ({ gold: 80 * era * era, wood: 150 * era });
  D.CARTA_LETRAS = 'ABCD';

  // Los lugares del mar, del más cercano al más lejano (oceano.js los reparte en los sectores con la semilla del mapa).
  // tipo: pecio (se bucea), guarida (se pelea), remolino, ballenas, tortuga.
  D.LUGARES_MAR = [
    { id: 'pecio1', tipo: 'pecio', name: 'La Santa Bruma', fondo: 5, desc: 'Una carabela hundida en aguas claras. Buen lugar para aprender a bucear.' },
    { id: 'ballenas', tipo: 'ballenas', name: 'Paso de las Ballenas', desc: 'Las ballenas jorobadas pasan por aquí. Verlas trae suerte a tus colonos.' },
    { id: 'cueva', tipo: 'guarida', name: 'Cueva del Loro', desc: 'Una banda de piratas guarda su botín en una cueva que solo se ve de cerca.' },
    { id: 'tortuga', tipo: 'tortuga', name: 'La Tortuga Errante', desc: 'Una tortuga tan vieja que le creció un pueblo en el caparazón. Su mercader solo hace trueques.' },
    { id: 'pecio2', tipo: 'pecio', name: 'El Junco de Jade', fondo: 7, desc: 'Un junco cargado de perlas y especias. El agua se pone oscura rápido.' },
    { id: 'remolino', tipo: 'remolino', name: 'El Remolino', desc: 'Devuelve lo que se le da, a su manera. Los marineros le dejan ofrendas.' },
    { id: 'arrecife', tipo: 'guarida', name: 'Fuerte del Arrecife', desc: 'Cañones pirata entre corales y cangrejos que los defienden.' },
    { id: 'pecio3', tipo: 'pecio', name: 'El Galeón de la Reina', fondo: 9, desc: 'El tesoro de Malvarosa se fue al fondo con él. Muy hondo.' },
    { id: 'templo', tipo: 'pecio', name: 'El Templo Hundido', fondo: 12, baja: true, desc: 'Columnas bajo el agua. Solo se entra con la marea baja. Nadie sabe qué tan hondo llega.' },
    { id: 'abismo', tipo: 'guarida', name: 'Boca del Abismo', desc: 'De aquí sale lo que hunde barcos sin dejar tablas.' },
  ];

  // ---------- Guaridas ----------
  // Se pelean con la flota desde la Dársena (Exp, target.guarida). Cada victoria la vuelve más fuerte y paga más.
  D.GUARIDAS = {
    cueva: { era: 2, power: 150, enemy: { pirata: 1 }, travel: 4 * 60, descanso: 10 * 3600, nivel: 0.15, loot: { gold: 500, especias: 10, fibra: 200 } },
    arrecife: { era: 3, power: 620, enemy: { pirata: 0.6, cangrejo: 0.4 }, travel: 6 * 60, descanso: 14 * 3600, nivel: 0.3, loot: { gold: 1600, tablazon: 60, polvora: 30, perla: 6 } },
    calavera: { era: 4, power: 1100, enemy: { pirata: 0.8, fantasma: 0.2 }, travel: 7 * 60, descanso: 0, nivel: 0.4, unica: true, name: 'Isla Calavera', loot: { gold: 3500, ron: 80, especias: 40, coins: 30 } },
    abismo: { era: 5, power: 3000, enemy: { marino: 0.7, fantasma: 0.3 }, travel: 9 * 60, descanso: 18 * 3600, nivel: 0.5, loot: { gold: 5000, perla: 20, obsidiana: 40, especias: 40 } },
  };
  D.guaridaMult = n => 1 + 0.2 * Math.min(8, n || 0);

  // ---------- Buceo ----------
  // Cada acción gasta un aire. Bajar abre un nivel nuevo; registrar saca más del mismo nivel, pero agita el agua. Si
  // algo sale mal se pierde la mitad de lo que llevas y te suben. Subir a tiempo guarda todo.
  D.BUCEO = { aire: 6, descanso: 4 * 3600, bajar: h => h < 2 ? 0 : 0.03 + 0.035 * h, registrar: (h, n) => 0.05 + 0.02 * h + 0.09 * n, reliquia: h => (h < 3 ? 0 : Math.min(0.5, 0.1 + 0.05 * (h - 3))) };
  D.buceoBotin = function (h, era, r) { // lo que da un nivel (r: azar 0..1)
    const o = { gold: Math.round((30 + 25 * h) * (1 + 0.35 * (era - 1)) * (0.8 + 0.4 * r)) };
    if (h >= 2 && r > 0.35) o.perla = 1 + Math.floor((h - 1) / 2);
    if (h >= 4 && r < 0.45) o.especias = 2 + h;
    if (h >= 6 && r > 0.7) o.obsidiana = 3 + h;
    return o;
  };
  D.BUCEO_SUSTOS = ['Un tiburón te corta el paso', 'Una red vieja te enreda', 'Una corriente fría te arrastra', 'Una morena sale de un cofre', 'Se derrumba una cubierta podrida'];

  // ---------- Reliquias ----------
  // Tres colecciones de cuatro. Cada pieza suma un poco para siempre y la colección completa, más (Vida.bono).
  D.RELIQUIAS = {
    brujula: { set: 'nav', name: 'Brújula de hueso', txt: '+2% de carga de las barcazas', ef: { cartCap: 0.02 } },
    astrolabio: { set: 'nav', name: 'Astrolabio de bronce', txt: '−2% de viaje de la flota', ef: { expSpeed: 0.02 } },
    catalejo: { set: 'nav', name: 'Catalejo de la Reina', txt: '−2% de viaje de la flota', ef: { expSpeed: 0.02 } },
    campana: { set: 'nav', name: 'Campana del Lamento', txt: '+2% de obras', ef: { upSpeed: 0.02 } },
    tridente: { set: 'rey', name: 'Tridente oxidado', txt: '+2% de fuerza contra monstruos', ef: { pve_all: 0.02 } },
    mascara: { set: 'rey', name: 'Máscara de coral', txt: '+2% de coral', ef: { g_stone: 0.02 } },
    anillo: { set: 'rey', name: 'Anillo de sal', txt: '+2% de salitre', ef: { g_salitre: 0.02 } },
    corona: { set: 'rey', name: 'Corona ahogada', txt: '+2% de fuerza contra monstruos', ef: { pve_all: 0.02 } },
    ancla: { set: 'puerto', name: 'Ancla dorada', txt: '+2% de bodega', ef: { capAll: 0.02 } },
    jarra: { set: 'puerto', name: 'Jarra del primer ron', txt: '+2% de fibra', ef: { g_fibra: 0.02 } },
    caracola: { set: 'puerto', name: 'Caracola que canta', txt: '+2% de pescado', ef: { muelle: 0.02 } },
    cofre: { set: 'puerto', name: 'Cofre sin llave', txt: '+2% de oro', ef: { g_gold: 0.02 } },
  };
  D.RELIQUIA_SETS = {
    nav: { name: 'El navegante perdido', txt: '−8% de viaje de la flota y de la Carabela', ef: { expSpeed: 0.08, oce_vela: 0.08 } },
    rey: { name: 'El Rey Ahogado', txt: '+10% de fuerza contra monstruos', ef: { pve_all: 0.1 } },
    puerto: { name: 'El primer puerto', txt: '+5% a toda la recolección y +5% de bodega', ef: { gatherP: 0.05, capAll: 0.05 } },
  };

  // ---------- Rango de las colonias ----------
  // Cada colonia pide cosas cada tanto. Entregarlas la hace crecer; cada rango suma el bono de su isla.
  D.RANGOS_COL = ['Campamento', 'Aldea', 'Villa', 'Ciudad portuaria'];
  D.rangoCol = p => (p >= 15 ? 3 : p >= 7 ? 2 : p >= 3 ? 1 : 0);
  D.RANGO_META = [3, 7, 15];
  D.PEDIDO_COL = { cada: 90 * 60, cambiar: 20 * 60 };
  D.ISLA_BONO = {
    palmas: { ef: { g_fibra: 0.08 }, txt: '+8% de fibra' },
    coral: { ef: { g_stone: 0.08 }, txt: '+8% de coral' },
    volcan: { ef: { g_salitre: 0.08 }, txt: '+8% de salitre' },
    naufragios: { ef: { g_gold: 0.08 }, txt: '+8% de oro' },
    especias: { ef: { g_especias: 0.08 }, txt: '+8% de especias' },
    calavera: { ef: { pve_all: 0.04 }, txt: '+4% de fuerza contra monstruos' },
    ruinas: { ef: { upSpeed: 0.04 }, txt: '+4% de velocidad de obras' },
  };
  // Lo que pide (de tu bodega de casa): n base en la Era II. Nunca lo que ella misma da.
  const PIDE = { food: 160, wood: 160, stone: 90, fibra: 80, salitre: 60, lona: 18, tablazon: 14, polvora: 10, ron: 22 };
  const DESDE = { tablazon: 3, polvora: 4, ron: 3 }, NO = { palmas: ['fibra', 'ron'], coral: ['stone'], volcan: ['salitre'] };
  D.pedidoCol = function (k, n, era, salto) { // determinista: la misma colonia pide lo mismo aunque recargues. salto: veces que lo cambiaste
    const r = U.rng(U.strHash(k) + n * 7919 + (salto || 0) * 104729), rango = D.rangoCol(n);
    const op = Object.keys(PIDE).filter(x => (DESDE[x] || 2) <= Math.max(2, era) && !(NO[k] || []).includes(x)), out = {};
    for (let i = 0; i < 2; i++) { const x = op.splice(Math.floor(r() * op.length), 1)[0]; out[x] = Math.max(5, Math.round((PIDE[x] * (1 + 0.7 * (Math.max(2, era) - 2)) * (1 + 0.35 * rango) * (0.85 + 0.3 * r())) / 5) * 5); }
    return out;
  };
  D.pedidoPago = (n, era) => ({ gold: Math.round((90 * Math.max(2, era) * (1 + 0.4 * D.rangoCol(n))) / 10) * 10 });

  // ---------- Rutas mercantes ----------
  // Un mercante lleva una carga a un puerto lejano y vuelve con oro. Cada puerto paga más por dos cosas al día (las
  // mismas para todos, del reloj UTC). El riesgo es de asalto: los piratas se quedan con la mitad de la paga.
  D.PUERTOS = {
    niebla: { name: 'Puerto Niebla', min: 12, riesgo: 0.06, pide: ['food', 'fibra', 'lona', 'ron'], regalo: { tools: 6 }, desc: 'Pescadores y tejedores. Cerca y tranquilo.' },
    canela: { name: 'Bahía Canela', min: 25, riesgo: 0.12, pide: ['wood', 'salitre', 'tablazon', 'ron'], regalo: { especias: 25 }, desc: 'Huele a horno. Compran madera y ron.' },
    hierro: { name: 'Fuerte Hierro', min: 45, riesgo: 0.2, pide: ['polvora', 'tablazon', 'salitre', 'obsidiana'], regalo: { steel: 8 }, desc: 'Una guarnición que paga bien la pólvora. De regalo, acero para tus galeones.' },
    nacar: { name: 'Gran Mercado de Nácar', min: 80, riesgo: 0.28, pide: ['especias', 'perla', 'ron', 'obsidiana'], regalo: { perla: 20 }, desc: 'Lejos y peligroso, pero nadie paga mejor lo raro.' },
  };
  D.RUTAS = { era: 3, barco: n => ({ tablazon: 25 * (n + 1), lona: 20 * (n + 1), gold: 250 * (n + 1) }), max: 4, escolta: { polvora: 12 }, asalto: 0.5, fama: [3, 8, 16, 30] };
  D.rutaCarga = era => 60 + 40 * era; // unidades por viaje
  // lo valioso va en cofres y ocupa más: sin esto, comprar perlas en la Casa de comercio y llevarlas a Nácar daba oro sin fin
  D.rutaCabe = (r, cap) => Math.min(cap, Math.floor((cap * 6) / D.COMERCIO_MAR[r]));
  D.rutaFama = n => D.RUTAS.fama.filter(x => n >= x).length;
  D.rutaDemanda = function (id, t) { // { recurso: multiplicador } de hoy
    const P = D.PUERTOS[id], r = U.rng(U.strHash(id) + Math.floor((t === undefined ? Date.now() : t) / 86400000) * 131), o = {}, op = P.pide.slice(), lejos = P.min / 80;
    for (const x of P.pide) o[x] = 0.95 + 0.15 * lejos;
    for (let i = 0; i < 2; i++) { const x = op.splice(Math.floor(r() * op.length), 1)[0]; o[x] = Math.round((1.25 + 0.35 * lejos + 0.4 * r()) * 100) / 100; }
    return o;
  };

  // ---------- El Almirantazgo ----------
  // Mejoras permanentes de tu flota y tus islas. Se pagan con lo que dan las islas nuevas. ef: por nivel (Vida.bono);
  // las `oce_…` las lee oceano.js.
  D.ALMIRANTE = {
    velamen: { name: 'Velas de tormenta', txt: '−6% de viaje de la Carabela y los mercantes', ef: { oce_vela: 0.06 }, cost: { lona: 60, ron: 25 }, icon: 'lona' },
    bodega: { name: 'Bodegas hondas', txt: '+15% de carga de los mercantes', ef: { oce_bodega: 0.15 }, cost: { tablazon: 50, ron: 30 }, icon: 'tablazon' },
    escafandra: { name: 'Escafandra', txt: '+1 de aire al bucear', ef: { oce_aire: 1 }, cost: { perla: 8, gold: 600 }, icon: 'perla' },
    canones: { name: 'Cañones de obsidiana', txt: '+5% de fuerza contra monstruos', ef: { pve_all: 0.05 }, cost: { obsidiana: 25, polvora: 40 }, icon: 'obsidiana' },
    barcazas: { name: 'Barcazas reforzadas', txt: '+10% de carga de las barcazas', ef: { cartCap: 0.1 }, cost: { tablazon: 60, perla: 4 }, icon: 'wood' },
    redes: { name: 'Redes de nácar', txt: '+8% de pesca', ef: { muelle: 0.08 }, cost: { perla: 6, fibra: 300 }, icon: 'food' },
    muelles: { name: 'Muelles de piedra', txt: '+6% de bodega', ef: { capAll: 0.06 }, cost: { stone: 1500, ron: 30 }, icon: 'stone' },
    cuadrillas: { name: 'Cuadrillas con ron', txt: '+4% de velocidad de obras', ef: { upSpeed: 0.04 }, cost: { ron: 60, gold: 500 }, icon: 'ron' },
    corrientes: { name: 'Cartas de corrientes', txt: '−4% de viaje de la flota', ef: { expSpeed: 0.04 }, cost: { perla: 6, especias: 20 }, icon: 'compass' },
    botanica: { name: 'Botánica de ultramar', txt: '+3% a toda la recolección', ef: { gatherP: 0.03 }, cost: { perla: 10, especias: 30, obsidiana: 15 }, icon: 'especias' },
  };
  D.ALMIRANTE_MAX = 5;
  D.almiranteCosto = function (id, L) { const c = {}, b = D.ALMIRANTE[id].cost; for (const r in b) c[r] = Math.max(1, Math.round(b[r] * Math.pow(1.9, L))); return c; }; // L: nivel actual

  // ---------- Remolino, ballenas y tortuga ----------
  D.REMOLINO = { descanso: 12 * 3600, ofrendas: { gold: 400, ron: 25, especias: 15, perla: 4 } }; // × (1 + 0,3 por era sobre la II)
  D.BALLENAS = { descanso: 8 * 3600, dura: 2 * 3600, ef: { gatherP: 0.12 }, txt: '+12% a toda la recolección por 2 horas' };
  D.tortugaTratos = function (dia, era) { // tres trueques al día: da esto, recibe lo otro (por oro valen casi lo mismo, a favor tuyo)
    const r = U.rng(dia * 977 + 13), P = D.COMERCIO_MAR, da = ['food', 'wood', 'stone', 'fibra', 'salitre', 'lona'], rec = ['especias', 'perla', 'obsidiana', 'ron', 'polvora', 'tablazon'], out = [];
    for (let i = 0; i < 3; i++) {
      const a = da.splice(Math.floor(r() * da.length), 1)[0], b = rec.splice(Math.floor(r() * rec.length), 1)[0], oro = 250 * Math.max(2, era);
      out.push({ da: { [a]: Math.max(10, Math.round(oro / P[a] / 10) * 10) }, por: { [b]: Math.max(1, Math.round((oro * (1.1 + 0.3 * r())) / P[b])) } });
    }
    return out;
  };

  // ---------- Encuentros ----------
  // Mientras juegas, cada 20 a 35 minutos desde la Era II. Quedan 15 minutos para decidir y no elegir no cuesta nada.
  // ops: costo, premio (por era), azar: probabilidad de que salga bien (si no, `mal`).
  D.ENCUENTROS = {
    botella: { name: 'Una botella en la playa', txt: 'Adentro hay un mapa a medio borrar.', ops: [
      { label: 'Seguir el mapa', costo: e => ({ food: 80 * e }), azar: 0.65, premio: e => ({ gold: 260 * e, perla: 2 }), bien: 'Había un cofre enterrado.', mal: 'Era la broma de un pirata aburrido.' },
      { label: 'Vender el mapa', premio: e => ({ gold: 70 * e }), bien: 'Un coleccionista lo compró sin mirar.' }] },
    naufragos: { name: 'Náufragos a la vista', txt: 'Una balsa con cuatro personas hace señas.', ops: [
      { label: 'Recibirlos', costo: e => ({ food: 120 * e }), colonos: 2, bien: 'Dos se quedaron a vivir en tu isla.' },
      { label: 'Darles un bote', costo: e => ({ wood: 80 * e }), premio: e => ({ gold: 130 * e }), bien: 'Volvieron con su familia y te mandaron oro.' }] },
    volcan: { name: 'El volcán despierta', txt: 'La Isla Volcánica echa humo negro y la lava llega al mar.', ops: [
      { label: 'Juntar vidrio negro', azar: 0.6, costo: e => ({ food: 60 * e }), premio: e => ({ obsidiana: 8 * e }), bien: 'La lava se enfrió en vidrio negro.', mal: 'Hacía demasiado calor: volvieron con las manos vacías.' },
      { label: 'Esperar la ceniza', premio: e => ({ salitre: 50 * e }), bien: 'La ceniza dejó salitre en la playa.' }] },
    ballena: { name: 'Una ballena varada', txt: 'Bajó la marea y no puede volver al agua.', ops: [
      { label: 'Ayudarla entre todos', costo: e => ({ food: 100 * e, lona: 4 * e }), buff: true, bien: 'Volvió al mar cantando. Tus colonos trabajan contentos.' },
      { label: 'Dejar que suba la marea', bien: 'La marea alta se la llevó de noche.' }] },
    corsario: { name: 'Un corsario pide puerto', txt: 'Trae un barco dañado y promete compartir su botín.', ops: [
      { label: 'Reparar su barco', costo: e => ({ tablazon: 6 * e, lona: 5 * e }), azar: 0.75, premio: e => ({ gold: 300 * e, ron: 8 * e }), bien: 'Cumplió su palabra.', mal: 'Zarpó de noche sin despedirse.' },
      { label: 'Cobrarle el muelle', premio: e => ({ gold: 90 * e }), bien: 'Pagó sin chistar.' }] },
    fiesta: { name: 'Fiesta de las redes', txt: 'Los pescadores quieren celebrar la temporada.', ops: [
      { label: 'Poner el ron', costo: e => ({ ron: 10 * e }), buff: true, bien: 'Cantaron hasta el amanecer y al otro día rindieron más.' },
      { label: 'Poner el pescado', costo: e => ({ food: 150 * e }), premio: e => ({ gold: 160 * e }), bien: 'Vinieron de otras islas y gastaron aquí.' }] },
    sirena: { name: 'Un canto en la bruma', txt: 'Alguien canta detrás de los arrecifes. La tripulación quiere ir a ver.', ops: [
      { label: 'Seguir el canto', azar: 0.5, premio: e => ({ perla: 3 + e }), bien: 'Una sirena les dejó perlas en la borda.', mal: 'Despertaron en la playa sin recordar nada.' },
      { label: 'Taparse los oídos', premio: e => ({ food: 90 * e }), bien: 'Pescaron tranquilos mientras tanto.' }] },
    mercader: { name: 'Un mercader perdido', txt: 'Se le fue el viento y ofrece rematar su carga.', ops: [
      { label: 'Comprarle especias', costo: e => ({ gold: 180 * e }), premio: e => ({ especias: 18 * e }), bien: 'Un buen trato para los dos.' },
      { label: 'Remolcarlo', costo: e => ({ food: 60 * e }), premio: e => ({ lona: 7 * e }), bien: 'Agradecido, te dejó su lona de repuesto.' }] },
  };
  D.ENCUENTRO = { primero: 8 * 60, entre: [20 * 60, 35 * 60], dura: 15 * 60 };

  // ---------- Crónica del Mar: Mareas Profundas ----------
  const { q, desde, st, era } = D.QMAR;
  desde('mar21');
  q('mar22', 'Soberano del Abismo', 'Avanza a la Era VII: Soberano del Abismo.', era(7), { coins: 200, perla: 80 });
  desde('arm9');
  q('arm10', 'El Rey Ahogado', 'Derrota al Rey Ahogado, el dueño del templo hundido.', st('jefe_rey', 1), { coins: 250, perla: 100 });
  desde('mar7');
  q('oce1', 'La Carabela', 'Arma la Carabela y explora un sector de la carta náutica (menú Mundo → Carta náutica).', st('carta_sectores', 1), { food: 400, coins: 10 });
  q('oce2', 'Mar adentro', 'Explora 4 sectores de la carta.', st('carta_sectores', 4), { lona: 50, coins: 10 });
  q('oce3', 'Al agua', 'Bucea en un pecio que hayas encontrado y vuelve con algo.', st('buceos', 1), { gold: 400, coins: 10 });
  q('oce4', 'Nido de piratas', 'Gana en una guarida pirata.', st('guaridas', 1), { tablazon: 40, coins: 15 });
  q('oce5', 'La primera reliquia', 'Encuentra una reliquia. Aparecen desde el tercer nivel de profundidad.', st('reliquias_mar', 1), { perla: 5, coins: 15 });
  q('oce6', 'Isla Calavera', 'Vence a los piratas de la Isla Calavera para poder fundar una colonia allí.', st('calavera_libre', 1), { ron: 60, coins: 25 });
  q('oce7', 'Toda la carta', 'Explora los 15 sectores que rodean al de tu isla.', st('carta_sectores', 15), { perla: 25, coins: 40 });
  q('oce8', 'Doce reliquias', 'Completa las tres colecciones de reliquias.', st('reliquias_mar', 12), { perla: 60, coins: 100 });
  desde('mar11');
  q('col1', 'Lo que piden las colonias', 'Entrega 3 pedidos de tus colonias (Carta náutica → Islas).', st('pedidos_col', 3), { gold: 500, coins: 10 });
  q('col2', 'Algo propio', 'Levanta la Ronería en la Isla de las Palmeras o el Criadero de perlas en la de Coral.', { t: 'stat', k: 'islas_propios', n: 1 }, { gold: 600, coins: 15 });
  q('col3', 'De aldea a villa', 'Lleva una colonia al rango Villa.', st('rango_col', 2), { especias: 40, coins: 20 });
  q('col4', 'Rutas mercantes', 'Completa 3 viajes mercantes a puertos lejanos.', st('rutas_mar', 3), { ron: 60, coins: 20 });
  q('col5', 'El Almirantazgo', 'Compra 5 mejoras del Almirantazgo.', st('mejoras_mar', 5), { perla: 20, coins: 30 });
  q('col6', 'Ciudad portuaria', 'Lleva una colonia al rango Ciudad portuaria.', st('rango_col', 3), { obsidiana: 60, coins: 40 });
  q('col7', 'Cinco banderas', 'Levanta el edificio propio de 5 islas.', { t: 'stat', k: 'islas_propios', n: 5 }, { perla: 50, coins: 60 });

  D.DAILY_MAR.push(
    { id: 'dm_pedido', k: 'pedidos_col', base: 1, flat: true, era: 2, needB: 'colonia', text: n => 'Entrega ' + n + (n === 1 ? ' pedido' : ' pedidos') + ' de tus colonias' },
    { id: 'dm_sector', k: 'carta_viajes', base: 1, flat: true, era: 2, text: n => 'Haz ' + n + (n === 1 ? ' viaje' : ' viajes') + ' con la Carabela' });
  D.WEEKLY_MAR.push(
    { id: 'wm_rutas', k: 'rutas_mar', base: 4, flat: true, era: 4, needB: 'comercio', text: n => 'Completa ' + n + ' viajes mercantes' });
})();
