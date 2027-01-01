const express = require('express');
const router = express.Router();
const { db } = require('../db/database');

// Obtener todas las plantillas de etiquetas
router.get('/', (req, res) => {
  try {
    db.all('SELECT * FROM label_templates ORDER BY name', [], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Guardar una nueva plantilla de etiqueta
router.post('/', (req, res) => {
  try {
    const { name, content } = req.body;
    
    if (!name || !content) {
      return res.status(400).json({ error: 'Nombre y contenido son requeridos' });
    }
    
    db.run(
      'INSERT INTO label_templates (name, content) VALUES (?, ?)',
      [name, content],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        
        res.json({ 
          id: this.lastID,
          name,
          content,
          message: 'Plantilla guardada exitosamente'
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar una plantilla de etiqueta
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    db.run('DELETE FROM label_templates WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Plantilla no encontrada' });
      }
      
      res.json({ message: 'Plantilla eliminada exitosamente' });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;