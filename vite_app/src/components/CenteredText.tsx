import { useLayoutEffect, useRef } from "react";

// CSS fit-content retains the full available width once text wraps.
// Measure the actual lines to center their group while preserving a shared left edge.
export function CenteredText({ text }: { text: string }) {
  const blockRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const block = blockRef.current, content = textRef.current;
    const parent = block?.parentElement;
    if (!block || !content || !parent) return;
    let active = true;
    const measure = () => {
      if (!active) return;
      block.style.width = "auto";
      const available = block.clientWidth;
      const scale = available ? block.getBoundingClientRect().width / available : 1;
      const range = document.createRange();
      range.selectNodeContents(content);
      const longest = Math.max(0, ...Array.from(range.getClientRects(), line => line.width / scale));
      if (longest > 0) block.style.width = Math.min(available, Math.ceil(longest)) + "px";
    };
    let parentWidth = parent.getBoundingClientRect().width;
    const observer = new ResizeObserver(() => {
      const width = parent.getBoundingClientRect().width;
      if (width !== parentWidth) { parentWidth = width; measure(); }
    });
    observer.observe(parent);
    measure();
    void document.fonts.ready.then(measure);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      active = false;
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [text]);
  return <span className="centered-text-block" ref={blockRef}><span ref={textRef}>{text}</span></span>;
}
