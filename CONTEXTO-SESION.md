# 📌 CONTEXTO DE SESIÓN - MyBox

**Fecha:** 23 de Diciembre de 2026  
**Versión actual:** v1.3.0 (estable)  
**Versión en desarrollo:** v1.4.0 (backend completado, frontend pendiente)

---

## 🎯 ESTADO ACTUAL

### ✅ v1.3.0 - ESTABLE Y FUNCIONANDO

**Características implementadas:**
- Menú lateral contraíble en PC y móvil
- Botón hamburguesa visible en todos los dispositivos
- Fix crítico: Error de JavaScript por botón user-qr-btn eliminado
- Overlay oscuro en móvil cuando el menú está abierto
- Correcciones de UX/UI aplicadas

**Commits importantes:**
- `caad7b1` - feat: Menú lateral contraíble también en PC
- `41bdb64` - fix: Eliminar referencia a botón user-qr-btn
- `c3bdc68` - fix: Agregar estilos para overlay del menú móvil
- `7319f32` - docs: Guía para limpiar categorías y ubicaciones duplicadas

**Instalación del usuario:**
- Contenedor LXC: ID 126
- Hostname: mybox
- IP: 192.168.0.13/24
- URL local: http://192.168.0.13:3000
- URL pública: [URL-PUBLICA] (Cloudflare Tunnel)
- Login: admin / admin123

---

## 🚀 v1.4.0 - EN DESARROLLO

### Backend Completado ✅

**Nuevas funcionalidades (solo backend):**

1. **Sistema de Notificaciones por Email**
   - Archivo: `routes/notifications.js`
   - Endpoints:
     - `POST /api/notifications/send`
     - `POST /api/notifications/low-stock`
     - `POST /api/notifications/backup-completed`
     - `GET /api/notifications/history`
     - `POST /api/notifications/smtp-config`
     - `POST /api/notifications/smtp-test`

2. **Etiquetas de Envío para Contactos**
   - Archivo: `routes/shipping-labels.js`
   - Endpoints:
     - `GET /api/shipping-labels/contact/:contactId`
     - `GET /api/shipping-labels/sale/:saleId`
     - `POST /api/shipping-labels/batch`

3. **Reportes y Estadísticas Avanzadas**
   - Archivo: `routes/reports.js`
   - Endpoints:
     - `GET /api/reports/inventory`
     - `GET /api/reports/sales`
     - `GET /api/reports/purchases`
     - `GET /api/reports/inventory-value`
     - `GET /api/reports/low-stock`
     - `GET /api/reports/dashboard`

### Frontend Pendiente ⏳

**Tareas pendientes:**
- Interfaz para configurar SMTP
- Interfaz para ver notificaciones
- Botones para generar etiquetas de envío
- Página de reportes con gráficos
- Dashboard mejorado con métricas
- Mejoras en escaneo QR (integrar jsQR)

### Cambios en Base de Datos

**Nueva tabla:**
```sql
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  recipient TEXT NOT NULL,
  subject TEXT,
  message TEXT,
  status TEXT DEFAULT 'sent',
  error_message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**Nuevas configuraciones:**
- `smtp_host`
- `smtp_port`
- `smtp_user`
- `smtp_password`
- `smtp_from`

### Nuevas Dependencias

```json
{
  "jsqr": "^1.4.0",
  "handlebars": "^4.7.8",
  "pdfkit": "^0.14.0"
}
```

---

## 📁 ARCHIVOS MODIFICADOS EN v1.4.0

### Modificados
- `package.json` - Versión 1.4.0 + nuevas dependencias
- `db/database.js` - Nueva tabla `notifications` + configuraciones SMTP
- `server.js` - Montadas nuevas rutas

### Nuevos Archivos
- `routes/notifications.js` (312 líneas)
- `routes/shipping-labels.js` (245 líneas)
- `routes/reports.js` (398 líneas)
- `V1.4.0-PLAN.md` (documentación)
- `RESUMEN-V1.4.0-BACKEND.txt` (resumen)
- `ESTADO-V1.4.0.md` (estado actual)

---

## 🔧 CORRECCIONES APLICADAS EN v1.3.0

### 1. Menú Lateral Contraíble
**Problema:** El menú no se podía contraer en PC, solo en móvil.

**Solución:**
- Botón hamburguesa visible en todos los dispositivos
- En PC: menú se contrae/expande con clase `collapsed`
- En móvil: menú se desliza con overlay

**Archivo:** `public/js/app.js` (líneas 150-186)

### 2. Fix Crítico: Error de JavaScript
**Problema:** La aplicación no funcionaba porque intentaba agregar event listener a un botón eliminado (`#user-qr-btn`).

**Solución:** Removida línea 140 que intentaba agregar el event listener.

**Archivo:** `public/js/app.js`

### 3. Estilos CSS del Overlay
**Problema:** Faltaban los estilos CSS para el overlay del menú móvil.

**Solución:** Agregados estilos CSS para `.mobile-overlay` y `.mobile-overlay.active`.

**Archivo:** `public/css/styles.css` (líneas 366-378)

---

## 📚 DOCUMENTACIÓN CREADA

### v1.3.0
- `FIX-V1.3.0-CRITICO.md` - Fix crítico de JavaScript
- `SOLUCION-MENU-Y-DUPLICADOS-V1.3.0.md` - Solución a problemas de menú y duplicados
- `LIMPIAR-DUPLICADOS.md` - Guía para limpiar categorías y ubicaciones duplicadas

### v1.4.0
- `V1.4.0-PLAN.md` - Plan de desarrollo completo
- `RESUMEN-V1.4.0-BACKEND.txt` - Resumen del backend
- `ESTADO-V1.4.0.md` - Estado actual del desarrollo

---

## 🐛 PROBLEMAS CONOCIDOS

### v1.3.0
1. **Categorías y ubicaciones duplicadas**
   - Algunos usuarios pueden tener duplicados por importaciones múltiples
   - Solución: Usar guía `LIMPIAR-DUPLICADOS.md`

### v1.4.0
1. **Frontend no implementado**
   - Las nuevas funcionalidades solo están disponibles vía API
   - No hay interfaz de usuario para usarlas

2. **Dependencias no instaladas**
   - Las nuevas dependencias (`jsqr`, `handlebars`, `pdfkit`) no están instaladas
   - Se necesitan instalar con `npm install`

---

## 🔄 FLUJO DE TRABAJO

### Para Continuar el Desarrollo

1. **Implementar Frontend de v1.4.0**
   - Crear interfaz para configurar SMTP
   - Crear interfaz para ver notificaciones
   - Crear botones para generar etiquetas de envío
   - Crear página de reportes
   - Mejorar dashboard

2. **Testing**
   - Probar todas las APIs
   - Probar en contenedor LXC
   - Verificar que no hay regressions
   - Probar en móvil y PC

3. **Documentación**
   - Guía de configuración SMTP
   - Manual de reportes
   - Guía de etiquetas de envío
   - Actualizar CHANGELOG.md

4. **Publicación**
   - Commit de todos los cambios
   - Tag v1.4.0
   - Push a GitHub
   - Crear release en GitHub

---

## 📝 COMANDOS ÚTILES

### Actualizar Instalación del Usuario

```bash
# En el host Proxmox
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

### Conectar al Contenedor

```bash
pct exec 126 -- bash
```

### Actualizar Manualmente

```bash
cd /opt/mybox
git fetch --all
git reset --hard origin/main
npm install
systemctl restart mybox
```

### Ver Logs

```bash
pct exec 126 -- journalctl -u mybox -n 50 -f
```

### Reiniciar Servicio

```bash
pct exec 126 -- systemctl restart mybox
```

### Hacer Backup

```bash
pct exec 126 -- bash
cd /opt/mybox
cp inventory.db inventory.db.backup-$(date +%Y%m%d-%H%M%S)
```

---

## 🌐 INFORMACIÓN DEL REPOSITORIO

**GitHub:** https://github.com/bobtailcarajas/mybox  
**Usuario:** bobtailcarajas  
**Repositorio:** mybox  
**Rama principal:** main  
**Token:** Almacenado en `.github-token` (no subir a GitHub)

**Tags/Publicaciones:**
- v1.0.0 - Versión inicial
- v1.1.0 - Instalador Proxmox Helper Scripts
- v1.2.0 - Fotos, contactos, plataforma, backups nube, OTA
- v1.3.0 - Correcciones de UX/UI (estable)

---

## 📋 PRÓXIMOS PASOS

### Inmediato
1. Continuar con el frontend de v1.4.0
2. Implementar interfaz para notificaciones
3. Implementar interfaz para etiquetas de envío
4. Implementar página de reportes

### Corto Plazo
1. Testing completo de v1.4.0
2. Documentación de usuario
3. Publicación de v1.4.0

### Largo Plazo
1. Migración desde Homebox
2. Mejoras en escaneo QR
3. Backups en la nube completados
4. Optimizaciones de rendimiento

---

## ⚠️ NOTAS IMPORTANTES

1. **No publicar v1.4.0 aún**
   - El frontend no está implementado
   - Esperar a que esté completo

2. **v1.3.0 es estable**
   - Los usuarios pueden usar v1.3.0 en producción
   - No hay problemas críticos conocidos

3. **Hacer backup antes de actualizar**
   - Siempre hacer backup de la base de datos
   - Especialmente antes de actualizar a v1.4.0

4. **Probar en desarrollo primero**
   - No actualizar producción directamente
   - Probar en un contenedor de pruebas

---

## 📞 SOPORTE

**Issues:** https://github.com/bobtailcarajas/mybox/issues  
**Documentación:** Ver archivos `.md` en el repositorio

---

**Última actualización:** 23 de Diciembre de 2026  
**Estado:** v1.3.0 estable, v1.4.0 en desarrollo