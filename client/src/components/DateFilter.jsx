import { useState, useRef, useEffect } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { PRESETS, isValidRange } from "../utils/dateRanges.js";

export default function DateFilter({ preset, customRange, onPresetChange, onCustomRangeChange }) {
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(customRange?.startDate || "");
  const [draftEnd, setDraftEnd] = useState(customRange?.endDate || "");
  const [error, setError] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeLabel = PRESETS.find((p) => p.id === preset)?.label || "Select range";

  function handlePresetClick(id) {
    if (id === "custom") {
      setOpen(true);
      onPresetChange(id);
      return;
    }
    onPresetChange(id);
    setOpen(false);
    setError("");
  }

  function applyCustomRange() {
    if (!isValidRange(draftStart, draftEnd)) {
      setError("Start date must be on or before end date.");
      return;
    }
    setError("");
    onCustomRangeChange({ startDate: draftStart, endDate: draftEnd });
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-text shadow-sm transition-colors hover:border-brand/40"
      >
        <Calendar size={15} className="text-text-muted" />
        {activeLabel}
        <ChevronDown size={14} className="text-text-muted" />
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-2 w-64 rounded-xl border border-border bg-white p-2 shadow-floating">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePresetClick(p.id)}
              className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                preset === p.id ? "bg-brand-light font-medium text-brand" : "text-text hover:bg-canvas"
              }`}
            >
              {p.label}
            </button>
          ))}

          {preset === "custom" && (
            <div className="mt-1 space-y-2 border-t border-border-soft p-2">
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={draftStart}
                  onChange={(e) => setDraftStart(e.target.value)}
                  className="w-full rounded-lg border border-border px-2 py-1.5 text-xs text-text"
                  aria-label="Start date"
                />
                <span className="text-xs text-text-faint">to</span>
                <input
                  type="date"
                  value={draftEnd}
                  onChange={(e) => setDraftEnd(e.target.value)}
                  className="w-full rounded-lg border border-border px-2 py-1.5 text-xs text-text"
                  aria-label="End date"
                />
              </div>
              {error && <p className="text-xs text-negative">{error}</p>}
              <button
                type="button"
                onClick={applyCustomRange}
                className="w-full rounded-lg bg-brand py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                Apply range
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
