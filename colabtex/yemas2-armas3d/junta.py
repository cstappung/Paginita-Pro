"""Pega varias fotos en una hoja: python junta.py salida.jpg ancho[xcolumnas] a.png b.png …"""
import sys, cv2, numpy as np
s, w, *f = sys.argv[1:]; w, _, n = w.partition('x'); n = int(n or min(2, len(f))); I = [cv2.imread(x) for x in f]; w = int(w) // n; I = [cv2.resize(i, (w, int(i.shape[0] * w / i.shape[1])), interpolation=cv2.INTER_AREA) for i in I]; h = max(i.shape[0] for i in I); I = [np.pad(i, ((0, h - i.shape[0]), (0, 0), (0, 0))) for i in I] + [np.zeros((h, w, 3), 'u1')] * (-len(I) % n); cv2.imwrite(s, np.vstack([np.hstack(I[k:k + n]) for k in range(0, len(I), n)]))
