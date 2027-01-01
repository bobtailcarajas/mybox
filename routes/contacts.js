const express = require('express');
const router = express.Router();
const { db } = require('../db/database');
const QRCode = require('qrcode');

// Obtener todos los contactos
router.get('/', async (req, res) => {
  try {
    const { type } = req.query;
    let query = 'SELECT * FROM contacts';
    let params = [];
    
    if (type) {
      query += ' WHERE type = ?';
      params.push(type);
    }
    
    query += ' ORDER BY first_name, last_name';
    
    db.all(query, params, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener un contacto por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    db.get('SELECT * FROM contacts WHERE id = ?', [id], async (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (!row) {
        return res.status(404).json({ error: 'Contacto no encontrado' });
      }
      
      // Generar QR si no existe
      if (!row.qr_code) {
        const qrData = JSON.stringify({
          id: row.id,
          type: row.type,
          name: `${row.first_name} ${row.last_name || ''}`.trim(),
          email: row.email,
          phone: row.phone
        });
        
        const qrCodeUrl = await QRCode.toDataURL(qrData);
        
        db.run('UPDATE contacts SET qr_code = ? WHERE id = ?', [qrCodeUrl, id]);
        row.qr_code = qrCodeUrl;
      }
      
      res.json(row);
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener el código QR de un contacto
router.get('/:id/qr', async (req, res) => {
  try {
    const { id } = req.params;
    
    db.get('SELECT * FROM contacts WHERE id = ?', [id], async (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (!row) {
        return res.status(404).json({ error: 'Contacto no encontrado' });
      }
      
      // Generar QR si no existe
      if (!row.qr_code) {
        const qrData = JSON.stringify({
          id: row.id,
          type: row.type,
          name: `${row.first_name} ${row.last_name || ''}`.trim(),
          email: row.email,
          phone: row.phone
        });
        
        const qrCodeUrl = await QRCode.toDataURL(qrData);
        
        db.run('UPDATE contacts SET qr_code = ? WHERE id = ?', [qrCodeUrl, id]);
        row.qr_code = qrCodeUrl;
      }
      
      res.json({ qr_code: row.qr_code });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear un contacto
router.post('/', async (req, res) => {
  try {
    const {
      type,
      first_name,
      last_name,
      company,
      email,
      phone,
      mobile,
      address,
      city,
      postal_code,
      country,
      tax_id,
      notes
    } = req.body;
    
    if (!type || !first_name) {
      return res.status(400).json({ error: 'Tipo y nombre son requeridos' });
    }
    
    db.run(
      `INSERT INTO contacts (type, first_name, last_name, company, email, phone, mobile, address, city, postal_code, country, tax_id, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [type, first_name, last_name, company, email, phone, mobile, address, city, postal_code, country, tax_id, notes],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        
        const contactId = this.lastID;
        
        // Generar QR
        QRCode.toDataURL(JSON.stringify({
          id: contactId,
          type,
          name: `${first_name} ${last_name || ''}`.trim(),
          email,
          phone
        })).then(qrCodeUrl => {
          db.run('UPDATE contacts SET qr_code = ? WHERE id = ?', [qrCodeUrl, contactId]);
          
          db.get('SELECT * FROM contacts WHERE id = ?', [contactId], (err, row) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            res.status(201).json(row);
          });
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Actualizar un contacto
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      type,
      first_name,
      last_name,
      company,
      email,
      phone,
      mobile,
      address,
      city,
      postal_code,
      country,
      tax_id,
      notes
    } = req.body;
    
    db.run(
      `UPDATE contacts SET 
       type = ?, first_name = ?, last_name = ?, company = ?, email = ?, 
       phone = ?, mobile = ?, address = ?, city = ?, postal_code = ?, 
       country = ?, tax_id = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [type, first_name, last_name, company, email, phone, mobile, address, city, postal_code, country, tax_id, notes, id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Contacto no encontrado' });
        }
        
        // Regenerar QR
        QRCode.toDataURL(JSON.stringify({
          id: parseInt(id),
          type,
          name: `${first_name} ${last_name || ''}`.trim(),
          email,
          phone
        })).then(qrCodeUrl => {
          db.run('UPDATE contacts SET qr_code = ? WHERE id = ?', [qrCodeUrl, id]);
          
          db.get('SELECT * FROM contacts WHERE id = ?', [id], (err, row) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            res.json(row);
          });
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar un contacto
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    db.run('DELETE FROM contacts WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Contacto no encontrado' });
      }
      
      res.json({ message: 'Contacto eliminado correctamente' });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;