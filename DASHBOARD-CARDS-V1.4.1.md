# 📊 Tarjetas Seleccionables del Dashboard - v1.4.1

## 🎯 Descripción

Nueva funcionalidad que permite a los usuarios seleccionar qué tarjetas del dashboard visualizar, configurables desde el menú de Configuración.

## ✨ Características

- **6 tarjetas configurables** en el dashboard principal
- **Configuración individual** para cada tarjeta
- **Persistencia** en la base de datos (tabla `config`)
- **Actualización en tiempo real** al cambiar la configuración

## 📋 Tarjetas Disponibles

1. **Total Artículos** (`dashboard_card_total_items`)
2. **Valor Inventario** (`dashboard_card_total_value`)
3. **Ventas Hoy** (`dashboard_card_sales_today`)
4. **Ventas Este Mes** (`dashboard_card_sales_month`)
5. **Stock Bajo** (`dashboard_card_low_stock`)
6. **Ingresos Totales** (`dashboard_card_total_revenue`)

## 🛠️ Cómo Usar

### Para Usuarios

1. Ve a **Configuración** → **Campos Visibles**
2. Marca/desmarca las tarjetas que quieres ver en el dashboard
3. Los cambios se aplican inmediatamente

### Para Desarrolladores

#### Archivos Modificados

- `public/index.html`: agregados checkboxes para tarjetas del dashboard
- `public/js/app.js`: 
  - `loadSettings()`: carga la configuración de tarjetas
  - `handleDashboardCardsChange()`: maneja cambios en checkboxes
  - `updateDashboardCardsVisibility()`: aplica visibilidad a las tarjetas
  - `loadDashboard()`: aplica visibilidad al cargar el dashboard
  - `setupEventListeners()`: registra listeners para checkboxes

#### Estructura de Datos

Las tarjetas se guardan en la tabla `config` con las claves:
- `dashboard_card_total_items`
- `dashboard_card_total_value`
- `dashboard_card_sales_today`
- `dashboard_card_sales_month`
- `dashboard_card_low_stock`
- `dashboard_card_total_revenue`

Valor: `"true"` o `"false"` (string)

#### Funciones Principales

```javascript
// Cargar configuración de tarjetas
async function loadSettings() {
    // ... código existente ...
    
    // Load dashboard cards visibility
    const dashboardCards = await api.getFieldVisibility();
    ['dashboard_card_total_items', ...].forEach(key => {
        const checkbox = document.querySelector(`input[data-field="${key}"]`);
        if (checkbox) {
            checkbox.checked = dashboardCards[key] !== false;
        }
    });
}

// Manejar cambios en checkboxes
async function handleDashboardCardsChange(e) {
    const field = e.target.dataset.field;
    const value = e.target.checked;
    
    config[field] = value.toString();
    await saveConfig({ [field]: value.toString() });
    updateDashboardCardsVisibility();
}

// Aplicar visibilidad a las tarjetas
function updateDashboardCardsVisibility() {
    const cardsVisibility = {
        'dashboard_card_total_items': config.dashboard_card_total_items !== 'false',
        // ... más tarjetas ...
    };
    
    const statCards = document.querySelectorAll('.stat-card');
    const cardKeys = [...];
    
    statCards.forEach((card, index) => {
        const cardKey = cardKeys[index];
        if (cardKey && cardsVisibility[cardKey]) {
            card.style.display = '';
        } else if (cardKey) {
            card.style.display = 'none';
        }
    });
}
```

## 🧪 Pruebas

Se creó un script de prueba `test-dashboard-cards.js` que verifica:
- ✅ Existencia de la tabla `config`
- ✅ Guardado de configuración
- ✅ Lectura de configuración
- ✅ Limpieza de datos de prueba

## 🚀 Instalación

No requiere instalación adicional. La funcionalidad está incluida en la actualización del código.

## 📝 Notas

- Las tarjetas están **ocultas por defecto** si no existe configuración previa
- La configuración se **sincroniza** entre sesiones del usuario
- Los cambios se **guardan inmediatamente** al marcar/desmarcar
- La funcionalidad es **compatible** con la versión anterior
- **Compatibilidad probada:** Chrome ✅ y Edge ✅

## ✅ Estado Final

**Funcionalidad completada y probada en:**
- ✅ Chrome
- ✅ Edge

**Archivos finales:**
- `public/index.html` - Con IDs únicos en tarjetas
- `public/js/app.js` - Con lógica de visibilidad por IDs
- `routes/config.js` - Con tarjetas del dashboard en fieldKeys

## 🔗 Archivos Relacionados

- `public/index.html` - Interfaz de configuración
- `public/js/app.js` - Lógica de la aplicación
- `routes/config.js` - API de configuración
- `db/database.js` - Esquema de base de datos