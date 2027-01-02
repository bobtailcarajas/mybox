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
      qr_code TEXT,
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
      qr_code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES locations(id)
    )`);

    // Tabla de artículos/inventario
    db.run(`CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      auto_description TEXT,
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

    // Tabla de contactos (clientes y proveedores)
    db.run(`CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('customer', 'vendor')),
      first_name TEXT NOT NULL,
      last_name TEXT,
      company TEXT,
      email TEXT,
      phone TEXT,
      mobile TEXT,
      address TEXT,
      city TEXT,
      postal_code TEXT,
      country TEXT DEFAULT 'España',
      tax_id TEXT,
      notes TEXT,
      qr_code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de ventas
    db.run(`CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      total_price REAL NOT NULL,
      contact_id INTEGER,
      buyer_name TEXT,
      buyer_email TEXT,
      buyer_phone TEXT,
      platform TEXT,
      sale_date DATE,
      payment_method TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id),
      FOREIGN KEY (contact_id) REFERENCES contacts(id)
    )`);

    // Tabla de compras
    db.run(`CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      total_price REAL NOT NULL,
      contact_id INTEGER,
      vendor_name TEXT,
      vendor_email TEXT,
      vendor_phone TEXT,
      platform TEXT,
      purchase_date DATE,
      payment_method TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id),
      FOREIGN KEY (contact_id) REFERENCES contacts(id)
    )`);

    // Tabla de configuración
    db.run(`CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de fotos de productos
    db.run(`CREATE TABLE IF NOT EXISTS item_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT,
      mime_type TEXT,
      size INTEGER,
      is_primary BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    )`);

    // Tabla de backups en la nube
    db.run(`CREATE TABLE IF NOT EXISTS cloud_backups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      provider TEXT NOT NULL CHECK(provider IN ('google_drive', 'dropbox', 'onedrive')),
      file_id TEXT,
      file_url TEXT,
      size INTEGER,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'failed')),
      error_message TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de plantillas de etiquetas
    db.run(`CREATE TABLE IF NOT EXISTS label_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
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

    // Tabla de notificaciones
    db.run(`CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      recipient TEXT NOT NULL,
      subject TEXT,
      message TEXT,
      status TEXT DEFAULT 'sent',
      error_message TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de historial de escaneos QR/barra (v1.4.0)
    db.run(`CREATE TABLE IF NOT EXISTS scan_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER,
      code TEXT NOT NULL,
      found INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now', 'localtime'))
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
      ['enable_qr', 'true'],
      ['show_platform', 'true'],
      ['show_photos', 'true'],
      ['email_notifications', 'false'],
      ['auto_backup', 'false'],
      ['backup_provider', ''],
      ['smtp_host', ''],
      ['smtp_port', '587'],
      ['smtp_user', ''],
      ['smtp_password', ''],
      ['smtp_from', 'MyBox <noreply@mybox.local>'],
      ['app_version', '1.4.0']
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

    // Migraciones para bases de datos existentes
    runMigrations();
    
    console.log('Base de datos inicializada correctamente');
  });
};

function runMigrations() {
  // Migración: Agregar campos platform y contact_id a sales si no existen
  db.all(`PRAGMA table_info(sales)`, (err, columns) => {
    if (err) {
      console.error('Error al verificar estructura de sales:', err);
      return;
    }
    
    const columnNames = columns.map(col => col.name);
    
    if (!columnNames.includes('platform')) {
      db.run(`ALTER TABLE sales ADD COLUMN platform TEXT`, (err) => {
        if (err) console.error('Error al agregar columna platform a sales:', err);
        else console.log('Migración: Columna platform agregada a sales');
      });
    }
    
    if (!columnNames.includes('contact_id')) {
      db.run(`ALTER TABLE sales ADD COLUMN contact_id INTEGER REFERENCES contacts(id)`, (err) => {
        if (err) console.error('Error al agregar columna contact_id a sales:', err);
        else console.log('Migración: Columna contact_id agregada a sales');
      });
    }
  });
  
  // Migración: Agregar campos platform y contact_id a purchases si no existen
  db.all(`PRAGMA table_info(purchases)`, (err, columns) => {
    if (err) {
      console.error('Error al verificar estructura de purchases:', err);
      return;
    }
    
    const columnNames = columns.map(col => col.name);
    
    if (!columnNames.includes('platform')) {
      db.run(`ALTER TABLE purchases ADD COLUMN platform TEXT`, (err) => {
        if (err) console.error('Error al agregar columna platform a purchases:', err);
        else console.log('Migración: Columna platform agregada a purchases');
      });
    }
    
    if (!columnNames.includes('contact_id')) {
      db.run(`ALTER TABLE purchases ADD COLUMN contact_id INTEGER REFERENCES contacts(id)`, (err) => {
        if (err) console.error('Error al agregar columna contact_id a purchases:', err);
        else console.log('Migración: Columna contact_id agregada a purchases');
      });
    }
  });
  
  // Migración: Asegurar que existan las nuevas claves de configuración
  const newConfigKeys = [
    ['show_platform', 'true'],
    ['show_photos', 'true'],
    ['email_notifications', 'false'],
    ['auto_backup', 'false'],
    ['backup_provider', ''],
    ['app_version', '1.2.0']
  ];
  
  newConfigKeys.forEach(([key, value]) => {
    db.run(`INSERT OR IGNORE INTO config (key, value) VALUES (?, ?)`, [key, value], (err) => {
      if (err) console.error(`Error al agregar configuración ${key}:`, err);
    });
  });

  // Migración: Agregar columna qr_code a users si no existe
  db.all(`PRAGMA table_info(users)`, (err, columns) => {
    if (err) {
      console.error('Error al verificar estructura de users:', err);
      return;
    }
    
    const columnNames = columns.map(col => col.name);
    
    if (!columnNames.includes('qr_code')) {
      db.run(`ALTER TABLE users ADD COLUMN qr_code TEXT`, (err) => {
        if (err) console.error('Error al agregar columna qr_code a users:', err);
        else console.log('Migración: Columna qr_code agregada a users');
      });
    }
  });

  // Migración: Agregar columna qr_code a locations si no existe
  db.all(`PRAGMA table_info(locations)`, (err, columns) => {
    if (err) {
      console.error('Error al verificar estructura de locations:', err);
      return;
    }
    
    const columnNames = columns.map(col => col.name);
    
    if (!columnNames.includes('qr_code')) {
      db.run(`ALTER TABLE locations ADD COLUMN qr_code TEXT`, (err) => {
        if (err) console.error('Error al agregar columna qr_code a locations:', err);
        else console.log('Migración: Columna qr_code agregada a locations');
      });
    }
  });

  // Migración: Agregar columna qr_code a items si no existe
  db.all(`PRAGMA table_info(items)`, (err, columns) => {
    if (err) {
      console.error('Error al verificar estructura de items:', err);
      return;
    }
    
    const columnNames = columns.map(col => col.name);
    
    if (!columnNames.includes('qr_code')) {
      db.run(`ALTER TABLE items ADD COLUMN qr_code TEXT`, (err) => {
        if (err) console.error('Error al agregar columna qr_code a items:', err);
        else console.log('Migración: Columna qr_code agregada a items');
      });
    }
  });

  // Migración: Agregar campos de precios previstos y beneficios a items
  db.all(`PRAGMA table_info(items)`, (err, columns) => {
    if (err) {
      console.error('Error al verificar estructura de items:', err);
      return;
    }
    
    const columnNames = columns.map(col => col.name);
    
    if (!columnNames.includes('expected_sale_price')) {
      db.run(`ALTER TABLE items ADD COLUMN expected_sale_price REAL DEFAULT 0`, (err) => {
        if (err) console.error('Error al agregar columna expected_sale_price a items:', err);
        else console.log('Migración: Columna expected_sale_price agregada a items');
      });
    }
    
    if (!columnNames.includes('expected_profit')) {
      db.run(`ALTER TABLE items ADD COLUMN expected_profit REAL DEFAULT 0`, (err) => {
        if (err) console.error('Error al agregar columna expected_profit a items:', err);
        else console.log('Migración: Columna expected_profit agregada a items');
      });
    }
    
    if (!columnNames.includes('real_profit')) {
      db.run(`ALTER TABLE items ADD COLUMN real_profit REAL DEFAULT 0`, (err) => {
        if (err) console.error('Error al agregar columna real_profit a items:', err);
        else console.log('Migración: Columna real_profit agregada a items');
      });
    }
    
    if (!columnNames.includes('auto_description')) {
      db.run(`ALTER TABLE items ADD COLUMN auto_description TEXT`, (err) => {
        if (err) console.error('Error al agregar columna auto_description a items:', err);
        else console.log('Migración: Columna auto_description agregada a items');
      });
    }
  });

  // Migración: Agregar índices para mejorar el rendimiento
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_items_category_id ON items(category_id)',
    'CREATE INDEX IF NOT EXISTS idx_items_location_id ON items(location_id)',
    'CREATE INDEX IF NOT EXISTS idx_items_status ON items(status)',
    'CREATE INDEX IF NOT EXISTS idx_items_barcode ON items(barcode)',
    'CREATE INDEX IF NOT EXISTS idx_items_sku ON items(sku)',
    'CREATE INDEX IF NOT EXISTS idx_sales_item_id ON sales(item_id)',
    'CREATE INDEX IF NOT EXISTS idx_purchases_item_id ON purchases(item_id)',
    'CREATE INDEX IF NOT EXISTS idx_photos_item_id ON photos(item_id)'
  ];

  indexes.forEach(indexSQL => {
    db.run(indexSQL, (err) => {
      if (err) console.error('Error al crear índice:', err);
      else console.log('Migración: Índice creado correctamente');
    });
  });
}

module.exports = { db, initDB };