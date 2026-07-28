"use client";

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  maxPage: number;
  className?: string;
}

export function Pagination({ currentPage, maxPage, className }: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  if (maxPage <= 1) return null;

  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  const handlePageChange = (page: number) => {
    router.push(createPageURL(page));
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
      <button
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="w-10 h-10 flex items-center justify-center border-3 border-brand-dark bg-brand-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-dark hover:text-brand-light transition-colors"
      >
        <ChevronLeft size={20} />
      </button>

      {generatePagination().map((page) => (
        <button
          key={page}
          onClick={() => handlePageChange(page)}
          className={cn(
            "w-10 h-10 flex items-center justify-center border-3 font-bold transition-colors",
            currentPage === page
              ? "border-brand-red bg-brand-red text-white"
              : "border-brand-dark bg-brand-white hover:bg-brand-dark hover:text-brand-light"
          )}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage >= maxPage}
        className="w-10 h-10 flex items-center justify-center border-3 border-brand-dark bg-brand-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-dark hover:text-brand-light transition-colors"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
