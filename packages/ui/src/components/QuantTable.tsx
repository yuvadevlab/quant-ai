/**
 * @file packages/ui/src/components/QuantTable.tsx
 * @description Semantic responsive data table wrapper.
 */

import type { ReactNode } from "react";

export interface QuantTableProps {
  headers: readonly string[];
  children: ReactNode;
}

export function QuantTable({ headers, children }: QuantTableProps) {
  return (
    <div className="qa-table-wrap">
      <table className="qa-table">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
