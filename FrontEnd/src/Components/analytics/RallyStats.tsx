import type { RallyBucket } from "../../utils/pointStats";

type RallyStatsProps = {
  buckets: RallyBucket[];
};

const RallyStats = ({ buckets }: RallyStatsProps) => {
  return (
    <section className="analytics-card">
      <h2>Rally Performance</h2>

      {buckets.map((bucket) => (
        <div
          className="rally-row"
          key={bucket.range}
        >
          <div className="rally-label">
            <span>{bucket.range}</span>
            <strong>{bucket.sampleSize > 0 ? `${bucket.winPercentage}%` : "—"}</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-value"
              style={{
                width: `${bucket.winPercentage}%`,
              }}
            />
          </div>
        </div>
      ))}
    </section>
  );
};

export default RallyStats;
