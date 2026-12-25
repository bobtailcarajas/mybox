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

// ==========================================
// EXPORTAR
// ==========================================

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

// ==========================================
// IMPORTAR
// ==========================================

// Importar desde JSON
router.post('/import/json', authenticate, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Archivo requerido' });
  }

  try {
    const fileContent = fs.readFileSync(req.file.path, 'utf8');
    const data = JSON.parse(fileContent);

    if (!data.items || !Array.isArray(data.items)) {
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({ error: 'Formato de archivo inválido' });
    }

    importItems(data.items)
      .then(result => {
        fs.unlink(req.file.path, () => {});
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

// Importar desde CSV (detecta automáticamente formato Homebox)
router.post('/import/csv', authenticate, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Archivo requerido' });
  }

  const { parse } = require('csv-parse/sync');

  try {
    const contenido = fs.readFileSync(req.file.path, 'utf8');
    const filas = parse(contenido, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    if (filas.length === 0) {
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({ error: 'El archivo CSV está vacío' });
    }

    // Detectar si es un export de Homebox
    const primeraFila = filas[0];
    const esHomebox = primeraFila['HB.name'] !== undefined || primeraFila['HB.location'] !== undefined;

    if (esHomebox) {
      // Importar como formato Homebox
      importHomeboxCSV(filas)
        .then(result => {
          fs.unlink(req.file.path, () => {});
          res.json(result);
        })
        .catch(err => {
          fs.unlink(req.file.path, () => {});
          res.status(500).json({ error: 'Error al importar Homebox: ' + err.message });
        });
    } else {
      // Importar como formato MyBox estándar
      importItems(filas)
        .then(result => {
          fs.unlink(req.file.path, () => {});
          res.json(result);
        })
        .catch(err => {
          fs.unlink(req.file.path, () => {});
          res.status(500).json({ error: 'Error al importar: ' + err.message });
        });
    }

  } catch (error) {
    fs.unlink(req.file.path, () => {});
    res.status(400).json({ error: 'Error al procesar CSV: ' + error.message });
  }
});

// ==========================================
// IMPORTADOR HOMEBOX
// ==========================================

/**
 * Convierte una fecha de Homebox (0001-11-16) a formato válido o null
 */
function convertirFechaHomebox(fecha) {
  if (!fecha || fecha.trim() === '') return null;
  // Las fechas 0001-xx-xx son fechas inválidas/vacías en Homebox
  if (fecha.startsWith('0001-')) return null;
  // Validar formato YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    const date = new Date(fecha);
    if (!isNaN(date.getTime())) {
      return fecha;
    }
  }
  return null;
}

/**
 * Extrae la ubicación principal de una ruta como "Habitaciones / Erik"
 */
function extraerUbicacionPrincipal(locationPath) {
  if (!locationPath || locationPath.trim() === '') return null;
  const partes = locationPath.split('/').map(p => p.trim()).filter(p => p);
  return partes[0] || null;
}

/**
 * Extrae la primera etiqueta como categoría
 */
function extraerCategoria(tags) {
  if (!tags || tags.trim() === '') return null;
  const etiquetas = tags.split(';').map(t => t.trim()).filter(t => t);
  return etiquetas[0] || null;
}

/**
 * Formatea las etiquetas para guardar en notas
 */
function formatearTags(tags) {
  if (!tags || tags.trim() === '') return '';
  return tags.split(';').map(t => t.trim()).filter(t => t).join(', ');
}

/**
 * Convierte una fila CSV de Homebox a un item de MyBox
 */
function convertirFilaHomebox(fila) {
  const ubicacion = (fila['HB.location'] || '').trim();
  const categoria = extraerCategoria(fila['HB.tags']);
  const tags = formatearTags(fila['HB.tags']);
  
  // Generar SKU a partir del asset_id
  let sku = (fila['HB.asset_id'] || '').trim();
  if (!sku) {
    sku = 'HB-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  
  // Construir notas adicionales
  let notas = [];
  if (fila['HB.description']) notas.push(fila['HB.description']);
  if (fila['HB.notes']) notas.push(fila['HB.notes']);
  if (tags) notas.push(`Etiquetas: ${tags}`);
  if (fila['HB.manufacturer']) notas.push(`Fabricante: ${fila['HB.manufacturer']}`);
  if (fila['HB.model_number']) notas.push(`Modelo: ${fila['HB.model_number']}`);
  if (fila['HB.warranty_details']) notas.push(`Garantía: ${fila['HB.warranty_details']}`);
  if (fila['HB.sold_notes']) notas.push(`Notas de venta: ${fila['HB.sold_notes']}`);
  
  return {
    sku: sku,
    name: (fila['HB.name'] || 'Sin nombre').trim(),
    description: (fila['HB.description'] || '').trim(),
    category: categoria,
    location: ubicacion || null,
    purchase_price: parseFloat(fila['HB.purchase_price']) || 0,
    sale_price: parseFloat(fila['HB.sold_price']) || 0,
    vendor: (fila['HB.purchase_from'] || '').trim(),
    buyer: (fila['HB.sold_to'] || '').trim(),
    purchase_date: convertirFechaHomebox(fila['HB.purchase_date']),
    sale_date: convertirFechaHomebox(fila['HB.sold_date']),
    quantity: parseInt(fila['HB.quantity']) || 1,
    min_quantity: 0,
    barcode: null,
    serial_number: (fila['HB.serial_number'] || '').trim() || null,
    warranty_expiry: convertirFechaHomebox(fila['HB.warranty_expires']),
    notes: notas.join(' | '),
    status: fila['HB.archived'] === 'true' ? 'retired' : 'available'
  };
}

/**
 * Importa un CSV de Homebox creando categorías, ubicaciones y artículos
 */
async function importHomeboxCSV(filas) {
  return new Promise((resolve, reject) => {
    const categoriasCreadas = new Set();
    const ubicacionesCreadas = new Set();
    let imported = 0;
    let skipped = 0;
    let errors = [];

    // Paso 1: Extraer y crear categorías únicas
    const categorias = new Set();
    filas.forEach(fila => {
      const tags = fila['HB.tags'];
      if (tags && tags.trim()) {
        tags.split(';').forEach(t => {
          const cat = t.trim();
          if (cat) categorias.add(cat);
        });
      }
    });

    // Paso 2: Extraer y crear ubicaciones únicas
    const ubicaciones = new Set();
    filas.forEach(fila => {
      const loc = fila['HB.location'];
      if (loc && loc.trim()) {
        ubicaciones.add(loc.trim());
        const principal = extraerUbicacionPrincipal(loc);
        if (principal) ubicaciones.add(principal);
      }
    });

    // Crear categorías
    const crearCategorias = (cats, callback) => {
      if (cats.length === 0) return callback();
      const cat = cats.shift();
      
      db.run(
        `INSERT OR IGNORE INTO categories (name, color) VALUES (?, ?)`,
        [cat, '#3B82F6'],
        (err) => {
          if (!err) categoriasCreadas.add(cat);
          crearCategorias(cats, callback);
        }
      );
    };

    // Crear ubicaciones
    const crearUbicaciones = (locs, callback) => {
      if (locs.length === 0) return callback();
      const loc = locs.shift();
      
      db.run(
        `INSERT OR IGNORE INTO locations (name) VALUES (?)`,
        [loc],
        (err) => {
          if (!err) ubicacionesCreadas.add(loc);
          crearUbicaciones(locs, callback);
        }
      );
    };

    crearCategorias(Array.from(categorias), () => {
      crearUbicaciones(Array.from(ubicaciones), () => {
        // Paso 3: Obtener IDs de categorías y ubicaciones
        db.all(`SELECT id, name FROM categories`, [], (err, catsDB) => {
          if (err) return reject(err);
          
          db.all(`SELECT id, name FROM locations`, [], (err, locsDB) => {
            if (err) return reject(err);

            const catMap = {};
            catsDB.forEach(c => catMap[c.name.toLowerCase()] = c.id);
            
            const locMap = {};
            locsDB.forEach(l => locMap[l.name.toLowerCase()] = l.id);

            // Paso 4: Importar artículos
            const items = filas.map(convertirFilaHomebox).filter(item => item.name !== 'Sin nombre');

            const importNext = (index) => {
              if (index >= items.length) {
                resolve({
                  message: 'Importación de Homebox completada',
                  imported,
                  skipped,
                  categorias: categoriasCreadas.size,
                  ubicaciones: ubicacionesCreadas.size,
                  errors: errors.slice(0, 10)
                });
                return;
              }

              const item = items[index];
              const categoryId = catMap[item.category?.toLowerCase()] || null;
              const locationId = locMap[item.location?.toLowerCase()] || null;

              db.run(
                `INSERT INTO items (
                  sku, name, description, category_id, location_id,
                  purchase_price, sale_price, vendor, buyer,
                  purchase_date, sale_date, quantity, min_quantity,
                  barcode, serial_number, warranty_expiry, notes, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(sku) DO UPDATE SET
                  name = excluded.name,
                  description = excluded.description,
                  category_id = excluded.category_id,
                  location_id = excluded.location_id,
                  purchase_price = excluded.purchase_price,
                  sale_price = excluded.sale_price,
                  vendor = excluded.vendor,
                  buyer = excluded.buyer,
                  purchase_date = excluded.purchase_date,
                  sale_date = excluded.sale_date,
                  quantity = excluded.quantity,
                  notes = excluded.notes,
                  status = excluded.status`,
                [
                  item.sku, item.name, item.description,
                  categoryId, locationId,
                  item.purchase_price, item.sale_price,
                  item.vendor, item.buyer,
                  item.purchase_date, item.sale_date,
                  item.quantity, item.min_quantity,
                  item.barcode, item.serial_number,
                  item.warranty_expiry, item.notes, item.status
                ],
                (err) => {
                  if (err) {
                    errors.push({ item: item.name, error: err.message });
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
        });
      });
    });
  });
}

// ==========================================
// IMPORTADOR ESTÁNDAR
// ==========================================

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
          errors: errors.slice(0, 10)
        });
        return;
      }

      const item = items[index];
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