import { useEffect, useState } from 'react';
import { STATUSES } from '../api.js';

const empty = {
  company: '',
  role: '',
  status: 'Applied',
  priority: 'Medium',
  location: '',
  jobUrl: '',
  appliedDate: '',
  notes: ''
};
const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default function ApplicationForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(editing ? { ...empty, ...editing, appliedDate: toInputDate(editing.appliedDate) } : empty);
    setError('');
  }, [editing]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return setError('Company and role are required.');
    setSaving(true);
    setError('');
    try {
      const body = { ...form, appliedDate: form.appliedDate || undefined };
      await onSubmit(body);
      if (!editing) setForm(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{editing ? 'Edit application' : 'Add application'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <label>Company *<input value={form.company} onChange={set('company')} maxLength={100} /></label>
      <label>Role *<input value={form.role} onChange={set('role')} maxLength={100} /></label>
      <div className="row">
        <label>Status
          <select value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Priority
          <select value={form.priority} onChange={set('priority')}>
            {['Low', 'Medium', 'High'].map(p => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label>Applied on<input type="date" value={form.appliedDate} onChange={set('appliedDate')} /></label>
      </div>
      <label>Location<input value={form.location} onChange={set('location')} maxLength={100} /></label>
      <label>Job URL<input value={form.jobUrl} onChange={set('jobUrl')} placeholder="https://..." /></label>
      <label>Notes<textarea rows={3} value={form.notes} onChange={set('notes')} maxLength={1000} /></label>
      <div className="row">
        <button className="primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add'}</button>
        {editing && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}