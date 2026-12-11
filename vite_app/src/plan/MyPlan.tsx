import { useEffect, useMemo, useState } from "react";
import { CARD_TYPES, type TrainingCard, type WebLibraryData } from "../types";
import { PlanTree } from "./PlanTree";
import { PlanCardPicker } from "./PlanCardPicker";
import { CardPreview } from "../components";
import { BlockScheduleForm } from "./BlockScheduleForm";
import { addDays, covers, dateKey, decodePlan, descendantIds, LEVEL_NAMES, parseDay, placementError, STORAGE_KEY, type BlockSchedule, type Placement } from "./model";
import "./plan.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthName = (date: Date) => date.toLocaleDateString("en-GB", { month: "long" });
const readableDay = (day: string) => parseDay(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

interface PlanEditor { parentId: string | null; cardId?: string; entryId?: string; }

export function MyPlan({ data, onOpen, selectedTags, onToggleTag, profiles, onProfilesChange, onSaveStatusChange }: {
  data: WebLibraryData;
  onOpen: (card: TrainingCard) => void;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  profiles: string[];
  onProfilesChange: (profiles: string[]) => void;
  onSaveStatusChange: (status: string) => void;
}) {
  const [initial] = useState(() => {
    try { return { entries: decodePlan(localStorage.getItem(STORAGE_KEY)), error: "" }; }
    catch { return { entries: [] as Placement[], error: "Your saved plan could not be read. Saving is paused. Reload to try again." }; }
  });
  const [entries, setEntries] = useState(initial.entries);
  const [storageError, setStorageError] = useState(initial.error);
  const [saveStatus, setSaveStatus] = useState("Saved in this browser");
  const [day, setDay] = useState(() => dateKey(new Date()));
  const [cursor, setCursor] = useState(() => new Date());
  const [view, setView] = useState<"month" | "year">("month");
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<PlanEditor | null>(null);
  const cards = useMemo(() => new Map(data.cards.map((card) => [card.id, card])), [data]);
  const unavailable = entries.filter((item) => !cards.has(item.cardId)).length;
  const parent = editor?.parentId ? entries.find((item) => item.id === editor.parentId) : undefined;
  const editing = editor?.entryId ? entries.find((item) => item.id === editor.entryId) : undefined;
  const activeCard = editor?.cardId ? cards.get(editor.cardId) : undefined;
  const level = parent ? CARD_TYPES[CARD_TYPES.indexOf(parent.level) + 1] : "macro";
  const siblings = entries.filter((item) => item.parentId === (editor?.parentId ?? null) && item.id !== editing?.id).sort((a, b) => a.end.localeCompare(b.end));
  const afterLast = siblings.length ? addDays(siblings[siblings.length - 1].end, 1) : parent?.start ?? day;
  const defaultStart = parent && afterLast > parent.end ? parent.start : afterLast;

  useEffect(() => {
    onSaveStatusChange(storageError ? "Saving paused" : saveStatus);
  }, [onSaveStatusChange, saveStatus, storageError]);

  useEffect(() => {
    const receive = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      try {
        setEntries(decodePlan(event.key === null ? null : event.newValue));
        setEditor(null); setStorageError(""); setSaveStatus("Updated from another tab");
      } catch { setStorageError("A saved plan update could not be read. Reload before making more changes."); }
    };
    window.addEventListener("storage", receive);
    return () => window.removeEventListener("storage", receive);
  }, []);

  function commit(next: Placement[]) {
    if (storageError) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, placements: next }));
      setEntries(next); setSaveStatus("Saved in this browser");
      return true;
    } catch { setSaveStatus("Could not save"); setError("This browser could not save your change. Free up browser storage or allow site storage, then try again."); return false; }
  }

  function openEditor(next: PlanEditor) {
    setError(""); setEditor(next);
    window.setTimeout(() => document.getElementById("plan-editor")?.scrollIntoView({ block: "start", behavior: "smooth" }), 0);
  }

  function saveSchedule(schedule: BlockSchedule) {
    if (!editor || !activeCard) return;
    if (editor.parentId && !parent) { setError("The parent block is no longer available. Choose a block again."); return; }
    const placement: Placement = {
      id: editing?.id ?? crypto.randomUUID(), cardId: activeCard.id, level: activeCard.card_type,
      start: schedule.start, end: schedule.end, parentId: editor.parentId,
    };
    const next = editing ? entries.map((item) => item.id === editing.id ? placement : item) : [...entries, placement];
    const invalid = placementError(placement, next);
    if (invalid) { setError(invalid); return; }
    if (commit(next)) { setEditor(null); setError(""); }
  }

  function selectDay(next: string) { setDay(next); setCursor(parseDay(next)); }

  function removeBranch(id: string) {
    const removed = descendantIds(entries, id);
    if (commit(entries.filter((item) => !removed.has(item.id)))) {
      if (editor && (removed.has(editor.entryId ?? "") || removed.has(editor.parentId ?? ""))) setEditor(null);
      setError("");
    }
  }

  function navigate(direction: number) {
    setCursor(new Date(cursor.getFullYear() + (view === "year" ? direction : 0), cursor.getMonth() + (view === "month" ? direction : 0), 1, 12));
  }

  function renderMonth(month: number, compact: boolean) {
    const first = new Date(cursor.getFullYear(), month, 1, 12);
    const offset = (first.getDay() + 6) % 7;
    const count = new Date(cursor.getFullYear(), month + 1, 0).getDate();
    return <section className={compact ? "plan-month is-compact" : "plan-month"} key={month} aria-label={`${monthName(first)} ${cursor.getFullYear()}`}>
      {compact && <button className="plan-month-title" type="button" onClick={() => { setCursor(first); setView("month"); }}>{monthName(first)}</button>}
      <div className="plan-weekdays" aria-hidden="true">{WEEKDAYS.map((name) => <span key={name}>{compact ? name[0] : name}</span>)}</div>
      <div className="plan-days">
        {Array.from({ length: offset }, (_, i) => <span className="plan-blank" key={`blank-${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const key = dateKey(new Date(cursor.getFullYear(), month, i + 1, 12));
          const planned = entries.filter((entry) => covers(entry, key)).sort((a, b) => CARD_TYPES.indexOf(a.level) - CARD_TYPES.indexOf(b.level));
          return <button key={key} type="button" className={`plan-day${key === day ? " is-selected" : ""}${key === dateKey(new Date()) ? " is-today" : ""}`}
            aria-pressed={key === day} aria-current={key === dateKey(new Date()) ? "date" : undefined}
            aria-label={`${readableDay(key)}${planned.length ? `, ${planned.map((entry) => cards.get(entry.cardId)?.title ?? "Unavailable card").join(", ")}` : ", unplanned"}`}
            onClick={() => selectDay(key)}>
            <span className="plan-date-number">{i + 1}</span>
            {compact ? <span className="plan-dots">{CARD_TYPES.filter((type) => planned.some((entry) => entry.level === type)).map((type) => <i className={`plan-color-${type}`} key={type} />)}</span>
              : <span className="plan-day-entries">{planned.slice(0, 3).map((entry) => <span className={`plan-band plan-color-${entry.level}`} key={entry.id}>{cards.get(entry.cardId)?.title ?? "Unavailable card"}</span>)}{planned.length > 3 && <span className="plan-more">+{planned.length - 3} more</span>}</span>}
          </button>;
        })}
      </div>
    </section>;
  }

  return <div className="my-plan">
    {storageError && <p className="plan-error" role="alert">{storageError}</p>}
    {unavailable > 0 && <p className="plan-notice">{unavailable} planned card(s) are unavailable in this library. Their dates are kept.</p>}
    <PlanTree data={data} selectedTags={selectedTags} onToggleTag={onToggleTag} entries={entries} cards={cards} day={day} disabled={Boolean(storageError)}
      onAdd={(parentId) => openEditor({ parentId })}
      onEdit={(entry) => openEditor({ parentId: entry.parentId, cardId: entry.cardId, entryId: entry.id })}
      onOpen={onOpen} onRemove={removeBranch} />
    {editor && <section id="plan-editor" className="plan-editor" aria-label="Add or edit a planned card">
      <div className="plan-editor-heading"><h3>{editing ? "Edit dates" : `Add ${LEVEL_NAMES[level].toLowerCase()}`}{parent && <small>Within {cards.get(parent.cardId)?.title ?? "parent block"}</small>}</h3>
        <button className="text-action" onClick={() => { setEditor(null); setError(""); }}>Close</button></div>
      {activeCard ? <>
        {!editing && <button className="text-action" onClick={() => setEditor({ ...editor, cardId: undefined })}>Choose another card</button>}
        <div className="plan-schedule-layout">
          <section className="plan-active-card" aria-label="Card being scheduled">
            <CardPreview card={activeCard} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag} />
          </section>
          <BlockScheduleForm key={`${editor.entryId ?? "new"}-${activeCard.id}`} card={activeCard} level={activeCard.card_type}
            defaultStart={defaultStart} saved={editing ? { cardId: editing.cardId, start: editing.start, end: editing.end, unit: editing.level === "macro" || editing.level === "mezzo" ? "weeks" : "days", duration: null, customEnd: true } : undefined}
            minDate={parent?.start} maxDate={parent?.end} disabled={Boolean(storageError)} onSave={saveSchedule} />
        </div>
      </> : <PlanCardPicker key={editor.parentId ?? "macro"} data={data} level={level} parent={parent ? cards.get(parent.cardId) : undefined}
        selectedTags={selectedTags} onToggleTag={onToggleTag} profiles={profiles} onProfilesChange={onProfilesChange}
        onOpen={onOpen} onSelect={(card) => { setEditor({ ...editor, cardId: card.id }); setError(""); }} />}
      {error && <p className="plan-error" role="alert">{error}</p>}
    </section>}
    {!editor && error && <p className="plan-error" role="alert">{error}</p>}
    <div className="plan-calendar">
      <div className="plan-calendar-toolbar">
        <div className="plan-period-nav"><button className="button" type="button" aria-label={`Previous ${view}`} onClick={() => navigate(-1)}>‹</button><h3>{view === "year" ? cursor.getFullYear() : `${monthName(cursor)} ${cursor.getFullYear()}`}</h3><button className="button" type="button" aria-label={`Next ${view}`} onClick={() => navigate(1)}>›</button></div>
        <div className="plan-view-switch"><button className="button" type="button" onClick={() => selectDay(dateKey(new Date()))}>Today</button>{(["month", "year"] as const).map((item) => <button className="button" type="button" key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item === "year" ? "Year" : "Month"}</button>)}</div>
      </div>
      <div className="plan-legend">{CARD_TYPES.map((type) => <span key={type}><i className={`plan-color-${type}`} />{LEVEL_NAMES[type]}</span>)}</div>
      <div className={view === "year" ? "plan-year" : ""}>{view === "year" ? Array.from({ length: 12 }, (_, month) => renderMonth(month, true)) : renderMonth(cursor.getMonth(), false)}</div>
      <nav className="plan-calendar-footer-nav" aria-label={`${view === "year" ? "Year" : "Month"} navigation`}>
        <button className="button" type="button" aria-label={`Previous ${view}`} onClick={() => navigate(-1)}>‹</button>
        <button className="button" type="button" aria-label={`Next ${view}`} onClick={() => navigate(1)}>›</button>
      </nav>
    </div>
  </div>;
}
