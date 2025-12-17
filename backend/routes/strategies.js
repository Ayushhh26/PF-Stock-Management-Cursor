const express = require('express');
const stockService = require('../services/stockService');
const strategyService = require('../services/strategyService');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Run SMA strategy on a symbol
router.get('/sma/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const shortPeriod = parseInt(req.query.shortPeriod) || 20;
    const longPeriod = parseInt(req.query.longPeriod) || 50;
    const period = req.query.period || '3mo';

    // Fetch historical data
    const historicalData = await stockService.getHistoricalData(symbol.toUpperCase(), period);
    
    if (!historicalData.data || historicalData.data.length < longPeriod) {
      return res.status(400).json({ 
        message: `Not enough historical data. Need at least ${longPeriod} data points.` 
      });
    }

    // Run SMA strategy
    const strategyResult = strategyService.smaStrategy(historicalData.data, shortPeriod, longPeriod);

    // Add historical data and SMAs to response
    const response = {
      symbol: historicalData.symbol,
      strategy: 'SMA',
      parameters: { shortPeriod, longPeriod },
      signal: strategyResult.signal,
      signalDate: strategyResult.signalDate,
      explanation: strategyResult.explanation,
      data: historicalData.data.map((item, index) => ({
        ...item,
        shortSMA: strategyResult.shortSMA[index],
        longSMA: strategyResult.longSMA[index],
      })),
    };

    // Optionally save signal to database
    const userId = req.user.id;
    await db.query(
      'INSERT INTO trading_signals (user_id, symbol, strategy_type, signal, explanation) VALUES ($1, $2, $3, $4, $5)',
      [userId, symbol.toUpperCase(), 'SMA', strategyResult.signal, strategyResult.explanation]
    );

    res.json(response);
  } catch (error) {
    console.error('Error running SMA strategy:', error);
    res.status(500).json({ message: error.message || 'Error running SMA strategy' });
  }
});

// Run RSI strategy on a symbol
router.get('/rsi/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const rsiPeriod = parseInt(req.query.period) || 14;
    const oversold = parseInt(req.query.oversold) || 30;
    const overbought = parseInt(req.query.overbought) || 70;
    const dataPeriod = req.query.dataPeriod || '3mo';

    // Fetch historical data
    const historicalData = await stockService.getHistoricalData(symbol.toUpperCase(), dataPeriod);
    
    if (!historicalData.data || historicalData.data.length < rsiPeriod + 1) {
      return res.status(400).json({ 
        message: `Not enough historical data. Need at least ${rsiPeriod + 1} data points.` 
      });
    }

    // Run RSI strategy
    const strategyResult = strategyService.rsiStrategy(historicalData.data, rsiPeriod, oversold, overbought);

    // Add historical data and RSI to response
    const response = {
      symbol: historicalData.symbol,
      strategy: 'RSI',
      parameters: { period: rsiPeriod, oversold, overbought },
      signal: strategyResult.signal,
      signalDate: strategyResult.signalDate,
      explanation: strategyResult.explanation,
      data: historicalData.data.map((item, index) => ({
        ...item,
        rsi: strategyResult.rsi[index],
      })),
    };

    // Optionally save signal to database
    const userId = req.user.id;
    await db.query(
      'INSERT INTO trading_signals (user_id, symbol, strategy_type, signal, explanation) VALUES ($1, $2, $3, $4, $5)',
      [userId, symbol.toUpperCase(), 'RSI', strategyResult.signal, strategyResult.explanation]
    );

    res.json(response);
  } catch (error) {
    console.error('Error running RSI strategy:', error);
    res.status(500).json({ message: error.message || 'Error running RSI strategy' });
  }
});

// Get saved trading signals
router.get('/signals', async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;

    const result = await db.query(
      'SELECT * FROM trading_signals WHERE user_id = $1 ORDER BY generated_at DESC LIMIT $2',
      [userId, limit]
    );

    res.json({ signals: result.rows });
  } catch (error) {
    console.error('Error fetching signals:', error);
    res.status(500).json({ message: 'Error fetching signals', error: error.message });
  }
});

module.exports = router;
