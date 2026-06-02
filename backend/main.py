"""
main.py — FastAPI backend for RiskDash.

Serves computed financial metrics (drawdown, volatility, correlation,
Sharpe ratio, cumulative returns) via REST endpoints. Reuses existing
data.py, metrics.py, and scenarios.py modules.

Relevant to Job Description:
- "Build and maintain Python-based analytics"
- "Support development of fund metrics and reports"
"""

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import (
    delete_analysis_run,
    init_database,
    list_recent_analysis_runs,
    save_analysis_run,
)
from data import fetch_stock_data
from scenarios import SCENARIOS, filter_scenario_data
from metrics import (
    calculate_daily_returns,
    calculate_equal_weight_rolling_volatility,
    calculate_rolling_volatility,
    calculate_max_drawdown,
    calculate_correlation_matrix,
    calculate_sharpe_ratio,
)

# ─── APP SETUP ──────────────────────────────────────────────────

app = FastAPI(title="RiskDash | Portfolio Stress Tester API")
init_database()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── DATA CACHE ─────────────────────────────────────────────────
# Fetch once at startup so every request is fast.

_prices = None
_returns = None


def _time_series_payload(dataframe):
    """Convert a DateTime-indexed DataFrame into chart-friendly JSON."""
    return {
        "dates": [d.strftime("%Y-%m-%d") for d in dataframe.index],
        "series": {
            col: [round(float(v) * 100, 2) for v in dataframe[col]]
            for col in dataframe.columns
        },
    }


def _ensure_data():
    """Lazily load and cache stock data on first request.

    Returns
    -------
    tuple[pd.DataFrame, pd.DataFrame]
        (prices, daily_returns) DataFrames cached in module globals.
    """
    global _prices, _returns
    if _prices is None:
        _prices = fetch_stock_data()
        _returns = calculate_daily_returns(_prices)
    return _prices, _returns


# ─── ENDPOINTS ──────────────────────────────────────────────────


@app.get("/api/scenarios")
def get_scenarios():
    """Return all available stress-test scenario definitions.

    Returns
    -------
    list[dict]
        Each dict contains name, start_date, end_date, description.
    """
    return [
        {
            "name": s.name,
            "start_date": s.start_date,
            "end_date": s.end_date,
            "description": s.description,
        }
        for s in SCENARIOS.values()
    ]


@app.get("/api/analysis-runs")
def get_analysis_runs():
    """Return recent scenario analysis runs stored in SQLite."""
    return list_recent_analysis_runs()


@app.post("/api/analysis-runs/{scenario_name}")
def create_analysis_run(scenario_name: str):
    """Persist the current scenario analysis summary to SQLite."""
    if scenario_name not in SCENARIOS:
        raise HTTPException(
            status_code=404,
            detail=f"Scenario '{scenario_name}' not found.",
        )

    payload = _build_analysis_payload(scenario_name)
    save_analysis_run(
        scenario_name=payload["scenario"]["name"],
        kpis=payload["kpis"],
        cumulative_returns=payload["cumulative_returns"],
        sharpe_ratios=payload["sharpe_ratios"],
    )

    return list_recent_analysis_runs(1)[0]


@app.delete("/api/analysis-runs/{run_id}")
def remove_analysis_run(run_id: int):
    """Delete a manually saved SQL analysis run."""
    deleted = delete_analysis_run(run_id)
    if not deleted:
        raise HTTPException(
            status_code=404,
            detail=f"Analysis run '{run_id}' not found.",
        )

    return {"deleted": True, "id": run_id}


@app.get("/api/analysis/{scenario_name}")
def get_analysis(scenario_name: str):
    """Run full stress-test analysis for a given scenario.

    Parameters
    ----------
    scenario_name : str
        Must match a key in the SCENARIOS dict (e.g. "COVID Crash").

    Returns
    -------
    dict
        Contains kpis, drawdown, volatility, correlation, sharpe,
        and scenario metadata.

    Raises
    ------
    HTTPException
        404 if scenario_name is not found.
    """
    if scenario_name not in SCENARIOS:
        raise HTTPException(
            status_code=404,
            detail=f"Scenario '{scenario_name}' not found.",
        )

    return _build_analysis_payload(scenario_name)


def _build_analysis_payload(scenario_name: str):
    """Calculate scenario analytics without writing to the database."""
    prices, returns = _ensure_data()

    scenario = SCENARIOS[scenario_name]
    scenario_prices = filter_scenario_data(prices, scenario_name)
    scenario_returns = filter_scenario_data(returns, scenario_name)

    # Core metrics
    drawdowns = calculate_max_drawdown(scenario_prices)
    volatility = calculate_rolling_volatility(scenario_returns)
    rolling_volatility = calculate_equal_weight_rolling_volatility(scenario_returns)
    correlation = calculate_correlation_matrix(scenario_returns)
    sharpe = calculate_sharpe_ratio(scenario_returns)
    cumulative_returns = (1 + scenario_returns).prod() - 1

    # KPIs
    best_stock = cumulative_returns.idxmax()
    worst_stock = cumulative_returns.idxmin()
    worst_dd_stock = drawdowns.min().idxmin()
    kpis = {
        "best_asset": {
            "ticker": best_stock,
            "return_pct": round(float(cumulative_returns[best_stock]) * 100, 2),
        },
        "worst_asset": {
            "ticker": worst_stock,
            "return_pct": round(float(cumulative_returns[worst_stock]) * 100, 2),
        },
        "max_drawdown": {
            "ticker": worst_dd_stock,
            "drawdown_pct": round(float(drawdowns.min()[worst_dd_stock]) * 100, 2),
        },
    }
    sharpe_payload = {ticker: round(float(val), 3) for ticker, val in sharpe.items()}
    cumulative_payload = {
        ticker: round(float(val) * 100, 2) for ticker, val in cumulative_returns.items()
    }

    return {
        "scenario": {
            "name": scenario.name,
            "start_date": scenario.start_date,
            "end_date": scenario.end_date,
            "description": scenario.description,
        },
        "kpis": kpis,
        "sharpe_ratios": sharpe_payload,
        "cumulative_returns": cumulative_payload,
        "drawdown": _time_series_payload(drawdowns),
        "volatility": _time_series_payload(volatility),
        "rolling_volatility": _time_series_payload(rolling_volatility),
        "correlation": {
            "labels": correlation.columns.tolist(),
            "matrix": [
                [round(float(correlation.iloc[i, j]), 3) for j in range(len(correlation.columns))]
                for i in range(len(correlation.index))
            ],
        },
    }


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
