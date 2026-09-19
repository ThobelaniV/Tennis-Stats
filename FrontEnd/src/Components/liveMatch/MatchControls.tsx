type MatchControlsProps = {
  disabled?: boolean;
  onCancelMatch: () => void;
  onEndMatch: () => void;
  onQuickNotes: () => void;
};

const MatchControls = ({ onCancelMatch, onEndMatch, onQuickNotes, disabled = false }: MatchControlsProps) => {
  return (
    <div className="match-controls">
      <button
        type="button"
        className="quick-notes-button"
        onClick={onQuickNotes}
      >
        Quick notes
      </button>

      <button
        type="button"
        className="cancel-match-button"
        disabled={disabled}
        onClick={onCancelMatch}
      >
        Cancel Match
      </button>

      <button
        type="button"
        className="end-match-button"
        disabled={disabled}
        onClick={onEndMatch}
      >
        End Match
      </button>
    </div>
  );
};

export default MatchControls;
