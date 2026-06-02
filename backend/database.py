"""
database.py - SQLite persistence layer for RiskDash analysis runs.

The app does its financial calculations in pandas, then stores a small
SQL audit trail so scenario runs can be queried later.
"""

from __future__ import annotations

import sqlite3
from datetime import UTC, datetime
from pathlib import Path
from typing import Any


DB_PATH = Path(__file__).with_name("riskdash.sqlite3")


def _connect() -> sqlite3.Connection:
    """Open a SQLite connection with dict-like row access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_database() -> None:
    """Create database tables if they do not already exist."""
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS analysis_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scenario_name TEXT NOT NULL,
                run_at TEXT NOT NULL,
                best_asset TEXT NOT NULL,
                best_return_pct REAL NOT NULL,
                worst_asset TEXT NOT NULL,
                worst_return_pct REAL NOT NULL,
                max_drawdown_asset TEXT NOT NULL,
                max_drawdown_pct REAL NOT NULL,
                saved_via TEXT NOT NULL DEFAULT 'manual'
            )
            """
        )
        columns = {
            row["name"] for row in conn.execute("PRAGMA table_info(analysis_runs)")
        }
        if "saved_via" not in columns:
            conn.execute(
                """
                ALTER TABLE analysis_runs
                ADD COLUMN saved_via TEXT NOT NULL DEFAULT 'legacy_auto'
                """
            )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS asset_metrics (
                run_id INTEGER NOT NULL,
                ticker TEXT NOT NULL,
                cumulative_return_pct REAL NOT NULL,
                sharpe_ratio REAL NOT NULL,
                PRIMARY KEY (run_id, ticker),
                FOREIGN KEY (run_id) REFERENCES analysis_runs(id)
            )
            """
        )


def save_analysis_run(
    scenario_name: str,
    kpis: dict[str, dict[str, Any]],
    cumulative_returns: dict[str, float],
    sharpe_ratios: dict[str, float],
) -> int:
    """Persist one scenario run and its per-asset metrics."""
    run_at = datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z")

    with _connect() as conn:
        cursor = conn.execute(
            """
            INSERT INTO analysis_runs (
                scenario_name,
                run_at,
                best_asset,
                best_return_pct,
                worst_asset,
                worst_return_pct,
                max_drawdown_asset,
                max_drawdown_pct,
                saved_via
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                scenario_name,
                run_at,
                kpis["best_asset"]["ticker"],
                kpis["best_asset"]["return_pct"],
                kpis["worst_asset"]["ticker"],
                kpis["worst_asset"]["return_pct"],
                kpis["max_drawdown"]["ticker"],
                kpis["max_drawdown"]["drawdown_pct"],
                "manual",
            ),
        )
        run_id = int(cursor.lastrowid)

        conn.executemany(
            """
            INSERT INTO asset_metrics (
                run_id,
                ticker,
                cumulative_return_pct,
                sharpe_ratio
            )
            VALUES (?, ?, ?, ?)
            """,
            [
                (run_id, ticker, cumulative_returns[ticker], sharpe_ratios[ticker])
                for ticker in cumulative_returns
            ],
        )

    return run_id


def list_recent_analysis_runs(limit: int = 8) -> list[dict[str, Any]]:
    """Return recent analysis runs using a SQL aggregate query."""
    with _connect() as conn:
        rows = conn.execute(
            """
            SELECT
                ar.id,
                ar.scenario_name,
                ar.run_at,
                ar.best_asset,
                ar.best_return_pct,
                ar.worst_asset,
                ar.worst_return_pct,
                ar.max_drawdown_asset,
                ar.max_drawdown_pct,
                COUNT(am.ticker) AS asset_count,
                ROUND(AVG(am.sharpe_ratio), 3) AS avg_sharpe_ratio
            FROM analysis_runs ar
            LEFT JOIN asset_metrics am ON am.run_id = ar.id
            WHERE ar.saved_via = 'manual'
            GROUP BY ar.id
            ORDER BY ar.id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    return [dict(row) for row in rows]


def delete_analysis_run(run_id: int) -> bool:
    """Delete one manually saved analysis run and its asset metrics."""
    with _connect() as conn:
        row = conn.execute(
            """
            SELECT id
            FROM analysis_runs
            WHERE id = ? AND saved_via = 'manual'
            """,
            (run_id,),
        ).fetchone()

        if row is None:
            return False

        conn.execute("DELETE FROM asset_metrics WHERE run_id = ?", (run_id,))
        conn.execute("DELETE FROM analysis_runs WHERE id = ?", (run_id,))

    return True
