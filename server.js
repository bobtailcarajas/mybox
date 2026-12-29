require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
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

// Servir frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🎉 MyBox - Servidor de inventario ejecutándose en puerto ${PORT}`);
  console.log(`📦 Versión: ${require('./package.json').version}`);
});