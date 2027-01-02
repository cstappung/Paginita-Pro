"""Fabrica «Tamago Pío», la fuente propia de PRO TAMAGO GAME.

Qué hace: cada letra se describe como unos pocos TRAZOS (rectas y arcos) en
una cuadrícula; un «pincel redondo» los engrosa y el resultado se guarda como
archivo de fuente (tamago-pio.woff2).
Por qué así: el pincel es más gordo abajo que arriba, igual que un huevo, y
eso le da a todas las letras el mismo carácter sin dibujar cada contorno a mano.

Para rehacerla:  pip install fonttools brotli shapely  &&  python3 hacer.py
"""
import math, os
from shapely.geometry import Point, LineString
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

BASE, TECHO = 78, 642          # alturas del CENTRO del trazo: abajo y arriba de una mayúscula
GORDO, FINO = 80, 58           # radio del pincel abajo y arriba

def radio(y, k):
    """Grosor del pincel a la altura y (más gordo abajo, como un huevo)."""
    t = min(1, max(0, (y - BASE) / (TECHO - BASE)))
    return (GORDO + (FINO - GORDO) * t) * k

# ---- ayudas para describir trazos (coordenadas: x en unidades, y de 0 a 1) ----
def L(*p):                                      # una línea quebrada
    return list(p)
def A(cx, cy, rx, ry, a0, a1, huevo=0.0):       # un arco (grados); `huevo` ensancha la parte de abajo
    n = max(6, int(abs(a1 - a0) / 6))
    out = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        out.append((cx + rx * math.cos(a) * (1 - huevo * math.sin(a)), cy + ry * math.sin(a)))
    return out
def P(x, y):                                    # un punto (para puntos y comas)
    return [(x, y), (x, y + 0.001)]
def une(*partes):                               # varios arcos/rectas en un solo trazo
    out = []
    for p in partes: out += p
    return out

# ---- el alfabeto: letra -> (ancho, [trazos]) ----
G = {}
def g(c, ancho, *trazos): G[c] = (ancho, list(trazos))
O = lambda w: A(w / 2, .5, w / 2, .5, 0, 360, .11)          # la O es un huevo de verdad
g('O', 440, O(440))
g('Q', 440, O(440), L((270, .22), (450, -.04)))
g('C', 400, A(220, .5, 220, .5, 42, 318, .1))
g('G', 430, A(220, .5, 220, .5, 42, 360, .1), L((440, .5), (270, .5)))
g('D', 400, une(L((0, 0), (0, 1), (150, 1)), A(150, .5, 250, .5, 90, -90, .06), L((0, 0))))
g('A', 440, L((0, 0), (205, 1), (235, 1), (440, 0)), L((85, .33), (355, .33)))
g('B', 370, L((0, 0), (0, 1)), une(L((0, 1), (170, 1)), A(170, .765, 150, .235, 90, -90), L((0, .53))),
            une(L((0, .53), (180, .53)), A(180, .265, 190, .265, 90, -90), L((0, 0))))
g('E', 330, L((320, 1), (0, 1), (0, 0), (330, 0)), L((0, .52), (260, .52)))
g('F', 320, L((320, 1), (0, 1), (0, 0)), L((0, .52), (260, .52)))
g('H', 390, L((0, 0), (0, 1)), L((390, 0), (390, 1)), L((0, .5), (390, .5)))
g('I', 20, L((10, 0), (10, 1)))
g('J', 300, une(L((300, 1), (300, .3)), A(150, .3, 150, .3, 0, -180)))
g('K', 370, L((0, 0), (0, 1)), L((340, 1), (0, .42)), L((120, .6), (370, 0)))
g('L', 310, L((0, 1), (0, 0), (310, 0)))
g('M', 500, L((0, 0), (35, 1), (250, .36), (465, 1), (500, 0)))
g('N', 410, L((0, 0), (0, 1), (410, 0), (410, 1)))
g('P', 360, L((0, 0), (0, 1)), une(L((0, 1), (170, 1)), A(170, .725, 190, .275, 90, -90), L((0, .45))))
g('R', 380, L((0, 0), (0, 1)), une(L((0, 1), (170, 1)), A(170, .735, 190, .265, 90, -90), L((0, .47))), L((200, .47), (380, 0)))
g('S', 360, une(A(188, .755, 172, .245, 35, 270), A(178, .255, 182, .255, 90, -145)))
g('T', 380, L((0, 1), (380, 1)), L((190, 1), (190, 0)))
g('U', 400, une(L((0, 1), (0, .38)), A(200, .38, 200, .38, 180, 360), L((400, 1))))
g('V', 430, L((0, 1), (200, 0), (230, 0), (430, 1)))
g('W', 590, L((0, 1), (130, 0), (295, .68), (460, 0), (590, 1)))
g('X', 400, L((15, 1), (400, 0)), L((385, 1), (0, 0)))
g('Y', 400, L((0, 1), (200, .48), (400, 1)), L((200, .48), (200, 0)))
g('Z', 370, L((15, 1), (360, 1), (0, 0), (370, 0)))
g('0', 390, O(390))
g('1', 240, L((30, .76), (200, 1), (200, 0)))
g('2', 360, une(A(180, .72, 175, .28, 165, -38), L((0, 0), (370, 0))))
g('3', 350, une(A(172, .755, 162, .245, 150, -90), A(172, .255, 180, .255, 90, -152)))
g('4', 390, L((290, 0), (290, 1), (0, .28), (390, .28)))
g('5', 360, une(L((320, 1), (40, 1), (25, .55)), A(170, .31, 190, .31, 125, -142)))
g('6', 380, A(190, .3, 190, .3, 0, 360, .06), une(A(260, .45, 258, .55, 68, 180), L((2, .3))))
g('7', 350, L((0, 1), (350, 1), (110, 0)))
g('8', 370, A(185, .755, 158, .245, 0, 360), A(185, .265, 185, .265, 0, 360, .08))
g('9', 380, A(190, .7, 190, .3, 0, 360, .04), une(L((378, .7)), A(120, .55, 258, .55, 0, -112)))
g('.', 20, P(10, 0))
g(',', 60, L((50, .02), (10, -.16)))
g(':', 20, P(10, 0), P(10, .55))
g(';', 60, L((50, .02), (10, -.16)), P(40, .55))
g('!', 20, L((10, 1), (10, .34)), P(10, 0))
g('¡', 20, L((10, -.1), (10, .52)), P(10, .82))
g('?', 320, une(A(160, .76, 160, .24, 165, -55), L((160, .45), (160, .33))), P(160, 0))
g('¿', 320, une(A(160, .06, 160, .24, -15, -235), L((160, .38), (160, .5))), P(160, .82))
g('-', 220, L((0, .45), (220, .45)))
g('—', 520, L((0, .45), (520, .45)))
g('+', 340, L((0, .45), (340, .45)), L((170, .17), (170, .73)))
g('×', 300, L((10, .18), (290, .68)), L((290, .18), (10, .68)))
g('/', 300, L((0, -.04), (300, 1.04)))
g("'", 30, L((20, 1), (10, .8)))
g('"', 170, L((20, 1), (10, .8)), L((160, 1), (150, .8)))
g('«', 300, L((140, .7), (0, .45), (140, .2)), L((300, .7), (160, .45), (300, .2)))
g('»', 300, L((0, .7), (140, .45), (0, .2)), L((160, .7), (300, .45), (160, .2)))
g('(', 140, A(190, .48, 180, .62, 122, 238))
g(')', 140, A(-50, .48, 180, .62, 58, -58))
g('%', 500, A(90, .8, 85, .18, 0, 360), A(410, .2, 85, .18, 0, 360), L((60, -.02), (440, 1.02)))
g('·', 20, P(10, .45))
g('…', 340, P(10, 0), P(170, 0), P(330, 0))

# ---- marcas encima (tildes, diéresis, virgulilla) ----
def tilde(w):     return [L((w / 2 - 35, 1.23), (w / 2 + 65, 1.37))]
def dieresis(w):  return [P(w / 2 - 100, 1.28), P(w / 2 + 100, 1.28)]
def virgula(w):   return [L((w / 2 - 120, 1.24), (w / 2 - 55, 1.34), (w / 2 + 55, 1.24), (w / 2 + 120, 1.34))]
ACENTOS = {'Á': ('A', tilde), 'É': ('E', tilde), 'Í': ('I', tilde), 'Ó': ('O', tilde), 'Ú': ('U', tilde), 'Ü': ('U', dieresis), 'Ñ': ('N', virgula)}

def forma(trazos, ky, peso, dx):
    """Engrosa los trazos con el pincel y devuelve la figura unida."""
    piezas = []
    for t in trazos:
        pts = []
        for (x0, y0), (x1, y1) in zip(t, t[1:]):                       # parte cada tramo en pasitos
            n = max(1, int(math.hypot(x1 - x0, (y1 - y0) * (TECHO - BASE)) / 22))
            for i in range(n):
                u = i / n
                pts.append((x0 + (x1 - x0) * u, y0 + (y1 - y0) * u))
        pts.append(t[-1])
        circ = []
        for x, y in pts:                                               # un círculo en cada pasito
            Y = BASE + y * ky * (TECHO - BASE)
            circ.append(Point(x * ky + dx, Y).buffer(radio(Y, peso), 10))
        for a, b in zip(circ, circ[1:]):
            piezas.append(unary_union([a, b]).convex_hull)             # une círculos vecinos
    return unary_union(piezas).simplify(1.6)

def glifo(figura):
    """Convierte la figura en un glifo TrueType (borde por fuera, huecos por dentro)."""
    pen = TTGlyphPen(None)
    polis = getattr(figura, 'geoms', [figura])
    for p in polis:
        p = orient(p, sign=-1.0)
        for anillo in [p.exterior, *p.interiors]:
            c = [(round(x), round(y)) for x, y in anillo.coords[:-1]]
            pen.moveTo(c[0])
            for q in c[1:]: pen.lineTo(q)
            pen.closePath()
    return pen.glyph()

# ---- minúsculas de verdad (solo para la variante de TEXTO) ----
# Altura de la x: .68 · ascendentes hasta 1 · descendentes hasta -.3
m = {}
def mi(c, ancho, *trazos): m[c] = (ancho, list(trazos))
panza = lambda: A(150, .34, 150, .34, 0, 360, .08)                 # la «o» que usan a, b, d, g, p y q
arco = lambda x, w: une(A(x + w / 2, .46, w / 2, .22, 180, 0), L((x + w, .46), (x + w, 0)))   # el lomo de h, m y n
mi('a', 300, panza(), L((300, .68), (300, 0)))
mi('b', 300, L((0, 1), (0, 0)), panza())
mi('c', 280, A(160, .34, 160, .34, 45, 315, .08))
mi('d', 300, panza(), L((300, 1), (300, 0)))
mi('e', 300, L((0, .36), (300, .36)), A(150, .34, 150, .34, 0, 318, .06))
mi('f', 200, une(A(180, .82, 120, .18, 60, 180), L((60, .82), (60, 0))), L((0, .66), (190, .66)))
mi('g', 300, panza(), une(L((300, .68), (300, -.08)), A(160, -.08, 140, .22, 0, -160)))
mi('h', 290, L((0, 1), (0, 0)), arco(0, 290))
mi('i', 20, L((10, .68), (10, 0)), P(10, .94))
mi('j', 130, une(L((120, .68), (120, -.08)), A(20, -.08, 100, .22, 0, -150)), P(120, .94))
mi('k', 270, L((0, 1), (0, 0)), L((250, .68), (0, .24)), L((90, .39), (270, 0)))
mi('l', 90, une(L((0, 1), (0, .14)), A(90, .14, 90, .14, 180, 300)))
mi('m', 480, L((0, .68), (0, 0)), arco(0, 240), arco(240, 240))
mi('n', 290, L((0, .68), (0, 0)), arco(0, 290))
mi('o', 330, A(165, .34, 165, .34, 0, 360, .1))
mi('p', 300, L((0, .68), (0, -.3)), panza())
mi('q', 300, panza(), L((300, .68), (300, -.3)))
mi('r', 210, L((0, .68), (0, 0)), A(150, .44, 150, .24, 180, 55))
mi('s', 260, une(A(135, .515, 120, .165, 35, 270), A(127, .175, 128, .175, 90, -145)))
mi('t', 210, une(L((60, .92), (60, .14)), A(160, .14, 100, .14, 180, 300)), L((0, .68), (180, .68)))
mi('u', 290, une(L((0, .68), (0, .22)), A(145, .22, 145, .22, 180, 360)), L((290, .68), (290, 0)))
mi('v', 320, L((0, .68), (145, 0), (175, 0), (320, .68)))
mi('w', 460, L((0, .68), (105, 0), (230, .5), (355, 0), (460, .68)))
mi('x', 280, L((10, .68), (280, 0)), L((270, .68), (0, 0)))
mi('y', 320, L((0, .68), (165, 0)), L((320, .68), (95, -.3)))
mi('z', 280, L((10, .68), (270, .68), (0, 0), (280, 0)))
# Tildes, diéresis y virgulilla sobre minúsculas: las mismas marcas, más abajo.
baja = lambda marca, w: [[(x, y - .31) for x, y in t] for t in marca(w)]
for car, (base, marca) in ACENTOS.items():
    c, b = car.lower(), base.lower()
    ancho, trazos = m[b]
    if b == 'i': trazos = trazos[:1]                                # la «í» no lleva punto
    m[c] = (ancho, trazos + baja(marca, ancho))

LADO = 26                                              # aire a cada lado de la letra

def fabrica(familia, archivo, delgado, minusculas):
    """Arma un archivo de fuente. `delgado` afina el pincel; `minusculas` son las letras
    de verdad (si es None, las minúsculas salen como versalitas: la mayúscula más baja)."""
    orden, glifos, medidas, cmap = ['.notdef', 'space'], {}, {}, {32: 'space', 160: 'space'}
    glifos['.notdef'] = TTGlyphPen(None).glyph(); glifos['space'] = TTGlyphPen(None).glyph()
    medidas['.notdef'] = (500, 0); medidas['space'] = (240, 0)

    def agrega(car, ancho, trazos, ky=1.0, peso=1.0, sx=1.0):
        nombre = 'u%04X' % ord(car)
        margen = LADO + GORDO * peso * delgado
        fig = forma([[(x * sx, y) for x, y in t] for t in trazos], ky, peso * delgado, margen)
        orden.append(nombre); glifos[nombre] = glifo(fig); cmap[ord(car)] = nombre
        medidas[nombre] = (round(ancho * sx * ky + 2 * margen), round(fig.bounds[0]))

    todo = dict(G)
    for car, (base, marca) in ACENTOS.items():
        todo[car] = (G[base][0], G[base][1] + marca(G[base][0]))
    for car, (ancho, trazos) in todo.items():
        agrega(car, ancho, trazos)
        if car.isalpha() and minusculas is None:           # versalitas: la misma letra, más baja
            agrega(car.lower(), ancho, trazos, ky=0.8, peso=0.9)
    for car, (ancho, trazos) in (minusculas or {}).items():
        agrega(car, ancho, trazos)

    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(orden)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glifos)
    fb.setupHorizontalMetrics(medidas)
    fb.setupHorizontalHeader(ascent=940, descent=-220)
    fb.setupNameTable({'familyName': familia, 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=940, sTypoDescender=-220, usWinAscent=1000, usWinDescent=240, sCapHeight=710)
    fb.setupPost()
    fb.font.flavor = 'woff2'
    sale = os.path.join(os.path.dirname(os.path.abspath(__file__)), archivo)
    fb.save(sale)
    print('listo:', sale, os.path.getsize(sale), 'bytes,', len(orden), 'glifos')

fabrica('Tamago Pio', 'tamago-pio.woff2', 1.0, None)          # títulos, números y botones
fabrica('Tamago Pio Texto', 'tamago-texto.woff2', 0.62, m)    # texto corrido: más fina y con minúsculas
