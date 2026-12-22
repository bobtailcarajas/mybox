const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Configuración de multer para subir archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Exportar inventario a JSON
router.get('/export/json', authenticate, (req, res) => {
  const query = `
    SELECT 
      i.id, i.sku, i.name, i.description,
      c.name as category,
      l.name as location,
      i.purchase_price, i.sale_price, i.vendor, i.buyer,
      i.purchase_date, i.sale_date, i.quantity, i.min_quantity,
      i.barcode, i.serial_number, i.warranty_expiry, i.notes, i.status
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN locations l ON i.location_id = l.id
  `;

  db.all(query, [], (err, items) => {
    if (err) {
      return res.status(500).json({ error: 'Error al exportar datos' });
    }

    const exportData = {
      version: '1.0',
      export_date: new Date().toISOString(),
      total_items: items.length,
      items: items
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=inventario_' + Date.now() + '.json');
    res.json(exportData);
  });
});

// Exportar a CSV
router.get('/export/csv', authenticate, (req, res) => {
  const query = `
    SELECT 
      i.id, i.sku, i.name, i.description,
      c.name as category,
      l.name as location,
      i.purchase_price, i.sale_price, i.vendor, i.buyer,
      i.purchase_date, i.sale_date, i.quantity, i.min_quantity,
      i.barcode, i.serial_number, i.warranty_expiry, i.notes, i.status
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN locations l ON i.location_id = l.id
  `;

  db.all(query, [], (err, items) => {
    if (err) {
      return res.status(500).json({ error: 'Error al exportar datos' });
    }

    if (items.length === 0) {
      return res.status(400).json({ error: 'No hay datos para exportar' });
    }

    // Crear CSV
    const headers = Object.keys(items[0]);
    const csv = [
      headers.join(','),
      ...items.map(item => 
        headers.map(header => {
          const value = item[header];
          // Escapar comillas y envolver en comillas si contiene comas
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return '"' + value.replace(/"/g, '""') + '"';
          }
          return value;
        }).join(',')
      )
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=inventario_' + Date.now() + '.csv');
    res.send('\uFEFF' + csv); // BOM para Excel
  });
});

// Importar desde JSON
router.post('/import/json', authenticate, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Archivo requerido' });
  }

  try {
    const fileContent = fs.readFileSync(req.file.path, 'utf8');
    const data = JSON.parse(fileContent);

    if (!data.items || !Array.isArray(data.items)) {
      return res.status(400).json({ error: 'Formato de archivo inválido' });
    }

    importItems(data.items)
      .then(result => {
        fs.unlink(req.file.path, () => {}); // Eliminar archivo temporal
        res.json(result);
      })
      .catch(err => {
        fs.unlink(req.file.path, () => {});
        res.status(500).json({ error: 'Error al importar: ' + err.message });
      });

  } catch (error) {
    fs.unlink(req.file.path, () => {});
    res.status(400).json({ error: 'Error al leer el archivo: ' + error.message });
  }
});

// Importar desde CSV
router.post('/import/csv', authenticate, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Archivo requerido' });
  }

  const { parse } = require('csv-parse');
  const items = [];

  fs.createReadStream(req.file.path)
    .pipe(parse({ columns: true, skip_empty_lines: true }))
    .on('data', (row) => {
      items.push(row);
    })
    .on('end', () => {
      importItems(items)
        .then(result => {
          fs.unlink(req.file.path, () => {});
          res.json(result);
        })
        .catch(err => {
          fs.unlink(req.file.path, () => {});
          res.status(500).json({ error: 'Error al importar: ' + err.message });
        });
    })
    .on('error', (err) => {
      fs.unlink(req.file.path, () => {});
      res.status(400).json({ error: 'Error al procesar CSV: ' + err.message });
    });
});

// Función auxiliar para importar elementos
async function importItems(items) {
  return new Promise((resolve, reject) => {
    let imported = 0;
    let skipped = 0;
    let errors = [];

    const importNext = (index) => {
      if (index >= items.length) {
        resolve({
          message: 'Importación completada',
          imported,
          skipped,
          errors: errors.slice(0, 10) // Solo mostrar los primeros 10 errores
        });
        return;
      }

      const item = items[index];
      
      // Mapear campos si es necesario
      const mappedItem = mapItemFields(item);

      db.run(
        `INSERT OR REPLACE INTO items (
          sku, name, description, category_id, location_id,
          purchase_price, sale_price, vendor, buyer,
          purchase_date, sale_date, quantity, min_quantity,
          barcode, serial_number, warranty_expiry, notes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          mappedItem.sku, mappedItem.name, mappedItem.description,
          mappedItem.category_id, mappedItem.location_id,
          mappedItem.purchase_price, mappedItem.sale_price,
          mappedItem.vendor, mappedItem.buyer,
          mappedItem.purchase_date, mappedItem.sale_date,
          mappedItem.quantity, mappedItem.min_quantity,
          mappedItem.barcode, mappedItem.serial_number,
          mappedItem.warranty_expiry, mappedItem.notes, mappedItem.status
        ],
        (err) => {
          if (err) {
            errors.push({ item: item.name || 'Sin nombre', error: err.message });
            skipped++;
          } else {
            imported++;
          }
          importNext(index + 1);
        }
      );
    };

    importNext(0);
  });
}

// Función para mapear campos de otros formatos
function mapItemFields(item) {
  // Mapear campos comunes de HomeBox y otros formatos
  return {
    sku: item.sku || item.SKU || item.code || null,
    name: item.name || item.Name || item.title || 'Sin nombre',
    description: item.description || item.Description || item.notes || '',
    category_id: item.category_id || item.category || null,
    location_id: item.location_id || item.location || null,
    purchase_price: parseFloat(item.purchase_price || item.price || item.cost || 0),
    sale_price: parseFloat(item.sale_price || item.sell_price || 0),
    vendor: item.vendor || item.supplier || item.seller || '',
    buyer: item.buyer || item.customer || '',
    purchase_date: item.purchase_date || item.date || null,
    sale_date: item.sale_date || null,
    quantity: parseInt(item.quantity || item.qty || item.stock || 1),
    min_quantity: parseInt(item.min_quantity || item.min_stock || 0),
    barcode: item.barcode || item.BARCODE || null,
    serial_number: item.serial_number || item.serial || null,
    warranty_expiry: item.warranty_expiry || item.warranty || null,
    notes: item.notes || item.comments || '',
    status: item.status || 'available'
  };
}

module.exports = router;