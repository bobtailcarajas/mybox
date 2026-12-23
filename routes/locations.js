const express = require('express');
const QRCode = require('qrcode');
const { db } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Obtener todas las ubicaciones
router.get('/', authenticate, (req, res) => {
  const query = `
    SELECT l.*, 
           (SELECT COUNT(*) FROM items WHERE location_id = l.id) as item_count,
           parent.name as parent_name
    FROM locations l
    LEFT JOIN locations parent ON l.parent_id = parent.id
    ORDER BY l.name
  `;

  db.all(query, [], (err, locations) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener ubicaciones' });
    }
    res.json(locations);
  });
});

// Obtener una ubicación por ID
router.get('/:id', authenticate, (req, res) => {
  db.get('SELECT * FROM locations WHERE id = ?', [req.params.id], (err, location) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener ubicación' });
    }
    if (!location) {
      return res.status(404).json({ error: 'Ubicación no encontrada' });
    }
    res.json(location);
  });
});

// Crear ubicación
router.post('/', authenticate, (req, res) => {
  const { name, description, parent_id } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'El nombre de la ubicación es requerido' });
  }

  db.run(
    'INSERT INTO locations (name, description, parent_id) VALUES (?, ?, ?)',
    [name, description, parent_id || null],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al crear ubicación' });
      }
      res.status(201).json({
        message: 'Ubicación creada exitosamente',
        locationId: this.lastID
      });
    }
  );
});

// Actualizar ubicación
router.put('/:id', authenticate, (req, res) => {
  const { name, description, parent_id } = req.body;

  db.run(
    'UPDATE locations SET name = ?, description = ?, parent_id = ? WHERE id = ?',
    [name, description, parent_id || null, req.params.id],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar ubicación' });
      }
      res.json({ message: 'Ubicación actualizada exitosamente' });
    }
  );
});

// Generar código QR para ubicación
router.post('/:id/generate-qr', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    db.get('SELECT * FROM locations WHERE id = ?', [id], async (err, location) => {
      if (err) {
        return res.status(500).json({ error: 'Error en la base de datos' });
      }
      
      if (!location) {
        return res.status(404).json({ error: 'Ubicación no encontrada' });
      }
      
      // Generar datos para el QR
      const qrData = JSON.stringify({
        id: location.id,
        name: location.name,
        description: location.description,
        generated_at: new Date().toISOString(),
        app: 'MyBox'
      });
      
      // Generar código QR como data URL
      const qrDataUrl = await QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      // Guardar el QR en la base de datos (asumiendo que existe la columna qr_code)
      db.run(
        'UPDATE locations SET qr_code = ? WHERE id = ?',
        [qrDataUrl, id],
        (updateErr) => {
          if (updateErr) {
            return res.status(500).json({ error: 'Error al guardar código QR' });
          }
          
          res.json({
            message: 'Código QR generado exitosamente',
            qr_code: qrDataUrl
          });
        }
      );
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener código QR de ubicación
router.get('/:id/qr', authenticate, (req, res) => {
  try {
    const { id } = req.params;
    
    db.get('SELECT qr_code FROM locations WHERE id = ?', [id], (err, location) => {
      if (err) {
        return res.status(500).json({ error: 'Error en la base de datos' });
      }
      
      if (!location) {
        return res.status(404).json({ error: 'Ubicación no encontrada' });
      }
      
      if (!location.qr_code) {
        return res.status(404).json({ error: 'La ubicación no tiene código QR generado' });
      }
      
      res.json({ qr_code: location.qr_code });
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar código QR de ubicación
router.delete('/:id/qr', authenticate, (req, res) => {
  try {
    const { id } = req.params;
    
    db.run(
      'UPDATE locations SET qr_code = NULL WHERE id = ?',
      [id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Error en la base de datos' });
        }
        
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Ubicación no encontrada' });
        }
        
        res.json({ message: 'Código QR eliminado exitosamente' });
      }
    );
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar ubicación
router.delete('/:id', authenticate, (req, res) => {
  // Verificar si hay artículos en esta ubicación
  db.get('SELECT COUNT(*) as count FROM items WHERE location_id = ?', [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al verificar artículos' });
    }

    if (result.count > 0) {
      return res.status(400).json({ 
        error: `No se puede eliminar la ubicación. Hay ${result.count} artículo(s) en esta ubicación.` 
      });
    }

    db.run('DELETE FROM locations WHERE id = ?', [req.params.id], (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error al eliminar ubicación' });
      }
      res.json({ message: 'Ubicación eliminada exitosamente' });
    });
  });
});

module.exports = router;