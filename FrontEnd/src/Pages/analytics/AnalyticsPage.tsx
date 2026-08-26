import AnalyticsFilters from "../../Components/Analytics/AnalyticsFilters";
import StatCard from "../../Components/Analytics/StatCard";
import ServeStats from "../../Components/Analytics/ServeStats";
import RallyStats from "../../Components/Analytics/RallyStats";
import MatchTrends from "../../Components/Analytics/MatchTrends";
import TrainingFocus from "../../Components/Analytics/TrainingFocus";
import "./AnalyticsPage.css";

const AnalyticsPage = () => {
  const summaryStats = [
    {
      title: "First Serve %",
      value: "68%",
      description: "Across selected matches",
    },
    {
      title: "Aces",
      value: "14",
      description: "Total aces",
    },
    {
      title: "Rally Win %",
      value: "57%",
      description: "Points won in rallies",
    },
    {
      title: "Average Rally",
      value: "4.8",
      description: "Shots per rally",
    },
  ];

  return (
    <div className="analytics-page">
      <header className="analytics-header">
        <div>
          <h1>Analytics</h1>
          <p>Review player performance and identify training areas.</p>
        </div>
      </header>

      <AnalyticsFilters />

      <section className="summary-grid">
        {summaryStats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            description={stat.description}
          />
        ))}
      </section>

      <section className="analytics-grid">
        <ServeStats />
        <RallyStats />
      </section>

      <MatchTrends />

      <TrainingFocus />
    </div>
  );
};

export default AnalyticsPage;