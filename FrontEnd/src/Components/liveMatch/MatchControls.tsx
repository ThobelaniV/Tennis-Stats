type MatchControlsProps = {
  onUndo: () => void;
  onEndMatch: () => void;
};

const MatchControls = ({
  onUndo,
  onEndMatch,
}: MatchControlsProps) => {
  return (
    <div className="match-controls">
      <button
        className="undo-button"
        onClick={onUndo}
      >
        ↶ Undo Last Point
      </button>

      <button
        className="end-match-button"
        onClick={onEndMatch}
      >
        End Match
      </button>
    </div>
  );
};

export default MatchControls;