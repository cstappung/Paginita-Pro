"""El Merengue: subfusil con cuerpo de manga pastelera y boquilla rizada de cromo.
El cargador largo entra por el mango."""
from comun import *
YC = .0880

def estrella(r, ri, n, m=6):
    k = n * m if LOD.fino else n * 2; return [((ri + (r - ri) * abs(math.cos(n * t / 2)) ** .8) * math.cos(t), (ri + (r - ri) * abs(math.cos(n * t / 2)) ** .8) * math.sin(t)) for t in np.linspace(0, 2 * math.pi, k, endpoint=False)]

def disena():
    a = Arma('merengue'); a.hueso('cerrojo'); a.hueso('cargador', (0, 0, 0), suelto=True); a.hueso('bala', padre='cargador', suelto=True)
    mango(a, 'baquelita', arm='crema', med='cromo', dibujo='rayas'); guarda(a, 'cromo'); gatillo(a, 'cromo')
    # --- cuerpo ---
    c = a.loft([dict(c=(0, .0850, .0600), a=.0150, b=.0190, n=2.6), dict(c=(0, .0860, .0480), a=.0190, b=.0260, n=2.8), dict(c=(0, .0860, 0), a=.0200, b=.0275, n=2.9), dict(c=(0, .0865, -.0600), a=.0194, b=.0262, n=2.7), dict(c=(0, .0875, -.1100), a=.0172, b=.0205, n=2.4), dict(c=(0, YC, -.1560), a=.0132, b=.0136, n=2.1)], 'crema', seg=44, tramos=5, tapas=.25)
    a.corta(c, a.caja((.0190, .0930, -.0300), (.0130, .0150, .0440), 'crema', bisel=0, r=.004), a.caja((0, .1130, -.0500), (.0080, .0140, .0620), 'crema', bisel=0, r=.0035), bisel=.0009)
    if LOD.fino:                                                         # pliegues de la manga, atrás
        for i in range(10): w = i * 2 * math.pi / 10; a.tubo([(r * math.cos(w + d) * .86, .0852 + r * math.sin(w + d) * 1.15, z) for z, r, d in ((.0420, .0212, 0), (.0540, .0190, .12), (.0640, .0140, .35), (.0720, .0090, .65))], .0021, 'crema', seg=6, suave=4)
    a.torno([(.0600, 0), (.0600, .0120, .001), (.0700, .0110, .002), (.0760, .0118, .003), (.0840, .0060, .003), (.0840, 0)], 'laton', c=(0, .0850, 0), seg=28); a.torno([(.0665, .0100), (.0665, .0128, .001), (.0700, .0128, .001), (.0700, .0100)], 'cromo', c=(0, .0850, 0), seg=28, cerrado=True)
    a.cil((.0050, .0930, -.0300), .0092, .0560, 'cromo', 'cerrojo', seg=22, bisel=.0010); a.cil((0, .1120, -.0420), .0030, .0180, 'cromo', 'cerrojo', 'y', seg=14); a.torno([(.1180, 0), (.1180, .0050, .001), (.1230, .0064, .003), (.1280, .0050, .002), (.1280, 0)], 'baquelita', 'cerrojo', (0, 0, -.0420), 'y', seg=20)
    for q in (-1, 1):
        for i in range(3): a.barre([(q * x, y + i * .0085, z) for z, x, y in ((.0300, .0190, .0650), (0, .0202, .0660), (-.0500, .0196, .0670), (-.0850, .0172, .0700))], rect(-.0011, -.0009, .0011, .0009), 'cromo', suave=4) if i == 0 else None
        a.tornillo((q * .0196, .0740, .0350), .0030, q, 'cromo')
    a.texto('MERENGUE', (-.0202, .0850, -.0560), .0085, 'rojo', lado=-1, hondo=.0010, grosor=.0002)
    # --- boquilla ---
    a.torno([(-.1480, .0100), (-.1480, .0168, .0015), (-.1620, .0168, .0015), (-.1620, .0100)], 'laton', c=(0, YC, 0), seg=32, cerrado=True)
    if LOD.fino:
        for i in range(18): w = i * 2 * math.pi / 18; a.caja((.0168 * math.cos(w), YC + .0168 * math.sin(w), -.1550), (.0018, .0018, .0100), 'laton', bisel=.0005).chica()
    b = a.barre([(0, YC, z) for z in (-.1600, -.1700, -.1850, -.2000, -.2120, -.2180)], estrella(.0140, .0118, 8, 8), 'cromo', suave=3, escala=lambda t: 1.05 - .33 * t ** 1.2); a.corta(b, a.cil((0, YC, -.2150), .0052, .0500, 'interior', seg=18), bisel=.0006)
    if LOD.fino:
        for i in range(8): w = i * math.pi / 4 + math.pi / 8; a.bola((.0098 * math.cos(w), YC + .0098 * math.sin(w), -.2160), .0021, 'cromo', seg=8, esc=(1, 1, 2.4))
    a.cano(YC, .0056, .0040, -.1700, -.2230, 'acero', seg=20)
    # --- pomo de adelante ---
    a.torno([(.0690, 0), (.0690, .0120, .002), (.0620, .0110, .004), (.0520, .0138, .008), (.0300, .0166, .012), (.0100, .0150, .009), (.0040, .0080, .004), (.0040, 0)], 'baquelita', c=(0, 0, -.1230), eje='y', seg=32)
    if LOD.fino:
        for y in (.0400, .0320, .0240): a.torno([(y - .0010, .0140), (y - .0010, .0170, .0006), (y + .0010, .0170, .0006), (y + .0010, .0140)], 'baquelita', c=(0, 0, -.1230), eje='y', seg=28, cerrado=True)
    a.cil((0, .0700, -.1230), .0140, .0060, 'cromo', eje='y', seg=28)
    # --- cargador largo ---
    a.placa([g(-.1600, -.0125, .002), g(-.1600, .0125, .002), g(.0480, .0125, .002), g(.0480, -.0125, .002)], .0150, 'acero', 'cargador', bisel=.0014)
    for q in (-1, 1):
        for i in range(6): z, y = g(-.0830 - i * .0118, 0); a.solido(circ(z, y, .0034, 16), .0068, .0078, 'yema', 'cargador', bisel=.0006).escala(x=q)
    a.placa([g(-.1680, -.0165, .003), g(-.1680, .0175, .003), g(-.1580, .0175, .002), g(-.1580, -.0165, .002)], .0220, 'laton', 'cargador', bisel=.0016); z, y = g(.0530, 0); bala(a, (0, y, z), .0044, .024)
    # --- culata de alambre, plegada al costado ---
    a.barre([(.0190, .0980, .0560), (.0195, .1000, .1000), (.0195, .0990, .1900), (.0100, .0980, .2150), (.0060, .0800, .2180), (.0060, .0400, .2180), (.0100, .0300, .2150), (.0195, .0420, .1800), (.0195, .0660, .1000), (.0190, .0720, .0560)], circ(0, 0, .0034, 12), 'cromo', suave=5); a.placa([(.2130, .0280, .006), (.2130, .1000, .006), (.2240, .1000, .006), (.2240, .0280, .006)], .0220, 'goma', bisel=.0026, x=.0060)
    a.caja((.0170, .0850, .0520), (.0080, .0380, .0140), 'acero', bisel=.0020, r=.004)
    # --- miras ---
    a.placa([(.0480, .1090), (.0200, .1110), (.0260, .1240, .003), (.0420, .1240, .003)], .0090, 'cromo', bisel=.0012); a.solido(huevo(0, .1330, .0094, 1.1, n=30), .0310, .0355, 'cromo', eje='z', bisel=.0009, huecos=[huevo(0, .1335, .0064, 1.1, n=30)])
    a.placa([(-.1080, .1050), (-.1380, .0990), (-.1360, .1270, .002), (-.1300, .1270, .002)], .0036, 'crema', bisel=.0010); a.bola((0, .1335, -.1330), .0026, 'yema', seg=14); a.cil((0, .1290, -.1330), .0013, .0060, 'acero', eje='y', seg=8)
    a.punto('boca', 0, YC, -.2230); a.punto('expulsa', .020, .0930, -.030); a.punto('mira', 0, .1335, .0332); a.punto('guion', 0, .1335, -.1330); a.extra['recorrido'] = .034
    return a

if __name__ == '__main__': corre('merengue', disena)
