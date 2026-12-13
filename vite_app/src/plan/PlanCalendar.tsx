import { useEffect, useState } from "react";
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
  useEffect(() => { setCursor(parseDay(day)); }, [day]);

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
    const trailing = (7 - (offset + count) % 7) % 7;
    return <section className={compact ? "plan-month is-compact" : "plan-month"} key={month} aria-label={`${formatMonth(first)} ${cursor.getFullYear()}`}>
      {compact && <button className="plan-month-title" type="button" onClick={() => { setCursor(first); setView("month"); }}>{formatMonth(first)}</button>}
      <div className="plan-weekdays" aria-hidden="true">{WEEKDAY_NAMES.map((name) => <span key={name}>{compact ? name[0] : name.slice(0, 3)}</span>)}</div>
      <div className="plan-days">
        {Array.from({ length: offset }, (_, i) => <span className="plan-blank" aria-hidden="true" key={`blank-${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const key = dateKey(new Date(cursor.getFullYear(), month, i + 1, 12));
          const planned = entries.filter((entry) => covers(entry, key)).sort((a, b) => CARD_TYPES.indexOf(a.level) - CARD_TYPES.indexOf(b.level));
          const sessions = planned.filter((entry) => entry.level === "session");
          const completedCount = sessions.filter((entry) => entry.completed).length;
          const allComplete = sessions.length > 0 && completedCount === sessions.length;
          const blocks = planned.filter((entry) => entry.level !== "session");
          const context = blocks[blocks.length - 1];
          const title = (entry: Placement) => cards.get(entry.cardId)?.title ?? "Unavailable card";
          const label = `${formatDate(key)}${planned.length ? `, ${[...sessions, ...blocks].map((entry) => `${title(entry)}${entry.completed ? " (completed)" : ""}`).join(", ")}` : ", unplanned"}`;
          const number = <span className="plan-date-number">{i + 1}</span>;
          return <button key={key} type="button" className={`plan-day${key === day ? " is-selected" : ""}${key === today ? " is-today" : ""}${(offset + i) % 7 >= 5 ? " is-weekend" : ""}${sessions.length ? " has-sessions" : ""}`}
            aria-pressed={key === day} aria-current={key === today ? "date" : undefined} aria-label={label}
            onClick={() => selectDay(key)}>
            {compact ? <>{number}<span className="plan-dots" aria-hidden="true">{CARD_TYPES.filter((type) => planned.some((entry) => entry.level === type)).map((type) => <i className={`plan-color-${type}${type === "session" && allComplete ? " is-complete" : ""}`} key={type}>{type === "session" && allComplete ? "✓" : null}</i>)}</span></>
              : <>
                <span className="plan-day-header">{number}<span className="plan-block-markers" aria-hidden="true">{blocks.map((entry) => <i className={`plan-block-marker plan-color-${entry.level}`} title={`${LEVEL_NAMES[entry.level]}: ${title(entry)}`} key={entry.id} />)}</span></span>
                {sessions.length ? <>
                  <span className="plan-day-entries">{sessions.slice(0, 2).map((entry) => <span className="plan-session-name plan-color-session" title={title(entry)} key={entry.id}>{entry.completed && <span className="plan-calendar-session-check" aria-hidden="true">✓ </span>}{title(entry)}</span>)}{sessions.length > 2 && <span className="plan-more">+{sessions.length - 2} more</span>}</span>
                  <span className="plan-day-session-count" aria-hidden="true"><strong>{sessions.length}</strong><span>{sessions.length === 1 ? "session" : "sessions"}</span></span>
                  {completedCount > 0 && <span className="plan-calendar-completion" aria-hidden="true">✓ {completedCount}/{sessions.length}</span>}
                </> : context && <span className="plan-day-context" title={title(context)}><span className="plan-day-block-title">{title(context)}</span><span className="plan-day-block-label">{context.level[0].toUpperCase() + context.level.slice(1)}</span></span>}
              </>}
          </button>;
        })}
        {Array.from({ length: trailing }, (_, i) => <span className="plan-blank" aria-hidden="true" key={`trailing-${i}`} />)}
      </div>
    </section>;
  }

  return (
    <div className="plan-calendar">
      <div className="plan-calendar-toolbar">
        <div className="plan-period-nav"><button className="button" type="button" aria-label={`Previous ${view}`} onClick={() => navigate(-1)}>‹</button><h3>{view === "year" ? cursor.getFullYear() : `${formatMonth(cursor)} ${cursor.getFullYear()}`}</h3><button className="button" type="button" aria-label={`Next ${view}`} onClick={() => navigate(1)}>›</button></div>
        <div className="plan-view-switch"><button className="button plan-calendar-today" type="button" onClick={() => selectDay(today)}>Today</button>{(["month", "year"] as const).map((item) => <button className="button" type="button" key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item === "year" ? "Year" : "Month"}</button>)}</div>
      </div>
      <div className="plan-calendar-meta">
        <div className="plan-legend">{CARD_TYPES.map((type) => <span key={type}><i className={`plan-color-${type}${type !== "session" ? " plan-legend-block" : ""}`} />{LEVEL_NAMES[type]}</span>)}</div>
        <p>{view === "year" ? "Choose a month or a day to explore." : "Select a day to explore your plan."}</p>
      </div>
      <div className={view === "year" ? "plan-year" : ""}>{view === "year" ? Array.from({ length: 12 }, (_, month) => renderMonth(month, true)) : renderMonth(cursor.getMonth(), false)}</div>
      <nav className="plan-calendar-footer-nav" aria-label={`${view === "year" ? "Year" : "Month"} navigation`}>
        <button className="button" type="button" aria-label={`Previous ${view}`} onClick={() => navigate(-1)}>‹</button>
        <button className="button" type="button" aria-label={`Next ${view}`} onClick={() => navigate(1)}>›</button>
      </nav>
    </div>
  );
}
