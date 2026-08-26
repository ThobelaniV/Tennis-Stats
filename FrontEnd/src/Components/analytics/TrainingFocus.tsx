const TrainingFocus = () => {
  const focusAreas = [
    {
      title: "Long Rally Performance",
      description:
        "Win percentage falls below 50% in rallies longer than 7 shots.",
    },
    {
      title: "Second Serve",
      description:
        "Focus on improving second-serve consistency and reducing double faults.",
    },
    {
      title: "First Serve",
      description:
        "Maintain the current first-serve percentage while improving points won.",
    },
  ];

  return (
    <section className="analytics-card training-focus">
      <h2>Training Focus</h2>

      <div className="training-list">
        {focusAreas.map((focus) => (
          <div
            className="training-item"
            key={focus.title}
          >
            <h3>{focus.title}</h3>
            <p>{focus.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TrainingFocus;