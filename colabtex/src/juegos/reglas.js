import { montarGuia } from "./reglas-guia.js";

/* ============================================================
   El manual de cada juego — el botón 📖 Reglas

   Un modal colgado de `<body>` en `position:fixed`, como el cartel del
   final: se abre desde la cabecera de la sala (a mitad de partida, que
   es cuando alguien pregunta «¿y esto qué hacía?») y desde cada tarjeta
   del vestíbulo, antes de abrir la sala.

   El texto describe **lo que hace el motor**, no lo que dice la caja:
   donde esta versión se aparta de la de mesa (el ONO no reparte de un
   mazo común, el cacho no tiene «ronda de salida», el Flip 7 no
   baraja) el manual cuenta lo que pasa aquí. Si cambia una regla en
   `motor.js`, cambia también aquí — un manual que miente es peor que
   ninguno.

   Los juegos con variantes (ONO, Flip 7, cacho, Catan) llevan una pestaña por
   variante, y se abre en la de la sala: quien está jugando al No Mercy
   no tiene por qué leerse antes el clásico entero.
   ============================================================ */

const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* Cada sección es `[título, html]`. El html es nuestro, no del usuario. */
const lista = xs => "<ul>" + xs.map(x => "<li>" + x + "</li>").join("") + "</ul>";
/* Pasos numerados (lo que se hace en orden) y una tabla de dos columnas (opción → qué hace). */
const pasos = xs => '<ol class="jg-reglas-pasos">' + xs.map(x => "<li>" + x + "</li>").join("") + "</ol>";
const tabla = filas => '<dl class="jg-reglas-tabla">' + filas.map(([k, v]) => "<dt>" + k + "</dt><dd>" + v + "</dd>").join("") + "</dl>";

const UNO_COMUN = [
  ["El objetivo", "Quedarte sin cartas antes que nadie. Se juega una sola mano: quien suelta su última carta gana la partida."],
  ["Tu turno", lista([
    "Juega una carta que coincida con la de arriba del descarte en <b>color</b>, en <b>número</b> o en <b>símbolo</b>. Los comodines (negros) valen siempre, y al jugarlos eliges el color que sigue.",
    "Toca una carta para jugarla, o arrástrala hacia la mesa y suéltala. En el celular también puedes deslizar el dedo por tu mano para verlas de cerca antes de elegir.",
    "Si hay que elegir color o a quién, la mesa te lo pregunta y la carta sale sola al completarlo. Las que ahora no sirven se ven apagadas.",
    "La mesa se tiñe del color que manda, y cada color lleva además su figura: ● rojo, ▲ amarillo, ■ verde y ◆ azul."
  ])],
  ["¡ONO!", lista([
    "Cuando vayas a quedarte con <b>una sola carta</b>, pulsa el botón <b>ONO «¿Decirlo?»</b> antes de jugar la penúltima.",
    "Si se te olvida, todavía puedes pulsar <b>ONO</b> para arreglarlo… mientras nadie te pille.",
    "Cualquiera puede pulsar <b>¡Pillado!</b> sobre quien se olvidó, hasta que el siguiente jugador actúe: el despistado roba <b>2</b>."
  ])],
  ["Las cartas son secretas de verdad", "Cada uno roba de su propio mazo barajado con una semilla que solo conoce su navegador, así que nadie —ni la página— puede ver tu mano. Al terminar todos revelan la semilla y se comprueba la partida entera: quien haya hecho trampa aparece en rojo en todas las pantallas."]
];

const REGLAS = {
  orbita: {
    lema: "Lanza sondas con la gravedad: roba estrellas y derriba satélites.",
    secciones: [
      ["El objetivo", "Sumar más puntos que los demás capturando estrellas. Una estrella normal vale 1; cerca de un planeta o del sol vale 2 o 3, y las <b>novas</b> (poco comunes) valen 5."],
      ["Tu turno", lista([
        "Apunta desde tu base: arrastra en el campo (la distancia es la fuerza) o usa los deslizadores de <b>ángulo</b> y <b>potencia</b>, y pulsa <b>🚀 Lanzar</b>.",
        "Solo se ve el primer tramo de la trayectoria: el resto depende de cómo la curven el sol y los planetas.",
        "Tu sonda vuela un rato y se queda en el campo como <b>satélite</b>: en cada turno siguiente (el tuyo y el de los demás) sigue moviéndose y capturando estrellas para ti, hasta que se le acaba la vida (el arco que la rodea)."
      ])],
      ["Choques", lista([
        "Si una sonda nueva toca un satélite de otro jugador, <b>los dos revientan</b> y quien lanzó gana <b>+3</b> por el derribo. Dos satélites viejos de distinto dueño que se tocan también revientan, sin puntos para nadie.",
        "Los satélites en órbita enseñan en puntos su camino del próximo turno: es lo que te deja apuntarles.",
        "Lo que cae en el sol o en un planeta, o sale del campo, se pierde."
      ])],
      ["El cielo", "Cuando se capturan estrellas aparecen otras nuevas, siempre en los mismos sitios para todos. El sol y los planetas salen de la semilla de la sala."],
      ["El final", "Cada jugador lanza un número fijo de sondas (7 en duelo, 6 con tres, 5 con cuatro). Cuando todos han lanzado las suyas, gana quien más puntos tenga. Puede haber empate."],
      ["Consejo", "Una órbita cerrada alrededor del sol sigue sumando turno tras turno, pero es un blanco fácil. Una pasada rápida por un racimo de estrellas cobra ya y no deja nada que derribar."]
    ]
  },
  escondite: {
    lema: "Esconde a tu persona en el paisaje y encuentra la del otro.",
    secciones: [
      ["1 · Esconder", lista([
        "Cada uno tiene su escena: una playa, un mercado, una feria, una estación de esquí o un campamento, llenos de gente.",
        "Viste a tu persona con un <b>gorro</b>, una <b>camiseta</b> y lo que lleva en la mano (nada, mochila, globo o bastón). Nadie de la multitud lleva tu combinación entera, pero muchos comparten dos prendas.",
        "Colócala donde menos se vea: entre gente parecida, detrás de un puesto, en el agua (solo asoman cabeza y hombros)… Lo que tengas justo delante tapa tus piernas, nunca la cabeza.",
        "Tienes un minuto y medio. Tu escondite queda sellado con un hash: tu rival no puede verlo hasta que los dos hayáis confirmado."
      ])],
      ["2 · Buscar", lista([
        "Los dos buscáis a la vez en la escena del otro, con su cartel de <b>SE BUSCA</b> a la vista.",
        "Con ratón, una lupa amplía lo que tienes debajo. También puedes hacer zoom y desplazarte.",
        "Haz clic donde creas que está. Cada fallo te cuesta unos segundos de espera y te dice si vas <b>frío</b>, <b>templado</b> o <b>caliente</b>.",
        "A los 40 segundos aparece un círculo que rodea la zona del escondite, igual para los dos."
      ])],
      ["El final", "Gana quien encuentre primero a la persona del otro."]
    ]
  },
  cartas: {
    lema: "Card-Jitsu: fuego, agua y nieve.",
    secciones: [
      ["Cada ronda", lista([
        "Los dos eligen a la vez una carta de su mano, en secreto. Luego se destapan.",
        "<b>🔥 Fuego</b> gana a <b>❄ Nieve</b>, <b>❄ Nieve</b> gana a <b>💧 Agua</b> y <b>💧 Agua</b> gana a <b>🔥 Fuego</b>.",
        "Con el mismo elemento gana el número más alto; con el mismo número es empate y nadie se la lleva.",
        "Quien gana la ronda se queda su carta como trofeo."
      ])],
      ["Cómo se gana", lista([
        "Tres trofeos del <b>mismo elemento</b> y de <b>tres colores distintos</b>, o",
        "tres trofeos de <b>los tres elementos</b>, también de <b>tres colores distintos</b>."
      ])],
      ["Juego limpio", "Tu mano sale de una semilla que solo conoce tu navegador y la carta elegida viaja cifrada hasta que los dos han jugado. Al final se comprueba todo."]
    ]
  },
  cuadritos: {
    lema: "Puntos y cajas, de 2 a 10 jugadores.",
    secciones: [
      ["Tu turno", lista([
        "Traza <b>una raya</b> entre dos puntos vecinos (horizontal o vertical).",
        "Si con ella cierras el cuarto lado de una caja, la caja es tuya y <b>vuelves a jugar</b>. Puedes encadenar varias.",
        "Si no cierras nada, el turno pasa al siguiente."
      ])],
      ["El final", "Cuando no quedan rayas, gana quien más cajas tenga."],
      ["Consejo", "Evita trazar el tercer lado de una caja: se la regalas al siguiente. El marcador sigue el orden de la mesa para que sepas a quién le estás pasando la cadena."]
    ]
  },
  trastienda: {
    lema: "Terror en los Backrooms: apaga la luz para poder salir.",
    secciones: [
      ["La historia", "Entraste por una puerta que ya no está. Alrededor hay oficinas vacías, papel mural amarillo y tubos que zumban. No estás solo. Más abajo hay túneles, y debajo de los túneles, piscinas. De ahí sube una escalera a un hotel, y en el hotel hay un ascensor que llega a una fiesta. Detrás de la fiesta hay un hospital. Sus puertas de urgencias dan a un cerro nevado, y arriba del cerro hay otra puerta: la de un supermercado abierto toda la noche."],
      ["Los ocho niveles", "Se parte en el primero, y <b>al salir de uno se abre el siguiente</b>. Desde que sales de las oficinas, el juego empieza en una sala tranquila con <b>ocho puertas</b>: camina hasta la del nivel que quieras y mantenla para bajar; las cerradas tienen el letrero en rojo. En una sala con amigos <b>cuentan los niveles de quien la abrió</b>, y es quien elige la puerta: los demás no necesitan haber pasado ninguno. Cada nivel tiene su monstruo y <b>su propia manera de abrir la salida</b>: en unos hay que ayudar al lugar, en otros esconderse, correr o poner una trampa. La salida es siempre la de luz verde."],
      ["Nivel 1, las oficinas", "Baja la palanca de los <b>tres tableros eléctricos</b> y vuelve a la <b>puerta verde</b>. Los tubos de acero del cielo unen la puerta con cada tablero: síguelos. Cada tablero que bajas deja una parte del lugar a oscuras. A dos les falta el <b>fusible</b>: hay en los archivadores cerrados."],
      ["El Inquilino", lista([
        "<b>Camina cuando tú caminas</b> y da un paso de más. Si te detienes a escuchar, ese paso lo delata.",
        "Oye los pasos, las carreras, las puertas y los tableros. Agachado casi no te oye.",
        "Si te ve, corre. Corta la vista, dobla esquinas y métete en un <b>casillero</b>. Adentro puedes contener la respiración, pero el aire se acaba, y si llegas cansado dura menos. Entrar toma un segundo: que no te vea, y no repitas siempre el mismo.",
        "De cerca, la <b>linterna en la cara</b> lo encandila un momento. Gasta pila, y no vuelve a servir enseguida."
      ])],
      ["Nivel 2, los túneles", lista([
        "La compuerta sube con vapor y su caldera está fría. Queda <b>una sola llama</b>: el farol que cuelga del fogón viejo, al otro lado. Tráela, enciende la caldera, aguanta veinte segundos y sal. Las cañerías guían: cinta <b>azul</b> a la caldera, <b>roja</b> al fogón, <b>blanca</b> al rincón de él.",
        "La tecla de la linterna <b>tapa el farol</b>. Tapado no se ve, pero la llama <b>se ahoga</b> en unos veinte segundos. Destapado, <b>correr o cruzar vapor lo apaga</b>.",
        "Si se apaga, enciéndelo de nuevo en el fogón, en una bengala o en un <b>mechero</b> de los muros que hayas prendido al pasar.",
        "Si te atrapa con el farol, <b>se lo lleva a su rincón</b> y hay que quitárselo. También puedes dejarlo en el piso, mirando hacia abajo: es el mejor señuelo, pero se lo lleva.",
        "<b>El Farolero</b> tiene una lámpara por cabeza y busca luces. Si <b>su lámpara se apaga, te vio</b>: apaga o tapa la tuya y muévete, porque viene a oscuras hacia donde estabas.",
        "Las <b>nubes de vapor</b> tapan la vista: detrás de una no te ve.",
        "En vez de latas hay <b>bengalas</b>: se queda mirándolas hasta que se consumen.",
        "Dentro del casillero <b>cierra los ojos</b> cuando te alumbre (Espacio, mantenido): brillan con la luz."
      ])],
      ["Nivel 3, las piscinas", lista([
        "La salida es una <b>escalera cortada</b> sobre una piscina honda y vacía. Bucea y saca los <b>tapones</b> de las demás: su agua se junta ahí, y con la honda llena <b>nadas hasta la escalera</b>. Tú eliges cuáles; las grandes suben más.",
        "Las <b>rejas</b> flotan en el agua de la piscina que lleva su número: vacíala y se hunden.",
        "Con cada tapón los caños <b>rebalsan</b> y el agua tapa los bordes un rato. Mientras dura, el monstruo llega a cualquier parte y no puedes sacar otro.",
        "<b>El Bañista</b> no se ve de pie: solo en el <b>reflejo del agua</b>, cabeza abajo. No oye ni mira: <b>siente las olas</b>. Correr en el agua lo trae; agachado, casi nada.",
        "Si lo tienes cerca, <b>no te muevas</b>. Se va a parar justo debajo de ti, y si no haces olas, se va. Por el borde seco no te siente, y <b>donde no hay agua no puede estar</b>: una piscina vacía es terreno tuyo.",
        "El refugio son las <b>sillas altas</b>. Si la sacude, agárrate (Espacio, mantenido). Las <b>boyas</b> hacen olas donde caen y lo llevan para allá."
      ])],
      ["Nivel 4, el hotel", lista([
        "Aquí hay que <b>averiguar quién era el Botones</b>. Fue uno de los ocho huéspedes de los retratos. Empieza por el <b>libro de registro</b> del mostrador: dice cuál era su pieza. En su <b>ropero</b> y en dos <b>maletas con un botón negro</b> hay más pistas, y la última la lleva puesta él.",
        "Las pistas quedan en tu <b>libreta</b> (Tab, o el botón de notas): tacha a los que no calzan. Con cuatro queda uno solo.",
        "<b>Descuelga su retrato y muéstraselo</b> de frente. Si acertaste, te guía hasta el ascensor; si no, se ofende y viene por ti. El <b>timbre</b> del mostrador lo llama.",
        "<b>El Botones</b> solo camina <b>cuando nadie lo mira</b>. Mientras lo tengas a la vista y con luz, es un muñeco. Si lo miras un buen rato se cansa, y se va en cuanto le das la espalda.",
        "Llega por detrás y, antes de tomarte, <b>toca su campanilla</b>: date vuelta de inmediato.",
        "Mientras más averiguas, más despierta el hotel: los relojes echan a andar solos, <b>dan la hora y cortan la luz</b> un momento, y a oscuras avanza. Suenan dos segundos antes.",
        "Un <b>espejo</b> en el piso lo deja quieto mirándose. Dentro de un <b>ropero</b> hay que seguir vigilándolo por la persiana (Espacio, mantenido). En grupo, basta con que lo mire uno."
      ])],
      ["Nivel 5, la fiesta", lista([
        "Aquí no hay nada que activar: hay que <b>irse escondido entre los invitados</b>. Busca una <b>careta</b> en los regalos (una sirve para todo el grupo), sigue la música hasta la <b>fila</b> y métete en el <b>hueco</b>.",
        "La fila pasa por las tres tortas, las sopla y sale por la puerta verde. <b>Haz lo mismo que ellos</b>: camina cuando caminan, quédate quieto cuando se quedan quietos y agáchate cuando se agachan. La música a veces engaña: fíjate en ellos.",
        "<b>El Animador</b> va detrás y los revisa en cada parada. Moverte, correr, prender la linterna, salirte de la fila o <b>mirarlo</b> le infla el globo; cuando no le cabe más aire, te corre a ti. Escapa <b>sin darte vuelta</b> y vuelve a buscar la fila: lo que ya soplaron no se pierde.",
        "Puedes <b>cerrar los ojos</b> en cualquier parte (Espacio, mantenido): su <b>tarareo</b> dice dónde está. Sin careta, no te acerques a los invitados: lo llaman.",
        "Una <b>caja de aplausos</b> lo entretiene hasta que se le acaba la cuerda. Bajo las <b>mesas largas</b> cabe una persona: cuando se agache a mirar, ten los ojos cerrados."
      ])],
      ["Nivel 6, el hospital", lista([
        "Aquí no se busca nada: <b>suena la alarma y hay que correr</b> hasta urgencias. <b>El Camillero</b> viene detrás con una camilla y no se rinde.",
        "Sigue los <b>letreros verdes</b>. Los que cuelgan derechos dicen la verdad; <b>los chuecos mienten</b> y llevan a piezas sin salida.",
        "El <b>aire</b> se acaba: corre en las rectas y camina un momento cuando lo tengas lejos.",
        "<b>Bota percheros, estantes y biombos</b> a tu espalda: choca con ellos y pierde tiempo.",
        "Hay <b>tres puertas cortafuego</b>. Ciérralas desde el otro lado (mantén la barra) y lo demoras. Si te alcanza, despiertas en la última que cruzaste."
      ])],
      ["Nivel 7, la cumbre", lista([
        "Nadie te persigue. <b>Sube por la huella</b> hasta la puerta que está arriba, parada en la nieve.",
        "Cada tanto se viene el <b>viento blanco</b>. Se oye venir unos segundos antes. No se ve nada y afuera te congelas: <b>métete debajo de un pájaro</b> y espera a que pase.",
        "Entra solo donde <b>canten</b>. El canto te guía cuando no se ve. Los que no cantan tienen los ojos negros, y de debajo de ellos no se sale.",
        "Debajo, el pájaro baja la cara a mirarte. <b>No lo mires a los ojos</b>: mira el suelo o las plumas.",
        "Cerca de ellos <b>no corras ni uses la linterna</b>. Los que dejas atrás te siguen, pero solo cuando no se ve."
      ])],
      ["Nivel 8, el supermercado", lista([
        "Las puertas no se abren mientras <b>la Rastrera</b> ande suelta: hay que <b>encerrarla y congelarla</b>.",
        "No ve. <b>Sigue tus pisadas</b>, una por una, por el mismo camino que hiciste. Si te acercas a menos de cinco pasos te huele y corre, aunque se cansa pronto.",
        "Cruza una <b>cámara de frío</b>, sal por el otro lado y espera junto a la palanca. Cuando la luz se ponga <b>roja</b>, está adentro: bájala. Después <b>mantenla</b> hasta que deje de golpear, o rompe la cortina.",
        "El <b>piso mojado</b> borra tu rastro por unos pasos. En los congeladores hay <b>carne</b>: tírasela y se queda comiendo, también dentro de una cámara.",
        "Con la primera congelada llega <b>la madre</b>: más grande, más rápida y más desconfiada."
      ])],
      ["Lo que llevas", lista([
        "<b>Linterna</b>: gasta pila y se ve de lejos. Las pilas están repartidas por el lugar.",
        "<b>Latas</b> (bengalas, boyas, espejos, cajas de aplausos o carne, según el nivel): hasta tres. Tira una lejos y él va para allá.",
        "<b>Fusibles</b> y caretas: los que encuentra uno sirven para todos.",
        "<b>Cinta</b>: tres marcas para el muro. Sirven para saber por dónde ya pasaste.",
        "<b>Notas</b>: las dejó Nora, que estuvo antes. Dicen cosas útiles, y dos son planos dibujados a mano."
      ])],
      ["En grupo", lista([
        "Juegan de <b>2 a 4 personas</b> en el mismo lugar. Lo que acciona uno (un tablero, un tapón, una pista) vale para todos.",
        "Si te atrapa, <b>te encierra en un casillero</b> (o en un ropero, bajo una mesa o en una silla alta). Golpea para que te encuentren; los golpes también los oye él.",
        "Para sacar a alguien, mantén el botón de usar frente a donde está.",
        "Quedas fuera a la <b>tercera</b> vez que te atrapa, o si nadie te saca en dos minutos y medio. Después miras por los ojos de los demás.",
        "Cada uno sale por su cuenta: <b>ganan los que cruzan la puerta verde</b>."
      ])],
      ["La radio", lista([
        "En una sala pueden <b>hablarse de verdad</b>: toca «Activar el chat de voz» en la portada o en la pausa y dale permiso al micrófono.",
        "<b>Solo se oye a quien está cerca</b>, y viene de donde está. Mientras más lejos, más baja y con más estática; pasados unos 25 metros se pierde. A quien está encerrado se le oye desde su casillero.",
        "Con la <b>V</b> (o el botón del micrófono) lo cierras y lo abres. En Opciones puedes dejarlo para hablar solo mientras la mantienes, y subir o bajar las voces.",
        "Quien ya salió o quedó fuera oye a los demás, pero los de adentro no lo oyen a él."
      ])],
      ["Controles", lista([
        "<b>Computador</b>: WASD para caminar, ratón para mirar, Shift para correr, C para agacharte, E o clic para usar, F linterna, G tirar una lata, Q cinta, Espacio para contener la respiración (o cerrar los ojos, agarrarte o vigilar, según el nivel) y Tab para las notas.",
        "<b>Celular</b>: palanca a la izquierda, arrastra a la derecha para mirar y usa los botones. Mejor en horizontal."
      ])],
      ["Si te da mucho miedo", "En Opciones puedes quitar los sustos de golpe, las luces que parpadean y el movimiento de cámara, o poner subtítulos que dicen qué suena y hacia dónde. El modo tranquilo es solo para una persona."]
    ]
  },
  tapitas: {
    lema: "Fútbol de mesa: apunta, pásala y métela en el arco del otro.",
    secciones: [
      ["El objetivo", "Cada uno tiene seis tapitas (el arquero es la más grande) y hay una pelota. Gana quien llega primero a los goles que pide la sala: 2, 3 o 5."],
      ["Dos contra dos", "Con cuatro personas se juega en <b>parejas</b>: quien abrió la sala forma equipo con el compañero que eligió. Cada pareja maneja las mismas seis tapitas y sus dos jugadores se van <b>turnando los tiros</b>. El primero de cada pareja elige el país y su compañero la formación; durante el partido la puede cambiar cualquiera de los dos."],
      ["Antes de empezar", "Elige tu <b>país</b> (hay más de 200, por continente o con el buscador) y tu <b>formación</b>. Si las dos latas se parecen, el segundo en entrar usa su color de repuesto. La formación se puede cambiar cuando quieras con el botón de abajo, y vale desde el próximo saque."],
      ["La cancha", "Se acomoda sola a tu pantalla. Con el botón de abajo la pones <b>vertical</b> u <b>horizontal</b>: solo cambia cómo la ves tú, y se recuerda."],
      ["Cómo se tira", lista([
        "Toca una tapita tuya, <b>arrastra hacia atrás</b> como una honda y suelta: sale hacia el lado contrario, para donde apunta la <b>flecha</b>. Mientras más estiras, más fuerte: lo dice el <b>anillo</b> alrededor de la tapita.",
        "Si la tapita ya está elegida, puedes arrastrar desde <b>cualquier parte</b> de la cancha: sirve cuando está pegada al borde.",
        "Para arrepentirte, vuelve al punto donde empezaste y suelta.",
        "Con teclado: <b>1 a 6</b> eligen la tapita, ← → giran (con Shift, más fino), ↑ ↓ cambian la fuerza y <b>Espacio</b> tira."
      ])],
      ["La fuerza", "<b>Suave</b>, para acomodar la pelota. <b>Media</b>, para pasar: llega sin tanta velocidad y se controla. <b>Fuerte</b>, para rematar de lejos o despejar. Pasada la rayita del anillo <b>tiembla el pulso</b>: la flecha se mueve y sale hacia donde esté cuando sueltas, así que un tiro a fondo es más difícil de dirigir."],
      ["Los turnos", "Un tiro cada uno. Cuando todo queda quieto le toca al otro, salvo que hayas dado un pase. No hay faltas: puedes empujar las tapitas del rival."],
      ["Los pases", lista([
        "Si la pelota sale de una tapita tuya y llega a <b>otra tuya</b> sin que la toque el rival, es pase: se le queda <b>pegada</b> y <b>tiras de nuevo</b>. Tiene que viajar un poco: entre dos tapitas pegadas no cuenta.",
        "La pelota <b>se queda donde llegó</b> y la tapita que la recibió la rodea hasta ponerse detrás, mirando al arco. El siguiente tiro es de esa tapita.",
        "Tiene margen: si la pelota <b>pasa casi rozando</b> a tu tapita, también la agarra. Solo si <b>le llega demasiado rápido</b> no la controla: rebota y pierdes el turno. Cuenta la velocidad con que llega, no cuánto estiraste: la pelota se va frenando, así que a una tapita lejana puedes darle más fuerte que a una cercana.",
        "Puedes dar hasta <b>dos pases seguidos</b>; el tercer tiro es el último y después le toca al rival.",
        "En dos contra dos, después del pase tira <b>tu compañero</b>.",
        "El saque no da pase."
      ])],
      ["El gol", lista([
        "Vale cuando la pelota cruza <b>entera</b> la línea.",
        "Si la metes en tu propio arco, el gol es del rival.",
        "Después de un gol todos vuelven a su formación y <b>saca quien lo recibió</b>.",
        "<b>Del saque no vale el gol</b>: en ese tiro los arcos están cerrados y la pelota rebota. Puedes sacar con toda la fuerza.",
        "<b>Las tapas también pueden meterse en el arco</b>, y desde ahí se pueden tirar. El gol vale cuando la pelota <b>pasa entera</b> la línea."
      ])],
      ["El reloj", "La sala puede dar 15, 25 o 40 segundos por tiro. Si se acaban, pierdes el turno; con <b>tres turnos seguidos</b> sin tirar pierdes el partido."],
      ["Si se alarga", "Hay un máximo de tiros: 70 si juegan a 2 goles, 90 a 3 y 120 a 5. Ahí gana quien vaya arriba. Si van empatados sigue con <b>gol de oro</b>, y 40 tiros después es empate."],
      ["Practicar", "Desde el salón puedes jugar contra el robot en cuatro niveles, ganar la <b>Copa</b>, resolver los cinco <b>retos del día</b> o jugar de a dos o de a cuatro en el mismo equipo, sin cuenta."]
    ]
  },
  pool: {
    lema: "Billar a ocho bolas: tus bolas primero, la negra al final.",
    secciones: [
      ["Formatos", lista([
        "<b>1 contra 1</b>: cada uno juega por su cuenta.",
        "<b>2 contra 2</b>: el anfitrión forma pareja con quien eligió al abrir la sala. Los equipos se alternan y, dentro de cada uno, tiran por turnos."
      ])],
      ["El objetivo", "Embolsa todas las bolas de tu grupo (<b>lisas 1-7</b> o <b>rayadas 9-15</b>) y después la <b>8</b>, en la tronera que hayas cantado."],
      ["Cómo se tira", lista([
        "Apunta moviendo el ratón (o con las flechas y los botones de puntería fina), elige la <b>fuerza</b> y el <b>punto de golpe</b> en la blanca y pulsa <b>Golpear</b> (o Espacio).",
        "Golpe alto: la blanca sigue. Golpe bajo: retrocede. Golpe a los lados: efecto lateral, que se nota sobre todo en las bandas.",
        "Con la <b>línea guía</b> ves la bola fantasma y hacia dónde saldrán la bola objetivo y la blanca. Si la sala no la activó, apuntas a ojo."
      ])],
      ["La rotura", "Abre quien indica la sala. La rotura es legal si se embolsa una bola o si al menos cuatro tocan banda. Si se embolsa la 8 en la rotura, vuelve a su lugar. Si la blanca cae en la rotura, el rival la coloca detrás de la línea de cabecera."],
      ["Mesa abierta", "Al principio nadie tiene grupo. La primera bola (que no sea la 8) embolsada sin falta asigna lisas o rayadas, y el rival se queda con el otro grupo."],
      ["Seguir o ceder el turno", "Sigues tirando mientras embolses una bola de tu grupo sin hacer falta. Si no embolsas o haces falta, pasa el turno."],
      ["Faltas", lista([
        "No tocar ninguna bola.",
        "Tocar primero una bola que no es de tu grupo (la 8 solo cuenta cuando ya despejaste el tuyo).",
        "Que tras el golpe ninguna bola toque banda y ninguna caiga.",
        "Embolsar la blanca.",
        "Tras una falta, el rival tiene la <b>blanca en mano</b>: la coloca donde quiera."
      ])],
      ["La 8", lista([
        "Al despejar tu grupo debes <b>cantar la tronera</b> tocándola en la mesa antes de tirar.",
        "Ganas si metes la 8 en la tronera cantada, sin falta.",
        "Pierdes si la 8 cae antes de despejar tu grupo, en otra tronera, o con falta."
      ])],
      ["Abandono", "Si todos los de un equipo se van de la sala, gana el otro."]
    ]
  },
  reversi: {
    lema: "Atrapa las fichas del otro entre las tuyas.",
    secciones: [
      ["Tu turno", lista([
        "Pon una ficha de modo que encierres, en línea recta (horizontal, vertical o diagonal), una o más fichas del rival entre la nueva y otra tuya.",
        "Todas las fichas encerradas se dan la vuelta y pasan a ser tuyas.",
        "Las casillas legales llevan un punto con el número de fichas que girarías."
      ])],
      ["Pasar", "Si no tienes ninguna jugada legal, pasas el turno automáticamente."],
      ["El final", "Cuando ninguno de los dos puede jugar, gana quien tenga más fichas en el tablero."]
    ]
  },
  gato: {
    lema: "Tres en raya escrito con tiza, o nueve gatos dentro de uno.",
    secciones: [
      ["Quién empieza", "Uno juega con <b>X</b> y el otro con <b>O</b>; la X abre la partida. Quién lleva cada letra lo decide la sala al azar."]
    ],
    modos: {
      clasico: {
        nombre: "Clásico",
        secciones: [
          ["Tu turno", "Escribe tu letra en una casilla libre del tablero de 3×3."],
          ["Ganar", lista([
            "Gana quien consigue <b>tres en raya</b>: una fila, una columna o una diagonal.",
            "Si se llenan las nueve casillas sin raya, es <b>empate</b> (gato encerrado)."
          ])]
        ]
      },
      super: {
        nombre: "Super Gato",
        secciones: [
          ["El tablero", "Es un gato grande cuyas nueve casillas son, cada una, un gato pequeño de 3×3."],
          ["Dónde juegas", lista([
            "La casilla del gato pequeño en que juegas <b>manda al rival</b> al gato pequeño que ocupa esa misma posición en el grande. Si juegas en la esquina de arriba a la derecha, el otro tiene que jugar en el gato de arriba a la derecha.",
            "El gato donde te toca jugar se marca en <b>amarillo</b>.",
            "Si te mandan a un gato que ya está ganado o lleno, puedes jugar en <b>cualquier</b> gato que siga abierto."
          ])],
          ["Ganar", lista([
            "Quien hace tres en raya en un gato pequeño se lo queda: se tacha y se escribe su letra en grande.",
            "Gana la partida quien hace <b>tres en raya de gatos pequeños</b> en el gato grande.",
            "Un gato pequeño lleno sin raya no es de nadie. Si ya no queda donde jugar sin raya grande, es empate."
          ])]
        ]
      }
    }
  },
  ajedrez: {
    lema: "El ajedrez de siempre, para dos.",
    secciones: [
      ["Mover", lista([
        "Toca una pieza tuya y se marcan sus casillas: un punto si está vacía, un aro si capturas. Toca el destino, o arrastra la pieza hasta él.",
        "Solo se ofrecen jugadas legales: ninguna puede dejar a tu propio rey en jaque.",
        "Las blancas mueven primero. Quien abre la sala elige su color, o lo deja al azar."
      ])],
      ["Jugadas especiales", lista([
        "<b>Enroque:</b> lleva el rey dos casillas hacia la torre y la torre salta a su otro lado. Ni el rey ni esa torre pueden haberse movido, no puede haber nada entre ellos, y el rey no puede estar en jaque ni pasar o caer en una casilla atacada.",
        "<b>Al paso:</b> si un peón rival avanza dos casillas y queda al lado del tuyo, puedes capturarlo como si hubiera avanzado una, pero solo en la jugada siguiente.",
        "<b>Coronación:</b> el peón que llega a la última fila se convierte en dama, torre, alfil o caballo; se te pregunta cuál."
      ])],
      ["El final", lista([
        "<b>Jaque mate</b>: el rey está atacado y no hay jugada que lo salve. Gana quien lo da.",
        "<b>Tablas</b> por rey ahogado (sin jugadas sin estar en jaque), por material insuficiente para dar mate, por <b>triple repetición</b> de la misma posición o por <b>cincuenta jugadas</b> de cada uno sin capturas ni movimientos de peón. Aquí estas dos últimas se aplican solas, sin reclamarlas.",
        "Puedes <b>ofrecer tablas</b> una vez por jugada; si el otro mueve sin aceptar, la oferta queda rechazada. También puedes <b>rendirte</b> (hay que pulsar dos veces)."
      ])],
      ["Notación", "La hoja de jugadas usa las letras en español: <b>R</b> rey, <b>D</b> dama, <b>T</b> torre, <b>A</b> alfil, <b>C</b> caballo; el peón no lleva letra. «x» es captura, «+» jaque, «#» mate y O-O / O-O-O los enroques."],
      ["Reloj", lista([
        "Quien abre la sala elige el ritmo: <b>Bala</b> (1+0, 2+1), <b>Blitz</b> (3+0, 3+2, 5+0, 5+3), <b>Rápida</b> (10+0, 10+5, 15+10), <b>Clásica</b> (30+0, 30+20) o sin reloj. «3+2» son tres minutos para cada uno y dos segundos más por cada jugada que haces.",
        "El reloj no corre hasta que cada uno ha hecho su primera jugada. Después corre el de quien tiene el turno.",
        "Si se te acaba el tiempo, pierdes; pero si al rival solo le queda el rey, o el rey y un alfil o un caballo, no puede darte mate y la partida acaba en tablas.",
        "Sin reloj, si el rival se queda dormido puedes proponer expulsarlo con ⏏ tras un rato sin movimiento: en un duelo eso te da la partida."
      ])],
      ["Premovimiento", "Mientras el rival piensa puedes dejar tu siguiente jugada apuntada: toca o arrastra una pieza como siempre y la casilla se marca en rojo. En cuanto él mueve, la tuya sale sola si sigue siendo legal; si no, se anula. Clic derecho, o tocar una casilla vacía, la cancela."],
      ["Piezas", "Debajo de la hoja de jugadas eliges el dibujo de las piezas: Clásicas, Chessnut, Fantasía o Celtas. Se recuerda en este navegador."]
    ]
  },
  pokemon: {
    lema: "Combates individuales con el motor de Pokémon Showdown.",
    secciones: [
      ["Tu equipo", lista([
        "Antes de abrir o entrar a una sala, arma tus equipos en <b>Mis equipos</b> (el botón de la tarjeta del juego, o dentro de la sala). Puedes pegar un equipo exportado de Showdown o armarlo Pokémon por Pokémon: especie, objeto, habilidad, naturaleza, EVs, IVs, tipo Tera y cuatro movimientos.",
        "Cada sala tiene un formato (OU, Ubers, Little Cup, Monotype, National Dex, las OU de otras generaciones o Libre). El editor te dice si tu equipo vale ahí, con los mismos errores que daría Showdown.",
        "En Random Battle (generaciones 9, 8 y 7) no se elige equipo: cada uno recibe seis Pokémon del generador de Random Battle de Showdown, con sus sets curados. La semilla mezcla las llaves de los dos, así que nadie lo elige ni lo ve antes de que ambos estén listos.",
        "Al empezar eliges equipo y entrenador (el aspecto de tu personaje). Los dos eligen a la vez y a ciegas: nadie puede armar un contraequipo después de ver el tuyo."
      ])],
      ["El combate", lista([
        "Funciona igual que en Showdown porque es su mismo simulador: movimientos con todos sus efectos, habilidades, objetos, naturalezas, estadísticas, clima, terrenos, estados, cambios de estadística y Tera; en las OU de Gen 6 y 7, también megaevoluciones y movimientos Z.",
        "En la vista previa ordenas tu equipo: el primero sale al campo. Cada turno eliges un movimiento o un cambio; con <b>Tera</b> marcado, el movimiento se hace teracristalizado.",
        "Los dos eligen a la vez. Tu elección viaja cerrada con un candado y se abre sola cuando el rival también eligió. Nadie, ni siquiera tú, sabe cómo saldrán los golpes críticos o la precisión antes de que los dos hayan elegido."
      ])],
      ["El final", lista([
        "Gana quien deja al rival sin Pokémon. Un equipo que no es legal en el formato de la sala pierde antes de empezar.",
        "Puedes <b>rendirte</b> (hay que pulsar dos veces). Si el rival se queda dormido, propón expulsarlo con ⏏ tras un rato sin jugadas: en un duelo eso te da la partida."
      ])],
      ["Lo que se puede ver", "No hay servidor que guarde secretos, así que los equipos completos quedan en el registro de la partida. La pantalla solo te enseña lo que enseñaría Showdown (las especies en la vista previa, y el objeto, la habilidad y los movimientos del rival a medida que se ven), pero alguien que abra la consola del navegador puede leer más."]
    ]
  },
  cadena: {
    lema: "Chain Reaction: carga, estalla y conquista.",
    secciones: [
      ["Tu turno", lista([
        "Pon un orbe en una celda vacía o en una que ya sea tuya.",
        "Cada celda aguanta tantos orbes como vecinas tiene menos uno: <b>1</b> en las esquinas, <b>2</b> en los bordes y <b>3</b> en el centro."
      ])],
      ["La explosión", lista([
        "Cuando una celda llega a su masa crítica (2, 3 o 4 orbes) <b>estalla</b>: manda un orbe a cada vecina y las convierte a tu color.",
        "Si alguna vecina llega también a su masa crítica, estalla a su vez: es una reacción en cadena.",
        "Todas las celdas que llegan al límite en la misma oleada estallan a la vez."
      ])],
      ["El final", "Quien ya ha jugado y se queda sin orbes queda fuera. Gana el último color que quede en el tablero."]
    ]
  },
  flip7: {
    lema: "Pide carta o plántate: siete números distintos y te llevas el bono.",
    secciones: [
      ["Cada ronda", lista([
        "En tu turno eliges: <b>Pedir carta</b> o <b>Plantarte</b> (te quedas con lo que tienes y no juegas más en la ronda).",
        "Si te sale un número que <b>ya tienes</b>, te pasas: esa ronda no puntúas nada.",
        "Si reúnes <b>siete números distintos</b> haces <b>Flip 7</b>: +15 puntos y la ronda se cierra en el acto.",
        "La ronda termina cuando todos se han plantado o pasado."
      ])],
      ["Puntos y final", "Sumas tus números más los modificadores. La partida acaba al cerrar la ronda en la que alguien llega a <b>200</b>, y gana quien tenga más (con empate arriba, se juega otra ronda)."],
      ["Nadie baraja", "Cada carta sale de dos aportes secretos (el tuyo y el de otro jugador), así que nadie puede saber ni elegir la siguiente. Al final se comprueba todo."]
    ],
    modos: {
      normal: {
        nombre: "Normal",
        secciones: [
          ["La baraja", "94 cartas: un 0, un 1, dos 2… hasta doce 12; modificadores +2, +4, +6, +8, +10 y ×2; y tres de cada acción."],
          ["Modificadores", "Los +N se suman al final. El <b>×2</b> dobla solo tus números (no los +N ni el bono)."],
          ["Acciones", lista([
            "<b>Congelar</b>: el elegido se planta a la fuerza con lo que tenga.",
            "<b>Voltea tres</b>: el elegido tiene que robar tres cartas seguidas. Las acciones que salgan en medio se resuelven al final.",
            "<b>Segunda oportunidad</b>: te la guardas; si te sale un número repetido, se descartan las dos y sigues vivo. Solo puedes tener una: si te sale otra, se la regalas a alguien."
          ])]
        ]
      },
      venganza: {
        nombre: "Vengeance",
        secciones: [
          ["La baraja", "108 cartas: números del 0 al 13, modificadores negativos (−2…−10) y ÷2, y acciones para fastidiar."],
          ["Números especiales", lista([
            "<b>El Cero</b>: tu ronda vale 0 salvo que hagas Flip 7, y mientras lo tengas <b>no puedes plantarte</b> si quedan cartas.",
            "<b>El 7 gafe</b>: tira todos tus números y modificadores; te quedas solo con él.",
            "<b>El 13 de la suerte</b>: permite tener dos 13 sin pasarte."
          ])],
          ["Modificadores", "Se le ponen a otro jugador: los −N le restan y el <b>÷2</b> le parte los números por la mitad. La ronda nunca baja de 0."],
          ["Acciones", lista([
            "<b>Voltea cuatro</b>: el elegido roba cuatro cartas seguidas.",
            "<b>Una más</b>: el elegido roba una carta y se planta.",
            "<b>Cambia</b>: intercambias dos cartas de dos jugadores.",
            "<b>Roba</b>: le quitas una carta a otro y te la quedas (puede hacerte pasarte).",
            "<b>Tira</b>: descartas una carta de cualquiera."
          ])]
        ]
      },
      super: {
        nombre: "Super Vengeance",
        secciones: [
          ["Todo lo de Vengeance, y además", lista([
            "<b>Los 14</b>: catorce cartas (doce valen 14, una −14 y una 0). <b>Dos 14 cualesquiera</b> te hacen pasarte.",
            "<b>Cambio de manos</b>: intercambia la mano entera de dos jugadores (puedes ser uno de ellos).",
            "<b>Fulminar</b>: hace pasarse a otro jugador que siga en pie.",
            "<b>Comodín</b>: va a tu fila como el número del 0 al 14 que elijas (los que ya tienes salen tachados).",
            "Más Segundas oportunidades."
          ])],
          ["Nada se queda en cero", "Tu ronda y tu total pueden ser negativos. Si tu ronda suma exactamente 0 (te pasaste, te fulminaron…), los −N y el ÷2 que te pusieron <b>golpean a tu total</b>: por eso en este modo se le pueden poner a alguien que ya se pasó."],
          ["Flip 7 a elegir", "Al hacer Flip 7 decides: <b>+15 para ti</b> o <b>−15 al total de otro</b>."]
        ]
      }
    }
  },
  cacho: {
    lema: "Cacho chileno, modalidad de dudo.",
    secciones: [
      ["Lo básico", lista([
        "Cada uno tiene <b>cinco dados</b> en su vaso y solo ve los suyos.",
        "Por turnos se apuesta cuántos dados de una pinta hay <b>entre todos los vasos</b>: «cuatro quinas», «seis trenes»…",
        "Los <b>ases</b> son comodines: cuentan como cualquier pinta, salvo cuando se apuesta a ases."
      ])],
      ["Subir la apuesta", lista([
        "A una pinta <b>mayor</b> basta la misma cantidad; a una igual o menor hay que subir la cantidad.",
        "Pasar <b>a ases</b>: la mitad redondeando hacia arriba (de 7 quinas a 4 ases).",
        "Volver <b>de ases</b>: el doble más uno (de 3 ases a 7 de lo que sea).",
        "Abrir la ronda con ases solo puede quien tiene un dado."
      ])],
      ["Dudar y calzar", lista([
        "<b>Dudo</b>: crees que no hay tantos. Se levantan los vasos: si había menos, pierde un dado quien apostó; si había al menos esos, lo pierdes tú.",
        "<b>Calzo</b>: crees que hay <b>exactamente</b> esos. Si aciertas recuperas un dado (máximo cinco); si no, pierdes uno. Se puede calzar mientras quede en la mesa al menos la mitad de los dados iniciales.",
        "Abre la siguiente ronda quien perdió el dado (o quien calzó)."
      ])],
      ["El paso", "Una vez por ronda, con una apuesta en la mesa, puedes <b>pasar</b> en vez de subir: dices que tienes <b>exactamente cinco dados</b>, todos iguales, todos distintos o un full. Puedes decir «paso» aunque tengas menos o no cumplas la combinación; si te dudan, pierdes un dado. El siguiente puede dudarte el paso (si de verdad lo tienes, no la cuenta de la apuesta) o seguir apostando: se mira solo tu vaso y pierde un dado quien se equivocó."],
      ["Obligar", "Quien se queda con <b>un dado</b>, al abrir, puede obligar una vez por partida. <b>Torbellino también está permitido en 1 contra 1</b>; abierto y cerrado requieren tres o más. Los ases dejan de ser comodín y se elige un modo: <b>abierto</b> (ves los dados de los demás, no los tuyos), <b>cerrado</b> (nadie ve nada y se apuesta «X de esta», la pinta del dado de quien obligó) o <b>torbellino</b> (elige una pinta y cada uno pierde los dados que le salgan de ella)."],
      ["El final", "Quien pierde su último dado queda fuera. Gana el último con dados en el vaso."]
    ],
    modos: {
      0: { nombre: "Normal", secciones: [["Partida normal", "Dudar o calzar cuesta siempre un dado."]] },
      1: { nombre: "Siciliana", secciones: [["Partida siciliana", "Dudar la <b>primera apuesta</b> de la ronda se paga doble: quien se equivoca pierde <b>dos dados</b>, sea el que dudó o el que abrió con una apuesta que no estaba. Castiga el farol de salida y el dudo por costumbre."]] }
    }
  },
  worms: {
    lema: "Artillería por turnos con cuadrillas de ingenieros.",
    secciones: [
      ["El objetivo", "Eliminar a las cuadrillas rivales. Cada ingeniero empieza con 120 de vida; gana la última cuadrilla con supervivientes."],
      ["Tu turno", lista([
        "Mueves a tu ingeniero con <b>A</b>/<b>D</b> y saltas con <b>W</b> (hay controles táctiles).",
        "Apuntas con el ratón o las flechas y cargas con <b>Espacio</b>: al soltar, disparas. Un disparo por turno.",
        "Teclas <b>1</b>–<b>9</b> y <b>0</b> para elegir arma. El turno tiene tiempo límite."
      ])],
      ["El terreno", lista([
        "Las explosiones rompen el suelo y dañan a aliados y rivales.",
        "El viento desvía los tiros. Los barriles explotan en cadena.",
        "Caer al agua elimina al instante, y desde la ronda 12 el agua sube."
      ])],
      ["Más ayuda", "Dentro del juego, el botón <b>?</b> abre el manual de campo completo."]
    ]
  },
  uno: {
    lema: "Suelta tus cartas antes que nadie. Cinco versiones, de 2 a 10 jugadores.",
    secciones: UNO_COMUN,
    modos: {
      clasico: {
        nombre: "Clásico",
        secciones: [
          ["Las cartas", lista([
            "Números del 0 al 9 en cuatro colores.",
            "<b>⊘ Salta</b>: el siguiente pierde el turno.",
            "<b>⇄ Invierte</b>: cambia el sentido (con dos jugadores equivale a saltar).",
            "<b>+2</b>: el siguiente roba dos y pierde el turno.",
            "<b>★ Comodín</b>: eliges color.",
            "<b>Comodín +4</b>: eliges color y el siguiente roba cuatro y pierde el turno."
          ])],
          ["Si no puedes (o no quieres) jugar", "Pulsa <b>Robar una</b>. Si la carta robada se puede jugar, puedes jugarla en ese momento; si no, <b>Pasar</b>. Solo vale esa carta, no otra de tu mano."],
          ["El reto del +4", "El +4 solo es legal si no tenías ninguna carta del color que había en la mesa. Quien lo recibe elige: <b>Robar 4</b>, o <b>¡Reto!</b>. Si el +4 era ilegal, lo roba quien lo jugó; si era legal, el que retó roba <b>6</b>. La mano la comprueba el navegador de quien jugó, y la auditoría final lo verifica."],
          ["Sin acumular", "En el clásico las cartas de robar no se acumulan: quien recibe un +2 roba y pierde el turno."]
        ]
      },
      nomercy: {
        nombre: "Sin piedad",
        secciones: [
          ["Nada de piedad", lista([
            "Si no puedes jugar, <b>robas hasta que salga una carta jugable</b>, y tienes que jugarla.",
            "Con <b>25 cartas o más</b> quedas eliminado. Si solo queda uno en pie, gana."
          ])],
          ["Acumular", "Las cartas de robar se apilan: sobre un +2 puedes echar otro +2 o cualquiera de robar <b>de igual o mayor valor</b>, sin mirar el color, y la cuenta pasa al siguiente. Quien no puede (o no quiere) seguir la pila pulsa <b>Cargar</b> y se lleva todo."],
          ["Las cartas de color", lista([
            "<b>+2</b> y <b>+4</b> de color.",
            "<b>⊘ Salta</b>, <b>⇄ Invierte</b>, y <b>⊘⊘ Salta a todos</b>: vuelves a jugar tú.",
            "<b>✕ Descarta el color</b>: además de ella, tiras todas las cartas de ese color que quieras.",
            "<b>7</b>: cambias tu mano con la de quien elijas.",
            "<b>0</b>: todos pasan su mano al siguiente, en el sentido del juego."
          ])],
          ["Los comodines", lista([
            "<b>⇄+4 Invierte +4</b>: cambia el sentido y el siguiente (el de antes) roba 4.",
            "<b>+6</b> y <b>+10</b>.",
            "<b>🎡 Ruleta de color</b>: quien la tira no pide color; el siguiente elige uno y va sacando cartas de una en una (un clic cada una, o en el mazo) hasta que le sale una de ese color. Todas se quedan en su mano, y si llega a 25 queda fuera."
          ])],
          ["Intercambios", "Los cambios de mano del 7 y del 0 viajan cifrados entre los dos jugadores: solo quien recibe la mano puede verla."]
        ]
      },
      nomercyx: {
        nombre: "Sin piedad + expansión",
        secciones: [
          ["Todo lo de Sin piedad, y además", lista([
            "<b>10</b> de cada color (un número más).",
            "<b>✕ Descarte total</b> (comodín): eliges color y tiras todas las cartas de ese color que quieras.",
            "<b>⇄+8 Invierte +8</b>: como el Invierte +4, pero ocho.",
            "<b>⚔ Ataque final</b>: enseñas tu mano; el siguiente roba una carta por cada carta <b>que no sea número</b>. Si enseñas 7 o más, el siguiente roba 25 (queda fuera) y todos los demás 5.",
            "<b>☠ Muerte súbita</b>: todos los que tengan menos de 24 cartas roban hasta tener 24."
          ])],
          ["Las monedas", lista([
            "Antes de empezar cada uno elige una moneda, que se usa <b>una sola vez</b>.",
            "<b>🕊 Piedad</b>: en tu turno tiras toda tu mano (y lo que te estuvieran cargando) y robas 7 nuevas.",
            "<b>💀 Sin piedad</b>: al jugar una carta de robar, <b>doblas</b> lo que roba el siguiente."
          ])]
        ]
      },
      allwild: {
        nombre: "Todo comodín",
        secciones: [
          ["Todo es comodín", "No hay colores ni números: cualquier carta se puede jugar sobre cualquier otra. Como siempre puedes jugar, nunca se roba por gusto."],
          ["Las cartas", lista([
            "<b>★ Comodín</b>: no hace nada más.",
            "<b>⊘ Salta</b> y <b>⊘² Salta a dos</b>.",
            "<b>⇄ Invierte</b>.",
            "<b>+2</b> y <b>+4</b>: el siguiente roba y pierde el turno.",
            "<b>◎+2 Diana</b>: eliges a quién le toca robar dos.",
            "<b>⇆ Intercambio forzado</b>: cambias tu mano con la de quien elijas."
          ])]
        ]
      },
      liar: {
        nombre: "Mentiroso",
        secciones: [
          ["Dos clases de cartas", lista([
            "Las cartas normales se juegan boca arriba, como en el clásico.",
            "Las marcadas con <b>🎭</b> son de mentiroso: se juegan <b>boca abajo</b> y anuncias lo que quieras que sean (siempre algo que se pudiera jugar sobre la mesa)."
          ])],
          ["¿Te lo crees?", lista([
            "Tras una carta boca abajo, el siguiente puede decir <b>Te creo</b> (la carta vale lo anunciado), y cualquiera puede gritar <b>¡Mientes!</b>.",
            "Si era verdad, quien dudó roba 1 y la carta hace su efecto.",
            "Si era mentira, el mentiroso recupera su carta, roba 1 y pierde el turno."
          ])],
          ["El reto del mentiroso (?)", lista([
            "Quien lo juega elige un color. Todos los demás tienen que poner una carta <b>boca abajo</b> diciendo que es de ese color.",
            "Luego quien retó <b>destapa</b> las que quiera, una a una: si la carta era de ese color, el reto se acaba; si no, su dueño la recupera y roba 1. Con <b>Basta</b> deja de destapar.",
            "Las cartas que no se destapan se quedan en el descarte. Si alguien se queda sin cartas así, gana."
          ])],
          ["Sin trampas", "Cada carta boca abajo queda sellada con un hash antes de destaparse, así que no se puede cambiar después."]
        ]
      }
    }
  },
  typerace: {
    lema: "Carrera de mecanografía por Chile, de 1 a 10 corredores con el mismo texto.",
    secciones: [
      ["La carrera", lista([
        "Cada uno maneja una <b>tecla con ruedas</b>. Todos escriben <b>el mismo texto</b> y cada letra buena mueve la tuya: quien termina primero cruza la meta primero.",
        "Una luz verde da la partida. El <b>escudo</b> de arriba a la derecha dice tu puesto en vivo y el letrero verde, el de todos. Cuando pasas a alguien o te pasan, sale un aviso.",
        "Una carrera única va de punta a punta de Chile; en una copa, cada etapa es una zona distinta, siempre hacia el sur."
      ])],
      ["Escribir", lista([
        "El <b>espacio</b> cierra la palabra. Si quedó mal, <b>la escribes de nuevo</b> desde el principio: apretar teclas al azar no te hace avanzar.",
        "Mientras no la cierres puedes corregir con <b>borrar</b>.",
        "La última palabra se cierra sola en cuanto queda bien.",
        "Sin tildes, «canción» se escribe «cancion»; la ñ se queda, porque es una letra."
      ])],
      ["Los turbos", lista([
        "Las palabras en amarillo con un rayo son de <b>turbo</b>. Si escribes una <b>sin ningún error</b> te ahorras palabras del final de tu texto (quedan tachadas).",
        "Quien va <b>primero</b> ahorra 1 palabra; quien va <b>al medio</b>, 2; el <b>último</b>, 3. Así nadie queda fuera de carrera antes de tiempo.",
        "Los turbos no cambian tus ppm: la velocidad se mide solo con lo que escribiste."
      ])],
      ["La copa", lista([
        "Se corre <b>una sola carrera</b> o una copa de <b>3 o 5 etapas</b>. En la copa cada puesto da puntos: 10 al primero, y después 8, 6, 5, 4, 3, 2 y 1.",
        "Llegar <b>sin un solo error</b> suma 2 puntos más. Quien no alcanza a llegar cuando se acaba el margen se lleva 1.",
        "Entre etapas se ve la tabla general y quién subió o bajó. La siguiente parte cuando todos pulsan el botón, o sola a los 14 segundos.",
        "Gana quien junta más puntos; si empatan, quien ganó más etapas y, si siguen iguales, quien llegó mejor en la última."
      ])],
      ["Cómo se acaba una carrera", lista([
        "<b>Llega el primero y quedan 30 segundos</b>: el resto tiene ese margen para llegar.",
        "<b>Hasta que todos lleguen</b>, <b>llega el primero y se acaba</b>, o <b>con límite de tiempo</b> (de 15 s a 3 min): en estas dos últimas, a quien no llegó se le ordena por lo que avanzó.",
        "En el <b>contrarreloj</b> el texto no se acaba: gana quien llega más lejos."
      ])],
      ["Para elegir en la sala", lista([
        "El <b>idioma</b> (español o inglés), con o sin tildes, y el <b>texto</b>: palabras al azar, postales de Chile, refranes o cuentos. Frases, postales y cuentos nunca se cortan a la mitad, así que el largo es aproximado.",
        "Con un solo corredor el anfitrión pulsa <b>Empezar</b> y entrena; no cuenta para la clasificación de la sala."
      ])],
      ["Un jugador: el Viaje", lista([
        "En el Solo Club, <b>quince paradas</b> de Arica al estrecho de Magallanes. En cada una escribes su postal contra tres animales.",
        "Llegar 1.º da <b>3 estrellas</b>; 2.º, dos; 3.º, una. Con una estrella se abre la parada siguiente.",
        "Hay tres niveles, <b>Paseo, Ruta y Carrera</b>, con estrellas aparte. Tu avance queda guardado en tu cuenta."
      ])],
      ["Un jugador: libre y clasificatoria", lista([
        "La <b>carrera libre</b> usa los ajustes que quieras: los rivales corren cerca de tu promedio reciente y tu <b>fantasma</b> repite tu mejor carrera.",
        "La <b>clasificatoria</b> es con palabras al azar en inglés, sin turbos: hay <b>una tabla</b> para 10, 25, 50, 100 y 200 palabras. Se ordena por <b>ppm</b> (palabras por minuto, de cinco letras cada una) y, a igualdad, por el menor tiempo. Hace falta una <b>precisión</b> de al menos 75 %.",
        "Cada carrera viaja con su registro, se rehace para comprobarla y se rechaza si no cuadra."
      ])],
      ["Lo que no se ve", "Cada uno escribe en su navegador y manda su resultado: no hay un servidor que lo arbitre, así que es un juego entre amigos."]
    ]
  },
  basta: {
    lema: "El Bachillerato (Stop, Tutti Frutti) en línea: de 2 a 12 jugadores, gana quien sume más puntos.",
    secciones: [
      ["Los temas", lista([
        "Quien abre la sala elige de dónde salen: los <b>clásicos</b> (Nombre, Apellido, Animal, País o ciudad…), <b>al azar</b> del banco de temas, los elige <b>el anfitrión</b> o <b>cada jugador propone</b> una cantidad fija.",
        "Cuando cada uno propone, todos ven la lista mientras se arma y un tema repetido (sin contar tildes ni artículos) no entra. El anfitrión puede quitar cualquiera.",
        "Escribe un tema en la <b>nota vacía</b>, o toca una de las sugerencias de abajo: <b>💡 ideas</b>, <b>🔥 de moda</b> (lo más jugado estos días en todas las salas) o <b>📈 más usados</b>.",
        "Se juega con entre 3 y 15 temas; si quedan menos de 3, se completan con clásicos. El anfitrión pulsa <b>¡Empezar!</b>, o se arranca solo cuando se acaba el tiempo de elegir (o, si cada uno propone, cuando todos completaron los suyos)."
      ])],
      ["Escribir", lista([
        "Cada ronda sale una <b>letra</b> al azar, sin repetir. Escribe una palabra por tema que empiece con esa letra: «La Paz» vale para la L y para la P.",
        "Las respuestas se guardan solas mientras escribes. Con todos los temas llenos puedes gritar <b>📣 ¡Basta!</b>: la ronda se corta en el acto (o a los demás les quedan 3 o 10 segundos, según la sala). Si la sala va «solo con reloj», no hay ¡Basta!.",
        "La ronda también se cierra al acabarse el tiempo de la sala, o cuando todos pulsaron <b>Terminé</b>. Sin reloj, el tope es de 10 minutos."
      ])],
      ["Revisar", lista([
        "Después de cada ronda se ven todas las respuestas, tema por tema, con los puntos que llevarían. Es el momento de leerlas en voz alta.",
        "Con <b>«vota la mayoría»</b> cada uno marca ✗ en lo que no vale, y una respuesta se anula si la objeta más de la mitad de los demás. Con <b>«decide el anfitrión»</b> basta su ✗ (a sus propias respuestas las juzgan los demás). <b>«Sin objeciones»</b>: vale todo lo que empiece con la letra.",
        "Cada uno marca <b>✓ verde</b> (vale) o <b>✗ roja</b> (no vale) en cada respuesta, y bajo ella todos ven lo que votó cada jugador. Solo las ✗ cuentan para anularla.",
        "Se pasa al tema siguiente cuando todos pulsan <b>Siguiente tema</b> o se acaba su tiempo.",
        "Si la sala lo activó, cada uno da una <b>⭐</b> por ronda a la mejor respuesta de otro: suma 1 punto. Votar otra la cambia de lugar."
      ])],
      ["Puntos", lista([
        "<b>10</b> por una respuesta que nadie más puso, <b>5</b> si otro puso la misma (sin contar tildes, mayúsculas ni artículos), <b>0</b> si está vacía, no empieza con la letra o la anularon.",
        "Con el puntaje clásico, <b>20</b> si eres el único con una respuesta válida en ese tema. Con el simple, ese caso vale 10.",
        "Con el puntaje <b>por votos</b>, todas parten con el ✓ de todos y quien no está de acuerdo quita el suyo con ✗. La respuesta vale lo de siempre por la parte de ✓ que le quede: una única con 4 de 5 ✓ vale 8. Solo queda en 0 si se los quitan todos.",
        "Gana quien más sume al final. A igualdad, quien tuvo más respuestas únicas; si también empatan, es empate."
      ])],
      ["La charla del final", lista([
        "Tras la última ronda aparece el <b>podio</b> con sus premios y cómo fue cada ronda, y viene un rato para <b>leer todas las respuestas</b> ronda por ronda, ver las que nadie más pensó y comentarlas.",
        "Dura lo que eligió la sala (de 1 a 5 minutos) o hasta que todos pulsan <b>Ya leímos</b>. Después aparece el cartel final."
      ])],
      ["Chat de voz", "Arriba de la mesa está <b>🎙 Entrar a la voz</b>, el mismo chat de voz de Yemas: va de navegador a navegador y solo lo usan los jugadores de la sala. El micrófono entra abierto (se puede cambiar a «pulsar V»). Si dos redes no dejan conectar directo, ese nombre sale tachado."],
      ["Lo que no se ve", "Las respuestas viajan al registro de la partida mientras se escribe: quien abra las herramientas del navegador podría leer las de los demás antes de tiempo. Es un juego entre amigos."]
    ]
  },
  garabato: {
    lema: "Dibujar y adivinar entre amigos: de 3 a 12 jugadores y quince modalidades.",
    secciones: [
      ["Dos formas de jugar", lista([
        "<b>Con cuadernos</b>: cada jugador tiene uno. En cada paso todos trabajan a la vez, cada uno en un cuaderno distinto, y al terminar los cuadernos <b>pasan a la mano siguiente</b>. Solo ves <b>lo último</b> del que te llega, nunca lo anterior.",
        "<b>En vivo</b>: por turnos, uno dibuja a la vista de todos y los demás escriben qué es.",
        "Quien abre la sala elige la <b>modalidad</b> y el tiempo para dibujar (45 s a 3 min). Escribir y adivinar tienen 40 s."
      ])],
      ["El taller de dibujo", lista([
        "<b>Pinceles</b>: lápiz, pluma, marcador, crayón, aerosol y neón. <b>Figuras</b>: línea, flecha, rectángulo, elipse, triángulo, estrella y corazón, vacías o llenas. Además goma, balde, gotero y simetría.",
        "24 colores, cinco tonos de cada uno y uno a elección. El grosor se cambia con la barra o con la rueda del ratón sobre la hoja.",
        "En el celular, <b>dos dedos</b> acercan y mueven la hoja. En el computador cada herramienta tiene su tecla (sale al dejar el puntero encima); Ctrl+Z deshace y Ctrl+Y rehace.",
        "Un dibujo tiene un límite de <b>tinta</b>: la barra aparece cuando queda poca. Si se acaba, deshaz algo para seguir.",
        "Pulsa <b>¡Listo!</b> cuando termines; puedes seguir y <b>actualizarlo</b> mientras quede tiempo. Si se acaba el reloj, <b>se manda solo</b> lo que tengas. Cuando todos terminaron, el cuaderno pasa sin esperar."
      ])],
      ["Abrir los cuadernos", lista([
        "Al final los cuadernos se abren <b>de uno en uno</b>: cada dibujo se vuelve a dibujar solo y cada frase se escribe letra por letra. Si más de la mitad pulsa <b>Mostrar todo ya</b>, se ve entero de inmediato.",
        "Cuando se ve todo, cada uno le da <b>❤</b> a su parte favorita de ese cuaderno (no vale la propia) o pasa. Hay 20 segundos.",
        "Cada ❤ es un punto para quien hizo esa parte. <b>Gana quien junta más</b>; si hay empate arriba, es empate."
      ])],
      ["Guardar y compartir", "En la pantalla final, <b>Compartir animado</b> crea un GIF del cuaderno, con los dibujos haciéndose, y <b>Guardar como imagen</b> lo deja en una lámina. Cada dibujo suelto se baja con ⬇."],
      ["Lo que no se ve", "Los dibujos y las palabras viajan en el registro de la partida: quien abra las herramientas del navegador podría verlos antes de tiempo. Es un juego de risa entre amigos, no de apuestas."]
    ],
    modos: {
      clasico: {
        nombre: "Clásico",
        secciones: [["Cómo va", "El primer paso es <b>escribir</b> una frase. Después se turnan <b>dibujar</b> la frase que llega y <b>adivinar</b> el dibujo que llega, hasta que cada cuaderno pasó por todos."]]
      },
      vivo: {
        nombre: "En vivo",
        secciones: [["Cómo va", lista(["Por turnos, uno elige entre tres palabras (fácil, media o difícil) y la dibuja. Los demás ven aparecer el dibujo y <b>escriben qué es</b> cuantas veces quieran.", "La palabra sale en rayas y se van destapando algunas letras. Las tildes y las mayúsculas no importan, y si te falta muy poco el juego te avisa: <b>¡casi!</b>", "El turno termina cuando acertaron todos o se acaba el tiempo."])], ["Los puntos", lista(["Quien acierta gana de 40 a 100 puntos, más mientras más rápido. El primero suma 15 extra y el segundo 8. Con una palabra difícil, 10 más.", "Quien dibuja gana el <b>promedio</b> de lo que sacó la mesa: conviene que se entienda para todos.", "Cada uno dibuja las veces que eligió la sala (1 a 3). Gana quien suma más."])]]
      },
      retratos: {
        nombre: "Retratos",
        secciones: [["Cómo va", lista(["A cada uno le toca <b>dibujar a otro jugador</b> de la mesa, con el doble de tiempo.", "Después todos los retratos salen juntos en una galería y cada uno le da ❤ al mejor (no vale el propio)."])]]
      },
      linea: {
        nombre: "De un trazo",
        secciones: [["Cómo va", "El clásico, pero cada dibujo se hace de <b>una sola línea</b>: si levantas el lápiz, se acabó. Puedes deshacer y empezar otra vez."]]
      },
      tres: {
        nombre: "Tres colores",
        secciones: [["Cómo va", "El clásico, pero en cada dibujo te tocan <b>tres colores al azar</b> y nada más."]]
      },
      espejo: {
        nombre: "Espejo",
        secciones: [["Cómo va", "El clásico, pero la hoja es un <b>espejo</b>: lo que dibujas de un lado aparece también en el otro."]]
      },
      frase: {
        nombre: "Frase sorpresa",
        secciones: [["Cómo va", "La primera frase de cada cuaderno la pone el juego, distinta para cada uno: todos empiezan <b>dibujando</b>. Después se alternan adivinar y dibujar."]]
      },
      alreves: {
        nombre: "Al revés",
        secciones: [["Cómo va", "Se empieza con un <b>dibujo libre</b>, lo que quieras. El siguiente adivina qué es, el otro dibuja esa respuesta, y así."]]
      },
      ciegas: {
        nombre: "A ciegas",
        secciones: [["Cómo va", "Igual que el clásico, pero mientras dibujas <b>no ves tus trazos</b>: solo el cursor. Lo vas a ver recién cuando se abra el cuaderno."]]
      },
      memoria: {
        nombre: "De memoria",
        secciones: [["Cómo va", lista(["El primero dibuja una frase que pone el juego. Cada uno de los siguientes ve el dibujo anterior <b>8 segundos</b>, desaparece, y tiene que <b>copiarlo de memoria</b>.", "No hay frases en el camino: al final se ve cómo el dibujo se fue transformando."])]]
      },
      capas: {
        nombre: "Entre todos",
        secciones: [["Cómo va", lista(["El primero escribe un <b>tema</b>. Desde ahí, cada uno recibe el dibujo como va y le <b>agrega algo encima</b>. Lo de los demás no se puede borrar: la goma solo borra lo tuyo.", "El cuaderno termina siendo un dibujo hecho entre todos, y al abrirlo se ve cómo fue creciendo."])]]
      },
      animacion: {
        nombre: "Animación",
        secciones: [["Cómo va", lista(["Cada uno dibuja <b>un cuadro</b> de una película. Debajo se ve tenue el cuadro anterior (papel cebolla) para seguir el movimiento.", "Al abrir el cuaderno los cuadros se reproducen en bucle, como una animación."])]]
      },
      cuento: {
        nombre: "Cuento encadenado",
        secciones: [["Cómo va", "No se dibuja: cada uno escribe <b>una línea</b> de un cuento viendo <b>solo la línea anterior</b>. Al final se lee el cuento entero."]]
      },
      obra: {
        nombre: "Obra maestra",
        secciones: [["Cómo va", lista(["Un solo paso: cada uno dibuja una frase que pone el juego, con <b>el doble de tiempo</b>.", "Después todas las obras salen juntas en una galería y cada uno le da ❤ a la mejor (no vale la propia)."])]]
      },
      relampago: {
        nombre: "Relámpago",
        secciones: [["Cómo va", "El clásico a toda velocidad: <b>25 segundos</b> para dibujar y <b>15</b> para escribir o adivinar."]]
      }
    }
  },
  memazo: {
    lema: "Memes con amigos: de 2 a 10 jugadores, gana quien saque más risas.",
    secciones: [
      ["Las plantillas", lista([
        "Quien abre la sala elige de dónde salen: <b>plantillas reales</b> (los memes más usados de Imgflip), <b>GIFs</b> (de GIPHY) o los <b>dibujos de la casa</b>.",
        "Con plantillas reales o GIFs puedes <b>buscar</b> la que quieras, o pedir <b>otras tres</b>. Como esas imágenes no traen sitio para el texto, cada texto se <b>arrastra</b> sobre la imagen y se agranda desde su esquina; puedes poner de uno a cinco.",
        "Si el servicio de afuera no responde, te tocan dibujos de la casa y la partida sigue igual."
      ])],
      ["Escribir", lista([
        "En cada ronda te tocan <b>tres plantillas</b> al azar (son distintas para cada uno). Eliges una y le escribes sus textos: cada dibujo de la casa tiene de uno a cuatro.",
        "Tienes el tiempo de la sala (60, 90 o 120 s). Puedes mandar tu meme y <b>corregirlo</b> mientras quede reloj: vale el último que mandaste. Si se acaba el tiempo sin que pulses ¡Listo!, <b>se manda solo</b> lo último que escribiste.",
        "La etapa termina cuando todos mandaron el suyo o se acaba el tiempo. Quien no mandó nada se queda sin meme en esa ronda."
      ])],
      ["Calificar", lista([
        "Los memes salen <b>de uno en uno</b> y sin nombre. Cada uno le pone una nota: <b>🍅 1</b>, <b>😐 2</b>, <b>🙂 3</b>, <b>😂 4</b> o <b>🔥 5</b>.",
        "El autor no califica el suyo (y nadie sabe quién es). Hay 20 segundos por meme; la primera nota de cada uno es la que vale.",
        "Cuando todos calificaron, o se acabó el tiempo, se revela de quién era y cuánto sumó: todas sus notas van a su autor."
      ])],
      ["Ganar", lista([
        "Después de cada ronda se enseña el podio de la ronda. La partida dura 3, 5 o 7 rondas, según la sala.",
        "Gana quien más puntos sumó con sus memes. A igualdad, gana quien recibió más 🔥; si también empatan, es empate.",
        "Al final queda la galería con todos los memes de la partida."
      ])],
      ["Lo que no se ve", "La pantalla no dice quién falta por calificar, porque el que no califica es el autor. El registro de la partida sí lleva quién escribió cada meme: quien abra las herramientas del navegador lo puede ver. Es un juego entre amigos."]
    ]
  },
  topo: {
    lema: "Deducción social en tiempo real: de 4 a 10 champis cuidan la Huerta de Abajo a oscuras, con uno o dos topos disfrazados entre ellos.",
    secciones: [
      ["Los papeles", lista([
        "Al empezar, cada pantalla recibe una carta en secreto: <b>🍄 champi</b> o <b>🕳️ topo</b>. Hay un topo; con siete o más, si la sala lo pidió, dos. Ni los topos saben quién es el otro.",
        "Nadie reparte: las cartas se barajan con un candado de cada uno (póquer mental), así que ni quien abrió la sala sabe quién es el topo.",
        "Cada uno tiene tareas (4, 6 u 8, según la sala) en estaciones del mapa, marcadas con una <b>!</b> amarilla; una flecha alrededor de tu champi y la tarjeta de arriba te dicen cuál queda más cerca y a cuántos metros. Hay tareas <b>cortas</b>, una <b>común</b> que tienen todos y tareas <b>largas</b> de dos pasos en salas distintas. Cada estación tiene su propio minijuego (conectar raíces, revolver la sopa, atrapar luciérnagas, coser la mochila…): se juegan con el dedo, el ratón o las flechas y Espacio. Las del topo son falsas: solo sirven para fingir.",
        "Cada color es un champi de otra especie (matamoscas, gorro de mago, morilla…), para reconocerse también por la silueta. Con <b>1–4</b> (o el botón Gestos) saludas, bailas, acusas o lloras; no cambia nada del juego."
      ])],
      ["Moverse y ver", lista([
        "Se camina con <b>WASD</b> o las <b>flechas</b>; en el celular, con el joystick que aparece al tocar la mitad izquierda de la pantalla.",
        "Tu linterna alumbra unas seis casillas a la redonda (la sala puede darte más o menos vista) y <b>las paredes tapan la vista</b>: solo ves a quien tienes cerca y sin muro en medio. Lo que ya recorriste queda en penumbra, sin la gente. El topo ve un poco más lejos.",
        "<b>E</b> (o Espacio) usa lo que tengas al lado: una tarea, el botón de emergencia, un panel. <b>M</b> abre el mapa con tus tareas.", "En la <b>Raíz Vigía</b> puedes mirar las cuatro cámaras de la huerta. Mientras alguien mira, las cámaras encienden una luz roja que todos ven."
      ])],
      ["Cómo gana cada uno", lista([
        "<b>Los champis</b>: si se completan todas las tareas de la huerta (la barra de arriba), o si expulsan a todos los topos.",
        "<b>Los topos</b>: si igualan en número a los champis vivos, o si el <b>frasco de luciérnagas</b> se apaga."
      ])],
      ["El topo", lista([
        "<b>Atacar (Q)</b>: a alguien que tenga casi pegado y a la vista. Cae al momento y deja un cuerpo. Después hay que esperar para volver a atacar (15, 22 o 30 segundos, según la sala; y unos 12 al empezar y tras cada reunión).",
        "Si ataca al otro topo, no cae: los dos acaban de descubrirse.",
        "<b>Túneles 🕳</b>: con E se mete en una madriguera y con ◀ ▶ salta a otra de la misma red. Mientras está dentro no se le ve, pero quien lo vea entrar o salir lo sabrá.",
        "<b>Sabotear (F)</b>, uno a la vez: un <b>apagón</b> (los champis casi no ven hasta que alguien arregle el interruptor de las luciérnagas); <b>apagar el frasco</b> (hay 40 segundos para que dos personas distintas bombeen luz a la vez, una en el Frasco y otra en el Pozo; si no, ganan los topos); <b>cortar la radio</b> (nadie ve su lista de tareas ni la barra hasta que alguien la sintonice); o un <b>derrumbe</b> que tapa una puerta durante 25 segundos (o hasta que alguien la abra cavando). Tarda unos segundos en notarse y hay que esperar entre un sabotaje y otro."
      ])],
      ["Caer", "Quien cae se vuelve <b>fantasma 👻</b>: atraviesa las paredes y lo ve todo. Un champi fantasma puede seguir haciendo sus tareas (y suman) y un topo fantasma puede seguir saboteando, pero los fantasmas <b>no votan ni hablan</b> en el chat."],
      ["Reuniones y votos", lista([
        "Hay reunión cuando alguien <b>reporta un cuerpo (R)</b> que tenga cerca o pulsa el <b>botón de emergencia</b> de La Gran Sopa (uno por persona y partida, no mientras se apaga el frasco).",
        "Todos vuelven a la mesa: se ven los retratos de todos, quién llamó, dónde estaba el cuerpo y quién cayó desde la última reunión. Se habla por escrito (y, si quieren, por voz); tras 15 segundos de discusión, cada vivo vota a alguien o <b>salta</b> (30, 60 o 90 segundos, según la sala). Al votar, tu retrato dice «votó» pero no a quién. La votación termina cuando han votado todos o se acaba el tiempo.",
        "Se expulsa a quien saque más votos que nadie y que «saltar». Un empate no expulsa. En el recuento cada voto cae como una ficha del color de quien votó.",
        "Al expulsado se lo traga la Lombriz Ascensor. Si la sala confirma expulsiones (lo normal), su pantalla revela su semilla y todos ven si era topo; si no, se sabe al final."
      ])],
      ["Lo que no se ve, y lo que sí", "Las posiciones viajan de navegador a navegador. Un ataque va directo del topo a su víctima y es ella quien escribe que cayó, con el nombre de quien la atacó sellado; las tareas hechas y los sabotajes se suman en un <b>censo secreto</b> cada pocos segundos, del que solo se publica el total. Así nadie lee en la base quién es el topo. Lo que no se puede comprobar a media partida (que el ataque fuera de cerca, que la tarea se hiciera) se comprueba al acabar: cada pantalla revela su semilla, la partida se rehace entera y se señala a quien hizo trampa. La niebla es de la pantalla: quien abra las herramientas del navegador puede ver dónde está cada uno."],
      ["El sonido", "Se oye lo que se ve: los pasos, los túneles y los gestos de quien tienes delante, más bajito cuanto más lejos. <b>Lo que pasa en la oscuridad no suena</b>, así que nadie delata al topo por el oído. Al apagarse el frasco la alarma se acelera en los últimos segundos. 🔊 lo silencia todo y ♪ cambia o apaga la música. La música de la reunión y la del final de los topos se crearon en colaboración con ElevenLabs (Eleven Music), y varios efectos también son de ElevenLabs (elevenlabs.io)."]
    ]
  },
  spicy: {
    lema: "Faroles picantes: de 2 a 6 jugadores, gana quien consiga dos trofeos.",
    secciones: [
      ["Las cartas", lista([
        "Números del 1 al 10 en tres especias: <b>🌶 ají</b>, <b>🍃 wasabi</b> y <b>⚫ pimienta</b>.",
        "<b>Comodín de especia</b>: vale por cualquier especia, pero no tiene número. <b>Comodín de número</b>: vale por cualquier número, pero no tiene especia.",
        "Cada uno empieza con 6 cartas."
      ])],
      ["Tu turno", lista([
        "Juegas una carta <b>boca abajo</b> y dices qué es. Puede ser mentira.",
        "Con la pila vacía abres con un 1, 2 o 3 de la especia que quieras. Después hay que decir la <b>misma especia</b> y un número <b>mayor</b>; sobre un 10 se vuelve a empezar del 1 al 3 en esa especia.",
        "Si no quieres o no puedes, <b>pasas</b>: robas una carta y sigue el siguiente."
      ])],
      ["Dudar", lista([
        "Cualquiera puede dudar de la última carta, del <b>número</b> o de la <b>especia</b> (no de las dos).",
        "Se destapa sola. Si mentía, quien dudó se lleva la pila: un punto por carta. Si era verdad, se la lleva quien la jugó y quien dudó roba dos.",
        "Dudar de lo que un comodín no tiene (el número de un comodín de especia, por ejemplo) es acertar siempre."
      ])],
      ["Trofeos y final", lista([
        "Si juegas tu última carta y nadie la desmiente, ganas un <b>trofeo</b> 🏆 y robas 6 nuevas. <b>Dos trofeos</b> ganan la partida.",
        "El mazo tiene un <b>Fin del Mundo</b>: después del reparto se cuentan las cartas robadas y, al llegar al límite de la mesa (30 con dos, 5 más por cada jugador), la partida se acaba.",
        "Entonces gana quien más puntos tenga: cartas ganadas + 10 por trofeo − cartas en la mano."
      ])],
      ["Sin trampas", "Cada uno roba de un mazo propio que solo su navegador conoce, y cada carta jugada queda sellada con un hash: nadie puede cambiarla después ni ver la mano de otro. Al final todos revelan su semilla y la mesa comprueba cada carta; a quien mintió se le marca en rojo."]
    ]
  },
  /* Mario Kart Wii: una sola pestaña. Lo que pasa en la sala del sitio (vestíbulo, modos, llegar tarde, cortes);
     las carreras en sí son las del juego (Retro Rewind), así que el manual no las repite. */
  mkw: {
    lema: "Mario Kart Wii con Retro Rewind, entero en tu navegador: copas de hasta 12 amigos, y la CPU completa la parrilla.",
    secciones: [
      ["Cómo se juega", pasos([
        "Abre una sala de <b>Mario Kart Wii</b> en <b>Modo copa</b> (una copa del juego: sus 4 carreras, con puntos) o <b>Modo playlist</b> (una lista de pistas que arma el anfitrión, con las sugerencias de todos) y pasa el enlace. Quien la abre es el <b>anfitrión</b> (👑).",
        "En el vestíbulo el anfitrión elige la <b>cilindrada</b> y el <b>nivel de la CPU</b> (Fácil, Normal, Difícil, Máximo, Intenso o Imposible; Máximo por omisión: Intenso e Imposible son injustos a propósito) y aprieta <b>¡A correr!</b>; la copa o la lista se eligen en el juego. Caben 12 pilotos, como en Mario Kart en línea: si son menos, la CPU completa los 12 lugares.",
        "Cada uno carga el juego (la primera vez tarda; después sale de tu computador). En la copa, el anfitrión <b>elige las pistas</b> con el selector (fotos, logos y planos de cada pista).",
        "Después, cada uno elige <b>personaje y vehículo</b> en las pantallas del juego (45 s; a quien no alcanza se le pone uno).",
        "Todos corren <b>la misma carrera</b> y empiezan al mismo tiempo: si alguien todavía carga, los demás lo esperan. Al final la tabla de la copa queda en el vestíbulo."
      ])],
      ["Llegar tarde y salir", lista([
        "Quien entra con la copa andando <b>se suma</b>: carga el juego, elige personaje en el descanso y corre desde la <b>carrera siguiente</b> (empieza con 0 puntos). Caben 12.",
        "Si a alguien se le corta la conexión, la carrera sigue sin él (al empezar cada carrera se lo espera unos segundos más) y vuelve en la siguiente; lo mismo si recarga la página.",
        "Si el anfitrión se va, el puesto pasa al siguiente y la copa sigue.",
        "Cada carrera termina 30 s después de que llega el primero (a los que faltan el juego les da un tiempo), o a los 5 minutos."
      ])],
      ["Controles", tabla([
        ["Teclado", "Las teclas del juego (se cambian en <b>Opciones</b> dentro de la página del juego)."],
        ["Mandos", "Cualquier mando del computador, varios a la vez, también el de Switch."],
        ["Celular", "Un mando en pantalla: cada botón se mueve, se agranda o se esconde, y se pueden agregar «Mirar atrás», Z o la cruz (en <b>Controles → Celular</b> de la página del juego). También se puede dirigir inclinando el teléfono, como un volante. Se juega mejor acostado y con pantalla completa."]
      ])],
      ["Tu VR", "La sala muestra el <b>VR</b> de cada piloto (guardado en tu cuenta; empieza en 5000). Cada carrera lo mueve con tu puesto entre los 12: ganarle a alguien de tu mismo VR da +13 (más si tenía más VR, menos si tenía menos) y perder resta lo mismo; la CPU también cuenta, con menos peso y con un VR fijo según su nivel. Contra <b>Intenso</b> e <b>Imposible</b>, que nadie puede ganar, la CPU no da ni quita VR: gana quien le ganó a más CPU que los otros humanos. Si te vas a mitad de carrera (o no tocas nada 30 s al empezar) pierdes contra todos, y nadie gana VR por ti. Solo, sin otro humano, el VR no se mueve."],
      ["Qué hace falta", "Chrome o Edge en el computador, o Chrome en Android (el juego usa WebGPU; en el iPhone no funciona). En un teléfono justo puede ir lento: en <b>Avanzado → Gráficos</b> baja la resolución de salida. Es privado: solo para los amigos de la lista."]
    ]
  },
  /* BT3: tres pestañas (duelo, torneo y un jugador); la sala abre la de su formato (modoReglas en juegos-main.js:
     cupo 2 = duelo). Lo común va detrás: qué hace falta, los personajes prohibidos, mirar y qué hacer si algo falla. */
  bt3: {
    lema: "El Budokai Tenkaichi 3 de PS2, entero en tu navegador. Pelea contra la CPU, o contra tus amigos en duelo o en torneo.",
    modos: {
      duelo: {
        nombre: "Duelo",
        secciones: [
          ["Cómo se juega", pasos([
            "Abre una sala con <b>Formato: Duelo</b> y pásale el enlace a tu amigo. Cuando entra, aparecen los dos frente a frente.",
            "Cada uno espera su <b>● Disco listo</b> (el juego se carga solo la primera vez; después sale de tu computador o celular).",
            "El <b>anfitrión</b> (👑, el jugador 1) elige las reglas y aprieta <b>¡A pelear!</b>. Cualquiera de los dos puede cambiarlo con <b>Hacer anfitrión</b>, en la tarjeta del J2.",
            "Eligen personaje y escenario en el juego, y a pelear. Al K.O. el juego anota solo quién ganó: se ve entera la celebración y, cuando sale el menú de resultados, vuelven los dos a la sala con el marcador al día."
          ])],
          ["Las reglas de la pelea", tabla([
            ["Batalla", "<b>Single</b> (uno contra uno), <b>Team 3 vs 3</b>, <b>Team</b> (hasta 5 por lado) o <b>DP</b> de 10, 15 o 20 puntos (cada personaje cuesta puntos)."],
            ["Tiempo por round", "60, 90, 180 o 240 segundos, o <b>sin límite</b>."],
            ["Personajes", "<b>Todos</b>, <b>No OP</b>, <b>Sólo malos</b> o <b>Sólo gigantes</b> (abajo, «Personajes prohibidos»)."]
          ])],
          ["Revancha y marcador", lista([
            "Después de cada pelea, <b>🔁 Pedir revancha</b>: cuando el otro acepta, empieza sola con las mismas reglas apenas carguen los dos discos.",
            "El marcador cuenta las peleas ganadas de cada uno en esta sala (y los empates aparte). Por ejemplo: <i>Ana 2 – 1 Beto</i>."
          ])]
        ]
      },
      torneo: {
        nombre: "Torneo",
        secciones: [
          ["Armar el torneo", pasos([
            "Abre una sala con <b>Formato: Torneo</b> (hasta 4 o hasta 8) y pasa el enlace. Quien la abre <b>organiza</b> (👑): pone las reglas y arma la llave.",
            "¿Faltan amigos? <b>＋ Agregar una CPU</b> o <b>Rellenar con CPU</b>, cada una con su nivel (del 1, muy fácil, al 5, muy difícil). Un lugar que queda vacío le da el pase directo a su rival.",
            "La llave se ve entera desde el principio, como pirámide. El organizador <b>arrastra</b> a un peleador sobre otro de la primera ronda para cambiarlos (en pantalla táctil: toca uno y después el otro), o sortea de nuevo con <b>🔀 Mezclar</b>.",
            "Con al menos 3 (contando las CPU), <b>¡Empezar torneo!</b>. Desde ahí ya no entra nadie más."
          ])],
          ["Durante el torneo", lista([
            "Las peleas van de a una; la que sigue sale marcada <b>SIGUIENTE</b> en la llave. Cuando los dos tienen su disco listo, cualquiera de los dos (o el organizador) aprieta <b>¡A pelear!</b>.",
            "Contra una CPU se pelea en el computador del humano. Una pelea entre dos CPU se decide sola, sin jugarse: al azar, con ventaja para la de más nivel.",
            "Al K.O. el juego de los dos anota solo al ganador, que sube en la llave. Si los dos juegos no dicen lo mismo, decide el organizador. Un <b>empate se vuelve a pelear</b>.",
            "Los demás miran mientras tanto: <b>📺 Ver la pelea en vivo</b>.",
            "Gana el torneo quien gana la final: se lleva la copa 🏆 y la corona 👑."
          ])],
          ["El organizador", lista([
            "Puede <b>🏆 Dar la victoria</b> de la pelea actual (alguien no volvió, el juego se colgó): se aprieta dos veces, para no hacerlo sin querer.",
            "Puede <b>sacar a un jugador</b> del torneo: pierde sus peleas y queda mirando. Quien se va de la sala también pierde las suyas."
          ])]
        ]
      },
      solo: {
        nombre: "Un jugador",
        secciones: [
          ["Los modos", lista([
            "En la ficha <b>Tenkaichi 3 · un jugador</b>, columna <b>Elige el modo</b>: <b>Entrenamiento</b>, <b>Contra la CPU</b>, <b>Duelo</b> o <b>Torneo</b>. Los dos últimos abren una sala en línea (las otras pestañas de este manual).",
            "<b>Entrenamiento</b>: las lecciones del juego y la práctica libre, para aprender los combos.",
            "<b>Contra la CPU</b>: eliges la dificultad (del 1, muy fácil, al 5, muy difícil), la batalla y el tiempo por round, y aprietas <b>Jugar</b>: el juego entra directo a la pelea.",
            "<b>← Modos</b>, en la barra de arriba, vuelve al menú (se aprieta dos veces, para no perder la pelea sin querer)."
          ])]
        ]
      }
    },
    secciones: [
      ["Lo que necesitas", lista([
        "Un computador con <b>Chrome</b> o <b>Edge</b>, o un celular <b>Android</b> con <b>Chrome</b>. En el <b>iPhone</b> (y en Safari) no funciona: le falta lo que el juego necesita para correr en el navegador.",
        "<b>En el celular</b>: aparecen los botones del mando en la pantalla (el botón <b>Hide</b> los esconde). El <b>☰</b> de arriba al centro abre el menú: <b>⛶</b> entra o sale de la pantalla completa (el primer toque la pone sola) y <b>🎮</b> cambia el tamaño y la opacidad de los botones. Si no se oye, toca <b>🔊 Activar el sonido</b>. La primera vez se bajan unos 270 MB: mejor con wifi. En un celular sencillo puede andar lento.",
        "<b>El disco</b>: si estás en la lista de amigos, se carga solo. Si no, tu propia imagen del disco, versión <b>USA</b> (SLUS-21678): se lee solo en tu navegador y la página la recuerda.",
        "<b>Teclado, mando o los botones táctiles</b> (mando PS4, PS5 o Xbox, por cable o Bluetooth, también en el celular). <b>Ajustes</b> (o F1) → <b>Controls</b>: qué mando usa cada jugador y qué hace cada botón.",
        "<b>🎲 Aleatorio</b>: en la selección de personajes, <b>R3</b> (o la tecla <b>R</b>; la cambias con <b>⌨</b> en la barra de arriba) lleva el cursor a un personaje al azar, respetando la regla de la sala. Confirma con ✕ o vuelve a tirar.",
        "El juego va a <b>30 cuadros por segundo</b>, como la consola. En <b>Ajustes</b> (F1) → Video → <b>Smooth motion</b> puedes pedir 60 (o más): dibuja imágenes intermedias, pero la pelea se calcula a 30 igual, así que en línea da lo mismo que tu rival tenga otra opción. Si tu computador no alcanza, baja solo la calidad de la imagen, nunca los cuadros."
      ])],
      ["Música de pelea", "Por defecto suena la <b>música del juego</b>. Con el <b>♪</b> de la barra de arriba puedes poner <b>«chinchonchin»</b>, de la biblioteca de PRO HERO, en las peleas (los golpes, las voces y el escenario suenan igual). Cada uno elige la suya, y no cambia nada de la pelea. La canción se baja una vez, al empezar tu primera pelea con ella (si ya la jugaste en PRO HERO, no se baja de nuevo)."],
      ["Personajes prohibidos", lista([
        "En duelo y torneo, quien pone las reglas puede limitar los personajes con la tier list competitiva. Cada regla dice qué tiers <b>se pueden</b>: <b>No OP</b> solo A, B, C y D (fuera BROLY, S++, S+, S y los gigantes); <b>Sólo malos</b> solo C y D; <b>Sólo gigantes</b> solo N/C (los Grandes Simios, Hirudegarn, Janemba gigante…). Un personaje que la lista no nombra queda fuera.",
        "Cada transformación cuenta aparte: Goku (fin) puede estar permitido y su Super Saiyan 3 no. Tampoco se puede transformar ni fusionar en un vetado en plena pelea.",
        "En la selección, los vetados salen <b>con candado</b>: el cursor se los salta y el aleatorio nunca los saca. En la sala, con una regla puesta, <b>📋 Ver la tier list</b> muestra los tiers con sus colores y quién queda con candado."
      ])],
      ["Si algo falla", tabla([
        ["La pelea se colgó", "En el duelo, <b>Volver al vestíbulo</b>; en el torneo, <b>← Cortar la pelea y volver a la llave</b>. Se puede volver a empezar."],
        ["Se cortó la conexión", "La pelea vuelve a empezar sola apenas carguen los dos discos."],
        ["No se anotó el ganador", "El anfitrión u organizador aprieta <b>🏆 Dar la victoria</b> y elige quién ganó."],
        ["«Su red no deja una conexión directa»", "Algunas redes (datos del celular, oficinas) bloquean la conexión entre computadores. Prueben otra red."]
      ])],
      ["Ganar", "Estas salas no suman a la clasificación del sitio. Sí dan logros: la primera pelea, de anfitrión, de visita, revanchas, Team Battle, DP Battle, sin reloj, de 60 segundos…"]
    ]
  },
  haxball: {
    lema: "Fútbol de discos visto desde arriba: rojo contra azul, de 1 contra 1 hasta 4 contra 4.",
    secciones: [
      ["Controles", lista([
        "<b>Shift</b> es el sprint: corres más rápido mientras dure la barra bajo tu nombre. Cada vez que paras de correr hay 1,5 segundos de espera y después recarga.",
        "Las teclas se cambian con <b>⌨ Teclas</b> en el menú del juego, y ahí mismo eliges tu nombre y tu dorsal (hasta dos caracteres: un número, un emoji o letras).",
        "<b>WASD</b> o flechas para moverte; <b>Espacio</b> o <b>X</b> para patear. Mientras mantienes la patada tu disco se marca con un borde blanco, y la pelota sale disparada si la tocas.",
        "Correr contra la pelota también la empuja, pero mucho menos que una patada."
      ])],
      ["Equipos", lista([
        "Antes del partido la sala muestra tres columnas: <b>Rojo</b>, <b>Sin equipo</b> y <b>Azul</b>. Cada uno se une al equipo que quiera; quien abrió la sala puede mover a cualquiera, repartir con <b>Auto</b> o <b>Al azar</b>, ponerle nombre a cada equipo (✎) y empezar cuando haya al menos uno por lado.",
        "Quien queda sin equipo mira el partido en directo.",
        "El líder (👑) también elige goles, tiempo, cancha y sprint en el vestíbulo, puede pasarle el mando a otro y, desde ✎ Ficha, cortar el partido para volver al vestíbulo. Si abandona, manda el segundo que entró.",
        "El rojo ataca el arco de la <b>derecha</b> y el azul el de la izquierda."
      ])],
      ["El saque", lista([
        "Al empezar y después de cada gol todos vuelven a su mitad. Saca el equipo que recibió el gol (el primero lo saca el rojo).",
        "Hasta que alguien toque la pelota, nadie puede cruzar a la mitad rival, y solo el equipo que saca puede entrar al círculo central."
      ])],
      ["Ganar", lista([
        "Gana el primer equipo en llegar a la meta: <b>3</b>, <b>5</b> o <b>7</b> goles, elegida al abrir la sala.",
        "Con <b>tiempo límite</b> (3, 5 o 10 minutos), al acabarse gana el que va arriba. Si van empatados empieza el <b>gol de oro</b>: el próximo gol gana. El reloj solo corre con la pelota en juego.",
        "Después de un gol todos vuelven a su mitad y saca el equipo que lo recibió: el que anotó no puede tocar la pelota hasta que el rival la mueva.",
        "El gol cuenta para el último del equipo que lo marcó en tocar la pelota; un gol en contra suma al rival, pero no tiene autor.",
        "Si un equipo se queda sin nadie, gana el otro."
      ])],
      ["Canchas", lista([
        "<b>Clásica</b>: la de siempre, en pasto.",
        "<b>Futsal</b>: piso gris, arcos más angostos y una pelota más chica y liviana que sale más rápido al patearla.",
        "<b>Futsal grande</b>: el mismo futsal en una cancha más grande que la pantalla; la cámara te sigue."
      ])],
      ["Sin servidor", "Los discos van de navegador a navegador. La pelota la mueve un jugador, el que dirige, y si se va la toma el siguiente. Al registro de la sala solo van los goles, numerados: un gol repetido o fuera de orden no cuenta. Es el mismo límite honesto del resto de los juegos."],
      ["Para practicar", "El juego suelto (<code>juegos/haxball/</code>) se juega contra bots, de 1 contra 1 a 3 contra 3 y en tres niveles."],
      ["Dos en un teclado", lista([
        "En la práctica pueden jugar dos personas en el mismo computador: <b>uno contra otro</b> o <b>juntos</b> contra los bots.",
        "<b>J1</b> se mueve con <b>WASD</b> y patea con <b>Espacio</b>; <b>J2</b> se mueve con las <b>flechas</b> y patea con <b>Enter</b> o <b>P</b>. El sprint es <b>Shift izquierdo</b> para J1 y <b>Shift derecho</b> para J2. La pausa queda en <b>Esc</b>."
      ])]
    ]
  },
  pinta: {
    lema: "Pillarse por los techos, en primera persona y moviéndote con las manos. De 2 a 10 titíes; uno parte con la pintura.",
    secciones: [
      ["Moverse", lista([
        "<b>WASD</b> corre y <b>Espacio</b> salta; pegado a un muro, Espacio rebota.",
        "<b>Clic izquierdo</b> y <b>clic derecho</b> (o <b>Q</b> y <b>E</b>) son tus dos manos. Mira algo cercano y mantén: la mano se agarra y te lleva hacia ella. Suelta y sales lanzado hacia donde miras.",
        "Alternar las manos trepa cualquier muro. Contra el suelo, los manotazos corren más que tus patas.",
        "Una mano aguanta agarrada poco más de dos segundos; después resbala.",
        "<b>En el celular</b>: palanca a la izquierda, arrastra a la derecha para mirar y un botón por mano. <b>Con mando</b>: los gatillos son las manos."
      ])],
      ["La mancha", lista([
        "Quien parte con pintura espera cinco segundos. A quien toque queda pintado y ayuda a pintar al resto.",
        "Pintar a alguien da <b>2 puntos</b>. Cada vez que pintan a otro, los que siguen limpios suman <b>1</b>. Llegar limpio al final de la ronda da <b>3</b>."
      ])],
      ["La lleva", lista([
        "Solo hay un pintado. Al tocar a otro le pasa la pintura, y quien se libró queda a salvo 2,5 segundos.",
        "Pasarla da <b>1 punto</b>. Cuando se acaba el tiempo suman <b>3</b> todos menos quien la lleva."
      ])],
      ["Pistas", lista([
        "Las manos con pintura dejan huellas en muros y suelo: dicen por dónde anduvo.",
        "Un latido, y los bordes teñidos, avisan que la pintura está cerca."
      ])],
      ["Realidad virtual", "Con un visor (Quest y otros) aparece «Entrar en VR» al abrir el juego en su navegador. Ahí las manos son las tuyas: empújate del suelo y de los muros para avanzar, y suelta rápido para saltar. La palanca derecha gira la vista. Despeja el espacio a tu alrededor antes de jugar."],
      ["Ganar", "Se juegan las rondas elegidas y cada una parte pintando otro. Gana quien junte más puntos; si dos quedan arriba iguales, es empate."],
      ["Sin servidor", "Los titíes van de navegador a navegador, y cada uno avisa a quién tocó. Al registro de la sala solo van los toques y el fin de cada ronda."]
    ]
  },
  boxhead: {
    lema: "Acción vista desde arriba: zombis, diablos, rachas que dan armas y un multiplicador de chatarra. De 1 a 8 jugadores.",
    secciones: [
      ["Controles", lista([
        "<b>WASD</b> o flechas para moverte; el personaje mira hacia donde camina (ocho direcciones) y dispara hacia ahí. Mantén <b>Shift</b> para <b>fijar hacia dónde miras</b>: caminas un poco más lento, pero puedes retroceder disparando de frente (una flecha en el suelo marca la dirección).",
        "<b>Con mando</b>: el stick izquierdo mueve (poco inclinado gira sin avanzar), el <b>stick derecho</b> mira sin moverte, <b>LT</b> fija la dirección, <b>A</b> o <b>RT</b> dispara, <b>LB</b>/<b>RB</b> cambian de arma, <b>X</b> detona las cargas y <b>B</b> pone un muro reforzado. Junto al puesto <b>$</b> la cruceta compra (↑ munición, → armadura, ↓ botiquín, ← potencia), <b>B</b> compra un muro reforzado e <b>Y</b> mejora el arma; lejos de él, ← → cambian de arma, ↑ toma la mejor y ↓ pone un muro reforzado. Vibra (se apaga en la pausa).",
        "<b>En el celular o la tableta</b>: un joystick nace donde apoyas el pulgar en la mitad izquierda, y a la derecha están Disparar, Fijar, cambiar de arma, Muro, Detonar y la pausa. La tienda se toca.",
        "<b>Espacio</b> dispara (mantenlo apretado), <b>Q</b>/<b>E</b> o <b>1</b>–<b>8</b> cambian de arma, <b>X</b> detona todas tus cargas puestas y <b>Esc</b> pausa. En línea la pausa detiene la partida para todos (enemigos incluidos) hasta que quien la pidió siga, como mucho dos minutos.",
        "Junto a una <b>estación de suministros</b> (el puesto con el <b>$</b>) se abre la <b>tienda</b>: se compra con un clic o con las teclas <b>B</b> munición, <b>R</b> armadura, <b>H</b> botiquín, <b>G</b> potencia y <b>M</b> muro reforzado; <b>U</b> sube de nivel el arma que llevas. <b>F</b> pone un muro reforzado, estés donde estés.",
        "El aspecto se elige en el menú del juego antes de empezar: Bambo, Jon, Soldado, Médico, Ninja, Policía, Payaso o Robot, y seis más que se ganan con <b>medallas</b>: Cazador (derrota a un jefe grande), Calavera (racha de 100 bajas), Dinamita (10 bajas en el mismo instante), Armero (un arma al nivel 5), Rey (ronda 20) y Careta (ronda 10 en los cinco mapas clásicos); y desde la Noche Eterna, cuatro de las rondas altas: Centinela (ronda 40), Dorado (ronda 50), Nocturno (sobrevivir a una Noche) y Espectro (derrotar a un jefe corrupto).",
        "Las <b>medallas</b> son los logros del propio juego: 26, que se ganan jugando solo, en el Club o en línea y quedan guardadas en ese dispositivo (también sin cuenta). Las nuevas son para después de la ronda 30: rondas 40, 50, 75 y 100, sobrevivir a una Noche, matar un jefe corrupto, matar un jefe grande sin recibir daño en su ronda, una racha de 500 bajas y el multiplicador de chatarra a ×2 y ×2,50. Se ven en el menú, junto con tu <b>récord de ronda</b> en cada mapa (la práctica, el Club y las salas cooperativas cuentan igual)."
      ])],
      ["En el Solo Club", lista([
        "Pro BoxHead también se juega solo desde el <b>Solo Club</b>, con <b>una tabla por mapa</b> (Patio, Sótano, Cruce, Fortaleza, Laberinto, Planta, Hangar, Fábrica y Apagón). Lo que cuenta es la <b>ronda más alta a la que llegas</b> antes de caer; con la misma ronda gana quien llegó en menos tiempo de juego.",
        "<b>La tabla es la misma jugando solo o en grupo</b>: al terminar una sala cooperativa de <b>dos o más</b> jugadores, cada uno anota la ronda a la que llegó la sala en la tabla de ese mapa (sale con 👥). No cuentan las salas de una persona (jugando solo, el récord sale del Club, que se verifica), el modo jefes ni los mutadores Sed de sangre y Munición sin fin.",
        "Cada partida se graba (las teclas, el stick y cada compra, con su instante) y la página la <b>vuelve a jugar</b> antes de guardarla: si no llega al mismo nivel, no entra en la tabla. Por eso la partida del Club avanza en pasos fijos y el azar sale de una semilla.",
        "Los logros del Club salen de la ronda: 3, 5, 10, 15, 20, 30 y 40 en cualquier mapa, y tres de mapas difíciles (Sótano 10, Fortaleza 15, Laberinto 20)."
      ])],
      ["La racha y el multiplicador de chatarra", lista([
        "Cada baja suma uno a tu <b>racha</b> y llena la barra de combo. La barra (el semicírculo de arriba al centro) se vacía sola, y más rápido cuanto más larga es la racha; cuando llega a cero la racha <b>baja de a uno</b>, con una barra más corta cada vez. Debajo de los puntos dice cuánto llevas.",
        "Las armas y las mejoras se ganan por la <b>racha más larga</b> alcanzada (5, 10, 15… bajas seguidas), y no se pierden aunque la racha se corte. Pasar por primera vez una racha de 10, 25, 50, 100… es un <b>hito</b>: se anuncia y la cámara salta un instante.",
        "El número grande (<b>×1,00</b>) es el <b>multiplicador de chatarra</b>: multiplica la chatarra de cada baja. Cada baja lo sube una centésima, pero cuanto más alto está, más cuesta cada centésima (unas 230 bajas para llegar a ×2, y casi 900 para ×3). Baja solo, más rápido cuanto más alto está, y mucho más rápido si pasan dos segundos y medio sin una baja: mantenerlo arriba es no dejar de matar.",
        "Los puntos de cada baja son fijos (ya no se multiplican): 10 por un zombi, 15 por un corredor, 20 por un diablo, 25 por un explosivo o un escupidor, 40 por un bruto, 50 por un demoledor, 40 por un escudero o un vigía, 45 por un chamán, 35 por un excavador, 5 por cada bicho del enjambre, 45 por un tóxico, 60 por un portaestandarte y 50 por una sombra. Lo que cuenta para los récords es la ronda."
      ])],
      ["Las armas", lista([
        "<b>Pistola</b> (desde el comienzo, munición infinita), <b>Uzi</b> (×5), <b>Escopeta</b> (×10), <b>Barriles</b> (×15), <b>Granadas</b> (×20), <b>Muro falso</b> (×25), <b>Cohetes</b> (×30) y <b>Cargas</b> (×40). Las teclas <b>1</b>–<b>9</b>, <b>0</b>, <b>-</b> y <b>=</b> eligen por la posición en la barra.",
        "Y cuatro para las rachas largas: el <b>lanzallamas</b> (60) quema todo lo que hay en un cono corto delante, atravesando; la <b>ballesta</b> (80) dispara un virote lento que atraviesa a cuatro enemigos; la <b>minigun</b> (120) arranca despacio y dispara cada vez más rápido mientras mantienes el gatillo; y el <b>rayo</b> (160) pega al primero que ve delante y salta a cuatro más que estén cerca, un poco más débil en cada salto. En versus el lanzallamas quema también a los rivales; el rayo solo salta entre enemigos.",
        "Muy de vez en cuando una baja suelta una <b>caja dorada</b> (y cada jefe suelta una): da 12 segundos de <b>furia dorada</b>, con el doble de daño y sin gastar munición.",
        "Cada una tiene su papel: la <b>uzi</b> atraviesa a un enemigo desde el comienzo, la <b>escopeta</b> derriba (deja a los enemigos aturdidos más tiempo, para frenar a la horda de cerca) y el <b>cohete</b> pasa a través del primer enemigo común, le hace medio golpe y revienta en el siguiente.",
        "Los <b>barriles</b> se dejan en el suelo y revientan cuando les disparas; los <b>muros falsos</b> tapan el paso a los enemigos hasta que los rompen; las <b>cargas</b> se ponen y se detonan todas juntas con <b>X</b>.",
        "En <b>cada</b> récord de racha que no trae arma llega una <b>mejora</b>, rotando entre las armas que ya tienes: más daño, más cadencia, más alcance, más balas, perdigones y apertura en la escopeta, más radio en barriles, granadas, cohetes y cargas, más vida en el muro falso, y <b>penetración</b> en pistola, uzi y escopeta: cada nivel hace que la bala atraviese un enemigo más. Cada mejora tiene un tope, así que ninguna arma se vuelve absurda."
      ])],
      ["Ventajas", lista([
        "Al empezar cada nivel desde el 2 salen <b>tres ventajas</b> y te quedas con una: <b>1</b>, <b>2</b> o <b>3</b>, <b>←</b> <b>↑</b> <b>→</b> en el mando, o un toque en la carta. Tienes 10 segundos; si no eliges, te quedas con la primera. Cada una sube de a un nivel hasta su tope, y en la pausa y en la pantalla final se ve cuáles llevas.",
        "Hay 28, en cuatro rarezas (común, rara, épica y <b>legendaria</b>; las épicas salen menos, y las legendarias solo desde la ronda 30: <b>Verdugo</b>, +30 % de daño a jefes y élites; <b>Titán</b>, +50 de vida máxima y −15 % de daño recibido; <b>Fénix</b>, recuperas la mitad de la vida al empezar cada ronda; y <b>Recámara infinita</b>, un 30 % de los disparos no gasta munición). Cuando ya no queda ninguna por subir, el panel ofrece Botín (+1500 de chatarra), Blindaje o Curación (esta, no dos rondas seguidas). <b>De ataque</b>: filo (+10 % de daño), gatillo ligero (cadencia), mira larga (alcance), golpe crítico, perforante, bala ígnea (cada tantos disparos uno estalla), furia (más daño con poca vida) y estallido (algunas bajas revientan). <b>De defensa</b>: piel dura, coraza (armadura al empezar cada nivel), aguante (vida máxima), vampirismo, regeneración y segunda oportunidad (una vez por partida, un golpe mortal te deja con 40). <b>De utilidad</b>: imán, codicia (más chatarra), pies ligeros, cargador grande, albañil (muros más duros), pólvora extra (barriles y cargas más grandes), racha larga (el combo dura más) y un <b>dron</b> que dispara solo.",
        "Dos son <b>de equipo</b> y solo salen en una sala con más gente: en compañía (más daño con un aliado cerca) y relevo (vuelves al juego con armadura). Las explosiones de las ventajas no te dañan ni a ti ni a tus compañeros.",
        "Jugando solo, la oleada del nivel espera a que elijas. En línea nadie espera a nadie: cada uno elige mientras juega. Las ventajas son tuyas y no viajan al resto."
      ])],
      ["Enemigos y cajas", lista([
        "Los <b>zombis</b> caminan hacia ti y muerden. Los <b>diablos</b> aparecen desde el nivel 3: aguantan más y escupen bolas de fuego. Los <b>corredores</b> (nivel 4) son flacos y muy rápidos. Los <b>explosivos</b> (nivel 5) brillan en la barriga y revientan al tocarte o al morir, dañando a todo lo que esté cerca, enemigos incluidos. Los <b>brutos</b> (nivel 7) son lentos, enormes, casi no se dejan empujar y pegan fuerte. Los <b>escupidores</b> (nivel 9) lanzan ácido verde desde lejos. Tus muros falsos y barriles los hacen <b>buscar otro camino</b>: solo los rompen si no queda ninguno libre. La excepción es el <b>demoledor</b> (nivel 6, casco amarillo y mazo, poco común): va derecho a tus muros y los tira a mazazos.",
        "Más adelante llegan otros cinco. El <b>escudero</b> (nivel 12) lleva un escudo: de frente solo le entra un 20 % de cada bala, así que rodéalo o usa explosivos. El <b>enjambre</b> (nivel 14) son ocho bichos diminutos que llegan juntos y caen de un tiro. El <b>chamán</b> (nivel 16, capucha y fuego morado) se queda lejos y cada tanto cura a los zombis que tiene cerca: el anillo verde avisa. El <b>excavador</b> (nivel 20) viaja bajo tierra, donde no se le puede pegar, y asoma a tu lado tras un segundo de grietas en el suelo. El <b>vigía</b> (nivel 25, con antena) te apunta con un láser rojo y dispara una bala rápida adonde estabas: muévete cuando lo veas.",
        "Y tres de las rondas altas: el <b>tóxico</b> (ronda 32, hinchado y verde) deja tres charcos de ácido al morir, que queman al pisarlos durante cinco segundos; el <b>portaestandarte</b> (ronda 38, bandera roja) da a los enemigos que van a su lado (el anillo dorado) un 30 % más de velocidad y les quita un 35 % de cada golpe, así que conviene matarlo primero; y la <b>sombra</b> (ronda 45) se desvanece y reaparece detrás de ti.",
        "Un enemigo que pasa <b>dos minutos sin moverse</b> (trabado en una esquina) reaparece en la entrada de enemigos más cercana: la ronda nunca queda colgada.",
        "Desde el nivel 12 algunos enemigos salen <b>élite</b>, con un anillo de color en el suelo y la barra de vida de ese color: <b>blindado</b> (gris azulado, más del doble de vida), <b>veloz</b> (amarillo), <b>vampiro</b> (rojo, se cura al morder), <b>divisor</b> (verde, se parte en dos al morir) e <b>ígneo</b> (naranja, revienta al morir). Los jefes y el enjambre nunca son élite.",
        "La dificultad sube <b>de a poco</b>: cada nivel trae un poco más de vida, de velocidad y de golpe, y cada tipo nuevo empieza siendo una parte pequeña de la oleada y crece despacio. La <b>cantidad y el ritmo</b> de la horda van en <b>sierra</b>: aprietan cada vez más hasta el jefe (cada cinco niveles) y el nivel siguiente afloja un poco para respirar. También salen más cuantos más jugadores haya en la sala. Desde la ronda 26 la vida crece mucho más despacio y lo que sube es la presión: aparecen más rápido, caben más a la vez, corren un poco más y hay más élites (ver «La Noche Eterna»).",
        "Tus bajas sueltan <b>chatarra</b>, tuercas que vuelan hacia ti si estás cerca (y a los dos segundos, estés donde estés): es la moneda de la tienda. Da 1,5 veces los puntos de la baja, <b>por el multiplicador de chatarra</b>; la de las bajas de otro no se ve ni se recoge.",
        "Los enemigos sueltan <b>cajas</b>: unas curan 50 de vida, otras rellenan la munición de un arma que tengas (si las tienes todas llenas, 30 de chatarra) y las azules dan 35 de <b>armadura</b>.",
        "La <b>armadura</b> (hasta 100, la barra azul bajo la de vida) absorbe el 60 % de cada golpe mientras dure.",
        "Cada golpe <b>empuja</b> al enemigo hacia atrás y lo deja medio segundo aturdido antes de volver a perseguirte. Hay <b>fuego amigo</b> entre ellos: las bolas de fuego de los diablos queman a los zombis (y a otros diablos) que se crucen.",
        "Tu vida, el arma en la mano y sus balas van justo encima de tu personaje, como en el original."
      ])],
      ["Jefes", lista([
        "Cada nivel que termina en <b>5</b> (5, 15, 25…) trae un <b>mini jefe</b> que llega <b>junto con</b> la oleada normal. Cada nivel que termina en <b>0</b> (10, 20, 30…) trae un <b>jefe grande</b>: hasta la ronda 20 llega <b>solo</b> (los únicos enemigos son los que él mismo invoca); desde la 30 viene con una parte de la horda (un cuarto, y más cada ronda), y desde la 60 lo acompaña también el mini jefe de la rotación.",
        "Minis: <b>El Carnicero</b> se agacha, brilla y embiste en línea recta; <b>El Nigromante</b> levanta zombis del suelo; <b>La Bruja</b> lanza anillos de fuego (dos seguidos cuando está herida); <b>La Larva Madre</b> pare corredores y revienta en más al morir; <b>El Espectro</b> se desvanece y reaparece a tu lado.",
        "Grandes: <b>El Coloso</b> pisa el suelo y lanza una onda (marca el círculo antes, sal de él); <b>La Reina de la Colmena</b> pare enjambres de corredores y explosivos; <b>El Archidiablo</b> gira soltando una espiral de fuego; <b>La Hidra</b> escupe ácido en cinco direcciones y le brotan escupidores al perder vida; <b>El Titán</b> lanza rocas que estallan donde caen (la sombra avisa) y, herido, se enfurece.",
        "Su barra de vida va arriba de la pantalla. La vida crece con el nivel y con la gente en la sala. Matar un mini da 300 puntos y un grande 1000.",
        "Bajo la mitad de su vida, cada jefe <b>alterna con una segunda habilidad</b>: el Carnicero también pisa el suelo, el Nigromante lanza anillos de fuego, la Bruja salta a tu lado, la Larva escupe ácido en abanico, el Espectro embiste, el Coloso lanza rocas, la Reina lanza anillos, el Archidiablo levanta diablos, la Hidra pisa y el Titán también.",
        "Todos tienen un <b>punto débil</b>, el rombo amarillo en la espalda: por detrás, o mientras avisan una habilidad (cuando brillan), cada golpe vale una vez y media.",
        "Cuando ya salieron los cinco de cada clase, <b>vuelven a rotar</b> en el mismo orden, cada vuelta más duros. Desde el nivel 51 vuelven <b>corruptos</b> (aura morada): con la mitad más de vida, más rápidos, con las habilidades más seguidas y la segunda desde el comienzo. Bajo un cuarto de su vida entran en una <b>tercera fase</b>: todavía más rápidos y con las habilidades aún más seguidas. Pasada la ronda 30 la vida de los jefes crece más rápido."
      ])],
      ["Tienda", lista([
        "Se compra con <b>chatarra</b>, nunca con puntos: tu marcador solo sube. Cada mapa tiene <b>estaciones de suministros</b>; de pie junto a una se abre, a un costado, un panel con cada artículo, su icono y su precio: se compra con un <b>clic</b>, con su tecla o con la cruceta del mando. <b>B</b> munición para todas tus armas (250), <b>R</b> +50 de armadura (400), <b>H</b> +50 de vida (300) y <b>G</b> potencia, +10 % de daño en todas las armas, hasta cinco veces (800, 1600, 2400…).",
        "La <b>munición</b> y el <b>muro reforzado</b> tienen precio fijo toda la partida. La munición cobra solo lo que te falta (la media de lo que le falta a cada arma, como mínimo un cuarto del precio) y, si tienes todo lleno, no se puede comprar. El <b>botiquín</b> y la <b>armadura</b> no suben con la ronda: suben con cada compra de la misma ronda. El primero vale su precio, el segundo una vez y media, el tercero el triple y después el doble cada vez; la ronda siguiente vuelven al precio de base. La potencia y las mejoras de arma tienen precio fijo.",
        "<b>Muro reforzado</b> (<b>M</b>, 450 cada uno, hasta 6 en la mochila): un bloque de acero con franja amarilla que aguanta lo que <b>seis muros falsos</b> (1000 de vida). Se pone con <b>F</b> delante de ti. Los enemigos lo rodean como a cualquier muro, y el <b>demoledor</b> igual va a por él a mazazos, solo que tarda mucho más.",
        "<b>Mejorar armas</b>: cada arma que tengas sube hasta el <b>nivel 5</b> (clic en su tarjeta, o <b>U</b> para la que llevas en la mano). Cada nivel da +15 % de daño, dispara un 6 % más rápido, +20 % de munición, +6 % de radio en las explosivas y +25 % de vida en el muro falso, y <b>cuesta casi el doble que el anterior</b> (la pistola: 300, 550, 950, 1750, 3150). Con el nivel cambia cómo se ve el arma: <b>pulida</b> (1–2), <b>dorada</b> (3–4) y de <b>plasma</b> (5), que brilla; las estrellas de la barra de armas dicen el nivel. Se suma a las mejoras del multiplicador. Desde la ronda 26 se abre el <b>Arsenal legendario</b>: tres niveles más (6, 7 y 8, ✦), cada uno con el mismo +15 % y el mismo precio que sigue subiendo, y el arma se vuelve <b>legendaria</b> (carmesí con brillo de fuego).",
        "Comprar no baja tus puntos: la chatarra es aparte. La que no gastes aparece en la pantalla final."
      ])],
      ["La Noche Eterna (desde la ronda 26)", lista([
        "Las rondas 1 a 25 son las de siempre. Desde la 26 el juego cambia de ritmo para que las rondas altas sean <b>más cortas y más difíciles</b>, no solo más largas: la vida de los enemigos crece un 3 % por ronda en vez de un 8 %, y a cambio aparecen cada vez más rápido (hasta cada 0,16 s), caben más a la vez (hasta 72), corren hasta un 15 % por encima de su máximo y hay más élites (hasta una de cada cuatro). Pasada la 55 sigue subiendo, más despacio: aparecen hasta cada 0,12 s, la horda llega a 200, corren hasta un 25 % por encima, pegan un 3 % más por ronda y las élites llegan a un 35 %.",
        "<b>Noches</b>: las rondas 27, 37, 47… tienen una regla especial, que se anuncia en el cartel: <b>Noche veloz</b> (la horda corre un 30 % más), <b>Noche de hierro</b> (la mitad de enemigos, con el triple de vida), <b>Noche de cristal</b> (pegas y recibes el doble) <b>Apagón total</b> (a oscuras y un 15 % más rápidos), <b>Luna roja</b> (los enemigos pegan un 50 % más) y <b>Noche de escasez</b> (no caen cajas). Si sigues en pie cuando termina, ganas chatarra (1000, y más en cada noche), furia dorada y la medalla Hijo de la noche.",
        "<b>Eventos</b>: las rondas 28, 33, 38, 43… cambian lo que sale: <b>Estampida</b> (enjambres por todos lados), <b>Asedio</b> (demoledores y brutos contra tus muros), <b>Lluvia dorada</b> (las cajas doradas caen ocho veces más) <b>Marea de élites</b> (el doble de élites), <b>Brujería</b> (chamanes y vigías) y <b>Polvorín</b> (explosivos y tóxicos).",
        "Debajo de la ronda, arriba a la izquierda, van tus <b>metas</b>: cuántas rondas faltan para el próximo jefe y la próxima noche, tu récord en ese mapa y la próxima medalla de ronda."
      ])],
      ["Mapas", "Nueve, elegidos al abrir la sala: Patio, Sótano, Cruce, Fortaleza, Laberinto, Planta, Hangar, Fábrica y Apagón. En la <b>Fábrica</b> las cintas transportadoras (las franjas con flechas) te arrastran a ti y a los zombis; en el <b>Apagón</b> se cortó la luz y solo se ve alrededor de los jugadores, del fuego y de las explosiones. Los enemigos entran por los bordes y nunca aparecen pegados a un jugador. Cada mapa trae <b>barriles</b> propios que revientan al dispararles y vuelven a aparecer al empezar cada nivel."],
      ["En equipo", lista([
        "En la sala cooperativa, quien cae deja una tumba. Si un compañero se queda <b>3 segundos junto a ella</b> (se llena un anillo verde), lo <b>revive</b> ahí mismo con media vida. Si nadie llega, vuelve al empezar el nivel siguiente; si caen todos, se acabó.",
        "<b>T</b> pone un marcador <b>«¡Aquí!»</b> un poco delante de ti, con tu color y tu nombre, que ven todos durante cuatro segundos."
      ])],
      ["Mutadores", "Quien abre la sala puede elegir un <b>mutador</b>, que cambia una regla para todos: <b>Sed de sangre</b> (cada baja te cura 4), <b>Cristal</b> (pegas y recibes el doble), <b>Horda veloz</b> (los enemigos corren un 30 % más), <b>Munición sin fin</b> o <b>Blindados</b> (la mitad de enemigos, con el triple de vida). Solo en las salas en línea: la práctica y el Club se juegan siempre sin mutador."],
      ["Sin servidor", "El movimiento va de navegador a navegador. Los enemigos los mueve un jugador, el que dirige, y si se va los toma el siguiente. Al registro de la sala solo van las muertes y los niveles superados: cada uno anota su propia muerte, así que un navegador modificado podría no morirse. Es el mismo límite honesto del resto de los juegos."],
      ["Para practicar", "El juego suelto (<code>juegos/boxhead/</code>) se juega solo, en supervivencia, en cualquiera de los nueve mapas. Al terminar muestra cómo jugaste: multiplicador de chatarra máximo, racha más larga, precisión, jefes y tu arma favorita."],
      ["Opciones", "En la pausa: la música (y su volumen; sube con la acción y cambia con los jefes), los números de daño, la vibración del mando y los consejos, que salen una sola vez cada uno cuando vienen al caso (activarlos de nuevo los vuelve a mostrar)."]
    ],
    modos: {
      coop: { nombre: "Supervivencia", secciones: [
        ["En equipo", lista([
          "Todos contra las oleadas. Un nivel termina cuando no queda ningún enemigo, y entonces empieza el siguiente.",
          "Las explosiones propias y las de tus compañeros te hacen un tercio del daño, y como mucho 25 por explosión: ojo con los barriles.",
          "Quien cae espera a que el resto limpie el nivel y vuelve al empezar el siguiente.",
          "La partida termina cuando caen todos a la vez. Gana quien hizo más puntos."
        ])]
      ]},
      versus: { nombre: "Versus", secciones: [
        ["Todos contra todos", lista([
          "Se empieza con <b>todas las armas</b>. Hay enemigos igual, menos y con más diablos, para que el mapa no se quede quieto.",
          "Tus balas y explosiones hieren a los demás jugadores; tus propias explosiones te hacen la mitad.",
          "Al morir vuelves a los tres segundos, con la munición repuesta.",
          "Gana el primero en llegar a la meta de bajas que eligió la sala (5, 10 o 20). Matarte a ti mismo cuenta como muerte y no da baja. Se necesitan al menos dos jugadores."
        ])]
      ]},
      equipos: { nombre: "Versus por equipos", secciones: [
        ["Rojo contra azul", lista([
          "Como el versus (todas las armas, vuelves a los tres segundos, hay enemigos igual), pero en <b>dos equipos</b>: rojo y azul, por orden de llegada a la sala. Tu color es el de tu nombre, tus marcadores y el anillo del marcador.",
          "Entre compañeros <b>no hay fuego amigo</b>: las balas los atraviesan y las explosiones no les hacen nada (las tuyas a ti sí, la mitad).",
          "Cada baja a uno del otro equipo suma para el tuyo. Gana el primer equipo en llegar al <b>doble de la meta</b> de la sala (10, 20 o 40), o el que queda si el otro se va entero."
        ])]
      ]},
      infectado: { nombre: "Infectado", secciones: [
        ["Humanos contra infectados", lista([
          "Uno empieza <b>infectado</b> (el paciente cero, a la suerte); los demás son humanos con todas las armas. No hay horda: solo jugadores.",
          "Un infectado se ve como un zombi y no dispara: <b>muerde</b> al humano que tenga delante (Espacio, o disparar en el mando o la pantalla). Corre un 20 % más y tiene 60 de vida extra. Al morir vuelve a los tres segundos, igual de infectado.",
          "El humano que muere, por lo que sea, <b>vuelve infectado</b>. Entre humanos no hay fuego amigo, ni entre infectados.",
          "Ganan los infectados cuando no queda ningún humano. Ganan los humanos si alguno aguanta <b>3 minutos</b> (el reloj está arriba) o si los infectados se van de la sala."
        ])]
      ]},
      jefes: { nombre: "Modo jefes", secciones: [
        ["Solo jefes", lista([
          "Cada nivel es <b>un jefe</b> con una escolta corta, en el orden de la rotación: el Carnicero, el Coloso, el Nigromante, la Reina… El jefe del nivel <i>n</i> pega como el del nivel 5<i>n</i> de la supervivencia, y desde el nivel 11 vuelven <b>corruptos</b>.",
          "Se empieza con <b>todas las armas</b>. Lo demás es como en la supervivencia: se revive a los caídos, quien cae vuelve en el nivel siguiente y la partida termina cuando caen todos. Gana quien hizo más puntos."
        ])]
      ]}
    }
  },
  tetris: {
    lema: "Tetris a la vez: de 2 a 8 pozos, gana el último en pie.",
    secciones: [
      ["Cómo se juega", lista([
        "Todos reciben las <b>mismas piezas</b> en el mismo orden; cada uno juega en su propio pozo.",
        "<b>← →</b> mover · <b>↑ o X</b> girar · <b>Z</b> girar al revés · <b>↓</b> bajar rápido · <b>Espacio</b> soltar · <b>C o Mayús</b> guardar una pieza · <b>E o Tab</b> cambiar de objetivo.",
        "<b>En el teléfono</b>, de pie o apaisado: los botones de abajo, o los dedos sobre el pozo. <b>Toca</b> para girar (a la izquierda, al revés), <b>arrastra</b> para mover, <b>baja y mantén</b> para que caiga rápido, <b>golpe hacia abajo</b> para soltarla y <b>desliza hacia arriba</b> (o toca la caja «Guardada») para guardarla. En <b>🎮</b> eliges botones, gestos o ambos, y con qué mano; <b>☰</b> vuelve a la sala y al chat.",
        "Cada <b>20 segundos</b> sube el nivel y las piezas caen más rápido.",
        "Desde el <b>minuto</b> llega la <b>furia</b>: cada 20 s la basura que mandas pega un 20 % más (hasta el triple). Lo ves en la barra de arriba («🔥 Furia ×1,4»). Así ninguna sala se eterniza."
      ])],
      ["Basura", lista([
        "Las líneas que limpias mandan <b>basura</b> a tu <b>objetivo</b>: un doble manda 1, un triple 2 y un Tetris 4; los T-Spin, los combos y el <i>back-to-back</i> suman más, y una limpieza total manda 10.",
        "Tu objetivo lleva una <b>diana dorada</b> y el sello «Objetivo». Al empezar es el siguiente jugador en pie; lo cambias <b>tocando su pozo</b> o con <b>E / Tab</b>. Si cae, pasas al siguiente.",
        "Debajo de cada rival dice a quién ataca. Quien te apunta a ti se enciende en rojo («→ TÚ»), tu pozo se enrojece por cada uno que te tiene en la mira, y la barra de arriba los nombra.",
        "La barra roja al lado de tu pozo es la basura que te espera. Limpiar líneas antes de que caiga la cancela."
      ])],
      ["El final", "Cuando una pieza ya no cabe, quedas fuera. El último que sigue apilando gana la sala."],
      ["Sin rivales", "¿No hay nadie? En <b>Tetris Club</b>, la <b>Batalla ELO</b> es esta misma sala contra tres bots de tu nivel, con un ELO que sube y baja en cada batalla."],
      ["Pantalla completa", "<b>⛶</b> (en la barra del juego o en la cabecera de la sala) pone el pozo a toda la altura de la pantalla; <b>Esc</b> o <b>✕ Salir</b> vuelve."],
      ["Para practicar", "Tetris Club, en la portada, tiene Maratón, Sprint de 40 líneas y Ultra de dos minutos para jugar solo."]
    ]
  },
  yemas: {
    lema: "Shooter de huevos en primera persona, de 2 a 8 jugadores, en cuatro modos.",
    secciones: [
      ["Controles", lista([
        "Haz click en el juego para capturar el mouse; <b>Esc</b> lo suelta.",
        "<b>WASD</b> o flechas para moverte, <b>Espacio</b> para saltar, el mouse para mirar.",
        "Mantén <b>Shift</b> mientras avanzas para <b>correr</b> (más rápido, pero disparas menos preciso). Corriendo, <b>C</b> te tira a <b>deslizarte</b>: sales disparado hacia donde ibas, más bajo, y puedes disparar mientras resbalas. Eso termina el sprint; para volver a correr suelta Shift y apriétalo de nuevo. Si saltas mientras te deslizas, llegas bastante más alto.",
        "<b>Click</b> dispara, <b>R</b> recarga, <b>1 2 3</b> o la rueda cambian de arma, <b>E</b> recoge o cambia un arma del piso (en zombis, la compra), <b>Q</b> lanza la espátula dorada si la tienes, <b>G</b> lanza la granada elegida, <b>T</b> cambia cuál, y <b>Tab</b> muestra la tabla.",
        "<b>Shift+F</b> (o ⛶ en la cabecera de la sala) pone el juego a pantalla completa: solo el juego, sin la página alrededor.",
        "En la pausa (<b>Esc</b>) se ajusta la <b>sensibilidad del mouse</b>, se elige la <b>skin</b> y las granadas."
      ])],
      ["Las armas", lista([
        "Se parte con la <b>🍳 Sartén</b>: 55 de daño a menos de un brazo (más a la cabeza), y caminas un poco más rápido.",
        "El resto aparece <b>tirado en el mapa</b> (arriba de la torre, de las plataformas y en cuatro puntos del suelo): pasa por encima para tomarla. Cuál sale en cada punto es al azar, la misma para todos, y vuelve a aparecer otra a los 18 segundos de que alguien se la lleve.",
        "Se cargan <b>dos como mucho</b>, sin contar la sartén. Con dos, <b>E</b> cambia la que tienes en la mano por la del piso. Pasar por una que ya tienes te llena su munición.",
        "<b>Batidora</b> (metralleta, automática, 30 balas), <b>Revuelta</b> (escopeta de 9 perdigones), <b>Poché</b> (sniper con mira, click derecho), <b>Benedictina</b> (bazuca: un cohete con daño en área, ver abajo) y <b>Pasado por agua</b> (pistola de 6 balas, 34 de daño).",
        "<b>La bazuca no necesita acertar</b>: el cohete revienta al chocar con algo o al pasar a un metro y medio de un rival. A menos de 2 metros de la explosión el daño es entero (150, más que una vida) y baja hasta los 6 metros. Te hace la mitad a ti, así que no la dispares a tus pies.",
        "Cada arma trae su cargador y <b>5 recargas por vida</b>. Sin recargas, toca buscar otra arma o usar la sartén.",
        "<b>X · Autodestrucción</b>: mantén la X un segundo (si la sueltas antes, se cancela). Tu huevo pita y brilla en rojo —los demás también lo ven— y revienta: hasta 220 de daño a los rivales en unos seis metros, y tú mueres siempre."
      ])],
      ["Granadas", lista([
        "Llevas <b>dos por vida</b> y eliges cuáles: <b>🥚 Huevo duro</b> (explota, hasta 140 de daño; a ti te hace la mitad), <b>💨 Humo</b> (una nube que tapa la vista unos doce segundos) o <b>💡 Cegadora</b> (encandila a quien la ve, más si está cerca y mirándola; a ti y a tu equipo también).",
        "Se eligen en la pausa o, estando muerto, con <b>Z</b> y <b>C</b>. Valen desde la vida siguiente (o ya mismo, si en esta todavía no tiraste ninguna)."
      ])],
      ["Vida y muerte", lista([
        "Tienes 100 de vida. La parte de arriba del huevo es la cabeza y ahí el daño sube.",
        "Quien muere queda frito: en el piso aparece un huevo frito, clara y yema, que se va a los pocos segundos.",
        "Al morir vuelves a los tres segundos, lo más lejos posible de tus rivales, con un segundo y medio de protección y <b>con las armas que tenías</b>.",
        "Si te mataron, vuelves con vida, munición y granadas llenas. <b>Si te suicidaste</b> (tu granada, tu bazuca o la autodestrucción) y no te llevaste a nadie, vuelves con la vida, la munición y las granadas que tenías: suicidarse no recarga. Si tu suicidio frió a alguien, vuelves lleno."
      ])],
      ["Chat de voz", lista([
        "Arriba del juego está <b>🎙 Entrar a la voz</b>. La primera vez el navegador pide permiso para el micrófono.",
        "Por defecto se habla <b>manteniendo apretada la V</b>; en la barra se puede cambiar a micrófono abierto, y <b>🔈</b> silencia a los demás.",
        "La voz sigue abierta cuando termina la partida y solo se corta al salir de la sala. Si piden revancha, quien estaba en la voz entra sola a la nueva.",
        "La voz va directo de navegador a navegador, sin pasar por el sitio. Si dos redes no dejan una conexión directa (pasa con algunas de celular), ese par no se oye y su nombre sale en rojo."
      ])],
      ["Sin servidor", "Cada navegador decide si lo alcanzaron y anota su propia muerte en el registro. Nadie puede anotarse una baja que no le dieron, pero un navegador modificado podría no morirse: es el mismo límite honesto del resto de los juegos."],
      ["Para practicar", "El juego suelto (<code>juegos/yemas/</code>) se juega contra cuatro bots, todos contra todos, o solo contra los zombis."]
    ],
    modos: {
      todos: { nombre: "Todos contra todos", secciones: [
        ["Todos contra todos", "Cada uno por su cuenta. Gana el primero que llega a la meta de bajas: 10, 15 o 25 según el largo que eligió quien abrió la sala."],
        ["La espátula dorada", lista([
          "Solo en este modo, y rara vez, en uno de los puntos de armas aparece una <b>✨ espátula dorada</b>. No ocupa hueco: pasa por encima para tomarla.",
          "Apriétale <b>Q</b> y sale volando hacia el rival que tengas <b>más cerca de la mira</b>. Lo persigue a través de las paredes y cada golpe le quita <b>la mitad de la vida que le queda</b>, una y otra vez, hasta que se muere (unos cuatro segundos).",
          "A quien persigue le sale un aviso. Si se muere antes por otra cosa, la espátula se va. Se lleva una sola, y se pierde al morir sin haberla tirado."
        ])]
      ] },
      equipos: { nombre: "Duelo por equipos", secciones: [["Duelo por equipos", lista([
        "Rojo contra azul. Mientras la sala espera, cada uno elige su equipo arriba del juego; quien no elige queda en el que le toca por asiento (alternados). Si todos eligen el mismo, se reparten alternados.",
        "El equipo queda fijo desde la primera baja.",
        "Las bajas suman para el equipo; gana el que llega primero a 20, 30 o 50.",
        "No hay fuego amigo: las balas atraviesan a los compañeros. Cada equipo aparece en su mitad del mapa.",
        "Si un equipo se queda sin nadie, gana el otro."
      ])]] },
      bandera: { nombre: "Captura la bandera", secciones: [["Captura la bandera", lista([
        "Cada equipo tiene su bandera en su base: la roja al norte y la azul al sur. Los equipos se eligen igual que en el duelo por equipos.",
        "Pasa por encima de la bandera rival para tomarla y llévala a tu base. <b>Solo se captura si la tuya está en casa.</b>",
        "Quien muere con la bandera la suelta donde cayó. Si es la tuya, tócala para devolverla; si nadie la toca, vuelve sola a los 25 segundos.",
        "Gana el equipo que captura 1, 3 o 5 banderas, según el largo de la partida."
      ])]] },
      zombis: { nombre: "Zombis", secciones: [["Zombis", lista([
        "Todos juntos contra oleadas de <b>huevos podridos</b>. No hay fuego amigo y el largo de la partida no cuenta: se juega hasta que caen todos.",
        "Cada ronda trae más zombis, con más vida y más rápidos. Entran por las ventanas tapiadas (arrancan las tablas de a una; mantener <b>E</b> junto a una ventana la vuelve a tapiar y da 10 puntos por tabla) o salen del suelo en los mapas abiertos, y van por el que tengan más cerca; si te subes a algo, trepan por el borde. Chocan contigo: no se les puede atravesar. La vida se recupera sola si pasan cuatro segundos sin que te muerdan.",
        "<b>Cada ronda es más difícil</b>, pero de a poco: salen más, con más vida y algo más rápidos, nunca más de 24 en pie a la vez, y el mordisco pega más fuerte (30 en la primera, 50 hacia la novena, hasta 75). Y cada pocas rondas llega algo nuevo, como en Black Ops: desde la 5 <b>corredores</b> (amarillentos; desde la 13 te alcanzan caminando), desde la 8 <b>grandotes</b> (lentos, aguantan el triple), desde la 10 <b>tóxicos</b> que se arrastran y revientan en gas verde (no los mates encima), desde la 15 <b>napalm</b> (arden siempre, queman al que se arrima y explotan al morir; PhD te salva del estallido), desde la 18 <b>chillones</b> (su grito te deja ciego un momento) y desde la 22 zombis <b>con casco</b> (a la cabeza no les duele hasta romperlo). Desde la 28 son rondas de élite: casi no quedan comunes.",
        "<b>Rondas especiales</b>: la 6, la 11, la 16, la 21, la 26… son de <b>gallinas infernales</b>: el mapa se cubre de niebla, solo salen gallinas, caen en un rayo cerca tuyo y revientan en un fogonazo de plumas al morir; la última suelta una Munición máxima. La 20, la 25, la 30… traen al <b>Mutante</b>: enorme, con su barra de vida arriba, aguanta lo que una horda (más si son más), embiste cuando lo hieres, el Insta-Kill y el Kaboom no lo tumban, y al caer da 1000 puntos y suelta siempre una bonificación. Desde la 30, si son más de uno, vienen dos.",
        "Se parte con la sartén y la pistola. Cada golpe a un zombi da <b>10 puntos</b>, freírlo da 60, a la cabeza 100 y con la sartén 130.",
        "Los puntos de armas son <b>tiendas</b>: acércate y apriétale <b>E</b> para comprar el arma que vende cada uno (pistola 500, escopeta 1.000, metralleta 1.200, sniper 1.500, bazuca 2.500). Comprar una que ya tienes llena su munición a mitad de precio. Mientras no la compras, en la pared se ve solo su silueta.",
        "Las <b>bebidas</b> llevan su icono en la máquina y en tu pantalla. <b>Double Tap</b> dispara dos balas por tiro. Las armas mejoradas con Pack-a-Punch salen metalizadas.",
        "A veces un zombi suelta una <b>bonificación</b> que vale para todos: <b>Insta-Kill</b> (30 s matando de un golpe), <b>Carpintero</b> (repara todas las ventanas), <b>Kaboom</b> (fríe a todos los zombis a la vista), <b>Munición máxima</b> y la <b>Máquina de muerte</b>, una ametralladora pesada solo para quien la toma, durante 30 s.",
        "Se puede jugar <b>solo</b>: quien abre la sala puede empezar sin esperar a nadie.",
        "Si te quedas sin vida, <b>caes al suelo</b> con la pistola: te arrastras despacio y sigues disparando. Un compañero que se acerque y mantenga <b>E</b> cuatro segundos te levanta. Si pasan 30 segundos sin que nadie lo haga, mueres (y si no queda nadie en pie, en dos).",
        "<b>Quick Revive</b> hace que levantes a tus compañeros en la mitad de tiempo. Jugando solo te levanta a ti mismo a los tres segundos de caer, una vez; sin él, solo, mueres en el acto.",
        "Si mueres, quedas fuera hasta que empieza la ronda siguiente: vuelves con la sartén y la pistola, y con tus puntos. Al empezar cada ronda, los que siguen en pie recuperan sus granadas.",
        "La partida se acaba cuando caen <b>todos a la vez</b>. En la sala gana quien hizo más puntos en total, aunque los haya gastado. En la clasificación, <b>Yemas zombis</b> va aparte, una tabla por mapa, ordenada por la ronda a la que llegaste.",
        "A los zombis los mueve el navegador del primer jugador de la sala. Si se va, los toma el siguiente, así que la partida sigue."
      ])]] }
    }
  },
  yemas2: {
    lema: "Zombis en dos mapas, una granja abandonada y un balneario en plena tormenta, de 1 a 4 jugadores.",
    secciones: [
      ["De qué se trata", "Están encerrados donde los huevos ya no duermen: en <b>El Nidal</b>, una planta de incubación, o en el <b>Balneario Cáscara Brava</b>, un pueblo de playa en plena tormenta. El mapa se elige al crear la sala, o en el menú si juegas a solas. Llegan por <b>rondas</b>, cada vez más y más duros. No hay salida: se trata de aguantar. Si llegan a la <b>ronda 10</b>, o cumplen la misión secreta, cuenta como victoria para todo el equipo."],
      ["Controles", lista([
        "<b>WASD</b> para moverte, el mouse para mirar, <b>click</b> dispara y <b>click derecho</b> apunta. <b>Shift</b> o dos toques de <b>W</b> corren; <b>C</b> te agacha, y corriendo te deslizas (si saltas al deslizarte llegas más lejos). <b>Espacio</b> salta, y frente a sacos, cajas o un tractor te subes. Ojo: los zombis te alcanzan igual ahí arriba.",
        "<b>E</b> usa, compra o repara (algunas cosas piden mantenerla). <b>R</b> recarga, <b>1 2 3</b>, <b>Q</b> o la rueda cambian de arma, <b>F</b> pega con el sartén.",
        "<b>G</b> tira un huevo duro (explota) y <b>T</b> una gallina de cuerda, que se lleva a la horda un rato. <b>Tab</b> muestra la tabla.",
        "En el celular hay palanca y botones en pantalla: gíralo para jugar acostado. También sirve un mando."
      ])],
      ["Los puntos", lista([
        "Partes con <b>500</b>. Cada bala que acierta da <b>10</b>, y acabar con un zombi <b>60</b>; <b>100</b> si fue a la cabeza y <b>130</b> con el sartén.",
        "Son tuyos, no del grupo. Compran <b>puertas</b> (750 a 1.500), <b>armas</b> dibujadas en las paredes, <b>munición</b> de las que ya tienes y todo lo demás.",
        "Reponer las <b>tablas</b> de una ventana da 10 por tabla, hasta un tope en cada ronda."
      ])],
      ["La luz y las bebidas", lista([
        "La <b>palanca general</b> está al fondo de la sala de máquinas. Sin luz no funcionan las bebidas (salvo Segundo Hervor y Cáscara Dura), los cercos ni la Prensa.",
        "<b>Segundo Hervor</b> levanta más rápido a los caídos, y si juegas a solas te levanta a ti (hasta tres veces), botando a los que tengas encima. <b>Cáscara Dura</b> te hace aguantar mucho más. <b>Mano Batida</b> recarga en la mitad del tiempo.",
        "<b>Doble Yema</b> dispara más rápido y más fuerte, <b>Patas Ligeras</b> corre sin cansarse y <b>Tres Canastas</b> te deja llevar una tercera arma. Caben <b>cuatro</b>, y se pierden al caer."
      ])],
      ["La caja, los cercos y la Prensa", lista([
        "La <b>caja sorpresa</b> cuesta 950 y saca un arma al azar. Si sale una pluma, la caja se va volando a otro lugar.",
        "Los <b>cercos eléctricos</b> (1.000) fríen todo lo que pase por la parrilla durante un rato. A ti también te duelen.",
        "La <b>Prensa</b> mejora el arma que llevas en la mano por 5.000. En El Nidal está dentro del silo, que hay que averiguar cómo abrir; en el balneario se usa desde el principio y mejora cada arma hasta tres veces."
      ])],
      ["El Balneario Cáscara Brava", lista([
        "Es el doble de grande: terminal, mercado, hotel, costanera, sala de juegos, termas, playa, muelle, casa del terror, rueda, faro y astillero. La <b>palanca de la luz</b> está en el astillero.",
        "Los enemigos son otros: <b>ahogados</b>, <b>cangrejos ermitaños</b> que corren por el suelo, <b>erizos de mar</b> que se inflan, <b>pulpos</b> que te tiran tinta a los ojos y un <b>Buzo</b> que embiste. Se comportan parecido a los de la granja.",
        "Hay un <b>hombre bala</b> que te cruza el mapa, sillas voladoras que barren la costanera y una <b>garra</b> que por unos puntos saca una mejora por ronda.",
        "En la caja puede salir <b>La Burbujera</b>: encierra hasta tres enemigos en burbujas que flotan y revientan. Dicen que hay otra arma que la caja nunca da."
      ])],
      ["La Ofrenda", lista([
        "Es la gran misión del balneario, en cuatro actos, y <b>la partida termina cuando la cumplen</b>. Don Anselmo los guía por los altavoces y arriba a la derecha siempre dice qué falta. Los papeles del suelo traen pistas, y no siempre están de acuerdo con él.",
        "Unas etapas piden haber hecho otras: sin el arma que la caja nunca da, por ejemplo, no hay cómo empezar la segunda mitad.",
        "En una de las etapas hay que llevar un huevo en <b>un carrito</b>: avanza solo si hay alguien al lado, y más rápido entre más sean. Si se le trepan se traba, y si lo rompen se devuelve a la última parada. Desde que tocan la sirena del faro no hay vuelta atrás: compren y carguen antes.",
        "Si alguien queda afuera, vuelve en la etapa siguiente.",
        "Cumplirla <b>en una sala</b> paga <b>10.000 monedas</b> la primera vez y <b>1.000</b> las siguientes, a lo más una vez al día. Cobran todos los que estén en la partida; a solas, desde el menú, no paga."
      ])],
      ["Quiénes vienen", lista([
        "El <b>podrido</b> de siempre, que en las rondas altas corre. Si le rompes las piernas, se arrastra. Desde la ronda 4, el casco de los que lo llevan aguanta el primer tiro a la cabeza.",
        "El <b>hinchado</b> se infla cuando te alcanza y revienta. Aléjate, o reviéntalo entre los demás: les duele a ellos también.",
        "El <b>avestruz</b> llega desde la ronda 8 y es el grande: baja la cabeza y embiste derecho. Córrete a un lado; si se estrella queda atontado y ahí le duele el doble. Siempre suelta una mejora.",
        "El <b>escupidor</b> aparece desde la ronda 7 y ataca de lejos. Se le hincha el buche antes de escupir: eso te da tiempo de esquivar.",
        "Cada cierto número de rondas hay <b>plaga de polluelos</b>: chicos, rápidos y muchos. Al terminarla queda munición para todos."
      ])],
      ["El reto de la ronda", "Desde la ronda 2 hay un encargo arriba a la derecha: a la cabeza, con el sartén, de lejos, sin que te toquen. Es tuyo, no del grupo. Cumplirlo <b>paga puntos</b> y cada <b>tres</b> te regala una bebida."],
      ["Lo que sueltan", "A veces un zombi deja una mejora verde que sirve para todo el grupo: <b>munición llena</b>, <b>un solo golpe</b>, <b>puntos dobles</b>, una <b>bomba</b>, las <b>ventanas reparadas</b> o la <b>caja en liquidación</b>. Duran unos segundos en el suelo."],
      ["Caer y volver", lista([
        "Sin vida quedas <b>en el suelo</b> 30 segundos y puedes seguir disparando. Un compañero te levanta manteniendo E a tu lado.",
        "Si nadie llega, quedas afuera hasta la <b>ronda siguiente</b>, y vuelves con tus puntos y la pistola.",
        "La partida termina cuando están todos afuera a la vez."
      ])],
      ["Los secretos", "Hay <b>seis notas</b> repartidas, tres gallinitas de loza, un arma que no sale en la caja y una misión que termina con el amanecer. No lo contamos aquí: léelas."],
      ["En línea", "La partida va directo de navegador a navegador. Uno de los jugadores mueve la horda; si se va, sigue otro sin que se corte. Si dos redes no se dejan conectar y no hay un tercero en común, la sala lo avisa."],
      ["Para jugar solo", "Desde la ficha se entra directo contra la horda, sin sala ni cuenta; esa partida no va a la tabla. Una sala para uno sí cuenta: ábrela y aprieta Empezar."]
    ]
  },
  minigolf: {
    lema: "Minigolf: mete la bola con menos golpes que nadie, en 54 mapas de seis mundos.",
    secciones: [
      ["El objetivo", "Lleva la bola de la salida al hoyo con la <b>menor cantidad de golpes</b>. Se juega por turnos: un golpe cada uno. Al final del recorrido gana quien suma menos. El <b>par</b> es lo que se espera de cada hoyo."],
      ["Cómo se pega", lista([
        "<b>Arrastra hacia atrás y suelta</b>, como una honda, desde cualquier parte de la pantalla. Mientras más lejos, más fuerte. Si vuelves al punto de partida, cancelas. En ☰ se puede invertir.",
        "Con teclado: <b>← →</b> giran, <b>↑ ↓</b> cambian la fuerza y <b>Espacio</b> pega. También sirve un mando.",
        "La línea de puntos muestra lo que hará la bola si pegas en ese instante.",
        "Con dos dedos, la rueda o el botón derecho mueves la cámara. ⤢ muestra la pista entera."
      ])],
      ["Modalidades", lista([
        "<b>Individual</b>: de 2 a 8, cada uno con su bola. Las bolas chocan entre sí.",
        "<b>Mejor bola</b>: rojo contra azul. Todos juegan su bola y en cada hoyo cuenta la mejor del equipo.",
        "<b>Una bola</b>: cada equipo tiene una sola bola y sus jugadores se turnan para pegarle."
      ])],
      ["Dificultad", "Elige <b>qué mapas salen</b>; la bola se comporta siempre igual." + lista([
        "<b>Fácil</b>: caminos anchos y pocos obstáculos a la vez.",
        "<b>Normal</b>: recorridos por tramos, con atajos arriesgados y piezas que se combinan (viento sobre hielo, rampas que caen en barro).",
        "<b>Experto</b>: los mapas más largos, con varios pisos, bifurcaciones, bordes sin baranda y trampas en cadena.",
        "<b>En subida</b>: parte con mapas fáciles y termina con los expertos."
      ])],
      ["Los escenarios", "La <b>gira mundial</b> sortea hoyos de los seis mundos: Jardín del Molino, Isla Pirata, Volcán Perdido, Cumbre Nevada, Feria Nocturna y Estación Orbital. También se puede jugar uno solo: 3 hoyos de una dificultad, o hasta 9 en subida. Hay molinos, tubos, cañones, géiseres, viento, hielo, barro, cintas, topes de pinball, imanes y portales."],
      ["Castigos y límites", lista([
        "Agua, lava o caerse de la pista: <b>un golpe más</b> y la bola vuelve a donde estaba.",
        "El máximo por hoyo es el <b>par más 5</b> golpes (y nunca menos de 8).",
        "En línea hay <b>45 segundos</b> por golpe. Si se acaban, suma un golpe y pasa el turno.",
        "Si la bola va muy rápido, se salta el hoyo o da la vuelta en el borde."
      ])],
      ["La estrella", "Cada hoyo tiene una ⭐. Se la lleva la primera bola que la toque. No resta golpes, pero <b>decide los empates</b>."],
      ["Los poderes", "Por la pista hay fichas redondas de colores. Pasa por encima para guardarlas (<b>caben 3</b>) y, en tu turno, <b>toca una abajo antes de pegar</b>. Cada una sirve para un solo golpe y puedes guardarla para otro hoyo. Cada bola tiene las suyas: nadie te las quita." + lista([
        "🧲 <b>Imán</b>: el hoyo atrae tu bola cuando pasa cerca.",
        "👻 <b>Fantasma</b>: atraviesas aspas, animales, láseres, puertas, topes y otras bolas.",
        "🐸 <b>Súper salto</b>: la bola sale volando por encima de muros y agua.",
        "🛟 <b>Salvavidas</b>: si caes al agua, a la lava o fuera de la pista, vuelves a la orilla y sin castigo.",
        "⏱️ <b>Congelar</b>: todo lo que se mueve se queda quieto durante tu golpe.",
        "🚀 <b>Cohete</b>: más velocidad, y ni la arena, ni el barro, ni el viento te frenan."
      ])],
      ["Las trampas", "Las fichas con forma de <b>rombo oscuro</b> son para molestar a los rivales. Se guardan aparte (<b>caben 3</b>) y las lanzas <b>cuando quieras</b>, aunque no sea tu turno: toca la ficha y elige a quién. Le cae en su <b>próximo turno</b> y dura un golpe. Cada bola puede tener solo una esperando." + lista([
        "🎈 <b>Bola gigante</b>: choca con todo y solo entra al hoyo despacio.",
        "🐜 <b>Bola pulga</b>: sale más lenta y el viento se la lleva.",
        "🙈 <b>Sin mira</b>: pega sin ver la flecha ni la línea de puntos.",
        "😵 <b>Mareo</b>: la puntería se mece sola de lado a lado.",
        "🧼 <b>Jabón</b>: la bola resbala y casi no frena.",
        "🌫️ <b>Niebla</b>: solo se ve lo que está al lado de la bola."
      ])],
      ["Los obstáculos", "También son rombos. Toca la ficha y después <b>el lugar de la pista</b> donde lo quieres. Aparece cuando termina el golpe de ese momento y <b>dura una vuelta</b>. Ojo: a ti también te molesta." + lista([
        "🧱 <b>Muro</b>: hay que rodearlo.",
        "🔴 <b>Rebotín</b>: lanza lejos a la bola que lo toque.",
        "🟤 <b>Charco pegajoso</b>: frena en seco.",
        "No se puede poner pegado a una bola, a la salida, al hoyo ni a la boca de un tubo."
      ])],
      ["Para jugar solo", "El juego suelto (<code>juegos/minigolf/</code>) se juega contra bots o con más personas en el mismo aparato, sin sala ni cuenta."]
    ]
  },
  cantapollo: {
    lema: "Un interrogatorio donde todo sale mal, de 2 a 4 jugadores.",
    secciones: [
      ["El objetivo", "Alguien robó algo y está en la silla: es <b>el pollo</b>. Solo él sabe tres cosas: <b>qué</b> robó, <b>dónde</b> lo escondió y <b>quién</b> lo ayudó. Los demás son detectives y se lo tienen que sacar. Todos pasan una vez por la silla y gana quien junte más puntos."],
      ["Preguntar", lista([
        "Los detectives se turnan. Quien tiene el turno abre la <b>libreta</b> y elige una pregunta de <b>sí o no</b> de cualquiera de las tres hojas. En el celular, la libreta se sube y se baja con el dedo.",
        "La libreta tacha sola lo que ya no calza con las respuestas. Lo que está con 🔒 es seguro; lo demás es lo que él dijo.",
        "Hay 11 preguntas por ronda con un detective, 10 con dos y 9 con tres."
      ])],
      ["Pegarle", lista([
        "Cada detective recibe <b>herramientas</b> al azar de un cajón de catorce: la merluza, la chancla de la mamá, el piano, la micro, los porotos… Se arrastran o se lanzan desde la mesa hasta el pollo (o se tocan dos veces). Se usan cuando toca preguntar, aunque no sea tu turno, y una sola vez.",
        "Cada una <b>ablanda</b> al pollo. Al llegar a cien se le sale una <b>pista segura</b>.",
        "También acercan al <b>abogado</b>. Si su barra se llena, irrumpe y prohíbe pegar por un turno.",
        "Algunas dejan secuelas: la chancla lo obliga a decir la verdad en la próxima; las cosquillas no lo dejan hacerse el loco; el temblor, la tía y la cinta le quitan pulso.",
        "Los <b>charchazos</b> son gratis: toca al pollo. Tres por detective en cada turno."
      ])],
      ["Responder con cara de palo", lista([
        "El pollo puede decir la <b>verdad</b>, mentir (<b>chamullar</b>) o <b>hacerse el loco</b>, tres veces por ronda.",
        "Después aguanta la cara: hay que mantener la burbuja al centro. Mintiendo cuesta más, y todos ven qué tan mal le fue. Ojo: con mala suerte, hasta la verdad se ve sospechosa.",
        "Sus mañas, una vez cada una: <b>llorar a mares</b> para endurecerse, <b>el silencioso</b> para que nadie se acerque a pegar, y <b>hacerse el muerto</b> para llamar al abogado."
      ])],
      ["¡Chamullo!", lista([
        "Empuja la tarjeta hacia un lado para creerle, o hacia el otro para gritar <b>«¡Chamullo!»</b>. Hay tres gritos por ronda entre todos.",
        "Si mentía, la respuesta se corrige, queda segura y él se ablanda. Si decía la verdad, el abogado se acerca y pierdes un punto.",
        "Si sus respuestas se contradicen, se pone nervioso solo y suelta cuál era mentira."
      ])],
      ["Acusar", "Toca las fotos de la libreta para marcar a tus sospechosos: qué, dónde y quién. Con las tres marcadas, en tu turno puedes acusar en vez de preguntar. Hay <b>dos intentos</b> por ronda. Si fallas, te dicen cuántas de las tres estaban bien, pero no cuáles."],
      ["Los puntos", lista([
        "<b>Si canta:</b> cada detective gana de 5 a 8 (más mientras antes) y quien acusó, 2 extra. El pollo gana hasta 9 según cuánto aguantó.",
        "<b>Si se libra:</b> el pollo gana 12 y los detectives, lo que acertó su mejor acusación.",
        "Cada chamullo pillado vale 1 punto; gritarlo en falso resta 1.",
        "En empate manda quien pilló más chamullos."
      ])],
      ["Sin trampas", "Lo que el pollo sabe no lo conoce nadie más, ni quien abrió la sala. Al terminar, cada pantalla revisa la partida entera: si alguien contestó lo que no era donde no se podía mentir, sale su nombre."],
      ["Para practicar", "El juego suelto (<code>juegos/cantapollo/</code>) se juega contra bots, de detective o de pollo, sin sala."]
    ]
  },
  clue: {
    lema: "Un crimen en el edificio, de 2 a 6 detectives.",
    secciones: [
      ["El objetivo", "En el sobre del patio hay tres cartas: <b>quién</b>, <b>con qué</b> y <b>dónde</b>. Gana el primero que acusa y acierta las tres."],
      ["Antes de empezar", lista([
        "Cada jugador elige su personaje; los sospechosos que falten hasta seis se sortean entre los que nadie eligió.",
        "Las 21 cartas que no están en el sobre se reparten entre todos. Tus cartas no son el culpable: táchalas en la <b>libreta</b>."
      ])],
      ["Las armas", lista([
        "Cada partida tiene nueve armas, una por sala al empezar, sorteadas de un catálogo de quince: entre tres y cinco <b>clásicas del edificio</b> (el Extintor, la Enceradora, la Manguera, el Candado, el Trofeo y el Taburete) y el resto <b>de Electricidad</b> (la Carta de Smith, la Transformada de Fourier, la Resistencia, el Capacitor, el Inductor, el Transistor, la Fuente de poder, el Amplificador operacional y el Diodo LED).",
        "Todos en la sala juegan con las mismas nueve; cambian de una partida a otra.",
        "Toca un arma en el tablero para ver qué hace, y al final el arma del crimen muestra cómo fue."
      ])],
      ["Tu turno", lista([
        "Tira los dos dados y avanza como mucho esa cantidad de casillas por el pasillo. Las fichas tapan su casilla. Entrar en una sala termina el movimiento, y no puedes volver a la sala de la que saliste en el mismo turno.",
        "Desde el <b>mirador</b> la <b>escalera</b> baja al hall azul, y desde los <b>lockers</b> el <b>montacargas</b> llega a la bodega: usarlos reemplaza a los dados.",
        "Si otro jugador te trajo a una sala con su sugerencia, en tu turno puedes sugerir ahí mismo sin moverte."
      ])],
      ["Sugerir", lista([
        "Al entrar en una sala puedes sugerir un sospechoso y un arma <i>en esa sala</i>. Los dos vienen a la sala.",
        "Los demás, en orden, dicen si tienen alguna de las tres cartas. El primero que tenga te enseña <b>una</b>, solo a ti; los demás solo ven que te enseñó algo.",
        "Si nadie tiene ninguna, es una pista enorme."
      ])],
      ["Acusar", "Cuando creas saberlo, acusa (en tu turno, cuando quieras). Si aciertas, ganas. Si no, quedas fuera: ya no juegas turnos, pero sigues enseñando cartas cuando te lo pidan. Si solo queda uno sin acusar mal, gana ese."],
      ["Sin servidor, sin trampas", lista([
        "Nadie reparte: la baraja se mezcla y se reparte cifrada con póquer mental (SRA), así que nadie, ni quien abre la sala, sabe las cartas de los demás ni lo que hay en el sobre. Al empezar hay unos segundos de «barajando».",
        "La carta que enseñas viaja cifrada solo para quien sugirió.",
        "Al terminar, todos revelan su semilla y cada pantalla rehace la partida entera: si alguien dijo «no tengo» teniendo, o enseñó una carta que no era suya, sale su nombre.",
        "El límite honesto: si alguien se va a mitad de partida sin revelar su semilla, sus cartas y el sobre quedan cerrados para siempre y la partida se anula."
      ])],
      ["Para practicar", "El juego suelto (<code>juegos/clue/</code>) se juega contra bots, sin sala."]
    ]
  },
  presidente: {
    lema: "El «culo»: de 3 a 10 jugadores, ronda tras ronda y sin final fijo.",
    secciones: [
      ["El objetivo", "Quedarte sin cartas antes que nadie. El orden en que se acaba da los papeles de la ronda siguiente: el primero es el <b>Presidente</b> 👑, el segundo el <b>Vicepresidente</b> 🎩, el penúltimo el <b>Viceculo</b> 🧹 y el último el <b>Culo</b> 💩; el resto es Pueblo."],
      ["Las cartas", lista([
        "Del <b>2</b> (la más baja) al <b>A</b> (la más alta normal): 2 3 4 5 6 7 8 9 10 J Q K A. Los palos no cuentan.",
        "Hay <b>dos jokers</b> en total. Con más de ocho se usan dos barajas normales más esos dos jokers (106 cartas; en mesa pequeña, 54).",
        "Se reparte todo el mazo; a unos les puede tocar una carta más que a otros."
      ])],
      ["Tu turno", lista([
        "Con la mesa limpia abres con cartas <b>del mismo número</b> (hasta cuatro; hasta ocho con dos barajas). También puedes abrir con uno o dos jokers.",
        "Sobre la mesa hay que poner <b>la misma cantidad</b> de cartas y de un número <b>más alto</b>. Si no puedes o no quieres, pasas.",
        "Cada baza da <b>una sola vuelta</b>: cada jugador juega o pasa una vez, incluido quien abre.",
        "Al terminar esa vuelta se limpia la mesa y abre quien puso la jugada más alta. Ejemplo: 1 → 2 → 3; si 3 supera, abre 3. Si pasa y la mayor era de 2, abre 2. Si el ganador se quedó sin cartas o salió, abre el siguiente con cartas.",
        "Ni el A ni el joker limpian al instante: se completa la vuelta.",
        "Si no tienes con qué superar la mesa, la pantalla pasa por ti."
      ])],
      ["Los comodines", lista([
        "Un <b>joker solo</b> supera cualquier simple o par. Los <b>dos juntos</b> superan también un trío. Se juegan solos, sin mezclarlos con cartas normales.",
        "La baza conserva su tamaño: un joker sobre un par sigue siendo una baza de pares.",
        "Solo <b>otro joker</b> supera un joker, respetando el tamaño de la baza. No sirven contra grupos de cuatro o más."
      ])],
      ["El cambio de cartas", lista([
        "Desde la segunda ronda, el Culo da sus <b>dos mejores cartas</b> al Presidente, y este le devuelve dos que elija. El Viceculo da <b>una</b> al Vicepresidente, que le devuelve una.",
        "Las mejores las da la pantalla sola: no hay nada que decidir. Lo que devuelves sí lo eliges tú; si tardas mucho, van las más bajas.",
        "El Presidente abre la ronda y los asientos se ordenan por los papeles."
      ])],
      ["Una mesa que no se acaba", lista([
        "Entre ronda y ronda puede sentarse gente nueva o levantarse quien quiera: los papeles de la ronda anterior se conservan para los que siguen.",
        "Quien pide levantarse a media ronda la termina; quien llega a media ronda espera a la siguiente.",
        "Hacen falta al menos tres para repartir.",
        "Cada ronda da puntos: tantos como jugadores quedan detrás de ti.",
        "Cuando la mitad de la mesa vota <b>✋ Acabar la partida</b>, se termina y gana quien más puntos tenga."
      ])],
      ["Nadie reparte con trampa", "No hay crupier: cada uno baraja con su candado y luego lo quita, así que nadie sabe las cartas de los demás. Las cartas del cambio viajan en sobres cerrados. Al acabar cada ronda se revelan las llaves y todos comprueban que nadie jugó cartas que no tenía; quien hizo trampa sale en rojo."],
      ["Si alguien se duerme", "Pasado un rato aparece <b>Saltarle</b>: en su turno pasa por él; en el reparto o el cambio se le levanta de la ronda. También se le puede echar con ⏏."]
    ]
  },
  catan: {
    lema: "Coloniza la isla, comercia y construye hasta llegar a la meta.",
    secciones: [
      ["El objetivo", "Llegar a la meta de <b>puntos de victoria</b> en tu turno: 10 en el juego base, 12 con Navegantes (más o menos según la sala; la cifra está arriba, junto a la bandera 🏁). Cada <b>poblado</b> vale 1, cada <b>ciudad</b> 2, y hay puntos extra por la ruta más larga, el mayor ejército y las cartas de punto de victoria."],
      ["La colocación", lista([
        "Cada uno coloca <b>un poblado y un camino</b> junto a él, y luego lo mismo en orden inverso: el último en poner el primero pone también el segundo.",
        "Un poblado nunca puede estar a un paso de otro (ni tuyo ni ajeno).",
        "Con el <b>segundo</b> poblado recibes una carta de cada terreno que toca.",
        "Quién empieza lo decide el azar entre todos, no quien abrió la sala."
      ])],
      ["Tu turno", lista([
        "<b>Tira los dados.</b> Cada terreno con ese número da una carta a cada poblado que lo toca y dos a cada ciudad: <b>bosque</b> madera, <b>colinas</b> arcilla, <b>pastos</b> lana, <b>campos</b> trigo y <b>montañas</b> mineral. El desierto no da nada.",
        "Después, en el orden que quieras: <b>comercia</b>, <b>construye</b> y <b>juega</b> una carta de desarrollo. Termina con <b>Terminar el turno</b>.",
        "Costes: camino = madera + arcilla · poblado = madera + arcilla + lana + trigo · ciudad = 2 trigo + 3 mineral (sustituye a un poblado) · carta de desarrollo = lana + trigo + mineral.",
        "Caminos y poblados tienen que tocar tu red. Hay 15 caminos, 5 poblados y 4 ciudades por jugador."
      ])],
      ["El siete y el ladrón", lista([
        "Con un <b>7</b> nadie produce. Quien tenga <b>más de 7 cartas</b> descarta la mitad (redondeando hacia abajo).",
        "Quien tiró mueve el <b>ladrón</b> a otro terreno, que deja de producir mientras esté ahí, y roba una carta al azar a alguien con un edificio al lado."
      ])],
      ["Comerciar", lista([
        "Con la <b>banca</b>: 4 cartas iguales por 1 cualquiera. Un <b>puerto 3:1</b> mejora eso a 3 de lo que sea; un <b>puerto 2:1</b>, a 2 de su recurso. Para usarlo tienes que tener un poblado o ciudad en él.",
        "Con la <b>mesa</b>: en tu turno ofreces un trato; los demás lo aceptan o no, y tú eliges con quién cerrarlo. Quien no tiene el turno puede <b>proponerte</b> otro trato."
      ])],
      ["Cartas de desarrollo", lista([
        "<b>Caballero</b>: mueve el ladrón y roba. Se puede jugar antes de tirar.",
        "<b>Construcción de carreteras</b>: dos caminos (o barcos) gratis.",
        "<b>Año de la abundancia</b>: dos recursos de la banca, los que quieras.",
        "<b>Monopolio</b>: eliges un recurso y todos te dan todas sus cartas de ese recurso.",
        "<b>Punto de victoria</b>: vale un punto, en secreto. Se revela solo cuando te da la victoria.",
        "Una carta por turno como mucho, y nunca la comprada en ese mismo turno."
      ])],
      ["Puntos especiales", lista([
        "<b>Ruta comercial más larga</b> (+2): el primero con 5 tramos seguidos. Otro se la quita al superarla; un poblado ajeno en medio la corta.",
        "<b>Mayor ejército</b> (+2): el primero con 3 caballeros jugados. Se pierde si alguien juega más."
      ])],
      ["Cinco o seis jugadores", lista([
        "La isla crece a 30 terrenos, con más puertos y más cartas de desarrollo.",
        "<b>Fase especial de construcción</b>: al acabar cada turno, los demás, en orden, pueden construir o comprar cartas (sin comerciar ni jugarlas). A quien no le llega para nada se le salta solo."
      ])],
      ["Variantes de la sala", lista([
        "<b>Baraja de eventos</b>: en vez de dados, un mazo de 36 cartas con las 36 combinaciones de dos dados. Se rebaraja cuando quedan 5. La suerte se reparte más: al final sale todo.",
        "<b>Ladrón amistoso</b>: el ladrón (y el pirata) no pueden ir junto a quien tiene 2 puntos o menos, ni robarle.",
        "<b>Maestro del puerto</b> (+2): el primero que suma 3 puntos de puerto (poblado en puerto 1, ciudad 2), y quien le supere después. La meta sube un punto.",
        "<b>Partida corta o larga</b>: la meta baja o sube dos puntos."
      ])],
      ["Lo que es distinto aquí", lista([
        "No hay servidor que tire los dados: cada tirada junta una llave secreta de quien tira y otra de otro jugador (el siguiente en la mesa, o la víctima en un robo). Ninguno puede elegir el resultado. Si alguien no contesta, lo hace otro a los pocos segundos.",
        "Cada uno roba sus cartas de desarrollo de un mazo propio que solo ve su navegador, con las proporciones de la caja. Al acabar se revelan las semillas y se comprueba que cada carta jugada fuera la de verdad: quien mintió sale en rojo.",
        "La banca no se agota, y el mazo de desarrollo tampoco.",
        "Las cartas de recurso de los rivales se ven solo como un número, pero quien abra la consola del navegador podría contarlas: en la mesa de verdad también se pueden contar."
      ])]
    ],
    modos: {
      base: { nombre: "Base", secciones: [["La isla", "Diecinueve terrenos rodeados de mar, con nueve puertos en la costa. Con cinco o seis jugadores, treinta terrenos y once puertos."]] },
      mar: {
        nombre: "Navegantes",
        secciones: [
          ["Navegantes", lista([
            "La isla principal está rodeada de <b>islotes</b>. Todos empiezan en la principal; los islotes hay que alcanzarlos por mar.",
            "<b>Barco</b> = madera + lana. Va en un tramo junto al agua y tiene que enlazar con un edificio tuyo o con otro barco tuyo. Caminos y barcos solo se enlazan a través de un poblado o ciudad propios.",
            "Una vez por turno puedes <b>mover un barco abierto</b> (el del extremo de una línea, sin edificio propio detrás) a otro sitio válido. No el que botaste este turno.",
            "El primer poblado de cada jugador en cada islote da <b>+2 puntos</b>.",
            "El <b>río de oro</b> no da oro: quien lo toca elige el recurso que quiera (uno por poblado, dos por ciudad).",
            "Con un 7 o un caballero puedes mover el <b>ladrón</b> o el <b>pirata</b>. El pirata va por el mar: roba a quien tenga un barco al lado, y mientras esté ahí no se pueden botar ni mover barcos junto a él.",
            "La ruta comercial más larga cuenta caminos y barcos juntos.",
            "Se juega a 12 puntos."
          ])]
        ]
      }
    }
  },
  minas: {
    lema: "Mina Club: buscaminas para ti solo.",
    secciones: [
      ["El objetivo", "Abrir todas las casillas que no esconden una mina. El primer clic y sus vecinas siempre están libres."],
      ["Cómo se juega", lista([
        "<b>Clic</b> en una casilla para abrirla; los huecos vacíos se abren en cadena.",
        "Un número dice cuántas minas hay entre las ocho casillas que lo rodean.",
        "<b>Clic derecho</b>, tecla <b>F</b> o pulsación larga para poner una bandera. En el móvil, el selector <b>Descubrir · Bandera</b> sobre el tablero decide qué hace un toque; mantener pulsado hace siempre lo otro.",
        "Pulsa un número que ya tenga a su alrededor tantas banderas como indica para abrir el resto de vecinas de golpe (¡cuidado con las banderas mal puestas!)."
      ])],
      ["Clasificación", "Hay tres dificultades, y cada una guarda tu mejor tiempo."]
    ]
  },
  tetrisclub: {
    lema: "Tetris Club: para ti solo, en cuatro modos (uno contra bots, con ELO).",
    secciones: [
      ["Cómo se juega", "<b>← →</b> mover · <b>↑ o X</b> girar · <b>Z</b> girar al revés · <b>↓</b> bajar rápido · <b>Espacio</b> soltar · <b>C</b> guardar · <b>E o Tab</b> cambiar de objetivo (Batalla ELO) · <b>P</b> pausa · <b>F</b> o <b>⛶</b> pantalla completa. Completa filas para limpiarlas."],
      ["En el teléfono", lista([
        "Se juega de pie o apaisado, con los botones, con gestos sobre el pozo o con ambos: <b>🎮 Controles</b> (en el menú y en la pausa) lo cambia, y también la mano, la velocidad del arrastre y la vibración.",
        "Los gestos: <b>toca</b> para girar (en la mitad izquierda, al revés), <b>arrastra</b> para mover, <b>baja y mantén</b> para caer más rápido, <b>golpe hacia abajo</b> para soltar y <b>desliza hacia arriba</b> (o toca la caja «Guardada») para guardar.",
        "<b>🎛 Acomodar pantalla</b>, dentro de Controles, muestra cada parte como un bloque: arrástralo para moverlo y tira de una esquina para estirarlo. Por ejemplo, puedes agrandar «Girar y soltar» y llevar «Siguientes» al otro lado. «Original» lo deja como venía. Se guarda en ese teléfono, con un arreglo para cada modo y cada posición, y el de la Batalla ELO vale también en la sala de Tetris."
      ])],
      ["Los modos", lista([
        "<b>Maratón</b>: hasta que el pozo se llene; el nivel sube cada 10 líneas.",
        "<b>Sprint</b>: 40 líneas lo más rápido posible. Cuenta el tiempo.",
        "<b>Ultra</b>: dos minutos para hacer tantos puntos como puedas.",
        "<b>Batalla ELO</b>: tú contra tres bots, todos contra todos, como una sala de cuatro. Lo que limpias le cae a tu <b>objetivo</b> (la diana dorada): lo cambias tocando su pozo o con <b>E / Tab</b>. Cada bot también tiene el suyo, y lo ves debajo de su pozo («→ TÚ» en rojo si eres tú). El nivel sube cada 20 segundos y desde el minuto la <b>furia</b> hace que la basura pegue cada vez más fuerte."
      ])],
      ["Tu pantalla en el computador", "Con <b>🎛 Acomodar pantalla</b> (debajo del pozo) mueves y agrandas cada bloque: el pozo, la guardada, las siguientes, los datos y, en la Batalla ELO, los rivales y la barra. También puedes esconderlos o ponerlos a lo ancho. Hay una pantalla para la Batalla ELO y otra para los demás modos, y se guardan en este navegador."],
      ["El ELO", lista([
        "Todos parten con <b>1000</b>. Cada batalla te empareja con tres bots de ELO parecido: uno algo más débil, uno parejo y uno algo más fuerte.",
        "Antes de empezar ves a tus rivales y cuánto ganarías o perderías si quedas 1.º, 2.º, 3.º o 4.º. Contra cada bot cuenta si caíste antes o después que él, y lo que se esperaba según los ELO: ganarle a uno más fuerte da más.",
        "Las primeras cinco batallas cuentan doble y hasta la quince cuentan más, para que tu ELO se acomode rápido a tu nivel.",
        "<b>Recargar no cambia la batalla</b>: los rivales salen de tu cuenta y de cuántas batallas llevas. Si dejas una a medias (recargas o te vas después del «¡YA!»), cuenta como 4.º puesto.",
        "Los rangos: Hierro, Bronce (800), Plata (1000), Oro (1200), Platino (1400), Diamante (1600), Maestro (1800), Gran Maestro (2000) y Leyenda (2200)."
      ])],
      ["Los bots", lista([
        "Cada bot tiene un nombre y una personalidad al azar: el <b>Cazador</b> va por el que va ganando y evita sumarse a quien ya atacan otros; el <b>Carroñero</b> huele sangre y remata al que está más alto, juega rápido y manda dobles y triples seguidos; el <b>Rencoroso</b> no olvida quién le pegó y devuelve el golpe, y cuanto más se enoja más rápido y más errático juega; la <b>Muralla</b> primero aguanta y después devuelve todo a quien la ataca; el <b>Caótico</b> ataca a quien se le ocurre.",
        "Tienen ánimo: el <b>estrés</b> sube con su pila, el <b>enojo</b> con cada golpe y la <b>confianza</b> con sus Tetris y sus KO. El ánimo cambia cuánto piensan, cuánto se equivocan, cuánto se arriesgan y a quién atacan. Lo ves en la carita junto a su nombre (🙂 😬 😰 😠 😡 😎), y debajo de su pozo, el porqué de su objetivo («huele sangre», «venganza», «va por el líder»…).",
        "Juegan como personas: con la pila baja dejan una columna libre para meter un <b>Tetris</b>, y cuando se ven apurados limpian lo que pueden. Se equivocan: se pasan una columna (a veces se dan cuenta y corrigen), giran de más, dudan y se asustan cuando les llega basura.",
        "Su destreza sale de su ELO, y la escalera es larga para que haya por dónde subir: hacia 1000 son lentos, apilan con huecos y se equivocan seguido; hacia 1600 usan la reserva y arman Tetris; hacia 2100 casi no fallan y miran la pieza siguiente; de 2600 para arriba juegan muy rápido (pero ninguno reacciona en menos de un quinto de segundo, como una persona).",
        "En los ELO bajos casi no se ponen de acuerdo: cada uno elige a quién atacar por su cuenta y cambia poco de idea. Los de arriba sí leen la partida y se tiran contra el que va ganando."
      ])],
      ["Entre batallas", "Al terminar ves, sin salir de la pantalla completa, tu ELO nuevo y la cuenta contra cada bot: si cayó antes o después que tú y cuánto sumó o restó. Abajo sale la siguiente batalla, con sus rivales y lo que ganarías en cada puesto, y empieza sola a los 8 segundos (desmarca «Empezar sola» si prefieres empezarla tú)."],
      ["Clasificación", "Maratón y Ultra se ordenan por puntos; Sprint por tiempo. La Batalla ELO se ordena por el <b>ELO de cada uno, ahora</b>: sube y baja con cada batalla."]
    ]
  },
  sortem: {
    lema: "sortEm: ordena la fila del 1 al N lo más rápido que puedas.",
    secciones: [
      ["Cómo se juega", "<b>← →</b> eligen un bloque · <b>Espacio</b> lo toma o lo suelta · <b>Enter</b> reinicia. Con un bloque tomado, <b>← →</b> lo cambian de lugar con su vecino. Al soltarlo, si queda pegado a su número consecutivo (el 4 justo después del 3) los dos se funden en un solo bloque que ya no se separa. Ganas cuando toda la fila es un bloque ordenado."],
      ["Los modos", lista([
        "<b>10 números</b>: del 1 al 10, para calentar.",
        "<b>20 números</b>: del 1 al 20, la fila entera de lado a lado.",
        "En la pantalla de inicio, <b>↑ ↓</b> (o un clic) cambian el modo."
      ])],
      ["Clasificación", "El reloj corre desde el primer movimiento. Cada modo tiene su propia clasificación por tiempo, y tu mejor marca sale en la Clasificación del sitio junto a tu nombre."]
    ]
  },
  bbtan: {
    lema: "BBTAN: apunta, rebota y rompe los bloques antes de que toquen el suelo.",
    secciones: [
      ["Cómo se juega", "Arrastra (o mueve el ratón) para apuntar y suelta para lanzar todas tus pelotas en fila. Rebotan en las paredes y en los bloques; cada golpe le quita un punto al número del bloque y a cero revienta. Cuando vuelven todas, la fila entera baja un escalón y aparece otra arriba."],
      ["Lo que se recoge", lista([
        "<b>+1</b>: una pelota más para la próxima ronda.",
        "<b>Láser</b> horizontal o vertical: cada pelota que lo cruza quita 4 a toda su fila o columna.",
        "<b>Dispersor</b>: lanza hacia arriba, en un ángulo al azar, la pelota que lo toca.",
        "Los láseres y el dispersor desaparecen al terminar la ronda en que se usaron.",
        "Si rompes todos los bloques de la pantalla aparece <b>NICE!</b>."
      ])],
      ["Fin y clasificación", "La partida acaba cuando un bloque llega a la última fila. Lo que compite es la <b>ronda máxima</b> alcanzada: la mejor sale en la Clasificación del sitio y desbloquea logros cada tantas rondas."]
    ]
  },
  sopa: {
    lema: "Sopa de letras: encuentra todas las palabras escondidas en la grilla.",
    secciones: [
      ["Cómo se juega", "Arrastra con el ratón o con el dedo desde la primera letra de una palabra hasta la última, en línea recta: horizontal, vertical o diagonal. Si lo que marcaste (o su reverso) es una de las palabras de la lista, queda pintada con su color y se tacha abajo. Ganas al encontrarlas todas."],
      ["Los modos", lista([
        "<b>Diaria</b>: la misma sopa para todo el sitio, 12×12 y dificultad Media. La temática rota sola cada día y la sopa cambia a medianoche de Chile, aunque estés en otro huso horario. Se juega una vez al día.",
        "<b>Libre</b>: eliges temática, dificultad y tamaño, y cada sopa es distinta. Cambiar un selector o pulsar «Nueva sopa» da otra."
      ])],
      ["Dificultad y tamaño", lista([
        "<b>Fácil</b>: palabras hacia la derecha y hacia abajo.",
        "<b>Medio</b>: agrega las diagonales.",
        "<b>Difícil</b>: también al revés, en las ocho direcciones.",
        "<b>Pequeño</b> 8×8 con 6 palabras, <b>Mediano</b> 12×12 con 10 y <b>Grande</b> 15×15 con 13."
      ])],
      ["Racha y clasificación", "La 🔥 racha cuenta los días seguidos que completas la sopa diaria: si ayer la hiciste, hoy sube uno; si te saltas un día, vuelve a empezar. Se guarda en tu navegador y, jugando con tu sesión, también en tu cuenta. En la Clasificación compite la mejor racha y, en el modo libre, el tiempo de cada dificultad y tamaño."]
    ]
  },
  electro: {
    lema: "Electrodle: adivina el componente, la fórmula y el símbolo del día, y resuelve tres desafíos eléctricos.",
    secciones: [
      ["Cómo se juega", "Escribe en el buscador y elige de la lista. Los intentos son ilimitados: cada uno te da información para el siguiente, y el modo termina cuando aciertas."],
      ["Los cuatro modos", lista([
        "<b>Componente</b>: cada intento muestra una fila con su familia, sus funciones, cuántos terminales tiene su encapsulado típico, si es polarizado, su designador en un esquemático (R, C, Q…) y su época.",
        "<b>Científico</b> (solo en Práctica): lo mismo con personas de la historia de la electricidad: nacionalidad, años de nacimiento y muerte, área, si una unidad lleva su nombre y si ganó el Nobel.",
        "<b>Fórmula</b>: ves la fórmula con las variables tapadas. Cada intento fallido destapa una y, con más fallos, llegan pistas: el área y la inicial.",
        "<b>Símbolo</b>: ves un trozo del símbolo esquemático muy ampliado. Cada intento fallido aleja la vista hasta mostrarlo entero."
      ])],
      ["Los tres desafíos", lista([
        "<b>Bandas</b>: una resistencia oculta de la serie E12. Eliges el color de sus cuatro bandas (dos cifras, multiplicador y tolerancia). Cada banda se marca verde si el color va ahí, amarillo si está en otra banda y gris si no está; la flecha dice si el valor real es mayor o menor. Tienes 6 intentos.",
        "<b>Circuito</b>: un circuito de resistencias con su fuente. Calculas lo que se pide (la corriente, la resistencia equivalente, un voltaje o la potencia que entrega la fuente) en la unidad indicada. Verde es a menos de 1,5 %, amarillo a menos de 10 %, y la flecha dice hacia dónde está. Tienes 6 intentos y al final ves la solución paso a paso.",
        "<b>Conexiones</b>: 16 fichas que forman cuatro grupos de cuatro, de fácil (amarillo) a retorcido (morado), sacados de más de sesenta temas: unidades, compuertas, Pokémon eléctricos, palabras que van después de «foto»… Ojo con las trampas: Volta y Voltio no van juntos. Eliges cuatro y envías; si tres de ellas son de un mismo grupo te avisa. A la cuarta equivocación se acaba."
      ])],
      ["Los colores", lista([
        "<b>Verde</b>: igual al correcto.",
        "<b>Amarillo</b>: en las columnas con varios valores (funciones, nacionalidad, área), tienen algo en común pero no todo.",
        "<b>Rojo</b>: distinto. En los números y en la época, la flecha ↑ o ↓ dice si el correcto es mayor o menor."
      ])],
      ["Diario y práctica", "El <b>Diario</b> es el mismo para todo el sitio y cambia a medianoche de Chile. La <b>Práctica</b> elige al azar, cuantas veces quieras, y no suma puntos."],
      ["Puntos, racha y clasificación", "Cada modo de adivinar vale 100 puntos a la primera y 10 menos por cada intento extra, nunca menos de 10. Bandas y Circuito valen lo mismo, con un mínimo de 50, y Conexiones 100 menos 20 por error; un desafío que se pierde no suma. Los puntos se acumulan día a día. La 🔥 racha cuenta los días seguidos en que aciertas Componente, Fórmula y Símbolo (los desafíos son puntos extra). En la Clasificación compiten los puntos totales y la racha; en empate gana quien tardó menos. Subir al podio se anuncia en Discord."]
    ]
  },
  /* Integrodle (juegos/club/integral/): lo que dice aquí tiene que
     coincidir con su motor.js (PUNTOS, MAX_INTENTOS, la corrección) y su
     juego.js (teclado, pistas). */
  integral: {
    lema: "Integrodle: una integral al día, la misma para todo el sitio, con seis intentos para dar con la primitiva.",
    secciones: [
      ["Cómo se juega", "Cada día hay una integral de nivel Cálculo I a III que pide alguna técnica: cambio de variable, por partes, fracciones parciales, sustitución trigonométrica, identidades, completar el cuadrado… Escribe la respuesta con el teclado de la hoja (o con el tuyo) y pulsa <b>Revisar</b>. Tienes 6 intentos."],
      ["Qué hay que escribir", lista([
        "<b>Indefinida</b> (∫ f dx): una primitiva cualquiera. No hace falta el «+ C»: cualquier constante sirve, y da lo mismo cómo la ordenes o la simplifiques.",
        "<b>Definida</b> (con límites): el valor exacto, como π/4 o ln(2)/2. Un decimal no basta: tiene que ser la expresión exacta.",
        "El logaritmo es <b>ln</b>, el valor absoluto va entre barras |x|, la raíz es √ o sqrt( ), y las potencias con ^. La vista previa muestra cómo se leyó lo que escribiste."
      ])],
      ["La corrección", lista([
        "<b>✓</b>: la derivada de tu primitiva coincide con el integrando (o tu valor con el exacto). Ganaste el día.",
        "<b>✗</b> en una indefinida: puedes abrir el gráfico «Ver dónde se separan», que dibuja el integrando junto a la derivada de lo que escribiste.",
        "<b>✗</b> en una definida: te dice cuánto vale tu respuesta y si el valor correcto es mayor ↑ o menor ↓.",
        "Un intento que no se puede leer, o uno repetido, no gasta intento."
      ])],
      ["Pistas", "Al primer fallo se destapa la técnica principal; al tercero, el paso clave (la sustitución o la descomposición que abre el ejercicio)."],
      ["Diario y práctica", "La integral del <b>Diario</b> es la misma para todo el sitio y cambia a medianoche de Chile. La <b>Práctica</b> saca integrales al azar, si quieres solo de una técnica, cuantas veces quieras, y no suma puntos."],
      ["Puntos, racha y clasificación", "Resolver al primer intento vale 100 puntos; luego 80, 65, 50, 35 y 20. Cada estrella de dificultad sobre la primera suma 10. Perder el día no suma. La 🔥 racha cuenta los días seguidos resueltos. En la Clasificación compiten los puntos totales y la racha; en empate gana quien tardó menos. Subir al podio se anuncia en Discord."]
    ]
  },
  /* Sudoku Arcade (juegos/club/sudoku/): lo que dice aquí tiene que
     coincidir con su motor.js (puntos del arcade, racha) y su game.js
     (teclas, pistas). */
  sudoku: {
    lema: "Sudoku Arcade: llena la cuadrícula de 9×9 sin repetir números, en un diario, en el clásico o contra el marcador.",
    secciones: [
      ["Cómo se juega", "La cuadrícula tiene 9 filas, 9 columnas y 9 cajas de 3×3. Cada una tiene que llevar del 1 al 9 una sola vez. Los números que vienen puestos son pistas y no se pueden cambiar. Elige una casilla y escribe un número: con el teclado de abajo, con las teclas del 1 al 9 o con el teclado numérico. Cada sudoku tiene una sola solución, así que nunca hace falta adivinar."],
      ["Los modos", lista([
        "<b>Diario</b>: un sudoku de dificultad Media, el mismo para todo el sitio. Cambia a medianoche de Chile, aunque estés en otro huso horario, y se juega una vez al día. Si lo dejas a medias, al volver sigue donde estaba.",
        "<b>Clásico</b>: un sudoku nuevo cada vez, en Fácil, Medio, Difícil o Experto. No hay vidas: un número que choca con otro se marca en rojo y puedes corregirlo. Compite el tiempo.",
        "<b>Arcade</b>: dificultad Media y tres vidas. Aquí solo entra el número correcto; los puntos dependen de lo seguido que aciertes."
      ])],
      ["Las dificultades", lista([
        "<b>Fácil</b>: se resuelve buscando el único número que cabe en una casilla o el único sitio de un número en una fila, columna o caja.",
        "<b>Medio</b>: además hay que descartar números que una caja «empuja» a una fila o columna, y pares de casillas que se reparten dos números.",
        "<b>Difícil</b>: pide pares ocultos y tríos.",
        "<b>Experto</b>: pide técnicas avanzadas como el X-Wing, el XY-Wing o el Swordfish. Lo que cuenta es la técnica que exige el sudoku, no cuántas pistas trae."
      ])],
      ["Arcade: vidas, combo y bonus", lista([
        "Un número equivocado <b>no se coloca</b>: se ve un instante en rojo, pierdes una ❤ y el combo vuelve a cero. Con las tres vidas perdidas se acaba la partida, pero los puntos que hiciste cuentan igual.",
        "Cada acierto vale 50 puntos por el <b>combo</b>: el primero ×1 y cada acierto seguido suma un 25 %, hasta ×4.",
        "Completar una <b>fila, columna o caja</b> da 150 más, y cerrar las tres de una vez, 300 extra, todo multiplicado por el combo.",
        "Al terminar el sudoku sumas un <b>bonus de tiempo</b> (5 puntos por cada segundo por debajo de 10 minutos) y 500 por cada vida que te quede."
      ])],
      ["Notas, deshacer y pistas", "Con <b>Notas</b> (o la tecla N) escribes candidatos pequeños en vez del número; al poner un número se borra de las notas de su fila, columna y caja. <b>Deshacer</b> (U o Ctrl+Z) vuelve atrás la última jugada; en Arcade solo deshace notas, porque lo colocado ya es correcto. En el Clásico hay <b>pistas</b> (H): ponen el número correcto, pero cada una suma 30 segundos a tu tiempo."],
      ["Controles", lista([
        "Clic o toque en una casilla para elegirla; las flechas del teclado la mueven.",
        "1 a 9 escriben; repetir el mismo número lo borra, igual que Retroceso, Supr o 0 (en Arcade lo acertado ya no se borra).",
        "N cambia a notas, U o Ctrl+Z deshacen y H pide una pista en el Clásico.",
        "El botón de sonido apaga la música y los efectos."
      ])],
      ["Racha y clasificación", "La 🔥 racha cuenta los días seguidos que resuelves el diario: si ayer lo hiciste, hoy sube uno; si te saltas un día, vuelve a empezar. Se guarda en tu navegador y, con tu sesión, también en tu cuenta. En la Clasificación hay una tabla para la racha, una para el Arcade (por puntos) y una por cada dificultad del Clásico (por tiempo: gana quien tarda menos). Subir al podio se anuncia en Discord."]
    ]
  },
  /* FANAL (juegos/club/fanal/): lo que dice aquí tiene que coincidir con
     motor.js (jornadas, puntos, Resonancia, llamas) y juego.js (teclas,
     poderes, jefes). No cuenta los giros de la historia: eso es del juego. */
  fanal: {
    lema: "FANAL: llevas la última luz a través de la noche, hacia el Alba, más allá y hasta el Sol. Las polillas bajan en formación hacia ella.",
    secciones: [
      ["Cómo se juega", "Rema de un lado a otro con ← → (o A y D) y dispara con Espacio; mantenerlo apretado dispara solo. En una pantalla táctil, arrastra el dedo para remar y toca para disparar. Las polillas bajan en formación, marchando al compás de la música y cada vez más rápido cuanto menos quedan. Si una escama te toca, si una polilla en picada llega a tu llama o si la formación alcanza la línea del fanal, pierdes una llama. Sin llamas, el fanal se apaga. Los cascos hundidos que flotan sobre ti te cubren, pero se rompen con cada golpe (también con los tuyos)."],
      ["Al pulso", lista([
        "La música marca pulsos en compases irregulares (7, 5, 11, 9, 10, 15, 8, 13, 14 o 17 corcheas). La llama late con cada pulso y el metrónomo de abajo enciende el que suena.",
        "Un disparo justo en un pulso sale <b>afinado</b>: dorado, con más daño, y atraviesa a la primera polilla.",
        "Cada cuatro polillas apagadas con tiros afinados sube la <b>Resonancia</b>, el multiplicador de puntos, hasta ×8. Un disparo fuera del pulso pierde lo que llevabas hacia la próxima; un golpe la devuelve a ×1.",
        "Moverte también suena: el disparo es más agudo cuanto más a la derecha estás."
      ])],
      ["La travesía", lista([
        "La historia son veinte jornadas en diez actos, y cada acto son dos: una <b>oleada</b> de polillas y su <b>jefe</b>. Cada acto tiene su cielo, sus polillas, su escala y su compás.",
        "La primera parte: <b>El enjambre</b> (la Nodriza), <b>La niebla</b> (el Faro Ciego), <b>Lo oscuro</b> (la Esfinge) y <b>El alba</b>, donde las polillas brillan solas y no disparan. El encuentro con el Alba no se gana como los otros: lee la bitácora.",
        "La segunda, <b>la otra orilla</b>: <b>Los cascos</b> (el Casco), <b>La seda</b> (la Crisálida) y <b>La hoguera</b> (la Hoguera).",
        "La tercera, <b>lo alto</b>: <b>La marea</b> (la Luna), <b>El firmamento</b> (las Siete Hermanas) y <b>El cenit</b>, donde espera <b>el Sol</b>, el último.",
        "Después del Sol la travesía sigue <b>sin fin</b>: los actos vuelven de a dos jornadas, y sus jefes con ellos, cambiados. En la primera vuelta están en <b>fase II</b>, en la segunda en <b>fase III</b>, después en <b>IV</b> y <b>V</b>, en la quinta vuelta (jornada 93) en <b>fase VI</b> y desde la sexta (jornada 111) en <b>fase VII</b>, la última.",
        "Desde la fase VI hay <b>rigor</b>: cada vuelta es un grado más dura que la anterior, sin techo, y la fase VII lo sigue sumando. Los jefes aguantan más, atacan más seguido, las escamas caen más rápido y las oleadas disparan más. El tránsito avisa cuándo sube el grado, y junto a la fase se ve qué vuelta es de ella (VII, VII (II), VII (III)…).",
        "Siempre se empieza una travesía nueva, desde la jornada 1: no hay puntos de control. Pero si cierras la página o eliges <b>Salir</b> en la pausa, la travesía queda guardada al empezar la jornada en que ibas (con tus mejoras y tus llamas), y <b>Seguir la travesía</b> la retoma desde ahí, en este o en otro dispositivo. Si el fanal se apaga, o eliges <b>Terminar la travesía</b>, se acaba para siempre.",
        "Entre jornadas se lee la bitácora de quien lleva el fanal y las cartas que hayas recuperado."
      ])],
      ["Brasas, taller y evoluciones", lista([
        "Cada <b>jefe</b> vencido da una <b>brasa</b>. Entre jornadas se abre el <b>taller</b>: cada brasa sube un nivel de una mejora (tres niveles cada una). También puedes guardarlas, o gastar dos en volver a encender una llama perdida.",
        "<b>La llama</b> (el arma): <b>Mecha corta</b> (disparas más seguido y con más tiros en el aire), <b>Llama viva</b> (más daño), <b>Punta de vidrio</b> (los tiros atraviesan más) y <b>Pabilo trenzado</b> (dos, tres y cuatro tiros por disparo, en abanico).",
        "<b>El fanal</b> (la barca): <b>Remos largos</b> (más rápido), <b>Vidrio templado</b> (empiezas cada jornada con la campana puesta, y después se rehace sola), <b>Reserva de aceite</b> (una llama más de tope por nivel) y <b>Luz larga</b> (más luz; los poderes vienen hacia ti, caen más y duran más).",
        "Cada tres niveles en una rama, <b>evoluciona</b>. La llama: Chispa → <b>Brasa</b> (los afinados atraviesan una más) → <b>Antorcha</b> (los afinados sueltan dos chispas a los costados) → <b>Faro</b> (los afinados lo atraviesan todo) → <b>Estrella</b> (todos tus tiros hacen un punto más de daño). El fanal: Barca → <b>Fanal de bronce</b> (una llama más de tope) → <b>Luciérnaga</b> (una te acompaña y se lleva las escamas que toca) → <b>Doble vidrio</b> (la campana vuelve sola) → <b>Faro errante</b> (dos luciérnagas y un pulso cada cuarenta y cinco segundos que barre las escamas cercanas).",
        "Cada tecla del 1 al 8 compra la mejora en el orden en que se ve; el 9 enciende una llama (dos brasas)."
      ])],
      ["Augurios", "Cada jornada la noche aprende algo y se vuelve un poco más dura, siempre en el mismo orden: disparan más seguido, las escamas caen más rápido, la formación marcha más rápido, te apuntan mejor, se lanzan más en picada, los jefes atacan más seguido, caben más escamas en el aire y las polillas aguantan un golpe más. Después la rueda vuelve a empezar, encima de lo anterior. El tránsito dice cuál llegó. Los jefes, además, tienen más vida cuanto más lejos estás."],
      ["Los jefes", lista([
        "<b>La Nodriza</b> levanta las alas antes de soltar un abanico de escamas, pone larvas que caen hacia tu luz y, con un aleteo, empuja el fanal hacia un costado.",
        "<b>El Faro Ciego</b> anuncia su haz con dos líneas punteadas: el sector entre ellas se ilumina. Sal de él o quédate bajo un casco. Un enjambre lo rodea y se lleva los tiros.",
        "<b>La Esfinge</b> se esconde en lo oscuro. Enciende sus marcas antes de atacar: dos puntos señalan la columna de su picada; una marca arriba, el único hueco de un muro de polvo que no se rompe a tiros. A veces oscurece tu luz.",
        "<b>El Casco</b> marca una columna con puntos y suelta su ancla por ella; te arrastra hacia él con la resaca; tira pecios que, si no te tocan, se quedan abajo como cascos chicos (más escudo); y al final suelta burbujas que revientan en un anillo.",
        "<b>La Crisálida</b> marca dónde van a caer sus hilos de seda: tocarlos no quita llamas, pero enreda los remos. Suelta crías que caen hacia tu luz y gira escamas. Al final se abre, y lo que sale es más rápido.",
        "<b>La Hoguera</b> tiene ocho fanales presos ardiendo a su alrededor: si les disparas se sueltan y reman contigo, llevándose escamas. Mientras le queden cinco presos, el fuego se come la mitad de cada golpe. Marca columnas de fuego antes de encenderlas (un casco encima te protege), lanza brasas y te atrae hacia ella.",
        "<b>La Luna</b> cruza el cielo en arco. Lanza crecientes de escamas con un solo hueco, marcado antes con dos líneas punteadas: ve a buscarlo. Tira de la marea, que arrastra el fanal de un lado a otro. En luna nueva se apaga: no se le puede dar mientras caen sus reflejos.",
        "<b>Las Siete Hermanas</b> son una constelación que gira entera. Solo se les da a las estrellas encendidas: las veladas paran la bala sin sentirla, y el velo pasa de unas a otras. Trazan su figura disparando una tras otra, dejan caer estrellas fugaces por una columna marcada, abren un anillo y, heridas, se dispersan por el cielo.",
        "<b>El Sol</b> abre coronas de escamas hacia todos lados, baja rayos por columnas marcadas (un casco encima da sombra), suelta llamaradas que caen hacia tu luz (se les puede tirar) y, herido, empuja con el viento solar y se deja eclipsar: mientras la Luna lo tapa, no se le puede dar.",
        "En cada fase los jefes vuelven con <b>otro modelo</b> (II herida, III coronada, IV hecha cielo, V del alba, VI de vidrio, VII de oro: el vidrio roto y unido con oro) y estrenan una <b>habilidad</b> propia, que se anuncia con su nombre («✦ …») y se suma a las de antes: en la fase VII usan seis, por turnos.",
        "<b>Las de la fase VI</b>: la Nodriza deja su <b>Muda</b>, una piel de vidrio que también dispara (se rompe a tiros); el Faro abre un <b>Caleidoscopio</b> de haces que se marcan antes de encenderse; la Esfinge clava <b>Esquirlas</b> en el agua, que no hay que tocar; el Casco suelta <b>Botellas</b> que flotan hacia ti y revientan (se marca hasta dónde); la Crisálida baja una <b>Vidriera</b> de vidrios con un hueco, que se pasa por el hueco o a tiros; la Hoguera derrama una <b>Colada</b> de vidrio fundido que te sigue (un casco la ataja); la Luna vuelve el <b>Agua de vidrio</b> y la barca resbala; las Siete Hermanas tejen una <b>Celosía</b> de vidrios en diagonal; y el Sol te enfoca con una <b>Lupa</b>: no te quedes en el punto, o ponte bajo un casco.",
        "<b>Las de la fase VII</b>: la Nodriza suelta <b>Pan de oro</b>, hojas que bajan meciéndose (se rompen a tiros); el Faro abre una <b>Grieta</b> de luz justo donde estás, que al encenderse se parte en dos haces que se apartan; la Esfinge esconde la luz bajo uno de <b>Tres cálices</b>, los cambia de lugar y los otros dos derraman fuego sobre su tercio del agua: sigue el de la luz; el Casco abre su <b>Cofre</b> y las monedas caen donde se marcan; la Crisálida cose el agua con una <b>Costura</b>: una aguja que pica de orilla a orilla y que hay que cruzar justo después de una puntada; la Hoguera deja caer <b>Oro fundido</b>, gotas que se vuelven charcos que queman un rato; la Luna se rodea de un <b>Halo</b> de escamas que suelta de golpe; las Siete Hermanas abren <b>Grietas del cielo</b> entre ellas, que se derraman en escamas; y el Sol manda un <b>Fulgor</b>, una ola de oro que cruza el agua: solo protege la sombra que marca en el agua, o un casco."
      ])],
      ["Los actos", lista([
        "<b>Los cascos</b>: seis cascos hundidos que derivan de lado a lado. Te cubren, pero no se quedan quietos.",
        "<b>La seda</b>: las polillas cuelgan hilos hasta abajo. Pasar por uno enreda los remos y vas más lento un momento.",
        "<b>La hoguera</b>: cada polilla que apagas puede soltar un ascua que cae. Hay más luz que nunca.",
        "<b>La marea</b>: la formación entera sube y baja con la luna; cuando baja, queda más cerca de tu luz.",
        "<b>El firmamento</b>: caen estrellas fugaces en diagonal. Antes de caer titilan un instante donde van a aparecer.",
        "<b>El cenit</b>: un poco de todo lo de antes (marea, estrellas y ascuas), a pleno sol."
      ])],
      ["Poderes y cartas", lista([
        "<b>Pabilo doble</b> (12 s): un tiro más por disparo. <b>Lente</b> (8 s): los tiros atraviesan todo. <b>Campana</b>: aguanta un golpe. <b>Aceite</b>: una llama más (hasta tu tope). <b>Destello</b>: apaga la fila más baja y se lleva las escamas.",
        "La <b>Mensajera</b> cruza arriba de vez en cuando. Si la alcanzas suelta una carta, que queda en la Bitácora para siempre (hay veinticinco en la historia; en el sin fin trae ecos), y paga entre 100 y 500 puntos.",
        "Ganas una llama extra a los 30 000, 80 000 y 150 000 puntos, y luego cada 100 000."
      ])],
      ["Puntos y clasificación", "Cada polilla vale según su tipo y su acto, multiplicado por la Resonancia, y la mitad más si el tiro fue afinado. Cada jornada suma un bonus por no recibir daño y por puntería, y cada jefe, el suyo. En la Clasificación compiten la jornada más lejana a la que llegaste (la tabla principal; a igual jornada, gana quien tardó menos) y los puntos de la travesía (los de una sola travesía, aunque la hayas retomado, sin techo). El récord de jornadas paga monedas por cada jornada, cada una más que la anterior (llegar al Sol son 1150). Subir al podio se anuncia en Discord."],
      ["Controles", lista([
        "← → o A D: remar. Espacio, Z, ↑ o W: disparar.",
        "En el taller: 1–8 las mejoras, 9 una llama.",
        "P o Esc: pausa (desde ahí, Salir guarda la travesía). M: sonido.",
        "En Opciones: líneas de barrido, aberración en los golpes, menos destellos, sacudida de pantalla y volumen de música y efectos."
      ])]
    ]
  },
  /* Atasco (juegos/club/atasco/): lo que dice aquí tiene que coincidir con
     motor.js (movidas, estrellas, pisos) y game.js (controles). No hay pistas:
     el juego es encontrar la salida uno mismo. */
  atasco: {
    lema: "Atasco: estás encerrado en el auto rojo y la salida está a la derecha. Abre el camino moviendo a los demás.",
    secciones: [
      ["Cómo se juega", "El estacionamiento es de 6×6. Cada vehículo se mueve solo por su carril: los que están de lado, a izquierda y derecha; los que están de pie, arriba y abajo. Nadie gira ni salta sobre otro, y los <b>conos</b> no se mueven nunca. Ganas cuando el <b>auto rojo</b> llega a la barrera de la derecha."],
      ["Movidas y estrellas", lista([
        "Una <b>movida</b> es soltar un vehículo en otra casilla, aunque haya avanzado varias. Soltarlo donde estaba no cuenta.",
        "Cada nivel muestra su <b>mínimo</b>, el número más bajo de movidas con que se puede resolver (calculado por la máquina, revisando todas las posibilidades).",
        "<b>★★★</b> con el mínimo. <b>★★</b> con un tercio más de movidas, y al menos dos de margen. <b>★</b> sacando el auto como sea. El marcador avisa cuando ya no alcanzan para la siguiente.",
        "<b>Deshacer</b> devuelve la última movida y la descuenta. <b>Reiniciar</b> empieza el nivel de nuevo. No hay pistas: la salida la encuentras tú."
      ])],
      ["Los seis pisos", lista([
        "Son 240 niveles en seis pisos de 40: <b>La calle</b>, los <b>Subterráneos 1 a 4</b> y <b>La bóveda</b>. Cada piso pide más movidas que el anterior.",
        "Un piso se abre cuando el anterior junta la mitad de sus estrellas (60 de 120). Dentro de un piso, cada nivel se abre al sacar el auto en el anterior.",
        "Puedes volver a cualquier nivel ya abierto para mejorar sus estrellas."
      ])],
      ["Controles", lista([
        "Arrastra un vehículo con el dedo o el ratón a lo largo de su carril; al soltarlo cae en la casilla más cercana.",
        "Teclado: flechas (o Q y E, uno por uno) para elegir un vehículo, Espacio (o Intro) para tomarlo, flechas para moverlo y Espacio para soltarlo. Z deshace, R reinicia y Esc vuelve a los pisos.",
        "Con mando: la cruceta elige y mueve, LB y RB cambian de vehículo, A toma y suelta, B deshace y X reinicia."
      ])],
      ["Clasificación", "La tabla de Atasco cuenta las <b>estrellas</b> juntadas en todos los niveles; a igualdad, gana quien sumó menos tiempo en sus mejores intentos. Solo se manda cuando el total sube, así que repetir un nivel ya ganado no cuesta nada. Tus estrellas se guardan en este navegador y, con tu sesión, también en tu cuenta."]
    ]
  },
  /* Tulones (juegos/club/tulones/): lo que dice aquí tiene que coincidir con
     motor.js (miembros, congelar) y juego.js (turnos, controles). */
  tulones: {
    lema: "Tulones: cada turno sale un tulón nuevo que trepa por el pudú y por los que ya se congelaron. Hay que superar la torre o quedas fuera: gana el último en pie.",
    secciones: [
      ["Cómo se juega", "Es para jugar por turnos en un mismo equipo, de 1 a 8 personas. En tu turno aparece tu tulón al pie de la torre y tienes el tiempo elegido (de 30 a 90 s) para trepar. Cuando se acaba, o cuando lo decides, tu tulón se <b>congela</b> donde está y pasa a ser parte de la torre: el siguiente puede pisarlo, colgarse de él y seguir subiendo."],
      ["Brazos y piernas", lista([
        "Cada brazo y cada pierna se mueve por separado: <b>A</b> el brazo izquierdo, <b>D</b> el derecho, <b>W</b> la pierna izquierda y <b>S</b> la derecha. Las teclas se cambian en ⌨ Controles.",
        "Los miembros andan <b>siempre agarrados</b>: la mano o el pie que toca el pudú, el suelo o un tulón congelado se pega solo. Cada uno lleva su tecla dibujada, en verde mientras está agarrado.",
        "Mientras mantienes una tecla, ese miembro <b>se suelta</b> y sigue al ratón (su tecla se pone naranja). Al soltar la tecla se agarra donde quede.",
        "Con algo agarrado, estirar el miembro que llevas más allá de su alcance arrastra el cuerpo hacia allá: así se trepa. Agárrate arriba con una mano y sube los pies de a uno."
      ])],
      ["La torre", "La línea roja marca la altura de la torre al empezar tu turno y tienes que superarla; la altura de un tulón se mide desde el suelo hasta su punto más alto. Si al congelarte no la pasas, quedas eliminado. Con varias personas gana el último en pie; jugando solo, sigues hasta que falles. Si eliges un límite de rondas (3, 5 o 10), la partida termina al cumplirlo. La torre completa se compara con tu récord, que se guarda en este navegador. Si un tulón sale del escenario, se pierde y queda eliminado."],
      ["En línea", lista([
        "Desde el salón se abre una <b>sala de Tulones</b> para 2 a 8 personas, cada una en su casa. Quien la abre elige el tiempo de cada turno y las rondas. En el menú cada uno aprieta <b>Listo</b>: la torre empieza sola cuando todos (dos o más) lo están. Si te pones a personalizar tu tulón, vuelves a «esperando».",
        "Los turnos van en el orden de los asientos. En el tuyo tienes 15 segundos para darle a «¡A trepar!» (si no, sales solo) y después el tiempo del turno. Mientras tanto, los demás te ven trepar en directo.",
        "Al congelarte, tu cuerpo queda en la torre de todos. La altura y si superaste la línea roja las calcula la sala con tu cuerpo, igual en todas las pantallas.",
        "Si alguien cierra la pestaña o se queda sin internet en su turno, pasado el plazo (el tiempo del turno más unos segundos) la sala lo da por eliminado y sigue el siguiente. En línea no hay pausa.",
        "Gana el último en pie; con rondas, al cumplirlas gana quien llegó más alto de los que siguen en pie.",
        "Con «Tiempo: se acumula cada ronda», cada ronda nueva suma un segundo al turno por cada otro jugador que sigue en pie. Por ejemplo, con cinco y 30 s, la segunda ronda tiene 34 s y la tercera 38 s; si en una ronda quedan tres, la siguiente suma solo 2."
      ])],
      ["Personajes", "Antes de jugar, cada jugador elige su tulón: nombre, color de piel, peinado y color del pelo, barba, color del slip (hay uno con la bandera chilena), sombrero (chupalla y de paja, entre otros), físico y tamaño, o uno de los personajes ya armados. Es solo de adorno: no cambia cómo se mueve ni cómo trepa."],
      ["Controles", lista([
        "Teclado y ratón: A, D, W o S para sostener un miembro, y el ratón (o las flechas) para llevarlo. Espacio congela antes de tiempo. P o Esc, pausa. F o ⛶, pantalla completa.",
        "Solo en computador: en el teléfono no se puede jugar, porque mover cuatro miembros con los dedos no da.",
        "Con mando: LB y RB los brazos, LT y RT las piernas, el stick izquierdo lleva, A congela y Start pausa."
      ])],
      ["Clasificación", "Jugando en la misma pantalla, Tulones no tiene tabla ni paga monedas. Las salas en línea cuentan como cualquier juego de sala: victorias, logros y monedas."]
    ]
  },
  /* ALETEO (juegos/club/aleteo/): lo que dice aquí tiene que coincidir con
     motor.js (tubos, medallas) y juego.js (controles). El lore no se cuenta:
     se descubre volando. */
  aleteo: {
    lema: "ALETEO: un pajarito vuelve al nido pasando entre tubos. Cada aleteo lo sube; si no aleteas, cae.",
    secciones: [
      ["Cómo se juega", "El pájaro avanza solo. Tú solo decides cuándo <b>aletear</b>: cada aleteo le da un impulso hacia arriba y, entre uno y otro, la gravedad lo baja. Pasa por el hueco de cada par de tubos sin tocarlos. Tocar un tubo o el suelo termina el vuelo; el techo no mata, solo frena."],
      ["Puntos y medallas", lista([
        "Cada par de tubos que pasas vale <b>1 punto</b>.",
        "Al chocar ganas una medalla según lo lejos que llegaste: <b>bronce</b> desde 10, <b>plata</b> desde 25, <b>oro</b> desde 50 y <b>platino</b> desde 100.",
        "El hueco entre los tubos se va cerrando de a poco durante los primeros tubos y después se queda igual. La velocidad no cambia nunca."
      ])],
      ["Mientras más lejos…", "…más tarde se hace. El cielo cambia con lo que avanzas, y no siempre para bien. Lo demás lo descubres volando."],
      ["Controles", lista([
        "Clic, toque, Espacio, ↑, W o Intro: aletear. El primer aleteo empieza el vuelo.",
        "P o Esc: pausa. El vuelo también se pausa solo si cambias de pestaña.",
        "Mando: A, B o RB aletean y Start pausa."
      ])],
      ["Clasificación", "La tabla <b>Vuelo</b> ordena por tubos pasados; a igualdad, gana el vuelo más corto. Cada vuelo se rehace con su semilla y sus aleteos antes de guardarse, así que solo cuenta lo que de verdad se voló. Subir al podio se anuncia en Discord."]
    ]
  },
  /* Trigon (juegos/club/trigon/): lo que dice aquí tiene que coincidir con
     motor.js (líneas, puntos, reparto) y juego.js (controles, temas). */
  trigon: {
    lema: "Trigon: arrastra piezas de triángulos al tablero hexagonal y completa líneas en tres direcciones.",
    secciones: [
      ["Cómo se juega", "El tablero es un hexágono de 96 triángulos. Abajo (o al lado, en pantallas anchas) tienes una mano de <b>tres piezas</b>; arrastra cada una hasta el tablero. Las piezas no se giran: llegan ya orientadas. Cuando usas las tres, llega otra mano."],
      ["Líneas", "Una línea es una franja de triángulos de borde a borde. Hay líneas en <b>tres direcciones</b>: horizontal y las dos diagonales. Cuando una se llena entera, se borra. Si una pieza llena varias a la vez, se borran todas juntas."],
      ["Reglas finas", lista([
        "Mientras arrastras, la sombra muestra dónde cae la pieza y las líneas que cerraría se iluminan.",
        "Una pieza que no cabe en ningún lado se ve gris.",
        "Si ninguna pieza de una mano nueva cabe, se reparte otra (hasta cuatro veces).",
        "La partida termina cuando ninguna de las piezas que te quedan cabe en el tablero y ningún poder puede hacer sitio."
      ])],
      ["Puntos", "Cada triángulo que pones suma 1. Cerrar líneas da un bono de 20, 60, 120, 200… por 1, 2, 3, 4… líneas de una vez, y si cierras líneas en jugadas seguidas armas una <b>racha</b> que multiplica ese bono (×2, ×3…)."],
      ["Poderes", "Cerrar líneas puede regalarte un poder, con más probabilidad cuantas más líneas cierres de una vez. Aparecen como botones junto al tablero y no suman puntos ni cortan la racha:" + lista([
        "🔨 <b>Martillo</b> (hasta 3): rompe un triángulo ocupado.",
        "🔄 <b>Girar</b> (hasta 3): gira 60° una pieza de tu mano.",
        "🔀 <b>Cambiar mano</b> (hasta 2): descarta tus piezas y recibe tres nuevas.",
        "💣 <b>Bomba</b> (hasta 2): rompe los triángulos alrededor de un punto del tablero.",
        "💥 <b>Segunda oportunidad</b> (muy rara, 1): cuando ya no cabe nada, borra la mitad de abajo del tablero."
      ]) + "Si ninguna pieza cabe pero algún poder puede salvarte, la partida sigue y ese botón late."],
      ["Controles", lista([
        "Arrastra con el ratón o con el dedo.",
        "Teclado: 1, 2 y 3 eligen pieza, las flechas la mueven, Enter la suelta y Esc cancela. Poderes: H martillo, G girar, C cambiar, B bomba, V segunda oportunidad.",
        "🎨 cambia el tema (Clásico, Halloween, Gris, Forest y Espacio), en modo oscuro o claro, sin perder la partida.",
        "La partida a medias se guarda en este navegador y se retoma si vuelves antes de 24 horas."
      ])],
      ["Clasificación", "Una tabla de <b>Puntos</b> (a igualdad, la partida más corta). Cada partida se rehace con su semilla y sus jugadas antes de guardarse, así que solo cuenta lo que de verdad se jugó."]
    ]
  },
  /* Ajedrez Club (juegos/club/ajedrez/): lo que dice aquí tiene que
     coincidir con motor.js (NIVELES, paso, estrellas) y juego.js. */
  ajedrezclub: {
    lema: "Ajedrez Club: ajedrez para jugar solo, contra cuatro bots o con 60 puzles.",
    secciones: [
      ["Mover", "Toca una pieza tuya y después la casilla a la que va, o arrástrala; los puntos marcan a dónde puede ir. Con teclado o mando, las flechas mueven un cursor y Enter o Espacio hacen lo mismo que tocar. Las reglas son las de siempre, todas: enroque, al paso, coronación (eliges la pieza) y tablas por ahogado, triple repetición, cincuenta jugadas o material insuficiente, que se declaran solas."],
      ["Contra bots", lista([
        "Cuatro dificultades: <b>Novato</b> (mira una jugada y a veces mueve cualquier cosa), <b>Aficionado</b> (ve los cambios de piezas), <b>Experto</b> (calcula tres medias jugadas) y <b>Maestro</b> (cuatro medias jugadas y todos los cambios).",
        "Eliges blancas, negras o al azar. Con negras empieza el bot.",
        "Tu reloj corre <b>solo mientras te toca</b>: lo que piensa el bot no cuenta. Si recargas o cierras la pestaña la partida sigue donde quedó, y el tiempo que llevabas pensando también.",
        "Rendirse, perder o hacer tablas no cuenta para nada; ganar por mate, sí."
      ])],
      ["Puzles", lista([
        "60 posiciones de partidas reales de lichess.org (de dominio público): 15 <b>mates en 1</b>, 15 <b>mates en 2</b>, 15 para <b>ganar material</b>, 10 <b>mates en 3</b> y 5 <b>desafíos</b> de mate en 4 o 5.",
        "Al abrir un puzle el rival hace su jugada; después te toca. Si aciertas, el rival responde y sigues hasta el final.",
        "En los de mate vale <b>cualquier jugada que dé mate</b>, aunque no sea la de la solución. En el resto hay que encontrar la jugada exacta.",
        "Cada puzle da de <b>1 a 3 estrellas</b>: tres sin errores ni pista, y una menos por cada error y por la 💡 pista (que marca la pieza que hay que mover). Resuelto, nunca baja de una. Una jugada equivocada se deshace y puedes volver a intentarlo.",
        "Puedes repetir cualquier puzle: cuenta tu mejor intento (más estrellas y, a igualdad, menos tiempo)."
      ])],
      ["Clasificación", lista([
        "Una tabla por cada bot, ordenada por el <b>menor tiempo de pensar</b> en una partida ganada.",
        "Una tabla de <b>puzles</b> por estrellas (180 como máximo); a igualdad, gana el menor tiempo sumado.",
        "Cada partida se rehace jugada por jugada antes de guardarse: las jugadas del bot se vuelven a calcular, así que solo cuenta lo que de verdad se jugó. Tus puzles se recuperan desde tu fila de la tabla si cambias de dispositivo."
      ])]
    ]
  },
  /* PRO PACMAN (juegos/club/propac/): lo que dice aquí tiene que coincidir
     con motor.js (puntos, racha, turbo, pulso, compuertas, Glitch, vidas) y
     juego.js (controles). */
  eclipse: {
    lema: "Sobrevive a hordas infinitas y bate tu récord de bajas.",
    secciones: [
      ["Movimiento", "Muévete con WASD o las flechas y apunta con el ratón. En móvil, usa la palanca izquierda. La mira automática apunta al rival más cercano. Toca para dirigir un disparo o arrastra para apuntar mientras mantienes el dedo en pantalla. Si desactivas la mira automática en el menú o en pausa, al soltar conservas la dirección. El arma principal repite el ataque a su propio ritmo. Usa Shift, clic derecho o el botón de tu héroe para activar su secundaria. Toca Poder o pulsa Espacio cuando se recargue."],
      ["Mejoras", "Recoge cristales y elige una de tres mejoras distintas al subir de nivel. Las 16 mejoras vuelven al sorteo y se pueden repetir indefinidamente. Cada 100% de crítico añade otro grado de daño. Los disparos que se agrupan conservan su potencia. Combina dos mejoras de nivel 2 para activar una fusión. Puedes automatizar las mejoras de nivel desde el menú o al pausar. Evita las líneas y círculos rojos."],
      ["Exploración", "Rompe cajas, busca cofres y reúne dos o tres reliquias de una familia. Los altares piden vida. Defiende la forja tres segundos para elegir un arma o un atributo. También puedes duplicar una reliquia con oro y otra pieza al azar de la misma rareza. Muévete por el círculo y aprovecha sus tres pulsos de hielo para esquivar. Los jefes y minijefes resisten estos pulsos. Abre el Atlas en la selección y la Mochila en pausa. Amplía el minimapa con Tab o un toque. Filtra los objetivos y marca un destino para ver la ruta."],
      ["Botín", "Cada cofre ofrece tres reliquias. Las llaves de las cajas abren cofres y arcas gratis. Usa dados para cambiar la oferta o veta hasta dos piezas por partida. Puedes acumular tantas reliquias como quieras. Cada copia añade un atributo. Los mercaderes rotan el surtido cada ronda. Los ídolos ofrecen una reliquia con un extra o 35 de oro a cambio de un nivel de Riesgo."],
      ["Islas", "Usa los puentes para cruzar el agua y la lava. Los enemigos terrestres también los necesitan. Esquiva junto a las campanas del santuario, busca los lotos del jardín y sella los cráteres del Mar de Ceniza."],
      ["Runas y sellos", "Las primeras doce reliquias llevan un sello distinto cada una. A los 30 segundos puedes grabar tu primera runa y luego una cada 45 segundos. Con cuatro equipadas, decide si sustituyes la más antigua o cobras oro."],
      ["Esquiva perfecta", "Esquiva justo antes de recibir un proyectil, un corte o una explosión para duplicar la cadencia de ataque durante un segundo y medio. La bonificación requiere que seas vulnerable."],
      ["Racha", "Al encadenar 25, 75, 150 bajas y cada 150 más, aparece un aro dorado. Esquiva en los siguientes cuatro segundos para atraer cristales y ganar 15 de poder."],
      ["Asedio", "Usa los primeros segundos para buscar un cofre o defender una forja. El primer evento siempre trae oro o cajas. Desde el segundo 20, sal del cerco rojo si te quedas quieto. Cada ronda dura 30 segundos. En la segunda ronda empiezan las salvas. Sigue el pasillo verde o esquiva a través de la fila. Las oleadas se intensifican y los enemigos ganan velocidad durante las tres primeras rondas. La vida y el daño de los enemigos siguen aumentando sin límite. Los ciclos conservan el progreso de ambos bandos. Desde el primer minuto llegan refuerzos en pinza, espiral o cerco. Usa la retirada para explorar. Cada ciclo dura diez minutos. Resiste el asedio del último minuto para recuperar vida y encontrar un tesoro. Después comienza otro ciclo con enemigos más fuertes."],
      ["Bestiario", "Cada isla tiene 50 especies además de dos minijefes y un guardián. Los rombos sobre el enemigo indican su rareza. Uno azul es raro, dos violetas son épicos, tres rojos son míticos y cuatro dorados son legendarios. Los comunes no tienen rombos. Los legendarios dejan ocho monedas extra y un dado. En el Atlas puedes filtrar por isla y rareza."],
      ["Guardianes", "En cada ronda aparece un minijefe en el segundo 10 y un guardián en el 22, fuera de tu campo de visión. Las puertas de duelo permiten invocar uno o dos más. Cada victoria deja un cofre gratis y atrae cristales."],
      ["Clasificación", "Compite por bajas en cada mapa. Sobrevivir cinco minutos otorga una medalla al terminar la partida. Las rachas largas atraen más enemigos. Si abandonas desde la pausa pierdes la marca."]
    ]
  },
  propac: {
    lema: "PRO PACMAN: come todos los puntos del laberinto de neón sin que te atrapen los fantasmas.",
    secciones: [
      ["Cómo se juega", "Recorre el laberinto y come todos los puntos para pasar al siguiente. Tienes <b>3 vidas</b>: si un fantasma te toca, pierdes una. Los laberintos se suceden (<b>Neón</b>, <b>Circuito</b> y <b>Reactor</b>, y vuelta a empezar), cada vez un poco más rápidos. Mientras los fantasmas están azules, corres un poco más. Los túneles de los lados te llevan al otro extremo."],
      ["Puntos y racha", lista([
        "Cada punto vale 10, multiplicado por tu <b>racha</b>: comer puntos seguidos (sin pasar más de 0,6 segundos sin comer) la sube a ×2 desde el punto 13, ×3 desde el 25, ×4 desde el 37 y ×5 desde el 49.",
        "Un <b>núcleo</b> (los cuatro que brillan) vale 50 y asusta a los fantasmas unos segundos: menos en cada nivel. Comerse uno azul vale 200, después 400, 800, 1 600 y 3 200.",
        "En el centro aparecen premios: una <b>carga de pulso</b> tras 50 puntos y un <b>chip</b> tras 130, que vale más en cada nivel (hasta 5 000). Se van a los 10 segundos.",
        "Vida extra a los 10 000 puntos y después cada 25 000, hasta tener 5."
      ])],
      ["Turbo y pulso", lista([
        "⚡ <b>Turbo</b>: cada punto carga energía. Con 35 puedes correr un poco menos de un segundo a casi el doble de velocidad.",
        "◎ <b>Pulso</b>: guardas hasta 2 cargas. El pulso aturde tres segundos a los fantasmas que estén a 6 casillas o menos (ni persiguen ni matan) y da 100 puntos por cada uno."
      ])],
      ["Los fantasmas", lista([
        "Piensan como en el arcade: cada uno elige en los cruces el camino que más lo acerca a su objetivo, y nunca da media vuelta por su cuenta.",
        "<b>Rayo</b> (rojo) te persigue directo. Cuando quedan pocos puntos corre más y ya no vuelve a su rincón.",
        "<b>Eco</b> (rosa) apunta cuatro casillas por delante de ti (si vas hacia arriba, también cuatro a la izquierda, como en el original).",
        "<b>Rebote</b> (celeste) se guía por ti y por Rayo para cerrarte el paso.",
        "<b>Tímido</b> (naranja) te persigue de lejos y se va a su rincón cuando se acerca.",
        "<b>Glitch</b> (verde, desde el nivel 3) te persigue y, cada tanto, parpadea un segundo y aparece en otro lugar, lejos de ti.",
        "Los fantasmas se turnan entre perseguirte y volver a sus rincones (en los primeros niveles, más rato en sus rincones); al cambiar, dan media vuelta.",
        "Salen de la casa a medida que comes puntos, o si pasas unos segundos sin comer.",
        "Un fantasma que te comiste vuelve a la casa y sale <b>persiguiéndote</b> aunque los demás sigan azules: solo un núcleo nuevo lo vuelve a asustar."
      ])],
      ["Compuertas", "Desde el segundo laberinto hay <b>compuertas</b> rojas que se abren y se cierran cada 8 segundos, para ti y para los fantasmas. Un segundo antes parpadean, y arriba a la derecha dice si están abiertas."],
      ["Controles", lista([
        "Teclado: flechas o WASD para moverte, Espacio o Shift turbo, E (o Q, X) pulso, P o Esc pausa.",
        "Celular: desliza el dedo en cualquier parte para girar, o usa la cruceta de abajo; ⚡ es turbo y ◎ pulso. Mientras juegas, el juego ocupa la pantalla.",
        "Mando: la cruceta o el stick para moverte, A turbo, B pulso y Start pausa.",
        "Puedes pedir el giro antes de llegar al cruce: se hace en cuanto se puede."
      ])],
      ["Clasificación", "Una tabla de <b>Puntos</b> (a igualdad, la partida más corta). Cada partida se rehace con su semilla y sus jugadas antes de guardarse, así que solo cuenta lo que de verdad se jugó."]
    ]
  },
  /* Snake Club 3D (juegos/club/snaketd/): lo que dice aquí tiene que
     coincidir con motor.js (PERFIL, PTS, CRECE, RAREZAS…) y juego.js
     (controles). */
  snaketd: {
    lema: "Snake Club 3D: la serpiente de siempre, en islas flotantes donde se puede saltar.",
    secciones: [
      ["Cómo se juega", "La serpiente avanza sola, siempre a la misma velocidad. Cada fruta te alarga y suma puntos. Se acaba si te muerdes, si chocas con un bloque o un árbol, si caes al agua o si te sales de la isla."],
      ["Saltar", lista([
        "Un salto pasa por encima de dos casillas y cae en la tercera. Sirve para cruzar tu propio cuerpo o hasta tres casillas de agua, y para subir a un bloque.",
        "Mientras saltas, tu cuerpo queda arqueado: también puedes pasar <b>por debajo</b> del arco.",
        "Para subir un escalón hay que saltar justo antes; bajar no cuesta nada. Los árboles no se pueden saltar.",
        "El <b>trampolín</b> te lanza altísimo apenas lo pisas, y un <b>portal</b> te lleva a su pareja."
      ])],
      ["Los puntos", lista([
        "Una fruta vale 10; si flota en el aire (se alcanza saltando), 25. Suma 5 por cada piso de altura de la plataforma.",
        "Cada 5 frutas aparece una <b>dorada</b> que vale 50 y dura 10 segundos.",
        "<b>Estilo</b>: cada vez que pasas por encima o por debajo de un cuerpo llenas una luz, hasta cinco. Al comer la fruta siguiente, cada luz vale 5 puntos más y se apagan todas."
      ])],
      ["Los dos modos", lista([
        "🏝️ <b>Isla</b>: saltos, agua, plataformas, trampolines y portales, sin sorpresas.",
        "🌀 <b>Locura</b>: lo mismo, y cada 4 frutas pasa algo raro durante unos segundos. Además, cada 3 frutas aparece un poder: ✂️ tijeras (te cortan por la mitad), ✨ puntos dobles u 🛡️ escudo (te salva de un choque con un cuerpo o de un meteoro)."
      ])],
      ["Las rarezas de Locura", lista([
        "🌙 <b>Gravedad lunar</b>: los saltos llegan mucho más alto y lejos.",
        "👻 <b>Fantasma</b>: atraviesas tu propio cuerpo.",
        "🍬 <b>Festín</b>: la isla se llena de caramelos de 5 puntos.",
        "🌋 <b>Terremoto</b>: los bloques marcados suben o bajan.",
        "☄️ <b>Meteoros</b>: aléjate de los círculos rojos. Si te dan en la cabeza se acaba; si te dan en el cuerpo, lo cortan. Dejan estrellas de 15 puntos.",
        "🐍 <b>Rival</b>: otra serpiente va por tu fruta. No sabe saltar: si la encierras revienta, paga 50 y deja estrellas."
      ])],
      ["Las tres islas", "<b>Chico</b> (Jardín, 15 × 15): creces 2 por fruta. <b>Mediano</b> (Templo, 21 × 21): creces 3. <b>Grande</b> (Polo, 29 × 29): creces 4. La velocidad es la misma en las tres."],
      ["Controles", lista([
        "Teclado: flechas o WASD para girar, Espacio para saltar, C cambia la cámara, P o Esc pausa.",
        "Celular: desliza el dedo para girar y toca la pantalla para saltar, o usa los botones de abajo.",
        "🎥 Hay dos cámaras: desde arriba y detrás de la cabeza. En la de atrás, izquierda y derecha giran respecto de la serpiente y ▲ salta."
      ])],
      ["Clasificación y monedas", "Una tabla para cada modo y tamaño, seis en total, por puntos (a igualdad, la partida más corta). Tu récord en cada una paga 1 moneda por cada 50 puntos. Cada partida se rehace con su semilla y sus jugadas antes de guardarse, así que solo cuenta lo que de verdad se jugó."]
    ]
  },
  /* Mundos Partidos (juegos/duelo/): coincide con motor.js y la pantalla de controles. */
  duelo: {
    lema: "El Crupier contra el Payaso, en el aire y a puros poderes.",
    secciones: [
      ["Cómo se gana", "Gana quien se lleva <b>dos rondas</b>. Una ronda termina cuando alguien se queda sin vida o a los 99 segundos, y entonces la gana quien tenga más vida. Cada ronda es en otro lugar: la feria partida, las islas que flotan y el fin del espacio."],
      ["Golpes", lista([
        "<b>Golpe</b> cuatro veces seguidas: el cuarto lanza al rival por el aire. Aprieta <b>embestir</b> para alcanzarlo y seguir pegando.",
        "<b>Golpe fuerte</b>: lento, pero manda a volar. Con arriba lo levantas y con abajo lo estrellas contra el suelo.",
        "<b>Cubrirse</b> tapa casi todo el daño, pero gasta la guardia: si se rompe, quedas abierto un momento.",
        "Si los dos embisten a la vez hay un <b>choque de golpes</b>: gana quien golpee más rápido."
      ])],
      ["Combinaciones", lista([
        "Cada luchador tiene tres, y salen mezclando golpe y fuerte mientras los golpes conectan: <b>golpe, golpe, fuerte</b>; <b>golpe, golpe, golpe, fuerte</b>; y <b>fuerte, golpe</b>.",
        "<b>El Crupier</b>: Corte de Baraja, Doble o Nada y Ruleta Relámpago. <b>El Payaso</b>: Serpentina, Martillo de Feria y Yoyó.",
        "Cada una se puede usar una vez por combo. Al terminar, aprieta embestir para seguir pegando. En el menú, «Golpes» las muestra todas con tus botones."
      ])],
      ["Energía y poderes", lista([
        "Un toque de <b>energía</b> dispara; mantenerla apretada la carga. Tienes tres barras.",
        "<b>Poder</b> gasta una barra. Hay cinco: solo (el rayo), hacia el rival, hacia atrás, con arriba y con abajo.",
        "Si los dos lanzan el rayo, los rayos <b>chocan</b>: golpea sin parar para empujar el tuyo.",
        "<b>Poder final</b>: gasta las tres barras y tiene que tocar al rival.",
        "<b>Escapar</b>: mientras te golpean, embestir gasta una barra y apareces detrás del rival."
      ])],
      ["Despertar", "Una vez por ronda, con la mitad de la vida o menos: recuperas fuerzas y tus golpes pegan más. El Crupier despliega sus cartas y el Payaso, sus globos."],
      ["Fatality", "Al ganar la última ronda, el rival queda mareado unos segundos y sale «¡Remátalo!». Aprieta <b>poder final</b> antes de que se caiga. No hace falta energía. En Práctica se prueba desde la pausa."],
      ["Los dos luchadores", lista([
        "<b>El Crupier</b> es rápido y pelea de cerca. Rayo del Siete, Ficha Cortante, Dados del Destino (pegan más mientras más alto sale el número), Castillo de Naipes y Giro de Ruleta. Su final es el Siete de la Suerte.",
        "<b>El Payaso</b> es más lento, llega más lejos y pega más fuerte. Aliento de Fiesta, Auto Chocador, Caja Sorpresa (una trampa que salta cuando el rival se acerca), Globo Sorpresa y Brazos Locos. Su final es La Última Risa."
      ])],
      ["Formas de jugar", "Contra la máquina en tres niveles, dos personas en el mismo equipo (un teclado, o uno o dos mandos), práctica y «Ver pelear», donde la máquina maneja a los dos. El juego tiene destellos fuertes: se bajan en Opciones."]
    ]
  },
  /* FILO (juegos/club/filo/): lo que dice aquí tiene que coincidir con
     motor-*.js, control.js y solo/filo-niveles.js (medallas y monedas). */
  filo: {
    lema: "FILO: cruza los techos de Nimbo corriendo, saltando y cortando, contra el reloj.",
    secciones: [
      ["Cómo se juega", "Llueve siempre en Nimbo, y eres Centella. Corre de un extremo al otro de cada nivel lo más rápido que puedas. <b>Un golpe te derriba</b>, y a los enemigos también: vuelves al último punto que pisaste, el reloj no se detiene y los que ya cortaste siguen caídos. Los tres primeros niveles enseñan paso a paso: el 1, lo básico con la katana; el 2, el mazo; el 3, la pistola (las lecciones se apagan en Ajustes)."],
      ["Moverse", lista([
        "<b>Correr por los muros</b>: salta hacia una pantalla gigante sin soltar el avance y correrás por ella. Salta otra vez para salir disparado hacia el otro lado.",
        "<b>Deslizarse</b>: pasas por debajo de los ductos y tomas velocidad. Hazlo antes de un borde y tu salto llega más lejos.",
        "<b>Impulso</b>: un tirón hacia donde miras. En el aire, mantenlo apretado para frenar el tiempo, esquivar de lado y elegir la salida; al soltarlo, sales.",
        "Un tubo <b>ámbar</b> marca desde dónde saltar, y uno <b>cian</b>, dónde caer."
      ])],
      ["La espada", lista([
        "Un corte basta, si el rival no se está cubriendo.",
        "<b>Rompe la guardia</b> con el cuerpo: deslízate contra él, embístelo con el impulso o cáele encima. Sale volando y queda abierto.",
        "<b>Remata</b>: con un corte vuelas hasta un rival abierto que tengas cerca. Cuando cae uno, los que están a su lado se descuidan un momento: sigue cortando y arma una cadena.",
        "Si cortas justo cuando llega una bala, <b>vuelve a quien la disparó</b>.",
        "Cada corte carga la <b>Estocada</b>. Cuando se llena, atraviesas de un tirón a quienes estén en línea recta."
      ])],
      ["El mazo (nivel 2)", lista([
        "Pega tarde, pero más lejos: haz clic <b>un poco antes</b> de llegar. Un golpe se lleva a todos los que tengas delante.",
        "Al del escudo y al ronin el primer golpe les <b>rompe la guardia</b> y el segundo los termina.",
        "<b>En el aire</b>, caes con todo sobre ellos: mientras más alto, más ancha es la onda.",
        "Mientras golpeas, el mazo <b>tapa las balas</b> de frente.",
        "El poder es el <b>Terremoto</b>: una grieta que se lleva a los que tengas en línea."
      ])],
      ["La pistola (nivel 3)", lista([
        "En «A quemarropa» no llevas espada: el mismo botón <b>dispara</b>. Son seis balas; <b>R</b> las recarga, sin balas se recarga sola, y el <b>impulso las repone al instante</b>.",
        "Lo que brilla en <b>verde</b> se dispara: abre puertas y hace caer las pantallas y el contenedor por los que sigues. Sin esos tiros no se avanza.",
        "Un <b>bidón rojo</b> se lleva a todos los que tenga cerca. También puedes romper una bala en el aire con la tuya.",
        "El del escudo aguanta dos tiros y el tercero lo abre. El ronin desvía las balas: dispárale cuando el aro se ponga <b>dorado</b>.",
        "El poder es la <b>Ráfaga</b>: un tiro para cada uno de los que tienes al frente.",
        "En el celular, el tiro sale hacia donde tocas. Con mando, la mira se arrima un poco a lo que tienes cerca."
      ])],
      ["Los enemigos", lista([
        "Antes de disparar se les enciende una luz. Si te quedas quieto, te dan; si no paras de moverte, casi nunca.",
        "Una punta magenta alrededor de la mira avisa que te apunta alguien que no estás viendo.",
        "El <b>vigía</b> dispara. De cerca se cubre y un corte de frente rebota: rómpele la guardia, o corta cuando el aro de su golpe se pone <b>dorado</b>. También puedes devolverle la bala, si cortas justo cuando llega; hacer clic sin parar no la devuelve.",
        "El del <b>escudo</b> tapa el frente: deslízate contra él, pásalo por el lado o cae desde arriba. Una bala devuelta también le abre la guardia un momento.",
        "El <b>mastín</b> te persigue, se agacha y salta. Córtalo en el salto.",
        "El <b>ronin</b> viene con espada y de frente tapa tus cortes. Cuando va a atacar lo rodea un aro rojo: corta apenas se ponga <b>dorado</b> y las espadas chocan; queda abierto un segundo para rematarlo. A algunos hay que ganarles dos choques. También cae por el lado, por detrás, desde arriba o si lo esquivas con impulso o deslizándote. Hacer clic sin parar no sirve."
      ])],
      ["Sin fin", lista([
        "Se abre al terminar el nivel 1. La ciudad se arma sola, distinta cada vez, y compiten los <b>metros</b> que avanzas.",
        "Partes con <b>tres vidas</b> y puedes juntar hasta cinco. Un tramo <b>limpio</b> es el que terminas con todos los rivales abajo y sin caer: cuatro seguidos son una vida, y cada vida pide un tramo más que la anterior. Si caes, la cuenta vuelve a cero.",
        "Cada tres tramos <b>cambia el arma</b>: katana, mazo, pistola, y después al azar. Con la pistola hay que abrir a tiros los portones y las salidas.",
        "El <b>Apagón</b> te sigue por detrás: si te alcanza, pierdes una vida."
      ])],
      ["Las zonas de «Sin fin»", lista([
        "Cada <b>5.000 metros</b> se cruza una compuerta y cambian el mapa, los rivales y lo que hay que aprender. Llegar a una zona nueva regala una vida, y desde entonces la puedes <b>practicar</b> desde la portada (la práctica no cuenta para la tabla).",
        "<b>Los Canales</b> (5.000 m): en el aire, salta otra vez mirando una argolla y te cuelgas de ella. Las barcas se hunden al pisarlas y el agua no perdona. Corta la cuerda del buzo, engánchate a la libélula y salta la onda de la raya.",
        "<b>La Fundición</b> (10.000 m): todo va al mismo compás. Las planchas celestes y las ámbar se turnan: si tiemblan en rojo, ya se van. El Fogonero cae solo con la caldera abierta; al Yunque se le pega desde el aire.",
        "<b>La Penumbra</b> (15.000 m): un barrio sin luz. Tu impulso alumbra: las sombras son humo hasta que las encandilas. El búho solo ve lo que está alumbrado, y de los farsantes el verdadero es el que hace sombra en el piso.",
        "<b>La Corona</b> (20.000 m): salta y, en el aire, salta otra vez: caes hacia el techo y corres por ahí. A quien cuelga de cabeza hay que ir a pelearle a su lado.",
        "La dificultad sube hasta los <b>30.000 metros</b>; de ahí en adelante se queda igual y la carrera sigue mientras te queden vidas."
      ])],
      ["El reloj y las medallas", "El reloj parte con tu primera tecla: puedes mirar el nivel con calma antes de salir. Cada nivel tiene un tiempo de bronce, uno de plata y uno de oro. Terminar un nivel abre el siguiente. Desde tu segunda carrera te acompaña una <b>silueta</b> celeste, que repite tu mejor carrera tal como fue (se apaga en Ajustes)."],
      ["Modo tranquilo", "El tiempo va más lento y el juego perdona más. Sirve para aprender y también abre el nivel siguiente, pero sus tiempos no entran en la clasificación ni dan medallas."],
      ["Controles", lista([
        "Computador: WASD para correr, mouse para mirar, Espacio salta, C se desliza, clic corta (o dispara), clic derecho o E da el impulso, Q usa el poder, R recarga la pistola, Retroceso empieza de nuevo y P o Esc pausa. Puedes <b>cambiar las teclas</b> y los botones del mouse en «Controles», desde la portada o la pausa.",
        "Celular: corres sin tocar nada. Arrastra el dedo para mirar, deslízalo rápido hacia arriba para saltar y hacia abajo para deslizarte, toca para cortar o disparar, y mantén y suelta para el impulso. Cuando el poder se carga, aparece su botón a la derecha; con la pistola, también el de recargar. En el borde izquierdo, arrastra de lado para correrte y hacia abajo para frenar.",
        "Mando: palancas para correr y mirar, A salta, B se desliza, gatillo derecho corta o dispara, gatillo izquierdo da el impulso, Y usa el poder y X recarga la pistola.",
        "Si te mareas, apaga en Ajustes el balanceo, la inclinación y la estela."
      ])],
      ["Clasificación y monedas", "Una tabla para cada nivel, por tiempo, y otra de «Sin fin», por metros. Terminar un nivel paga 40 monedas; el bronce suma 30, la plata 60 y el oro 120, una sola vez cada uno. «Sin fin» paga 30, 50, 80 y 120 monedas al llegar a 250, 600, 1.200 y 2.500 metros, también una vez. Cada carrera se vuelve a correr entera, tecla por tecla, antes de guardarse, así que solo cuenta lo que de verdad se corrió."]
    ]
  },
  /* PRO TILES (juegos/club/protiles/): lo que dice aquí tiene que coincidir
     con motor.js (fichas, escape, largas, velocidad) y juego.js (controles). */
  protiles: {
    lema: "PRO TILES: toca las fichas al ritmo de trece canciones que nunca terminan: ocho clásicas a piano y cinco niveles nuevos con música propia. Un error y se acaba.",
    secciones: [
      ["Cómo se juega", "La pantalla tiene <b>cuatro carriles</b> y las fichas negras bajan por ellos. Tócalas en orden, de abajo hacia arriba: cada ficha es una nota de la melodía y suena con piano de cola. La primera, en coral, empieza la canción."],
      ["Lo que termina la partida", lista([
        "Que una ficha negra se escape por abajo sin tocarla: se pierde cuando más de la mitad de la ficha ya salió por abajo, así que todavía puedes tocarla mientras se ve su mitad de arriba.",
        "Tocar un carril donde no hay ficha (con el dedo, tocar una ficha ya tocada o una de más arriba no cuenta como error)."
      ])],
      ["Fichas largas", "Las fichas largas (con un punto coral) se <b>mantienen</b>: con el teclado, hasta que pasan enteras; con el dedo, hasta la altura donde las tocaste. Si la completas (al menos un 80 %), suma un bono: +1 por una de 3 filas, +2 por una de 4, +4 por una de 6."],
      ["Niveles nuevos", "<b>Marea</b> (afro house, con kalimba), <b>Altiplano</b> (folclor electrónico, con zampoña), <b>Derrape</b> (phonk, con cencerro), <b>Píxel</b> (chiptune) y <b>Vértigo</b> (drum and bass, con coro). La música suena completa y tú tocas la melodía que le falta, sobre un escenario que se mueve con el ritmo y cambia a medida que ganas estrellas. Traen <b>fichas dobles</b>: dos fichas unidas por una barra, una en cada carril. Hay que tocar las dos, en cualquier orden, y cada una suma 1. Dejar una sin tocar termina la partida."],
      ["Puntos y estrellas", "Cada nota suma 1, más el bono de las largas. Con 100, 250 y 450 puntos ganas tres estrellas; con 700, 1 000 y 1 400, tres coronas; con 2 000, el <b>mundo</b>. La pantalla acelera sin parar, así que cada punto cuesta más que el anterior."],
      ["Clásicas a piano", "Ocho canciones de verdad, una por género (música libre de Pixabay), transcritas y adaptadas a piano: chill pop (<b>Cristal</b>), lo-fi (<b>Medianoche</b>, la más tranquila), reggaetón (<b>Calle</b>), tropical house (<b>Verano</b>), synthwave (<b>Neón</b>), disco (<b>Latido</b>), K-pop (<b>Estrellas</b>) y EDM (<b>Despegue</b>, la más rápida). Cada ficha es una nota de su melodía, con su ritmo: el dembow del reggaetón, los acordes picados del chill pop, las octavas del disco. Se tocan enteras (intro, estrofa, estribillo) y después vuelven a empezar sin fin, igual para todos; cada dos vueltas el estribillo sube un tono. La <b>mezcla infinita</b> encadena el estribillo y la estrofa de las ocho, como una sesión de DJ, y el tempo se adapta a cada una."],
      ["Controles", lista([
        "Táctil o ratón: toca las fichas.",
        "Teclado: D, F, J y K son los cuatro carriles (se cambian en ⚙ Ajustes). Esc o P pausa; tras la pausa hay una cuenta de 3.",
        "⚙ Ajustes (en el menú y en la pausa): elige otra tecla para cada carril y una de cinco paletas de colores (Clásico, Medianoche, Menta, Atardecer y Neón) para el menú y las clásicas; cada nivel nuevo trae la suya. Se recuerdan en este navegador.",
        "⛶ (junto al sonido, o en la pausa): pantalla completa, donde el navegador la permite.",
        "En el menú, 1 a 8 eligen una clásica.",
        "Mando: ← y ↓ de la cruceta, A y B son los cuatro carriles; Start pausa."
      ])],
      ["Clasificación", "Hay <b>un top por canción</b> y otro para la <b>mezcla</b> de las ocho clásicas: catorce tablas, por puntos (a igualdad, la partida más corta). Cada partida se rehace nota por nota con su semilla antes de guardarse, así que solo cuenta lo que de verdad se tocó."]
    ]
  },
  /* Pokelike (juegos/club/pokelike/): lo que dice aquí tiene que coincidir
     con motor.js (mapa, combate, Liga, Ruta Infinita, puntaje) y juego.js. */
  pokelike: {
    lema: "Pokelike: un roguelike de Pokémon de Kanto. Recorre un mapa distinto cada vez, gana las ocho medallas y vence a la Liga. Versión de prueba: el equilibrio puede cambiar.",
    secciones: [
      ["Cómo se juega", "Elige a <b>Bulbasaur, Charmander o Squirtle</b> y avanza por un mapa de capas: en cada paso eliges uno de los caminos que bajan. Cada gimnasio tiene su mapa, que termina en el líder; al vencerlo ganas su medalla y pasas al siguiente. Son <b>ocho gimnasios y la Liga Pokémon</b>. Si caen todos tus Pokémon, la partida termina."],
      ["El mapa", lista([
        "🌿 <b>Salvaje</b>: un combate contra un Pokémon de la zona.",
        "◓ <b>Captura</b>: elige uno de tres Pokémon para tu equipo (hasta 6). Con el equipo lleno, eliges a quién reemplaza.",
        "👤 <b>Entrenador</b>: un combate contra su equipo, que da más experiencia.",
        "✚ <b>Centro Pokémon</b>: cura a todo el equipo.",
        "El nodo del líder muestra la medalla que entrega; el ojo encima deja ver su equipo y sus debilidades."
      ])],
      ["Combate", "Es de <b>uno contra uno</b>: pelea el primero vivo de tu equipo hasta caer, y entra el siguiente. En <b>AUTO</b> (por defecto) tu Pokémon usa el ataque que más daño hace; apágalo para elegir tú cada movimiento. Los ataques siguen la tabla de tipos moderna. Ganar da experiencia: se sube de nivel, se aprenden ataques y se evoluciona."],
      ["La Liga", "La Calle Victoria no tiene hierba ni Centros Pokémon: solo entrenadores y capturas. Antes de Lorelei el equipo se cura entero, y entre cada miembro del Alto Mando también. Son cuatro del Alto Mando y el Campeón, con seis Pokémon cada uno."],
      ["Ruta Infinita", "Al ganar la Liga puedes seguir: pisos sin fin de entrenadores y capturas, con Centros Pokémon cada tanto. Los rivales parten en nivel 75 y suben cada <b>3 victorias</b>. Las capturas sirven para la Pokédex, pero salen más bajas que los rivales."],
      ["Puntaje", lista([
        "100 por cada medalla y 150 por cada miembro del Alto Mando.",
        "500 por vencer al Campeón: ganar la Liga son 1 900.",
        "En la Ruta Infinita, cada victoria suma 50 más 10 por cada nivel de dificultad."
      ])],
      ["Controles", lista([
        "Toca o haz clic en los caminos del mapa; el mapa se desplaza solo hasta tus opciones.",
        "Ordena tu equipo arrastrando desde las rayitas (o con ↑↓ del teclado).",
        "En combate: 1–4 eligen movimiento, A cambia AUTO y V la velocidad (×1, ×2, ×4).",
        "La partida se guarda sola en este navegador."
      ])],
      ["Clasificación", "Dos tablas: <b>Puntaje</b> (a igualdad, la partida más corta) y <b>Pokédex</b> (especies distintas que pasaron por tu equipo en esa partida). Cada partida se rehace con su semilla y sus decisiones antes de guardarse, así que solo cuenta lo que de verdad se jugó."]
    ]
  },
  /* PRO HERO (juegos/hero/): lo que dice aquí tiene que coincidir con su
     motor (core/engine.js: puntos, multiplicador, Star Power, estrellas),
     con juegos/hero.js (estrellas doradas y azules, monedas) y con
     redHero en motor.js (la sala). */
  hero: {
    lema: "PRO HERO: toca guitarra, bajo, teclado o batería sobre canciones de Clone Hero. Acierta las notas cuando llegan a la línea, encadena rachas y junta estrellas.",
    secciones: [
      ["Cómo se juega", "Las notas bajan por la autopista hacia cinco botones de colores (cuatro o cinco tambores en la batería). Cuando una nota llega a su botón, <b>pisa su traste y rasguea</b> a la vez. Con el modo <b>Todo taps</b> (el que viene puesto) basta con pisar el traste justo a tiempo, sin rasguear. Los acordes se pisan enteros; una nota larga se mantiene apretada hasta el final."],
      ["Puntos y racha", lista([
        "Cada nota vale 50 por gema, por el multiplicador.",
        "El multiplicador sube cada 10 notas seguidas, hasta ×4. Un fallo, o rasguear sin nota, lo devuelve a ×1.",
        "Las notas largas suman mientras las mantienes.",
        "En los solos, cada nota acertada da 100 de bono al terminar el solo."
      ])],
      ["Star Power", "Las frases de notas con brillo azul cargan la barra de Star Power si las aciertas <b>todas</b>. Con media barra o más, actívalo (Espacio o el botón del mando): duplica el multiplicador hasta que la barra se vacía. Mover el whammy en una nota larga de Star Power también la carga."],
      ["Estrellas", lista([
        "Al terminar, el puntaje se compara con lo que vale la canción tocada sin multiplicador: de 0 a 5 estrellas.",
        "<b>★ Doradas</b>: solo en <b>Experto</b>, o en la dificultad más alta que tenga ese instrumento en esa canción. En cualquier otra dificultad las estrellas son <b>★ azules</b>.",
        "En la lista de canciones se ven tus mejores estrellas de cada canción: primero las doradas y, detrás, las azules que tengas de más.",
        "Cada canción terminada se vuelve a tocar en tu navegador con lo que hiciste, nota por nota, antes de guardarse: solo cuenta lo que de verdad se tocó."
      ])],
      ["Monedas", lista([
        "50 por cada canción terminada (las primeras 15 de cada día).",
        "100 por cada estrella dorada y 50 por cada azul, una sola vez por estrella y por canción.",
        "Si una estrella azul pasa a dorada, se pagan los 50 que faltaban."
      ])],
      ["Clasificación", "Hay una sola: la <b>general</b>, por estrellas doradas sumadas en todas las canciones; en empate, desempatan las azules. Debajo del botón «Jugar» de cada canción está su top de puntajes: aparece si te quedas unos segundos en la canción, para no bajar datos mientras recorres la lista."],
      ["En línea", "Abre una sala de PRO HERO en el salón (de 2 a 8). Quien dirige elige la canción; cada uno elige su instrumento, su dificultad y el modo de notas, y marca «Listo». La canción se descarga en cada computador y arranca a la vez para todos. Cada uno ve las autopistas de los demás en vivo y, al final, el puntaje de todos. Las estrellas y monedas se ganan igual que tocando solo."],
      ["Controles", lista([
        "Teclado: trastes A S D F G, rasgueo ↑ ↓ o Intro, Star Power Espacio, pausa Esc.",
        "Batería: D F J K L los tambores y Espacio el bombo.",
        "Guitarras y mandos (Xbox, PlayStation): se configuran en <b>Controles</b>, igual que las teclas.",
        "Pausa: al volver, la canción retrocede un poco y cuenta 3, 2, 1. En una sala no hay pausa."
      ])]
    ]
  },
  /* PRO DEFENDER (juegos/club/prodefender/): lo que dice aquí tiene que
     coincidir con js/engine.js y js/data/ (reinos, rondas, torres) y con
     monedasProdefender en monedas.js. */
  prodefender: {
    lema: "PRO DEFENDER: un tower defense de veinte reinos y cinco mundos vivos, con cien rondas cada uno. Coloca defensores junto al camino y que no pase nadie.",
    secciones: [
      ["Cómo se juega", "Los atacantes recorren el camino de un extremo al otro, y cada uno que llega te quita vidas. Elige un defensor de la tienda, colócalo junto al camino (no encima, ni pegado a otro) y pulsa <b>▶ Ronda</b>. Al perder todas las vidas la partida se acaba."],
      ["Oro y mejoras", "Cada atacante eliminado da oro, y cada ronda superada da un bono. Con ese oro compras defensores y los mejoras: cada uno tiene <b>dos caminos de cuatro mejoras</b>, pero solo uno puede pasar del nivel 2. Vender devuelve el 75 % de lo invertido."],
      ["Reinos", lista([
        "Cinco reinos: Prado Esmeralda, Dunas de Ámbar, Glaciar Cristal, Caldera Volcánica y Nexo del Vacío, cada uno con su mapa, sus atacantes y su jefe.",
        "Superar la <b>ronda 50</b> de un reino abre el siguiente, y cada reino trae dos defensas nuevas.",
        "La <b>Segunda Era</b> suma cinco reinos más (Pantano Sombrío, Cumbres Tormentosas, Fosa Abisal, Ciudadela de Engranajes y Trono del Eclipse), que se abren a todos <b>uno por día</b>, sin tener que pasar por los anteriores. Cada uno vende menos defensas clásicas y trae una nueva y su héroe.",
        "La <b>Tercera Era</b> (Necrópolis Olvidada, Jardín de Esporas, Laberinto de Espejos, Archipiélago Celeste y La Noche Eterna) es la más difícil y también se abre un reino por día. Trae reglas propias: <b>pactos</b> al empezar y cada diez rondas (eliges uno de tres, con una ventaja y una carga para toda la partida, o ninguno), <b>eventos</b> en una ronda de cada cinco (Luna de Sangre, Apagón, Lluvia de Estrellas…, anunciados en la vista previa), el <b>Poder del Reino</b>, que se carga eliminando enemigos y se lanza donde quieras (tecla V), y el <b>héroe a elección</b> entre los diez.",
        "La <b>Cuarta Era</b> (Templo de Jade, Circo de las Sombras, Biblioteca Infinita, Cinturón Estelar y El Corazón del Tiempo) se abre un reino por día desde el 1 de noviembre. Tiene pactos, eventos y Poder del Reino como la Tercera, pero el héroe se elige entre <b>cinco héroes nuevos</b>, cada reino trae una <b>defensa nueva</b> y un <b>jefe</b> con habilidades nunca vistas, y desde la ronda 60 llegan los <b>eventos de titanes</b>, más seguidos y con más enemigos grandes.",
        "Los <b>Mundos Vivos</b> (Expreso de Navidad, Ciudad Neón, Reino de Caramelo, Valle de las Cuatro Estaciones y El Cartucho Perdido) se abren <b>uno por semana</b> desde el 22 de diciembre, y solo piden haber llegado a la ronda 50 del Prado. En ellos el mapa se mueve y <b>se toca</b>: el tren que cruza el camino, los regalos que caen, los puentes que se cambian, el chocolate, el Gran Árbol que trae cada estación y los bloques sorpresa. Cada mundo tiene su música, su defensa nueva, su héroe y su jefe.",
        "Hay jefes en las rondas 25, 50, 75 y 100, y rondas especiales cada diez.",
        "Si pierdes, puedes reintentar la ronda desde su comienzo hasta tres veces por partida."
      ])],
      ["Atacantes", "Algunos exigen preparar algo antes: los <b>camuflados</b> solo los ven las torres con detección, los <b>voladores</b> esquivan morteros y minas, y el <b>blindaje</b> resta daño a cada golpe. La vista previa de arriba dice qué viene en la ronda siguiente; el Almanaque, el resto."],
      ["Monedas y clasificación", "Cada reino tiene su clasificación: tu récord es la ronda más alta que superaste. Cada ronda nueva de ese récord paga <b>20 monedas por el número del reino</b>, una sola vez: 20 en el Prado, 40 en las Dunas, 60 en el Glaciar, 80 en la Caldera y 100 en el Vacío, así que llegar a la ronda 100 son 2 000, 4 000, 6 000, 8 000 y 10 000. Los demás reinos y los Mundos Vivos pagan como el Vacío: 100 por ronda, 10 000 cada uno. Si tu récord era la 60 y llegas a la 70, cobras solo esas diez rondas. Antes de pagar, Juegos vuelve a jugar tu partida para comprobarla."],
      ["Controles", lista([
        "Clic en un defensor de la tienda y luego en el mapa para colocarlo (con Shift, varios seguidos). Clic sobre una torre para ver sus mejoras. En los Mundos Vivos, un clic (o un toque) en lo que brilla del mapa lo activa.",
        "Teclado: Espacio empieza la ronda, F cambia la velocidad, P pausa, M silencia. 1-9, 0, - y = eligen defensor; Z y X mejoran cada camino; Supr vende y Tab cambia el objetivo. En la Tercera y la Cuarta Era, H elige héroe y V apunta el Poder del Reino.",
        "La partida se guarda sola entre rondas: puedes salir y seguir después."
      ])]
    ]
  },
  /* 2048 (juegos/club/dosmil/): lo que dice aquí tiene que coincidir con
     motor.js (fusiones, fichas nuevas) y juego.js (controles). */
  dosmil: {
    lema: "2048: desliza las fichas del tablero, junta dos iguales y llega a la ficha 2048.",
    secciones: [
      ["Cómo se juega", "Cada jugada empuja <b>todas</b> las fichas hacia un lado (arriba, abajo, izquierda o derecha) hasta que chocan con el borde o con otra ficha. Dos fichas con el mismo número que chocan se <b>juntan</b> en una sola con la suma. Después de cada jugada aparece una ficha nueva en una casilla vacía: un 2, o a veces un 4."],
      ["Reglas finas", lista([
        "Cada ficha se junta una sola vez por jugada: una fila 2 2 2 2 empujada a la izquierda queda 4 4, no 8.",
        "Una jugada que no mueve nada no cuenta y no hace aparecer ficha.",
        "Llegar al <b>2048</b> no termina la partida: puedes seguir hacia el 4096 y más allá.",
        "La partida termina cuando el tablero está lleno y no hay dos fichas iguales vecinas."
      ])],
      ["Puntos", "Cada vez que dos fichas se juntan sumas el valor de la ficha nueva: juntar dos 8 da 16 puntos."],
      ["Controles", lista([
        "Flechas o WASD, o desliza el dedo sobre el tablero.",
        "P o Esc: pausa. La partida también se pausa sola si cambias de pestaña.",
        "Mando: la cruceta o el stick mueven y Start pausa."
      ])],
      ["Clasificación", "Dos tablas: <b>Puntos</b> (el puntaje de la partida; a igualdad, la más corta) y <b>Ficha</b> (la ficha más alta; a igualdad, quien llegó antes a ella). Cada partida se rehace con su semilla y sus jugadas antes de guardarse, así que solo cuenta lo que de verdad se jugó."]
    ]
  },
  /* Metro Rush (juegos/club/metrorush/): lo que dice aquí tiene que
     coincidir con su motor.js (puntos, multiplicador, poderes, estaciones,
     tropiezos) y su juego.js (teclas, gestos y mando). */
  metrorush: {
    lema: "Metro Rush: corre por las vías, esquiva los trenes y llega lo más lejos que puedas antes de que el inspector te atrape.",
    secciones: [
      ["Cómo se juega", "Corres solo, siempre hacia adelante, por tres carriles de vía. Cambia de carril con ← → (o A y D), salta con ↑, W o Espacio y rueda por el suelo con ↓ o S; si ruedas en el aire, bajas de golpe. En una pantalla táctil, desliza el dedo a la izquierda, a la derecha, arriba o abajo. Por el camino hay monedas, estrellas y poderes, y siempre tienes tres misiones. La carrera termina cuando chocas de frente o cuando el inspector te atrapa."],
      ["Obstáculos", lista([
        "La <b>barrera baja</b>, a rayas y a la altura de la cintura, se salta.",
        "La <b>barrera alta</b>, con una flecha hacia abajo, se pasa rodando.",
        "Un <b>tren detenido</b> se esquiva cambiando de carril, o se sube por su rampa para correr por los techos.",
        "Un <b>tren que viene de frente</b> se esquiva.",
        "Chocar de frente con cualquiera de ellos termina la carrera, salvo que pagues para <b>seguir corriendo</b>: tras el choque aparece 5 s un botón con el precio (500 monedas la primera vez, el doble cada vez en la misma carrera). Si lo dejas pasar, ves el resumen.",
        "Rozar un costado al cambiar de carril es un <b>tropiezo</b>: el inspector Don Ramón y su perro Tornillo te alcanzan un rato. Dos tropiezos seguidos (en menos de 8 s) y te atrapan."
      ])],
      ["Modos", lista([
        "En la portada eliges el modo antes de correr (se recuerda en ese aparato). Cada modo tiene su propia tabla en la Clasificación.",
        "<b>Clásico</b>: el juego de siempre, con poderes, cajas, patineta, potenciadores y «seguir corriendo».",
        "<b>Sin ayudas</b>: <b>todos corren a ×10 fijo</b>, sin importar el multiplicador de sus misiones, así que la tabla compara solo cuánto corres. No salen poderes ni cajas misteriosas, no hay patineta ni potenciadores, y chocar termina la carrera sin segunda oportunidad. Las estrellas no suben el multiplicador: pagan 50 monedas y cuentan para las misiones.",
        "<b>Sin monedas</b>: las monedas están en la pista, pero brillan en rojo y <b>tocar una termina la carrera</b>, como chocar de frente. Tampoco hay poderes ni ayudas. Las monedas nunca tapan el único camino: siempre hay por dónde pasar.",
        "<b>Fantasma</b>: sin poderes ni ayudas (con el multiplicador de tus misiones y tus estrellas), y corres contra el fantasma de la mejor carrera de su tabla, en su misma pista.",
        "<b>City</b>: la carrera por la ciudad, con todos los poderes y ayudas.",
        "<b>City sin ayudas</b>: la ciudad con las reglas de Sin ayudas, también a ×10 fijo para todos.",
        "<b>City fantasma</b>: la ciudad sin ayudas, contra el fantasma de la mejor carrera de su tabla.",
        "Las misiones, la tienda y el multiplicador base son los mismos en todos los modos, salvo que en los dos «sin ayudas» el multiplicador queda fijo en ×10."
      ])],
      ["Puntos y multiplicador", lista([
        "Cada metro vale 10 puntos × el <b>multiplicador</b>.",
        "El multiplicador es el base de tus misiones (de ×1 a ×30) más las <b>estrellas</b> que juntas en la carrera: +1 cada una, hasta +29, más el <b>Potenciador +5</b> si usaste uno. En <b>Sin ayudas</b> y <b>City sin ayudas</b> no: ahí es <b>×10 fijo</b> para todos.",
        "El poder <b>2×</b> lo duplica mientras dura.",
        "Las <b>monedas</b> no dan puntos: se gastan en la tienda."
      ])],
      ["Poderes", lista([
        "<b>Imán</b> (10 s): atrae las monedas de los tres carriles.",
        "<b>Mochila cohete</b> (5 s): vuelas por encima de todo, con una fila de monedas en el aire. Al aterrizar tienes un instante de protección.",
        "<b>Zapatillas saltarinas</b> (10 s): saltas el doble de alto, hasta los techos de los trenes.",
        "<b>2×</b> (12 s): duplica los puntos.",
        "<b>Caja misteriosa</b>: trae monedas, una patineta o el <b>pogo saltarín</b>, que te lanza por encima de los trenes y te deja caer despacio (en el aire puedes cambiar de carril; rodar lo suelta).",
        "<b>Patineta</b> (H, dos toques rápidos o X en el mando): dura 30 s y, si chocas, se rompe ella en vez de terminar la carrera.",
        "En la <b>tienda</b> cada poder tiene 5 mejoras, que lo alargan 2,5 s por nivel (la mochila, 1 s: llega a 10 s), y se compran patinetas y la <b>súper caja misteriosa</b> (monedas, tres patinetas o un potenciador)."
      ])],
      ["Misiones", lista([
        "Siempre hay un <b>set de tres misiones</b> (en la portada, el botón Misiones o la tarjeta amarilla del multiplicador). Completar las tres sube en 1 el multiplicador base, hasta ×30, y paga monedas: 250 más 50 por cada nivel del multiplicador.",
        "Algunas se cumplen en una sola carrera y otras se van sumando entre carreras.",
        "Una misión se puede <b>saltar</b> pagando monedas (más caro mientras más alto el multiplicador). Si era la última que faltaba, el set se completa en el acto. Durante una carrera, en pausa, no se puede saltar."
      ])],
      ["Potenciadores", lista([
        "Se compran en la tienda y se guardan. Al empezar una carrera aparecen unos segundos dos botones (o las teclas 1 y 2) para usar los que tengas.",
        "<b>Despegue</b>: empiezas volando con la mochila cohete, 7 s y sin chocar.",
        "<b>Potenciador +5</b>: suma 5 al multiplicador durante toda la carrera.",
        "Empiezas con un Despegue de regalo."
      ])],
      ["Estaciones", lista([
        "El paisaje cambia con la distancia recorrida, siempre pasando por un túnel: <b>Barrio Estación</b> (desde el comienzo, la ciudad de día), <b>Ocaso</b> (a los 1 200 m, retro pixelado al atardecer), <b>Mercado de Farolillos</b> (2 550 m), <b>Línea Neón</b> (4 200 m, noche synthwave), <b>Estación Fantasma</b> (6 150 m), <b>Cocheras</b> (8 400 m), <b>Invierno</b> (10 950 m), <b>Muelle</b> (13 700 m), <b>Óxido</b> (16 950 m) y <b>Fin de la Línea</b> (20 250 m). Después vuelven a girar cada 4 km.",
        "En cada estación hay un <b>boleto dorado</b> con un capítulo de la historia: diez en total. Los que encuentres se leen en la <b>Libreta</b>. Mientras corres, la historia también está en los <b>afiches</b> de la vereda y en el <b>altavoz</b> del andén, que habla al entrar a cada túnel.",
        "En Opciones puedes fijar un estilo (juguete, neón o pixelado) en vez de que cambie con las estaciones, y bajar la calidad gráfica si el teléfono va lento."
      ])],
      ["City", lista([
        "Los modos City corren por otra ciudad, con su propia velocidad y cinco <b>distritos</b>: <b>Barrio Sur</b> (desde el comienzo), <b>Los Muelles</b> (1 500 m), <b>Bulevar Aurora</b> (3 500 m), <b>Parque de los Lagos</b> (6 000 m) y <b>Bajo Vías</b> (9 000 m). En cada uno hay una <b>postal</b> que cuenta la historia de la ciudad.",
        "<b>Cajones</b>: de frente chocan; se saltan, o se rompen cayéndoles encima (dan monedas). En Los Muelles caen desde las grúas mientras te acercas: su sombra marca el carril y ya están en el suelo antes de que llegues.",
        "<b>Drones</b>: se pasan rodando por debajo. Pisados desde un techo o una lona se rompen y te lanzan hacia arriba.",
        "<b>Barandas</b>: saltando te subes y te deslizas por el riel juntando monedas. <b>Lonas</b> (y el vapor de Bajo Vías): te mandan por encima de los vagones.",
        "<b>Celdas de energía</b> (⚡): con 10 la <b>tabla eléctrica</b> se enciende gratis (H o dos toques) y dura 15 s, como una patineta. La <b>batería</b> la llena de una, y en City la caja misteriosa también. Es la única tabla de City: las patinetas compradas en la tienda no se usan ahí (quedan guardadas para la Línea 3).",
        "<b>Rejillas</b> en el suelo que tiemblan: cáeles encima de golpe (rodar en el aire) y se abren con un chorro de monedas.",
        "En City no hay barreras ni rampas de la Línea 3: <b>cada distrito arma su propia pista</b>, con sus obstáculos, sus trenes y su pieza propia, y se corre distinto:",
        "<b>Barrio Sur · hacia arriba</b>: cajones y drones al ras, pocos trenes de frente, y cada tanto un <b>cobertizo</b>: una caseta de 2 m al pie de unos vagones sin rampa. Salta al techito y, de ahí, otra vez al techo del vagón. El camino de abajo sigue libre. Las rejillas salen seguido, para aprender el pisotón.",
        "<b>Los Muelles · saltar y pisar</b>: casi todo son cajones que caen de las grúas. A veces una <b>escalera</b>: tres o cuatro pilas seguidas en un pasillo entre vagones, que se saltan una tras otra o se pisan y el rebote lleva a la siguiente. Y las <b>vigas de grúa</b>: una viga amarilla que sube sola de 1,9 a 4,2 m. Salta un poco antes de que empiece (las monedas marcan el arco) y te deja caer sobre los vagones.",
        "<b>Bulevar Aurora · de lado</b>: rieles por todas partes, drones y muchos trenes que vienen de frente. Los <b>rieles en zigzag</b> son dos o tres barandas que cruzan los carriles: deslizándote, cámbiate al riel siguiente sin tocar el suelo, y cada <b>transbordo</b> multiplica las monedas del riel (×2, ×3, ×4).",
        "<b>Parque de los Lagos · flotar</b>: los carriles se cierran con <b>setos</b> de 2,8 m, que un salto normal no pasa, y con lonas que rebotan a los techos. Seguido llegan las <b>burbujas</b>: ahí se flota y, en el aire, se puede saltar una vez más; es lo único que pasa por encima de los setos.",
        "<b>Bajo Vías · rodar</b>: casi todo se pasa por abajo: drones, paredes largas de vagones, trenes de frente y, muy seguido, <b>conductos</b>: un ducto colgado sobre el carril, más largo que una rodada. Rueda al entrar y vuelve a rodar en el <b>anillo naranja</b> (cada «abajo» reinicia la rodada). El vapor te sube a los techos.",
        "<b>Chicle</b> (15 s): una burbuja que te salva de un choque de frente y te hace saltar un poco más. Rodar en el aire es un <b>pisotón</b>: bajas de golpe (abre rejillas y rompe cajones y drones) y al caer la burbuja <b>rebota</b> y te lanza alto, lo justo para caer sobre un vagón. En el aire, además, atrae las monedas cercanas como el imán. <b>Monedas ×2</b> (15 s): cada moneda vale dos (no cambia los puntos).",
        "Las <b>estrellas secretas</b> están escondidas en las rutas difíciles. Los <b>personajes de City</b> (Lía, Nico, Ámbar, Bruno, Sol y Dante) se compran en la tienda y cada uno trae una ventaja pequeña que no toca los puntos: más imán, más salto, más monedas al pisar o al deslizarte, más impulso en las lonas o energía que vale por dos."
      ])],
      ["Controles", lista([
        "Teclado: ← → o A D cambian de carril; ↑, W o Espacio saltan; ↓ o S ruedan (en el aire, bajan de golpe); H usa una patineta; P pausa; M apaga el sonido.",
        "Pantalla táctil: desliza el dedo a la izquierda, a la derecha, arriba o abajo; dos toques rápidos usan una patineta.",
        "Mando: cruceta o stick para moverte, A salta, B rueda, X usa una patineta y Start pausa.",
        "Pantalla completa: el botón ⛶ de la portada o de la pausa, o la tecla F. En un teléfono vertical, la carrera además ocupa toda la pantalla mientras corres."
      ])],
      ["Clasificación", "Cada modo tiene su tabla por los puntos de tu mejor carrera: <b>Clásico</b>, <b>Sin ayudas</b>, <b>Sin monedas</b>, <b>Fantasma</b>, <b>City</b>, <b>City sin ayudas</b> y <b>City fantasma</b>. Además está <b>Distancia</b>, por los metros de tu carrera más larga en el modo clásico. Al terminar, el resumen dice a qué tabla fue la carrera. Cada carrera terminada cuenta como una partida del club. Subir al podio se anuncia en Discord."]
    ]
  },
  frontera: {
    lema: "Frontera Batalla: la de Pokémon Esmeralda. Rachas de combates individuales 3 contra 3, cada vez más difíciles.",
    secciones: [
      ["Cómo se juega", "Eliges una instalación y un nivel, llevas tres Pokémon y combates contra entrenadores controlados por la máquina, uno tras otro. Los combates van en <b>series de siete</b>: al terminar una puedes seguir o guardar y salir, y la racha queda esperándote en tu cuenta. Una derrota (o retirarte) termina la racha y empiezas desde cero."],
      ["Las tres instalaciones", lista([
        "<b>Torre Batalla</b>: combates normales con tu propio equipo. Tú decides cada movimiento y cada cambio.",
        "<b>Palacio Batalla</b>: tus Pokémon actúan solos. Cada uno elige entre atacar, defenderse o apoyar según su naturaleza y según le quede más o menos de la mitad de la vida (la tabla del Palacio de Esmeralda). Nadie cambia de Pokémon por voluntad propia, tampoco el rival.",
        "<b>Fábrica Batalla</b>: no usas tus equipos. Eliges tres de seis Pokémon de alquiler y, después de cada victoria, puedes cambiar uno de los tuyos por uno del rival que acabas de vencer."
      ])],
      ["Nivel 50 y Nivel Abierto", "En <b>Nivel 50</b> todos los Pokémon combaten a nivel 50; en <b>Nivel Abierto</b>, a nivel 100. Cada instalación y nivel tiene su propia racha y su propia clasificación."],
      ["Tu equipo", lista([
        "Exactamente tres Pokémon, de tus equipos guardados (los mismos de los duelos de Pokémon; ✎ abre el editor).",
        "Sin especies repetidas ni objetos repetidos.",
        "Sin legendarios mayores ni Pokémon singulares, sin Megaevolución, movimientos Z ni Teracristal.",
        "Se combate sin vista previa del equipo rival: lo conoces cuando sale al campo."
      ])],
      ["Los rivales", "La dificultad sube con cada serie: los rivales tienen especies más fuertes, mejores IV y EV, objetos, naturalezas a medida y una IA más lista. Primero aparecen entrenadores genéricos; luego Entrenadores Guay, líderes de gimnasio, rivales y protagonistas, el Alto Mando y los campeones, que cierran series. Los <b>Ases de la Frontera</b> aparecen donde en Esmeralda: Anabel en la Torre en los combates 35 (símbolo de plata) y 70 (oro), Spenser en el Palacio y Noland en la Fábrica en los combates 21 y 42."],
      ["Monedas y clasificación", "Cada victoria suma a tu total de victorias, que tiene su propia tabla. La mejor racha de cada instalación y nivel compite en la Clasificación y, al batirla, cobras las monedas de cada combate de esa racha: más por combate cuanto más alta la serie, y un extra por cada séptimo combate. Llegar al podio se anuncia en Discord."]
    ]
  },
  snake: {
    lema: "Snake Club: la serpiente de siempre, en siete modos y cuatro tamaños.",
    secciones: [
      ["Cómo se juega", "Mueve la serpiente con las flechas o <b>WASD</b> (o deslizando el dedo). Cada fruta la alarga y suma puntos; chocar contra una pared, un muro o tu propia cola acaba la partida."],
      ["Los modos", lista([
        "<b>Clásico</b>: el de siempre.",
        "<b>Arcade</b>: poderes (escudo, cámara lenta, puntos dobles), combos, frutas doradas que valen 50 y obstáculos que van apareciendo.",
        "<b>Portales</b>: los bordes llevan al lado contrario y dos portales están conectados; cada 4 frutas los portales cambian de sitio.",
        "<b>Contrarreloj</b>: empiezas con 40 s; cada fruta suma 2,5 s y los relojes dorados, 6 s y 30 puntos. A cero, se acabó.",
        "<b>Espejo</b>: cada 5 frutas los controles se invierten (y vuelven). Al revés, cada fruta vale 15.",
        "<b>Laberinto</b>: cada 6 frutas pasas de nivel y aparecen muros nuevos (más un premio de 25 × nivel). Los bordes llevan al otro lado.",
        "<b>Zen</b>: sin choques ni prisa; atraviesas paredes y tu cola. No puntúa."
      ])],
      ["Tamaño y ritmo", "El mapa puede ser Chico, Mediano, Grande o Gigante, y cada combinación de modo y tamaño tiene su propia clasificación. El ritmo multiplica los puntos: Tranqui ×1, Normal ×2, ¡A tope! ×3."]
    ]
  }
};

const NOMBRES_SOLO = { duelo: "Mundos Partidos", minas: "Mina Club", snake: "Snake Club", snaketd: "Snake Club 3D", filo: "FILO", tetrisclub: "Tetris Club", boxheadclub: "Pro BoxHead", ajedrezclub: "Ajedrez Club", sortem: "sortEm", bbtan: "BBTAN", sopa: "Sopa de letras", electro: "Electrodle", integral: "Integrodle", frontera: "Frontera Batalla", sudoku: "Sudoku Arcade", fanal: "FANAL", atasco: "Atasco", aleteo: "ALETEO", dosmil: "2048", trigon: "Trigon", typeraceclub: "Type Race", protiles: "PRO TILES", pokelike: "Pokelike", metrorush: "Metro Rush", tulones: "Tulones", hero: "PRO HERO", prodefender: "PRO DEFENDER", eclipse: "PRO HordaBonk", propac: "PRO PACMAN" };

export const tieneReglas = juego => Object.prototype.hasOwnProperty.call(REGLAS, juego);

let abierto = null;

/* Abre el manual de `juego`. `modo` elige la pestaña de la variante
   (la de la sala); sin él se abre la primera. `nombre` es el título
   (el de `JUEGOS`); los juegos para uno solo traen el suyo. */
export function abreReglas(juego, { modo, nombre } = {}) {
  const r = REGLAS[juego];
  if (!r) return;
  cierra();
  const modos = r.modos ? Object.keys(r.modos) : [];
  let actual = modos.length ? (modos.includes(String(modo)) ? String(modo) : modos[0]) : "";
  const previo = document.activeElement;
  const capa = document.createElement("div");
  capa.className = "jg-reglas-capa";
  capa.innerHTML = `
    <div class="jg-reglas" role="dialog" aria-modal="true" aria-labelledby="jgReglasT">
      <header class="jg-reglas-cab">
        <div><small>📖 Reglas</small><h2 id="jgReglasT">${esc(nombre || NOMBRES_SOLO[juego] || juego)}</h2><p>${r.lema}</p></div>
        <button type="button" class="jg-reglas-x" aria-label="Cerrar las reglas">✕</button>
      </header>
      ${modos.length ? `<div class="jg-reglas-tabs" role="tablist">${modos.map(m =>
        `<button type="button" role="tab" data-modo="${esc(m)}">${esc(r.modos[m].nombre)}</button>`).join("")}</div>` : ""}
      <div class="jg-reglas-cuerpo"></div>
      <footer class="jg-reglas-pie"><button type="button" class="btn jg-reglas-ok">Entendido</button></footer>
    </div>`;
  const cuerpo = capa.querySelector(".jg-reglas-cuerpo");
  let guia = null;
  const seccion = ([t, h]) => `<section><h3>${esc(t)}</h3>${h.startsWith("<") ? h : "<p>" + h + "</p>"}</section>`;
  const pinta = () => {
    /* La variante va primero: es lo que distingue esta sala; lo común
       (el objetivo, el ¡ONO!) viene detrás. */
    const propio = actual ? r.modos[actual].secciones : [];
    guia?.destruir();
    cuerpo.innerHTML = '<div class="jg-reglas-visual"></div><h3 class="jg-reglas-lectura">Las reglas, en detalle</h3>' + propio.map(seccion).join("") + r.secciones.map(seccion).join("");
    guia = montarGuia(cuerpo.querySelector(".jg-reglas-visual"), juego, actual);
    cuerpo.scrollTop = 0;
    for (const b of capa.querySelectorAll("[data-modo]")) {
      const si = b.getAttribute("data-modo") === actual;
      b.setAttribute("aria-selected", String(si));
      b.classList.toggle("on", si);
    }
  };
  for (const b of capa.querySelectorAll("[data-modo]"))
    b.onclick = () => { actual = b.getAttribute("data-modo"); pinta(); };
  const tecla = ev => {
    if (ev.key === "Escape") { ev.stopPropagation(); cierra(); }
    if (ev.key === "Tab") {
      const controles = [...capa.querySelectorAll('button:not([disabled]), select, a[href]')];
      const primero = controles[0], ultimo = controles[controles.length - 1];
      if (ev.shiftKey && document.activeElement === primero) { ev.preventDefault(); ultimo.focus(); }
      else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primero.focus(); }
    }
  };
  capa.addEventListener("click", ev => { if (ev.target === capa) cierra(); });
  capa.querySelector(".jg-reglas-x").onclick = cierra;
  capa.querySelector(".jg-reglas-ok").onclick = cierra;
  document.addEventListener("keydown", tecla, true);
  document.body.appendChild(capa);
  pinta();
  abierto = { capa, tecla, previo, destruirGuia: () => guia?.destruir() };
  capa.querySelector(".jg-reglas-x").focus();
}

export function cierra() {
  if (!abierto) return;
  const { capa, tecla, previo, destruirGuia } = abierto;
  abierto = null;
  document.removeEventListener("keydown", tecla, true);
  destruirGuia();
  capa.remove();
  if (previo && typeof previo.focus === "function" && document.contains(previo)) previo.focus();
}
