# 📚 API Documentation

This document provides comprehensive information about the Store Review System API endpoints.

## 🔗 Base URL
```
http://localhost:5000/api
```

## 🔐 Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

## 📋 Response Format

All API responses follow this standard format:

### Success Response
```json
{
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response
```json
{
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🔑 Authentication Endpoints

### Register User
Register a new user account.

```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe Customer User Manager",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "address": "123 Main Street, City, State",
  "role": "user"
}
```

**Validation Rules:**
- `name`: 20-60 characters
- `email`: Valid email format
- `password`: 8-16 characters, 1 uppercase, 1 special character
- `address`: Max 400 characters (optional)
- `role`: "user" or "store_owner"

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe Customer User Manager",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Login User
Authenticate user and receive JWT token.

```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe Customer User Manager",
    "email": "john@example.com",
    "role": "user",
    "mustChangePassword": false
  }
}
```

### Update Password
Update user password (requires authentication).

```http
PUT /auth/update-password
```

**Headers:**
```http
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!"
}
```

**Response:**
```json
{
  "message": "Password updated successfully"
}
```

### Reset Password Request
Request password reset for store owners.

```http
POST /auth/reset-password-request
```

**Request Body:**
```json
{
  "email": "storeowner@example.com"
}
```

**Response:**
```json
{
  "message": "Temporary password generated successfully",
  "tempPassword": "TempPass123!",
  "instructions": "Please use this temporary password to log in and change it immediately."
}
```

## 👑 Admin Endpoints

All admin endpoints require authentication and admin role.

### Get Dashboard Statistics
Get system overview statistics.

```http
GET /admin/dashboard
```

**Headers:**
```http
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "totalUsers": 150,
  "totalStores": 25,
  "totalRatings": 342
}
```

### Create User
Create a new user account (admin only).

```http
POST /admin/users
```

**Headers:**
```http
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "name": "Jane Smith Store Owner Manager",
  "email": "jane@example.com",
  "tempPassword": "TempPass123!",
  "address": "456 Business Ave, City, State",
  "role": "store_owner"
}
```

**Response:**
```json
{
  "message": "User created successfully with temporary password",
  "user": {
    "id": 2,
    "name": "Jane Smith Store Owner Manager",
    "email": "jane@example.com",
    "address": "456 Business Ave, City, State",
    "role": "store_owner",
    "tempPassword": "TempPass123!"
  },
  "instructions": "User must change password on first login"
}
```

### Get All Users
Retrieve all users with filtering and sorting.

```http
GET /admin/users?name=john&role=user&sortBy=name&sortOrder=ASC
```

**Query Parameters:**
- `name`: Filter by name (partial match)
- `email`: Filter by email (partial match)
- `address`: Filter by address (partial match)
- `role`: Filter by role (exact match)
- `sortBy`: Sort field (name, email, role, created_at)
- `sortOrder`: Sort direction (ASC, DESC)

**Response:**
```json
[
  {
    "id": 1,
    "name": "John Doe Customer User Manager",
    "email": "john@example.com",
    "address": "123 Main Street, City, State",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
]
```

### Create Store
Create a new store with optional owner account.

```http
POST /admin/stores
```

**Request Body:**
```json
{
  "name": "Amazing Electronics Store",
  "email": "contact@amazing.com",
  "address": "789 Commerce St, Business District",
  "createOwnerAccount": true,
  "ownerName": "Store Owner Manager Person Name",
  "ownerEmail": "owner@amazing.com"
}
```

**Response:**
```json
{
  "message": "Store and owner account created successfully",
  "store": {
    "id": 1,
    "name": "Amazing Electronics Store",
    "email": "contact@amazing.com",
    "address": "789 Commerce St, Business District",
    "ownerId": 3
  },
  "owner": {
    "id": 3,
    "name": "Store Owner Manager Person Name",
    "email": "owner@amazing.com",
    "tempPassword": "AutoGen123!"
  },
  "instructions": "Please provide the temporary password to the store owner. They should change it on first login."
}
```

### Get All Stores
Retrieve all stores with ratings and owner information.

```http
GET /admin/stores?name=electronics&sortBy=rating&sortOrder=DESC
```

**Query Parameters:**
- `name`: Filter by store name (partial match)
- `email`: Filter by store email (partial match)
- `address`: Filter by address (partial match)
- `sortBy`: Sort field (name, email, rating, created_at)
- `sortOrder`: Sort direction (ASC, DESC)

**Response:**
```json
[
  {
    "id": 1,
    "name": "Amazing Electronics Store",
    "email": "contact@amazing.com",
    "address": "789 Commerce St, Business District",
    "owner_id": 3,
    "rating": 4.5,
    "owner_name": "Store Owner Manager Person Name",
    "owner_email": "owner@amazing.com",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
]
```

### Create Store Owner Account
Create owner account for existing store.

```http
POST /admin/stores/:storeId/create-owner
```

**Request Body:**
```json
{
  "ownerName": "New Store Owner Manager Person",
  "ownerEmail": "newowner@store.com",
  "tempPassword": "TempPass123!"
}
```

**Response:**
```json
{
  "message": "Store owner account created successfully",
  "owner": {
    "id": 4,
    "name": "New Store Owner Manager Person",
    "email": "newowner@store.com",
    "tempPassword": "TempPass123!"
  },
  "instructions": "Please provide the temporary password to the store owner. They should change it on first login."
}
```

### Reset Store Owner Password
Reset password for store owner.

```http
POST /admin/stores/:storeId/reset-owner-password
```

**Response:**
```json
{
  "message": "Store owner password reset successfully",
  "owner": {
    "name": "Store Owner Manager Person Name",
    "email": "owner@amazing.com",
    "tempPassword": "NewTemp123!"
  },
  "instructions": "Please provide the new temporary password to the store owner."
}
```

## 🏪 Store Endpoints

### Get All Stores (User View)
Get all stores with ratings for normal users.

```http
GET /stores?name=electronics&address=downtown&sortBy=averageRating&sortOrder=DESC
```

**Headers:**
```http
Authorization: Bearer <user-token>
```

**Query Parameters:**
- `name`: Filter by store name (partial match)
- `address`: Filter by address (partial match)
- `sortBy`: Sort field (name, address, averageRating)
- `sortOrder`: Sort direction (ASC, DESC)

**Response:**
```json
[
  {
    "id": 1,
    "name": "Amazing Electronics Store",
    "address": "789 Commerce St, Business District",
    "email": "contact@amazing.com",
    "averageRating": 4.5,
    "userRating": 5,
    "userNote": "Great service and products!",
    "userRatingDate": "2024-01-15T10:30:00.000Z"
  }
]
```

### Get Store Owner's Store
Get store data for authenticated store owner.

```http
GET /stores/my-store
```

**Headers:**
```http
Authorization: Bearer <store-owner-token>
```

**Response:**
```json
{
  "store": {
    "id": 1,
    "name": "Amazing Electronics Store",
    "email": "contact@amazing.com",
    "address": "789 Commerce St, Business District"
  },
  "ratings": [
    {
      "rating": 5,
      "note": "Excellent service and great products!",
      "created_at": "2024-01-15T10:30:00.000Z",
      "userName": "John Doe Customer User Manager",
      "userEmail": "john@example.com"
    }
  ],
  "averageRating": 4.5
}
```

### Submit/Update Rating
Submit or update a rating for a store.

```http
POST /stores/:storeId/rating
```

**Headers:**
```http
Authorization: Bearer <user-token>
```

**Request Body:**
```json
{
  "rating": 5,
  "note": "Excellent service and great products!"
}
```

**Validation Rules:**
- `rating`: Integer between 1 and 5 (required)
- `note`: Max 500 characters (optional)

**Response:**
```json
{
  "message": "Rating submitted successfully"
}
```

### Get Store Ratings
Get all ratings for a specific store (store owners and admins only).

```http
GET /stores/:storeId/ratings
```

**Headers:**
```http
Authorization: Bearer <store-owner-or-admin-token>
```

**Response:**
```json
{
  "ratings": [
    {
      "rating": 5,
      "note": "Excellent service!",
      "created_at": "2024-01-15T10:30:00.000Z",
      "userName": "John Doe Customer User Manager",
      "userEmail": "john@example.com"
    }
  ],
  "averageRating": 4.5
}
```

## 📊 HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid request data |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 422 | Unprocessable Entity - Validation failed |
| 500 | Internal Server Error - Server error |

## 🔒 Error Codes

| Code | Description |
|------|-------------|
| AUTH_001 | Invalid credentials |
| AUTH_002 | Token expired |
| AUTH_003 | Insufficient permissions |
| VALID_001 | Validation failed |
| VALID_002 | Required field missing |
| VALID_003 | Invalid format |
| STORE_001 | Store not found |
| STORE_002 | Store already exists |
| USER_001 | User not found |
| USER_002 | User already exists |
| RATING_001 | Invalid rating value |

## 🧪 Testing Examples

### Using cURL

#### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User Customer Manager Person",
    "email": "test@example.com",
    "password": "TestPass123!",
    "address": "123 Test Street",
    "role": "user"
  }'
```

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

#### Submit Rating
```bash
curl -X POST http://localhost:5000/api/stores/1/rating \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "rating": 5,
    "note": "Amazing store with great service!"
  }'
```

### Using JavaScript (Axios)

```javascript
// Register user
const registerResponse = await axios.post('/api/auth/register', {
  name: 'Test User Customer Manager Person',
  email: 'test@example.com',
  password: 'TestPass123!',
  address: '123 Test Street',
  role: 'user'
});

// Login
const loginResponse = await axios.post('/api/auth/login', {
  email: 'test@example.com',
  password: 'TestPass123!'
});

const token = loginResponse.data.token;

// Submit rating
const ratingResponse = await axios.post('/api/stores/1/rating', {
  rating: 5,
  note: 'Amazing store with great service!'
}, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

## 📝 Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **Authentication endpoints**: 5 requests per minute per IP
- **General endpoints**: 100 requests per minute per user
- **Admin endpoints**: 200 requests per minute per admin

Rate limit headers are included in responses:
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## 🔄 Pagination

For endpoints that return lists, pagination is supported:

```http
GET /admin/users?page=1&limit=10&sortBy=name&sortOrder=ASC
```

**Response includes pagination metadata:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "pages": 15,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## 🔍 Filtering and Searching

Most list endpoints support filtering and searching:

### Text Search
```http
GET /stores?search=electronics
```

### Multiple Filters
```http
GET /admin/users?role=user&name=john&email=gmail
```

### Date Range Filtering
```http
GET /admin/stores?createdAfter=2024-01-01&createdBefore=2024-12-31
```

## 📈 API Versioning

The API uses URL versioning:
- Current version: `v1` (default)
- Future versions: `v2`, `v3`, etc.

```http
GET /api/v1/stores
GET /api/v2/stores  # Future version
```

## 🛡️ Security Headers

All API responses include security headers:
```http
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## 📞 Support

For API support and questions:
- Create an issue on GitHub
- Check the troubleshooting guide in `/docs/TROUBLESHOOTING.md`
- Review the FAQ in `/docs/FAQ.md`