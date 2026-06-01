/**
 * Sidebar.tsx — Scenario selector sidebar.
 *
 * Follows the dashboard-patterns SKILL.md layout pattern:
 * fixed sidebar with navigation/controls.
 */

import { Activity, ChevronRight } from "lucide-react";
import type { Scenario } from "../types";

interface SidebarProps {
  scenarios: Scenario[];
  selectedScenario: string;
  onSelectScenario: (name: string) => void;
}

export function Sidebar({
  scenarios,
  selectedScenario,
  onSelectScenario,
}: SidebarProps) {
  const selected = scenarios.find((s) => s.name === selectedScenario);

  return (
    <aside
      className="fixed inset-y-0 left-0 z-10 flex flex-col"
      style={{
        width: "280px",
        backgroundColor: "var(--color-bg-sidebar)",
        borderRight: "1px solid var(--color-border)",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-6 py-5"
        style={{ borderBottom: "1px solid var(--color-border)" }}
      >
        <div
          className="p-2 rounded-lg"
          style={{
            background:
              "linear-gradient(135deg, var(--color-accent-blue), var(--color-accent-violet))",
          }}
        >
          <Activity size={20} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <h1
            className="text-base font-bold tracking-tight"
            style={{ color: "var(--color-text-primary)" }}
          >
            RiskDash
          </h1>
          <p
            className="text-xs font-medium"
            style={{ color: "var(--color-text-muted)" }}
          >
            Portfolio Stress Tester
          </p>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="px-4 pt-6 pb-2">
        <p
          className="text-xs font-semibold uppercase tracking-widest px-2 mb-3"
          style={{ color: "var(--color-text-muted)" }}
        >
          Scenarios
        </p>
        <nav className="flex flex-col gap-1">
          {scenarios.map((scenario) => {
            const isActive = scenario.name === selectedScenario;
            return (
              <button
                key={scenario.name}
                id={`scenario-btn-${scenario.name.replace(/\s+/g, "-").toLowerCase()}`}
                onClick={() => onSelectScenario(scenario.name)}
                className="group flex items-center justify-between w-full text-left px-3 py-2.5 rounded-lg transition-all duration-200 cursor-pointer"
                style={{
                  backgroundColor: isActive
                    ? "rgba(59, 130, 246, 0.12)"
                    : "transparent",
                  color: isActive
                    ? "var(--color-accent-blue)"
                    : "var(--color-text-secondary)",
                  border: isActive
                    ? "1px solid rgba(59, 130, 246, 0.2)"
                    : "1px solid transparent",
                }}
              >
                <span className="text-sm font-medium">{scenario.name}</span>
                <ChevronRight
                  size={14}
                  className="transition-transform duration-200"
                  style={{
                    opacity: isActive ? 1 : 0,
                    transform: isActive ? "translateX(0)" : "translateX(-4px)",
                  }}
                />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Scenario Detail */}
      {selected && (
        <div className="px-4 mt-4">
          <div
            className="p-4 rounded-xl"
            style={{
              backgroundColor: "var(--color-bg-card)",
              border: "1px solid var(--color-border)",
            }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wider mb-2"
              style={{ color: "var(--color-text-muted)" }}
            >
              Period
            </p>
            <p
              className="text-sm font-medium mb-3"
              style={{ color: "var(--color-text-primary)" }}
            >
              {selected.start_date} — {selected.end_date}
            </p>
            <p
              className="text-xs font-semibold uppercase tracking-wider mb-2"
              style={{ color: "var(--color-text-muted)" }}
            >
              Context
            </p>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--color-text-secondary)" }}
            >
              {selected.description}
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div
        className="mt-auto px-6 py-4 flex items-center gap-2"
        style={{ borderTop: "1px solid var(--color-border)" }}
      >
        <div className="pulse-dot" />
        <span
          className="text-xs font-medium"
          style={{ color: "var(--color-text-muted)" }}
        >
          Live data connected
        </span>
      </div>
    </aside>
  );
}
