# Guía de Instalación MyBox v1.1.0

## 🎯 Nuevas Características: Instalador Interactivo con VM/LXC

La versión 1.1.0 introduce un instalador interactivo que sigue el patrón de Proxmox Helper Scripts, con menús gráficos en consola. La principal novedad es la capacidad de elegir entre crear una Máquina Virtual (VM) o un Contenedor (LXC).

## 🚀 Instalación Rápida

### Método 1: Instalador Interactivo (Recomendado)

```bash
# En tu servidor Proxmox, ejecuta:
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

**El instalador te pedirá:**

1. ✅ **Elegir entre VM o LXC**:
   - **VM**: Máquina virtual completa con Debian 12
   - **LXC**: Contenedor ligero (recomendado para MyBox)

2. ✅ **Confirmar la creación** con la configuración mostrada

3. ✅ **Configuración automática** (por defecto):
   - ID: Siguiente disponible
   - Hostname: mybox
   - Disco: 8 GB
   - RAM: 2048 MB
   - CPU: 2 núcleos
   - Red: DHCP

**Nota**: Para configuración avanzada (IP estática, gateway, etc.), ver la sección de "Configuración Avanzada" más abajo.

### VM vs LXC: ¿Cuál elegir?

**LXC (Recomendado)**:
- ✅ Menor uso de recursos
- ✅ Inicio más rápido
- ✅ Ideal para MyBox
- ✅ Suficiente para la mayoría de casos de uso

**VM**:
- ✅ Mayor aislamiento
- ✅ Mejor para entornos de producción críticos
- ✅ Mayor uso de recursos (más RAM/CPU)
- ✅ Más tiempo de instalación

### Método 2: Instalación Manual

```bash
# 1. Crear contenedor LXC manualmente en Proxmox
# 2. Instalar dependencias
apt update && apt install -y curl git nodejs npm

# 3. Clonar el repositorio
git clone https://github.com/bobtailcarajas/mybox.git /opt/mybox
cd /opt/mybox

# 4. Instalar dependencias
npm install --production

# 5. Configurar variables de entorno
cat > .env <<EOF
PORT=3000
JWT_SECRET=tu_secreto_aqui
NODE_ENV=production
DB_PATH=/var/lib/mybox/mybox.db
EOF

# 6. Inicializar base de datos
node -e "require('./db/database.js').initialize()"

# 7. Crear servicio systemd
cat > /etc/systemd/system/mybox.service <<EOF
[Unit]
Description=MyBox Inventory Management System
After=network.target

[Service]
Type=simple
User=mybox
WorkingDirectory=/opt/mybox
Environment=NODE_ENV=production
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# 8. Iniciar servicio
systemctl daemon-reload
systemctl enable mybox
systemctl start mybox
```

## 🔧 Características del Nuevo Instalador

### Selección de VM/LXC

El instalador ahora te permite elegir entre:
- **Máquina Virtual (VM)**: Crea una VM Debian 12 completa
- **Contenedor (LXC)**: Crea un contenedor ligero Debian 12

Ambas opciones instalan MyBox automáticamente con la misma configuración.

### Menú de Gestión Integrado

Una vez instalado, puedes acceder al menú de gestión desde el contenedor o VM:

```bash
# Para LXC - Acceder al contenedor
pct enter [ID-DEL-CONTENEDOR]

# Para VM - Acceder vía SSH o consola de Proxmox
ssh admin@[IP-DE-LA-VM]

# Ejecutar menú de gestión
/usr/local/bin/mybox-menu
```

**Opciones del menú:**
1. 📊 Ver estado del servicio
2. 📋 Ver logs del servicio
3. 🔄 Reiniciar servicio
4. 💾 Crear respaldo manual
5. ⬆️ Actualizar aplicación
6. 🔐 Cambiar contraseña de admin
7. 🚪 Salir

### Scripts Automáticos

#### Respaldo Automático
```bash
# Se ejecuta diariamente a las 2:00 AM
# Mantiene los últimos 7 respaldos
/usr/local/bin/mybox-backup

# Los respaldos se guardan en:
/var/lib/mybox/backups/
```

#### Actualización Automática
```bash
# Actualizar MyBox a la última versión
/usr/local/bin/mybox-update
```

### Configuración Automática

El instalador configura automáticamente:
- ✅ Usuario dedicado `mybox`
- ✅ Directorios de aplicación y datos
- ✅ Variables de entorno seguras
- ✅ Servicio systemd
- ✅ Firewall (UFW o firewalld)
- ✅ Logs rotados
- ✅ Cron job para respaldos

## 📋 Requisitos

### Para el Instalador Interactivo
- Proxmox VE 7.x o superior
- Acceso root al servidor Proxmox
- Conexión a internet

### Para la Aplicación
- **LXC**: 2 GB RAM, 8 GB disco, 2 núcleos CPU
- **VM**: 4 GB RAM, 16 GB disco, 2 núcleos CPU (recomendado)

### Recursos Adicionales para VM
- Espacio para imagen de Debian: ~2 GB
- Cloud-init configurado automáticamente

## 🔐 Seguridad

### Después de la Instalación

1. **Cambiar contraseña de admin:**
   ```bash
   # Acceder al menú de gestión
   /usr/local/bin/mybox-menu
   # Opción 6: Cambiar contraseña de admin
   ```

2. **Configurar firewall:**
   ```bash
   # El instalador configura esto automáticamente
   # Verificar con:
   ufw status
   ```

3. **Verificar logs:**
   ```bash
   # Ver logs del servicio
   journalctl -u mybox -f
   ```

## 🌐 Acceso a la Aplicación

Una vez instalado, accede a:

```
URL: http://[IP-DEL-CONTENEDOR-VM]:3000
Usuario: admin
Contraseña: admin123
```

⚠️ **Importante**: Cambia la contraseña después del primer login.

### Obtener la IP

**Para LXC:**
```bash
pct exec [ID] ip a s dev eth0 | grep inet
```

**Para VM:**
```bash
qm guest exec [ID] -- hostname -I
```

## 🔄 Actualizaciones

### Actualizar desde el Menú
```bash
/usr/local/bin/mybox-menu
# Opción 5: Actualizar aplicación
```

### Actualizar Manualmente
```bash
cd /opt/mybox
git fetch --all
git reset --hard origin/main
npm install --production
systemctl restart mybox
```

### Actualizar desde Proxmox (Host)

Para actualizar una instalación existente desde el servidor Proxmox:

```bash
# Para LXC
pct exec [ID] -- bash -c "
  cd /opt/mybox
  git fetch --all
  git reset --hard origin/main
  npm install --production
  systemctl restart mybox
"

# Para VM
qm guest exec [ID] -- bash -c "
  cd /opt/mybox
  git fetch --all
  git reset --hard origin/main
  npm install --production
  systemctl restart mybox
"
```

## 🐛 Solución de Problemas

### El servicio no inicia
```bash
# Ver logs
journalctl -u mybox -n 50

# Verificar permisos
ls -la /opt/mybox
ls -la /var/lib/mybox

# Reiniciar servicio
systemctl restart mybox
```

### Problemas de red

**Para LXC:**
```bash
# Verificar IP del contenedor
pct exec [ID] ip a s dev eth0
```

**Para VM:**
```bash
# Verificar IP de la VM
qm guest exec [ID] -- hostname -I

# Verificar estado de la VM
qm status [ID]
```

**Verificar firewall (ambos):**
```bash
ufw status
```

### Restablecer contraseña de admin

**Para LXC:**
```bash
# Acceder al contenedor
pct enter [ID]

# Ejecutar cambio de contraseña
/usr/local/bin/mybox-menu
# Opción 6
```

**Para VM:**
```bash
# Acceder vía SSH
ssh admin@[IP-DE-LA-VM]

# Ejecutar cambio de contraseña
/usr/local/bin/mybox-menu
# Opción 6
```

## 📊 Monitoreo

### Verificar Estado
```bash
systemctl status mybox
```

### Ver Logs en Tiempo Real
```bash
journalctl -u mybox -f
```

### Ver Logs Históricos
```bash
journalctl -u mybox --since "1 hour ago"
```

## 🗄️ Respaldo y Recuperación

### Crear Respaldo Manual
```bash
/usr/local/bin/mybox-backup
```

### Restaurar Respaldo
```bash
# Detener servicio
systemctl stop mybox

# Restaurar desde respaldo
tar -xzf /var/lib/mybox/backups/mybox_backup_[FECHA].tar.gz -C /

# Reiniciar servicio
systemctl start mybox
```

## 🎨 Personalización

### Cambiar Puerto
```bash
# Editar variables de entorno
nano /opt/mybox/.env
# Cambiar PORT=3000 por el puerto deseado
systemctl restart mybox
```

### Cambiar Recursos de VM
```bash
# Detener la VM
qm stop [ID]

# Cambiar RAM
qm set [ID] --memory 4096

# Cambiar CPU
qm set [ID] --cores 4

# Iniciar la VM
qm start [ID]
```

### Configurar Temas y Idiomas
- Desde la interfaz web
- Configuración → Temas/Idiomas

### Ajustar Recursos de LXC
```bash
# Detener el contenedor
pct stop [ID]

# Cambiar RAM
pct set [ID] -memory 4096

# Cambiar CPU
pct set [ID] -cores 4

# Iniciar el contenedor
pct start [ID]
```

## 📚 Recursos Adicionales

- [Documentación Completa](README.md)
- [Historial de Versiones](VERSION-HISTORY.md)
- [Guía de Contribución](CONTRIBUTING.md)
- [Proceso de Release](RELEASING.md)
- [Proxmox VE Documentation](https://pve.proxmox.com/pve-docs/)
- [Proxmox Helper Scripts](https://community-scripts.github.io/ProxmoxVE/)

## 🆘 Soporte

Si necesitas ayuda:

1. 📖 Revisa la documentación
2. 🔍 Busca en los issues de GitHub
3. 🐛 Crea un nuevo issue si es un bug
4. 💬 Únete a las discusiones

---

**Versión**: 1.1.0  
**Fecha**: Diciembre 2024  
**Autor**: bobtailcarajas  
**Licencia**: MIT
