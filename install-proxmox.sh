#!/bin/bash

#######################################
# Script de Instalación para Proxmox VE
# Instala MyBox - Sistema de Inventario
#######################################

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║        Instalador Proxmox - MyBox v1.0.0                   ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Verificar si estamos en Proxmox
if ! command -v pveversion &> /dev/null; then
    echo -e "${RED}Error: Este script debe ejecutarse en un servidor Proxmox VE${NC}"
    exit 1
fi

# Solicitar información al usuario
echo -e "${YELLOW}Configuración del Contenedor LXC:${NC}"
echo ""

read -p "Nombre del contenedor [mybox]: " CT_NAME
CT_NAME=${CT_NAME:-mybox}

read -p "ID del contenedor [100]: " CT_ID
CT_ID=${CT_ID:-100}

read -p "Memoria en MB [512]: " CT_MEMORY
CT_MEMORY=${CT_MEMORY:-512}

read -p "Espacio en disco en GB [8]: " CT_DISK
CT_DISK=${CT_DISK:-8}

read -p "Puerto para la aplicación [3000]: " APP_PORT
APP_PORT=${APP_PORT:-3000}

echo ""
echo -e "${GREEN}Resumen de la configuración:${NC}"
echo "  Nombre: $CT_NAME"
echo "  ID: $CT_ID"
echo "  Memoria: ${CT_MEMORY}MB"
echo "  Disco: ${CT_DISK}GB"
echo "  Puerto: $APP_PORT"
echo ""

read -p "¿Continuar con la instalación? (s/n): " CONFIRM
if [ "$CONFIRM" != "s" ]; then
    echo "Instalación cancelada"
    exit 0
fi

# Crear el contenedor LXC
echo -e "${YELLOW}→ Creando contenedor LXC...${NC}"

# Descargar template Debian 12
if [ ! -f "/var/lib/vz/template/cache/debian-12-standard_*.tar.zst" ]; then
    echo "Descargando template de Debian 12..."
    wget -P /var/lib/vz/template/cache/ https://images.linuxcontainers.org/images/debian/bookworm/amd64/default/
fi

# Crear contenedor
pct create $CT_ID local:debian-12-standard_12.0-1_amd64.tar.zst \
    --hostname $CT_NAME \
    --memory $CT_MEMORY \
    --swap 512 \
    --rootfs $CT_DISK \
    --net0 name=eth0,bridge=vmbr0,ip=dhcp \
    --unprivileged 1 \
    --features nesting=1

if [ $? -ne 0 ]; then
    echo -e "${RED}Error al crear el contenedor${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Contenedor creado${NC}"

# Iniciar el contenedor
echo -e "${YELLOW}→ Iniciando contenedor...${NC}"
pct start $CT_ID
sleep 5

# Esperar a que el contenedor esté listo
echo "Esperando a que el contenedor esté listo..."
for i in {1..30}; do
    if pct exec $CT_ID -- true 2>/dev/null; then
        break
    fi
    sleep 2
done

echo -e "${GREEN}✓ Contenedor iniciado${NC}"

# Instalar la aplicación dentro del contenedor
echo -e "${YELLOW}→ Instalando aplicación en el contenedor...${NC}"

# Copiar archivos al contenedor
pct push $CT_ID ./ /opt/inventory-app/

# Ejecutar script de instalación dentro del contenedor
pct exec $CT_ID -- bash /opt/inventory-app/install.sh

# Configurar puerto en el contenedor
pct exec $CT_ID -- sed -i "s/PORT=3000/PORT=$APP_PORT/" /opt/inventory-app/.env

# Reiniciar servicio con el nuevo puerto
pct exec $CT_ID -- systemctl restart inventory-app

echo -e "${GREEN}✓ Aplicación instalada${NC}"

# Obtener IP del contenedor
CT_IP=$(pct exec $CT_ID -- hostname -I | awk '{print $1}')

echo -e "${GREEN}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║           Instalación Completada!                          ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""
echo -e "${GREEN}Contenedor LXC:${NC}"
echo "  ID: $CT_ID"
echo "  Nombre: $CT_NAME"
echo "  IP: $CT_IP"
echo ""
echo -e "${GREEN}Aplicación:${NC}"
echo "  URL: http://$CT_IP:$APP_PORT"
echo ""
echo -e "${YELLOW}Credenciales por defecto:${NC}"
echo "  Usuario: admin"
echo "  Password: admin123"
echo ""
echo -e "${YELLOW}Comandos útiles:${NC}"
echo "  Acceder al contenedor:  pct enter $CT_ID"
echo "  Ver logs:              pct exec $CT_ID -- journalctl -u inventory-app -f"
echo "  Reiniciar app:         pct exec $CT_ID -- systemctl restart inventory-app"
echo "  Detener contenedor:    pct stop $CT_ID"
echo "  Iniciar contenedor:    pct start $CT_ID"
echo ""
echo -e "${RED}⚠ IMPORTANTE: Cambia la contraseña del usuario admin después del primer login${NC}"
echo ""