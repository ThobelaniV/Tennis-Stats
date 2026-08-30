type MatchControlsProps = {
  onEndMatch: () => void;
};

const MatchControls = ({ onEndMatch }: MatchControlsProps) => {
  return (
    <div className="match-controls">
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
