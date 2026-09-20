import type { PointData, Side } from "../../types";
import {
  AceIcon,
  DoubleFaultIcon,
  TrophyIcon,
  UnforcedErrorIcon,
} from "../dashboard/icons";

type PointButtonsProps = {
  currentServer: Side;
  serveAttempt: 1 | 2;
  pendingRally: "WON" | "LOST" | null;
  onPendingRally: (outcome: "WON" | "LOST") => void;
  onFault: () => void;
  onPointRecorded: (point: PointData) => void;
  disabled?: boolean;
  side?: "left" | "right";
};

// Each range records its midpoint as the point's rallyLength -- the closest
// single number a coach could otherwise have tapped exactly.
const RALLY_LENGTHS = [
  { value: 2, label: "1-3" },
  { value: 5, label: "4-6" },
  { value: 8, label: "7-9" },
  { value: 11, label: "10-12" },
  { value: 14, label: "13+" },
];

const PointButtons = ({
  currentServer,
  serveAttempt,
  pendingRally,
  onPendingRally,
  onFault,
  onPointRecorded,
  disabled = false,
  side,
}: PointButtonsProps) => {
  const faultLabel = serveAttempt === 1 ? "Fault" : "Double Fault";

  const recordAce = () => {
    if (disabled) return;
    onPointRecorded({
      serveOutcome: "ACE",
      rallyLength: 1,
      server: currentServer,
      breakPoint: false,
    });
  };

  const recordFault = () => {
    if (disabled) return;
    if (serveAttempt === 1) {
      onFault();
      return;
    }
    onPointRecorded({
      serveOutcome: "DOUBLE_FAULT",
      server: currentServer,
      breakPoint: false,
    });
  };

  const chooseRallyLength = (length: number) => {
    if (disabled || !pendingRally) return;
    onPointRecorded({
      serveOutcome: serveAttempt === 1 ? "FIRST_SERVE" : "SECOND_SERVE",
      rallyOutcome: pendingRally,
      rallyLength: length,
      server: currentServer,
      breakPoint: false,
    });
  };

  return (
    <div className={`point-buttons${side ? ` point-buttons-${side}` : ""}`}>
      <div className="pb-grid">
        <button type="button" className="point-button" onClick={recordAce} disabled={disabled}>
          <AceIcon size={22} />
          <span>Ace</span>
        </button>

        <button type="button" className="point-button danger" onClick={recordFault} disabled={disabled}>
          <DoubleFaultIcon size={22} />
          <span>{faultLabel}</span>
        </button>

        <button
          type="button"
          className={`point-button ${pendingRally === "WON" ? "selected" : ""}`}
          onClick={() => onPendingRally("WON")}
          disabled={disabled}
        >
          <TrophyIcon size={22} />
          <span>Rally Won</span>
        </button>

        <button
          type="button"
          className={`point-button ${pendingRally === "LOST" ? "selected" : ""}`}
          onClick={() => onPendingRally("LOST")}
          disabled={disabled}
        >
          <UnforcedErrorIcon size={22} />
          <span>Rally Lost</span>
        </button>
      </div>

      <div className="pb-rally" aria-disabled={!pendingRally}>
        <span className="pb-rally-label">Rally length</span>
        <div className="pb-rally-grid">
          {RALLY_LENGTHS.map((range) => (
            <button
              key={range.label}
              type="button"
              className="rally-length-button"
              onClick={() => chooseRallyLength(range.value)}
              disabled={disabled || !pendingRally}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <p className="pb-hint">
        {disabled
          ? "Saving score…"
          : pendingRally
            ? "Tap the rally length to record the point"
            : serveAttempt === 2
              ? "First-serve fault — second serve"
              : "Tap what happened on the point"}
      </p>
    </div>
  );
};

export default PointButtons;
