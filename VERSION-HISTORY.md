# Historial de Versiones - MyBox

Este documento registra el historial completo de versiones del proyecto MyBox.

## 📋 Índice de Versiones

- [v1.1.0](#v110---2024-12-22) - Instalador interactivo con VM/LXC
- [v1.0.0](#v100---2024-12-22) - Versión inicial
- [Próximas versiones](#próximas-versiones) - Roadmap

---

## v1.1.0 - 2024-12-22

### 🚀 Instalador Interactivo con VM/LXC

**Fecha de lanzamiento:** 22 de Diciembre de 2024

**Novedades Principales:**
- ✨ Instalador interactivo estilo Proxmox Helper Scripts
- ✨ Selección entre Máquina Virtual (VM) o Contenedor (LXC)
- ✨ Menús gráficos en consola (whiptail)
- ✨ Configuración automática completa
- ✨ Menú de gestión integrado
- ✨ Scripts de respaldo y actualización automática

### 📦 Archivos Nuevos

- `mybox-install.sh` - Instalador principal interactivo
- `install/mybox-install.sh` - Instalador específico para contenedor/VM
- `install/mybox-install.func` - Funciones de instalación para MyBox
- `GUIA-INSTALACION-V1.1.md` - Guía de instalación actualizada

### 🔧 Características del Instalador

#### Selección de Tipo de Instalación
- **VM (Máquina Virtual)**: Debian 12 completa con cloud-init
- **LXC (Contenedor)**: Contenedor ligero Debian 12 (recomendado)

#### Proceso de Instalación
1. Preguntar si quiere VM o LXC
2. Mostrar configuración por defecto
3. Confirmar creación
4. Instalar automáticamente MyBox
5. Configurar servicio systemd
6. Configurar firewall
7. Crear scripts de gestión
8. Mostrar información de acceso

#### Menú de Gestión Integrado
```bash
/usr/local/bin/mybox-menu
```
- Ver estado del servicio
- Ver logs del servicio
- Reiniciar servicio
- Crear respaldo manual
- Actualizar aplicación
- Cambiar contraseña de admin

### 🔄 Scripts Automáticos

#### Respaldo Automático (`/usr/local/bin/mybox-backup`)
- Se ejecuta diariamente a las 2:00 AM
- Mantiene los últimos 7 respaldos
- Guarda en `/var/lib/mybox/backups/`

#### Actualización Automática (`/usr/local/bin/mybox-update`)
- Actualiza desde GitHub
- Reinstala dependencias
- Reinicia el servicio

### 📊 Requisitos de Recursos

#### Para LXC (Recomendado)
- RAM: 2 GB mínimo
- Disco: 8 GB mínimo
- CPU: 2 núcleos mínimo

#### Para VM
- RAM: 4 GB mínimo (recomendado)
- Disco: 16 GB mínimo
- CPU: 2 núcleos mínimo

### 🛠️ Mejoras Técnicas

- Instalación más robusta con manejo de errores
- Configuración automática completa
- Logs rotados automáticamente
- Variables de entorno seguras
- Usuario dedicado `mybox`
- Firewall configurado automáticamente
- Cron job para respaldos
- Documentación actualizada

### 📝 Cambios en Documentación

- Nueva guía de instalación `GUIA-INSTALACION-V1.1.md`
- README actualizado con información de VM/LXC
- CHANGELOG actualizado
- VERSION-HISTORY actualizado

### 🐛 Correcciones

- Corregido problema de credenciales en clone de GitHub
- Corregida ruta del repositorio en scripts
- Mejorada validación de dependencias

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
