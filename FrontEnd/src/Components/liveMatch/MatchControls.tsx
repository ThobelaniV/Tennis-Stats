type MatchControlsProps = {
  onCancelMatch: () => void;
  onEndMatch: () => void;
};

const MatchControls = ({ onCancelMatch, onEndMatch }: MatchControlsProps) => {
  return (
    <div className="match-controls">
      <button
        type="button"
        className="cancel-match-button"
        onClick={onCancelMatch}
      >
        Cancel Match
      </button>

      <button
        type="button"
        className="end-match-button"
        onClick={onEndMatch}
      >
        End Match
      </button>
    </div>
  );
};

export default MatchControls;
