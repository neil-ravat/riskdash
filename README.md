# RiskDash | Portfolio Stress Tester

![RiskDash UI](./frontend/public/favicon.svg) <!-- Replace with actual screenshot later -->

RiskDash is a modern, full-stack financial analytics tool designed to stress-test equity portfolios against historical market shocks (e.g., the COVID-19 Crash, Rate Hike Selloffs). It calculates and visualizes critical risk metrics including maximum drawdowns, rolling volatility, asset correlation, and risk-adjusted returns (Sharpe Ratio).

## 🚀 Architecture

This project was built with a strict **Separation of Concerns**, ensuring the heavy mathematical computations are completely decoupled from the presentation layer:

1. **Python Data Engine**: Utilizes `pandas`, `numpy`, and `yfinance` to ingest historical market data and perform rigorous financial calculations.
2. **FastAPI Backend**: A lightning-fast REST API (`backend/main.py`) that serves the calculated metrics to any client.
3. **React Frontend**: A modern UI built with Vite, React, TypeScript, and Tailwind CSS v4. Data is visualized interactively using Recharts.

## 📁 Project Structure

```
.
├── backend/                  # Python FastAPI Server & Math Engine
│   ├── main.py               # REST API endpoints
│   ├── data.py               # yfinance data ingestion pipeline
│   ├── metrics.py            # Core statistical calculations (Sharpe, Vol, DD)
│   ├── scenarios.py          # Historical stress period definitions
│   └── requirements.txt      # Python dependencies
├── frontend/                 # React UI
│   ├── src/                  # React components, Tailwind config, API fetchers
│   └── package.json          # Node dependencies
├── legacy/                   # Archived Streamlit app & Theory Notes
│   ├── app.py
│   └── THEORY_NOTES.md
```

## 🛠️ Quick Start

### 1. Start the Backend (FastAPI)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
The API will run on `http://localhost:8000`.

### 2. Start the Frontend (React + Vite)

Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```
The dashboard will run on `http://localhost:5173`.

## 📈 Features

- **Peak-to-Trough Decline Analysis:** Visualizes the maximum drawdown of assets during crises.
- **Rolling Volatility:** Tracks the 30-day annualised standard deviation to identify market panic.
- **Cross-Asset Correlation Matrix:** A heatmap to measure diversification efficacy.
- **Asset-Level Performance:** Calculates cumulative returns and Sharpe ratios, comparing them against the risk-free rate.

## 📝 Theory & Documentation

If you are interested in the mathematical formulas powering this dashboard (e.g., why we use log returns, how we annualise volatility, or how the Sharpe ratio is calculated), please read the comprehensive [THEORY_NOTES.md](./legacy/THEORY_NOTES.md) included in this repository.
