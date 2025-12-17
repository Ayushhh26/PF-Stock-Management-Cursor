# Quick Setup Guide

## Prerequisites

1. **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
2. **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)

## Step-by-Step Setup

### 1. Install PostgreSQL and Create Database

```bash
# On macOS (using Homebrew)
brew install postgresql
brew services start postgresql

# Create database
createdb portfolio_db

# Or using psql
psql postgres
CREATE DATABASE portfolio_db;
\q
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example and update values)
cp .env.example .env

# Edit .env with your database credentials:
# PORT=5000
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=portfolio_db
# DB_USER=postgres
# DB_PASSWORD=your_postgres_password
# JWT_SECRET=your-random-secret-key-here
# JWT_EXPIRE=7d

# Start the backend server (development mode with auto-reload)
npm run dev

# Or start in production mode
npm start
```

The backend server will start on `http://localhost:5000` and automatically create all necessary database tables.

### 3. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# (Optional) Create .env file if you want to customize API URL
# VITE_API_URL=http://localhost:5000/api

# Start the frontend development server
npm run dev
```

The frontend will start on `http://localhost:5173` (or another port if 5173 is in use).

### 4. Access the Application

Open your browser and navigate to: `http://localhost:5173`

## First Steps

1. **Register a new account** - Click "Register" and create your account
2. **Login** - Use your credentials to log in
3. **Add stocks to portfolio** - Go to Portfolio page and click "Buy Stock"
4. **Analyze strategies** - Go to Strategy Analysis page and run SMA or RSI strategies
5. **Change password** - Go to Settings page to update your password

## Troubleshooting

### Backend Issues

- **Database connection error**: Make sure PostgreSQL is running and your credentials in `.env` are correct
- **Port already in use**: Change the PORT in backend `.env` file
- **Module not found**: Run `npm install` again in the backend directory

### Frontend Issues

- **Cannot connect to API**: Check that backend is running on port 5000, or update `VITE_API_URL` in frontend `.env`
- **Port conflict**: Vite will automatically use the next available port

### Stock Data Issues

- **Price fetch fails**: The Yahoo Finance API might be rate-limited. Try again after a few seconds
- **Symbol not found**: Make sure you're using the correct stock symbol (e.g., AAPL, MSFT, GOOGL)

## Development Tips

- Backend runs with nodemon in dev mode (auto-reloads on file changes)
- Frontend runs with Vite's hot module replacement (HMR) for instant updates
- Check browser console for frontend errors
- Check backend terminal for API errors

## Production Build

To build for production:

```bash
# Frontend
cd frontend
npm run build
# Output will be in frontend/dist/

# Backend
cd backend
npm start
```

Make sure to set proper environment variables in production!
