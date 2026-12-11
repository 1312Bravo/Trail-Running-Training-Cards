import { useRef, useState, type KeyboardEvent } from "react";
import { addDays, dateKey, parseDay, validDay } from "./model";
import "./DatePicker.css";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const shortDate = (day: string) => parseDay(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const fullDate = (day: string) => parseDay(day).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const monthKey = (date: Date) => dateKey(new Date(date.getFullYear(), date.getMonth(), 1, 12));

// Own the popup and labels so browser or system language cannot change this control.
export function DatePicker({ id, label, value, min, max, disabled, onChange }: {
  id: string;
  label: string;
  value: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  onChange: (day: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const today = dateKey(new Date());
  const clamp = (day: string) => min && day < min ? min : max && day > max ? max : day;
  const initialDay = clamp(validDay(value) ? value : today);
  const [month, setMonth] = useState(monthKey(parseDay(initialDay)));
  const [focusedDay, setFocusedDay] = useState(initialDay);
  const [open, setOpen] = useState(false);
  const date = parseDay(month);
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const offset = (date.getDay() + 6) % 7;
  const allowed = (day: string) => (!min || day >= min) && (!max || day <= max);
  const minYear = min ? parseDay(min).getFullYear() : Math.max(1, year - 10);
  const maxYear = max ? parseDay(max).getFullYear() : Math.min(9999, year + 10);
  const previousMonth = monthKey(new Date(year, monthIndex - 1, 1, 12));
  const nextMonth = monthKey(new Date(year, monthIndex + 1, 1, 12));
  const canPrevious = year > 1 && (!min || previousMonth >= monthKey(parseDay(min)));
  const canNext = year < 9999 && (!max || nextMonth <= monthKey(parseDay(max)));

  function close() {
    dialogRef.current?.close();
    setOpen(false);
    triggerRef.current?.focus();
  }
  function show() {
    const seed = clamp(validDay(value) ? value : today);
    setMonth(monthKey(parseDay(seed)));
    setFocusedDay(seed);
    setOpen(true);
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    // Position beside the field and keep the whole popup inside the viewport.
    const anchor = triggerRef.current!.getBoundingClientRect();
    const bounds = dialog.getBoundingClientRect();
    dialog.style.left = `${Math.max(12, Math.min(anchor.left, window.innerWidth - bounds.width - 12))}px`;
    dialog.style.top = `${Math.max(12, Math.min(anchor.bottom + 8, window.innerHeight - bounds.height - 12))}px`;
    requestAnimationFrame(() => dialog.querySelector<HTMLButtonElement>(`[data-day="${seed}"]`)?.focus());
  }
  function choose(day: string) {
    if (!allowed(day)) return;
    onChange(day);
    close();
  }
  function changeMonth(next: string) {
    const first = clamp(next);
    setMonth(monthKey(parseDay(first)));
    setFocusedDay(first);
  }
  function moveFocus(day: string, event: KeyboardEvent<HTMLButtonElement>) {
    const weekday = (parseDay(day).getDay() + 6) % 7;
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday };
    if (!(event.key in moves) && event.key !== "PageUp" && event.key !== "PageDown") return;
    event.preventDefault();
    let next = day;
    if (event.key in moves) next = addDays(day, moves[event.key]);
    else {
      const current = parseDay(day);
      const target = new Date(current.getFullYear(), current.getMonth() + (event.key === "PageUp" ? -1 : 1), 1, 12);
      target.setDate(Math.min(current.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()));
      next = dateKey(target);
    }
    next = clamp(next);
    if (!validDay(next)) return;
    setFocusedDay(next);
    setMonth(monthKey(parseDay(next)));
    requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus());
  }

  return <>
    <button ref={triggerRef} id={id} type="button" className="date-picker-trigger" disabled={disabled}
      aria-label={`${label}: ${validDay(value) ? fullDate(value) : "Choose date"}`} aria-haspopup="dialog" aria-expanded={open} aria-controls={`${id}-calendar`} onClick={show}>
      <span>{validDay(value) ? shortDate(value) : "Choose date"}</span>
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>
    </button>
    <dialog ref={dialogRef} id={`${id}-calendar`} className="date-picker-popup" lang="en" aria-labelledby={`${id}-calendar-heading`}
      onCancel={() => setOpen(false)} onClose={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close(); } }}>
      <h4 id={`${id}-calendar-heading`}>Choose {label === "Until" ? "end date" : label === "On" ? "session date" : "start date"}</h4>
      <div className="date-picker-navigation">
        <button type="button" aria-label="Previous month" disabled={!canPrevious} onClick={() => changeMonth(previousMonth)}>‹</button>
        <div className="date-picker-month-year">
          <select aria-label="Month" value={monthIndex} onChange={(event) => changeMonth(monthKey(new Date(year, Number(event.target.value), 1, 12)))}>
            {MONTHS.map((name, index) => <option key={name} value={index} disabled={(!!min && monthKey(new Date(year, index, 1, 12)) < monthKey(parseDay(min))) || (!!max && monthKey(new Date(year, index, 1, 12)) > monthKey(parseDay(max)))}>{name}</option>)}
          </select>
          <select aria-label="Year" value={year} onChange={(event) => changeMonth(monthKey(new Date(Number(event.target.value), monthIndex, 1, 12)))}>
            {Array.from({ length: Math.max(0, maxYear - minYear + 1) }, (_, index) => minYear + index).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <button type="button" aria-label="Next month" disabled={!canNext} onClick={() => changeMonth(nextMonth)}>›</button>
      </div>
      <div className="date-picker-weekdays" aria-hidden="true">{WEEKDAYS.map((day) => <abbr key={day} title={day}>{day.slice(0, 2)}</abbr>)}</div>
      <div className="date-picker-days" role="group" aria-label={`${MONTHS[monthIndex]} ${year}`}>
        {Array.from({ length: offset }, (_, index) => <span key={`blank-${index}`} />)}
        {Array.from({ length: count }, (_, index) => {
          const day = dateKey(new Date(year, monthIndex, index + 1, 12));
          return <button key={day} type="button" data-day={day} tabIndex={day === focusedDay ? 0 : -1} disabled={!allowed(day)} aria-label={fullDate(day)} aria-pressed={day === value} aria-current={day === today ? "date" : undefined}
            onKeyDown={(event) => moveFocus(day, event)} onClick={() => choose(day)}>{index + 1}</button>;
        })}
      </div>
      <div className="date-picker-footer">
        <button type="button" className="text-action" disabled={!allowed(today)} onClick={() => choose(today)}>Today</button>
        <button type="button" className="text-action" onClick={close}>Close</button>
      </div>
    </dialog>
  </>;
}
