const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { auth, adminAuth } = require('../middleware/auth');
const { validateUser, validateStore, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Dashboard stats
router.get('/dashboard', auth, adminAuth, async (req, res) => {
  try {
    const [userCount] = await db.execute('SELECT COUNT(*) as count FROM users');
    const [storeCount] = await db.execute('SELECT COUNT(*) as count FROM stores');
    const [ratingCount] = await db.execute('SELECT COUNT(*) as count FROM ratings');

    res.json({
      totalUsers: userCount[0].count,
      totalStores: storeCount[0].count,
      totalRatings: ratingCount[0].count
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new user
router.post('/users', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, tempPassword, address, role = 'user' } = req.body;

    // Validate required fields
    if (!name || !email || !tempPassword) {
      return res.status(400).json({ message: 'Name, email, and temporary password are required' });
    }

    // Validate name length
    if (name.length < 20 || name.length > 60) {
      return res.status(400).json({ message: 'Name must be between 20 and 60 characters' });
    }

    // Validate password
    if (tempPassword.length < 8 || tempPassword.length > 16) {
      return res.status(400).json({ message: 'Password must be between 8 and 16 characters' });
    }

    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/.test(tempPassword)) {
      return res.status(400).json({ message: 'Password must contain at least one uppercase letter and one special character' });
    }

    // Check if user exists
    const [existingUsers] = await db.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // Create user with temporary password flag
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password, is_temp_password, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, true, address, role]
    );

    res.status(201).json({
      message: 'User created successfully with temporary password',
      user: {
        id: result.insertId,
        name,
        email,
        address,
        role,
        tempPassword: tempPassword
      },
      instructions: 'User must change password on first login'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
    let query = 'SELECT id, name, email, address, role, created_at FROM users WHERE 1=1';
    const params = [];

    if (name) {
      query += ' AND name LIKE ?';
      params.push(`%${name}%`);
    }
    if (email) {
      query += ' AND email LIKE ?';
      params.push(`%${email}%`);
    }
    if (address) {
      query += ' AND address LIKE ?';
      params.push(`%${address}%`);
    }
    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    query += ` ORDER BY ${sortBy} ${sortOrder}`;

    const [users] = await db.execute(query, params);
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new store
router.post('/stores', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, address, ownerName, ownerEmail, createOwnerAccount = true } = req.body;

    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({ message: 'Store name and email are required' });
    }

    // Check if store exists
    const [existingStores] = await db.execute(
      'SELECT id FROM stores WHERE email = ?',
      [email]
    );

    if (existingStores.length > 0) {
      return res.status(400).json({ message: 'Store already exists' });
    }

    let ownerId = null;

    // Create store owner account if requested
    if (createOwnerAccount && ownerName && ownerEmail) {
      // Check if owner email already exists
      const [existingOwner] = await db.execute(
        'SELECT id FROM users WHERE email = ?',
        [ownerEmail]
      );

      if (existingOwner.length > 0) {
        return res.status(400).json({ message: 'Store owner email already exists' });
      }

      // Use provided temporary password or generate one
      const tempPassword = req.body.tempPassword || (Math.random().toString(36).slice(-8) + 'A1!');
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      // Create store owner user with temporary password flag
      const [ownerResult] = await db.execute(
        'INSERT INTO users (name, email, password, is_temp_password, address, role) VALUES (?, ?, ?, ?, ?, ?)',
        [ownerName, ownerEmail, hashedPassword, true, store.address, 'store_owner']
      );

      ownerId = ownerResult.insertId;

      // Create store with owner
      const [storeResult] = await db.execute(
        'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
        [name, email, address, ownerId]
      );

      res.status(201).json({
        message: 'Store and owner account created successfully',
        store: {
          id: storeResult.insertId,
          name,
          email,
          address,
          ownerId
        },
        owner: {
          id: ownerId,
          name: ownerName,
          email: ownerEmail,
          tempPassword: tempPassword
        },
        instructions: 'Please provide the temporary password to the store owner. They should change it on first login.'
      });
    } else {
      // Create store without owner
      const [result] = await db.execute(
        'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
        [name, email, address, null]
      );

      res.status(201).json({
        message: 'Store created successfully',
        store: {
          id: result.insertId,
          name,
          email,
          address,
          ownerId: null
        }
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all stores with ratings and owner info
router.get('/stores', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
    let query = `
      SELECT s.id, s.name, s.email, s.address, s.created_at, s.owner_id,
             COALESCE(AVG(r.rating), 0) as rating,
             u.name as owner_name, u.email as owner_email
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN users u ON s.owner_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (name) {
      query += ' AND s.name LIKE ?';
      params.push(`%${name}%`);
    }
    if (email) {
      query += ' AND s.email LIKE ?';
      params.push(`%${email}%`);
    }
    if (address) {
      query += ' AND s.address LIKE ?';
      params.push(`%${address}%`);
    }

    query += ` GROUP BY s.id ORDER BY ${sortBy === 'rating' ? 'rating' : 's.' + sortBy} ${sortOrder}`;

    const [stores] = await db.execute(query, params);
    res.json(stores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create store owner account for existing store
router.post('/stores/:storeId/create-owner', auth, adminAuth, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { ownerName, ownerEmail, tempPassword } = req.body;

    // Validate required fields
    if (!ownerName || !ownerEmail || !tempPassword) {
      return res.status(400).json({ message: 'Owner name, email, and temporary password are required' });
    }

    // Validate name length
    if (ownerName.length < 20 || ownerName.length > 60) {
      return res.status(400).json({ message: 'Owner name must be between 20 and 60 characters' });
    }

    // Validate password
    if (tempPassword.length < 8 || tempPassword.length > 16) {
      return res.status(400).json({ message: 'Password must be between 8 and 16 characters' });
    }

    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/.test(tempPassword)) {
      return res.status(400).json({ message: 'Password must contain at least one uppercase letter and one special character' });
    }

    // Check if store exists
    const [stores] = await db.execute('SELECT * FROM stores WHERE id = ?', [storeId]);
    if (stores.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const store = stores[0];

    // Check if store already has an owner
    if (store.owner_id) {
      return res.status(400).json({ message: 'Store already has an owner account' });
    }

    // Check if owner email already exists
    const [existingOwner] = await db.execute(
      'SELECT id FROM users WHERE email = ?',
      [ownerEmail]
    );

    if (existingOwner.length > 0) {
      return res.status(400).json({ message: 'Email already exists in the system' });
    }

    // Hash the provided temporary password
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // Create store owner user with temporary password flag
    const [ownerResult] = await db.execute(
      'INSERT INTO users (name, email, password, is_temp_password, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      [ownerName, ownerEmail, hashedPassword, true, store.address, 'store_owner']
    );

    // Update store with owner_id
    await db.execute(
      'UPDATE stores SET owner_id = ? WHERE id = ?',
      [ownerResult.insertId, storeId]
    );

    res.status(201).json({
      message: 'Store owner account created successfully',
      owner: {
        id: ownerResult.insertId,
        name: ownerName,
        email: ownerEmail,
        tempPassword: tempPassword
      },
      instructions: 'Please provide the temporary password to the store owner. They should change it on first login.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reset store owner password (admin function)
router.post('/stores/:storeId/reset-owner-password', auth, adminAuth, async (req, res) => {
  try {
    const { storeId } = req.params;

    // Check if store exists and has an owner
    const [stores] = await db.execute(
      'SELECT s.*, u.email as owner_email, u.name as owner_name FROM stores s LEFT JOIN users u ON s.owner_id = u.id WHERE s.id = ?',
      [storeId]
    );

    if (stores.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const store = stores[0];

    if (!store.owner_id) {
      return res.status(400).json({ message: 'Store does not have an owner account' });
    }

    // Generate a new temporary password
    const tempPassword = Math.random().toString(36).slice(-8) + 'A1!';
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // Update owner password
    await db.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, store.owner_id]
    );

    res.json({
      message: 'Store owner password reset successfully',
      owner: {
        name: store.owner_name,
        email: store.owner_email,
        tempPassword: tempPassword
      },
      instructions: 'Please provide the new temporary password to the store owner.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;