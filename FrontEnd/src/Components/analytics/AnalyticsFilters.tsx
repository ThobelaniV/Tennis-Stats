import { fullName } from "../../utils/playerName";
import type { Player } from "../../types";

export type Period = "1" | "5" | "10" | "all";

type AnalyticsFiltersProps = {
  players: Player[];
  selectedPlayerId: string;
  onPlayerChange: (id: string) => void;
  period: Period;
  onPeriodChange: (period: Period) => void;
};

const AnalyticsFilters = ({
  players,
  selectedPlayerId,
  onPlayerChange,
  period,
  onPeriodChange,
}: AnalyticsFiltersProps) => {
  return (
    <section className="analytics-filters">
      <div className="filter-group">
        <label htmlFor="player">Player</label>

        <select
          id="player"
          value={selectedPlayerId}
          onChange={(event) => onPlayerChange(event.target.value)}
        >
          {players.map((player) => (
            <option key={player.id} value={player.id}>
              {fullName(player)}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="period">Period</label>

        <select
          id="period"
          value={period}
          onChange={(event) => onPeriodChange(event.target.value as Period)}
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
