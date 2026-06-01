"""
scenarios.py — Scenario definition and filtering module.

This module defines historical stress periods and provides
a function to filter a DataFrame to those specific date ranges.

Relevant to Job Description:
- "Support development of fund metrics and reports
   (scenario/sensitivity analysis)"
"""

import pandas as pd
from dataclasses import dataclass


# ─── CONFIG ─────────────────────────────────────────────

@dataclass
class Scenario:
    name: str
    start_date: str
    end_date: str
    description: str

# Define the 3 scenarios from the PRD
SCENARIOS = {
    "COVID Crash": Scenario(
        name="COVID Crash",
        start_date="2020-01-01",
        end_date="2020-04-30",
        description="Global pandemic panic leading to extreme volatility.",
    ),
    "Rate Hike Selloff": Scenario(
        name="Rate Hike Selloff",
        start_date="2022-01-01",
        end_date="2022-06-30",
        description="Central banks raising rates to fight inflation.",
    ),
    "Election Volatility": Scenario(
        name="Election Volatility",
        start_date="2024-04-01",
        end_date="2024-06-30",
        description="Uncertainty surrounding the 2024 Indian General Elections.",
    ),
}


# ─── FUNCTION 7: filter_scenario_data ───────────────────

def filter_scenario_data(data: pd.DataFrame, scenario_name: str) -> pd.DataFrame:
    """Filter a time-series DataFrame to a specific scenario's date range.

    This allows us to run our metric functions (drawdown, volatility, etc.)
    on isolated stress periods rather than the entire dataset.

    Parameters
    ----------
    data : pd.DataFrame
        Any DataFrame indexed by Date (prices, returns, etc.)
    scenario_name : str
        The dictionary key matching one of the defined SCENARIOS.

    Returns
    -------
    pd.DataFrame
        A sliced DataFrame containing only the rows within the
        scenario's start and end dates (inclusive).

    Raises
    ------
    KeyError
        If the requested scenario_name is not defined in SCENARIOS.
    """
    # Look up the scenario definition from our config dictionary
    if scenario_name not in SCENARIOS:
        raise KeyError(f"Scenario '{scenario_name}' not found.")
    
    scenario = SCENARIOS[scenario_name]
    
    # Slicing a DataFrame by date index.
    # Pandas makes this easy with `.loc[start : end]`.
    # This works because our index is a DatetimeIndex.
    sliced_data = data.loc[scenario.start_date : scenario.end_date]
    
    return sliced_data
