import { Clock, CheckCircle2, AlertTriangle, CalendarClock } from 'lucide-react';

const CARDS = [
  { key: 'pending', label: 'Pending', icon: Clock },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
  { key: 'overdue', label: 'Overdue', icon: AlertTriangle },
  { key: 'upcoming', label: 'Upcoming', icon: CalendarClock },
];

export default function SummaryCards({ stats, activeStatus, onSelectStatus }) {
  return (
    <section className="summary-grid" aria-label="Task overview">
      {CARDS.map(({ key, label, icon: Icon }) => {
        const isActive = activeStatus === key;
        return (
          <button
            key={key}
            type="button"
            className={`summary-card${isActive ? ' active' : ''}`}
            onClick={() => onSelectStatus(isActive ? 'all' : key)}
          >
            <div>
              <div className="summary-label">{label}</div>
              <div className="summary-value">{stats[key] ?? 0}</div>
            </div>
            <span className={`summary-icon ${key}`}>
              <Icon size={20} />
            </span>
          </button>
        );
      })}
    </section>
  );
}
