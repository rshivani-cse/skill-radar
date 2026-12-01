import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Inbox() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () => api('/requests').then(setItems).catch((e) => setError(e.message)),
    [],
  );
  useEffect(() => { load(); }, [load]);

  async function answer(id, accept) {
    setError('');
    try {
      await api(`/requests/${id}`, { method: 'PATCH', body: { accept } });
    } catch (err) {
      setError(err.message);
    }
    await load();
  }

  return (
    <div className="inbox">
      <h1>Inbox</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {items?.length === 0 && <p className="muted">Nothing is waiting for you.</p>}
      <ul className="people">
        {items?.filter((i) => i.project && i.user).map((i) => (
          <li key={i._id} className="card">
            <p>
              {i.type === 'invite'
                ? <>You are invited to join <a href={`#/projects/${i.project._id}`}>{i.project.title}</a>.</>
                : <><strong>{i.user.name}</strong> wants to join <a href={`#/projects/${i.project._id}`}>{i.project.title}</a>.</>}
            </p>
            <div className="actions">
              <button onClick={() => answer(i._id, true)}>Accept</button>
              <button className="secondary" onClick={() => answer(i._id, false)}>Decline</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
