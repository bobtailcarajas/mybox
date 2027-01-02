const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/analysis');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes (JPEG, PNG, GIF, WebP)'));
    }
  }
});

// Analizar imagen y generar descripción automática
router.post('/analyze', upload.array('photos', 5), async (req, res) => {
  try {
    const { itemId } = req.body;
    const photos = req.files;
    
    if (!photos || photos.length === 0) {
      return res.status(400).json({ error: 'No se proporcionaron fotos' });
    }
    
    // Aquí iría la integración con un servicio de IA
    // Por ahora, simulamos el análisis con datos de ejemplo
    
    const analysis = await analyzePhotos(photos);
    
    res.json({
      success: true,
      analysis,
      itemId
    });
    
  } catch (error) {
    console.error('Error analizando imágenes:', error);
    res.status(500).json({ error: 'Error al analizar las imágenes' });
  }
});

// Guardar descripción automática en el artículo
router.post('/save-description', async (req, res) => {
  try {
    const { itemId, autoDescription } = req.body;
    
    if (!itemId || !autoDescription) {
      return res.status(400).json({ error: 'Faltan datos requeridos' });
    }
    
    // Actualizar la base de datos
    const db = require('../db/database');
    db.run(
      'UPDATE items SET auto_description = ? WHERE id = ?',
      [autoDescription, itemId],
      function(err) {
        if (err) {
          console.error('Error guardando descripción:', err);
          return res.status(500).json({ error: 'Error al guardar la descripción' });
        }
        
        res.json({
          success: true,
          message: 'Descripción guardada correctamente'
        });
      }
    );
    
  } catch (error) {
    console.error('Error en save-description:', error);
    res.status(500).json({ error: 'Error al guardar la descripción' });
  }
});

// Obtener descripción automática de un artículo
router.get('/description/:itemId', async (req, res) => {
  try {
    const { itemId } = req.params;
    const db = require('../db/database');
    
    db.get(
      'SELECT auto_description FROM items WHERE id = ?',
      [itemId],
      (err, row) => {
        if (err) {
          console.error('Error obteniendo descripción:', err);
          return res.status(500).json({ error: 'Error al obtener la descripción' });
        }
        
        res.json({
          success: true,
          autoDescription: row?.auto_description || ''
        });
      }
    );
    
  } catch (error) {
    console.error('Error en description:', error);
    res.status(500).json({ error: 'Error al obtener la descripción' });
  }
});

// Función simulada de análisis de fotos
// En una implementación real, aquí se integraría con:
// - Google Cloud Vision API
// - AWS Rekognition
// - Azure Computer Vision
// - OpenAI GPT-4 Vision
// - Otros servicios de IA
async function analyzePhotos(photos) {
  // Simulamos el análisis con datos de ejemplo
  // En una implementación real, esto llamaría a la API de IA
  
  const characteristics = {
    category: 'Ropa',
    color: 'Azul',
    material: 'Algodón',
    brand: 'Nike',
    condition: 'Buen estado',
    features: ['Manga corta', 'Cuello redondo', 'Estampado frontal'],
    description: 'Artículo de ropa azul de algodón, marca Nike, en buen estado. Presenta manga corta y cuello redondo con estampado frontal.'
  };
  
  return {
    ...characteristics,
    analyzedAt: new Date().toISOString(),
    photoCount: photos.length,
    confidence: 0.85
  };
}

module.exports = router;