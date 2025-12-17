/**
 * Calculate Simple Moving Average (SMA)
 */
const calculateSMA = (data, period) => {
  const sma = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      sma.push(null);
    } else {
      const sum = data.slice(i - period + 1, i + 1).reduce((acc, val) => acc + val, 0);
      sma.push(sum / period);
    }
  }
  return sma;
};

/**
 * Calculate Relative Strength Index (RSI)
 */
const calculateRSI = (prices, period = 14) => {
  const rsi = [];
  const gains = [];
  const losses = [];

  // Calculate price changes
  for (let i = 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  // Calculate initial average gain and loss
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  // First RSI value
  for (let i = 0; i < period; i++) {
    rsi.push(null);
  }

  // Calculate RSI for remaining periods
  for (let i = period; i < prices.length; i++) {
    if (avgLoss === 0) {
      rsi.push(100);
    } else {
      const rs = avgGain / avgLoss;
      const rsiValue = 100 - (100 / (1 + rs));
      rsi.push(rsiValue);
    }

    // Update averages using Wilder's smoothing
    if (i < prices.length - 1) {
      avgGain = (avgGain * (period - 1) + gains[i]) / period;
      avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
    }
  }

  return rsi;
};

/**
 * SMA Strategy: Generate buy/sell/hold signals based on SMA crossover
 */
const smaStrategy = (historicalData, shortPeriod = 20, longPeriod = 50) => {
  const closes = historicalData.map(d => d.close);
  const shortSMA = calculateSMA(closes, shortPeriod);
  const longSMA = calculateSMA(closes, longPeriod);

  // Find the latest valid crossover point
  let signal = 'HOLD';
  let signalDate = historicalData[historicalData.length - 1].date;
  let explanation = 'No crossover detected';

  for (let i = Math.max(shortPeriod, longPeriod); i < closes.length; i++) {
    const prevShort = shortSMA[i - 1];
    const prevLong = longSMA[i - 1];
    const currShort = shortSMA[i];
    const currLong = longSMA[i];

    if (prevShort !== null && prevLong !== null && currShort !== null && currLong !== null) {
      // Golden cross: short SMA crosses above long SMA
      if (prevShort <= prevLong && currShort > currLong) {
        signal = 'BUY';
        signalDate = historicalData[i].date;
        explanation = `Short-term SMA (${shortPeriod}) crossed above long-term SMA (${longPeriod}) - bullish signal`;
        break;
      }
      // Death cross: short SMA crosses below long SMA
      if (prevShort >= prevLong && currShort < currLong) {
        signal = 'SELL';
        signalDate = historicalData[i].date;
        explanation = `Short-term SMA (${shortPeriod}) crossed below long-term SMA (${longPeriod}) - bearish signal`;
        break;
      }
    }
  }

  // If no crossover, check current position
  if (signal === 'HOLD' && shortSMA[shortSMA.length - 1] !== null && longSMA[longSMA.length - 1] !== null) {
    const latestShort = shortSMA[shortSMA.length - 1];
    const latestLong = longSMA[longSMA.length - 1];
    if (latestShort > latestLong) {
      explanation = `Short-term SMA (${latestShort.toFixed(2)}) is above long-term SMA (${latestLong.toFixed(2)}) - maintain position`;
    } else {
      explanation = `Short-term SMA (${latestShort.toFixed(2)}) is below long-term SMA (${latestLong.toFixed(2)}) - wait for signal`;
    }
  }

  return {
    signal,
    signalDate,
    explanation,
    shortSMA,
    longSMA,
  };
};

/**
 * RSI Strategy: Generate buy/sell/hold signals based on RSI levels
 */
const rsiStrategy = (historicalData, period = 14, oversold = 30, overbought = 70) => {
  const closes = historicalData.map(d => d.close);
  const rsi = calculateRSI(closes, period);

  // Find the latest RSI value
  const latestRSI = rsi[rsi.length - 1];
  const latestDate = historicalData[historicalData.length - 1].date;

  let signal = 'HOLD';
  let explanation = 'RSI is in neutral zone';

  if (latestRSI !== null && latestRSI !== undefined) {
    if (latestRSI < oversold) {
      signal = 'BUY';
      explanation = `RSI is ${latestRSI.toFixed(2)} (below ${oversold}) - oversold condition, potential buying opportunity`;
    } else if (latestRSI > overbought) {
      signal = 'SELL';
      explanation = `RSI is ${latestRSI.toFixed(2)} (above ${overbought}) - overbought condition, potential selling opportunity`;
    } else {
      explanation = `RSI is ${latestRSI.toFixed(2)} - in neutral zone between ${oversold} and ${overbought}`;
    }
  }

  return {
    signal,
    signalDate: latestDate,
    explanation,
    rsi,
  };
};

module.exports = {
  calculateSMA,
  calculateRSI,
  smaStrategy,
  rsiStrategy,
};
