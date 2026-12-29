"""Los cuatro rivales de La Corona (zona de los 20.000 m de «Sin fin»):
`python corona.py reflejo|gemelo|plomo|satelite [rapido]`. Después, ../chico.py."""
import sys
import comun
from comun import *
MAT.update(marfil=((.70, .67, .61), 0, .17, .35, .30, .25, .06), espejo=((.86, .88, .92), 1, .07, 0, .10, .25, .02), oro=((.80, .50, .16), 1, .20, 0, .30, 0, .10), bronce=((.33, .20, .09), 1, .30, .5, .5, .3, .2),
           obsidiana=((.016, .016, .022), .1, .10, .25, .12, .25, .04), plomo=((.115, .12, .135), .85, .42, .8, .6, .6, .5), rojo=((.80, .50, .16), 1, .20, 0, .30, 0, .10))
from vigia import humano

def arco(m, R, r, pos, eje, hu, c, a, b, seg=30, punta=.15, **k):
    """Media luna: un tubo en arco que se afina hacia las puntas."""
    t = unit(eje); x = unit(np.cross(V(0, 1, 0) if abs(t[1]) < .9 else V(1, 0, 0), t)); y = np.cross(t, x); s = []
    for i in range(seg + 1):
        q = a + (b - a) * i / seg; g = r * (punta + (1 - punta) * math.sin(math.pi * i / seg) ** .6); s.append((V(*pos) + x * math.cos(q) * R + y * math.sin(q) * R, g, g * .6, 3))
    return m.tramo(s, hu, c, 12, arriba=tuple(t), **k)

def faldon(m, H, f, Y, c, borde, largo=.62, n=5, ancho=.20, z=.10):
    """Placas largas que cuelgan de la cintura por detrás y a los lados."""
    for k in range(n):
        a = math.radians(-78 + 156 * k / (n - 1)); x, zz = math.sin(a) * .155 * f, math.cos(a) * z + .01; s = []
        for i in range(7):
            u = i / 6; l = 1 + .75 * u; w = ancho * (.42 + .30 * u - .5 * max(0, u - .72)); s.append(((x * l, Y(.985) - largo * u * (1 - .18 * abs(math.sin(a))), zz * l + .03 * u * u), w * .5, .010, 4))
        m.tramo(s, H['cadera'], c, 14, arriba=(math.sin(a), 0, math.cos(a)), densidad=.8)
        q = s[-1][0]; m.tramo([((q[0], q[1] + .05, q[2] + .004), s[-1][1] * 1.02, .013, 4), ((q[0], q[1] - .012, q[2] + .004), s[-1][1] * .9, .013, 4)], H['cadera'], borde, 14, arriba=(math.sin(a), 0, math.cos(a)))

def reflejo(m):
    """Alto y delgado, de espejo: no tiene cara, solo una rendija encendida."""
    H, T, B, Y = humano(m, .84, 1.07, 'espejo', 'bronce'); c = H['cabeza']; y = 1.80
    m.tramo([((0, y - .155, -.02), .030, .035, 2.4), ((0, y - .12, -.028), .062, .075, 2.4), ((0, y - .03, -.018), .092, .112, 2.2), ((0, y + .06, .0), .096, .120, 2.1), ((0, y + .135, .012), .070, .092, 2.1), ((0, y + .175, .016), .026, .036, 2)], c, 'espejo', 30)
    m.tramo([((0, y - .125, -.108), .004, .010, 2), ((0, y - .02, -.129), .010, .012, 2), ((0, y + .10, -.106), .004, .010, 2)], c, 'luz', 10, brillo=2)
    for s in (1, -1): m.tramo([((s * .022, y - .13, -.098), .006, .010, 3), ((s * .024, y - .02, -.124), .007, .012, 3), ((s * .020, y + .11, -.100), .005, .010, 3)], c, 'oro', 10)
    m.aro(.235, .011, (0, y + .03, .085), (0, 0, 1), c, 'oro', 64, 10); m.aro(.205, .004, (0, y + .03, .083), (0, 0, 1), c, 'luz', 64, 8, brillo=1)
    for k in range(12):
        a = 2 * math.pi * k / 12 + .26; r1, r2 = .245, .30 + .035 * (k % 2); m.tramo([((math.cos(a) * r1, y + .03 + math.sin(a) * r1, .085), .010, .006, 3), ((math.cos(a) * r2, y + .03 + math.sin(a) * r2, .085), .002, .003, 3)], c, 'oro', 8, arriba=(0, 0, 1))
    faldon(m, H, .84, Y, 'espejo', 'oro', .66)
    for s in (1, -1):     # hombreras como hojas
        m.tramo([((s * .19, Y(1.52), .0), .030, .075, 3), ((s * .27, Y(1.565), .0), .022, .095, 3), ((s * .36, Y(1.545), .012), .013, .080, 3), ((s * .43, Y(1.49), .028), .004, .030, 3)], H['torso'], 'marfil', 20, arriba=(0, 0, 1)); m.tramo([((s * .20, Y(1.545), -.082), .008, .008, 3), ((s * .30, Y(1.585), -.095), .008, .008, 3), ((s * .42, Y(1.50), -.02), .004, .004, 3)], H['torso'], 'oro', 8)
    # lanza de luz: larga, con dos hojas que la abrazan
    P = lambda a, b, d: (a, 1.25 + b, -.35 + d); hu = H['cosa']
    m.cil(.015, .92, P(0, .01, -.02), (0, 0, 1), hu, 'oro', 18); m.caja(.028, .09, .034, P(0, -.07, .15), hu, 'goma', rot=(.25, 0, 0), bisel=.009); m.caja(.026, .03, .09, P(0, -.030, -.16), hu, 'goma', bisel=.009)
    for s in (1, -1): m.tramo([(P(0, .012 + s * .012, .24), .010, .012, 3), (P(0, .012 + s * .044, .05), .015, .030, 3), (P(0, .012 + s * .050, -.25), .012, .024, 3), (P(0, .012 + s * .030, -.62), .007, .012, 3), (P(0, .012 + s * .024, -.76), .002, .004, 3)], hu, 'espejo', 16, arriba=(0, 1, 0))
    m.cil(.009, .52, P(0, .012, -.46), (0, 0, 1), hu, 'luz', 14, brillo=1); m.cil(.013, .02, P(0, .012, -.742), (0, 0, 1), hu, 'luz', 14, brillo=2)
    for z in (-.02, -.22, -.40): m.aro(.036, .006, P(0, .012, z), (0, 0, 1), hu, 'oro', 28, 8)
    m.tramo([(P(0, .0, .22), .013, .020, 4), (P(0, -.02, .34), .013, .040, 4), (P(0, -.02, .385), .012, .058, 4)], hu, 'marfil', 14, arriba=(0, 1, 0))

def gemelo(m):
    """Obsidiana y oro: una media luna en la cabeza y un bastón de dos campanas."""
    H, T, B, Y = humano(m, 1.02, 1.0, 'obsidiana', 'bronce'); c = H['cabeza']; y = 1.70
    m.tramo([((0, y - .125, -.03), .034, .036, 2.6), ((0, y - .085, -.03), .066, .078, 2.6), ((0, y + .01, -.012), .090, .108, 2.5), ((0, y + .09, .008), .080, .100, 2.3), ((0, y + .135, .016), .036, .05, 2)], c, 'obsidiana', 28)
    m.tramo([((0, y - .115, -.090), .026, .014, 3), ((0, y - .03, -.116), .062, .016, 3), ((0, y + .055, -.108), .066, .016, 3), ((0, y + .10, -.085), .040, .014, 3)], c, 'marfil', 24)
    for s in (1, -1): m.tramo([((s * .014, y + .008, -.134), .004, .006, 2), ((s * .034, y + .016, -.131), .012, .008, 2), ((s * .054, y + .032, -.122), .003, .006, 2)], c, 'luz', 10, arriba=(0, 0, 1), brillo=2)
    m.tramo([((0, y - .11, -.106), .003, .005, 2), ((0, y + .09, -.124), .004, .006, 2)], c, 'oro', 8)
    arco(m, .20, .030, (0, y + .20, .02), (0, 0, 1), c, 'oro', math.radians(-218), math.radians(38)); m.bola(.026, (0, y + .20, .02), c, 'luz', 16, brillo=1); m.caja(.022, .05, .03, (0, y + .135, .02), c, 'oro', bisel=.005)
    faldon(m, H, 1.05, Y, 'obsidiana', 'oro', .58, 5, .24, .11)
    for s in (1, -1):     # hombros redondos como cúpulas
        m.torno([(0, .072), (.045, .066), (.082, .045), (.103, .012), (.106, -.02), (.096, -.024), (.090, .0), (0, .03)], (s * .285, 1.475, 0), (s * .62, .78, 0), H['torso'], 'obsidiana', 30)
        m.torno([(.108, -.022), (.112, -.012), (.110, -.002), (.103, -.006)], (s * .285, 1.475, 0), (s * .62, .78, 0), H['torso'], 'oro', 30, cierra=True); m.bola(.018, (s * .330, 1.533, 0), H['torso'], 'oro', 14)
    m.aro(.165, .010, (0, 1.36, .215), (0, .05, 1), H['torso'], 'oro', 56, 10); m.aro(.13, .005, (0, 1.36, .215), (0, .05, 1), H['torso'], 'luz', 56, 8, brillo=1); m.cil(.10, .02, (0, 1.36, .205), (0, .05, 1), H['torso'], 'obsidiana', 40)
    # bastón: el centro es el hueso; una campana maciza en cada punta
    hu = H['cosa']; P = lambda a, b, d: (a, 1.25 + b, -.35 + d); m.cil(.0165, 1.56, P(0, 0, 0), (0, 1, 0), hu, 'obsidiana', 18)
    for b in (-.24, .24): m.cil(.021, .17, P(0, b, 0), (0, 1, 0), hu, 'goma', 18); [m.aro(.021, .005, P(0, b + q, 0), (0, 1, 0), hu, 'oro', 24, 8) for q in (-.095, .095)]
    for s in (1, -1):
        m.torno([(0, .60), (.022, .60), (.034, .64), (.060, .70), (.078, .80), (.112, .90), (.122, .92), (.116, .94), (0, .955)], P(0, 0, 0), (0, s, 0), hu, 'oro', 36); m.aro(.090, .006, P(0, s * .845, 0), (0, 1, 0), hu, 'luz', 40, 8, brillo=1); m.aro(.070, .008, P(0, s * .735, 0), (0, 1, 0), hu, 'obsidiana', 36, 8)

def plomo(m):
    """Una campana de plomo que camina. Todo está cerrado menos arriba: ahí
    adentro arde el corazón, y ahí hay que caerle."""
    ca = m.hueso('campana', (0, 1.30, 0)); nu = m.hueso('nucleo', (0, 1.95, 0), ca); ba = m.hueso('badajo', (0, 1.55, 0), ca); L = []
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2; x, z = math.sin(a), math.cos(a); mu = m.hueso(f'muslo{k}', (x * .52, 1.12, z * .52), ca); L.append((x, z, mu, m.hueso(f'pierna{k}', (x * .52, .66, z * .52), mu), m.hueso(f'pie{k}', (x * .52, .14, z * .52), -1)))
    m.torno([(.36, .93), (.50, .98), (.60, .90), (.655, .74), (.68, .50), (.72, .22), (.80, -.10), (.93, -.38), (.985, -.52), (.975, -.60), (.92, -.62), (.86, -.55), (.76, -.30), (.66, .0), (.60, .30), (.55, .60), (.42, .74), (.33, .82)], (0, 1.30, 0), (0, 1, 0), ca, 'plomo', 72, cierra=True)
    for yy, R, r in ((-.47, .975, .032), (-.12, .812, .018), (.46, .690, .022), (.80, .640, .018)): m.aro(R, r, (0, 1.30 + yy, 0), (0, 1, 0), ca, 'oro', 72, 10)
    m.torno([(.33, .90), (.38, .965), (.46, 1.0), (.50, .985), (.44, .945), (.37, .885)], (0, 1.30, 0), (0, 1, 0), ca, 'oro', 60, cierra=True)
    for k in range(16):     # nervios de la campana
        a = 2 * math.pi * k / 16; x, z = math.sin(a), math.cos(a); m.tramo([((x * .69, 1.30 + .40, z * .69), .020, .014, 3), ((x * .735, 1.30 + .18, z * .735), .026, .018, 3), ((x * .81, 1.30 - .08, z * .81), .020, .014, 3)], ca, 'bronce', 10, arriba=(x, 0, z))
    for k in range(8):      # sellos encendidos en el borde
        a = 2 * math.pi * (k + .5) / 8; x, z = math.sin(a), math.cos(a); m.cil(.060, .03, (x * .885, 1.00, z * .885), (x, .42, z), ca, 'bronce', 24); m.cil(.036, .036, (x * .888, 1.002, z * .888), (x, .42, z), ca, 'luz', 20, brillo=1)
    # visera: una rendija larga que sigue la curva, entre dos cejas de bronce
    v = lambda y, r, w, h, c, n=17, tope=.66, **k: m.tramo([((math.sin(a) * r, y + .05 * (a / tope) ** 2, -math.cos(a) * r), w * (1 - .8 * abs(a / tope) ** 4), h, 3) for a in np.linspace(-tope, tope, n)], ca, c, 12, arriba=(0, 1, 0), **k)
    v(1.745, .672, .012, .024, 'luz', brillo=2); v(1.795, .668, .034, .022, 'bronce', tope=.74); v(1.698, .676, .030, .018, 'bronce', tope=.74); m.tramo([((0, 1.84, -.690), .014, .02, 3), ((0, 1.66, -.712), .030, .024, 3), ((0, 1.50, -.700), .006, .014, 3)], ca, 'bronce', 12)
    m.bola(.235, (0, 1.98, 0), nu, 'luz', 32, brillo=2); m.aro(.27, .022, (0, 2.0, 0), (0, 1, 0), nu, 'oro', 48, 10)
    for k in range(6): a = 2 * math.pi * k / 6; x, z = math.sin(a), math.cos(a); m.tramo([((x * .28, 2.0, z * .28), .024, .018, 3), ((x * .40, 2.13, z * .40), .018, .014, 3)], nu, 'oro', 10)
    m.cil(.05, .75, (0, 1.20, 0), (0, 1, 0), ba, 'bronce', 18); m.bola(.17, (0, .80, 0), ba, 'bronce', 26)
    for x, z, mu, pi, pe in L:
        X, Z = x * .52, z * .52; m.bola(.115, (X, 1.12, Z), mu, 'bronce', 22); m.tramo([((X, 1.12, Z), .070, .085, 3), ((X, .90, Z), .088, .10, 3), ((X, .70, Z), .060, .07, 3)], mu, 'plomo', 20, arriba=(x, 0, z))
        m.cil(.070, .19, (X, .66, Z), (z, 0, -x), pi, 'oro', 22); m.tramo([((X, .66, Z), .056, .066, 3), ((X, .50, Z), .080, .094, 3), ((X, .22, Z), .058, .068, 3), ((X, .13, Z), .046, .05, 3)], pi, 'plomo', 20, arriba=(x, 0, z))
        m.torno([(0, .20), (.06, .20), (.11, .13), (.20, .07), (.215, .03), (.20, 0), (0, 0)], (X, 0, Z), (0, 1, 0), pe, 'plomo', 30); m.aro(.150, .012, (X, .105, Z), (0, 1, 0), pe, 'oro', 32, 8)

def satelite(m):
    """Una joya que flota: un ojo dentro de tres aros que giran."""
    n = m.hueso('ojo', (0, .6, 0)); R = [m.hueso(f'aro{k}', (0, .6, 0)) for k in range(3)]; p = (0, .6, 0)
    m.torno([(.30 * math.sin(a), -.30 * math.cos(a)) for a in np.linspace(0, math.pi - .62, 16)] + [(.150, .235), (.140, .205), (0, .205)], p, (0, 0, -1), n, 'marfil', 44)
    m.torno([(.178, .238), (.188, .262), (.172, .276), (.150, .262), (.142, .225)], p, (0, 0, -1), n, 'oro', 44, cierra=True); m.torno([(0, .262), (.05, .258), (.10, .240), (.138, .206), (0, .20)], p, (0, 0, -1), n, 'luz', 36, brillo=2)
    m.aro(.302, .012, p, (0, 1, 0), n, 'oro', 60, 10); m.aro(.302, .010, p, (0, 0, 1), n, 'oro', 60, 10)
    for k in range(3): a = 2 * math.pi * k / 3 + .5; x, y = math.cos(a), math.sin(a); m.tramo([((x * .24, .6 + y * .24, .16), .040, .018, 3), ((x * .34, .6 + y * .34, .26), .030, .012, 3), ((x * .40, .6 + y * .40, .44), .004, .004, 3)], n, 'espejo', 14, arriba=(0, 0, 1))
    for k, (r, g, c) in enumerate(((.47, .026, 'oro'), (.62, .024, 'marfil'), (.80, .030, 'oro'))):
        m.torno([(r - g, -g * .9), (r + g, -g * .9), (r + g * 1.3, 0), (r + g, g * .9), (r - g, g * .9), (r - g * .7, 0)], p, (0, 1, 0), R[k], c, 72, cierra=True); m.aro(r - g * .9, .005, p, (0, 1, 0), R[k], 'luz', 72, 8, brillo=1)
        for q in range(4 + 2 * k): a = 2 * math.pi * q / (4 + 2 * k); x, z = math.cos(a), math.sin(a); m.tramo([((x * (r + g), .6, z * (r + g)), .026, .018, 3), ((x * (r + g + .05), .6, z * (r + g + .05)), .010, .010, 3)], R[k], 'espejo' if c == 'marfil' else 'marfil', 12)

HAZ = dict(reflejo=reflejo, gemelo=gemelo, plomo=plomo, satelite=satelite)
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a in HAZ] or list(HAZ): comun._mat.clear(); m = Modelo(n); HAZ[n](m); m.cierra(1024, 2 if 'rapido' in sys.argv else 16, *((.8, .3) if n == 'satelite' else (.55, .17)))
