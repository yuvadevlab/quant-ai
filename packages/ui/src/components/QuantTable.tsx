/**
 * @file packages/ui/src/components/QuantTable.tsx
 * @description Semantic responsive data table wrapping @yuva-devlab/ui Table primitives.
 */

import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@yuva-devlab/ui";

export interface QuantTableProps {
  headers: readonly string[];
  children: ReactNode;
}

export function QuantTable({ headers, children }: QuantTableProps) {
  return (
    <div className="qa-table-wrap">
      <Table className="qa-table">
        <TableHeader>
          <TableRow>
            {headers.map((header) => (
              <TableHead key={header}>{header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}
