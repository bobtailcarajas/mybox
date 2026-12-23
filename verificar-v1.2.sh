#!/bin/bash

# Script de verificación para MyBox v1.2.0
# Este script comprueba que todas las funcionalidades estén correctamente instaladas

echo "🔍 Verificando instalación de MyBox v1.2.0..."
echo "============================================="

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para imprimir estado
check_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
    fi
}

# 1. Verificar versión de la aplicación
echo -e "\n${YELLOW}1. Verificando versión de la aplicación...${NC}"
VERSION=$(cd /opt/mybox && cat package.json | grep '"version"' | cut -d'"' -f4)
if [ "$VERSION" = "1.2.0" ]; then
    check_status 0 "Versión correcta: $VERSION"
else
    check_status 1 "Versión incorrecta: $VERSION (esperado: 1.2.0)"
fi

# 2. Verificar servicio systemd
echo -e "\n${YELLOW}2. Verificando servicio systemd...${NC}"
systemctl is-active --quiet mybox
check_status $? "Servicio mybox está activo"

# 3. Verificar archivos de rutas
echo -e "\n${YELLOW}3. Verificando archivos de rutas...${NC}"
ROUTES=("contacts.js" "photos.js" "purchases.js" "cloud-backup.js" "updates.js")
for route in "${ROUTES[@]}"; do
    if [ -f "/opt/mybox/routes/$route" ]; then
        check_status 0 "Archivo $route existe"
    else
        check_status 1 "Archivo $route NO existe"
    fi
done

# 4. Verificar directorio de fotos
echo -e "\n${YELLOW}4. Verificando directorio de fotos...${NC}"
if [ -d "/opt/mybox/data/photos" ]; then
    check_status 0 "Directorio de fotos existe"
else
    check_status 1 "Directorio de fotos NO existe"
fi

# 5. Verificar base de datos
echo -e "\n${YELLOW}5. Verificando base de datos...${NC}"
DB_FILE="/var/lib/mybox/mybox.db"
if [ -f "$DB_FILE" ]; then
    check_status 0 "Archivo de base de datos existe"
    
    # Verificar tablas nuevas
    TABLES=$(sqlite3 "$DB_FILE" ".tables" 2>/dev/null)
    NEW_TABLES=("contacts" "item_photos" "cloud_backups")
    for table in "${NEW_TABLES[@]}"; do
        if echo "$TABLES" | grep -q "$table"; then
            check_status 0 "Tabla $table existe"
        else
            check_status 1 "Tabla $table NO existe"
        fi
    done
else
    check_status 1 "Archivo de base de datos NO existe"
fi

# 6. Verificar dependencias
echo -e "\n${YELLOW}6. Verificando dependencias...${NC}"
DEPS=("axios" "form-data" "nodemailer" "google-auth-library" "googleapis" "dropbox" "archiver")
for dep in "${DEPS[@]}"; do
    if [ -d "/opt/mybox/node_modules/$dep" ]; then
        check_status 0 "Dependencia $dep instalada"
    else
        check_status 1 "Dependencia $dep NO instalada"
    fi
done

# 7. Verificar archivos del frontend
echo -e "\n${YELLOW}7. Verificando archivos del frontend...${NC}"
FRONTEND_FILES=("public/index.html" "public/js/app.js" "public/js/api.js")
for file in "${FRONTEND_FILES[@]}"; do
    if [ -f "/opt/mybox/$file" ]; then
        check_status 0 "Archivo $file existe"
    else
        check_status 1 "Archivo $file NO existe"
    fi
done

# 8. Verificar puerto y acceso
echo -e "\n${YELLOW}8. Verificando acceso a la aplicación...${NC}"
if curl -s http://localhost:3000 > /dev/null; then
    check_status 0 "Aplicación accesible en puerto 3000"
else
    check_status 1 "Aplicación NO accesible en puerto 3000"
fi

# 9. Verificar logs
echo -e "\n${YELLOW}9. Verificando logs recientes...${NC}"
LOGS=$(journalctl -u mybox -n 10 --no-pager | grep -i "error\|fail" | wc -l)
if [ "$LOGS" -eq 0 ]; then
    check_status 0 "No hay errores en los logs recientes"
else
    check_status 1 "Hay $LOGS errores en los logs recientes"
fi

# 10. Verificar actualizaciones disponibles
echo -e "\n${YELLOW}10. Verificando estado de actualizaciones...${NC}"
UPDATE_CHECK=$(curl -s http://localhost:3000/api/updates/version 2>/dev/null)
if echo "$UPDATE_CHECK" | grep -q "currentVersion"; then
    CURRENT_VER=$(echo "$UPDATE_CHECK" | grep -o '"currentVersion":"[^"]*"' | cut -d'"' -f4)
    check_status 0 "Endpoint de versiones funcionando: $CURRENT_VER"
else
    check_status 1 "Endpoint de versiones NO funciona"
fi

# Resumen final
echo -e "\n============================================="
echo -e "${GREEN}🎉 Verificación completada${NC}"
echo -e "\n${YELLOW}Para más detalles:${NC}"
echo "- Logs: journalctl -u mybox -f"
echo "- Estado: systemctl status mybox"
echo "- Configuración: /opt/mybox/.env"
echo "- Base de datos: /var/lib/mybox/mybox.db"
echo "- Fotos: /opt/mybox/data/photos/"

echo -e "\n${YELLOW}URL de acceso:${NC}"
IP=$(hostname -I | awk '{print $1}')
echo "http://$IP:3000"

echo -e "\n${YELLOW}Comandos útiles:${NC}"
echo " Reiniciar servicio: systemctl restart mybox"
echo " Ver logs en tiempo real: journalctl -u mybox -f"
echo " Actualizar manualmente: /usr/local/bin/mybox-update"
echo " Backup manual: /usr/local/bin/mybox-backup"
