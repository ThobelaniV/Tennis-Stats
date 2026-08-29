import type { PointStats } from "../../utils/pointStats";

type ServeStatsProps = {
  stats: PointStats;
};

const ServeStats = ({ stats }: ServeStatsProps) => {
  const rows = [
    { label: "First Serve %", value: `${stats.firstServePercentage}%` },
    { label: "First Serve Points Won", value: `${stats.firstServePointsWonPercentage}%` },
    { label: "Second Serve Points Won", value: `${stats.secondServePointsWonPercentage}%` },
    { label: "Aces", value: String(stats.aces) },
    { label: "Double Faults", value: String(stats.doubleFaults) },
  ];

  return (
    <section className="analytics-card">
      <h2>Serve Performance</h2>

      {rows.map((row) => (
        <div
          className="analytics-row"
          key={row.label}
        >
          <span>{row.label}</span>
          <strong>{row.value}</strong>
        </div>
      ))}
    </section>
  );
};

export default ServeStats;
