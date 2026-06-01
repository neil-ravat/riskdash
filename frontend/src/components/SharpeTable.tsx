/**
 * SharpeTable.tsx — Sharpe ratio & cumulative returns summary table.
 *
 * Displays per-asset performance metrics in a styled data table
 * following the dashboard-patterns SKILL.md aesthetic.
 */

import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface SharpeTableProps {
  sharpeRatios: Record<string, number>;
  cumulativeReturns: Record<string, number>;
}

export function SharpeTable({
  sharpeRatios,
  cumulativeReturns,
}: SharpeTableProps) {
  const tickers = Object.keys(sharpeRatios);

  return (
    <div className="glass-card p-6 animate-fade-in-delay-3">
      <h3
        className="text-sm font-semibold uppercase tracking-wider mb-1"
        style={{ color: "var(--color-text-muted)" }}
      >
        Performance Summary
      </h3>
      <h2
        className="text-lg font-bold mb-6"
        style={{ color: "var(--color-text-primary)" }}
      >
        Asset-Level Metrics
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr
              style={{
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <th
                className="text-left text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Asset
              </th>
              <th
                className="text-right text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Cumulative Return
              </th>
              <th
                className="text-right text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Sharpe Ratio
              </th>
              <th
                className="text-center text-xs font-semibold uppercase tracking-wider py-3 px-4"
                style={{ color: "var(--color-text-muted)" }}
              >
                Signal
              </th>
            </tr>
          </thead>
          <tbody>
            {tickers.map((ticker) => {
              const ret = cumulativeReturns[ticker];
              const sharpe = sharpeRatios[ticker];
              const isPositive = ret >= 0;
              const sharpeGood = sharpe >= 1;

              return (
                <tr
                  key={ticker}
                  className="transition-colors duration-150"
                  style={{
                    borderBottom: "1px solid var(--color-border-subtle)",
                  }}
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
                      className="text-sm font-semibold"
                      style={{ color: "var(--color-text-primary)" }}
                    >
                      {ticker.replace(".NS", "")}
                    </span>
                    <span
                      className="ml-2 text-xs"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      NSE
                    </span>
                  </td>
                  <td className="text-right py-3.5 px-4">
                    <span
                      className="text-sm font-mono font-semibold"
                      style={{
                        color: isPositive
                          ? "var(--color-positive)"
                          : "var(--color-negative)",
                      }}
                    >
                      {isPositive ? "+" : ""}
                      {ret.toFixed(2)}%
                    </span>
                  </td>
                  <td className="text-right py-3.5 px-4">
                    <span
                      className="text-sm font-mono font-semibold"
                      style={{
                        color: sharpeGood
                          ? "var(--color-positive)"
                          : "var(--color-text-secondary)",
                      }}
                    >
                      {sharpe.toFixed(3)}
                    </span>
                  </td>
                  <td className="text-center py-3.5 px-4">
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{
                        color: isPositive
                          ? "var(--color-positive)"
                          : "var(--color-negative)",
                        backgroundColor: isPositive
                          ? "rgba(16, 185, 129, 0.12)"
                          : "rgba(244, 63, 94, 0.12)",
                      }}
                    >
                      {isPositive ? (
                        <ArrowUpRight size={12} />
                      ) : (
                        <ArrowDownRight size={12} />
                      )}
                      {isPositive ? "Outperform" : "Underperform"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
