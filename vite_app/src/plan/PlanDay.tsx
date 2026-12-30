import { useCallback, useState } from "react";
import { CardPreview, Modal, PathwaySteps } from "../components";
import { CARD_TYPES, type TrainingCard, type WebLibraryData } from "../types";
import { addDays, dateKey, formatDate, formatWeekdayDate, validDay } from "./dates";
import { covers, type Placement } from "./model";
import "./PlanDay.css";

export function PlanDay({ day, entries, cards, data, selectedTags, onToggleTag, onOpen, onClose, onOpenBranch, onAdd, onSelectDay, onCompletionChange, onReplace, onRemove, error, disabled, editorOpen }: {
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
  onReplace: (entry: Placement) => void;
  onRemove: (id: string) => boolean;
  onSelectDay: (day: string) => void;
  onCompletionChange: (id: string, completed: boolean) => void;
  error?: string;
  disabled: boolean;
  editorOpen: boolean;
}) {
  const [branchId, setBranchId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const closeRemoval = useCallback(() => setRemovingId(null), []);
  const removalTarget = entries.find((entry) => entry.id === removingId && entry.level === "session" && covers(entry, day));
  const active = entries.filter((entry) => covers(entry, day));
  const sessions = active.filter((entry) => entry.level === "session");
  const available = sessions.filter((entry) => cards.has(entry.cardId));
  const missing = sessions.length - available.length;
  const blocks = active.filter((entry) => entry.level !== "session");
  const branches = blocks.filter((entry) => !blocks.some((child) => child.parentId === entry.id));
  const parent = branches.find((entry) => entry.id === branchId) ?? branches.find((entry) => entry.level === "micro") ?? branches[0];
  const path: Placement[] = [];
  let ancestor: Placement | undefined = parent;
  while (ancestor && !path.some((entry) => entry.id === ancestor!.id)) {
    path.push(ancestor);
    ancestor = blocks.find((entry) => entry.id === ancestor!.parentId);
  }
  const nextLevel = parent ? CARD_TYPES[CARD_TYPES.indexOf(parent.level) + 1] : "macro";
  const today = dateKey(new Date());
  const isToday = day === today;
  const completionAllowed = day <= today;
  const completedCount = sessions.filter((entry) => entry.completed).length;
  const previousDay = addDays(day, -1);
  const nextDay = addDays(day, 1);
  const cannotAdd = disabled || editorOpen || Boolean(parent && !cards.has(parent.cardId));
  if (removalTarget) return <Modal variant="confirmation" label="Remove session?" descriptionId="plan-day-removal-description" onClose={closeRemoval}>
    <h2>Remove session?</h2>
    <p className="confirmation-dates">{formatDate(removalTarget.start)}</p>
    <p id="plan-day-removal-description"><strong>{cards.get(removalTarget.cardId)?.title ?? "Unavailable session"}</strong> will be removed from your plan for this day.</p>
    {error && <p className="plan-error" role="alert">{error}</p>}
    <div className="confirmation-actions">
      <button type="button" className="text-action" disabled={disabled || editorOpen} onClick={() => { if (onRemove(removalTarget.id)) closeRemoval(); }}>Remove session</button>
      <button type="button" className="text-action" onClick={closeRemoval}>Keep</button>
    </div>
  </Modal>;
  return <Modal variant="day" label={isToday ? "Today's plan" : `Plan for ${formatDate(day)}`} onClose={onClose} contentKey={day} returnFocusSelector=".plan-calendar .plan-day.is-selected">
    <section className="plan-day-summary" aria-label="Selected day plan">
      <header className="plan-day-summary-heading"><h2>{isToday ? "Today's plan" : "Your day"}</h2>
        <nav className="plan-day-date-nav" aria-label="Browse planned days">
          <button type="button" className="plan-day-date-arrow" aria-label="Previous day" disabled={!validDay(previousDay)} onClick={() => onSelectDay(previousDay)}>‹</button>
          <p aria-live="polite"><time dateTime={day}>{formatWeekdayDate(day)}</time></p>
          <button type="button" className="plan-day-date-arrow" aria-label="Next day" disabled={!validDay(nextDay)} onClick={() => onSelectDay(nextDay)}>›</button>
        </nav>
      </header>
      {branches.length > 1 && <div className="plan-day-branch-choices" aria-label="Branches on this day">
        <p>Branches on this day</p>
        {branches.map((entry) => <button key={entry.id} type="button" className="text-action" aria-pressed={parent?.id === entry.id} onClick={() => setBranchId(entry.id)}>{cards.get(entry.cardId)?.title ?? "Unavailable block"} · {formatDate(entry.start)}</button>)}
      </div>}
      <div className="plan-day-pathway">
        <PathwaySteps steps={CARD_TYPES.filter((level) => level !== "session").map((level) => {
          const entry = path.find((item) => item.level === level);
          const card = entry ? cards.get(entry.cardId) : undefined;
          return { level, title: entry ? card?.title ?? "Unavailable card" : undefined,
            description: entry ? `${formatDate(entry.start)} - ${formatDate(entry.end)}` : undefined,
            emptyLabel: "Not planned", onOpen: card ? () => onOpen(card) : undefined,
            actions: !entry && nextLevel === level ? <button type="button" className="text-action" disabled={cannotAdd} onClick={() => onAdd(parent?.id ?? null)}>+ Add {level}</button> : undefined };
        })} />
        {active.length > 0 && <div className="preview-select-row plan-day-branch-link"><button type="button" className="text-action" onClick={onOpenBranch}>Open tree branch</button></div>}
      </div>
      <div className="plan-day-session-heading"><h3>{isToday ? "Today's sessions" : "Planned sessions"}{sessions.length > 0 && <span> · {completionAllowed ? `${completedCount}/${sessions.length} complete` : sessions.length}</span>}</h3>
        {nextLevel === "session" && <button type="button" className="text-action" disabled={cannotAdd} onClick={() => onAdd(parent!.id)}>+ Add session</button>}
      </div>
      {error && <p className="plan-error" role="alert">{error}</p>}
      {!completionAllowed && sessions.length > 0 && <p className="plan-day-help">Checkmarks become available on {formatDate(day)}.</p>}
      {editorOpen && <p className="plan-day-help">Finish or close the current date selection to add another card.</p>}
      {!sessions.length && <p className="plan-day-empty">{active.length ? "No sessions planned for this day." : "No cards planned for this day. Start with a macro card."}</p>}
      {missing > 0 && <p className="plan-day-help">{missing} planned session{missing === 1 ? " is" : "s are"} unavailable in this library. Their dates and completion are kept.</p>}
      {sessions.length > 0 && <div className="card-grid">{sessions.map((entry) => {
        const card = cards.get(entry.cardId);
        const title = card?.title ?? "Unavailable session";
        return <div className="plan-day-session" key={entry.id}>
          <div className="plan-session-completion-row">
            <span className={`plan-session-completion-status${entry.completed ? " is-complete" : ""}`}>
              {entry.completed && <span className="plan-session-completion-check" aria-hidden="true">✓</span>}
              {entry.completed ? "Completed" : "Planned"}
            </span>
            {completionAllowed && <button type="button" className="text-action plan-session-completion-action"
              aria-label={entry.completed ? `Mark ${title} incomplete` : `Mark ${title} complete`}
              aria-pressed={entry.completed ?? false} disabled={disabled}
              onClick={() => onCompletionChange(entry.id, !entry.completed)}>
              {entry.completed ? "Mark incomplete" : "Mark complete"}
            </button>}
          </div>
          <div className="plan-day-session-brief">
            <h4>{title}</h4>
            {card?.summary && <p>{card.summary}</p>}
          </div>
          {card && <details className="plan-day-session-details">
            <summary>Show full card</summary>
            <CardPreview card={card} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag} />
          </details>}
          <details className="plan-day-session-menu">
            <summary>Session actions</summary>
            <div className="plan-day-session-actions">
              <button type="button" className="text-action" disabled={disabled || editorOpen} onClick={() => onReplace(entry)}>Replace session</button>
              <button type="button" className="text-action" disabled={disabled || editorOpen} onClick={() => setRemovingId(entry.id)}>Remove session</button>
            </div>
          </details>
        </div>;
      })}</div>}
    </section>
  </Modal>;
}
