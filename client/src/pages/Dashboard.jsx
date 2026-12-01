import { useCallback, useEffect, useRef, useState } from 'react';
import { api, getSession } from '../api.js';
import RadarChart from '../components/RadarChart.jsx';
import CoverageTable from '../components/CoverageTable.jsx';
import { Avatar, Seats, SkillLevel } from '../components/Ui.jsx';

const REFRESH_MS = 5000;
const AVAILABILITY = { full: 'Fully available', partial: 'Partly available', unavailable: 'Unavailable' };

export default function Dashboard({ id, meta }) {
  const [data, setData] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [previewId, setPreviewId] = useState(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const latest = useRef(0);
  const myId = getSession()?.user.id;
  const { labels } = meta;

  const load = useCallback(async () => {
    const ticket = ++latest.current;
    try {
      const next = await api(`/projects/${id}`);
      const ranked = next.viewer.isOwner ? await api(`/projects/${id}/suggestions`) : [];
      if (ticket !== latest.current) return; // a newer request has replaced this one
      setData(next);
      setSuggestions(ranked);
      setError('');
    } catch (err) {
      if (ticket === latest.current) setError(err.message);
    }
  }, [id]);

  // Polling keeps the chart live while people join or leave.
  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => { clearInterval(timer); latest.current += 1; };
  }, [load]);

  async function act(path, method, body) {
    setActionError('');
    try {
      await api(path, { method, body });
      setPreviewId(null);
    } catch (err) {
      setActionError(err.message);
    }
    await load();
  }

  if (!data) return error ? <p className="error">{error}</p> : <p className="muted">Loading…</p>;

  const { project, members, analysis, viewer } = data;
  const preview = suggestions.find((s) => s.candidate.userId === previewId);
  const gap = analysis.skills.find((s) => s.skill === analysis.biggestGap);
  const full = members.length >= project.teamSize;

  async function remove(member) {
    const self = member.userId === myId;
    if (!window.confirm(self ? 'Leave this team?' : `Remove ${member.name} from the team?`)) return;
    await act(`/projects/${id}/members/${member.userId}`, 'DELETE');
  }

  async function deleteProject() {
    if (!window.confirm('Delete this project permanently?')) return;
    try {
      await api(`/projects/${id}`, { method: 'DELETE' });
      window.location.hash = '/projects';
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <>
      <section className="masthead">
        <div className="masthead-about">
          <h1>{project.title}</h1>
          <p>{project.idea}</p>
          <p className="tags">{project.categories.map((c) => <span key={c}>{labels[c]}</span>)}</p>
        </div>
        <div className="summary">
          <div>
            <strong>{Math.round(analysis.score * 100)}%</strong>
            <span>
              overall coverage{preview && ` → ${Math.round(preview.scoreAfter * 100)}% with ${preview.candidate.name}`}
            </span>
            <span className="meter" aria-hidden="true">
              {preview && <i className="after" style={{ width: `${preview.scoreAfter * 100}%` }} />}
              <i style={{ width: `${analysis.score * 100}%` }} />
            </span>
          </div>
          <div>
            <strong>{members.length}/{project.teamSize}</strong>
            <span>seats filled</span>
            <Seats filled={members.length} total={project.teamSize} />
          </div>
          <div className="gap-block">
            <strong>{gap ? labels[gap.skill] : 'None'}</strong>
            <span>
              {gap ? `biggest gap, ${Math.round(gap.coverage * 100)}% covered` : 'every needed skill is covered'}
            </span>
          </div>
        </div>
      </section>
      {error && <p className="error" role="alert">Live update failed: {error}</p>}
      {actionError && <p className="error" role="alert">{actionError}</p>}

      <div className="columns">
        <section className="card">
          <h2>Skill coverage</h2>
          <RadarChart analysis={analysis} preview={preview} labels={labels} />
          <CoverageTable analysis={analysis} preview={preview} labels={labels} />
        </section>

        <div>
          <section className="card">
            <h2>Team</h2>
            <ul className="people">
              {members.map((m) => (
                <li key={m.userId}>
                  <Avatar name={m.name} />
                  <div className="who">
                    <strong>{m.name}</strong>{m.userId === project.owner && <span className="badge">Owner</span>}
                    <p className="skills">
                      {m.skills.length === 0 && <span className="muted">No skills listed</span>}
                      {m.skills.map((s) => <SkillLevel key={s.name} label={labels[s.name]} level={s.level} />)}
                    </p>
                  </div>
                  {m.userId !== project.owner && (viewer.isOwner || m.userId === myId) && (
                    <button className="secondary" onClick={() => remove(m)}>
                      {m.userId === myId ? 'Leave' : 'Remove'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {!viewer.isMember && !full && !viewer.pending && (
              <button onClick={() => act('/requests', 'POST', { projectId: id })}>Ask to join</button>
            )}
            {viewer.pending === 'request' && <p className="muted">Your request is waiting for the owner.</p>}
            {viewer.pending === 'invite' && <p>You are invited. <a href="#/inbox">Answer in your inbox</a>.</p>}
            {viewer.isOwner && <button className="link danger" onClick={deleteProject}>Delete project</button>}
          </section>

          {viewer.isOwner && (
            <section className="card">
              <h2>Suggested teammates</h2>
              <p className="muted">People who close the biggest gap come first, then higher match score.</p>
              {full && <p className="muted">The team is full.</p>}
              {!full && suggestions.length === 0 && (
                <p className="muted">No available person adds a skill this team still needs.</p>
              )}
              <ol className="people ranked">
                {suggestions.map((s) => {
                  const c = s.candidate;
                  const pending = s.request?.status === 'pending';
                  return (
                    <li key={c.userId} className={c.userId === previewId ? 'selected' : ''}>
                      <span className="rank" aria-hidden="true">{suggestions.indexOf(s) + 1}</span>
                      <div className="who">
                        <strong>{c.name}</strong>
                        {s.fillsBiggestGap && <span className="badge solid">Fills biggest gap</span>}
                        {c.bio && <p>{c.bio}</p>}
                        <p className="gain">
                          <b>Overall +{Math.round((s.scoreAfter - analysis.score) * 100)}%</b>
                          {s.improvements.map((d) => (
                            <span key={d.skill}>
                              {labels[d.skill]} {Math.round(d.from * 100)}→{Math.round(d.to * 100)}%
                            </span>
                          ))}
                        </p>
                        <p className="facts muted">
                          <span>{AVAILABILITY[c.availability]}</span>
                          <span>{c.hackathons.length} past hackathon(s)</span>
                          <span>Match score {(s.matchScore * 100).toFixed(1)}</span>
                        </p>
                      </div>
                      <div className="actions">
                        <button className="secondary" aria-pressed={c.userId === previewId}
                          onClick={() => setPreviewId(c.userId === previewId ? null : c.userId)}>
                          {c.userId === previewId ? 'Hide preview' : 'Preview'}
                        </button>
                        {pending ? (
                          <span className="muted">
                            {s.request.type === 'invite' ? 'Invited' : 'Asked to join (see inbox)'}
                          </span>
                        ) : (
                          <button onClick={() => act('/requests', 'POST', { projectId: id, userId: c.userId })}>
                            Invite
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
