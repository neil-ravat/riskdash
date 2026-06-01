/**
 * DashboardSkeleton.tsx — Loading skeleton per SKILL.md pattern.
 *
 * Displays animated placeholder shapes while data is loading,
 * preventing flash-of-empty-state (anti-pattern from SKILL.md).
 */

export function DashboardSkeleton() {
  return (
    <div className="animate-fade-in" style={{ paddingLeft: "280px" }}>
      {/* Header skeleton */}
      <div
        className="px-8 py-5"
        style={{ borderBottom: "1px solid var(--color-border)" }}
      >
        <div className="skeleton" style={{ height: 24, width: 300 }} />
      </div>

      <div className="p-8">
        {/* KPI row */}
        <div
          className="grid gap-6"
          style={{ gridTemplateColumns: "repeat(3, 1fr)" }}
        >
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass-card p-6">
              <div
                className="skeleton mb-3"
                style={{ height: 14, width: 100 }}
              />
              <div className="skeleton" style={{ height: 28, width: 140 }} />
            </div>
          ))}
        </div>

        {/* Chart row */}
        <div
          className="grid gap-6 mt-6"
          style={{ gridTemplateColumns: "repeat(2, 1fr)" }}
        >
          {[...Array(2)].map((_, i) => (
            <div key={i} className="glass-card p-6">
              <div
                className="skeleton mb-2"
                style={{ height: 14, width: 120 }}
              />
              <div
                className="skeleton mb-6"
                style={{ height: 20, width: 200 }}
              />
              <div className="skeleton" style={{ height: 280, width: "100%" }} />
            </div>
          ))}
        </div>

        {/* Table skeleton */}
        <div className="glass-card p-6 mt-6">
          <div
            className="skeleton mb-2"
            style={{ height: 14, width: 160 }}
          />
          <div
            className="skeleton mb-6"
            style={{ height: 20, width: 240 }}
          />
          <div className="flex flex-col gap-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="skeleton"
                style={{ height: 48, width: "100%" }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
