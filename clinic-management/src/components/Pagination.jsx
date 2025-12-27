import React from "react";

/**
 * Reusable pagination component
 * - currentPage: number (1-based)
 * - totalItems: number
 * - pageSize: number
 * - onPageChange: (pageNumber) => void
 * - maxButtons: number (how many page buttons to show)
 */
export default function Pagination({
  currentPage = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  maxButtons = 5,
}) {
  const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);

  if (totalItems <= pageSize) return null; // no need to show pagination

  const clamp = (n) => Math.max(1, Math.min(totalPages, n));

  const go = (p) => {
    const next = clamp(p);
    if (next === currentPage) return;
    onPageChange?.(next);
  };

  const getRange = () => {
    const half = Math.floor(maxButtons / 2);
    let start = Math.max(currentPage - half, 1);
    let end = start + maxButtons - 1;

    if (end > totalPages) {
      end = totalPages;
      start = Math.max(end - maxButtons + 1, 1);
    }

    const pages = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  const pages = getRange();

  return (
    <nav className="d-flex justify-content-center mt-3" aria-label="Pagination">
      <ul className="pagination pagination-sm mb-0">
        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
          <button className="page-link" onClick={() => go(1)}>
            « First
          </button>
        </li>

        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
          <button className="page-link" onClick={() => go(currentPage - 1)}>
            ‹ Prev
          </button>
        </li>

        {pages[0] > 1 && (
          <li className="page-item disabled">
            <span className="page-link">…</span>
          </li>
        )}

        {pages.map((p) => (
          <li key={p} className={`page-item ${p === currentPage ? "active" : ""}`}>
            <button className="page-link" onClick={() => go(p)}>
              {p}
            </button>
          </li>
        ))}

        {pages[pages.length - 1] < totalPages && (
          <li className="page-item disabled">
            <span className="page-link">…</span>
          </li>
        )}

        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
          <button className="page-link" onClick={() => go(currentPage + 1)}>
            Next ›
          </button>
        </li>

        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
          <button className="page-link" onClick={() => go(totalPages)}>
            Last »
          </button>
        </li>
      </ul>
    </nav>
  );
}
