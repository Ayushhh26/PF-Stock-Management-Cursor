import { useState } from 'react';
import { strategiesAPI } from '../services/api';
import PriceChart from '../components/PriceChart';
import RSIChart from '../components/RSIChart';

const Strategy = () => {
  const [symbol, setSymbol] = useState('');
  const [strategyType, setStrategyType] = useState('SMA');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [period, setPeriod] = useState('3mo');

  // SMA parameters
  const [shortPeriod, setShortPeriod] = useState(20);
  const [longPeriod, setLongPeriod] = useState(50);

  // RSI parameters
  const [rsiPeriod, setRsiPeriod] = useState(14);
  const [oversold, setOversold] = useState(30);
  const [overbought, setOverbought] = useState(70);

  const handleRunStrategy = async (e) => {
    e.preventDefault();
    if (!symbol) {
      setError('Please enter a stock symbol');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      let response;
      if (strategyType === 'SMA') {
        response = await strategiesAPI.runSMA(
          symbol.toUpperCase(),
          shortPeriod,
          longPeriod,
          period
        );
      } else {
        response = await strategiesAPI.runRSI(
          symbol.toUpperCase(),
          rsiPeriod,
          oversold,
          overbought,
          period
        );
      }

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to run strategy. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getSignalColor = (signal) => {
    switch (signal) {
      case 'BUY':
        return 'signal-buy';
      case 'SELL':
        return 'signal-sell';
      default:
        return 'signal-hold';
    }
  };

  return (
    <div className="strategy">
      <h1>Strategy Analysis</h1>

      <div className="strategy-form-card">
        <form onSubmit={handleRunStrategy}>
          <div className="form-row">
            <div className="form-group">
              <label>Stock Symbol</label>
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                placeholder="e.g., AAPL, MSFT, GOOGL"
                required
              />
            </div>

            <div className="form-group">
              <label>Time Period</label>
              <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                <option value="1mo">1 Month</option>
                <option value="3mo">3 Months</option>
                <option value="6mo">6 Months</option>
                <option value="1y">1 Year</option>
                <option value="2y">2 Years</option>
              </select>
            </div>

            <div className="form-group">
              <label>Strategy</label>
              <select
                value={strategyType}
                onChange={(e) => setStrategyType(e.target.value)}
              >
                <option value="SMA">Simple Moving Average (SMA)</option>
                <option value="RSI">Relative Strength Index (RSI)</option>
              </select>
            </div>
          </div>

          {strategyType === 'SMA' && (
            <div className="form-row">
              <div className="form-group">
                <label>Short Period</label>
                <input
                  type="number"
                  value={shortPeriod}
                  onChange={(e) => setShortPeriod(parseInt(e.target.value))}
                  min="1"
                  max="200"
                  required
                />
              </div>
              <div className="form-group">
                <label>Long Period</label>
                <input
                  type="number"
                  value={longPeriod}
                  onChange={(e) => setLongPeriod(parseInt(e.target.value))}
                  min="1"
                  max="200"
                  required
                />
              </div>
            </div>
          )}

          {strategyType === 'RSI' && (
            <div className="form-row">
              <div className="form-group">
                <label>RSI Period</label>
                <input
                  type="number"
                  value={rsiPeriod}
                  onChange={(e) => setRsiPeriod(parseInt(e.target.value))}
                  min="2"
                  max="50"
                  required
                />
              </div>
              <div className="form-group">
                <label>Oversold Level</label>
                <input
                  type="number"
                  value={oversold}
                  onChange={(e) => setOversold(parseInt(e.target.value))}
                  min="0"
                  max="50"
                  required
                />
              </div>
              <div className="form-group">
                <label>Overbought Level</label>
                <input
                  type="number"
                  value={overbought}
                  onChange={(e) => setOverbought(parseInt(e.target.value))}
                  min="50"
                  max="100"
                  required
                />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Analyzing...' : 'Run Strategy'}
          </button>
        </form>
      </div>

      {error && <div className="error-message">{error}</div>}

      {result && (
        <div className="strategy-results">
          <div className={`signal-card ${getSignalColor(result.signal)}`}>
            <div className="signal-header">
              <h2>Signal: {result.signal}</h2>
              <span className="signal-badge">{result.signal}</span>
            </div>
            <div className="signal-details">
              <p>
                <strong>Symbol:</strong> {result.symbol}
              </p>
              <p>
                <strong>Strategy:</strong> {result.strategy}
              </p>
              <p>
                <strong>Signal Date:</strong>{' '}
                {new Date(result.signalDate).toLocaleDateString()}
              </p>
              <p className="explanation">
                <strong>Explanation:</strong> {result.explanation}
              </p>
            </div>
          </div>

          <div className="charts-container">
            {result.strategy === 'SMA' ? (
              <>
                <PriceChart
                  data={result.data}
                  smaShort={result.data.map((d) => d.shortSMA)}
                  smaLong={result.data.map((d) => d.longSMA)}
                  symbol={result.symbol}
                />
                <div className="chart-legend">
                  <div className="legend-item">
                    <span className="legend-color" style={{ background: '#ff9800' }}></span>
                    <span>SMA Short ({shortPeriod})</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color" style={{ background: '#2196f3' }}></span>
                    <span>SMA Long ({longPeriod})</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <PriceChart data={result.data} symbol={result.symbol} />
                <RSIChart
                  data={result.data}
                  rsi={result.data.map((d) => d.rsi)}
                  symbol={result.symbol}
                />
                <div className="chart-legend">
                  <div className="legend-item">
                    <span className="legend-color" style={{ background: '#9c27b0' }}></span>
                    <span>RSI ({rsiPeriod})</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color" style={{ background: '#ef5350' }}></span>
                    <span>Overbought ({overbought})</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color" style={{ background: '#26a69a' }}></span>
                    <span>Oversold ({oversold})</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Strategy;
