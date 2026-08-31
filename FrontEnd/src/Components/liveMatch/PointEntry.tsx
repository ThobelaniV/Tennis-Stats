import { useState } from "react";
import type { PointData } from "../../Pages/liveMatch/LiveMatchPage";
import type { Side } from "../../types";
import {
  AceIcon,
  DoubleFaultIcon,
  TennisBallIcon,
  TrophyIcon,
  UnforcedErrorIcon,
} from "../dashboard/icons";
import { HelpButton } from "../common/HelpButton";

type PointEntryProps = {
  // Who is serving the point currently being recorded -- drives the
  // Ace/Aced label and gets stamped onto the point PointEntry emits.
  currentServer: Side;
  // Which serve attempt the current point is on (1 or 2) -- owned by the
  // parent. Starts at 1 for every point; a first-serve fault moves it to 2.
  serveAttempt: 1 | 2;
  // A fault on the first serve -- doesn't end the point, just moves it to the
  // second serve. The parent bumps serveAttempt to 2; no point is recorded.
  onFault: () => void;
  onPointRecorded: (point: PointData) => void;
  // The most recently recorded point (for the summary line at the bottom
  // of the card) plus the names to resolve its server.
  lastPoint: PointData | null;
  playerName: string;
  opponentName: string;
  // Undo the last recorded point -- lives here so it sits next to the
  // "Last point" line it undoes.
  onUndo: () => void;
  canUndo: boolean;
};

const describeLastPoint = (
  point: PointData,
  playerName: string,
  opponentName: string,
) => {
  const server = (point.server ?? "A") === "A" ? playerName : opponentName;

  let text = `${server} served · ${point.serveOutcome}`;

  if (point.rallyOutcome) {
    text += ` → Rally ${point.rallyOutcome.toLowerCase()}`;
  }

  if (point.rallyLength) {
    text += ` → ${point.rallyLength} shots`;
  }

  return text;
};

// Records one point at a time: arm the serve (labelled by serveAttempt), then
// record what happened to it. The parent remounts this component (via a
// changing `key`) after every fully-recorded point or an Undo, which is what
// resets armed/rallyOutcome back to their defaults -- no manual reset needed here.
const PointEntry = ({
  currentServer,
  serveAttempt,
  onFault,
  onPointRecorded,
  lastPoint,
  playerName,
  opponentName,
  onUndo,
  canUndo,
}: PointEntryProps) => {
  const [armed, setArmed] = useState(false);
  const [rallyOutcome, setRallyOutcome] = useState<"WON" | "LOST" | null>(null);
  const [selectedRallyLength, setSelectedRallyLength] = useState<number | null>(null);

  const armServe = () => {
    setArmed(true);
    setRallyOutcome(null);
    setSelectedRallyLength(null);
  };

  const recordAce = () => {
    if (!armed) return;
    onPointRecorded({ serveOutcome: "ACE", rallyLength: 1, server: currentServer });
  };

  const recordFault = () => {
    if (!armed) return;
    if (serveAttempt === 1) {
      // First serve missed -- an extra chance on the second serve, not a
      // lost point yet.
      onFault();
      setArmed(false);
      return;
    }
    // Second serve also missed -- a real double fault, the point is over.
    onPointRecorded({ serveOutcome: "DOUBLE_FAULT", server: currentServer });
  };

  const chooseRallyOutcome = (outcome: "WON" | "LOST") => {
    if (!armed) return;
    setRallyOutcome(outcome);
    setSelectedRallyLength(null);
  };

  const chooseRallyLength = (length: number) => {
    if (!armed || !rallyOutcome) return;
    setSelectedRallyLength(length);
    onPointRecorded({
      serveOutcome: serveAttempt === 1 ? "FIRST_SERVE" : "SECOND_SERVE",
      rallyOutcome,
      rallyLength: length,
      server: currentServer,
    });
  };

  const serveLabel = serveAttempt === 1 ? "First Serve" : "Second Serve";
  const aceLabel = currentServer === "A" ? "Ace" : "Aced";
  const faultLabel = serveAttempt === 1 ? "Fault" : "Double Fault";

  return (
    <section className="point-entry">
      <div className="help-head">
        <h2>Record Point</h2>
        <HelpButton title="the point capture system">
          <p>
            Capture one point at a time, in two steps.
          </p>
          <p>
            <strong>1. Arm the serve</strong> — tap “{serveLabel}”. Every point
            starts on the first serve.
          </p>
          <p>
            <strong>2. Record what happened:</strong> “Ace” wins the point on the
            serve. “Fault” on the first serve moves you to the second serve; a
            fault on the second serve is a double fault and loses the point.
            Otherwise tap “Rally Won” or “Rally Lost” and then the rally length
            (number of shots).
          </p>
          <p>
            The serve passes to the other player every two points, and the
            scoreboard arrow shows who is serving. “Undo” reverts the last
            recorded point.
          </p>
        </HelpButton>
      </div>

      <p className="step-label">
        {armed
          ? `Awaiting outcome of the ${serveLabel.toLowerCase()}`
          : serveAttempt === 2
            ? "First-serve fault — arm the second serve"
            : "Arm the serve to begin"}
      </p>

      <div className={`button-grid point-grid ${armed ? "armed" : ""}`}>
        <button
          className="point-button"
          onClick={armServe}
          disabled={armed}
        >
          <TennisBallIcon size={20} />
          <span>{serveLabel}</span>
        </button>

        <button
          className="point-button"
          onClick={recordAce}
          disabled={!armed}
        >
          <AceIcon size={20} />
          <span>{aceLabel}</span>
        </button>

        <button
          className="point-button danger"
          onClick={recordFault}
          disabled={!armed}
        >
          <DoubleFaultIcon size={20} />
          <span>{faultLabel}</span>
        </button>

        <button
          className={`point-button ${rallyOutcome === "WON" ? "selected" : ""}`}
          onClick={() => chooseRallyOutcome("WON")}
          disabled={!armed}
        >
          <TrophyIcon size={20} />
          <span>Rally Won</span>
        </button>

        <button
          className={`point-button ${rallyOutcome === "LOST" ? "selected" : ""}`}
          onClick={() => chooseRallyOutcome("LOST")}
          disabled={!armed}
        >
          <UnforcedErrorIcon size={20} />
          <span>Rally Lost</span>
        </button>

        <div className="rally-length-grid" aria-disabled={!rallyOutcome}>
          {[1, 2, 3, 4, 5, 10].map((length) => {
            const label = length === 5 ? "5+" : length === 10 ? "10+" : String(length);

            return (
              <button
                key={length}
                type="button"
                className={`rally-length-button ${selectedRallyLength === length ? "selected" : ""}`}
                onClick={() => chooseRallyLength(length)}
                disabled={!armed || !rallyOutcome}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="point-entry-last">
        <div className="pel-text">
          <strong>Last point:</strong>{" "}
          <span>
            {lastPoint
              ? describeLastPoint(lastPoint, playerName, opponentName)
              : "No point recorded yet"}
          </span>
        </div>

        <button
          type="button"
          className="undo-button"
          onClick={onUndo}
          disabled={!canUndo}
        >
          ↶ Undo
        </button>
      </div>
    </section>
  );
};

export default PointEntry;
