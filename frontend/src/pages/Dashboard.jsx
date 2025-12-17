import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { portfolioAPI } from '../services/api';

const Dashboard = () => {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalValue, setTotalValue] = useState(0);
  const [totalProfitLoss, setTotalProfitLoss] = useState(0);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const response = await portfolioAPI.getHoldings();
      setHoldings(response.data.holdings || []);
      setTotalValue(response.data.totalValue || 0);
      setTotalProfitLoss(response.data.totalProfitLoss || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-container">Loading portfolio...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Portfolio Value</h3>
          <p className="stat-value">${totalValue.toFixed(2)}</p>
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
        <div className="stat-card">
          <h3>Holdings</h3>
          <p className="stat-value">{holdings.length}</p>
        </div>
      </div>

      <div className="quick-actions">
        <Link to="/portfolio" className="action-btn">
          View Portfolio →
        </Link>
        <Link to="/strategy" className="action-btn">
          Analyze Strategies →
        </Link>
      </div>

      {holdings.length > 0 ? (
        <div className="recent-holdings">
          <h2>Your Holdings</h2>
          <div className="holdings-table">
            <table>
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Quantity</th>
                  <th>Avg Buy Price</th>
                  <th>Current Price</th>
                  <th>P/L</th>
                  <th>P/L %</th>
                </tr>
              </thead>
              <tbody>
                {holdings.slice(0, 5).map((holding) => (
                  <tr key={holding.id}>
                    <td className="symbol">{holding.symbol}</td>
                    <td>{holding.quantity}</td>
                    <td>${holding.averageBuyPrice.toFixed(2)}</td>
                    <td>
                      {holding.error
                        ? 'Error'
                        : `$${holding.currentPrice?.toFixed(2) || 'N/A'}`}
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {holdings.length > 5 && (
            <Link to="/portfolio" className="view-all-link">
              View all holdings →
            </Link>
          )}
        </div>
      ) : (
        <div className="empty-state">
          <p>You don't have any holdings yet.</p>
          <Link to="/portfolio" className="btn btn-primary">
            Start Building Your Portfolio
          </Link>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
