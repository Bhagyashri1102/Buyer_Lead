import React from "react";

export default function Pagination({ page=1, totalPages=1, onChange }) {
  const pages = [];
  for (let i=1;i<=totalPages;i++) pages.push(i);
  return (
    <div style={{ marginTop: 12 }}>
      {pages.map(p => (
        <button key={p} onClick={()=> onChange(p)} disabled={p===page} style={{ marginRight: 6 }}>
          {p}
        </button>
      ))}
    </div>
  );
}
