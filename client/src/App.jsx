import { useEffect, useState } from 'react';
import { api, getSession, setSession } from './api.js';
import { Mark } from './components/Ui.jsx';
import Auth from './pages/Auth.jsx';
import Projects from './pages/Projects.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import Inbox from './pages/Inbox.jsx';

const currentRoute = () => window.location.hash.slice(1) || '/projects';

export default function App() {
  const [session, setCurrent] = useState(getSession);
  const [route, setRoute] = useState(currentRoute);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const onHash = () => setRoute(currentRoute());
    const onSession = (e) => setCurrent(e.detail);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('session', onSession);
    api('/meta').then(setMeta).catch(() => setError('Cannot reach the API. Is the server running?'));
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('session', onSession);
    };
  }, []);

  if (error) return <main><p className="error">{error}</p></main>;
  if (!meta) return <main><p className="muted">Loading…</p></main>;
  if (!session) return <Auth />;

  const [, page, id] = route.split('/');
  let view;
  if (page === 'projects' && id) view = <Dashboard key={id} id={id} meta={meta} />;
  else if (page === 'profile') view = <Profile meta={meta} />;
  else if (page === 'inbox') view = <Inbox />;
  else view = <Projects meta={meta} />;

  return (
    <>
      <header>
        <a className="brand" href="#/projects"><Mark />SkillRadar</a>
        <nav>
          <a href="#/projects" aria-current={!['inbox', 'profile'].includes(page) ? 'page' : undefined}>Projects</a>
          <a href="#/inbox" aria-current={page === 'inbox' ? 'page' : undefined}>Inbox</a>
          <a href="#/profile" aria-current={page === 'profile' ? 'page' : undefined}>My profile</a>
          <button className="link" onClick={() => setSession(null)}>Log out</button>
        </nav>
      </header>
      <main>{view}</main>
    </>
  );
}
