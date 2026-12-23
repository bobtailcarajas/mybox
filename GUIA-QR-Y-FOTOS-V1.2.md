# 📱 Guía de QR y Fotos - MyBox v1.2.0

## 🆕 Nuevas Funcionalidades Implementadas

### 1. 🔐 Códigos QR para Ubicaciones
**Ubicación**: Menú lateral → Ubicaciones → Botón 📱 (QR)

**Qué puedes hacer**:
- ✅ Generar código QR para cada ubicación
- ✅ Ver código QR existente
- ✅ Descargar código QR como imagen PNG
- ✅ Eliminar código QR
- ✅ Información completa de la ubicación en el QR

**Campos en el QR**:
- ID de la ubicación
- Nombre
- Descripción
- Fecha de generación
- Aplicación (MyBox)

### 2. 📸 Gestión de Fotos en Artículos
**Ubicación**: Artículos → Editar Artículo → Sección "Fotos del Artículo"

**Qué puedes hacer**:
- ✅ Subir múltiples fotos por artículo
- ✅ Establecer foto principal
- ✅ Ver galería de fotos
- ✅ Eliminar fotos
- ✅ Botón "Gestionar Fotos" en el formulario de edición

**Proceso**:
1. **Crear artículo nuevo**: Guarda primero el artículo
2. **Editar artículo existente**: Haz clic en "Gestionar Fotos"
3. **Subir fotos**: Usa el botón de cámara en el modal
4. **Establecer principal**: Marca la foto como principal
5. **Eliminar fotos**: Usa el botón de eliminar si es necesario

### 3. 👥 Códigos QR para Contactos
**Ubicación**: Menú lateral → Contactos → Botón 👁️ (Ver QR)

**Ya implementado**: Los contactos ya tienen generación automática de QR

### 4. 📦 Códigos QR para Artículos
**Ubicación**: Artículos → Botón 📱 (Ver QR)

**Ya implementado**: Los artículos ya tienen generación automática de QR

## 🚀 Cómo Usar las Nuevas Funcionalidades

### Para Generar QR de una Ubicación:
1. Ve a "Ubicaciones" en el menú lateral
2. Haz clic en el botón 📱 (código QR) de una ubicación
3. Se abrirá un modal con opciones:
   - **Si no tiene QR**: Haz clic en "Generar Código QR"
   - **Si ya tiene QR**: Puedes ver, descargar o eliminar

### Para Gestionar Fotos de un Artículo:
1. Ve a "Artículos" en el menú lateral
2. Haz clic en "Editar" en un artículo existente
3. En el formulario, busca la sección "Fotos del Artículo"
4. Haz clic en "Gestionar Fotos"
5. Se abrirá el modal de gestión de fotos donde puedes:
   - Subir nuevas fotos
   - Ver fotos existentes
   - Establecer foto principal
   - Eliminar fotos

### Para Artículos Nuevos:
1. Crea el artículo normalmente
2. Guarda el artículo
3. Luego edita el artículo para agregar fotos
4. O usa el botón de cámara directamente en la lista de artículos

## 🔧 Comandos Útiles

### Verificar Instalación:
```bash
# Ejecutar script de verificación
/opt/mybox/verificar-v1.2.sh
```

### Ver Logs:
```bash
# Logs en tiempo real
journalctl -u mybox -f

# Últimas 50 líneas
journalctl -u mybox -n 50
```

### Reiniciar Servicio:
```bash
systemctl restart mybox
```

### Actualizar Manualmente:
```bash
/usr/local/bin/mybox-update
```

## 📋 Estructura de Datos

### Tabla Locations (Ubicaciones):
- `id`: ID único
- `name`: Nombre de la ubicación
- `description`: Descripción
- `parent_id`: ID de ubicación padre (jerarquía)
- `qr_code`: Código QR en formato data URL
- `created_at`: Fecha de creación

### Tabla Items (Artículos):
- Incluye campo `qr_code` para código QR del artículo
- Fotos almacenadas en tabla `item_photos` separada

### Tabla Contacts (Contactos):
- Incluye campo `qr_code` para código QR del contacto
- Generación automática al crear contacto

## 🎯 Casos de Uso

### Inventario con Escaneo QR:
1. Genera QR para cada ubicación
2. Imprime los códigos QR
3. Coloca los códigos en las ubicaciones físicas
4. Usa la app para escanear y gestionar inventario

### Gestión Visual de Productos:
1. Sube fotos de cada producto
2. Establece foto principal para vista rápida
3. Usa las fotos para identificación visual
4. Facilita el inventario visual

### Contactos con QR:
1. Genera QR automáticamente al crear contactos
2. Usa los QR para compartir información de contacto
3. Facilita la comunicación con clientes/proveedores

## 🐛 Solución de Problemas

### El QR no se genera:
1. Verifica que el artículo/ubicación esté guardado
2. Revisa los logs: `journalctl -u mybox -f`
3. Verifica permisos del directorio de fotos

### Las fotos no se suben:
1. Verifica el tamaño del archivo (máx 5MB)
2. Verifica el formato (JPEG, PNG, GIF, WebP)
3. Revisa permisos del directorio `/opt/mybox/data/photos/`

### El servicio no responde:
1. Reinicia el servicio: `systemctl restart mybox`
2. Verifica el estado: `systemctl status mybox`
3. Revisa los logs para errores

## 📞 Soporte

- **Reportar problemas**: https://github.com/bobtailcarajas/mybox/issues
- **Documentación**: https://github.com/bobtailcarajas/mybox/blob/main/README.md
- **Changelog**: https://github.com/bobtailcarajas/mybox/blob/main/CHANGELOG.md

---
*Actualizado: Diciembre 2026*
*Versión: 1.2.0*
