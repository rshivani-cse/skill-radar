const pct = (v) => `${Math.round(v * 100)}%`;

export default function CoverageTable({ analysis, preview, labels }) {
  const rows = analysis.skills
    .filter((s) => s.weight > 0)
    .sort((a, b) => b.gap - a.gap || b.weight - a.weight);

  return (
    <table>
      <thead>
        <tr><th>Skill</th><th>Weight</th><th>Coverage</th><th>Weighted gap</th></tr>
      </thead>
      <tbody>
        {rows.map((s) => {
          const after = preview?.projected.find((p) => p.skill === s.skill).coverage;
          return (
            <tr key={s.skill}>
              <th scope="row">
                {labels[s.skill]}
                {s.skill === analysis.biggestGap && <span className="badge solid">Biggest gap</span>}
              </th>
              <td>{pct(s.weight)}</td>
              <td className="cover">
                <span className="bar">
                  {after > s.coverage && <span className="after" style={{ width: pct(after) }} />}
                  <span className="now" style={{ width: pct(s.coverage) }} />
                </span>
                {pct(s.coverage)}{after > s.coverage && ` → ${pct(after)}`}
              </td>
              <td>{(s.gap * 100).toFixed(1)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
