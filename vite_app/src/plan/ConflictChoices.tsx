import type { PlanConflict } from "./model";
import { isOverlap } from "./moving";

export function ConflictChoices({ conflicts, accepted, onAccept, suggestion, onSuggest }: {
  conflicts: PlanConflict[];
  accepted: boolean;
  onAccept: (value: boolean) => void;
  suggestion?: string;
  onSuggest?: () => void;
}) {
  if (!conflicts.some((conflict) => conflict.blocking && isOverlap(conflict))) return null;
  return <div className="plan-conflict-choices">
    {onSuggest && <button type="button" className="text-action" onClick={onSuggest}>{suggestion ?? "Use available dates"}</button>}
    <button type="button" className="text-action" aria-pressed={accepted} onClick={() => onAccept(!accepted)}>{accepted ? "✓ Keep overlap" : "Keep overlap"}</button>
    {accepted && <small>This overlap will be saved as intentional. Parent and child dates must still fit.</small>}
  </div>;
}
