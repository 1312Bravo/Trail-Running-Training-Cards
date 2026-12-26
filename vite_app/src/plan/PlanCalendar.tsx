import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CARD_TYPES, type CardType, type TrainingCard } from "../types";
import { readPreference, savePreference, validCalendarView, validLevels } from "./preferences";
import { calendarBlockRows } from "./calendar";
import { CalendarBlockSummary } from "./CalendarBlockSummary";
import { covers, LEVEL_NAMES, type Placement } from "./model";
import { dateKey, formatDate, formatDateRange, formatMonth, parseDay, validDay, WEEKDAY_NAMES } from "./dates";

export function PlanCalendar({ entries, cards, day, onSelectDay }: {
  entries: Placement[];
  cards: Map<string, TrainingCard>;
  day: string;
  onSelectDay: (day: string) => void;
}) {
  const [cursor, setCursor] = useState(() => parseDay(readPreference("calendar-month", dateKey(new Date()), validDay)));
  const previousDay = useRef(day);
  const [view, setView] = useState<"month" | "year">(() => readPreference("calendar-view", "month", validCalendarView));
  const [shownLevels, setShownLevels] = useState<CardType[]>(() => readPreference("calendar-levels", [...CARD_TYPES], validLevels));
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const highlightedBlock = entries.find((entry) => entry.id === highlightedId);
  const today = dateKey(new Date());
  const periodStart = dateKey(new Date(cursor.getFullYear(), view === "year" ? 0 : cursor.getMonth(), 1, 12));
  const periodEnd = dateKey(new Date(cursor.getFullYear(), view === "year" ? 12 : cursor.getMonth() + 1, 0, 12));
  useEffect(() => { if (previousDay.current !== day) { previousDay.current = day; setCursor(parseDay(day)); } }, [day]);
  useEffect(() => { savePreference("calendar-view", view); }, [view]);
  useEffect(() => { savePreference("calendar-levels", shownLevels); }, [shownLevels]);
  useEffect(() => { savePreference("calendar-month", dateKey(cursor)); }, [cursor]);
  useEffect(() => {
    if (highlightedId && (!highlightedBlock || highlightedBlock.end < periodStart || highlightedBlock.start > periodEnd)) setHighlightedId(null);
  }, [highlightedId, highlightedBlock, periodStart, periodEnd]);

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
    const dayCells = Array.from({ length: count }, (_, i) => {
      const key = dateKey(new Date(cursor.getFullYear(), month, i + 1, 12));
      const planned = entries.filter((entry) => covers(entry, key)).sort((a, b) => CARD_TYPES.indexOf(a.level) - CARD_TYPES.indexOf(b.level));
      const sessions = planned.filter((entry) => entry.level === "session");
      const completedCount = sessions.filter((entry) => entry.completed).length;
      const allComplete = sessions.length > 0 && completedCount === sessions.length;
      const contextRows = calendarBlockRows(planned, shownLevels);
      const blocks = planned.filter((entry) => entry.level !== "session");
      const title = (entry: Placement) => cards.get(entry.cardId)?.title ?? "Unavailable card";
      const label = `${formatDate(key)}${planned.length ? `, ${[...sessions, ...blocks].map((entry) => `${title(entry)}${entry.completed ? " (completed)" : ""}`).join(", ")}` : ", unplanned"}`;
      const highlighted = Boolean(highlightedBlock && covers(highlightedBlock, key));
      const number = <span className="plan-date-number">{i + 1}</span>;
      return <button key={key} type="button" className={`plan-day${key === day ? " is-selected" : ""}${key === today ? " is-today" : ""}${sessions.length ? " has-sessions" : ""}${highlighted ? " is-block-highlighted" : ""}`}
        aria-pressed={key === day} aria-current={key === today ? "date" : undefined} aria-label={label} aria-description={highlighted ? "Within highlighted block" : undefined}
        onClick={() => selectDay(key)}>
        {compact ? <>{number}<span className="plan-dots" aria-hidden="true">{CARD_TYPES.filter((type) => shownLevels.includes(type) && planned.some((entry) => entry.level === type)).map((type) => <i className={`plan-color-${type}${type === "session" && allComplete ? " is-complete" : ""}`} key={type}>{type === "session" && allComplete ? "✓" : null}</i>)}</span></>
          : <>
            <span className="plan-day-header">{number}</span>
            {shownLevels.includes("session") && sessions.length > 0 && <span className="plan-day-entries">
              {sessions.slice(0, 2).map((entry) => <span className="plan-session-name plan-color-session" title={title(entry)} key={entry.id}>
                {entry.completed && <span className="plan-calendar-session-check" aria-hidden="true">✓ </span>}{title(entry)}
              </span>)}
              {sessions.length > 2 && <span className="plan-more">+{sessions.length - 2} more sessions</span>}
              {completedCount > 0 && <span className="plan-calendar-completion" aria-hidden="true">✓ {completedCount}/{sessions.length}</span>}
            </span>}
            {contextRows.length > 0 && <span className="plan-calendar-context">
              {contextRows.map(({ entry, depth }) => <span className={"plan-calendar-context-row plan-color-" + entry.level + (entry.id === highlightedId ? " is-highlighted" : "")} style={{ "--calendar-depth": depth } as CSSProperties}
                title={LEVEL_NAMES[entry.level] + ": " + title(entry)} key={entry.id}>
                <span className="plan-calendar-context-dot" aria-hidden="true">·</span><span className="plan-calendar-context-title">{title(entry)}</span>
              </span>)}
            </span>}
          </>}
      </button>;
    });
    return <section className={compact ? "plan-month is-compact" : "plan-month"} key={month} aria-label={`${formatMonth(first)} ${cursor.getFullYear()}`}>
      {compact && <button className="plan-month-title" type="button" onClick={() => { setCursor(first); setView("month"); }}>{formatMonth(first)} {cursor.getFullYear()}</button>}
      <div className="plan-weekdays" aria-hidden="true">{WEEKDAY_NAMES.map((name) => <span key={name}>{compact ? name[0] : name.slice(0, 3)}</span>)}</div>
      <div className="plan-days">
        {Array.from({ length: offset }, (_, i) => <span className="plan-blank" aria-hidden="true" key={"leading-" + i} />)}
        {dayCells}
        {Array.from({ length: trailing }, (_, i) => <span className="plan-blank" aria-hidden="true" key={"trailing-" + i} />)}
      </div>
    </section>;
  }

  return (
    <div className="plan-calendar">
      <CalendarBlockSummary entries={entries} cards={cards} start={periodStart} end={periodEnd} period={view} highlightedId={highlightedId} onHighlight={(id) => setHighlightedId((current) => current === id ? null : id)} />
      <div className="plan-calendar-toolbar">
        <div className="plan-period-nav"><button className="button" type="button" aria-label={`Previous ${view}`} onClick={() => navigate(-1)}>‹</button><h3>{view === "year" ? cursor.getFullYear() : `${formatMonth(cursor)} ${cursor.getFullYear()}`}</h3><button className="button" type="button" aria-label={`Next ${view}`} onClick={() => navigate(1)}>›</button></div>
        <div className="plan-view-switch"><button className="button plan-calendar-today" type="button" onClick={() => selectDay(today)}>Today</button>{(["month", "year"] as const).map((item) => <button className="button" type="button" key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item === "year" ? "Year" : "Month"}</button>)}</div>
      </div>
      <div className="plan-calendar-meta">
        <div className="plan-legend plan-calendar-levels" role="group" aria-label="Levels shown in calendar">
          <span className="plan-calendar-show-label">Show</span>
          {CARD_TYPES.map((type) => <button type="button" className="text-action" key={type} aria-label={`Show ${type} ${view === "year" ? "markers" : "names"}`} aria-pressed={shownLevels.includes(type)} onClick={() => setShownLevels((current) => current.includes(type) ? current.filter((level) => level !== type) : [...current, type])}><i aria-hidden="true" className={`plan-color-${type}${type !== "session" ? " plan-legend-block" : ""}`} />{type[0].toUpperCase() + type.slice(1)}</button>)}
        </div>
        <p>{view === "year" ? "Choose a month or a day to explore." : "Select a day to explore your plan."}</p>
      </div>
      {shownLevels.length === 0 && <p className="plan-calendar-empty">Calendar labels are hidden. <button type="button" className="text-action" onClick={() => setShownLevels([...CARD_TYPES])}>Show all levels</button></p>}
      {shownLevels.length > 0 && !entries.some((entry) => entry.start <= periodEnd && entry.end >= periodStart) && <p className="plan-calendar-empty">{entries.length ? "No blocks or sessions planned in this " + view + "." : "Your calendar is empty. Choose a macro card above to start planning."}</p>}
      {highlightedBlock && <div className="plan-calendar-highlight-note" role="status">
        <span>{cards.get(highlightedBlock.cardId)?.title ?? "Unavailable card"} · {formatDateRange(highlightedBlock.start, highlightedBlock.end)}</span>
        <button type="button" className="text-action" onClick={() => setHighlightedId(null)}>Clear highlight</button>
      </div>}
      <div className={view === "year" ? "plan-year" : ""}>{view === "year" ? Array.from({ length: 12 }, (_, month) => renderMonth(month, true)) : renderMonth(cursor.getMonth(), false)}</div>
      <nav className="plan-calendar-footer-nav" aria-label={`${view === "year" ? "Year" : "Month"} navigation`}>
        <button className="button" type="button" aria-label={`Previous ${view}`} onClick={() => navigate(-1)}>‹</button>
        <button className="button" type="button" aria-label={`Next ${view}`} onClick={() => navigate(1)}>›</button>
      </nav>
    </div>
  );
}
