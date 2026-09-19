export type Trend = {
  label: string;
  performance: number;
};

type MatchTrendsProps = {
  trends: Trend[];
};

const MatchTrends = ({ trends }: MatchTrendsProps) => {
  return (
    <section className="match-trends">
      <p className="section-description">
        Percentage of games won per completed match, oldest to most recent.
      </p>

      {trends.length === 0 ? (
        <p className="empty-state">No completed matches in this period yet.</p>
      ) : (
        <div className="trend-list">
          {trends.map((trend, index) => (
            <div
              className="trend-row"
              key={`${trend.label}-${index}`}
            >
              <span>{trend.label}</span>

              <div className="trend-track">
                <i
                  className="trend-value"
                  style={{
                    width: `${trend.performance}%`,
                  }}
                />
              </div>

              <strong>{trend.performance}%</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default MatchTrends;
