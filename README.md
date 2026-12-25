# MyBox - Sistema de Gestión de Inventario

[![Version](https://img.shields.io/badge/version-1.4.0-blue.svg)](https://github.com/bobtailcarajas/mybox/releases)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Proxmox](https://img.shields.io/badge/Proxmox-Compatible-orange.svg)](https://www.proxmox.com/)
[![Windows](https://img.shields.io/badge/Windows-Instalable%20(0%20Node.js)-0078D6.svg?logo=windows)](https://github.com/bobtailcarajas/mybox/releases/tag/v1.4.0-windows)

Aplicación web completa para la gestión de inventario con códigos QR, notificaciones por email, etiquetas de envío y reportes avanzados. Diseñada para ejecutarse en contenedores LXC de Proxmox, como versión instalable para Windows, o como instalación local.

## 🚀 Instalación Rápida en Windows

**Descarga y ejecuta, sin necesidad de instalar Node.js:**

1. Descarga el ZIP desde [GitHub Releases](https://github.com/bobtailcarajas/mybox/releases/tag/v1.4.0-windows):

   ```
   https://github.com/bobtailcarajas/mybox/releases/download/v1.4.0-windows/MyBox-v1.4.0-Windows.zip
   ```

2. Extrae el contenido a una carpeta (por ejemplo `C:\MyBox`)
3. Ejecuta `iniciar-mybox.bat`
4. Abre tu navegador en `http://localhost:3000`

**Credenciales por defecto:** `admin` / `admin123`

> 💡 También puedes instalar MyBox como **servicio de Windows** (se inicia automáticamente con el sistema) ejecutando `INSTALAR-COMO-SERVICIO.bat` como administrador. Ver la [guía completa para Windows](windows/README-WINDOWS.md).

## 🚀 Instalación Rápida en Proxmox

**Instalador interactivo estilo Proxmox Helper Scripts:**

```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

**El instalador te guiará paso a paso:**
- ✅ Detección de instalaciones existentes (actualiza o crea nueva)
- ✅ Configuración por defecto o avanzada
- ✅ Elección de ID, hostname, disco, RAM, CPU
- ✅ Configuración de red (IP estática o DHCP)
- ✅ Menú de gestión integrado después de la instalación

**Para actualizar una instalación existente**, vuelve a ejecutar el mismo comando: el instalador detecta el contenedor y actualiza el código desde GitHub automáticamente.

### 🎉 Novedades en v1.4.0

- 📧 **Sistema de notificaciones por email**: historial, configuración SMTP, pruebas y reenvío de fallidas
- 🏷️ **Etiquetas de envío para contactos**: generación individual y por lote en PDF
- 📊 **Página de Reportes y Estadísticas**: 5 tipos de reportes con gráficos (Chart.js) y exportación CSV
- 📈 **Dashboard mejorado**: métricas clave, gráfico de ventas 30 días, inventario por categoría y alertas de stock bajo
- 📱 **Escáner QR mejorado**: decodificación real con jsQR, historial de escaneos y soporte para múltiples formatos de código

[Ver CHANGELOG completo →](CHANGELOG.md)

## 📦 Características

### Gestión de inventario
- ✅ **Artículos** con SKU, nombre, descripción, precios de compra y venta
- ✅ **Control de stock** con stock mínimo y alertas
- ✅ **Categorías y ubicaciones** personalizables
- ✅ **Fotos de artículos** (múltiples por artículo)
- ✅ **Códigos QR** generados automáticamente para artículos, contactos y ubicaciones

### Ventas y compras
- ✅ **Registro de ventas** con comprador, plataforma y método de pago
- ✅ **Registro de compras** con proveedor
- ✅ **Contactos** (clientes y proveedores) con datos de envío para etiquetas
- ✅ **Historial completo** con filtros y búsqueda

### Reportes y estadísticas (v1.4.0)
- ✅ **5 tipos de reportes**: Inventario, Ventas, Compras, Valor del Inventario, Stock Bajo
- ✅ **Gráficos** con Chart.js: ingresos por período, ventas por plataforma, coste por período, compras por proveedor, valor compra vs venta
- ✅ **Tarjetas de resumen** con métricas clave
- ✅ **Filtros dinámicos** por categoría, ubicación, período y agrupación
- ✅ **Exportación CSV** compatible con Excel en español

### Dashboard (v1.4.0)
- ✅ **6 tarjetas de métricas**: total artículos, valor inventario, ventas hoy, ventas del mes, stock bajo, ingresos totales
- ✅ **Gráfico de ventas** de los últimos 30 días
- ✅ **Gráfico de inventario** por categoría
- ✅ **Alertas de stock bajo** y listas de últimas ventas/compras

### Escáner QR (v1.4.0)
- ✅ **Decodificación real con jsQR** desde la cámara del dispositivo
- ✅ **Soporte para múltiples códigos**: QR de MyBox (JSON), SKU, código de barras e ID
- ✅ **Marco de superposición** e indicador de estado en tiempo real
- ✅ **Historial de escaneos** con artículos encontrados y no encontrados
- ✅ **Búsqueda manual** por código como alternativa

### Notificaciones y etiquetas (v1.4.0)
- ✅ **Notificaciones por email** (SMTP): historial con estado, configuración y pruebas
- ✅ **Etiquetas de envío** en PDF para contactos, individuales o por lote

### Otros
- ✅ **Importación/Exportación** en JSON y CSV (compatible con otros sistemas)
- ✅ **Backups en la nube** (Google Drive, Dropbox) y respaldo local
- ✅ **Configuración personalizable**: temas (oscuro, claro, azul, verde), campos visibles, idioma (ES/EN)
- ✅ **PWA**: instalable como aplicación en el móvil/escritorio
- ✅ **Autenticación segura** con JWT

## 📋 Requisitos

### Para Windows (ejecutable autocontenido):
- Windows 10 o superior (x64)
- **No requiere Node.js ni dependencias externas**

### Para instalación manual:
- Node.js 18 o superior
- SQLite 3
- npm

### Para Proxmox LXC:
- Proxmox VE 7.x o superior
- Contenedor LXC con Debian 12
- Mínimo 512MB RAM
- Mínimo 8GB de disco

## 🛠️ Instalación

### Opción 1: Windows (ejecutable autocontenido)

Descarga el ZIP de [GitHub Releases](https://github.com/bobtailcarajas/mybox/releases/tag/v1.4.0-windows), extráelo y ejecuta `iniciar-mybox.bat`. No requiere Node.js. Ver la [guía completa para Windows](windows/README-WINDOWS.md).

### Opción 2: Instalador interactivo Proxmox (Recomendado en Linux)

```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

El instalador crea el contenedor LXC (o detecta uno existente para actualizarlo), instala Node.js, configura el servicio `mybox` y deja la aplicación accesible en el puerto 3000.

### Opción 3: Instalación manual en LXC existente

```bash
# Acceder al contenedor
pct enter [CTID]

# Clonar el repositorio
cd /opt
git clone https://github.com/bobtailcarajas/mybox.git
cd mybox

# Instalar dependencias y arrancar
npm install --production
node server.js
```

Para ejecutarlo como servicio, crea una unidad systemd (`/etc/systemd/system/mybox.service`) que ejecute `node /opt/mybox/server.js` y reiníciala con `systemctl`.

### Opción 4: Instalación local (desarrollo)

```bash
# Clonar el proyecto
git clone https://github.com/bobtailcarajas/mybox.git
cd mybox

# Instalar dependencias
npm install

# Configurar variables de entorno (opcional)
cp .env.example .env

# Iniciar la aplicación
npm start
```

La aplicación estará disponible en `http://localhost:3000`.

### Variables de entorno

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `PORT` | Puerto del servidor | `3000` |
| `DB_PATH` | Ruta de la base de datos SQLite | `./data/inventory.db` |
| `JWT_SECRET` | Secreto para firmar los tokens JWT | — (requerido) |
| `JWT_EXPIRES_IN` | Duración de los tokens JWT | `7d` |
| `ENABLE_QR` | Generación automática de QR al crear artículos | `true` |
| `MAX_FILE_SIZE` | Tamaño máximo de archivos subidos (bytes) | `10485760` (10 MB) |

## 🔐 Credenciales por defecto

```
Usuario: admin
Contraseña: admin123
```

**⚠️ IMPORTANTE:** Cambia la contraseña después del primer login.

## 📖 Uso

### Acceder a la aplicación

```
http://localhost:3000            (instalación local o Windows)
http://[IP-DEL-CONTENEDOR]:3000  (instalación en Proxmox LXC)
```

### Gestión de artículos

1. **Crear artículo:** ve a "Artículos" → "Nuevo Artículo" y completa los campos. Al crearlo se genera su código QR automáticamente.
2. **Buscar artículo:** usa el buscador, filtra por categoría o ubicación, o escanea su código QR.
3. **Ver/descargar QR:** desde la lista de artículos, botón de QR en cada artículo.

### Dashboard

La página de inicio muestra las métricas clave del inventario: total de artículos, valor, ventas del día y del mes, stock bajo e ingresos totales, además de gráficos de ventas (30 días) e inventario por categoría, alertas de stock bajo y las últimas ventas/compras.

### Reportes y estadísticas

1. Ve a "Reportes"
2. Elige el tipo de reporte (Inventario, Ventas, Compras, Valor, Stock Bajo)
3. Ajusta los filtros (categoría, ubicación, período, agrupación)
4. Pulsa "Generar Reporte" para ver tarjetas, tablas y gráficos
5. Exporta a CSV con el botón "Exportar" (compatible con Excel en español)

### Escáner QR

1. Ve a "Escanear QR"
2. Permite el acceso a la cámara y encuadra el código en el marco
3. El artículo se muestra al detectarlo (con badge de stock bajo si aplica)
4. Alternativa: introduce el código manualmente (SKU, barra o ID)
5. Consulta el historial de escaneos recientes en la tarjeta lateral

### Ventas y compras

1. Ve a "Ventas" (o "Compras") → "Nueva Venta"
2. Selecciona el artículo, indica cantidad y precio
3. Registra comprador (ventas) o proveedor (compras)
4. Guarda: el stock se actualiza automáticamente

### Notificaciones por email

1. Ve a "Notificaciones"
2. Configura el servidor SMTP (host, puerto, usuario, contraseña, remitente)
3. Prueba la configuración con el botón de prueba
4. El historial muestra las notificaciones enviadas y permite reenviar las fallidas

### Etiquetas de envío

1. Ve a "Contactos"
2. En cada contacto con dirección, usa "Ver QR"/etiquetas para generar la etiqueta de envío en PDF
3. También disponible la generación por lote

### Configuración

- **Tema:** oscuro, claro, azul o verde
- **Idioma:** español o inglés
- **Campos visibles:** activa/desactiva campos según tus necesidades
- **Cambio de contraseña:** en configuración → Cuenta

## 🔄 Importación/Exportación

### Exportar datos

1. Ve a "Importar/Exportar"
2. Selecciona el formato (JSON o CSV)
3. Descarga el archivo

### Importar datos

1. Prepara tu archivo en formato JSON o CSV
2. Ve a "Importar/Exportar" → "Importar"
3. Selecciona el archivo y revisa el resultado

### Formato compatible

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

### Migración desde Homebox

Si vienes de Homebox, **la importación es automática**:

1. Exporta tus datos desde Homebox (Configuración → Exportar)
2. En MyBox, ve a "Importar/Exportar" → "Importar CSV"
3. Selecciona directamente el archivo CSV de Homebox
4. MyBox detecta el formato y convierte todo automáticamente

También puedes usar el conversor manual si prefieres revisar los datos antes:

```bash
node scripts/convertir-homebox-csv.js homebox-entities.csv
```

Ver [GUIA-MIGRACION-HOMEBOX-MYBOX.md](GUIA-MIGRACION-HOMEBOX-MYBOX.md) para más detalles.

## 🐳 Comandos de gestión del contenedor

### Desde el host Proxmox:

```bash
# Ver estado del contenedor
pct status [CTID]

# Iniciar/detener/reiniciar contenedor
pct start [CTID]
pct stop [CTID]
pct reboot [CTID]

# Acceder al contenedor
pct enter [CTID]

# Ver logs de la aplicación
pct exec [CTID] -- journalctl -u mybox -n 50 -f

# Reiniciar la aplicación
pct exec [CTID] -- systemctl restart mybox
```

### Dentro del contenedor:

```bash
# Ver logs de la aplicación
journalctl -u mybox -n 50 -f

# Reiniciar aplicación
systemctl restart mybox

# Estado de la aplicación
systemctl status mybox

# Ver versión instalada
cat /opt/mybox/package.json | grep version
```

## 🛠️ Solución de problemas

### La aplicación no inicia

```bash
# Ver logs
journalctl -u mybox -n 50

# Reiniciar servicio
systemctl restart mybox
```

### Error de puerto en uso

```bash
# Cambiar puerto en .env
nano /opt/mybox/.env
# Cambiar PORT=3000 a otro puerto

# Reiniciar
systemctl restart mybox
```

### Base de datos corrupta

```bash
# Detener servicio
systemctl stop mybox

# Hacer backup
cp /opt/mybox/data/inventory.db /opt/mybox/data/inventory.db.backup

# Eliminar y reiniciar (CREARÁ NUEVA DB)
rm /opt/mybox/data/inventory.db
systemctl start mybox
```

### Los gráficos o el escáner QR no funcionan

Chart.js y jsQR se cargan desde CDN (cdnjs). Si no hay conexión a internet, las tablas y tarjetas siguen funcionando pero los gráficos y la decodificación por cámara se omiten. Usa la entrada manual de códigos como alternativa.

### En Windows

- **El puerto 3000 está ocupado:** cambia `PORT` en el archivo `.env` o usa `set PORT=8080` antes de ejecutar `mybox.exe`.
- **SmartScreen al ejecutar el .exe:** es un aviso normal de ejecutables sin firmar. Pulsa "Más información" → "Ejecutar de todos modos".
- **Firewall bloquea la conexión:** crea una regla de entrada para el puerto 3000 en el Firewall de Windows Defender.

Ver la [guía completa para Windows](windows/README-WINDOWS.md) para más detalles.

## 🔒 Seguridad

### Recomendaciones importantes:

1. **Cambiar contraseña de admin inmediatamente**
2. **Configurar firewall:**
   ```bash
   ufw allow 3000/tcp
   ufw enable
   ```

3. **Hacer backups regulares:**
   ```bash
   # Backup manual (desde el host Proxmox)
   pct exec [CTID] -- tar -czf - -C /opt/mybox data > /root/backup-mybox-$(date +%Y%m%d).tar.gz

   # Backup automático (cron en el host Proxmox)
   0 2 * * * pct exec [CTID] -- tar -czf - -C /opt/mybox data > /root/backup-mybox-$(date +\%Y\%m\%d).tar.gz
   ```

4. **Mantener el sistema actualizado:**
   ```bash
   apt update && apt upgrade -y
   ```

## 📊 Estructura del proyecto

```
mybox/
├── server.js                  # Servidor principal (Express)
├── package.json               # Dependencias
├── .env                       # Variables de entorno
├── mybox-install.sh           # Instalador interactivo Proxmox
├── build-windows.js           # Script de build para Windows (pkg)
├── pkg.config.json            # Configuración de pkg
├── windows/                   # Scripts y documentación para Windows
│   ├── iniciar-mybox.bat
│   ├── DETENER-MYBOX.bat
│   ├── INSTALAR-COMO-SERVICIO.bat
│   ├── DESINSTALAR-SERVICIO.bat
│   └── README-WINDOWS.md
├── db/
│   └── database.js            # Esquema y configuración de la BD SQLite
├── routes/
│   ├── auth.js                # Autenticación (JWT)
│   ├── items.js               # Artículos + escaneo QR + QR codes
│   ├── categories.js          # Categorías
│   ├── locations.js           # Ubicaciones
│   ├── contacts.js            # Contactos (clientes/proveedores)
│   ├── sales.js               # Ventas
│   ├── purchases.js           # Compras
│   ├── reports.js             # Reportes y estadísticas
│   ├── notifications.js       # Notificaciones por email (SMTP)
│   ├── shipping-labels.js     # Etiquetas de envío (PDF)
│   ├── photos.js              # Fotos de artículos
│   ├── cloud-backup.js        # Backups en la nube
│   ├── config.js              # Configuración
│   ├── importExport.js        # Import/Export JSON/CSV
│   └── updates.js             # Verificación de versiones
├── middleware/
│   └── auth.js                # Middleware JWT
├── scripts/
│   └── migrar-homebox-a-mybox.js  # Migración desde Homebox
├── public/
│   ├── index.html             # Frontend (SPA)
│   ├── manifest.json          # PWA
│   ├── icons/                 # Iconos PWA
│   ├── css/
│   │   ├── styles.css         # Estilos
│   │   └── themes.css         # Temas
│   └── js/
│       ├── api.js             # Cliente API
│       └── app.js             # Aplicación
├── install/                   # Funciones del instalador
├── docs/                      # Documentación adicional
└── data/
    └── inventory.db           # Base de datos SQLite
```

## 📚 Documentación

- [CHANGELOG.md](CHANGELOG.md) — Historial de cambios
- [windows/README-WINDOWS.md](windows/README-WINDOWS.md) — Instalación y uso en Windows
- [REPORTES-V1.4.0.md](REPORTES-V1.4.0.md) — Página de reportes
- [DASHBOARD-V1.4.0.md](DASHBOARD-V1.4.0.md) — Dashboard mejorado
- [ESCANNER-QR-V1.4.0.md](ESCANNER-QR-V1.4.0.md) — Escáner QR con jsQR
- [NOTIFICACIONES-V1.4.0.md](NOTIFICACIONES-V1.4.0.md) — Notificaciones por email
- [ETIQUETAS-ENVIO-V1.4.0.md](ETIQUETAS-ENVIO-V1.4.0.md) — Etiquetas de envío
- [GUIA-MIGRACION-HOMEBOX-MYBOX.md](GUIA-MIGRACION-HOMEBOX-MYBOX.md) — Migración desde Homebox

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