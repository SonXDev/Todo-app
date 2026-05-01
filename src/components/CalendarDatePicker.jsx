import { useEffect, useMemo, useRef, useState } from "react";

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDisplay(d) {
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getMonthLabel(year, month) {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export default function CalendarDatePicker({ value, onChange, placeholder }) {
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);

  const selectedDate = useMemo(() => {
    if (!value) return null;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : startOfDay(parsed);
  }, [value]);

  const today = useMemo(() => startOfDay(new Date()), []);

  const [viewYear, setViewYear] = useState(
    (selectedDate ?? today).getFullYear()
  );
  const [viewMonth, setViewMonth] = useState((selectedDate ?? today).getMonth());

  useEffect(() => {
    if (!selectedDate) return;
    setViewYear(selectedDate.getFullYear());
    setViewMonth(selectedDate.getMonth());
  }, [selectedDate]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      const root = rootRef.current;
      if (!root) return;
      if (root.contains(e.target)) return;
      setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const days = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startDayOfWeek = first.getDay(); // 0..6 (Sun..Sat)
    const start = new Date(viewYear, viewMonth, 1 - startDayOfWeek);

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return startOfDay(d);
    });
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    const prev = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(prev.getFullYear());
    setViewMonth(prev.getMonth());
  };

  const goNextMonth = () => {
    const next = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const displayValue = selectedDate ? formatDisplay(selectedDate) : "";

  return (
    <div className="cal" ref={rootRef}>
      <input
        className="input cal-input"
        type="text"
        value={displayValue}
        placeholder={placeholder ?? "Select date"}
        readOnly
        onClick={() => setOpen((v) => !v)}
        aria-label="Task date"
        aria-haspopup="dialog"
        aria-expanded={open}
      />

      {open ? (
        <div className="cal-popover" role="dialog" aria-label="Calendar">
          <div className="cal-header">
            <button className="cal-nav" type="button" onClick={goPrevMonth}>
              ←
            </button>
            <div className="cal-title">{getMonthLabel(viewYear, viewMonth)}</div>
            <button className="cal-nav" type="button" onClick={goNextMonth}>
              →
            </button>
          </div>

          <div className="cal-dow">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="cal-dow-cell">
                {d}
              </div>
            ))}
          </div>

          <div className="cal-grid">
            {days.map((d) => {
              const inMonth = d.getMonth() === viewMonth;
              const isToday = isSameDay(d, today);
              const isSelected = isSameDay(d, selectedDate);
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  className={[
                    "cal-day",
                    inMonth ? "" : "cal-day--muted",
                    isToday ? "cal-day--today" : "",
                    isSelected ? "cal-day--selected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => {
                    onChange?.(d.toISOString());
                    setOpen(false);
                  }}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

