# Quick Start Guide

## Prerequisites
1. MySQL 8.0+ installed and running
2. Python 3.11+ installed
3. Node.js 18+ installed

## Step-by-Step Setup

### 1. Database Setup
```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE slotswapper;
EXIT;
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment (Windows)
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env

# Edit .env and update DATABASE_URL with your MySQL credentials
# DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/slotswapper

# Initialize database tables
python init_db.py

# Run backend server
python main.py
```

Backend will be running at: http://localhost:8000
API docs: http://localhost:8000/docs

### 3. Frontend Setup (in a new terminal)
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Run frontend server
npm run dev
```

Frontend will be running at: http://localhost:5173

## Test the Application

1. Open browser to http://localhost:5173
2. Click "Sign up" and create a new account
3. Login with your credentials
4. Create some events in Dashboard
5. Mark an event as "Swappable"
6. Open another browser (or incognito) and create another user
7. Create events for the second user and mark some as swappable
8. Go to Marketplace and request a swap
9. Switch back to first user and go to Requests
10. Accept the swap request
11. Check Dashboard - events should be swapped!

## Troubleshooting

### Backend Issues
- **Database connection error**: Check MySQL is running and credentials in .env are correct
- **Module not found**: Make sure virtual environment is activated and dependencies installed
- **Port 8000 already in use**: Change port in main.py

### Frontend Issues
- **npm install fails**: Try deleting node_modules and package-lock.json, then run npm install again
- **Connection refused to API**: Make sure backend is running on port 8000
- **Blank page**: Check browser console for errors

## Docker Alternative

If you have Docker installed, you can run everything with:
```bash
docker-compose up --build
```

This will start:
- MySQL on port 3306
- Backend on port 8000
- Frontend on port 5173
