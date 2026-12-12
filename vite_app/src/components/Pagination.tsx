import { useRef } from "react";

export function Pagination({
  total,
  pageSize,
  page,
  onChange,
}: {
  total: number;
  pageSize: number;
  page: number;
  onChange: (next: number) => void;
}) {
  const paginationRef = useRef<HTMLDivElement>(null);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const start = total ? page * pageSize + 1 : 0;
  const end = Math.min((page + 1) * pageSize, total);
  const changePage = (next: number) => {
    onChange(next);
    paginationRef.current?.closest("[data-page-start]")?.scrollIntoView({ block: "start" });
  };
  return (
    <div className="pagination" ref={paginationRef}>
      <div className="pagination-status">
        <span>Showing {start}-{end}</span><strong>{total} cards</strong>
      </div>
      <button className="button button-small" type="button" onClick={() => changePage(Math.max(0, page - 1))} disabled={page <= 0}>Previous</button>
      <span className="pagination-page">Page {page + 1} / {pageCount}</span>
      <button className="button button-small" type="button" onClick={() => changePage(Math.min(pageCount - 1, page + 1))} disabled={page >= pageCount - 1}>Next</button>
    </div>
  );
}

