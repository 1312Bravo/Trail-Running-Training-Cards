import DOMPurify from "dompurify";
import { marked } from "marked";

export function MarkdownContent({ source, className = "" }: { source: string; className?: string }) {
  const html = DOMPurify.sanitize(marked.parse(source) as string, { USE_PROFILES: { html: true } });
  return <div className={`markdown-content ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

