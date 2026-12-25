# 🔄 Guía de Migración de Homebox a MyBox

## 📋 ¿Puedo migrar mis datos de Homebox a MyBox?

**Sí, puedes migrar la mayoría de tus datos**, y ahora es mucho más sencillo gracias a la detección automática de formatos.

### ✅ **Datos que SÍ puedes migrar:**
- **Artículos/Inventario**: Nombre, SKU, descripción, precios, cantidades
- **Ubicaciones**: Nombres y rutas jerárquicas (ej: "Habitaciones / Erik")
- **Categorías**: Extraídas automáticamente de las etiquetas de Homebox
- **Proveedores y compradores**: Registrados en los artículos
- **Fechas**: Compras y ventas (se ignoran las fechas inválidas de Homebox)
- **Notas**: Se conservan junto con información adicional (fabricante, modelo, garantía)

### ⚠️ **Datos que requieren ajuste manual:**
- **Fotos**: Podrían requerir re-subida manual
- **Campos personalizados**: Campos específicos de Homebox que no existen en MyBox

## 🚀 **Proceso de Migración Paso a Paso**

### **Paso 1: Exportar desde Homebox**

1. **Accede a tu Homebox actual**

2. **Ve a Configuración → Exportar**

3. **Descarga el archivo CSV**
   - Homebox exporta en formato CSV con columnas `HB.*`
   - El archivo se llama algo como `homebox-entities_YYYY-MM-DD_HH-MM-SS.csv`
   - Guarda el archivo en tu computadora

### **Paso 2: Importar en MyBox**

#### **Opción A: Importación directa (Recomendada) 🎉**

**¡La forma más fácil!** MyBox detecta automáticamente que el archivo es de Homebox y lo convierte internamente.

1. **Accede a tu MyBox**
   ```
   URL: http://[IP-DE-TU-MYBOX]:3000
   ```

2. **Ve a Importar/Exportar**
   - Haz clic en "Importar/Exportar" en el menú lateral

3. **Importar CSV**
   - Selecciona la pestaña "Importar CSV"
   - Haz clic en "Seleccionar archivo"
   - Selecciona el archivo CSV de Homebox (¡sin convertir!)
   - Haz clic en "Importar"

4. **Resultado**
   - MyBox detecta el formato Homebox automáticamente
   - Crea las categorías a partir de las etiquetas
   - Crea las ubicaciones a partir de las rutas
   - Importa todos los artículos con sus datos

#### **Opción B: Conversión manual (si prefieres revisar antes)**

Si quieres revisar los datos antes de importar:

1. **Ejecuta el conversor**
   ```bash
   node scripts/convertir-homebox-csv.js homebox-entities_2026-12-23.csv
   ```

2. **Revisa el archivo generado**
   - Se creará un archivo `mybox-2026-12-23-convertido.csv`
   - Ábrelo en Excel para verificar los datos

3. **Importa el archivo convertido**
   - Usa la misma opción "Importar CSV" de MyBox

### **Paso 3: Verificar la importación**

Después de importar, verifica:

- [ ] **Artículos**: ¿Se importaron todos?
- [ ] **Categorías**: ¿Se crearon las categorías correctas?
- [ ] **Ubicaciones**: ¿Se crearon las ubicaciones?
- [ ] **Precios**: ¿Los precios de compra/venta son correctos?
- [ ] **Cantidades**: ¿Las cantidades coinciden?
- [ ] **Notas**: ¿Se conservaron las notas y descripciones?

## 🔍 **Cómo funciona la detección automática**

El importador de MyBox detecta automáticamente si un archivo CSV es de Homebox buscando:

- Columnas que empiecen con `HB.` (como `HB.name`, `HB.location`, `HB.tags`)
- Si encuentra estas columnas, aplica la conversión automáticamente

### **Mapeo de campos Homebox → MyBox**

| Campo Homebox | Campo MyBox | Notas |
|---------------|-------------|-------|
| `HB.asset_id` | `sku` | Se usa como identificador único |
| `HB.name` | `name` | Nombre del artículo |
| `HB.description` | `description` | Descripción |
| `HB.tags` | `category` | Primera etiqueta = categoría |
| `HB.location` | `location` | Ruta completa (ej: "Atico / Estudio") |
| `HB.purchase_price` | `purchase_price` | Precio de compra |
| `HB.sold_price` | `sale_price` | Precio de venta |
| `HB.purchase_from` | `vendor` | Proveedor |
| `HB.sold_to` | `buyer` | Comprador |
| `HB.purchase_date` | `purchase_date` | Fecha de compra (ignora 0001-xx-xx) |
| `HB.sold_date` | `sale_date` | Fecha de venta |
| `HB.quantity` | `quantity` | Cantidad en stock |
| `HB.serial_number` | `serial_number` | Número de serie |
| `HB.warranty_expires` | `warranty_expiry` | Fecha fin de garantía |
| `HB.archived` | `status` | true → "retired", false → "available" |

### **Información adicional en notas**

El conversor añade a las notas del artículo:
- Etiquetas completas (todas, no solo la primera)
- Fabricante y modelo
- Detalles de garantía
- Notas de venta

## 🐛 **Solución de Problemas**

### **Problema: "El archivo no parece ser un export de Homebox válido"**

**Solución**: Asegúrate de exportar desde Homebox usando la opción de exportar entidades. El archivo debe tener columnas como `HB.name`, `HB.location`, etc.

### **Problema: Faltan artículos después de importar**

**Solución**: 
1. Verifica que el archivo original contenga todos los artículos
2. Revisa los logs del servidor: `journalctl -u mybox -n 50`
3. Algunos artículos pueden haberse omitido por SKU duplicado

### **Problema: Las fechas aparecen vacías**

**Solución**: Homebox usa `0001-11-16` para fechas vacías. El importador ignora automáticamente estas fechas y las deja en NULL.

### **Problema: Las categorías no se crearon**

**Solución**: Las categorías se crean a partir de las etiquetas (`HB.tags`). Si un artículo no tiene etiquetas, no se creará categoría para él.

### **Problema: Los SKU se duplican**

**Solución**: El importador usa `ON CONFLICT(sku) DO UPDATE`, por lo que si ya existe un artículo con el mismo SKU, se actualiza en lugar de crear uno nuevo.

## 📊 **Estructura del CSV de Homebox**

El export de Homebox tiene estas columnas principales:

```csv
HB.import_ref,HB.parent_import_ref,HB.location,HB.tags,HB.asset_id,HB.archived,HB.url,HB.name,HB.quantity,HB.description,HB.insured,HB.notes,HB.purchase_price,HB.purchase_from,HB.purchase_date,HB.manufacturer,HB.model_number,HB.serial_number,HB.lifetime_warranty,HB.warranty_expires,HB.warranty_details,HB.sold_to,HB.sold_price,HB.sold_date,HB.sold_notes
```

## 🎯 **Consejos para una Migración Exitosa**

### **Antes de migrar:**
1. **Haz un backup completo** de Homebox
2. **Haz un backup completo** de MyBox (Configuración → Backup)
3. **Prueba la migración** con un pequeño conjunto de datos primero
4. **Verifica la compatibilidad** de los campos

### **Durante la migración:**
1. **Revisa los logs** durante la importación
2. **Verifica el conteo** de artículos importados vs exportados
3. **Mantén el archivo original** por si acaso

### **Después de migrar:**
1. **Verifica todos los datos** importados
2. **Revisa las categorías y ubicaciones** creadas
3. **Genera los códigos QR** si es necesario
4. **Prueba las funcionalidades** (búsqueda, escáner, etc.)

## 🔄 **Migración Incremental**

Si tienes muchos datos y quieres migrar por lotes:

1. **Abre el CSV en Excel**
2. **Filtra los artículos** que quieres migrar primero
3. **Guarda como CSV** solo con esas filas
4. **Importa el archivo parcial**
5. **Repite** para los siguientes lotes

## 📞 **Soporte**

Si necesitas ayuda con la migración:

1. **Documentación**: Revisa esta guía completamente
2. **Logs**: Revisa los logs del sistema
3. **Issues**: Abre un issue en GitHub con detalles específicos

## 🎉 **Beneficios de la Migración**

### **Lo que ganarás con MyBox:**
- ✅ **Interfaz moderna** y personalizable
- ✅ **Temas múltiples** (dark, light, blue, green)
- ✅ **Códigos QR** para todos los elementos
- ✅ **Gestión de fotos** integrada
- ✅ **Backup en la nube** (Google Drive, Dropbox)
- ✅ **Notificaciones por email**
- ✅ **Reportes y estadísticas** avanzados
- ✅ **Dashboard mejorado** con métricas
- ✅ **Escáner QR real** con jsQR
- ✅ **Actualizaciones OTA** automáticas
- ✅ **Instalación simplificada** en Proxmox

---

*Última actualización: Diciembre 2026*  
*Versión: 1.4.0*

**¿Listo para migrar? ¡Ahora es aún más fácil gracias a la detección automática!** 🚀