/**
 * types.ts — TypeScript interfaces for the Portfolio Stress Testing API.
 *
 * Defines the shape of all data flowing between the FastAPI backend
 * and the React frontend.
 */

export interface Scenario {
  name: string;
  start_date: string;
  end_date: string;
  description: string;
}

export interface KpiItem {
  ticker: string;
  return_pct?: number;
  drawdown_pct?: number;
}

export interface Kpis {
  best_asset: KpiItem;
  worst_asset: KpiItem;
  max_drawdown: KpiItem;
}

export interface TimeSeriesData {
  dates: string[];
  series: Record<string, number[]>;
}

export interface CorrelationData {
  labels: string[];
  matrix: number[][];
}

export interface AnalysisRun {
  id: number;
  scenario_name: string;
  run_at: string;
  best_asset: string;
  best_return_pct: number;
  worst_asset: string;
  worst_return_pct: number;
  max_drawdown_asset: string;
  max_drawdown_pct: number;
  asset_count: number;
  avg_sharpe_ratio: number;
}

export interface AnalysisResponse {
  analysis_run_id: number;
  scenario: Scenario;
  kpis: Kpis;
  sharpe_ratios: Record<string, number>;
  cumulative_returns: Record<string, number>;
  drawdown: TimeSeriesData;
  volatility: TimeSeriesData;
  rolling_volatility: TimeSeriesData;
  correlation: CorrelationData;
}
