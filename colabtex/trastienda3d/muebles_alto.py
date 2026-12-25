"""Muebles de los niveles 4 (el hotel) y 5 (la fiesta) de Trastienda.
   python muebles_alto.py → juegos/trastienda/mod/piezas_alto.bin + .json
   Van en otro archivo para que quien juega más arriba no los descargue.
   Mismas reglas que muebles.py: la cara de adelante mira a +z. En el hotel el
   acero se ve de bronce (uBronce, en materiales.js)."""
import math
import bpy, bmesh  # bpy primero: trae a bmesh
from mathutils import Matrix, Vector
import muebles
from muebles import ACERO, CARTON, MADERA, METAL, NEGRO, PAPEL, PLAST, PZ, R, TELA, Pieza, exporta
PZ.clear(); T = Matrix.Translation; TAU = 2 * math.pi


def lamina(p, filas, m, t, cierra=False):
    """Una tela: filas de puntos cosidas entre sí."""
    q = bmesh.new(); v = [[q.verts.new(a) for a in f] for f in filas]
    for a, b in zip(v, v[1:]):
        n = len(a)
        for i in range(n if cierra else n - 1): q.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    p._mete(q, Matrix(), m, t)

def bola(p, x, y, z, a, b, c, m, t, n=16, rot=None): p.torno([(max(0, math.sin(math.pi * i / 10)), -math.cos(math.pi * i / 10)) for i in range(11)], m, t, n, T((x, y, z)) @ (rot or Matrix()) @ Matrix.Diagonal((a, b, c, 1)))
def aro(p, x, y, z, r, g, m, t, n=28, a0=0, a1=TAU):
    for k in range(n): a, b = a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n; p.tubo((x + r * math.cos(a), y + r * math.sin(a), z), (x + r * math.cos(b), y + r * math.sin(b), z), g, m, t, 8, None, False)
def moldura(p, y, w, d, al, sale, m, t, z=0): p.caja(0, y, z, w + 2 * sale, al, d + 2 * sale, m, t, min(al * .45, .012), None, 3)


# ================================================================ nivel 4: el hotel
# Reloj de pie: zócalo, caja con ventana y péndulo, y cabeza con la esfera a 1,64 m
p = Pieza('reloj', True); W, D = .52, .32
moldura(p, 0, W, D, .10, .035, MADERA, .30); p.caja(0, .10, 0, W, .36, D, MADERA, .38, .006); p.caja(0, .15, D / 2, W - .13, .25, .012, MADERA, .46, .006); moldura(p, .46, W, D, .035, .022, MADERA, .30)
for s in (-1, 1): p.caja(s * .17, .49, 0, .055, .86, D - .03, MADERA, .38, .004); p.tubo((s * .185, .52, D / 2 - .012), (s * .185, 1.33, D / 2 - .012), .013, MADERA, .48, 12)
p.caja(0, .49, -D / 2 + .025, .34, .86, .02, NEGRO, .10, 0); p.caja(0, .49, 0, .30, .05, D - .03, MADERA, .34, .003); p.caja(0, 1.29, 0, .30, .06, D - .03, MADERA, .34, .003)
moldura(p, 1.35, W, D, .04, .025, MADERA, .30); p.caja(0, 1.39, 0, W, .50, D, MADERA, .38, .006)
p.tubo((0, 1.64, D / 2 - .004), (0, 1.64, D / 2 + .010), .208, ACERO, .40, 44); p.tubo((0, 1.64, D / 2 + .010), (0, 1.64, D / 2 + .013), .192, PAPEL, .86, 44)
for k in range(12): a = k * TAU / 12; p.caja(.160 * math.sin(a), 1.64 + .160 * math.cos(a) - .017, D / 2 + .014, .010 if k % 3 else .017, .034, .002, NEGRO, .06, 0, R(-math.degrees(a), 'Z'))
for k in range(48): a = k * TAU / 48; p.caja(.185 * math.sin(a), 1.64 + .185 * math.cos(a) - .003, D / 2 + .014, .002, .006, .0014, NEGRO, .1, 0, R(-math.degrees(a), 'Z'))
p.tubo((0, 1.555, D / 2 + .012), (0, 1.555, D / 2 + .016), .0125, ACERO, .5, 14); p.tubo((0, 1.555, D / 2 + .0155), (0, 1.555, D / 2 + .0168), .0062, NEGRO, .0, 10)   # ojo de la cuerda
for s in (-1, 1):
    p.tubo((s * .235, 1.40, D / 2 + .008), (s * .235, 1.88, D / 2 + .008), .016, MADERA, .46, 14); p.tubo((s * .235, 1.40, D / 2 + .008), (s * .235, 1.42, D / 2 + .008), .021, ACERO, .45, 14); p.tubo((s * .235, 1.86, D / 2 + .008), (s * .235, 1.88, D / 2 + .008), .021, ACERO, .45, 14)
moldura(p, 1.89, W, D, .035, .030, MADERA, .30)
for k in range(11): u = (k - 5) / 5; h = .035 + .085 * (1 - abs(u) ** 1.6); p.caja(u * .235, 1.92, D / 2 - .03, .049, h, .045, MADERA, .36, .003)
p.torno([(0, 0), (.022, 0), (.026, .012), (.012, .024), (.024, .045), (.016, .066), (0, .082)], ACERO, .5, 16, T((0, 2.035, D / 2 - .03)))
p = Pieza('relojPendulo')  # cuelga de su origen
p.tubo((0, 0, 0), (0, -.60, 0), .0055, ACERO, .5, 8); p.torno([(0, -.011), (.055, -.009), (.072, 0), (.055, .009), (0, .011)], ACERO, .62, 30, T((0, -.62, 0)) @ R(90, 'X')); p.tubo((0, -.70, 0), (0, -.735, 0), .007, ACERO, .5, 8)
p = Pieza('relojAguja')  # apunta hacia arriba; largo 1, se escala
p.caja(0, -.16, 0, .055, 1.0, .010, NEGRO, .08, 0); p.torno([(0, -.012), (.085, -.012), (.085, .012), (0, .012)], NEGRO, .08, 16, R(90, 'X')); p.caja(0, .84, 0, .10, .10, .010, NEGRO, .08, 0, R(45, 'Z'))
p = Pieza('cuerda')  # la llave de mariposa: acostada en x, el tubo hacia -x
p.tubo((-.052, 0, 0), (.004, 0, 0), .0068, ACERO, .6, 14); p.tubo((-.0525, 0, 0), (-.050, 0, 0), .0040, NEGRO, .0, 8); p.tubo((-.004, 0, 0), (.008, 0, 0), .0098, ACERO, .5, 14)
for s in (-1, 1): p.torno([(.0085, -.0028), (.0215, -.0028), (.0232, 0), (.0215, .0028), (.0085, .0028), (.0085, -.0028)], ACERO, .66, 24, T((.026, s * .0215, 0)) @ R(90, 'X'))
p.caja(.018, -.010, 0, .018, .020, .006, ACERO, .6, .002)

# Ropero de dos hojas de persiana: mismas medidas y bisagras que el casillero
W, D, H = .8, .6, 1.95
def cuerpo_ropero(p, t, hueco):
    for s in (-1, 1):
        for z in (-.2, .2): p.torno([(0, 0), (.020, 0), (.034, .03), (.030, .055), (.036, .062), (0, .062)], MADERA, .28, 14, T((s * .33, 0, z)))
    moldura(p, .06, W - .02, D - .05, .035, .010, MADERA, .30, -.012); moldura(p, H - .05, W - .02, D - .05, .05, .028, MADERA, .30, -.012)
    if not hueco: p.caja(0, .095, -.015, W, H - .145, D - .08, MADERA, t, .004); return
    for s in (-1, 1): p.caja(s * (W / 2 - .011), .095, -.015, .022, H - .145, D - .08, MADERA, t, .003); p.caja(s * (W / 2 - .03), .095, D / 2 - .052, .03, H - .145, .014, MADERA, t, .002)
    p.caja(0, .095, -D / 2 + .024, W - .02, H - .145, .014, MADERA, t - .08, .002); p.caja(0, 1.74, -.06, W - .04, .018, .42, MADERA, t, .003); p.tubo((-W / 2 + .02, 1.66, -.06), (W / 2 - .02, 1.66, -.06), .012, ACERO, .45, 12)
    for x, m, a in ((-.27, TELA, .5), (-.19, TELA, .35)):                                                     # dos abrigos que dejó alguien
        p.tubo((x, 1.66, -.06), (x, 1.60, -.06), .0025, ACERO, .5, 6); p.caja(x, 1.58, -.06, .03, .022, .40, MADERA, .5, .008); p.caja(x, .62, -.06, .045, .97, .42, m, a, .02, R(2, 'Z'), 3)
def hoja_ropero(p, c, t, z=0):
    for s in (-1, 1): p.caja(c + s * .166, .10, z, .055, H - .16, .024, MADERA, t, .004)
    for y, h in ((.10, .10), (.80, .07), (H - .15, .09)): p.caja(c, y, z, .30, h, .024, MADERA, t, .004)
    for y0, y1 in ((.20, .80), (.87, H - .15)):
        n = int((y1 - y0) / .034)
        for i in range(n): p.caja(c, y0 + .010 + i * .034, z, .285, .006, .030, MADERA, t + .10, 0, R(-38, 'X'))
p = Pieza('ropero', True); cuerpo_ropero(p, .40, False)
for s in (-1, 1): p.caja(s * .1975, .20, D / 2 - .040, .30, 1.60, .004, NEGRO, .08, 0); hoja_ropero(p, s * .1975, .44, D / 2 - .022); p.torno([(0, 0), (.008, 0), (.010, .012), (.018, .022), (.012, .032), (0, .034)], ACERO, .55, 14, T((s * .040, .985, D / 2 - .010)) @ R(90, 'X'))
p = Pieza('roperoHueco', True); cuerpo_ropero(p, .36, True)
for lado, nom in ((-1, 'roperoHojaI'), (1, 'roperoHojaD')):
    p = Pieza(nom); hoja_ropero(p, -lado * .1945, .44); p.torno([(0, 0), (.008, 0), (.010, .012), (.018, .022), (.012, .032), (0, .034)], ACERO, .55, 14, T((-lado * .352, .985, .012)) @ R(90, 'X'))
    for y in (.3, 1.0, 1.7): p.tubo((0, y - .03, .010), (0, y + .03, .010), .006, ACERO, .5, 8)

# Maleta acostada; la tapa gira atrás, en (0, .185, -.195)
p = Pieza('maleta', True); W, D = .64, .39
p.caja(0, 0, 0, W, .016, D, TELA, .55, .004); p.caja(0, .045, 0, W - .03, .006, D - .03, PAPEL, .30, 0)
for s in (-1, 1):
    p.caja(s * (W / 2 - .006), 0, 0, .012, .185, D, TELA, .55, .004); p.caja(0, 0, s * (D / 2 - .006), W, .185, .012, TELA, .55, .004); p.caja(s * .18, .135, D / 2 + .004, .036, .055, .012, ACERO, .55, .003)
    for z in (-1, 1): p.caja(s * (W / 2 - .018), 0, z * (D / 2 - .018), .042, .05, .042, ACERO, .42, .010, None, 3)
p.caja(0, .165, D / 2 + .001, W + .004, .014, .006, NEGRO, .3, .001)
for k in range(3): p.caja(-.17 + k * .16, .05, -.04 + .05 * (k % 2), .15, .05 + .012 * k, .24, (PAPEL, TELA, PLAST)[k], (.5, .8, .62)[k], .016, R(k * 9 - 8, 'Y'), 3)
for k in (-1, 1): p.tubo((k * .065, .10, D / 2 + .006), (k * .065, .10, D / 2 + .030), .006, ACERO, .5, 8)
p.caja(0, .088, D / 2 + .030, .15, .024, .018, NEGRO, .35, .008, None, 3)
p = Pieza('maletaTapa')
p.caja(0, .070, D / 2, W, .014, D, TELA, .58, .005)
for s in (-1, 1):
    p.caja(s * (W / 2 - .006), .002, D / 2, .012, .078, D, TELA, .55, .004); p.caja(0, .002, D / 2 + s * (D / 2 - .006), W, .078, .012, TELA, .55, .004); p.caja(s * .18, .002, D + .002, .030, .03, .010, ACERO, .55, .003); p.caja(s * .17, .076, D / 2, .040, .012, D + .006, NEGRO, .32, .004)
    for z in (0, 1): p.caja(s * (W / 2 - .018), .038, .018 + z * (D - .036), .042, .05, .042, ACERO, .42, .010, None, 3)

# Cama de fierro con la colcha a medio estirar; la cabecera va al muro
p = Pieza('cama', True); W, L = 1.36, 1.92
for s in (-1, 1):
    p.tubo((s * .67, 0, -.95), (s * .67, .92, -.95), .022, ACERO, .45, 14); p.torno([(0, 0), (.028, .008), (.034, .030), (.026, .052), (0, .060)], ACERO, .6, 16, T((s * .67, .915, -.95))); p.tubo((s * .67, 0, .95), (s * .67, .58, .95), .020, ACERO, .45, 14); p.torno([(0, 0), (.024, .008), (.030, .026), (0, .050)], ACERO, .6, 16, T((s * .67, .575, .95))); p.caja(s * .66, .24, 0, .03, .07, 1.88, ACERO, .32, .004)
p.tubo((-.67, .84, -.95), (.67, .84, -.95), .014, ACERO, .45, 12); p.tubo((-.67, .50, .95), (.67, .50, .95), .013, ACERO, .45, 12); p.tubo((-.67, .30, -.95), (.67, .30, -.95), .013, ACERO, .4, 12); p.tubo((-.67, .26, .95), (.67, .26, .95), .013, ACERO, .4, 12)
for k in range(9): x = -.52 + k * .13; p.tubo((x, .30, -.95), (x, .84, -.95), .007, ACERO, .45, 8); p.tubo((x, .26, .95), (x, .50, .95), .007, ACERO, .45, 8)
p.caja(0, .27, 0, W - .06, .22, L - .06, PLAST, .62, .045, None, 4)
def colcha(u, v):  # u a lo ancho -1..1, v a lo largo 0..1
    a = abs(u); z = -.36 + v * 1.29; x = u * .92; y = .530 + .010 * math.sin(z * 9 + u * 4) * (1 - a) + .008 * math.sin(u * 17 + z * 5)
    if a > .72: c = (a - .72) / .28; x = math.copysign(.665 + .035 * math.sin(z * 21 + u) * c + .02 * c, u); y = .525 - c * .34
    return (x, y, z)
lamina(p, [[colcha(-1 + 2 * i / 30, j / 22) for i in range(31)] for j in range(23)], TELA, .55)
lamina(p, [[(u * .672 * (1 if abs(u) < .8 else 1.02), .545 + .010 * math.sin(u * 13) - (.26 * (abs(u) - .8) / .2 if abs(u) > .8 else 0), -.36 - .16 * j / 4 + .01 * math.sin(u * 9)) for u in [-1 + i / 12 for i in range(25)]] for j in range(5)], PLAST, .72)
for s in (-1, 1): p.caja(s * .32, .49, -.70, .54, .13, .34, PLAST, .74, .058, R(s * 5, 'Y') @ R(12, 'X'), 5)

p = Pieza('velador', True)  # con su lámpara apagada
for x in (-1, 1):
    for z in (-1, 1): p.tubo((x * .18, 0, z * .15), (x * .19, .16, z * .155), .013, MADERA, .3, 10, .018)
p.caja(0, .15, 0, .42, .33, .35, MADERA, .40, .006); moldura(p, .48, .42, .35, .024, .014, MADERA, .32)
for y in (.17, .325): p.caja(0, y, .176, .36, .14, .012, MADERA, .48, .005); p.torno([(0, 0), (.007, 0), (.008, .010), (.014, .018), (0, .026)], ACERO, .55, 12, T((0, y + .07, .182)) @ R(90, 'X'))
p.torno([(0, 0), (.065, 0), (.062, .012), (.020, .022), (.013, .05), (.026, .09), (.014, .13), (.009, .20), (0, .20)], ACERO, .5, 20, T((-.06, .504, -.02))); p.torno([(.118, .17), (.072, .33), (.069, .33), (.115, .17)], PAPEL, .72, 26, T((-.06, .504, -.02)))
p.caja(.10, .504, .06, .13, .022, .18, NEGRO, .4, .004, R(14, 'Y')); p.caja(.10, .508, .062, .124, .014, .178, PAPEL, .7, .001, R(14, 'Y'))

p = Pieza('sillon', True)
for x in (-1, 1):
    for z in (-1, 1): p.tubo((x * .30, 0, z * .29), (x * .29, .10, z * .28), .018, MADERA, .3, 10, .026)
p.caja(0, .09, 0, .74, .20, .72, TELA, .42, .04, None, 4); p.caja(0, .27, .045, .50, .17, .58, TELA, .55, .055, None, 5); p.caja(0, .27, -.28, .62, .63, .17, TELA, .48, .075, R(-7, 'X'), 5)
for s in (-1, 1): p.caja(s * .325, .22, .02, .155, .37, .68, TELA, .47, .07, None, 5); p.tubo((s * .325, .56, .30), (s * .325, .56, .365), .072, TELA, .40, 22); p.tubo((s * .325, .56, .362), (s * .325, .56, .370), .018, ACERO, .5, 12)
for k in range(9):
    x = -.20 + (k % 3) * .20; y = .50 + (k // 3) * .13; bola(p, x, y, -.176 - (y - .3) * .12, .013, .013, .008, ACERO, .5, 10)

# Ascensor: marco sobre el muro de afuera (z = 0), con su aguja; las dos hojas corren
p = Pieza('ascensor', True)
for s in (-1, 1): p.caja(s * .56, 0, .035, .12, 2.12, .13, ACERO, .34, .008); p.caja(s * .56, .10, .101, .06, 2.0, .010, ACERO, .50, .004); p.caja(s * .56, 0, .045, .15, .16, .15, ACERO, .28, .008)
p.caja(0, 2.12, .035, 1.24, .12, .13, ACERO, .34, .008); p.caja(0, 0, .04, 1.0, .012, .12, ACERO, .5, .002); p.caja(0, 2.24, .03, 1.32, .035, .15, ACERO, .45, .008)
p.tubo((0, 2.275, .05), (0, 2.275, .085), .19, NEGRO, .2, 36); p.caja(0, 2.075, .066, .42, .20, .05, ACERO, .34, .006); aro(p, 0, 2.275, .085, .19, .011, ACERO, .55, 20, 0, math.pi)
for k in range(5): a = math.pi * (k + .5) / 5; p.caja(.150 * math.cos(a), 2.275 + .150 * math.sin(a) - .010, .086, .006, .022, .003, PAPEL, .9, 0, R(math.degrees(a) - 90, 'Z'))
p.caja(.78, 1.05, .010, .13, .30, .022, ACERO, .44, .006)
for i in range(3): p.tubo((.78, 1.23 - i * .075 + .075, .020), (.78, 1.23 - i * .075 + .075, .026), .021, NEGRO, .2, 14)
p = Pieza('ascensorHoja')  # media puerta, centrada en x = 0, .5 de ancho
p.caja(0, .012, 0, .498, 2.10, .030, ACERO, .40, .003); p.caja(0, .10, .016, .40, .84, .006, ACERO, .30, .004); p.caja(0, 1.04, .016, .40, .98, .006, ACERO, .30, .004)
for k in range(5): a = math.pi * k / 4; p.caja(-.16 + k * .08, 1.10, .021, .010, .82 - .10 * abs(k - 2), .005, ACERO, .55, .001)
for k in range(5): p.caja(-.16 + k * .08, .15, .021, .010, .70 - .08 * abs(k - 2), .005, ACERO, .55, .001)
p = Pieza('ascensorAguja'); p.caja(0, -.02, 0, .008, .16, .005, ACERO, .7, .001); p.tubo((0, 0, -.004), (0, 0, .008), .014, ACERO, .6, 14)

p = Pieza('plafon')  # lámpara de cielo: el vidrio encendido va aparte
p.torno([(0, 0), (.13, 0), (.155, -.012), (.150, -.030), (.10, -.040), (0, -.040)], ACERO, .45, 30); p.torno([(.262, -.066), (.276, -.074), (.272, -.092), (.258, -.092), (.262, -.066)], ACERO, .5, 34)
for k in range(3): a = k * TAU / 3 + .5; p.tubo((.14 * math.cos(a), -.03, .14 * math.sin(a)), (.264 * math.cos(a), -.075, .264 * math.sin(a)), .005, ACERO, .5, 8)
p.torno([(0, -.150), (.010, -.146), (.014, -.134), (.006, -.120), (0, -.118)], ACERO, .55, 12)

p = Pieza('cuadro', True)  # colgado: origen en su centro, contra el muro
for s in (-1, 1): p.caja(s * .235, -.31, .016, .05, .62, .032, ACERO, .36, .010, None, 3); p.caja(0, s * .285 - .025, .016, .42, .05, .032, ACERO, .36, .010, None, 3)
p.caja(0, -.27, .006, .43, .54, .008, NEGRO, .14, 0)
p = Pieza('chapaNumero', True); p.caja(0, -.05, .004, .16, .10, .008, ACERO, .42, .003)

p = Pieza('espejo')  # de mano: acostado mirando a +y, mango hacia +x
aroM = T((-.035, 0, 0)) @ Matrix.Diagonal((1.12, 1, .92, 1))
p.torno([(0, -.007), (.060, -.007), (.072, -.003), (.074, .003), (.066, .008), (.060, .0065)], ACERO, .45, 36, aroM); p.torno([(.0605, .0062), (0, .0062)], ACERO, 1.0, 36, aroM)
for a, b, r1, r2 in ((.045, .060, .011, .008), (.060, .110, .008, .011), (.110, .150, .011, .007), (.150, .158, .010, .004)): p.tubo((a, 0, 0), (b, 0, 0), r1, ACERO, .45, 12, r2)

# ================================================================ nivel 5: la fiesta
def mantel_redondo(p, r, h, m, t, cae=1.0, ondas=13):
    fil = [[(0.001 * math.cos(i * TAU / 78), h, .001 * math.sin(i * TAU / 78)) for i in range(78)]]
    for j in (.5, .9, .985): fil.append([(r * j * math.cos(i * TAU / 78), h, r * j * math.sin(i * TAU / 78)) for i in range(78)])
    for j in range(1, 9):
        u = j / 8; fil.append([((r + (.012 + .030 * u * math.sin(ondas * i * TAU / 78) + .020 * u)) * math.cos(i * TAU / 78), h - .010 - (h - .015) * cae * u, (r + (.012 + .030 * u * math.sin(ondas * i * TAU / 78) + .020 * u)) * math.sin(i * TAU / 78)) for i in range(78)])
    lamina(p, fil, m, t, True)
def vela(p, x, y, z, h, m, t): p.tubo((x, y, z), (x, y + h, z), .0062, m, t, 12); p.tubo((x, y + h, z), (x, y + h + .008, z), .0010, NEGRO, .1, 5)
# Torta de dos pisos en su mesa redonda. Las velas chicas van en r = .115; la grande, al centro, es la que puede faltar.
p = Pieza('torta', True)
mantel_redondo(p, .36, .74, TELA, .62)
p.torno([(0, .741), (.21, .741), (.215, .748), (.05, .752), (.035, .80), (.05, .812), (.235, .815), (.238, .822), (0, .822)], PLAST, .72, 36)
p.torno([(0, .822), (.198, .822), (.200, .828), (.200, .900), (.194, .908), (0, .908)], PLAST, .80, 44); p.torno([(0, .908), (.138, .908), (.140, .912), (.140, .972), (.134, .980), (0, .980)], PLAST, .84, 40)
for n, r, y, g, m in ((22, .200, .830, .016, TELA), (22, .196, .906, .013, PLAST), (16, .141, .914, .013, TELA), (16, .135, .978, .011, PLAST)):
    for k in range(n): a = k * TAU / n; bola(p, r * math.cos(a), y, r * math.sin(a), g, g * .85, g, m, .9 if m == TELA else .86, 8)
for k in range(10): a = k * TAU / 10 + .3; bola(p, .168 * math.cos(a), .916, .168 * math.sin(a), .014, .014, .014, TELA, 1.0, 10)
for k in range(5): a = k * TAU / 5 + .3; vela(p, .108 * math.cos(a), .978, .108 * math.sin(a), .065, PLAST, .9 if k % 2 else .7)
for x, z, g in ((-.27, .12, 20), (.25, .17, -30), (.02, -.29, 5)): p.torno([(0, .743), (.05, .743), (.072, .750), (.070, .752), (.048, .746), (0, .746)], PAPEL, .85, 24, T((x, 0, z)))
p = Pieza('mesa')  # redonda, puesta para seis que no llegaron
mantel_redondo(p, .52, .71, TELA, .62, .62, 17); p.tubo((0, .03, 0), (0, .70, 0), .05, ACERO, .4, 16); p.torno([(0, 0), (.27, 0), (.26, .02), (.06, .05), (0, .05)], ACERO, .35, 28)
for k in range(6):
    a = k * TAU / 6 + .2; x, z = .37 * math.cos(a), .37 * math.sin(a); p.torno([(0, .003), (.06, .003), (.088, .012), (.086, .014), (.058, .006), (0, .006)], PAPEL, .85, 24, T((x, .71, z)))
    if k % 2: p.tubo((x * .55, .713, z * .55), (x * .55, .855, z * .55), .058, (PLAST, TELA, CARTON)[k // 2], .9, 22, .003); bola(p, x * .55, .858, z * .55, .014, .014, .014, PLAST, .9, 10)
    else: b = a + .5; p.torno([(0, .002), (.024, .002), (.032, .085), (.030, .085), (.022, .008), (0, .008)], PLAST, .75, 16, T((.30 * math.cos(b), .71, .30 * math.sin(b))))
p = Pieza('vela')  # la grande, acostada en x como el fusible, con el pabilo hacia +x
p.tubo((-.055, 0, 0), (.045, 0, 0), .0105, PLAST, .92, 18); p.tubo((.045, 0, 0), (.058, 0, 0), .0014, NEGRO, .1, 6)
for k in range(6): p.torno([(.0106, -.004), (.0116, -.002), (.0116, .002), (.0106, .004)], TELA, 1.0, 18, T((-.046 + k * .017, 0, 0)) @ R(90, 'Z') @ R(16, 'X'))

# Mesa larga con mantel hasta el piso: uno se mete por delante, levantando la tela
W, D, H = 1.62, .74, .74
def mesa_larga(p, frente):
    p.caja(0, H - .03, 0, W, .026, D, MADERA, .4, .004)
    for x in (-1, 1):
        for z in (-1, 1): p.caja(x * (W / 2 - .06), 0, z * (D / 2 - .06), .04, H - .03, .04, MADERA, .36, .003)
    lamina(p, [[(-W / 2 + W * i / 24, H + .002, -D / 2 + D * j / 8) for i in range(25)] for j in range(9)], TELA, .62)
    lados = [((-W / 2, -D / 2), (-W / 2, D / 2), (-1, 0)), ((W / 2, D / 2), (W / 2, -D / 2), (1, 0)), ((W / 2, -D / 2), (-W / 2, -D / 2), (0, -1))] + ([((-W / 2, D / 2), (W / 2, D / 2), (0, 1))] if frente else [])
    for a, b, n in lados: cae(p, a, b, n)
def cae(p, a, b, n, y0=H, t=.62):
    l = math.hypot(b[0] - a[0], b[1] - a[1]); k = max(8, int(l / .035)); fil = []
    for j in range(10):
        u = j / 9; f = []
        for i in range(k + 1): v = i / k; s = .006 + .018 * u + .024 * u * math.sin(v * l * 31 + n[0] * 2) * min(1, 6 * v, 6 * (1 - v)); f.append((a[0] + (b[0] - a[0]) * v + n[0] * s, y0 + .002 - (H - .012) * u, a[1] + (b[1] - a[1]) * v + n[1] * s))
        fil.append(f)
    lamina(p, fil, TELA, t)
def cubierta(p):
    for k in range(6):
        x = -.62 + k * .25; z = .17 if k % 2 else -.15; p.torno([(0, .003), (.06, .003), (.088, .012), (.086, .014), (.058, .006), (0, .006)], PAPEL, .85, 26, T((x, H, z))); p.torno([(0, .002), (.024, .002), (.032, .085), (.030, .085), (.022, .008), (0, .008)], PLAST, .75 if k % 3 else .5, 18, T((x + .12, H, z + .06 - .12 * (k % 2))) @ (R(90, 'Z') @ T((-.032, 0, 0)) if k == 3 else Matrix()))
    for k in range(3): bola(p, -.4 + k * .37, H + .020, -.24 + .1 * k, .028, .024, .028, CARTON, .8, 12)
    p.torno([(0, .002), (.10, .002), (.125, .05), (.122, .05), (.097, .008), (0, .008)], TELA, 1.0, 28, T((.02, H, 0)))
    for k in range(16): a = k * 2.4; r = .018 * math.sqrt(k); bola(p, .02 + r * math.cos(a), H + .045 + .012 * (k % 3), r * math.sin(a), .016, .012, .014, (PAPEL, CARTON)[k % 2], .9, 7)
p = Pieza('mantel', True); mesa_larga(p, True); cubierta(p)
p = Pieza('mantelHueco', True); mesa_larga(p, False); cubierta(p)
p = Pieza('mantelFrente'); cae(p, (-W / 2, 0), (W / 2, 0), (0, 1), 0)                                          # cuelga de su origen

p = Pieza('regalo', True); W, H = .50, .33  # la tapa va aparte
for s in (-1, 1): p.caja(s * (W / 2 - .005), 0, 0, .010, H, W, TELA, .60, .003); p.caja(0, 0, s * (W / 2 - .005), W, H, .010, TELA, .60, .003); p.caja(0, 0, s * (W / 2 + .001), .055, H, .004, PLAST, .85, 0); p.caja(s * (W / 2 + .001), 0, 0, .004, H, .055, PLAST, .85, 0)
p.caja(0, 0, 0, W, .010, W, TELA, .5, 0); p.caja(0, .05, 0, W - .02, .004, W - .02, NEGRO, .1, 0)
for k in range(16): a = k * 2.4; r = .055 * math.sqrt(k); p.caja(r * math.cos(a), .06 + .03 * (k % 4), r * math.sin(a), .12, .10, .008, PAPEL, .75 + .05 * (k % 3), .003, R(k * 47, 'Y') @ R(30 + k * 13 % 50, 'X'))
p = Pieza('regaloTapa')  # origen al centro, abajo
p.caja(0, .062, 0, W + .024, .010, W + .024, TELA, .68, .003)
for s in (-1, 1): p.caja(s * (W / 2 + .007), 0, 0, .010, .065, W + .024, TELA, .66, .003); p.caja(0, 0, s * (W / 2 + .007), W + .024, .065, .010, TELA, .66, .003)
p.caja(0, .0725, 0, .055, .002, W + .026, PLAST, .85, 0); p.caja(0, .0727, 0, W + .026, .002, .055, PLAST, .85, 0)
for g in (35, 125, 215, 305):                                                                                   # el moño
    f = []
    for j in range(13):
        a = j / 12 * TAU; q = R(g, 'Y') @ T((.06 - .06 * math.cos(a), .078 + .034 * math.sin(a) * (1 if a < math.pi else -.15), 0)); f.append([(q @ Vector((0, 0, z)))[:] for z in (-.022, 0, .022)])
    lamina(p, f, PLAST, .9); lamina(p, [[(x, y, z) for x, y, z in f2] for f2 in reversed(f)], PLAST, .75)
bola(p, 0, .088, 0, .018, .014, .018, PLAST, .9, 12)

p = Pieza('caballito')  # mira a +z
for s in (-1, 1):
    pts = [(s * .15, .14 * (abs(u) ** 2.2) + .012, u * .40) for u in [-1 + k / 8 for k in range(17)]]
    for a, b in zip(pts, pts[1:]): p.tubo(a, b, .014, TELA, .75, 10)
    for z, zz in ((.17, .24), (-.17, -.25)): p.tubo((s * .15, .055, zz), (s * .085, .42, z), .018, MADERA, .62, 12, .026)
    p.tubo((s * .15, .20, .222), (s * -.0, .20, .222), .009, MADERA, .5, 8); bola(p, s * .052, .735, .285, .012, .014, .012, NEGRO, .0, 12); p.tubo((s * .035, .80, .235), (s * .042, .85, .225), .016, MADERA, .7, 10, .003)
    p.tubo((s * .0, .60, .24), (s * .12, .60, .24), .010, MADERA, .45, 10)
bola(p, 0, .47, 0, .105, .10, .25, MADERA, .70, 24); p.tubo((0, .50, .17), (0, .74, .24), .075, MADERA, .70, 20, .050); bola(p, 0, .745, .255, .052, .058, .072, MADERA, .72, 18); bola(p, 0, .705, .335, .040, .042, .070, MADERA, .76, 18, R(28, 'X')); bola(p, 0, .688, .385, .030, .026, .022, NEGRO, .3, 12)
for k in range(12): u = k / 11; bola(p, 0, .84 - .30 * u, .212 - .085 * u - .02 * math.sin(u * 3), .020, .038, .030, TELA, .35, 10)
for k in range(7): u = k / 6; bola(p, 0, .52 - .26 * u, -.25 - .07 * math.sin(u * 2.2), .026 * (1 - .4 * u), .045, .028, TELA, .35, 10)
lamina(p, [[(.118 * math.sin(a), .47 + .114 * math.cos(a), z) for a in [-1.35 + 2.7 * i / 16 for i in range(17)]] for z in (-.10, -.03, .03, .10)], TELA, 1.0); p.caja(0, .575, -.09, .15, .045, .03, TELA, .9, .014, None, 3)

p = Pieza('banderin')  # triángulo de tela, cuelga de su origen
for z, m in ((.0008, 1), (-.0008, -1)): lamina(p, [[(m * x, 0, z) for x in (-.085, 0, .085)], [(m * x, -.10, z * (1 + 9 * (x == 0))) for x in (-.048, 0, .048)], [(m * x, -.215, z) for x in (-.002, 0, .002)]], TELA, .85)
p.caja(0, -.006, 0, .172, .012, .003, PLAST, .8, 0)
p = Pieza('cordel'); p.tubo((0, 0, 0), (0, 0, 1), .0028, PLAST, .75, 6, None, False)

p = Pieza('aplausos')  # caja de aplausos: parlante, manivela y dos manitos de palo
p.caja(0, -.045, 0, .13, .09, .10, TELA, .9, .008, None, 3); p.tubo((0, 0, .050), (0, 0, .056), .036, ACERO, .5, 28); p.tubo((0, 0, .056), (0, 0, .058), .031, NEGRO, .1, 28)
for k in range(3): aro(p, 0, 0, .058, .009 + .009 * k, .0014, ACERO, .5, 16)
p.tubo((.065, 0, 0), (.082, 0, 0), .005, ACERO, .6, 10); p.caja(.082, -.004, .016, .006, .008, .040, ACERO, .6, .002); p.tubo((.082, 0, .034), (.106, 0, .034), .007, PLAST, .8, 12)
for s in (-1, 1): p.tubo((s * .028, .045, 0), (s * .022, .085, 0), .004, MADERA, .6, 8); p.caja(s * .021, .080, 0, .010, .042, .034, PLAST, .85, .005, R(s * -8, 'Z'), 3)

SUELO = ('reloj', 'mesa', 'ropero', 'roperoHueco', 'maleta', 'cama', 'velador', 'sillon', 'torta', 'mantel', 'mantelHueco', 'regalo', 'caballito')
exporta('piezas_alto', SUELO, ('ascensorHoja', 'cordel', 'ascensor'))
