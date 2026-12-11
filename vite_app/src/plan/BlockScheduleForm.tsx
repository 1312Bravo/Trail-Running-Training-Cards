import { useState, type FormEvent } from "react";
import { formatFieldValue } from "../data";
import type { CardType, TrainingCard } from "../types";
import { addDays, parseDay, validDay } from "./model";
import type { BlockSchedule } from "./model";
import { DatePicker } from "./DatePicker";

function recommendedDuration(card: TrainingCard, level: CardType) {
  if (level === "session") return { text: "Single day", midpoint: 1 };
  const field = level === "micro" ? "recommended_duration_days" : "recommended_duration_weeks";
  const text = formatFieldValue(field, card[field]).replace(/(\d)\s*[-–]\s*(\d)/g, "$1–$2");
  const numbers = [...text.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
  const midpoint = numbers.length > 1 ? Math.round((numbers[0] + numbers[1]) / 2) : numbers[0];
  return { text, midpoint: Number.isFinite(midpoint) ? midpoint : "" };
}

function durationBreakdown(start: string, end: string) {
  if (!validDay(start) || !validDay(end) || end < start) return "";
  // Dates include both the first and last day. Rounding absorbs daylight-saving offsets.
  const totalDays = Math.round((parseDay(end).getTime() - parseDay(start).getTime()) / 86400000) + 1;
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  return [weeks ? `${weeks} ${weeks === 1 ? "week" : "weeks"}` : "", days ? `${days} ${days === 1 ? "day" : "days"}` : ""].filter(Boolean).join(", ");
}

function displayDate(day: string) {
  return validDay(day) ? parseDay(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Choose an end date";
}

export function BlockScheduleForm({ card, level, defaultStart, saved, minDate, maxDate, disabled, onSave }: {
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
  const withinParent = (!minDate || start >= minDate) && (!maxDate || end <= maxDate);
  const valid = validDay(start) && validDay(end) && end >= start && withinParent;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validDay(start) || !validDay(end) || end < start) {
      setError("Choose a valid start and end date.");
      return;
    }
    if (!withinParent) {
      setError("Keep this block within its parent dates.");
      return;
    }
    onSave({ cardId: card.id, start, end, unit, duration: customEnd ? null : durationValue, customEnd });
  }

  return <form className="plan-schedule-form" onSubmit={submit}>
    <header className="plan-schedule-heading">
      <h3 className="plan-schedule-title">Dates</h3>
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
    {level !== "session" && <div className="plan-schedule-modes" role="group" aria-label="Choose duration or end date">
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
      {valid && <small>{durationBreakdown(start, end)}</small>}
    </div>
    {(error || (validDay(end) && !withinParent)) && <p className="plan-error" role="alert">{error || "Keep this block within its parent dates."}</p>}
    <div className="preview-select-row plan-schedule-save">
      <button className="text-action" type="submit" disabled={disabled || !valid}>Save to plan</button>
    </div>
  </form>;
}
