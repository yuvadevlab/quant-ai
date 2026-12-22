/**
 * @file packages/ui/src/components/QuantPagination.tsx
 * @description Pagination footer matching FinAI's ledger pagination with page size selector and Prev/Next controls.
 */

import type { HTMLAttributes } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn,
} from "@yuva-devlab/ui";

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

export interface QuantPaginationProps extends HTMLAttributes<HTMLDivElement> {
  currentPage: number;
  totalPages: number;
  pageSize?: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: readonly number[];
  showPageSize?: boolean;
}

export function QuantPagination({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  showPageSize = true,
  className,
  ...props
}: QuantPaginationProps) {
  const isFirstPage = currentPage <= 1;
  const isLastPage = totalPages <= 0 || currentPage >= totalPages;

  const startItem =
    totalItems !== undefined && totalItems > 0 && pageSize ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem =
    totalItems !== undefined && pageSize ? Math.min(currentPage * pageSize, totalItems) : 0;

  return (
    <nav aria-label="Pagination" className={cn("qa-pagination", className)} {...props}>
      <div className="qa-pagination-left">
        <span className="qa-pagination-info" aria-current="page">
          Page <span className="qa-pagination-current">{currentPage}</span> of{" "}
          <span className="qa-pagination-current">{totalPages || 1}</span>
          {totalItems !== undefined ? (
            <span className="qa-pagination-items-total">
              ({startItem > 0 ? `${startItem}–${endItem} of ` : ""}
              {totalItems} items)
            </span>
          ) : null}
        </span>

        {showPageSize && onPageSizeChange && pageSize !== undefined ? (
          <div className="qa-pagination-size">
            <span className="qa-pagination-size-label">Per page</span>
            <Select value={String(pageSize)} onValueChange={(val) => onPageSizeChange(Number(val))}>
              <SelectTrigger className="qa-pagination-size-trigger" aria-label="Rows per page">
                <SelectValue placeholder={String(pageSize)} />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map((option) => (
                  <SelectItem
                    key={option}
                    value={String(option)}
                    className="qa-pagination-size-item"
                  >
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      <div className="qa-pagination-controls">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFirstPage}
          onClick={() => onPageChange(currentPage - 1)}
          className="qa-pagination-btn"
          aria-label="Previous page"
        >
          <ChevronLeft className="qa-pagination-btn-icon" aria-hidden="true" />
          <span>Prev</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLastPage}
          onClick={() => onPageChange(currentPage + 1)}
          className="qa-pagination-btn"
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight className="qa-pagination-btn-icon" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
