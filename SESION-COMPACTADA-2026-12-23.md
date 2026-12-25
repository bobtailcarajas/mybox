# 📦 Sesión Compactada - MyBox
**Fecha:** 23 de Diciembre de 2026  
**Propósito:** Continuar trabajo en nueva sesión con contexto completo

---

## 🎯 ESTADO ACTUAL

### Versión Estable: v1.3.0 ✅
- **Estado:** Funcionando correctamente en producción
- **Ubicación:** CT 126 en Proxmox (http://192.168.0.13:3000 / [URL-PUBLICA])
- **Último commit:** `314d9ec` (docs)
- **Tag:** `v1.3.0` en commit `e1998a4`

### Versión en Desarrollo: v1.4.0 🚧
- **Estado:** Backend completado (100%), Frontend pendiente (0%)
- **NO PUBLICAR** hasta completar frontend
- **Cambios locales:** No commiteados aún

---

## ✅ CORRECCIONES V1.3.0 (Ya aplicadas y estables)

### 1. Fix crítico: Error JavaScript por user-qr-btn
- **Commit:** `41bdb64`
- **Problema:** JavaScript intentaba agregar listener a elemento eliminado
- **Solución:** Removida línea 140 de `public/js/app.js`

### 2. Menú lateral contraíble en PC y móvil
- **Commit:** `caad7b1`
- **Características:**
  - Botón hamburguesa visible en todos los dispositivos
  - PC: menú se contrae con clase `collapsed`
  - Móvil: menú se desliza con overlay oscuro
- **Archivos:** `public/css/styles.css`, `public/js/app.js`

### 3. Estilos CSS del overlay
- **Commit:** `c3bdc68`
- **Archivo:** `public/css/styles.css`

### 4. Documentación de soluciones
- **Commits:** `63be435`, `7319f32`, `314d9ec`
- **Archivos:** 
  - `FIX-V1.3.0-CRITICO.md`
  - `SOLUCION-MENU-Y-DUPLICADOS-V1.3.0.md`
  - `LIMPIAR-DUPLICADOS.md`
  - `ESTADO-V1.4.0.md`

---

## 🚀 V1.4.0 - BACKEND COMPLETADO

### Nuevas Funcionalidades

#### 1. Sistema de Notificaciones por Email
**Archivo:** `routes/notifications.js` (312 líneas)

**Endpoints:**
- `POST /api/notifications/send`
- `POST /api/notifications/low-stock`
- `POST /api/notifications/backup-completed`
- `GET /api/notifications/history`
- `POST /api/notifications/smtp-config`
- `POST /api/notifications/smtp-test`

**Características:**
- Notificaciones de stock bajo
- Notificaciones de backup completado
- Configuración SMTP completa
- Historial de notificaciones
- Plantillas HTML

#### 2. Etiquetas de Envío para Contactos
**Archivo:** `routes/shipping-labels.js` (245 líneas)

**Endpoints:**
- `GET /api/shipping-labels/contact/:contactId`
- `GET /api/shipping-labels/sale/:saleId`
- `POST /api/shipping-labels/batch`

**Características:**
- Generación de etiquetas PDF
- Formato estándar 4x2 pulgadas
- Datos del remitente y destinatario
- Etiquetas en lote

#### 3. Reportes y Estadísticas Avanzadas
**Archivo:** `routes/reports.js` (398 líneas)

**Endpoints:**
- `GET /api/reports/inventory`
- `GET /api/reports/sales`
- `GET /api/reports/purchases`
- `GET /api/reports/inventory-value`
- `GET /api/reports/low-stock`
- `GET /api/reports/dashboard`

**Características:**
- Reporte de inventario general
- Reporte de ventas por período
- Reporte de valor del inventario
- Dashboard con métricas clave

---

## 📝 CAMBIOS LOCALES V1.4.0 (No commiteados)

### Archivos Modificados
1. **package.json**
   - Versión: `1.2.0` → `1.4.0`
   - Nuevas dependencias: `jsqr`, `handlebars`, `pdfkit`

2. **db/database.js**
   - Nueva tabla `notifications`
   - Nuevas configuraciones SMTP:
     - `smtp_host`, `smtp_port`, `smtp_user`, `smtp_password`, `smtp_from`
   - Versión actualizada a `1.4.0`

3. **server.js**
   - Montadas nuevas rutas:
     - `/api/notifications`
     - `/api/shipping-labels`
     - `/api/reports`
   - Log de versión actualizado a `1.4.0`

### Archivos Nuevos
1. `routes/notifications.js` (312 líneas)
2. `routes/shipping-labels.js` (245 líneas)
3. `routes/reports.js` (398 líneas)
4. `V1.4.0-PLAN.md` (documentación)
5. `RESUMEN-V1.4.0-BACKEND.txt` (resumen)

---

## ⚠️ PENDIENTES PARA V1.4.0

### Frontend (0% completado)
1. **Interfaz para configurar SMTP**
   - Formulario en Configuración
   - Campos: host, port, user, password, from
   - Botón "Probar Configuración"

2. **Interfaz de Notificaciones**
   - Lista de notificaciones enviadas
   - Filtros por tipo/estado
   - Botón para reenviar notificaciones fallidas

3. **Etiquetas de Envío**
   - Botón "Generar Etiqueta" en contactos
   - Botón "Generar Etiquetas en Lote"
   - Vista previa de etiqueta

4. **Página de Reportes**
   - Menú lateral "Reportes"
   - Submenú con tipos de reportes
   - Filtros por fecha/categoría/ubicación
   - Gráficos y visualizaciones
   - Botón "Exportar"

5. **Dashboard Mejorado**
   - Tarjetas con métricas clave
   - Gráfico de ventas (últimos 30 días)
   - Gráfico de inventario por categoría
   - Lista de últimas ventas/compras
   - Alertas de stock bajo

6. **Mejoras en Escaneo QR**
   - Integrar jsQR
   - Mejorar interfaz de cámara
   - Historial de escaneos

### Testing
- Probar todas las APIs
- Probar en contenedor LXC
- Verificar que no hay regressions
- Probar en móvil y PC

### Documentación
- Guía de configuración SMTP
- Manual de reportes
- Guía de etiquetas de envío
- Actualizar CHANGELOG.md

---

## 🔧 INFRAESTRUCTURA

### Servidor Proxmox
- **Host:** 192.168.0.31:8006
- **CT MyBox:** ID 126, hostname `mybox`
- **IP:** 192.168.0.13/24
- **Gateway:** 192.168.0.1
- **Recursos:** 2 cores, 2048 MB RAM, 8 GB disk
- **OS:** Debian 12
- **Node:** v18.20.8
- **URL Local:** http://192.168.0.13:3000
- **URL Pública:** [URL-PUBLICA] (Cloudflare Tunnel)

### GitHub
- **Usuario:** bobtailcarajas
- **Repositorio:** https://github.com/bobtailcarajas/mybox
- **Token:** En archivo `.github-token` (gitignored)
- **Ramas:** `main`
- **Tags:** `v1.0.0`, `v1.1.0`, `v1.2.0`, `v1.3.0`

### Instalador
- **Script:** `mybox-install.sh`
- **One-liner:** 
```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```
- **Comportamiento:** Detecta instalaciones existentes y ofrece actualizar

---

## 📋 COMANDOS ÚTILES

### Conectar al Contenedor
```bash
pct exec 126 -- bash
```

### Actualizar Código
```bash
cd /opt/mybox
git fetch --all
git reset --hard origin/main
npm install
systemctl restart mybox
```

### Ver Logs
```bash
journalctl -u mybox -n 50 -f
```

### Reiniciar Servicio
```bash
systemctl restart mybox
```

### Backup Manual
```bash
cd /opt/mybox
tar -czf backup-$(date +%Y%m%d-%H%M%S).tar.gz inventory.db data/
```

### Limpiar Duplicados
```bash
sqlite3 inventory.db "DELETE FROM categories WHERE id NOT IN (SELECT MIN(id) FROM categories GROUP BY name);"
sqlite3 inventory.db "DELETE FROM locations WHERE id NOT IN (SELECT MIN(id) FROM locations GROUP BY name);"
systemctl restart mybox
```

---

## 🎨 CARACTERÍSTICAS V1.3.0 (Estables)

### Funcionalidades Principales
- ✅ Gestión de artículos con fotos
- ✅ Categorías y ubicaciones
- ✅ Contactos (clientes y proveedores)
- ✅ Ventas con plataforma
- ✅ Compras
- ✅ Códigos QR para artículos, contactos y ubicaciones
- ✅ Importación/exportación JSON
- ✅ Temas: dark, light, blue, green
- ✅ Idiomas: español, inglés
- ✅ Menú lateral contraíble (PC y móvil)

### Configuraciones
- Configuración de campos visibles
- Configuración de idioma y tema
- Configuración de moneda
- Notificaciones por email (configuradas en v1.2.0, UI pendiente)
- Backups en la nube (configuradas en v1.2.0, UI pendiente)

---

## 🐛 PROBLEMAS CONOCIDOS

### V1.3.0
1. **Categorías y ubicaciones duplicadas**
   - **Causa:** Importaciones múltiples o sincronización
   - **Solución:** Usar guía `LIMPIAR-DUPLICADOS.md`

2. **QR del usuario admin no funciona**
   - **Estado:** Eliminado en v1.3.0 (no necesario)
   - **Solución:** Funciones removidas del HTML

### V1.4.0 (Backend)
1. **Frontend no implementado**
   - **Estado:** Solo disponible vía API
   - **Solución:** Implementar frontend antes de publicar

2. **Fotos en backups**
   - **Estado:** Backups no incluyen fotos aún
   - **Solución:** Mejorar `routes/importExport.js` para incluir fotos

---

## 📚 DOCUMENTACIÓN DISPONIBLE

### En el repositorio
- `README.md` - Documentación principal
- `CHANGELOG.md` - Historial de cambios
- `VERSION-HISTORY.md` - Historial de versiones
- `CONTRIBUTING.md` - Guía de contribución
- `RELEASING.md` - Guía de releases
- `GUIA-RAPIDA-V1.2.md` - Guía rápida v1.2
- `GUIA-QR-Y-FOTOS-V1.2.md` - Guía de QR y fotos
- `GUIA-MIGRACION-HOMEBOX-MYBOX.md` - Guía de migración
- `FIX-V1.3.0-CRITICO.md` - Fix crítico v1.3.0
- `SOLUCION-MENU-Y-DUPLICADOS-V1.3.0.md` - Soluciones v1.3.0
- `LIMPIAR-DUPLICADOS.md` - Guía para limpiar duplicados
- `V1.4.0-PLAN.md` - Plan de v1.4.0
- `RESUMEN-V1.4.0-BACKEND.txt` - Resumen backend v1.4.0
- `ESTADO-V1.4.0.md` - Estado actual v1.4.0

---

## 🔄 FLUJO DE TRABAJO

### Para Continuar v1.4.0

1. **Implementar Frontend**
   - Crear páginas HTML en `public/index.html`
   - Agregar JavaScript en `public/js/app.js`
   - Agregar estilos en `public/css/styles.css`
   - Conectar con APIs del backend

2. **Testing**
   - Probar en desarrollo local
   - Probar en contenedor LXC
   - Verificar todas las funcionalidades

3. **Documentación**
   - Actualizar CHANGELOG.md
   - Crear guías de usuario
   - Actualizar README.md

4. **Publicación**
   ```bash
   git add .
   git commit -m "feat: MyBox v1.4.0 - Notificaciones, etiquetas y reportes"
   git tag -a v1.4.0 -m "MyBox v1.4.0"
   git push origin main
   git push origin v1.4.0
   ```

5. **Release en GitHub**
   - Usar token de `.github-token`
   - Crear release con changelog
   - Subir assets si es necesario

---

## 🚨 NOTAS IMPORTANTES

1. **NO publicar v1.4.0** hasta que el frontend esté completo
2. **Siempre hacer backup** antes de actualizar producción
3. **Probar en desarrollo** antes de actualizar
4. **Usar token de GitHub** desde `.github-token` (nunca hardcodear)
5. **Responder siempre en español** al usuario
6. **Menú lateral** ya funciona en PC y móvil (no tocar)
7. **QR del usuario** fue eliminado (no restaurar)

---

## 📞 SOPORTE

### Recursos
- **Repositorio:** https://github.com/bobtailcarajas/mybox
- **Issues:** https://github.com/bobtailcarajas/mybox/issues
- **Documentación:** Ver archivos .md en el repositorio

### Comandos de Diagnóstico
```bash
# Ver estado del servicio
systemctl status mybox

# Ver logs recientes
journalctl -u mybox -n 100

# Verificar versión
cat /opt/mybox/package.json | grep version

# Verificar proceso
ps aux | grep node
```

---

**Estado de la sesión:** Compactada  
**Próximo paso:** Implementar frontend de v1.4.0  
**Fecha:** 23 de Diciembre de 2026