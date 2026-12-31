"""Muebles y piezas de Trastienda, modelados con Blender (pip install bpy).
   python muebles.py → juegos/trastienda/mod/piezas.bin + .json
   Cada punto: posición, normal, color (r = oclusión, g = material ×32, b = tono).
   Eje y arriba; la cara de adelante mira a +z; el origen, en el piso al centro."""
import json, math, os
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQUI, '../../juegos/trastienda/mod/')
METAL, CARTON, MADERA, PLAST, TELA, NEGRO, ACERO, PAPEL = range(8)
PZ = {}


class Pieza:
    def __init__(s, nom, pared=False): s.b = bmesh.new(); s.nom = nom; s.pared = pared; s.mat = s.b.faces.layers.int.new('m'); s.ton = s.b.faces.layers.float.new('t'); PZ[nom] = s
    def _fin(s, nuevas, m, t):
        for f in nuevas: f[s.mat] = m; f[s.ton] = t; f.smooth = True
    def caja(s, x, y, z, w, h, d, m, t=.5, bis=.004, rot=None, seg=2):
        """centro x,z; base y"""
        q = bmesh.new(); bmesh.ops.create_cube(q, size=1); bmesh.ops.scale(q, vec=(w, h, d), verts=q.verts)
        if bis: bmesh.ops.bevel(q, geom=q.edges[:], offset=min(bis, min(w, h, d) * .45), segments=seg, affect='EDGES', profile=.5)
        M = Matrix.Translation((x, y + h / 2, z)) @ (rot or Matrix()); s._mete(q, M, m, t)
    def _mete(s, q, M, m, t):
        q.transform(M); me = bpy.data.meshes.new('x'); q.to_mesh(me); q.free(); n = len(s.b.faces); s.b.from_mesh(me); s.b.faces.ensure_lookup_table(); s._fin(s.b.faces[n:], m, t); bpy.data.meshes.remove(me)
    def tubo(s, a, b, r, m, t=.5, n=10, r2=None, tapa=True):
        a, b = Vector(a), Vector(b); q = bmesh.new(); bmesh.ops.create_cone(q, cap_ends=tapa, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length)
        s._mete(q, Matrix.Translation((a + b) / 2) @ (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4(), m, t)
    def torno(s, perfil, m, t=.5, n=20, M=None):
        q = bmesh.new(); fil = []
        for r, y in perfil: fil.append([q.verts.new((r * math.cos(i / n * 6.28318), y, -r * math.sin(i / n * 6.28318))) for i in range(n)])
        for a, b in zip(fil, fil[1:]):
            for i in range(n): q.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        s._mete(q, M or Matrix(), m, t)


R = lambda g, e: Matrix.Rotation(math.radians(g), 4, e)

def chapa(p, W, D, H, t):
    """Lo que hace mueble a una caja de metal: zócalo hundido, paneles prensados, labio y tornillos."""
    p.caja(0, 0, -.015, W - .05, .055, D - .09, NEGRO, .25, .002); p.caja(0, .05, -.01, W, H - .062, D - .03, METAL, t, .005); p.caja(0, H - .016, -.008, W + .008, .016, D - .02, METAL, t + .08, .005)
    for s in (-1, 1): p.caja(s * W / 2, .12, -.01, .010, H - .24, D - .15, METAL, t + .05, .0045); p.caja(s * W / 2, .055, -D / 2 + .022, .008, H - .08, .022, METAL, t - .04, .002)
    p.caja(0, .12, -D / 2 + .004, W - .12, H - .24, .010, METAL, t + .04, .0045)
    for s in (-1, 1):
        for k in range(4): p.caja(s * (W / 2 - .025), .10 + k * (H - .2) / 3, -D / 2 + .003, .011, .011, .006, ACERO, .4, .002)


# casillero metálico de dos hojas: uno se mete adentro
p = Pieza('casillero', True); W, D, H = .8, .6, 1.95
p.caja(0, .06, 0, W, H - .06, D - .05, METAL, .5, .006); p.caja(0, 0, -.02, W - .06, .06, D - .1, NEGRO, .3)
for s in (-1, 1):
    p.caja(s * .1975, .085, D / 2 - .022, .387, H - .115, .022, METAL, .56, .005)
    for i in range(6): p.caja(s * .1975, 1.50 + i * .034, D / 2 - .006, .22, .012, .010, METAL, .60, .004, R(-24, 'X'))
    for i in range(6): p.caja(s * .1975, 1.488 + i * .034, D / 2 - .012, .215, .009, .003, NEGRO, .0, 0)
    for i in range(3): p.caja(s * .1975, .22 + i * .034, D / 2 - .012, .215, .009, .003, NEGRO, .0, 0)
    for y in (.3, 1.0, 1.7): p.tubo((s * .392, y - .035, D / 2 - .010), (s * .392, y + .035, D / 2 - .010), .007, ACERO, .5, 8)
p.caja(.035, .98, D / 2 - .008, .028, .13, .012, ACERO, .35, .004); p.caja(.035, 1.02, D / 2 + .008, .014, .075, .022, ACERO, .6, .005)

# el mismo casillero por dentro, y sus dos hojas sueltas: se arma cuando alguien entra o sale
p = Pieza('casilleroHueco', True); W, D, H = .8, .6, 1.95
p.caja(0, 0, -.02, W - .06, .06, D - .1, NEGRO, .3); p.caja(0, .06, -.012, W, .024, D - .05, METAL, .40, .004); p.caja(0, H - .022, -.012, W, .022, D - .05, METAL, .46, .004)
for s in (-1, 1):
    p.caja(s * (W / 2 - .008), .06, -.012, .016, H - .07, D - .05, METAL, .42, .003); p.caja(s * (W / 2 - .02), .08, D / 2 - .045, .024, H - .11, .014, METAL, .45, .003)
p.caja(0, .06, -D / 2 + .022, W - .01, H - .07, .014, METAL, .34, .002); p.caja(0, .06, -D / 2 + .032, .016, H - .08, .010, METAL, .38, .002)
p.caja(0, 1.74, -.06, W - .03, .018, .42, METAL, .38, .003)                                                  # repisa
p.tubo((-W / 2 + .02, 1.66, -.06), (W / 2 - .02, 1.66, -.06), .011, ACERO, .45, 10)                          # barra, y dos ganchos vacíos
for x in (-.22, -.14): p.tubo((x, 1.655, -.06), (x + .01, 1.55, -.06), .0022, ACERO, .5, 6); p.tubo((x - .12, 1.50, -.06), (x + .01, 1.55, -.06), .0022, ACERO, .5, 6); p.tubo((x + .14, 1.50, -.06), (x + .01, 1.55, -.06), .0022, ACERO, .5, 6); p.tubo((x - .12, 1.50, -.06), (x + .14, 1.50, -.06), .0022, ACERO, .5, 6)
for i in range(4): p.caja(.18 + .01 * (i % 2), .084 + i * .003, -.02 + .01 * i, .21, .0028, .15, PAPEL, .34 + .05 * (i % 3), 0, R(i * 21 - 20, 'Y'))
for lado, nom in ((-1, 'casilleroHojaI'), (1, 'casilleroHojaD')):  # origen en la bisagra; la hoja va hacia el centro
    p = Pieza(nom); c = -lado * .1945
    p.caja(c, .085, 0, .387, H - .115, .022, METAL, .56, .005); p.caja(c, .13, -.012, .33, H - .21, .006, METAL, .45, .002)
    for i in range(6): p.caja(c, 1.50 + i * .034, .016, .22, .012, .010, METAL, .60, .004, R(-24, 'X'))
    for i in range(6): p.caja(c, 1.488 + i * .034, .010, .215, .009, .003, NEGRO, .0, 0)
    for i in range(3): p.caja(c, .22 + i * .034, .010, .215, .009, .003, NEGRO, .0, 0)
    for y in (.3, 1.0, 1.7): p.tubo((0, y - .035, .012), (0, y + .035, .012), .007, ACERO, .5, 8)
    if lado > 0: p.caja(-.357, .98, .014, .028, .13, .012, ACERO, .35, .004); p.caja(-.357, 1.02, .030, .014, .075, .022, ACERO, .6, .005); p.caja(-.357, .99, -.018, .02, .10, .012, ACERO, .5, .004)

p = Pieza('archivador', True); W, D, H = .48, .62, 1.32
chapa(p, W, D, H, .42)
for i in range(4):
    y = .062 + i * .311; p.caja(0, y, D / 2 - .028, W - .03, .298, .026, METAL, .47, .006); p.caja(0, y + .20, D / 2 - .008, .12, .022, .024, ACERO, .55, .006); p.caja(0, y + .245, D / 2 - .012, .075, .034, .005, ACERO, .6, .002); p.caja(0, y + .249, D / 2 - .009, .064, .025, .003, PAPEL, .6, 0)
p = Pieza('archivadorAbierto', True)
chapa(p, W, D, H, .36)
for i in range(4):
    y = .062 + i * .311; o = [0, 0, .33, .05][i]
    p.caja(0, y, D / 2 - .028 + o, W - .03, .298, .026, METAL, .41, .006); p.caja(0, y + .20, D / 2 - .008 + o, .12, .022, .024, ACERO, .5, .006)
    if o > .1:
        for s in (-1, 1): p.caja(s * .205, y + .02, D / 2 - .04 + o / 2, .012, .22, o, METAL, .4, .002)
        p.caja(0, y + .02, D / 2 - .04 + o / 2, .41, .01, o, METAL, .3, .002)
        for k in range(9): p.caja((k % 3 - 1) * .006, y + .03, D / 2 - .015 + k * .032, .36, .21 + .012 * (k % 2), .008 + .004 * (k % 3), PAPEL, .3 + .06 * (k * 7 % 5), .002, R((k * 5 % 9 - 4) * 1.6, 'X'))

# registrar: el archivador sin su tercer cajón, y el cajón, que corre
p = Pieza('archivadorHueco', True); W, D, H = .48, .62, 1.32
chapa(p, W, D, H, .42)
for i in range(4):
    y = .062 + i * .311
    if i == 2: p.caja(0, y + .004, D / 2 - .030, W - .045, .29, .018, NEGRO, .02, 0); continue
    p.caja(0, y, D / 2 - .028, W - .03, .298, .026, METAL, .47, .006); p.caja(0, y + .20, D / 2 - .008, .12, .022, .024, ACERO, .55, .006); p.caja(0, y + .245, D / 2 - .012, .075, .034, .005, ACERO, .6, .002); p.caja(0, y + .249, D / 2 - .009, .064, .025, .003, PAPEL, .6, 0)
p = Pieza('cajon'); y = .684  # cerrado en su lugar; se abre hacia +z
p.caja(0, y, D / 2 - .028, W - .03, .298, .026, METAL, .47, .006); p.caja(0, y + .20, D / 2 - .008, .12, .022, .024, ACERO, .55, .006); p.caja(0, y + .245, D / 2 - .012, .075, .034, .005, ACERO, .6, .002); p.caja(0, y + .249, D / 2 - .009, .064, .025, .003, PAPEL, .6, 0)
for s in (-1, 1): p.caja(s * .205, y + .02, D / 2 - .04 - .19, .012, .22, .38, METAL, .4, .002)
p.caja(0, y + .02, D / 2 - .04 - .19, .41, .01, .38, METAL, .3, .002)
for k in range(9): p.caja((k % 3 - 1) * .006, y + .03, D / 2 - .37 + k * .024, .36, .20 + .012 * (k % 2), .006 + .004 * (k % 3), PAPEL, .3 + .06 * (k * 7 % 5), .002, R((k * 5 % 9 - 4) * 2.2, 'X'))
p = Pieza('lata')  # de pie, origen al centro
p.torno([(0, -.0575), (.021, -.0575), (.026, -.0545)], ACERO, .6, 22); p.torno([(.026, -.0545), (.033, -.046), (.0328, -.012), (.0305, .004), (.0329, .018), (.033, .044)], METAL, .62, 22); p.torno([(.033, .044), (.0265, .0555), (.0262, .0575), (.0245, .0575), (.024, .054), (0, .054)], ACERO, .62, 22)
p.torno([(0, .0545), (.009, .0545)], NEGRO, .0, 12, Matrix.Translation((0, .0004, .011))); p.caja(0, .0545, -.006, .013, .0014, .022, ACERO, .7, 0)
p = Pieza('fusible')  # acostado en x
p.tubo((-.032, 0, 0), (.032, 0, 0), .0125, PLAST, .95, 18)
for s in (-1, 1): p.tubo((s * .030, 0, 0), (s * .050, 0, 0), .0142, ACERO, .75, 18); p.tubo((s * .050, 0, 0), (s * .053, 0, 0), .0142, ACERO, .7, 18, .011)
p.caja(0, -.006, .0122, .034, .012, .0012, PAPEL, .75, 0)

p = Pieza('escritorio'); W, D, H = 1.5, .76, .74
p.caja(0, H - .032, 0, W, .032, D, MADERA, .5, .004); p.caja(0, H - .045, 0, W - .06, .014, D - .06, NEGRO, .3, 0)
p.caja(.47, .08, -.02, .42, H - .13, D - .14, METAL, .4, .005); p.caja(-.71, .02, 0, .035, H - .06, D - .10, METAL, .38, .004); p.caja(-.1, .28, -.31, 1.2, .38, .018, METAL, .36, .003)
for i in range(3): p.caja(.47, .10 + i * .185, D / 2 - .085, .395, .175, .02, METAL, .45, .005); p.caja(.47, .215 + i * .185, D / 2 - .068, .11, .016, .018, ACERO, .5, .005)
p.caja(.47, 0, -.02, .38, .08, D - .2, NEGRO, .25, .003)
# encima: bandeja, teléfono descolgado y hojas
p.caja(-.5, H, -.12, .33, .012, .25, PLAST, .25, .003)
for s in (-1, 1): p.caja(-.5 + s * .16, H, -.12, .01, .055, .25, PLAST, .25, .003)
for k in range(5): p.caja(-.5 + .004 * k, H + .012 + k * .0035, -.12, .297, .003, .21, PAPEL, .5 + .05 * (k % 3), 0, R(k * 3 - 5, 'Y'))
p.caja(.45, H, -.1, .19, .045, .22, PLAST, .18, .014, R(6, 'X')); p.caja(.45, H + .055, -.13, .045, .03, .19, PLAST, .15, .012, R(90, 'Y'))
for a in range(12): p.caja(.42 + (a % 3) * .03, H + .047 - (a // 3) * .0028, -.07 + (a // 3) * .026, .018, .008, .014, PLAST, .5, .002)
p.caja(.05, H, .12, .21, .0015, .297, PAPEL, .55, 0, R(17, 'Y')); p.caja(-.08, H + .0016, .05, .21, .0015, .297, PAPEL, .5, 0, R(-24, 'Y'))

p = Pieza('silla')
p.caja(0, .42, 0, .46, .055, .44, TELA, .45, .024, None, 3); p.caja(0, .405, 0, .42, .018, .40, NEGRO, .2, .006)
p.caja(0, .60, -.225, .42, .27, .045, TELA, .45, .02, R(-9, 'X'), 3)
for s in (-1, 1):
    p.tubo((s * .215, 0, .2), (s * .205, .41, .185), .0125, ACERO, .3); p.tubo((s * .215, 0, -.235), (s * .205, .42, -.2), .0125, ACERO, .3)
    p.tubo((s * .205, .42, -.2), (s * .195, .84, -.262), .0125, ACERO, .3); p.tubo((s * .205, .40, .19), (s * .205, .40, -.2), .011, ACERO, .3); p.tubo((s * .215, 0, .2), (s * .215, .018, .2), .017, NEGRO, .1); p.tubo((s * .215, 0, -.235), (s * .215, .018, -.235), .017, NEGRO, .1)
p.tubo((-.205, .22, .193), (.205, .22, .193), .009, ACERO, .3)

def caja_carton(p, x, y, z, w, h, d, g, t, abierta=False):
    M = Matrix.Translation((x, 0, z)) @ R(g, 'Y') @ Matrix.Translation((-x, 0, -z)); n = len(p.b.verts)
    p.caja(x, y, z, w, h, d, CARTON, t, .005)
    if abierta:
        for s in (-1, 1): p.caja(x + s * (w / 2 + .05), y + h - .012, z, .15, .004, d - .01, CARTON, t + .06, 0, R(-s * 38, 'Z')); p.caja(x, y + h - .03, z + s * (d / 2 + .04), w - .01, .004, .13, CARTON, t + .05, 0, R(s * 52, 'X'))
        p.caja(x, y + h, z, w - .03, .002, d - .03, NEGRO, .05, 0)
    else: p.caja(x, y + h - .0005, z, .05, .0016, d + .003, PLAST, .75, 0); p.caja(x, y + h - .06, z + d / 2, .05, .06, .0016, PLAST, .75, 0)
    p.b.verts.ensure_lookup_table(); bmesh.ops.transform(p.b, matrix=M, verts=p.b.verts[n:])
p = Pieza('cajas', True)
caja_carton(p, -.17, 0, -.02, .46, .34, .38, 4, .5); caja_carton(p, .24, 0, .04, .30, .26, .32, -9, .42, True); caja_carton(p, -.14, .34, -.03, .40, .28, .34, -7, .56); caja_carton(p, -.10, .62, -.05, .30, .18, .24, 13, .46)

p = Pieza('estante', True); W, D, H = 1.0, .4, 1.85
for x in (-1, 1):
    for z in (-1, 1): p.caja(x * (W / 2 - .018), 0, z * (D / 2 - .018), .036, H, .036, ACERO, .32, .003)
for i in range(5): p.caja(0, .1 + i * .425, 0, W - .02, .03, D - .015, METAL, .33, .003)
for x, y, z, w, h, d, g, m, t in ((-.25, .13, 0, .32, .24, .28, 5, CARTON, .5), (.2, .13, 0, .36, .2, .3, -4, CARTON, .42), (.05, .555, 0, .4, .27, .3, 3, CARTON, .55), (-.32, .98, .02, .22, .16, .26, -8, CARTON, .47), (.3, 1.405, -.02, .3, .2, .28, 6, CARTON, .5)): p.caja(x, y, z, w, h, d, m, t, .005, R(g, 'Y'))
for k in range(7): p.caja(.02 + k * .052, .98, .02, .045, .30, .26, PLAST, .1 + .13 * (k * 5 % 4), .003, R(-6 if k == 6 else 0, 'Z'))

p = Pieza('bidon', True)
p.caja(0, .02, 0, .31, .92, .32, PLAST, .72, .02, None, 3); p.caja(0, .0, 0, .27, .03, .28, NEGRO, .2); p.caja(0, .63, .155, .24, .2, .015, PLAST, .5, .008); p.caja(0, .585, .175, .23, .02, .05, PLAST, .35, .006)
for s, t in ((-1, .3), (1, .62)): p.caja(s * .055, .74, .18, .026, .03, .04, PLAST, t, .006)
p.torno([(.0, .94), (.055, .94), (.06, .98), (.125, 1.03), (.132, 1.06), (.127, 1.11), (.132, 1.16), (.127, 1.21), (.132, 1.26), (.125, 1.31), (.0, 1.325)], PLAST, .95, 24)

p = Pieza('tablero', True); W, H = .6, 1.0; y0 = .85
p.caja(0, y0, -.01, W, H, .13, METAL, .38, .006); p.caja(0, y0 + .025, .058, W - .05, H - .05, .014, METAL, .44, .006)
p.caja(0, y0 + .30, .068, .20, .40, .012, NEGRO, .16, .005); p.caja(0, y0 + .36, .074, .035, .28, .008, NEGRO, .02, .003)
p.caja(-.17, y0 + .84, .068, .15, .055, .003, PAPEL, .6, 0); p.caja(.0, y0 + .83, .069, .11, .095, .003, PAPEL, .9, .001)
for x, y in ((-.26, .05), (.26, .05), (-.26, .93), (.26, .93)): p.tubo((x, y0 + y + .01, .064), (x, y0 + y + .01, .072), .010, ACERO, .5, 8)
for i in range(3): p.caja(.19, y0 + .33 + i * .11, .066, .07, .07, .01, ACERO, .4, .004)
p.tubo((0, y0 + H, -.02), (0, 2.7, -.02), .021, ACERO, .45, 12); p.tubo((0, y0 + H - .01, -.02), (0, y0 + H + .035, -.02), .031, ACERO, .4, 12)
p.caja(-.185, y0 + .42, .066, .15, .10, .012, NEGRO, .10, .003)                                               # portafusible: base y dos pinzas
for s in (-1, 1): p.caja(-.185 + s * .042, y0 + .445, .078, .012, .05, .014, ACERO, .6, .003); p.caja(-.185 + s * .042, y0 + .440, .086, .012, .008, .026, ACERO, .6, .002); p.caja(-.185 + s * .042, y0 + .490, .086, .012, .008, .026, ACERO, .6, .002)
p.caja(-.185, y0 + .53, .067, .13, .022, .003, PAPEL, .85, 0)
p = Pieza('palanca')  # gira sobre su origen
p.tubo((-.022, 0, 0), (.022, 0, 0), .022, ACERO, .3, 14); p.caja(0, -.01, .055, .022, .02, .11, ACERO, .4, .005); p.caja(0, -.022, .125, .16, .036, .036, PLAST, .08, .014, None, 3)

p = Pieza('hoja'); W, H = .985, 2.06  # bisagra en x = 0
p.caja(W / 2, .01, 0, W - .012, H - .02, .042, MADERA, .34, .003)
for s in (-1, 1):
    p.torno([(0, 0), (.030, 0), (.030, .006), (.012, .012), (.011, .034), (.024, .042), (.029, .056), (.024, .068), (0, .072)], ACERO, .55, 18, Matrix.Translation((W - .07, 1.0, s * .021)) @ R(90 * s, 'X')); p.caja(W - .07, .93, s * .0215, .045, .16, .003, ACERO, .5, .002)
    p.caja(W / 2, .03, s * .0215, W - .06, .2, .002, ACERO, .45, 0)
p = Pieza('marco')
for s in (-1, 1): p.caja(s * .515, 0, 0, .035, 2.1, .232, MADERA, .25, .004); p.caja(s * .53, 0, .108, .07, 2.13, .02, MADERA, .25, .004); p.caja(s * .53, 0, -.108, .07, 2.13, .02, MADERA, .25, .004)
p.caja(0, 2.075, 0, 1.0, .03, .232, MADERA, .25, .004); p.caja(0, 2.07, .108, 1.13, .07, .02, MADERA, .25, .004); p.caja(0, 2.07, -.108, 1.13, .07, .02, MADERA, .25, .004)

p = Pieza('salida', True); W = 1.0  # sobre el muro de afuera, plano z = 0
for s in (-1, 1): p.caja(s * .55, 0, .02, .1, 2.2, .1, METAL, .28, .006)
p.caja(0, 2.1, .02, 1.2, .1, .1, METAL, .28, .006); p.caja(0, 0, .02, 1.0, .015, .09, ACERO, .4, .003)
p.caja(0, 2.0, .055, .3, .055, .035, ACERO, .45, .005)                                                       # traba magnética
p.caja(0, 2.27, .035, .44, .2, .06, PLAST, .8, .01)                                                          # letrero (la luz va aparte)
p.caja(.78, 1.15, .02, .17, .30, .05, METAL, .4, .006)                                                       # tres pilotos
for i in range(3): p.tubo((.78, 1.23 + i * .075, .045), (.78, 1.23 + i * .075, .052), .021, NEGRO, .2, 14)
p = Pieza('hojaSalida')  # bisagra en x = 0, se abre hacia afuera
p.caja(.5, .02, 0, .985, 2.07, .05, METAL, .62, .004); p.caja(.5, .06, .026, .86, .28, .003, ACERO, .5, .002)
for x in (.12, .86): p.caja(x, .97, .05, .06, .12, .06, ACERO, .45, .008)
p.tubo((.12, 1.035, .085), (.86, 1.035, .085), .017, ACERO, .65, 12); p.caja(.5, 1.45, .0265, .3, .42, .004, NEGRO, .05, .002)

p = Pieza('tubo')  # canastillo de 60×120: el difusor va aparte
for s in (-1, 1): p.caja(0, -.012, s * .291, 1.196, .03, .022, METAL, .75, .003); p.caja(s * .589, -.012, 0, .022, .03, .56, METAL, .75, .003)
p = Pieza('pila'); p.caja(0, 0, 0, .062, .10, .036, PLAST, .12, .003); p.caja(0, .012, .0182, .05, .05, .0008, PLAST, .9, 0)
for s in (-1, 1): p.tubo((s * .015, .1, 0), (s * .015, .106, 0), .006, ACERO, .7, 10)
p = Pieza('enchufe', True); p.caja(0, 0, .003, .118, .078, .008, PLAST, .74, .003, None, 3)
for s in (-1, 0, 1): p.tubo((s * .019, .039, .006), (s * .019, .039, .0085), .0035, NEGRO, 0, 8)
p = Pieza('rejilla'); p.caja(0, -.008, 0, .59, .012, .59, METAL, .6, .003)
for i in range(11): p.caja(0, -.018, -.24 + i * .048, .52, .003, .04, METAL, .5, 0, R(32, 'X')); p.caja(0, -.0095, -.24 + i * .048, .52, .001, .03, NEGRO, 0, 0)
p = Pieza('ducto'); p.tubo((0, 0, 0), (0, 0, 1), .0135, ACERO, .5, 10, None, False)
p = Pieza('codo'); p.torno([(0, -.021), (.012, -.021), (.021, -.012), (.021, .012), (.012, .021), (0, .021)], ACERO, .45, 12)
p = Pieza('abrazadera'); p.caja(0, -.018, 0, .05, .04, .014, ACERO, .35, .004); p.tubo((0, .0, 0), (0, .08, 0), .004, ACERO, .4, 6)
p = Pieza('linterna')  # eje −z, cuerpo de 17,5 mm
RL = .0175; M = R(-90, 'X')
p.torno([(0, -.105), (.0155, -.105), (.0172, -.1), (RL, -.09), (RL, .055), (.0185, .06), (.019, .072), (.0255, .088), (.0265, .094), (.0265, .118), (.025, .1215), (.0225, .1215), (.0205, .112)], NEGRO, .2, 28, M)
for i in range(11): p.torno([(RL, -.078 + i * .011), (RL + .0008, -.077 + i * .011), (RL + .0008, -.072 + i * .011), (RL, -.071 + i * .011)], NEGRO, .3, 28, M)
p.torno([(.0268, .098), (.0278, .099), (.0278, .103), (.0268, .104)], ACERO, .6, 28, M); p.caja(0, RL - .002, -.066, .011, .005, .016, NEGRO, .55, .002)

# ================================================================ nivel 2: los túneles
p = Pieza('valvula', True)  # sobre el muro, plano z = 0; el eje de la llave sale hacia +z a 1,35 m
p.tubo((0, 0, .11), (0, 1.17, .11), .07, METAL, .40, 22, None, False); p.tubo((0, 1.53, .11), (0, 2.55, .11), .07, METAL, .40, 22, None, False)
for y in (1.17, 1.215, 1.485, 1.53, .30, .345): p.tubo((0, y - .016, .11), (0, y + .016, .11), .115, METAL, .34, 22)
for y in (1.193, 1.507, .323):
    for k in range(8): a = k * math.pi / 4; p.tubo((.095 * math.cos(a), y - .045, .11 + .095 * math.sin(a)), (.095 * math.cos(a), y + .045, .11 + .095 * math.sin(a)), .0085, ACERO, .4, 6)
p.torno([(.066, 1.22), (.09, 1.25), (.108, 1.30), (.114, 1.35), (.108, 1.40), (.09, 1.45), (.066, 1.48)], METAL, .44, 24, Matrix.Translation((0, 0, .11)))
p.tubo((0, 1.35, .17), (0, 1.35, .235), .062, METAL, .42, 20, .052); p.tubo((0, 1.35, .235), (0, 1.35, .255), .072, METAL, .36, 20)
for s in (-1, 1): p.tubo((s * .032, 1.35, .25), (s * .032, 1.35, .32), .009, ACERO, .45, 8)
p.tubo((0, 1.35, .25), (0, 1.35, .345), .012, ACERO, .72, 12); p.caja(0, 1.338, .322, .085, .024, .018, METAL, .4, .004)
p.tubo((.115, 1.66, .11), (.115, 1.66, .20), .011, ACERO, .5, 8); p.tubo((0, 1.66, .11), (.115, 1.66, .11), .011, ACERO, .5, 8)          # manómetro
p.tubo((.115, 1.66, .198), (.115, 1.66, .236), .052, NEGRO, .3, 24); p.tubo((.115, 1.66, .2365), (.115, 1.66, .2385), .045, PAPEL, .8, 24); p.caja(.108, 1.655, .239, .034, .004, .001, NEGRO, .05, 0, R(38, 'Z'))
p.caja(-.17, 1.60, .012, .15, .11, .006, METAL, .8, .002); p.caja(-.17, 1.612, .0155, .13, .086, .001, PAPEL, .75, 0)
for y in (.75, 2.05): p.caja(0, y, .04, .17, .035, .10, ACERO, .3, .004)
p = Pieza('volante')  # gira sobre z, origen en el eje
for k in range(28):
    a, b = k * 2 * math.pi / 28, (k + 1) * 2 * math.pi / 28; p.tubo((.158 * math.cos(a), .158 * math.sin(a), .012), (.158 * math.cos(b), .158 * math.sin(b), .012), .0135, METAL, .5, 10, None, False)
for k in range(5): a = k * 2 * math.pi / 5 + .3; p.tubo((.02 * math.cos(a), .02 * math.sin(a), 0), (.15 * math.cos(a), .15 * math.sin(a), .012), .010, METAL, .46, 8, .008)
p.tubo((0, 0, -.014), (0, 0, .018), .031, METAL, .44, 18); p.tubo((0, 0, .018), (0, 0, .028), .015, ACERO, .6, 6)

p = Pieza('herramienta', True)  # caja de herramientas; la tapa va aparte
W, D, H = .56, .27, .21
p.caja(0, .0, 0, W, .018, D, METAL, .42, .003)
for s in (-1, 1): p.caja(s * (W / 2 - .004), .0, 0, .008, H, D, METAL, .46, .003); p.caja(0, 0, s * (D / 2 - .004), W, H, .008, METAL, .46, .003); p.caja(s * .17, H - .055, D / 2 + .004, .034, .05, .010, ACERO, .6, .003)
p.caja(0, .10, 0, W - .02, .006, D - .02, NEGRO, .10, 0)
for k in range(6): p.tubo((-.2 + k * .07, .115, -.09 + .02 * (k % 3)), (-.12 + k * .06, .12, .08 - .015 * (k % 2)), .007 + .002 * (k % 3), ACERO, .4 + .05 * (k % 4), 8)
p.caja(.12, .106, .02, .16, .03, .05, METAL, .3, .004, R(24, 'Y')); p.caja(-.15, .106, -.05, .13, .02, .03, PLAST, .3, .004, R(-31, 'Y'))
p = Pieza('herramientaTapa')  # bisagra atrás: origen en (0, .21, -.135)
p.caja(0, 0, .135, .564, .012, .274, METAL, .48, .003); p.caja(0, .010, .135, .47, .055, .16, METAL, .48, .012)
for s in (-1, 1): p.caja(s * .278, -.02, .135, .008, .035, .274, METAL, .46, .002)
p.tubo((-.09, .092, .135), (.09, .092, .135), .010, NEGRO, .2, 10)
for s in (-1, 1): p.tubo((s * .09, .06, .135), (s * .09, .096, .135), .008, ACERO, .5, 8)

p = Pieza('lampara')  # cuelga del techo; el difusor va aparte
p.caja(0, -.055, 0, 1.24, .05, .13, METAL, .52, .012); p.caja(0, -.062, 0, 1.18, .012, .15, NEGRO, .3, .003)
for s in (-1, 1): p.caja(s * .60, -.135, 0, .035, .085, .15, METAL, .5, .008); p.tubo((s * .45, 0, 0), (s * .45, -.02, 0), .018, ACERO, .4, 10)
for k in range(9): x = -.52 + k * .13; p.tubo((x, -.062, -.074), (x, -.135, -.060), .0032, ACERO, .5, 6); p.tubo((x, -.135, -.060), (x, -.150, 0), .0032, ACERO, .5, 6); p.tubo((x, -.150, 0), (x, -.135, .060), .0032, ACERO, .5, 6); p.tubo((x, -.135, .060), (x, -.062, .074), .0032, ACERO, .5, 6)
for z in (-.06, 0, .06): p.tubo((-.59, -.137 - (.013 if z == 0 else 0), z), (.59, -.137 - (.013 if z == 0 else 0), z), .0032, ACERO, .5, 6)

p = Pieza('canio'); p.tubo((0, 0, 0), (0, 0, 1), .085, METAL, .42, 18, None, False)   # un metro, en z
p = Pieza('canioChico'); p.tubo((0, 0, 0), (0, 0, 1), .038, METAL, .46, 12, None, False)
p = Pieza('brida'); p.tubo((0, 0, -.034), (0, 0, -.003), .125, METAL, .36, 22); p.tubo((0, 0, .003), (0, 0, .034), .125, METAL, .36, 22)
for k in range(8): a = k * math.pi / 4; p.tubo((.105 * math.cos(a), .105 * math.sin(a), -.05), (.105 * math.cos(a), .105 * math.sin(a), .05), .0085, ACERO, .4, 6)
p = Pieza('codoG'); p.torno([(0, -.12), (.06, -.115), (.10, -.07), (.112, 0), (.10, .07), (.06, .115), (0, .12)], METAL, .4, 20)
p = Pieza('soporte'); p.caja(0, -.11, -.02, .24, .018, .035, ACERO, .3, .003); p.tubo((-.11, -.10, -.02), (-.11, .14, -.02), .006, ACERO, .4, 6); p.tubo((.11, -.10, -.02), (.11, .14, -.02), .006, ACERO, .4, 6)

p = Pieza('caldera', True)
p.torno([(0, .10), (.36, .10), (.40, .13), (.405, .16), (.405, 1.36), (.38, 1.46), (.28, 1.55), (.12, 1.585), (0, 1.59)], METAL, .40, 36)
for y in (.32, .78, 1.24): p.torno([(.404, y - .022), (.416, y - .018), (.416, y + .018), (.404, y + .022)], METAL, .34, 36)
for k in range(4): a = k * math.pi / 2 + .78; p.tubo((.32 * math.cos(a), 0, .32 * math.sin(a)), (.32 * math.cos(a), .14, .32 * math.sin(a)), .03, NEGRO, .3, 10)
p.caja(0, .42, .385, .30, .27, .05, METAL, .30, .012); p.caja(.17, .5, .40, .03, .10, .035, ACERO, .5, .006); p.caja(0, .50, .412, .16, .05, .004, NEGRO, .0, 0)
p.tubo((0, 1.08, .39), (0, 1.08, .445), .068, NEGRO, .3, 24); p.tubo((0, 1.08, .4455), (0, 1.08, .4475), .058, PAPEL, .8, 24); p.caja(.012, 1.078, .4482, .05, .004, .001, NEGRO, .0, 0, R(-35, 'Z'))
p.tubo((0, 1.56, 0), (0, 2.55, 0), .075, METAL, .42, 18, None, False); p.tubo((.22, 1.48, 0), (.22, 1.72, 0), .02, ACERO, .5, 10); p.tubo((.22, 1.72, 0), (.22, 1.72, -.38), .02, ACERO, .5, 10)
p.tubo((-.36, .3, .1), (-.44, .3, .1), .035, METAL, .4, 12); p.tubo((-.44, .0, .1), (-.44, .32, .1), .035, METAL, .4, 12)

p = Pieza('bengala')  # acostada en x
p.tubo((-.10, 0, 0), (.075, 0, 0), .0135, METAL, .55, 14); p.tubo((.075, 0, 0), (.108, 0, 0), .0155, ACERO, .5, 14); p.tubo((-.112, 0, 0), (-.10, 0, 0), .0145, NEGRO, .3, 14); p.caja(-.02, -.009, .0128, .085, .018, .0012, PAPEL, .9, 0)

p = Pieza('hojaMetal'); W, H = .985, 2.06  # bisagra en x = 0
p.caja(W / 2, .01, 0, W - .012, H - .02, .045, METAL, .42, .004)
for s in (-1, 1):
    for y, h in ((.10, .80), (1.02, .92)): p.caja(W / 2, y, s * .024, W - .16, h, .008, METAL, .38, .006)
    p.tubo((W - .08, .96, s * .03), (W - .08, 1.12, s * .055), .010, ACERO, .55, 10); p.caja(W - .08, .93, s * .026, .05, .20, .008, ACERO, .45, .003)
    for y in (.06, .98, 1.98):
        for k in range(7): p.tubo((.09 + k * .134, y, s * .022), (.09 + k * .134, y, s * .029), .010, METAL, .36, 8)
p = Pieza('marcoMetal')
for s in (-1, 1): p.caja(s * .52, 0, 0, .045, 2.1, .25, METAL, .32, .004); p.caja(s * .545, 0, .118, .09, 2.15, .018, METAL, .30, .004); p.caja(s * .545, 0, -.118, .09, 2.15, .018, METAL, .30, .004)
p.caja(0, 2.07, 0, 1.0, .035, .25, METAL, .32, .004); p.caja(0, 2.07, .118, 1.18, .09, .018, METAL, .30, .004); p.caja(0, 2.07, -.118, 1.18, .09, .018, METAL, .30, .004)
p = Pieza('compuerta')  # la salida de los túneles; bisagra en x = 0
p.caja(.5, .02, 0, .985, 2.07, .08, METAL, .5, .010)
for x in (.10, .90): p.caja(x, .06, .045, .05, 1.99, .02, METAL, .42, .005)
for y in (.16, .72, 1.34, 1.86): p.caja(.5, y, .045, .80, .05, .02, METAL, .42, .005)
for y in (.35, 1.05, 1.75): p.caja(.02, y, .05, .10, .12, .05, ACERO, .4, .008); p.caja(.965, y, .05, .09, .05, .05, ACERO, .5, .008)
for k in range(24): a, b = k * 2 * math.pi / 24, (k + 1) * 2 * math.pi / 24; p.tubo((.5 + .19 * math.cos(a), 1.06 + .19 * math.sin(a), .13), (.5 + .19 * math.cos(b), 1.06 + .19 * math.sin(b), .13), .014, ACERO, .55, 10, None, False)
for k in range(4): a = k * math.pi / 2; p.tubo((.5, 1.06, .115), (.5 + .18 * math.cos(a), 1.06 + .18 * math.sin(a), .13), .010, ACERO, .5, 8)
p.tubo((.5, 1.06, .03), (.5, 1.06, .14), .032, ACERO, .45, 16); p.tubo((.12, 1.035, .085), (.24, 1.035, .085), .014, ACERO, .5, 10)

# ================================================================ nivel 3: las piscinas
p = Pieza('silla_alta', True)  # de salvavidas: se sube por delante; asiento a 1,42
for x in (-1, 1):
    p.tubo((x * .31, 0, .34), (x * .23, 1.46, .13), .021, PLAST, .62, 14); p.tubo((x * .31, 0, -.36), (x * .23, 1.46, -.17), .021, PLAST, .62, 14); p.tubo((x * .23, 1.40, -.17), (x * .22, 1.98, -.235), .019, PLAST, .62, 14)
    p.tubo((x * .285, .50, .27), (x * .285, .50, -.29), .015, PLAST, .6, 12); p.tubo((x * .255, 1.02, .19), (x * .255, 1.02, -.225), .015, PLAST, .6, 12)
    p.tubo((x * .245, 1.64, .12), (x * .235, 1.66, -.20), .017, PLAST, .62, 12); p.tubo((x * .235, 1.42, .12), (x * .245, 1.65, .12), .015, PLAST, .6, 12)
    for z in (.34, -.36): p.tubo((x * .31, 0, z), (x * .309, .035, z * .99), .030, NEGRO, .2, 14)
for i in range(4): u = (i + .7) / 4.6; y = 1.46 * u; w = .31 - .08 * u; p.caja(0, y, .34 - .21 * u, w * 2, .022, .075, MADERA, .72, .005)
for i in range(4): p.caja(0, 1.43, .12 - i * .085, .48, .022, .075, MADERA, .78, .006)
for i in range(3): p.caja(0, 1.60 + i * .115, -.205 - i * .013, .47, .085, .018, MADERA, .78, .006, R(-7, 'X'))
p.tubo((-.285, .50, -.29), (.285, .50, -.29), .013, PLAST, .6, 10); p.tubo((-.255, 1.02, -.225), (.255, 1.02, -.225), .013, PLAST, .6, 10)
p = Pieza('banca', True)
p.caja(0, .385, 0, 1.4, .065, .40, PLAST, .60, .012, None, 3)
for x in (-.5, 0, .5): p.caja(x, 0, 0, .10, .39, .32, PLAST, .52, .006)
p = Pieza('desague'); p.caja(0, -.030, 0, .60, .022, .60, NEGRO, .02, 0)    # el hueco; la rejilla va aparte
for s in (-1, 1): p.caja(s * .30, -.006, 0, .035, .020, .635, ACERO, .5, .004); p.caja(0, -.006, s * .30, .60, .020, .035, ACERO, .5, .004)
p = Pieza('desagueTapa')  # bisagra en z = 0, tapa hacia +z
for i in range(9): p.caja(-.252 + i * .063, 0, .285, .034, .012, .56, ACERO, .55, .003)
for z in (.02, .285, .55): p.caja(0, -.006, z, .55, .012, .025, ACERO, .5, .003)
p = Pieza('bomba', True)  # bajo el tablero: motor, voluta y dos caños que bajan al agua
p.tubo((-.20, .30, .20), (.12, .30, .20), .115, METAL, .55, 26); p.tubo((.12, .30, .20), (.20, .30, .20), .165, METAL, .42, 26); p.tubo((-.24, .30, .20), (-.20, .30, .20), .10, NEGRO, .3, 24)
for k in range(9): p.torno([(.114, -.004), (.128, -.003), (.128, .003), (.114, .004)], METAL, .5, 26, Matrix.Translation((-.17 + k * .032, .30, .20)) @ R(90, 'Z'))
for x in (-.14, .08): p.caja(x, 0, .20, .05, .20, .24, METAL, .4, .006)
p.tubo((.16, .30, .20), (.16, .84, .06), .048, METAL, .5, 16); p.tubo((.20, .30, .20), (.31, .30, .20), .055, METAL, .5, 16); p.tubo((.31, .30, .20), (.31, .0, .20), .055, METAL, .5, 16)
p.tubo((.31, .085, .20), (.31, .115, .20), .085, METAL, .42, 18); p.caja(0, 0, .19, .74, .03, .42, PLAST, .5, .008)
p = Pieza('boya')  # pelota de carril
p.torno([(0, -.10), (.045, -.094), (.080, -.066), (.099, -.024), (.102, 0), (.099, .024), (.080, .066), (.045, .094), (0, .10)], TELA, .5, 28); p.torno([(.1025, -.016), (.1045, -.013), (.1045, .013), (.1025, .016)], PLAST, .8, 28)
p.tubo((0, .095, 0), (0, .122, 0), .018, PLAST, .6, 14); p.torno([(.0, .118), (.012, .118), (.012, .132), (0, .132)], NEGRO, .3, 12)
p = Pieza('llave')  # de la bomba, con su flotador; acostada en x como el fusible
p.tubo((-.055, 0, 0), (.012, 0, 0), .0055, ACERO, .8, 12); p.caja(-.048, -.012, 0, .016, .012, .004, ACERO, .8, .001); p.caja(-.030, -.010, 0, .010, .010, .004, ACERO, .8, .001); p.tubo((.012, -.026, 0), (.012, .026, 0), .006, ACERO, .8, 12)
p.tubo((.014, .0, 0), (.034, -.002, 0), .002, NEGRO, .3, 6); p.tubo((.034, -.002, 0), (.095, -.002, 0), .021, TELA, .5, 18); p.tubo((.055, -.002, 0), (.066, -.002, 0), .0216, PLAST, .8, 18)
p = Pieza('escalerilla')  # de piscina; el borde pasa por z = 0, el agua hacia +z
for s in (-1, 1):
    p.tubo((s * .23, -.78, .07), (s * .23, .56, .07), .019, ACERO, .85, 14)
    for k in range(8): a, b = k * math.pi / 8, (k + 1) * math.pi / 8; p.tubo((s * .23, .56 + .17 * math.sin(a), .07 - .17 * (1 - math.cos(a))), (s * .23, .56 + .17 * math.sin(b), .07 - .17 * (1 - math.cos(b))), .019, ACERO, .85, 14, None, False)
    p.tubo((s * .23, 0, -.27), (s * .23, .56, -.27), .019, ACERO, .85, 14); p.tubo((s * .23, .0, -.27), (s * .23, .014, -.27), .04, ACERO, .7, 16)
for y in (-.62, -.38, -.14): p.caja(0, y, .075, .46, .022, .075, PLAST, .7, .006)


def exporta(archivo, suelos, largas):
    ix = {}; bv, bn, bc, bt = [], [], [], []; nv = nt = 0; rg = np.random.default_rng(1)
    d = rg.normal(size=(40, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    for nom, p in PZ.items():
        b = p.b
        for _ in range(3):
            l = [e for e in b.edges if e.calc_length() > (.3 if nom not in largas else 9)]
            if l: bmesh.ops.subdivide_edges(b, edges=l, cuts=1, use_grid_fill=True)
        bmesh.ops.triangulate(b, faces=b.faces[:]); bmesh.ops.recalc_face_normals(b, faces=b.faces[:]) if nom not in () else None
        b.normal_update(); b.verts.ensure_lookup_table(); arb = BVHTree.FromBMesh(b)
        zp = min(v.co.z for v in b.verts); suelo = nom in suelos
        pts = {}; V, N, C, T = [], [], [], []
        for f in b.faces:
            tri = []
            for l in f.loops:
                v = l.vert; caras = [g for g in v.link_faces if g.normal.dot(f.normal) > .5 and g[p.mat] == f[p.mat]]; n = Vector()
                for g in caras: n += g.normal * g.calc_area()
                n = n.normalized() if n.length > 1e-9 else f.normal
                k = (v.index, round(n.x, 2), round(n.y, 2), round(n.z, 2), f[p.mat], round(f[p.ton], 2))
                if k not in pts:
                    pts[k] = len(V); o = v.co + n * .0015; s = w = 0
                    for q in d:
                        c = q @ np.array(n)
                        if c <= .05: continue
                        w += c; h = arb.ray_cast(o, Vector(q), .35)[3]; e = 1 if h is None else min(1, h / .35)
                        if suelo and q[1] < -.01: e = min(e, (o.y / -q[1]) / .35)
                        if p.pared and q[2] < -.01: e = min(e, max(0, (o.z - zp + .01) / -q[2]) / .35)
                        s += c * e
                    V.append(v.co[:]); N.append(n[:]); C.append((.25 + .75 * s / max(w, 1e-6), f[p.mat] * 32 / 255 + .02, f[p.ton]))
                tri.append(pts[k])
            T.append(tri)
        ix[nom] = [nv, len(V), nt, len(T)]; bv.append(V); bn.append(N); bc.append(C); bt.append(T); nv += len(V); nt += len(T); print(nom, len(V), len(T))
    o = np.vstack(bv).astype('<f4').tobytes() + (np.vstack(bn) * 127).round().astype('i1').tobytes() + (np.clip(np.vstack(bc), 0, 1) * 255).round().astype('u1').tobytes()
    while len(o) % 4: o += b'\0'
    o += np.vstack(bt).astype('<u4').tobytes(); open(SAL + archivo + '.bin', 'wb').write(o); json.dump({'v': nv, 't': nt, 'piezas': ix}, open(SAL + archivo + '.json', 'w')); print(nv, nt, len(o) // 1024, 'KB')



if __name__ == '__main__':
    exporta('piezas', ('casillero', 'casilleroHueco', 'archivador', 'archivadorAbierto', 'archivadorHueco', 'escritorio', 'silla', 'cajas', 'estante', 'bidon', 'herramienta', 'caldera', 'silla_alta', 'banca', 'bomba'),
            ('hoja', 'hojaSalida', 'ducto', 'canio', 'canioChico', 'hojaMetal', 'compuerta', 'silla_alta'))
