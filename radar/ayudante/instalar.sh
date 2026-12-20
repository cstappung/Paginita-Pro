#!/bin/bash
# Instala (o actualiza) el Ayudante del Radar en Debian 11 o más nuevo. Uso: sudo bash instalar.sh
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Hay que correrlo con sudo:  sudo bash instalar.sh"; exit 1; }
AQUI="$(cd "$(dirname "$0")" && pwd)"
echo "== 1/5 Instalando lo que necesita Debian (Python)…"
PAQUETES="python3 python3-venv python3-pip ca-certificates tzdata nano sudo"
instalar_paquetes() { apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq $PAQUETES >/dev/null; }
if ! instalar_paquetes; then
  # Debian 11 ya no tiene soporte: sus parches de seguridad se mudaron a archive.debian.org y sin ellos
  # python3-venv no calza con el Python instalado (da 404). Se agrega esa fuente y se reintenta.
  if grep -q '^11' /etc/debian_version 2>/dev/null && [ ! -f /etc/apt/sources.list.d/radar-archivo.list ]; then
    echo "   (Debian 11 sin soporte: agregando archive.debian.org y reintentando)"
    echo "deb http://archive.debian.org/debian-security bullseye-security main" > /etc/apt/sources.list.d/radar-archivo.list
    instalar_paquetes || { echo "deb http://archive.debian.org/debian bullseye main" >> /etc/apt/sources.list.d/radar-archivo.list; instalar_paquetes; }
  else
    exit 1
  fi
fi

echo "== 2/5 Creando el usuario 'radar-ayudante' (sin contraseña ni acceso de administrador)…"
id radar-ayudante >/dev/null 2>&1 || useradd --system --home-dir /var/lib/radar-ayudante --shell /usr/sbin/nologin radar-ayudante
install -d -o radar-ayudante -g radar-ayudante -m 750 /var/lib/radar-ayudante
install -d -o root -g radar-ayudante -m 750 /etc/radar-ayudante

echo "== 3/5 Copiando el programa a /opt/radar-ayudante…"
mkdir -p /opt/radar-ayudante
rm -rf /opt/radar-ayudante/programa
cp -r "$AQUI/programa" /opt/radar-ayudante/programa
find /opt/radar-ayudante/programa -name __pycache__ -prune -exec rm -rf {} +

echo "== 4/5 Instalando las librerías de Python (unos minutos)…"
[ -x /opt/radar-ayudante/venv/bin/python ] || python3 -m venv /opt/radar-ayudante/venv
/opt/radar-ayudante/venv/bin/pip install -q --upgrade pip
/opt/radar-ayudante/venv/bin/pip install -q -r /opt/radar-ayudante/programa/requisitos.txt

echo "== 5/5 Dejándolo automático (arranca solo al prender y se reinicia si se cae)…"
install -m 755 "$AQUI/radar-ayudante" /usr/local/bin/radar-ayudante
install -m 644 "$AQUI/radar-ayudante.service" /etc/systemd/system/radar-ayudante.service
systemctl daemon-reload
systemctl enable radar-ayudante >/dev/null 2>&1
systemctl restart radar-ayudante

echo
echo "✔ Instalado."
if [ -s /etc/radar-ayudante/clave.json ]; then
  echo "  Ya tenía clave. Prueba que todo ande con:  sudo radar-ayudante probar"
  echo "  y luego, para leer ya sin esperar a la madrugada:  sudo radar-ayudante ahora"
else
  echo "  Falta la clave. Sigue con el paso 3 del LEEME:  sudo radar-ayudante clave"
fi
