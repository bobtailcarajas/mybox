const express = require('express');
const { db } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Obtener toda la configuración
router.get('/', authenticate, (req, res) => {
  db.all('SELECT * FROM config', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener configuración' });
    }

    const config = {};
    rows.forEach(row => {
      config[row.key] = row.value;
    });

    res.json(config);
  });
});

// Exportar toda la configuración a JSON
router.get('/export', authenticate, (req, res) => {
  db.all('SELECT * FROM config', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al exportar configuración' });
    }

    const configData = {};
    rows.forEach(row => {
      configData[row.key] = row.value;
    });

    const exportData = {
      version: '1.0',
      export_date: new Date().toISOString(),
      total_settings: rows.length,
      config: configData
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=configuracion_mybox_' + Date.now() + '.json');
    res.json(exportData);
  });
});

// Obtener un valor de configuración específico
router.get('/:key', authenticate, (req, res) => {
  db.get('SELECT * FROM config WHERE key = ?', [req.params.key], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener configuración' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Configuración no encontrada' });
    }
    res.json(row);
  });
});

// Actualizar configuración
router.put('/:key', authenticate, (req, res) => {
  const { value } = req.body;

  if (value === undefined) {
    return res.status(400).json({ error: 'Valor requerido' });
  }

  db.run(
    `INSERT OR REPLACE INTO config (key, value, updated_at) 
     VALUES (?, ?, CURRENT_TIMESTAMP)`,
    [req.params.key, value.toString()],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar configuración' });
      }
      res.json({ message: 'Configuración actualizada exitosamente' });
    }
  );
});

// Actualizar múltiples valores de configuración
router.put('/', authenticate, (req, res) => {
  const updates = req.body;
  
  if (!updates || typeof updates !== 'object') {
    return res.status(400).json({ error: 'Datos de configuración requeridos' });
  }

  const queries = Object.entries(updates).map(([key, value]) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT OR REPLACE INTO config (key, value, updated_at) 
         VALUES (?, ?, CURRENT_TIMESTAMP)`,
        [key, value.toString()],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  });

  Promise.all(queries)
    .then(() => {
      res.json({ message: 'Configuración actualizada exitosamente' });
    })
    .catch(err => {
      res.status(500).json({ error: 'Error al actualizar configuración' });
    });
});

// Obtener configuración de campos visibles
router.get('/fields/visibility', authenticate, (req, res) => {
  const fieldKeys = [
    'show_categories', 'show_locations', 'show_vendors', 'show_buyers',
    'show_warranty', 'show_serial', 'show_barcode', 'show_min_quantity',
    'show_notes', 'show_purchase_date', 'show_sale_date', 'enable_qr',
    // Dashboard cards visibility
    'dashboard_card_total_items', 'dashboard_card_total_value', 'dashboard_card_sales_today',
    'dashboard_card_sales_month', 'dashboard_card_low_stock', 'dashboard_card_total_revenue',
    'dashboard_card_revenue_today', 'dashboard_card_revenue_month', 'dashboard_card_total_purchases',
    'dashboard_card_purchase_value', 'dashboard_card_total_quantity',
    // Dashboard widgets visibility
    'dashboard_widget_sales_chart', 'dashboard_widget_categories_chart', 'dashboard_widget_low_stock',
    'dashboard_widget_recent_sales', 'dashboard_widget_recent_purchases'
  ];

  db.all('SELECT * FROM config', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener configuración' });
    }

    const visibility = {};
    fieldKeys.forEach(key => {
      const row = rows.find(r => r.key === key);
      // Las tarjetas y widgets del dashboard se muestran por defecto; el resto de campos empiezan ocultos
      const defaultValue = key.startsWith('dashboard_card_') || key.startsWith('dashboard_widget_');
      visibility[key] = row ? row.value === 'true' : defaultValue;
    });

    res.json(visibility);
  });
});

// Importar configuración desde JSON
router.post('/import', authenticate, (req, res) => {
  const { config } = req.body;

  if (!config || typeof config !== 'object') {
    return res.status(400).json({ error: 'Datos de configuración inválidos' });
  }

  const queries = Object.entries(config).map(([key, value]) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT OR REPLACE INTO config (key, value, updated_at) 
         VALUES (?, ?, CURRENT_TIMESTAMP)`,
        [key, value.toString()],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  });

  Promise.all(queries)
    .then(() => {
      res.json({ 
        message: 'Configuración importada exitosamente',
        imported_settings: Object.keys(config).length 
      });
    })
    .catch(err => {
      res.status(500).json({ error: 'Error al importar configuración: ' + err.message });
    });
});

module.exports = router;