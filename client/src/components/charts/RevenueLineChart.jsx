import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function formatDateLabel(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-floating">
      <p className="mb-1 font-medium text-text-muted">{formatDateLabel(label)}</p>
      <p className="font-display font-semibold text-text">
        ${payload[0].value.toLocaleString()}
      </p>
      <p className="text-text-faint">{payload[0].payload.orders} orders</p>
    </div>
  );
}

export default function RevenueLineChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5B5BD6" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#5B5BD6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F8" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateLabel}
          tick={{ fontSize: 11, fill: "#9A9DBB" }}
          axisLine={{ stroke: "#E6E8F2" }}
          tickLine={false}
          minTickGap={24}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#9A9DBB" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
          width={48}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#5B5BD6"
          strokeWidth={2.5}
          fill="url(#revenueFill)"
          activeDot={{ r: 4, fill: "#5B5BD6" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
