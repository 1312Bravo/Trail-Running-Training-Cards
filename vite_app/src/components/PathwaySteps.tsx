import type { CSSProperties, ReactNode } from "react";
import type { CardType } from "../types";

export interface PathwayStep {
  level: CardType;
  title?: string;
  active?: boolean;
  description?: string;
  emptyLabel?: string;
  onOpen?: () => void;
  openLabel?: string;
  actions?: ReactNode;
}

// One selector surface for Build pathway and the planned day's parent cards.
export function PathwaySteps({ steps }: { steps: PathwayStep[] }) {
  return <div className="pathway-steps" style={{ "--pathway-columns": steps.length } as CSSProperties}>
    {steps.map((step) => <div className={`pathway-step pathway-step-${step.level}${step.active ? " is-current" : ""}`} aria-current={step.active ? "step" : undefined} key={step.level}>
      <div className="pathway-level-label">{step.level[0].toUpperCase() + step.level.slice(1)}</div>
      <div className="pathway-level-rule" />
      {step.title ? <div className="pathway-selected-title">{step.title}</div> : <div className="pathway-empty">{step.emptyLabel ?? "Not selected"}</div>}
      {step.description && <div className="pathway-step-description">{step.description}</div>}
      {(step.onOpen || step.actions) && <div className="pathway-step-actions">
        {step.onOpen && <button className="text-action" type="button" aria-label={step.openLabel ? "Open " + step.level + " card" : undefined} onClick={step.onOpen}>{step.openLabel ?? "Open card"}</button>}
        {step.actions}
      </div>}
    </div>)}
  </div>;
}
