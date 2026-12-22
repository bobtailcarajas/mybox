const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const dbPath = path.resolve(process.env.DB_PATH || './data/inventory.db');
const dbDir = path.dirname(dbPath);

// Crear directorio de datos si no existe
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

const initDB = () => {
  db.serialize(() => {
    // Tabla de usuarios
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de categorías
    db.run(`CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      color TEXT DEFAULT '#3B82F6',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de ubicaciones
    db.run(`CREATE TABLE IF NOT EXISTS locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      parent_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES locations(id)
    )`);

    // Tabla de artículos/inventario
    db.run(`CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      category_id INTEGER,
      location_id INTEGER,
      purchase_price REAL DEFAULT 0,
      sale_price REAL DEFAULT 0,
      vendor TEXT,
      buyer TEXT,
      purchase_date DATE,
      sale_date DATE,
      quantity INTEGER DEFAULT 1,
      min_quantity INTEGER DEFAULT 0,
      barcode TEXT,
      qr_code TEXT,
      image_url TEXT,
      serial_number TEXT,
      warranty_expiry DATE,
      notes TEXT,
      status TEXT DEFAULT 'available',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (location_id) REFERENCES locations(id)
    )`);

    // Tabla de ventas
    db.run(`CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      total_price REAL NOT NULL,
      buyer_name TEXT,
      buyer_email TEXT,
      buyer_phone TEXT,
      sale_date DATE,
      payment_method TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id)
    )`);

    // Tabla de compras
    db.run(`CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      total_price REAL NOT NULL,
      vendor_name TEXT,
      vendor_email TEXT,
      vendor_phone TEXT,
      purchase_date DATE,
      payment_method TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id)
    )`);

    // Tabla de configuración
    db.run(`CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de historial de cambios
    db.run(`CREATE TABLE IF NOT EXISTS change_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER,
      change_type TEXT,
      old_value TEXT,
      new_value TEXT,
      user_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Insertar configuración por defecto
    const defaultConfig = [
      ['language', 'es'],
      ['theme', 'dark'],
      ['currency', 'EUR'],
      ['date_format', 'DD/MM/YYYY'],
      ['show_categories', 'true'],
      ['show_locations', 'true'],
      ['show_vendors', 'true'],
      ['show_buyers', 'true'],
      ['show_warranty', 'false'],
      ['show_serial', 'false'],
      ['show_barcode', 'false'],
      ['show_min_quantity', 'true'],
      ['show_notes', 'true'],
      ['enable_qr', 'true']
    ];

    defaultConfig.forEach(([key, value]) => {
      db.run(`INSERT OR IGNORE INTO config (key, value) VALUES (?, ?)`, [key, value]);
    });

    // Insertar usuario admin por defecto
    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run(`INSERT OR IGNORE INTO users (username, password, email) VALUES (?, ?, ?)`, 
      ['admin', hashedPassword, 'admin@inventory.local']);

    // Insertar categorías por defecto
    const defaultCategories = [
      ['Electrónica', 'Dispositivos electrónicos', '#3B82F6'],
      ['Hogar', 'Artículos para el hogar', '#10B981'],
      ['Oficina', 'Suministros de oficina', '#F59E0B'],
      ['Herramientas', 'Herramientas y equipos', '#8B5CF6'],
      ['Ropa', 'Prendas de vestir', '#EC4899']
    ];

    defaultCategories.forEach(([name, desc, color]) => {
      db.run(`INSERT OR IGNORE INTO categories (name, description, color) VALUES (?, ?, ?)`, 
        [name, desc, color]);
    });

    // Insertar ubicaciones por defecto
    const defaultLocations = [
      ['Almacén Principal', 'Espacio de almacenamiento principal'],
      ['Oficina', 'Área de oficina'],
      ['Bodega', 'Espacio de bodega'],
      ['Expositor', 'Área de exhibición']
    ];

    defaultLocations.forEach(([name, desc]) => {
      db.run(`INSERT OR IGNORE INTO locations (name, description) VALUES (?, ?)`, [name, desc]);
    });

    console.log('Base de datos inicializada correctamente');
  });
};

module.exports = { db, initDB };