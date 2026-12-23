# 📦 Etiquetas de Envío - MyBox v1.4.0
**Fecha:** 23 de Diciembre de 2026  
**Estado:** ✅ Implementado (Frontend)  
**Backend:** Ya implementado en v1.4.0

---

## 🎯 Resumen

Se ha implementado el frontend para generar etiquetas de envío PDF para contactos, tanto individuales como en lote.

---

## ✅ Cambios Realizados

### 1. **public/index.html**
**Ubicación:** Página de Contactos (línea 295-304)

**Cambios:**
- Agregado botón "Etiquetas en Lote" en el header
- El botón usa la clase `btn-secondary` con ícono `fa-tags`
- Se organizó con la clase `header-actions` junto al botón "Nuevo Contacto"

```html
<div class="header-actions">
    <button class="btn btn-secondary" id="batch-labels-btn">
        <i class="fas fa-tags"></i> Etiquetas en Lote
    </button>
    <button class="btn btn-primary" id="add-contact-btn">
        <i class="fas fa-plus"></i> Nuevo Contacto
    </button>
</div>
```

### 2. **public/js/app.js**

#### a) Event Listener (línea 213)
```javascript
document.getElementById('batch-labels-btn').addEventListener('click', () => generateBatchLabels());
```

#### b) Botón en tarjetas de contacto (líneas 1001-1003)
Cada contacto ahora tiene un botón para generar su etiqueta individual:

```javascript
<button class="btn btn-sm btn-primary" onclick="generateShippingLabel(${contact.id})">
    <i class="fas fa-tag"></i> Etiqueta
</button>
```

#### c) Función `generateShippingLabel(contactId)` (líneas 1015-1028)
Genera una etiqueta PDF para un contacto individual:

```javascript
async function generateShippingLabel(contactId) {
    try {
        showToast('Generando etiqueta...', 'info');
        const blob = await api.getShippingLabel(contactId);
        api.downloadBlob(blob, `etiqueta-contacto-${contactId}.pdf`);
        showToast('Etiqueta generada correctamente', 'success');
    } catch (error) {
        console.error('Error generando etiqueta:', error);
        showToast('Error al generar la etiqueta', 'error');
    }
}
```

#### d) Función `generateBatchLabels()` (líneas 1030-1093)
Abre un modal para seleccionar múltiples contactos y genera un PDF con todas las etiquetas:

```javascript
async function generateBatchLabels() {
    // Carga todos los contactos
    // Muestra modal con checkboxes
    // Valida selección
    // Genera PDF con api.getShippingLabelBatch()
    // Descarga el archivo
}
```

---

## 🔧 APIs Utilizadas

El backend ya estaba implementado en `routes/shipping-labels.js`:

- **GET** `/api/shipping-labels/contact/:contactId` - Etiqueta individual
- **GET** `/api/shipping-labels/sale/:saleId` - Etiqueta por venta
- **POST** `/api/shipping-labels/batch` - Etiquetas en lote

El frontend ya tenía los métodos en `public/js/api.js`:

- `api.getShippingLabel(contactId)` - Retorna blob del PDF
- `api.getShippingLabelBatch(contactIds)` - Retorna blob del PDF
- `api.downloadBlob(blob, filename)` - Descarga el archivo

---

## 📋 Características Implementadas

✅ Botón "Etiqueta" en cada tarjeta de contacto  
✅ Botón "Etiquetas en Lote" en el header  
✅ Modal con selección múltiple de contactos  
✅ Notificaciones de progreso (toast)  
✅ Validación de casos vacíos  
✅ Descarga automática de PDFs  
✅ Manejo de errores  
✅ Integración completa con backend  

---

## 🧪 Cómo Probar

### 1. Etiqueta Individual
1. Ir a la página de **Contactos**
2. Clic en el botón **"Etiqueta"** en cualquier contacto
3. Verificar que se descarga un PDF con el nombre `etiqueta-contacto-[ID].pdf`
4. Verificar que el PDF contiene:
   - Remitente (MyBox)
   - Destinatario (datos del contacto)
   - Dirección, ciudad, CP, país
   - Teléfono y email

### 2. Etiquetas en Lote
1. Ir a la página de **Contactos**
2. Clic en el botón **"Etiquetas en Lote"**
3. Seleccionar múltiples contactos con checkboxes
4. Clic en **"Generar Etiquetas"**
5. Verificar que se descarga un PDF con nombre `etiquetas-lote-[timestamp].pdf`
6. Verificar que el PDF contiene todas las etiquetas seleccionadas

---

## 📝 Formato de Etiquetas

### Etiqueta Individual
- **Tamaño:** 4x2 pulgadas (102mm x 51mm)
- **Contenido:**
  - Remitente: MyBox
  - Destinatario: Nombre completo del contacto
  - Dirección completa
  - Teléfono y email

### Etiquetas en Lote
- **Tamaño:** A4 con múltiples etiquetas
- **Disposición:** 2 columnas x 6 filas por página
- **Cada etiqueta:** Mismo formato que la individual

---

## 🚦 Estado del Proyecto

### v1.4.0 - Progreso

#### Backend (100% completado)
- ✅ Sistema de notificaciones por email
- ✅ Etiquetas de envío para contactos
- ✅ Reportes y estadísticas avanzadas

#### Frontend
- ✅ **Etiquetas de envío** (100%)
- ⏳ Configuración SMTP y notificaciones (0%)
- ⏳ Página de reportes (0%)
- ⏳ Dashboard mejorado (0%)
- ⏳ Mejoras en escaneo QR (0%)

---

## 📌 Próximos Pasos

1. **Probar las etiquetas de envío** en desarrollo
2. **Implementar otras funcionalidades** del frontend:
   - Configuración SMTP y notificaciones
   - Página de reportes
   - Dashboard mejorado
   - Mejoras en escaneo QR
3. **Testing completo** antes de publicar v1.4.0
4. **Documentación** de usuario

---

## 🔄 Comandos Útiles

```bash
# Ver cambios
git diff public/index.html
git diff public/js/app.js

# Commit de los cambios
git add public/index.html public/js/app.js
git commit -m "feat: Implementar frontend de etiquetas de envío"

# Ver estado
git status
```

---

## 📞 Soporte

Para questions sobre esta implementación, consultar:
- `routes/shipping-labels.js` - Backend de etiquetas
- `public/js/api.js` - Métodos de API (líneas 423-453)
- `public/js/app.js` - Frontend (líneas 1015-1093)

---

**Estado de la implementación:** ✅ Completada  
**Fecha de commit:** Pendiente  
**Próxima sesión:** Continuar con otras funcionalidades del frontend