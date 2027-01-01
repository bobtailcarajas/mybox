# Changelog - MyBox

Todos los cambios notables en este proyecto se documentarán en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es/ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.5.0] - 2026-01-02

### Agregado
- 📊 **Tarjetas configurables en el Dashboard**:
  - 5 nuevas tarjetas configurables: Ventas Hoy (€), Ventas Este Mes (€), Total Compras, Valor de Compras, Total Unidades
  - Las tarjetas se pueden activar/desactivar desde Configuración
  - Visibilidad persistente por usuario
- 📈 **Widgets configurables en el Dashboard**:
  - 5 widgets configurables: Gráfico de Ventas, Gráfico de Categorías, Stock Bajo, Últimas Ventas, Últimas Compras
  - Cada widget se puede activar/desactivar desde Configuración
  - Visibilidad persistente por usuario
- 🔄 **Sistema de cache-busting preventivo**:
  - Identificador de compilación (`BUILD_ID`) inyectado en CSS/JS
  - Polling automático cada 60 segundos para detectar nuevas compilaciones
  - Notificación de recarga cuando hay una nueva versión disponible
- 📤 **Exportación e importación de configuración**:
  - Endpoint `GET /api/config/export` para exportar toda la configuración
  - Endpoint `POST /api/config/import` para importar configuración
  - Interfaz en Configuración con botones para exportar/importar
- 🔔 **Notificaciones push**:
  - Service Worker para notificaciones push
  - Suscripción a notificaciones push desde el navegador
  - Notificaciones de stock bajo
  - Soporte para Chrome (Edge no soporta push)
- 🎨 **Tema automático**:
  - Nueva opción de tema "auto" que sigue la preferencia del sistema
  - Detección de cambios en la preferencia del sistema
  - Temas disponibles: auto, oscuro, claro, azul, verde
- ⚡ **Optimización de rendimiento**:
  - Compresión gzip con middleware `compression`
  - Índices de base de datos para mejorar consultas
  - Índices en: category_id, location_id, status, barcode, sku, item_id, photos
- 💾 **Backups automáticos**:
  - Script de backup manual: `scripts/backup-database.js`
  - Script de backup programado: `scripts/scheduled-backup.js` (cron diario a las 2:00 AM)
  - Mantiene los últimos 30 backups
  - Configuración desde la interfaz
- 🏷️ **Sistema completo de etiquetas**:
  - Generación de etiquetas con códigos QR para artículos y contactos
  - Editor visual de etiquetas con controles compactados
  - Plantillas de etiquetas guardadas
  - Texto personalizado en etiquetas
  - Redimensionamiento de etiquetas arrastrando la esquina
  - Actualización en tiempo real de medidas
  - Descarga en PNG o PDF
  - Checkboxes para incluir/excluir campos
  - Campos adicionales: descripción, precio de compra, vendedor, fecha de compra (artículos)
  - Campos adicionales: móvil, dirección, código postal, país, notas (contactos)
- 📖 **Documentación**:
  - Guía de usuario completa: `GUIA-USUARIO.md`
  - Documentación de todas las funcionalidades
  - Guía en español sin referencias a dominios externos
- 🔧 **Configuración de fuentes**:
  - Selección de familia de fuentes
  - Selección de tamaño de fuente (pequeño, mediano, grande, extra grande)
  - Aplicación inmediata de cambios
- 📊 **Campos de precio y ganancia**:
  - Nuevos campos en artículos: precio de venta esperado, ganancia esperada, ganancia real
  - Migración automática de base de datos

### Mejorado
- 🔄 **Importador CSV de Homebox**: sigue funcionando perfectamente con las nuevas estructuras
- 💾 **Backups**: incluyen automáticamente nuevas tablas y columnas
- 🎨 **Interfaz de usuario**: controles compactados y expandibles para mejor experiencia
- 📱 **Responsive**: mejoras en la visualización móvil

### Corregido
- 🐛 **Problema de tamaño de etiqueta al editar**: las etiquetas ahora mantienen su tamaño original
- 🐛 **Checkboxes de inclusión**: ahora funcionan correctamente para mostrar/ocultar elementos
- 🐛 **Texto personalizado**: ahora aparece dentro de la etiqueta, centrado y al final
- 🐛 **Actualización de medidas**: los cambios de medidas se reflejan inmediatamente en la vista previa

### Técnico
- 📦 **Dependencias actualizadas**:
  - `web-push@3.6.7` (downgrade desde 4.0.0 por problema de ESM)
  - `html2canvas` para generación de imágenes
  - `jspdf` para generación de PDFs
  - `compression` para compresión gzip
  - `node-cron` para backups programados
- 🗄️ **Base de datos**:
  - Nueva tabla `label_templates`
  - Nuevas columnas en `items`: `expected_sale_price`, `expected_profit`, `real_profit`
  - Índices para mejorar rendimiento
- 🔐 **Seguridad**: configuración VAPID para notificaciones push

## [1.4.0] - Sin publicar

### Agregado
- 📊 **Página de Reportes y Estadísticas** (frontend completado):
  - 5 tipos de reportes: Inventario, Ventas, Compras, Valor del Inventario, Stock Bajo
  - Tarjetas de resumen con métricas clave
  - Filtros dinámicos por categoría, ubicación, período y agrupación
  - Gráficos con Chart.js (barras y donut): ingresos por período, ventas por plataforma, coste por período, compras por proveedor, valor compra vs venta
  - Top 10 productos más vendidos
  - Exportación CSV compatible con Excel en español (separador `;`, BOM UTF-8)
- 📈 **Dashboard mejorado** (frontend completado):
  - 6 tarjetas de métricas clave: total artículos, valor inventario, ventas hoy, ventas del mes, stock bajo, ingresos totales
  - Gráfico de barras con las ventas de los últimos 30 días
  - Gráfico de dona del inventario por categoría
  - Alertas de stock bajo con badge de cantidad actual/mínimo
  - Listas de últimas ventas y últimas compras con importes y fechas
  - Botón de actualización y gestión correcta del ciclo de vida de los gráficos
- 📱 **Escaneo QR mejorado** (frontend completado):
  - Decodificación real con jsQR (bucle de cámara con requestAnimationFrame)
  - Soporte para QR de MyBox (JSON), SKU, código de barras e IDs
  - Marco de superposición, indicador de estado y botón Iniciar/Detener cámara
  - Debounce anti-repitición y feedback háptico en móviles
  - Historial de escaneos (nueva tabla `scan_history`) con artículos encontrados y no encontrados
  - La cámara se detiene al navegar o cerrar sesión
- 📧 **Sistema de notificaciones por email**: historial, configuración SMTP, pruebas y reenvío
- 🏷️ **Etiquetas de envío para contactos**: generación individual y por lote
- 📈 **Reportes y estadísticas avanzadas** (API): inventario, ventas, compras, valor de inventario, stock bajo, dashboard de métricas
- 📖 Documentación: `ETIQUETAS-ENVIO-V1.4.0.md`, `NOTIFICACIONES-V1.4.0.md`, `REPORTES-V1.4.0.md`, `DASHBOARD-V1.4.0.md`, `ESCANNER-QR-V1.4.0.md`
- 🔄 **Importador CSV con detección automática de Homebox**:
  - El importador detecta automáticamente archivos CSV exportados desde Homebox (columnas `HB.*`)
  - Convierte los datos internamente sin necesidad de scripts externos
  - Crea categorías a partir de las etiquetas de Homebox
  - Crea ubicaciones a partir de las rutas jerárquicas
  - Usa `ON CONFLICT(sku) DO UPDATE` para actualizar artículos existentes
  - Maneja fechas inválidas de Homebox (0001-xx-xx) ignorándolas
  - Añade información adicional a las notas (etiquetas, fabricante, modelo, garantía)
- 📄 **Script conversor CSV Homebox → MyBox**: `scripts/convertir-homebox-csv.js` para conversión manual si se prefiere revisar los datos antes de importar

### Corregido
- 🐛 **Import de `db` en `routes/reports.js`, `routes/notifications.js` y `routes/shipping-labels.js`**: faltaba la destructuring (`const { db } = require(...)`), lo que hacía que todos sus endpoints devolvieran error 500 en tiempo de ejecución
- 🐛 **Query `sales_by_platform`**: error 500 al filtrar ventas por fechas (falta el alias `s` en el FROM)
- 🐛 **Reporte de compras por proveedor**: ahora hace fallback a `vendor_name` cuando la compra no tiene contacto asociado (antes mostraba "No especificado" para todas)
- 🐛 **Métricas del dashboard**: `total_quantity` e `inventory_value` devuelven 0 (antes `null`) con tablas vacías; nuevas métricas `total_sales`, `total_revenue`, `total_purchases`, `total_purchase_value`
- 🐛 **`public/css/styles.css` corrupto**: un bloque de ~4 KB escrito en UTF-16 (commit `c3bdc68`) dentro de un archivo UTF-8; reparado el archivo completo y restaurados los acentos perdidos
- 🐛 **`POST /items/scan` con códigos no numéricos**: `parseInt(code)` producía `NaN` en el binding; ahora solo se pasa id numérico si el código lo es

### Técnico
- 🔧 `api.js`: `getReportInventory()` y `getReportInventoryValue()` ahora aceptan parámetros
- 🔧 Chart.js 4.4.1 cargado desde CDN (cdnjs); degradación elegante si no hay conexión
- 🔧 Sanitización HTML (`escapeHtml`) en todos los datos dinámicos de reportes

## [1.3.0] - 2026-12-23

### Corregido
- 🐛 **Eliminado QR del usuario admin**: El botón de QR para el usuario ya no aparece, ya que solo existe el usuario `admin` y no es necesario
- 🐛 **Menú móvil mejorado**: El menú lateral ahora se puede ocultar/mostrar completamente en dispositivos móviles

### Mejorado
- 📱 **Overlay para menú móvil**: Se agrega un overlay semitransparente que permite cerrar el menú haciendo clic fuera de él
- 📱 **Cierre automático del menú**: El menú se cierra automáticamente al:
  - Navegar a otra página
  - Hacer clic en el overlay
  - Redimensionar la ventana (cuando se vuelve a tamaño escritorio)
- 📱 **Bloqueo de scroll**: El scroll del body se bloquea cuando el menú móvil está abierto
- 🎨 **Mejoras responsive**: Estilos mejorados para botones, formularios, tarjetas y modales en móviles
- 🎨 **Soporte para pantallas pequeñas**: Mejoras específicas para dispositivos con ancho menor a 480px

### Agregado
- 📄 **Script de migración**: Script `scripts/migrar-homebox-a-mybox.js` para convertir datos de Homebox al formato de MyBox
- 📖 **Guía de migración**: Documentación completa `GUIA-MIGRACION-HOMEBOX-MYBOX.md`

### Técnico
- 🔧 Refactorizado el código de manejo del menú móvil en `app.js`
- 🔧 Agregada clase CSS `.mobile-overlay` con estados `active`
- 🔧 Mejorada la detección de responsive design

## [1.2.0] - 2026-12-23

### Agregado
- 📸 **Fotos de productos**: Sistema completo de gestión de fotos para artículos
  - Subida de fotos desde la interfaz
  - Establecer foto principal
  - Ver fotos en galería
  - Almacenamiento en `/opt/mybox/data/photos`
- 👥 **Gestión de contactos**: CRUD completo de clientes y proveedores
  - Datos completos: nombre, apellidos, empresa, dirección, ciudad, CP, país, email, teléfono
  - Tipos: cliente o proveedor
  - Generación automática de códigos QR
- 🛒 **Módulo de compras**: Registro de compras con plataforma y contacto
- 🏷️ **Campo plataforma**: Nuevo campo para ventas y compras (MercadoLibre, eBay, Amazon, etc.)
- ☁️ **Backups en la nube**: Integración con Google Drive, Dropbox y OneDrive
  - Creación de ZIP con base de datos y fotos
  - Subida automática a servicios en la nube
  - Historial de backups
- 🔄 **Actualizaciones OTA**: Sistema de actualización desde la interfaz web
  - Verificación de nuevas versiones
  - Notificación de actualizaciones disponibles
  - Actualización con un clic
- 📱 **QR para ubicaciones**: Generación de códigos QR para ubicaciones de almacenamiento
- 📱 **QR para contactos**: Generación de códigos QR para clientes y proveedores
- ⚙️ **Configuración de backups**: Interfaz para configurar backups automáticos
- 🌐 **Notificaciones por email**: Preparado para envío de notificaciones (configurable)

### Mejorado
- 🎨 **Interfaz de artículos**: Botón de cámara para gestionar fotos directamente
- 📋 **Filtros mejorados**: Filtros por plataforma en ventas y compras
- 📊 **Dashboard actualizado**: Estadísticas incluyen compras y contactos
- 🔧 **API mejorada**: Nuevos endpoints para fotos, contactos, compras, backups y actualizaciones

### Técnico
- 🔧 Nueva tabla `contacts` en base de datos
- 🔧 Nueva tabla `item_photos` para fotos de artículos
- 🔧 Nueva tabla `cloud_backups` para historial de backups
- 🔧 Columnas `platform` y `contact_id` en `sales` y `purchases`
- 🔧 Migraciones automáticas para bases de datos existentes
- 🔧 Dependencias agregadas: `axios`, `form-data`, `nodemailer`, `google-auth-library`, `googleapis`, `dropbox`, `archiver`

## [1.1.0] - 2024-12-22

### Agregado
- ✨ Instalador interactivo estilo Proxmox Helper Scripts con menús whiptail
- ✨ Script de instalación específico para contenedor LXC
- ✨ Funciones de instalación para MyBox (`mybox-install.func`)
- ✨ Menú de gestión integrado en el contenedor
- ✨ Cambio de contraseña de admin desde el menú
- ✨ Script de respaldo automático con cron job
- ✨ Script de actualización automática
- ✨ Configuración automática de firewall
- ✨ Logs rotados automáticamente
- ✨ Instalación automática de Node.js 18
- ✨ Creación de usuario mybox dedicado
- ✨ Variables de entorno configuradas automáticamente

### Cambiado
- 🔧 Instalador mejorado con interfaz gráfica de consola
- 🔧 Proceso de instalación más robusto con manejo de errores
- 🔧 Configuración más completa del contenedor
- 🔧 Documentación actualizada con nuevas características

### Mejoras
- 🚀 Instalación más intuitiva paso a paso
- 🚀 Mejor experiencia de usuario en consola
- 🚀 Configuración automática completa
- 🚀 Gestión simplificada del servicio

## [1.0.0] - 2024-12-22

### Agregado
- ✨ Sistema completo de gestión de inventario
- 📦 CRUD completo de artículos con SKU, precios, stock
- 🏷️ Categorías con colores personalizados
- 📍 Ubicaciones jerárquicas para almacenamiento
- 💰 Registro de ventas con datos del comprador
- 📊 Dashboard con estadísticas en tiempo real
- 🔍 Sistema de búsqueda y filtros avanzados
- 🎫 Generación de códigos QR automáticos
- 📷 Escaneo de códigos QR desde cámara
- 🎨 4 temas visuales (oscuro, claro, azul, verde)
- 🌍 Multiidioma (Español/Inglés)
- ⚙️ Configuración de visibilidad de campos
- 📥 Importación/Exportación JSON y CSV
- 🔐 Autenticación JWT segura
- 👤 Gestión de usuarios con roles
- 💾 Base de datos SQLite
- 🚀 Scripts de instalación para Proxmox y Linux
- 🔄 Sistema de actualización automática
- 💾 Script de backup automático diario
- 📚 Documentación completa en español

### Seguridad
- Contraseñas hasheadas con bcrypt
- Tokens JWT para autenticación
- Validación de datos en frontend y backend
- Protección de rutas API
- Configuración segura por defecto

### Documentación
- README.md con documentación completa
- GUIA-INSTALACION-RAPIDA.md
- RESUMEN-PROYECTO.md
- CHECKLIST-FINAL.md
- Scripts de verificación de instalación

---

## Estructura de Versiones

- **MAJOR**: Cambios incompatibles en la API
- **MINOR**: Nueva funcionalidad retrocompatible
- **PATCH**: Correcciones de bugs retrocompatibles

## Próximas Versiones (Roadmap)

### [1.1.0] - Planeado
- [ ] Escaneo QR real con jsQR
- [ ] Notificaciones por email
- [ ] Reportes en PDF
- [ ] Gráficos de estadísticas
- [ ] API REST documentada
- [ ] Tests unitarios

### [1.2.0] - Planeado
- [ ] Modo multiusuario avanzado
- [ ] Permisos por rol
- [ ] Historial de cambios detallado
- [ ] Alertas de stock bajo
- [ ] Exportación a Excel
- [ ] Integración con códigos de barras

### [2.0.0] - Futuro
- [ ] Migración a PostgreSQL
- [ ] Autenticación OAuth
- [ ] Aplicación móvil
- [ ] API GraphQL
- [ ] Sincronización en la nube

---

## Guía de Contribución

Para contribuir al proyecto:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Reportar Bugs

Reporta bugs en [GitHub Issues](https://github.com/tu-usuario/mybox/issues)

Incluye:
- Descripción del bug
- Pasos para reproducir
- Comportamiento esperado
- Comportamiento actual
- Screenshots si es aplicable
- Información del sistema

---

**Mantenido por:** Tu Nombre  
**Licencia:** MIT  
**Repositorio:** https://github.com/tu-usuario/mybox