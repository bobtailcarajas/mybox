# 🔧 Solución a Problemas de v1.3.0

## Problemas Reportados

### 1. Menú lateral no se contrae
- El menú no se puede abrir/cerrar en móvil
- El overlay no aparece

### 2. Categorías y ubicaciones duplicadas
- Muchos elementos aparecen duplicados en la lista

---

## ✅ Solución 1: Menú Lateral

### Causa
El CSS del overlay no estaba correctamente definido, impidiendo que se mostrara al hacer clic en el botón hamburguesa.

### Solución Aplicada
**Commit:** `c3bdc68` - fix: Agregar estilos para overlay del menú móvil

Se agregaron los estilos CSS faltantes:

```css
.mobile-overlay {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 998;
}

.mobile-overlay.active {
    display: block;
}
```

### Cómo Actualizar

En el host Proxmox:
```bash
bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)"
```

O manualmente:
```bash
pct exec 126 -- bash
cd /opt/mybox
git fetch --all
git reset --hard origin/main
systemctl restart mybox
exit
```

---

## 🔍 Solución 2: Categorías y Ubicaciones Duplicadas

### Posibles Causas

1. **Datos importados múltiples veces**
   - Si importaste el backup de Homebox varias veces, se pudieron crear duplicados

2. **Problema en la base de datos**
   - La base de datos puede tener registros duplicados

3. **Sincronización con la nube**
   - Si usas backups en la nube, puede haber conflicto de datos

### Diagnóstico

Primero, verifica la cantidad de elementos duplicados:

```bash
pct exec 126 -- bash
cd /opt/mybox

# Ver categorías
sqlite3 inventory.db "SELECT name, COUNT(*) FROM categories GROUP BY name HAVING COUNT(*) > 1;"

# Ver ubicaciones
sqlite3 inventory.db "SELECT name, COUNT(*) FROM locations GROUP BY name HAVING COUNT(*) > 1;"

exit
```

### Solución: Limpiar Duplicados

**⚠️ IMPORTANTE: Haz un backup antes de ejecutar estos comandos**

```bash
pct exec 126 -- bash
cd /opt/mybox

# Hacer backup de la base de datos
cp inventory.db inventory.db.backup-$(date +%Y%m%d-%H%M%S)

# Limpiar categorías duplicadas (mantiene la primera ocurrencia)
sqlite3 inventory.db "
DELETE FROM categories 
WHERE id NOT IN (
    SELECT MIN(id) 
    FROM categories 
    GROUP BY name
);
"

# Limpiar ubicaciones duplicadas (mantiene la primera ocurrencia)
sqlite3 inventory.db "
DELETE FROM locations 
WHERE id NOT IN (
    SELECT MIN(id) 
    FROM locations 
    GROUP BY name
);
"

# Verificar que se limpiaron
sqlite3 inventory.db "SELECT COUNT(*) FROM categories;"
sqlite3 inventory.db "SELECT COUNT(*) FROM locations;"

# Reiniciar el servicio
systemctl restart mybox

exit
```

### Alternativa: Usar la Interfaz Web

Si prefieres no usar la consola:

1. Ir a **Categorías** en el menú
2. Revisar las categorías duplicadas
3. Eliminar las que estén duplicadas (mantener una)
4. Repetir para **Ubicaciones**

---

## 🧪 Verificación

Después de actualizar y limpiar:

1. **Abrir la aplicación:**
   - http://192.168.0.13:3000
   - o [URL-PUBLICA]

2. **Probar el menú lateral (en móvil):**
   - ✅ El botón hamburguesa aparece
   - ✅ Al hacer clic, el menú se desliza desde la izquierda
   - ✅ El overlay oscuro aparece detrás del menú
   - ✅ Al hacer clic en el overlay, el menú se cierra
   - ✅ Al hacer clic en un item del menú, el menú se cierra

3. **Verificar categorías y ubicaciones:**
   - ✅ No hay elementos duplicados
   - ✅ Todos los elementos son únicos

4. **Revisar la consola del navegador (F12):**
   - ✅ No hay errores en rojo

---

## 📋 Comandos Útiles

### Ver logs del servidor
```bash
pct exec 126 -- journalctl -u mybox -n 50 -f
```

### Reiniciar el servicio
```bash
pct exec 126 -- systemctl restart mybox
```

### Hacer un backup manual
```bash
pct exec 126 -- bash
cd /opt/mybox
tar -czf backup-$(date +%Y%m%d-%H%M%S).tar.gz inventory.db data/
exit
```

### Restaurar un backup
```bash
pct exec 126 -- bash
cd /opt/mybox
tar -xzf backup-YYYYMMDD-HHMMSS.tar.gz
systemctl restart mybox
exit
```

---

## 🔄 Prevención de Duplicados

Para evitar duplicados en el futuro:

1. **No importar el mismo backup varias veces**
   - Verifica que los datos ya estén importados antes de hacerlo

2. **Usar nombres únicos**
   - Al crear categorías y ubicaciones, usa nombres únicos

3. **Hacer backup antes de importar**
   - Siempre haz un backup antes de importar datos

4. **Verificar después de importar**
   - Revisa que no haya duplicados después de cada importación

---

## 📞 Si el Problema Persiste

Si después de actualizar y limpiar aún experimentas problemas:

1. **Limpiar caché del navegador:**
   - Ctrl+Shift+R (Windows/Linux)
   - Cmd+Shift+R (Mac)

2. **Probar en modo incógnito:**
   - Abre una ventana de incógnito y prueba la aplicación

3. **Verificar logs del servidor:**
   ```bash
   pct exec 126 -- journalctl -u mybox -n 100
   ```

4. **Reportar el problema:**
   - Ir a: https://github.com/bobtailcarajas/mybox/issues
   - Incluir detalles del error y pasos para reproducirlo

---

## 📝 Resumen de Commits

- `41bdb64` - fix: Eliminar referencia a botón user-qr-btn que causaba error de JavaScript
- `c4c709f` - docs: Agregar documentación del fix crítico de v1.3.0
- `c3bdc68` - fix: Agregar estilos para overlay del menú móvil

---

**Estado:** ✅ CORREGIDO  
**Versión:** 1.3.0  
**Fecha:** 23 de Diciembre de 2026