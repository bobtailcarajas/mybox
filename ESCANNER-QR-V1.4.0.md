# 📱 Mejoras en el Escaneo QR - MyBox v1.4.0
**Fecha:** 24 de Diciembre de 2026  
**Estado:** ✅ Completado

---

## 🎯 Funcionalidad Implementada

### 1. **Decodificación Real con jsQR**
- ✅ Integrada la librería jsQR 1.4.0 (CDN cdnjs, mismo que Chart.js y Font Awesome)
- ✅ Bucle de escaneo con `requestAnimationFrame`: dibuja el vídeo en un canvas y busca códigos
- ✅ Resolución reducida a 640px de ancho para rendimiento (los QR se leen perfectamente)
- ✅ Degradación elegante: si jsQR no carga (sin conexión), la entrada manual sigue funcionando
- ✅ Soporte para múltiples formatos de código:
  - QR generados por MyBox (JSON `{id, sku, name, barcode}` o `{id, name, code}`)
  - Códigos planos: SKU, barra o ID de artículo
  - Escáneres QR externos (cualquier QR con texto)

### 2. **Interfaz de Cámara Mejorada**
- ✅ Marco de superposición (scan frame) centrado sobre el vídeo para guiar el encuadre
- ✅ Indicador de estado: "Buscando código QR…" (con punto animado), "Código detectado: XXX", errores
- ✅ Botón Iniciar/Detener cámara en la cabecera de la página
- ✅ Mensaje "Cámara no disponible" cuando no hay acceso (permisos denegados, sin cámara)
- ✅ La cámara se detiene automáticamente al navegar a otra página o al cerrar sesión
- ✅ Feedback háptico (vibración) al detectar un código en móviles

### 3. **Detección Inteligente**
- ✅ Debounce: el mismo código no se re-escanea en menos de 3 segundos
- ✅ Tras detectar un código, el escaneo se reanuda automáticamente a los 3 segundos
- ✅ `extractCodeFromQR()`: interpreta el JSON de los QR de MyBox y extrae el mejor código (sku → barcode → id → code)

### 4. **Historial de Escaneos**
- ✅ Nueva tabla `scan_history` (migración aditiva: `CREATE TABLE IF NOT EXISTS`)
- ✅ Cada escaneo queda registrado: código, artículo encontrado (sí/no), fecha/hora local
- ✅ Tarjeta "Escaneos Recientes" en la página de escaneo (últimos 10)
- ✅ Los escaneos no encontrados se muestran atenuados con borde rojo ("Artículo no encontrado")
- ✅ Se actualiza automáticamente tras cada escaneo (cámara o manual)

### 5. **Resultado del Escaneo Mejorado**
- ✅ Tarjeta con nombre, SKU, stock (con badge de stock bajo), ubicación y precio
- ✅ Datos sanitizados con `escapeHtml()`
- ✅ Botón "Ver Detalles" que lleva al artículo
- ✅ Estado de carga ("Buscando artículo…") y errores mostrados en la tarjeta de resultado

---

## 📁 Archivos Modificados

### 1. `db/database.js`
**Agregado:**
- Tabla `scan_history` (`id`, `item_id`, `code`, `found`, `created_at` con hora local via `datetime('now','localtime')`)

### 2. `routes/items.js`
**Corregido:**
- 🐛 **`POST /items/scan` con `parseInt(code)`**: un código no numérico (ej. SKU "TEST-001") producían `NaN` en el binding. Ahora solo se pasa id numérico si el código es numérico (`/^\d+$/`), evitando el NaN (con `NULL` la comparación `i.id = NULL` nunca se cumple)

**Agregado:**
- Registro automático de cada escaneo en `scan_history` (no bloquea la respuesta si falla)
- `GET /items/scan-history?limit=N` — historial con datos del artículo (definido **antes** de `GET /:id` para que Express no lo confunda con un id)

### 3. `public/index.html`
**Agregado:**
- Script de jsQR 1.4.0 (CDN cdnjs)
- Página de escaneo rediseñada: rejilla de 2 columnas (escáner + historial)
- Botón `qr-camera-toggle` (Iniciar/Detener cámara) en la cabecera
- Wrapper de vídeo con marco de superposición (`qr-scan-frame`)
- Indicador de estado `qr-scan-status`
- Tarjeta "Escaneos Recientes" (`scan-history-list`)
- Atributos `playsinline muted` en el vídeo (compatibilidad iOS)

### 4. `public/js/api.js`
**Agregado:**
- `getScanHistory(limit)` — obtiene el historial de escaneos

### 5. `public/js/app.js`
**Reescrito (sección PARTE 12: ESCÁNER QR):**
- `startQRScanner()` — abre la cámara y arranca el bucle de decodificación
- `scanQRFrame()` — bucle requestAnimationFrame: canvas + jsQR
- `handleQRDetected(rawData)` — debounce, vibración, extracción de código y búsqueda
- `extractCodeFromQR(rawData)` — interpreta JSON de QR de MyBox o texto plano
- `scanAndDisplay(code)` — búsqueda unificada (cámara y manual) con estado de carga
- `displayQRResult(item)` — resultado con badge de stock bajo y `escapeHtml()`
- `setQRScanStatus()` / `showQRCameraError()` / `updateQRCameraToggle()` — UI de estado
- `loadScanHistory()` / `renderScanHistory()` — historial de escaneos
- `stopQRScanner()` — detiene stream y bucle; se llama al navegar y al cerrar sesión

**Modificado:**
- `navigateTo()` — detiene la cámara al cambiar de página
- `handleLogout()` — detiene la cámara
- `setupEventListeners()` — listener del botón Iniciar/Detener cámara
- `formatActivityDate(dateStr, withTime)` — ahora puede incluir hora (para el historial)

### 6. `public/css/styles.css`
**Agregado (sección "ESCÁNER QR MEJORADO (v1.4.0)"):**
- `.qr-scanner-grid` — rejilla 2 columnas (1 en móvil)
- `.qr-video-wrapper` — contenedor del vídeo con fondo negro
- `.qr-scan-frame` — marco de superposición con oscurecido exterior
- `.qr-scan-status` (+ `.found`, `.error`, `.dot` animado)
- `.qr-camera-off` — mensaje "Cámara no disponible"
- `.activity-item.scan-missing` — escaneos no encontrados atenuados

---

## 🧪 Pruebas Realizadas

### Backend
- ✅ Escaneo por SKU (`TEST-001`) → 200, artículo correcto
- ✅ Escaneo por id numérico (`5`) → 200, artículo correcto (fix NaN verificado)
- ✅ Escaneo de código inexistente → 404 y registrado en historial como `found: 0`
- ✅ `GET /items/scan-history` → escaneos con nombre de artículo, código y fecha/hora local

### Frontend (navegador real)
- ✅ jsQR cargado desde CDN y **decodificó un QR real generado por la API** (`{"id":1,"sku":"TEST-001",...}` → código extraído `TEST-001`)
- ✅ Flujo completo simulado: QR decodificado → artículo encontrado → tarjeta de resultado + estado "Código detectado" + historial actualizado
- ✅ Debounce verificado: dos detecciones consecutivas del mismo código → un solo escaneo en el historial
- ✅ Escaneo manual por SKU → resultado correcto con badge de stock bajo
- ✅ Código desconocido → "Artículo no encontrado" + entrada atenuada en el historial
- ✅ Cámara sin permisos → mensaje de error, wrapper "Cámara no disponible" y botón vuelve a "Iniciar cámara"; el reintento funciona
- ✅ Historial con formato de fecha/hora correcto ("24 dic 2026, 21:40")
- ✅ **Cero errores inesperados en la consola** (solo los esperados: permiso de cámara denegado y 404 del código de prueba inexistente)

---

## 📝 Notas Técnicas

1. **jsQR se carga desde CDN** (cdnjs). Si no hay conexión, el bucle de escaneo no se inicia pero la entrada manual y el historial siguen funcionando.
2. **Rendimiento**: el vídeo se redibuja a máx. 640px de ancho por frame; `willReadFrequently: true` en el contexto del canvas.
3. **Seguridad**: el endpoint `/items/scan` solo busca (SELECT); el historial se registra con parámetros vinculados. Todos los datos del frontend pasan por `escapeHtml()`.
4. **Migración**: `scan_history` se crea con `CREATE TABLE IF NOT EXISTS` al arrancar — no afecta a instalaciones existentes ni a datos de producción.
5. **`ENABLE_QR`**: la variable de entorno solo controla la generación automática de QR al crear artículos; el escaneo funciona con o sin ella.

---

## 🚦 Estado de v1.4.0

| Componente | Estado |
|---|---|
| Backend notificaciones | ✅ Completado |
| Backend etiquetas de envío | ✅ Completado |
| Backend reportes | ✅ Completado (correcciones incluidas) |
| Frontend etiquetas de envío | ✅ Completado |
| Frontend notificaciones | ✅ Completado |
| Frontend reportes | ✅ Completado |
| Frontend dashboard mejorado | ✅ Completado |
| **Frontend escaneo QR (jsQR)** | ✅ **Completado (esta sesión)** |

**🎉 Todos los componentes de v1.4.0 están completos.** Pendiente: publicar la versión (tag + despliegue en producción) cuando el usuario lo indique.