"""Los efectos de La Penumbra (zona de 15.000 a 20.000 m): python penumbra.py

Un barrio sin luz se juega también de oído, así que cada rival tiene su timbre:
la sombra es aliento, el búho es fierro viejo que gira y el farsante es madera
de teatro (los palos que se golpean antes de que salga el actor).
"""
import sys
from pathlib import Path

import numpy as np

import efectos
from efectos import ACERO, FM, LA, ML, PANEL, RE, _grunte, _lazo, az, chispazo, filo_aire, modos, pronto, suma
from sinte import SR, cae, filtro, madera, ruido, satura, shamisen, taiko


def rampa(largo):
    n = int(largo * SR)
    return n, np.arange(n) / n


def aliento(largo, f0, f1, forma, q=1.1):
    """Aire que pasa por una garganta: ruido con dos huecos que se mueven juntos."""
    n, u = rampa(largo)
    f = f0 + (f1 - f0) * u
    r = ruido(n)
    return (filtro(r, f, q, 'banda') + .6 * filtro(r, f * 2.3, q * 1.4, 'banda')) * 4 * forma(u)


def humo(k):                  # el filo pasa de largo: aire blando que se cierra, nada que golpee
    return suma(.5, (0, aliento(.42, 520 - 60 * k, 170, lambda u: np.minimum(1, u * 18) * (1 - u) ** 1.8), 1), (.0, FM('foley/foley-fabric-slide', tono_=.55 + .06 * k), .35), (.04, FM('whooshes/whoosh-slow-medium', .05, .4, tono_=.62), .35))


def avisa_sombra():           # toma aire para saltar: .52 s que suben y se cortan
    y = aliento(.52, 230, 880, lambda u: .12 + .88 * u ** 1.7, 1.5)
    n, u = rampa(.52)
    return suma(.54, (0, y * (1 + .35 * np.sin(2 * np.pi * np.cumsum(14 + 22 * u) / SR)), 1), (0, _grunte(.52, 58, 92, 3) * (.2 + .8 * u), .35))


def salta_sombra():
    return suma(.5, (0, aliento(.38, 900, 260, lambda u: np.minimum(1, u * 60) * (1 - u) ** 1.3), 1), (0, FM('whooshes/whoosh-fast-medium', tono_=.55), .7), (0, FM('foley/foley-fabric-slide', tono_=.7), .3))


def encandila():              # la luz la quema: siseo, quejido que se va para atrás y una cuerda que dice «ahora»
    n, u = rampa(.5)
    sis = filtro(ruido(n), 2600 - 1300 * u, .9, 'banda') * 2.2 * np.minimum(1, u * 80) * (1 - u) ** 2
    return suma(.8, (0, sis, .7), (0, aliento(.55, 700, 240, lambda v: np.minimum(1, v * 30) * (1 - v) ** 1.4, 2.2), .8), (0, shamisen(LA / 2, .6, .9, .45), .8), (0, taiko(RE / 2, .4, .8, .3), .5))


def destello():               # el destello del impulso: bocanada eléctrica, honda
    n, u = rampa(.3)
    return suma(.42, (0, filtro(ruido(n), 1500 * (1 - u) ** 2 + 160, .8) * 3 * np.minimum(1, u * 60) * (1 - u) ** 2.2, 1), (0, pronto(ML('Effects/Interior/Spark-Zap-Short', tono_=.5), .001), .28), (0, taiko(66, .3, .7, .3), .4))


def tablero():                # la palanca grande y la cuadra que prende, farol por farol, alejándose
    def farol(k):
        t = np.arange(int(.5 * SR)) / SR
        z = filtro(np.sign(np.sin(2 * np.pi * 100 * t)), 420, .8) * np.minimum(1, t / .02) * np.exp(-t / .14)
        return suma(.6, (0, pronto(FM('mechanical/mechanical-lock-heavy', .25, .5, tono_=.62 + .04 * k), .001), 1), (0, z, .35), (0, modos(210 + 35 * k, .3, PANEL), .4))
    filas = [(.26 + .135 * k, farol(k), .95 * .8 ** k) for k in range(6)]
    return suma(1.9, (0, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.6), .001), 1), (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.6), .001), .5), (.03, chispazo(.6), .5), (.03, pronto(ML('Effects/Interior/Spark-Zap-Short', tono_=.6), .001), .5), (.24, taiko(RE / 4, 1.1, 1.1), .9), *filas)


def te_ve():                  # el búho te encontró: dos trinquetes secos y el foco que se clava
    return suma(.5, (0, pronto(FM('mechanical/mechanical-lock-heavy', .25, .45, tono_=.95), .001), .8), (.085, pronto(FM('mechanical/mechanical-lock-heavy', .25, .5, tono_=.72), .001), 1), (.085, modos(330, .35, PANEL), .7), (.09, taiko(82, .35, .9, .3), .5))


def avisa_buho():             # va a pegar con el foco: engranaje que se da cuerda
    n, u = rampa(.66)
    y = np.zeros(n)
    t = 0.0
    while t < .62:
        g = modos(az(300, 340) * (1 + t * .5), .05, PANEL)
        i = int(t * SR)
        y[i:i + g.size] += g[:n - i] * (.4 + t)
        t += .075 - .06 * t
    chirria = filtro(np.sin(2 * np.pi * np.cumsum(170 + 130 * u + 5 * np.sin(u * 90)) / SR) + .5 * ruido(n) * .3, 900, .9) * u ** 1.4
    return suma(.68, (0, y, 1.2), (0, satura(chirria, 2), .4), (0, filtro(ruido(n), 200 + 500 * u ** 2, 1, 'banda') * 2 * u ** 2, .5))


def foco():                   # lazo: el foco encendido. Transformador viejo y el motor que lo gira
    n = int(1.25 * SR)
    t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * t + a * 9) for f, a in ((100, 1), (200, .5), (300, .35), (400, .12), (600, .07)))
    r = _lazo(np.stack([filtro(ruido(n + SR // 4), 340, 1.6, 'banda')] * 2), .25)[0][:n] * 1.2
    return y * (1 + .12 * np.sin(2 * np.pi * 8 * t)) * .5 + np.pad(r, (0, n - r.size))


def farol():                  # lazo: un farol que aguantó prendido; una polilla golpea el vidrio
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    y = filtro(np.sign(np.sin(2 * np.pi * 50 * t)), 520, .8) * .25 + np.sin(2 * np.pi * 100 * t) * .3
    for i in (.21, .27, .36, .93, 1.02, 1.31):
        g = modos(az(900, 1300), .05, PANEL) * az(.15, .4)
        a = int(i * SR)
        y[a:a + g.size] += g[:n - a]
    return y


def palos(*veces):            # los palos del teatro
    return suma(max(veces) + .4, *[(v, madera(560 + 25 * (i % 2), .16), .7 + .3 * i / len(veces)) for i, v in enumerate(veces)], *[(v, modos(570, .09, ACERO[:2]), .08) for v in veces])


def parte():                  # con luz son tres: palos cada vez más juntos y tela que se abre
    return suma(.8, (0, palos(0, .14, .24, .31, .36, .40), 1), (.05, FM('foley/foley-fabric-slide', tono_=.8), .5), (.30, filo_aire(.3, 300, 900, .5), .4))


def junta():
    return suma(.45, (0, aliento(.3, 300, 800, lambda u: u ** 2), .7), (.28, palos(0), 1))


def copia():                  # era de papel: se raja y suelta aire
    n, u = rampa(.22)
    raja = filtro(ruido(n), 1700 - 700 * u, .8, 'banda') * (np.abs(np.interp(np.arange(n), np.arange(0, n + 300, 300), np.abs(np.random.default_rng(4).normal(0, 1, len(range(0, n + 300, 300))))))) * (1 - u)
    return suma(.45, (0, raja, 1.4), (0, pronto(FM('impacts/impact-medium-soft', tono_=.9), .001), .5), (.02, FM('foley/foley-fabric-touch', tono_=1.1), .6), (.02, aliento(.3, 420, 200, lambda v: (1 - v) ** 2), .4))


def esquiva():                # se corre de lado: tela y un paso de madera
    return suma(.36, (0, FM('foley/foley-fabric-slide', tono_=1.05), .9), (0, filo_aire(.22, 420, 1000, .35), .6), (.13, madera(330, .1), .5))


def avisa_farsante():         # .58 s: los palos se aprietan y rematan en el tajo
    return suma(.58, (0, palos(0, .17, .30, .39, .455, .505), .9), (0, filtro(ruido(int(.56 * SR)), 260 + 600 * np.linspace(0, 1, int(.56 * SR)) ** 2, 1.2, 'banda') * 2.4 * np.linspace(0, 1, int(.56 * SR)) ** 2, .5))


def viento():                 # lazo: no llueve; viento entre los cables y una lata lejos
    n = int(6 * SR)
    m = n + SR
    t = np.arange(m) / SR
    f = 330 + 90 * np.sin(2 * np.pi * t / 6) + 40 * np.sin(2 * np.pi * t / 2 + 1)
    y = filtro(ruido(m), f, 5, 'banda') * 1.6 * (.6 + .4 * np.sin(2 * np.pi * t / 3 + 2)) + filtro(ruido(m), 160, .8) * 3
    y = _lazo(np.stack([y, y]), 1.0)[0][:n]
    for a, fr in ((1.1, 420), (1.32, 395), (4.2, 440)):
        g = modos(fr, .4, PANEL) * .25
        i = int(a * SR)
        y[i:i + g.size] += filtro(g, 900, .7)[:n - i]
    return y


CLAVES = dict(humo1=(lambda: humo(0), -21), humo2=(lambda: humo(1), -21), avisaSombra=(avisa_sombra, -17), saltaSombra1=(salta_sombra, -16), encandila=(encandila, -13), destello=(destello, -22), tablero=(tablero, -10), teVe=(te_ve, -15), avisaBuho=(avisa_buho, -18),
              parte=(parte, -15), junta=(junta, -20), copia=(copia, -16), esquiva=(esquiva, -18), avisaFarsante=(avisa_farsante, -16), penFoco=(foco, -22), penFarol=(farol, -25), penViento=(viento, -26))

if __name__ == '__main__':
    tmp = '/tmp/filo'
    Path(tmp).mkdir(exist_ok=True)
    efectos.PISTOLA.update(CLAVES)
    efectos.LAZOS = efectos.LAZOS + ('penFoco', 'penFarol', 'penViento')
    print('penumbra', round(efectos.tira(tmp, 'penumbra', CLAVES), 1), 's')
