import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

function formatDateLabel(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-floating">
      <p className="mb-1 font-medium text-text-muted">{formatDateLabel(label)}</p>
      <p className="font-display font-semibold text-text">{payload[0].value} orders</p>
    </div>
  );
}

export default function OrderVolumeChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F8" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateLabel}
          tick={{ fontSize: 11, fill: "#9A9DBB" }}
          axisLine={{ stroke: "#E6E8F2" }}
          tickLine={false}
          minTickGap={24}
        />
        <YAxis tick={{ fontSize: 11, fill: "#9A9DBB" }} axisLine={false} tickLine={false} width={32} allowDecimals={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F5F6FB" }} />
        <Bar dataKey="orders" fill="#17B8C4" radius={[4, 4, 0, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
