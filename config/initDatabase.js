const db = require('./database');
const bcrypt = require('bcryptjs');

const initDatabase = async () => {
  try {
    // Create users table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        address TEXT,
        role ENUM('admin', 'user', 'store_owner') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create stores table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS stores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        address TEXT,
        owner_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Create ratings table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS ratings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        store_id INT NOT NULL,
        rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_store (user_id, store_id)
      )
    `);

    // Add note column to existing ratings table if it doesn't exist
    try {
      await db.execute(`
        ALTER TABLE ratings ADD COLUMN note TEXT AFTER rating
      `);
      console.log('Added note column to ratings table');
    } catch (alterError) {
      // Column might already exist, ignore error
      console.log('Note column might already exist in ratings table');
    }

    // Add is_temp_password column to users table if it doesn't exist
    try {
      await db.execute(`
        ALTER TABLE users ADD COLUMN is_temp_password BOOLEAN DEFAULT FALSE AFTER password
      `);
      console.log('Added is_temp_password column to users table');
    } catch (alterError) {
      // Column might already exist, ignore error
      console.log('is_temp_password column might already exist in users table');
    }

    // Create default admin user
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    await db.execute(`
      INSERT IGNORE INTO users (name, email, password, address, role) 
      VALUES (?, ?, ?, ?, ?)
    `, [
      'System Administrator',
      'admin@storerating.com',
      hashedPassword,
      'System Administrator Address',
      'admin'
    ]);

    // Create sample store owner
    const storeOwnerPassword = await bcrypt.hash('StoreOwner123!', 10);
    await db.execute(`
      INSERT IGNORE INTO users (name, email, password, address, role) 
      VALUES (?, ?, ?, ?, ?)
    `, [
      'John Smith Store Owner Manager',
      'storeowner@example.com',
      storeOwnerPassword,
      '123 Business Street, Commerce City, State 12345',
      'store_owner'
    ]);

    // Create sample stores one by one to ensure they're created
    const sampleStores = [
      {
        name: 'TechWorld Electronics Store',
        email: 'contact@techworld.com',
        address: '456 Technology Avenue, Silicon Valley, CA 94000'
      },
      {
        name: 'Fashion Forward Boutique',
        email: 'info@fashionforward.com',
        address: '789 Style Boulevard, Fashion District, NY 10001'
      },
      {
        name: 'Gourmet Food Market & Deli',
        email: 'hello@gourmetfood.com',
        address: '321 Culinary Lane, Foodie Town, TX 75001'
      },
      {
        name: 'BookWorm Literary Corner',
        email: 'books@bookworm.com',
        address: '654 Reading Road, Library City, MA 02101'
      }
    ];

    for (const store of sampleStores) {
      try {
        await db.execute(`
          INSERT IGNORE INTO stores (name, email, address) 
          VALUES (?, ?, ?)
        `, [store.name, store.email, store.address]);
        console.log(`Created store: ${store.name}`);
      } catch (storeError) {
        console.error(`Error creating store ${store.name}:`, storeError);
      }
    }

    // Verify stores were created
    const [storeCount] = await db.execute('SELECT COUNT(*) as count FROM stores');
    console.log(`Total stores in database: ${storeCount[0].count}`);

    console.log('Database initialized successfully with sample data');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

module.exports = initDatabase;