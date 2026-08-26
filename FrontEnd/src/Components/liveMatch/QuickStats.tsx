type QuickStatsProps = {
  aces: number;
  doubleFaults: number;
  firstServePercentage: number;
  rallyWinPercentage: number;
  averageRallyLength: number;
};

const QuickStats = ({
  aces,
  doubleFaults,
  firstServePercentage,
  rallyWinPercentage,
  averageRallyLength,
}: QuickStatsProps) => {
  return (
    <aside className="quick-stats">
      <h3>Quick Stats</h3>

      <div className="stat-row">
        <span>Aces</span>
        <strong>{aces}</strong>
      </div>

      <div className="stat-row">
        <span>Double Faults</span>
        <strong>{doubleFaults}</strong>
      </div>

      <div className="stat-row">
        <span>First Serve</span>
        <strong>{firstServePercentage}%</strong>
      </div>

      <div className="stat-row">
        <span>Rally Win %</span>
        <strong>{rallyWinPercentage}%</strong>
      </div>

      <div className="stat-row">
        <span>Avg Rally</span>
        <strong>{averageRallyLength}</strong>
      </div>
    </aside>
  );
};

export default QuickStats;