import { useState } from "react";
import { CARD_TYPES, type TrainingCard } from "../types";
import { covers, LEVEL_NAMES, type Placement } from "./model";
import { dateKey, formatDate, formatMonth, parseDay, WEEKDAY_NAMES } from "./dates";

export function PlanCalendar({ entries, cards, day, onSelectDay }: {
  entries: Placement[];
  cards: Map<string, TrainingCard>;
  day: string;
  onSelectDay: (day: string) => void;
}) {
  const [cursor, setCursor] = useState(() => new Date());
  const [view, setView] = useState<"month" | "year">("month");
  const today = dateKey(new Date());

  function selectDay(next: string) {
    onSelectDay(next);
    setCursor(parseDay(next));
  }

  function navigate(direction: number) {
    setCursor(new Date(cursor.getFullYear() + (view === "year" ? direction : 0), cursor.getMonth() + (view === "month" ? direction : 0), 1, 12));
  }

  function renderMonth(month: number, compact: boolean) {
    const first = new Date(cursor.getFullYear(), month, 1, 12);
    const offset = (first.getDay() + 6) % 7;
    const count = new Date(cursor.getFullYear(), month + 1, 0).getDate();
    return <section className={compact ? "plan-month is-compact" : "plan-month"} key={month} aria-label={`${formatMonth(first)} ${cursor.getFullYear()}`}>
      {compact && <button className="plan-month-title" type="button" onClick={() => { setCursor(first); setView("month"); }}>{formatMonth(first)}</button>}
      <div className="plan-weekdays" aria-hidden="true">{WEEKDAY_NAMES.map((name) => <span key={name}>{compact ? name[0] : name.slice(0, 3)}</span>)}</div>
      <div className="plan-days">
        {Array.from({ length: offset }, (_, i) => <span className="plan-blank" key={`blank-${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const key = dateKey(new Date(cursor.getFullYear(), month, i + 1, 12));
          const planned = entries.filter((entry) => covers(entry, key)).sort((a, b) => CARD_TYPES.indexOf(a.level) - CARD_TYPES.indexOf(b.level));
          return <button key={key} type="button" className={`plan-day${key === day ? " is-selected" : ""}${key === today ? " is-today" : ""}`}
            aria-pressed={key === day} aria-current={key === today ? "date" : undefined}
            aria-label={`${formatDate(key)}${planned.length ? `, ${planned.map((entry) => cards.get(entry.cardId)?.title ?? "Unavailable card").join(", ")}` : ", unplanned"}`}
            onClick={() => selectDay(key)}>
            <span className="plan-date-number">{i + 1}</span>
            {compact ? <span className="plan-dots">{CARD_TYPES.filter((type) => planned.some((entry) => entry.level === type)).map((type) => <i className={`plan-color-${type}`} key={type} />)}</span>
              : <span className="plan-day-entries">{planned.slice(0, 3).map((entry) => <span className={`plan-band plan-color-${entry.level}`} key={entry.id}>{cards.get(entry.cardId)?.title ?? "Unavailable card"}</span>)}{planned.length > 3 && <span className="plan-more">+{planned.length - 3} more</span>}</span>}
          </button>;
        })}
      </div>
    </section>;
  }

  return (
    <div className="plan-calendar">
      <div className="plan-calendar-toolbar">
        <div className="plan-period-nav"><button className="button" type="button" aria-label={`Previous ${view}`} onClick={() => navigate(-1)}>‹</button><h3>{view === "year" ? cursor.getFullYear() : `${formatMonth(cursor)} ${cursor.getFullYear()}`}</h3><button className="button" type="button" aria-label={`Next ${view}`} onClick={() => navigate(1)}>›</button></div>
        <div className="plan-view-switch"><button className="button" type="button" onClick={() => selectDay(today)}>Today</button>{(["month", "year"] as const).map((item) => <button className="button" type="button" key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item === "year" ? "Year" : "Month"}</button>)}</div>
      </div>
      <div className="plan-legend">{CARD_TYPES.map((type) => <span key={type}><i className={`plan-color-${type}`} />{LEVEL_NAMES[type]}</span>)}</div>
      <div className={view === "year" ? "plan-year" : ""}>{view === "year" ? Array.from({ length: 12 }, (_, month) => renderMonth(month, true)) : renderMonth(cursor.getMonth(), false)}</div>
      <nav className="plan-calendar-footer-nav" aria-label={`${view === "year" ? "Year" : "Month"} navigation`}>
        <button className="button" type="button" aria-label={`Previous ${view}`} onClick={() => navigate(-1)}>‹</button>
        <button className="button" type="button" aria-label={`Next ${view}`} onClick={() => navigate(1)}>›</button>
      </nav>
    </div>
  );
}
