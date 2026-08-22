const toISODate = (d) => d.toISOString().slice(0, 10);

export const PRESETS = [
  { id: "today", label: "Today", days: 0 },
  { id: "7d", label: "Last 7 Days", days: 6 },
  { id: "30d", label: "Last 30 Days", days: 29 },
  { id: "90d", label: "Last 90 Days", days: 89 },
  { id: "custom", label: "Custom Range", days: null },
];

export function rangeForPreset(presetId) {
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset || preset.days === null) return null;

  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - preset.days);

  return { startDate: toISODate(start), endDate: toISODate(end) };
}

export function isValidRange(startDate, endDate) {
  if (!startDate || !endDate) return false;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false;
  return start <= end;
}
