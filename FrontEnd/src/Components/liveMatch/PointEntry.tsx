import { useState } from "react";
import type { PointData } from "../../pages/LiveMatch/LiveMatchPage";

type PointEntryProps = {
  onPointRecorded: (point: PointData) => void;
};

const PointEntry = ({ onPointRecorded }: PointEntryProps) => {
  const [serveOutcome, setServeOutcome] = useState<string | null>(null);
  const [rallyOutcome, setRallyOutcome] = useState<string | null>(null);

  const resetPoint = () => {
    setServeOutcome(null);
    setRallyOutcome(null);
  };

  const recordAce = () => {
    onPointRecorded({
      serveOutcome: "ACE",
      rallyLength: 1,
    });

    resetPoint();
  };

  const recordDoubleFault = () => {
    onPointRecorded({
      serveOutcome: "DOUBLE_FAULT",
    });

    resetPoint();
  };

  const chooseServe = (serve: string) => {
    setServeOutcome(serve);
  };

  const chooseRallyOutcome = (outcome: string) => {
    if (!serveOutcome) {
      return;
    }

    setRallyOutcome(outcome);
  };

  const chooseRallyLength = (length: number) => {
    if (!serveOutcome || !rallyOutcome) {
      return;
    }

    onPointRecorded({
      serveOutcome,
      rallyOutcome,
      rallyLength: length,
    });

    resetPoint();
  };

  return (
    <section className="point-entry">
      <h2>Record Point</h2>

      <p className="step-label">Serve outcome</p>

      <div className="button-grid">
        <button
          className="point-button"
          onClick={recordAce}
        >
          ACE
        </button>

        <button
          className={`point-button ${
            serveOutcome === "FIRST_SERVE" ? "selected" : ""
          }`}
          onClick={() => chooseServe("FIRST_SERVE")}
        >
          FIRST SERVE
        </button>

        <button
          className={`point-button ${
            serveOutcome === "SECOND_SERVE" ? "selected" : ""
          }`}
          onClick={() => chooseServe("SECOND_SERVE")}
        >
          SECOND SERVE
        </button>

        <button
          className="point-button danger"
          onClick={recordDoubleFault}
        >
          DOUBLE FAULT
        </button>
      </div>

      {serveOutcome && (
        <>
          <p className="step-label">Rally outcome</p>

          <div className="button-grid two-columns">
            <button
              className={`point-button ${
                rallyOutcome === "WON" ? "selected" : ""
              }`}
              onClick={() => chooseRallyOutcome("WON")}
            >
              RALLY WON
            </button>

            <button
              className={`point-button ${
                rallyOutcome === "LOST" ? "selected" : ""
              }`}
              onClick={() => chooseRallyOutcome("LOST")}
            >
              RALLY LOST
            </button>
          </div>
        </>
      )}

      {rallyOutcome && (
        <>
          <p className="step-label">Rally length</p>

          <div className="rally-length">
            {[1, 2, 3, 4, 5].map((length) => (
              <button
                key={length}
                onClick={() => chooseRallyLength(length)}
              >
                {length === 5 ? "5+" : length}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default PointEntry;