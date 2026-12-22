const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../db/database');

// Configuración de multer para subir fotos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.resolve('./data/photos');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB máximo
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes (jpeg, jpg, png, gif, webp)'));
    }
  }
});

// Obtener todas las fotos de un producto
router.get('/item/:itemId', async (req, res) => {
  try {
    const { itemId } = req.params;
    
    db.all('SELECT * FROM item_photos WHERE item_id = ? ORDER BY is_primary DESC, created_at DESC', [itemId], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Subir una foto para un producto
router.post('/item/:itemId', upload.single('photo'), async (req, res) => {
  try {
    const { itemId } = req.params;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No se ha subido ninguna foto' });
    }
    
    const { filename, originalname, mimetype, size } = req.file;
    const { isPrimary } = req.body;
    
    // Si es la foto principal, quitar el标记 de otras fotos
    if (isPrimary === 'true') {
      db.run('UPDATE item_photos SET is_primary = FALSE WHERE item_id = ?', [itemId]);
    }
    
    db.run(
      `INSERT INTO item_photos (item_id, filename, original_name, mime_type, size, is_primary)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [itemId, filename, originalname, mimetype, size, isPrimary === 'true'],
      function(err) {
        if (err) {
          // Eliminar el archivo subido si hay error en la BD
          fs.unlinkSync(req.file.path);
          return res.status(500).json({ error: err.message });
        }
        
        db.get('SELECT * FROM item_photos WHERE id = ?', [this.lastID], (err, row) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.status(201).json(row);
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Marcar una foto como principal
router.put('/:photoId/primary', async (req, res) => {
  try {
    const { photoId } = req.params;
    
    // Obtener el item_id de la foto
    db.get('SELECT item_id FROM item_photos WHERE id = ?', [photoId], (err, photo) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (!photo) {
        return res.status(404).json({ error: 'Foto no encontrada' });
      }
      
      // Quitar el标记 de todas las fotos del item
      db.run('UPDATE item_photos SET is_primary = FALSE WHERE item_id = ?', [photo.item_id], (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        
        // Marcar esta foto como principal
        db.run('UPDATE item_photos SET is_primary = TRUE WHERE id = ?', [photoId], (err) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          
          db.get('SELECT * FROM item_photos WHERE id = ?', [photoId], (err, row) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            res.json(row);
          });
        });
      });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar una foto
router.delete('/:photoId', async (req, res) => {
  try {
    const { photoId } = req.params;
    
    db.get('SELECT * FROM item_photos WHERE id = ?', [photoId], (err, photo) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (!photo) {
        return res.status(404).json({ error: 'Foto no encontrada' });
      }
      
      // Eliminar el archivo físico
      const filePath = path.resolve('./data/photos/' + photo.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      // Eliminar de la base de datos
      db.run('DELETE FROM item_photos WHERE id = ?', [photoId], (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        
        res.json({ message: 'Foto eliminada correctamente' });
      });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener una foto específica
router.get('/:photoId', async (req, res) => {
  try {
    const { photoId } = req.params;
    
    db.get('SELECT * FROM item_photos WHERE id = ?', [photoId], (err, photo) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (!photo) {
        return res.status(404).json({ error: 'Foto no encontrada' });
      }
      
      const filePath = path.resolve('./data/photos/' + photo.filename);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'Archivo de foto no encontrado' });
      }
      
      res.sendFile(filePath);
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;