const express = require('express');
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