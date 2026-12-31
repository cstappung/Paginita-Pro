"""Muebles de los niveles 6 (el hospital) y 7 (el supermercado) de Trastienda.
   python muebles_fondo.py → juegos/trastienda/mod/piezas_fondo.bin + .json
   Van en su propio archivo: solo los descarga quien llega hasta ahí. Mismas
   reglas que muebles.py: la cara de adelante mira a +z y el piso es y = 0. Los
   que se botan giran sobre el borde de adelante (fondo/hospital.js)."""
import math
import bpy, bmesh  # bpy primero: trae a bmesh
from mathutils import Matrix, Vector
import muebles
from muebles import ACERO, CARTON, MADERA, METAL, NEGRO, PAPEL, PLAST, PZ, R, TELA, Pieza, exporta
PZ.clear(); T = Matrix.Translation; TAU = 2 * math.pi


def aro(p, x, y, z, r, g, m, t, n=20, M=None):
    M = M or Matrix()
    for k in range(n): a, b = TAU * k / n, TAU * (k + 1) / n; p.tubo(M @ Vector((x + r * math.cos(a), y + r * math.sin(a), z)), M @ Vector((x + r * math.cos(b), y + r * math.sin(b), z)), g, m, t, 6, None, False)
def rueda(p, x, y, z, r, an, eje='x'):
    d = Vector((an / 2, 0, 0)) if eje == 'x' else Vector((0, 0, an / 2)); c = Vector((x, y, z)); p.tubo(c - d, c + d, r, NEGRO, .16, 16); p.tubo(c - d * 1.15, c + d * 1.15, r * .55, ACERO, .5, 12)
def rodillo(p, x, z, y0=.10):   # rueda giratoria con su horquilla
    rueda(p, x, .042, z, .042, .022); p.caja(x, .04, z, .040, .045, .018, ACERO, .45, .003); p.tubo((x, .08, z), (x, y0 + .03, z), .010, ACERO, .4, 8)


# ================================================================ nivel 6: el hospital
p = Pieza('percha')  # portasueros: base de cinco patas, mástil, cuatro ganchos y una bolsa a medio vaciar
for k in range(5): a = k * TAU / 5 + .3; x, z = .19 * math.cos(a), .19 * math.sin(a); p.tubo((0, .115, 0), (x, .085, z), .011, ACERO, .5, 8, .008); rueda(p, x, .030, z, .030, .016)
p.tubo((0, .08, 0), (0, 1.15, 0), .0135, ACERO, .55, 12); p.tubo((0, 1.12, 0), (0, 1.90, 0), .0085, ACERO, .65, 10); p.tubo((0, 1.10, 0), (0, 1.17, 0), .020, NEGRO, .3, 12)
for a in range(4): c, s = math.cos(a * TAU / 4), math.sin(a * TAU / 4); p.tubo((0, 1.88, 0), (.10 * c, 1.93, .10 * s), .0042, ACERO, .6, 6); p.tubo((.10 * c, 1.93, .10 * s), (.115 * c, 1.90, .115 * s), .0042, ACERO, .6, 6)
p.caja(.105, 1.66, 0, .115, .21, .040, PLAST, .86, .018, R(2, 'Z'), 3); p.caja(.105, 1.72, .021, .080, .09, .002, PAPEL, .8, 0); p.tubo((.105, 1.87, 0), (.108, 1.90, 0), .003, PLAST, .8, 6); p.tubo((.105, 1.66, 0), (.105, 1.60, 0), .011, PLAST, .75, 10)
l = [(.105, 1.60, 0), (.085, 1.30, .015), (.070, 1.02, .03), (.095, .80, .02), (.13, .92, .0), (.12, 1.10, -.01)]
for a, b in zip(l, l[1:]): p.tubo(a, b, .0026, PLAST, .8, 6)
p.caja(-.02, 1.02, .045, .13, .15, .09, PLAST, .55, .012, None, 3); p.caja(-.02, 1.09, .091, .085, .045, .002, NEGRO, .1, 0)        # la bomba
p = Pieza('repisa')  # estante metálico con ruedas, cargado de frascos, cajas y rollos
W, D, H = .82, .38, 1.76
for sx in (-1, 1):
    for sz in (-1, 1): p.tubo((sx * (W / 2 - .014), .08, sz * (D / 2 - .014)), (sx * (W / 2 - .014), H, sz * (D / 2 - .014)), .012, ACERO, .55, 10); rodillo(p, sx * (W / 2 - .014), sz * (D / 2 - .014))
for y in (.16, .55, .94, 1.33, H - .03): p.caja(0, y, 0, W - .01, .022, D - .01, METAL, .58, .004); p.tubo((-W / 2, y + .055, D / 2 - .014), (W / 2, y + .055, D / 2 - .014), .004, ACERO, .6, 6)
g = lambda k: (k * 7919 % 97) / 97
for n, y in enumerate((.182, .572, .962, 1.352)):
    x = -W / 2 + .07
    while x < W / 2 - .06:
        k = int((x + 1) * 100) + n * 31; q = g(k); z = (g(k + 5) - .5) * .12
        if q < .34: w = .11 + .07 * g(k + 1); p.caja(x + w / 2 - .04, y, z, w, .10 + .13 * g(k + 2), .20, (CARTON, PAPEL)[k % 2], .5 + .3 * g(k + 3), .004, R((g(k + 4) - .5) * 14, 'Y')); x += w + .012
        elif q < .72: h = .10 + .10 * g(k + 2); p.torno([(0, 0), (.036, 0), (.038, .006), (.038, h), (.022, h + .018), (.020, h + .034), (0, h + .034)], (PLAST, PLAST, NEGRO)[k % 3], (.8, .5, .3)[k % 3], 14, T((x, y, z))); p.caja(x, y + .03, z + .0375, .040, h * .5, .002, PAPEL, .8, 0); x += .088
        else: p.tubo((x + .02, y + .058, -.09), (x + .02, y + .058, .11), .056, TELA, .9, 18); p.tubo((x + .02, y + .058, .110), (x + .02, y + .058, .112), .018, NEGRO, .1, 12); x += .13
p = Pieza('biombo')  # tres hojas de tela sobre un marco con ruedas
for k, (x, z, a) in enumerate(((-.40, .02, 16), (0, .04, 0), (.40, .02, -16))):
    M = T((x, 0, z)) @ R(a, 'Y'); w = .405
    for s in (-1, 1): p.tubo(M @ Vector((s * w / 2, .06, 0)), M @ Vector((s * w / 2, 1.73, 0)), .0115, ACERO, .6, 10); rueda(p, *(M @ Vector((s * w / 2, .032, 0))), .032, .018)
    for y in (.20, 1.70): p.tubo(M @ Vector((-w / 2, y, 0)), M @ Vector((w / 2, y, 0)), .008, ACERO, .6, 8)
    q = bmesh.new(); f = [[q.verts.new(M @ Vector(((i / 16 - .5) * (w - .03), .22 + j * .1475, .010 * math.sin(i * 1.9 + k) + .003 * math.sin(i * 5 + j)))) for i in range(17)] for j in range(11)]
    for a1, b1 in zip(f, f[1:]):
        for i in range(16): q.faces.new((a1[i], a1[i + 1], b1[i + 1], b1[i]))
    p._mete(q, Matrix(), TELA, .92)


def camilla(p, correas):
    """A lo largo de x, la cabecera hacia −x. 2,0 × 0,68, a 92 cm con barandas."""
    for sx in (-1, 1):
        for sz in (-1, 1):
            rueda(p, sx * .74, .075, sz * .26, .075, .034, 'z'); p.caja(sx * .74, .075, sz * .26, .030, .10, .052, ACERO, .4, .004); p.tubo((sx * .74, .16, sz * .26), (sx * .74, .24, sz * .26), .016, ACERO, .45, 10); p.tubo((sx * .74, .24, sz * .26), (-sx * .30, .58, sz * .24), .014, ACERO, .5, 10)
    p.caja(0, .20, 0, 1.56, .035, .50, METAL, .60, .010); p.caja(0, .235, 0, 1.40, .012, .44, METAL, .5, .003); p.tubo((-.52, .247, .0), (.10, .247, .0), .062, METAL, .75, 16)              # bandeja y el tubo de oxígeno
    for sz in (-1, 1): p.tubo((-.94, .60, sz * .29), (.94, .60, sz * .29), .017, ACERO, .55, 12)
    for sx in (-1, 1): p.tubo((sx * .94, .60, -.29), (sx * .94, .60, .29), .017, ACERO, .55, 12); p.tubo((sx * .94, .60, -.25), (sx * 1.0, .86, -.25), .012, ACERO, .55, 10); p.tubo((sx * .94, .60, .25), (sx * 1.0, .86, .25), .012, ACERO, .55, 10); p.tubo((sx * 1.0, .86, -.25), (sx * 1.0, .86, .25), .014, NEGRO, .3, 12)
    p.caja(.27, .615, 0, 1.30, .025, .56, METAL, .5, .006); p.caja(.27, .635, 0, 1.30, .080, .58, TELA, .30, .030, None, 4); p.caja(-.665, .66, 0, .60, .080, .58, TELA, .30, .030, R(-14, 'Z'), 4); p.caja(-.70, .765, 0, .30, .070, .44, PLAST, .85, .034, R(-14, 'Z'), 4)
    for k in range(5): p.caja(.32 - .02 * k, .716 + .003 * k, 0, .92 - .10 * k, .006, .60 - .03 * k, PLAST, .86 - .05 * (k % 2), .002, R(1.5 * (k % 3 - 1), 'Y'))      # la sábana doblada
    for sz in (-1, 1):
        for y in (.76, .84, .92): p.tubo((-.28, y, sz * .325), (.50, y, sz * .325), .008, ACERO, .6, 8)
        for x in (-.28, -.02, .24, .50): p.tubo((x, .62, sz * .325), (x, .92, sz * .325), .008, ACERO, .6, 8)
    if correas:
        for x in (-.50, .04, .56):
            for s in (-1, 1): p.caja(x + s * .008, .722 + (.05 if x < -.3 else 0), s * .20, .050, .008, .26, CARTON, .34, .003, R(s * 16, 'X')); p.caja(x, .40, s * .316, .050, .33, .008, CARTON, .30, .003, R(s * -4, 'X')); p.caja(x, .38, s * .324, .060, .045, .012, ACERO, .6, .004)
p = Pieza('camilla', True); camilla(p, False)
p = Pieza('camillaCorreas'); camilla(p, True); p.caja(.94, .54, .30, .085, .055, .003, PAPEL, .9, 0, R(8, 'X')); p.tubo((.94, .60, .30), (.94, .59, .30), .0015, NEGRO, .2, 6)   # la etiqueta con el nombre
p = Pieza('ruedas')  # silla de ruedas
for s in (-1, 1):
    M = T((s * .275, .30, -.05)) @ R(90, 'Y'); aro(p, 0, 0, 0, .29, .013, NEGRO, .2, 26, M); aro(p, 0, 0, s * .028, .255, .006, ACERO, .65, 22, M); rueda(p, s * .275, .30, -.05, .030, .05)
    for k in range(10): a = k * TAU / 10; p.tubo((s * .275, .30, -.05), (s * .275, .30 + .285 * math.sin(a), -.05 + .285 * math.cos(a)), .0022, ACERO, .6, 5)
    rueda(p, s * .22, .065, .27, .065, .022); p.tubo((s * .22, .12, .27), (s * .22, .46, .24), .011, ACERO, .5, 8); p.tubo((s * .22, .46, .24), (s * .22, .46, -.24), .012, ACERO, .5, 8); p.tubo((s * .22, .30, -.05), (s * .22, .94, -.27), .012, ACERO, .5, 8); p.tubo((s * .22, .94, -.27), (s * .22, .93, -.36), .015, NEGRO, .25, 10); p.caja(s * .235, .66, -.02, .040, .030, .34, NEGRO, .3, .010); p.tubo((s * .22, .46, .15), (s * .235, .66, .13), .010, ACERO, .5, 8); p.tubo((s * .22, .30, .26), (s * .15, .13, .40), .010, ACERO, .5, 8); p.caja(s * .125, .115, .40, .15, .014, .13, NEGRO, .3, .005, R(-12, 'X'))
p.caja(0, .455, .0, .42, .030, .42, TELA, .30, .012, None, 3); p.caja(0, .52, -.215, .42, .38, .022, TELA, .30, .010, R(-10, 'X'), 3)
p = Pieza('carro', True)  # carro de curaciones con cajones y una bandeja arriba
W, D = .70, .46
for sx in (-1, 1):
    for sz in (-1, 1): rodillo(p, sx * .29, sz * .18, .12)
p.caja(0, .12, 0, W - .04, .70, D - .04, METAL, .74, .010); p.caja(0, .82, 0, W, .022, D, ACERO, .7, .006)
for s in (-1, 1): p.caja(0, .84, s * (D / 2 - .008), W, .045, .010, ACERO, .65, .003); p.caja(s * (W / 2 - .008), .84, 0, .010, .045, D, ACERO, .65, .003)
for k in range(5): y = .135 + k * .136; p.caja(0, y, D / 2 - .018, W - .07, .126, .016, METAL, .80, .004); p.caja(0, y + .080, D / 2 - .004, .20, .014, .018, ACERO, .5, .004)
p.tubo((W / 2 - .01, .74, -.18), (W / 2 + .035, .80, -.18), .010, ACERO, .5, 8); p.tubo((W / 2 - .01, .74, .18), (W / 2 + .035, .80, .18), .010, ACERO, .5, 8); p.tubo((W / 2 + .035, .80, -.18), (W / 2 + .035, .80, .18), .012, NEGRO, .3, 10)
p.torno([(0, 0), (.10, 0), (.13, .035), (.138, .04), (.128, .034), (.095, .008), (0, .008)], ACERO, .7, 22, T((-.16, .842, .02)) @ Matrix.Diagonal((1.2, 1, .75, 1)))
for k in range(4): p.torno([(0, 0), (.024, 0), (.024, .075 + .02 * (k % 2)), (.014, .09 + .02 * (k % 2)), (.014, .11), (0, .11)], (NEGRO, PLAST)[k % 2], .4 + .3 * (k % 2), 12, T((.10 + .058 * k, .842, -.10 + .03 * (k % 2))))
p.caja(.18, .842, .09, .18, .05, .11, PAPEL, .8, .004, R(12, 'Y'))
p = Pieza('catre', True)  # cama clínica: la cabecera hacia −z, hecha
W, D = .90, 1.94
for sx in (-1, 1):
    for sz in (-1, 1): rueda(p, sx * .36, .055, sz * .82, .055, .026); p.tubo((sx * .36, .09, sz * .82), (sx * .36, .42, sz * .82), .020, METAL, .72, 10)
p.caja(0, .40, 0, W - .06, .05, D - .10, METAL, .72, .010); p.caja(0, .45, 0, W - .04, .13, D - .12, PLAST, .70, .045, None, 4)
for s, h in ((-1, .95), (1, .78)):
    for sx in (-1, 1): p.tubo((sx * (W / 2 - .03), .30, s * (D / 2 - .025)), (sx * (W / 2 - .03), h, s * (D / 2 - .025)), .018, ACERO, .6, 12)
    p.caja(0, h - .32, s * (D / 2 - .025), W - .08, .30, .022, PLAST, .62, .008); p.tubo((-W / 2 + .03, h, s * (D / 2 - .025)), (W / 2 - .03, h, s * (D / 2 - .025)), .018, ACERO, .6, 12)
p.caja(0, .575, .20, W - .01, .022, 1.34, TELA, .85, .010, None, 3); p.caja(0, .590, -.43, W - .01, .026, .16, PLAST, .90, .010, None, 3); p.caja(0, .575, -.72, .58, .10, .36, PLAST, .92, .045, R(6, 'X'), 4)
for s in (-1, 1): p.caja(s * (W / 2 - .006), .36, .20, .014, .235, 1.34, TELA, .80, .006, R(s * 2, 'Z'))
# Cortafuego: dos hojas de 0,79; origen en la bisagra, hacia +x. Vidrio con malla y barra de empuje
p = Pieza('hojaFuego'); W, H = .79, 2.06
p.caja(W / 2, .008, 0, W - .006, H, .046, METAL, .66, .004); p.caja(W / 2, .03, 0, W - .06, .24, .052, ACERO, .5, .003)
for s in (-1, 1):
    p.caja(W / 2 + .12, 1.28, s * .024, .22, .56, .006, NEGRO, .30, .002); p.caja(W / 2 + .12, 1.30, s * .0265, .18, .52, .003, NEGRO, .05, 0)
    for k in range(4): p.caja(W / 2 + .06 + .04 * k, 1.30, s * .0285, .0014, .52, .001, ACERO, .3, 0)
    for k in range(12): p.caja(W / 2 + .12, 1.33 + .04 * k, s * .0285, .18, .0014, .001, ACERO, .3, 0)
    for x in (.12, W - .10): p.caja(x, 1.00, s * .046, .045, .06, .050, ACERO, .5, .006)
    p.tubo((.10, 1.03, s * .078), (W - .08, 1.03, s * .078), .016, ACERO, .7, 14); p.caja(W / 2, 1.66 + .22, s * .025, .30, .09, .003, PAPEL, .72, 0)
for y in (.25, 1.05, 1.85): p.tubo((0, y - .05, .02), (0, y + .05, .02), .010, ACERO, .5, 10)
p = Pieza('marcoFuego')  # vano de 1,6 × 2,1, a lo ancho de x
for s in (-1, 1): p.caja(s * .83, 0, 0, .06, 2.12, .26, METAL, .50, .006); p.caja(s * .885, .0, 0, .05, 2.17, .22, METAL, .44, .004)
p.caja(0, 2.09, 0, 1.72, .06, .26, METAL, .50, .006); p.caja(0, 2.15, 0, 1.82, .05, .22, METAL, .44, .004)
for s in (-1, 1): p.caja(.42, 2.14, s * .135, .34, .06, .05, ACERO, .45, .006)
p = Pieza('traba')  # la barra que baja al cerrar
p.caja(0, -.03, 0, 1.30, .06, .035, METAL, .9, .006); [p.caja(-.55 + k * .22, -.03, .0185, .09, .06, .001, NEGRO, .1, 0, R(0, 'Z')) for k in range(6)]
p = Pieza('letrero')  # la caja del letrero, 1,5 × 0,34; colgada del centro de arriba
p.caja(0, -.42, 0, 1.50, .34, .09, METAL, .82, .012)
for s in (-1, 1): p.tubo((s * .55, -.09, 0), (s * .55, .0, 0), .006, ACERO, .5, 8); p.caja(s * .55, -.012, 0, .07, .012, .07, ACERO, .5, .003)
p = Pieza('sirena')  # la baliza de la alarma, contra el muro
p.caja(0, -.09, .03, .16, .18, .06, METAL, .75, .010); p.torno([(0, 0), (.052, 0), (.052, .035), (.040, .066), (.018, .080), (0, .082)], PLAST, .35, 20, T((0, .0, .058)) @ R(90, 'X'))
p = Pieza('baranda')  # pasamanos de pasillo, 1 m a lo largo de x
p.caja(0, .86, .055, 1.0, .13, .030, PLAST, .52, .012, None, 3); p.caja(-.25, .89, .02, .05, .07, .05, METAL, .5, .003); p.caja(.25, .89, .02, .05, .07, .05, METAL, .5, .003)

# ================================================================ nivel 7: el supermercado
W, D, H = 1.2, .88, 1.86; REP = (.16, .54, .90, 1.26)
for nom, b in (('gondola', 1), ('gondolaLejos', 0)):  # módulo de 1,2 (x) por dos caras (±z), sin mercadería; el segundo es el que se ve de lejos
    p = Pieza(nom)
    p.caja(0, 0, 0, W, .13, D - .02, METAL, .42, .004 * b); p.caja(0, .13, 0, W - .01, H - .13, .030, PLAST, .40, .003 * b); p.caja(0, H - .02, 0, W, .030, .10, PLAST, .30, .004 * b)
    if b: [p.tubo((s * (W / 2 - .02), .13, 0), (s * (W / 2 - .02), H, 0), .018, METAL, .6, 8) for s in (-1, 1)]
    for i, y in enumerate(REP):
        for s in (-1, 1):
            d = .40 if i == 0 else .34; p.caja(0, y - .018, s * (.015 + d / 2), W - .006, .018, d, PLAST, .43, .003 * b); p.caja(0, y - .030, s * (.015 + d + .004), W - .006, .040, .007, PLAST, .55, .002 * b)
            if b: [p.caja(-.45 + k * .225 + .03 * (i % 2), y - .026, s * (.015 + d + .0085), .055, .030, .001, PAPEL, .95, 0) for k in range(5)]
def fila(nom, f):  # una hilera de mercadería de 1,12 m: va sobre la repisa, el frente hacia +z
    p = Pieza(nom); x = -.56; k = 0
    while x < .54: x += f(p, x, k); k += 1
fila('filaCajas', lambda p, x, k: ((p.caja(x + .06, 0, -.012 * (k * 5 % 3), .108, .19 + .06 * (k // 3 % 2), .055, TELA, .35 + .12 * (k // 3 * 7 % 5), .002, R((k * 13 % 7 - 3) * 1.2, 'Y')), p.caja(x + .06, .05, -.012 * (k * 5 % 3) + .029, .070, .08, .001, PAPEL, .85, 0)) if k % 9 != 4 else 0, .118)[1])
fila('filaLatas', lambda p, x, k: ([p.torno([(0, y), (.034, y), (.037, y + .004), (.037, y + .102), (.034, y + .106), (0, y + .106)], TELA, .45 + .1 * (k // 4 % 3), 12, T((x + .04, 0, 0))) or p.torno([(.0374, y + .02), (.0374, y + .085)], PAPEL, .6, 12, T((x + .04, 0, 0))) for y in ((0, .108) if k % 5 else (0,))] if k % 11 != 6 else 0, .082)[1])
fila('filaBotellas', lambda p, x, k: ((p.torno([(0, 0), (.036, 0), (.039, .010), (.039, .15), (.030, .185), (.014, .215), (.014, .235), (0, .235)], TELA, .5, 12, T((x + .045, 0, 0))), p.tubo((x + .045, .232, 0), (x + .045, .252, 0), .017, PLAST, .8, 10), p.tubo((x + .045, .05, 0), (x + .045, .125, 0), .0396, PAPEL, .8, 12, None, False)) if k % 7 != 3 else 0, .092)[1])
fila('filaBolsas', lambda p, x, k: ((p.caja(x + .075, 0, -.01, .135, .21, .060, TELA, .45 + .1 * (k // 2 % 3), .026, R((k * 7 % 5 - 2) * 3, 'Z'), 4), p.caja(x + .075, .205, -.01, .130, .028, .006, TELA, .7, .002, R((k * 7 % 5 - 2) * 3, 'Z'))) if k % 6 != 5 else 0, .150)[1])
# Las mismas hileras vistas de lejos: el bulto y la etiqueta, sin nada redondo
for nom, n, paso, w, h, d, ef in (('filaCajasLejos', 9, .118, .108, .22, .055, .08), ('filaLatasLejos', 13, .082, .074, .21, .070, .15), ('filaBotellasLejos', 12, .092, .074, .20, .070, .075), ('filaBolsasLejos', 7, .150, .135, .22, .060, 0)):
    p = Pieza(nom)
    for k in range(n):
        if k % 9 == 4: continue
        x = -.56 + k * paso + w / 2; p.caja(x, 0, 0, w, h * (1 if k % 5 else .8), d, TELA, .45 + .10 * (k // 3 % 3), 0)
        if ef: p.caja(x, .05, d / 2, w * .8, ef, .002, PAPEL, .75, 0)
p = Pieza('neveraFondo')  # congelador de isla, sin tapa; la tapa corre hacia −x
W, D, H = 1.70, .84, .86
p.caja(0, 0, 0, W - .06, .07, D - .06, NEGRO, .3, .003); p.caja(0, .07, 0, W, .10, D, METAL, .82, .008)
for s in (-1, 1): p.caja(0, .17, s * (D / 2 - .035), W, .64, .07, PLAST, .44, .008); p.caja(s * (W / 2 - .035), .17, 0, .07, .64, D, PLAST, .44, .008); p.caja(0, .81, s * (D / 2 - .030), W + .01, .045, .075, ACERO, .6, .006); p.caja(s * (W / 2 - .030), .81, 0, .075, .045, D + .01, ACERO, .6, .006); p.caja(0, .42, s * (D / 2 + .002), W - .05, .10, .006, TELA, .6, .002)
p.caja(0, .40, 0, W - .14, .03, D - .14, PLAST, .95, 0)
for k in range(18): x, z = (g(k * 3 + 1) - .5) * 1.4, (g(k * 5 + 2) - .5) * .56; p.caja(x, .43 + .03 * g(k + 9), z, .16 + .08 * g(k), .05 + .05 * g(k + 3), .12, (PLAST, PAPEL, TELA, PLAST)[k % 4], .6 + .35 * g(k + 7), .014, R(g(k + 11) * 180, 'Y'), 1)
for k in range(22): p.torno([(0, -1), (1, 0), (0, 1)], PLAST, .97, 6, T(((g(k * 7) - .5) * 1.5, .435, (g(k * 11 + 3) - .5) * .62)) @ Matrix.Diagonal((.045 + .04 * g(k), .022, .045 + .04 * g(k + 5), 1)))
p = Pieza('neveraTapa')  # media tapa de vidrio, 0,84 × 0,74: escarchada
p.caja(0, 0, 0, .84, .012, .74, NEGRO, .55, .002)
for s in (-1, 1): p.caja(0, -.004, s * .362, .85, .026, .030, ACERO, .6, .004); p.caja(s * .412, -.004, 0, .030, .026, .75, ACERO, .6, .004)
p.caja(.36, .018, 0, .03, .02, .22, NEGRO, .3, .006)
p = Pieza('vitrina', True)  # refrigerador de pared con puerta de vidrio
W, D, H = 1.2, .70, 2.02
p.caja(0, 0, 0, W, .16, D - .02, NEGRO, .3, .004); p.caja(0, .16, -D / 2 + .05, W, H - .16, .10, METAL, .8, .004); p.caja(0, H - .24, .0, W, .24, D, METAL, .84, .010); p.caja(0, H - .20, D / 2 + .001, W - .10, .15, .004, TELA, .7, .002)
for s in (-1, 1): p.caja(s * (W / 2 - .025), .16, 0, .05, H - .38, D, METAL, .82, .004)
for y in (.20, .58, .94, 1.30): p.caja(0, y, -.03, W - .10, .014, .50, ACERO, .6, .002)
for x in (-.29, .29):
    for a, b, w, h in ((x - .265, .20, .035, 1.55), (x + .265, .20, .035, 1.55)): p.caja(a, b, D / 2 - .012, w, h, .030, NEGRO, .35, .004)
    for y in (.18, 1.74): p.caja(x, y, D / 2 - .012, .56, .035, .030, NEGRO, .35, .004)
    p.tubo((x + (.20 if x < 0 else -.20), .75, D / 2 + .035), (x + (.20 if x < 0 else -.20), 1.25, D / 2 + .035), .010, ACERO, .65, 10)
p = Pieza('cajera')  # caja: cinta, lector, registradora y el panel del número. Se pasa por +x
D = 2.3
p.caja(-.06, 0, 0, .66, .80, D, PLAST, .40, .010); p.caja(-.06, .10, D / 2 + .001, .60, .60, .006, TELA, .5, .003); p.caja(-.06, .80, .42, .52, .018, 1.36, NEGRO, .22, .004); p.caja(-.06, .80, -.72, .60, .022, .80, ACERO, .55, .006)
for s in (-1, 1): p.caja(-.06 + s * .30, .80, .10, .06, .045, D - .1, ACERO, .6, .008)
for z in (1.09, -.27): p.tubo((-.32, .812, z), (.20, .812, z), .012, ACERO, .5, 10)
p.caja(.0, .822, -.12, .24, .006, .20, NEGRO, .05, .002); p.caja(-.24, .82, -.62, .30, .10, .32, PLAST, .50, .012, None, 3); p.caja(-.24, .92, -.70, .26, .20, .05, PLAST, .30, .012, R(-14, 'X'), 3); p.caja(-.24, .945, -.672, .20, .12, .002, NEGRO, .05, 0, R(-14, 'X')); p.caja(.13, .82, -.50, .09, .05, .16, NEGRO, .35, .010, R(18, 'X'), 3)
p.tubo((.24, .80, -1.05), (.24, 2.05, -1.05), .018, METAL, .6, 10); p.caja(.24, 2.05, -1.05, .26, .26, .12, PLAST, .75, .016, None, 3)
for k in range(5): p.caja(.10 - .30, .845 + k * .004, -.98, .26, .003, .20, PLAST, .85, 0, R(k * 5, 'Y'))
p = Pieza('carrito')  # carro de compras: el manillar hacia −z
def cuadri(p, a, b, c, d, nu, nv, r=.0022):
    a, b, c, d = map(Vector, (a, b, c, d))
    for i in range(nu + 1): u = i / nu; p.tubo(a.lerp(b, u), d.lerp(c, u), r, ACERO, .65, 4, None, False)
    for j in range(nv + 1): v = j / nv; p.tubo(a.lerp(d, v), b.lerp(c, v), r, ACERO, .65, 4, None, False)
A1, B1, C1, D1 = (-.20, .52, -.30), (.20, .52, -.30), (.15, .56, .40), (-.15, .56, .40); A2, B2, C2, D2 = (-.27, .92, -.40), (.27, .92, -.40), (.21, .86, .46), (-.21, .86, .46)
cuadri(p, A1, B1, C1, D1, 6, 9); cuadri(p, A1, D1, D2, A2, 9, 4); cuadri(p, B1, C1, C2, B2, 9, 4); cuadri(p, D1, C1, C2, D2, 5, 4); cuadri(p, A1, B1, B2, A2, 6, 4)
for a, b in ((A2, B2), (B2, C2), (C2, D2), (D2, A2)): p.tubo(a, b, .007, ACERO, .6, 8)
for s in (-1, 1): p.tubo((s * .27, .92, -.40), (s * .27, 1.0, -.46), .009, ACERO, .6, 8); p.tubo((s * .20, .52, -.30), (s * .24, .16, -.36), .010, ACERO, .55, 8); p.tubo((s * .24, .16, -.36), (s * .17, .14, .42), .010, ACERO, .55, 8); [rueda(p, s * x, .055, z, .055, .022) for x, z in ((.24, -.36), (.17, .40))]; [p.caja(s * x, .05, z, .034, .10, .022, ACERO, .45, .003) for x, z in ((.24, -.36), (.17, .40))]
p.tubo((-.28, 1.0, -.46), (.28, 1.0, -.46), .015, TELA, .5, 12); p.caja(0, .985, -.446, .16, .036, .006, PLAST, .8, .002)
p = Pieza('pallet')  # tarima con cajas envueltas en plástico
for z in (-.50, 0, .50): p.caja(0, .0, z, 1.16, .02, .10, MADERA, .5, .002); [p.caja(x, .02, z, .10, .08, .10, MADERA, .42, .002) for x in (-.52, 0, .52)]
for k in range(7): p.caja(-.51 + k * .17, .10, 0, .12, .02, 1.16, MADERA, .5 + .05 * (k % 3), .002)
n = 0
for i, y in enumerate((.12, .42, .72, 1.02)):
    for a in range(3):
        for b in range(2):
            n += 1
            if i == 3 and n % 3 == 0: continue
            w, d = (.36, .54); p.caja((a - 1) * .375, y, (b - .5) * .56, w, .285, d, CARTON, .46 + .12 * g(n), .006, R((g(n + 3) - .5) * 4, 'Y')); p.caja((a - 1) * .375, y + .2855, (b - .5) * .56, .055, .001, d, PAPEL, .5, 0)
p = Pieza('rack')  # estantería de bodega, 2,4 × 1,0 × 2,9
W, D, H = 2.36, .96, 2.88
for sx in (-1, 1):
    for sz in (-1, 1): p.caja(sx * (W / 2 - .04), 0, sz * (D / 2 - .04), .08, H, .06, METAL, .40, .004)
    for k in range(5): a, b = (-1, 1) if k % 2 else (1, -1); p.tubo((sx * (W / 2 - .04), .15 + k * .52, a * (D / 2 - .06)), (sx * (W / 2 - .04), .67 + k * .52, b * (D / 2 - .06)), .012, METAL, .45, 8)
for y in (.12, 1.08, 2.04):
    for sz in (-1, 1): p.caja(0, y, sz * (D / 2 - .04), W - .10, .10, .045, TELA, .5, .006)
    p.caja(0, y + .10, 0, W - .12, .018, D - .04, MADERA, .4, .002)
for k in range(17):
    y = (.238, 1.198, 2.158)[k % 3]; x = -.95 + (k // 3) * .38; w = .30 + .05 * g(k); h = (.38 + .30 * g(k + 2)) * (.85 if k % 3 == 2 else 1)
    if g(k + 31) > .2: p.caja(x, y, (g(k + 5) - .5) * .18, w, h, .62 + .15 * g(k + 7), (CARTON, CARTON, CARTON, PLAST)[k % 4], .42 + .2 * g(k + 8), .006, R((g(k + 9) - .5) * 8, 'Y'))
p = Pieza('mando', True)  # tablero de la cámara de frío: la palanca va aparte (gira en y = 1,18, z = .05)
p.caja(0, .84, -.03, .40, .76, .07, METAL, .75, .010); p.caja(0, .88, .008, .34, .68, .008, PLAST, .34, .003); [p.caja(-.15 + k * .06, .885, .0125, .026, .05, .002, NEGRO, .15, 0, R(-24, 'Z')) for k in range(6)]; p.caja(0, 1.05, .014, .060, .26, .012, NEGRO, .1, .004); p.tubo((0, 1.42, -.05), (0, 2.2, -.05), .017, ACERO, .5, 10)
p.caja(.105, 1.30, .012, .060, .045, .006, PAPEL, .85, .001); p.caja(0, .955, .0125, .24, .055, .002, PAPEL, .8, 0); p.tubo((0, 1.475, -.02), (0, 1.475, .020), .064, NEGRO, .3, 20)
p = Pieza('mandoPalanca')
p.tubo((-.045, 0, 0), (.045, 0, 0), .016, ACERO, .5, 12)
for s in (-1, 1): p.tubo((s * .030, 0, 0), (s * .030, .02, .19), .008, ACERO, .55, 8)
p.tubo((-.075, .02, .195), (.075, .02, .195), .017, PLAST, .30, 14)
p = Pieza('persiana')  # cortina metálica, 1,84 × 2,1; origen en el piso
for k in range(24): p.caja(0, .06 + k * .085, 0, 1.84, .080, .030, METAL, .72 + .05 * (k % 2), .010, R(9, 'X')); p.caja(0, .055 + k * .085, .0, 1.84, .010, .018, NEGRO, .2, 0)
p.caja(0, 0, 0, 1.86, .06, .050, METAL, .50, .008); p.caja(0, .012, 0, 1.84, .02, .056, NEGRO, .15, .004)
p = Pieza('persianaCaja')  # guías, cajón de arriba y tiras de plástico corridas a los lados; el frente hacia +z
for s in (-1, 1): p.caja(s * .955, 0, .04, .06, 2.16, .10, ACERO, .5, .004)
p.caja(0, 2.14, .06, 2.06, .34, .30, PLAST, .34, .012); p.caja(0, 2.16, .212, 1.96, .26, .004, PLAST, .38, .002)
for s in (-1, 1): [p.caja(s * (.88 - k * .035), .05, -.02 - .012 * (k % 3), .115, 2.05, .004, PLAST, .62, 0, R(s * (52 + 7 * (k % 3)), 'Y')) for k in range(6)]
p = Pieza('evaporador')  # el ventilador de la cámara de frío, colgado del cielo
p.caja(0, -.52, 0, 1.30, .44, .42, METAL, .78, .012)
for s in (-1, 1): aro(p, s * .31, -.30, .215, .165, .010, NEGRO, .2, 24); [aro(p, s * .31, -.30, .220, r, .0025, ACERO, .5, 20) for r in (.05, .09, .13)]; [p.caja(s * .31 + .075 * math.cos(a), -.30 + .075 * math.sin(a) - .045, .190, .14, .09, .006, NEGRO, .3, .002, R(math.degrees(a), 'Z') @ R(24, 'X')) for a in (0.3, 2.39, 4.49)]; p.tubo((s * .5, -.08, 0), (s * .5, 0, 0), .010, ACERO, .5, 8); p.tubo((.66, -.16 - .06 * (s + 1), 0), (.92, -.16 - .06 * (s + 1), 0), .018, ACERO, .5, 10)
p = Pieza('colgante')  # carne colgada de un gancho: origen en el cielo
p.tubo((0, 0, 0), (0, -.55, 0), .006, ACERO, .5, 8); p.tubo((0, -.55, 0), (.02, -.68, 0), .008, ACERO, .6, 8)
p.torno([(0, 0), (.05, -.02), (.10, -.12), (.15, -.32), (.19, -.58), (.17, -.80), (.10, -.98), (.05, -1.08), (0, -1.12)], TELA, .5, 18, T((0, -.62, 0)) @ Matrix.Diagonal((1, 1, .62, 1)))
for k in range(6): a = -.9 + k * .36; p.tubo((.13 * math.sin(a), -1.0 - .07 * k, .095), (.17 * math.sin(a + .3), -1.06 - .07 * k, .08), .010, PLAST, .85, 6)
p = Pieza('carne')  # un pedazo con hueso, acostado: 26 cm
p.torno([(0, -.115), (.05, -.105), (.078, -.05), (.082, .01), (.066, .07), (.036, .11), (.018, .125)], TELA, .5, 18, T((-.02, .048, 0)) @ R(90, 'Z') @ Matrix.Diagonal((.60, 1, 1, 1))); p.tubo((-.12, .05, 0), (-.215, .055, .0), .0145, PLAST, .85, 10, .012)
for s in (-1, 1): p.torno([(0, -1), (.8, -.6), (1, 0), (.8, .6), (0, 1)], PLAST, .88, 10, T((-.222, .055 + s * .011, 0)) @ Matrix.Diagonal((.018, .015, .018, 1)))
p.caja(.02, .092, 0, .12, .006, .05, PLAST, .8, .003, None, 3)

p = Pieza('aviso')  # el caballete amarillo de «piso mojado»
for s in (-1, 1):
    for a, b in (((-.13, .01, s * .15), (-.10, .62, s * .02)), ((.13, .01, s * .15), (.10, .62, s * .02))): p.tubo(a, b, .012, TELA, .5, 8)
    p.caja(0, .12, s * .082, .23, .42, .008, TELA, .5, .003, R(s * -12, 'X')); p.caja(0, .22, s * .088, .15, .16, .002, NEGRO, .15, 0, R(s * -12, 'X'))
p.caja(0, .60, 0, .22, .03, .05, TELA, .45, .008)

SUELO = ('percha', 'repisa', 'biombo', 'camilla', 'ruedas', 'carro', 'catre', 'aviso', 'gondola', 'gondolaLejos', 'neveraFondo', 'vitrina', 'cajera', 'carrito', 'pallet', 'rack')
exporta('piezas_fondo', SUELO, ('letrero', 'persiana', 'persianaCaja', 'hojaFuego', 'marcoFuego', 'traba', 'baranda', 'rack', 'gondola', 'vitrina', 'filaCajas', 'filaLatas', 'filaBotellas', 'filaBolsas'))
