const MatchTrends = () => {
  const matches = [
    {
      match: "Match 1",
      performance: 64,
    },
    {
      match: "Match 2",
      performance: 69,
    },
    {
      match: "Match 3",
      performance: 58,
    },
    {
      match: "Match 4",
      performance: 73,
    },
    {
      match: "Match 5",
      performance: 70,
    },
  ];

  return (
    <section className="analytics-card match-trends">
      <h2>Match Trends</h2>

      <p className="section-description">
        Overall performance across recent matches.
      </p>

      {matches.map((match) => (
        <div
          className="trend-row"
          key={match.match}
        >
          <span>{match.match}</span>

          <div className="trend-track">
            <div
              className="trend-value"
              style={{
                width: `${match.performance}%`,
              }}
            />
          </div>

          <strong>{match.performance}%</strong>
        </div>
      ))}
    </section>
  );
};

export default MatchTrends;