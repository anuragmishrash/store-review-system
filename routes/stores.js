const express = require('express');
const db = require('../config/database');
const { auth } = require('../middleware/auth');
const { validateRating, handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Test route to check if stores exist
router.get('/test', async (req, res) => {
  try {
    const [stores] = await db.execute('SELECT * FROM stores');
    const [ratings] = await db.execute('SELECT * FROM ratings');
    const [users] = await db.execute('SELECT id, name, email, role FROM users');
    
    console.log('All stores in database:', stores);
    console.log('All ratings in database:', ratings);
    console.log('All users in database:', users);
    
    res.json({ 
      message: 'Test successful', 
      storeCount: stores.length, 
      ratingCount: ratings.length,
      userCount: users.length,
      stores: stores,
      ratings: ratings,
      users: users
    });
  } catch (error) {
    console.error('Test route error:', error);
    res.status(500).json({ message: 'Test failed', error: error.message });
  }
});

// Simple stores route without complex joins
router.get('/simple', auth, async (req, res) => {
  try {
    console.log('Simple stores request from user:', req.user.id);
    const [stores] = await db.execute('SELECT id, name, address, email FROM stores');
    console.log('Simple query found stores:', stores.length);
    res.json(stores);
  } catch (error) {
    console.error('Simple stores route error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Test rating submission without validation
router.post('/:storeId/rating-test', auth, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    console.log('Test rating submission:', { storeId, rating, userId });

    // Simple validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if store exists
    const [stores] = await db.execute('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (stores.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Try to insert or update rating
    try {
      await db.execute(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE rating = VALUES(rating)',
        [userId, storeId, rating]
      );
      res.json({ message: 'Test rating submitted successfully' });
    } catch (dbError) {
      console.error('Database error:', dbError);
      res.status(500).json({ message: 'Database error', error: dbError.message });
    }
  } catch (error) {
    console.error('Test rating error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all stores for normal users
router.get('/', auth, async (req, res) => {
  try {
    console.log('User requesting stores:', req.user);
    
    const { name, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    
    // Use a simpler approach - get stores first, then get ratings separately
    let storeQuery = 'SELECT id, name, address, email FROM stores WHERE 1=1';
    const storeParams = [];

    if (name) {
      storeQuery += ' AND name LIKE ?';
      storeParams.push(`%${name}%`);
    }
    if (address) {
      storeQuery += ' AND address LIKE ?';
      storeParams.push(`%${address}%`);
    }

    storeQuery += ` ORDER BY ${sortBy === 'averageRating' ? 'name' : sortBy} ${sortOrder}`;

    console.log('Executing store query:', storeQuery);
    console.log('With params:', storeParams);

    const [stores] = await db.execute(storeQuery, storeParams);
    console.log('Found stores:', stores.length);

    // Now get ratings for each store
    const storesWithRatings = await Promise.all(stores.map(async (store) => {
      try {
        // Get average rating
        const [avgRating] = await db.execute(
          'SELECT COALESCE(AVG(rating), 0) as averageRating FROM ratings WHERE store_id = ?',
          [store.id]
        );

        // Get user's rating with note and date
        const [userRating] = await db.execute(
          'SELECT rating, note, created_at, updated_at FROM ratings WHERE store_id = ? AND user_id = ?',
          [store.id, req.user.id]
        );

        return {
          ...store,
          averageRating: Number(avgRating[0].averageRating) || 0,
          userRating: userRating.length > 0 ? userRating[0].rating : null,
          userNote: userRating.length > 0 ? userRating[0].note : null,
          userRatingDate: userRating.length > 0 ? userRating[0].updated_at || userRating[0].created_at : null
        };
      } catch (ratingError) {
        console.error('Error getting ratings for store', store.id, ratingError);
        return {
          ...store,
          averageRating: 0,
          userRating: null
        };
      }
    }));

    // Sort by average rating if requested
    if (sortBy === 'averageRating') {
      storesWithRatings.sort((a, b) => {
        return sortOrder === 'ASC' ? a.averageRating - b.averageRating : b.averageRating - a.averageRating;
      });
    }

    console.log('Stores with ratings:', storesWithRatings);
    res.json(storesWithRatings);
  } catch (error) {
    console.error('Error in stores route:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Submit or update rating
router.post('/:storeId/rating', auth, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating, note = '' } = req.body;
    const userId = req.user.id;

    console.log('Rating submission:', { storeId, rating, note, userId });

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if store exists
    const [stores] = await db.execute('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (stores.length === 0) {
      console.log('Store not found:', storeId);
      return res.status(404).json({ message: 'Store not found' });
    }

    console.log('Store found, checking existing rating...');

    // Check if user already rated this store
    const [existingRating] = await db.execute(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (existingRating.length > 0) {
      console.log('Updating existing rating...');
      // Update existing rating
      await db.execute(
        'UPDATE ratings SET rating = ?, note = ? WHERE user_id = ? AND store_id = ?',
        [rating, note, userId, storeId]
      );
      console.log('Rating updated successfully');
      res.json({ message: 'Rating updated successfully' });
    } else {
      console.log('Creating new rating...');
      // Create new rating
      await db.execute(
        'INSERT INTO ratings (user_id, store_id, rating, note) VALUES (?, ?, ?, ?)',
        [userId, storeId, rating, note]
      );
      console.log('Rating created successfully');
      res.status(201).json({ message: 'Rating submitted successfully' });
    }
  } catch (error) {
    console.error('Rating submission error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get store owner's store data
router.get('/my-store', auth, async (req, res) => {
  try {
    // Check if user is store owner
    if (req.user.role !== 'store_owner') {
      return res.status(403).json({ message: 'Access denied. Store owner role required.' });
    }

    // Get store owned by this user
    const [stores] = await db.execute(
      'SELECT * FROM stores WHERE owner_id = ?',
      [req.user.id]
    );

    if (stores.length === 0) {
      return res.status(404).json({ message: 'No store found for this owner' });
    }

    const store = stores[0];

    // Get ratings with user details
    const [ratings] = await db.execute(`
      SELECT r.rating, r.note, r.created_at, u.name as userName, u.email as userEmail
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.created_at DESC
    `, [store.id]);

    // Get average rating
    const [avgRating] = await db.execute(
      'SELECT COALESCE(AVG(rating), 0) as averageRating FROM ratings WHERE store_id = ?',
      [store.id]
    );

    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address
      },
      ratings,
      averageRating: Number(avgRating[0].averageRating) || 0
    });
  } catch (error) {
    console.error('Error fetching store owner data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get store ratings (for store owners)
router.get('/:storeId/ratings', auth, async (req, res) => {
  try {
    const { storeId } = req.params;

    // Check if user is store owner or admin
    if (req.user.role === 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // If store owner, check if they own this store
    if (req.user.role === 'store_owner') {
      const [stores] = await db.execute(
        'SELECT id FROM stores WHERE id = ? AND owner_id = ?',
        [storeId, req.user.id]
      );
      if (stores.length === 0) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    // Get ratings with user details
    const [ratings] = await db.execute(`
      SELECT r.rating, r.note, r.created_at, u.name as userName, u.email as userEmail
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.created_at DESC
    `, [storeId]);

    // Get average rating
    const [avgRating] = await db.execute(
      'SELECT COALESCE(AVG(rating), 0) as averageRating FROM ratings WHERE store_id = ?',
      [storeId]
    );

    res.json({
      ratings,
      averageRating: Number(avgRating[0].averageRating) || 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;