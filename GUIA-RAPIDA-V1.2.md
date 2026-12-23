# 🚀 Guía Rápida - MyBox v1.2.0

## 📋 Nuevas Funcionalidades Disponibles

### 1. 👥 Gestión de Contactos
**Ubicación**: Menú lateral → Contactos

**Qué puedes hacer**:
- ✅ Crear contactos (clientes y proveedores)
- ✅ Almacenar información completa de contacto
- ✅ Generar códigos QR automáticos
- ✅ Descargar códigos QR
- ✅ Editar y eliminar contactos

**Campos disponibles**:
- Tipo (Cliente/Proveedor)
- Nombre, apellidos, empresa
- Email, teléfono, móvil
- Dirección completa
- NIF/CIF
- Notas

### 2. 📸 Fotos de Productos
**Ubicación**: Artículos → Botón 📷 (cámara)

**Qué puedes hacer**:
- ✅ Subir múltiples fotos por artículo
- ✅ Establecer foto principal
- ✅ Ver galería de fotos
- ✅ Eliminar fotos

**Formatos soportados**: JPEG, PNG, GIF, WebP (máx 5MB)

### 3. 🏷️ Campo Plataforma
**Ubicación**: Ventas y Compras

**Qué puedes hacer**:
- ✅ Registrar en qué plataforma se compró/vendió
- ✅ Ejemplos: Amazon, eBay, Tienda física, etc.
- ✅ Filtrar por plataforma (futuro)

### 4. 🛒 Gestión de Compras
**Ubicación**: Menú lateral → Compras

**Qué puedes hacer**:
- ✅ Registrar compras con todos los detalles
- ✅ Aumento automático de stock
- ✅ Vincular con proveedores
- ✅ Registrar número de factura
- ✅ Estadísticas de compras

### 5. 🔐 QR de Usuario
**Ubicación**: Sidebar → Botón 📱 junto a tu usuario

**Qué puedes hacer**:
- ✅ Generar código QR personal
- ✅ Ver tu código QR
- ✅ Descargar como imagen
- ✅ Eliminar código QR

### 6. ☁️ Backup en la Nube
**Ubicación**: Ajustes → Backup en la Nube

**Qué puedes hacer**:
- ✅ Configurar Google Drive, Dropbox, OneDrive
- ✅ Backup automático
- ✅ Historial de backups
- ⚠️ Requiere configuración de APIs

### 7. 📧 Notificaciones Email
**Ubicación**: Ajustes → Notificaciones por email

**Qué puedes hacer**:
- ✅ Configurar servidor SMTP
- ✅ Notificaciones automáticas
- ⚠️ Requiere configuración SMTP

### 8. 🔄 Actualizaciones OTA
**Ubicación**: Automática / Notificación en la interfaz

**Qué puedes hacer**:
- ✅ Verificar actualizaciones automáticamente
- ✅ Actualizar con un clic
- ✅ Ver versión actual en el footer

## 🎯 Pasos para Empezar

### 1. Actualizar a v1.2.0
```bash
# Opción 1: Desde la interfaz (recomendado)
# Espera la notificación y haz clic en "Actualizar Ahora"

# Opción 2: Desde el host de Proxmox
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"

# Opción 3: Manualmente dentro del LXC
pct enter 126
cd /opt/mybox
git pull origin main
npm install --production
systemctl restart mybox
```

### 2. Verificar la Instalación
```bash
# Ejecutar script de verificación
/opt/mybox/verificar-v1.2.sh
```

### 3. Explorar Nuevas Funcionalidades
1. **Contactos**: Crea tus primeros clientes y proveedores
2. **Fotos**: Sube fotos de tus productos
3. **Compras**: Registra tus compras anteriores
4. **QR de Usuario**: Genera tu código QR personal

## 🔧 Configuración Recomendada

### Para Producción:
1. ✅ Cambiar contraseña de administrador
2. ✅ Configurar JWT_SECRET en `.env`
3. ✅ Configurar backup en la nube
4. ✅ Configurar notificaciones por email
5. ✅ Hacer backup manual inicial

### Comandos Útiles:
```bash
# Ver logs en tiempo real
journalctl -u mybox -f

# Reiniciar servicio
systemctl restart mybox

# Ver estado del servicio
systemctl status mybox

# Backup manual
/usr/local/bin/mybox-backup

# Actualizar manualmente
/usr/local/bin/mybox-update
```

## 🐛 Solución de Problemas

### La aplicación no carga:
```bash
# Verificar servicio
systemctl status mybox

# Ver logs
journalctl -u mybox -n 50

# Reiniciar servicio
systemctl restart mybox
```

### Las fotos no se suben:
```bash
# Verificar permisos del directorio
ls -la /opt/mybox/data/photos/

# Verificar espacio en disco
df -h /opt/mybox/data/
```

### La base de datos está corrupta:
```bash
# Hacer backup
cp /var/lib/mybox/mybox.db /var/lib/mybox/mybox.db.backup

# Verificar integridad
sqlite3 /var/lib/mybox/mybox.db "PRAGMA integrity_check;"
```

## 📞 Soporte

- **Reportar problemas**: https://github.com/bobtailcarajas/mybox/issues
- **Documentación**: https://github.com/bobtailcarajas/mybox/blob/main/README.md
- **Changelog**: https://github.com/bobtailcarajas/mybox/blob/main/CHANGELOG.md

## 🎉 ¡Listo para Usar!

Tu instalación de MyBox v1.2.0 está completa y lista para usar. 
Explora las nuevas funcionalidades y disfruta de la gestión mejorada de tu inventario.

**URL de acceso**: http://192.168.0.13:3000
**Usuario**: admin
**Contraseña**: admin123 (¡cámbiala!)

---
*Actualizado: Diciembre 2026*
*Versión: 1.2.0*
