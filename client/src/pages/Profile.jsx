import { useEffect, useState } from 'react';
import { api } from '../api.js';

const LEVELS = ['Not listed', 'Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert'];

export default function Profile({ meta }) {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/profiles/me')
      .then((p) => setProfile({
        bio: p.bio,
        availability: p.availability,
        levels: Object.fromEntries(p.skills.map((s) => [s.name, s.level])),
        hackathons: p.hackathons.map((h) => ({ ...h, key: crypto.randomUUID() })),
      }))
      .catch((e) => setError(e.message));
  }, []);

  if (!profile) return error ? <p className="error">{error}</p> : <p className="muted">Loading…</p>;

  const update = (changes) => { setProfile({ ...profile, ...changes }); setMessage(''); };
  const editHackathon = (key, changes) => update({
    hackathons: profile.hackathons.map((h) => (h.key === key ? { ...h, ...changes } : h)),
  });

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/profiles/me', {
        method: 'PUT',
        body: {
          bio: profile.bio,
          availability: profile.availability,
          skills: Object.entries(profile.levels)
            .filter(([, level]) => level > 0)
            .map(([name, level]) => ({ name, level })),
          hackathons: profile.hackathons.map(({ key, year, ...h }) => ({
            ...h, ...(year && { year: Number(year) }),
          })),
        },
      });
      setMessage('Profile saved.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card narrow" onSubmit={save}>
      <h1>My profile</h1>
      <label>Short bio
        <input maxLength={300} value={profile.bio} onChange={(e) => update({ bio: e.target.value })} />
      </label>
      <label>Availability
        <select value={profile.availability} onChange={(e) => update({ availability: e.target.value })}>
          <option value="full">Fully available</option>
          <option value="partial">Partly available</option>
          <option value="unavailable">Not available</option>
        </select>
      </label>

      <fieldset>
        <legend>Skills (rate yourself honestly)</legend>
        {meta.skills.map((s) => {
          const level = profile.levels[s] ?? 0;
          return (
            <label key={s} className="slider">
              <span>{meta.labels[s]}</span>
              <input type="range" min={0} max={5} step={1} value={level}
                onChange={(e) => update({ levels: { ...profile.levels, [s]: Number(e.target.value) } })} />
              <span className="muted">{LEVELS[level]}</span>
            </label>
          );
        })}
      </fieldset>

      <fieldset>
        <legend>Past hackathons</legend>
        {profile.hackathons.map((h) => (
          <div key={h.key} className="row">
            <input aria-label="Hackathon name" placeholder="Name" required value={h.name}
              onChange={(e) => editHackathon(h.key, { name: e.target.value })} />
            <input aria-label="Year" placeholder="Year" type="number" min={2000} max={2100} value={h.year ?? ''}
              onChange={(e) => editHackathon(h.key, { year: e.target.value })} />
            <input aria-label="Result" placeholder="Result" value={h.result ?? ''}
              onChange={(e) => editHackathon(h.key, { result: e.target.value })} />
            <button type="button" className="secondary"
              onClick={() => update({ hackathons: profile.hackathons.filter((x) => x.key !== h.key) })}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="secondary"
          onClick={() => update({ hackathons: [...profile.hackathons, { key: crypto.randomUUID(), name: '' }] })}>
          Add hackathon
        </button>
      </fieldset>

      {error && <p className="error" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <button>Save profile</button>
    </form>
  );
}
