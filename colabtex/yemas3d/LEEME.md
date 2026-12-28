# Los enemigos y las fotos del Balneario (Yemas 2)

Se esculpen con código; no hay archivos de Blender que abrir.

- `python -m venv` + `pip install bpy numpy scipy scikit-image pillow`.
- `python bichos.py <nombre> [lado]` rehace uno (unos 45 s con lado 1024) y lo deja en `juegos/yemas2/bichos/`.
  Nombres: ahogado, cangrejo, erizo (el pez globo), pulpo, buzo, almirante y gorros.
- `python reina.py <reina|tentaculo|huevito> [lado]` rehace los de la misión «La Ofrenda», igual que los otros.
- `esculpe.py` tiene las herramientas (bultos que se funden, huesos, reparto de piel), `pieles.py` los materiales.
- `fotos.py` prepara las láminas de `juegos/yemas2/mapas/tex/` (de dónde salen: su `ORIGEN.md`).
- Un hueso que se renombra hay que renombrarlo también en `js/balneario/animos.js`, que es quien lo mueve.
- Las dos armas del mapa se fabrican donde todas: `colabtex/yemas2-armas3d/{burbujera,centella}.py`.
