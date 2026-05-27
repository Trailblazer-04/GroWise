import { money } from "../../constants/finance";

export function Panel({ title, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function Metric({ label, value, tone }) {
  return (
    <article className={`metric ${tone}`}>
      <small>{label}</small>
      <strong>{value}</strong>
    </article>
  );
}

export function ProgressItem({ label, value, total }) {
  const percent = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className="progress-card">
      <div className="progress-head">
        <strong>{money.format(value)}</strong>
        <span>{money.format(total)}</span>
      </div>
      <div className="progress">
        <span style={{ width: `${percent}%` }} />
      </div>
      <small>{label} - {percent}% complete</small>
    </div>
  );
}

export function EmptyState({ title, text, action, compact = false }) {
  return (
    <div className={`empty-state ${compact ? "compact" : ""}`}>
      <strong>{title}</strong>
      <p>{text}</p>
      {action}
    </div>
  );
}

