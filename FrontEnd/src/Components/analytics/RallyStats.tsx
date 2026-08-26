const RallyStats = () => {
  const rallyStats = [
    {
      range: "1–3 shots",
      winPercentage: 61,
    },
    {
      range: "4–6 shots",
      winPercentage: 55,
    },
    {
      range: "7–9 shots",
      winPercentage: 48,
    },
    {
      range: "10+ shots",
      winPercentage: 42,
    },
  ];

  return (
    <section className="analytics-card">
      <h2>Rally Performance</h2>

      {rallyStats.map((stat) => (
        <div
          className="rally-row"
          key={stat.range}
        >
          <div className="rally-label">
            <span>{stat.range}</span>
            <strong>{stat.winPercentage}%</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-value"
              style={{
                width: `${stat.winPercentage}%`,
              }}
            />
          </div>
        </div>
      ))}
    </section>
  );
};

export default RallyStats;