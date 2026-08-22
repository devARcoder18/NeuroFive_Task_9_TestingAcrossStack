import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

const SLICE_COLORS = ["#5B5BD6", "#17B8C4", "#F5A524", "#17A673", "#E5484D"];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-floating">
      <p className="mb-1 font-medium text-text-muted">{item.category}</p>
      <p className="font-display font-semibold text-text">{item.percentage}%</p>
      <p className="text-text-faint">${item.value.toLocaleString()}</p>
    </div>
  );
}

export default function DistributionDonutChart({ data }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_auto]">
      <div className="relative">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="category"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={entry.category} fill={SLICE_COLORS[index % SLICE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="font-display text-xl font-semibold text-text">${total.toLocaleString()}</p>
          <p className="text-[11px] text-text-muted">Total revenue</p>
        </div>
      </div>

      <ul className="flex flex-row flex-wrap gap-x-4 gap-y-2 sm:flex-col sm:gap-2.5">
        {data.map((entry, index) => (
          <li key={entry.category} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: SLICE_COLORS[index % SLICE_COLORS.length] }}
            />
            <span className="font-medium text-text">{entry.category}</span>
            <span className="text-text-faint">{entry.percentage}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
