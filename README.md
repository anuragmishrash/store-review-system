# 🌟 Store Review System

A comprehensive full-stack web application that allows users to submit ratings and reviews for stores. Built with modern technologies and featuring role-based access control, beautiful UI, and comprehensive store management capabilities.

![Store Review System](https://img.shields.io/badge/Version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)
![React](https://img.shields.io/badge/React-18+-blue.svg)
![MySQL](https://img.shields.io/badge/MySQL-8+-orange.svg)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Demo Accounts](#-demo-accounts)
- [Installation](#-installation)
- [Environment Setup](#-environment-setup)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [User Roles & Permissions](#-user-roles--permissions)
- [Database Schema](#-database-schema)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

### 🎨 **Modern UI/UX Design**
- Attractive 3D effects and animations
- Glass morphism design elements
- Gradient backgrounds and floating shapes
- Professional and eye-catching interface
- Fully responsive design for all devices

### 👥 **Role-Based Access Control**
- **System Administrator**: Complete system management
- **Normal Users**: Store browsing and rating
- **Store Owners**: Store analytics and customer feedback

### ⭐ **Advanced Rating System**
- Interactive 5-star rating system
- Written reviews and notes (up to 500 characters)
- Edit existing ratings and reviews
- Real-time rating calculations
- Rating history with timestamps

### 🔐 **Security Features**
- JWT token authentication
- Password hashing with bcrypt
- Role-based route protection
- Temporary password system with mandatory changes
- Input validation and sanitization

### 📊 **Analytics & Management**
- Admin dashboard with system statistics
- Store owner analytics with customer feedback
- Advanced filtering and sorting
- Search functionality
- Export capabilities

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database (Aiven Cloud)
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **express-validator** - Input validation

### Frontend
- **React.js** - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **CSS3** - Styling with modern features
- **Context API** - State management

### Database
- **MySQL 8+** - Relational database
- **Aiven Cloud** - Database hosting
- **SSL** - Secure connections

## 🎭 Demo Accounts

| Role | Email | Password | Description |
|------|-------|----------|-------------|
| **Admin** | `admin@storerating.com` | `Admin123!` | Full system access |
| **Store Owner** | `storeowner@example.com` | `StoreOwner123!` | Store analytics access |
| **Normal User** | Register via signup | - | Rating and review access |

## 🚀 Installation

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Git for version control

### 1. Clone the Repository
```bash
git clone https://github.com/anuragmishrash/store-review-system.git
cd store-review-system
```

### 2. Install Dependencies

#### Backend Dependencies
```bash
npm install
```

#### Frontend Dependencies
```bash
cd client
npm install
cd ..
```

### 3. Quick Setup (Recommended)
```bash
# Run the installation script
./install.bat  # Windows
# or
chmod +x install.sh && ./install.sh  # Linux/Mac
```

## ⚙️ Environment Setup

### 1. Environment Variables
The `.env` file is pre-configured with Aiven MySQL credentials:

```env
# Database Configuration
DB_HOST=storemyratings-lordgamer-88d5.l.aivencloud.com
DB_PORT=20371
DB_USER=avnadmin
DB_PASSWORD=your_database_password_here
DB_NAME=defaultdb

# Security
JWT_SECRET=your_jwt_secret_key_here_change_in_production

# Server
PORT=5000
```

### 2. Database Setup
The application automatically:
- Creates required tables on first run
- Sets up sample data
- Creates default admin account
- Configures proper relationships and constraints

## 🏃‍♂️ Running the Application

### Option 1: Quick Start
```bash
# Start both backend and frontend
./start.bat  # Windows
# or
chmod +x start.sh && ./start.sh  # Linux/Mac
```

### Option 2: Manual Start

#### Start Backend Server
```bash
npm run dev
# Server runs on http://localhost:5000
```

#### Start Frontend (New Terminal)
```bash
cd client
npm start
# React app runs on http://localhost:3000
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Login**: Use demo accounts or register new users

## 📚 API Documentation

### Authentication Endpoints
```
POST /api/auth/register          # User registration
POST /api/auth/login             # User login
PUT  /api/auth/update-password   # Update password
POST /api/auth/reset-password-request  # Password reset
```

### Admin Endpoints
```
GET  /api/admin/dashboard        # System statistics
GET  /api/admin/users           # Get all users
POST /api/admin/users           # Create new user
GET  /api/admin/stores          # Get all stores
POST /api/admin/stores          # Create new store
POST /api/admin/stores/:id/create-owner    # Create store owner
POST /api/admin/stores/:id/reset-owner-password  # Reset owner password
```

### Store Endpoints
```
GET  /api/stores                # Get all stores (for users)
GET  /api/stores/my-store       # Get store owner's store
POST /api/stores/:id/rating     # Submit/update rating
GET  /api/stores/:id/ratings    # Get store ratings
```

### Request/Response Examples

#### User Registration
```javascript
// POST /api/auth/register
{
  "name": "John Doe Customer User Manager",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "address": "123 Main Street, City, State",
  "role": "user"
}
```

#### Submit Rating
```javascript
// POST /api/stores/1/rating
{
  "rating": 5,
  "note": "Excellent service and great products!"
}
```

## 👤 User Roles & Permissions

### System Administrator
- ✅ Create and manage users (all roles)
- ✅ Create and manage stores
- ✅ View system analytics and statistics
- ✅ Reset user passwords
- ✅ Access all system features
- ✅ Filter and sort all data

### Normal User
- ✅ Register and login
- ✅ Browse all stores
- ✅ Search stores by name and address
- ✅ Submit ratings (1-5 stars)
- ✅ Write detailed reviews (up to 500 chars)
- ✅ Edit existing ratings and reviews
- ✅ Update account password
- ❌ Access admin features

### Store Owner
- ✅ Login to dedicated dashboard
- ✅ View store analytics
- ✅ See customer ratings and reviews
- ✅ Monitor average store rating
- ✅ Update account password
- ❌ Rate other stores
- ❌ Access admin features

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  is_temp_password BOOLEAN DEFAULT FALSE,
  address TEXT,
  role ENUM('admin', 'user', 'store_owner') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Stores Table
```sql
CREATE TABLE stores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  address TEXT,
  owner_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);
```

### Ratings Table
```sql
CREATE TABLE ratings (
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
);
```

## 📁 Project Structure

```
store-review-system/
├── 📁 client/                    # React frontend
│   ├── 📁 public/               # Static files
│   ├── 📁 src/
│   │   ├── 📁 components/       # React components
│   │   │   ├── 📁 Admin/        # Admin dashboard components
│   │   │   ├── 📁 Auth/         # Authentication components
│   │   │   ├── 📁 User/         # User dashboard components
│   │   │   └── 📁 StoreOwner/   # Store owner components
│   │   ├── 📁 contexts/         # React contexts
│   │   ├── 📁 utils/            # Utility functions
│   │   ├── App.js               # Main app component
│   │   └── index.js             # Entry point
│   └── package.json             # Frontend dependencies
├── 📁 config/                   # Configuration files
│   ├── database.js              # Database connection
│   └── initDatabase.js          # Database initialization
├── 📁 middleware/               # Express middleware
│   ├── auth.js                  # Authentication middleware
│   └── validation.js            # Input validation
├── 📁 routes/                   # API routes
│   ├── admin.js                 # Admin endpoints
│   ├── auth.js                  # Authentication endpoints
│   └── stores.js                # Store endpoints
├── 📁 docs/                     # Documentation
├── .env                         # Environment variables
├── .gitignore                   # Git ignore rules
├── server.js                    # Express server
├── package.json                 # Backend dependencies
└── README.md                    # Project documentation
```

## 🔒 Security Considerations

### Authentication & Authorization
- JWT tokens with expiration
- Role-based access control
- Protected routes and API endpoints
- Password strength requirements

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration

### Password Security
- bcrypt hashing with salt rounds
- Temporary password system
- Mandatory password changes
- Password complexity requirements

## 🚀 Deployment

### Production Environment Variables
```env
NODE_ENV=production
JWT_SECRET=your_super_secure_jwt_secret_here
DB_HOST=your_production_db_host
DB_USER=your_production_db_user
DB_PASSWORD=your_production_db_password
```

### Build for Production
```bash
# Build React app
cd client
npm run build

# Start production server
cd ..
npm start
```

### Deployment Platforms
- **Heroku**: Easy deployment with Git integration
- **Vercel**: Frontend deployment with serverless functions
- **DigitalOcean**: Full-stack deployment with droplets
- **AWS**: Scalable cloud deployment

## 🧪 Testing

### Run Tests
```bash
# Backend tests
npm test

# Frontend tests
cd client
npm test
```

### Test Coverage
- Unit tests for utility functions
- Integration tests for API endpoints
- Component tests for React components
- End-to-end tests for user workflows

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Follow existing code style and conventions
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

### Code Style
- Use ESLint and Prettier for consistent formatting
- Follow React best practices
- Use meaningful variable and function names
- Add comments for complex logic

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Aiven** for cloud database hosting
- **React** team for the amazing frontend framework
- **Express.js** community for the robust backend framework
- **MySQL** for reliable database management

## 📞 Support

If you encounter any issues or have questions:

1. **Check the documentation** in the `/docs` folder
2. **Search existing issues** on GitHub
3. **Create a new issue** with detailed information
4. **Contact the maintainers** via email

## 🔄 Changelog

### Version 1.0.0 (Current)
- ✅ Initial release
- ✅ Complete authentication system
- ✅ Role-based access control
- ✅ Store management and rating system
- ✅ Modern UI with responsive design
- ✅ Comprehensive documentation

---

**Made with ❤️ by [Anurag Mishra](https://github.com/anuragmishrash)**

⭐ **Star this repository if you found it helpful!**