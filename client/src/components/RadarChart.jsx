import { useState } from 'react';

const SIZE = 440;
const CX = SIZE / 2;
const CY = 190;
const R = 135;

/**
 * Plain SVG radar chart. On each axis the dashed outline is the ideal weight and
 * the filled shape is weight × coverage, so the space between them is the gap.
 */
export default function RadarChart({ analysis, preview, labels }) {
  const [active, setActive] = useState(null);
  const axes = analysis.skills;
  // Round the outer ring up to the next 10% so ring labels are whole numbers.
  const max = Math.ceil(Math.max(...axes.map((a) => a.weight)) * 10 - 1e-9) / 10;

  const point = (i, fraction) => {
    const angle = (2 * Math.PI * i) / axes.length - Math.PI / 2;
    return [CX + R * fraction * Math.cos(angle), CY + R * fraction * Math.sin(angle)];
  };
  const polygon = (values) => values.map((v, i) => point(i, v / max).join(',')).join(' ');

  const ideal = axes.map((a) => a.weight);
  const current = axes.map((a) => a.weight * a.coverage);
  const projected = preview?.projected.map((a) => a.weight * a.coverage);
  const detail = active === null ? null : axes[active];

  return (
    <figure className="radar">
      <svg viewBox={`0 0 ${SIZE} 380`} role="img"
        aria-label="Radar chart of team skill coverage against the ideal mix. The table below lists the same values.">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} className="ring" points={polygon(axes.map(() => max * f))} />
        ))}
        {axes.map((a, i) => {
          const [x, y] = point(i, 1);
          return <line key={a.skill} className="ring" x1={CX} y1={CY} x2={x} y2={y} />;
        })}
        <polygon className="team" points={polygon(current)} />
        {projected && <polygon className="preview" points={polygon(projected)} />}
        <polygon className="ideal" points={polygon(ideal)} />
        {current.map((v, i) => {
          const [x, y] = point(i, v / max);
          return <circle key={axes[i].skill} className="dot" cx={x} cy={y} r="4" />;
        })}
        <text className="tick" x={CX + 4} y={CY - R - 3}>{Math.round(max * 100)}%</text>
        {axes.map((a, i) => {
          const [x, rawY] = point(i, 1.16);
          const y = i === 0 ? rawY - 12 : rawY; // keep clear of the ring label
          const anchor = Math.abs(x - CX) < 10 ? 'middle' : x > CX ? 'start' : 'end';
          return (
            <g key={a.skill} className="axis" tabIndex={0}
              onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)} onBlur={() => setActive(null)}>
              <text x={x} y={y} textAnchor={anchor}
                className={a.skill === analysis.biggestGap ? 'biggest' : ''}>
                {labels[a.skill]}
              </text>
              <text x={x} y={y + 15} textAnchor={anchor} className="sub">
                {a.weight ? `${Math.round(a.coverage * 100)}% covered` : 'not needed'}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="readout" aria-live="polite">
        {detail
          ? `${labels[detail.skill]}: ideal weight ${Math.round(detail.weight * 100)}%, `
            + `${detail.supply.toFixed(1)} of ${detail.target.toFixed(1)} points`
          : 'Hover or tab to a skill name for details.'}
      </p>
      <figcaption>
        <span><i className="key ideal-key" />Ideal mix</span>
        <span><i className="key team-key" />Team now</span>
        {preview && <span><i className="key preview-key" />With {preview.candidate.name}</span>}
      </figcaption>
    </figure>
  );
}
