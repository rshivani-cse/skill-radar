import { useState } from 'react';
import { api, setSession } from '../api.js';
import { Mark } from '../components/Ui.jsx';

// An illustration of an example team: strong on two skills, weak on design.
function SampleRadar() {
  return (
    <svg className="sample" viewBox="0 0 320 300" role="img"
      aria-label="Example radar chart showing a team that is missing design skills">
      <g className="sample-grid">
        <polygon points="160,30 264,90 264,210 160,270 56,210 56,90" />
        <polygon points="160,70 229,110 229,190 160,230 91,190 91,110" />
        <polygon points="160,110 195,130 195,170 160,190 125,170 125,130" />
        <path d="M160 30V270M56 90L264 210M264 90L56 210" />
      </g>
      <polygon className="sample-team" points="160,52 253,96 243,198 160,222 142,160 73,100" />
      <g className="sample-text">
        <text x="160" y="18" textAnchor="middle">ML</text>
        <text x="272" y="86">Backend</text>
        <text x="272" y="222">Web</text>
        <text x="160" y="291" textAnchor="middle">Mobile</text>
        <text x="48" y="222" textAnchor="end" className="missing">Design</text>
        <text x="48" y="86" textAnchor="end">Hardware</text>
      </g>
    </svg>
  );
}

export default function Auth() {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
    required: true,
  });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const session = await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body: form });
      window.location.hash = isNew ? '/profile' : '/projects';
      setSession(session);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <section className="auth-story">
        <p className="brand"><Mark />SkillRadar</p>
        <h1>See what your team is missing.</h1>
        <p>Compare your skills with what the project needs, then invite the person who closes the biggest gap.</p>
        <SampleRadar />
      </section>

      <section className="auth-panel">
        <form onSubmit={submit}>
          <h2>{isNew ? 'Create your account' : 'Log in'}</h2>
          {isNew && <label>Name<input {...field('name')} autoComplete="name" /></label>}
          <label>Email<input type="email" {...field('email')} autoComplete="email" /></label>
          <label>Password
            <input type="password" minLength={isNew ? 8 : undefined} {...field('password')}
              autoComplete={isNew ? 'new-password' : 'current-password'} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="wide" disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
          <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
            {isNew ? 'I already have an account' : 'Create a new account'}
          </button>
        </form>
      </section>
    </main>
  );
}
