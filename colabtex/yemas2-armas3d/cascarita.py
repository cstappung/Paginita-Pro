"""La Cascarita: pistola compacta de corredera, cachas de cáscara crema con su
huevo de latón y tres ventanas ovaladas que dejan ver el cañón."""
from taller import *

R = .298; C, S = math.cos(R), math.sin(R)
g = lambda s, f, *r: (-s * S - f * C, s * C - f * S, *r)      # del mango (subir, adelante) a (z, y)
YC = .0862                                                    # altura del cañón


def disena():
    a = Arma('cascarita')
    a.hueso('corredera'); a.hueso('gatillo', (0, .0535, -.0445)); a.hueso('martillo', (0, .0655, .0365)); a.hueso('cargador', suelto=True); a.hueso('bala', padre='cargador', suelto=True)
    # --- armazón ---
    a.placa([(-.134, .0535, .004), (-.134, .0690, .001), (.040, .0690, .001), (.0520, .0668, .002), (.0490, .0595, .004), (.030, .0535, .014), (.0125, .0460, .004), (-.030, .0400, .004), (-.050, .0475, .004), (-.082, .0475, .006), (-.094, .0535, .004)], .0246, 'pavon', bisel=.0011)
    a.placa([g(-.0665, -.0215, .003), g(-.0665, .0200, .003), g(-.040, .0198, .03), g(-.012, .0212, .03), g(.020, .0192, .02), g(.046, .021, .003), g(.0535, -.0270, .004), g(.030, -.0215, .02), g(-.004, -.0240, .03), g(-.045, -.0212, .03)], .0205, 'pavon', bisel=.0022, pasos=3)
    # estrías del frente del mango
    for i in range(9 if LOD.fino else 0): s = -.050 + i * .0068; z, y = g(s, .0201 if i > 3 else .0196); a.solido(rect(-.0019, -.0011, .0019, .0011, .0009), -.0074, .0074, 'pavon', bisel=.0004, pasos=1).chica().gira('x', -math.degrees(R)).mueve(0, y, z)
    # guardamonte
    a.placa([(-.022, .052, .006), (-.0265, .026, .012), (-.040, .0175, .010), (-.066, .0168, .009), (-.0815, .0300, .012), (-.0865, .0520, .003)], .0098, 'pavon', bisel=.0016, pasos=3, huecos=[[(-.0275, .049, .003), (-.0315, .0285, .010), (-.0425, .0215, .008), (-.064, .0208, .007), (-.0765, .0320, .010), (-.0795, .049, .003)]])
    # riel del frente
    for i in range(3): a.caja((0, .0528, -.102 - i * .0105), (.0216, .0030, .0058), 'pavon', bisel=.0006)
    # --- cachas de cáscara ---
    cacha = [g(-.0560, -.0165, .005), g(-.0560, .0160, .005), g(-.030, .0152, .03), g(-.010, .0166, .03), g(.018, .0148, .02), g(.0335, .0150, .006), g(.0370, -.0140, .007), g(.022, -.0165, .015), g(-.004, -.0195, .03), g(-.040, -.0172, .03)]
    for q in (-1, 1):
        z, y = g(-.010, -.0015); p = a.solido(cacha, 0, .0058, 'cascara', bisel=.0040, pasos=4, paso=12); p.escala(x=q).mueve(q * .0098)
        a.solido(huevo(z, y, .0072, giro_=R), 0, .0012, 'laton', bisel=.0005).escala(x=q).mueve(q * .0152); a.solido(huevo(z, y, .0046, giro_=R), 0, .0010, 'cascara', bisel=.0005).escala(x=q).mueve(q * .0159)
        for s, f in ((-.047, -.003), (.0265, .0035)): z, y = g(s, f); a.tornillo((q * .0154, y, z), .0030, q, 'laton', ang=40 + s * 900)
    # --- corredera ---
    sec = [(-.0133, .0695, .0006), (.0133, .0695, .0006), (.0133, .0920, .003), (.0092, .1008, .003), (-.0092, .1008, .003), (-.0133, .0920, .003)]
    cor = a.barra(sec, .0440, -.1400, 'pavon', 'corredera', bisel=.0012)
    punta = a.barra([(-.0133, .0695, .0006), (.0133, .0695, .0006), (.0133, .0920, .003), (.0092, .1008, .003), (-.0092, .1008, .003), (-.0133, .0920, .003)], -.1398, -.1455, 'pavon', 'corredera', bisel=.0030, pasos=3)
    cortes = [a.cil((0, YC, -.140), .0083, .03, 'pavon', bisel=0, seg=28),                                              # por donde asoma el cañón
              a.caja((.012, .0935, -.0245), (.030, .0215, .0345), 'pavon', bisel=0, r=.0025),                              # ventana de expulsión
              a.caja((0, .0790, -.040), (.0168, .0300, .190), 'pavon', bisel=0)]                                         # hueco por dentro
    if LOD.fino: cortes[2].v[:, 1] = np.clip(cortes[2].v[:, 1], .060, .0800)
    for z in (-.066, -.087, -.108): cortes.append(a.solido(huevo(z, .0880, .0052, 1.45, giro_=math.pi / 2), -.03, .03, 'pavon', eje='x', bisel=0))
    if LOD.fino:
        for i in range(8):                                                                                              # estrías para tirar de ella
            for q in (-1, 1): cortes.append(a.caja((q * .0145, .0835, .0055 + i * .0043), (.0040, .0210, .0019), 'pavon', bisel=0).gira('x', 12, (0, .0835, .0055 + i * .0043)))
            for q in (-1, 1): i < 4 and cortes.append(a.caja((q * .0145, .0790, -.1200 - i * .0043), (.0036, .0110, .0019), 'pavon', bisel=0).gira('x', 12, (0, .0790, -.1200 - i * .0043)))
    for q in (-1, 1): cortes.append(a.caja((q * .0141, .0742, -.045), (.0026, .0011, .135), 'pavon', bisel=0))                # línea a lo largo
    a.corta([cor, punta], *cortes, bisel=.00045)
    # cañón, recámara y resorte
    a.cano(YC, .0074, .0046, .010, -.1472, 'acero', bisel=.0010); a.caja((0, .0872, -.0255), (.0178, .0180, .0370), 'acero', bisel=.0014, r=.001); a.torno([(-.1420, .0074), (-.1420, .0081, .0006), (-.1452, .0081, .0008), (-.1452, .0074)], 'laton', c=(0, YC, 0))
    a.cil((0, .0748, -.092), .0036, .098, 'acero', seg=14); a.resorte((0, .0748, -.092), .0046, .0007, .096, 17, 'laton')
    a.caja((.0098, .0945, -.0035), (.0060, .0040, .0140), 'acero', 'corredera', bisel=.0006)                               # extractor
    # miras: tres puntos de yema
    al = a.solido([(-.0098, .1000), (.0098, .1000), (.0088, .1078, .001), (.0021, .1078, .0003), (.0021, .1040, .0003), (-.0021, .1040, .0003), (-.0021, .1078, .0003), (-.0088, .1078, .001)], .0265, .0375, 'pavon', 'corredera', 'z', bisel=.0005)
    for q in (-1, 1): a.cil((q * .0052, .1052, .0377), .00125, .0008, 'yema', 'corredera', bisel=.0002, seg=14).chica()
    a.placa([(-.1360, .1000), (-.1235, .1000), (-.1265, .1076, .0008), (-.1330, .1076, .0008)], .0034, 'pavon', 'corredera', bisel=.0004); a.cil((0, .1058, -.1258), .00115, .0012, 'yema', 'corredera', bisel=.0002, seg=14).gira('x', 20, (0, .1058, -.1262))
    # martillo de aro, gatillo, palancas y pasadores
    a.placa([(.0360, .0660, .002), (.0420, .0660, .003), (.0490, .0770, .003), (.0545, .0860, .0035), (.0480, .0900, .0035), (.0420, .0815, .004), (.0370, .0750, .003)], .0072, 'acero', 'martillo', bisel=.0008, huecos=[circ(.0480, .0833, .0021, 14)])
    a.placa([(-.0400, .0545, .001), (-.0495, .0545, .001), (-.0515, .0460, .006), (-.0508, .0370, .008), (-.0560, .0275, .0015), (-.0530, .0262, .0012), (-.0465, .0345, .008), (-.0448, .0450, .006)], .0072, 'laton', 'gatillo', bisel=.0014, pasos=3)
    a.placa([(-.0290, .0600, .002), (.0060, .0600, .002), (.0085, .0665, .002), (-.0060, .0665, .003), (-.0100, .0640, .003), (-.0290, .0640, .002)], .0024, 'acero', x=-.0133, bisel=.0006)      # retén
    for i in range(5 if LOD.fino else 0): a.caja((-.0147, .0634, -.0025 + i * .0021), (.0012, .0040, .0010), 'acero', bisel=.0003).chica()
    a.cil((-.0133, .0625, .0280), .0042, .0028, 'acero', eje='x', seg=20); a.placa([(.0280, .0600, .002), (.0280, .0650, .002), (.0135, .0668, .0018), (.0135, .0628, .0018)], .0022, 'acero', x=-.0141, bisel=.0006)  # seguro
    a.cil((-.0128, .0395, -.0215), .0040, .0040, 'laton', eje='x', seg=20, bisel=.0009)                                   # suelta el cargador
    for z, y, r in ((-.0445, .0575, .0021), (-.0690, .0600, .0026), (.0145, .0555, .0021), (.0385, .0635, .0019)):
        for q in (-1, 1): a.cil((q * .0123, y, z), r, .0014, 'acero', eje='x', seg=14, bisel=.0004).chica()
    # --- cargador ---
    cu = a.placa([g(-.0675, -.0150, .002), g(-.0675, .0150, .002), g(.0430, .0150, .002), g(.0400, -.0150, .002)], .0140, 'acero', 'cargador', bisel=.0016)
    a.placa([g(-.0745, -.0225, .002), g(-.0745, .0215, .003), g(-.0665, .0215, .001), g(-.0665, -.0225, .001)], .0232, 'pavon', 'cargador', bisel=.0014)
    for i in range(6 if LOD.fino else 0): z, y = g(-.044 + i * .0125, -.004); [a.cil((q * .0070, y, z), .0019, .0006, 'interior', 'cargador', 'x', seg=12, bisel=.0001).chica() for q in (-1, 1)]
    z, y = g(.0465, .0005); b = a.torno([(-.0155, 0), (-.0155, .0050, .0005), (.0010, .0050, .0003), (.0030, .0048), (.0085, .0036, .004), (.0112, 0)], 'laton', 'bala', eje='z', seg=20); b.gira('y', 180).mueve(0, y, z)
    a.texto('CASCARITA', (-.0134, .0850, -.0260), .0056, 'acero', 'corredera', -1)
    a.punto('boca', 0, YC, -.148); a.punto('expulsa', .012, .094, -.022); a.punto('mira', 0, .1058, .037); a.punto('guion', 0, .1058, -.130); a.punto('gatillo', 0, .034, -.053); a.punto('eje', 0, C, -S)
    a.extra['recorrido'] = .034
    return a

if __name__ == '__main__': corre('cascarita', disena)
