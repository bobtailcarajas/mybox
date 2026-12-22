# Historial de Versiones - MyBox

Este documento registra el historial completo de versiones del proyecto MyBox.

## 📋 Índice de Versiones

- [v1.0.0](#v100---2024-12-22) - Versión inicial
- [Próximas versiones](#próximas-versiones) - Roadmap

---

## v1.0.0 - 2024-12-22

### 🎉 Lanzamiento Inicial

**Fecha de lanzamiento:** 22 de Diciembre de 2024

**Commits:** Inicial

**Archivos:**
- Backend: Node.js + Express + SQLite
- Frontend: HTML + CSS + JavaScript vanilla
- Scripts de instalación: Proxmox y Linux
- Documentación: Completa en español

### ✨ Características Principales

#### Gestión de Inventario
- ✅ CRUD completo de artículos
- ✅ SKU, nombre, descripción
- ✅ Precios de compra y venta
- ✅ Control de stock y stock mínimo
- ✅ Categorías con colores
- ✅ Ubicaciones jerárquicas
- ✅ Fecha de compra
- ✅ Vendedor/Proveedor
- ✅ Número de serie
- ✅ Código de barras
- ✅ Notas

#### Seguimiento de Ventas
- ✅ Registro de ventas
- ✅ Datos del comprador
- ✅ Métodos de pago
- ✅ Historial completo
- ✅ Actualización automática de stock

#### Códigos QR
- ✅ Generación automática para cada artículo
- ✅ Descarga en PNG
- ✅ Escaneo desde cámara (placeholder)
- ✅ Búsqueda rápida por código

#### Interfaz y Configuración
- ✅ 4 temas visuales (dark, light, blue, green)
- ✅ Multiidioma (Español/Inglés)
- ✅ Campos configurables (mostrar/ocultar)
- ✅ Dashboard con estadísticas
- ✅ Búsqueda y filtros avanzados
- ✅ Interfaz moderna y responsive

#### Importación/Exportación
- ✅ Exportar JSON
- ✅ Exportar CSV
- ✅ Importar JSON
- ✅ Importar CSV
- ✅ Mapeo automático de campos

#### Seguridad
- ✅ Autenticación JWT
- ✅ Contraseñas hasheadas con bcrypt
- ✅ Validación de datos
- ✅ Protección de rutas API
- ✅ Configuración segura por defecto

### 📦 Instalación

**Proxmox:**
```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/tu-usuario/mybox/main/mybox-install.sh)"
```

**Manual:**
```bash
./install.sh
```

### 🔧 Tecnologías Utilizadas

- **Backend:**
  - Node.js 18+
  - Express 4.18.2
  - SQLite 3
  - JWT (jsonwebtoken)
  - bcryptjs
  - qrcode
  - multer
  - exceljs
  - csv-parse

- **Frontend:**
  - HTML5
  - CSS3 (con variables CSS)
  - JavaScript vanilla (ES6+)
  - Fetch API

### 📊 Estadísticas

- **Archivos totales:** 24+
- **Líneas de código:** ~5000+
- **Dependencias:** 9 packages
- **Temas:** 4
- **Idiomas:** 2
- **Endpoints API:** 25+
- **Tablas BD:** 7

### 🐛 Bugs Conocidos

- Escaneo QR usa placeholder (getUserMedia sin decodificación real)
- No hay tests unitarios
- Falta documentación de API

### 📝 Notas de la Versión

Esta es la versión inicial de MyBox. Establece la base para el desarrollo futuro con:
- Arquitectura sólida y escalable
- Documentación completa
- Scripts de instalación automatizados
- Interfaz moderna y personalizable

---

## Próximas Versiones

### v1.1.0 - Planeado

**Fecha estimada:** Enero 2025

**Características planeadas:**
- [ ] Escaneo QR real con jsQR
- [ ] Notificaciones por email
- [ ] Reportes en PDF
- [ ] Gráficos de estadísticas
- [ ] API REST documentada con Swagger
- [ ] Tests unitarios (Jest)

**Cambios breaking:** Ninguno

---

### v1.2.0 - Planeado

**Fecha estimada:** Febrero 2025

**Características planeadas:**
- [ ] Modo multiusuario avanzado
- [ ] Permisos por rol (admin, usuario, viewer)
- [ ] Historial de cambios detallado
- [ ] Alertas de stock bajo
- [ ] Exportación a Excel
- [ ] Integración con lectores de códigos de barras

**Cambios breaking:** Ninguno

---

### v2.0.0 - Futuro

**Fecha estimada:** Q2 2025

**Características planeadas:**
- [ ] Migración a PostgreSQL
- [ ] Autenticación OAuth (Google, GitHub)
- [ ] Aplicación móvil (React Native)
- [ ] API GraphQL
- [ ] Sincronización en la nube
- [ ] Integración con proveedores

**Cambios breaking:** Sí (migración de BD)

---

## 🔄 Proceso de Actualización

### Para usuarios

```bash
# Actualizar a la última versión
/usr/local/bin/mybox-update
```

### Para desarrolladores

```powershell
# 1. Actualizar código
git pull origin main

# 2. Actualizar dependencias
npm install

# 3. Hacer cambios y commit
git add .
git commit -m "feat: nueva funcionalidad"

# 4. Crear tag
git tag -a v1.1.0 -m "MyBox v1.1.0"

# 5. Subir cambios
git push origin main
git push origin v1.1.0
```

---

## 📊 Matriz de Compatibilidad

| Versión | Node.js | Proxmox | Debian | SQLite |
|---------|---------|---------|--------|--------|
| v1.0.0  | 18+     | 7.x+    | 12     | 3.x    |

---

## 🔗 Enlaces

- [Repositorio GitHub](https://github.com/tu-usuario/mybox)
- [Issues](https://github.com/tu-usuario/mybox/issues)
- [Releases](https://github.com/tu-usuario/mybox/releases)
- [Discusiones](https://github.com/tu-usuario/mybox/discussions)

---

**Última actualización:** 22 de Diciembre de 2024

**Mantenido por:** Tu Nombre

**Licencia:** MIT
