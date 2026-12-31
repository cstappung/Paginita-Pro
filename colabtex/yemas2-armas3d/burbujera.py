"""La Burbujera: secador de salón de belleza convertido en soplador de burbujas.
Turbina atrás, frasco de jabón al costado y una rueda de aros que se moja en su
bandeja y presenta un aro nuevo por disparo."""
from comun import *
from fotonica import aro, ovoide
YC = .0900; RY, RR, RZ = .0430, .0470, -.2780             # la rueda: alto de su eje, radio hasta cada aro, dónde va
FR = (-.0400, .1210, -.0350)                                # el frasco, inclinado hacia la izquierda

def ladea(p): return p.gira('z', 38, FR)

def disena():
    a = Arma('burbujera'); a.hueso('cargador', FR, suelto=True); a.hueso('turbina', (0, YC, .0700)); a.hueso('rueda', (0, RY, RZ)); a.hueso('palanca', (.0270, .0900, .0100))
    mango(a, 'crema', arm='cromo', med='laton'); guarda(a, 'cromo'); gatillo(a, 'coral')
    # --- cuerpo de secador: gordo atrás, se angosta hacia la boca ---
    a.torno([(.0640, .0200), (.0640, .0385, .002), (.0560, .0412, .006), (.0300, .0420, .02), (-.0150, .0370, .05), (-.0600, .0270, .05), (-.1000, .0205, .02), (-.1080, .0195, .002), (-.1080, .0100)], 'menta', c=(0, YC, 0), seg=44, cerrado=True)
    a.placa([(-.0980, .0500, .004), (.0380, .0500, .004), (.0420, .0660, .008), (-.0900, .0780, .01)], .0250, 'menta', bisel=.0042, pasos=3)
    for z, r in ((.0400, .0420), (-.0380, .0322), (-.0960, .0212)): aro(a, z + .0026, z - .0026, r + .0014, r - .0060, 'cromo', b=.0009)
    if LOD.fino:
        for k in range(12):                                             # rendijas de aire
            w = 2 * math.pi * k / 12 + .26
            if abs(math.sin(w) + 1) < .35: continue
            a.caja((0, .0412, .0180), (.0036, .0030, .0230), 'interior', bisel=.0008, r=.0016).gira('z', math.degrees(w) - 90, (0, 0, 0)).mueve(0, YC, 0).chica()
    a.texto('BURBUJERA', (-.0202, .0425, -.1760), .0074, 'coral', lado=-1, hondo=.0016); a.texto('BURBUJERA', (.0202, .0425, -.1270), .0074, 'coral', lado=1, hondo=.0016)
    # --- turbina con su rejilla ---
    a.cil((0, YC, .0560), .0378, .0030, 'interior', seg=30); a.torno([(.0600, 0), (.0600, .0095, .002), (.0740, .0080, .004), (.0790, 0)], 'coral', 'turbina', (0, YC, 0), seg=26)
    for k in range(7):
        w = k * 2 * math.pi / 7; a.barre([(q * math.cos(w + t), YC + q * math.sin(w + t), .0665) for q, t in ((.0070, 0), (.0180, .10), (.0340, .30))], rect(-.0075, -.0009, .0075, .0009, .0006), 'crema', 'turbina', arriba=(math.sin(w) * .75, -math.cos(w) * .75, .66), suave=4, escala=lambda t: .55 + .60 * t)
    aro(a, .0800, .0610, .0400, .0375, 'cromo', seg=48, b=.0012)
    for r in (.0300, .0200): aro(a, .0835 - (r - .0200) * .12, .0818 - (r - .0200) * .12, r + .0009, r - .0009, 'cromo', b=.0004)
    for k in range(6): w = math.pi / 6 + k * math.pi / 3; a.barre([(q * math.cos(w), YC + q * math.sin(w), z) for q, z in ((.0390, .0770), (.0300, .0815), (.0180, .0835), (.0070, .0838))], circ(0, 0, .0010, 7), 'cromo', suave=3)
    a.cil((0, YC, .0840), .0085, .0030, 'laton', seg=24); a.solido(huevo(0, YC, .0046, giro_=0), .0853, .0862, 'coral', eje='z', bisel=.0004)
    # --- cañón de latón acampanado ---
    a.torno([(-.1050, .0100), (-.1050, .0168, .001), (-.1200, .0150, .004), (-.1900, .0140, .02), (-.2250, .0170, .02), (-.2520, .0270, .002), (-.2535, .0258, .0006), (-.2260, .0140, .02), (-.1900, .0110, .02)], 'laton', c=(0, YC, 0), seg=34, cerrado=True)
    a.cil((0, YC, -.2000), .0112, .0030, 'interior', seg=24)
    for z in (-.1250, -.1330, -.1410): aro(a, z + .0022, z - .0022, .0172, .0120, 'cobre', b=.0008)
    # --- rueda de cuatro aros ---
    a.barre([(0, .0720, -.2100), (0, .0580, -.2300), (0, RY, -.2520), (0, RY, -.2700)], rect(-.0050, -.0034, .0050, .0034, .0012), 'cromo', arriba=(1, 0, 0), suave=6)
    a.cil((0, RY, RZ + .0010), .0098, .0170, 'cromo', 'rueda', seg=28); a.bola((0, RY, RZ - .0085), .0062, 'coral', 'rueda', seg=20, esc=(1, 1, .7))
    for k in range(4):
        w = math.pi / 2 + k * math.pi / 2; c, s = math.cos(w), math.sin(w); x, y = RR * c, RY + RR * s
        a.torno([(-.0024, .0218), (-.0024, .0252, .0014), (.0024, .0252, .0014), (.0024, .0218, .0010)], 'coral' if k % 2 else 'crema', 'rueda', (x, y, RZ), seg=30, cerrado=True)
        if LOD.fino:                                                    # las estrías que guardan jabón
            for j in range(16): t = 2 * math.pi * j / 16; a.caja((0, .0258, 0), (.0016, .0020, .0040), 'laton', 'rueda', bisel=.0004).gira('z', math.degrees(t), (0, 0, 0)).mueve(x, y, RZ).chica()
        a.barre([(q * c, RY + q * s, RZ) for q in (.0080, .0150, .0228)], circ(0, 0, .0022, 10), 'cromo', 'rueda', suave=2)
        a.torno([(-.0004, 0), (-.0004, .0220), (.0004, .0220), (.0004, 0)], 'vidrio', 'rueda', (x, y, RZ), seg=24)
    # --- bandeja donde se mojan ---
    y0 = RY - RR; S = [(-.0170, -.0250), (.0170, -.0250), (.0170, .0060), (.0150, .0060), (.0140, -.0225), (-.0140, -.0225), (-.0150, .0060), (-.0170, .0060)]
    for lado in (-1, 1): a.solido([(RZ - .0150, y0 + .0030, .002), (RZ + .0150, y0 + .0030, .002), (RZ + .0110, y0 - .0275, .006), (RZ - .0110, y0 - .0275, .006)], .0285, .0310, 'laton', bisel=.0009).escala(x=lado)
    a.placa([(RZ - .0150, y0 + .0010, .0010), (RZ - .0126, y0 + .0010, .0010), (RZ - .0090, y0 - .0250, .004), (RZ + .0090, y0 - .0250, .004), (RZ + .0126, y0 + .0010, .001), (RZ + .0150, y0 + .0010, .001), (RZ + .0115, y0 - .0280, .006), (RZ - .0115, y0 - .0280, .006)], .0590, 'laton', bisel=.0007)
    a.placa([(RZ - .0126, y0 - .0070), (RZ + .0126, y0 - .0070), (RZ + .0092, y0 - .0255), (RZ - .0092, y0 - .0255)], .0560, 'jabon', bisel=.0006)
    a.barre([(0, y0 - .0200, RZ + .0120), (0, y0 - .0120, -.2350), (0, .0180, -.2120), (0, .0330, -.2000)], rect(-.0060, -.0022, .0060, .0022, .0010), 'cromo', arriba=(1, 0, 0), suave=6)
    # --- empuñadura de adelante ---
    a.loft([dict(c=(0, .0560, -.1000), a=.0130, b=.0130, n=2.6), dict(c=(0, .0470, -.1250), a=.0180, b=.0185, n=2.4), dict(c=(0, .0455, -.1700), a=.0185, b=.0180, n=2.4), dict(c=(0, .0500, -.2020), a=.0140, b=.0150, n=2.5)], 'crema', seg=32, tramos=5, tapas=.4)
    for z in (-.1200, -.1880): a.placa([(z - .0030, .0600), (z + .0030, .0600), (z + .0030, .0800), (z - .0030, .0800)], .0100, 'cromo', bisel=.0010)
    # --- frasco de jabón ---
    x, y, z = FR
    for p in (ovoide(a, (x, y + .0140, z), .0780, .0275, 'vidrio', 'cargador', 32, 20, eje='y', punta=.10), a.torno([(-.0240, 0), (-.0245, .0100), (-.0200, .0178), (-.0100, .0228), (.0020, .0247), (.0110, .0246), (.0116, .0240), (.0116, 0)], 'jabon', 'cargador', (x, y + .0140, z), 'y', seg=36)): ladea(p)
    for (dx, dy, dz, r) in ((.0060, .0300, .0040, .0052), (-.0080, .0290, -.0060, .0038), (.0010, .0370, -.0050, .0030), (-.0040, .0300, .0100, .0030)): ladea(a.bola((x + dx, y + dy, z + dz), r, 'vidrio', 'cargador', seg=16))
    ladea(a.torno([(-.0310, 0), (-.0310, .0110, .001), (-.0270, .0110, .0006), (-.0265, .0135, .001), (-.0170, .0150, .001), (-.0165, .0110), (-.0165, 0)], 'laton', 'cargador', (x, y + .0060, z), 'y', seg=30))
    ladea(a.torno([(.0500, 0), (.0490, .0105, .001), (.0520, .0110, .001), (.0560, .0070, .002), (.0600, .0060, .002), (.0625, 0)], 'coral', 'cargador', (x, y, z), 'y', seg=26))
    ladea(a.torno([(-.0420, 0), (-.0420, .0130, .001), (-.0250, .0165, .001), (-.0230, .0165, .0006), (-.0230, .0138, .0006), (-.0330, .0110)], 'cromo', 'raiz', (x, y + .0020, z), 'y', seg=30))
    a.barre([(-.0150, .0950, z), (-.0220, .0980, z), (-.0290, .1010, z)], rect(-.0100, -.0040, .0100, .0040, .0020), 'cromo', arriba=(0, 1, .2), suave=3)
    # manguera del frasco a la bandeja
    a.tubo([(-.0180, .0900, -.0440), (-.0310, .0840, -.0700), (-.0330, .0700, -.1200), (-.0270, .0420, -.1900), (-.0230, .0120, -.2350), (-.0200, -.0120, -.2620), (-.0180, -.0170, -.2700)], .0040, 'coral', suave=8, seg=14)
    for p in ((-.0325, .0690, -.1200), (-.0262, .0380, -.1980)): a.cil(p, .0056, .0060, 'cromo', seg=18)
    # --- palanca de aire al otro costado ---
    a.cil((.0365, .0900, .0100), .0075, .0060, 'laton', 'palanca', 'x', seg=24); a.barre([(.0400, .0900, .0100), (.0420, .1040, .0140), (.0430, .1180, .0200)], rect(-.0030, -.0014, .0030, .0014, .0006), 'cromo', 'palanca', arriba=(1, 0, 0), suave=4); a.bola((.0430, .1210, .0215), .0060, 'coral', 'palanca', seg=20)
    # --- miras: una herradura atrás, una burbujita adelante ---
    a.barre([(0, .1300, .0360), (0, .1420, .0380)], rect(-.0040, -.0020, .0040, .0020, .0008), 'cromo', arriba=(0, 0, 1), suave=2)
    a.solido(circ(0, .1520, .0112, 34), .0355, .0400, 'cromo', eje='z', bisel=.0010, huecos=[circ(0, .1520, .0084, 32)])
    a.barre([(0, .1060, -.1100), (0, .1200, -.1400), (0, .1380, -.2100), (0, .1475, -.2300)], rect(-.0018, -.0014, .0018, .0014, .0005), 'cromo', arriba=(1, 0, 0), suave=5); a.bola((0, .1520, -.2320), .0034, 'jabon', seg=16)
    a.punto('boca', 0, YC, RZ - .0100); a.punto('mira', 0, .1520, .0378); a.punto('guion', 0, .1520, -.2320); a.punto('perno', 0, 0, 0)
    return a

if __name__ == '__main__': corre('burbujera', disena)
