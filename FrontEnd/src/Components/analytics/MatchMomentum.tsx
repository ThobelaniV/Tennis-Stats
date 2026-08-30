import { HelpButton } from "../common/HelpButton";

type MatchMomentumProps = {
  // Cumulative point margin (this player's points won minus lost) after each
  // point, in the order they were played -- see utils/pointStats#momentumSeries.
  values: number[];
};

const WIDTH = 600;
const HEIGHT = 200;
const PAD_X = 8;
const MID_Y = HEIGHT / 2;

// Point-by-point line chart of the running score margin through a single
// match -- swings and streaks show up as slope, not just the final score.
const MatchMomentum = ({ values }: MatchMomentumProps) => {
  const hasData = values.length > 0;

  const maxAbs = Math.max(1, ...values.map((v) => Math.abs(v)));
  const lastIndex = Math.max(1, values.length - 1);
  const stepX = (WIDTH - PAD_X * 2) / lastIndex;
  const xFor = (i: number) => PAD_X + i * stepX;
  const yFor = (v: number) => MID_Y - (v / maxAbs) * (MID_Y - 10);

  const linePoints = values.map((v, i) => `${xFor(i)},${yFor(v)}`).join(" ");
  const areaPoints = hasData ? `${PAD_X},${MID_Y} ${linePoints} ${xFor(values.length - 1)},${MID_Y}` : "";

  const finalValue = hasData ? values[values.length - 1] : 0;
  const peak = hasData ? Math.max(...values) : 0;
  const trough = hasData ? Math.min(...values) : 0;

  return (
    <section className="analytics-card">
      <div className="help-head">
        <h2>Match Momentum</h2>
        <HelpButton title="Match Momentum">
          <p>
            The running score margin through the match -- this player's points won minus points
            lost -- plotted after every single point.
          </p>
          <p>
            Above the centre line means they were ahead on points, below means behind. Steep
            climbs and drops are runs of points; the legend shows the final margin and the best
            and worst runs.
          </p>
        </HelpButton>
      </div>

      {!hasData ? (
        <p className="empty-state">No points recorded yet for this match.</p>
      ) : (
        <div className="momentum-wrap">
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="momentum-svg">
            <defs>
              <clipPath id="momentum-clip-above">
                <rect x="0" y="0" width={WIDTH} height={MID_Y} />
              </clipPath>
              <clipPath id="momentum-clip-below">
                <rect x="0" y={MID_Y} width={WIDTH} height={HEIGHT - MID_Y} />
              </clipPath>
            </defs>

            <line x1={PAD_X} y1={MID_Y} x2={WIDTH - PAD_X} y2={MID_Y} className="momentum-baseline" />

            <polygon
              points={areaPoints}
              className="momentum-area momentum-area-above"
              clipPath="url(#momentum-clip-above)"
            />
            <polygon
              points={areaPoints}
              className="momentum-area momentum-area-below"
              clipPath="url(#momentum-clip-below)"
            />

            <polyline points={linePoints} className="momentum-line" />
          </svg>

          <div className="momentum-legend">
            <span className="momentum-stat">
              <strong className={finalValue >= 0 ? "momentum-positive" : "momentum-negative"}>
                {finalValue > 0 ? `+${finalValue}` : finalValue}
              </strong>
              final margin
            </span>
            <span className="momentum-stat">
              <strong className="momentum-positive">+{peak}</strong>
              best run
            </span>
            <span className="momentum-stat">
              <strong className="momentum-negative">{trough}</strong>
              worst run
            </span>
          </div>
        </div>
      )}
    </section>
  );
};

export default MatchMomentum;
