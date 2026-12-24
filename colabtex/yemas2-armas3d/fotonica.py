"""La Fotónica: pistola de rayos de cocina. Encima lleva una cápsula de vidrio con
una yema encendida; atrás, un reloj que marca cuánta carga queda."""
from comun import *
YC = .0860

def ovoide(a, c, largo, r, mat, hueso, seg=28, n=16, eje='z', punta=.12):
    """Un huevo acostado (la punta hacia -eje), centrado en c."""
    h = largo / 2; return a.torno([(-h * math.cos(t), r * math.sin(t) * (1 + punta * -math.cos(t))) for t in np.linspace(0, math.pi, n if LOD.fino else 6)], mat, hueso, c, eje, seg)

def aro(a, z0, z1, r, ri, mat, hueso='raiz', y=YC, seg=32, b=.0006): return a.torno([(z0, ri), (z0, r, b), (z1, r, b), (z1, ri)], mat, hueso, (0, y, 0), seg=seg, cerrado=True)

def disena():
    a = Arma('fotonica'); a.hueso('cargador', (0, .1165, -.018), suelto=True); a.hueso('palanca', (-.0215, .1000, .0230)); a.hueso('aguja', (0, YC, .0580))
    mango(a, 'baquelita', arm='cromo', med='cobre', dibujo='rayas'); guarda(a, 'cromo'); gatillo(a, 'cobre')
    # --- cuerpo: una gota esmaltada ---
    cu = a.torno([(.0560, 0), (.0560, .0148, .002), (.0500, .0180, .006), (.0280, .0250, .03), (-.0300, .0288, .05), (-.0830, .0230, .02), (-.0980, .0165, .004), (-.0980, 0)], 'petroleo', c=(0, YC, 0), seg=44)
    cu.escala(.88, 1, 1)
    a.placa([(-.0930, .0490, .004), (.0300, .0490, .004), (.0330, .0700, .01), (-.0880, .0740, .01)], .0230, 'petroleo', bisel=.0040, pasos=3)
    for z, r in ((.0330, .0246), (-.0640, .0262)): aro(a, z + .0028, z - .0028, r + .0016, r - .006, 'laton').escala(.88, 1, 1)
    for q in (-1, 1):                                                    # mirillas con el fuego adentro
        for i in range(3): z = .0100 - i * .0210; a.solido(huevo(z, YC - .0010, .0072, 1.35, giro_=.35, n=26), .0180, .0268, 'cromo', bisel=.0010, huecos=[huevo(z, YC - .0010, .0050, 1.35, giro_=.35, n=22)]).escala(x=q); a.solido(huevo(z, YC - .0010, .0051, 1.35, giro_=.35, n=20), .0180, .0258, 'brasa', bisel=.0014).escala(x=q)
        a.tubo([(q * .0160, .0660, -.0700), (q * .0190, .0660, -.0900), (q * .0190, .0670, -.1500), (q * .0150, .0720, -.1720), (q * .0080, .0790, -.1800)], .0030, 'laton', suave=5); a.cil((q * .0190, .0665, -.1180), .0046, .0070, 'cobre', eje='z', seg=6, bisel=.0006)
        a.tornillo((q * .0115, .0580, -.0060), .0030, q, 'laton'); a.tornillo((q * .0115, .0600, .0220), .0030, q, 'laton')
    a.texto('FOTÓNICA', (-.0117, .0600, -.088), .0060, 'laton', lado=-1, hondo=.0004)
    # --- aletas y emisor ---
    a.cil((0, YC, -.1400), .0088, .0900, 'brasa', seg=20)
    for i in range(7): z = -.1045 - i * .0115; r = .0208 - i * .0011; aro(a, z, z - .0038, r, .0080, 'cobre', b=.0010)
    a.torno([(-.1800, 0), (-.1800, .0105, .001), (-.1960, .0115, .002), (-.2200, .0190, .001), (-.2215, .0178, .0005), (-.2030, .0080, .002), (-.2010, 0)], 'laton', c=(0, YC, 0), seg=36); a.bola((0, YC, -.2110), .0062, 'sol', seg=20)
    for k in range(3): w = math.pi / 2 + k * 2 * math.pi / 3; a.barre([(q * math.cos(w), YC + q * math.sin(w), z) for z, q in ((-.2190, .0180), (-.2290, .0165), (-.2380, .0100), (-.2420, .0030))], circ(0, 0, .0013, 8), 'cromo', suave=4)
    a.bola((0, YC, -.2425), .0030, 'cromo', seg=14)
    # --- cápsula ---
    c = (0, .1165, -.0180); ovoide(a, c, .0660, .0160, 'vidrio', 'cargador', 32, 22); a.bola((0, .1165, -.0165), .0100, 'sol', 'cargador', seg=24)
    for s in (1, -1):
        r = .0112 if s > 0 else .0132; a.torno([(s * .0225, 0), (s * .0225, r, .0006), (s * .0290, r, .0010), (s * .0330, r * .62, .002), (s * .0370, r * .62, .0010), (s * .0370, 0)], 'laton', 'cargador', c, seg=30)
        for k in range(3): w = k * 2 * math.pi / 3 + s; a.tubo([(.0060 * math.cos(w), .1165 + .0060 * math.sin(w), -.018 + s * .0225), (.0085 * math.cos(w + .5), .1165 + .0085 * math.sin(w + .5), -.018 + s * .0160), (.0050 * math.cos(w + 1), .1165 + .0050 * math.sin(w + 1), -.018 + s * .0085)], .0005, 'filamento', 'cargador', seg=5, suave=4)
    cuna = [(-.0205, .1010), (.0205, .1010), (.0205, .1190, .002), (.0172, .1190, .001)] + [(.0168 * math.cos(t), .1165 + .0168 * math.sin(t)) for t in np.linspace(-.05, -math.pi + .05, 15)] + [(-.0172, .1190, .001), (-.0205, .1190, .002)]
    for z in (.0060, -.0430): a.barra(cuna, z + .0030, z - .0030, 'cromo', bisel=.0008)
    a.barre([(-.0215, .1000, .0230), (-.0220, .1140, .0245), (-.0130, .1240, .0250), (0, .1262, .0250)], rect(-.0024, -.0014, .0024, .0014, .0005), 'cromo', 'palanca', arriba=(0, 0, 1), suave=5); a.cil((-.0225, .1000, .0230), .0050, .0060, 'laton', 'palanca', 'x', seg=20); a.cil((0, .1262, .0225), .0045, .0060, 'laton', 'palanca', 'z', seg=18); a.bola((-.0262, .1165, .0255), .0050, 'baquelita', 'palanca', seg=18)
    # --- reloj de carga ---
    a.cil((0, YC, .0560), .0128, .0024, 'crema', seg=32); a.torno([(.0550, .0122), (.0550, .0154, .001), (.0590, .0154, .0012), (.0590, .0124, .0006)], 'laton', c=(0, YC, 0), seg=36, cerrado=True)
    if LOD.fino:
        for i in range(9): w = math.radians(-30 + i * 30); a.caja((0, .0100, 0), (.0008 if i % 2 else .0013, .0026, .0004), 'rojo' if i > 6 else 'negro', bisel=0).gira('z', math.degrees(w) - 90, (0, 0, 0)).mueve(0, YC, .0574).chica()
    a.solido([(-.0009, -.0030), (.0009, -.0030), (.0003, .0098), (-.0003, .0098)], .0577, .0581, 'rojo', 'aguja', 'z', bisel=0).mueve(0, YC, 0); a.cil((0, YC, .0580), .0017, .0014, 'laton', 'aguja', seg=12)
    # --- miras ---
    a.placa([(.0480, .1000), (.0300, .1050), (.0350, .1340, .003), (.0420, .1340, .003)], .0060, 'laton', bisel=.0012); a.solido(huevo(0, .1430, .0098, 1.1, n=30), .0360, .0410, 'laton', eje='z', bisel=.0009, huecos=[huevo(0, .1435, .0070, 1.1, n=30)])
    a.placa([(-.0700, .1020), (-.2060, .0900), (-.2110, .1390, .002), (-.2050, .1390, .002), (-.1850, .1200, .02), (-.1100, .1130, .03)], .0034, 'petroleo', bisel=.0010); a.bola((0, .1435, -.2080), .0030, 'yema', seg=16)
    a.punto('boca', 0, YC, -.2430); a.punto('mira', 0, .1435, .0385); a.punto('guion', 0, .1435, -.2080); a.punto('apoyo', 0, .05, -.05)
    return a

if __name__ == '__main__': corre('fotonica', disena)
