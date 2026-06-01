"""
app.py — Corporate Dashboard for Portfolio Stress Testing

Architectural Standards Applied:
- Logic isolated in external modules.
- Strict UI/Layout orchestration.
- Theme-aware UI (supports both Light and Dark mode natively).
"""

import streamlit as st
import plotly.express as px
import matplotlib.pyplot as plt
import seaborn as sns

# Import our custom modules
from data import fetch_stock_data
from scenarios import SCENARIOS, filter_scenario_data
from metrics import (
    calculate_daily_returns,
    calculate_rolling_volatility,
    calculate_max_drawdown,
    calculate_correlation_matrix,
    calculate_sharpe_ratio
)

# ─── 1. PAGE CONFIG ─────────────────────────────────────────────

st.set_page_config(
    page_title="RiskDash | Portfolio Stress Tester",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Use minimal CSS that respects Streamlit's native Dark/Light mode theme variables
st.markdown("""
<style>
    /* Remove padding at top for a cleaner look */
    .block-container {
        padding-top: 2rem;
    }
    
    /* Clean, professional typography for headers */
    h1 {
        font-weight: 700;
        font-size: 2.2rem;
        padding-bottom: 0.5rem;
        border-bottom: 1px solid var(--secondary-background-color);
        margin-bottom: 1.5rem;
    }
    
    h2, h3 {
        font-weight: 600;
        margin-top: 2rem;
        color: var(--text-color);
    }
    
    /* Subtle styling for the context box that adapts to theme */
    .context-box {
        background-color: var(--secondary-background-color);
        padding: 1rem;
        border-radius: 4px;
        border-left: 4px solid var(--primary-color);
        margin-bottom: 1.5rem;
    }
</style>
""", unsafe_allow_html=True)


# ─── 2. DATA ORCHESTRATION ──────────────────────────────────────

@st.cache_data
def load_data():
    prices = fetch_stock_data()
    returns = calculate_daily_returns(prices)
    return prices, returns

with st.spinner("Initializing Data Pipelines..."):
    full_prices, full_returns = load_data()


# ─── 3. SIDEBAR CONTROLS ────────────────────────────────────────

st.sidebar.markdown("### Configuration Parameters")

selected_scenario_name = st.sidebar.selectbox(
    "Select Scenario",
    list(SCENARIOS.keys())
)

scenario = SCENARIOS[selected_scenario_name]

# Actionable Context Box
st.sidebar.markdown(f"""
<div class="context-box">
    <strong>Period:</strong><br> {scenario.start_date} to {scenario.end_date}<br><br>
    <strong>Context:</strong><br> {scenario.description}
</div>
""", unsafe_allow_html=True)


# ─── 4. CORE COMPUTATION ────────────────────────────────────────

scenario_prices = filter_scenario_data(full_prices, selected_scenario_name)
scenario_returns = filter_scenario_data(full_returns, selected_scenario_name)

drawdowns = calculate_max_drawdown(scenario_prices)
volatility = calculate_rolling_volatility(scenario_returns)
correlation = calculate_correlation_matrix(scenario_returns)


# ─── 5. UI LAYOUT: HERO SECTION ─────────────────────────────────

st.markdown("<h1>Portfolio Stress Testing Analysis</h1>", unsafe_allow_html=True)

# Calculate KPIs
cumulative_returns = (1 + scenario_returns).prod() - 1

col_kpi1, col_kpi2, col_kpi3 = st.columns(3)
with col_kpi1:
    best_stock = cumulative_returns.idxmax()
    best_ret = cumulative_returns.max() * 100
    st.metric("Top Asset Performance", best_stock, f"{best_ret:.1f}%")
    
with col_kpi2:
    worst_stock = cumulative_returns.idxmin()
    worst_ret = cumulative_returns.min() * 100
    st.metric("Underperforming Asset", worst_stock, f"{worst_ret:.1f}%")

with col_kpi3:
    worst_dd_stock = drawdowns.min().idxmin()
    worst_dd_val = drawdowns.min().min() * 100
    st.metric("Maximum Portfolio Drawdown", worst_dd_stock, f"{worst_dd_val:.1f}%")


# ─── 6. UI LAYOUT: VISUALIZATIONS ───────────────────────────────

st.markdown("### Risk Analysis Diagnostics")
col_chart1, col_chart2 = st.columns(2)

with col_chart1:
    # Drawdown Chart
    fig_dd = px.line(
        (drawdowns * 100), 
        labels={"value": "Drawdown (%)", "Date": "", "variable": "Asset"}
    )
    
    # Clean layout - let Streamlit handle colors via theme="streamlit" later
    fig_dd.update_traces(fill='tozeroy')
    fig_dd.update_layout(
        title="Peak-to-Trough Decline",
        xaxis=dict(showgrid=False),
        yaxis=dict(showgrid=True, zeroline=True),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1, title="")
    )
    # theme="streamlit" auto-adapts to Dark/Light mode
    st.plotly_chart(fig_dd, use_container_width=True, theme="streamlit")

with col_chart2:
    # Volatility Chart
    fig_vol = px.line(
        (volatility * 100),
        labels={"value": "Annualised Volatility (%)", "Date": "", "variable": "Asset"}
    )
    
    fig_vol.update_layout(
        title="Rolling 30-Day Volatility",
        xaxis=dict(showgrid=False),
        yaxis=dict(showgrid=True),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1, title="")
    )
    st.plotly_chart(fig_vol, use_container_width=True, theme="streamlit")


# ─── 7. UI LAYOUT: DIVERSIFICATION ──────────────────────────────

st.markdown("### Diversification Efficacy")
st.markdown("Cross-asset correlation matrix. Values approaching 0 or negative indicate superior diversification benefits.")

# For Matplotlib/Seaborn to look good in dark mode, we make backgrounds transparent
fig, ax = plt.subplots(figsize=(10, 4))
fig.patch.set_alpha(0.0)
ax.patch.set_alpha(0.0)

# Use a colormap that works in both modes (coolwarm is standard)
sns.heatmap(
    correlation, 
    annot=True, 
    cmap="coolwarm", 
    center=0, vmin=-1, vmax=1, 
    fmt=".2f", 
    linewidths=1, 
    ax=ax,
    cbar_kws={'label': 'Pearson Correlation'}
)

# Update text colors to adapt to dark/light by forcing a neutral gray or letting it inherit
# We use white/light-gray text for dark mode, but since we can't reliably detect Streamlit's mode in pure script,
# a safe bet for a transparent heatmap is standard styling.
plt.xticks(rotation=45, ha='right')
plt.yticks(rotation=0)
ax.tick_params(axis='both', which='both', length=0)
ax.set_ylabel('')
ax.set_xlabel('')

st.pyplot(fig)
