import { CardPreview, Modal, PathwaySteps } from "../components";
import { CARD_TYPES, type TrainingCard, type WebLibraryData } from "../types";
import { addDays, dateKey, formatDate, formatWeekdayDate, validDay } from "./dates";
import { covers, type Placement } from "./model";
import "./PlanDay.css";

export function PlanDay({ day, entries, cards, data, selectedTags, onToggleTag, onOpen, onClose, onOpenBranch, onAdd, onSelectDay, disabled, editorOpen }: {
  day: string;
  entries: Placement[];
  cards: Map<string, TrainingCard>;
  data: WebLibraryData;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  onOpen: (card: TrainingCard) => void;
  onClose: () => void;
  onOpenBranch: () => void;
  onAdd: (parentId: string | null) => void;
  onSelectDay: (day: string) => void;
  disabled: boolean;
  editorOpen: boolean;
}) {
  const active = entries.filter((entry) => covers(entry, day));
  const sessions = active.filter((entry) => entry.level === "session");
  const available = sessions.filter((entry) => cards.has(entry.cardId));
  const missing = sessions.length - available.length;
  const parent = active.find((entry) => entry.level === "micro") ?? active.find((entry) => entry.level === "mezzo") ?? active.find((entry) => entry.level === "macro");
  const nextLevel = parent ? CARD_TYPES[CARD_TYPES.indexOf(parent.level) + 1] : "macro";
  const isToday = day === dateKey(new Date());
  const previousDay = addDays(day, -1);
  const nextDay = addDays(day, 1);
  const cannotAdd = disabled || editorOpen || Boolean(parent && !cards.has(parent.cardId));
  return <Modal variant="day" label={isToday ? "Today's plan" : `Plan for ${formatDate(day)}`} onClose={onClose} contentKey={day} returnFocusSelector=".plan-calendar .plan-day.is-selected">
    <section className="plan-day-summary" aria-label="Selected day plan">
      <header className="plan-day-summary-heading"><h2>{isToday ? "Today's plan" : "Your day"}</h2>
        <nav className="plan-day-date-nav" aria-label="Browse planned days">
          <button type="button" className="plan-day-date-arrow" aria-label="Previous day" disabled={!validDay(previousDay)} onClick={() => onSelectDay(previousDay)}>‹</button>
          <p aria-live="polite"><time dateTime={day}>{formatWeekdayDate(day)}</time></p>
          <button type="button" className="plan-day-date-arrow" aria-label="Next day" disabled={!validDay(nextDay)} onClick={() => onSelectDay(nextDay)}>›</button>
        </nav>
      </header>
      <div className="plan-day-pathway">
        <PathwaySteps steps={CARD_TYPES.filter((level) => level !== "session").map((level) => {
          const entry = active.find((item) => item.level === level);
          const card = entry ? cards.get(entry.cardId) : undefined;
          return { level, title: entry ? card?.title ?? "Unavailable card" : undefined,
            description: entry ? `${formatDate(entry.start)} - ${formatDate(entry.end)}` : undefined,
            emptyLabel: "Not planned", onOpen: card ? () => onOpen(card) : undefined,
            actions: !entry && nextLevel === level ? <button type="button" className="text-action" disabled={cannotAdd} onClick={() => onAdd(parent?.id ?? null)}>+ Add {level}</button> : undefined };
        })} />
        {active.length > 0 && <div className="preview-select-row plan-day-branch-link"><button type="button" className="text-action" onClick={onOpenBranch}>Open tree branch</button></div>}
      </div>
      <div className="plan-day-session-heading"><h3>{isToday ? "Today's sessions" : "Planned sessions"}{sessions.length > 0 && <span> · {sessions.length}</span>}</h3>
        {nextLevel === "session" && <button type="button" className="text-action" disabled={cannotAdd} onClick={() => onAdd(parent!.id)}>+ Add session</button>}
      </div>
      {editorOpen && <p className="plan-day-help">Finish or close the current date selection to add another card.</p>}
      {!sessions.length && <p className="plan-day-empty">{active.length ? "No sessions planned for this day." : "No cards planned for this day. Start with a macro card."}</p>}
      {missing > 0 && <p className="plan-day-help">{missing} planned session{missing === 1 ? " is" : "s are"} unavailable in this library. The saved dates are kept.</p>}
      {available.length > 0 && <div className="card-grid">{available.map((entry) => <CardPreview key={entry.id}
        card={cards.get(entry.cardId)!} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag} />)}</div>}
    </section>
  </Modal>;
}
