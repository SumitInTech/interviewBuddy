"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function toDateKey(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarGrid({
  selectedKeys = [],
  highlightedKeys = [],
  onSelectDate,
  disableNonHighlighted = false,
  initialMonthDate = null,
}) {
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const [viewDate, setViewDate] = useState(() => {
    const base = initialMonthDate ? new Date(initialMonthDate) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);
  const highlightedSet = useMemo(
    () => new Set(highlightedKeys),
    [highlightedKeys]
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const days = useMemo(() => {
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(year, month, d));
    }
    return cells;
  }, [year, month]);

  const monthLabel = viewDate.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const canGoPrev =
    year > today.getFullYear() ||
    (year === today.getFullYear() && month > today.getMonth());

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111115] p-4 select-none">
      {/* Month header */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-stone-400 hover:text-stone-100 hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft size={15} />
        </button>

        <span className="text-sm font-medium text-stone-100 tracking-tight">
          {monthLabel}
        </span>

        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-stone-400 hover:text-stone-100 hover:border-white/20 cursor-pointer transition-colors"
          aria-label="Next month"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1.5">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="text-center text-[10px] font-medium uppercase tracking-wider text-stone-500 py-1"
          >
            {w}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, idx) => {
          if (!day) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }

          const key = toDateKey(day);
          const isPast = day < today;
          const isSelected = selectedSet.has(key);
          const isHighlighted = highlightedSet.has(key);
          const isToday = key === toDateKey(today);
          const disabled = isPast || (disableNonHighlighted && !isHighlighted);

          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => onSelectDate?.(day, key)}
              className={`relative h-9 rounded-lg text-xs font-medium flex flex-col items-center justify-center transition-all ${
                isSelected
                  ? "bg-amber-400 text-[#0a0a0b] font-semibold shadow-[0_0_16px_rgba(251,191,36,0.3)] cursor-pointer"
                  : disabled
                  ? "text-stone-700 cursor-not-allowed"
                  : isHighlighted
                  ? "border border-amber-400/35 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20 cursor-pointer"
                  : "text-stone-300 hover:bg-white/8 hover:text-white cursor-pointer"
              } ${isToday && !isSelected ? "ring-1 ring-white/25" : ""}`}
            >
              <span>{day.getDate()}</span>
              {isHighlighted && !isSelected && (
                <span className="w-1 h-1 rounded-full bg-amber-400 absolute bottom-1" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
