import { useState, type FormEvent } from "react";
import { formatFieldValue } from "../data";
import type { CardType, TrainingCard } from "../types";
import { addDays, formatDate, formatDuration, validDay } from "./dates";
import type { BlockSchedule, Placement, PlanConflict } from "./model";
import { DatePicker } from "./DatePicker";
import { PlanConflicts } from "./PlanConflicts";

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

export function BlockScheduleForm({ card, level, defaultStart, saved, minDate, maxDate, disabled, heading, context, onClose, getConflicts, getCardTitle, onSave }: {
  getConflicts: (start: string, end: string) => PlanConflict[];
  getCardTitle: (entry: Placement) => string;
  heading: string;
  context?: string;
  onClose: () => void;
  card: TrainingCard;
  level: CardType;
  defaultStart: string;
  saved?: BlockSchedule;
  minDate?: string;
  maxDate?: string;
  disabled: boolean;
  onSave: (schedule: BlockSchedule) => void;
}) {
  const unit = level === "micro" || level === "session" ? "days" : "weeks";
  const recommendation = recommendedDuration(card, level);
  const initial = saved?.cardId === card.id && saved.unit === unit ? saved : undefined;
  const [start, setStart] = useState(initial?.start ?? defaultStart);
  const [duration, setDuration] = useState(initial?.duration ? String(initial.duration) : String(recommendation.midpoint));
  const [customEnd, setCustomEnd] = useState(initial?.customEnd ?? false);
  const [endDate, setEndDate] = useState(initial?.end ?? "");
  const [error, setError] = useState("");
  const durationValue = Number(duration);
  const end = level === "session" ? start : customEnd ? endDate : validDay(start) && Number.isInteger(durationValue) && durationValue > 0
    ? addDays(start, durationValue * (unit === "weeks" ? 7 : 1) - 1)
    : "";
  const conflicts = getConflicts(start, end);
  const blocked = conflicts.some((conflict) => conflict.blocking);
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
    onSave({ cardId: card.id, start, end, unit, duration: customEnd ? null : durationValue, customEnd });
  }

  return <form className="plan-schedule-form" onSubmit={submit}>
    <header className="plan-schedule-heading">
      <div className="plan-schedule-heading-row">
        <h3 className="plan-schedule-title">{heading}</h3>
        <button className="text-action" type="button" onClick={onClose}>Close</button>
      </div>
      {context && <p className="plan-schedule-context">{context}</p>}
      {recommendation.text && <p className="plan-schedule-recommendation">Recommended: {recommendation.text}</p>}
    </header>
    <div className="plan-schedule-fields">
      <div className="plan-schedule-field">
        <label htmlFor="plan-start">{level === "session" ? "On" : "From"}</label>
        <DatePicker id="plan-start" label={level === "session" ? "On" : "From"} value={start} min={minDate} max={maxDate} disabled={disabled} onChange={(day) => { setStart(day); setError(""); }} />
      </div>
      {level !== "session" && <div className="plan-schedule-field">
        <label htmlFor={customEnd ? "plan-end" : "plan-duration"}>{customEnd ? "Until" : "For"}</label>
        {customEnd ? <DatePicker id="plan-end" label="Until" value={endDate || end} min={validDay(start) ? start : minDate} max={maxDate} disabled={disabled} onChange={(day) => { setEndDate(day); setError(""); }} />
          : <div className="plan-schedule-duration">
            <input id="plan-duration" aria-label={`Duration in ${unit}`} type="number" min="1" step="1" value={duration} onChange={(event) => { setDuration(event.target.value); setError(""); }} required />
            <span>{unit}</span>
          </div>}
      </div>}
    </div>
    {level !== "session" && <div className="plan-schedule-modes plan-view-tabs" role="group" aria-label="Choose duration or end date">
      <button className="text-action plan-schedule-mode" type="button" aria-pressed={!customEnd} onClick={() => { setCustomEnd(false); setError(""); }}>Duration</button>
      <button className="text-action plan-schedule-mode" type="button" aria-pressed={customEnd} onClick={() => {
        if (!customEnd) setEndDate(end || (validDay(start) ? addDays(start, 6) : ""));
        setCustomEnd(true);
        setError("");
      }}>End date</button>
    </div>}
    <div className="plan-schedule-preview" aria-live="polite" aria-label="Selected dates">
      <div className="plan-schedule-selected-range">
        <span>{validDay(start) ? displayDate(start) : "Choose a start date"}</span>
        {level !== "session" && <><span className="plan-schedule-range-separator">to</span><span>{displayDate(end)}</span></>}
      </div>
      {datesValid && <small>{formatDuration(start, end)}</small>}
    </div>
    {error && <p className="plan-error" role="alert">{error}</p>}
    <PlanConflicts conflicts={conflicts} getCardTitle={getCardTitle} />
    <div className="preview-select-row plan-schedule-save">
      <button className="text-action" type="submit" disabled={disabled || !valid || blocked}>Save to plan</button>
    </div>
  </form>;
}
