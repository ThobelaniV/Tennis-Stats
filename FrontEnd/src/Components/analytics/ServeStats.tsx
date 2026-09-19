import type { PointStats } from "../../utils/pointStats";

type ServeStatsProps = {
  stats: PointStats;
};

const ServeStats = ({ stats }: ServeStatsProps) => {
  // Percentages get the same win-rate-style bar as Court Surface Performance;
  // Aces/Double Faults are raw counts with no natural 0-100 scale, so they
  // stay plain label/value rows.
  const barRows = [
    { label: "First Serve %", percent: stats.firstServePercentage, color: "serve-bar-blue" },
    { label: "First Serve Points Won", percent: stats.firstServePointsWonPercentage, color: "serve-bar-green" },
    { label: "Second Serve Points Won", percent: stats.secondServePointsWonPercentage, color: "serve-bar-purple" },
  ];

  const countRows = [
    { label: "Aces", value: stats.aces },
    { label: "Double Faults", value: stats.doubleFaults },
  ];

  return (
    <section className="serve-stats">
      <div className="analytics-surface-list">
        {barRows.map((row) => (
          <div className="analytics-surface-row" key={row.label}>
            <span>{row.label}</span>

            <div className="analytics-surface-track">
              <i
                className={row.color}
                style={{ width: `${row.percent}%` }}
              />
            </div>

            <strong>{row.percent}%</strong>
          </div>
        ))}
      </div>

      <div className="serve-stats-counts">
        {countRows.map((row) => (
          <div className="analytics-row" key={row.label}>
            <span>{row.label}</span>
            <strong>{row.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ServeStats;
