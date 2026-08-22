import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";

const BAR_COLORS = ["#5B5BD6", "#17B8C4", "#F5A524", "#17A673", "#E5484D"];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-floating">
      <p className="mb-1 font-medium text-text-muted">{item.category}</p>
      <p className="font-display font-semibold text-text">${item.revenue.toLocaleString()}</p>
      <p className="text-text-faint">{item.orders} orders</p>
    </div>
  );
}

export default function CategoryBarChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F8" vertical={false} />
        <XAxis
          dataKey="category"
          tick={{ fontSize: 11, fill: "#9A9DBB" }}
          axisLine={{ stroke: "#E6E8F2" }}
          tickLine={false}
          interval={0}
          angle={-12}
          textAnchor="end"
          height={46}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#9A9DBB" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
          width={48}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F5F6FB" }} />
        <Bar dataKey="revenue" radius={[6, 6, 0, 0]} maxBarSize={44}>
          {data.map((entry, index) => (
            <Cell key={entry.category} fill={BAR_COLORS[index % BAR_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
