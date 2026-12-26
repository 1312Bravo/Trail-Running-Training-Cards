import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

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
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [contentKey]);
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const controls = panelRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input, summary, [tabindex="0"]');
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", handleKey);
      const returnFocus = returnFocusSelector ? document.querySelector<HTMLElement>(returnFocusSelector) : previousFocus;
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    };
  }, [onClose, returnFocusSelector]);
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

