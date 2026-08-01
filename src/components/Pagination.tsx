"use client";

import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface PaginationProps {
  currentPage: number;
  maxPage: number;
  className?: string;
}

export function Pagination({ currentPage, maxPage, className }: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (maxPage <= 1) return null;

  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  const generatePagination = () => {
    // Basic logic, can be improved for many pages (e.g. 1 ... 4 5 6 ... 10)
    // For now, let's keep it simple or just show a few around current
    const pages = [];
    const maxVisible = 5;
    
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    const end = Math.min(maxPage, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className={cn("flex items-center justify-center gap-2 my-8 font-mono", className)}>
      {currentPage <= 1 ? (
        <span className="w-10 h-10 flex items-center justify-center border-3 border-brand-dark bg-brand-white opacity-50 cursor-not-allowed">
          <ChevronLeft size={20} />
        </span>
      ) : (
        <Link
          href={createPageURL(currentPage - 1)}
          className="w-10 h-10 flex items-center justify-center border-3 border-brand-dark bg-brand-white hover:bg-brand-dark hover:text-brand-light transition-colors"
        >
          <ChevronLeft size={20} />
        </Link>
      )}

      {generatePagination().map((page) => (
        <Link
          key={page}
          href={createPageURL(page)}
          className={cn(
            "w-10 h-10 flex items-center justify-center border-3 font-bold transition-colors",
            currentPage === page
              ? "border-brand-red bg-brand-red text-white pointer-events-none"
              : "border-brand-dark bg-brand-white hover:bg-brand-dark hover:text-brand-light"
          )}
        >
          {page}
        </Link>
      ))}

      {currentPage >= maxPage ? (
        <span className="w-10 h-10 flex items-center justify-center border-3 border-brand-dark bg-brand-white opacity-50 cursor-not-allowed">
          <ChevronRight size={20} />
        </span>
      ) : (
        <Link
          href={createPageURL(currentPage + 1)}
          className="w-10 h-10 flex items-center justify-center border-3 border-brand-dark bg-brand-white hover:bg-brand-dark hover:text-brand-light transition-colors"
        >
          <ChevronRight size={20} />
        </Link>
      )}
    </div>
  );
}
