const axios = require('axios');

// Using Yahoo Finance API (free, no key required)
const getCurrentPrice = async (symbol) => {
  try {
    const response = await axios.get(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`,
      { timeout: 10000 }
    );

    if (response.data.chart.result && response.data.chart.result[0]) {
      const result = response.data.chart.result[0];
      const meta = result.meta;
      return {
        symbol: meta.symbol,
        price: meta.regularMarketPrice,
        currency: meta.currency,
        exchange: meta.exchangeName,
        change: meta.regularMarketPrice - meta.previousClose,
        changePercent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100,
      };
    }
    throw new Error('No data available');
  } catch (error) {
    console.error(`Error fetching current price for ${symbol}:`, error.message);
    throw new Error(`Failed to fetch price for ${symbol}: ${error.message}`);
  }
};

const getHistoricalData = async (symbol, period = '1mo') => {
  try {
    // Map period to range
    const rangeMap = {
      '1mo': '1mo',
      '3mo': '3mo',
      '6mo': '6mo',
      '1y': '1y',
      '2y': '2y',
      '5y': '5y',
    };
    
    const range = rangeMap[period] || '1mo';
    const interval = period === '1mo' ? '1d' : period === '3mo' ? '1d' : '1wk';

    const response = await axios.get(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=${interval}&range=${range}`,
      { timeout: 15000 }
    );

    if (response.data.chart.result && response.data.chart.result[0]) {
      const result = response.data.chart.result[0];
      const timestamps = result.timestamp;
      const quotes = result.indicators.quote[0];
      
      const data = timestamps.map((timestamp, index) => ({
        date: new Date(timestamp * 1000).toISOString().split('T')[0],
        timestamp: timestamp * 1000,
        open: quotes.open[index],
        high: quotes.high[index],
        low: quotes.low[index],
        close: quotes.close[index],
        volume: quotes.volume[index],
      })).filter(item => item.close !== null && item.close !== undefined);

      return {
        symbol: result.meta.symbol,
        currency: result.meta.currency,
        data,
      };
    }
    throw new Error('No historical data available');
  } catch (error) {
    console.error(`Error fetching historical data for ${symbol}:`, error.message);
    throw new Error(`Failed to fetch historical data for ${symbol}: ${error.message}`);
  }
};

const getMultipleCurrentPrices = async (symbols) => {
  try {
    const prices = await Promise.all(
      symbols.map(symbol => getCurrentPrice(symbol).catch(err => ({ symbol, error: err.message })))
    );
    return prices;
  } catch (error) {
    console.error('Error fetching multiple prices:', error);
    throw error;
  }
};

module.exports = {
  getCurrentPrice,
  getHistoricalData,
  getMultipleCurrentPrices,
};
