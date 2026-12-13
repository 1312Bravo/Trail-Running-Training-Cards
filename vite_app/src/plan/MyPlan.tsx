import { useCallback, useEffect, useMemo, useState } from "react";
import { CARD_TYPES, type TrainingCard, type WebLibraryData } from "../types";
import { PlanTree } from "./PlanTree";
import { PlanCardPicker } from "./PlanCardPicker";
import { CardPreview } from "../components";
import { BlockScheduleForm } from "./BlockScheduleForm";
import { covers, decodePlan, descendantIds, LEVEL_NAMES, placementConflicts, placementError, STORAGE_KEY, updateSessionCompletion, type BlockSchedule, type Placement } from "./model";
import { dateKey } from "./dates";
import { PlanCalendar } from "./PlanCalendar";
import { PlanDay } from "./PlanDay";
import { suggestDates } from "./suggestions";
import "./plan.css";

interface PlanEditor { preferredDay?: string; parentId: string | null; cardId?: string; entryId?: string; }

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
  const [showDay, setShowDay] = useState(false);
  const closeDay = useCallback(() => setShowDay(false), []);
  const [calendarFocus, setCalendarFocus] = useState<{ day: string; planned: boolean } | null>(null);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<PlanEditor | null>(null);
  const cards = useMemo(() => new Map(data.cards.map((card) => [card.id, card])), [data]);
  const unavailable = entries.filter((item) => !cards.has(item.cardId)).length;
  const parent = editor?.parentId ? entries.find((item) => item.id === editor.parentId) : undefined;
  const editing = editor?.entryId ? entries.find((item) => item.id === editor.entryId) : undefined;
  const activeCard = editor?.cardId ? cards.get(editor.cardId) : undefined;
  const level = parent ? CARD_TYPES[CARD_TYPES.indexOf(parent.level) + 1] : "macro";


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
    setError(""); setEditor({ ...next, preferredDay: day });
    window.setTimeout(() => document.getElementById("plan-editor")?.scrollIntoView({ block: "start", behavior: "smooth" }), 0);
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
    setEditor(null);
    setError("");
  }

  function saveSchedule(schedule: BlockSchedule) {
    if (!editor || !activeCard) return;
    if (editor.parentId && !parent) { setError("The parent block is no longer available. Choose a block again."); return; }
    const placement: Placement = {
      id: editing?.id ?? crypto.randomUUID(), cardId: activeCard.id, level: activeCard.card_type,
      start: schedule.start, end: schedule.end, parentId: editor.parentId,
      ...(editing?.level === "session" && editing.completed && editing.start === schedule.start ? { completed: true } : {}),
    };
    const next = editing ? entries.map((item) => item.id === editing.id ? placement : item) : [...entries, placement];
    const invalid = placementError(placement, next);
    if (invalid) { setError(invalid); return; }
    if (commit(next)) { setEditor(null); setError(""); }
  }

  function setSessionComplete(id: string, completed: boolean) {
    try {
      const next = updateSessionCompletion(entries, id, completed, dateKey(new Date()));
      if (commit(next)) setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update this session's checkmark.");
    }
  }

  function removeBranch(id: string) {
    const removed = descendantIds(entries, id);
    if (commit(entries.filter((item) => !removed.has(item.id)))) {
      if (editor && (removed.has(editor.entryId ?? "") || removed.has(editor.parentId ?? ""))) setEditor(null);
      setError("");
    }
  }

  return <div className="my-plan">
    {storageError && <p className="plan-error" role="alert">{storageError}</p>}
    {unavailable > 0 && <p className="plan-notice">{unavailable} planned card(s) are unavailable in this library. Their dates are kept.</p>}
    <PlanTree data={data} selectedTags={selectedTags} onToggleTag={onToggleTag} entries={entries} cards={cards} day={day} calendarFocus={calendarFocus} disabled={Boolean(storageError)}
      onAdd={(parentId) => openEditor({ parentId })}
      onEdit={(entry) => openEditor({ parentId: entry.parentId, cardId: entry.cardId, entryId: entry.id })}
      onOpen={onOpen} onRemove={removeBranch} />
    {editor && <section id="plan-editor" className="plan-editor" aria-label="Add or edit a planned card">
      {!activeCard && <div className="plan-editor-heading"><h3>Add {LEVEL_NAMES[level].toLowerCase()}{parent && <small>Within {cards.get(parent.cardId)?.title ?? "parent block"}</small>}</h3>
        <button className="text-action" onClick={closeEditor}>Close</button></div>}
      {activeCard ? <>
        <div className="plan-schedule-layout">
          <section className="plan-active-card" aria-label="Card being scheduled">
            {!editing && <div className="plan-change-card"><button className="text-action" onClick={() => setEditor({ ...editor, cardId: undefined })}>Choose another card</button></div>}
            <CardPreview card={activeCard} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag} />
          </section>
          <BlockScheduleForm key={`${editor.entryId ?? "new"}-${activeCard.id}`} card={activeCard} level={activeCard.card_type}
            heading={editing ? "Edit dates" : "Choose dates"} context={parent ? `Within ${cards.get(parent.cardId)?.title ?? "parent block"}` : undefined} onClose={closeEditor}
            getSuggestion={(durationDays) => suggestDates({ level: activeCard.card_type, preferredDay: editor.preferredDay ?? day, durationDays, entries, minDate: parent?.start, maxDate: parent?.end, excludeId: editing?.id })} saved={editing ? { cardId: editing.cardId, start: editing.start, end: editing.end, unit: editing.level === "macro" || editing.level === "mezzo" ? "weeks" : "days", duration: null, customEnd: true } : undefined}
            getConflicts={(start, end) => placementConflicts({ id: editing?.id ?? "", cardId: activeCard.id, level: activeCard.card_type, parentId: editor.parentId, start, end }, entries)}
            getCardTitle={(entry) => cards.get(entry.cardId)?.title ?? "Unavailable card"}
            minDate={parent?.start} maxDate={parent?.end} disabled={Boolean(storageError)} onSave={saveSchedule} />
        </div>
      </> : <PlanCardPicker key={editor.parentId ?? "macro"} data={data} level={level} parent={parent ? cards.get(parent.cardId) : undefined}
        selectedTags={selectedTags} onToggleTag={onToggleTag} profiles={profiles} onProfilesChange={onProfilesChange}
        onOpen={onOpen} onSelect={(card) => { setEditor({ ...editor, cardId: card.id }); setError(""); }} />}
      {error && <p className="plan-error" role="alert">{error}</p>}
    </section>}
    {!editor && error && <p className="plan-error" role="alert">{error}</p>}
    <PlanCalendar entries={entries} cards={cards} day={day} onSelectDay={selectCalendarDay} />
    {showDay && <PlanDay day={day} entries={entries} cards={cards} data={data} selectedTags={selectedTags} onToggleTag={onToggleTag}
      error={error} onCompletionChange={setSessionComplete} onClose={closeDay} onSelectDay={selectCalendarDay} onOpenBranch={openDayBranch} disabled={Boolean(storageError)} editorOpen={Boolean(editor)}
      onOpen={(card) => { closeDay(); onOpen(card); }} onAdd={(parentId) => { closeDay(); openEditor({ parentId }); }} /> }
  </div>;
}
