import { STATUSES } from '../api.js';

export default function ApplicationList({ items, onStatus, onEdit, onDelete }) {
  if (!items.length) return <p className="empty">No applications found.</p>;
  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a._id} className="card item">
          <div className="main">
            <h3>{a.role} <span className="muted">@ {a.company}</span></h3>
            <p className="muted">
              {[a.location, new Date(a.appliedDate).toLocaleDateString()].filter(Boolean).join(' · ')}
              {a.jobUrl && <> · <a href={a.jobUrl} target="_blank" rel="noreferrer">Posting</a></>}
            </p>
            <span className="priority-badge">{a.priority}</span>
            {a.notes && <p>{a.notes}</p>}
          </div>
          <div className="actions">
            <select className={`badge ${a.status}`} value={a.status} onChange={(e) => onStatus(a, e.target.value)} aria-label="Change status">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button onClick={() => onEdit(a)}>Edit</button>
            <button className="danger" onClick={() => onDelete(a)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
