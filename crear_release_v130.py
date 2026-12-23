#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Script para crear release de v1.3.0 en GitHub"""

import json
import urllib.request
import urllib.error
import sys
import io

# Fix Unicode encoding issue on Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

def crear_release():
    # Leer token
    try:
        with open('.github-token', 'r', encoding='utf-8') as f:
            token = f.read().strip()
    except FileNotFoundError:
        print("ERROR: No se encontró el archivo .github-token")
        return False
    
    # Datos de la release
    release_data = {
        "tag_name": "v1.3.0",
        "name": "MyBox v1.3.0 - Correcciones de UX/UI",
        "body": """## MyBox v1.3.0 - Correcciones de UX/UI

**Fecha de lanzamiento:** 23 de Diciembre de 2026

### Correcciones Implementadas

#### 1. Eliminado QR del Usuario Admin
- **Antes:** Botón de QR junto al nombre de usuario admin
- **Ahora:** Eliminado completamente
- **Razón:** Solo existe un usuario (admin), no es necesario

#### 2. Menú Lateral Móvil Mejorado
- **Antes:** Menú fijo que ocupaba espacio en pantallas pequeñas
- **Ahora:** Menú colapsable con overlay y cierre automático

**Características:**
- Botón hamburguesa para abrir/cerrar menú
- Overlay semitransparente que cierra el menú al hacer clic
- Cierre automático al navegar a otra página
- Cierre automático al redimensionar ventana
- Bloqueo de scroll cuando el menú está abierto
- Animaciones suaves

### Script de Migración Incluido

**Archivo:** `scripts/migrar-homebox-a-mybox.js`

Convierte datos de Homebox al formato de MyBox.

### Cómo Actualizar

Reejecutar el instalador en el host Proxmox:

```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

El script detectará la instalación existente y la actualizará automáticamente.

### Verificación

```bash
pct exec 126 -- cat /opt/mybox/package.json | grep version
pct exec 126 -- systemctl status mybox
```

### Documentación

- [CHANGELOG.md](https://github.com/bobtailcarajas/mybox/blob/main/CHANGELOG.md) - Historial completo de cambios
- [GUIA-MIGRACION-HOMEBOX-MYBOX.md](https://github.com/bobtailcarajas/mybox/blob/main/GUIA-MIGRACION-HOMEBOX-MYBOX.md) - Guía de migración
- [RESUMEN-V1.3.0.txt](https://github.com/bobtailcarajas/mybox/blob/main/RESUMEN-V1.3.0.txt) - Resumen detallado""",
        "draft": False,
        "prerelease": False
    }
    
    # Crear request
    url = "https://api.github.com/repos/bobtailcarajas/mybox/releases"
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json",
        "Content-Type": "application/json"
    }
    
    data = json.dumps(release_data).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers=headers, method='POST')
    
    try:
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode('utf-8'))
            print("✓ Release creada exitosamente!")
            print(f"URL: {result['html_url']}")
            print(f"ID: {result['id']}")
            return True
    except urllib.error.HTTPError as e:
        print(f"✗ Error HTTP {e.code}: {e.reason}")
        error_body = e.read().decode('utf-8')
        print(f"Detalles: {error_body}")
        return False
    except Exception as e:
        print(f"✗ Error: {str(e)}")
        return False

if __name__ == "__main__":
    success = crear_release()
    sys.exit(0 if success else 1)