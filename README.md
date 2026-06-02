# RiskDash | Portfolio Stress Tester

![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-REST%20API-009688.svg)
![React](https://img.shields.io/badge/React-19-61DAFB.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-6.x-3178C6.svg)
![SQLite](https://img.shields.io/badge/SQLite-Analysis%20Audit%20Trail-003B57.svg)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF.svg)
![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)

A professional, full-stack portfolio stress testing dashboard for analyzing how Indian equities behave during historical market shock scenarios. RiskDash combines a Python financial analytics engine with a FastAPI backend, SQLite persistence, and a modern React + TypeScript frontend to surface drawdowns, EWMA volatility, cross-asset correlation, cumulative returns, and Sharpe ratios.

Designed within a dark institutional risk-analytics interface, this dashboard is built for portfolio review, market shock analysis, and stakeholder-ready financial reporting. The project emphasizes clean modular code, separation of concerns, and interpretable risk metrics rather than notebook-only analysis.

### Local Dashboard

```text
Frontend: http://localhost:5173
Backend API: http://localhost:8000
```

---

## Project Architecture

```mermaid
graph TD
    A[backend/data.py] -->|Adjusted close prices| B[backend/metrics.py]
    C[backend/scenarios.py] -->|Scenario date windows| D[backend/main.py - FastAPI API]
    B -->|Drawdown, volatility, correlation, Sharpe| D
    D -->|Persist run summaries| H[(SQLite: riskdash.sqlite3)]
    H -->|Recent run query| D
    D -->|JSON responses| E[frontend/src/api.ts]
    E --> F[frontend/src/App.tsx - React Dashboard]
    F --> G[Recharts + KPI Cards + SQL Audit Trail]
```

The application follows a strictly decoupled architecture:

- **`backend/data.py`**: Downloads and cleans adjusted equity price data using `yfinance`, ensuring stock splits and dividends do not create false return signals.
- **`backend/metrics.py`**: A pure financial analytics engine for daily returns, EWMA volatility, max drawdown, Sharpe ratio, and correlation analysis.
- **`backend/scenarios.py`**: Centralizes historical stress scenario definitions and filters datasets to selected market shock windows.
- **`backend/main.py`**: A FastAPI service that exposes the analytics engine through REST endpoints.
- **`backend/database.py`**: A SQLite layer that persists scenario run summaries and per-asset metrics for SQL-backed audit history.
- **`frontend/`**: A Vite + React + TypeScript dashboard using Recharts, Tailwind CSS, and Lucide icons for an interactive risk interface.

---

## Methodology & Risk Metrics

RiskDash uses portfolio analytics concepts that are common in asset management, risk reporting, and investment research:

- **Adjusted Close Price Ingestion**: Uses adjusted closing prices so corporate actions such as stock splits and dividends do not distort return calculations.
- **Daily Returns**: Converts raw prices into scale-free percentage returns, making stocks with different price levels comparable.
- **EWMA vs. Rolling Volatility**: Compares a responsive exponentially weighted risk estimate against the classic 30-day equal-weight baseline.
- **Maximum Drawdown**: Tracks each asset's worst peak-to-trough decline, one of the clearest measures of downside risk.
- **Sharpe Ratio**: Evaluates risk-adjusted performance by comparing annualized excess return against annualized volatility.
- **Correlation Matrix**: Measures whether assets move together during stress periods, helping evaluate diversification quality.
- **SQL Audit Trail**: Stores analysis runs and per-asset metrics in SQLite, then queries recent runs with joins and aggregates.
- **Scenario Analysis**: Focuses analysis on real historical market windows rather than only full-period averages.

---

## Stress Scenarios

| Scenario | Date Range | Purpose |
| :--- | :--- | :--- |
| COVID Crash | 2020-01-01 to 2020-04-30 | Captures pandemic-driven panic, liquidity stress, and sharp equity drawdowns. |
| Rate Hike Selloff | 2022-01-01 to 2022-06-30 | Tests performance during inflation pressure and rising interest rate expectations. |
| Election Volatility | 2024-04-01 to 2024-06-30 | Reviews portfolio behavior during political uncertainty and event-driven volatility. |

Current tracked assets:

```text
RELIANCE.NS
HDFCBANK.NS
INFY.NS
TATASTEEL.NS
SUNPHARMA.NS
```

---

## Dashboard Modules

### 1. KPI Stat Cards

The top row summarizes the selected scenario:

- **Top Asset**: Highest cumulative return during the scenario.
- **Underperformer**: Lowest cumulative return during the scenario.
- **Max Drawdown**: Asset with the worst peak-to-trough decline.

### 2. Peak-to-Trough Decline

The drawdown chart shows how far each asset fell from its running high. This is useful because a portfolio can have acceptable average returns while still exposing investors to severe losses during stress periods.

### 3. Volatility Model Comparison

The dashboard shows two volatility charts side by side:

- **EWMA Volatility**: Gives more weight to recent returns, making the estimate respond faster when markets calm down or become unstable.
- **30-Day Rolling Volatility**: Treats every return in the last 30 trading days equally, making it a clear baseline for comparison.

### 4. Cross-Asset Correlation Matrix

The heatmap shows how strongly assets moved together during the selected scenario. High positive correlation means diversification may fail when it is needed most, while lower correlation suggests better risk spreading.

### 5. Asset-Level Performance Table

The table compares cumulative returns and Sharpe ratios across assets. This separates raw performance from risk-adjusted performance, which is critical when explaining whether returns were actually worth the volatility taken.

### 6. SQL Scenario Run Audit Trail

When the user clicks **Save SQL Run**, the selected scenario summary is saved into SQLite. The dashboard queries the latest saved runs and displays run ID, timestamp, scenario, top asset, max drawdown asset, and average Sharpe ratio. Saved runs can also be deleted from the dashboard, which removes both the run summary and its per-asset metric rows. This demonstrates practical SQL usage for persistence, joins, aggregate reporting, and delete operations without turning every page refresh into a database write.

---

## Key Insights

### 1. Stress Windows Reveal Risk Hidden by Averages

Full-period performance can hide the severity of short crisis windows. Scenario analysis isolates the exact periods when portfolio risk matters most.

### 2. Drawdown is More Intuitive Than Volatility Alone

Volatility describes variability, but drawdown shows investor pain directly. A 40% drawdown immediately communicates capital loss and recovery burden.

### 3. Defensive Assets Can Stabilize a Portfolio

During market shocks, defensive sectors may experience smaller drawdowns than cyclical or rate-sensitive assets. This makes cross-sector allocation important for downside protection.

### 4. Correlation Often Rises During Stress

Assets that appear diversified in normal markets can move together during crises. The correlation matrix helps identify when diversification is real versus only theoretical.

### 5. Risk-Adjusted Return Matters More Than Raw Return

Sharpe ratio helps distinguish assets that delivered strong returns efficiently from assets that only performed well by taking excessive risk.

---

## API Endpoints

Start the backend and visit:

```text
GET http://localhost:8000/api/scenarios
GET http://localhost:8000/api/analysis/{scenario_name}
GET http://localhost:8000/api/analysis-runs
POST http://localhost:8000/api/analysis-runs/{scenario_name}
DELETE http://localhost:8000/api/analysis-runs/{run_id}
```

Example:

```bash
curl http://localhost:8000/api/scenarios
curl "http://localhost:8000/api/analysis/COVID%20Crash"
curl http://localhost:8000/api/analysis-runs
```

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/neil-ravat/riskdash.git
cd riskdash
```

### 2. Set up the Python backend

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cd backend
python main.py
```

The API will run at:

```text
http://localhost:8000
```

### 3. Set up the React frontend

Open a second terminal:

```bash
cd riskdash/frontend
npm install
npm run dev
```

The dashboard will run at:

```text
http://localhost:5173
```

---

## Project Structure

```text
.
├── backend/
│   ├── data.py
│   ├── database.py
│   ├── main.py
│   ├── metrics.py
│   ├── scenarios.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── api.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── types.ts
│   ├── package.json
│   └── vite.config.ts
├── legacy/
│   ├── app.py
│   └── THEORY_NOTES.md
├── .gitignore
└── README.md
```

---

## Documentation

The repository includes a learning-focused explanation file:

```text
legacy/THEORY_NOTES.md
```

It explains the financial formulas, code structure, dashboard sections, and interview-style talking points behind the project.
