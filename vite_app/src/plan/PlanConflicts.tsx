import { useState } from "react";
import { Modal } from "../components";
import { formatDate, formatDuration } from "./dates";
import { LEVEL_NAMES, type Placement, type PlanConflict } from "./model";
import "./PlanConflicts.css";

function range(start: string, end: string) {
  return start === end ? formatDate(start) : `${formatDate(start)} - ${formatDate(end)}`;
}

function explanation(conflict: PlanConflict, title: string) {
  const subject = title.charAt(0).toUpperCase() + title.slice(1);
  switch (conflict.kind) {
    case "overlap": return `Overlaps ${title} for ${formatDuration(conflict.start, conflict.end)}.`;
    case "duplicate": return `${subject} is already planned for these dates.`;
    case "outside-parent": return `These dates extend beyond ${title}.`;
    case "outside-child": return `${subject} would fall outside this block.`;
    case "same-day": return `${subject} is also planned for this day.`;
  }
}

function guidance(conflict: PlanConflict) {
  switch (conflict.kind) {
    case "overlap": return !conflict.blocking ? "This overlap has been kept intentionally." : "Use available dates to avoid this overlap, adjust the dates manually, or choose Keep overlap if it is intentional.";
    case "duplicate": return conflict.blocking ? "Choose different dates or keep the overlap if this duplicate is intentional." : conflict.related.level !== "session" ? "This duplicate has been kept intentionally." : "Check that you want to plan this session twice. You can still save it.";
    case "outside-parent": return "Shorten this block or extend its parent first.";
    case "outside-child": return "Extend this block to include its children, adjust the child dates, or use Move block to shift them together.";
    case "same-day": return "Multiple sessions on one day are allowed. You can save these dates.";
  }
}

export function PlanConflicts({ conflicts, getCardTitle }: {
  conflicts: PlanConflict[];
  getCardTitle: (entry: Placement) => string;
}) {
  const [open, setOpen] = useState(false);
  if (!conflicts.length) return null;
  const blocking = conflicts.filter((conflict) => conflict.blocking).length;
  const duplicate = conflicts.some((conflict) => conflict.kind === "duplicate");
  const intentional = conflicts.some((conflict) => conflict.kind === "overlap" || (conflict.kind === "duplicate" && conflict.related.level !== "session"));
  const title = blocking ? "Dates to review" : intentional ? "Intentional overlap" : duplicate ? "Possible duplicate" : "Also on this day";
  return <>
    <section className="plan-conflicts" aria-label="Date checks" aria-live="polite">
      <div className="plan-conflicts-heading"><h4>{title}{conflicts.length > 1 && <span> · {conflicts.length}</span>}</h4><button type="button" className="text-action" onClick={() => setOpen(true)}>View details</button></div>
      <p>{explanation(conflicts[0], getCardTitle(conflicts[0].related))}</p>
      <small>{blocking ? "Adjust these dates before saving." : "You can still save these dates."}</small>
    </section>
    {open && <Modal variant="notice" label={title} onClose={() => setOpen(false)}>
      <div className="plan-conflict-details">
        <h2>{title}</h2>
        <ul>{conflicts.map((conflict) => <li key={`${conflict.kind}-${conflict.related.id}-${conflict.start}-${conflict.end}`}>
          <h3>{getCardTitle(conflict.related)}</h3>
          <p className="plan-conflict-period">{LEVEL_NAMES[conflict.related.level]} · {range(conflict.related.start, conflict.related.end)}</p>
          <p>{explanation(conflict, "this card")}{conflict.kind === "overlap" && <> Overlap: {range(conflict.start, conflict.end)}.</>}</p>
          <p>{guidance(conflict)}</p>
        </li>)}</ul>
        <div className="confirmation-actions"><button type="button" className="text-action" onClick={() => setOpen(false)}>Continue editing</button></div>
      </div>
    </Modal>}
  </>;
}
