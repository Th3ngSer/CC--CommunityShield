const WIDTH = 1440;
const HEIGHT = 400;

/** Back to front. `length` must divide WIDTH, so the drift repeats without a jump. */
const WAVES = [
  { top: 215, swell: 78, length: 1440, opacity: 0.1, seconds: 60 },
  { top: 262, swell: 60, length: 720, opacity: 0.12, seconds: 48 },
  { top: 305, swell: 56, length: 1440, opacity: 0.16, seconds: 40 },
  { top: 350, swell: 36, length: 720, opacity: 0.2, seconds: 32 },
];

/** Starts one screen to the left, which leaves room to drift right. */
function crestPath(top: number, swell: number, length: number): string {
  const half = length / 2;
  const curves = `t${half} 0`.repeat((WIDTH * 2.5) / half - 1);
  return `M${-WIDTH * 1.25} ${top}q${half / 2} ${-swell} ${half} 0${curves}`;
}

/** Decorative picture: see-through water that rises to the right and drifts slowly. */
export function FloodScene({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMaxYMax slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g transform={`rotate(-6 ${WIDTH / 2} ${HEIGHT})`}>
        {WAVES.map(({ top, swell, length, opacity, seconds }, index) => {
          const crest = crestPath(top, swell, length);
          return (
            <g
              key={top}
              className="citizen-wave"
              style={{
                animationDuration: `${seconds}s`,
                animationDirection: index % 2 ? 'reverse' : 'normal',
              }}
            >
              <path
                d={`${crest}V${HEIGHT * 2}H${-WIDTH * 1.25}Z`}
                fill="#67D3F0"
                opacity={opacity}
              />
              <path d={crest} fill="none" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
