import { FormResultChip } from "../common/FormResultChip";

export type FormResult = {
  id: string;
  won: boolean;
  opponent: string;
  score: string;
  date: string;
};

type FormGuideProps = {
  results: FormResult[];
};

// A quick-scan results strip -- one badge per completed match in the period,
// oldest to most recent, so a coach can spot a hot or cold streak at a glance
// instead of reading the fuller Match Trends chart below it.
const FormGuide = ({ results }: FormGuideProps) => {
  return (
    <section className="analytics-card">
      <h2>Form Guide</h2>

      <p className="section-description">Results across the selected period, oldest to most recent.</p>

      {results.length === 0 ? (
        <p className="empty-state">No completed matches in this period yet.</p>
      ) : (
        <div className="form-strip">
          {results.map((result) => (
            <span
              key={result.id}
              className="form-badge"
              title={`${result.won ? "Win" : "Loss"} vs ${result.opponent} · ${result.score} · ${result.date}`}
            >
              <FormResultChip result={result.won ? "W" : "L"} size={28} />
            </span>
          ))}
        </div>
      )}
    </section>
  );
};

export default FormGuide;
