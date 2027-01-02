/* El uniforme de tenis de PRO TENIS.
   Qué hace: toma un rockero de PRO HERO y lo viste para la cancha (polera y
   short, o top y falda tableada, zapatillas, sin cadenas ni cinturones de
   balas), conservando su cara, su piel y el color de su pelo.
   Por qué: con ropa de concierto los jugadores se veían raros (los jeans rotos
   parecían manchas). Se usa en los jugadores de fábrica y en los rivales; al
   rockero que tú armaste solo se le quitan las roturas. */
const POLERA = [0xf4f4ee, 0xd7262f, 0xffc21a, 0xff6a1a, 0x17181c, 0x1fae62, 0xe0418f];   // colores que resaltan sobre la cancha azul

/* Los jeans rotos pasan a ser jeans enteros (las roturas se dibujan como óvalos de piel). */
export const sinRoturas = L => ({ ...L, bottom: L.bottom && { ...L.bottom, type: L.bottom.type === "jeansRips" ? "jeans" : L.bottom.type, rips: false } });

export function uniforme(L, n = 0) {
  const fem = L.body === "f", color = POLERA[n % POLERA.length], corto = "short";   // n reparte colores y peinados (las puntas parecían zanahorias)
  const pelo = fem ? (["ponytail", "pigtails", "bob"][n % 3]) : corto;
  return {
    ...L,
    hair: { ...L.hair, style: pelo },                                   // pelo recogido o corto: no cruza la cara
    beard: fem ? L.beard : { type: "none", color: L.hair?.color },        // sin barba
    face: { ...L.face, mkStyle: "ninguno" },                              // sin pintura de escenario
    top: { type: fem ? "crop" : "tee", color, accent: 0xffffff, buttons: 0xffffff },
    bottom: { type: fem ? "skirt" : "shorts", color: color === 0xf4f4ee ? 0x17181c : 0xf4f4ee, color2: color, rips: false },
    legwear: fem ? { type: "none", color: 0xffffff, color2: color } : L.legwear,
    shoes: { type: "sneaker", color: 0xeeeeee },                          // la caña alta se veía como una pieza suelta en el tobillo
    gloves: { type: "none", color: 0x161616 }, necklace: { type: "none", color: 0 },
    earrings: { type: "none", color: 0 }, bracelets: { type: "none", color: 0 },
    tattoos: [], belt: 0, acc: {}                                          // sin cinturón: la falda salía con hebilla
  };
}
