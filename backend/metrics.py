"""
metrics.py — Financial metrics calculation module.

This module contains pure calculation functions for:
- Daily returns
- EWMA volatility
- Equal-weight rolling volatility
- Maximum drawdown
- Sharpe ratio
- Correlation matrix

Each function does ONE thing only (PRD requirement).

Relevant to Job Description:
- "Perform statistical analysis on time series data"
- "Support development of fund metrics and reports
   (volatility, drawdowns, scenario/sensitivity analysis)"
"""

import numpy as np
import pandas as pd


# ─── CONFIG ─────────────────────────────────────────────

RISK_FREE_RATE_ANNUAL = 0.07   # 7% annualised (India 10Y govt bond)
TRADING_DAYS_PER_YEAR = 252    # Standard market convention
EWMA_SPAN = 30                 # Recent returns get more weight than older returns
ROLLING_WINDOW = 30            # Equal-weight baseline for volatility comparison


# ─── FUNCTION 2: calculate_daily_returns ────────────────

def calculate_daily_returns(prices: pd.DataFrame) -> pd.DataFrame:
    """Calculate daily percentage returns from price data.

    Uses the percentage change formula:
        return_t = (price_t - price_{t-1}) / price_{t-1}

    This is the foundational metric — volatility, Sharpe ratio,
    and correlation all depend on daily returns.

    Parameters
    ----------
    prices : pd.DataFrame
        DataFrame of adjusted closing prices, indexed by date,
        one column per stock ticker.

    Returns
    -------
    pd.DataFrame
        DataFrame of daily percentage returns (as decimals,
        e.g., 0.02 = 2% gain). First row is dropped (NaN
        from pct_change).

    Example
    -------
    >>> prices = pd.DataFrame({"A": [100, 102, 101]})
    >>> calculate_daily_returns(prices)
         A
    1  0.02
    2 -0.0098...
    """
    # pct_change() computes (current - previous) / previous
    # for each row. The first row becomes NaN because there
    # is no "previous" day to compare to.
    daily_returns = prices.pct_change()

    # Drop the first row (NaN) so downstream functions
    # don't have to handle missing values.
    daily_returns = daily_returns.dropna()

    return daily_returns


# ─── FUNCTION 3: calculate_rolling_volatility ───────────

def calculate_rolling_volatility(
    daily_returns: pd.DataFrame,
    span: int = EWMA_SPAN,
    trading_days: int = TRADING_DAYS_PER_YEAR,
) -> pd.DataFrame:
    """Calculate annualised EWMA volatility of daily returns.

    EWMA (Exponentially Weighted Moving Average) volatility gives
    more weight to recent returns and gradually decays the influence
    of older returns. This better reflects real market risk, where
    fresh shocks usually matter more than older observations.

    Formula:
        ewma_vol_t = ewm_std(returns, span=30)_t * sqrt(252)

    Parameters
    ----------
    daily_returns : pd.DataFrame
        DataFrame of daily percentage returns (output of
        calculate_daily_returns).
    span : int
        Decay span for the exponentially weighted volatility estimate.
        A 30-day span keeps the metric responsive while still smoothing
        noisy day-to-day moves.
    trading_days : int
        Number of trading days per year for annualisation.
        Standard convention is 252.

    Returns
    -------
    pd.DataFrame
        DataFrame of annualised EWMA volatility values.
    """
    # .ewm(span=span) applies exponentially decaying weights:
    # recent returns receive more influence, while older returns
    # still matter but fade gradually instead of being dropped.
    ewma_vol = daily_returns.ewm(span=span, adjust=False).std()

    # Annualise: multiply by sqrt(252) to convert daily vol
    # to yearly vol. Why sqrt? Because variance scales linearly
    # with time (var_annual = var_daily * 252), and volatility
    # is the sqrt of variance, so vol_annual = vol_daily * sqrt(252).
    annualised_vol = ewma_vol * np.sqrt(trading_days)

    # Drop the first row because EWMA standard deviation needs at
    # least two observations before it can estimate dispersion.
    annualised_vol = annualised_vol.dropna()

    return annualised_vol


def calculate_equal_weight_rolling_volatility(
    daily_returns: pd.DataFrame,
    window: int = ROLLING_WINDOW,
    trading_days: int = TRADING_DAYS_PER_YEAR,
) -> pd.DataFrame:
    """Calculate annualised equal-weight rolling volatility.

    This is the classic baseline volatility method: every return inside
    the rolling window receives the same weight, whether it happened
    yesterday or 30 trading days ago.

    Formula:
        rolling_vol_t = std(returns[t-window+1 : t]) * sqrt(252)

    Parameters
    ----------
    daily_returns : pd.DataFrame
        DataFrame of daily percentage returns.
    window : int
        Number of trading days in the rolling window.
    trading_days : int
        Number of trading days per year for annualisation.

    Returns
    -------
    pd.DataFrame
        DataFrame of annualised equal-weight rolling volatility values.
    """
    rolling_vol = daily_returns.rolling(window=window).std()
    annualised_vol = rolling_vol * np.sqrt(trading_days)

    return annualised_vol.dropna()


# ─── FUNCTION 4: calculate_max_drawdown ─────────────────

def calculate_max_drawdown(prices: pd.DataFrame) -> pd.DataFrame:
    """Calculate the drawdown series from price data.

    Drawdown measures how far the current price has fallen from
    its historical peak. Max drawdown is the worst such decline.

    Formula:
        cumulative_max = cummax(prices)
        drawdown = (price - cumulative_max) / cumulative_max

    A drawdown of -0.30 means the stock is 30% below its peak.

    Parameters
    ----------
    prices : pd.DataFrame
        DataFrame of adjusted closing prices, indexed by date,
        one column per stock ticker.

    Returns
    -------
    pd.DataFrame
        DataFrame of drawdown values (always <= 0).
        0 means the stock is at its all-time high.
        -0.30 means it's 30% below its peak.
    """
    # cummax() tracks the running maximum price up to each date.
    # On day 1, it's just the day-1 price.
    # On day 50, it's the highest price seen in days 1-50.
    # It NEVER decreases — it can only stay flat or go up.
    cumulative_max = prices.cummax()

    # Drawdown = how far current price is below the peak,
    # expressed as a fraction.
    # If price == peak → drawdown = 0 (at the high)
    # If price < peak  → drawdown is negative (below the high)
    # Example: peak=100, current=70 → (70-100)/100 = -0.30
    drawdown = (prices - cumulative_max) / cumulative_max

    return drawdown


# ─── FUNCTION 5: calculate_sharpe_ratio ─────────────────

def calculate_sharpe_ratio(
    daily_returns: pd.DataFrame,
    risk_free_rate: float = RISK_FREE_RATE_ANNUAL,
    trading_days: int = TRADING_DAYS_PER_YEAR,
) -> pd.Series:
    """Calculate the annualised Sharpe Ratio.

    Sharpe Ratio measures excess return per unit of risk.
    Higher is better. A ratio > 1 is generally considered good.

    Formula:
        Sharpe = (Annualised Return - Risk Free Rate) / Annualised Volatility

    Parameters
    ----------
    daily_returns : pd.DataFrame
        DataFrame of daily percentage returns.
    risk_free_rate : float
        Annualised risk-free rate (e.g., 0.07 for 7%).
    trading_days : int
        Number of trading days per year.

    Returns
    -------
    pd.Series
        A series containing the Sharpe ratio for each stock.
    """
    # 1. Calculate average DAILY return
    mean_daily_return = daily_returns.mean()
    
    # 2. Annualise the return (mean daily return * 252)
    # Note: Returns scale linearly with time.
    annualised_return = mean_daily_return * trading_days
    
    # 3. Calculate DAILY volatility (standard deviation)
    std_daily = daily_returns.std()
    
    # 4. Annualise the volatility (daily vol * sqrt(252))
    annualised_vol = std_daily * np.sqrt(trading_days)
    
    # 5. Calculate Sharpe Ratio
    # Subtract risk-free rate from return to get "excess return"
    # Divide by volatility to get return PER UNIT OF RISK
    excess_return = annualised_return - risk_free_rate
    sharpe_ratio = excess_return / annualised_vol
    
    return sharpe_ratio


# ─── FUNCTION 6: calculate_correlation_matrix ───────────

def calculate_correlation_matrix(daily_returns: pd.DataFrame) -> pd.DataFrame:
    """Calculate the Pearson correlation matrix of returns.

    Correlation measures how stocks move in relation to each other,
    ranging from -1 (perfect opposite) to +1 (perfect identical).
    This is crucial for portfolio diversification.

    Parameters
    ----------
    daily_returns : pd.DataFrame
        DataFrame of daily percentage returns.

    Returns
    -------
    pd.DataFrame
        A correlation matrix (symmetric, 1.0 on the diagonal).
    """
    # .corr() computes pairwise correlation of columns.
    # By default, it uses Pearson correlation, which assumes
    # a linear relationship between returns.
    correlation_matrix = daily_returns.corr()
    
    return correlation_matrix
