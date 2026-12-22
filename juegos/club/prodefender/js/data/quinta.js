// =====================================================================
//  PRO DEFENDER — Quinta Era: «Los Mundos Vivos» (reinos 21–25), los datos
//
//  En estos reinos el mapa juega: en cada uno hay algo que se mueve solo y
//  algo que se TOCA durante la ronda (levels.js no los conoce: `mundo`).
//  Aquí van sus atacantes, defensas, eventos, poderes y mapas; las reglas,
//  en js/quinta.js (el motor las llama solo con `era: 5`) y el dibujo, en
//  js/quinta-arte.js. Se cargan después de levels.js y se suman a sus tablas,
//  así que los reinos 1–20 no cambian ni un número.
// =====================================================================
(function () {
  const PD = (globalThis.PD = globalThis.PD || {});
  const TAU = Math.PI * 2;

  // ============================== ATACANTES ==============================
  // Campos propios (js/quinta.js: enemigoQuinta, golpeQuinta, caeQuinta):
  //   mordidas   pierde trozos: por cada tercio de vida que le quitan corre más
  //   regalo     al caer puede soltar un regalo en el mapa
  //   guardia    para los primeros golpes sin recibir daño
  //   carbon     tira carbón a las torres (atacan a la mitad)
  //   racha      acelera en las rectas y se frena en las curvas
  //   pinta      pinta una torre: apunta al último en vez de al primero
  //   sonido     una onda borra los proyectiles que la rodean
  //   cuenta     cuenta atrás de Año Nuevo (se corta quitándole vida)
  //   funde      dos que se tocan se vuelven uno más grande
  //   giro       un escudo que da vueltas alrededor
  //   charco     al derretirse deja un charco que cura a los suyos
  //   pisos      jefe de tres pisos: cada uno resiste otra familia de daño
  //   muda       a mitad de camino se transforma en otro enemigo
  //   bola       al recibir un golpe rueda blindado un momento
  //   crece      crece mientras camina
  //   ciclo4     jefe de cuatro formas, una por estación
  //   pocos      corre más cuantos menos quedan de los suyos
  //   glitch     da saltos cortos hacia delante
  //   come       crece con los caídos que encuentra
  //   fases      jefe de tres fases
  //   amenaza    cuánto más vale en las oleadas por todo eso (enemies.js: threat)
  PD.sumaEnemigos({
    // ----------------------- Reino 21 · Expreso de Navidad -----------------------
    galleta: {
      name: 'Hombre de Jengibre', hp: 26, speed: 56, bounty: 5, leak: 2, r: 11, amenaza: 1.2,
      mordidas: 0.22,
      color: '#b8743a', accent: '#ffffff', shape: 'galleta',
      desc: 'Por cada MORDISCO (un tercio de su vida) corre un 22% más. Remátalo de una vez.'
    },
    duendeRegalo: {
      name: 'Duende Travieso', hp: 20, speed: 90, bounty: 5, leak: 2, r: 10, steal: 0.03,
      regalo: 0.3,
      color: '#3ab85a', accent: '#ff3a4a', shape: 'duendeRegalo',
      desc: 'Rápido. Lleva regalos robados: al caer puede SOLTAR UNO en el mapa. Si se escapa, se lleva un 3% de tu oro.'
    },
    cascanueces: {
      name: 'Cascanueces', hp: 84, armor: 3, speed: 42, bounty: 9, leak: 4, r: 14, amenaza: 1.3,
      guardia: 6,
      color: '#c8283a', accent: '#ffd84d', shape: 'cascanueces',
      desc: 'EN GUARDIA: para los primeros 6 golpes sin despeinarse. Los ataques rápidos se la quitan enseguida; veneno y fuego la ignoran.'
    },
    krampus: {
      name: 'Krampus', hp: 8400, armor: 4, speed: 20, bounty: 1400, leak: 9999, r: 48,
      color: '#5a2a22', accent: '#ff5a2a', shape: 'krampus', boss: true,
      grab: { every: 14, n: 1, dur: 9, hp: 0.03 }, carbon: { every: 8, n: 2, dur: 5 },
      spawn: { every: 7, type: 'duendeRegalo', n: 2 },
      desc: 'JEFE del Expreso. Mete torres en su SACO hasta que le quitas un 3% de vida y tira CARBÓN: las torres manchadas atacan a la mitad. El tren le duele mucho.'
    },
    // -------------------------- Reino 22 · Ciudad Neón --------------------------
    patineta: {
      name: 'Patinador Neón', hp: 28, speed: 62, bounty: 5, leak: 2, r: 11, amenaza: 1.6,
      racha: { max: 0.7, seg: 0.3 },
      color: '#ff3ac8', accent: '#3affff', shape: 'patineta',
      desc: 'Toma VUELO en las rectas (hasta un 70% más rápido) y se frena en cada curva. Atácalo donde dobla.'
    },
    grafitero: {
      name: 'Grafitero', hp: 58, speed: 50, bounty: 7, leak: 3, r: 12, amenaza: 1.25,
      pinta: { every: 7, r: 170, dur: 5 },
      color: '#8a5aff', accent: '#aaff3a', shape: 'grafitero',
      desc: 'Cada 7 s PINTA la torre más cercana: durante 5 s apunta al último en vez de a su objetivo. Los Pararrayos protegen.'
    },
    altavoz: {
      name: 'Altavoz Rodante', hp: 190, armor: 2, speed: 36, bounty: 17, leak: 6, r: 18, amenaza: 1.35,
      sonido: { every: 4.5, r: 105 },
      color: '#2a2a4a', accent: '#ff3ac8', shape: 'altavoz',
      desc: 'Cada 4,5 s suelta un BAJO que borra los proyectiles a su alrededor. Rayos, áreas y venenos no se borran.'
    },
    djMedianoche: {
      name: 'DJ Medianoche', hp: 8600, armor: 4, speed: 20, bounty: 1400, leak: 9999, r: 48,
      color: '#1a1a3a', accent: '#ff3ac8', shape: 'djMedianoche', boss: true,
      cuenta: { every: 26, dur: 10, hp: 0.03, cura: 0.06, prisa: 5 },
      spawn: { every: 6, type: 'patineta', n: 2 },
      desc: 'JEFE de Ciudad Neón. Cada cierto rato empieza la CUENTA ATRÁS de Año Nuevo: si en 10 s no le quitas un 3% de vida, se cura un 6% y todos corren más. Si lo logras, se le corta la música.'
    },
    // ------------------------ Reino 23 · Reino de Caramelo ------------------------
    gomita: {
      name: 'Gomita', hp: 24, speed: 54, bounty: 4, leak: 2, r: 11, amenaza: 1.15,
      funde: 5,
      color: '#ff5a8a', accent: '#ffd84d', shape: 'gomita',
      desc: 'Dos Gomitas que se tocan se PEGAN en una más grande, con la vida de las dos (hasta 5). Sepáralas o usa daño en área.'
    },
    piruleta: {
      name: 'Piruleta Giratoria', hp: 96, armor: 1, speed: 46, bounty: 9, leak: 3, r: 14, amenaza: 1.4,
      giro: { f: 0.15, arco: 0.2, vel: 1.6 },
      color: '#ff4a6a', accent: '#ffffff', shape: 'piruleta',
      desc: 'Su caramelo GIRA y tapa la mitad de los ataques. Rodéala con torres a los dos lados del camino.'
    },
    chocolatin: {
      name: 'Oso de Chocolate', hp: 170, armor: 5, speed: 36, bounty: 14, leak: 5, r: 17, amenaza: 1.25,
      resist: { fire: 1.8, steam: 1.5, ice: 0.5 }, charco: { r: 46, dur: 4, cura: 0.03 },
      color: '#6a3a1e', accent: '#f0d0a0', shape: 'chocolatin',
      desc: 'Duro, pero SE DERRITE: recibe casi el doble del fuego. Al caer deja un charco de chocolate que CURA a los que pasan.'
    },
    majestadPastel: {
      name: 'Su Majestad Pastel', hp: 8800, armor: 3, speed: 19, bounty: 1450, leak: 9999, r: 50,
      color: '#ffb0d0', accent: '#ffd84d', shape: 'majestadPastel', boss: true,
      pisos: { at: [0.66, 0.33], n: 5, tipo: 'gomita', res: 0.45 },
      spawn: { every: 7, type: 'gomita', n: 2 },
      desc: 'JEFE del Reino de Caramelo. Un pastel de tres PISOS: cada uno resiste una familia de daño distinta (físico, mágico, elemental). Al perder un piso va más rápido y saltan invitados.'
    },
    // ------------------- Reino 24 · Valle de las Cuatro Estaciones -------------------
    oruga: {
      name: 'Oruga Soñadora', hp: 44, speed: 38, bounty: 4, leak: 2, r: 12, amenaza: 1.5,
      muda: { a: 'mariposa', at: 0.5 },
      color: '#8ad84a', accent: '#ffd84d', shape: 'oruga',
      desc: 'Lenta, pero a mitad de camino se vuelve MARIPOSA: vuela y corre el doble. Alcánzala antes.'
    },
    mariposa: {
      name: 'Mariposa Real', hp: 44, speed: 78, bounty: 6, leak: 2, r: 11, flying: true,
      color: '#ff9a3a', accent: '#5ad1ff', shape: 'mariposa',
      desc: 'VOLADORA y veloz. Sale de la Oruga Soñadora con la vida que le quedaba.'
    },
    erizo: {
      name: 'Erizo Rodante', hp: 78, armor: 1, speed: 48, bounty: 8, leak: 3, r: 13, amenaza: 1.35,
      bola: { armor: 8, dur: 1.6, cada: 5, vel: 1.45 },
      color: '#8a5a3a', accent: '#e8c890', shape: 'erizo',
      desc: 'Al recibir un golpe se hace BOLA: rueda más rápido con blindaje 8 durante 1,6 s. Luego se cansa 5 s: ese es el momento.'
    },
    munecoNieve: {
      name: 'Muñeco de Nieve', hp: 130, speed: 34, bounty: 12, leak: 5, r: 15, amenaza: 1.5,
      resist: { fire: 2, steam: 1.6, ice: 0 }, crece: { p: 0.025, max: 2.2 },
      color: '#f0f8ff', accent: '#ff8a2a', shape: 'munecoNieve',
      desc: 'CRECE mientras rueda: cuanto más camina, más vida tiene. Inmune al hielo; el fuego le hace el doble.'
    },
    ciervoEterno: {
      name: 'El Ciervo Eterno', hp: 9000, armor: 3, speed: 20, bounty: 1500, leak: 9999, r: 50,
      color: '#7a5a3a', accent: '#8affa0', shape: 'ciervoEterno', boss: true,
      ciclo4: { every: 16, cura: 0.0022, quema: 5, vel: 1.45, armor: 9 },
      spawn: { every: 7, type: 'erizo', n: 1 },
      desc: 'JEFE del Valle. Cada 16 s cambia de ESTACIÓN: en primavera se cura, en verano apaga una torre, en otoño corre y en invierno se cubre de hielo (blindaje).'
    },
    // ----------------------- Reino 25 · El Cartucho Perdido -----------------------
    invasor: {
      name: 'Invasor 8-Bits', hp: 34, speed: 44, bounty: 5, leak: 2, r: 11, amenaza: 1.2,
      pocos: { n: 14, max: 1.1 },
      color: '#5aff6a', accent: '#ffffff', shape: 'invasor',
      desc: 'Cuantos MENOS quedan, más rápido van: el último casi corre el doble. Bórralos de un golpe.'
    },
    fantasmin: {
      name: 'Fantasmín Glitch', hp: 56, speed: 52, bounty: 7, leak: 3, r: 12, amenaza: 1.3,
      glitch: { every: 3.4, salto: 52 },
      color: '#ff5ad8', accent: '#5ad8ff', shape: 'fantasmin',
      desc: 'Cada 3,4 s falla la imagen y SALTA un trozo de camino.'
    },
    serpiente: {
      name: 'Serpiente Pixelada', hp: 150, armor: 2, speed: 40, bounty: 14, leak: 5, r: 14, amenaza: 1.4,
      come: { r: 80, p: 0.14, max: 9 },
      color: '#aaff3a', accent: '#ff3a3a', shape: 'serpiente',
      desc: 'Se COME a los caídos que tiene cerca: por cada uno se cura y crece (hasta 9). No dejes que vaya detrás de una horda.'
    },
    jefeFinal: {
      name: 'JEFE FINAL', hp: 9000, armor: 5, speed: 20, bounty: 1700, leak: 9999, r: 50,
      color: '#5a2aff', accent: '#ff3a5a', shape: 'jefeFinal', boss: true, revive: true,
      fases: { at: [0.66, 0.33], pixeles: 7, salto: 26 },
      spawn: { every: 6, type: 'invasor', n: 3 },
      desc: 'JEFE FINAL del Cartucho. Tiene tres fases: llama invasores, dispara píxeles que apagan torres y al final da saltos. Cuando cae… pide «CONTINUAR» y vuelve una vez con la mitad de la vida.'
    }
  });

  // ============================== DEFENSAS ===============================
  Object.assign(PD.TOWERS, {
    bolanieve: {
      name: 'Cañón de Nieve', cost: 640, kind: 'nieve', size: 17, color: '#cfeeff', realm: 20,
      desc: 'Lanza bolas de nieve que RUEDAN camino arriba y CRECEN: cuanto más ruedan, más grandes son y más daño hacen. Frenan a todo lo que aplastan. No alcanzan voladores.',
      base: { range: 125, cd: 2.4, dmg: 7, balls: 1, ballDist: 330, ballV: 135, crece: 1, slow: 0.25, slowDur: 1.5, dtype: 'ice', noFlying: true, armorPierce: 0.4 },
      paths: [
        { name: 'Avalancha', ups: [
          { name: 'Nieve Prensada', cost: 280, desc: '+6 daño y rueda más lejos.', apply: s => { s.dmg += 6; s.ballDist += 90; } },
          { name: 'Bola Gigante', cost: 720, desc: 'Crece el doble de rápido.', apply: s => { s.crece = 2; } },
          { name: 'Alud', cost: 2100, desc: '2 bolas por disparo, +16 daño y empujan hacia atrás.', apply: s => { s.balls = 2; s.dmg += 16; s.empuja = 16; } },
          { name: 'Avalancha', cost: 8200, desc: '3 bolas enormes de +85 daño que ignoran el blindaje; x2 contra jefes.', apply: s => { s.balls = 3; s.dmg += 85; s.armorPierce = 1; s.empuja = 26; s.bossMult = 2; s.ballDist += 120; } }
        ] },
        { name: 'Invierno', ups: [
          { name: 'Nieve Húmeda', cost: 240, desc: 'Frena un 45%.', apply: s => { s.slow = 0.45; s.slowDur = 2; } },
          { name: 'Sorpresa de Hielo', cost: 620, desc: 'Al terminar ESTALLA en esquirlas (26 daño en área, también a voladores).', apply: s => { s.fin = 26; s.finR = 52; } },
          { name: 'Corazón Helado', cost: 1850, desc: 'El estallido CONGELA 1 s y hace 95. Dispara un 25% más rápido.', apply: s => { s.fin = 95; s.finR = 62; s.finHielo = 1; s.cd *= 0.75; } },
          { name: 'Ventisca', cost: 7800, desc: 'Estallidos de 420 y una estela de hielo por donde pasa la bola (45 daño/s).', apply: s => { s.fin = 420; s.finR = 80; s.estela = 45; s.cd *= 0.8; } }
        ] }
      ]
    },
    fuegos: {
      name: 'Lanzafuegos', cost: 680, kind: 'fuegos', size: 17, color: '#ff5ad8', targeting: true, realm: 21,
      desc: 'Dispara COHETES que estallan en el cielo sobre el enemigo y sueltan chispas que buscan a otros. Alcanza voladores.',
      base: { range: 185, cd: 1.7, dmg: 7, radius: 44, chispas: 4, chispaDmg: 3, dtype: 'explosive', armorPierce: 0.3 },
      paths: [
        { name: 'Pirotecnia', ups: [
          { name: 'Más Chispas', cost: 260, desc: '6 chispas por cohete.', apply: s => { s.chispas = 6; } },
          { name: 'Crisantemo', cost: 700, desc: '8 chispas de +4 daño.', apply: s => { s.chispas = 8; s.chispaDmg += 4; } },
          { name: 'Palmera Dorada', cost: 2000, desc: '10 chispas de +12 daño que QUEMAN 3 s.', apply: s => { s.chispas = 10; s.chispaDmg += 12; s.quema = 10; } },
          { name: 'Lluvia de Oro', cost: 8000, desc: '16 chispas de +55 daño, x2 contra jefes.', apply: s => { s.chispas = 16; s.chispaDmg += 55; s.quema = 40; s.bossMult = 2; } }
        ] },
        { name: 'Gran Show', ups: [
          { name: 'Carga Doble', cost: 240, desc: '+7 daño y +10 radio.', apply: s => { s.dmg += 7; s.radius += 10; } },
          { name: 'Ojo del Artificiero', cost: 640, desc: 'Ve CAMUFLADOS y dispara un 20% más rápido.', apply: s => { s.camo = true; s.cd *= 0.8; } },
          { name: 'Trueno', cost: 1900, desc: '2 cohetes, +20 daño y aturden 0.4 s.', apply: s => { s.cohetes = 2; s.dmg += 20; s.stun = 0.4; } },
          { name: 'Traca Final', cost: 8200, desc: '5 cohetes cada 1.1 s, +60 daño que ignora el blindaje.', apply: s => { s.cohetes = 5; s.cd = 1.1; s.dmg += 60; s.armorPierce = 1; } }
        ] }
      ]
    },
    chicle: {
      name: 'Lanzachicle', cost: 560, kind: 'chicle', size: 17, color: '#ff8ac8', targeting: true, realm: 22,
      desc: 'PEGA a varios enemigos con un hilo de chicle: mientras dura, el daño que recibe uno lo recibe en parte el resto, y todos van más lentos.',
      base: { range: 140, cd: 2, dmg: 4, enlaza: 3, reparte: 0.25, hiloDur: 3.5, slow: 0.2, dtype: 'phys' },
      paths: [
        { name: 'Estirar', ups: [
          { name: 'Hilo Largo', cost: 260, desc: 'Pega a 4 y dura 4.5 s.', apply: s => { s.enlaza = 4; s.hiloDur = 4.5; } },
          { name: 'Bien Pegados', cost: 700, desc: 'Reparte el 35% del daño.', apply: s => { s.reparte = 0.35; } },
          { name: 'Telaraña Rosa', cost: 2200, desc: 'Pega a 7 y los frena un 35%.', apply: s => { s.enlaza = 7; s.slow = 0.35; } },
          { name: 'Todos Son Uno', cost: 8200, desc: 'Pega a 12, incluidos los GRANDES, y reparte el 60%.', apply: s => { s.enlaza = 12; s.reparte = 0.6; s.hiloDur = 6; } }
        ] },
        { name: 'Reventar', ups: [
          { name: 'Menta Fuerte', cost: 220, desc: '+6 daño y ve CAMUFLADOS.', apply: s => { s.dmg += 6; s.camo = true; } },
          { name: 'Globo de Chicle', cost: 620, desc: 'Al soltarse, el hilo REVIENTA: 30 daño en área a cada uno.', apply: s => { s.pop = 30; } },
          { name: 'Doble Porción', cost: 1900, desc: 'Reventón de 130 y dispara un 35% más rápido.', apply: s => { s.pop = 130; s.cd *= 0.65; } },
          { name: 'Gran Globo', cost: 7800, desc: 'Reventón de 620 que aturde 0.6 s; +60 daño.', apply: s => { s.pop = 620; s.popStun = 0.6; s.dmg += 60; } }
        ] }
      ]
    },
    guardian: {
      name: 'Guardián de las Estaciones', cost: 700, kind: 'estacion', size: 18, color: '#8ad84a', targeting: true, realm: 23,
      desc: 'Su ataque CAMBIA con la estación: espinas venenosas en primavera, bolas de fuego en verano, hojas cortantes en otoño y carámbanos que frenan en invierno.',
      base: { range: 145, cd: 0.85, dmg: 6, count: 1, projSpeed: 540, efecto: 1, dtype: 'phys' },
      paths: [
        { name: 'Naturaleza', ups: [
          { name: 'Savia', cost: 280, desc: '+5 daño.', apply: s => { s.dmg += 5; } },
          { name: 'Ramas Dobles', cost: 720, desc: '2 disparos a la vez.', apply: s => { s.count = 2; } },
          { name: 'Raíz Antigua', cost: 2100, desc: '3 disparos, +14 daño e ignora el blindaje.', apply: s => { s.count = 3; s.dmg += 14; s.armorPierce = 1; } },
          { name: 'Árbol del Mundo', cost: 8400, desc: '5 disparos de +55 daño, x2 contra jefes.', apply: s => { s.count = 5; s.dmg += 55; s.bossMult = 2; } }
        ] },
        { name: 'Ciclo', ups: [
          { name: 'Ojo de Búho', cost: 240, desc: 'Ve CAMUFLADOS y +15 de alcance.', apply: s => { s.camo = true; s.range += 15; } },
          { name: 'Estación Viva', cost: 640, desc: 'El efecto de cada estación es el DOBLE de fuerte.', apply: s => { s.efecto = 2; } },
          { name: 'Viento del Cambio', cost: 1900, desc: 'Dispara un 40% más rápido.', apply: s => { s.cd *= 0.6; } },
          { name: 'Año Entero', cost: 8000, desc: 'Cada disparo suma el efecto de las CUATRO estaciones, x5 de fuerte.', apply: s => { s.efecto = 5; s.todas = true; s.cd *= 0.8; } }
        ] }
      ]
    },
    arcade: {
      name: 'Máquina Arcade', cost: 660, kind: 'arcade', size: 17, color: '#5ad8ff', targeting: true, realm: 24,
      desc: 'Cada acierto seguido sube su COMBO y con él su daño. Si pasa 2,5 s sin acertar, vuelve a cero. Ponla donde siempre haya a quién disparar.',
      base: { range: 140, cd: 0.6, dmg: 5, count: 1, pierce: 1, projSpeed: 620, comboPaso: 0.04, comboMax: 25, dtype: 'elec' },
      paths: [
        { name: 'Récord', ups: [
          { name: 'Ficha Extra', cost: 260, desc: 'El combo llega a 40.', apply: s => { s.comboMax = 40; } },
          { name: 'Multiplicador', cost: 720, desc: 'Cada acierto suma un 6%.', apply: s => { s.comboPaso = 0.06; } },
          { name: 'Racha Perfecta', cost: 2100, desc: 'Combo hasta 60 y +8 daño.', apply: s => { s.comboMax = 60; s.dmg += 8; } },
          { name: 'Puntaje Máximo', cost: 8400, desc: 'Combo hasta 100, +40 daño y x2 contra jefes.', apply: s => { s.comboMax = 100; s.dmg += 40; s.bossMult = 2; } }
        ] },
        { name: 'Controles', ups: [
          { name: 'Botón Turbo', cost: 240, desc: 'Dispara un 30% más rápido.', apply: s => { s.cd *= 0.7; } },
          { name: 'Rayos X', cost: 640, desc: 'Ve CAMUFLADOS y atraviesa a 1 más.', apply: s => { s.camo = true; s.pierce += 1; } },
          { name: 'Disparo Triple', cost: 1900, desc: '3 disparos en abanico, ignoran el blindaje.', apply: s => { s.count = 3; s.armorPierce = 1; } },
          { name: 'Modo Dios', cost: 7800, desc: '5 disparos, +22 daño y atraviesan a 5.', apply: s => { s.count = 5; s.dmg += 22; s.pierce += 3; } }
        ] }
      ]
    }
  });
  for (const id of ['bolanieve', 'fuegos', 'chicle', 'guardian', 'arcade']) {
    PD.TOWERS[id].id = id;
    PD.TOWER_ORDER.push(id);   // siempre al final: las pruebas guardan cada torre por su índice
  }

  // ============================ LO QUE SE TOCA =============================
  // Para la ayuda, los avisos y el almanaque.
  PD.MUNDOS = {
    navidad:    { icon: '🚂', name: 'El Expreso', toque: 'Toca el tren y los regalos',
                  desc: 'Un tren da vueltas por el mapa y ATROPELLA a los enemigos que pilla en los cruces. TÓCALO para que toque el silbato: acelera y golpea más del doble (cada 20 s). Los REGALOS que caen también se tocan: oro, energía, chocolate caliente (torres más rápidas) o una nevada que congela.' },
    neon:       { icon: '🔀', name: 'Los Desvíos', toque: 'Toca las flechas del cruce',
                  desc: 'En cada cruce TÚ decides el camino: toca la flecha y los que lleguen después van por el otro lado. Al cambiarla, la calle que se cierra da una DESCARGA a los que iban por ella (cada 14 s).' },
    dulce:      { icon: '🎠', name: 'Los Carruseles', toque: 'Toca un carrusel',
                  desc: 'Las torres que pongas sobre un CARRUSEL giran con él y atacan un 20% más rápido. TÓCALO para cambiar el sentido y acelerarlo: lleva tus torres a donde haga falta (cada 3 s).' },
    estaciones: { icon: '🌳', name: 'El Gran Árbol', toque: 'Toca el Gran Árbol',
                  desc: 'Cada 5 rondas cambia la ESTACIÓN y favorece un tipo de daño: primavera el ácido, verano el fuego, otoño lo físico y lo explosivo, invierno el hielo y la electricidad. TOCA el Gran Árbol (cada 45 s) para pedirle el don de la estación.' },
    cartucho:   { icon: '❓', name: 'Los Bloques «?»', toque: 'Toca los bloques que brillan',
                  desc: 'Cada tanto un BLOQUE «?» se enciende: tócalo antes de que se apague y te da un premio: moneda, estrella (torres más rápidas), corazón o rayo. Sin fallar ninguno, el premio sube.' }
  };
  PD.ESTACIONES = [
    { id: 'primavera', name: 'Primavera', icon: '🌸', color: '#ff9ad0', fam: { poison: 1.5 }, desc: 'El ácido y el veneno hacen +50%, pero los enemigos se curan de a poco.' },
    { id: 'verano', name: 'Verano', icon: '☀', color: '#ffc83a', fam: { fire: 1.4, steam: 1.4 }, desc: 'El fuego y el vapor hacen +40%, pero los enemigos corren un 8% más.' },
    { id: 'otono', name: 'Otoño', icon: '🍂', color: '#ff8a3a', fam: { phys: 1.25, explosive: 1.25 }, desc: 'Lo físico y lo explosivo hacen +25%, pero la hojarasca acorta un 8% el alcance.' },
    { id: 'invierno', name: 'Invierno', icon: '❄', color: '#9be7ff', fam: { ice: 1.4, elec: 1.4, arcane: 1.15 }, desc: 'El hielo y la electricidad hacen +40% y todos van un 10% más lento, pero con +2 de blindaje.' }
  ];

  // ================================ EVENTOS ================================
  Object.assign(PD.EVENTOS, {
    villancico: { name: 'Villancico', icon: '🎶', desc: 'El tren va el DOBLE de rápido y deja más regalos, pero los enemigos bailan: corren un 12% más.' },
    medianoche: { name: 'Fuegos de Medianoche', icon: '🎆', desc: 'Estallan fuegos artificiales sobre los enemigos cada 2 s… y ellos, asustados, corren un 12% más.' },
    azucar:     { name: 'Subidón de Azúcar', icon: '🍭', desc: 'Todos aceleran: los enemigos corren un 20% más y tus torres atacan un 25% más rápido.' },
    solsticio:  { name: 'Solsticio Loco', icon: '🌀', desc: 'La estación cambia cada 12 s. ¡Ten de todo!' },
    turbo:      { name: 'Modo Turbo', icon: '⏩', desc: 'El juego entero se acelera: enemigos y torres van un 30% más rápido.' }
  });

  // ============================ PODERES DEL REINO ============================
  // (js/quinta.js los suma a PD.PODERES, que nace con el motor)
  PD.PODERES_QUINTA = {
    trineo:        { name: 'Trineo de Medianoche', icon: '🛷', color: '#ff5a5a', r: 72, banda: true, desc: 'Un trineo cruza el mapa de lado a lado a la altura que elijas y bombardea la franja entera con regalos. También a los voladores.' },
    granFinal:     { name: 'Gran Final', icon: '🎇', color: '#ff5ad8', r: 150, desc: 'Tres segundos de fuegos artificiales sobre los enemigos del área: muchísimo daño explosivo, también a los voladores.' },
    chocolate:     { name: 'Ola de Chocolate', icon: '🍫', color: '#b8743a', r: 60, desc: 'Desde el punto del camino que elijas, una ola de chocolate corre hacia la ENTRADA: arrastra a los que pilla, los daña y los frena.' },
    cuatroVientos: { name: 'Los Cuatro Vientos', icon: '🌪', color: '#8affa0', r: 125, desc: 'El viento de la estación: en primavera envenena, en verano quema, en otoño arrastra y en invierno congela.' },
    bomba:         { name: 'Bomba de Pantalla', icon: '💣', color: '#5ad8ff', r: 200, global: true, desc: 'La bomba de los juegos viejos: daña a TODOS los enemigos del mapa y borra sus escudos.' }
  };

  // ================================= MAPAS =================================
  // vía cerrada de esquinas redondas (sentido del reloj, desde arriba a la izquierda)
  function via(x0, y0, x1, y1, r) {
    const p = [];
    const esq = (cx, cy, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + i * TAU / 20; p.push([Math.round((cx + Math.cos(a) * r) * 10) / 10, Math.round((cy + Math.sin(a) * r) * 10) / 10]); } };
    p.push([x0 + r, y0]);
    esq(x1 - r, y0 + r, -TAU / 4); esq(x1 - r, y1 - r, 0); esq(x0 + r, y1 - r, TAU / 4); esq(x0 + r, y0 + r, TAU / 2);
    return p;
  }
  // Los cinco piden solo la ronda 50 del PRIMER reino (`pide`): son una fiesta para todos, no
  // la continuación de los titanes, que casi nadie ha terminado.
  // Dificultad: `diff` no se compara entre reinos (cada mapa tiene su largo, sus torres y sus
  // atacantes). Se midió con un bot que pone pocas torres y muy mejoradas, como quienes ganan:
  // pasa el Prado y el Glaciar, muere antes de la 21 en los reinos 5–17, y aquí llega bastante
  // más lejos. Los atacantes que corren, saltan o vuelan entran desde la ronda 10–13 (antes,
  // con dos o tres torres, arruinaban la partida); sin flota; la vida tardía sube de un mundo a otro.
  PD.LEVELS.push(
    {
      name: 'Expreso de Navidad', short: 'Navidad', slug: 'navidad', abre: '2026-12-22', era: 5, mundo: 'navidad', pide: 0, musica: 5,
      subtitle: 'Nieve, luces y un tren que no frena por nadie. Tócalo y verás.',
      diff: 5.2, pactoPrecio: 0.06, vidaTarde: { desde: 30, hasta: 100, x: 7.5 }, lives: 90, cash: 1050, seed: 21221, stars: 3,
      theme: { bg1: '#24406e', bg2: '#182c50', path: '#8a7466', pathEdge: '#f4f8ff', deco: 'navidad', accent: '#ff5a5a' },
      paths: [[[-30, 150], [330, 150], [330, 330], [120, 330], [120, 520], [470, 520], [470, 90], [690, 90], [690, 330], [890, 330], [890, 530], [610, 530], [610, 670]]],
      riel: via(225, 215, 800, 445, 60),
      obstacles: [{ x: 580, y: 330, r: 46, kind: 'arbolNavidad' }, { x: 70, y: 60, r: 34, kind: 'cabana' }, { x: 935, y: 95, r: 40, kind: 'lagoHelado' }, { x: 215, y: 600, r: 28, kind: 'cabana' }, { x: 935, y: 610, r: 24, kind: 'munecoAdorno' }],
      torres: ['espinas', 'vigia', 'voltaico', 'mortero', 'dragon', 'prisma', 'totem', 'huerto', 'bumeran', 'balista', 'acido', 'pararrayos', 'campanario', 'bolanieve'],
      heroes: 'cualquiera', eventos: ['villancico', 'oro', 'bendicion', 'frenesi'], poder: 'trineo',
      boss: 'krampus',
      pool: [['brote', 1, 1], ['veloz', 2, 1], ['galleta', 3, 1.5], ['robusto', 4, 1], ['alado', 7, 1], ['escudero', 8, 1],
        ['cascanueces', 9, 1.5], ['duendeRegalo', 12, 1.3], ['sombra', 13, 1], ['blindado', 14, 1], ['divisor', 16, 1], ['yeti', 18, 0.8], ['templario', 24, 0.7], ['gargola', 28, 0.6],
        ['portador', 25, 0.8], ['zepelin', 30, 0.8], ['titan', 46, 0.7], ['fortaleza', 54, 0.8], ['dirigible', 58, 0.8], ['ciudadela', 70, 0.8], ['celeste', 74, 0.8], ['leviatan', 88, 0.8], ['arca', 90, 0.8]]
    },
    {
      name: 'Ciudad Neón', short: 'Neón', slug: 'neon', abre: '2026-12-29', era: 5, mundo: 'neon', pide: 0, musica: 6,
      subtitle: 'Nochevieja en la ciudad que no duerme. Aquí el camino lo eliges tú.',
      diff: 3.1, pactoPrecio: 0.06, vidaTarde: { desde: 30, hasta: 100, x: 6 }, lives: 85, cash: 1150, seed: 22229, stars: 3,
      theme: { bg1: '#141230', bg2: '#0c0a20', path: '#1c1a34', pathEdge: '#ff3ac8', deco: 'neon', accent: '#3affff' },
      // Dos cruces: las cuatro rutas comparten la entrada, el centro y la salida.
      paths: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [[-30, 320], [130, 320],
        ...(a ? [[130, 560], [420, 560], [420, 320]] : [[130, 90], [270, 90], [270, 220], [420, 220], [420, 320]]),
        [560, 320],
        ...(b ? [[560, 540], [700, 540], [700, 430], [860, 430], [860, 320]] : [[560, 90], [860, 90], [860, 320]]),
        [1030, 320]]),
      desvios: [{ x: 130, y: 320, bit: 2 }, { x: 560, y: 320, bit: 1 }],
      obstacles: [{ x: 270, y: 400, r: 42, kind: 'torreNeon' }, { x: 710, y: 230, r: 44, kind: 'torreNeon' }, { x: 60, y: 130, r: 34, kind: 'torreNeon' }, { x: 945, y: 560, r: 38, kind: 'fuenteNeon' }, { x: 490, y: 610, r: 22, kind: 'vallaNeon' }, { x: 960, y: 90, r: 34, kind: 'torreNeon' }],
      torres: ['espinas', 'escarcha', 'vigia', 'voltaico', 'mortero', 'prisma', 'colmena', 'totem', 'huerto', 'sierra', 'balista', 'desintegrador', 'pararrayos', 'fuegos'],
      heroes: 'cualquiera', eventos: ['medianoche', 'apagon', 'oro', 'viento'], poder: 'granFinal',
      boss: 'djMedianoche',
      pool: [['brote', 1, 1], ['veloz', 2, 1], ['robusto', 3, 1], ['grafitero', 5, 1.5], ['alado', 7, 1], ['escudero', 8, 1],
        ['altavoz', 10, 1.4], ['patineta', 13, 1.2], ['sombra', 14, 1], ['blindado', 15, 1], ['divisor', 19, 0.9], ['automata', 24, 0.6], ['reflejo', 30, 0.6],
        ['portador', 25, 0.8], ['zepelin', 30, 0.8], ['titan', 46, 0.7], ['fortaleza', 54, 0.8], ['dirigible', 58, 0.8], ['ciudadela', 70, 0.8], ['celeste', 74, 0.8], ['leviatan', 88, 0.8], ['arca', 90, 0.8]]
    },
    {
      name: 'Reino de Caramelo', short: 'Caramelo', slug: 'dulce', abre: '2027-01-05', era: 5, mundo: 'dulce', pide: 0, musica: 7,
      subtitle: 'Ríos de chocolate, nubes de algodón y torres que van en carrusel.',
      diff: 3.9, pactoPrecio: 0.07, vidaTarde: { desde: 30, hasta: 100, x: 5 }, lives: 80, cash: 1150, seed: 23251, stars: 4,
      theme: { bg1: '#ffd0e4', bg2: '#ffb4d2', path: '#8a4a26', pathEdge: '#fff4e4', deco: 'dulce', accent: '#ff4a8a' },
      paths: [[[-30, 90], [520, 90], [520, 330], [90, 330], [90, 560], [560, 560], [560, 440], [740, 440], [740, 90], [920, 90], [920, 600], [1030, 600]]],
      carruseles: [{ x: 300, y: 210, R: 92, vel: 0.16 }, { x: 325, y: 445, R: 86, vel: -0.18 }, { x: 830, y: 265, R: 62, vel: 0.24 }],
      obstacles: [{ x: 630, y: 225, r: 42, kind: 'casaDulce' }, { x: 735, y: 555, r: 40, kind: 'lagoChocolate' }, { x: 60, y: 210, r: 26, kind: 'piruletaAdorno' }, { x: 640, y: 25, r: 20, kind: 'piruletaAdorno' }],
      torres: ['espinas', 'escarcha', 'vigia', 'voltaico', 'mortero', 'dragon', 'prisma', 'totem', 'huerto', 'bumeran', 'acido', 'geiser', 'burbujas', 'chicle'],
      heroes: 'cualquiera', eventos: ['azucar', 'bendicion', 'espejismo', 'frenesi'], poder: 'chocolate',
      boss: 'majestadPastel',
      pool: [['brote', 1, 1], ['veloz', 2, 1], ['gomita', 3, 1.6], ['robusto', 4, 1], ['alado', 7, 1], ['piruleta', 8, 1.4], ['escudero', 9, 1],
        ['chocolatin', 11, 1.4], ['sombra', 13, 1], ['divisor', 14, 1.2], ['blindado', 16, 1], ['payaso', 20, 0.7], ['seta', 24, 0.6], ['duende', 28, 0.6],
        ['portador', 25, 0.8], ['zepelin', 30, 0.8], ['titan', 46, 0.7], ['fortaleza', 54, 0.8], ['dirigible', 58, 0.8], ['ciudadela', 70, 0.8], ['celeste', 74, 0.8], ['leviatan', 88, 0.8], ['arca', 90, 0.8]]
    },
    {
      name: 'Valle de las Cuatro Estaciones', short: 'Estaciones', slug: 'estaciones', abre: '2027-01-12', era: 5, mundo: 'estaciones', pide: 0, musica: 8,
      subtitle: 'El mapa entero cambia de estación, y con ella, lo que mejor funciona.',
      diff: 3, pactoPrecio: 0.08, vidaTarde: { desde: 30, hasta: 100, x: 5.5 }, lives: 80, cash: 1250, seed: 24281, stars: 4,
      theme: { bg1: '#7ac85a', bg2: '#5aa84a', path: '#b08a5a', pathEdge: '#6a4a2a', deco: 'estaciones', accent: '#8affa0' },
      paths: [
        [[-30, 110], [240, 110], [240, 270], [90, 270], [90, 450], [340, 450], [340, 560], [660, 560], [660, 450], [900, 450], [900, 560], [1030, 560]],
        [[1030, 110], [760, 110], [760, 270], [910, 270], [910, 450], [660, 450], [660, 560], [340, 560], [340, 670]]
      ],
      arbol: { x: 500, y: 290, r: 62 },
      obstacles: [{ x: 500, y: 290, r: 62, kind: 'granArbol' }, { x: 170, y: 580, r: 36, kind: 'estanque' }, { x: 500, y: 45, r: 26, kind: 'rocaMusgo' }],
      torres: ['espinas', 'escarcha', 'vigia', 'voltaico', 'mortero', 'dragon', 'prisma', 'totem', 'huerto', 'acido', 'geiser', 'segador', 'raices', 'guardian'],
      heroes: 'cualquiera', eventos: ['solsticio', 'bendicion', 'meteoros', 'tormenta'], poder: 'cuatroVientos',
      boss: 'ciervoEterno',
      pool: [['brote', 1, 1], ['veloz', 2, 1], ['robusto', 3, 1], ['erizo', 5, 1.5], ['alado', 7, 1], ['escudero', 8, 1],
        ['oruga', 10, 1], ['munecoNieve', 12, 1.2], ['sombra', 13, 1], ['blindado', 15, 1], ['divisor', 18, 0.9], ['enredadera', 20, 0.7], ['templario', 26, 0.6], ['tormentoso', 30, 0.5],
        ['portador', 25, 0.8], ['zepelin', 30, 0.8], ['titan', 46, 0.7], ['fortaleza', 54, 0.8], ['dirigible', 58, 0.8], ['ciudadela', 70, 0.8], ['celeste', 74, 0.8], ['leviatan', 88, 0.8], ['arca', 90, 0.8]]
    },
    {
      name: 'El Cartucho Perdido', short: 'Cartucho', slug: 'cartucho', abre: '2027-01-19', era: 5, mundo: 'cartucho', pide: 0, musica: 9,
      subtitle: 'Alguien sopló el cartucho y el juego te tragó. Cuatro mundos y un JEFE FINAL.',
      diff: 4.4, pactoPrecio: 0.08, vidaTarde: { desde: 30, hasta: 100, x: 6 }, lives: 75, cash: 1200, seed: 25301, stars: 5,
      theme: { bg1: '#5a94fc', bg2: '#5a94fc', path: '#c84c0c', pathEdge: '#000000', deco: 'cartucho', accent: '#ffd84d' },
      paths: [
        [[-30, 144], [304, 144], [304, 320], [112, 320], [112, 528], [432, 528], [432, 304], [592, 128, 1], [880, 128], [880, 336], [688, 336], [688, 528], [1030, 528]],
        [[-30, 144], [304, 144], [304, 320], [112, 320], [112, 528], [432, 528], [432, 304], [592, 304], [592, 416], [880, 416], [880, 336], [688, 336], [688, 528], [1030, 528]]
      ],
      bloques: [{ x: 208, y: 232 }, { x: 368, y: 416 }, { x: 512, y: 208 }, { x: 736, y: 232 }, { x: 560, y: 560 }, { x: 960, y: 336 }],
      obstacles: [{ x: 448, y: 80, r: 36, kind: 'tuberia' }, { x: 240, y: 432, r: 30, kind: 'arbustoPixel' }, { x: 800, y: 608, r: 22, kind: 'tuberia' }, { x: 48, y: 416, r: 22, kind: 'arbustoPixel' }],
      torres: ['espinas', 'escarcha', 'vigia', 'voltaico', 'mortero', 'prisma', 'colmena', 'totem', 'huerto', 'bumeran', 'balista', 'obelisco', 'ruleta', 'arcade'],
      heroes: 'cualquiera', eventos: ['turbo', 'oro', 'espejismo', 'bendicion'], poder: 'bomba',
      boss: 'jefeFinal',
      pool: [['brote', 1, 1], ['veloz', 2, 1], ['invasor', 3, 1.6], ['robusto', 4, 1], ['alado', 7, 1], ['escudero', 8, 1],
        ['serpiente', 10, 1.3], ['fantasmin', 12, 1.4], ['sombra', 13, 1], ['blindado', 14, 1], ['divisor', 16, 1], ['marciano', 19, 0.7], ['automata', 23, 0.7], ['fractal', 29, 0.6],
        ['portador', 25, 0.8], ['zepelin', 30, 0.8], ['titan', 46, 0.7], ['fortaleza', 54, 0.8], ['dirigible', 58, 0.8], ['ciudadela', 70, 0.8], ['celeste', 74, 0.8], ['leviatan', 88, 0.8], ['arca', 90, 0.8]]
    }
  );
})();
