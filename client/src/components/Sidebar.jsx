import { LayoutGrid, LineChart, FileBarChart, Database, Settings, Activity, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutGrid, active: true },
  { label: "Analytics", icon: LineChart, active: false },
  { label: "Reports", icon: FileBarChart, active: false },
  { label: "Data", icon: Database, active: false },
  { label: "Settings", icon: Settings, active: false },
];

function NavItem({ item }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors
        ${
          item.active
            ? "bg-[#eef2ff] text-[#4338ca]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
    >
      <Icon size={18} strokeWidth={2} className={item.active ? "text-[#4338ca]" : ""} />
      <span>{item.label}</span>
      {item.active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-light" aria-hidden="true" />}
    </button>
  );
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-ink/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-white px-4 py-6 transition-transform duration-200 lg:static lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-8 flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
              <Activity size={18} strokeWidth={2.4} />
            </div>
            <span className="font-display text-[17px] font-semibold tracking-tight text-black">
              AR PulseBoard
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/5 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.label} item={item} />
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-white/50 bg-black/5 p-3.5">
          <p className="font-display text-[13px] font-medium text-black">Developer Information</p>
          <p className="mt-1 text-xs leading-relaxed text-black/80">
            The Full Stack Developer name is <span className="font-bold">Abdur Razzaq</span> in Programming name is <span className="font-bold">devARcoder</span>.
          </p>
          <p className="font-display text-[13px] font-medium mt-2 text-black">My Portfolio: <a className="text-xs leading-relaxed text-black/80" href="https://devarcoder.vercel.app/starting" target="_blank" rel="noopener noreferrer">https://devarcoder.vercel.app/</a></p>
        </div>
      </aside>
    </>
  );
}
