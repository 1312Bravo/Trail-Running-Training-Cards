import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

// A card preview can open above an editor. Keep one scroll lock and let only
// the uppermost panel handle focus and dismissal, regardless of cleanup order.
const panels: HTMLDivElement[] = [];
let previousOverflow = "";

function updatePanels() {
  panels.forEach((panel, index) => {
    const active = index === panels.length - 1;
    panel.inert = !active;
    panel.setAttribute("aria-modal", String(active));
  });
}

function focusableControls(panel: HTMLDivElement) {
  return Array.from(panel.querySelectorAll<HTMLElement>(
    'button, a[href], input, select, textarea, summary, [tabindex], [contenteditable="true"]',
  )).filter((control) => control.tabIndex >= 0 && !control.matches(":disabled")
    && !control.closest("[inert]") && control.getClientRects().length > 0
    && getComputedStyle(control).visibility === "visible");
}

export function Modal({
  children,
  onClose,
  wide = false,
  contentKey,
  variant = "details",
  label = "Card library details",
  descriptionId,
  returnFocusSelector,
}: {
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  contentKey?: string;
  variant?: "details" | "confirmation" | "notice" | "day";
  label?: string;
  descriptionId?: string;
  returnFocusSelector?: string;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeHandler = useRef(onClose);
  const focusSelector = useRef(returnFocusSelector);
  useEffect(() => {
    closeHandler.current = onClose;
    focusSelector.current = returnFocusSelector;
  }, [onClose, returnFocusSelector]);
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [contentKey]);
  useEffect(() => {
    const panel = panelRef.current!;
    const previousFocus = document.activeElement as HTMLElement | null;
    if (!panels.length) previousOverflow = document.body.style.overflow;
    panels.push(panel);
    updatePanels();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    // Native modal date pickers own their keyboard handling and focus until closed.
    const ownsFocus = () => panels.at(-1) === panel && !document.querySelector("dialog:modal");
    const handleKey = (event: KeyboardEvent) => {
      if (!ownsFocus() || event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeHandler.current();
      }
      if (event.key === "Tab") {
        const controls = focusableControls(panel);
        if (!controls.length) { event.preventDefault(); closeRef.current?.focus(); return; }
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!panel.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
        else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    const containFocus = (event: FocusEvent) => {
      if (ownsFocus() && event.target instanceof Node && !panel.contains(event.target)) closeRef.current?.focus();
    };
    window.addEventListener("keydown", handleKey);
    window.addEventListener("focusin", containFocus);
    return () => {
      const wasActive = panels.at(-1) === panel;
      panels.splice(panels.indexOf(panel), 1);
      updatePanels();
      if (!panels.length) document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("focusin", containFocus);
      const returnFocus = focusSelector.current ? document.querySelector<HTMLElement>(focusSelector.current) : previousFocus;
      if (wasActive && returnFocus?.isConnected && (!panels.length || panels.at(-1)!.contains(returnFocus))) {
        returnFocus.focus({ preventScroll: true });
      } else if (wasActive && panels.length) focusableControls(panels.at(-1)!)[0]?.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(
    <div className={`modal-backdrop${variant === "day" ? " modal-day" : variant !== "details" ? " modal-confirmation" : ""}`} onMouseDown={(event) => { if (event.target === dialogRef.current) onClose(); }} ref={dialogRef}>
      <div className={`modal-panel ${wide ? "modal-wide" : ""}`} role={variant === "confirmation" ? "alertdialog" : "dialog"} aria-modal="true" aria-label={label} aria-describedby={descriptionId} ref={panelRef}>
        <button className="modal-close" type="button" aria-label="Close dialog" onClick={onClose} ref={closeRef}>×</button>
        <div className="modal-body" ref={bodyRef}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

