#!/bin/bash

#######################################
# Script de Instalación - Sistema de Inventario
# Para Proxmox LXC
#######################################

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}"
echo "╔════════════════════════════════════════════════════════╗"
echo "║     Sistema de Inventario - Instalador Proxmox LXC    ║"
echo "╚════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Verificar si se ejecuta como root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Por favor ejecuta este script como root${NC}"
    exit 1
fi

# Función para instalar dependencias del sistema
install_system_deps() {
    echo -e "${YELLOW}→ Instalando dependencias del sistema...${NC}"
    
    apt update
    apt install -y curl wget git build-essential
    
    # Instalar Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${YELLOW}→ Instalando Node.js...${NC}"
        curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
        apt install -y nodejs
    fi
    
    echo -e "${GREEN}✓ Dependencias del sistema instaladas${NC}"
}

# Función para instalar PM2
install_pm2() {
    echo -e "${YELLOW}→ Instalando PM2 (process manager)...${NC}"
    
    npm install -g pm2
    
    echo -e "${GREEN}✓ PM2 instalado${NC}"
}

# Función para configurar la aplicación
setup_app() {
    echo -e "${YELLOW}→ Configurando aplicación...${NC}"
    
    # Crear directorio de la aplicación
    APP_DIR="/opt/inventory-app"
    
    if [ -d "$APP_DIR" ]; then
        echo -e "${YELLOW}⚠ La aplicación ya existe en $APP_DIR${NC}"
        read -p "¿Deseas sobrescribirla? (s/n): " overwrite
        if [ "$overwrite" != "s" ]; then
            echo "Instalación cancelada"
            exit 0
        fi
        rm -rf "$APP_DIR"
    fi
    
    mkdir -p "$APP_DIR"
    
    echo -e "${GREEN}✓ Directorio creado: $APP_DIR${NC}"
}

# Función para copiar archivos
copy_files() {
    echo -e "${YELLOW}→ Copiando archivos de la aplicación...${NC}"
    
    # Este paso asumirá que los archivos están en el directorio actual
    # En un escenario real, los archivos se clonarían desde un repositorio
    
    CURRENT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    APP_DIR="/opt/inventory-app"
    
    # Copiar todos los archivos excepto node_modules
    rsync -av --exclude='node_modules' --exclude='data' "$CURRENT_DIR/" "$APP_DIR/"
    
    echo -e "${GREEN}✓ Archivos copiados${NC}"
}

# Función para instalar dependencias de Node
install_node_deps() {
    echo -e "${YELLOW}→ Instalando dependencias de Node.js...${NC}"
    
    cd /opt/inventory-app
    npm install --production
    
    echo -e "${GREEN}✓ Dependencias instaladas${NC}"
}

# Función para crear archivo .env
create_env_file() {
    echo -e "${YELLOW}→ Configurando variables de entorno...${NC}"
    
    cd /opt/inventory-app
    
    # Generar un secreto JWT aleatorio
    JWT_SECRET=$(openssl rand -base64 32)
    
    cat > .env << EOF
# Configuración del servidor
PORT=3000

# Base de datos
DB_PATH=./data/inventory.db

# JWT
JWT_SECRET=$JWT_SECRET
JWT_EXPIRES_IN=7d

# Archivo de datos
MAX_FILE_SIZE=10485760
EOF

    echo -e "${GREEN}✓ Archivo .env creado${NC}"
}

# Función para crear el servicio de systemd
create_service() {
    echo -e "${YELLOW}→ Creando servicio systemd...${NC}"
    
    cat > /etc/systemd/system/inventory-app.service << EOF
[Unit]
Description=Sistema de Inventario
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/inventory-app
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

    systemctl daemon-reload
    systemctl enable inventory-app
    
    echo -e "${GREEN}✓ Servicio systemd creado${NC}"
}

# Función para iniciar el servicio
start_service() {
    echo -e "${YELLOW}→ Iniciando servicio...${NC}"
    
    systemctl start inventory-app
    
    if systemctl is-active --quiet inventory-app; then
        echo -e "${GREEN}✓ Servicio iniciado correctamente${NC}"
    else
        echo -e "${RED}✗ Error al iniciar el servicio${NC}"
        systemctl status inventory-app
        exit 1
    fi
}

# Función para configurar firewall (opcional)
setup_firewall() {
    echo -e "${YELLOW}→ Configurando firewall...${NC}"
    
    if command -v ufw &> /dev/null; then
        ufw allow 3000/tcp
        echo -e "${GREEN}✓ Puerto 3000 abierto en UFW${NC}"
    elif command -v firewall-cmd &> /dev/null; then
        firewall-cmd --permanent --add-port=3000/tcp
        firewall-cmd --reload
        echo -e "${GREEN}✓ Puerto 3000 abierto en firewalld${NC}"
    else
        echo -e "${YELLOW}⚠ No se encontró un firewall configurado${NC}"
    fi
}

# Función para mostrar información final
show_final_info() {
    # Obtener la IP del servidor
    IP=$(hostname -I | awk '{print $1}')
    
    echo -e "${GREEN}"
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║           Instalación Completada!                      ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    echo ""
    echo -e "${GREEN}Aplicación instalada en:${NC} /opt/inventory-app"
    echo -e "${GREEN}Servicio:${NC} inventory-app"
    echo ""
    echo -e "${YELLOW}Acceso:${NC}"
    echo "  Local:    http://localhost:3000"
    echo "  Red:      http://$IP:3000"
    echo ""
    echo -e "${YELLOW}Credenciales por defecto:${NC}"
    echo "  Usuario:  admin"
    echo "  Password: admin123"
    echo ""
    echo -e "${YELLOW}Comandos útiles:${NC}"
    echo "  Ver logs:        journalctl -u inventory-app -f"
    echo "  Reiniciar:       systemctl restart inventory-app"
    echo "  Detener:         systemctl stop inventory-app"
    echo "  Estado:          systemctl status inventory-app"
    echo ""
    echo -e "${RED}⚠ IMPORTANTE: Cambia la contraseña del usuario admin después del primer login${NC}"
    echo ""
}

# Función principal
main() {
    install_system_deps
    install_pm2
    setup_app
    copy_files
    install_node_deps
    create_env_file
    create_service
    start_service
    setup_firewall
    show_final_info
}

# Ejecutar instalación
main