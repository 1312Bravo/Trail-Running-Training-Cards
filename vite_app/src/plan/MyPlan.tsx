import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CARD_TYPES, type TrainingCard, type WebLibraryData } from "../types";
import { PlanTree } from "./PlanTree";
import { PlanCardPicker } from "./PlanCardPicker";
import { CardPreview } from "../components";
import { BlockScheduleForm } from "./BlockScheduleForm";
import { covers, decodePlan, descendantIds, LEVEL_NAMES, placementConflicts, placementError, STORAGE_KEY, updateSessionCompletion, type BlockSchedule, type Placement } from "./model";
import { dateKey, formatDate, parseDay } from "./dates";
import { PlanCalendar } from "./PlanCalendar";
import { PlanDay } from "./PlanDay";
import { nextChildStart, suggestDates } from "./suggestions";
import { PlanConflicts } from "./PlanConflicts";
import "./plan.css";
import { MoveBlockDialog } from "./MoveBlockDialog";
import { duplicateBranch } from "./planActions";
import { DuplicateWeekDialog } from "./DuplicateWeekDialog";
import { keepOverlaps } from "./moving";

// Stored placements contain dates only. Restore an exact duration when possible.
function scheduleFromPlacement(entry: Placement): BlockSchedule {
  const unit = entry.level === "macro" || entry.level === "mezzo" ? "weeks" : "days";
  const days = Math.round((parseDay(entry.end).getTime() - parseDay(entry.start).getTime()) / 86400000) + 1;
  const duration = unit === "weeks" ? days / 7 : days;
  const customEnd = !Number.isInteger(duration);
  return { cardId: entry.cardId, start: entry.start, end: entry.end, unit, duration: customEnd ? null : duration, customEnd };
}
interface PlanEditor { gapEnd?: string; preferredDay?: string; parentId: string | null; cardId?: string; entryId?: string; replacing?: boolean; returnToDay?: boolean; }
function focusPlanEditor(editor: PlanEditor) {
  return requestAnimationFrame(() => {
    const target = document.getElementById(editor.cardId && !editor.replacing ? "plan-schedule-title" : "plan-editor");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start", behavior: "instant" });
  });
}

export function MyPlan({ arrival, data, onOpen, selectedTags, onToggleTag, profiles, onProfilesChange, onSaveStatusChange }: {
  arrival?: {id:string;day:string}|null;
  data: WebLibraryData;
  onOpen: (card: TrainingCard) => void;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  profiles: string[];
  onProfilesChange: (profiles: string[]) => void;
  onSaveStatusChange: (status: string) => void;
}) {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return { raw, entries: decodePlan(raw), error: "" };
    }
    catch { return { raw: null, entries: [] as Placement[], error: "Your saved plan could not be read. Saving is paused. Reload to try again." }; }
  });
  const savedRaw = useRef(initial.raw);
  const [entries, setEntries] = useState(initial.entries);
  const [storageError, setStorageError] = useState(initial.error);
  const [saveStatus, setSaveStatus] = useState("Saved in this browser");
  const [day, setDay] = useState(() => arrival?.day ?? dateKey(new Date()));
  const [showDay, setShowDay] = useState(false);
  const closeDay = useCallback(() => setShowDay(false), []);
  const [calendarFocus, setCalendarFocus] = useState<{ day: string; planned: boolean } | null>(arrival ? {day:arrival.day,planned:true} : null);
  const [revealParent, setRevealParent] = useState<{ id: string } | null>(null);
  const [error, setError] = useState("");
  const [duplicateId, setDuplicateId] = useState<string | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);
  const closeMove = useCallback(() => { setMovingId(null); restorePlace(); }, []);
  const [editor, setEditor] = useState<PlanEditor | null>(null);
  const hasOpenChanges = Boolean(editor || duplicateId || movingId);
  const [recentlySavedId, setRecentlySavedId] = useState<string | null>(arrival?.id ?? null);
  const [feedback, setFeedback] = useState<{ text: string; time: number } | null>(null);
  const returnPoint = useRef<{ element: HTMLElement | null; top: number; anchor: HTMLElement | null; offset: number } | null>(null);
  function rememberPlace() {
    const element = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const anchor = element?.closest<HTMLElement>("[data-plan-id]") ?? document.getElementById("plan-tree");
    returnPoint.current = { element, top: window.scrollY, anchor, offset: anchor?.getBoundingClientRect().top ?? 0 };
  }
  function restorePlace(restoreFocus = true) {
    const point = returnPoint.current;
    if (!point) return;
    requestAnimationFrame(() => {
      const top = point.anchor?.isConnected ? window.scrollY + point.anchor.getBoundingClientRect().top - point.offset : point.top;
      window.scrollTo({ top, behavior: "instant" });
      if (!restoreFocus) return;
      if (point.element?.isConnected) point.element.focus({ preventScroll: true });
      else if (point.anchor?.isConnected) point.anchor.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [feedback]);
  useEffect(() => {
    setRevealParent(null);
    if (!editor) return;
    // The picker can be far down the page. After it is replaced by the form,
    // move focus to the new heading so the browser does not anchor to the calendar.
    const frame = focusPlanEditor(editor);
    return () => cancelAnimationFrame(frame);
  }, [editor]);
  const cards = useMemo(() => new Map(data.cards.map((card) => [card.id, card])), [data]);
  const unavailable = entries.filter((item) => !cards.has(item.cardId)).length;
  const parent = editor?.parentId ? entries.find((item) => item.id === editor.parentId) : undefined;
  const editing = editor?.entryId ? entries.find((item) => item.id === editor.entryId) : undefined;
  const activeCard = editor?.cardId ? cards.get(editor.cardId) : undefined;
  const level = editor?.replacing ? "session" : parent ? CARD_TYPES[CARD_TYPES.indexOf(parent.level) + 1] : "macro";


  useEffect(() => {
    onSaveStatusChange(storageError ? "Saving paused" : saveStatus);
  }, [onSaveStatusChange, saveStatus, storageError]);

  useEffect(() => {
    const receive = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      try {
        // Read the latest value because multiple storage events can be queued.
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw === savedRaw.current) return;
        if (hasOpenChanges) {
          const message = "Your plan changed in another tab. Saving is paused and your open edits remain visible. Reload to use the latest plan. Reloading discards these edits.";
          setStorageError(message); setError(message);
          return;
        }
        const next = decodePlan(raw);
        savedRaw.current = raw;
        setEntries(next);
        setDuplicateId(null); setMovingId(null); setEditor(null); setStorageError(""); setSaveStatus("Updated from another tab");
      } catch { setStorageError("A saved plan update could not be read. Reload before making more changes."); }
    };
    window.addEventListener("storage", receive);
    return () => window.removeEventListener("storage", receive);
  }, [hasOpenChanges]);

  function commit(next: Placement[], message = "Plan updated") {
    if (storageError) return false;
    try {
      if (localStorage.getItem(STORAGE_KEY) !== savedRaw.current) {
        const message = "Your plan changed in another tab. Saving is paused. Reload to use the latest plan. Reloading discards open edits.";
        setStorageError(message);
        setError(message);
        return false;
      }
      const raw = JSON.stringify({ version: 1, placements: next });
      localStorage.setItem(STORAGE_KEY, raw);
      savedRaw.current = raw;
      setEntries(next); setSaveStatus("Saved in this browser");
      setFeedback({ text: message, time: Date.now() });
      return true;
    } catch { setSaveStatus("Could not save"); setError("This browser could not save your change. Free up browser storage or allow site storage, then try again."); return false; }
  }

  function openEditor(next: PlanEditor) {
    rememberPlace();
    const selectedParent = entries.find(entry => entry.id === next.parentId);
    const preferredDay = next.preferredDay ?? (!next.entryId && selectedParent && selectedParent.level !== "micro"
      ? nextChildStart(selectedParent, entries) : day);
    setError(""); setEditor({ ...next, preferredDay });
  }

  function selectCalendarDay(next: string) {
    setError("");
    setDay(next);
    setShowDay(true);
  }

  function openDayBranch() {
    closeDay();
    setCalendarFocus({ day, planned: entries.some((entry) => covers(entry, day)) });
    window.setTimeout(() => document.getElementById("plan-tree")?.scrollIntoView({ block: "start", behavior: "smooth" }), 0);
  }

  function closeEditor() {
    if (editor?.returnToDay) setShowDay(true);
    restorePlace(!editor?.returnToDay);
    setEditor(null);
    setError("");
  }

  function openReplacement(entry: Placement, returnToDay = false) {
    if (entry.level !== "session") return;
    closeDay();
    openEditor({ parentId: entry.parentId, entryId: entry.id, replacing: true, returnToDay });
  }

  function saveReplacement() {
    if (!editor?.replacing || !editing || editing.level !== "session" || !activeCard || activeCard.card_type !== "session") return;
    const replacement: Placement = { ...editing, cardId: activeCard.id, completed: false };
    const next = entries.map((entry) => entry.id === editing.id ? replacement : entry);
    const invalid = placementError(replacement, next);
    if (invalid) { setError(invalid); return; }
    if (commit(next, "Session replaced")) { setRecentlySavedId(replacement.id); closeEditor(); }
  }

  function saveSchedule(schedule: BlockSchedule, allowOverlap = false) {
    if (!editor || !activeCard) return;
    if (editor.parentId && !parent) { setError("The parent block is no longer available. Choose a block again."); return; }
    const placement: Placement = {
      ...editing,
      id: editing?.id ?? crypto.randomUUID(), cardId: activeCard.id, level: activeCard.card_type,
      start: schedule.start, end: schedule.end, parentId: editor.parentId,
      ...(editing?.level === "session" ? { completed: Boolean(editing.completed && editing.start === schedule.start) } : {}),
    };
    let next = editing ? entries.map((item) => item.id === editing.id ? placement : item) : [...entries, placement];
    if (allowOverlap) next = keepOverlaps(next, new Set([placement.id]));
    const invalid = placementError(next.find((item) => item.id === placement.id)!, next);
    if (invalid) { setError(invalid); return; }
    if (commit(next, editing ? "Dates updated" : "Added to plan")) { setRecentlySavedId(placement.id); closeEditor(); }
  }

  function setSessionComplete(id: string, completed: boolean) {
    try {
      const next = updateSessionCompletion(entries, id, completed, dateKey(new Date()));
      if (commit(next, completed ? "Session marked complete" : "Session marked planned")) setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update this session's checkmark.");
    }
  }

  function removeBranch(id: string) {
    const removed = descendantIds(entries, id);
    if (commit(entries.filter((item) => !removed.has(item.id)), removed.size > 1 ? "Branch removed" : "Card removed")) {
      if (editor && (removed.has(editor.entryId ?? "") || removed.has(editor.parentId ?? ""))) setEditor(null);
      setError("");
      return true;
    }
    return false;
  }

  return <div className="my-plan">
    <div className={`plan-feedback${feedback ? " is-visible" : ""}`} role="status" aria-live="polite" aria-atomic="true">{feedback && <><span aria-hidden="true">✓</span> {feedback.text}</>}</div>
    {storageError && <div className="plan-error" role="alert"><p>{storageError}</p>
      <button type="button" className="text-action" onClick={() => window.location.reload()}>Reload latest plan</button>
    </div>}
    {unavailable > 0 && <p className="plan-notice">{unavailable} planned card(s) are unavailable in this library. Their dates are kept.</p>}
    <PlanTree data={data} selectedTags={selectedTags} onToggleTag={onToggleTag} entries={entries} cards={cards} day={day} calendarFocus={calendarFocus} revealParent={revealParent} onReturnToEditor={editor ? () => { setRevealParent(null); focusPlanEditor(editor); } : undefined} recentlySavedId={recentlySavedId} disabled={Boolean(storageError)}
      onAdd={(parentId) => openEditor({ parentId })}
      onEdit={(entry) => openEditor({ parentId: entry.parentId, cardId: entry.cardId, entryId: entry.id })}
      onDuplicate={(entry) => { rememberPlace(); setError(""); setDuplicateId(entry.id); }}
      onGap={(parentId, start, end) => openEditor({ parentId, preferredDay: start, gapEnd: end })}
      onMove={(entry) => { rememberPlace(); setEditor(null); setError(""); setMovingId(entry.id); }}
      onReplace={openReplacement}
      onOpen={onOpen} onRemove={removeBranch} />
    {duplicateId && entries.some(e => e.id === duplicateId) && <DuplicateWeekDialog entry={entries.find(e => e.id === duplicateId)!} entries={entries} error={error} onClose={() => { setDuplicateId(null); setError(""); restorePlace(); }} onSave={(start) => {
      try {
        const copies = duplicateBranch(entries, duplicateId, start, () => crypto.randomUUID());
        const next = [...entries, ...copies];
        const invalid = next.map(e => placementError(e,next)).find(Boolean);
        if (invalid) { setError(invalid); return false; }
        if (!commit(next, "Week duplicated")) return false;
        setRecentlySavedId(copies.find(e => e.level === "micro")!.id); setError(""); return true;
      } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not duplicate week."); return false; }
    }} />}
    {movingId && entries.some((entry) => entry.id === movingId) && <MoveBlockDialog entry={entries.find((entry) => entry.id === movingId)!} entries={entries} getCardTitle={(entry) => cards.get(entry.cardId)?.title ?? "Unavailable card"} onClose={closeMove} error={error} onSave={(next) => {
      const invalid = next.map((entry) => placementError(entry, next)).find(Boolean);
      if (invalid) { setError(invalid); return false; }
      if (!commit(next, "Block moved")) return false;
      setRecentlySavedId(movingId);
      setError(""); return true;
    }} />}
    {editor && <section id="plan-editor" tabIndex={-1} className="plan-editor" aria-label="Add or edit a planned card">
      {!activeCard && <div className="plan-editor-heading"><h3>{editor.replacing ? "Replace session" : `Add ${LEVEL_NAMES[level].toLowerCase()}`}{parent && <small>Within {cards.get(parent.cardId)?.title ?? "parent block"}</small>}{editor.replacing && editing && <small>{cards.get(editing.cardId)?.title ?? "Unavailable session"} · {formatDate(editing.start)}</small>}</h3>
        <button className="text-action" onClick={closeEditor}>Close</button></div>}
      {activeCard ? <>
        <div className="plan-schedule-layout">
          <section className="plan-active-card" aria-label="Card being scheduled">
            {(!editing || editor.replacing) && <div className="plan-change-card"><button className="text-action" onClick={() => setEditor({ ...editor, cardId: undefined })}>Choose another card</button></div>}
            <CardPreview card={activeCard} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag} />
          </section>
          {editor.replacing && editing ? <section className="plan-schedule-form plan-replacement" aria-label="Review session replacement">
            <header><div className="plan-schedule-heading-row"><h3 className="plan-schedule-title">Replace session</h3><button type="button" className="text-action" onClick={closeEditor}>Cancel</button></div>
              {parent && <p className="plan-schedule-context">Within {cards.get(parent.cardId)?.title ?? "parent block"}</p>}</header>
            <div className="plan-replacement-summary"><p className="plan-schedule-selected-range">{formatDate(editing.start)}</p>
              <p><span>Current</span>{cards.get(editing.cardId)?.title ?? "Unavailable session"}</p><p><span>Replace with</span>{activeCard.title}</p>
              {editing.completed && <small>The replacement will be marked as Planned.</small>}</div>
            <PlanConflicts conflicts={placementConflicts({ ...editing, cardId: activeCard.id }, entries)} getCardTitle={(entry) => cards.get(entry.cardId)?.title ?? "Unavailable card"} />
            <div className="preview-select-row"><button type="button" className="text-action" disabled={Boolean(storageError)} onClick={saveReplacement}>Replace session</button></div>
          </section> : <BlockScheduleForm key={`${editor.entryId ?? "new"}-${activeCard.id}`} card={activeCard} level={activeCard.card_type}
            heading={editing ? "Edit dates" : "Choose dates"} context={parent ? `Within ${cards.get(parent.cardId)?.title ?? "parent block"}` : undefined} onClose={closeEditor}
            getSuggestion={(durationDays) => suggestDates({ level: activeCard.card_type, preferFreeSessionDay: !editing, preferredDay: editing?.start ?? editor.preferredDay ?? day, durationDays, entries, minDate: editor.gapEnd ? editor.preferredDay : parent?.start, maxDate: editor.gapEnd ?? parent?.end, excludeId: editing?.id })} saved={editing ? scheduleFromPlacement(editing) : undefined}
            getConflicts={(start, end) => placementConflicts({ ...editing, id: editing?.id ?? "", cardId: activeCard.id, level: activeCard.card_type, parentId: editor.parentId, start, end }, entries)}
            getCardTitle={(entry) => cards.get(entry.cardId)?.title ?? "Unavailable card"}
            scheduledBlocks={entries.filter(entry => entry.id !== editing?.id && entry.level === activeCard.card_type && (!parent || entry.start <= parent.end && entry.end >= parent.start)).sort((a, b) => a.start.localeCompare(b.start))}
            onEditBlock={(entry) => openEditor({ parentId: entry.parentId, cardId: entry.cardId, entryId: entry.id })}
            onEditParent={parent ? () => openEditor({ parentId: parent.parentId, cardId: parent.cardId, entryId: parent.id }) : undefined}
            onShowScheduled={parent ? () => setRevealParent({ id: parent.id }) : undefined}
            minDate={editor.gapEnd ? editor.preferredDay : parent?.start} maxDate={editor.gapEnd ?? parent?.end} disabled={Boolean(storageError)} onSave={saveSchedule} />}
        </div>
      </> : <PlanCardPicker key={editor.parentId ?? "macro"} data={data} level={level} parent={parent ? cards.get(parent.cardId) : undefined}
        excludeCardId={editor.replacing ? editing?.cardId : undefined}
        selectedTags={selectedTags} onToggleTag={onToggleTag} profiles={profiles} onProfilesChange={onProfilesChange}
        onOpen={onOpen} onSelect={(card) => { setEditor({ ...editor, cardId: card.id }); setError(""); }} />}
      {error && <p className="plan-error" role="alert">{error}</p>}
    </section>}
    {!editor && error && <p className="plan-error" role="alert">{error}</p>}
    <PlanCalendar entries={entries} cards={cards} day={day} onSelectDay={selectCalendarDay} />
    {showDay && <PlanDay day={day} entries={entries} cards={cards} data={data} selectedTags={selectedTags} onToggleTag={onToggleTag}
      onReplace={(entry) => openReplacement(entry, true)} onRemove={removeBranch}
      error={error} onCompletionChange={setSessionComplete} onClose={closeDay} onSelectDay={selectCalendarDay} onOpenBranch={openDayBranch} disabled={Boolean(storageError)} editorOpen={Boolean(editor)}
      onOpen={(card) => { closeDay(); onOpen(card); }} onAdd={(parentId) => { closeDay(); openEditor({ parentId, returnToDay: true }); }} /> }
  </div>;
}
