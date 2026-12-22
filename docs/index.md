# Documentación de MyBox

Bienvenido a la documentación oficial de MyBox, la aplicación de gestión de inventario con códigos QR.

## 📚 Tabla de Contenidos

1. [Introducción](#introducción)
2. [Instalación](#instalación)
3. [Uso Básico](#uso-básico)
4. [API Reference](#api-reference)
5. [Configuración](#configuración)
6. [Desarrollo](#desarrollo)
7. [Contribución](#contribución)

## 🎯 Introducción

MyBox es una aplicación web completa para la gestión de inventario que incluye:

- ✅ Gestión completa de artículos
- ✅ Categorías y ubicaciones
- ✅ Registro de ventas
- ✅ Códigos QR automáticos
- ✅ Importación/Exportación
- ✅ Múltiples temas visuales
- ✅ Multiidioma (ES/EN)

## 🚀 Inicio Rápido

### Instalación en Proxmox

```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/tu-usuario/mybox/main/mybox-install.sh)"
```

### Instalación Manual

```bash
git clone https://github.com/tu-usuario/mybox.git
cd mybox
./install.sh
```

### Acceso

```
URL: http://[IP-SERVIDOR]:3000
Usuario: admin
Contraseña: admin123
```

⚠️ **Importante**: Cambia la contraseña después del primer login.

## 📖 Guías Disponibles

- [Instalación Rápida](GUIA-INSTALACION-RAPIDA.md)
- [Guía de Contribución](CONTRIBUTING.md)
- [Historial de Versiones](VERSION-HISTORY.md)
- [Proceso de Release](RELEASING.md)
- [Configuración en GitHub](GITHUB-SETUP.md)

## 🔧 Tecnologías

- **Backend**: Node.js, Express, SQLite
- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Autenticación**: JWT
- **Códigos QR**: qrcode npm

## 📝 Licencia

MIT License - ver [LICENSE](LICENSE)

---

**Mantenido por:** Tu Nombre  
**Repositorio:** https://github.com/tu-usuario/mybox  
**Issues:** https://github.com/tu-usuario/mybox/issues
