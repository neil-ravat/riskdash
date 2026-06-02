/**
 * VolatilityChart.tsx — EWMA annualised volatility line chart.
 *
 * Uses Recharts for rendering volatility time series data.
 */

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { TimeSeriesData } from "../types";

const COLORS = ["#3b82f6", "#06b6d4", "#10b981", "#f59e0b", "#8b5cf6"];

const formatDateLabel = (label: unknown) => {
  const d = new Date(String(label ?? ""));
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const formatPercentage = (value: unknown) => {
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? `${numeric.toFixed(2)}%` : "";
};

interface VolatilityChartProps {
  data: TimeSeriesData;
  eyebrow?: string;
  title?: string;
}

export function VolatilityChart({
  data,
  eyebrow = "Volatility Monitor",
  title = "EWMA Volatility",
}: VolatilityChartProps) {
  const tickers = Object.keys(data.series);

  const chartData = data.dates.map((date, i) => {
    const point: Record<string, string | number> = { date };
    tickers.forEach((ticker) => {
      point[ticker] = data.series[ticker][i];
    });
    return point;
  });

  return (
    <div className="glass-card p-6 animate-fade-in-delay-2">
      <h3
        className="text-sm font-semibold uppercase tracking-wider mb-1"
        style={{ color: "var(--color-text-muted)" }}
      >
        {eyebrow}
      </h3>
      <h2
        className="text-lg font-bold mb-6"
        style={{ color: "var(--color-text-primary)" }}
      >
        {title}
      </h2>

      <div style={{ width: "100%", height: 280, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(30, 41, 59, 0.5)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={{ stroke: "#1e293b" }}
              tickLine={false}
              tickFormatter={(val: string) => {
                const d = new Date(val);
                return d.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }}
              minTickGap={40}
            />
            <YAxis
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val: number) => `${val}%`}
              width={50}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1a2332",
                border: "1px solid #1e293b",
                borderRadius: "10px",
                fontSize: "12px",
                color: "#f1f5f9",
              }}
              labelFormatter={formatDateLabel}
              formatter={formatPercentage}
            />
            {tickers.map((ticker, i) => (
              <Line
                key={ticker}
                type="monotone"
                dataKey={ticker}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
                activeDot={{
                  r: 4,
                  strokeWidth: 0,
                  fill: COLORS[i % COLORS.length],
                }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
