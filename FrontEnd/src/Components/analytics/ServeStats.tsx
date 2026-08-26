const ServeStats = () => {
  const stats = [
    { label: "First Serve %", value: "68%" },
    { label: "First Serve Points Won", value: "72%" },
    { label: "Second Serve Points Won", value: "54%" },
    { label: "Aces", value: "14" },
    { label: "Double Faults", value: "6" },
  ];

  return (
    <section className="analytics-card">
      <h2>Serve Performance</h2>

      {stats.map((stat) => (
        <div
          className="analytics-row"
          key={stat.label}
        >
          <span>{stat.label}</span>
          <strong>{stat.value}</strong>
        </div>
      ))}
    </section>
  );
};

export default ServeStats;