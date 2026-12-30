import { useState, type FormEvent } from "react";
import { formatFieldValue } from "../data";
import type { CardType, TrainingCard } from "../types";
import { addDays, formatDate, formatDateRange, formatDuration, formatDayCount, durationInUnits, validDay } from "./dates";
import type { BlockSchedule, Placement, PlanConflict } from "./model";
import { DatePicker } from "./DatePicker";
import { ConflictChoices } from "./ConflictChoices";
import { isOverlap } from "./moving";
import { PlanConflicts } from "./PlanConflicts";
import type { DateSuggestion } from "./suggestions";

function recommendedDuration(card: TrainingCard, level: CardType) {
  if (level === "session") return { text: "Single day", midpoint: 1 };
  const field = level === "micro" ? "recommended_duration_days" : "recommended_duration_weeks";
  const text = formatFieldValue(field, card[field]).replace(/(\d)\s*[-–]\s*(\d)/g, "$1–$2");
  const numbers = [...text.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
  const midpoint = numbers.length > 1 ? Math.round((numbers[0] + numbers[1]) / 2) : numbers[0];
  return { text, midpoint: Number.isFinite(midpoint) ? midpoint : "" };
}

function displayDate(day: string) {
  return validDay(day) ? formatDate(day) : "Choose an end date";
}

export function BlockScheduleForm({ card, level, getSuggestion, saved, minDate, maxDate, disabled, heading, context, onClose, getConflicts, getCardTitle, onSave, scheduledBlocks = [], onEditBlock, onEditParent, onShowScheduled }: {
  getConflicts: (start: string, end: string) => PlanConflict[];
  getCardTitle: (entry: Placement) => string;
  heading: string;
  context?: string;
  onClose: () => void;
  card: TrainingCard;
  level: CardType;
  getSuggestion: (durationDays: number | null) => DateSuggestion;
  saved?: BlockSchedule;
  minDate?: string;
  maxDate?: string;
  disabled: boolean;
  onSave: (schedule: BlockSchedule, allowOverlap?: boolean) => void;
  scheduledBlocks?: Placement[];
  onEditBlock?: (entry: Placement) => void;
  onEditParent?: () => void;
  onShowScheduled?: () => void;
}) {
  const unit = level === "micro" || level === "session" ? "days" : "weeks";
  const recommendation = recommendedDuration(card, level);
  const initial = saved?.cardId === card.id && saved.unit === unit ? saved : undefined;
  const [manualStart, setManualStart] = useState(initial?.start ?? "");
  const [useSuggestion, setUseSuggestion] = useState(!initial);
  const [duration, setDuration] = useState(initial?.duration ? String(initial.duration) : String(recommendation.midpoint));
  const [customEnd, setCustomEnd] = useState(initial?.customEnd ?? false);
  const [endDate, setEndDate] = useState(initial?.end ?? "");
  const [acceptedRange, setAcceptedRange] = useState("");
  const [error, setError] = useState("");
  const durationValue = customEnd ? durationInUnits(manualStart, endDate, unit) ?? 0 : Number(duration);
  const durationDays = level === "session" ? 1 : customEnd ? durationInUnits(manualStart, endDate, "days")
    : Number.isSafeInteger(durationValue) && durationValue > 0 ? durationValue * (unit === "weeks" ? 7 : 1) : null;
  const suggestion = getSuggestion(durationDays);
  const start = useSuggestion ? suggestion.start ?? "" : manualStart;
  const suggestionNote = suggestion.status === "needs-duration" ? "Enter a duration to find a suitable range."
    : suggestion.status === "no-room" ? suggestion.longestGap
      ? `No free range fits ${formatDayCount(durationDays!)}. Longest gap: ${formatDuration(suggestion.longestGap.start, suggestion.longestGap.end)} (${formatDate(suggestion.longestGap.start)} - ${formatDate(suggestion.longestGap.end)}).`
      : maxDate ? "This date range is fully covered. Review the scheduled blocks or parent dates." : "This duration cannot fit within the available dates."
    : suggestion.reason === "earlier-gap" ? "Suggested in an earlier gap within this block."
    : suggestion.reason === "next-gap" ? level === "session" ? "Suggested on the next day without a session." : "Suggested in the next available gap."
    : suggestion.reason === "parent-start" ? "Suggested within the parent dates."
    : "Suggested from the selected day.";
  const end = level === "session" ? start : customEnd ? endDate : validDay(start) && Number.isSafeInteger(durationValue) && durationValue > 0
    ? addDays(start, durationValue * (unit === "weeks" ? 7 : 1) - 1)
    : "";
  const conflicts = getConflicts(start, end);
  const rangeKey = start + "/" + end;
  const accepted = acceptedRange === rangeKey;
  const blocked = conflicts.some((conflict) => conflict.blocking && !(accepted && isOverlap(conflict)));
  const withinParent = (!minDate || start >= minDate) && (!maxDate || end <= maxDate);
  const datesValid = validDay(start) && validDay(end) && end >= start;
  const valid = datesValid && withinParent;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validDay(start) || !validDay(end) || end < start) {
      setError("Choose a valid start and end date.");
      return;
    }
    if (blocked) return;
    if (!withinParent) {
      setError("Keep this block within its parent dates.");
      return;
    }
    onSave({ cardId: card.id, start, end, unit, duration: customEnd ? null : durationValue, customEnd }, accepted);
  }

  return <form className={`plan-schedule-form plan-schedule-dated${level === "session" ? " plan-schedule-session" : ""}`} onSubmit={submit}>
    <header className="plan-schedule-heading">
      <div className="plan-schedule-heading-row">
        <h3 id="plan-schedule-title" tabIndex={-1} className="plan-schedule-title">{level === "session" ? initial ? "Edit date" : "Choose a date" : heading}</h3>
        <button className="text-action" type="button" onClick={onClose}>Close</button>
      </div>
      {context && <p className="plan-schedule-context">{context}</p>}
      {level !== "session" && recommendation.text && <p className="plan-schedule-recommendation">Recommended: {recommendation.text}</p>}
    </header>
    <div className="plan-schedule-fields">
      <div className="plan-schedule-field">
        <label htmlFor="plan-start">{level === "session" ? "Session date" : "From"}</label>
        <DatePicker id="plan-start" label={level === "session" ? "On" : "From"} value={start} min={minDate} max={maxDate} disabled={disabled} onChange={(day) => { setManualStart(day); setUseSuggestion(false); setError(""); }} />
      </div>
      {level !== "session" && <>
        <div className="plan-schedule-field">
          <label htmlFor="plan-end">Until</label>
          <DatePicker id="plan-end" label="Until" value={end} min={validDay(start) ? start : minDate} max={maxDate} disabled={disabled || !validDay(start)} onChange={(day) => {
            setManualStart(start); setUseSuggestion(false); setEndDate(day); setCustomEnd(true); setError("");
          }} />
        </div>
        <div className="plan-schedule-field plan-schedule-duration-field">
          <label htmlFor="plan-duration">For</label>
          <div className="plan-schedule-duration">
            <input id="plan-duration" aria-label={"Duration in " + unit} aria-describedby={unit === "weeks" && customEnd && datesValid && durationInUnits(start, end, "days")! % 7 !== 0 ? "plan-duration-rounding" : undefined}
              type="number" min="1" step="1" disabled={disabled} value={customEnd ? durationValue || "" : duration} onChange={(event) => {
                const value = event.target.value;
                const number = Number(value);
                setDuration(value && Number.isFinite(number) && number > 0 ? String(Math.ceil(number)) : value);
                setManualStart(start); setUseSuggestion(!validDay(start)); setCustomEnd(false); setError("");
              }} required />
            <span>{unit}</span>
          </div>
          {unit === "weeks" && customEnd && datesValid && durationInUnits(start, end, "days")! % 7 !== 0 && <small id="plan-duration-rounding" className="plan-schedule-rounding">Weeks rounded up</small>}
        </div>
      </>}
    </div>
    {(useSuggestion ? level !== "session" || suggestion.status !== "available" : suggestion.status !== "available" || suggestion.start !== start || suggestion.end !== end) && <div className="plan-schedule-suggestion" aria-live="polite" aria-label="Date suggestion">
      <p>{!useSuggestion && suggestion.start && suggestion.end ? `Suggested: ${formatDate(suggestion.start)}${suggestion.start !== suggestion.end ? ` - ${formatDate(suggestion.end)}` : ""}.` : suggestionNote}</p>
      {useSuggestion && suggestion.status === "no-room" && <div className="plan-schedule-recovery">
        {scheduledBlocks.length > 0 && <>
          <p>Scheduled {level} blocks in this date range</p>
          <ul>{scheduledBlocks.map(entry => <li key={entry.id}>
            <span>{getCardTitle(entry)} · {formatDateRange(entry.start, entry.end)}</span>
            {onEditBlock && <button type="button" className="text-action" onClick={() => onEditBlock(entry)} aria-label={`Edit dates for ${getCardTitle(entry)}, ${formatDateRange(entry.start, entry.end)}`}>Edit dates</button>}
          </li>)}</ul>
          {onShowScheduled && <button type="button" className="text-action" onClick={onShowScheduled}>Show all statuses in tree</button>}
        </>}
        {onEditParent && <button type="button" className="text-action" onClick={onEditParent}>Edit parent dates</button>}
      </div>}
      {!useSuggestion && suggestion.status === "available" && !conflicts.some((conflict) => conflict.blocking && isOverlap(conflict)) && <button className="text-action" type="button" onClick={() => { if (customEnd && suggestion.end) setEndDate(suggestion.end); setManualStart(suggestion.start ?? ""); setUseSuggestion(true); setError(""); }}>Use suggested dates</button>}
    </div>}
    {level !== "session" && validDay(start) && <div className="plan-schedule-preview" aria-live="polite" aria-label="Selected dates">
      <div className="plan-schedule-selected-range">
        <span>{validDay(start) ? displayDate(start) : "Choose a start date"}</span>
        <span className="plan-schedule-range-separator">to</span><span>{displayDate(end)}</span>
      </div>
      {datesValid && <small>{formatDuration(start, end)}</small>}
    </div>}
    {error && <p className="plan-error" role="alert">{error}</p>}
    <PlanConflicts conflicts={conflicts.map((conflict) => accepted && isOverlap(conflict) ? { ...conflict, blocking: false } : conflict)} getCardTitle={getCardTitle} />
    <ConflictChoices conflicts={conflicts} accepted={accepted} onAccept={(value) => setAcceptedRange(value ? rangeKey : "")}
      onSuggest={suggestion.status === "available" && suggestion.start && suggestion.end && (suggestion.start !== start || suggestion.end !== end) ? () => {
        setManualStart(suggestion.start!); setEndDate(suggestion.end!); setUseSuggestion(false); setCustomEnd(true); setAcceptedRange(""); setError("");
      } : undefined} />
    <div className="preview-select-row plan-schedule-save">
      <button className="text-action" type="submit" disabled={disabled || !valid || blocked}>Save to plan</button>
    </div>
  </form>;
}
