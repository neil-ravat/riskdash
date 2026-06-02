/**
 * App.tsx — Main dashboard orchestration.
 *
 * Following the dashboard-patterns SKILL.md layout:
 * - Fixed sidebar (left)
 * - Sticky header
 * - CSS Grid content area with stat cards, charts, and tables
 *
 * All data is fetched once at the top level per SKILL.md anti-patterns:
 * "NEVER fetch data in every widget independently."
 */

import { useState, useEffect, useCallback } from "react";
import {
  deleteAnalysisRun,
  fetchScenarios,
  fetchAnalysis,
  fetchAnalysisRuns,
  saveAnalysisRun,
} from "./api";
import type { Scenario, AnalysisResponse, AnalysisRun } from "./types";

import { Sidebar } from "./components/Sidebar";
import { StatCard } from "./components/StatCard";
import { DrawdownChart } from "./components/DrawdownChart";
import { VolatilityChart } from "./components/VolatilityChart";
import { CorrelationMatrix } from "./components/CorrelationMatrix";
import { SharpeTable } from "./components/SharpeTable";
import { SqlAuditTrail } from "./components/SqlAuditTrail";
import { DashboardSkeleton } from "./components/DashboardSkeleton";

import {
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  BarChart3,
  Calendar,
  Database,
} from "lucide-react";

export default function App() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string>("");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [analysisRuns, setAnalysisRuns] = useState<AnalysisRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingRun, setSavingRun] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [deletingRunId, setDeletingRunId] = useState<number | null>(null);

  const loadAnalysis = useCallback(async (scenarioName: string) => {
    setLoading(true);
    setError(null);
    setSaveStatus(null);
    try {
      const data = await fetchAnalysis(scenarioName);
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load scenario list on mount
  useEffect(() => {
    fetchScenarios()
      .then((data) => {
        setScenarios(data);
        void fetchAnalysisRuns().then(setAnalysisRuns);
        if (data.length > 0) {
          const initialScenario = data[0].name;
          setSelectedScenario(initialScenario);
          void loadAnalysis(initialScenario);
        } else {
          setLoading(false);
        }
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [loadAnalysis]);

  const handleSelectScenario = useCallback(
    (scenarioName: string) => {
      setSelectedScenario(scenarioName);
      void loadAnalysis(scenarioName);
    },
    [loadAnalysis],
  );

  const handleSaveAnalysisRun = useCallback(async () => {
    if (!selectedScenario) return;

    setSavingRun(true);
    setSaveStatus(null);
    try {
      await saveAnalysisRun(selectedScenario);
      setAnalysisRuns(await fetchAnalysisRuns());
      setSaveStatus("Saved");
    } catch (err) {
      setSaveStatus(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingRun(false);
    }
  }, [selectedScenario]);

  const handleDeleteAnalysisRun = useCallback(async (runId: number) => {
    setDeletingRunId(runId);
    try {
      await deleteAnalysisRun(runId);
      setAnalysisRuns((runs) => runs.filter((run) => run.id !== runId));
    } catch (err) {
      setSaveStatus(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingRunId(null);
    }
  }, []);

  // Error state
  if (error && !analysis) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "var(--color-bg-primary)" }}
      >
        <div className="glass-card p-8 text-center" style={{ maxWidth: 400 }}>
          <ShieldAlert
            size={48}
            className="mx-auto mb-4"
            style={{ color: "var(--color-negative)" }}
          />
          <h2
            className="text-lg font-bold mb-2"
            style={{ color: "var(--color-text-primary)" }}
          >
            Connection Error
          </h2>
          <p
            className="text-sm mb-4"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {error}
          </p>
          <p
            className="text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            Ensure the FastAPI backend is running on port 8000.
          </p>
        </div>
      </div>
    );
  }

  // Sidebar skeleton while scenarios load
  if (scenarios.length === 0) {
    return (
      <div
        className="min-h-screen"
        style={{ backgroundColor: "var(--color-bg-primary)" }}
      >
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "var(--color-bg-primary)" }}
    >
      <Sidebar
        scenarios={scenarios}
        selectedScenario={selectedScenario}
        onSelectScenario={handleSelectScenario}
      />

      {/* Main content — offset by sidebar width */}
      <main style={{ paddingLeft: "280px" }}>
        {/* Sticky Header */}
        <header
          className="sticky top-0 z-10 px-8 py-4 flex items-center justify-between"
          style={{
            backgroundColor: "rgba(11, 15, 26, 0.85)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <div>
            <h1
              className="text-xl font-bold tracking-tight"
              style={{ color: "var(--color-text-primary)" }}
            >
              Portfolio Stress Testing
            </h1>
            {analysis && (
              <div className="flex items-center gap-2 mt-0.5">
                <Calendar
                  size={12}
                  style={{ color: "var(--color-text-muted)" }}
                />
                <p
                  className="text-xs font-medium"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {analysis.scenario.name} — {analysis.scenario.start_date} to{" "}
                  {analysis.scenario.end_date}
                </p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {analysis && (
              <button
                type="button"
                onClick={handleSaveAnalysisRun}
                disabled={savingRun}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                style={{
                  color: "var(--color-accent-cyan)",
                  backgroundColor: "rgba(6, 182, 212, 0.12)",
                  border: "1px solid rgba(6, 182, 212, 0.24)",
                }}
              >
                <Database size={14} />
                {savingRun ? "Saving..." : saveStatus ?? "Save SQL Run"}
              </button>
            )}
            <div className="flex items-center gap-2">
              <BarChart3
                size={16}
                style={{ color: "var(--color-accent-blue)" }}
              />
              <span
                className="text-xs font-semibold"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {analysis
                  ? `${Object.keys(analysis.sharpe_ratios).length} Assets`
                  : "Loading..."}
              </span>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        {loading || !analysis ? (
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="glass-card p-6">
                  <div
                    className="skeleton mb-3"
                    style={{ height: 14, width: 100 }}
                  />
                  <div
                    className="skeleton"
                    style={{ height: 28, width: 140 }}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="glass-card p-6">
                  <div
                    className="skeleton mb-6"
                    style={{ height: 20, width: 200 }}
                  />
                  <div
                    className="skeleton"
                    style={{ height: 280, width: "100%" }}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-8">
            {/* KPI Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="animate-fade-in">
                <StatCard
                  title="Top Asset"
                  value={analysis.kpis.best_asset.ticker.replace(".NS", "")}
                  change={`${analysis.kpis.best_asset.return_pct! > 0 ? "+" : ""}${analysis.kpis.best_asset.return_pct}%`}
                  changeType={
                    analysis.kpis.best_asset.return_pct! >= 0
                      ? "positive"
                      : "negative"
                  }
                  icon={TrendingUp}
                  accentColor="var(--color-accent-emerald)"
                />
              </div>
              <div className="animate-fade-in-delay-1">
                <StatCard
                  title="Underperformer"
                  value={analysis.kpis.worst_asset.ticker.replace(".NS", "")}
                  change={`${analysis.kpis.worst_asset.return_pct}%`}
                  changeType={
                    analysis.kpis.worst_asset.return_pct! >= 0
                      ? "positive"
                      : "negative"
                  }
                  icon={TrendingDown}
                  accentColor="var(--color-accent-rose)"
                />
              </div>
              <div className="animate-fade-in-delay-2">
                <StatCard
                  title="Max Drawdown"
                  value={analysis.kpis.max_drawdown.ticker.replace(".NS", "")}
                  change={`${analysis.kpis.max_drawdown.drawdown_pct}%`}
                  changeType="negative"
                  icon={ShieldAlert}
                  accentColor="var(--color-accent-amber)"
                />
              </div>
            </div>

            {/* Drawdown Row */}
            <div className="grid grid-cols-1 mt-6">
              <DrawdownChart data={analysis.drawdown} />
            </div>

            {/* Volatility Model Comparison */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
              <VolatilityChart
                data={analysis.volatility}
                eyebrow="Responsive Risk Model"
                title="EWMA Volatility"
              />
              <VolatilityChart
                data={analysis.rolling_volatility}
                eyebrow="Equal-Weight Baseline"
                title="30-Day Rolling Volatility"
              />
            </div>

            {/* Bottom Row — Correlation + Sharpe Table */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
              <CorrelationMatrix data={analysis.correlation} />
              <SharpeTable
                sharpeRatios={analysis.sharpe_ratios}
                cumulativeReturns={analysis.cumulative_returns}
              />
            </div>

            <div className="grid grid-cols-1 mt-6">
              <SqlAuditTrail
                runs={analysisRuns}
                deletingRunId={deletingRunId}
                onDeleteRun={handleDeleteAnalysisRun}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
