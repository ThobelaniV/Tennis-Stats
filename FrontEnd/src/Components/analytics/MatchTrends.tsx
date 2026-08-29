export type Trend = {
  label: string;
  performance: number;
};

type MatchTrendsProps = {
  trends: Trend[];
};

const MatchTrends = ({ trends }: MatchTrendsProps) => {
  return (
    <section className="analytics-card match-trends">
      <h2>Match Trends</h2>

      <p className="section-description">
        Percentage of games won per completed match, oldest to most recent.
      </p>

      {trends.length === 0 ? (
        <p className="empty-state">No completed matches in this period yet.</p>
      ) : (
        trends.map((trend, index) => (
          <div
            className="trend-row"
            key={`${trend.label}-${index}`}
          >
            <span>{trend.label}</span>

            <div className="trend-track">
              <div
                className="trend-value"
                style={{
                  width: `${trend.performance}%`,
                }}
              />
            </div>

            <strong>{trend.performance}%</strong>
          </div>
        ))
      )}
    </section>
  );
};

export default MatchTrends;
