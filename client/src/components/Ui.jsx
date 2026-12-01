// Small shared pieces of the interface.

/** The hexagon radar mark used beside the product name. */
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <polygon className="mark-ring" points="16,2 28,9 28,23 16,30 4,23 4,9" />
      <polygon className="mark-fill" points="16,6 25,11 21,19 16,27 9,20 11,13" />
    </svg>
  );
}

/** One block per seat, filled when taken. */
export function Seats({ filled, total }) {
  return (
    <span className="seats" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => <i key={i} className={i < filled ? 'taken' : ''} />)}
    </span>
  );
}

export function Avatar({ name }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  return <span className="avatar" aria-hidden="true">{initials}</span>;
}

/** A skill name with five blocks showing the level. */
export function SkillLevel({ label, level }) {
  return (
    <span className="skill" aria-label={`${label}, level ${level} of 5`}>
      {label}
      <span className="levels" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= level ? 'taken' : ''} />)}
      </span>
    </span>
  );
}
