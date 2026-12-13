"use client";

export function PrintButton() {
  return <button type="button" className="btn-outline no-print" onClick={() => window.print()}>Print</button>;
}
