import { Clock3, Users } from "lucide-react";

const LABEL = { pending: "Awaiting confirmation", confirmed: "Confirmed", rejected: "Not accepted", cancelled: "Cancelled" };

export function StatusPill({ status }) {
  return <span className={`status-pill status-${status}`} data-testid={`status-${status}`}><i /> {LABEL[status] || status}</span>;
}

export function BookingCard({ b, children }) {
  const d = new Date(`${b.date}T00:00:00`);
  return (
    <div className="dashboard-card booking-row" data-testid={`booking-card-${b.ref}`}>
      <div className="dash-calendar"><span>{d.toLocaleString("en", { month: "short" }).toUpperCase()}</span><strong>{d.getDate()}</strong><small>{d.getFullYear()}</small></div>
      <div className="dash-event">
        <p>{b.ref} · {b.hall_name}</p>
        <h3>{b.event} — {b.name}</h3>
        <span><Clock3 size={14} /> {b.time}</span><span><Users size={14} /> {b.guests} guests · {b.setup}</span>
        {b.user_email && children && <span className="dash-email">{b.user_email}{b.phone ? ` · ${b.phone}` : ""}</span>}
      </div>
      <StatusPill status={b.status} />
      {children && <div className="row-actions">{children}</div>}
    </div>
  );
}
