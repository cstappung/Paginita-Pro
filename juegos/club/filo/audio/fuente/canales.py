"""Los efectos de Los Canales (5.000 a 10.000 m). Los usa efectos.py: python efectos.py canales

Todo es agua, soga y fierro viejo: la cuerda cruje y tira, el buzo revienta la
superficie, la libélula zumba grave y su rayo es un trueno chico. Nada agudo.
"""
import numpy as np
from sinte import SR, cae, filtro, ruido, satura, taiko


def arma(X):
    suma, FM, ML, modos, chispazo, chapoteo, gotas, az, pronto, PANEL, _lazo = (X[k] for k in 'suma FM ML modos chispazo chapoteo gotas az pronto PANEL _lazo'.split())
    ARO = ((1, 1, .5), (1.58, .7, .34), (2.24, .5, .22), (3.1, .2, .1))
    CASCO = ((1, 1, .3), (1.8, .6, .22), (2.7, .35, .12))

    def agua(largo, f0, f1, d, sube=.006):       # una masa de agua que se abre y cae
        n = int(largo * SR)
        t = np.arange(n) / SR
        w = np.interp(np.arange(n), np.arange(0, n + 500, 500), np.array([az(.55, 1.35) for _ in range(n // 500 + 2)]))
        return satura((filtro(ruido(n), f1 + (f0 - f1) * np.exp(-t / .16), .8) * 3.6 + filtro(ruido(n), 130, 1) * 3) * w * np.minimum(1, t / sube) * np.exp(-t / d), 1.3)

    def soga(largo, f, sube):                    # fibras que se tensan, a tironcitos
        n = int(largo * SR)
        y = np.zeros(n)
        i = 0
        while i < n:
            u = i / n
            m = int(az(.006, .016) * SR)
            g = filtro(ruido(m), f * (1 + sube * u) * az(.85, 1.2), 3, 'banda') * 5 * np.hanning(m) * az(.4, 1)
            y[i:i + m] += g[:max(0, n - i)]
            i += int(az(.006, .02) * SR)
        return y * np.sin(np.linspace(0.15, np.pi, n)) ** .6

    def burbujas(largo, cuantas, f=(70, 210)):
        n = int(largo * SR)
        y = np.zeros(n)
        for _ in range(cuantas):
            m = int(az(.05, .14) * SR)
            i = int(az(0, n - m - 1))
            y[i:i + m] += np.sin(2 * np.pi * np.cumsum(az(*f) * (1 + .9 * np.arange(m) / m)) / SR) * np.hanning(m) * az(.3, 1)
        return y

    def engancha(k):           # el garfio muerde la argolla y la cuerda recibe el peso
        return suma(.8, (0, FM('whooshes/whoosh-fast-medium', .04, .3, tono_=.75), .5), (.07, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.7 + .06 * k), .001), .7), (.07, modos((236, 262)[k], .5, ARO), .55), (.07, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.75), .001), .8), (.12, soga(.42, 520, .5), .9), (.09, taiko(74, .4, .8, .2), .6))

    def suelta():
        return suma(.6, (0, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.95), .001), .5), (.0, FM('whooshes/whoosh-slow-medium', .05, tono_=.7), .9), (.02, soga(.16, 700, -.4), .5))

    def asoma():               # el buzo revienta la superficie
        return suma(1.3, (0, taiko(56, .6, 1.0, .1), .8), (0, agua(1.2, 1900, 420, .34), 1), (.05, burbujas(.6, 16), .8), (.25, gotas(.9, 26, .1, (380, 1200)), .5), (.03, modos(128, .5, CASCO), .3))

    def arma_arpon():          # el resorte se carga: es el aviso
        return suma(.7, (0, pronto(FM('mechanical/mechanical-lock-heavy', tono_=.7), .001), .9), (.12, soga(.4, 380, .9), .8), (.42, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.62), .001), 1), (.1, modos(165, .5, CASCO), .35))

    def lanza():
        return suma(.9, (0, pronto(FM('impacts/impact-deep-hard', 0, .5, tono_=1.1), .001), .9), (0, pronto(FM('mechanical/mechanical-lock-heavy', .2, .5, tono_=.55), .001), .8), (.0, FM('whooshes/whoosh-fast-hard', tono_=.6), .9), (.04, soga(.5, 900, -.5), .6), (0, agua(.4, 1200, 500, .1), .4))

    def arpon():               # se clava, y la cuerda queda tirante
        return suma(1.0, (0, pronto(FM('impacts/impact-deep-hard', tono_=.8), .001), 1), (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.55), .001), .6), (.03, soga(.9, 300, .8), 1), (0, taiko(62, .5, 1, .3), .7))

    def arranca():             # sale volando del agua
        return suma(1.2, (0, pronto(FM('cinematic-hits/cinematic-slam-big', 0, .7, tono_=1.1), .001), .6), (0, agua(1.1, 2100, 460, .3), 1), (.0, FM('whooshes/whoosh-slow-hard', tono_=.62), .9), (.02, soga(.3, 600, 1), .7), (.4, gotas(.7, 20, .1, (380, 1200)), .5))

    def cayo():                # escafandra contra hormigón
        return suma(1.1, (0, pronto(FM('cinematic-hits/cinematic-slam-big', 0, .9, tono_=.95), .001), .9), (0, modos(118, .6, CASCO), .7), (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.42), .001), .7), (.01, chapoteo(.5, 1.3, 1200), .7), (.16, modos(150, .3, CASCO), .3), (.05, soga(.3, 300, 0), .3))

    def zambullida():          # al canal: el golpe y después todo queda tapado
        return suma(1.7, (0, taiko(48, .7, 1.2, .1), .9), (0, agua(1.5, 1700, 260, .36), 1.1), (.22, filtro(agua(1.3, 420, 160, .6, .12), 320), 1), (.25, burbujas(1.3, 34, (60, 170)), 1))

    def barca():               # madera hueca que recibe el pie y cruje
        return suma(.8, (0, pronto(FM('impacts/impact-medium-soft', tono_=.62), .001), .9), (0, modos(98, .35, CASCO), .8), (.05, soga(.5, 210, .4), .9), (.03, agua(.6, 900, 300, .16, .03), .7))

    def carga():               # la libélula junta corriente: un zumbido que se aprieta
        n = int(.75 * SR)
        u = np.arange(n) / n
        f = 58 + 52 * u ** 2
        x = np.sin(2 * np.pi * np.cumsum(f) / SR)
        z = satura(x * (1.5 + 3 * u), 2.5) * (.4 + .6 * np.abs(np.sin(2 * np.pi * np.cumsum(17 + 24 * u) / SR)))
        return suma(.8, (0, filtro(z, 900 + 1500 * u, .9) * np.minimum(1, u * 8) * (1 - u ** 14), 1), (.05, chispazo(.6, 1500), .3), (0, modos(233, .7, PANEL) * np.linspace(.2, 1, int(.7 * SR)), .5))

    def fija():                # ya no se mueve: el golpecito que dice «sal»
        return suma(.4, (0, taiko(88, .3, 1.1, .3), 1), (0, modos(294, .25, PANEL), .8), (0, chispazo(.25, 1700), .6))

    def rayo():
        n = int(.5 * SR)
        t = np.arange(n) / SR
        lat = filtro(ruido(n), 1500, .7) * 4 * np.exp(-t / .035) + filtro(ruido(n), 260, 1) * 6 * np.exp(-t / .16)
        return suma(1.5, (0, satura(lat, 1.6), 1), (0, pronto(FM('cinematic-hits/cinematic-slam-massive', 0, 1.3, tono_=1.05), .001), .8), (.02, ML('Effects/Weather/Thunder-Mid-Crack-Rumble', 0, 1.4, tono_=.95), .7), (.01, chispazo(.5, 1800), .35), (.03, agua(.7, 1100, 400, .2), .4))

    def infla():               # la raya se arquea: agua que se junta debajo
        n = int(.85 * SR)
        u = np.arange(n) / n
        return suma(.9, (0, filtro(ruido(n), 260 + 700 * u ** 1.7, 1, 'banda') * 5 * u * np.minimum(1, (1 - u) * 14), 1), (0, np.sin(2 * np.pi * np.cumsum(44 + 40 * u) / SR) * u * np.minimum(1, (1 - u) * 14), .8), (.1, burbujas(.7, 12), .5))

    def onda():
        return suma(1.4, (0, taiko(46, .9, 1.3), .7), (0, pronto(FM('cinematic-hits/cinematic-slam-big', 0, 1, tono_=.95), .001), .7), (.02, agua(1.2, 1500, 420, .42, .05), 1.7), (0, chispazo(.6, 1500), .25))

    def vuelo():               # lazo: el aleteo de la libélula
        n = int(1.6 * SR)
        t = np.arange(n) / SR
        p = 2 * np.pi * (46 * t + .12 * np.sin(2 * np.pi * 1.25 * t))
        y = satura(np.sin(p) + .6 * np.sin(2 * p + .6) + .35 * np.sin(3 * p + 1.1), 1.5) * (1 + .25 * np.sin(2 * np.pi * 2.5 * t))
        return _lazo(filtro(y + filtro(ruido(n), 700, .7, 'banda') * (.5 + .5 * np.sin(p)) * .8, 900, .8))

    def canal():               # lazo: el agua contra los muros y los botes
        n = int(5.25 * SR)
        w = np.interp(np.arange(n), np.arange(0, n + 16000, 16000), np.array([az(.25, 1.2) for _ in range(n // 16000 + 2)]))
        y = filtro(ruido(n), 260, .8) * 4 * w + filtro(ruido(n), 760, .8, 'banda') * .8 * w ** 2 + burbujas(5.25, 22, (80, 190)) * .5
        for _ in range(4):
            i = int(az(.1, 4.5) * SR)
            s = soga(.5, 190, .3)
            y[i:i + s.size] += s[:n - i] * .35
        return _lazo(y)

    return dict(engancha1=(lambda: engancha(0), -14), engancha2=(lambda: engancha(1), -14), suelta=(suelta, -19), asoma=(asoma, -14), arma_arpon=(arma_arpon, -15), lanza=(lanza, -13), arpon=(arpon, -11), arranca=(arranca, -12), cayo=(cayo, -12),
                zambullida=(zambullida, -11), barca=(barca, -16), carga=(carga, -17), fija=(fija, -15), rayo=(rayo, -10), infla=(infla, -15), onda=(onda, -12), vuelo=(vuelo, -24), canal=(canal, -24))
