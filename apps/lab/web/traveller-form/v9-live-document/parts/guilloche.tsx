/**
 * The fine security lines of a passport data page, drawn as SVG strokes in the current text colour so they follow
 * the theme tokens (no gradients, no hex). The caller sets the colour and a very low opacity.
 */
const W = 400;
const H = 260;

function wave(index: number): string {
  const amp = 10 + (index % 4) * 3;
  const freq = 0.018 + (index % 3) * 0.004;
  const phase = index * 0.55;
  const base = 18 + index * 11;
  let d = '';
  for (let x = 0; x <= W; x += 8) {
    const y = base + amp * Math.sin(x * freq + phase) + (amp / 3) * Math.sin(x * freq * 3.1 - phase);
    d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)} `;
  }
  return d;
}

function rosette(): string {
  const cx = W * 0.78;
  const cy = H * 0.42;
  let d = '';
  for (let k = 0; k < 3; k++) {
    const r = 46 + k * 16;
    for (let a = 0; a <= 360; a += 3) {
      const rad = (a * Math.PI) / 180;
      const rr = r + 7 * Math.sin(rad * 12 + k);
      d += `${a === 0 ? 'M' : 'L'}${(cx + rr * Math.cos(rad)).toFixed(1)} ${(cy + rr * Math.sin(rad)).toFixed(1)} `;
    }
  }
  return d;
}

const WAVES = Array.from({ length: 22 }, (_, i) => wave(i));
const ROSETTE = rosette();

export function Guilloche({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth="0.7">
        {WAVES.map((d, i) => (
          <path key={i} d={d} />
        ))}
        <path d={ROSETTE} strokeWidth="0.6" />
      </g>
    </svg>
  );
}
