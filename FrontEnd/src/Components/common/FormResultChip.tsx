import "./FormResultChip.css";

type FormResultChipProps = {
  // "W" for a win, "L" for a loss.
  result: "W" | "L";
  // Chip edge length in px.
  size?: number;
};

// A recent-form result marker. A win is the gold crown with a "W" in its band;
// a loss is a red chip with an "L". Used on the dashboard, player analytics and
// the live match cards so every form strip looks the same.
export function FormResultChip({
  result,
  size = 22,
}: FormResultChipProps) {
  const won = result === "W";

  return (
    <span
      className={`form-chip form-chip--${won ? "win" : "loss"}`}
      style={{ width: size, height: size, fontSize: size }}
      title={won ? "Win" : "Loss"}
    >
      {won && (
        <img
          className="form-chip-crown"
          src="/crown.png"
          alt=""
          aria-hidden="true"
        />
      )}
      <span className="form-chip-label">{result}</span>
    </span>
  );
}
