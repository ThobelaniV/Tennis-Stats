import type { PointData, Side } from "../../types";
import {
  AceIcon,
  DoubleFaultIcon,
  TrophyIcon,
  UnforcedErrorIcon,
} from "../dashboard/icons";

type PointButtonsProps = {
  // Who is serving the point being recorded -- drives the Ace/Aced label and
  // is stamped onto the emitted point.
  currentServer: Side;
  // Which serve attempt the current point is on (1 or 2). Owned by the parent:
  // every point starts on 1, a first-serve fault moves it to 2.
  serveAttempt: 1 | 2;
  // Rally outcome picked so far for the in-progress point. Lifted to the parent
  // so the left and right copies of this grid always show the same state.
  pendingRally: "WON" | "LOST" | null;
  onPendingRally: (outcome: "WON" | "LOST") => void;
  // A fault on the first serve -- moves to the second serve, no point recorded.
  onFault: () => void;
  onPointRecorded: (point: PointData) => void;
  disabled?: boolean;
  // Optional styling hook when more than one copy is on screen.
  side?: "left" | "right";
};

const RALLY_LENGTHS = [1, 2, 3, 4, 5, 10];

// The point-recording controls, shown once on each half of the live match
// screen so the coach can reach them from either side. All the in-progress
// state lives in the parent, so both copies stay in lock-step.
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
  const aceLabel = currentServer === "A" ? "Ace" : "Aced";
  const faultLabel = serveAttempt === 1 ? "Fault" : "Double Fault";

  const recordAce = () => {
    if (disabled) return;
    onPointRecorded({ serveOutcome: "ACE", rallyLength: 1, server: currentServer });
  };

  const recordFault = () => {
    if (disabled) return;
    if (serveAttempt === 1) {
      // First serve missed -- a second serve follows, the point isn't lost yet.
      onFault();
      return;
    }
    // Second serve also missed -- a double fault, the point is over.
    onPointRecorded({ serveOutcome: "DOUBLE_FAULT", server: currentServer });
  };

  const chooseRallyLength = (length: number) => {
    if (disabled || !pendingRally) return;
    onPointRecorded({
      serveOutcome: serveAttempt === 1 ? "FIRST_SERVE" : "SECOND_SERVE",
      rallyOutcome: pendingRally,
      rallyLength: length,
      server: currentServer,
    });
  };

  return (
    <div className={`point-buttons${side ? ` point-buttons-${side}` : ""}`}>
      <div className="pb-grid">
        <button type="button" className="point-button" onClick={recordAce} disabled={disabled}>
          <AceIcon size={22} />
          <span>{aceLabel}</span>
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
          {RALLY_LENGTHS.map((length) => {
            const label = length === 5 ? "5+" : length === 10 ? "10+" : String(length);

            return (
              <button
                key={length}
                type="button"
                className="rally-length-button"
                onClick={() => chooseRallyLength(length)}
                disabled={disabled || !pendingRally}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="pb-hint">
        {disabled
          ? "Match complete"
          : pendingRally
            ? "Pick the rally length to record the point"
            : serveAttempt === 2
              ? "First-serve fault — second serve"
              : "Tap what happened on the point"}
      </p>
    </div>
  );
};

export default PointButtons;
