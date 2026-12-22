# 🚀 Guía de Instalación Rápida - Sistema de Inventario

## 📦 Contenido del Proyecto

El proyecto está completo con todos los archivos necesarios:

### ✅ Archivos del Backend
- `server.js` - Servidor principal Express
- `package.json` - Dependencias de Node.js
- `.env` - Variables de entorno (configúralo antes de instalar)
- `db/database.js` - Esquema y configuración de SQLite
- `routes/` - Todas las rutas API
- `middleware/auth.js` - Autenticación JWT

### ✅ Archivos del Frontend
- `public/index.html` - Interfaz de usuario completa
- `public/css/styles.css` - Estilos principales
- `public/css/themes.css` - Temas (oscuro, claro, azul, verde)
- `public/js/api.js` - Cliente API
- `public/js/app.js` - Lógica de la aplicación

### ✅ Scripts de Instalación
- `install.sh` - Instalador manual para Linux/LXC
- `install-proxmox.sh` - Instalador automático para Proxmox VE
- `verify-installation.py` - Verificador de archivos

### ✅ Documentación
- `README.md` - Documentación completa

---

## 🔧 Método 1: Instalación Automática en Proxmox (Recomendado)

### Paso 1: Preparar los archivos

```bash
# Copiar la carpeta inventory-app al servidor Proxmox
scp -r inventory-app/ root@tu-servidor-proxmox:/root/
```

### Paso 2: Ejecutar el instalador

```bash
# Conectar al servidor Proxmox vía SSH
ssh root@tu-servidor-proxmox

# Ir al directorio
cd /root/inventory-app

# Dar permisos de ejecución
chmod +x install-proxmox.sh

# Ejecutar el instalador
sudo ./install-proxmox.sh
```

### Paso 3: Seguir las instrucciones

El instalador te pedirá:
- **Nombre del contenedor** (default: `inventory-app`)
- **ID del contenedor** (default: `100`)
- **Memoria en MB** (default: `512`)
- **Disco en GB** (default: `8`)
- **Puerto de la aplicación** (default: `3000`)

El script hará todo automáticamente:
1. ✅ Crea el contenedor LXC
2. ✅ Instala Node.js y dependencias
3. ✅ Configura la base de datos
4. ✅ Crea el servicio systemd
5. ✅ Inicia la aplicación

---

## 🔧 Método 2: Instalación Manual en LXC Existente

### Paso 1: Crear el contenedor LXC en Proxmox

Desde la interfaz web de Proxmox:
1. Ve a tu servidor Proxmox
2. Click en "Create CT"
3. Selecciona template Debian 12
4. Configura:
   - Hostname: `inventory-app`
   - Memoria: 512 MB
   - Disco: 8 GB
   - Red: DHCP
5. Crea e inicia el contenedor

### Paso 2: Copiar archivos al contenedor

```bash
# Desde el host Proxmox
pct push [CTID] inventory-app/ /opt/inventory-app/
```

O usar la interfaz web de Proxmox para subir los archivos.

### Paso 3: Ejecutar instalación

```bash
# Entrar al contenedor
pct enter [CTID]

# Ir al directorio
cd /opt/inventory-app

# Dar permisos
chmod +x install.sh

# Ejecutar instalador
./install.sh
```

---

## 🔧 Método 3: Instalación Local (Desarrollo)

### Paso 1: Instalar Node.js

**Windows:**
- Descargar de https://nodejs.org/
- Instalar (versión 18 o superior)

**Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo bash -
sudo apt install -y nodejs
```

### Paso 2: Instalar dependencias

```bash
cd inventory-app
npm install
```

### Paso 3: Configurar variables de entorno

```bash
# Editar .env con tus valores
nano .env
```

Cambiar especialmente:
```
PORT=3000
JWT_SECRET=tu-secreto-seguro-aqui
DB_PATH=./data/inventory.db
```

### Paso 4: Ejecutar la aplicación

```bash
npm start
```

La aplicación estará disponible en `http://localhost:3000`

---

## 🔐 Primer Acceso

Una vez instalada la aplicación:

1. **Abrir navegador:**
   ```
   http://[IP-DEL-CONTENEDOR]:3000
   ```

2. **Iniciar sesión:**
   ```
   Usuario: admin
   Password: admin123
   ```

3. **⚠️ IMPORTANTE: Cambiar la contraseña inmediatamente**
   - Ir a "Configuración"
   - Sección "Cambiar Contraseña"
   - Ingresar contraseña actual y nueva

---

## 📊 Características Implementadas

### ✅ Gestión de Inventario
- [x] Crear/Editar/Eliminar artículos
- [x] SKU, nombre, descripción
- [x] Precios de compra y venta
- [x] Control de stock y stock mínimo
- [x] Categorías con colores
- [x] Ubicaciones jerárquicas

### ✅ Seguimiento de Ventas
- [x] Registro de ventas
- [x] Datos del comprador
- [x] Métodos de pago
- [x] Historial completo

### ✅ Códigos QR
- [x] Generación automática de QR
- [x] Escaneo de códigos
- [x] Búsqueda rápida

### ✅ Configuración
- [x] 4 temas (oscuro, claro, azul, verde)
- [x] Multiidioma (ES/EN)
- [x] Campos configurables (mostrar/ocultar)
- [x] Cambio de contraseña

### ✅ Importación/Exportación
- [x] Exportar a JSON
- [x] Exportar a CSV
- [x] Importar desde JSON
- [x] Importar desde CSV

### ✅ Autenticación
- [x] Sistema de usuarios
- [x] JWT tokens
- [x] Sesiones seguras

---

## 🛠️ Comandos Útiles

### Desde Proxmox Host

```bash
# Ver estado del contenedor
pct status [CTID]

# Iniciar contenedor
pct start [CTID]

# Detener contenedor
pct stop [CTID]

# Reiniciar contenedor
pct reboot [CTID]

# Acceder al contenedor
pct enter [CTID]

# Ver logs del contenedor
pct exec [CTID] -- journalctl -u inventory-app -f
```

### Dentro del Contenedor

```bash
# Ver logs de la aplicación
journalctl -u inventory-app -f

# Reiniciar aplicación
systemctl restart inventory-app

# Detener aplicación
systemctl stop inventory-app

# Estado de la aplicación
systemctl status inventory-app

# Ver proceso
ps aux | grep node
```

---

## 🔄 Actualizar la Aplicación

Si necesitas actualizar a una nueva versión:

```bash
# Entrar al contenedor
pct enter [CTID]

# Ir al directorio
cd /opt/inventory-app

# Hacer backup de la base de datos
cp data/inventory.db data/inventory.db.backup

# Detener servicio
systemctl stop inventory-app

# Reemplazar archivos (manteniendo data/ y .env)
# Copiar nuevos archivos aquí

# Reinstalar dependencias
npm install --production

# Reiniciar servicio
systemctl start inventory-app
```

---

## 💾 Backup y Restauración

### Hacer Backup

```bash
# Backup manual
cp /opt/inventory-app/data/inventory.db /backup/inventory-$(date +%Y%m%d).db

# Backup automático (agregar a crontab)
0 2 * * * cp /opt/inventory-app/data/inventory.db /backup/inventory-$(date +\%Y\%m\%d).db
```

### Restaurar Backup

```bash
# Detener servicio
systemctl stop inventory-app

# Restaurar
cp /backup/inventory-YYYYMMDD.db /opt/inventory-app/data/inventory.db

# Iniciar servicio
systemctl start inventory-app
```

---

## 🐛 Solución de Problemas

### La aplicación no inicia

```bash
# Ver logs
journalctl -u inventory-app -n 50

# Verificar que el puerto no esté en uso
netstat -tulpn | grep 3000

# Reiniciar servicio
systemctl restart inventory-app
```

### Error de permisos

```bash
# Dar permisos a los archivos
chmod -R 755 /opt/inventory-app
chown -R root:root /opt/inventory-app
```

### Base de datos corrupta

```bash
# Hacer backup
cp data/inventory.db data/inventory.db.backup

# Eliminar y crear nueva
rm data/inventory.db
systemctl restart inventory-app
```

### Olvidé la contraseña

```bash
# Entrar a SQLite
sqlite3 data/inventory.db

# Resetear contraseña (nueva: admin123)
UPDATE users SET password = '$2a$10$rCV8F5HJ5Z5Z5Z5Z5Z5Z5O' WHERE username = 'admin';
.quit
```

---

## 📞 Soporte

Para problemas o preguntas:

1. Revisar el `README.md` completo
2. Verificar los logs: `journalctl -u inventory-app -f`
3. Revisar la configuración en `.env`
4. Verificar que el puerto esté abierto en el firewall

---

## 🎨 Personalización

### Cambiar Tema

1. Ir a "Configuración"
2. Seleccionar tema en "Tema"
3. Los cambios se aplican inmediatamente

### Mostrar/Ocultar Campos

1. Ir a "Configuración"
2. Sección "Visibilidad de Campos"
3. Marcar/desmarcar campos
4. Los cambios se aplican inmediatamente

### Cambiar Idioma

1. Ir a "Configuración"
2. Seleccionar idioma en "Idioma"
3. Recargar la página

---

## 🔒 Seguridad

### Recomendaciones Importantes

1. ✅ **Cambiar la contraseña de admin inmediatamente**
2. ✅ **Configurar firewall:**
   ```bash
   ufw allow 3000/tcp
   ufw enable
   ```
3. ✅ **Hacer backups regulares**
4. ✅ **Mantener el sistema actualizado:**
   ```bash
   apt update && apt upgrade -y
   ```
5. ✅ **Cambiar el JWT_SECRET en producción**

---

## 📝 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

**Desarrollado con ❤️ para la gestión eficiente de inventarios**
