const express = require('express');
const stockService = require('../services/stockService');

const router = express.Router();

// Get current price for a symbol
router.get('/price/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const priceData = await stockService.getCurrentPrice(symbol.toUpperCase());
    res.json(priceData);
  } catch (error) {
    console.error('Error fetching stock price:', error);
    res.status(500).json({ message: error.message || 'Error fetching stock price' });
  }
});

// Get historical data for a symbol
router.get('/history/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const period = req.query.period || '1mo';
    
    const historicalData = await stockService.getHistoricalData(symbol.toUpperCase(), period);
    res.json(historicalData);
  } catch (error) {
    console.error('Error fetching historical data:', error);
    res.status(500).json({ message: error.message || 'Error fetching historical data' });
  }
});

module.exports = router;
