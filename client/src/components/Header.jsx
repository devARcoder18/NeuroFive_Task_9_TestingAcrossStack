import { Menu, Bell, Download } from "lucide-react";

export default function Header({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-canvas/80 px-5 py-3.5 backdrop-blur-md lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-text-muted hover:bg-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <div className="hidden items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-text-muted sm:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-positive" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-positive" />
          </span>
          Live data
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="hidden items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-2 text-xs font-medium text-text-muted transition-colors hover:border-brand/40 hover:text-brand sm:flex"
        >
          <Download size={14} />
          Export
        </button>
        <button
          type="button"
          className="relative rounded-lg p-2 text-text-muted hover:bg-white"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-negative" />
        </button>
        <div className="flex items-center gap-2.5 rounded-full border border-border bg-white py-1 pl-1 pr-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-light font-display text-[11px] font-semibold text-brand">
            AR
          </div>
          <span className="hidden text-xs font-medium text-text sm:inline">Abdur Razzaq</span>
        </div>
      </div>
    </header>
  );
}
