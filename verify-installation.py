#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script para verificar que todos los archivos necesarios están presentes
"""

import os
import sys
from pathlib import Path

# Forzar UTF-8 en stdout
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

def check_file(filepath, description):
    """Verifica si un archivo existe"""
    if os.path.exists(filepath):
        print(f"✓ {description}: {filepath}")
        return True
    else:
        print(f"✗ FALTA: {description}: {filepath}")
        return False

def main():
    print("=" * 60)
    print("VERIFICACIÓN DE ARCHIVOS - Sistema de Inventario")
    print("=" * 60)
    print()
    
    # Obtener el directorio actual
    base_dir = Path(__file__).parent
    
    all_ok = True
    
    # Archivos principales
    print("📁 ARCHIVOS PRINCIPALES:")
    all_ok &= check_file(base_dir / "package.json", "Package.json")
    all_ok &= check_file(base_dir / "server.js", "Servidor principal")
    all_ok &= check_file(base_dir / ".env", "Variables de entorno")
    print()
    
    # Scripts de instalación
    print("🔧 SCRIPTS DE INSTALACIÓN:")
    all_ok &= check_file(base_dir / "install.sh", "Instalador Linux")
    all_ok &= check_file(base_dir / "install-proxmox.sh", "Instalador Proxmox")
    print()
    
    # Base de datos
    print("💾 BASE DE DATOS:")
    all_ok &= check_file(base_dir / "db" / "database.js", "Schema de BD")
    print()
    
    # Rutas
    print("🛣️  RUTAS:")
    routes = [
        "routes/auth.js",
        "routes/items.js",
        "routes/categories.js",
        "routes/locations.js",
        "routes/sales.js",
        "routes/config.js",
        "routes/importExport.js"
    ]
    for route in routes:
        all_ok &= check_file(base_dir / route, f"Ruta {route}")
    print()
    
    # Middleware
    print("🔐 MIDDLEWARE:")
    all_ok &= check_file(base_dir / "middleware" / "auth.js", "Middleware de autenticación")
    print()
    
    # Frontend
    print("🎨 FRONTEND:")
    all_ok &= check_file(base_dir / "public" / "index.html", "Página principal")
    all_ok &= check_file(base_dir / "public" / "css" / "styles.css", "Estilos CSS")
    all_ok &= check_file(base_dir / "public" / "css" / "themes.css", "Temas CSS")
    all_ok &= check_file(base_dir / "public" / "js" / "api.js", "Cliente API")
    all_ok &= check_file(base_dir / "public" / "js" / "app.js", "Aplicación JS")
    print()
    
    # Documentación
    print("📚 DOCUMENTACIÓN:")
    all_ok &= check_file(base_dir / "README.md", "README")
    print()
    
    # Resumen final
    print("=" * 60)
    if all_ok:
        print("✅ TODOS LOS ARCHIVOS ESTÁN PRESENTES")
        print("=" * 60)
        print()
        print("El proyecto está completo y listo para instalar en Proxmox.")
        print()
        print("Para crear el paquete de instalación:")
        print("  1. Comprime esta carpeta (excluyendo node_modules si existe)")
        print("  2. Copia el .zip al servidor Proxmox")
        print("  3. Descomprime y ejecuta: sudo ./install-proxmox.sh")
        return 0
    else:
        print("❌ FALTAN ARCHIVOS")
        print("=" * 60)
        print()
        print("Algunos archivos están faltando. Por favor revisa los errores arriba.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
