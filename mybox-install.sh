#!/usr/bin/env bash
# ================================================================
# MyBox - Aplicación de Gestión de Inventario con Códigos QR
# Script de instalación para Proxmox Helper Scripts
# ================================================================
#
# Uso:
#   bash -c "$(wget -qLO - https://raw.githubusercontent.com/tu-usuario/mybox/main/mybox-install.sh)"
#
# O manualmente:
#   wget https://raw.githubusercontent.com/tu-usuario/mybox/main/mybox-install.sh
#   chmod +x mybox-install.sh
#   ./mybox-install.sh
#
# ================================================================

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Variables globales
APP_NAME="mybox"
APP_VERSION="1.0.0"
INSTALL_DIR="/opt/mybox"
DATA_DIR="/var/lib/mybox"
SERVICE_NAME="mybox"
GITHUB_REPO="tu-usuario/mybox"
GITHUB_RAW="https://raw.githubusercontent.com"
GITHUB_API="https://api.github.com/repos"

# Funciones de utilidad
print_banner() {
    echo -e "${CYAN}"
    echo "╔═══════════════════════════════════════════════════════════╗"
    echo "║                                                           ║"
    echo "║   ███╗   ███╗██╗   ██╗██████╗ ██╗   ██╗███████╗         ║"
    echo "║   ████╗ ████║╚██╗ ██╔╝██╔══██╗╚██╗ ██╔╝██╔════╝         ║"
    echo "║   ██╔████╔██║ ╚████╔╝ ███████╗ ╚████╔╝ ███████╗         ║"
    echo "║   ██╔╝╚██╔╝██║  ╚██╔╝  ██╔═══██╗  ╚██╔╝  ╚════██║         ║"
    echo "║   ██║  ██║╚██╗  ██║   ██║   ██║   ██║   ███████║         ║"
    echo "║   ╚═╝  ╚═╝ ╚═╝  ╚═╝   ╚═╝   ╚═╝   ╚═╝   ╚══════╝         ║"
    echo "║                                                           ║"
    echo "║   📦 MyBox - Gestión de Inventario con Códigos QR        ║"
    echo "║   Versión ${APP_VERSION}                                    ║"
    echo "║                                                           ║"
    echo "╚═══════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_root() {
    if [ "$EUID" -ne 0 ]; then 
        log_error "Este script debe ejecutarse como root"
        echo "Uso: sudo ./mybox-install.sh"
        exit 1
    fi
}

check_proxmox() {
    if ! command -v pct &> /dev/null; then
        log_warning "No se detectó Proxmox VE. Esta instalación será para el sistema actual."
    else
        log_success "Proxmox VE detectado"
    fi
}

detect_os() {
    if [ -f /etc/debian_version ]; then
        OS="debian"
        OS_VERSION=$(cat /etc/debian_version)
    elif [ -f /etc/redhat-release ]; then
        OS="redhat"
        OS_VERSION=$(cat /etc/redhat-release)
    else
        OS="unknown"
        OS_VERSION="unknown"
    fi
    log_info "Sistema detectado: $OS $OS_VERSION"
}

install_dependencies() {
    log_info "Instalando dependencias del sistema..."
    
    if [[ "$OS" == "debian" ]]; then
        apt-get update -qq
        apt-get install -y -qq curl wget git gnupg2 ca-certificates lsb-release
        
        # Instalar Node.js 18
        if ! command -v node &> /dev/null || [[ $(node -v | cut -d'v' -f2 | cut -d'.' -f1) -lt 18 ]]; then
            log_info "Instalando Node.js 18..."
            curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
            apt-get install -y -qq nodejs
        fi
    elif [[ "$OS" == "redhat" ]]; then
        yum install -y curl wget git gnupg2
        
        # Instalar Node.js 18
        if ! command -v node &> /dev/null || [[ $(node -v | cut -d'v' -f2 | cut -d'.' -f1) -lt 18 ]]; then
            log_info "Instalando Node.js 18..."
            curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
            yum install -y nodejs
        fi
    else
        log_error "Sistema operativo no soportado"
        exit 1
    fi
    
    log_success "Dependencias instaladas"
}

create_user() {
    log_info "Creando usuario del sistema..."
    
    if ! id -u mybox &>/dev/null; then
        useradd -r -m -d $INSTALL_DIR -s /bin/false mybox
        log_success "Usuario mybox creado"
    else
        log_info "Usuario mybox ya existe"
    fi
}

create_directories() {
    log_info "Creando directorios..."
    
    mkdir -p $INSTALL_DIR
    mkdir -p $DATA_DIR
    mkdir -p $DATA_DIR/uploads
    mkdir -p $DATA_DIR/backups
    
    chown -R mybox:mybox $INSTALL_DIR $DATA_DIR
    
    log_success "Directorios creados"
}

download_app() {
    log_info "Descargando MyBox v${APP_VERSION}..."
    
    # Verificar si hay una versión específica
    if [ -n "$1" ]; then
        APP_VERSION="$1"
        log_info "Instalando versión específica: $APP_VERSION"
    fi
    
    # Crear directorio temporal
    TEMP_DIR=$(mktemp -d)
    cd $TEMP_DIR
    
    # Descargar desde GitHub
    log_info "Descargando desde GitHub..."
    
    if command -v git &> /dev/null; then
        git clone --depth 1 --branch v${APP_VERSION} https://github.com/${GITHUB_REPO}.git mybox
        cd mybox
    else
        # Si no hay git, descargar zip
        wget -q ${GITHUB_RAW}/${GITHUB_REPO}/v${APP_VERSION}/mybox.zip
        unzip -q mybox.zip
        cd mybox-${APP_VERSION}
    fi
    
    # Copiar archivos a instalación
    cp -r ./* $INSTALL_DIR/
    cd /
    rm -rf $TEMP_DIR
    
    log_success "MyBox descargado e instalado"
}

configure_app() {
    log_info "Configurando aplicación..."
    
    cd $INSTALL_DIR
    
    # Instalar dependencias de Node.js
    log_info "Instalando dependencias de Node.js..."
    npm install --production --quiet
    
    # Crear archivo .env
    if [ ! -f .env ]; then
        cat > .env << EOF
# MyBox - Configuración
PORT=3000
JWT_SECRET=$(openssl rand -base64 32)
DB_PATH=$DATA_DIR/inventory.db
NODE_ENV=production
EOF
        log_success "Archivo .env creado"
    else
        log_info "Archivo .env ya existe, manteniendo configuración actual"
    fi
    
    # Crear directorio de base de datos
    mkdir -p $(dirname $(grep DB_PATH .env | cut -d'=' -f2))
    
    chown -R mybox:mybox $INSTALL_DIR
    
    log_success "Aplicación configurada"
}

create_service() {
    log_info "Creando servicio systemd..."
    
    cat > /etc/systemd/system/${SERVICE_NAME}.service << EOF
[Unit]
Description=MyBox - Aplicación de Gestión de Inventario
After=network.target

[Service]
Type=simple
User=mybox
Group=mybox
WorkingDirectory=$INSTALL_DIR
Environment=NODE_ENV=production
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=mybox

# Seguridad
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$DATA_DIR

[Install]
WantedBy=multi-user.target
EOF

    systemctl daemon-reload
    systemctl enable ${SERVICE_NAME}.service
    
    log_success "Servicio systemd creado y habilitado"
}

start_service() {
    log_info "Iniciando servicio MyBox..."
    
    systemctl start ${SERVICE_NAME}.service
    sleep 3
    
    if systemctl is-active --quiet ${SERVICE_NAME}.service; then
        log_success "Servicio MyBox iniciado correctamente"
        
        # Mostrar información de acceso
        IP_ADDRESS=$(hostname -I | awk '{print $1}')
        PORT=$(grep PORT $INSTALL_DIR/.env | cut -d'=' -f2)
        
        echo ""
        echo -e "${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║   ✅ MyBox instalado correctamente                        ║${NC}"
        echo -e "${GREEN}╠═══════════════════════════════════════════════════════════╣${NC}"
        echo -e "${GREEN}║                                                           ║${NC}"
        echo -e "${GREEN}║   🌐 Acceso: ${NC}http://${IP_ADDRESS}:${PORT}${GREEN}          ║${NC}"
        echo -e "${GREEN}║                                                           ║${NC}"
        echo -e "${GREEN}║   👤 Usuario:    ${NC}admin${GREEN}                           ║${NC}"
        echo -e "${GREEN}║   🔑 Contraseña: ${NC}admin123${GREEN}                        ║${NC}"
        echo -e "${GREEN}║                                                           ║${NC}"
        echo -e "${GREEN}║   ⚠️  IMPORTANTE: Cambia la contraseña después del       ║${NC}"
        echo -e "${GREEN}║       primer login                                       ║${NC}"
        echo -e "${GREEN}║                                                           ║${NC}"
        echo -e "${GREEN}║   📦 Directorio de instalación: ${NC}$INSTALL_DIR${GREEN}     ║${NC}"
        echo -e "${GREEN}║   💾 Directorio de datos: ${NC}$DATA_DIR${GREEN}              ║${NC}"
        echo -e "${GREEN}║                                                           ║${NC}"
        echo -e "${GREEN}║   🛠️  Comandos útiles:                                  ║${NC}"
        echo -e "${GREEN}║      systemctl status mybox                             ║${NC}"
        echo -e "${GREEN}║      systemctl restart mybox                           ║${NC}"
        echo -e "${GREEN}║      journalctl -u mybox -f                            ║${NC}"
        echo -e "${GREEN}║                                                           ║${NC}"
        echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}"
        echo ""
    else
        log_error "El servicio no se inició correctamente"
        log_info "Revisa los logs con: journalctl -u mybox -n 50"
        exit 1
    fi
}

setup_firewall() {
    log_info "Configurando firewall..."
    
    PORT=$(grep PORT $INSTALL_DIR/.env | cut -d'=' -f2)
    
    if command -v ufw &> /dev/null; then
        ufw allow ${PORT}/tcp
        log_success "Puerto ${PORT} abierto en UFW"
    elif command -v firewall-cmd &> /dev/null; then
        firewall-cmd --permanent --add-port=${PORT}/tcp
        firewall-cmd --reload
        log_success "Puerto ${PORT} abierto en firewalld"
    else
        log_warning "Firewall no detectado, omitiendo configuración"
    fi
}

create_backup_script() {
    log_info "Creando script de backup..."
    
    cat > /usr/local/bin/mybox-backup << 'EOF'
#!/bin/bash
# Script de backup para MyBox

BACKUP_DIR="/var/lib/mybox/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/mybox_backup_${DATE}.tar.gz"

# Crear backup
tar -czf $BACKUP_FILE \
  /opt/mybox \
  /var/lib/mybox/inventory.db \
  2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Backup creado: $BACKUP_FILE"
    
    # Mantener solo los últimos 7 backups
    cd $BACKUP_DIR
    ls -t mybox_backup_*.tar.gz | tail -n +8 | xargs -r rm
    
    echo "📦 Backups antiguos limpiados (manteniendo 7 más recientes)"
else
    echo "❌ Error al crear el backup"
    exit 1
fi
EOF

    chmod +x /usr/local/bin/mybox-backup
    
    # Agregar al crontab (backup diario a las 2 AM)
    (crontab -l 2>/dev/null; echo "0 2 * * * /usr/local/bin/mybox-backup") | crontab -
    
    log_success "Script de backup creado y configurado en cron"
}

create_update_script() {
    log_info "Creando script de actualización..."
    
    cat > /usr/local/bin/mybox-update << EOF
#!/bin/bash
# Script de actualización para MyBox

APP_DIR="/opt/mybox"
REPO="tu-usuario/mybox"

echo "🔄 Actualizando MyBox..."

# Crear backup antes de actualizar
/usr/local/bin/mybox-backup

# Detener servicio
systemctl stop mybox

# Actualizar código
cd \$APP_DIR
git pull origin main

# Actualizar dependencias
npm install --production

# Reiniciar servicio
systemctl start mybox

echo "✅ MyBox actualizado correctamente"
echo "📦 Versión: \$(node -p 'require("\$APP_DIR/package.json").version')"
EOF

    chmod +x /usr/local/bin/mybox-update
    
    log_success "Script de actualización creado"
}

show_menu() {
    echo ""
    echo -e "${CYAN}╔═══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║                    MyBox - Menú                           ║${NC}"
    echo -e "${CYAN}╠═══════════════════════════════════════════════════════════╣${NC}"
    echo -e "${CYAN}║  1) Ver estado del servicio                              ║${NC}"
    echo -e "${CYAN}║  2) Reiniciar servicio                                   ║${NC}"
    echo -e "${CYAN}║  3) Ver logs                                             ║${NC}"
    echo -e "${CYAN}║  4) Crear backup manual                                  ║${NC}"
    echo -e "${CYAN}║  5) Actualizar MyBox                                     ║${NC}"
    echo -e "${CYAN}║  6) Desinstalar MyBox                                    ║${NC}"
    echo -e "${CYAN}║  7) Salir                                                ║${NC}"
    echo -e "${CYAN}╚═══════════════════════════════════════════════════════════╝${NC}"
    echo ""
    read -p "Selecciona una opción: " choice
    
    case $choice in
        1)
            systemctl status mybox
            ;;
        2)
            systemctl restart mybox
            log_success "Servicio reiniciado"
            ;;
        3)
            journalctl -u mybox -f
            ;;
        4)
            /usr/local/bin/mybox-backup
            ;;
        5)
            /usr/local/bin/mybox-update
            ;;
        6)
            uninstall
            ;;
        7)
            exit 0
            ;;
        *)
            log_error "Opción no válida"
            ;;
    esac
}

uninstall() {
    log_warning "Vas a desinstalar MyBox"
    read -p "¿Estás seguro? (s/N): " confirm
    
    if [[ $confirm =~ ^[Ss]$ ]]; then
        log_info "Desinstalando MyBox..."
        
        # Detener y deshabilitar servicio
        systemctl stop mybox
        systemctl disable mybox
        rm /etc/systemd/system/mybox.service
        systemctl daemon-reload
        
        # Eliminar archivos
        rm -rf $INSTALL_DIR
        rm -rf $DATA_DIR
        rm /usr/local/bin/mybox-backup
        rm /usr/local/bin/mybox-update
        
        # Eliminar usuario
        userdel mybox
        
        # Eliminar del crontab
        crontab -l 2>/dev/null | grep -v "mybox-backup" | crontab -
        
        log_success "MyBox desinstalado correctamente"
    else
        log_info "Desinstalación cancelada"
    fi
}

# Función principal
main() {
    print_banner
    
    log_info "Iniciando instalación de MyBox v${APP_VERSION}..."
    
    check_root
    check_proxmox
    detect_os
    install_dependencies
    create_user
    create_directories
    download_app "$1"
    configure_app
    create_service
    start_service
    setup_firewall
    create_backup_script
    create_update_script
    
    log_success "Instalación completada"
    echo ""
    read -p "¿Quieres abrir el menú de gestión? (s/N): " open_menu
    if [[ $open_menu =~ ^[Ss]$ ]]; then
        show_menu
    fi
}

# Ejecutar con argumentos
main "$@"