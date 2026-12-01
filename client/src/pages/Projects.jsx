import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Seats } from '../components/Ui.jsx';

const EMPTY = { title: '', idea: '', categories: [], teamSize: 4 };

export default function Projects({ meta }) {
  const [projects, setProjects] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/projects').then(setProjects).catch((e) => setError(e.message));
  }, []);

  const toggle = (c) => setForm({
    ...form,
    categories: form.categories.includes(c)
      ? form.categories.filter((x) => x !== c)
      : [...form.categories, c],
  });

  async function create(e) {
    e.preventDefault();
    setError('');
    if (!form.categories.length) return setError('Pick at least one category.');
    try {
      const project = await api('/projects', {
        method: 'POST',
        body: { ...form, teamSize: Number(form.teamSize) },
      });
      window.location.hash = `/projects/${project._id}`;
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Projects</h1>
          <p className="muted">Open a project to see its skill coverage and open seats.</p>
        </div>
        <button onClick={() => setOpen(!open)}>{open ? 'Cancel' : 'New project'}</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      {open && (
        <form className="card" onSubmit={create}>
          <label>Title
            <input required maxLength={100} value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label>Idea
            <textarea required maxLength={1000} rows={3} value={form.idea}
              onChange={(e) => setForm({ ...form, idea: e.target.value })} />
          </label>
          <fieldset>
            <legend>Categories (these set the ideal skill mix)</legend>
            {Object.keys(meta.categories).map((c) => (
              <label key={c} className="check">
                <input type="checkbox" checked={form.categories.includes(c)} onChange={() => toggle(c)} />
                {meta.labels[c]}
              </label>
            ))}
          </fieldset>
          <label>Team size (including you)
            <input type="number" min={2} max={8} required value={form.teamSize}
              onChange={(e) => setForm({ ...form, teamSize: e.target.value })} />
          </label>
          <button>Create project</button>
        </form>
      )}

      {!projects && !error && <p className="muted">Loading…</p>}
      {projects?.length === 0 && <p className="muted">No projects yet. Create the first one.</p>}
      <ul className="grid">
        {projects?.map((p) => (
          <li key={p._id} className="card project">
            <h2><a href={`#/projects/${p._id}`}>{p.title}</a></h2>
            <p>{p.idea}</p>
            <p className="tags">
              {p.categories.map((c) => <span key={c}>{meta.labels[c]}</span>)}
            </p>
            <div className="project-foot">
              <Seats filled={p.members.length} total={p.teamSize} />
              <span>{p.members.length} of {p.teamSize} members</span>
              {p.isMember && <span className="badge solid">Your team</span>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
