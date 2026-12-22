const express = require('express');
const { db } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Obtener todas las compras
router.get('/', authenticate, (req, res) => {
  const { start_date, end_date, vendor, platform } = req.query;
  
  let query = `
    SELECT p.*, i.name as item_name, i.sku
    FROM purchases p
    LEFT JOIN items i ON p.item_id = i.id
    WHERE 1=1
  `;
  const params = [];

  if (start_date) {
    query += ' AND p.purchase_date >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND p.purchase_date <= ?';
    params.push(end_date);
  }

  if (vendor) {
    query += ' AND p.vendor_name LIKE ?';
    params.push(`%${vendor}%`);
  }

  if (platform) {
    query += ' AND p.platform = ?';
    params.push(platform);
  }

  query += ' ORDER BY p.purchase_date DESC, p.created_at DESC';

  db.all(query, params, (err, purchases) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener compras' });
    }
    res.json(purchases);
  });
});

// Crear compra
router.post('/', authenticate, (req, res) => {
  const {
    item_id, quantity, unit_price, vendor_name, vendor_email,
    vendor_phone, platform, purchase_date, payment_method, notes
  } = req.body;

  if (!item_id || !quantity || !unit_price) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  const total_price = quantity * unit_price;

  db.serialize(() => {
    // Iniciar transacción
    db.run('BEGIN TRANSACTION');

    // Insertar compra
    db.run(
      `INSERT INTO purchases (
        item_id, quantity, unit_price, total_price, vendor_name,
        vendor_email, vendor_phone, platform, purchase_date, payment_method, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [item_id, quantity, unit_price, total_price, vendor_name,
       vendor_email, vendor_phone, platform, purchase_date, payment_method, notes],
      function(err) {
        if (err) {
          db.run('ROLLBACK');
          return res.status(500).json({ error: 'Error al registrar compra' });
        }

        // Actualizar stock del artículo
        db.run(
          'UPDATE items SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [quantity, item_id],
          (err) => {
            if (err) {
              db.run('ROLLBACK');
              return res.status(500).json({ error: 'Error al actualizar stock' });
            }

            db.run('COMMIT');
            res.status(201).json({
              message: 'Compra registrada exitosamente',
              purchaseId: this.lastID
            });
          }
        );
      }
    );
  });
});

// Obtener estadísticas de compras
router.get('/stats/summary', authenticate, (req, res) => {
  const { period } = req.query; // 'day', 'week', 'month', 'year'
  
  let dateFilter = '';
  
  switch(period) {
    case 'day':
      dateFilter = "AND date(purchase_date) = date('now')";
      break;
    case 'week':
      dateFilter = "AND date(purchase_date) >= date('now', '-7 days')";
      break;
    case 'month':
      dateFilter = "AND date(purchase_date) >= date('now', '-30 days')";
      break;
    case 'year':
      dateFilter = "AND date(purchase_date) >= date('now', '-365 days')";
      break;
  }

  db.get(`
    SELECT 
      COUNT(*) as total_purchases,
      SUM(total_price) as total_expense,
      AVG(total_price) as avg_purchase_value
    FROM purchases
    WHERE 1=1 ${dateFilter}
  `, (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
    res.json(result);
  });
});

module.exports = router;