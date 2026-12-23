# 🧹 Limpiar Categorías y Ubicaciones Duplicadas

## Problema
Las categorías y ubicaciones siguen apareciendo duplicadas en la interfaz.

---

## ✅ Solución Rápida (Recomendada)

### Opción 1: Desde la Interfaz Web

1. **Ir a Categorías:**
   - Menú lateral → Categorías
   - Identificar categorías duplicadas
   - Eliminar las duplicadas (dejar solo una de cada nombre)

2. **Ir a Ubicaciones:**
   - Menú lateral → Ubicaciones
   - Identificar ubicaciones duplicadas
   - Eliminar las duplicadas (dejar solo una de cada nombre)

---

### Opción 2: Desde la Consola del Servidor

**⚠️ IMPORTANTE: Haz un backup antes de ejecutar estos comandos**

#### Paso 1: Conectarse al contenedor
```bash
pct exec 126 -- bash
```

#### Paso 2: Hacer backup de la base de datos
```bash
cd /opt/mybox
cp inventory.db inventory.db.backup-$(date +%Y%m%d-%H%M%S)
```

#### Paso 3: Ver duplicados actuales
```bash
# Ver categorías duplicadas
sqlite3 inventory.db "SELECT name, COUNT(*) as duplicados FROM categories GROUP BY name HAVING COUNT(*) > 1;"

# Ver ubicaciones duplicadas
sqlite3 inventory.db "SELECT name, COUNT(*) as duplicados FROM locations GROUP BY name HAVING COUNT(*) > 1;"
```

#### Paso 4: Limpiar categorías duplicadas
```bash
sqlite3 inventory.db "
DELETE FROM categories 
WHERE id NOT IN (
    SELECT MIN(id) 
    FROM categories 
    GROUP BY name
);
"
```

#### Paso 5: Limpiar ubicaciones duplicadas
```bash
sqlite3 inventory.db "
DELETE FROM locations 
WHERE id NOT IN (
    SELECT MIN(id) 
    FROM locations 
    GROUP BY name
);
"
```

#### Paso 6: Verificar que se limpiaron
```bash
# Contar categorías únicas
sqlite3 inventory.db "SELECT COUNT(*) as total_categorias FROM categories;"

# Contar ubicaciones únicas
sqlite3 inventory.db "SELECT COUNT(*) as total_ubicaciones FROM locations;"

# Verificar que no hay duplicados
sqlite3 inventory.db "SELECT name, COUNT(*) FROM categories GROUP BY name HAVING COUNT(*) > 1;"
sqlite3 inventory.db "SELECT name, COUNT(*) FROM locations GROUP BY name HAVING COUNT(*) > 1;"
```

#### Paso 7: Reiniciar el servicio
```bash
systemctl restart mybox
exit
```

---

## 🔍 Script Automático de Limpieza

Puedes usar este script para limpiar todos los duplicados de una vez:

```bash
#!/bin/bash
# limpiar-duplicados.sh

echo "🔄 Iniciando limpieza de duplicados..."

# Hacer backup
BACKUP_FILE="/opt/mybox/inventory.db.backup-$(date +%Y%m%d-%H%M%S)"
cp /opt/mybox/inventory.db "$BACKUP_FILE"
echo "✅ Backup creado: $BACKUP_FILE"

# Limpiar categorías
echo "🧹 Limpiando categorías duplicadas..."
sqlite3 /opt/mybox/inventory.db "
DELETE FROM categories 
WHERE id NOT IN (
    SELECT MIN(id) 
    FROM categories 
    GROUP BY name
);
"
CATEGORIAS=$(sqlite3 /opt/mybox/inventory.db "SELECT COUNT(*) FROM categories;")
echo "✅ Categorías limpiadas. Total: $CATEGORIAS"

# Limpiar ubicaciones
echo "🧹 Limpiando ubicaciones duplicadas..."
sqlite3 /opt/mybox/inventory.db "
DELETE FROM locations 
WHERE id NOT IN (
    SELECT MIN(id) 
    FROM locations 
    GROUP BY name
);
"
UBICACIONES=$(sqlite3 /opt/mybox/inventory.db "SELECT COUNT(*) FROM locations;")
echo "✅ Ubicaciones limpiadas. Total: $UBICACIONES"

# Reiniciar servicio
echo "🔄 Reiniciando servicio..."
systemctl restart mybox
echo "✅ Servicio reiniciado"

echo ""
echo "🎉 Limpieza completada!"
echo ""
echo "📊 Resumen:"
echo "  - Categorías: $CATEGORIAS"
echo "  - Ubicaciones: $UBICACIONES"
echo ""
echo "💡 Backup guardado en: $BACKUP_FILE"
```

### Cómo usar el script:

```bash
# Conectarse al contenedor
pct exec 126 -- bash

# Crear el script
cat > /tmp/limpiar-duplicados.sh << 'EOF'
[pegar el contenido del script de arriba]
EOF

# Hacer ejecutable
chmod +x /tmp/limpiar-duplicados.sh

# Ejecutar
/tmp/limpiar-duplicados.sh

# Salir
exit
```

---

## 🛡️ Prevención de Duplicados

Para evitar duplicados en el futuro:

### 1. No importar el mismo backup varias veces
- Antes de importar, verifica que los datos ya no estén en la base de datos
- Usa la función de importación solo una vez por backup

### 2. Usar nombres únicos
- Al crear categorías: usa nombres descriptivos y únicos
- Al crear ubicaciones: usa nombres descriptivos y únicos

### 3. Hacer backup antes de importar
```bash
pct exec 126 -- bash
cd /opt/mybox
cp inventory.db inventory.db.backup-antes-importacion
```

### 4. Verificar después de importar
```bash
sqlite3 inventory.db "SELECT name, COUNT(*) FROM categories GROUP BY name HAVING COUNT(*) > 1;"
sqlite3 inventory.db "SELECT name, COUNT(*) FROM locations GROUP BY name HAVING COUNT(*) > 1;"
```

---

## 🔄 Restaurar Backup (si algo sale mal)

Si algo sale mal y necesitas restaurar el backup:

```bash
pct exec 126 -- bash
cd /opt/mybox

# Detener el servicio
systemctl stop mybox

# Restaurar el backup (reemplaza YYYYMMDD-HHMMSS con tu archivo de backup)
cp inventory.db.backup-YYYYMMDD-HHMMSS inventory.db

# Reiniciar el servicio
systemctl start mybox

exit
```

---

## 📊 Comandos Útiles

### Ver todas las categorías
```bash
sqlite3 /opt/mybox/inventory.db "SELECT * FROM categories;"
```

### Ver todas las ubicaciones
```bash
sqlite3 /opt/mybox/inventory.db "SELECT * FROM locations;"
```

### Contar elementos
```bash
sqlite3 /opt/mybox/inventory.db "SELECT COUNT(*) FROM categories;"
sqlite3 /opt/mybox/inventory.db "SELECT COUNT(*) FROM locations;"
```

### Buscar por nombre
```bash
sqlite3 /opt/mybox/inventory.db "SELECT * FROM categories WHERE name LIKE '%nombre%';"
sqlite3 /opt/mybox/inventory.db "SELECT * FROM locations WHERE name LIKE '%nombre%';"
```

---

## ✅ Verificación Final

Después de limpiar:

1. **Recargar la aplicación** en el navegador (Ctrl+F5)
2. **Ir a Categorías** y verificar que no haya duplicados
3. **Ir a Ubicaciones** y verificar que no haya duplicados
4. **Probar crear una nueva categoría** para asegurar que funciona
5. **Probar crear una nueva ubicación** para asegurar que funciona

---

## 📞 Si el Problema Persiste

Si después de limpiar aún ves duplicados:

1. **Limpiar caché del navegador:**
   - Ctrl+Shift+R (Windows/Linux)
   - Cmd+Shift+R (Mac)

2. **Verificar en modo incógnito:**
   - Abre una ventana de incógnito y prueba

3. **Revisar logs del servidor:**
   ```bash
   pct exec 126 -- journalctl -u mybox -n 50
   ```

4. **Reportar el problema:**
   - Ir a: https://github.com/bobtailcarajas/mybox/issues
   - Incluir detalles del error y capturas de pantalla

---

**Estado:** ✅ Guía completada  
**Versión:** 1.3.0  
**Fecha:** 23 de Diciembre de 2026