import { useState, useRef, useEffect } from "react";
import { Tag, ChevronDown } from "lucide-react";

export default function CategoryFilter({ categories, value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = ["all", ...categories];
  const activeLabel = value === "all" ? "All Categories" : value;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-text shadow-sm transition-colors hover:border-brand/40"
      >
        <Tag size={15} className="text-text-muted" />
        {activeLabel}
        <ChevronDown size={14} className="text-text-muted" />
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-2 w-52 rounded-xl border border-border bg-white p-2 shadow-floating">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                value === opt ? "bg-brand-light font-medium text-brand" : "text-text hover:bg-canvas"
              }`}
            >
              {opt === "all" ? "All Categories" : opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
