
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
  AreaChart,
} from "recharts";
import "./App.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const DEFAULT_COMMODITY_ID = 3;
const DEFAULT_FROM_DATE = "2025-08-23";
const DEFAULT_TO_DATE = "2025-08-31";

const formatNumber = (value) =>
  Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

function App() {
  const [commodities, setCommodities] = useState([]);
  const [commodityId, setCommodityId] = useState(
    String(DEFAULT_COMMODITY_ID)
  );

  const [fromDate, setFromDate] = useState(DEFAULT_FROM_DATE);
  const [toDate, setToDate] = useState(DEFAULT_TO_DATE);

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [commodityError, setCommodityError] = useState("");
  const [message, setMessage] = useState("");

  const selectedCommodity = commodities.find(
    (item) => String(item.id) === commodityId
  );

  // Load all available commodities from the backend
  const fetchCommodities = useCallback(async () => {
    try {
      setCommodityError("");

      const response = await axios.get(
        `${API_URL}/api/commodities`
      );

      // Actual backend response: { commodities: [...] }
      const list = response.data?.commodities || [];

      if (!Array.isArray(list)) {
        throw new Error("Invalid commodity response");
      }

      setCommodities(list);

      // Keep Rice selected initially if available.
      // Otherwise select the first available commodity.
      if (
        list.length > 0 &&
        !list.some((item) => String(item.id) === commodityId)
      ) {
        const rice = list.find(
          (item) => Number(item.id) === DEFAULT_COMMODITY_ID
        );

        setCommodityId(String(rice?.id ?? list[0].id));
      }
    } catch (err) {
      console.error("Commodity loading error:", err);
      setCommodityError(
        "Unable to load commodities. Check whether the backend is running."
      );
    }
  }, [commodityId]);

  // Load saved analytics from the backend
  const fetchAnalytics = useCallback(async () => {
    if (!commodityId) return;

    if (!fromDate || !toDate) {
      setError("Please select both dates.");
      return;
    }

    if (fromDate > toDate) {
      setError("From date cannot be after To date.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await axios.get(
        `${API_URL}/api/analytics`,
        {
          params: {
            commodity_id: Number(commodityId),
            from_date: fromDate,
            to_date: toDate,
          },
        }
      );

      const result = response.data?.data;

      if (!result || !result.history?.length) {
        setAnalytics(null);
        setMessage("No saved price records");
        return;
      }

      setAnalytics(result);
    } catch (err) {
      console.error("Analytics loading error:", err);

      setAnalytics(null);

      if (err.response?.status === 404) {
        setMessage("No saved price records");
      } else if (!err.response) {
        setError(
          "Unable to load analytics. Check whether the backend is running."
        );
      } else {
        setError(
          err.response.data?.message ||
            "Unable to load market analytics."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [commodityId, fromDate, toDate]);

  // Initial page loading
  useEffect(() => {
    fetchCommodities();
  }, [fetchCommodities]);

  useEffect(() => {
    if (commodities.length > 0) {
      fetchAnalytics();
    }
  }, [commodities.length, fetchAnalytics]);

  // Fetch latest data from CEDA and save it in MongoDB
  const handleRefresh = async () => {
    if (!commodityId || !fromDate || !toDate) return;

    if (fromDate > toDate) {
      setError("From date cannot be after To date.");
      return;
    }

    try {
      setRefreshing(true);
      setError("");
      setMessage("");

      await axios.post(`${API_URL}/api/prices`, {
        commodity_id: Number(commodityId),
        state_id: 0,
        from_date: fromDate,
        to_date: toDate,
      });

      await fetchAnalytics();
    } catch (err) {
      console.error("Refresh error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to refresh data. Check the backend and CEDA API configuration."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // Apply selected filters
  const handleApplyFilters = () => {
    if (fromDate > toDate) {
      setError("From date cannot be after To date.");
      return;
    }

    fetchAnalytics();
  };

  const history = analytics?.history || [];

  const chartData = [...history]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((record) => ({
      ...record,
      displayDate: formatDate(record.date),
      modal_price: Number(record.modal_price),
    }));

  const recentRecords = [...history].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">↗</span>
          <span>
            Price<span className="brand-highlight">Pulse</span>
          </span>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <div className="sidebar-active">
            <span>▥</span>
            Market Overview
          </div>
        </div>

        <div className="sidebar-info">
          <span>⌁</span>
          <div>
            <strong>Market Intelligence</strong>
            <p>Understand prices. Make better decisions.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="page-header">
          <div>
            <p className="eyebrow">
              AGRICULTURAL MARKET INTELLIGENCE
            </p>
            <h1>Market Overview</h1>
            <p className="subtitle">
              Track commodity prices and understand market movements.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={handleRefresh}
            disabled={refreshing || loading}
          >
            ↻ {refreshing ? "Refreshing..." : "Refresh data"}
          </button>
        </header>

        {/* Filters */}
        <section className="filter-card">
          <h3>
            <span className="search-icon">⌕</span>
            Explore market data
          </h3>

          <div className="filter-grid">
            <div className="filter-field">
              <label>Select commodity</label>

              <select
                value={commodityId}
                onChange={(e) => {
                  setCommodityId(e.target.value);
                  setAnalytics(null);
                  setMessage("");
                }}
                disabled={commodities.length === 0}
              >
                {commodities.length === 0 && (
                  <option value="">Loading commodities...</option>
                )}

                {commodities.map((commodity) => (
                  <option
                    key={commodity.id}
                    value={String(commodity.id)}
                  >
                    {commodity.name} (ID {commodity.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label>From date</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>To date</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>

            <button
              className="apply-button"
              onClick={handleApplyFilters}
              disabled={loading || !commodityId}
            >
              ⌕ Apply filters
            </button>
          </div>

          {commodityError && (
            <p className="error-message">{commodityError}</p>
          )}

          {selectedCommodity && (
            <p className="initial-view">
              Selected commodity: {selectedCommodity.name} (ID{" "}
              {selectedCommodity.id})
            </p>
          )}
        </section>

        {error && (
          <div className="error-panel">
            {error}
          </div>
        )}

        {loading && (
          <div className="status-panel">
            Loading market analytics...
          </div>
        )}

        {!loading && message && (
          <div className="empty-panel">
            <h3>No saved price records</h3>
            <p>
              Try another commodity or date range, or fetch prices
              from the CEDA API first.
            </p>
          </div>
        )}

        {!loading && analytics && (
          <>
            {/* KPI Cards */}
            <section className="performance-section">
              <div className="section-heading">
                <div>
                  <h2>Price performance</h2>
                  <p>Summary of saved commodity price records</p>
                </div>

                <span className="record-count">
                  {analytics.totalRecords} records
                </span>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    Average modal price
                    <span className="stat-icon">▥</span>
                  </div>
                  <h2>
                    {formatNumber(analytics.averageModalPrice)}
                  </h2>
                  <p>Average across selected dates</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    Highest modal price
                    <span className="stat-icon">↗</span>
                  </div>
                  <h2>
                    {formatNumber(analytics.highestModalPrice)}
                  </h2>
                  <p>Highest recorded value</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    Lowest modal price
                    <span className="stat-icon">↘</span>
                  </div>
                  <h2>
                    {formatNumber(analytics.lowestModalPrice)}
                  </h2>
                  <p>Lowest recorded value</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    Price movement
                    <span className="stat-icon">⌁</span>
                  </div>
                  <h2
                    className={
                      Number(analytics.percentageChange) >= 0
                        ? "positive-value"
                        : "negative-value"
                    }
                  >
                    {Number(analytics.percentageChange) > 0 ? "+" : ""}
                    {Number(analytics.percentageChange).toFixed(2)}%
                  </h2>
                  <p>{analytics.trend} over selected period</p>
                </div>
              </div>
            </section>

            {/* Historical Chart */}
            <section className="chart-card">
              <div className="chart-heading">
                <div>
                  <h2>Historical price trend</h2>
                  <p>Daily modal price movement</p>
                </div>
                <span className="chart-legend">
                  <span className="legend-dot"></span>
                  Modal price
                </span>
              </div>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{
                      top: 15,
                      right: 20,
                      left: 10,
                      bottom: 5,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="priceGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#329b78"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="100%"
                          stopColor="#329b78"
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#edf0ef"
                    />

                    <XAxis
                      dataKey="displayDate"
                      tick={{ fill: "#87918f", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      tickFormatter={(value) =>
                        Number(value).toLocaleString("en-IN", {
                          maximumFractionDigits: 0,
                        })
                      }
                      tick={{ fill: "#87918f", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={75}
                      domain={["auto", "auto"]}
                    />

                    <Tooltip
                      formatter={(value) => [
                        formatNumber(value),
                        "Modal price",
                      ]}
                      labelFormatter={(label) => `Date: ${label}`}
                    />

                    <Area
                      type="monotone"
                      dataKey="modal_price"
                      stroke="#329b78"
                      strokeWidth={3}
                      fill="url(#priceGradient)"
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-footer">
                {fromDate} to {toDate}
              </div>
            </section>

            {/* Price Movement Insight */}
            <section className="insight-card">
              <div>
                <h3>Price movement insight</h3>
                <p>
                  The modal price changed by{" "}
                  <strong>
                    {Number(analytics.priceChange) > 0 ? "+" : ""}
                    {formatNumber(analytics.priceChange)}
                  </strong>{" "}
                  ({Number(analytics.percentageChange).toFixed(2)}%)
                  from the first to the last recorded date.
                </p>
              </div>

              <span
                className={`trend-badge ${
                  analytics.trend === "Increasing"
                    ? "trend-up"
                    : analytics.trend === "Decreasing"
                    ? "trend-down"
                    : "trend-stable"
                }`}
              >
                {analytics.trend}
              </span>
            </section>

            {/* Recent Records */}
            <section className="table-card">
              <div className="table-heading">
                <div>
                  <h2>Recent price records</h2>
                  <p>{analytics.totalRecords} days</p>
                </div>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Minimum</th>
                      <th>Modal</th>
                      <th>Maximum</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentRecords.map((record) => (
                      <tr
                        key={
                          record._id ||
                          `${record.date}-${record.modal_price}`
                        }
                      >
                        <td>{formatDate(record.date)}</td>
                        <td>{formatNumber(record.min_price)}</td>
                        <td className="modal-price">
                          {formatNumber(record.modal_price)}
                        </td>
                        <td>{formatNumber(record.max_price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <footer className="footer">
          PricePulse · Agricultural Market Intelligence
          <br />
          Data integration: CEDA Agmarknet API
        </footer>
      </main>
    </div>
  );
}

export default App;
