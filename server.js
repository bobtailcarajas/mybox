require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const compression = require('compression');
const { initDB } = require('./db/database');
const { BUILD_ID } = require('./build-info');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(compression()); // Compresión gzip para mejorar el rendimiento
app.use(cors());
app.use(express.json());

// Interceptar las peticiones a la página principal para inyectar el BUILD_ID
// Esto debe ir ANTES de express.static para que tenga prioridad
app.get('/', (req, res, next) => {
  const indexPath = path.join(__dirname, 'public', 'index.html');
  fs.readFile(indexPath, 'utf8', (err, html) => {
    if (err) {
      return next();
    }
    const output = html
      .replace('href="css/styles.css"', `href="css/styles.css?v=${BUILD_ID}"`)
      .replace('href="css/themes.css"', `href="css/themes.css?v=${BUILD_ID}"`)
      .replace('src="js/api.js"', `src="js/api.js?v=${BUILD_ID}"`)
      .replace('src="js/app.js"', `src="js/app.js?v=${BUILD_ID}"`)
      .replace('</head>', `    <meta name="mybox-build" content="${BUILD_ID}">\n</head>`);
    res.setHeader('Cache-Control', 'no-cache');
    res.send(output);
  });
});

app.use(express.static(path.join(__dirname, 'public')));

// Inicializar base de datos
initDB();

// Rutas API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));
app.use('/api/locations', require('./routes/locations'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/sales', require('./routes/sales'));
app.use('/api/purchases', require('./routes/purchases'));
app.use('/api/contacts', require('./routes/contacts'));
app.use('/api/photos', require('./routes/photos'));
app.use('/api/cloud-backup', require('./routes/cloud-backup'));
app.use('/api/updates', require('./routes/updates'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/shipping-labels', require('./routes/shipping-labels'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/config', require('./routes/config'));
app.use('/api/import-export', require('./routes/importExport'));
app.use('/api/label-templates', require('./routes/label-templates'));
app.use('/api/image-analysis', require('./routes/image-analysis'));
app.use('/api/config/ai', require('./routes/ai-config'));

// Endpoint ligero para que el frontend detecte reinicios del servidor (nueva compilación)
app.get('/api/build', (req, res) => {
  res.json({ buildId: BUILD_ID });
});

app.listen(PORT, () => {
  console.log(`🎉 MyBox - Servidor de inventario ejecutándose en puerto ${PORT}`);
  console.log(`📦 Versión: ${require('./package.json').version}`);
});