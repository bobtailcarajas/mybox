const express = require('express');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');
const { db } = require('../db/database');
const { generateToken, authenticate } = require('../middleware/auth');
const router = express.Router();

// Login
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  });
});

// Registrar usuario (solo admin puede crear nuevos usuarios)
router.post('/register', authenticate, (req, res) => {
  const { username, password, email } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(
    'INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
    [username, hashedPassword, email],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'El usuario ya existe' });
        }
        return res.status(500).json({ error: 'Error al crear usuario' });
      }

      res.status(201).json({
        message: 'Usuario creado exitosamente',
        userId: this.lastID
      });
    }
  );
});

// Obtener perfil del usuario actual
router.get('/profile', authenticate, (req, res) => {
  db.get('SELECT id, username, email, created_at FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }
    res.json(user);
  });
});

// Cambiar contraseña
router.post('/change-password', authenticate, (req, res) => {
  const { currentPassword, newPassword } = req.body;

  db.get('SELECT * FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }

    const validPassword = bcrypt.compareSync(currentPassword, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Contraseña actual incorrecta' });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    db.run(
      'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, req.user.id],
      (err) => {
        if (err) {
          return res.status(500).json({ error: 'Error al actualizar contraseña' });
        }
        res.json({ message: 'Contraseña actualizada exitosamente' });
      }
    );
  });
});

// Generar código QR para usuario
router.post('/:userId/generate-qr', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Obtener datos del usuario
    db.get('SELECT * FROM users WHERE id = ?', [userId], async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Error en la base de datos' });
      }
      
      if (!user) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      
      // Generar datos para el QR (información básica del usuario)
      const qrData = JSON.stringify({
        username: user.username,
        email: user.email,
        generated_at: new Date().toISOString(),
        app: 'MyBox'
      });
      
      // Generar código QR como data URL
      QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      }, (qrErr, qrDataUrl) => {
        if (qrErr) {
          return res.status(500).json({ error: 'Error al generar código QR' });
        }
        
        // Guardar el QR en la base de datos
        db.run(
          'UPDATE users SET qr_code = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [qrDataUrl, userId],
          (updateErr) => {
            if (updateErr) {
              return res.status(500).json({ error: 'Error al guardar código QR' });
            }
            
            res.json({
              message: 'Código QR generado exitosamente',
              qr_code: qrDataUrl
            });
          }
        );
      });
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener código QR de usuario
router.get('/:userId/qr', authenticate, (req, res) => {
  try {
    const { userId } = req.params;
    
    db.get('SELECT qr_code FROM users WHERE id = ?', [userId], (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Error en la base de datos' });
      }
      
      if (!user) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      
      if (!user.qr_code) {
        return res.status(404).json({ error: 'El usuario no tiene código QR generado' });
      }
      
      res.json({ qr_code: user.qr_code });
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar código QR de usuario
router.delete('/:userId/qr', authenticate, (req, res) => {
  try {
    const { userId } = req.params;
    
    db.run(
      'UPDATE users SET qr_code = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [userId],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Error en la base de datos' });
        }
        
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        
        res.json({ message: 'Código QR eliminado exitosamente' });
      }
    );
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;