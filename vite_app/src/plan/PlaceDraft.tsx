import { useState } from "react";
import { Modal } from "../components";
import { CARD_TYPES, type TrainingCard, type WebLibraryData } from "../types";
import { DatePicker } from "./DatePicker";
import { PlanCardPicker } from "./PlanCardPicker";
import { addDays, dateKey, formatDateRange } from "./dates";
import { decodePlan, placementConflicts, STORAGE_KEY, type Placement } from "./model";
import { draftPlacements, placementErrors, recommendedDays, type DraftBlock } from "./draft";
import { suggestDates } from "./suggestions";
import { ConflictChoices } from "./ConflictChoices";
import { keepOverlaps, isOverlap } from "./moving";
import { PlanConflicts } from "./PlanConflicts";
export function PlaceDraft({ blocks, data, onOpen, onClose, onPlaced }: {
    blocks: DraftBlock[];
    data: WebLibraryData;
    onOpen: (c: TrainingCard) => void;
    onClose: () => void;
    onPlaced: (arrival: {
        id: string;
        day: string;
    }) => void;
}) {
    const [loaded] = useState(() => {
        try {
            return { entries: decodePlan(localStorage.getItem(STORAGE_KEY)), error: "" };
        }
        catch {
            return { entries: [] as Placement[], error: "Your saved plan could not be read." };
        }
    });
    const [acceptedSignature, setAcceptedSignature] = useState("");
    const [error, setError] = useState(loaded.error), [selectedParent, setSelectedParent] = useState("");
    const [withinMacro, setWithinMacro] = useState(false), [macroId, setMacroId] = useState("");
    const [create, setCreate] = useState(false), [parents, setParents] = useState<{
        card: TrainingCard;
        days: number;
    }[]>([]);
    const [pickerProfiles, setPickerProfiles] = useState<string[]>([]), [pickerTags, setPickerTags] = useState<string[]>([]);
    const [manualStart, setManualStart] = useState(""), [picking, setPicking] = useState(false);
    const root = blocks.find(b => !b.parentId)!;
    const needed = CARD_TYPES.slice(0, CARD_TYPES.indexOf(root.level));
    const macroOptions = loaded.entries.filter(e => e.level === "macro");
    const macroParent = macroOptions.find(e => e.id === macroId);
    const required = withinMacro ? ["mezzo"] as const : needed;
    const existing = loaded.entries.filter(e => e.level === needed[needed.length - 1]);
    const usingNew = needed.length > 0 && (withinMacro || create || !existing.length);
    const target = withinMacro ? macroParent : existing.find(e => e.id === selectedParent);
    const missing = usingNew && parents.length < required.length;
    const wrapperDays = parents.length ? Math.max(...parents.map(p => p.days)) : root.days;
    const suggestion = suggestDates({ level: usingNew ? required[0] : root.level, preferredDay: dateKey(new Date()), durationDays: usingNew ? wrapperDays : root.days, entries: loaded.entries, minDate: target?.start, maxDate: target?.end });
    const start = manualStart || suggestion.start || target?.start || dateKey(new Date());
    const ids = new Map(blocks.map(b => [b.id, "draft-" + b.id]));
    const wrappers: Placement[] = usingNew ? parents.map((p, i) => ({ id: "parent-" + i, cardId: p.card.id, level: p.card.card_type, parentId: i ? "parent-" + (i - 1) : withinMacro ? macroParent?.id ?? null : null, start, end: addDays(start, p.days - 1) })) : [];
    const copies = draftPlacements(blocks, start, usingNew ? wrappers.at(-1)?.id ?? null : target?.id ?? null, id => ids.get(id)!);
    const candidate = [...loaded.entries, ...wrappers, ...copies];
    const signature = JSON.stringify([...wrappers, ...copies]);
    const accepted = acceptedSignature === signature;
    const reviewed = accepted ? keepOverlaps(candidate, new Set([...wrappers, ...copies].map(e => e.id))) : candidate;
    const invalid = withinMacro && !macroParent ? "Choose the existing Macro." : missing ? "Choose the missing parent blocks." : needed.length && !usingNew && !target ? "Choose a parent block." : placementErrors(reviewed);
    const conflicts = [...wrappers, ...copies].flatMap(e => placementConflicts(e, candidate));
    function save() {
        try {
            const current = decodePlan(localStorage.getItem(STORAGE_KEY));
            if (JSON.stringify(current) !== JSON.stringify(loaded.entries)) {
                setError("My Plan changed in another tab. Close and reopen placement to use the latest dates.");
                return;
            }
            if (invalid) {
                setError(invalid);
                return;
            }
            const inserted = reviewed.filter(e => wrappers.some(w => w.id === e.id) || copies.some(c => c.id === e.id)), map = new Map(inserted.map(e => [e.id, crypto.randomUUID()]));
            const next = [...current, ...inserted.map(e => ({ ...e, id: map.get(e.id)!, parentId: e.parentId ? map.get(e.parentId) ?? e.parentId : null, ...(e.allowedOverlaps ? { allowedOverlaps: e.allowedOverlaps.map(o => ({ ...o, id: map.get(o.id) ?? o.id })) } : {}) }))];
            const guard = placementErrors(next);
            if (guard) {
                setError(guard);
                return;
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, placements: next }));
            onPlaced({ id: map.get(copies.find(e => e.level === root.level)!.id)!, day: start });
        }
        catch {
            setError("This browser could not save your plan.");
        }
    }
    return <Modal wide variant="day" label="Add built block to My Plan" onClose={onClose}><section className="draft-placement">
  <h2>Add to My Plan</h2>
  {needed.length > 0 && <><p>Complete the parent blocks for this {root.level}.</p>
   {(existing.length > 0 || root.level === "micro" && macroOptions.length > 0) && <div className="plan-view-tabs build-scope"><button type="button" className="text-action" disabled={!existing.length} aria-pressed={!create && !withinMacro} onClick={() => { setWithinMacro(false); setCreate(false); setManualStart(""); }}>Use existing parent</button><button type="button" className="text-action" aria-pressed={create && !withinMacro} onClick={() => { setWithinMacro(false); setParents([]); setCreate(true); setManualStart(""); }}>Create parent blocks</button>{root.level === "micro" && macroOptions.length > 0 && <button type="button" className="text-action" aria-pressed={withinMacro} onClick={() => { setWithinMacro(true); setParents([]); setManualStart(""); }}>New Mezzo in existing Macro</button>}</div>}
   {withinMacro && <details className="plan-tree-path-picker"><summary>{macroParent ? data.cards.find(c => c.id === macroParent.cardId)?.title + " · " + formatDateRange(macroParent.start, macroParent.end) : "Choose existing Macro"}</summary><div className="plan-tree-path-menu">{macroOptions.map(e => <button type="button" key={e.id} onClick={event => { setMacroId(e.id); setManualStart(""); event.currentTarget.closest("details")?.removeAttribute("open"); }}>{data.cards.find(c => c.id === e.cardId)?.title} · {formatDateRange(e.start, e.end)}</button>)}</div></details>}
   {!usingNew ? <details className="plan-tree-path-picker"><summary>{target ? data.cards.find(c => c.id === target.cardId)?.title + " · " + formatDateRange(target.start, target.end) : "Choose " + needed.at(-1)}</summary><div className="plan-tree-path-menu">{existing.map(e => <button type="button" key={e.id} onClick={event => { setSelectedParent(e.id); setManualStart(""); event.currentTarget.closest("details")?.removeAttribute("open"); }}>{data.cards.find(c => c.id === e.cardId)?.title} · {formatDateRange(e.start, e.end)}</button>)}</div></details> :
                <><ol className="draft-parent-list">{parents.map((p, i) => <li key={p.card.id}>{p.card.title}<label>Duration in weeks <input type="number" min={Math.ceil((i === parents.length - 1 ? root.days : parents[i + 1].days) / 7)} step="1" max="520" value={p.days / 7} onChange={e => setParents(parents.map((old, j) => j === i ? { ...old, days: Math.min(520, Math.max(1, Math.ceil(Number(e.target.value) || 1))) * 7 } : old))}/></label><button type="button" className="text-action" onClick={() => { setParents(parents.slice(0, i)); setPicking(true); }}>Change card</button></li>)}</ol>
    {missing && (!withinMacro || macroParent) && <button type="button" className="text-action" onClick={() => setPicking(true)}>Choose {required[parents.length]}</button>}
   </>}
  </>}
  {picking ? <><PlanCardPicker key={`${required[parents.length]}:${parents.at(-1)?.card.id ?? macroParent?.cardId ?? "root"}`} data={data} level={required[parents.length]} parent={parents.at(-1)?.card ?? (withinMacro ? data.cards.find(c => c.id === macroParent?.cardId) : undefined)} profiles={pickerProfiles} onProfilesChange={setPickerProfiles} selectedTags={pickerTags} onToggleTag={tag => setPickerTags(current => current.includes(tag) ? current.filter(t => t !== tag) : [...current, tag])} onOpen={onOpen} onSelect={card => { const days = Math.ceil(Math.max(root.days, recommendedDays(card)) / 7) * 7; setParents([...parents.map(p => ({ ...p, days: Math.max(p.days, days) })), { card, days }]); setPicking(false); setManualStart(""); }}/><button type="button" className="text-action" onClick={() => setPicking(false)}>Cancel selection</button></> : null}
  {!missing && (!needed.length || usingNew && !withinMacro || target) && <><div className="draft-start"><label htmlFor="draft-calendar-start">Start date</label><DatePicker id="draft-calendar-start" label="Start date" value={start} min={target?.start} max={target?.end} onChange={setManualStart}/></div>
  <p>{data.cards.find(c => c.id === root.cardId)?.title} · {formatDateRange(start, addDays(start, root.days - 1))}</p>
  <small>Child dates follow the relative positions in your draft. The draft stays available for reuse.</small>
  <PlanConflicts conflicts={conflicts.map(c => accepted && isOverlap(c) ? { ...c, blocking: false } : c).filter((c, i, a) => a.findIndex(x => x.kind === c.kind && x.related.id === c.related.id) === i)} getCardTitle={e => data.cards.find(c => c.id === e.cardId)?.title ?? "Unavailable card"}/>
  <ConflictChoices conflicts={conflicts} accepted={accepted} onAccept={value => setAcceptedSignature(value ? signature : "")} onSuggest={suggestion.start && suggestion.start !== start ? () => setManualStart(suggestion.start!) : undefined}/>
            {invalid && <p className="plan-error">{invalid}</p>}
  <div className="preview-select-row"><button type="button" className="text-action" disabled={!!invalid || !!loaded.error} onClick={save}>Confirm placement</button></div></>}
  {error && <p className="plan-error" role="alert">{error}</p>}
 </section></Modal>;
}
