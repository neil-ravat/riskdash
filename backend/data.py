"""
data.py — Data fetching and cleaning module.

This module handles downloading historical stock price data
from Yahoo Finance and cleaning it for analysis.

Relevant to Job Description:
- "Build and maintain Python-based analytics (data cleaning)"
- "Work with market and portfolio data (prices, returns)"
"""

import pandas as pd
import yfinance as yf


# ─── CONFIG ─────────────────────────────────────────────
# All configurable values live here — nothing is hardcoded
# inside functions. This makes the code easy to modify and
# aligns with the PRD requirement: "No hardcoded values
# outside config."

TICKERS = [
    "RELIANCE.NS",
    "HDFCBANK.NS",
    "INFY.NS",
    "TATASTEEL.NS",
    "SUNPHARMA.NS",
]

# Full date range to cover all three scenarios
DATA_START_DATE = "2019-01-01"
DATA_END_DATE = "2024-12-31"


# ─── FUNCTION 1: fetch_stock_data ───────────────────────

def fetch_stock_data(
    tickers: list[str] = TICKERS,
    start: str = DATA_START_DATE,
    end: str = DATA_END_DATE,
) -> pd.DataFrame:
    """Fetch adjusted closing prices for a list of stock tickers.

    Downloads historical price data from Yahoo Finance and returns
    only the 'Close' (adjusted) prices as a clean DataFrame.

    Parameters
    ----------
    tickers : list[str]
        Yahoo Finance ticker symbols (e.g. ["RELIANCE.NS"]).
    start : str
        Start date in "YYYY-MM-DD" format.
    end : str
        End date in "YYYY-MM-DD" format.

    Returns
    -------
    pd.DataFrame
        DataFrame indexed by date, one column per ticker,
        containing adjusted closing prices with NaN rows dropped.

    Example
    -------
    >>> df = fetch_stock_data(["INFY.NS"], "2023-01-01", "2023-12-31")
    >>> df.columns.tolist()
    ['INFY.NS']
    """
    # Line-by-line explanation:
    #
    # 1. yf.download() hits Yahoo Finance API and pulls OHLCV data
    #    for all tickers at once (more efficient than one-by-one).
    #    - group_by="ticker" keeps columns organised per stock.
    #    - auto_adjust=True gives us split/dividend-adjusted prices.
    #
    # 2. We select only "Close" because that's what we need for
    #    return calculations — Open/High/Low/Volume are irrelevant.
    #
    # 3. .dropna() removes any rows where a stock didn't trade
    #    (e.g., different listing dates). This avoids NaN errors
    #    later in pct_change() and rolling calculations.

    raw_data = yf.download(
        tickers=tickers,
        start=start,
        end=end,
        auto_adjust=True,
        progress=False,
    )

    # yf.download returns MultiIndex columns: (Price, Ticker)
    # We only want the "Close" price for each ticker.
    close_prices = raw_data["Close"]

    # Drop rows where ANY stock has missing data so all
    # time-series are aligned to the same trading days.
    close_prices = close_prices.dropna()

    return close_prices
