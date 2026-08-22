import { AlertTriangle, RotateCw } from "lucide-react";

export default function ErrorState({ message = "Unable to load dashboard data.", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-negative/30 bg-negative/5 py-14 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-negative/10 text-negative">
        <AlertTriangle size={20} />
      </div>
      <p className="text-sm font-medium text-text">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-text transition-colors hover:border-brand/40 hover:text-brand"
        >
          <RotateCw size={13} />
          Try Again
        </button>
      )}
    </div>
  );
}
