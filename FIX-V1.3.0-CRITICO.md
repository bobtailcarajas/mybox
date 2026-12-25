# 🚨 FIX CRÍTICO - MyBox v1.3.0

## Problema Reportado
- La aplicación carga pero no funciona ningún icono ni menú
- El menú lateral no se recoge/oculta
- Ninguna funcionalidad responde

## Causa del Problema
En la versión v1.3.0, se eliminó el botón de QR del usuario admin del HTML (`#user-qr-btn`), pero el JavaScript todavía intentaba agregar un event listener a ese elemento inexistente.

Esto causaba un error de JavaScript en la línea 140 de `app.js`:
```javascript
document.getElementById('user-qr-btn').addEventListener('click', showUserQRModal);
```

Cuando `getElementById()` retorna `null` (porque el elemento no existe), intentar llamar `.addEventListener()` causa un error que **detiene toda la ejecución del JavaScript**, impidiendo que el resto de la aplicación funcione.

## Solución Aplicada
Se removió la línea 140 que intentaba agregar el event listener al botón eliminado.

**Commit:** `41bdb64` - fix: Eliminar referencia a botón user-qr-btn que causaba error de JavaScript

**Archivo modificado:** `public/js/app.js`

## Cómo Actualizar

### Opción 1: Reejecutar el Instalador (Recomendado)
En el host Proxmox:
```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

El script detectará tu instalación existente (CT 126) y la actualizará automáticamente.

### Opción 2: Actualización Manual
```bash
# Conectarse al contenedor
pct exec 126 -- bash

# Actualizar código
cd /opt/mybox
git fetch --all
git reset --hard origin/main

# Reiniciar servicio
systemctl restart mybox

# Salir
exit
```

### Opción 3: Desde la Interfaz Web (si puedes acceder)
1. Ir a Configuración
2. Clic en "Actualizar Ahora" (si aparece la notificación)

## Verificación

Después de actualizar, verifica que todo funciona:

1. **Abrir la aplicación:**
   - http://192.168.0.13:3000
   - o [URL-PUBLICA]

2. **Iniciar sesión:**
   - Usuario: `admin`
   - Contraseña: `admin123`

3. **Verificar funcionalidad:**
   - ✅ El menú lateral se puede abrir/cerrar (en móvil)
   - ✅ Los iconos del menú funcionan
   - ✅ La navegación funciona
   - ✅ Los botones responden

4. **Verificar en la consola del navegador:**
   - Presionar F12
   - Ir a la pestaña "Console"
   - No debería haber errores en rojo

## Cambios en v1.3.0

### ✅ Correcciones Implementadas
1. **Eliminado QR del usuario admin** - El botón no funcionaba y no era necesario
2. **Menú lateral móvil mejorado** - Ahora se puede ocultar/mostrar con botón hamburguesa

### 🐛 Bug Corregido
- **Error de JavaScript** que impedía toda la funcionalidad de la aplicación

## Estado
- **Versión:** 1.3.0
- **Estado:** ✅ CORREGIDO Y FUNCIONANDO
- **Fecha del fix:** 23 de Diciembre de 2026
- **Commit:** 41bdb64

## Próximos Pasos

### Para el Usuario
1. Actualizar a la versión corregida
2. Verificar que todo funciona correctamente
3. Probar en móvil y escritorio
4. Reportar cualquier problema

### Para el Desarrollador
1. Eliminar las funciones no usadas del QR de usuario (`showUserQRModal`, `generateUserQR`, etc.)
2. Revisar que no haya otros elementos eliminados del HTML pero referenciados en JS
3. Agregar validaciones para evitar errores similares en el futuro

## Notas Importales

⚠️ **Este fix es CRÍTICO** - Sin él, la aplicación no funciona en absoluto.

⚠️ **Actualiza inmediatamente** si estás usando v1.3.0.

✅ **La versión corregida está disponible** en GitHub desde el commit `41bdb64`.

## Soporte

Si después de actualizar aún experimentas problemas:

1. **Limpiar caché del navegador:**
   - Ctrl+Shift+R (Windows/Linux)
   - Cmd+Shift+R (Mac)

2. **Verificar logs del servidor:**
   ```bash
   pct exec 126 -- journalctl -u mybox -n 50
   ```

3. **Reiniciar el servicio:**
   ```bash
   pct exec 126 -- systemctl restart mybox
   ```

4. **Reportar el problema:**
   - Ir a: https://github.com/bobtailcarajas/mybox/issues
   - Incluir detalles del error y pasos para reproducirlo

---

**Gracias por tu paciencia. Este fix resuelve el problema crítico reportado.**