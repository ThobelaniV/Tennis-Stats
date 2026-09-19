export type RallyBin = {
  label: string;
  percentage: number;
};

type RallyAnalysisProps = {
  distribution: RallyBin[];
};

const WIDTH = 600;
const HEIGHT = 150;
const PAD_X = 22;
const PAD_TOP = 24;
const PAD_BOTTOM = 10;

// Rally-length distribution as a line graph -- percentage of points that
// ended after each rally length, "1" shot through "6+". Same polyline/area
// recipe as Match Momentum, scaled to the highest bin instead of a fixed axis.
const RallyAnalysis = ({ distribution }: RallyAnalysisProps) => {
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const lastIndex = Math.max(1, distribution.length - 1);
  const stepX = (WIDTH - PAD_X * 2) / lastIndex;
  const maxPercentage = Math.max(10, ...distribution.map((item) => item.percentage));

  const xFor = (i: number) => PAD_X + i * stepX;
  const yFor = (value: number) =>
    PAD_TOP + plotHeight - (value / maxPercentage) * plotHeight;

  const linePoints = distribution
    .map((item, i) => `${xFor(i)},${yFor(item.percentage)}`)
    .join(" ");

  const areaPoints =
    `${xFor(0)},${PAD_TOP + plotHeight} ${linePoints} ${xFor(distribution.length - 1)},${PAD_TOP + plotHeight}`;

  return (
    <>
      <div className="analytics-rally-chart">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="rally-line-svg"
          preserveAspectRatio="none"
        >
          <polygon points={areaPoints} className="rally-line-area" />

          <polyline points={linePoints} className="rally-line-path" />

          {distribution.map((item, i) => (
            <g key={item.label}>
              <circle
                cx={xFor(i)}
                cy={yFor(item.percentage)}
                r={4}
                className="rally-line-dot"
              />

              <text
                x={xFor(i)}
                y={Math.max(12, yFor(item.percentage) - 10)}
                textAnchor="middle"
                className="rally-line-value"
              >
                {item.percentage}%
              </text>
            </g>
          ))}
        </svg>

        <div className="analytics-rally-axis">
          {distribution.map((item) => (
            <span key={item.label}>{item.label}</span>
          ))}
        </div>
      </div>

      <div className="analytics-rally-axis-label">
        Rally Length (Shots)
      </div>
    </>
  );
};

export default RallyAnalysis;
