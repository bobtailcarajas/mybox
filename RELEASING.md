# Guía de Lanzamiento - MyBox

Esta guía describe el proceso para lanzar nuevas versiones de MyBox.

## 📋 Proceso de Lanzamiento

### 1. Preparación

#### Actualizar versión en package.json

```json
{
  "name": "mybox",
  "version": "1.1.0",  // ← Actualizar aquí
  ...
}
```

#### Actualizar CHANGELOG.md

```markdown
## [1.1.0] - 2025-01-15

### Agregado
- ✨ Nueva funcionalidad X
- 🎯 Mejora en Y

### Corregido
- 🐛 Bug fix en Z

### Cambiado
- ⚠️ Cambio breaking en W (si aplica)
```

#### Actualizar VERSION-HISTORY.md

Agregar entrada para la nueva versión con:
- Fecha de lanzamiento
- Características principales
- Estadísticas
- Notas de la versión

### 2. Testing

```bash
# Instalar dependencias
npm install

# Ejecutar tests (cuando existan)
npm test

# Probar manualmente
npm start

# Verificar en diferentes navegadores
# Verificar en dispositivos móviles
# Verificar instalación limpia
```

### 3. Commit y Tag

```powershell
# Agregar todos los cambios
git add .

# Commit con mensaje descriptivo
git commit -m "chore: prepare v1.1.0 release

- Actualizar versión a 1.1.0
- Actualizar CHANGELOG.md
- Actualizar VERSION-HISTORY.md
- Documentar nuevas funcionalidades"

# Crear tag anotado
git tag -a v1.1.0 -m "MyBox v1.1.0

Características:
- Nueva funcionalidad X
- Mejora en Y
- Correcciones de bugs

Instalación:
bash -c \"\$(wget -qLO - https://raw.githubusercontent.com/tu-usuario/mybox/main/mybox-install.sh)\""

# Subir cambios y tag
git push origin main
git push origin v1.1.0
```

### 4. Crear Release en GitHub

1. **Ir a Releases**
   - Ve a tu repositorio en GitHub
   - Click en "Releases" en la barra lateral

2. **Crear nueva release**
   - Click en "Draft a new release"
   - Seleccionar tag: `v1.1.0`
   - Título: `MyBox v1.1.0`

3. **Descripción de la release**

```markdown
## 🎉 MyBox v1.1.0

### ✨ Nuevas Características

- **Nueva funcionalidad X**: Descripción de la funcionalidad
- **Mejora en Y**: Descripción de la mejora

### 🐛 Correcciones

- Corregido bug en Z
- Mejorado rendimiento de W

### ⚠️ Cambios Importantes

- Cambio breaking en API (si aplica)
- Requisitos nuevos (si aplica)

### 📦 Instalación

```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/tu-usuario/mybox/main/mybox-install.sh)"
```

O actualiza desde la interfaz:
```bash
/usr/local/bin/mybox-update
```

### 📚 Documentación

- [README.md](README.md)
- [CHANGELOG.md](CHANGELOG.md)
- [Guía de instalación](GUIA-INSTALACION-RAPIDA.md)

### 🙏 Agradecimientos

Gracias a todos los contribuidores que ayudaron con esta versión:
- @contributor1
- @contributor2

**Full Changelog**: [v1.0.0...v1.1.0](https://github.com/tu-usuario/mybox/compare/v1.0.0...v1.1.0)
```

4. **Adjuntar archivos (opcional)**
   - Crear zip del código fuente
   - Adjuntar a la release

5. **Publicar**
   - Marcar como "Latest release"
   - Click en "Publish release"

### 5. Verificación

```bash
# Verificar que el tag existe
git tag -l

# Verificar en GitHub
# https://github.com/tu-usuario/mybox/releases

# Probar instalación desde cero
bash -c "$(wget -qLO - https://raw.githubusercontent.com/tu-usuario/mybox/main/mybox-install.sh)"
```

## 🔄 Actualización Automática

El script `mybox-install.sh` incluye un script de actualización:

```bash
# En el servidor instalado
/usr/local/bin/mybox-update
```

Este script:
1. Crea un backup automático
2. Detiene el servicio
3. Actualiza el código desde GitHub
4. Actualiza dependencias
5. Reinicia el servicio

## 📊 Checklist de Lanzamiento

- [ ] Versión actualizada en package.json
- [ ] CHANGELOG.md actualizado
- [ ] VERSION-HISTORY.md actualizado
- [ ] Todos los tests pasan
- [ ] Probado en navegación limpia
- [ ] Documentación actualizada
- [ ] Commit realizado
- [ ] Tag creado
- [ ] Cambios subidos a GitHub
- [ ] Release creada en GitHub
- [ ] Instalación probada desde cero

## 🚨 Rollback (Reversión)

Si algo sale mal:

```powershell
# Eliminar tag local
git tag -d v1.1.0

# Eliminar tag remoto
git push origin :refs/tags/v1.1.0

# Revertir último commit
git revert HEAD

# Subir reversión
git push origin main
```

Luego:
1. Eliminar la release en GitHub
2. Notificar a usuarios
3. Corregir el problema
4. Lanzar nueva versión

## 📝 Tipos de Versiones

Seguimos [Semantic Versioning](https://semver.org/):

- **MAJOR** (X.0.0): Cambios incompatibles en la API
- **MINOR** (1.X.0): Nueva funcionalidad retrocompatible
- **PATCH** (1.0.X): Correcciones de bugs retrocompatibles

### Ejemplos

- `1.0.0` → `1.0.1` (patch: bug fix)
- `1.0.1` → `1.1.0` (minor: nueva feature)
- `1.1.0` → `2.0.0` (major: breaking change)

## 🎯 Lanzamientos Futuros

### v1.1.0 (Enero 2025)
- Escaneo QR real con jsQR
- Notificaciones por email
- Reportes en PDF

### v1.2.0 (Febrero 2025)
- Modo multiusuario avanzado
- Permisos por rol
- Alertas de stock bajo

### v2.0.0 (Q2 2025)
- Migración a PostgreSQL
- Autenticación OAuth
- Aplicación móvil

---

**Última actualización:** 22 de Diciembre de 2024
