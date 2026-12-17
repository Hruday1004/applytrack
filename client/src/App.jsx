import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import StatsBar from './components/StatsBar.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([api.list({ status, q }), api.stats()]);
      setItems(list);
      setStats(s);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  // Debounce so typing in the search box doesn't fire a request per keystroke
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const save = async (body) => {
    if (editing) await api.update(editing._id, body);
    else await api.create(body);
    setEditing(null);
    await load();
  };

  const guard = async (fn) => {
    try { await fn(); await load(); } catch (err) { setError(err.message); }
  };

  return (
    <div className="app">
      <header>
        <h1>ApplyTrack</h1>
        <p className="muted">Keep track of every job application in one place.</p>
      </header>
      {error && <p className="error banner" role="alert">{error}</p>}
      <div className="layout">
        <ApplicationForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
        <section>
          <StatsBar stats={stats} active={status} onSelect={setStatus} />
          <input className="search" placeholder="Search company or role..." value={q} onChange={(e) => setQ(e.target.value)} />
          {loading ? <p className="empty">Loading...</p> : (
            <ApplicationList
              items={items}
              onStatus={(a, s) => guard(() => api.update(a._id, { status: s }))}
              onEdit={setEditing}
              onDelete={(a) => window.confirm(`Delete ${a.role} at ${a.company}?`) && guard(() => api.remove(a._id))}
            />
          )}
        </section>
      </div>
    </div>
  );
}
