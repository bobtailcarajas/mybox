const express = require('express');
const router = express.Router();
const { db } = require('../db/database');
const auth = require('../middleware/auth');

// Reporte de inventario general
router.get('/inventory', auth.authenticate, async (req, res) => {
  try {
    const { category_id, location_id, status } = req.query;

    let query = `
      SELECT 
        i.id,
        i.name,
        i.sku,
        i.quantity,
        i.min_quantity,
        i.purchase_price,
        i.sale_price,
        i.status,
        c.name as category_name,
        l.name as location_name
      FROM items i
      LEFT JOIN categories c ON i.category_id = c.id
      LEFT JOIN locations l ON i.location_id = l.id
      WHERE 1=1
    `;
    
    const params = [];

    if (category_id) {
      query += ` AND i.category_id = ?`;
      params.push(category_id);
    }

    if (location_id) {
      query += ` AND i.location_id = ?`;
      params.push(location_id);
    }

    if (status) {
      query += ` AND i.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY i.name`;

    const items = await new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Calcular estadísticas
    const stats = {
      total_items: items.length,
      total_quantity: items.reduce((sum, item) => sum + item.quantity, 0),
      total_value_purchase: items.reduce((sum, item) => sum + (item.purchase_price * item.quantity), 0),
      total_value_sale: items.reduce((sum, item) => sum + (item.sale_price * item.quantity), 0),
      low_stock: items.filter(item => item.quantity <= item.min_quantity).length,
      out_of_stock: items.filter(item => item.quantity === 0).length
    };

    res.json({
      items,
      statistics: stats
    });
  } catch (error) {
    console.error('Error generando reporte de inventario:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reporte de ventas por período
router.get('/sales', auth.authenticate, async (req, res) => {
  try {
    const { start_date, end_date, group_by = 'day' } = req.query;

    let dateFilter = '';
    const params = [];

    if (start_date && end_date) {
      dateFilter = `AND s.sale_date BETWEEN ? AND ?`;
      params.push(start_date, end_date);
    }

    let groupByClause = '';
    switch (group_by) {
      case 'month':
        groupByClause = `strftime('%Y-%m', s.sale_date)`;
        break;
      case 'year':
        groupByClause = `strftime('%Y', s.sale_date)`;
        break;
      default:
        groupByClause = `date(s.sale_date)`;
    }

    const sales = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          ${groupByClause} as period,
          COUNT(*) as sale_count,
          SUM(s.quantity) as total_quantity,
          SUM(s.total_price) as total_revenue,
          AVG(s.total_price) as avg_sale_value
        FROM sales s
        WHERE 1=1 ${dateFilter}
        GROUP BY ${groupByClause}
        ORDER BY period DESC
      `, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Ventas por plataforma
    const salesByPlatform = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          COALESCE(s.platform, 'No especificada') as platform,
          COUNT(*) as sale_count,
          SUM(s.total_price) as total_revenue
        FROM sales s
        WHERE 1=1 ${dateFilter}
        GROUP BY s.platform
        ORDER BY total_revenue DESC
      `, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Top productos más vendidos
    const topProducts = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          i.name,
          i.sku,
          SUM(s.quantity) as total_sold,
          SUM(s.total_price) as total_revenue
        FROM sales s
        JOIN items i ON s.item_id = i.id
        WHERE 1=1 ${dateFilter}
        GROUP BY s.item_id
        ORDER BY total_sold DESC
        LIMIT 10
      `, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json({
      sales_by_period: sales,
      sales_by_platform: salesByPlatform,
      top_products: topProducts
    });
  } catch (error) {
    console.error('Error generando reporte de ventas:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reporte de compras por período
router.get('/purchases', auth.authenticate, async (req, res) => {
  try {
    const { start_date, end_date, group_by = 'month' } = req.query;

    let dateFilter = '';
    const params = [];

    if (start_date && end_date) {
      dateFilter = `AND p.purchase_date BETWEEN ? AND ?`;
      params.push(start_date, end_date);
    }

    let groupByClause = '';
    switch (group_by) {
      case 'day':
        groupByClause = `date(p.purchase_date)`;
        break;
      case 'year':
        groupByClause = `strftime('%Y', p.purchase_date)`;
        break;
      default:
        groupByClause = `strftime('%Y-%m', p.purchase_date)`;
    }

    const purchases = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          ${groupByClause} as period,
          COUNT(*) as purchase_count,
          SUM(p.quantity) as total_quantity,
          SUM(p.total_price) as total_cost,
          AVG(p.total_price) as avg_purchase_value
        FROM purchases p
        WHERE 1=1 ${dateFilter}
        GROUP BY ${groupByClause}
        ORDER BY period DESC
      `, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Compras por proveedor
    const purchasesByVendor = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          COALESCE(c.first_name || ' ' || c.last_name, c.company, p.vendor_name, 'No especificado') as vendor,
          COUNT(*) as purchase_count,
          SUM(p.total_price) as total_cost
        FROM purchases p
        LEFT JOIN contacts c ON p.contact_id = c.id
        WHERE 1=1 ${dateFilter}
        GROUP BY COALESCE(c.first_name || ' ' || c.last_name, c.company, p.vendor_name, 'No especificado')
        ORDER BY total_cost DESC
      `, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json({
      purchases_by_period: purchases,
      purchases_by_vendor: purchasesByVendor
    });
  } catch (error) {
    console.error('Error generando reporte de compras:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reporte de valor del inventario
router.get('/inventory-value', auth.authenticate, async (req, res) => {
  try {
    const { group_by = 'category' } = req.query;

    let query = '';
    switch (group_by) {
      case 'location':
        query = `
          SELECT 
            COALESCE(l.name, 'Sin ubicación') as group_name,
            COUNT(i.id) as item_count,
            SUM(i.quantity) as total_quantity,
            SUM(i.purchase_price * i.quantity) as purchase_value,
            SUM(i.sale_price * i.quantity) as sale_value,
            SUM((i.sale_price - i.purchase_price) * i.quantity) as potential_profit
          FROM items i
          LEFT JOIN locations l ON i.location_id = l.id
          GROUP BY i.location_id
          ORDER BY purchase_value DESC
        `;
        break;
      case 'status':
        query = `
          SELECT 
            i.status as group_name,
            COUNT(i.id) as item_count,
            SUM(i.quantity) as total_quantity,
            SUM(i.purchase_price * i.quantity) as purchase_value,
            SUM(i.sale_price * i.quantity) as sale_value,
            SUM((i.sale_price - i.purchase_price) * i.quantity) as potential_profit
          FROM items i
          GROUP BY i.status
          ORDER BY purchase_value DESC
        `;
        break;
      default: // category
        query = `
          SELECT 
            COALESCE(c.name, 'Sin categoría') as group_name,
            COUNT(i.id) as item_count,
            SUM(i.quantity) as total_quantity,
            SUM(i.purchase_price * i.quantity) as purchase_value,
            SUM(i.sale_price * i.quantity) as sale_value,
            SUM((i.sale_price - i.purchase_price) * i.quantity) as potential_profit
          FROM items i
          LEFT JOIN categories c ON i.category_id = c.id
          GROUP BY i.category_id
          ORDER BY purchase_value DESC
        `;
    }

    const inventoryValue = await new Promise((resolve, reject) => {
      db.all(query, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Totales generales
    const totals = await new Promise((resolve, reject) => {
      db.get(`
        SELECT 
          COUNT(*) as total_items,
          SUM(quantity) as total_quantity,
          SUM(purchase_price * quantity) as total_purchase_value,
          SUM(sale_price * quantity) as total_sale_value,
          SUM((sale_price - purchase_price) * quantity) as total_potential_profit
        FROM items
      `, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    res.json({
      breakdown: inventoryValue,
      totals
    });
  } catch (error) {
    console.error('Error generando reporte de valor de inventario:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reporte de productos con stock bajo
router.get('/low-stock', auth.authenticate, async (req, res) => {
  try {
    const items = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          i.id,
          i.name,
          i.sku,
          i.quantity,
          i.min_quantity,
          c.name as category_name,
          l.name as location_name
        FROM items i
        LEFT JOIN categories c ON i.category_id = c.id
        LEFT JOIN locations l ON i.location_id = l.id
        WHERE i.quantity <= i.min_quantity
        ORDER BY (i.min_quantity - i.quantity) DESC
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json({
      low_stock_items: items,
      count: items.length
    });
  } catch (error) {
    console.error('Error generando reporte de stock bajo:', error);
    res.status(500).json({ error: error.message });
  }
});

// Dashboard con métricas clave
router.get('/dashboard', auth.authenticate, async (req, res) => {
  try {
    // Métricas básicas
    const metrics = await new Promise((resolve, reject) => {
      db.get(`
        SELECT 
          (SELECT COUNT(*) FROM items) as total_items,
          (SELECT COALESCE(SUM(quantity), 0) FROM items) as total_quantity,
          (SELECT COALESCE(SUM(purchase_price * quantity), 0) FROM items) as inventory_value,
          (SELECT COUNT(*) FROM items WHERE quantity <= min_quantity) as low_stock_count,
          (SELECT COUNT(*) FROM sales WHERE date(sale_date) = date('now')) as sales_today,
          (SELECT SUM(total_price) FROM sales WHERE date(sale_date) = date('now')) as revenue_today,
          (SELECT COUNT(*) FROM sales WHERE strftime('%Y-%m', sale_date) = strftime('%Y-%m', 'now')) as sales_this_month,
          (SELECT SUM(total_price) FROM sales WHERE strftime('%Y-%m', sale_date) = strftime('%Y-%m', 'now')) as revenue_this_month,
          (SELECT COUNT(*) FROM sales) as total_sales,
          (SELECT COALESCE(SUM(total_price), 0) FROM sales) as total_revenue,
          (SELECT COUNT(*) FROM purchases) as total_purchases,
          (SELECT COALESCE(SUM(total_price), 0) FROM purchases) as total_purchase_value
      `, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    // Últimas ventas
    const recentSales = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          s.id,
          s.sale_date,
          s.quantity,
          s.total_price,
          i.name as item_name,
          COALESCE(c.first_name || ' ' || c.last_name, c.company) as customer
        FROM sales s
        JOIN items i ON s.item_id = i.id
        LEFT JOIN contacts c ON s.contact_id = c.id
        ORDER BY s.sale_date DESC
        LIMIT 5
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Últimas compras
    const recentPurchases = await new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          p.id,
          p.purchase_date,
          p.quantity,
          p.total_price,
          i.name as item_name,
          COALESCE(c.first_name || ' ' || c.last_name, c.company) as vendor
        FROM purchases p
        JOIN items i ON p.item_id = i.id
        LEFT JOIN contacts c ON p.contact_id = c.id
        ORDER BY p.purchase_date DESC
        LIMIT 5
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json({
      metrics,
      recent_sales: recentSales,
      recent_purchases: recentPurchases
    });
  } catch (error) {
    console.error('Error generando dashboard:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;