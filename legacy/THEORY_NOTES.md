# 📘 Theory Notes — Portfolio Stress Testing Project

> **Purpose:** This file explains every function, every concept, and every design
> decision in this project. Use it to revise before your interview.
>
> **JD relevance** is tagged with 🏷️ for each section.

---

## Table of Contents

1. [Function 1: fetch_stock_data()](#function-1-fetch_stock_data)
2. [Function 2: calculate_daily_returns()](#function-2-calculate_daily_returns)
3. [Function 3: calculate_rolling_volatility()](#function-3-calculate_rolling_volatility)
4. [Function 4: calculate_max_drawdown()](#function-4-calculate_max_drawdown)
5. [Function 5: calculate_sharpe_ratio()](#function-5-calculate_sharpe_ratio)
6. [Function 6: calculate_correlation_matrix()](#function-6-calculate_correlation_matrix)
7. [Function 7: filter_scenario_data()](#function-7-filter_scenario_data)
8. [The Dashboard: React + FastAPI Architecture](#the-dashboard-react--fastapi-architecture)

---

## Function 1: `fetch_stock_data()`

**File:** `data.py`

🏷️ **JD Match:** *"Build and maintain Python-based analytics (data cleaning, feature creation, automation scripts)"* and *"Work with market and portfolio data (prices, returns)"*

### What it does

Downloads historical stock prices from Yahoo Finance for 5 Indian stocks and returns a **clean DataFrame** of adjusted closing prices.

### Why adjusted close prices?

| Term | Meaning |
|------|---------|
| **Unadjusted price** | The raw price the stock traded at on that day |
| **Adjusted price** | Price retroactively modified to account for **stock splits** and **dividends** |

**Example — Stock Split:**
- Reliance does a 2:1 split → price drops ₹2000 → ₹1000 overnight
- With **unadjusted** prices, `pct_change()` shows **-50% return** (FALSE!)
- With **adjusted** prices, historical prices are scaled down so the split is invisible
- Result: return calculations are **accurate**

**Example — Dividend:**
- A stock pays ₹10 dividend → price drops by ~₹10 on ex-date
- Unadjusted: looks like a loss. Adjusted: accounts for the cash received.

**Interview answer:** *"We use auto_adjust=True to ensure stock splits and dividend payouts don't create false return signals in our pct_change calculations."*

### Key parameters

| Parameter | Value | Why |
|-----------|-------|-----|
| `auto_adjust=True` | Adjusts for splits & dividends | Accurate return calculations |
| `progress=False` | Suppresses download bar | Clean output in Streamlit |
| `tickers` as a list | Downloads all at once | More efficient than one-by-one API calls |

### Line-by-line breakdown

```python
# CONFIG — lives outside functions, easy to change
TICKERS = ["RELIANCE.NS", "HDFCBANK.NS", ...]  # .NS = NSE (National Stock Exchange)
DATA_START_DATE = "2019-01-01"                   # Covers pre-COVID baseline
DATA_END_DATE = "2024-12-31"                     # Covers election volatility scenario
```

```python
raw_data = yf.download(
    tickers=tickers,    # List of stock symbols
    start=start,        # Fetch from this date
    end=end,            # Fetch until this date
    auto_adjust=True,   # Adjust for splits/dividends
    progress=False,     # No download progress bar
)
```
- `yf.download()` returns a DataFrame with **MultiIndex columns**: `(Price_Type, Ticker)`
- Price types: Open, High, Low, Close, Volume

```python
close_prices = raw_data["Close"]
```
- Selects ONLY the "Close" price for each ticker
- Result: a simple DataFrame with dates as index, ticker names as columns

```python
close_prices = close_prices.dropna()
```
- Removes rows where ANY stock has missing data (e.g., IPO dates differ)
- Ensures all time-series are perfectly aligned — critical for correlation calculations later

### Concepts to know for interview

1. **OHLCV** = Open, High, Low, Close, Volume — the 5 standard price fields
2. **`.NS` suffix** = National Stock Exchange of India (Yahoo Finance convention)
3. **`dropna()`** = Drops rows with NaN values. Default `how="any"` means if ANY column is NaN, drop that row
4. **Why align dates?** If Stock A traded on a day but Stock B didn't, calculating correlation between them on that day is meaningless — you'd be comparing a real price to nothing.

### Quiz Q&A

**Q: Why do we use `auto_adjust=True`?**
A: To adjust historical prices for stock splits and dividends, so `pct_change()` calculates true returns instead of showing false jumps/drops on split/dividend dates.

**Q: Why `dropna()` instead of `fillna()`?**
A: Because filling missing stock prices with a method like forward-fill would create artificial flat returns on days the stock didn't actually trade. Dropping ensures we only use real data points.

---

## Function 2: `calculate_daily_returns()`

**File:** `metrics.py`

🏷️ **JD Match:** *"Perform statistical analysis on time series data and summarize insights"*

### What it does

Converts a DataFrame of **prices** into a DataFrame of **daily percentage returns**.

### The formula

```
return_t = (price_t - price_{t-1}) / price_{t-1}
```

| Day | Price | Return |
|-----|-------|--------|
| Mon | ₹100  | — (no previous day) |
| Tue | ₹102  | (102-100)/100 = **+2%** or **0.02** |
| Wed | ₹101  | (101-102)/102 = **-0.98%** or **-0.0098** |

### Why returns instead of prices?

1. **Returns are scale-free** — you can compare RELIANCE (₹2500) with TATASTEEL (₹150) directly
2. **Returns are stationary** — prices trend upward forever, but returns oscillate around zero. Most statistical methods (correlation, volatility) require stationarity.
3. **Returns are additive** — portfolio return = weighted sum of individual stock returns

### Line-by-line breakdown

```python
daily_returns = prices.pct_change()
```
- `pct_change()` is a pandas shortcut for the formula above
- Applied to the entire DataFrame at once — calculates returns for ALL stocks simultaneously
- First row becomes NaN (no previous price to compare to)

```python
daily_returns = daily_returns.dropna()
```
- Drops the first row (NaN) so downstream functions work cleanly
- We go from 1480 prices → 1479 returns (always N-1)

### Why N-1 returns from N prices?

Think of it like fences and fence posts. You have 1480 price observations (posts), but the "gaps" between them (returns) number only 1479.

### Concepts to know for interview

1. **`pct_change()`** = `(current - previous) / previous`, pandas built-in
2. **Returns are decimals**, not percentages: 0.02 = 2%, -0.05 = -5%
3. **Stationarity** = a time series whose statistical properties (mean, variance) don't change over time. Prices are non-stationary; returns are (approximately) stationary.
4. **Why this matters for correlation** = You can't meaningfully correlate two things that both trend upward — they'll always show high correlation. Returns remove the trend.

### Quiz Q&A

**Q: Why do we use returns instead of raw prices for financial analysis?**
A: Returns are scale-free (comparable across stocks of different prices), approximately stationary (required for statistical methods like correlation), and additive (portfolio return = weighted sum of stock returns).

**Q: Why do we get 1479 return rows from 1480 price rows?**
A: Because `pct_change()` needs a "previous" value to calculate each return. The first price has no predecessor, so it produces NaN, which we drop.

---

## Function 3: `calculate_rolling_volatility()`

**File:** `metrics.py`

🏷️ **JD Match:** *"Support development of fund metrics and reports (e.g., volatility, drawdowns, scenario/sensitivity analysis)"*

### What it does

Calculates **EWMA volatility** from daily returns, then **annualises** it by multiplying by √252.

### The formula

```text
ewma_vol_t = ewm_std(returns, span=30)_t × √252
```

### Why EWMA instead of equal-weight rolling volatility?

A single volatility over 5 years tells you nothing about **when** the risk happened. A simple 30-day rolling volatility improves on that, but it treats yesterday and 30 trading days ago equally. EWMA is more realistic because it gives more weight to recent market shocks while still retaining older information with gradually fading influence.

EWMA volatility lets you see:
- **COVID March 2020**: RELIANCE volatility spiked to **91%** — extreme panic
- **Calm Jan 2021**: RELIANCE volatility was only **18%** — normal market

This is what is often called *"scenario/sensitivity analysis"*.

### Why multiply by √252?

This is the **annualisation** step. The math:

| Step | Formula | Intuition |
|------|---------|----------|
| Daily variance | var_daily | How much returns vary day-to-day |
| Annual variance | var_daily × 252 | Variance scales linearly with time |
| Annual volatility | √(var_daily × 252) = std_daily × √252 | Vol is sqrt of variance |

**Why 252?** There are approximately 252 trading days in a year (365 minus weekends and holidays). This is a global market convention.

### Line-by-line breakdown

```python
ewma_vol = daily_returns.ewm(span=span, adjust=False).std()
```
- `.ewm(span=30)` creates exponentially decaying weights
- Recent returns receive more influence than older returns
- `.std()` calculates the weighted standard deviation
- `adjust=False` uses a recursive calculation, which behaves like a live risk model updating day by day

```python
annualised_vol = ewma_vol * np.sqrt(trading_days)
```
- Scales daily volatility to annual
- `np.sqrt(252)` ≈ 15.87 — so annual vol is ~16× daily vol

```python
annualised_vol = annualised_vol.dropna()
```
- Removes the first 29 NaN rows

### Concepts to know for interview

1. **Volatility** = standard deviation of returns. Higher vol = more risk.
2. **EWMA** = exponentially weighted moving average. Recent observations matter more than older observations.
3. **Annualisation** = converting a metric from daily to yearly scale. For volatility, multiply by √252.
4. **Why √ and not just ×252?** Because volatility is in units of standard deviation (√variance), and variance scales linearly. So vol scales by the square root.
5. **Cyclical stocks** (like TATASTEEL) tend to have higher volatility than defensive stocks (like SUNPHARMA).

### Quiz Q&A

**Q: Why do we multiply daily volatility by √252 instead of just 252?**
A: Because variance (not standard deviation) scales linearly with time. Volatility = √variance, so to annualise: vol_annual = vol_daily × √252.

**Q: What does an EWMA volatility of 0.91 (91%) mean?**
A: It means that over the past 30 trading days, the stock's returns had an annualised standard deviation of 91%. In practical terms, the stock could swing roughly ±91% in a year at that rate of variability — extremely high risk.

---

## Function 4: `calculate_max_drawdown()`

**File:** `metrics.py`

🏷️ **JD Match:** *"Support development of fund metrics and reports (e.g., volatility, drawdowns)"*

### What it does

Calculates how far each stock has fallen from its **all-time peak** at every point in time. The **max drawdown** is the worst such decline.

### Visual example

```
Price:  100 → 120 → 90 → 110 → 80
Peak:   100    120   120   120   120
DD:      0%     0%  -25%   -8%  -33%  ← Max drawdown = -33%
```

### The formula

```
cumulative_max = cummax(prices)     # running peak
drawdown = (price - peak) / peak    # % below peak
```

### Why drawdown matters (interview context)

- **Investors care about losses more than gains** — losing 50% requires a 100% gain to recover
- Drawdown tells you the **worst-case scenario** for someone who bought at the peak
- In the industry, this metric is used to stress-test portfolios: *"How bad could it get?"*

### Real results from our data

| Stock | Max Drawdown | Context |
|-------|-------------|--------|
| TATASTEEL | **-53.27%** | Cyclical steel stock — hardest hit |
| RELIANCE | **-45.09%** | Heavy conglomerate, oil crash impact |
| SUNPHARMA | **-31.30%** | Defensive pharma — held up best |

### Line-by-line breakdown

```python
cumulative_max = prices.cummax()
```
- `cummax()` = cumulative maximum. At each row, stores the highest price seen so far
- It NEVER decreases — it can only go up or stay flat
- This represents the "peak" that the stock has reached

```python
drawdown = (prices - cumulative_max) / cumulative_max
```
- When `price == peak` → drawdown = 0 (stock is at its high)
- When `price < peak` → drawdown is negative (stock is below its high)
- Example: peak=₹120, current=₹90 → (90-120)/120 = **-0.25 (-25%)**

### Why use prices (not returns) for drawdown?

Drawdown is about **absolute price levels** — "how far has the stock fallen from its peak?" Returns are day-to-day changes. You need the actual price to compute the running peak.

### Concepts to know for interview

1. **Drawdown** = % decline from the peak. Always ≤ 0.
2. **Max drawdown** = the single worst peak-to-trough decline in the period.
3. **Recovery** = drawdown returns to 0 (price reaches a new high).
4. **Asymmetry of losses**: A -50% drawdown needs +100% to recover. A -33% needs +50%.
5. **Defensive stocks** (pharma, FMCG) tend to have smaller drawdowns than **cyclical stocks** (steel, metals).

### Quiz Q&A

**Q: Why does a -50% drawdown need a +100% gain to recover?**
A: If a stock falls from ₹100 to ₹50 (−50%), it needs to go from ₹50 back to ₹100. That's a ₹50 gain on a ₹50 base = +100%.

**Q: Why did SUNPHARMA have the smallest drawdown during COVID?**
A: Pharma is a defensive sector — demand for medicine doesn't drop during a pandemic (it actually increases). Cyclical sectors like steel (TATASTEEL) depend on economic activity, which collapsed.

---

## Function 5: `calculate_sharpe_ratio()`

**File:** `metrics.py`

🏷️ **JD Match:** *"Support development of fund metrics and reports"*

### What it does

Calculates the **Sharpe Ratio**, which measures **risk-adjusted return**. It answers the question: *"Is the return I'm getting worth the risk I'm taking?"*

### The formula

```
Sharpe = (Annualised Return - Risk Free Rate) / Annualised Volatility
```
- **Excess Return:** Return minus the risk-free rate (7% in our config). This is how much *extra* money you made by taking risk instead of buying safe govt bonds.
- **Denominator:** Volatility (risk). Dividing by volatility penalises stocks that achieve high returns but have massive price swings.

### Real results from our data (2019-2024)

| Stock | Sharpe Ratio | Context |
|-------|-------------|--------|
| SUNPHARMA | **0.84** | Best risk-adjusted return (steady growth, low volatility) |
| INFY | **0.63** | Solid IT performance |
| HDFCBANK | **0.22** | Poor — barely beat the 7% risk-free rate given the risk taken |

*Rule of thumb:* Sharpe > 1 is good, > 2 is excellent, < 0 means you lost to safe bonds.

### Line-by-line breakdown

```python
mean_daily_return = daily_returns.mean()
annualised_return = mean_daily_return * trading_days
```
- Averages the daily returns.
- Annualises them by multiplying by 252. (Note: returns scale linearly, so it's just ×252, unlike volatility which uses √252).

```python
std_daily = daily_returns.std()
annualised_vol = std_daily * np.sqrt(trading_days)
```
- Calculates daily volatility (standard deviation).
- Annualises it using √252 (as discussed in Function 3).

```python
excess_return = annualised_return - risk_free_rate
sharpe_ratio = excess_return / annualised_vol
```
- Subtracts the 7% hurdle rate.
- Divides the reward by the risk.

### Concepts to know for interview

1. **Risk-Free Rate:** The theoretical return of an investment with zero risk. In India, often proxied by the 10-year government bond yield (~7%).
2. **Risk-Adjusted Return:** Comparing investments not just on who made the most money, but who took the least risk to make it.
3. **Why subtract the risk-free rate?** Because anyone can get 7% for free. You only deserve "credit" for the return you generated *above* 7%.

### Quiz Q&A

**Q: Stock A returned 15% with 20% volatility. Stock B returned 12% with 10% volatility. Assuming a 5% risk-free rate, which is the better investment according to the Sharpe ratio?**
A: Stock A Sharpe: (15 - 5) / 20 = 10 / 20 = **0.5**. Stock B Sharpe: (12 - 5) / 10 = 7 / 10 = **0.7**. Stock B is better because it generates more return *per unit of risk*, even though its absolute return is lower.

---

## Function 6: `calculate_correlation_matrix()`

**File:** `metrics.py`

🏷️ **JD Match:** *"Prototype models for multi asset portfolios"* and *"Perform statistical analysis"*

### What it does

Calculates the **Pearson correlation coefficient** between every pair of stocks in the portfolio.

### The scale

- **+1.0**: Perfect positive correlation (they move in lockstep).
- **0.0**: No correlation (movements are completely independent).
- **-1.0**: Perfect negative correlation (when one goes up, the other goes down exactly).

*Note: The diagonal is always 1.0 because a stock is perfectly correlated with itself.*

### Why correlation matters for portfolios

The core concept of **diversification** is finding assets that *do not* move together. If you buy 5 stocks with +0.9 correlation, you don't have a diversified portfolio — you just have 5 versions of the same risk. If the market crashes, they all crash.

Institutions build "multi-asset portfolios" by finding assets with low or negative correlation (like stocks vs. bonds, or tech stocks vs. pharma).

### Real results from our data

| Pair | Correlation | Context |
|------|-------------|--------|
| HDFCBANK & RELIANCE | **0.42** | Highest correlation. Both are massive index heavyweights, so they move with the broader market. |
| SUNPHARMA & HDFCBANK | **0.22** | Lowest correlation. Pharma is defensive, Banking is cyclical. Great combination for diversification! |

### Line-by-line breakdown

```python
correlation_matrix = daily_returns.corr()
```
- A built-in pandas function.
- We run this on **returns**, NOT prices! (Remember the stationarity point from Function 2).
- Default method is Pearson correlation (linear relationship).

### Concepts to know for interview

1. **Diversification:** The "only free lunch in finance". Combining non-correlated assets reduces overall portfolio risk (volatility) without necessarily sacrificing return.
2. **Why use returns for correlation?** Prices trend upward over time. If you correlate the *prices* of RELIANCE and INFY from 2010 to 2024, the correlation will be ~0.95 simply because both went up. Correlating *returns* strips out the trend and shows true day-to-day relationship.

### Quiz Q&A

**Q: If Stock X and Stock Y have a correlation of +0.95, does buying both give you good diversification?**
A: No. A high positive correlation means they move together. To reduce risk through diversification, you want to combine assets with low (near 0) or negative correlation.

---

## Function 7: `filter_scenario_data()`

**File:** `scenarios.py`

🏷️ **JD Match:** *"Support development of fund metrics and reports (scenario/sensitivity analysis)"*

### What it does

Instead of analysing the entire 5-year history, this function slices the DataFrame (prices or returns) down to a specific historical stress period. This is the definition of **Scenario Analysis**.

### The Scenarios

1. **COVID Crash (2020-01-01 to 2020-04-30):** Tests how the portfolio handles global panic and a sudden shutdown of economic activity.
2. **Rate Hike Selloff (2022-01-01 to 2022-06-30):** Tests how the portfolio handles inflation and central banks aggressively raising interest rates (bad for growth stocks like Tech).
3. **Election Volatility (2024-04-01 to 2024-06-30):** Tests how the portfolio handles domestic political uncertainty (specifically, the Indian General Elections where results were closer than exit polls predicted).

### Line-by-line breakdown

```python
@dataclass
class Scenario:
    name: str
    start_date: str
    end_date: str
    description: str
```
- We use a Python `dataclass` to cleanly structure our configuration. Instead of messy nested dictionaries, we have clean objects with `.start_date` and `.end_date` properties.

```python
sliced_data = data.loc[scenario.start_date : scenario.end_date]
```
- `.loc[]` is pandas' label-based indexer.
- Because our index contains Dates, we can literally pass string dates like `"2020-01-01"` and pandas is smart enough to slice everything between those dates.

### Concepts to know for interview

1. **Scenario Analysis:** Evaluating expected portfolio performance under a specific set of hypothetical or historical conditions. It answers the question: *"If 2020 happened again tomorrow, how much money would we lose?"*
2. **Systematic vs Unsystematic Risk:** 
   - *Systematic Risk* = Market-wide risk that affects everything (like COVID). You can't diversify this away completely.
   - *Unsystematic Risk* = Stock-specific risk (like a CEO resigning). You *can* diversify this away.
   - Scenario analysis usually tests Systematic Risk.

### Quiz Q&A

**Q: If we want to see the Max Drawdown specifically during the 2022 Rate Hike, how would we combine the functions we've written so far?**
A: First, use `filter_scenario_data()` to slice the price DataFrame to the 2022 dates. Then, pass that sliced DataFrame into `calculate_max_drawdown()`.

---

## The Dashboard: React + FastAPI Architecture

**Files:** `backend/main.py` (Backend) and `frontend/src/App.tsx` (Frontend)

🏷️ **JD Match:** *"Summarize insights for stakeholders"* and *"Good communication skills and ability to document work clearly"*

### What it does

This is the **presentation layer**. We completely decoupled the architecture into a modern web stack:
1. **Backend (`backend/main.py`)**: A FastAPI Python server that imports all our math functions (`metrics.py`, `scenarios.py`) and exposes them as REST APIs.
2. **SQL Layer (`backend/database.py`)**: A SQLite database that stores each scenario analysis run and per-asset metrics.
3. **Frontend (`App.tsx`)**: A React application (using Vite + Tailwind CSS) that fetches JSON data from the backend and displays it beautifully.

It allows a user (like a Portfolio Manager) to select a scenario from the sidebar and instantly see:

#### 1. KPI Stat Cards (Top Row)
- **Top Asset:** The stock that had the highest cumulative return over the period.
- **Underperformer:** The stock with the lowest cumulative return.
- **Max Drawdown:** The stock that experienced the single worst peak-to-trough decline.

#### 2. Risk Analysis: Peak-to-Trough Decline Chart
- **What it shows:** A line chart representing the drawdown of each asset over time.
- **Why it matters:** It visually demonstrates *when* the pain happened and *how long* it took to recover. The lower the line goes, the worse the loss for an investor holding that stock.

#### 3. Volatility Monitor: EWMA Volatility Chart
- **What it shows:** A line chart showing how exponentially weighted annualised volatility changes over time.
- **Why it matters:** It shows *when* the market was panicking while giving recent shocks more weight than older observations. During the COVID crash, you can literally see the volatility lines spike upwards as uncertainty peaked.

#### 4. Volatility Monitor: 30-Day Rolling Volatility Chart
- **What it shows:** A second volatility chart using the classic equal-weight 30-day rolling standard deviation.
- **Why it matters:** It acts as a baseline against EWMA. If rolling volatility stays high while EWMA falls, it means older shock days are still inside the 30-day window even though recent market behavior may already be calmer.

#### 5. Diversification Efficacy: Cross-Asset Correlation
- **What it shows:** A heat map matrix of Pearson correlation coefficients.
- **Why it matters:** Red (positive) means stocks move together. Blue (negative) or Grey (neutral) means they don't. A good portfolio manager looks for blue/grey cells to ensure they are actually diversified.

#### 6. Performance Summary: Asset-Level Metrics
- **What it shows:** A table listing the cumulative return and Sharpe Ratio for each stock, complete with a Signal badge (Outperform/Underperform).
- **Why it matters:** It combines raw return with risk-adjusted return (Sharpe) in one easy-to-read table.

#### 7. SQL Persistence: Scenario Run Audit Trail
- **What it shows:** Recent scenario analyses saved in SQLite, including run ID, timestamp, best asset, max drawdown asset, and average Sharpe ratio.
- **Why it matters:** This demonstrates SQL in a realistic analytics workflow. The app does not just calculate data live; it persists summary results and queries them back using joins and aggregate functions.

### Why separate Frontend from Backend? (Architecture Question)

This is a very common interview question. We built the app using **Strict Separation of Concerns** (a major JD requirement!).
- `data.py` / `metrics.py` / `scenarios.py` only care about math and data.
- `backend/main.py` only cares about serving that data to the internet (API).
- `database.py` only cares about storing and querying analysis run history with SQL.
- `App.tsx` only cares about drawing charts and UI.

By keeping them separate (decoupled), the code is cleaner, highly scalable, and you can swap out the frontend (e.g., build an iOS app) without ever touching the Python math!

### Final Interview Advice

If they ask you to walk through a project you've built, follow this structure:
1. **The Goal:** "I built a Portfolio Stress Testing tool to analyze how a basket of Indian equities performs during historical shocks like the COVID crash."
2. **The Stack:** "I used pandas/numpy for the heavy lifting mathematical calculations. For the architecture, I built a Python FastAPI backend to serve the data, and a modern React + TypeScript frontend with Tailwind CSS and Recharts for the interactive dashboard."
3. **The Architecture:** "I focused heavily on modular design and separation of concerns. I decoupled the pure mathematical calculations (volatility, drawdowns, Sharpe) from the API layer, and completely separated the frontend presentation layer. This ensures the backend math can be reused for automated reports without being tied to a UI."
4. **The Insights:** "One interesting finding was during the COVID crash: while cyclical stocks like Tata Steel had massive drawdowns (>50%) and huge volatility spikes, defensive stocks like Sun Pharma held up much better, acting as a portfolio anchor."

Good luck! You've got this. 🚀
