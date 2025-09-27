# 🔧 Troubleshooting Guide

This guide helps you resolve common issues with the Store Review System.

## 🚨 Common Issues

### 1. Database Connection Issues

#### Symptoms
- "Error connecting to database"
- "ECONNREFUSED" errors
- "SSL connection error"

#### Solutions
```bash
# Check database connectivity
mysql -h storemyratings-lordgamer-88d5.l.aivencloud.com -P 20371 -u avnadmin -p

# Verify SSL connection
mysql -h storemyratings-lordgamer-88d5.l.aivencloud.com -P 20371 -u avnadmin -p --ssl-mode=REQUIRED

# Test connection from Node.js
node -e "
const mysql = require('mysql2');
const connection = mysql.createConnection({
  host: 'storemyratings-lordgamer-88d5.l.aivencloud.com',
  port: 20371,
  user: 'avnadmin',
  password: 'your_database_password_here',
  database: 'defaultdb',
  ssl: { rejectUnauthorized: false }
});
connection.connect(err => {
  if (err) console.error('Connection failed:', err);
  else console.log('Connection successful!');
  connection.end();
});
"
```

### 2. Port Already in Use

#### Symptoms
- "EADDRINUSE: address already in use :::5000"
- "Port 3000 is already in use"

#### Solutions
```bash
# Find process using port 5000
lsof -i :5000  # Linux/Mac
netstat -ano | findstr :5000  # Windows

# Kill process using port
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows

# Use different port
PORT=5001 npm run dev
```

### 3. JWT Token Issues

#### Symptoms
- "Token is not valid"
- "No token, authorization denied"
- Automatic logout

#### Solutions
```bash
# Check JWT_SECRET in .env
cat .env | grep JWT_SECRET

# Clear browser storage
# In browser console:
localStorage.clear();
sessionStorage.clear();

# Generate new JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Frontend Build Issues

#### Symptoms
- "Module not found" errors
- Build fails with dependency issues
- Blank page after deployment

#### Solutions
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules client/node_modules
npm install
cd client && npm install

# Clear React build cache
cd client
rm -rf build
npm run build

# Check for missing dependencies
npm audit
npm audit fix
```

### 5. CORS Issues

#### Symptoms
- "Access to fetch blocked by CORS policy"
- "Cross-origin request blocked"

#### Solutions
```javascript
// Update server.js CORS configuration
const cors = require('cors');

app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com', 'https://www.yourdomain.com']
    : ['http://localhost:3000'],
  credentials: true
}));
```

### 6. Password Validation Issues

#### Symptoms
- "Password must contain at least one uppercase letter"
- "Password must be between 8 and 16 characters"

#### Solutions
```javascript
// Valid password examples:
"SecurePass123!"  // ✅ Valid
"MyPassword1@"    // ✅ Valid
"StoreOwner123!"  // ✅ Valid

// Invalid examples:
"password"        // ❌ No uppercase, no special char
"PASSWORD123"     // ❌ No special character
"Pass1!"          // ❌ Too short
"VeryLongPassword123!" // ❌ Too long (>16 chars)
```

### 7. Rating System Issues

#### Symptoms
- Stars not clickable
- Ratings not saving
- "Rating must be between 1 and 5" error

#### Solutions
```javascript
// Check if user is authenticated
console.log('Current user:', localStorage.getItem('user'));

// Verify rating data
console.log('Rating submission:', { storeId, rating, note });

// Check API response
fetch('/api/stores/1/rating', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  },
  body: JSON.stringify({ rating: 5, note: 'Test review' })
})
.then(response => response.json())
.then(data => console.log('Rating response:', data));
```

## 🔍 Debugging Steps

### 1. Check Server Logs
```bash
# Backend logs
npm run dev  # Check console output

# PM2 logs (if using PM2)
pm2 logs

# Docker logs (if using Docker)
docker-compose logs -f
```

### 2. Check Browser Console
1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Look for error messages
4. Check Network tab for failed requests

### 3. Database Debugging
```sql
-- Check if tables exist
SHOW TABLES;

-- Check table structure
DESCRIBE users;
DESCRIBE stores;
DESCRIBE ratings;

-- Check data
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM stores;
SELECT COUNT(*) FROM ratings;

-- Check specific user
SELECT * FROM users WHERE email = 'your-email@example.com';
```

### 4. API Testing
```bash
# Test API endpoints directly
curl -X GET http://localhost:5000/api/stores/test

# Test with authentication
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🛠️ Development Issues

### 1. Hot Reload Not Working

#### Solutions
```bash
# Restart development server
npm run dev

# Clear cache and restart
rm -rf node_modules/.cache
npm run dev

# Check file watchers (Linux)
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### 2. ESLint/Prettier Conflicts

#### Solutions
```bash
# Install ESLint and Prettier
npm install --save-dev eslint prettier eslint-config-prettier

# Create .eslintrc.js
echo 'module.exports = {
  extends: ["react-app", "prettier"],
  rules: {
    "no-unused-vars": "warn",
    "no-console": "off"
  }
};' > .eslintrc.js

# Format code
npx prettier --write "src/**/*.{js,jsx,json,css,md}"
```

### 3. Package Version Conflicts

#### Solutions
```bash
# Check for outdated packages
npm outdated

# Update packages
npm update

# Fix security vulnerabilities
npm audit fix

# Clear package-lock and reinstall
rm package-lock.json
rm -rf node_modules
npm install
```

## 🔒 Security Issues

### 1. JWT Secret Not Set

#### Symptoms
- "JWT_SECRET is not defined"
- Authentication not working

#### Solutions
```bash
# Generate secure JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Update .env file
JWT_SECRET=your-generated-secret-here
```

### 2. Password Hashing Issues

#### Symptoms
- "Invalid credentials" with correct password
- Login not working

#### Solutions
```javascript
// Test password hashing
const bcrypt = require('bcryptjs');

// Hash password
const hash = bcrypt.hashSync('TestPass123!', 10);
console.log('Hash:', hash);

// Compare password
const isValid = bcrypt.compareSync('TestPass123!', hash);
console.log('Valid:', isValid);
```

## 📱 Mobile/Responsive Issues

### 1. Layout Breaking on Mobile

#### Solutions
```css
/* Add viewport meta tag */
<meta name="viewport" content="width=device-width, initial-scale=1.0">

/* Use flexible layouts */
.container {
  max-width: 100%;
  padding: 0 1rem;
}

/* Media queries */
@media (max-width: 768px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
```

### 2. Touch Events Not Working

#### Solutions
```css
/* Ensure proper touch targets */
button, .clickable {
  min-height: 44px;
  min-width: 44px;
  touch-action: manipulation;
}

/* Fix iOS touch delays */
* {
  -webkit-tap-highlight-color: transparent;
}
```

## 🚀 Performance Issues

### 1. Slow Database Queries

#### Solutions
```sql
-- Add indexes
CREATE INDEX idx_ratings_store_id ON ratings(store_id);
CREATE INDEX idx_ratings_user_id ON ratings(user_id);
CREATE INDEX idx_stores_owner_id ON stores(owner_id);

-- Analyze query performance
EXPLAIN SELECT * FROM stores 
LEFT JOIN ratings ON stores.id = ratings.store_id;
```

### 2. Large Bundle Size

#### Solutions
```bash
# Analyze bundle size
cd client
npm run build
npx webpack-bundle-analyzer build/static/js/*.js

# Code splitting
# Use React.lazy() for route-based splitting
const AdminDashboard = React.lazy(() => import('./components/Admin/AdminDashboard'));
```

## 📞 Getting Help

### 1. Check Documentation
- [API Documentation](API.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Contributing Guidelines](../CONTRIBUTING.md)

### 2. Search Existing Issues
- Check [GitHub Issues](https://github.com/anuragmishrash/store-review-system/issues)
- Look for similar problems and solutions

### 3. Create New Issue
If you can't find a solution, create a new issue with:
- Clear description of the problem
- Steps to reproduce
- Error messages and logs
- Environment details (OS, Node.js version, browser)
- Screenshots if applicable

### 4. Debug Information to Include

```bash
# System information
node --version
npm --version
git --version

# Package information
npm list --depth=0

# Environment variables (remove sensitive data)
cat .env | grep -v PASSWORD | grep -v SECRET

# Recent logs
tail -n 50 logs/combined.log
```

## 🔄 Reset Instructions

### Complete Reset
If all else fails, here's how to completely reset the application:

```bash
# 1. Stop all servers
pkill -f "node.*server.js"
pkill -f "react-scripts"

# 2. Clear all caches
npm cache clean --force
cd client && npm cache clean --force && cd ..

# 3. Remove dependencies
rm -rf node_modules client/node_modules
rm package-lock.json client/package-lock.json

# 4. Clear browser data
# In browser: Clear all site data for localhost:3000

# 5. Reinstall everything
npm install
cd client && npm install && cd ..

# 6. Reset database (if needed)
# Drop and recreate tables through admin panel or direct SQL

# 7. Restart servers
npm run dev  # Terminal 1
cd client && npm start  # Terminal 2
```

## 📈 Performance Monitoring

### Monitor Application Health
```bash
# Check memory usage
ps aux | grep node

# Monitor database connections
mysql -e "SHOW PROCESSLIST;"

# Check disk space
df -h

# Monitor logs
tail -f logs/combined.log | grep ERROR
```

### Performance Metrics
```javascript
// Add to server.js for monitoring
app.get('/metrics', (req, res) => {
  res.json({
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
    timestamp: new Date().toISOString()
  });
});
```

Remember: Most issues can be resolved by checking logs, verifying environment variables, and ensuring all dependencies are properly installed. 🔍