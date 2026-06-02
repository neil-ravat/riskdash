/**
 * SqlAuditTrail.tsx - Recent scenario run history from SQLite.
 */

import { Database, Trash2 } from "lucide-react";
import type { AnalysisRun } from "../types";

interface SqlAuditTrailProps {
  runs: AnalysisRun[];
  deletingRunId?: number | null;
  onDeleteRun: (runId: number) => void;
}

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export function SqlAuditTrail({
  runs,
  deletingRunId = null,
  onDeleteRun,
}: SqlAuditTrailProps) {
  return (
    <div className="glass-card p-6 animate-fade-in-delay-3">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3
            className="text-sm font-semibold uppercase tracking-wider mb-1"
            style={{ color: "var(--color-text-muted)" }}
          >
            SQL Persistence Layer
          </h3>
          <h2
            className="text-lg font-bold"
            style={{ color: "var(--color-text-primary)" }}
          >
            Scenario Run Audit Trail
          </h2>
        </div>
        <div
          className="p-2 rounded-lg"
          style={{
            backgroundColor: "rgba(6, 182, 212, 0.12)",
            color: "var(--color-accent-cyan)",
          }}
        >
          <Database size={18} />
        </div>
      </div>

      <div className="overflow-x-auto">
        {runs.length === 0 ? (
          <div
            className="py-10 text-center text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            No saved SQL runs yet.
          </div>
        ) : (
          <table className="w-full">
          <thead>
            <tr style={{ borderBottom: "1px solid var(--color-border)" }}>
              <th
                className="text-left text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Run
              </th>
              <th
                className="text-left text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Scenario
              </th>
              <th
                className="text-right text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Top Asset
              </th>
              <th
                className="text-right text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Max DD
              </th>
              <th
                className="text-right text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Avg Sharpe
              </th>
              <th
                className="text-right text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr
                key={run.id}
                className="transition-colors duration-150"
                style={{ borderBottom: "1px solid var(--color-border-subtle)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    "var(--color-bg-card-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "transparent")
                }
              >
                <td className="py-3.5 px-4">
                  <span
                    className="text-sm font-mono font-semibold"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    #{run.id}
                  </span>
                  <span
                    className="block text-xs mt-0.5"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {formatDateTime(run.run_at)}
                  </span>
                </td>
                <td
                  className="py-3.5 px-4 text-sm font-medium"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {run.scenario_name}
                </td>
                <td className="text-right py-3.5 px-4">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: "var(--color-positive)" }}
                  >
                    {run.best_asset.replace(".NS", "")}
                  </span>
                  <span
                    className="block text-xs font-mono mt-0.5"
                    style={{ color: "var(--color-positive)" }}
                  >
                    +{run.best_return_pct.toFixed(2)}%
                  </span>
                </td>
                <td className="text-right py-3.5 px-4">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: "var(--color-negative)" }}
                  >
                    {run.max_drawdown_asset.replace(".NS", "")}
                  </span>
                  <span
                    className="block text-xs font-mono mt-0.5"
                    style={{ color: "var(--color-negative)" }}
                  >
                    {run.max_drawdown_pct.toFixed(2)}%
                  </span>
                </td>
                <td
                  className="text-right py-3.5 px-4 text-sm font-mono font-semibold"
                  style={{ color: "var(--color-text-primary)" }}
                >
                  {run.avg_sharpe_ratio.toFixed(3)}
                </td>
                <td className="text-right py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => onDeleteRun(run.id)}
                    disabled={deletingRunId === run.id}
                    aria-label={`Delete run ${run.id}`}
                    className="inline-flex items-center justify-center rounded-lg p-2 transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                    style={{
                      color: "var(--color-negative)",
                      backgroundColor: "rgba(244, 63, 94, 0.1)",
                      border: "1px solid rgba(244, 63, 94, 0.2)",
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
