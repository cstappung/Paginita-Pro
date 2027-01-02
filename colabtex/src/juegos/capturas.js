/* En orden de lectura. Cada título corresponde a una captura del motor
   en juegos/capturas/<id>-<n>.webp. La sala y su práctica comparten arte. */
const series = {
  ajedrez: ["¿Dónde está el jaque?", "Mueve el caballo", "Pon a salvo al rey"],
  ajedrezclub: ["Practica tus aperturas", "Busca la mejor captura", "Domina el centro"],
  reversi: ["Atrapa fichas entre dos tuyas", "Dale la vuelta al tablero", "Conquista las esquinas"],
  gato: ["Tres en raya", "Ocupa las esquinas", "Cierra la diagonal"],
  aleteo: ["Un toque, un aleteo", "Pasa entre los tubos", "Vuela por seis cielos"],
  escondite: ["Piérdete entre la gente", "¿Quién está bajo la sombrilla?", "Encuentra a tu rival"],
  propac: ["Corre por el laberinto", "Esquiva a los fantasmas", "Atúrdelos con un pulso"],
  eclipse: ["Sobrevive a la horda", "Elige entre ocho héroes", "Combina tus reliquias"],
  atasco: ["Libera el auto rojo", "Abre paso entre camiones", "240 niveles en seis pisos"],
  sortem: ["Ordena a contrarreloj", "Une números consecutivos", "Encadena aciertos"],
  minas: ["¿Dónde está la mina?", "Marca el peligro", "Despeja el tablero"],
  dosmil: ["Une dos fichas iguales", "Duplica su valor", "¿Llegarás a 2048?"],
  bbtan: ["Calcula el rebote", "Rompe varios de un tiro", "Que no toquen el suelo"],
  protiles: ["Toca al ritmo de la música", "Alterna los carriles", "13 canciones sin fin"],
  trigon: ["Encaja los triángulos", "Tres formas de hacer línea", "Despeja el hexágono"],
  cadena: ["Haz estallar una casilla", "Conquista las vecinas", "¡Cinco en cadena!"],
  cacho: ["¿Cinco sextos en la mesa?", "¿Dudas o calzas?", "Que no te falten dados"],
  catan: ["Construye tu red de caminos", "¡Un siete cambia la partida!", "Coloniza la isla"],
  clue: ["Un crimen en el edificio", "Sigue las pistas de sala en sala", "¿Qué oculta el sobre?"],
  pool: ["Ve por la bola 8", "Calcula el ángulo", "Elige la tronera"],
  cantapollo: ["¿Qué se robó el pollo?", "Interrógalo a merluzazos", "¿Cuánto aguantará?"],
  topo: ["Explora la huerta a oscuras", "Completa tus tareas", "Descubre al topo"],
  basta: ["Una letra para todos", "¿Un animal con A?", "¡Completa la hoja primero!"],
  memazo: ["Crea tu propio meme", "¿Te hizo reír?", "Vota sin saber de quién es"],
  cartas: ["Fuego, agua o nieve", "Gana el duelo", "Reúne los tres colores"],
  spicy: ["Juega boca abajo", "¿Un diez de verdad?", "Descubre el engaño"],
  uno: ["Sigue el color o el número", "Cambia el color de la mesa", "¡Roba dos!"],
  flip7: ["Suma sin repetir", "¿Otra carta o te plantas?", "Siete números dan un bono"],
  cuadritos: ["Una línea por turno", "Cierra el cuadro", "Gana más casillas"],
  sopa: ["Una sopa nueva cada día", "Encuentra palabras cruzadas", "Busca en todas direcciones"],
  sudoku: ["Un reto diario", "Del 1 al 9 sin repetir", "Prueba el modo arcade"],
  integral: ["Una integral al día", "¿Necesitas una pista?", "Seis intentos para resolverla"],
  desafios: ["Ficha a tus delanteros", "Arma tu 4-3-3", "Un desafío cada semana"],
  frontera: ["Elige tu ataque", "Combate en la Frontera", "Busca siete victorias"],
  electro: ["Adivina el componente", "Compara las pistas", "Un reto eléctrico al día"],
  lienzo: ["Un lienzo para todos", "Cinco píxeles por minuto", "Dibuja en equipo"],
  fanal: ["Protege la última luz", "Dispara en la oscuridad", "Resiste hasta el alba"],
  prodefender: ["Defiende el camino", "Combina 37 defensores", "Conquista 20 reinos"],
  prokingdoms: ["Funda tu reino", "Expande tus fronteras", "Decide qué construir"],
  trastienda: ["¿Qué hay en el pasillo?", "Escapa de la cumbre", "La fiesta es una trampa", "Baja a las profundidades", "Huye de urgencias"],
  pinta: ["Corre con las manos", "Salta de techo en techo", "¡Que no te pinten!"],
  haxball: ["Fútbol de discos", "Recupera la pelota", "Defiende tu arco"],
  tulonesclub: ["Salta sobre tus amigos", "Construye la torre más alta", "¡Que no se derrumbe!"],
  worms: ["Dos escuadrones frente a frente", "Apunta por encima del cerro", "Un disparo por turno"],
  orbita: ["Lanza tu propia sonda", "Roba estrellas", "Curva el tiro con la gravedad"],
  hero: ["Toca en el escenario", "Sigue el ritmo de la banda", "Encadena notas"],
  heroclub: ["Guitarra, bajo o batería", "Combina las notas", "Activa el Star Power"],
  typeraceclub: ["¡Escribe para acelerar!", "Compite por el primer lugar", "Recorre Chile en 15 etapas"],
  garabato: ["¿Qué será?", "Una pista más", "¡Era un gato!"],
  pokelike: ["Recorre un Kanto distinto", "Enfrenta Pokémon salvajes", "Gana experiencia"],
  pokemon: ["Arma tu estrategia", "Lanza un ataque de tipo dragón", "Anticipa el contraataque"],
  yemas: ["¡Todos contra todos!", "Apunta antes que tu rival", "¿Quién se fríe primero?"],
  yemas2: ["Sobrevive en la granja", "Resiste una ronda más", "Desafía al jefe del balneario"],
  presidente: ["Deshazte de tus cartas", "Supera la última jugada", "¡Conviértete en presidente!"],
  tapitas: ["Elige tu selección", "Lanza la tapa para pasar", "¡Define frente al arco!"],
  minigolf: ["Rodea el cráter", "Dispara desde el cañón", "Cruza el molino", "Deslízate sobre hielo", "Baja por el tobogán", "Atraviesa tres esclusas"],
  filo: ["Corre por las paredes", "Desvía la espada a tiempo", "Corre sin fin bajo la lluvia"],
  tetrisclub: ["Borra varias líneas a la vez", "Encaja la siguiente pieza", "Encadena combos"],
  metrorush: ["Recoge monedas en las vías", "Corre sobre los trenes", "Salta de vagón en vagón"],
  boxhead: ["Abre paso entre los zombis", "Resiste una ronda más", "¡Detona los barriles!"],
  snaketd: ["Cruza los portales", "Salta por la fruta alada", "Esquiva los muros"],
  tenisclub: ["Tu celular es la raqueta", "Saca y sube a la red", "Arcilla, pasto o cancha dura"],
  snake: ["¿Cabe un giro más?", "Crece con cada manzana", "Escapa de tu propia cola"]
};
const equivalencias = { tenis: "tenisclub", boxheadclub: "boxhead", tetris: "tetrisclub", tulones: "tulonesclub", typerace: "typeraceclub", futbol: "desafios" };
export function serieDe(id) {
  const clave = equivalencias[id] || id;
  return Object.hasOwn(series, clave) ? clave : "";
}

const mundosGolf = ["Volcán Perdido", "Isla Pirata", "Jardín del Molino", "Cumbre Nevada", "Feria Nocturna", "Estación Orbital"];

export function capturasHtml(id) {
  const clave = serieDe(id);
  if (!clave) return "";
  const titulos = series[clave];
  return `<section class="jg-capturas" data-serie="${clave}" aria-label="Capturas del juego" aria-roledescription="carrusel">
    <header><strong>Capturas del juego</strong><span aria-live="polite">1 / ${titulos.length}</span>
      <button type="button" aria-label="Captura anterior" disabled>‹</button>
      <button type="button" aria-label="Captura siguiente">›</button></header>
    <div tabindex="0" role="group" aria-label="Capturas, usa las flechas para desplazarte">
      ${titulos.map((titulo, i) => `<figure>
        <img src="juegos/capturas/${clave}-${i+1}.webp" loading="lazy" decoding="async" alt="" draggable="false">
        <figcaption>${clave === "minigolf" ? `<small>${mundosGolf[i]}</small>` : ""}${titulo}</figcaption>
      </figure>`).join("")}
    </div></section>`;
}

export function activaCapturas(ficha) {
  const caja = ficha.querySelector(".jg-capturas");
  if (!caja) return;
  const pista = caja.querySelector("div"), cuenta = caja.querySelector("span");
  const [atras, adelante] = caja.querySelectorAll("button"), fotos = pista.children;
  const paso = () => fotos[1].offsetLeft - fotos[0].offsetLeft;
  const actual = () => Math.max(0, Math.min(fotos.length - 1, Math.round(pista.scrollLeft / paso())));
  const mueve = delta => pista.scrollTo({ left: (actual() + delta) * paso() });
  atras.onclick = () => mueve(-1);
  adelante.onclick = () => mueve(1);
  pista.onkeydown = ev => {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    mueve(ev.key === "ArrowLeft" ? -1 : 1);
  };
  pista.onscroll = () => {
    const i = actual();
    atras.disabled = i === 0;
    adelante.disabled = i === fotos.length - 1;
    const texto = `${i+1} / ${fotos.length}`;
    if (cuenta.textContent !== texto) cuenta.textContent = texto;
  };
}
