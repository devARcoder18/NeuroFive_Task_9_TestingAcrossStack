import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";

export default function StatCard({ icon: Icon, label, value, change, comparisonText, sparkline, accent = "brand" }) {
  const isPositive = change >= 0;
  const sparkColor = isPositive ? "#17A673" : "#E5484D";

  const accentMap = {
    brand: "bg-brand-light text-brand",
    amber: "bg-amber/15 text-amber",
    cyan: "bg-cyan/15 text-cyan",
    positive: "bg-positive/15 text-positive",
  };

  return (
    <div className="animate-fade-up rounded-2xl border border-border bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentMap[accent] || accentMap.brand}`}>
          <Icon size={19} strokeWidth={2.2} />
        </div>

        {sparkline && sparkline.length > 1 && (
          <div className="h-9 w-20 opacity-90">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkline.map((v, i) => ({ v, i }))}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke={sparkColor}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs font-medium text-text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-text">{value}</p>

      <div className="mt-2.5 flex items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold ${
            isPositive ? "bg-positive/10 text-positive" : "bg-negative/10 text-negative"
          }`}
        >
          {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {Math.abs(change).toFixed(1)}%
        </span>
        <span className="text-xs text-text-faint">{comparisonText}</span>
      </div>
    </div>
  );
}
