import { Link } from "react-router-dom";
import type { Player } from "../../types";

type TrainingFocusProps = {
  player: Player | undefined;
};

// Reads the same coach-authored "Suggested training" note edited on the
// player's own analytics page -- no separate fabricated focus areas here.
const TrainingFocus = ({ player }: TrainingFocusProps) => {
  const lines = (player?.suggestedTraining ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section className="analytics-card training-focus">
      <h2>Training Focus</h2>

      {lines.length === 0 ? (
        <p className="empty-state">
          {player ? (
            <>
              No suggested training added yet. Add some from{" "}
              <Link to={`/players/${player.id}`}>this player's profile</Link>.
            </>
          ) : (
            "Select a player to see their training focus."
          )}
        </p>
      ) : (
        <div className="training-list">
          {lines.map((line, index) => (
            <div
              className="training-item"
              key={index}
            >
              <p>{line}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default TrainingFocus;
