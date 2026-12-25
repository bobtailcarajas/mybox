# 📦 MyBox para Windows - v1.4.0

## 🚀 Instalación Rápida

### Opción 1: Instalación Manual (Recomendada)

1. **Descarga** la carpeta completa de MyBox
2. **Extrae** el contenido a una carpeta de tu elección
   - Por ejemplo: `C:\MyBox` o `%USERPROFILE%\MyBox`
3. **Ejecuta** `iniciar-mybox.bat`

¡Listo! El servidor se iniciará automáticamente y se abrirá tu navegador en `http://localhost:3000`

### Opción 2: Ejecutar Manualmente

1. Abre **Símbolo del sistema** (cmd) o **PowerShell**
2. Navega a la carpeta de MyBox:
   ```batch
   cd C:\MyBox
   ```
3. Ejecuta:
   ```batch
   mybox.exe
   ```
4. Abre tu navegador en `http://localhost:3000`

---

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env` en la carpeta de MyBox para personalizar la configuración:

```env
# Puerto del servidor (por defecto: 3000)
PORT=3000

# Ruta de la base de datos (por defecto: ./data/inventory.db)
DB_PATH=./data/inventory.db

# Secreto JWT (¡Cámbialo en producción!)
JWT_SECRET=tu-secreto-seguro-aqui

# Tiempo de expiración del token
JWT_EXPIRES_IN=7d

# Habilitar códigos QR
ENABLE_QR=true

# Tamaño máximo de archivo en bytes (10MB por defecto)
MAX_FILE_SIZE=10485760
```

### Puerto Personalizado

Si el puerto 3000 está ocupado, puedes cambiarlo:

```batch
:: Opción 1: Variable de entorno temporal
set PORT=8080
mybox.exe

:: Opción 2: Archivo .env
echo PORT=8080 > .env
mybox.exe
```

---

## 🗃️ Base de Datos

- **Ubicación:** `./data/inventory.db`
- **Se crea automáticamente** al primer inicio
- **Credenciales por defecto:**
  - Usuario: `admin`
  - Contraseña: `admin123`

### Backup de la Base de Datos

Para hacer una copia de seguridad:

```batch
copy data\inventory.db data\backup-inventory-%date:~10,4%%date:~7,2%%date:~4,2%.db
```

---

## 🔒 Seguridad

### Cambiar Contraseña de Admin

1. Inicia MyBox
2. Ve a **Configuración** → **Usuarios**
3. Cambia la contraseña del usuario `admin`

### Cambiar JWT_SECRET

**Importante:** Cambia el `JWT_SECRET` en producción:

```batch
:: Genera un secreto aleatorio
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

:: Agrégalo a .env
echo JWT_SECRET=tu-secreto-generado > .env
```

---

## 🛠️ Solución de Problemas

### El puerto 3000 ya está en uso

```batch
:: Ver qué proceso usa el puerto
netstat -ano | findstr :3000

:: Matar el proceso (reemplaza PID con el número del proceso)
taskkill /PID <PID> /F

:: O cambiar el puerto en .env
echo PORT=8080 > .env
```

### MyBox no se inicia

1. **Verifica** que `mybox.exe` existe en la carpeta
2. **Verifica** que la carpeta `data/` tiene permisos de escritura
3. **Ejecuta como administrador** si hay problemas de permisos

### Error "sqlite3" o "binding"

Asegúrate de que la carpeta `node_modules/sqlite3/lib/binding/` existe y contiene los binarios para Windows.

### Firewall de Windows

Si el firewall bloquea la conexión:

1. Abre **Firewall de Windows Defender**
2. Ve a **Configuración avanzada**
3. Crea una **Regla de entrada** para el puerto 3000 (o el que uses)
4. Permite la conexión para `mybox.exe`

---

## 📁 Estructura de Carpetas

```
MyBox/
├── mybox.exe              # Ejecutable principal
├── iniciar-mybox.bat      # Script de inicio
├── .env                   # Configuración (opcional)
├── data/
│   └── inventory.db       # Base de datos SQLite
└── public/                # Archivos estáticos (incluidos en el .exe)
```

---

## 🚀 Características

- ✅ Interfaz web moderna y responsive
- ✅ Gestión de inventario con códigos QR
- ✅ Reportes y estadísticas
- ✅ Notificaciones por email
- ✅ Etiquetas de envío
- ✅ Escáner QR integrado
- ✅ Importación desde Homebox
- ✅ Backup en la nube (Google Drive, Dropbox)

---

## 📞 Soporte

- **Repositorio:** https://github.com/bobtailcarajas/mybox
- **Issues:** https://github.com/bobtailcarajas/mybox/issues
- **Documentación:** Ver archivos .md en la carpeta raíz

---

## 📝 Licencia

MIT License - Ver archivo LICENSE para más detalles

---

**MyBox v1.4.0** - Sistema de gestión de inventario con códigos QR