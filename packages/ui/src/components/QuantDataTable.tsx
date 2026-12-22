/**
 * @file packages/ui/src/components/QuantDataTable.tsx
 * @description Viewport-filling data table matching FinAI's DataTable with sticky header, scrollable body, and docked pagination.
 */

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@yuva-devlab/ui";
import { QuantPagination, type QuantPaginationProps } from "./QuantPagination";

export interface QuantColumn<T> {
  header: string;
  accessor: (item: T) => ReactNode;
  className?: string;
}

export interface QuantDataTableProps<T> extends HTMLAttributes<HTMLDivElement> {
  data: readonly T[];
  columns: readonly QuantColumn<T>[];
  rowKey: (item: T) => string | number;
  onRowClick?: (item: T) => void;
  pagination?: QuantPaginationProps;
  fillViewport?: boolean;
  tableClassName?: string;
  emptyState?: ReactNode;
}

export function QuantDataTable<T>({
  data,
  columns,
  rowKey,
  onRowClick,
  pagination,
  fillViewport = false,
  tableClassName,
  emptyState,
  className,
  ...props
}: QuantDataTableProps<T>) {
  const tableContent = (
    <table className={cn("qa-dt", tableClassName)}>
      <thead className={cn("qa-dt-thead", fillViewport && "qa-dt-thead--sticky")}>
        <tr>
          {columns.map((col, index) => (
            <th key={index} scope="col" className={cn("qa-dt-th", col.className)}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="qa-dt-tbody">
        {data.length === 0 ? (
          <tr>
            <td colSpan={columns.length} className="qa-dt-empty" aria-live="polite">
              {emptyState ?? "No data available"}
            </td>
          </tr>
        ) : (
          data.map((item) => (
            <tr
              key={rowKey(item)}
              onClick={() => onRowClick?.(item)}
              onKeyDown={
                onRowClick
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onRowClick(item);
                      }
                    }
                  : undefined
              }
              tabIndex={onRowClick ? 0 : undefined}
              role={onRowClick ? "button" : undefined}
              className={cn(onRowClick && "qa-dt-row--interactive")}
            >
              {columns.map((col, colIndex) => (
                <td key={colIndex} className={cn("qa-dt-td", col.className)}>
                  {col.accessor(item)}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  return (
    <div className={cn("qa-dt-shell", fillViewport && "qa-dt-shell--fill", className)} {...props}>
      <div className="qa-dt-scroll-area">{tableContent}</div>
      {pagination ? (
        <div className="qa-dt-pagination-footer">
          <QuantPagination {...pagination} />
        </div>
      ) : null}
    </div>
  );
}
