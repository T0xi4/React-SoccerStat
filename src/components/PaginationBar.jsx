import React from "react";
import { Pagination } from "react-bootstrap";

const PaginationBar = ({ currentPage, totalPages, onChange }) => {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) =>
      p === 1 ||
      p === totalPages ||
      (p >= currentPage - 2 && p <= currentPage + 2)
  );
  return (
    <Pagination>
      <Pagination.First
        onClick={() => onChange(1)}
        disabled={currentPage === 1}
      />
      <Pagination.Prev
        onClick={() => onChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
      />
      {pages.map((p) => (
        <Pagination.Item
          key={p}
          active={p === currentPage}
          onClick={() => onChange(p)}
        >
          {p}
        </Pagination.Item>
      ))}
      <Pagination.Next
        onClick={() => onChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
      />
      <Pagination.Last
        onClick={() => onChange(totalPages)}
        disabled={currentPage === totalPages}
      />
    </Pagination>
  );
};

export default PaginationBar;
