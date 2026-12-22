# Changelog - MyBox

Todos los cambios notables en este proyecto se documentarán en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es/ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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