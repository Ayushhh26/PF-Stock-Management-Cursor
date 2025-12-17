import { useState, useEffect } from 'react';
import { portfolioAPI, stocksAPI } from '../services/api';

const Portfolio = () => {
  const [holdings, setHoldings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sellModal, setSellModal] = useState(null);
  const [sellQuantity, setSellQuantity] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [selling, setSelling] = useState(false);
  const [buyModal, setBuyModal] = useState(false);
  const [buySymbol, setBuySymbol] = useState('');
  const [buyQuantity, setBuyQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [fetchingPrice, setFetchingPrice] = useState(false);

  useEffect(() => {
    fetchPortfolio();
    fetchTransactions();
  }, []);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const response = await portfolioAPI.getHoldings();
      setHoldings(response.data.holdings || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await portfolioAPI.getTransactions(20);
      setTransactions(response.data.transactions || []);
    } catch (err) {
      console.error('Failed to load transactions:', err);
    }
  };

  const handleFetchPrice = async () => {
    if (!buySymbol) return;
    setFetchingPrice(true);
    try {
      const response = await stocksAPI.getCurrentPrice(buySymbol);
      setBuyPrice(response.data.price.toFixed(2));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch price');
      setBuyPrice('');
    } finally {
      setFetchingPrice(false);
    }
  };

  const handleBuy = async (e) => {
    e.preventDefault();
    if (!buySymbol || !buyQuantity || !buyPrice) return;

    try {
      await portfolioAPI.buyStock(
        buySymbol,
        parseInt(buyQuantity),
        parseFloat(buyPrice)
      );
      setBuyModal(false);
      setBuySymbol('');
      setBuyQuantity('');
      setBuyPrice('');
      fetchPortfolio();
      fetchTransactions();
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to buy stock');
    }
  };

  const handleSell = async (e) => {
    e.preventDefault();
    if (!sellModal || !sellQuantity || !sellPrice) return;

    setSelling(true);
    try {
      await portfolioAPI.sellStock(
        sellModal.symbol,
        parseInt(sellQuantity),
        parseFloat(sellPrice)
      );
      setSellModal(null);
      setSellQuantity('');
      setSellPrice('');
      fetchPortfolio();
      fetchTransactions();
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sell stock');
    } finally {
      setSelling(false);
    }
  };

  const openSellModal = (holding) => {
    setSellModal(holding);
    setSellQuantity('');
    setSellPrice(holding.currentPrice?.toFixed(2) || '');
  };

  if (loading) {
    return <div className="loading-container">Loading portfolio...</div>;
  }

  const totalValue = holdings.reduce(
    (sum, h) => sum + (h.marketValue || 0),
    0
  );
  const totalCost = holdings.reduce(
    (sum, h) => sum + h.averageBuyPrice * h.quantity,
    0
  );
  const totalProfitLoss = totalValue - totalCost;

  return (
    <div className="portfolio">
      <div className="portfolio-header">
        <h1>Portfolio</h1>
        <button onClick={() => setBuyModal(true)} className="btn btn-primary">
          + Buy Stock
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="portfolio-stats">
        <div className="stat-card">
          <h3>Total Value</h3>
          <p className="stat-value">${totalValue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <h3>Total Cost</h3>
          <p className="stat-value">${totalCost.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <h3>Total P/L</h3>
          <p
            className={`stat-value ${
              totalProfitLoss >= 0 ? 'positive' : 'negative'
            }`}
          >
            ${totalProfitLoss >= 0 ? '+' : ''}
            {totalProfitLoss.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="holdings-section">
        <h2>Holdings</h2>
        {holdings.length > 0 ? (
          <div className="holdings-table">
            <table>
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Quantity</th>
                  <th>Avg Buy Price</th>
                  <th>Current Price</th>
                  <th>Market Value</th>
                  <th>P/L</th>
                  <th>P/L %</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding) => (
                  <tr key={holding.id}>
                    <td className="symbol">{holding.symbol}</td>
                    <td>{holding.quantity}</td>
                    <td>${holding.averageBuyPrice.toFixed(2)}</td>
                    <td>
                      {holding.error
                        ? 'Error'
                        : `$${holding.currentPrice?.toFixed(2) || 'N/A'}`}
                    </td>
                    <td>
                      {holding.marketValue
                        ? `$${holding.marketValue.toFixed(2)}`
                        : 'N/A'}
                    </td>
                    <td
                      className={
                        holding.profitLoss >= 0 ? 'positive' : 'negative'
                      }
                    >
                      {holding.profitLoss !== null
                        ? `$${holding.profitLoss >= 0 ? '+' : ''}${holding.profitLoss.toFixed(2)}`
                        : 'N/A'}
                    </td>
                    <td
                      className={
                        holding.profitLossPercent >= 0 ? 'positive' : 'negative'
                      }
                    >
                      {holding.profitLossPercent !== null
                        ? `${holding.profitLossPercent >= 0 ? '+' : ''}${holding.profitLossPercent.toFixed(2)}%`
                        : 'N/A'}
                    </td>
                    <td>
                      <button
                        onClick={() => openSellModal(holding)}
                        className="btn btn-small btn-danger"
                        disabled={!holding.currentPrice}
                      >
                        Sell
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No holdings yet. Start by buying a stock!</p>
          </div>
        )}
      </div>

      <div className="transactions-section">
        <h2>Recent Transactions</h2>
        {transactions.length > 0 ? (
          <div className="transactions-table">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Symbol</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      {new Date(tx.transaction_date).toLocaleDateString()}
                    </td>
                    <td className="symbol">{tx.symbol}</td>
                    <td
                      className={
                        tx.type === 'BUY' ? 'transaction-buy' : 'transaction-sell'
                      }
                    >
                      {tx.type}
                    </td>
                    <td>{tx.quantity}</td>
                    <td>${parseFloat(tx.price).toFixed(2)}</td>
                    <td>${(tx.quantity * parseFloat(tx.price)).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No transactions yet.</p>
        )}
      </div>

      {/* Buy Modal */}
      {buyModal && (
        <div className="modal-overlay" onClick={() => setBuyModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Buy Stock</h2>
            <form onSubmit={handleBuy}>
              <div className="form-group">
                <label>Symbol</label>
                <input
                  type="text"
                  value={buySymbol}
                  onChange={(e) => setBuySymbol(e.target.value.toUpperCase())}
                  required
                  placeholder="e.g., AAPL"
                />
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  value={buyQuantity}
                  onChange={(e) => setBuyQuantity(e.target.value)}
                  required
                  min="1"
                  placeholder="Number of shares"
                />
              </div>
              <div className="form-group">
                <label>Price per Share</label>
                <div className="price-input-group">
                  <input
                    type="number"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    required
                    min="0.01"
                    step="0.01"
                    placeholder="Price"
                  />
                  <button
                    type="button"
                    onClick={handleFetchPrice}
                    disabled={fetchingPrice || !buySymbol}
                    className="btn btn-small"
                  >
                    {fetchingPrice ? 'Fetching...' : 'Fetch Price'}
                  </button>
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => {
                    setBuyModal(false);
                    setBuySymbol('');
                    setBuyQuantity('');
                    setBuyPrice('');
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Buy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sell Modal */}
      {sellModal && (
        <div
          className="modal-overlay"
          onClick={() => setSellModal(null)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Sell {sellModal.symbol}</h2>
            <form onSubmit={handleSell}>
              <div className="form-group">
                <label>Available Quantity</label>
                <input
                  type="text"
                  value={sellModal.quantity}
                  disabled
                  className="disabled-input"
                />
              </div>
              <div className="form-group">
                <label>Quantity to Sell</label>
                <input
                  type="number"
                  value={sellQuantity}
                  onChange={(e) => setSellQuantity(e.target.value)}
                  required
                  min="1"
                  max={sellModal.quantity}
                  placeholder="Number of shares"
                />
              </div>
              <div className="form-group">
                <label>Price per Share</label>
                <input
                  type="number"
                  value={sellPrice}
                  onChange={(e) => setSellPrice(e.target.value)}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="Price"
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setSellModal(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={selling}
                  className="btn btn-danger"
                >
                  {selling ? 'Selling...' : 'Sell'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Portfolio;
