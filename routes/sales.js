const express = require('express');
const { db } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Obtener todas las ventas
router.get('/', authenticate, (req, res) => {
  const { start_date, end_date, buyer, platform } = req.query;
  
  let query = `
    SELECT s.*, i.name as item_name, i.sku
    FROM sales s
    LEFT JOIN items i ON s.item_id = i.id
    WHERE 1=1
  `;
  const params = [];

  if (start_date) {
    query += ' AND s.sale_date >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND s.sale_date <= ?';
    params.push(end_date);
  }

  if (buyer) {
    query += ' AND s.buyer_name LIKE ?';
    params.push(`%${buyer}%`);
  }

  if (platform) {
    query += ' AND s.platform = ?';
    params.push(platform);
  }

  query += ' ORDER BY s.sale_date DESC, s.created_at DESC';

  db.all(query, params, (err, sales) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener ventas' });
    }
    res.json(sales);
  });
});

// Crear venta
router.post('/', authenticate, (req, res) => {
  const {
    item_id, quantity, unit_price, buyer_name, buyer_email,
    buyer_phone, platform, sale_date, payment_method, notes
  } = req.body;

  if (!item_id || !quantity || !unit_price) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  const total_price = quantity * unit_price;

  db.serialize(() => {
    // Iniciar transacción
    db.run('BEGIN TRANSACTION');

    // Verificar stock disponible
    db.get('SELECT quantity FROM items WHERE id = ?', [item_id], (err, item) => {
      if (err || !item) {
        db.run('ROLLBACK');
        return res.status(404).json({ error: 'Artículo no encontrado' });
      }

      if (item.quantity < quantity) {
        db.run('ROLLBACK');
        return res.status(400).json({ error: 'Stock insuficiente' });
      }

      // Insertar venta
      db.run(
        `INSERT INTO sales (
          item_id, quantity, unit_price, total_price, buyer_name,
          buyer_email, buyer_phone, platform, sale_date, payment_method, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [item_id, quantity, unit_price, total_price, buyer_name,
         buyer_email, buyer_phone, platform, sale_date, payment_method, notes],
        function(err) {
          if (err) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: 'Error al registrar venta' });
          }

          // Actualizar stock del artículo
          db.run(
            'UPDATE items SET quantity = quantity - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [quantity, item_id],
            (err) => {
              if (err) {
                db.run('ROLLBACK');
                return res.status(500).json({ error: 'Error al actualizar stock' });
              }

              db.run('COMMIT');
              res.status(201).json({
                message: 'Venta registrada exitosamente',
                saleId: this.lastID
              });
            }
          );
        }
      );
    });
  });
});

// Obtener estadísticas de ventas
router.get('/stats/summary', authenticate, (req, res) => {
  const { period } = req.query; // 'day', 'week', 'month', 'year'
  
  let dateFilter = '';
  const now = new Date();
  
  switch(period) {
    case 'day':
      dateFilter = "AND date(sale_date) = date('now')";
      break;
    case 'week':
      dateFilter = "AND date(sale_date) >= date('now', '-7 days')";
      break;
    case 'month':
      dateFilter = "AND date(sale_date) >= date('now', '-30 days')";
      break;
    case 'year':
      dateFilter = "AND date(sale_date) >= date('now', '-365 days')";
      break;
  }

  db.get(`
    SELECT 
      COUNT(*) as total_sales,
      SUM(total_price) as total_revenue,
      AVG(total_price) as avg_sale_value
    FROM sales
    WHERE 1=1 ${dateFilter}
  `, (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
    res.json(result);
  });
});

module.exports = router;