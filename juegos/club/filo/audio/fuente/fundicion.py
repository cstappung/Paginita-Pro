"""Los efectos de La Fundición (10.000 a 15.000 m). Los usa efectos.py: python efectos.py fundicion

La nave entera es un tambor: el martinete del tiempo 1 y el del 3 marcan el compás
desde el fondo, sin tapar la canción, y cada máquina cae encima de su tiempo. Fierro
pesado, vapor y fuego; nada agudo ni de juego de fichas.
"""
import numpy as np
from sinte import SR, cae, filtro, ruido, satura, taiko


def arma(X):
    suma, FM, ML, modos, chispazo, az, pronto, PANEL, _lazo = (X[k] for k in 'suma FM ML modos chispazo az pronto PANEL _lazo'.split())
    MACIZO = ((1, 1, .42), (1.47, .6, .3), (2.09, .45, .2), (2.9, .2, .1))
    YUNQUE = ((1, .7, .5), (2.32, .8, .34), (3.9, .4, .2), (5.7, .15, .1))

    def vapor(largo, f=2100, sube=.02, d=.22):
        n = int(largo * SR)
        t = np.arange(n) / SR
        return filtro(ruido(n), f, .6, 'banda') * 2.4 * np.minimum(1, t / sube) * np.exp(-t / d)

    def fuego(largo, f0=700, f1=240, sube=.03, d=.3):
        n = int(largo * SR)
        t = np.arange(n) / SR
        tir = np.interp(np.arange(n), np.arange(0, n + 700, 700), az_n(n // 700 + 2))
        return satura((filtro(ruido(n), f1 + (f0 - f1) * np.exp(-t / .12), .8) * 4 + filtro(ruido(n), 90, 1) * 2.5 + filtro(ruido(n), 1000, .6, 'banda') * 1.9) * tir * np.minimum(1, t / sube) * np.exp(-t / d), 1.5)

    def az_n(k):
        return np.array([az(.55, 1.3) for _ in range(k)])

    def martinete(f, peso):    # lejos, al fondo de la nave: baja, pega y retumba
        return suma(1.0, (0, taiko(f, .8, 1.1 * peso, .1), 1), (0, pronto(FM('cinematic-hits/cinematic-slam-big', 0, .9, tono_=.8), .001), .5 * peso), (0, modos(f * 2.6, .7, MACIZO), .32), (.0, filtro(pronto(ML('Effects/Impacts/Metal-Hit', tono_=.4), .001), 900), .4))

    def yunquito(k):           # el martillo chico contra el yunque, apagado por la distancia
        return suma(.5, (0, filtro(modos((392, 440)[k], .5, YUNQUE, .8), 1900), .7), (0, taiko(160, .2, .7, .5), .35))

    def prensa():
        return suma(1.3, (0, pronto(FM('cinematic-hits/cinematic-slam-massive', 0, 1.2, tono_=1.1), .001), .9), (0, pronto(ML('Effects/Doors/Door-Metal-Slam', tono_=.5), .001), .8), (0, taiko(48, .9, 1.2), .8), (0, modos(98, .8, MACIZO), .5), (.09, vapor(1.0, 1700, .03, .3), .5))

    def placa():               # la plancha encaja: dos ganchos y chapa
        return suma(.5, (0, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.6), .001), .9), (.02, modos(150, .4, MACIZO), .5), (.05, pronto(FM('mechanical/mechanical-lock-heavy', .25, .5, tono_=.7), .001), .5))

    def tirita():              # la plancha que ya se va: fierro suelto
        return suma(.5, *((k * .055 + az(0, .012), modos(az(170, 330), .16, PANEL), az(.4, .8) * (1 - k * .07)) for k in range(8)))

    def yunque():
        return suma(1.4, (0, pronto(FM('cinematic-hits/cinematic-slam-massive', 0, 1.3, tono_=.95), .001), 1), (0, pronto(FM('impacts/impact-deep-hard', tono_=.62), .001), .9), (0, modos(262, 1.0, YUNQUE, .8), .5), (0, taiko(43, 1, 1.2), .8), (.03, vapor(.9, 420, .05, .35), 1.1))

    def alza():                # junta aire y salta
        return suma(.6, (0, vapor(.5, 900, .16, .3), .9), (.0, FM('whooshes/whoosh-fast-medium', tono_=.55), .8), (.0, modos(118, .4, MACIZO), .3))

    def caldera():             # la puerta se abre: el fierro y la bocanada para adentro
        n = int(.62 * SR)
        u = np.arange(n) / n
        aire = filtro(ruido(n), 240 + 900 * u ** 1.6, 1, 'banda') * 4 * (.25 + .75 * u) * np.minimum(1, (1 - u) * 9)
        return suma(.8, (0, pronto(ML('Effects/Doors/Door-Metal-Slam', tono_=.75), .001), .7), (0, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.7), .001), .8), (.04, aire, .9), (.02, modos(196, .4, MACIZO), .35))

    def llama():
        return suma(1.0, (0, fuego(.95, 1100, 260, .015, .3), 1), (0, taiko(62, .5, .9, .1), .7), (0, chispazo(.5, 2200), .2))

    def quemador():            # la parrilla del piso
        return suma(.9, (0, fuego(.85, 700, 200, .05, .32), 1), (0, vapor(.4, 1300, .02, .1), .4))

    def barra():               # los rodillos escupen la barra al rojo
        return suma(.9, (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.62), .001), 1.2), (0, pronto(FM('impacts/impact-medium-soft', tono_=.6), .001), .8), (.0, modos(174, .8, MACIZO), .6), (.04, FM('whooshes/whoosh-slow-medium', tono_=.6), .8), (.03, vapor(.7, 1500, .05, .3), .5))

    def funde():               # una máquina partida se vacía
        return suma(1.4, (0, pronto(FM('cinematic-hits/cinematic-slam-big', 0, .9, tono_=.9), .001), .7), (.03, fuego(1.2, 600, 200, .03, .42), .8), (.06, vapor(1.2, 1500, .06, .4), .6), *((.12 + .07 * k + az(0, .05), modos(az(130, 420), .35, PANEL), az(.3, .7)) for k in range(9)), (0, chispazo(.7, 2300), .25))

    def horno():               # lazo: el lago respira y los hornos soplan
        n = int(4.25 * SR)
        t = np.arange(n) / SR
        w = np.interp(np.arange(n), np.arange(0, n + 9000, 9000), az_n(n // 9000 + 2))
        y = filtro(ruido(n), 120, .9) * 6 * w + filtro(ruido(n), 520, .7, 'banda') * .5
        for _ in range(26):    # burbujas gordas
            m = int(az(.07, .18) * SR)
            i = int(az(0, n - m - 1))
            f = az(60, 130)
            y[i:i + m] += np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.arange(m) / m)) / SR) * np.hanning(m) * az(.3, 1.1)
        return _lazo(y + .0 * t)

    return dict(martinete1=(lambda: martinete(52, 1), -17), martinete2=(lambda: martinete(66, .7), -20), yunquito1=(lambda: yunquito(0), -27), yunquito2=(lambda: yunquito(1), -28), prensa=(prensa, -12), placa=(placa, -20), tirita=(tirita, -21),
                yunque=(yunque, -10), alza=(alza, -17), caldera=(caldera, -14), llama=(llama, -11), quemador=(quemador, -16), barra=(barra, -13), funde=(funde, -11), horno=(horno, -22))
