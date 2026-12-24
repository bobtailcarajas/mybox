const express = require('express');
const QRCode = require('qrcode');
const { db } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Obtener todos los artículos
router.get('/', authenticate, (req, res) => {
  const { search, category_id, location_id, status } = req.query;
  
  let query = `
    SELECT i.*, c.name as category_name, c.color as category_color, l.name as location_name
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN locations l ON i.location_id = l.id
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    query += ' AND (i.name LIKE ? OR i.sku LIKE ? OR i.barcode LIKE ? OR i.description LIKE ?)';
    const searchParam = `%${search}%`;
    params.push(searchParam, searchParam, searchParam, searchParam);
  }

  if (category_id) {
    query += ' AND i.category_id = ?';
    params.push(category_id);
  }

  if (location_id) {
    query += ' AND i.location_id = ?';
    params.push(location_id);
  }

  if (status) {
    query += ' AND i.status = ?';
    params.push(status);
  }

  query += ' ORDER BY i.created_at DESC';

  db.all(query, params, (err, items) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener artículos' });
    }
    res.json(items);
  });
});

// Historial de escaneos QR/barra (debe definirse antes de /:id)
router.get('/scan-history', authenticate, (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);

  db.all(`
    SELECT sh.id, sh.code, sh.found, sh.created_at, sh.item_id,
           i.name as item_name, i.sku as item_sku, i.quantity as item_quantity
    FROM scan_history sh
    LEFT JOIN items i ON sh.item_id = i.id
    ORDER BY sh.created_at DESC, sh.id DESC
    LIMIT ?
  `, [limit], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener historial de escaneos' });
    }
    res.json({ scans: rows, count: rows.length });
  });
});

// Obtener un artículo por ID
router.get('/:id', authenticate, (req, res) => {
  const query = `
    SELECT i.*, c.name as category_name, l.name as location_name
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN locations l ON i.location_id = l.id
    WHERE i.id = ?
  `;

  db.get(query, [req.params.id], (err, item) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener artículo' });
    }
    if (!item) {
      return res.status(404).json({ error: 'Artículo no encontrado' });
    }
    res.json(item);
  });
});

// Crear artículo
router.post('/', authenticate, (req, res) => {
  const {
    sku, name, description, category_id, location_id,
    purchase_price, sale_price, vendor, buyer,
    purchase_date, sale_date, quantity, min_quantity,
    barcode, serial_number, warranty_expiry, notes, status, image_url
  } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'El nombre del artículo es requerido' });
  }

  db.run(
    `INSERT INTO items (
      sku, name, description, category_id, location_id,
      purchase_price, sale_price, vendor, buyer,
      purchase_date, sale_date, quantity, min_quantity,
      barcode, serial_number, warranty_expiry, notes, status, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sku, name, description, category_id, location_id,
      purchase_price || 0, sale_price || 0, vendor, buyer,
      purchase_date, sale_date, quantity || 1, min_quantity || 0,
      barcode, serial_number, warranty_expiry, notes, status || 'available', image_url
    ],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'El SKU ya existe' });
        }
        return res.status(500).json({ error: 'Error al crear artículo' });
      }

      const itemId = this.lastID;
      
      // Generar código QR automáticamente
      if (process.env.ENABLE_QR !== 'false') {
        generateQRCode(itemId, name, sku || itemId).then(qrDataUrl => {
          db.run('UPDATE items SET qr_code = ? WHERE id = ?', [qrDataUrl, itemId]);
        });
      }

      res.status(201).json({
        message: 'Artículo creado exitosamente',
        itemId
      });
    }
  );
});

// Actualizar artículo
router.put('/:id', authenticate, (req, res) => {
  const {
    sku, name, description, category_id, location_id,
    purchase_price, sale_price, vendor, buyer,
    purchase_date, sale_date, quantity, min_quantity,
    barcode, serial_number, warranty_expiry, notes, status, image_url
  } = req.body;

  db.run(
    `UPDATE items SET
      sku = ?, name = ?, description = ?, category_id = ?, location_id = ?,
      purchase_price = ?, sale_price = ?, vendor = ?, buyer = ?,
      purchase_date = ?, sale_date = ?, quantity = ?, min_quantity = ?,
      barcode = ?, serial_number = ?, warranty_expiry = ?, notes = ?, status = ?, image_url = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`,
    [
      sku, name, description, category_id, location_id,
      purchase_price, sale_price, vendor, buyer,
      purchase_date, sale_date, quantity, min_quantity,
      barcode, serial_number, warranty_expiry, notes, status, image_url,
      req.params.id
    ],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar artículo' });
      }
      res.json({ message: 'Artículo actualizado exitosamente' });
    }
  );
});

// Eliminar artículo
router.delete('/:id', authenticate, (req, res) => {
  db.run('DELETE FROM items WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar artículo' });
    }
    res.json({ message: 'Artículo eliminado exitosamente' });
  });
});

// Generar código QR
router.get('/:id/qr', authenticate, async (req, res) => {
  db.get('SELECT * FROM items WHERE id = ?', [req.params.id], async (err, item) => {
    if (err || !item) {
      return res.status(404).json({ error: 'Artículo no encontrado' });
    }

    try {
      const qrData = JSON.stringify({
        id: item.id,
        sku: item.sku,
        name: item.name,
        barcode: item.barcode
      });

      const qrCode = await QRCode.toDataURL(qrData);
      res.json({ qr_code: qrCode });
    } catch (error) {
      res.status(500).json({ error: 'Error al generar código QR' });
    }
  });
});

// Escanear código QR/barra
router.post('/scan', authenticate, (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ error: 'Código requerido' });
  }

  // Solo se pasa id numérico si el código lo es (evita NaN en el binding;
  // con NULL la comparación i.id = NULL nunca se cumple)
  const numericId = /^\d+$/.test(String(code)) ? parseInt(code) : null;

  // Buscar por barcode, SKU o id
  const query = `
    SELECT i.*, c.name as category_name, l.name as location_name
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN locations l ON i.location_id = l.id
    WHERE i.barcode = ? OR i.sku = ? OR i.id = ?
  `;

  db.get(query, [code, code, numericId], (err, item) => {
    if (err) {
      return res.status(500).json({ error: 'Error al buscar artículo' });
    }

    // Registrar el escaneo en el historial (no bloquea la respuesta si falla)
    db.run(
      'INSERT INTO scan_history (item_id, code, found) VALUES (?, ?, ?)',
      [item ? item.id : null, String(code).substring(0, 500), item ? 1 : 0]
    );

    if (!item) {
      return res.status(404).json({ error: 'Artículo no encontrado' });
    }
    res.json(item);
  });
});

// Obtener estadísticas de inventario
router.get('/stats/overview', authenticate, (req, res) => {
  const stats = {};

  // Total de artículos
  db.get('SELECT COUNT(*) as count FROM items', (err, result) => {
    stats.total_items = result.count;

    // Valor total del inventario
    db.get('SELECT SUM(purchase_price * quantity) as total_value FROM items', (err, result) => {
      stats.total_value = result.total_value || 0;

      // Artículos con stock bajo
      db.get('SELECT COUNT(*) as count FROM items WHERE quantity <= min_quantity', (err, result) => {
        stats.low_stock = result.count;

        // Total de categorías
        db.get('SELECT COUNT(*) as count FROM categories', (err, result) => {
          stats.total_categories = result.count;

          // Total de ventas
          db.get('SELECT COUNT(*) as count, SUM(total_price) as revenue FROM sales', (err, result) => {
            stats.total_sales = result.count;
            stats.total_revenue = result.revenue || 0;

            res.json(stats);
          });
        });
      });
    });
  });
});

// Función auxiliar para generar QR
async function generateQRCode(itemId, name, code) {
  try {
    const qrData = JSON.stringify({ id: itemId, name, code });
    return await QRCode.toDataURL(qrData);
  } catch (error) {
    console.error('Error generando QR:', error);
    return null;
  }
}

module.exports = router;