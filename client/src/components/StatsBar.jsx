export default function StatsBar({ stats, active, onSelect }) {
  if (!stats) return null;
  return (
    <div className="stats">
      <button className={!active ? 'chip active' : 'chip'} onClick={() => onSelect('')}>
        All <b>{stats.total}</b>
      </button>
      {Object.entries(stats.byStatus).map(([s, n]) => (
        <button key={s} className={active === s ? 'chip active' : 'chip'} onClick={() => onSelect(s)}>
          {s} <b>{n}</b>
        </button>
      ))}
    </div>
  );
}
