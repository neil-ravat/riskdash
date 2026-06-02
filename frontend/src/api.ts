/**
 * api.ts — Fetch layer for the Portfolio Stress Testing API.
 *
 * All network requests are isolated here per the dashboard-patterns
 * skill's anti-pattern guidance: "NEVER fetch data in every widget
 * independently."
 */

import type { Scenario, AnalysisResponse, AnalysisRun } from "./types";

const BASE_URL = "/api";

/**
 * Fetch all available stress-test scenarios.
 *
 * @returns Array of scenario definitions.
 */
export async function fetchScenarios(): Promise<Scenario[]> {
  const res = await fetch(`${BASE_URL}/scenarios`);
  if (!res.ok) throw new Error("Failed to fetch scenarios");
  return res.json();
}

/**
 * Fetch full analysis results for a specific scenario.
 *
 * @param scenarioName - Must match a key from the backend SCENARIOS dict.
 * @returns Complete analysis including KPIs, time series, and correlation.
 */
export async function fetchAnalysis(
  scenarioName: string
): Promise<AnalysisResponse> {
  const res = await fetch(
    `${BASE_URL}/analysis/${encodeURIComponent(scenarioName)}`
  );
  if (!res.ok) throw new Error(`Failed to fetch analysis for ${scenarioName}`);
  return res.json();
}

/**
 * Fetch recent SQLite-backed analysis run history.
 *
 * @returns Recent scenario analysis runs persisted by the backend.
 */
export async function fetchAnalysisRuns(): Promise<AnalysisRun[]> {
  const res = await fetch(`${BASE_URL}/analysis-runs`);
  if (!res.ok) throw new Error("Failed to fetch analysis run history");
  return res.json();
}

/**
 * Persist the selected scenario analysis summary to SQLite.
 *
 * @param scenarioName - Scenario to save in the SQL audit trail.
 * @returns The newly saved analysis run summary.
 */
export async function saveAnalysisRun(
  scenarioName: string
): Promise<AnalysisRun> {
  const res = await fetch(
    `${BASE_URL}/analysis-runs/${encodeURIComponent(scenarioName)}`,
    { method: "POST" }
  );
  if (!res.ok) throw new Error(`Failed to save analysis run for ${scenarioName}`);
  return res.json();
}

/**
 * Delete a manually saved SQL analysis run.
 *
 * @param runId - Database id of the saved analysis run.
 */
export async function deleteAnalysisRun(runId: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/analysis-runs/${runId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to delete analysis run #${runId}`);
}
