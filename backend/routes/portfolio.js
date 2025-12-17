const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const auth = require('../middleware/auth');
const stockService = require('../services/stockService');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get portfolio holdings with current prices
router.get('/holdings', async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all holdings
    const holdingsResult = await db.query(
      'SELECT * FROM portfolio_holdings WHERE user_id = $1 ORDER BY symbol',
      [userId]
    );

    const holdings = holdingsResult.rows;

    if (holdings.length === 0) {
      return res.json({ holdings: [], totalValue: 0, totalProfitLoss: 0 });
    }

    // Get current prices for all symbols
    const symbols = holdings.map(h => h.symbol);
    const pricesData = await stockService.getMultipleCurrentPrices(symbols);

    // Combine holdings with current prices
    const holdingsWithPrices = holdings.map((holding, index) => {
      const priceData = pricesData[index];
      const currentPrice = priceData.error ? null : priceData.price;
      const quantity = parseInt(holding.quantity);
      const avgBuyPrice = parseFloat(holding.average_buy_price);
      const marketValue = currentPrice ? currentPrice * quantity : null;
      const profitLoss = currentPrice ? (currentPrice - avgBuyPrice) * quantity : null;
      const profitLossPercent = currentPrice ? ((currentPrice - avgBuyPrice) / avgBuyPrice) * 100 : null;

      return {
        id: holding.id,
        symbol: holding.symbol,
        quantity,
        averageBuyPrice: avgBuyPrice,
        currentPrice,
        marketValue,
        profitLoss,
        profitLossPercent,
        error: priceData.error || null,
      };
    });

    const totalValue = holdingsWithPrices.reduce((sum, h) => sum + (h.marketValue || 0), 0);
    const totalCost = holdingsWithPrices.reduce((sum, h) => sum + (h.averageBuyPrice * h.quantity), 0);
    const totalProfitLoss = totalValue - totalCost;

    res.json({
      holdings: holdingsWithPrices,
      totalValue,
      totalCost,
      totalProfitLoss,
      totalProfitLossPercent: totalCost > 0 ? (totalProfitLoss / totalCost) * 100 : 0,
    });
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    res.status(500).json({ message: 'Error fetching portfolio', error: error.message });
  }
});

// Add stock to portfolio (buy)
router.post(
  '/buy',
  [
    body('symbol').trim().isLength({ min: 1, max: 10 }).withMessage('Symbol is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.user.id;
      const { symbol, quantity, price } = req.body;
      const upperSymbol = symbol.toUpperCase();

      // Start transaction
      await db.query('BEGIN');

      try {
        // Check if holding exists
        const existingHolding = await db.query(
          'SELECT * FROM portfolio_holdings WHERE user_id = $1 AND symbol = $2',
          [userId, upperSymbol]
        );

        if (existingHolding.rows.length > 0) {
          // Update existing holding (calculate new average)
          const oldHolding = existingHolding.rows[0];
          const oldQuantity = parseInt(oldHolding.quantity);
          const oldAvgPrice = parseFloat(oldHolding.average_buy_price);
          const newQuantity = oldQuantity + quantity;
          const newAvgPrice = ((oldQuantity * oldAvgPrice) + (quantity * price)) / newQuantity;

          await db.query(
            'UPDATE portfolio_holdings SET quantity = $1, average_buy_price = $2 WHERE id = $3',
            [newQuantity, newAvgPrice, oldHolding.id]
          );
        } else {
          // Create new holding
          await db.query(
            'INSERT INTO portfolio_holdings (user_id, symbol, quantity, average_buy_price) VALUES ($1, $2, $3, $4)',
            [userId, upperSymbol, quantity, price]
          );
        }

        // Record transaction
        await db.query(
          'INSERT INTO transactions (user_id, symbol, type, quantity, price) VALUES ($1, $2, $3, $4, $5)',
          [userId, upperSymbol, 'BUY', quantity, price]
        );

        await db.query('COMMIT');

        res.status(201).json({ message: 'Stock purchased successfully' });
      } catch (error) {
        await db.query('ROLLBACK');
        throw error;
      }
    } catch (error) {
      console.error('Error buying stock:', error);
      res.status(500).json({ message: 'Error processing purchase', error: error.message });
    }
  }
);

// Sell stock
router.post(
  '/sell',
  [
    body('symbol').trim().isLength({ min: 1, max: 10 }).withMessage('Symbol is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.user.id;
      const { symbol, quantity, price } = req.body;
      const upperSymbol = symbol.toUpperCase();

      // Start transaction
      await db.query('BEGIN');

      try {
        // Check if holding exists
        const holdingResult = await db.query(
          'SELECT * FROM portfolio_holdings WHERE user_id = $1 AND symbol = $2',
          [userId, upperSymbol]
        );

        if (holdingResult.rows.length === 0) {
          await db.query('ROLLBACK');
          return res.status(400).json({ message: 'You do not own this stock' });
        }

        const holding = holdingResult.rows[0];
        const currentQuantity = parseInt(holding.quantity);

        if (currentQuantity < quantity) {
          await db.query('ROLLBACK');
          return res.status(400).json({ message: 'Insufficient shares to sell' });
        }

        // Update or delete holding
        if (currentQuantity === quantity) {
          // Remove holding completely
          await db.query('DELETE FROM portfolio_holdings WHERE id = $1', [holding.id]);
        } else {
          // Reduce quantity (keep same average buy price)
          await db.query(
            'UPDATE portfolio_holdings SET quantity = $1 WHERE id = $2',
            [currentQuantity - quantity, holding.id]
          );
        }

        // Record transaction
        await db.query(
          'INSERT INTO transactions (user_id, symbol, type, quantity, price) VALUES ($1, $2, $3, $4, $5)',
          [userId, upperSymbol, 'SELL', quantity, price]
        );

        await db.query('COMMIT');

        res.json({ message: 'Stock sold successfully' });
      } catch (error) {
        await db.query('ROLLBACK');
        throw error;
      }
    } catch (error) {
      console.error('Error selling stock:', error);
      res.status(500).json({ message: 'Error processing sale', error: error.message });
    }
  }
);

// Get transaction history
router.get('/transactions', async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 50;

    const result = await db.query(
      'SELECT * FROM transactions WHERE user_id = $1 ORDER BY transaction_date DESC LIMIT $2',
      [userId, limit]
    );

    res.json({ transactions: result.rows });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ message: 'Error fetching transactions', error: error.message });
  }
});

module.exports = router;
