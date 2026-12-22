# Guía de Configuración en GitHub

Esta guía te ayudará a configurar el repositorio de MyBox en GitHub.

## 📋 Pasos para crear el repositorio

### 1. Crear el repositorio en GitHub

1. Ve a [GitHub](https://github.com) e inicia sesión
2. Haz clic en el botón "+" en la esquina superior derecha
3. Selecciona "New repository"
4. Completa los datos:
   - **Repository name**: `mybox`
   - **Description**: `MyBox - Aplicación de gestión de inventario con códigos QR para Proxmox`
   - **Visibility**: Public
   - **Add a README file**: No (ya lo tenemos)
   - **Add .gitignore**: No (ya lo tenemos)
   - **Choose a license**: No (ya lo tenemos)

5. Haz clic en "Create repository"

### 2. Conectar el repositorio local con GitHub

Abre PowerShell o Git Bash en la carpeta del proyecto y ejecuta:

```powershell
# Inicializar git (si no está inicializado)
git init

# Agregar todos los archivos
git add .

# Hacer el primer commit
git commit -m "Initial commit: MyBox v1.0.0

- Sistema completo de gestión de inventario
- Códigos QR automáticos
- 4 temas visuales
- Multiidioma (ES/EN)
- Scripts de instalación para Proxmox
- Documentación completa"

# Agregar el repositorio remoto (reemplaza tu-usuario con tu usuario de GitHub)
git remote add origin https://github.com/tu-usuario/mybox.git

# Cambiar a la rama main
git branch -M main

# Subir los archivos
git push -u origin main
```

### 3. Crear la primera release

1. Ve a tu repositorio en GitHub
2. Haz clic en "Releases" en la barra lateral derecha
3. Haz clic en "Create a new release"
4. Completa los datos:
   - **Choose a tag**: `v1.0.0` (esto creará el tag automáticamente)
   - **Release title**: `MyBox v1.0.0 - Versión inicial`
   - **Describe this release**:
     ```markdown
     ## 🎉 Primera versión de MyBox
     
     ### Características principales
     - ✨ Sistema completo de gestión de inventario
     - 📦 CRUD completo de artículos
     - 🏷️ Categorías con colores
     - 📍 Ubicaciones jerárquicas
     - 💰 Registro de ventas
     - 🎫 Códigos QR automáticos
     - 🎨 4 temas visuales
     - 🌍 Multiidioma (ES/EN)
     - 📥 Importación/Exportación JSON/CSV
     - 🔐 Autenticación segura
     
     ### Instalación
     ```bash
     bash -c "$(wget -qLO - https://raw.githubusercontent.com/tu-usuario/mybox/main/mybox-install.sh)"
     ```
     
     ### Documentación
     - [README.md](README.md)
     - [CHANGELOG.md](CHANGELOG.md)
     ```
   - **Attach binaries**: Opcional, puedes subir el zip
5. Haz clic en "Publish release"

### 4. Configurar la URL del repositorio

Actualiza estos archivos con tu usuario de GitHub:

**package.json:**
```json
"repository": {
  "type": "git",
  "url": "https://github.com/TU-USUARIO/mybox.git"
}
```

**mybox-install.sh:**
```bash
GITHUB_REPO="tu-usuario/mybox"
GITHUB_RAW="https://raw.githubusercontent.com"
```

**README.md:**
Actualiza todas las referencias a `tu-usuario` con tu usuario real.

### 5. Agregar topics (opcional)

En la página principal del repositorio, haz clic en el icono de engranaje ⚙️ junto a "About" y agrega estos topics:
- `inventory`
- `qr-code`
- `proxmox`
- `lxc`
- `nodejs`
- `express`
- `sqlite`
- `inventory-management`
- `homebox-alternative`

## 🔄 Flujo de trabajo para futuras actualizaciones

### Crear una nueva versión

```powershell
# 1. Hacer cambios en el código
# 2. Actualizar la versión en package.json
# 3. Actualizar CHANGELOG.md

# 4. Agregar y hacer commit
git add .
git commit -m "feat: nueva funcionalidad X

- Descripción del cambio
- Más detalles si es necesario"

# 5. Crear un tag
git tag -a v1.1.0 -m "MyBox v1.1.0

- Nueva funcionalidad X
- Mejoras en Y
- Correcciones de bugs"

# 6. Subir cambios y tag
git push origin main
git push origin v1.1.0
```

### Crear una release en GitHub

1. Ve a "Releases" → "Draft a new release"
2. Selecciona el tag que acabas de crear
3. Completa el título y descripción
4. Publica la release

## 📝 Convenciones de commits

Usa prefijos semánticos:

- `feat:` Nueva funcionalidad
- `fix:` Corrección de bug
- `docs:` Cambios en documentación
- `style:` Cambios de formato
- `refactor:` Refactorización de código
- `test:` Agregar tests
- `chore:` Tareas de mantenimiento

Ejemplos:
```
feat: agregar escaneo QR real con jsQR
fix: corregir cálculo de stock en ventas
docs: actualizar guía de instalación
```

## 🎯 Estructura de branches recomendada

- `main`: Código estable en producción
- `develop`: Código en desarrollo
- `feature/nombre-feature`: Nuevas funcionalidades
- `hotfix/nombre-fix`: Correcciones urgentes

## 📦 Archivos importantes para el repositorio

Asegúrate de incluir:

- ✅ `README.md` - Documentación principal
- ✅ `LICENSE` - Licencia MIT
- ✅ `CHANGELOG.md` - Historial de cambios
- ✅ `.gitignore` - Archivos ignorados por git
- ✅ `mybox-install.sh` - Script de instalación
- ✅ `package.json` - Dependencias
- ✅ Todo el código fuente

## 🔗 Enlaces útiles

- [GitHub Docs](https://docs.github.com/)
- [Git SCM](https://git-scm.com/doc)
- [Semantic Versioning](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/)
- [Conventional Commits](https://www.conventionalcommits.org/)

---

**¿Necesitas ayuda?** Abre un issue en el repositorio.
