import { useState } from "react";
import { Modal } from "../components";
import { DatePicker } from "./DatePicker";
import { formatDateRange, formatDuration } from "./dates";
import { descendantIds, placementError, type Placement } from "./model";
import { isOverlap, keepOverlaps, moveBlock, moveConflicts, nextMoveStart } from "./moving";
import { PlanConflicts } from "./PlanConflicts";
import { ConflictChoices } from "./ConflictChoices";

export function MoveBlockDialog({ entry, entries, getCardTitle, onClose, onSave, error }: {
  error?: string;
  entry: Placement;
  entries: Placement[];
  getCardTitle: (entry: Placement) => string;
  onClose: () => void;
  onSave: (entries: Placement[]) => boolean;
}) {
  const [start, setStart] = useState(entry.start);
  const [withChildren, setWithChildren] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const children = descendantIds(entries, entry.id);
  const ids = withChildren ? children : new Set([entry.id]);
  let next = entries;
  let dateError = "";
  try { next = moveBlock(entries, entry.id, start, withChildren); }
  catch { dateError = "Choose an earlier start date so the whole block fits in the calendar."; }
  const moved = next.find((item) => item.id === entry.id)!;
  const conflicts = moveConflicts(next, ids);
  const reviewed = accepted ? keepOverlaps(next, ids) : next;
  const invalid = dateError || reviewed.filter((item) => ids.has(item.id)).map((item) => placementError(item, reviewed)).find(Boolean);
  const suggestion = conflicts.some((item) => item.blocking && isOverlap(item)) ? nextMoveStart(entries, entry.id, start, withChildren) : null;
  const changed = start !== entry.start;
  return <Modal variant="notice" label="Move block" onClose={onClose}>
    <div className="plan-move-block">
      <h2>Move block</h2><p className="plan-move-title">{getCardTitle(entry)}</p>
      <p className="plan-move-original">Currently {formatDateRange(entry.start, entry.end)}</p>
      <label htmlFor="plan-move-start">New start date</label>
      <DatePicker id="plan-move-start" label="New start date" value={start} onChange={(value) => { setStart(value); setAccepted(false); }} disabled={false} />
      {children.size > 1 && <div className="plan-move-scope" aria-label="Child dates">
        <button type="button" className="text-action" aria-pressed={withChildren} onClick={() => { setWithChildren(true); setAccepted(false); }}>Move children too</button>
        <button type="button" className="text-action" aria-pressed={!withChildren} onClick={() => { setWithChildren(false); setAccepted(false); }}>Keep child dates</button>
        <small>{withChildren ? (children.size === 2 ? "The child card shifts by the same number of days." : "All " + (children.size - 1) + " child cards shift by the same number of days.") + " Completion records are kept." : "Only this block moves. Its children must remain within its new dates."}</small>
      </div>}
      <div className="plan-move-preview" aria-live="polite"><p>{formatDateRange(moved.start, moved.end)}</p><small>{formatDuration(moved.start, moved.end)} · Duration stays the same</small></div>
      <PlanConflicts conflicts={conflicts.map((conflict) => accepted && isOverlap(conflict) ? { ...conflict, blocking: false } : conflict)} getCardTitle={getCardTitle} />
      <ConflictChoices conflicts={conflicts} accepted={accepted} onAccept={setAccepted} onSuggest={suggestion && suggestion !== start ? () => { setStart(suggestion); setAccepted(false); } : undefined} />
      {error && <p className="plan-error" role="alert">{error}</p>}
      {invalid && !conflicts.length && <p role="alert">{invalid}</p>}
      {conflicts.some((item) => item.blocking && isOverlap(item)) && !suggestion && <p className="plan-move-original">No later free range fits. Choose an earlier date, adjust the other block, or keep the overlap.</p>}
      <div className="preview-select-row"><button type="button" className="text-action" disabled={!changed || Boolean(invalid)} onClick={() => { if (onSave(reviewed)) onClose(); }}>Move block</button></div>
    </div>
  </Modal>;
}
