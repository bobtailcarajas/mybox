# 🔄 Guía de Migración de Homebox a MyBox

## 📋 ¿Puedo migrar mis datos de Homebox a MyBox?

**Sí, puedes migrar la mayoría de tus datos**, pero hay algunas consideraciones importantes:

### ✅ **Datos que SÍ puedes migrar:**
- **Artículos/Inventario**: Nombre, SKU, descripción, precios, cantidades
- **Ubicaciones**: Nombres y descripciones
- **Categorías**: Nombres y colores
- **Contactos**: Clientes y proveedores
- **Ventas/Compras**: Registros históricos (si existen)

### ⚠️ **Datos que requieren ajuste manual:**
- **Fotos**: Podrían requerir re-subida manual
- **Campos personalizados**: Campos específicos de Homebox que no existen en MyBox
- **Formatos de fecha**: Pueden requerir conversión

## 🚀 **Proceso de Migración Paso a Paso**

### **Paso 1: Exportar desde Homebox**

1. **Accede a tu Homebox actual**
   ```
   URL: http://[IP-DE-TU-HOMEBOX]:3000
   ```

2. **Ve a Configuración**
   - Busca el menú de configuración (⚙️)
   - Haz clic en "Configuración"

3. **Exportar datos**
   - Busca la opción "Exportar datos" o "Backup"
   - Selecciona formato **JSON** (recomendado)
   - Haz clic en "Exportar" o "Descargar"
   - Guarda el archivo en tu computadora
   - **Nombre sugerido**: `homebox-backup.json`

### **Paso 2: Convertir el formato**

Tienes dos opciones para convertir los datos:

#### **Opción A: Usar el script de conversión (Recomendado)**

1. **Descarga el script de conversión**
   - Ya está en tu repositorio: `scripts/migrar-homebox-a-mybox.js`

2. **Copia el archivo de backup a la carpeta del script**
   ```bash
   # Desde tu computadora
   copy homebox-backup.json C:\ruta\al\repositorio\inventory-app\scripts\
   ```

3. **Ejecuta el script de conversión**
   ```bash
   # Desde la carpeta scripts/
   cd C:\ruta\al\repositorio\inventory-app\scripts
   node migrar-homebox-a-mybox.js homebox-backup.json
   ```

4. **Resultado**
   - Se creará un nuevo archivo: `homebox-backup-mybox.json`
   - Este archivo está en el formato que MyBox puede importar

#### **Opción B: Conversión manual**

Si prefieres hacerlo manualmente, puedes usar el siguiente script de ejemplo:

```javascript
const fs = require('fs');

// Leer el archivo de Homebox
const homeboxData = JSON.parse(fs.readFileSync('homebox-backup.json', 'utf8'));

// Convertir al formato de MyBox
const myboxData = {
  items: [],
  locations: [],
  categories: [],
  contacts: []
};

// Convertir artículos
if (homeboxData.items) {
  homeboxData.items.forEach(item => {
    myboxData.items.push({
      sku: item.sku || item.skuCode || item.code || '',
      name: item.name || item.title || '',
      description: item.description || '',
      purchase_price: parseFloat(item.purchasePrice || item.cost || 0),
      sale_price: parseFloat(item.salePrice || item.price || 0),
      quantity: parseInt(item.quantity || item.stock || 1),
      barcode: item.barcode || '',
      serial_number: item.serialNumber || '',
      status: 'available'
    });
  });
}

// Convertir ubicaciones
if (homeboxData.locations) {
  homeboxData.locations.forEach(location => {
    myboxData.locations.push({
      name: location.name || '',
      description: location.description || ''
    });
  });
}

// Convertir categorías
if (homeboxData.categories) {
  homeboxData.categories.forEach(category => {
    myboxData.categories.push({
      name: category.name || '',
      description: category.description || '',
      color: category.color || '#3B82F6'
    });
  });
}

// Guardar el archivo convertido
fs.writeFileSync('mybox-import.json', JSON.stringify(myboxData, null, 2));
console.log('Conversión completada: mybox-import.json');
```

### **Paso 3: Importar en MyBox**

1. **Accede a tu MyBox**
   ```
   URL: http://192.168.0.13:3000
   ```

2. **Ve a Configuración**
   - Haz clic en "Configuración" en el menú lateral

3. **Importar datos**
   - Busca la sección "Importar datos"
   - Haz clic en "Seleccionar archivo"
   - Selecciona el archivo convertido: `homebox-backup-mybox.json`
   - Haz clic en "Importar"

4. **Verificar la importación**
   - Revisa que los artículos se hayan importado correctamente
   - Verifica las ubicaciones
   - Confirma las categorías

## 🔍 **Verificación de Datos**

### **Checklist después de la migración:**

- [ ] **Artículos**: ¿Se importaron todos los artículos?
- [ ] **Precios**: ¿Los precios son correctos?
- [ ] **Cantidades**: ¿Las cantidades coinciden?
- [ ] **Ubicaciones**: ¿Se crearon las ubicaciones?
- [ ] **Categorías**: ¿Se crearon las categorías?
- [ ] **Códigos QR**: ¿Se generaron los QR automáticamente?
- [ ] **Búsqueda**: ¿Funciona la búsqueda de artículos?

### **Comandos de verificación:**

```bash
# Verificar el servicio
systemctl status mybox

# Ver logs
journalctl -u mybox -n 50

# Verificar base de datos
sqlite3 /opt/mybox/data/mybox.db "SELECT COUNT(*) FROM items;"
```

## 🐛 **Solución de Problemas**

### **Problema: El archivo no se puede importar**

**Solución**:
1. Verifica que el archivo esté en formato JSON válido
2. Asegúrate de que el archivo no esté corrupto
3. Intenta con un archivo más pequeño primero

### **Problema: Faltan artículos después de importar**

**Solución**:
1. Verifica que el archivo original contenga todos los artículos
2. Revisa los logs para errores de importación
3. Importa en lotes más pequeños si es necesario

### **Problema: Los precios aparecen incorrectos**

**Solución**:
1. Verifica el formato de los precios en el archivo original
2. Asegúrate de que los precios sean números, no texto
3. Revisa la configuración de moneda

### **Problema: No se generan los códigos QR**

**Solución**:
1. Los QR se generan automáticamente al importar
2. Verifica que el campo `qr_code` esté presente en la base de datos
3. Puedes regenerar los QR manualmente desde la interfaz

## 📊 **Estructura de Datos**

### **Archivo Homebox (ejemplo):**
```json
{
  "items": [
    {
      "sku": "ART001",
      "name": "Laptop Dell",
      "description": "Laptop para trabajo",
      "purchasePrice": 800,
      "salePrice": 1200,
      "quantity": 5,
      "barcode": "123456789",
      "serialNumber": "DL123456"
    }
  ],
  "locations": [
    {
      "name": "Almacén Principal",
      "description": "Ubicación principal"
    }
  ],
  "categories": [
    {
      "name": "Electrónica",
      "color": "#3B82F6"
    }
  ]
}
```

### **Archivo MyBox (convertido):**
```json
{
  "items": [
    {
      "sku": "ART001",
      "name": "Laptop Dell",
      "description": "Laptop para trabajo",
      "purchase_price": 800,
      "sale_price": 1200,
      "quantity": 5,
      "barcode": "123456789",
      "serial_number": "DL123456",
      "status": "available"
    }
  ],
  "locations": [
    {
      "name": "Almacén Principal",
      "description": "Ubicación principal"
    }
  ],
  "categories": [
    {
      "name": "Electrónica",
      "color": "#3B82F6"
    }
  ]
}
```

## 🎯 **Consejos para una Migración Exitosa**

### **Antes de migrar:**
1. **Haz un backup completo** de Homebox
2. **Haz un backup completo** de MyBox
3. **Prueba la migración** con un pequeño conjunto de datos
4. **Verifica la compatibilidad** de los campos

### **Durante la migración:**
1. **Importa en lotes pequeños** si tienes muchos datos
2. **Verifica cada lote** antes de continuar
3. **Mantén logs** de todo el proceso

### **Después de migrar:**
1. **Verifica todos los datos** importados
2. **Prueba las funcionalidades** (QR, fotos, etc.)
3. **Mantén el backup original** por si acaso

## 🔄 **Migración Incremental**

Si tienes muchos datos, puedes migrar por lotes:

### **Lote 1: Categorías y Ubicaciones**
```javascript
// Solo categorías y ubicaciones
const lote1 = {
  categories: homeboxData.categories,
  locations: homeboxData.locations
};
fs.writeFileSync('lote1.json', JSON.stringify(lote1, null, 2));
```

### **Lote 2: Artículos**
```javascript
// Solo artículos
const lote2 = {
  items: convertedItems.slice(0, 50) // Primeros 50
};
fs.writeFileSync('lote2.json', JSON.stringify(lote2, null, 2));
```

### **Lote 3: Contactos y Ventas**
```javascript
// Contactos y ventas
const lote3 = {
  contacts: convertedContacts,
  sales: convertedSales
};
fs.writeFileSync('lote3.json', JSON.stringify(lote3, null, 2));
```

## 📞 **Soporte**

Si necesitas ayuda con la migración:

1. **Documentación**: Revisa esta guía completamente
2. **Logs**: Revisa los logs del sistema
3. **Issues**: Abre un issue en GitHub con detalles específicos
4. **Comunidad**: Busca ayuda en la comunidad de MyBox

## 🎉 **Beneficios de la Migración**

### **Lo que ganarás con MyBox:**
- ✅ **Interfaz moderna** y personalizable
- ✅ **Temas múltiples** (dark, light, blue, green)
- ✅ **Códigos QR** para todos los elementos
- ✅ **Gestión de fotos** integrada
- ✅ **Backup en la nube** (Google Drive, Dropbox, OneDrive)
- ✅ **Notificaciones por email**
- ✅ **Actualizaciones OTA** automáticas
- ✅ **Instalación simplificada** en Proxmox

### **Compatibilidad mantendida:**
- ✅ **Estructura de datos** similar
- ✅ **Funcionalidades** extendidas
- ✅ **API compatible** para futuras integraciones
- ✅ **Formatos de exportación** compatibles

---

*Última actualización: Diciembre 2026*
*Versión: 1.2.0*

**¿Listo para migrar? ¡Sigue los pasos y disfruta de MyBox!** 🚀