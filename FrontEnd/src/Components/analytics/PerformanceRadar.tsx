import type { ReactNode } from "react";
import { HelpButton } from "../common/HelpButton";

export type RadarMetric = {
  label: string;
  // An emoji glyph, or an icon image (e.g. <img src="/serving.png" />) for
  // metrics that have one of the app's icon assets.
  symbol: ReactNode;
  // 0-100. Every metric plotted here is a percentage so the axes are directly
  // comparable on one scale, rather than mixing in raw counts like aces.
  value: number;
};

type PerformanceRadarProps = {
  metrics: RadarMetric[];
  // Optional descriptive line shown under the "Performance" heading -- pass
  // this instead of wrapping the card in a separate title component, which
  // would otherwise stack two headings ("Performance Shape" then
  // "Performance") on top of each other.
  detail?: string;
};

// Sized so the label ring (LABEL_RADIUS) sits well inside the SIZE box even
// without extra card padding -- the labels are absolutely positioned, so
// they don't grow the card themselves, and the card clips overflow, so a
// label whose point sits too close to the edge gets its text cut off. 110
// is as far out as LABEL_RADIUS can go before that happens (confirmed by
// testing) -- so it's left fixed, and only RADIUS (the plotted shape/rings)
// grows, tightening the gap between the two instead of pushing both out.
const SIZE = 260;
const CENTER = SIZE / 2;
const RADIUS = 92;
const LABEL_RADIUS = 110;
const RINGS = [25, 50, 75, 100];

// Axis index 0 starts straight up, the rest go clockwise around the circle.
function pointOnAxis(index: number, total: number, radius: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return {
    x: CENTER + radius * Math.cos(angle),
    y: CENTER + radius * Math.sin(angle),
  };
}

// Star/radar chart: one axis per metric, all sharing a 0-100 scale, so the
// filled shape gives an at-a-glance read on which parts of the game are
// strong versus weak instead of scanning a list of separate numbers.
const PerformanceRadar = ({ metrics, detail }: PerformanceRadarProps) => {
  const total = metrics.length;
  const hasData = metrics.some((m) => m.value > 0);

  const shapePoints = metrics
    .map((m, i) => {
      const { x, y } = pointOnAxis(i, total, (RADIUS * Math.max(0, Math.min(100, m.value))) / 100);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <section className="analytics-card radar-card">
      <div className="help-head">
        <h2>Performance</h2>
        <HelpButton title="Performance">
          <p>
            Five serve-and-rally figures -- first-serve %, first- and second-serve points won,
            rally win %, and games won % -- plotted together on one 0-100 scale.
          </p>
          <p>
            A bigger, rounder shape means a stronger all-round game; a spike or a dent points
            straight at the part of the game to work on.
          </p>
        </HelpButton>
      </div>

      {detail && <p className="chart-title-detail">{detail}</p>}

      {!hasData ? (
        <p className="empty-state">Not enough recorded points yet to plot this.</p>
      ) : (
        <div className="radar-wrap">
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="radar-svg">
            {RINGS.map((ring) => (
              <polygon
                key={ring}
                className="radar-grid-ring"
                points={metrics
                  .map((_, i) => {
                    const { x, y } = pointOnAxis(i, total, (RADIUS * ring) / 100);
                    return `${x},${y}`;
                  })
                  .join(" ")}
              />
            ))}

            {metrics.map((m, i) => {
              const { x, y } = pointOnAxis(i, total, RADIUS);
              return <line key={m.label} className="radar-axis-line" x1={CENTER} y1={CENTER} x2={x} y2={y} />;
            })}

            <polygon className="radar-data-shape" points={shapePoints} />

            {metrics.map((m, i) => {
              const { x, y } = pointOnAxis(i, total, (RADIUS * Math.max(0, Math.min(100, m.value))) / 100);
              return <circle key={m.label} className="radar-data-point" cx={x} cy={y} r={3.5} />;
            })}
          </svg>

          <div className="radar-labels">
            {metrics.map((m, i) => {
              const { x, y } = pointOnAxis(i, total, LABEL_RADIUS);
              return (
                <div
                  key={m.label}
                  className="radar-label"
                  style={{ left: `${(x / SIZE) * 100}%`, top: `${(y / SIZE) * 100}%` }}
                >
                  <span className="radar-label-title">
                    <span className="radar-label-symbol" aria-hidden="true">{m.symbol}</span>
                    {m.label}
                  </span>
                  <span className="radar-label-value">{m.value}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default PerformanceRadar;
