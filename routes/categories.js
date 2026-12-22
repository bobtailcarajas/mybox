const express = require('express');
const { db } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

// Obtener todas las categorías
router.get('/', authenticate, (req, res) => {
  const query = `
    SELECT c.*, 
           (SELECT COUNT(*) FROM items WHERE category_id = c.id) as item_count
    FROM categories c
    ORDER BY c.name
  `;

  db.all(query, [], (err, categories) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener categorías' });
    }
    res.json(categories);
  });
});

// Obtener una categoría por ID
router.get('/:id', authenticate, (req, res) => {
  db.get('SELECT * FROM categories WHERE id = ?', [req.params.id], (err, category) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener categoría' });
    }
    if (!category) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }
    res.json(category);
  });
});

// Crear categoría
router.post('/', authenticate, (req, res) => {
  const { name, description, color } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'El nombre de la categoría es requerido' });
  }

  db.run(
    'INSERT INTO categories (name, description, color) VALUES (?, ?, ?)',
    [name, description, color || '#3B82F6'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al crear categoría' });
      }
      res.status(201).json({
        message: 'Categoría creada exitosamente',
        categoryId: this.lastID
      });
    }
  );
});

// Actualizar categoría
router.put('/:id', authenticate, (req, res) => {
  const { name, description, color } = req.body;

  db.run(
    'UPDATE categories SET name = ?, description = ?, color = ? WHERE id = ?',
    [name, description, color, req.params.id],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar categoría' });
      }
      res.json({ message: 'Categoría actualizada exitosamente' });
    }
  );
});

// Eliminar categoría
router.delete('/:id', authenticate, (req, res) => {
  // Verificar si hay artículos en esta categoría
  db.get('SELECT COUNT(*) as count FROM items WHERE category_id = ?', [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Error al verificar artículos' });
    }

    if (result.count > 0) {
      return res.status(400).json({ 
        error: `No se puede eliminar la categoría. Hay ${result.count} artículo(s) en esta categoría.` 
      });
    }

    db.run('DELETE FROM categories WHERE id = ?', [req.params.id], (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error al eliminar categoría' });
      }
      res.json({ message: 'Categoría eliminada exitosamente' });
    });
  });
});

module.exports = router;