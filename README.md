# Portfolio Management System

A full-stack web application for managing stock portfolios, analyzing trading strategies, and visualizing market data. Built with React, Node.js, Express, and PostgreSQL.

## Features

### Authentication
- User registration and login
- Secure password hashing with bcrypt
- JWT-based authentication
- Password change functionality
- Protected routes

### Portfolio Management
- View portfolio holdings with real-time prices
- Buy stocks (add to portfolio)
- Sell stocks (with quantity validation)
- Transaction history
- Profit/loss calculations (P/L and P/L %)
- Portfolio statistics dashboard

### Stock Market Data
- Real-time stock prices via Yahoo Finance API
- Historical price data
- Support for multiple time periods (1mo, 3mo, 6mo, 1y, 2y)

### Trading Strategy Analysis
- **Simple Moving Average (SMA) Strategy**
  - Configurable short-term and long-term periods
  - Buy/Sell/Hold signals based on SMA crossovers
  - Visual representation on price charts

- **Relative Strength Index (RSI) Strategy**
  - Configurable RSI period (default: 14)
  - Customizable oversold/overbought levels
  - Buy/Sell/Hold signals based on RSI levels

### Data Visualization
- Interactive candlestick charts (TradingView-like)
- SMA overlays on price charts
- RSI indicator panels
- Zoom and pan functionality
- Time range selection
- Hover tooltips

## Tech Stack

### Backend
- Node.js
- Express.js
- PostgreSQL
- JWT for authentication
- bcryptjs for password hashing
- Yahoo Finance API for stock data

### Frontend
- React 19
- React Router for navigation
- Lightweight Charts for TradingView-like charts
- Axios for API calls
- Modern CSS with dark theme

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=portfolio_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRE=7d
```

4. Create the PostgreSQL database:
```sql
CREATE DATABASE portfolio_db;
```

5. Start the backend server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend will automatically create all necessary database tables on startup.

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional):
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` (or the port Vite assigns).

## Project Structure

```
PF-Stock-Management-Cursor/
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration and initialization
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── portfolio.js         # Portfolio management routes
│   │   ├── stocks.js            # Stock data routes
│   │   └── strategies.js        # Trading strategy routes
│   ├── services/
│   │   ├── stockService.js      # Stock API integration
│   │   └── strategyService.js   # Trading strategy calculations
│   ├── server.js                # Express server setup
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx       # Main layout with navigation
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── PriceChart.jsx   # Price chart component
│   │   │   └── RSIChart.jsx     # RSI indicator chart
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Portfolio.jsx
│   │   │   └── Strategy.jsx     # Strategy analysis page
│   │   ├── services/
│   │   │   └── api.js           # API service functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login
- `POST /api/auth/change-password` - Change password (protected)
- `GET /api/auth/me` - Get current user (protected)

### Portfolio
- `GET /api/portfolio/holdings` - Get portfolio holdings (protected)
- `POST /api/portfolio/buy` - Buy stock (protected)
- `POST /api/portfolio/sell` - Sell stock (protected)
- `GET /api/portfolio/transactions` - Get transaction history (protected)

### Stocks
- `GET /api/stocks/price/:symbol` - Get current price
- `GET /api/stocks/history/:symbol?period=1mo` - Get historical data

### Strategies
- `GET /api/strategies/sma/:symbol?shortPeriod=20&longPeriod=50&period=3mo` - Run SMA strategy (protected)
- `GET /api/strategies/rsi/:symbol?period=14&oversold=30&overbought=70&dataPeriod=3mo` - Run RSI strategy (protected)
- `GET /api/strategies/signals` - Get saved trading signals (protected)

## Usage Examples

### Adding a Stock to Portfolio
1. Go to Portfolio page
2. Click "Buy Stock"
3. Enter symbol (e.g., AAPL)
4. Enter quantity
5. Click "Fetch Price" or enter price manually
6. Click "Buy"

### Running a Trading Strategy
1. Go to Strategy Analysis page
2. Enter a stock symbol
3. Select a strategy (SMA or RSI)
4. Configure parameters
5. Select time period
6. Click "Run Strategy"
7. View signals and interactive charts

## Database Schema

### Users Table
- id (SERIAL PRIMARY KEY)
- username (VARCHAR, UNIQUE)
- email (VARCHAR, UNIQUE)
- password_hash (VARCHAR)
- created_at (TIMESTAMP)

### Portfolio Holdings Table
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER, FOREIGN KEY)
- symbol (VARCHAR)
- quantity (INTEGER)
- average_buy_price (DECIMAL)

### Transactions Table
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER, FOREIGN KEY)
- symbol (VARCHAR)
- type (BUY/SELL)
- quantity (INTEGER)
- price (DECIMAL)
- transaction_date (TIMESTAMP)

### Trading Signals Table
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER, FOREIGN KEY)
- symbol (VARCHAR)
- strategy_type (VARCHAR)
- signal (BUY/SELL/HOLD)
- explanation (TEXT)
- generated_at (TIMESTAMP)

## Notes

- The application uses Yahoo Finance API which is free and doesn't require an API key
- Stock prices are fetched in real-time but may have slight delays
- Historical data availability depends on the stock symbol and exchange
- Charts use Lightweight Charts library for professional trading chart visualization
- All sensitive routes are protected with JWT authentication

## Future Enhancements

- Additional trading strategies (MACD, Bollinger Bands, etc.)
- Portfolio performance analytics
- Watchlists
- Alerts and notifications
- Export portfolio data to CSV
- More chart indicators and drawing tools
- Mobile app support

## License

This project is open source and available for educational purposes.
