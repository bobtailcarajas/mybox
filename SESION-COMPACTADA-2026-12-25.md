# 📦 SESIÓN COMPACTADA - MyBox v1.4.0
**Fecha:** 25 de Diciembre de 2026  
**Objetivo de la próxima sesión:** Crear versión instalable para Windows

---

## 🎯 ESTADO ACTUAL DEL PROYECTO

### ✅ v1.4.0 - COMPLETADA Y PUBLICADA

| Componente | Estado | Commit |
|------------|--------|--------|
| Backend notificaciones | ✅ | Incluido en v1.4.0 |
| Backend etiquetas envío | ✅ | Incluido en v1.4.0 |
| Backend reportes | ✅ | Incluido en v1.4.0 |
| Frontend reportes | ✅ | `eb8b554` |
| Frontend dashboard | ✅ | `a8f1089` |
| Frontend escáner QR | ✅ | `2ee5b61` |
| Importador Homebox automático | ✅ | `1dc7913` |
| Documentación actualizada | ✅ | `606a8dc` |
| Tag v1.4.0 | ✅ | Creado y publicado |
| Release GitHub | ✅ | https://github.com/bobtailcarajas/mybox/releases/tag/v1.4.0 |
| Producción actualizada | ✅ | CT 126 funcionando |

### 📊 Últimos commits en main:
```
606a8dc docs: actualizar documentación de migración Homebox y agregar conversor CSV
1dc7913 feat: importador CSV detecta y convierte automáticamente exports de Homebox
0e84ce6 seguridad: eliminar referencias al dominio publico mybox.3d2shopping.com
411f86b docs: actualizar README a v1.4.0 con nuevas funcionalidades y agregar .env.example
02edf75 feat: escanner QR mejorado v1.4.0 con jsQR e historial de escaneos
```

---

## 🏗️ INFRAESTRUCTURA

### Servidor de Producción
- **Host Proxmox:** 192.168.0.31:8006
- **CT MyBox:** ID 126, hostname `mybox`
- **IP:** 192.168.0.13/24
- **URL Local:** http://192.168.0.13:3000
- **URL Pública:** [URL-PUBLICA] (Cloudflare Tunnel)
- **OS:** Debian 12
- **Node:** v18.20.8
- **Servicio:** `systemctl status mybox`
- **Ruta app:** `/opt/mybox`
- **Base de datos:** `/opt/mybox/data/inventory.db`

### GitHub
- **Usuario:** bobtailcarajas
- **Repositorio:** https://github.com/bobtailcarajas/mybox
- **Token:** En archivo `.github-token` (gitignored)
- **Rama principal:** `main`
- **Tags:** `v1.0.0`, `v1.1.0`, `v1.2.0`, `v1.3.0`, `v1.4.0`

### Instalador
- **Script:** `mybox-install.sh`
- **One-liner:**
```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

---

## 📁 ESTRUCTURA DEL PROYECTO

```
mybox/
├── server.js                  # Servidor principal (Express)
├── package.json               # Dependencias (v1.4.0)
├── .env.example               # Variables de entorno
├── mybox-install.sh           # Instalador interactivo Proxmox
├── db/
│   └── database.js            # Esquema SQLite + tablas
├── routes/
│   ├── auth.js                # Autenticación JWT
│   ├── items.js               # Artículos + escaneo QR
│   ├── categories.js          # Categorías
│   ├── locations.js           # Ubicaciones
│   ├── contacts.js            # Contactos
│   ├── sales.js               # Ventas
│   ├── purchases.js           # Compras
│   ├── reports.js             # Reportes y estadísticas
│   ├── notifications.js       # Notificaciones email
│   ├── shipping-labels.js     # Etiquetas envío PDF
│   ├── photos.js              # Fotos artículos
│   ├── cloud-backup.js        # Backups nube
│   ├── config.js              # Configuración
│   ├── importExport.js        # Import/Export (con detección Homebox)
│   └── updates.js             # Verificación versiones
├── middleware/
│   └── auth.js                # Middleware JWT
├── scripts/
│   ├── migrar-homebox-a-mybox.js     # Migrador JSON (obsoleto)
│   └── convertir-homebox-csv.js      # Conversor CSV Homebox
├── public/
│   ├── index.html             # Frontend SPA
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

---

## 📦 DEPENDENCIAS (package.json)

```json
{
  "name": "mybox",
  "version": "1.4.0",
  "dependencies": {
    "express": "^4.18.2",
    "sqlite3": "^5.1.7",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "qrcode": "^1.5.3",
    "multer": "^1.4.5-lts.1",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "exceljs": "^4.4.0",
    "csv-parse": "^5.5.2",
    "axios": "^1.6.2",
    "form-data": "^4.0.0",
    "nodemailer": "^6.9.7",
    "google-auth-library": "^9.4.1",
    "googleapis": "^128.0.0",
    "dropbox": "^10.34.0",
    "archiver": "^6.0.1",
    "jsqr": "^1.4.0",
    "handlebars": "^4.7.8",
    "pdfkit": "^0.14.0"
  }
}
```

**Nota:** Chart.js y jsQR frontend se cargan desde CDN (cdnjs), no son dependencias npm.

---

## 🔧 VARIABLES DE ENTORNO

```env
PORT=3000
DB_PATH=./data/inventory.db
JWT_SECRET=tu-secreto-aqui
JWT_EXPIRES_IN=7d
ENABLE_QR=true
MAX_FILE_SIZE=10485760
```

---

## 🗃️ BASE DE DATOS

### Tablas principales:
- `users` - Usuarios (admin por defecto)
- `items` - Artículos del inventario
- `categories` - Categorías
- `locations` - Ubicaciones
- `contacts` - Contactos (clientes/proveedores)
- `sales` - Ventas
- `purchases` - Compras
- `notifications` - Historial notificaciones
- `scan_history` - Historial escaneos QR (nuevo en v1.4.0)

### Credenciales por defecto:
```
Usuario: admin
Contraseña: admin123
```

---

## 🚀 NUEVAS FUNCIONALIDADES v1.4.0

### 1. Página de Reportes
- 5 tipos: Inventario, Ventas, Compras, Valor, Stock Bajo
- Gráficos Chart.js (barras y donut)
- Filtros dinámicos
- Exportación CSV (separador `;`, BOM UTF-8)

### 2. Dashboard Mejorado
- 6 tarjetas de métricas
- Gráfico ventas 30 días
- Gráfico inventario por categoría
- Alertas stock bajo
- Últimas ventas/compras

### 3. Escáner QR con jsQR
- Decodificación real desde cámara
- Soporte QR MyBox (JSON), SKU, barra, ID
- Marco de superposición
- Historial de escaneos
- Debounce anti-repitición

### 4. Notificaciones Email
- Configuración SMTP
- Historial con estado
- Pruebas de conexión
- Reenvío de fallidas

### 5. Etiquetas de Envío
- Generación individual y por lote
- PDF con datos del contacto

### 6. Importador Homebox Automático
- Detección automática de CSV de Homebox
- Creación de categorías desde tags
- Creación de ubicaciones desde rutas
- Upsert por SKU

---

## 🔄 MIGRACIÓN DESDE HOMEBOX

### Importación directa (recomendada):
1. Exportar CSV desde Homebox
2. En MyBox: Importar/Exportar → Importar CSV
3. Seleccionar archivo CSV de Homebox directamente
4. MyBox detecta y convierte automáticamente

### Script conversor manual:
```bash
node scripts/convertir-homebox-csv.js homebox-entities.csv
```

---

## 🐛 BUGS CORREGIDOS EN v1.4.0

1. **Import de `db`** en reports.js, notifications.js, shipping-labels.js
2. **Query `sales_by_platform`** sin alias `s`
3. **Reporte compras por proveedor** fallback a vendor_name
4. **Métricas dashboard** COALESCE para valores NULL
5. **styles.css corrupto** bloque UTF-16 reparado
6. **POST /items/scan** parseInt con códigos no numéricos

---

## 📋 COMANDOS ÚTILES

### Conectar al contenedor:
```bash
pct exec 126 -- bash
```

### Actualizar código:
```bash
cd /opt/mybox
git fetch --all
git reset --hard origin/main
npm install --production
systemctl restart mybox
```

### Backup de base de datos:
```bash
pct exec 126 -- tar -czf - -C /opt/mybox data > /root/backup-mybox-$(date +%Y%m%d).tar.gz
```

### Ver logs:
```bash
pct exec 126 -- journalctl -u mybox -n 50 -f
```

### Ver versión:
```bash
pct exec 126 -- cat /opt/mybox/package.json | grep version
```

---

## 🎯 PRÓXIMA SESIÓN: VERSIÓN WINDOWS

### Objetivo
Crear una versión instalable para Windows con todas las funcionalidades de v1.4.0.

### Consideraciones técnicas

#### Opciones para empaquetar:
1. **pkg** (Vercel) - Convierte Node.js a ejecutable
   - `npm install -g pkg`
   - `pkg server.js --targets node18-win-x64 --output mybox.exe`
   - Limitación: no incluye node_modules automáticamente

2. **electron** - Aplicación de escritorio completa
   - Más pesado pero más funcionalidades
   - Permite usar sistema de archivos nativo

3. **Node.js portable + script de inicio**
   - Incluir Node.js portable en el instalador
   - Script .bat para iniciar el servidor
   - Más simple pero requiere Node.js

4. **Docker Desktop** - Contenedor para Windows
   - Requiere Docker instalado
   - Más complejo para usuarios finales

#### Recomendación: **pkg** o **Node.js portable**

### Pasos sugeridos:

1. **Preparar estructura para Windows**
   - Crear carpeta `windows/` o `build/`
   - Incluir server.js, package.json, public/, db/
   - Script de inicio (.bat o .exe)

2. **Manejar base de datos**
   - SQLite funciona en Windows sin cambios
   - Crear carpeta `data/` automáticamente
   - Inicializar DB si no existe

3. **Configuración**
   - Archivo .env o configuración inicial
   - Puerto configurable
   - Credenciales admin por defecto

4. **Instalador**
   - Usar Inno Setup, NSIS o similar
   - O simplemente un ZIP con instrucciones

5. **Servicio Windows (opcional)**
   - Usar node-windows o NSSM
   - Para ejecutar como servicio del sistema

### Archivos a revisar/crear:
- `package.json` - Agregar script de build
- `server.js` - Asegurar rutas relativas funcionen
- Crear `build-windows.js` o similar
- Crear instalador o ZIP distribuible

### Dependencias a verificar:
- `sqlite3` - Debe compilar para Windows
- `bcryptjs` - Pure JS, funciona
- `sharp` (si se usa) - Requiere binarios

---

## 📚 DOCUMENTACIÓN DISPONIBLE

- `README.md` - Documentación principal
- `CHANGELOG.md` - Historial de cambios
- `GUIA-MIGRACION-HOMEBOX-MYBOX.md` - Guía de migración
- `REPORTES-V1.4.0.md` - Documentación reportes
- `DASHBOARD-V1.4.0.md` - Documentación dashboard
- `ESCANNER-QR-V1.4.0.md` - Documentación escáner QR
- `NOTIFICACIONES-V1.4.0.md` - Documentación notificaciones
- `ETIQUETAS-ENVIO-V1.4.0.md` - Documentación etiquetas

---

## 🔐 SEGURIDAD

- **Nunca hardcodear** tokens o contraseñas
- **Token GitHub:** en `.github-token` (gitignored)
- **JWT_SECRET:** debe cambiarse en producción
- **Backup antes de actualizar** producción

---

## ✅ CHECKLIST PARA LA NUEVA SESIÓN

- [ ] Leer esta documentación
- [ ] Verificar estado del repositorio
- [ ] Decidir enfoque para Windows (pkg, electron, portable)
- [ ] Crear estructura de build
- [ ] Probar en Windows
- [ ] Crear instalador o ZIP
- [ ] Documentar proceso de instalación Windows
- [ ] Hacer commit y push

---

*Documento generado automáticamente al final de la sesión del 25 de Diciembre de 2026.*
*MyBox v1.4.0 - Completada y publicada.*