/**
 * CorrelationMatrix.tsx — Heatmap-style correlation display.
 *
 * Renders the Pearson correlation matrix as a custom-styled
 * grid with color-coded cells. No external charting library needed.
 */

import type { CorrelationData } from "../types";

interface CorrelationMatrixProps {
  data: CorrelationData;
}

/**
 * Map a correlation value (-1 to +1) to a color.
 *
 * Uses a coolwarm gradient: blue (negative) → neutral → red (positive).
 *
 * @param value - Pearson correlation coefficient
 * @returns CSS color string
 */
function getCorrelationColor(value: number): string {
  if (value >= 0.7) return "rgba(244, 63, 94, 0.5)";
  if (value >= 0.4) return "rgba(244, 63, 94, 0.28)";
  if (value >= 0.1) return "rgba(244, 63, 94, 0.12)";
  if (value >= -0.1) return "rgba(100, 116, 139, 0.1)";
  if (value >= -0.4) return "rgba(59, 130, 246, 0.12)";
  if (value >= -0.7) return "rgba(59, 130, 246, 0.28)";
  return "rgba(59, 130, 246, 0.5)";
}

/**
 * Get text color based on correlation intensity.
 *
 * @param value - Pearson correlation coefficient
 * @returns CSS color string for the text
 */
function getTextColor(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 0.7) return "#ffffff";
  if (abs >= 0.4) return "#f1f5f9";
  return "#cbd5e1";
}

export function CorrelationMatrix({ data }: CorrelationMatrixProps) {
  const { labels, matrix } = data;

  // Shorten ticker names for display (remove .NS suffix)
  const shortLabels = labels.map((l) => l.replace(".NS", ""));

  return (
    <div className="glass-card p-6 animate-fade-in-delay-3">
      <h3
        className="text-sm font-semibold uppercase tracking-wider mb-1"
        style={{ color: "var(--color-text-muted)" }}
      >
        Diversification Efficacy
      </h3>
      <h2
        className="text-lg font-bold mb-2"
        style={{ color: "var(--color-text-primary)" }}
      >
        Cross-Asset Correlation
      </h2>
      <p
        className="text-sm mb-6"
        style={{ color: "var(--color-text-secondary)" }}
      >
        Values near 0 or negative indicate superior diversification benefits.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full" style={{ borderCollapse: "separate", borderSpacing: "3px" }}>
          <thead>
            <tr>
              <th style={{ width: 80 }} />
              {shortLabels.map((label) => (
                <th
                  key={label}
                  className="text-center text-xs font-semibold py-2 px-1"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={shortLabels[i]}>
                <td
                  className="text-right text-xs font-semibold pr-3 py-2"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {shortLabels[i]}
                </td>
                {row.map((value, j) => (
                  <td
                    key={j}
                    className="text-center text-sm font-mono font-semibold py-3 px-2 transition-all duration-200"
                    style={{
                      backgroundColor: getCorrelationColor(value),
                      color: getTextColor(value),
                      borderRadius: "var(--radius-sm)",
                      cursor: "default",
                      minWidth: 60,
                    }}
                    title={`${labels[i]} × ${labels[j]}: ${value.toFixed(3)}`}
                  >
                    {value.toFixed(2)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-6">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: "rgba(59, 130, 246, 0.4)" }}
          />
          <span
            className="text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            Negative
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: "rgba(100, 116, 139, 0.15)" }}
          />
          <span
            className="text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            Neutral
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: "rgba(244, 63, 94, 0.4)" }}
          />
          <span
            className="text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            Positive
          </span>
        </div>
      </div>
    </div>
  );
}
