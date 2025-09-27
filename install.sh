#!/bin/bash

echo "🌟 Installing Store Review System..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

print_success "Node.js $(node -v) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

print_success "npm $(npm -v) detected"

# Install backend dependencies
print_status "Installing backend dependencies..."
if npm install; then
    print_success "Backend dependencies installed"
else
    print_error "Failed to install backend dependencies"
    exit 1
fi

# Install frontend dependencies
print_status "Installing frontend dependencies..."
if cd client && npm install; then
    print_success "Frontend dependencies installed"
    cd ..
else
    print_error "Failed to install frontend dependencies"
    exit 1
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    print_warning ".env file not found. Creating from template..."
    cat > .env << EOL
# Database Configuration (Aiven MySQL Cloud)
DB_HOST=storemyratings-lordgamer-88d5.l.aivencloud.com
DB_PORT=20371
DB_USER=avnadmin
DB_PASSWORD=your_database_password_here
DB_NAME=defaultdb

# Security
JWT_SECRET=your_jwt_secret_key_here_change_in_production

# Server
PORT=5000
EOL
    print_success ".env file created with default configuration"
else
    print_success ".env file already exists"
fi

# Create logs directory
if [ ! -d "logs" ]; then
    mkdir logs
    print_success "Logs directory created"
fi

# Make start script executable
if [ -f "start.sh" ]; then
    chmod +x start.sh
    print_success "Start script made executable"
fi

echo ""
print_success "Installation complete! 🎉"
echo ""
echo -e "${BLUE}📋 Next Steps:${NC}"
echo "1. Start the backend server:"
echo -e "   ${YELLOW}npm run dev${NC}"
echo ""
echo "2. In a new terminal, start the frontend:"
echo -e "   ${YELLOW}cd client && npm start${NC}"
echo ""
echo "3. Or use the quick start script:"
echo -e "   ${YELLOW}./start.sh${NC}"
echo ""
echo -e "${BLUE}🌐 Access URLs:${NC}"
echo -e "   Frontend: ${GREEN}http://localhost:3000${NC}"
echo -e "   Backend:  ${GREEN}http://localhost:5000${NC}"
echo ""
echo -e "${BLUE}🔑 Demo Accounts:${NC}"
echo -e "   Admin:        ${GREEN}admin@storerating.com${NC} / ${GREEN}Admin123!${NC}"
echo -e "   Store Owner:  ${GREEN}storeowner@example.com${NC} / ${GREEN}StoreOwner123!${NC}"
echo ""
echo -e "${BLUE}📚 Documentation:${NC}"
echo -e "   API Docs:     ${GREEN}docs/API.md${NC}"
echo -e "   Deployment:   ${GREEN}docs/DEPLOYMENT.md${NC}"
echo -e "   Contributing: ${GREEN}CONTRIBUTING.md${NC}"
echo ""
print_success "Happy coding! 🚀"