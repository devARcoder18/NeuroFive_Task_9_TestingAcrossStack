export default function ChartCard({ title, subtitle, action, children, className = "" }) {
  return (
    <div className={`animate-fade-up rounded-2xl border border-border bg-surface p-5 shadow-card ${className}`}>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="font-display text-[15px] font-semibold text-text">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
