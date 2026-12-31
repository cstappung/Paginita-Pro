// Familias de otras épocas. El orden de las piezas coincide con los dos atlas.
export const linajes = [
  ['Volta', 'Las tormentas de jade despertaron la pila que Volta dejó en una barca.'],
  ['Avalon', 'La Dama del Lago prestó su acero a los guardianes del vado.'],
  ['Ícaro', 'Una pluma cayó al mar. Las otras dos siguieron subiendo.'],
  ['Esparta', 'Los últimos defensores del desfiladero aún guardan el puente.'],
  ['Creta', 'El hilo de Ariadna reaparece en cada giro de la caldera.'],
  ['Anticitera', 'Una rueda del mecanismo señala la próxima isla antes de que exista.'],
  ['Abismo', 'El Kraken arrastró el templo de Poseidón hasta el fondo del delta.'],
  ['Newton', 'La manzana cayó hacia el cielo cuando se rompió el reloj.'],
  ['Alejandría', 'Tres manuscritos sobrevivieron al fuego entre las raíces de un loto.'],
  ['Anubis', 'El guardián del río pesa los corazones que vuelven del asedio.'],
  ['Asgard', 'El relámpago encontró a su dueño entre los yunques del volcán.'],
  ['Estepa', 'Los jinetes del este aprendieron a disparar sin soltar las riendas.'],
  ['Caldera', 'La primera sopa del puerto hirvió en el cráneo de un dragón.'],
  ['Fiordo', 'El último invierno llegó a las islas dentro de un cuerno.'],
  ['Midas', 'El rey convirtió su tesoro en una prisión que aún cobra intereses.'],
  ['Kioto', 'La hoja escondida en la casa de té recuerda cada duelo.'],
  ['Valhalla', 'Un cuervo cruzó la grieta del tiempo con una tablilla de Odín.'],
  ['Orfeo', 'La lira de Orfeo volvió sola desde el país de las sombras.'],
  ['Israel', 'En el valle de Elá, una piedra decidió el destino de una corona.'],
  ['Hermes', 'El viento perdió una carrera contra el mensajero del Olimpo.'],
  ['Medusa', 'Una gota de veneno despertó a las serpientes del jardín.'],
  ['Sirenas', 'Las barqueras del delta guardan los cantos prohibidos bajo conchas.'],
  ['Legión', 'Un estandarte cruzó el Rubicón y salió por el puente de jade.'],
  ['Deméter', 'La cosecha del santuario madura en mitad de la batalla.'],
  ['Jano', 'La puerta tiene dos cerraduras. Una da al mañana.'],
  ['Bagdad', 'Un mercader trajo tres luces y se fue con tres deseos.'],
  ['Banquete', 'La mesa de la última guardia sigue servida entre las ruinas.'],
  ['Gambito', 'En el tablero del templo las piezas siguen jugando sin sus dueños.'],
  ['Caronte', 'El barquero cambió su remo por una guadaña al secarse el río.'],
  ['Corsarios', 'El mapa de la capitana señala una isla que solo aparece de noche.'],
  ['Florencia', 'Un aprendiz de Leonardo pintó el primer portal en un espejo.'],
  ['Barbanegra', 'Los cañones del naufragio aún contestan al silbato del capitán.'],
  ['Campanario', 'Cada campanada devuelve al santuario un minuto perdido.'],
  ['Guillermo Tell', 'El hijo del arquero conservó la segunda flecha.'],
  ['Vesubio', 'Bajo Pompeya las piedras recuerdan el día del fuego.'],
  ['Delfos', 'La pitonisa apostó su última profecía contra el reloj.'],
  ['El inframundo', 'Una moneda, seis semillas y una última canción para cruzar la Estigia.'],
  ['Fortuna', 'En el último puerto de Roma, Tique encerró tres destinos en una máquina de bronce.'],
  [
    'Ruta de la Seda',
    'Seis mercaderes cruzaron las islas. Solo volvieron tres, cada uno con un relato distinto.',
  ],
];
// Nombre, grado, bendición, coste opcional. Las técnicas se resuelven en combate.
export const piezasNuevas = [
  ['Batería de Volta', 0, '+15% de recarga del poder.'],
  ['Bobina de cobre', 1, '+75% de recarga del poder.', 'Recibes 35% más daño.'],
  ['Condensador áureo', 3, 'Usar el poder devuelve 35% de carga.'],
  ['Piedra de afilar', 0, '+12% de daño con la vida llena.'],
  ['Vaina de Arturo', 2, '+50% de daño mientras tengas escudo.'],
  ['Excalibur', 4, 'Cada 3 ataques lanza un tajo de luz perforante. +80% de daño a jefes.'],
  ['Pluma de Dédalo', 0, '+9% de velocidad de marcha.'],
  ['Alas de cera', 1, '+60% de velocidad.', '−35% de vida máxima.'],
  ['Sol de Ícaro', 3, 'Al usar la secundaria estalla un sol de fuego a tu espalda.'],
  ['Olivo de paz', 0, 'Recupera 2 PV cada 4 s sin recibir daño.'],
  ['Casco de Leónidas', 1, '+65 PV máximos.', '−28% de velocidad.'],
  ['Égida espartana', 3, 'Recibes 45% menos daño.', '−12% de velocidad.'],
  ['Hilo de Ariadna', 0, 'Al usar la secundaria atraes gemas durante 1 s.'],
  ['Losa del laberinto', 2, 'Cada 6 s planta raíces bajo tu perseguidor.'],
  ['Hacha del Minotauro', 4, 'Cada 5 ataques, dos tajos circulares golpean a tu alrededor.'],
  ['Diente de bronce', 0, '−0,2 s de espera al usar la secundaria.'],
  ['Catalejo de Hiparco', 1, '+95% de daño a distancia superior a 110.', '−40% de daño a menos de 60.'],
  ['Mecanismo celeste', 3, 'Cada 8 s, reinicia tu secundaria y lanza 8 rayos.'],
  ['Ánfora del Egeo', 0, 'Las cajas curan 6 PV más.'],
  ['Tridente del Egeo', 2, 'Cada 4 ataques lanza 3 arpones de hielo.'],
  ['Abrazo del Kraken', 4, 'Cada 5 s, crea un remolino que atrae y golpea al grupo.'],
  ['Manzana de Woolsthorpe', 0, '+1 de experiencia cada 6 gemas.'],
  ['Prisma de Newton', 2, 'Cada 6 críticos emite una estrella de seis puntas.'],
  ['Gravedad universal', 4, 'Duplica el alcance del imán y aplasta a 3 rivales cada 4 s.'],
  ['Papiro de Menfis', 0, 'Obtienes un dado ahora y cada 5 niveles.'],
  ['Pluma del escriba', 1, '+50% de experiencia de gemas.', '−30% de daño.'],
  ['Libro de los siglos', 3, 'Al subir de nivel restaura el poder y 20 PV.'],
  ['Escarabajo solar', 0, 'Cada 15 bajas ganas 5 de oro.'],
  ['Pirámide de Keops', 2, 'Al quedarte quieto, cada 2 s genera 12 de escudo.'],
  ['Anj de la vida', 4, 'Revive una vez, con 80% de vida y el poder listo.'],
  ['Martillo del taller', 0, 'Los golpes quitan una capa adicional de barrera.'],
  ['Guante de hierro', 1, '+100% de daño de secundaria.', '+0,6 s de espera al usar la secundaria.'],
  ['Mjölnir', 4, 'Cada 4 s, un rayo golpea al enemigo con más vida y salta a sus aliados.'],
  ['Herradura de la estepa', 0, 'Tu secundaria entrega 1 de oro.'],
  ['Arco de Gengis', 2, 'Cada 2 s en movimiento dispara 5 flechas hacia delante.'],
  ['Silla del gran Kan', 3, '+40% de daño y +15% de velocidad al correr.'],
  ['Ají del volcán', 0, '+25% de daño con menos de 35 PV.'],
  ['Caldero carmesí', 1, '+85% de daño.', 'Pierdes 3 PV cada 2 s, hasta quedar en 1.'],
  ['Cráneo de Fafnir', 4, 'Exhala siete llamaradas cada 2 s. Los impactos prenden al objetivo.'],
  ['Cristal del norte', 0, 'Cada 12 impactos congela al blanco 2 s.'],
  ['Cuerno de Heimdal', 2, 'Al usar el poder, congela a todos los rivales cercanos 3 s.'],
  ['Hacha de Skadi', 3, '+150% de daño a congelados y +40% a ralentizados.'],
  ['Óbolo de Midas', 0, 'Cada 9 ataques recibes 2 de oro.'],
  ['Bolsa del avaro', 1, 'Triplica el oro de cajas.', 'Los cofres de pago cuestan 60% más.'],
  ['Tesoro de Frigia', 4, 'Los cofres de pago cuestan la mitad. Cada compra cura 25 PV.'],
  ['Té de Uji', 0, 'Al subir de nivel recuperas 7 PV.'],
  ['Abanico de Gion', 2, 'Al usar la secundaria lanza 7 agujas venenosas hacia atrás.'],
  ['Muramasa', 3, '+125% de daño a corta distancia.', 'Recibes 20% más daño.'],
  ['Cuervo de Odín', 0, 'Un espíritu cada 8 gemas.'],
  ['Tablilla de Tyr', 1, '+35 puntos de crítico.', '−40% de vida máxima.'],
  ['Gungnir', 4, 'Cada 2 ataques dispara una lanza que atraviesa a la horda.'],
  ['Rosa de Eurídice', 0, 'Los guardianes caídos curan 20 PV extra.'],
  ['Máscara trágica', 1, '+130% de daño por debajo de media vida.', 'Recibes 45% más daño.'],
  ['Lira de Orfeo', 4, 'Una melodía cada 3 s empuja enemigos y destruye sus balas.'],
  ['Piedra de Elá', 0, '+18% de daño frente a élites.'],
  ['Honda de David', 1, '+160% de daño a jefes.', '−25% contra enemigos normales.'],
  ['Corona de David', 3, 'Cada jefe otorga 30 de escudo y 2 dados.'],
  ['Bota del correo', 0, '+20% de velocidad con el poder cargado.'],
  ['Capa del mensajero', 2, 'Inmunidad durante 1 s cada 100 pasos en movimiento.'],
  ['Talaria', 4, 'Reduce a la mitad la espera al usar la secundaria. Cada secundaria crea 4 espíritus.'],
  ['Seta de las gorgonas', 0, 'Cada 7 ataques dispara una espora tóxica.'],
  ['Cicuta', 1, 'Envenena todos tus golpes durante 4 s.', '−35% de daño directo.'],
  ['Anillo de Medusa', 3, 'Cada 4 s petrifica 8 víctimas envenenadas durante 2 s.'],
  ['Perla de nácar', 0, 'Cura 1 PV cada 7 críticos, hasta 5 PV por segundo.'],
  ['Caracola de eco', 2, 'Al recibir un golpe dispara un círculo de notas.'],
  ['Cola de sirena', 3, 'En los puentes +80% de daño y cada segundo genera escudo.'],
  ['Clavo del legionario', 0, 'Las agujas perforan 2 objetivos adicionales.'],
  ['Yunque de Roma', 1, '+75% de daño y +20 PV máximos.', '−40% de velocidad.'],
  ['Águila de la legión', 4, 'Cada 4 s, un muro de 7 lanzas avanza en tu dirección.'],
  ['Naranja de Sicilia', 0, 'Recupera 12 PV al conquistar una forja.'],
  ['Laurel de Eleusis', 2, '+4 PV máximos y cura 4 a las 20 gemas. Cada 5 activaciones pide 20 gemas más.'],
  ['Cornucopia', 4, 'Cada 10 s ganas 20 de oro, 15 PV y un dado.'],
  ['Llave de Jano', 0, 'Abrir un cofre de pago devuelve 4 de oro.'],
  ['Candado de Saturno', 1, 'Ganas 50 de escudo ahora y en cada nivel.', '−30% de recarga de poder.'],
  ['Puerta de enero', 3, 'Al usar la secundaria dejas un pozo de gravedad en tu posición.'],
  ['Antorcha del zoco', 0, 'Cada 6 s deja una hoguera durante 3 s.'],
  ['Lámpara de aceite', 2, 'Cada 4 s convierte 3 de oro en 10 PV si estás herido.'],
  ['Lámpara del genio', 4, 'Cada 3 s invoca un trío de espíritus y carga 20% de poder.'],
  ['Pan de campaña', 0, '+18 PV máximos y cura 18 al recogerlo.'],
  ['Queso de la guardia', 1, 'Cura 6 PV cada 2 s.', '−25% de velocidad de ataque.'],
  ['Cubiertos del rey', 3, '+5 PV máximos y cura 18 a las 25 bajas. Cada 5 activaciones pide 25 bajas más.'],
  ['Peón del templo', 0, '+10% de daño mientras no tengas escudo.'],
  ['Torre de marfil', 1, '+140% de daño sin moverte.', '−35% de daño en movimiento.'],
  ['Rey de obsidiana', 3, 'A menos de 25% de vida, 4 s de inmunidad cada 20 s.'],
  ['Hueso de la orilla', 0, 'Al usar la secundaria recibes 2 de escudo.'],
  ['Calavera del Estigia', 2, 'Cada muerte de élite invoca 6 espíritus.'],
  ['Hoz de Caronte', 4, 'Los golpes a enemigos bajo media vida infligen daño triple.'],
  ['Lente del vigía', 0, 'Aumenta en 32 el alcance de recogida.'],
  ['Brújula de Drake', 2, 'Conquistar una forja otorga un dado y 18 de oro.'],
  ['La nave fantasma', 4, 'Cada 6 s barre la pantalla con dos andanadas laterales.'],
  ['Tinta de Florencia', 0, 'Cada 10 ataques deja veneno a tus pies.'],
  ['Pincel de Leonardo', 2, 'Cada 5 s copia una explosión en el rival más lejano.'],
  ['Retrato imposible', 3, 'Cada vez que usas el poder crea un doble anillo de proyectiles.'],
  ['Bala de hierro', 0, '+20% de daño a más de 140 de distancia.'],
  ['Cañón de Nassau', 1, 'Cada 2 s bombardea al enemigo más cercano.', '−30% de velocidad de ataque.'],
  ['Tricornio del capitán', 3, 'Cada caja dispara 16 proyectiles y suma 15 de oro.'],
  ['Vela de vigilia', 0, '+5 de escudo al subir de nivel.'],
  ['Campana de bronce', 2, 'Al recibir daño paraliza a rivales próximos 2 s.'],
  ['Catedral del alba', 4, 'Cada 9 s invoca una cruz de luz y restaura 24 de escudo.'],
  ['Dardo de Tell', 0, 'Cada 5 ataques dispara un dardo de hielo.'],
  ['Puñal del cantón', 1, '+95% de daño crítico.', '−20% de daño en golpes normales.'],
  ['Ballesta de Uri', 3, 'Cada 3 ataques dispara 5 virotes que atraviesan 4 enemigos.'],
  ['Carbón de Pompeya', 0, '+20% de daño durante 2 s tras recibir un golpe.'],
  ['Núcleo de lava', 1, '+90% al radio de área.', '−35% de velocidad de ataque.'],
  ['Vesubio', 4, 'Cada 4 s estallan cinco cráteres alrededor del héroe.'],
  ['Dado del oráculo', 0, 'Recibes 3 dados al equiparlo.'],
  ['As de corazones', 1, 'Cura 50 PV al cambiar una oferta con dados.', '−25% de vida máxima.'],
  ['Esfera de Delfos', 4, '+10 puntos de probabilidad legendaria y un dado cada 45 bajas.'],
  ['Óbolo de Caronte', 1, 'Cada esquiva perfecta concede 8 de oro y atrae las gemas durante 1 s.'],
  ['Granada de Perséfone', 2, 'Al recibir daño, libera seis semillas perforantes que congelan a la horda.'],
  [
    'Lira de Eurídice',
    4,
    'Revive una vez con vida completa. Disipa los disparos y paraliza a tus perseguidores durante 3 s.',
  ],
  ['Ficha de Tique', 0, 'Cada esquiva perfecta recarga un 7% de tu poder.'],
  [
    'Tragaperras de Fortuna',
    2,
    'Gira al equiparla y al usar tu poder cada 7 s. El 777 desata una onda y duplica tu daño 7 s.',
  ],
  ['Corona de los siete', 4, 'Al usar tu poder, tus críticos infligen un 70% más de daño durante 7 s.'],
  ['Sandalias de seda', 1, 'Tras una esquiva perfecta, corres un 35% más rápido durante 3 s.'],
  ['Incensario de jade', 2, 'Al abrir un cofre de pago, atraes gemas durante 4 s y ganas 15 de escudo.'],
  ['Espejo de Samarcanda', 3, 'Al usar el poder, lanza 12 agujas de hielo que atraviesan a la horda.'],
];
// Las claves del atlas no dependen del héroe. Se evalúan al equipar, al impactar
// o al principio de una técnica, sin añadir objetos al motor por fotograma.
export const clave = (i) => 'era' + i;
export function preparar(j, i) {
  const a = j.efectosDe;
  const vida = (n) => {
    j.max += n;
    j.vida += n;
  };
  if (i === 112) j.giroGratis = true;
  if (i === 10) vida(65);
  if (i === 67) vida(20);
  if (i === 78) vida(18);
  if (i === 7 || i === 49 || i === 106) {
    j.max = Math.max(1, Math.ceil(j.max * (i === 7 ? 0.65 : i === 49 ? 0.6 : 0.75)));
    j.vida = Math.min(j.max, j.vida);
  }
  if (i === 24 || i === 105) j.dados = Math.min(5, j.dados + (i === 24 ? 1 : 3));
  if (i === 73) j.escudo = j.version >= 8 ? Math.max(j.escudo, 50) : 50;
  a.marcha =
    (a.era6 ? 1.09 : 1) *
    (a.era7 ? 1.6 : 1) *
    (a.era10 ? 0.72 : 1) *
    (a.era11 ? 0.88 : 1) *
    (a.era35 ? 1.15 : 1) *
    (a.era67 ? 0.6 : 1);
  a.cadencia = (a.era79 ? 0.75 : 1) * (a.era94 ? 0.7 : 1) * (a.era103 ? 0.65 : 1);
  a.entrada = (a.era1 ? 1.35 : 1) * (a.era11 ? 0.55 : 1) * (a.era47 ? 1.2 : 1) * (a.era52 ? 1.45 : 1);
  a.potencia = (a.era0 ? 1.15 : 1) * (a.era1 ? 1.75 : 1) * (a.era73 ? 0.7 : 1);
  a.espera = (a.era15 ? 6 : 0) - (a.era31 ? 18 : 0);
}
export function potencia(j, e, crit, d, dir) {
  const a = j.efectosDe;
  let x = (a.era25 ? 0.7 : 1) * (a.era37 ? 1.85 : 1) * (a.era61 ? 0.65 : 1) * (a.era67 ? 1.75 : 1);
  if (a.era113 && crit && j.ultimoPoder + 210 > j.t) x *= 1.7;
  if (a.era3 && j.vida === j.max) x *= 1.12;
  if (a.era4 && j.escudo) x *= 1.5;
  if (e.tipo === 3 || e.mini) {
    if (a.era5) x *= 1.8;
    if (a.era55) x *= 2.6;
  } else if (a.era55) x *= 0.75;
  if (a.era16) x *= d > 12100 ? 1.95 : d < 3600 ? 0.6 : 1;
  if (a.era35 && dir) x *= 1.4;
  if (a.era36 && j.vida < 35) x *= 1.25;
  if (a.era41) x *= e.hielo > j.t ? 2.5 : e.lento > j.t ? 1.4 : 1;
  if (a.era47 && d < 45 ** 2) x *= 2.25;
  if (a.era52 && j.vida < j.max / 2) x *= 2.3;
  if (a.era54 && e.elite) x *= 1.18;
  if (a.era65 && j.enRio) x *= 1.8;
  if (a.era81 && !j.escudo) x *= 1.1;
  if (a.era82) x *= dir ? 0.65 : 2.4;
  if (a.era86 && e.hp < e.max / 2) x *= 3;
  if (a.era93 && d > 140 ** 2) x *= 1.2;
  if (a.era100) x *= crit ? 1.95 : 0.8;
  if (a.era102 && j.t - j.herida < 60) x *= 1.2;
  return x;
}
export function tecnicas(
  j,
  dir,
  { orden, cerca, herir, tiro, espiritu, area, zona, fx, mover, angulo, punto, distancia },
) {
  const a = j.efectosDe,
    t = j.t,
    rodar = j.rodar === 9,
    poder = j.ultimoPoder === t;
  const ataca = j.disparo === t,
    q = j.turnos,
    avance = ((j.rumbo - 1) * Math.PI) / 8;
  const cura = (n) => (j.vida = Math.min(j.max, j.vida + n));
  const escudo = (n) => (j.escudo = Math.min(60, j.escudo + n));
  const dado = () => (j.dados = Math.min(5, j.dados + 1));
  let lista;
  const blancos = () => (lista ??= orden(j));
  const abanico = (tipo, n, base, delta, daño, lim = 3) => {
    for (let i = 0; i < n; i++) tiro(tipo, j, base + (i - (n - 1) / 2) * delta, 8, 32, daño, 10, lim);
  };
  if (poder) {
    if (a.era116) abanico('hielo', 12, avance, Math.PI / 6, 68, 12);
    if (a.era2) j.carga = 35;
    if (a.era40) for (const e of blancos()) e.hielo = t + 90;
    if (a.era92) {
      abanico('nota', 10, 0, 0.628, 26);
      abanico('hielo', 10, 0.31, 0.628, 29);
    }
  }
  if (rodar) {
    if (a.era8) area(punto(j, j.direccion + Math.PI, 32), 62, 60, 'fuego');
    if (a.era12) j.iman = t + 30;
    if (a.era46) abanico('toxico', 7, j.direccion + Math.PI, 0.22, 26);
    if (a.era59) for (let i = 0; i < 4; i++) espiritu(punto(j, i * 1.571, 38));
    if (a.era74) zona('pozo', j, 80, 38);
    if (a.era84) escudo(2);
    if (a.era33) j.oro++;
  }
  if (ataca) {
    const objetivo = j.version < 13 && blancos()[0],
      rumbo = j.version >= 13 ? j.anguloGolpe : objetivo ? angulo(j, objetivo) : avance;
    if (a.era5 && q % 3 === 0) tiro('excalibur', j, rumbo, 10, 32, 84, 28);
    if (a.era14 && q % 5 === 0) for (const k of [0, Math.PI]) area(punto(j, k + rumbo, 42), 69, 58, 'giro');
    if (a.era19 && q % 4 === 0) abanico('hielo', 3, rumbo, 0.28, 27);
    if (a.era42 && q % 9 === 0) j.oro += 2;
    if (a.era50 && q % 2 === 0) tiro('lanza', j, rumbo, 12, 32, 68, 17);
    if (a.era60 && q % 7 === 0) tiro('toxico', j, rumbo, 6, 37, 40, 18, 5);
    if (a.era90 && q % 10 === 0) zona('nube', j, 54, 98);
    if (a.era99 && q % 5 === 0) tiro('hielo', j, rumbo, 9, 33, 20, 10, 1);
    if (a.era101 && q % 3 === 0) abanico('aguja', 5, rumbo, 0.21, 34, 4);
  }
  if (a.era9 && t % 120 === 0 && t - (j.herida || 0) >= 120) cura(2);
  if (a.era13 && t % 180 === 0 && blancos()[0]) zona('raices', blancos()[0], 54, 81);
  if (a.era17 && t % 240 === 0) {
    j.recarga = 0;
    abanico('chispa', 8, 0, 0.785, 34);
  }
  if (a.era20 && t % 150 === 0 && blancos()[0]) zona('negro', blancos()[0], 122, 72);
  if (a.era22 && j.destello) {
    j.destello = false;
    abanico('chispa', 6, t, 0.1 + Math.PI / 3, 27);
  }
  if (a.era23 && t % 120 === 0) for (const e of blancos().slice(0, 3)) area(e, 42, 52);
  if (a.era28 && !dir && t % 60 === 0) escudo(12);
  if (a.era32 && t % 120 === 0 && blancos().length) {
    const blanco = blancos().reduce((p, e) => (e.hp > p.hp ? e : p));
    fx('rayo', j, 0, 16, blanco);
    for (const e of cerca(blanco, 84)) {
      fx('rayo', blanco, 0, 11, e);
      herir(e, 100);
    }
  }
  if (a.era34 && dir && j.pasosBotin % 60 === 0) abanico('aguja', 5, avance, 0.19, 23);
  if (a.era37 && t % 60 === 0) j.vida = Math.max(1, j.vida - 3);
  if (a.era38 && t % 60 === 0)
    abanico('llama', 7, blancos()[0] ? angulo(j, blancos()[0]) : avance, 0.18, 38, 5);
  if (a.era48 && j.cuervo) {
    j.cuervo = false;
    espiritu(j);
  }
  if (a.era53 && t % 90 === 0) {
    for (const e of cerca(j, 117)) if (!e.mini && e.tipo !== 3) mover(j, e, punto(e, angulo(j, e), 45));
    j.tiros = j.tiros.filter((p) => p.tipo !== 'mal' || distancia(j, p) > 117 ** 2);
    area(j, 117, 31, 'musica');
  }
  if (a.era58 && dir && j.pasosBotin % 100 === 0) j.inv = Math.max(30, j.inv);
  if (a.era62 && t % 120 === 0)
    for (const e of blancos()
      .filter((e) => e.veneno > t)
      .slice(0, 8))
      e.hielo = t + 60;
  if (a.era65 && j.enRio && t % 30 === 0) escudo(6);
  if (a.era68 && t % 120 === 0)
    for (let i = -3; i <= 3; i++) tiro('lanza', punto(j, avance + 1.571, i * 24), avance, 9, 36, 45, 16);
  if (a.era71 && t % 300 === 0) {
    j.oro += 20;
    cura(15);
    dado();
  }
  if (a.era75 && t % 180 === 0) zona('llamas', j, 21, 90);
  if (a.era76 && t % 120 === 0 && j.oro >= 3 && j.vida < j.max) {
    j.oro -= 3;
    cura(10);
  }
  if (a.era77 && t % 90 === 0) {
    for (let i = 0; i < 3; i++) espiritu(punto(j, i * 2.094, 32));
    j.carga = Math.min(100, j.carga + 20);
  }
  if (a.era79 && t % 60 === 0) cura(6);
  if (a.era83 && j.vida < j.max / 4 && t >= (j.jaque || 0)) {
    j.jaque = t + 600;
    j.inv = Math.max(120, j.inv);
  }
  if (a.era89 && t % 180 === 0) for (const k of [0, Math.PI]) abanico('aguja', 8, k, 0.13, 46);
  if (a.era91 && t % 150 === 0 && blancos().length) area(blancos().at(-1), 64, 73, 'fuego');
  if (a.era94 && t % 60 === 0 && blancos().length) area(blancos()[0], 75, 94, 'fuego');
  if (a.era95 && j.canon) {
    j.canon = false;
    abanico('chispa', 16, 0, 0.393, 36);
  }
  if (a.era98 && t % 270 === 0) {
    zona('cruz', j, 155, 65);
    escudo(24);
  }
  if (a.era104 && t % 120 === 0) for (let i = 0; i < 5; i++) area(punto(j, i * 1.257, 71), 52, 76, 'fuego');
}

// La cuenta empieza al equipar. El coste aumenta, nunca se agota la reliquia.
export function crecimiento(j, clave, paso) {
  const cuenta = (j[clave] ??= { avance: 0, veces: 0, meta: paso });
  if (++cuenta.avance < cuenta.meta) return false;
  cuenta.avance = 0;
  if (++cuenta.veces % 5 === 0) cuenta.meta += paso;
  return true;
}
