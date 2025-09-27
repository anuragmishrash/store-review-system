#!/bin/bash

echo "🚀 Starting Store Review System..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    print_warning "Backend dependencies not found. Running installation..."
    npm install
fi

if [ ! -d "client/node_modules" ]; then
    print_warning "Frontend dependencies not found. Running installation..."
    cd client && npm install && cd ..
fi

# Function to check if port is available
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 1
    else
        return 0
    fi
}

# Check if ports are available
if ! check_port 5000; then
    print_warning "Port 5000 is already in use. Backend server might already be running."
    echo "You can check running processes with: lsof -i :5000"
fi

if ! check_port 3000; then
    print_warning "Port 3000 is already in use. Frontend might already be running."
    echo "You can check running processes with: lsof -i :3000"
fi

print_info "Starting backend server on port 5000..."
# Start backend server in background
npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

print_info "Starting frontend server on port 3000..."
# Start frontend server in background
cd client && npm start &
FRONTEND_PID=$!
cd ..

# Wait a moment for frontend to start
sleep 5

echo ""
print_success "Both servers are starting up!"
echo ""
echo -e "${BLUE}🌐 Access URLs:${NC}"
echo -e "   Frontend: ${GREEN}http://localhost:3000${NC}"
echo -e "   Backend:  ${GREEN}http://localhost:5000${NC}"
echo ""
echo -e "${BLUE}🔑 Demo Accounts:${NC}"
echo -e "   Admin:        ${GREEN}admin@storerating.com${NC} / ${GREEN}Admin123!${NC}"
echo -e "   Store Owner:  ${GREEN}storeowner@example.com${NC} / ${GREEN}StoreOwner123!${NC}"
echo ""
echo -e "${BLUE}📊 Process IDs:${NC}"
echo -e "   Backend PID:  ${YELLOW}$BACKEND_PID${NC}"
echo -e "   Frontend PID: ${YELLOW}$FRONTEND_PID${NC}"
echo ""
echo -e "${BLUE}🛑 To stop the servers:${NC}"
echo -e "   Kill backend:  ${YELLOW}kill $BACKEND_PID${NC}"
echo -e "   Kill frontend: ${YELLOW}kill $FRONTEND_PID${NC}"
echo -e "   Kill both:     ${YELLOW}kill $BACKEND_PID $FRONTEND_PID${NC}"
echo ""
echo -e "${BLUE}📝 Logs:${NC}"
echo -e "   Backend logs:  ${YELLOW}tail -f logs/combined.log${NC}"
echo -e "   Error logs:    ${YELLOW}tail -f logs/err.log${NC}"
echo ""
print_success "Servers are running! Press Ctrl+C to stop both servers."

# Function to cleanup on exit
cleanup() {
    echo ""
    print_info "Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    print_success "Servers stopped. Goodbye! 👋"
    exit 0
}

# Trap Ctrl+C and cleanup
trap cleanup SIGINT SIGTERM

# Wait for user to stop
wait