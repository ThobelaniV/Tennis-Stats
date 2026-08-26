import { useState } from "react";

const AnalyticsFilters = () => {
  const [player, setPlayer] = useState("john");
  const [period, setPeriod] = useState("5");

  return (
    <section className="analytics-filters">
      <div className="filter-group">
        <label htmlFor="player">Player</label>

        <select
          id="player"
          value={player}
          onChange={(event) => setPlayer(event.target.value)}
        >
          <option value="john">John Smith</option>
          <option value="sarah">Sarah Adams</option>
          <option value="david">David Williams</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="period">Period</label>

        <select
          id="period"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
        >
          <option value="1">Last Match</option>
          <option value="5">Last 5 Matches</option>
          <option value="10">Last 10 Matches</option>
          <option value="all">All Matches</option>
        </select>
      </div>
    </section>
  );
};

export default AnalyticsFilters;