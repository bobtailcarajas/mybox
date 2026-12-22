# MyBox - Sistema de Gestión de Inventario

[![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)](https://github.com/bobtailcarajas/mybox/releases)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Proxmox](https://img.shields.io/badge/Proxmox-Compatible-orange.svg)](https://www.proxmox.com/)

Aplicación web completa para la gestión de inventario con códigos QR, diseñada para ejecutarse en contenedores LXC de Proxmox.

## 🚀 Instalación Rápida en Proxmox

**Instalador interactivo estilo Proxmox Helper Scripts:**

```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

**El instalador te guiará paso a paso:**
- ✅ Configuración por defecto o avanzada
- ✅ Elección de ID, hostname, disco, RAM, CPU
- ✅ Configuración de red (IP estática o DHCP)
- ✅ Menú de gestión integrado después de la instalación

### 🎯 Novedades en v1.1.0

- ✨ **Instalador interactivo** con menús whiptail
- ✨ **Menú de gestión** integrado en el contenedor
- ✨ **Respaldo automático** diario
- ✨ **Actualización automática** con un comando
- ✨ **Cambio de contraseña** desde el menú

[Ver guía completa de instalación →](GUIA-INSTALACION-V1.1.md)

## 📦 Características

- ✅ **Gestión completa de inventario**
  - Artículos con SKU, nombre, descripción
  - Precios de compra y venta
  - Control de stock y stock mínimo
  - Categorías y ubicaciones

- ✅ **Seguimiento de ventas**
  - Registro de ventas con comprador
  - Métodos de pago
  - Historial completo

- ✅ **Códigos QR**
  - Generación automática de QR para cada artículo
  - Escaneo de códigos QR y barras
  - Búsqueda rápida por código

- ✅ **Importación/Exportación**
  - Compatible con formatos JSON y CSV
  - Importación desde otros sistemas
  - Exportación de datos completa

- ✅ **Configuración personalizable**
  - Múltiples temas (oscuro, claro, azul, verde)
  - Campos configurables (mostrar/ocultar)
  - Soporte multiidioma (ES/EN)

- ✅ **Autenticación segura**
  - Sistema de usuarios con JWT
  - Cambio de contraseña
  - Sesiones seguras

## 📋 Requisitos

### Para instalación manual:
- Node.js 18 o superior
- SQLite 3
- npm o yarn

### Para Proxmox LXC:
- Proxmox VE 7.x o superior
- Contenedor LXC con Debian 12
- Mínimo 512MB RAM
- Mínimo 8GB de disco

## 🛠️ Instalación

### Opción 1: Instalación en Proxmox (Recomendado)

1. **Subir los archivos al servidor Proxmox:**
```bash
# Copiar la carpeta inventory-app al servidor
scp -r inventory-app/ root@proxmox-server:/root/
```

2. **Ejecutar el instalador de Proxmox:**
```bash
cd inventory-app
chmod +x install-proxmox.sh
sudo ./install-proxmox.sh
```

3. **Seguir las instrucciones del asistente:**
   - Nombre del contenedor
   - ID del contenedor
   - Memoria y disco
   - Puerto de la aplicación

### Opción 2: Instalación manual en LXC existente

1. **Acceder al contenedor LXC:**
```bash
pct enter [CTID]
```

2. **Copiar archivos al contenedor:**
```bash
# Desde Proxmox host
pct push [CTID] ./inventory-app/ /opt/
```

3. **Ejecutar el script de instalación:**
```bash
# Dentro del contenedor
cd /opt/inventory-app
chmod +x install.sh
./install.sh
```

### Opción 3: Instalación local (desarrollo)

```bash
# Clonar/descargar el proyecto
cd inventory-app

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tu configuración

# Iniciar la aplicación
npm start
```

## 🔐 Credenciales por defecto

```
Usuario: admin
Contraseña: admin123
```

**⚠️ IMPORTANTE:** Cambia la contraseña después del primer login.

## 📖 Uso

### Acceder a la aplicación

Una vez instalada, accede desde tu navegador:

```
http://[IP-DEL-CONTENEDOR]:3000
```

### Gestión de artículos

1. **Crear artículo:**
   - Ve a "Artículos" → "Nuevo Artículo"
   - Completa los campos requeridos
   - Guarda

2. **Buscar artículo:**
   - Usa el buscador en la página de artículos
   - Filtra por categoría o ubicación
   - Escanea código QR

3. **Generar código QR:**
   - Al crear un artículo, se genera automáticamente
   - Puedes ver y descargar el QR desde la lista de artículos

### Registro de ventas

1. Ve a "Ventas" → "Nueva Venta"
2. Selecciona el artículo
3. Indica cantidad y precio
4. Registra los datos del comprador
5. Guarda

### Configuración

- **Tema:** Cambia entre oscuro, claro, azul o verde
- **Idioma:** Español o inglés
- **Campos visibles:** Activa/desactiva campos según tus necesidades
- **Cambio de contraseña:** En configuración → Cuenta

## 🔄 Importación/Exportación

### Exportar datos

1. Ve a "Importar/Exportar"
2. Selecciona el formato (JSON o CSV)
3. Descarga el archivo

### Importar datos

1. Prepara tu archivo en formato JSON o CSV
2. Ve a "Importar/Exportar" → "Importar"
3. Selecciona el archivo
4. Revisa el resultado de la importación

### Formato compatible

El sistema acepta los siguientes formatos:

**JSON:**
```json
{
  "items": [
    {
      "sku": "ABC123",
      "name": "Producto Ejemplo",
      "description": "Descripción",
      "purchase_price": 10.99,
      "sale_price": 19.99,
      "quantity": 50,
      "category": "Electrónica",
      "location": "Almacén"
    }
  ]
}
```

**CSV:**
```csv
sku,name,description,purchase_price,sale_price,quantity,category,location
ABC123,Producto Ejemplo,Descripción,10.99,19.99,50,Electrónica,Almacén
```

## 🐳 Comandos de gestión del contenedor

### Desde Proxmox host:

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

### Dentro del contenedor:

```bash
# Ver logs de la aplicación
journalctl -u inventory-app -f

# Reiniciar aplicación
systemctl restart inventory-app

# Detener aplicación
systemctl stop inventory-app

# Estado de la aplicación
systemctl status inventory-app
```

## 🛠️ Solución de problemas

### La aplicación no inicia

```bash
# Ver logs
journalctl -u inventory-app -n 50

# Reiniciar servicio
systemctl restart inventory-app
```

### Error de puerto en uso

```bash
# Cambiar puerto en .env
nano /opt/inventory-app/.env
# Cambiar PORT=3000 a otro puerto

# Reiniciar
systemctl restart inventory-app
```

### Base de datos corrupta

```bash
# Detener servicio
systemctl stop inventory-app

# Hacer backup
cp /opt/inventory-app/data/inventory.db /opt/inventory-app/data/inventory.db.backup

# Eliminar y reiniciar (CREARÁ NUEVA DB)
rm /opt/inventory-app/data/inventory.db
systemctl start inventory-app
```

## 🔒 Seguridad

### Recomendaciones importantes:

1. **Cambiar contraseña de admin inmediatamente**
2. **Configurar firewall:**
   ```bash
   ufw allow [PUERTO]/tcp
   ufw enable
   ```

3. **Hacer backups regulares:**
   ```bash
   # Backup manual
   cp /opt/inventory-app/data/inventory.db /backup/inventory-$(date +%Y%m%d).db
   
   # Backup automático (cron)
   0 2 * * * cp /opt/inventory-app/data/inventory.db /backup/inventory-$(date +\%Y\%m\%d).db
   ```

4. **Mantener el sistema actualizado:**
   ```bash
   apt update && apt upgrade -y
   ```

## 📊 Estructura del proyecto

```
inventory-app/
├── server.js              # Servidor principal
├── package.json           # Dependencias
├── .env                   # Variables de entorno
├── install.sh            # Script de instalación
├── install-proxmox.sh    # Instalador Proxmox
├── db/
│   └── database.js       # Configuración de BD
├── routes/
│   ├── auth.js           # Autenticación
│   ├── items.js          # Artículos
│   ├── categories.js     # Categorías
│   ├── locations.js      # Ubicaciones
│   ├── sales.js          # Ventas
│   ├── config.js         # Configuración
│   └── importExport.js   # Import/Export
├── middleware/
│   └── auth.js           # Middleware JWT
├── public/
│   ├── index.html        # Frontend
│   ├── css/
│   │   ├── styles.css    # Estilos
│   │   └── themes.css    # Temas
│   └── js/
│       ├── api.js        # Cliente API
│       └── app.js        # Aplicación
└── data/
    └── inventory.db      # Base de datos SQLite
```

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 💡 Soporte

Para soporte y preguntas:
- Revisa la documentación
- Abre un issue en el repositorio
- Contacta al equipo de desarrollo

---

**Desarrollado con ❤️ para la gestión eficiente de inventarios**