import type { PointData, Side } from "../../types";
import { useEffect, useState } from "react";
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

const RALLY_LENGTHS = [1, 2, 3, 4, 5, 10];
const SHOT_TYPES = [
  { value: "FOREHAND", label: "Forehand" },
  { value: "BACKHAND", label: "Backhand" },
  { value: "NET_VOLLEY", label: "Net/Volley" },
] as const;
const RALLY_ENDS = [
  { value: "WINNER", label: "Winner" },
  { value: "OPPONENT_HIT_NET", label: "Opp net" },
  { value: "OPPONENT_HIT_OUT", label: "Opp out" },
  { value: "PLAYER_HIT_NET", label: "Player net" },
  { value: "PLAYER_HIT_OUT", label: "Player out" },
] as const;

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
  const [shotType, setShotType] = useState<PointData['shotType']>();
  const [rallyEnd, setRallyEnd] = useState<PointData['rallyEnd']>();
  useEffect(() => {
    setShotType(undefined);
    setRallyEnd(undefined);
  }, [pendingRally, currentServer, serveAttempt]);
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

  const chooseShotType = (shotType: "FOREHAND" | "BACKHAND" | "NET_VOLLEY") => {
    if (disabled || !pendingRally) return;
    setShotType(shotType);
  };

  const chooseRallyLength = (length: number) => {
    if (disabled || !pendingRally) return;
    onPointRecorded({
      serveOutcome: serveAttempt === 1 ? "FIRST_SERVE" : "SECOND_SERVE",
      rallyOutcome: pendingRally,
      rallyLength: length,
      shotType,
      rallyEnd,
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
        <span className="pb-rally-label">Shot + rally end</span>
        <div className="pb-rally-grid pb-shot-grid">
          {SHOT_TYPES.map((shot) => (
            <button
              key={shot.value}
              type="button"
              className={`rally-length-button${shotType === shot.value ? ' selected' : ''}`}
              aria-pressed={shotType === shot.value}
              onClick={() => chooseShotType(shot.value)}
              disabled={disabled || !pendingRally}
            >
              {shot.label}
            </button>
          ))}
        </div>
        <div className="pb-rally-grid pb-end-grid">
          {RALLY_ENDS.map((end) => (
            <button
              key={end.value}
              type="button"
              className={`rally-length-button${rallyEnd === end.value ? ' selected' : ''}`}
              aria-pressed={rallyEnd === end.value}
              onClick={() => {
                if (disabled || !pendingRally) return;
                setRallyEnd(end.value);
              }}
              disabled={disabled || !pendingRally}
            >
              {end.label}
            </button>
          ))}
        </div>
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
          ? "Saving score…"
          : pendingRally
            ? "Optionally select the shot and ending, then tap rally length to record the point"
            : serveAttempt === 2
              ? "First-serve fault — second serve"
              : "Tap what happened on the point"}
      </p>
    </div>
  );
};

export default PointButtons;
