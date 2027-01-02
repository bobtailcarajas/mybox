# MyBox - Guía de Usuario

## Índice

1. [Introducción](#introducción)
2. [Primeros Pasos](#primeros-pasos)
3. [Gestión de Inventario](#gestión-de-inventario)
4. [Dashboard (Panel de Control)](#dashboard-panel-de-control)
5. [Ventas y Compras](#ventas-y-compras)
6. [Categorías y Ubicaciones](#categorías-y-ubicaciones)
7. [Contactos](#contactos)
8. [Etiquetas](#etiquetas)
9. [Análisis de Imágenes](#análisis-de-imágenes)
10. [Configuración de IA](#configuración-de-ia)
11. [Reportes](#reportes)
12. [Configuración](#configuración)
13. [Importar/Exportar Datos](#importarexportar-datos)
14. [Notificaciones](#notificaciones)
15. [Backups](#backups)
16. [Solución de Problemas](#solución-de-problemas)

---

## Introducción

**MyBox** es un sistema de gestión de inventario completo y fácil de usar. Permite:

- ✅ Gestionar productos, categorías y ubicaciones
- ✅ Registrar ventas y compras
- ✅ Generar reportes detallados
- ✅ Recibir notificaciones de stock bajo
- ✅ Hacer copias de seguridad automáticas
- ✅ Importar/exportar datos

---

## Primeros Pasos

### Acceso a la Aplicación

1. Abre tu navegador y ve a la dirección de tu servidor MyBox.
2. Inicia sesión con tu usuario y contraseña.

**Credenciales por defecto:**
- Usuario: `admin`
- Contraseña: `admin123`

**⚠️ Importante:** Cambia la contraseña por defecto después del primer inicio de sesión.

### Interfaz Principal

La aplicación tiene las siguientes secciones:

- **Dashboard:** Panel de control con resumen general.
- **Artículos:** Gestión de productos del inventario.
- **Ventas:** Registro de ventas.
- **Compras:** Registro de compras.
- **Categorías:** Gestión de categorías de productos.
- **Ubicaciones:** Gestión de ubicaciones de almacenamiento.
- **Contactos:** Gestión de clientes y proveedores.
- **Reportes:** Generación de reportes detallados.
- **Configuración:** Ajustes de la aplicación.

---

## Gestión de Inventario

### Añadir un Nuevo Artículo

1. Ve a la sección **Artículos**.
2. Haz clic en el botón **"Nuevo Artículo"**.
3. Completa el formulario:
   - **SKU:** Código único del producto (opcional).
   - **Nombre:** Nombre del producto (obligatorio).
   - **Descripción:** Descripción detallada (opcional).
   - **Categoría:** Selecciona una categoría.
   - **Ubicación:** Selecciona una ubicación.
   - **Precio de Compra:** Costo de adquisición.
   - **Precio de Venta:** Precio de venta al público.
   - **Cantidad:** Unidades disponibles.
   - **Cantidad Mínima:** Unidades mínimas antes de alerta de stock bajo.
   - **Código de Barras:** Código de barras (opcional).
   - **Número de Serie:** Número de serie (opcional).
   - **Fecha de Compra:** Fecha de adquisición.
   - **Precio de Venta Previsto:** Precio previsto de venta (opcional).
   - **Estado:** Disponible, Vendido, Dañado, etc.
4. Haz clic en **"Guardar"**.

**Nota:** Los campos **Beneficio Previsto** y **Beneficio Real** se calculan automáticamente:
- **Beneficio Previsto** = Precio de Venta Previsto - Precio de Compra
- **Beneficio Real** = Precio de Venta - Precio de Compra (si el artículo se vendió)

### Editar un Artículo

1. Ve a la sección **Artículos**.
2. Busca el artículo que quieres editar.
3. Haz clic en el botón **"Editar"** (icono de lápiz).
4. Modifica los campos necesarios.
5. Haz clic en **"Guardar"**.

### Eliminar un Artículo

1. Ve a la sección **Artículos**.
2. Busca el artículo que quieres eliminar.
3. Haz clic en el botón **"Eliminar"** (icono de basura).
4. Confirma la acción.

### Buscar Artículos

1. Ve a la sección **Artículos**.
2. Usa la barra de búsqueda para encontrar productos por nombre, SKU o código de barras.
3. Usa los filtros para buscar por categoría, ubicación o estado.

### Etiquetas y Códigos QR

1. Ve a la sección **Artículos**.
2. Desplázate hacia abajo hasta la sección **"Etiquetas y Códigos QR"**.
3. Selecciona un artículo del desplegable.
4. Haz clic en **"Generar Etiqueta"**.
5. Se mostrará una vista previa de la etiqueta con:
   - Nombre del artículo
   - SKU
   - Código QR
   - Categoría y ubicación
   - Precio de venta
6. Haz clic en **"Descargar Etiqueta"** para descargarla (función en desarrollo).

**Nota:** También puedes ver el código QR individual haciendo clic en el icono de QR en la tabla de artículos.

---

## Dashboard (Panel de Control)

El Dashboard muestra un resumen general de tu inventario:

### Tarjetas de Resumen

- **Total de Artículos:** Cantidad total de productos.
- **Valor Total:** Valor total del inventario.
- **Ventas Hoy:** Ventas realizadas hoy.
- **Ventas Este Mes:** Ventas realizadas este mes.
- **Total Compras:** Cantidad total de compras.
- **Valor de Compras:** Valor total de las compras.
- **Total Unidades:** Cantidad total de unidades.

### Widgets del Dashboard

- **Gráfico Ventas 30 Días:** Gráfico de ventas de los últimos 30 días.
- **Gráfico Inventario por Categoría:** Gráfico circular del inventario por categoría.
- **Alertas de Stock Bajo:** Lista de productos con stock bajo.
- **Últimas Ventas:** Lista de las últimas ventas realizadas.
- **Últimas Compras:** Lista de las últimas compras realizadas.

### Personalizar el Dashboard

1. Ve a **Configuración** → **Campos Visibles**.
2. Marca o desmarca las tarjetas y widgets que quieres ver.
3. Los cambios se aplican inmediatamente.

---

## Ventas y Compras

### Registrar una Venta

1. Ve a la sección **Ventas**.
2. Haz clic en el botón **"Nueva Venta"**.
3. Completa el formulario:
   - **Artículo:** Selecciona el producto vendido.
   - **Cantidad:** Unidades vendidas.
   - **Precio Unitario:** Precio de venta por unidad.
   - **Cliente:** Selecciona un cliente (opcional).
   - **Plataforma:** Plataforma de venta (opcional).
   - **Fecha:** Fecha de la venta.
4. Haz clic en **"Guardar"**.

### Registrar una Compra

1. Ve a la sección **Compras**.
2. Haz clic en el botón **"Nueva Compra"**.
3. Completa el formulario:
   - **Artículo:** Selecciona el producto comprado.
   - **Cantidad:** Unidades compradas.
   - **Precio Unitario:** Precio de compra por unidad.
   - **Proveedor:** Selecciona un proveedor (opcional).
   - **Plataforma:** Plataforma de compra (opcional).
   - **Fecha:** Fecha de la compra.
4. Haz clic en **"Guardar"**.

### Ver Historial de Ventas/Compras

1. Ve a la sección **Ventas** o **Compras**.
2. Usa los filtros para buscar por fecha, cliente, proveedor o plataforma.
3. Haz clic en una venta/compra para ver los detalles.

---

## Categorías y Ubicaciones

### Añadir una Categoría

1. Ve a la sección **Categorías**.
2. Haz clic en el botón **"Nueva Categoría"**.
3. Completa el formulario:
   - **Nombre:** Nombre de la categoría.
   - **Descripción:** Descripción de la categoría.
   - **Color:** Color para identificar la categoría.
4. Haz clic en **"Guardar"**.

### Añadir una Ubicación

1. Ve a la sección **Ubicaciones**.
2. Haz clic en el botón **"Nueva Ubicación"**.
3. Completa el formulario:
   - **Nombre:** Nombre de la ubicación.
   - **Descripción:** Descripción de la ubicación.
   - **Ubicación Padre:** Ubicación superior (opcional, para jerarquías).
4. Haz clic en **"Guardar"**.

---

## Contactos

### Añadir un Cliente

1. Ve a la sección **Contactos**.
2. Haz clic en el botón **"Nuevo Contacto"**.
3. Selecciona el tipo: **Cliente**.
4. Completa el formulario:
   - **Nombre:** Nombre del cliente.
   - **Apellidos:** Apellidos del cliente.
   - **Empresa:** Empresa del cliente (opcional).
   - **Email:** Correo electrónico.
   - **Teléfono:** Número de teléfono.
   - **Dirección:** Dirección completa.
5. Haz clic en **"Guardar"**.

### Añadir un Proveedor

1. Ve a la sección **Contactos**.
2. Haz clic en el botón **"Nuevo Contacto"**.
3. Selecciona el tipo: **Proveedor**.
4. Completa el formulario (igual que para clientes).
5. Haz clic en **"Guardar"**.

---

## Etiquetas

MyBox permite generar etiquetas con códigos QR para artículos y contactos. Las etiquetas se pueden personalizar, guardar como plantillas y descargar en PNG o PDF.

### Generar una Etiqueta de Artículo

1. Ve a la sección **Artículos**.
2. Haz clic en el botón de etiqueta (icono de etiqueta) en la fila del artículo.
3. La sección **"Etiquetas y Códigos QR"** aparecerá en la parte superior.
4. Se mostrará el artículo seleccionado.
5. Haz clic en **"Generar Etiqueta"**.
6. La etiqueta se generará con:
   - Nombre del artículo
   - SKU
   - Código QR
   - Categoría y ubicación
   - Precio de venta
   - Descripción (si existe)
   - Precio de compra
   - Vendedor
   - Fecha de compra

### Generar una Etiqueta de Contacto

1. Ve a la sección **Contactos**.
2. Haz clic en el botón de etiqueta (icono de etiqueta) en la fila del contacto.
3. La sección **"Etiquetas y Códigos QR"** aparecerá en la parte superior.
4. Se mostrará el contacto seleccionado.
5. Haz clic en **"Generar Etiqueta"**.
6. La etiqueta se generará con:
   - Nombre del contacto
   - Empresa (si existe)
   - Tipo (Cliente/Proveedor)
   - Código QR
   - Email (si existe)
   - Teléfono (si existe)
   - Móvil (si existe)
   - Dirección (si existe)
   - Ciudad (si existe)
   - Código Postal (si existe)
   - País (si existe)
   - Notas (si existe)

### Editar una Etiqueta

1. Genera una etiqueta (artículo o contacto).
2. Haz clic en **"Editar Etiqueta"**.
3. El editor mostrará cada elemento de la etiqueta con controles compactados.
4. Para expandir los controles de un elemento, haz clic en su encabezado.
5. Puedes ajustar:
   - **Incluir en etiqueta:** Checkbox para mostrar/ocultar el elemento.
   - **Tamaño:** Deslizador para cambiar el tamaño del texto.
   - **Posición X/Y:** Deslizadores para mover el elemento.
6. **Texto personalizado:**
   - Puedes añadir un texto personalizado al final de la etiqueta.
   - Escribe el texto en el campo "Editar texto".
   - Ajusta el tamaño y posición con los deslizadores.
   - El texto se centra automáticamente al final de la etiqueta.
7. **Redimensionar la etiqueta:**
   - Arrastra el manejador azul en la esquina inferior derecha.
   - Los campos de ancho y alto se actualizan automáticamente.
8. Haz clic en **"Guardar Plantilla"** para guardar los cambios.

### Guardar una Plantilla

1. Edita una etiqueta con los ajustes que desees.
2. Haz clic en **"Guardar Plantilla"**.
3. Ingresa un nombre para la plantilla.
4. La plantilla se guardará y estará disponible para futuras etiquetas.

### Cargar una Plantilla

1. Genera una etiqueta.
2. En la sección de plantillas, selecciona la plantilla que quieres cargar.
3. Los ajustes de la plantilla se aplicarán a la etiqueta.

### Descargar una Etiqueta

1. Genera una etiqueta.
2. Haz clic en **"Descargar Etiqueta"**.
3. Se preguntará el formato de descarga:
   - Ingresa **1** para PNG (imagen).
   - Ingresa **2** para PDF.
4. La etiqueta se descargará en el formato elegido.

### Ajustar Medidas de la Etiqueta

1. En el editor de etiqueta, ajusta el **Ancho (mm)** y **Alto (mm)**.
2. La etiqueta se actualizará inmediatamente en la vista previa.
3. Puedes también redimensionar arrastrando la esquina inferior derecha.

---

## Análisis de Imágenes

MyBox permite analizar imágenes de artículos usando Inteligencia Artificial para generar descripciones automáticas. Estas descripciones son ideales para crear listados en plataformas de venta como Wallapop, Vinted, eBay, etc.

### Características del Análisis de Imágenes

- **Análisis automático:** La IA identifica características del artículo a partir de las fotos.
- **Descripción generada:** Se crea una descripción detallada del artículo.
- **Edición previa:** Puedes editar la descripción antes de guardarla.
- **Múltiples proveedores de IA:** Elige entre diferentes servicios de IA según tus necesidades.
- **Sección colapsable:** La sección de análisis está oculta por defecto para mantener la interfaz limpia.

### Cómo Usar el Análisis de Imágenes

1. **Ve a la sección "Artículos"**.
2. **Expande la sección "Análisis de Imágenes"** haciendo clic en el encabezado.
3. **Selecciona un artículo** haciendo clic en el botón de ojo (👁️) en la tabla de artículos.
4. **Sube fotos del artículo** (máximo 5 fotos, formato JPEG, PNG, GIF o WebP).
5. **Haz clic en "Analizar Fotos"**.
6. **Espera a que se genere la descripción automática**.
7. **Edita la descripción** si es necesario en el campo de texto.
8. **Haz clic en "Guardar Descripción"** para guardarla en el artículo.

### Configuración de la Sección de Análisis

- **Sección colapsable:** Haz clic en el encabezado "Análisis de Imágenes" para expandir/colapsar.
- **Artículo seleccionado:** Muestra el artículo actualmente seleccionado para análisis.
- **Fotos del artículo:** Campo para subir hasta 5 fotos.
- **Botón "Analizar Fotos":** Inicia el análisis de las fotos subidas.
- **Botón "Guardar Descripción":** Guarda la descripción editada en el artículo.
- **Área de resultados:** Muestra la descripción generada y permite editarla.

---

## Configuración de IA

MyBox permite configurar diferentes proveedores de Inteligencia Artificial para el análisis de imágenes. Puedes elegir el proveedor que mejor se adapte a tus necesidades y presupuesto.

### Proveedores de IA Disponibles

#### 🆓 Gratuitos:

1. **Google Cloud Vision**
   - **Gratis:** 1,000 unidades/mes
   - **Luego:** $1.50 por 1,000 unidades
   - **Características:** Detección de etiquetas, objetos, texto, rostros, landmarks, logos

2. **Azure Computer Vision**
   - **Gratis:** 5,000 transacciones/mes (nivel F0)
   - **Luego:** $1.00-$1.50 por 1,000 transacciones
   - **Características:** Análisis de imágenes, OCR, detección de objetos

3. **Clarifai**
   - **Gratis:** 5,000 operaciones/mes
   - **Luego:** $1.20 por 1,000 operaciones
   - **Características:** Reconocimiento de imágenes, clasificación, detección de objetos

4. **Moondream Cloud**
   - **Gratis:** 5,000 solicitudes/día
   - **Luego:** $5 en créditos mensuales gratis
   - **Características:** Análisis visual rápido, detección de objetos

5. **Reka Vision**
   - **Gratis:** $10 en créditos mensuales (suficiente para 250 imágenes)
   - **Características:** Análisis multimodal, búsqueda visual, QA de video

#### 💰 De pago:

1. **AWS Rekognition**
   - **Precio:** Créditos gratuitos iniciales, luego $1.00 por 1,000 imágenes
   - **Características:** Detección de objetos, rostros, texto, moderación

2. **OpenAI GPT-4 Vision**
   - **Precio:** Sin capa gratuita, precios por token
   - **Características:** Descripción detallada, análisis contextual, respuestas conversacionales

3. **Google Lens**
   - **Precio:** Sin API pública oficial, requiere servicios de terceros
   - **Características:** Búsqueda visual, identificación de productos

### Cómo Configurar un Proveedor de IA

1. **Ve a la sección "Artículos"** y expande "Análisis de Imágenes".
2. **Expande la sección "Configuración de IA"** haciendo clic en el encabezado.
3. **Selecciona el proveedor de IA** que quieras usar marcando su checkbox.
4. **Completa la configuración específica** del proveedor:
   - **Google Cloud Vision:** ID del proyecto
   - **AWS Rekognition:** Access Key ID, Secret Access Key, Región
   - **Azure Computer Vision:** Endpoint, Clave de API
   - **OpenAI GPT-4 Vision:** Clave de API
   - **Google Lens:** Clave de API, Tipo de búsqueda
   - **Clarifai:** Clave de API
   - **Moondream Cloud:** Clave de API
   - **Reka Vision:** Clave de API
5. **Haz clic en "Guardar Configuración"** para persistir los cambios.

### Configuración Específica de Cada Proveedor

#### Google Cloud Vision

1. **Crear cuenta en Google Cloud Console:**
   - Ve a [Google Cloud Console](https://console.cloud.google.com/)
   - Crea un nuevo proyecto o selecciona uno existente

2. **Habilitar la Vision API:**
   - Ve a "APIs y servicios" > "Biblioteca"
   - Busca "Google Cloud Vision API"
   - Haz clic en "Habilitar"

3. **Crear credenciales:**
   - Ve a "APIs y servicios" > "Credenciales"
   - Haz clic en "Crear credenciales" > "Clave de API"
   - Descarga el archivo JSON

4. **Configurar en MyBox:**
   - Ingresa el **ID del proyecto** de Google Cloud
   - La clave de API se maneja automáticamente

#### AWS Rekognition

1. **Crear cuenta en AWS:**
   - Ve a [AWS Console](https://console.aws.amazon.com/)
   - Crea una cuenta o inicia sesión

2. **Crear usuario de IAM:**
   - Ve a "IAM" > "Users"
   - Crea un nuevo usuario con permisos de Rekognition
   - Descarga las credenciales (Access Key ID y Secret Access Key)

3. **Configurar en MyBox:**
   - Ingresa el **Access Key ID**
   - Ingresa el **Secret Access Key**
   - Selecciona la **Región** (ej: us-east-1, eu-west-1)

#### Azure Computer Vision

1. **Crear cuenta en Azure:**
   - Ve a [Azure Portal](https://portal.azure.com/)
   - Crea una cuenta o inicia sesión

2. **Crear recurso de Computer Vision:**
   - Busca "Computer Vision" en el portal
   - Crea un nuevo recurso
   - Selecciona el nivel F0 (gratis) o pago según tus necesidades

3. **Obtener credenciales:**
   - Ve a las claves del recurso
   - Copia el **Endpoint** y la **Clave de API**

4. **Configurar en MyBox:**
   - Ingresa el **Endpoint**
   - Ingresa la **Clave de API**

#### OpenAI GPT-4 Vision

1. **Crear cuenta en OpenAI:**
   - Ve a [OpenAI](https://platform.openai.com/)
   - Crea una cuenta o inicia sesión

2. **Obtener clave de API:**
   - Ve a "API Keys"
   - Crea una nueva clave
   - Copia la clave (se muestra solo una vez)

3. **Configurar en MyBox:**
   - Ingresa la **Clave de API**

#### Google Lens

1. **Nota importante:** Google Lens no tiene una API pública oficial.
2. **Opciones alternativas:**
   - Usar servicios de terceros que proporcionan acceso a Google Lens
   - Usar Google Cloud Vision como alternativa
   - Implementar scraping (no recomendado por términos de servicio)

#### Clarifai

1. **Crear cuenta en Clarifai:**
   - Ve a [Clarifai](https://www.clarifai.com/)
   - Crea una cuenta o inicia sesión

2. **Obtener clave de API:**
   - Ve a "API Keys" en el dashboard
   - Crea una nueva clave
   - Copia la clave

3. **Configurar en MyBox:**
   - Ingresa la **Clave de API**

#### Moondream Cloud

1. **Crear cuenta en Moondream:**
   - Ve a [Moondream](https://moondream.ai/)
   - Crea una cuenta o inicia sesión

2. **Obtener clave de API:**
   - Ve a "API Keys" en el dashboard
   - Crea una nueva clave
   - Copia la clave

3. **Configurar en MyBox:**
   - Ingresa la **Clave de API**

#### Reka Vision

1. **Crear cuenta en Reka:**
   - Ve a [Reka](https://reka.ai/)
   - Crea una cuenta o inicia sesión

2. **Obtener clave de API:**
   - Ve a "API Keys" en el dashboard
   - Crea una nueva clave
   - Copia la clave

3. **Configurar en MyBox:**
   - Ingresa la **Clave de API**

### Recomendaciones de Uso

#### Para Uso Personal o Pequeño Escala:
- **Google Cloud Vision:** Capa gratuita generosa, fácil configuración
- **Azure Computer Vision:** 5,000 transacciones gratis/mes
- **Clarifai:** 5,000 operaciones gratis/mes

#### Para Uso Profesional o Gran Escala:
- **AWS Rekognition:** escalabilidad empresarial
- **OpenAI GPT-4 Vision:** descripciones más detalladas y contextuales
- **Google Cloud Vision:** excelente relación calidad-precio

#### Para Descripción Detallada:
- **OpenAI GPT-4 Vision:** mejores descripciones contextuales
- **Google Cloud Vision:** buena detección de etiquetas y objetos

#### Para Rapidez y Costo Bajo:
- **Moondream Cloud:** muy rápido y económico
- **Clarifai:** buena relación calidad-precio

### Solución de Problemas Comunes

#### Error de Autenticación
- Verifica que la clave de API sea correcta
- Asegúrate de que la clave tenga los permisos necesarios
- Comprueba que la clave no haya expirado

#### Error de Límite excedido
- Verifica que no hayas excedido el límite gratuito
- Considera actualizar a un plan de pago
- Revisa las métricas de uso en el panel del proveedor

#### Error de Conexión
- Verifica tu conexión a internet
- Comprueba que el endpoint sea correcto
- Revisa el estado del servicio del proveedor

#### Descripción Incorrecta
- Asegúrate de subir fotos claras y bien iluminadas
- Intenta con diferentes ángulos del producto
- Edita la descripción generada antes de guardarla

---

## Reportes

### Generar un Reporte

1. Ve a la sección **Reportes**.
2. Selecciona el tipo de reporte:
   - **Ventas:** Reporte de ventas por período.
   - **Compras:** Reporte de compras por período.
   - **Inventario:** Reporte del estado del inventario.
   - **Stock Bajo:** Reporte de productos con stock bajo.
3. Selecciona el período (fecha inicio y fin).
4. Haz clic en **"Generar Reporte"**.

### Exportar un Reporte

1. Genera el reporte.
2. Haz clic en el botón **"Exportar"**.
3. Selecciona el formato: **CSV** o **JSON**.
4. El archivo se descargará automáticamente.

---

## Configuración

### Apariencia

- **Tema:** Selecciona el tema (Automático, Oscuro, Claro, Azul, Verde).
- **Idioma:** Selecciona el idioma (Español, English).
- **Tipo de Letra:** Selecciona el tipo de letra (Predeterminada, Arial, Helvetica, Segoe UI, Georgia, Times New Roman, Courier New).
- **Tamaño de Letra:** Selecciona el tamaño de letra (Pequeño, Medio, Grande, Muy Grande).

### Campos Visibles

- Marca o desmarca los campos que quieres ver en las tablas y formularios.
- Incluye tarjetas y widgets del Dashboard.

### Notificaciones

- **Notificaciones por Email:** Habilita para recibir notificaciones por correo.
- **Configuración SMTP:** Configura el servidor de correo para enviar notificaciones.

### Backups

- **Backups Automáticos:** Habilita para hacer copias de seguridad automáticas.
- **Proveedor de Backup:** Selecciona el proveedor (Google Drive, Dropbox, OneDrive).

### Cuenta

- **Cambiar Contraseña:** Cambia tu contraseña de administrador.

---

## Importar/Exportar Datos

### Exportar Inventario

1. Ve a la sección **Importar/Exportar**.
2. Haz clic en el botón **"Exportar JSON"** o **"Exportar CSV"**.
3. El archivo se descargará automáticamente.

### Importar Inventario

1. Ve a la sección **Importar/Exportar**.
2. Haz clic en el botón **"Seleccionar archivo"**.
3. Selecciona un archivo JSON o CSV.
4. Haz clic en el botón **"Importar"**.

### Importar desde Homebox

1. Ve a la sección **Importar/Exportar**.
2. Usa el formato específico de Homebox (CSV).
3. El sistema convertirá automáticamente los datos al formato de MyBox.

---

## Notificaciones

### Notificaciones por Email

1. Ve a **Configuración** → **Notificaciones**.
2. Habilita **"Notificaciones por email"**.
3. Configura el servidor SMTP:
   - **Host:** Servidor de correo (ej: smtp.gmail.com).
   - **Puerto:** Puerto del servidor (ej: 587).
   - **Usuario:** Tu correo electrónico.
   - **Contraseña:** Tu contraseña o app password.
   - **Email Remitente:** Correo desde el que se enviarán las notificaciones.
4. Haz clic en **"Guardar Configuración"**.

### Notificaciones Push del Navegador

1. La aplicación solicitará permiso para mostrar notificaciones.
2. Haz clic en **"Permitir"** para recibir notificaciones.
3. Recibirás alertas de stock bajo directamente en tu navegador.

---

## Backups

### Backup Manual

1. Ve a **Configuración** → **Backups**.
2. Haz clic en el botón **"Hacer Backup Ahora"**.
3. El backup se guardará en `./data/backups/`.

### Backup Automático

1. Ve a **Configuración** → **Backups**.
2. Habilita **"Backups automáticos"**.
3. El sistema hará backups diarios a las 2:00 AM.

### Restaurar un Backup

1. Ve a la carpeta `./data/backups/`.
2. Selecciona el archivo de backup que quieres restaurar.
3. Copia el archivo a `./data/inventory.db` (reemplazando el actual).
4. Reinicia el servidor.

---

## Solución de Problemas

### La Aplicación No Carga

1. Verifica que el servidor está corriendo: `sudo systemctl status mybox`.
2. Revisa los logs: `sudo journalctl -u mybox -n 50`.
3. Verifica que el puerto está abierto: `netstat -tlnp | grep 3000`.

### No Recibo Notificaciones

1. Verifica que las notificaciones están habilitadas en Configuración.
2. Verifica la configuración SMTP.
3. Revisa la carpeta de spam en tu correo.
4. Verifica que el navegador tiene permiso para mostrar notificaciones.

### Error al Importar Datos

1. Verifica que el archivo está en el formato correcto.
2. Verifica que el archivo no está corrupto.
3. Revisa los logs del servidor para más detalles.

### La Base de Datos Está Corrupta

1. Detén el servidor: `sudo systemctl stop mybox`.
2. Restaura un backup: copia el archivo de backup a `./data/inventory.db`.
3. Reinicia el servidor: `sudo systemctl start mybox`.

---

## Soporte

Si necesitas ayuda:

1. Revisa esta guía de usuario.
2. Revisa los logs del servidor.
3. Contacta al soporte técnico.

---

**MyBox v1.5.0** - Sistema de Gestión de Inventario  
© 2026 - Todos los derechos reservados