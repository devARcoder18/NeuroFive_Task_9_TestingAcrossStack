import { Inbox } from "lucide-react";

export default function EmptyState({ title = "No data found for this period.", subtitle = "Try changing your date range or category." }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-14 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-canvas text-text-faint">
        <Inbox size={20} />
      </div>
      <p className="text-sm font-medium text-text">{title}</p>
      <p className="mt-1 text-xs text-text-muted">{subtitle}</p>
    </div>
  );
}
